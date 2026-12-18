import { GameAction } from '../../core/ActionQueueManager.ts';

export class DealDamageAction extends GameAction {
  private source: any;
  private target: any;
  private baseDamage: number;
  private tags: string[];
  private damageType: 'NORMAL' | 'THORNS' | 'HP_LOSS' | 'FIRE';
  private onFatalActions?: any[];

  constructor(
    source: any,
    target: any,
    baseDamage: number,
    tags: string[] = [],
    damageType: 'NORMAL' | 'THORNS' | 'HP_LOSS' | 'FIRE' = 'NORMAL',
    onFatalActions?: any[]
  ) {
    super();
    this.source = source;
    this.target = target;
    this.baseDamage = baseDamage;
    this.tags = tags;
    this.damageType = damageType;
    this.onFatalActions = onFatalActions;
    this.duration = 0.42;
  }

  public async execute(ctx: any): Promise<void> {
    if (!this.target || this.target.isDead()) return;

    const finalDmg = ctx.damagePipeline.calculate(
      this.source,
      this.target,
      this.baseDamage,
      this.tags,
      this.damageType
    );

    const isCrit = this.baseDamage >= 14 || this.tags.includes('HEAVY') || this.tags.includes('FATAL');
    const isUltimate = this.baseDamage >= 20 || this.tags.includes('DRAGON') || this.tags.includes('ULTIMATE');

    if (ctx.vfxManager) {
      if (this.source && this.source.id) {
        // Phase 1: Attacker rushes forward across the arena with motion trail
        ctx.vfxManager.triggerAttackAnimation(
          this.source.id,
          this.target ? this.target.id : undefined,
          isCrit,
          isUltimate
        );
      }

      // Phase 2: Seer Timeline synchronized strike frame (~340ms scaled by battle speed as unit rushes across arena and connects)
      const currentSpeed = ctx.battleSpeed || (ctx.stateMachine && ctx.stateMachine.battleSpeed) || 1.0;
      await new Promise((r) => setTimeout(r, Math.max(30, Math.round(340 / currentSpeed))));

      // Phase 3: Screen Trauma Shake & Target Recoil
      if (this.target && this.target.id) {
        ctx.vfxManager.triggerHitAnimation(this.target.id);
        ctx.vfxManager.triggerScreenShake(isCrit ? 'heavy' : 'medium');
      }

      if (this.tags.includes('FIRE') || this.damageType === 'FIRE') {
        ctx.vfxManager.playFireEffect(this.target);
      } else if (this.tags.includes('THUNDER')) {
        ctx.vfxManager.playThunderEffect(this.target);
      } else if (this.tags.includes('DART')) {
        ctx.vfxManager.playDartEffect(this.target);
      } else if (this.source && this.source.id && !this.source.id.startsWith('enemy') && !this.source.id.startsWith('boss') && !this.source.id.startsWith('elite')) {
        // Player General Specific attack visual effects
        ctx.vfxManager.playGeneralAttackVfx(this.source.id, this.target, isCrit, isUltimate);
      } else {
        const isCrescent = this.tags.includes('BLADE') || this.baseDamage >= 12;
        ctx.vfxManager.playSlashEffect(this.target, isCrescent);
      }
    }

    if (ctx.soundEngine) {
      if (this.tags.includes('FIRE') || this.damageType === 'FIRE') {
        ctx.soundEngine.playFire();
      } else if (this.tags.includes('THUNDER')) {
        ctx.soundEngine.playThunder();
      } else if (this.tags.includes('DART') || this.tags.includes('BOW')) {
        ctx.soundEngine.playBowArrow();
      } else if (this.tags.includes('SPEAR')) {
        ctx.soundEngine.playSpearThrust();
      } else if (isCrit) {
        ctx.soundEngine.playHeavyHit();
      } else {
        ctx.soundEngine.playSlash();
      }
    }

    // Phase 4: Target takes damage & Ghost HP Bar drops with lagging delay
    const unblockedDmg = this.target.takeDamage(finalDmg, this.damageType);

    if (ctx.vfxManager) {
      ctx.vfxManager.spawnDamageText(this.target, finalDmg, this.damageType, isCrit);
      if (this.target && this.target.id) {
        ctx.vfxManager.updateUnitHpBarWithGhost(this.target.id, this.target.currentHp, this.target.maxHp);
      }
    }

    if (this.damageType === 'NORMAL' && this.source) {
      await ctx.eventBus.emit('ON_ATTACKED', {
        attacker: this.source,
        defender: this.target,
        unblockedDmg,
        queue: ctx.actionQueue
      });

      if (this.target.buffs && this.target.buffs.THORNS > 0 && !this.source.isDead()) {
        const thorns = this.target.buffs.THORNS;
        ctx.actionQueue.addToTop(
          new DealDamageAction(this.target, this.source, thorns, [], 'THORNS'),
          ctx
        );
      }
    }

    if (this.target.isDead()) {
      if (ctx.soundEngine && this.target.enemy_id) {
        ctx.soundEngine.playCharacterVoice(this.target.enemy_id, 'defeat');
      }
      if (this.onFatalActions && this.onFatalActions.length > 0) {
        for (const actionDef of this.onFatalActions) {
          ctx.executeCardActionDef(actionDef, this.source, this.target);
        }
      }
      await ctx.eventBus.emit('ON_MONSTER_DEATH', {
        monster: this.target,
        killer: this.source
      });
    }

    await new Promise((res) => setTimeout(res, this.duration * 1000));
  }
}
