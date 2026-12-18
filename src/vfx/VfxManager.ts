import { getCharacterCombatRole } from '../data/characterArt.ts';

export class VfxManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private particles: any[] = [];
  private floatingTexts: any[] = [];
  private slashArcs: any[] = [];
  private lightningBolts: any[] = [];
  private spriteFx: any[] = [];
  private isRunning: boolean = false;

  private slashSprite: HTMLImageElement = new Image();
  private fireSprite: HTMLImageElement = new Image();
  private dragonSlashSprite: HTMLImageElement = new Image();
  private trigramSprite: HTMLImageElement = new Image();
  private bellWhirlSprite: HTMLImageElement = new Image();
  private attackTimerMap = new Map<string, number>();
  private poseTimerMap = new Map<string, number>();
  public battleSpeed: number = 1.0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.slashSprite.src = '/assets/vfx/vfx_slash_dragon.jpg';
    this.fireSprite.src = '/assets/vfx/vfx_fire_burst.jpg';
    this.dragonSlashSprite.src = '/assets/vfx/vfx_green_dragon_slash.png';
    this.trigramSprite.src = '/assets/vfx/vfx_trigram_thunder.png';
    this.bellWhirlSprite.src = '/assets/vfx/vfx_golden_bell_whirl.png';
    this.resize();
    window.addEventListener('resize', () => this.resize());
    this.startLoop();
  }

  public resize(): void {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  private startLoop(): void {
    this.isRunning = true;
    const loop = () => {
      this.updateAndRender();
      if (this.isRunning) {
        requestAnimationFrame(loop);
      }
    };
    requestAnimationFrame(loop);
  }

  // Character combat action animations
  private getUnitElement(unitId: string): HTMLElement | null {
    if (!unitId) return null;
    const isEnemy = unitId.startsWith('enemy') || unitId.startsWith('boss') || unitId.startsWith('elite');
    if (!isEnemy) {
      return document.getElementById('unit-player') || document.getElementById(`unit-${unitId}`);
    }
    return document.getElementById(`unit-${unitId}`) || document.getElementById(`enemy-${unitId}`);
  }

  // 动作姿态切换：无缝切换真实 2D 动作图片 (idle, attack, defend, crit, ultimate, defeat, victory)
  public setUnitActionPose(
    unitId: string,
    pose: 'idle' | 'attack' | 'defend' | 'crit' | 'ultimate' | 'defeat' | 'victory',
    durationMs: number = 0
  ): void {
    const el = this.getUnitElement(unitId);
    if (!el) return;

    if (this.poseTimerMap.has(unitId)) {
      window.clearTimeout(this.poseTimerMap.get(unitId));
      this.poseTimerMap.delete(unitId);
    }

    const frames = el.querySelectorAll<HTMLElement>('.action-pose-frame');
    if (frames.length === 0) return;

    frames.forEach((f) => {
      if (f.dataset.pose === pose) {
        f.classList.add('active-pose');
      } else {
        f.classList.remove('active-pose');
      }
    });

    if (durationMs > 0 && pose !== 'idle') {
      const timer = window.setTimeout(() => {
        // 若已处于战败或战胜终结姿态，不切回待机
        if (!el.classList.contains('anim-defeat-kneel') && !el.classList.contains('anim-victory-pose')) {
          this.setUnitActionPose(unitId, 'idle', 0);
        }
      }, durationMs);
      this.poseTimerMap.set(unitId, timer);
    }
  }

  // 1. 真实攻击动作：动作图切换(斩击/重斩/大招)、疾步冲刺近身、挥刀/扇劈斩、凌空翻回
  public triggerAttackAnimation(
    sourceId: string,
    targetId?: string,
    isCrit: boolean = false,
    isUltimate: boolean = false
  ): void {
    const sourceEl = this.getUnitElement(sourceId);
    if (!sourceEl) return;
    const isPlayer = sourceId === 'player' || (!sourceId.startsWith('enemy') && !sourceId.startsWith('boss') && !sourceId.startsWith('elite'));

    // Check if previous attack timer is running
    const hasActiveAttack = this.attackTimerMap.has(sourceId);
    if (hasActiveAttack) {
      window.clearTimeout(this.attackTimerMap.get(sourceId));
      this.attackTimerMap.delete(sourceId);
    }

    const combatRole = getCharacterCombatRole(sourceId);
    const animDuration = Math.round((combatRole !== 'MELEE' ? 680 : hasActiveAttack ? 380 : 720) / (this.battleSpeed || 1.0));

    // 切换对应的动作图片帧 (保持攻击姿态直到完成施法/射箭/劈刺回位)
    const pose = isUltimate ? 'ultimate' : isCrit ? 'crit' : 'attack';
    this.setUnitActionPose(sourceId, pose, animDuration);

    // Target the warrior figure/sprite directly so HUD & HP bars remain stably positioned!
    const animTarget = (sourceEl.querySelector('.character-warrior-figure') ||
      sourceEl.querySelector('.unit-sprite') ||
      sourceEl) as HTMLElement;

    // 计算攻击冲刺距离 (仅近战角色计算冲刺，军师/弓箭手在原地施法)
    let dashDistance = isPlayer ? 360 : -360;
    if (combatRole === 'MELEE' && targetId) {
      const targetEl = this.getUnitElement(targetId);
      if (targetEl) {
        const sourceRect = sourceEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();
        const deltaX = (targetRect.left + targetRect.width / 2) - (sourceRect.left + sourceRect.width / 2);
        // 冲刺到敌方面前 (保持90px身位，达到近身肉搏视觉效果)
        dashDistance = isPlayer ? Math.max(160, deltaX - 90) : Math.min(-160, deltaX + 90);
      }
    }

    animTarget.style.setProperty('--dash-distance', `${dashDistance}px`);
    
    // 根据角色战斗定位选用专属动作：近战冲锋劈杀、谋士原地羽扇施法、神射手原地挽弓破空
    let animClass: string;
    if (combatRole === 'TACTICIAN') {
      animClass = isPlayer ? 'anim-hero-tactician-cast' : 'anim-enemy-tactician-cast';
    } else if (combatRole === 'ARCHER') {
      animClass = isPlayer ? 'anim-hero-archer-release' : 'anim-enemy-archer-release';
    } else {
      animClass = hasActiveAttack
        ? (isPlayer ? 'anim-hero-combo-slash' : 'anim-enemy-combo-slash')
        : (isPlayer ? 'anim-hero-sprint-slash' : 'anim-enemy-sprint-slash');
    }

    animTarget.classList.remove(
      'anim-hero-sprint-slash',
      'anim-enemy-sprint-slash',
      'anim-hero-combo-slash',
      'anim-enemy-combo-slash',
      'anim-hero-tactician-cast',
      'anim-enemy-tactician-cast',
      'anim-hero-archer-release',
      'anim-enemy-archer-release',
      'anim-hit-recoil',
      'anim-shield-brace'
    );
    void animTarget.offsetWidth;
    animTarget.classList.add(animClass);

    const timer = window.setTimeout(() => {
      animTarget.classList.remove(
        'anim-hero-sprint-slash',
        'anim-enemy-sprint-slash',
        'anim-hero-combo-slash',
        'anim-enemy-combo-slash',
        'anim-hero-tactician-cast',
        'anim-enemy-tactician-cast',
        'anim-hero-archer-release',
        'anim-enemy-archer-release'
      );
      this.attackTimerMap.delete(sourceId);
    }, animDuration);
    this.attackTimerMap.set(sourceId, timer);
  }

  // 2. 真实受击动作：切换受创败阵姿态、重创震退、血墨飞溅、通体赤红闪烁
  public triggerHitAnimation(targetId: string): void {
    this.setUnitActionPose(targetId, 'defeat', 420);
    const el = this.getUnitElement(targetId);
    if (!el) return;
    const hitTarget = (el.querySelector('.character-warrior-figure') ||
      el.querySelector('.unit-sprite') ||
      el) as HTMLElement;
    hitTarget.classList.remove('anim-hit-recoil');
    void hitTarget.offsetWidth;
    hitTarget.classList.add('anim-hit-recoil');

    // 溅射受击墨滴粒子
    const pos = this.getTargetCenter({ id: targetId });
    for (let i = 0; i < 12; i++) {
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 40,
        y: pos.y + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 8,
        vy: -Math.random() * 6 - 2,
        size: Math.random() * 8 + 4,
        color: Math.random() > 0.4 ? '#b91c1c' : '#18181b',
        life: 1.0,
        decay: 0.05,
        type: 'slash_ink'
      });
    }

    setTimeout(() => {
      hitTarget.classList.remove('anim-hit-recoil');
    }, 450);
  }

  // 3. 真实防御姿态：切换横刀架御/奇门八卦动作图片、玄武金光八卦护盾绽放
  public triggerDefendAnimation(targetId: string): void {
    this.setUnitActionPose(targetId, 'defend', 750);
    const el = this.getUnitElement(targetId);
    if (!el) return;
    const shieldTarget = (el.querySelector('.character-warrior-figure') ||
      el.querySelector('.unit-sprite') ||
      el) as HTMLElement;
    shieldTarget.classList.remove('anim-shield-brace');
    void shieldTarget.offsetWidth;
    shieldTarget.classList.add('anim-shield-brace');
    setTimeout(() => {
      shieldTarget.classList.remove('anim-shield-brace');
    }, 720);
  }

  // 4. 真实战胜姿态：切换高举神兵/抚须凯旋动作图片、金芒万丈、三军振臂
  public triggerVictoryAnimation(playerId: string = 'player'): void {
    this.setUnitActionPose(playerId, 'victory', 0);
    const el = this.getUnitElement(playerId);
    if (!el) return;
    el.classList.add('anim-victory-pose');
    this.screenShake(6, 400);

    // 庆祝金雨与华光粒子
    const center = this.getTargetCenter({ id: playerId });
    for (let i = 0; i < 40; i++) {
      const angle = (i / 40) * Math.PI * 2;
      const speed = Math.random() * 6 + 2;
      this.particles.push({
        x: center.x,
        y: center.y - 30,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: Math.random() * 7 + 4,
        color: ['#ffd700', '#f59e0b', '#fef08a', '#fbbf24'][Math.floor(Math.random() * 4)],
        life: 1.2,
        decay: 0.025,
        type: 'buff'
      });
    }
  }

  // 5. 真实战败动作：切换力竭败阵/横刀半跪动作图片、消融于水墨迷障
  public triggerDefeatAnimation(playerId: string = 'player'): void {
    this.setUnitActionPose(playerId, 'defeat', 0);
    const el = this.getUnitElement(playerId);
    if (!el) return;
    el.classList.add('anim-defeat-kneel');
    this.screenShake(10, 500);

    const center = this.getTargetCenter({ id: playerId });
    for (let i = 0; i < 25; i++) {
      this.particles.push({
        x: center.x + (Math.random() - 0.5) * 50,
        y: center.y + 20,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 4 - 1,
        size: Math.random() * 12 + 6,
        color: '#27272a',
        life: 1.0,
        decay: 0.02,
        type: 'slash_ink'
      });
    }
  }

  public screenShake(intensity: number = 8, durationMs: number = 200): void {
    const container = document.getElementById('game-app');
    if (!container) return;
    const start = performance.now();
    const shake = () => {
      const elapsed = performance.now() - start;
      if (elapsed < durationMs) {
        const x = (Math.random() * 2 - 1) * intensity;
        const y = (Math.random() * 2 - 1) * intensity;
        container.style.transform = `translate(${x}px, ${y}px)`;
        requestAnimationFrame(shake);
      } else {
        container.style.transform = 'none';
      }
    };
    requestAnimationFrame(shake);
  }

  // 1. 水墨青龙刀光斩击
  public playSlashEffect(target: any, isCrescent: boolean = false): void {
    this.screenShake(isCrescent ? 12 : 7, isCrescent ? 250 : 180);
    const pos = this.getTargetCenter(target);

    // Glowing Slash Sprite with Screen Blend Mode
    this.spriteFx.push({
      img: this.slashSprite,
      x: pos.x,
      y: pos.y,
      size: isCrescent ? 280 : 200,
      rotation: (Math.random() - 0.5) * 0.5,
      life: 1.0,
      decay: 0.08
    });

    // Glowing Slash Arc
    this.slashArcs.push({
      x: pos.x,
      y: pos.y,
      radius: isCrescent ? 140 : 90,
      startAngle: -Math.PI * 0.75,
      endAngle: Math.PI * 0.25,
      color: isCrescent ? '#20c997' : '#f8f9fa',
      strokeWidth: isCrescent ? 12 : 6,
      life: 1.0,
      decay: 0.08
    });

    // Ink drops and sparks
    const count = isCrescent ? 35 : 20;
    for (let i = 0; i < count; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const speed = Math.random() * 14 + 4;
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 40,
        y: pos.y + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 8 + 3,
        color: isCrescent
          ? ['#20c997', '#099268', '#12b886', '#0d0f14'][Math.floor(Math.random() * 4)]
          : ['#e03131', '#1a1a1a', '#f1f3f5', '#adb5bd'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.04 + Math.random() * 0.03,
        type: 'slash_ink'
      });
    }
  }

  // 2. 九天引雷 / 真实折线闪电
  public playThunderEffect(target: any): void {
    this.screenShake(12, 280);
    const pos = this.getTargetCenter(target);

    const points: Array<{ x: number; y: number }> = [];
    let curX = pos.x + (Math.random() - 0.5) * 40;
    let curY = 0;
    points.push({ x: curX, y: curY });

    while (curY < pos.y) {
      curY += Math.random() * 40 + 20;
      curX += (Math.random() - 0.5) * 60;
      points.push({ x: curX, y: Math.min(pos.y, curY) });
    }

    this.lightningBolts.push({
      points,
      color: '#67e8f9',
      width: 5,
      life: 1.0,
      decay: 0.07
    });

    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 2;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: Math.random() * 5 + 2,
        color: ['#e0f2fe', '#38bdf8', '#0284c7', '#ffffff'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.05,
        type: 'spark'
      });
    }
  }

  // 3. 业火焚原 / 火油引燃爆破
  public playFireEffect(target: any): void {
    this.screenShake(9, 220);
    const pos = this.getTargetCenter(target);

    // Explosive Fire Burst Sprite
    this.spriteFx.push({
      img: this.fireSprite,
      x: pos.x,
      y: pos.y - 15,
      size: 240,
      rotation: Math.random() * Math.PI * 2,
      life: 1.0,
      decay: 0.07
    });

    for (let i = 0; i < 35; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 3;
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 50,
        y: pos.y + 20,
        vx: Math.cos(angle) * speed,
        vy: -Math.random() * 8 - 4,
        size: Math.random() * 12 + 6,
        color: ['#ef4444', '#f97316', '#facc15', '#7c2d12', '#18181b'][Math.floor(Math.random() * 5)],
        life: 1.0,
        decay: 0.035 + Math.random() * 0.025,
        type: 'ember'
      });
    }
  }

  // === 各大武将专属华丽攻击特效 ===
  public playGeneralAttackVfx(
    generalId: string,
    target: any,
    isCrit: boolean = false,
    isUltimate: boolean = false
  ): void {
    switch (generalId) {
      case 'GUAN_YU':
      case 'LIU_BEI':
        this.playEmeraldDragonSlash(target, isCrit || isUltimate);
        break;
      case 'ZHAO_YUN':
      case 'MA_CHAO':
      case 'JIANG_WEI':
        this.playSilverDragonPierce(target, isCrit || isUltimate);
        break;
      case 'ZHUGE_LIANG':
      case 'PANG_TONG':
      case 'ZHANG_JIAO':
        this.playEightTrigramsThunder(target);
        break;
      case 'ZHANG_FEI':
        this.playThunderousRoarQuake(target);
        break;
      case 'CAO_CAO':
      case 'XU_HUANG':
      case 'LU_BU':
        this.playOverlordBlade(target, isCrit || isUltimate);
        break;
      case 'XIAHOU_DUN':
      case 'DIAN_WEI':
        this.playBloodFurySlash(target);
        break;
      case 'ZHANG_LIAO':
        this.playTerrorBlitz(target);
        break;
      case 'SIMA_YI':
      case 'GUO_JIA':
      case 'ZHEN_JI':
      case 'DIAO_CHAN':
        this.playShadowTigerClaw(target);
        break;
      case 'ZHOU_YU':
      case 'HUANG_GAI':
        this.playPhoenixFirestorm(target);
        break;
      case 'GAN_NING':
      case 'TAISHI_CI':
      case 'LU_MENG':
      case 'SUN_SHANGXIANG':
      case 'HUANG_ZHONG':
        this.playGoldenBellsBarrage(target);
        break;
      case 'SUN_CE':
        this.playBawangFlurry(target);
        break;
      case 'LU_XUN':
        this.playCampFirestorm(target);
        break;
      case 'YUAN_SHAO':
        this.playGoldenDragonSweep(target, isCrit || isUltimate);
        break;
      case 'YUAN_SHU':
        this.playPurpleVoidStrike(target);
        break;
      default:
        this.playSlashEffect(target, isCrit);
        break;
    }
  }

  // 袁绍 · 华金龙吟剑 (Golden Dragon Sweep)
  public playGoldenDragonSweep(target: any, isCrit: boolean = false): void {
    this.screenShake(isCrit ? 12 : 8, isCrit ? 220 : 160);
    const pos = this.getTargetCenter(target);

    this.slashArcs.push({
      x: pos.x,
      y: pos.y,
      radius: isCrit ? 130 : 100,
      startAngle: -Math.PI * 0.7,
      endAngle: Math.PI * 0.3,
      color: '#fbbf24',
      strokeWidth: isCrit ? 12 : 8,
      life: 1.0,
      decay: 0.06
    });

    for (let i = 0; i < 30; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const speed = Math.random() * 13 + 4;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 8 + 3,
        color: ['#fbbf24', '#f59e0b', '#fef3c7', '#fffbeb'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.045,
        type: 'spark'
      });
    }
  }

  // 袁术 · 紫阙幽紫一击 (Purple Void Strike)
  public playPurpleVoidStrike(target: any): void {
    this.screenShake(11, 210);
    const pos = this.getTargetCenter(target);

    this.slashArcs.push({
      x: pos.x,
      y: pos.y,
      radius: 110,
      startAngle: -Math.PI * 0.55,
      endAngle: Math.PI * 0.45,
      color: '#a855f7',
      strokeWidth: 10,
      life: 1.0,
      decay: 0.06
    });

    for (let i = 0; i < 28; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const speed = Math.random() * 11 + 3;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 8 + 3,
        color: ['#a855f7', '#7c3aed', '#4c1d95', '#c084fc'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.045,
        type: 'slash_ink'
      });
    }
  }

  // 1. 关羽 · 青龙偃月极意斩 (Emerald Dragon Blade Wave)
  public playEmeraldDragonSlash(target: any, isCrit: boolean = false): void {
    this.screenShake(isCrit ? 15 : 9, isCrit ? 300 : 200);
    const pos = this.getTargetCenter(target);

    this.slashArcs.push({
      x: pos.x,
      y: pos.y,
      radius: isCrit ? 160 : 110,
      startAngle: -Math.PI * 0.85,
      endAngle: Math.PI * 0.35,
      color: '#10b981',
      strokeWidth: isCrit ? 16 : 9,
      life: 1.0,
      decay: 0.06
    });

    if (isCrit) {
      this.spriteFx.push({
        img: this.dragonSlashSprite,
        x: pos.x,
        y: pos.y,
        size: 320,
        rotation: 0,
        life: 1.0,
        decay: 0.08
      });
    }

    for (let i = 0; i < 40; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const speed = Math.random() * 16 + 4;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 10 + 4,
        color: ['#10b981', '#059669', '#34d399', '#fef08a', '#064e3b'][Math.floor(Math.random() * 5)],
        life: 1.0,
        decay: 0.04,
        type: 'slash_ink'
      });
    }
  }

  // 2. 赵云 · 银龙穿云破岳 (Silver Dragon Spear Thrust)
  public playSilverDragonPierce(target: any, isCrit: boolean = false): void {
    this.screenShake(isCrit ? 12 : 7, 180);
    const pos = this.getTargetCenter(target);

    // Silver Lightning Ray
    const points: Array<{ x: number; y: number }> = [];
    points.push({ x: pos.x - 220, y: pos.y });
    points.push({ x: pos.x + 80, y: pos.y });
    this.lightningBolts.push({
      points,
      color: '#f8fafc',
      width: isCrit ? 8 : 5,
      life: 1.0,
      decay: 0.08
    });

    for (let i = 0; i < 30; i++) {
      this.particles.push({
        x: pos.x - 100 + Math.random() * 160,
        y: pos.y + (Math.random() - 0.5) * 30,
        vx: 12 + Math.random() * 10,
        vy: (Math.random() - 0.5) * 5,
        size: Math.random() * 6 + 2,
        color: ['#ffffff', '#e2e8f0', '#93c5fd', '#60a5fa'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.05,
        type: 'spark'
      });
    }
  }

  // 3. 诸葛亮 · 奇门八卦雷暴 (Eight Trigrams Celestial Thunder)
  public playEightTrigramsThunder(target: any): void {
    this.playThunderEffect(target);
    const pos = this.getTargetCenter(target);
    // Rotating Trigram Ring
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      this.particles.push({
        x: pos.x + Math.cos(angle) * 70,
        y: pos.y + Math.sin(angle) * 70,
        vx: -Math.sin(angle) * 5,
        vy: Math.cos(angle) * 5,
        size: 5,
        color: '#c084fc',
        life: 1.0,
        decay: 0.035,
        type: 'ring'
      });
    }
    this.spriteFx.push({
      img: this.trigramSprite,
      x: pos.x,
      y: pos.y,
      size: 280,
      rotation: 0,
      life: 1.0,
      decay: 0.055
    });
  }

  // 4. 张飞 · 狂暴撼地怒吼 (Thunderous Roar & Earth Quake)
  public playThunderousRoarQuake(target: any): void {
    this.screenShake(16, 320);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 45; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 14 + 3;
      this.particles.push({
        x: pos.x,
        y: pos.y + 30,
        vx: Math.cos(angle) * speed,
        vy: -Math.random() * 10 - 2,
        size: Math.random() * 12 + 5,
        color: ['#dc2626', '#b91c1c', '#7f1d1d', '#451a03', '#1c1917'][Math.floor(Math.random() * 5)],
        life: 1.0,
        decay: 0.04,
        type: 'smoke'
      });
    }
  }

  // 5. 曹操 · 魏武倚天霸刃 (Overlord Dark Blade)
  public playOverlordBlade(target: any, isCrit: boolean = false): void {
    this.screenShake(14, 260);
    const pos = this.getTargetCenter(target);

    this.slashArcs.push({
      x: pos.x,
      y: pos.y,
      radius: 130,
      startAngle: -Math.PI * 0.6,
      endAngle: Math.PI * 0.4,
      color: '#7c3aed',
      strokeWidth: 12,
      life: 1.0,
      decay: 0.06
    });

    for (let i = 0; i < 35; i++) {
      const angle = (Math.random() - 0.5) * Math.PI * 2;
      const speed = Math.random() * 15 + 4;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 9 + 3,
        color: ['#7c3aed', '#6d28d9', '#4c1d95', '#fbbf24', '#0f172a'][Math.floor(Math.random() * 5)],
        life: 1.0,
        decay: 0.045,
        type: 'slash_ink'
      });
    }
  }

  // 6. 夏侯惇 · 拔矢啖睛血战 (Blood Fury Retaliation)
  public playBloodFurySlash(target: any): void {
    this.screenShake(13, 250);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 35; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 3;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 10 + 4,
        color: ['#ef4444', '#b91c1c', '#991b1b', '#fca5a5'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.04,
        type: 'ember'
      });
    }
  }

  // 7. 张辽 · 逍遥津疾刃 (Terror Blitz)
  public playTerrorBlitz(target: any): void {
    this.screenShake(11, 200);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 25; i++) {
      this.particles.push({
        x: pos.x - 80 + Math.random() * 160,
        y: pos.y + (Math.random() - 0.5) * 40,
        vx: (Math.random() - 0.5) * 18,
        vy: (Math.random() - 0.5) * 18,
        size: Math.random() * 7 + 2,
        color: ['#06b6d4', '#0891b2', '#22d3ee', '#ffffff'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.05,
        type: 'spark'
      });
    }
  }

  // 8. 司马懿 · 冢虎暗魂 (Shadow Tiger Claw)
  public playShadowTigerClaw(target: any): void {
    this.screenShake(10, 220);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 30; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 10 + 2;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 8 + 3,
        color: ['#312e81', '#4338ca', '#6366f1', '#1e1b4b'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.04,
        type: 'slash_ink'
      });
    }
  }

  // 9. 周瑜 · 赤壁红莲烈火 (Phoenix Firestorm)
  public playPhoenixFirestorm(target: any): void {
    this.playFireEffect(target);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 30; i++) {
      const angle = (Math.random() - 0.5) * Math.PI;
      const speed = Math.random() * 12 + 4;
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 60,
        y: pos.y + 30,
        vx: Math.cos(angle) * speed,
        vy: -Math.random() * 10 - 4,
        size: Math.random() * 14 + 6,
        color: ['#f97316', '#ea580c', '#c2410c', '#fbbf24'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.035,
        type: 'ember'
      });
    }
  }

  // 10. 甘宁 · 金铃飞索暗器 (Golden Bells Barrage)
  public playGoldenBellsBarrage(target: any): void {
    this.playDartEffect(target);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 50,
        y: pos.y + (Math.random() - 0.5) * 50,
        vx: (Math.random() - 0.5) * 8,
        vy: (Math.random() - 0.5) * 8,
        size: 7,
        color: '#fbbf24',
        life: 1.0,
        decay: 0.04,
        type: 'spark'
      });
    }
    this.spriteFx.push({
      img: this.bellWhirlSprite,
      x: pos.x,
      y: pos.y,
      size: 260,
      rotation: 0,
      life: 1.0,
      decay: 0.06
    });
  }

  // 11. 孙策 · 江东霸王怒拳 (Bawang Flurry)
  public playBawangFlurry(target: any): void {
    this.screenShake(12, 220);
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 25; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 11 + 3;
      this.particles.push({
        x: pos.x,
        y: pos.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: Math.random() * 9 + 4,
        color: ['#f59e0b', '#d97706', '#b45309', '#fef3c7'][Math.floor(Math.random() * 4)],
        life: 1.0,
        decay: 0.045,
        type: 'slash_ink'
      });
    }
  }

  // 12. 陆逊 · 连营火势 (Camp Firestorm)
  public playCampFirestorm(target: any): void {
    this.playFireEffect(target);
  }

  // 4. 玄武金盾筑防
  public playShieldEffect(target: any): void {
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 20; i++) {
      const angle = (i / 20) * Math.PI * 2;
      this.particles.push({
        x: pos.x + Math.cos(angle) * 55,
        y: pos.y + Math.sin(angle) * 55,
        vx: Math.cos(angle) * 3,
        vy: Math.sin(angle) * 3,
        size: 6,
        color: '#ffd700',
        life: 1.0,
        decay: 0.05,
        type: 'ring'
      });
    }
  }

  // 5. 袖箭破空
  public playDartEffect(target: any): void {
    const pos = this.getTargetCenter(target);
    for (let i = 0; i < 15; i++) {
      this.particles.push({
        x: pos.x - 120 + i * 8,
        y: pos.y + (Math.random() - 0.5) * 20,
        vx: 14 + Math.random() * 6,
        vy: (Math.random() - 0.5) * 3,
        size: 3,
        color: '#e2e8f0',
        life: 1.0,
        decay: 0.06,
        type: 'tracer'
      });
    }
  }

  public playBuffEffect(target: any, buffId: string): void {
    const pos = this.getTargetCenter(target);
    const color = buffId === 'STRENGTH' ? '#ef4444' : buffId === 'DEXTERITY' ? '#22c55e' : '#38bdf8';
    for (let i = 0; i < 16; i++) {
      this.particles.push({
        x: pos.x + (Math.random() - 0.5) * 50,
        y: pos.y + 30,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 5 - 2,
        size: 5,
        color,
        life: 1.0,
        decay: 0.03,
        type: 'buff'
      });
    }
  }

  public playOrbChannelEffect(orb: any): void {
    const colors: Record<string, string> = {
      FIRE: '#ef4444',
      MIST: '#10b981',
      THUNDER: '#38bdf8',
      WIND: '#a855f7'
    };
    const c = colors[orb.type] || '#ffd700';
    for (let i = 0; i < 20; i++) {
      this.particles.push({
        x: window.innerWidth * 0.28 + (Math.random() - 0.5) * 60,
        y: window.innerHeight * 0.45 + (Math.random() - 0.5) * 60,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        size: 6,
        color: c,
        life: 1.0,
        decay: 0.04,
        type: 'orb'
      });
    }
  }

  public playOrbEvokeEffect(orb: any): void {
    this.screenShake(6, 180);
  }

  public playExhaustEffect(): void {
    for (let i = 0; i < 25; i++) {
      this.particles.push({
        x: window.innerWidth / 2 + (Math.random() - 0.5) * 160,
        y: window.innerHeight - 150,
        vx: (Math.random() - 0.5) * 3,
        vy: -Math.random() * 6 - 2,
        size: 7,
        color: '#52525b',
        life: 1.0,
        decay: 0.03,
        type: 'smoke'
      });
    }
  }

  // Seer: Peak Battle Style Skill Announce Banner (赛尔号巅峰之战流光技能横幅)
  public playSkillAnnounceBanner(
    unitName: string,
    skillName: string,
    avatarUrl: string = '/assets/characters/guanyu/idle.png',
    isPlayer: boolean = true
  ): void {
    const overlay = document.getElementById('seer-skill-banner-overlay');
    if (!overlay) return;

    // Remove any existing active banners
    overlay.innerHTML = '';

    const banner = document.createElement('div');
    banner.className = `seer-timeline-banner ${isPlayer ? 'player-banner' : 'enemy-banner'} anim-banner-slam`;
    banner.innerHTML = `
      <div class="banner-avatar-wrap">
        <img src="${avatarUrl}" class="banner-avatar-img" onerror="this.onerror=null;this.src='/assets/characters/guanyu/idle.png';" />
      </div>
      <div class="banner-content">
        <div class="banner-general-title">${unitName}</div>
        <div class="banner-skill-title">【${skillName}】</div>
      </div>
      <div class="banner-laser-sweep"></div>
    `;

    overlay.appendChild(banner);

    window.setTimeout(() => {
      banner.classList.add('anim-banner-exit');
      window.setTimeout(() => {
        banner.remove();
      }, 250);
    }, 450);
  }

  // Screen Camera Trauma Shake (命中暴击震屏)
  public triggerScreenShake(intensity: 'light' | 'medium' | 'heavy' = 'medium'): void {
    const battlefield = document.querySelector('.battlefield') as HTMLElement;
    if (!battlefield) return;

    const shakeClass =
      intensity === 'heavy'
        ? 'anim-screen-shake-heavy'
        : intensity === 'light'
        ? 'anim-screen-shake-light'
        : 'anim-screen-shake-medium';

    battlefield.classList.remove('anim-screen-shake-light', 'anim-screen-shake-medium', 'anim-screen-shake-heavy');
    void battlefield.offsetWidth;
    battlefield.classList.add(shakeClass);

    window.setTimeout(() => {
      battlefield.classList.remove(shakeClass);
    }, intensity === 'heavy' ? 320 : 220);
  }

  // Ghost HP Depletion (血条残影延迟扣减数值反馈)
  public updateUnitHpBarWithGhost(unitId: string, currentHp: number, maxHp: number): void {
    const unitEl = this.getUnitElement(unitId);
    if (!unitEl) return;

    const fillBar = unitEl.querySelector('.hp-bar-fill') as HTMLElement;
    const ghostBar = unitEl.querySelector('.hp-bar-ghost') as HTMLElement;
    const textEl = unitEl.querySelector('.hp-text') as HTMLElement;

    const newPct = Math.max(0, Math.min(100, (currentHp / maxHp) * 100));

    if (textEl) {
      textEl.textContent = `${Math.max(0, currentHp)} / ${maxHp}`;
    }

    if (fillBar) {
      // Main health drops instantly at impact frame
      fillBar.style.width = `${newPct}%`;
    }

    if (ghostBar) {
      // Ghost bar holds position, then glides down smoothly after 300ms
      window.setTimeout(() => {
        ghostBar.style.width = `${newPct}%`;
      }, 280);
    }
  }

  public spawnDamageText(target: any, amount: number, type: string = 'NORMAL', isCrit: boolean = false): void {
    const pos = this.getTargetCenter(target);
    let color = '#ff4d4f';
    let text = `-${amount}`;
    let prefix = '斩';

    if (type === 'BLOCK') {
      color = '#38bdf8';
      text = `+${amount}`;
      prefix = '盾';
    } else if (type === 'HEAL') {
      color = '#4ade80';
      text = `+${amount}`;
      prefix = '愈';
    } else if (type === 'HP_LOSS') {
      color = '#dc2626';
      text = `-${amount}`;
      prefix = '煞';
    } else if (type === 'FIRE') {
      color = '#f97316';
      text = `-${amount}`;
      prefix = '炎';
    } else if (type === 'THORNS') {
      color = '#e11d48';
      text = `-${amount}`;
      prefix = '烈';
    } else if (isCrit) {
      color = '#ffd700';
      prefix = '暴击 斩';
    }

    this.floatingTexts.push({
      x: pos.x + (Math.random() - 0.5) * 40,
      y: pos.y - 35,
      vy: -2.8,
      text: `${prefix} ${text}`,
      color,
      life: 1.0,
      scale: isCrit ? 2.2 : 1.6
    });
  }

  private getTargetCenter(target: any): { x: number; y: number } {
    if (target && target.id) {
      const el = this.getUnitElement(target.id);
      if (el) {
        const rect = el.getBoundingClientRect();
        return {
          x: rect.left + rect.width / 2,
          y: rect.top + rect.height / 2
        };
      }
    }
    if (target && target.isDead !== undefined && target.id === 'player') {
      return { x: window.innerWidth * 0.28, y: window.innerHeight * 0.45 };
    }
    return { x: window.innerWidth * 0.72, y: window.innerHeight * 0.45 };
  }

  private updateAndRender(): void {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // 1. Render Sprite VFX (Screen Blend Mode)
    for (let i = this.spriteFx.length - 1; i >= 0; i--) {
      const fx = this.spriteFx[i];
      fx.life -= fx.decay;
      if (fx.life <= 0) {
        this.spriteFx.splice(i, 1);
        continue;
      }
      if (fx.img && fx.img.complete && fx.img.naturalWidth > 0) {
        this.ctx.save();
        this.ctx.globalAlpha = Math.min(1.0, fx.life * 1.5);
        this.ctx.globalCompositeOperation = 'screen';
        this.ctx.translate(fx.x, fx.y);
        this.ctx.rotate(fx.rotation);
        this.ctx.drawImage(fx.img, -fx.size / 2, -fx.size / 2, fx.size, fx.size);
        this.ctx.restore();
      }
    }

    // 2. Render Lightning Bolts
    for (let i = this.lightningBolts.length - 1; i >= 0; i--) {
      const bolt = this.lightningBolts[i];
      bolt.life -= bolt.decay;
      if (bolt.life <= 0) {
        this.lightningBolts.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = bolt.life;
      this.ctx.strokeStyle = bolt.color;
      this.ctx.lineWidth = bolt.width;
      this.ctx.shadowColor = bolt.color;
      this.ctx.shadowBlur = 15;

      this.ctx.beginPath();
      if (bolt.points.length > 0) {
        this.ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
        for (let j = 1; j < bolt.points.length; j++) {
          this.ctx.lineTo(bolt.points[j].x, bolt.points[j].y);
        }
      }
      this.ctx.stroke();
      this.ctx.restore();
    }

    // 3. Render Slash Arcs
    for (let i = this.slashArcs.length - 1; i >= 0; i--) {
      const arc = this.slashArcs[i];
      arc.life -= arc.decay;
      if (arc.life <= 0) {
        this.slashArcs.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = arc.life;
      this.ctx.strokeStyle = arc.color;
      this.ctx.lineWidth = arc.strokeWidth * arc.life;
      this.ctx.shadowColor = arc.color;
      this.ctx.shadowBlur = 20;

      this.ctx.beginPath();
      this.ctx.arc(arc.x, arc.y, arc.radius, arc.startAngle, arc.endAngle);
      this.ctx.stroke();
      this.ctx.restore();
    }

    // 4. Render Particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, p.life);
      this.ctx.fillStyle = p.color;

      if (p.type === 'slash_ink') {
        this.ctx.beginPath();
        this.ctx.ellipse(p.x, p.y, p.size * 2, p.size * 0.6, Math.PI / 4, 0, Math.PI * 2);
        this.ctx.fill();
      } else if (p.type === 'tracer') {
        this.ctx.beginPath();
        this.ctx.rect(p.x, p.y, 16, 2.5);
        this.ctx.fill();
      } else {
        this.ctx.beginPath();
        this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        this.ctx.fill();
      }
      this.ctx.restore();
    }

    // 5. Render Floating Calligraphy Damage Texts
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const t = this.floatingTexts[i];
      t.y += t.vy;
      t.life -= 0.022;

      if (t.life <= 0) {
        this.floatingTexts.splice(i, 1);
        continue;
      }

      this.ctx.save();
      this.ctx.globalAlpha = Math.max(0, t.life);
      this.ctx.font = `bold ${Math.round(26 * t.scale)}px "Noto Serif SC", "SimSun", serif`;
      this.ctx.fillStyle = t.color;
      this.ctx.strokeStyle = '#000000';
      this.ctx.lineWidth = 5;
      this.ctx.textAlign = 'center';
      this.ctx.shadowColor = t.color;
      this.ctx.shadowBlur = 10;
      this.ctx.strokeText(t.text, t.x, t.y);
      this.ctx.fillText(t.text, t.x, t.y);
      this.ctx.restore();
    }
  }
}
