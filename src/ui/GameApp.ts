import {
  CharacterId,
  CardData,
  RelicDef,
  MapNode,
  MapNodeType,
  EnemyDef,
  FactionId,
  EquipmentItem,
  EquipmentType,
  GameSettings
} from '../types.ts';
import { RunState } from '../map/RunState.ts';
import { ActionQueueManager } from '../core/ActionQueueManager.ts';
import { EventBus } from '../core/EventBus.ts';
import { DamagePipeline } from '../core/DamagePipeline.ts';
import { DeckManager } from '../battle/DeckManager.ts';
import { OrbManager } from '../battle/OrbManager.ts';
import { PlayerUnit, EnemyUnit } from '../battle/BattleEntities.ts';
import { BattleStateMachine } from '../battle/BattleStateMachine.ts';
import { SoundEngine } from '../audio/SoundEngine.ts';
import { VfxManager } from '../vfx/VfxManager.ts';
import { HandCardLayout } from './HandCardLayout.ts';
import { BezierTargetingArrow } from './BezierTargetingArrow.ts';
import { IntentIndicator } from './IntentIndicator.ts';
import { GameIcons } from './GameIcons.ts';
import { ACT_LORE, PROLOGUE_DIALOGUE, BOSS_DIALOGUES } from '../story/LoreDialogues.ts';
import { SvgCharacters } from '../vfx/SvgCharacters.ts';
import { SvgBackgrounds } from '../vfx/SvgBackgrounds.ts';
import { SanguoshaCardArt } from '../data/cards/SanguoshaCardArt.ts';

// Data imports
import { ALL_GENERALS, FACTION_INFO } from '../data/generals.ts';
import {
  ALL_WEAPONS,
  ALL_MOUNTS,
  ALL_TREASURES,
  SYNERGY_DEFINITIONS,
  checkActiveSynergies,
  getEffectiveEquipmentStats,
  getNormalEquipmentPool,
  rollStageEquipmentDrops
} from '../data/equipment.ts';
import {
  GENERAL_BOND_DEFINITIONS,
  GeneralBondDef,
  checkActiveGeneralBonds
} from '../data/general_bonds.ts';
import {
  getAllCards,
  getCardsForCharacter,
  getStarterDeckForGeneral
} from '../data/cards/card_registry.ts';
import {
  FACTION_HISTORIC_EVENTS,
  FactionHistoricEvent,
  FactionEventChoice
} from '../data/faction_events.ts';
import relicsData from '../../data/relics/relics.json';
import enemiesAct1 from '../../data/enemies/enemies_act1.json';
import enemiesAct2 from '../../data/enemies/enemies_act2.json';
import enemiesAct3 from '../../data/enemies/enemies_act3.json';
import enemiesAct4 from '../../data/enemies/enemies_act4.json';
import eventsData from '../../data/events/events.json';

export type GameScreen =
  | 'START_COVER'
  | 'FACTION_SELECT'
  | 'TITLE'
  | 'PROLOGUE'
  | 'MAP'
  | 'BATTLE'
  | 'REWARD'
  | 'REST'
  | 'SHOP'
  | 'EVENT'
  | 'TREASURE'
  | 'VICTORY'
  | 'DEFEAT';

export class GameApp {
  public screen: GameScreen = 'START_COVER';
  public runState: RunState;
  public soundEngine: SoundEngine;
  public vfxManager: VfxManager;
  public targetingArrow: BezierTargetingArrow;

  // Modals system
  public activeModal:
    | 'NONE'
    | 'SETTINGS'
    | 'ENCYCLOPEDIA'
    | 'QUIT_CONFIRM'
    | 'COMPENDIUM'
    | 'EQUIPMENT_VIEWER'
    | 'DECK_PILE_VIEWER'
    | 'SAVE_SLOTS'
    | 'HERO_CAMP' = 'NONE';
  public compendiumTab: 'DECK' | 'GENERAL_CARDS' | 'ALL_CARDS' = 'DECK';
  public pileViewerType: 'DRAW' | 'DISCARD' | 'EXHAUST' = 'DRAW';
  public previewUpgradedCards: boolean = false;
  public equipmentModalActiveSlot: 'WEAPON' | 'MOUNT' | 'TREASURE' = 'WEAPON';

  // Faction & General selection
  public selectedFactionTab: FactionId = 'SHU';
  public selectedGeneralForNewGame: CharacterId = 'GUAN_YU';

  // In-battle support general skill cooldown (0 = ready, >0 = turns remaining)
  public supportSkillCooldown: Record<string, number> = {};
  public battleStartHp: number = 80;

  // Settings
  public gameSettings: GameSettings = {
    sfxVolume: 0.8,
    bgmVolume: 0.8,
    battleSpeed: 1.0,
    screenShake: true,
    autoSave: true
  };

  // Battle session
  public currentBattle: BattleStateMachine | null = null;
  public draggingCard: CardData | null = null;
  public selectedCard: CardData | null = null;
  public hoveredCardIndex: number = -1;
  public dragStartX: number = 0;
  public dragStartY: number = 0;
  public isPointerDragging: boolean = false;

  // Reward session
  public rewardCards: CardData[] = [];
  public rewardGold: number = 0;
  public rewardRelic: RelicDef | null = null;
  public rewardEquipment: EquipmentItem | null = null;
  public rewardCardClaimed: boolean = false;
  public rewardBonusDesc: string = '';
  public rewardSourceTitle: string = '战斗凯旋 · 军威赫赫';

  // Event session
  public currentEvent: any = null;

  // Shop session
  public shopCards: Array<{ card: CardData; price: number; discount?: boolean }> = [];
  public shopRelics: Array<{ relic: RelicDef; price: number }> = [];
  public shopEquipments: Array<{ equipment: EquipmentItem; price: number }> = [];
  public shopHealUsed: boolean = false;
  public shopRemoveCount: number = 0;

  // Notification toast
  public toasts: string[] = [];

  constructor() {
    this.soundEngine = new SoundEngine();
    
    // Load persisted settings
    const savedSpeed = localStorage.getItem('game_settings_battle_speed');
    if (savedSpeed) {
      this.gameSettings.battleSpeed = parseFloat(savedSpeed) || 1.0;
    }
    const savedMute = localStorage.getItem('game_settings_is_muted');
    if (savedMute === '1') {
      this.gameSettings.isMuted = true;
      this.soundEngine.setMuted(true);
    }
    const savedVol = localStorage.getItem('game_settings_sfx_vol');
    if (savedVol) {
      const v = parseFloat(savedVol);
      if (!isNaN(v)) {
        this.gameSettings.sfxVolume = v;
        this.soundEngine.setVolume(v);
      }
    }
    const savedShake = localStorage.getItem('game_settings_screen_shake');
    if (savedShake !== null) {
      this.gameSettings.screenShake = savedShake === '1';
    }
    document.documentElement.style.setProperty('--game-speed', this.gameSettings.battleSpeed.toString());

    this.soundEngine.setBgmVolume(this.gameSettings.bgmVolume);
    const canvas = document.getElementById('vfx-canvas') as HTMLCanvasElement;
    this.vfxManager = new VfxManager(canvas);
    this.vfxManager.battleSpeed = this.gameSettings.battleSpeed;
    this.targetingArrow = new BezierTargetingArrow();
    this.runState = new RunState('GUAN_YU', 'SHU');

    this.initGlobalInputHandlers();
    this.render();
  }

  public setBattleSpeed(speed: number): void {
    this.gameSettings.battleSpeed = speed;
    localStorage.setItem('game_settings_battle_speed', speed.toString());
    document.documentElement.style.setProperty('--game-speed', speed.toString());
    if (this.vfxManager) {
      this.vfxManager.battleSpeed = speed;
    }
    if (this.currentBattle) {
      this.currentBattle.battleSpeed = speed;
    }
    this.soundEngine.playCardPlay();
    this.notify(`战阵推演战速已调整为 【${speed}x】！`);

    // Update speed buttons without tearing down DOM or interrupting combat animations
    document.querySelectorAll('.speed-btn').forEach((btn) => {
      const s = parseFloat((btn as HTMLElement).dataset.speed || '1.0');
      if (Math.abs(s - speed) < 0.05) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
    document.querySelectorAll('.quick-speed-btn').forEach((btn) => {
      btn.setAttribute('title', `点击快速切换战速 (当前 ${speed}x)`);
      const span = btn.querySelector('span');
      if (span) {
        span.textContent = `${speed}x`;
      }
    });
  }

  public toggleAudioMute(): void {
    const isMuted = this.soundEngine.toggleMute();
    this.gameSettings.isMuted = isMuted;
    localStorage.setItem('game_settings_is_muted', isMuted ? '1' : '0');
    this.notify(isMuted ? '已开启全军肃静（全局静音）' : '已鸣金开音（恢复音效）');

    // Update mute buttons without tearing down DOM or interrupting combat animations
    document.querySelectorAll('.quick-mute-btn').forEach((btn) => {
      btn.setAttribute('title', isMuted ? '已静音 (点击解除)' : '音效开启 (点击静音)');
      const span = btn.querySelector('span');
      if (span) {
        span.textContent = isMuted ? '静音' : '鸣金';
      }
    });
    document.querySelectorAll('.toggle-mute-btn').forEach((btn) => {
      btn.textContent = isMuted ? '已静音（点击解除）' : '音效开启（点击静音）';
    });
    const slider = document.getElementById('setting-sfx-volume') as HTMLInputElement;
    if (slider) {
      slider.value = isMuted ? '0' : this.soundEngine.masterVolume.toString();
    }
  }

  public notify(msg: string): void {
    this.toasts.push(msg);
    this.renderToast();
    setTimeout(() => {
      this.toasts.shift();
      this.renderToast();
    }, 3200);
  }

  private renderToast(): void {
    const el = document.getElementById('toast-container');
    if (!el) return;
    el.innerHTML = this.toasts.map((t) => `<div class="toast-message">${t}</div>`).join('');
  }

  public formatCardDescription(card: CardData, player?: any): string {
    if (!card || !card.description) return '';
    const stats: Record<string, number> = {
      ...(card.base_stats || {}),
      ...(card.upgraded && card.upgraded_stats ? card.upgraded_stats : {})
    };

    const strength = player?.buffs?.STRENGTH || 0;
    const dexterity = player?.buffs?.DEXTERITY || 0;

    return card.description.replace(/\{([a-zA-Z0-9_]+)\}/g, (_match, rawToken) => {
      const token = rawToken.toLowerCase();
      if (token === 'damage') {
        const base = stats['damage'] ?? 6;
        const total = Math.max(0, base + strength);
        if (strength > 0) {
          return `<b class="stat-num stat-dmg stat-boosted">${total}</b>`;
        } else if (strength < 0) {
          return `<b class="stat-num stat-dmg stat-nerfed">${total}</b>`;
        }
        return `<b class="stat-num stat-dmg">${total}</b>`;
      }
      if (token === 'block') {
        const blk = stats['block'] ?? 5;
        const total = Math.max(0, blk + dexterity);
        if (dexterity > 0) {
          return `<b class="stat-num stat-block stat-boosted">${total}</b>`;
        } else if (dexterity < 0) {
          return `<b class="stat-num stat-block stat-nerfed">${total}</b>`;
        }
        return `<b class="stat-num stat-block">${total}</b>`;
      }
      if (token === 'blade_stance' || token === 'blade_stand') {
        const val = stats['blade_stance'] ?? stats['blade_stand'] ?? 2;
        return `<b class="stat-num stat-blade_stance">${val}</b>`;
      }
      if (stats[token] !== undefined) {
        return `<b class="stat-num stat-${token}">${stats[token]}</b>`;
      }
      if (stats[rawToken] !== undefined) {
        return `<b class="stat-num stat-${token}">${stats[rawToken]}</b>`;
      }
      const fallback: Record<string, number> = {
        damage: 6,
        block: 5,
        heal: 5,
        draw: 2,
        boost: 4,
        oil: 6,
        blade_stance: 2,
        focus: 2,
        meta_scale: 4
      };
      return `<b class="stat-num">${fallback[token] ?? 4}</b>`;
    });
  }

  // === Sanguosha Physical Card Renderer (三国杀正统照片原画实体卡牌) ===
  public renderSanguoshaCardInner(card: CardData, isUpgradedPreview: boolean = false, player?: any): string {
    const suit = SanguoshaCardArt.getCardSuit(card);
    const rank = SanguoshaCardArt.getCardRank(card);
    const categoryLabel = SanguoshaCardArt.getCardCategoryLabel(card);
    const artUrl = SanguoshaCardArt.getCardIllustration(card);
    const flavorText = SanguoshaCardArt.getCardFlavor(card);
    const typeKey = card.type.toLowerCase();

    return `
      <!-- Sanguosha Card Outer Dark Three Kingdoms Frame (暗黑国风卡牌边框) -->
      <img src="/assets/cards/frame_dark_guofeng.png" class="sanguosha-frame-overlay frame-type-${typeKey}" alt="" draggable="false" />
      
      <!-- Sanguosha Top Badge: Poker Suit & Rank + Energy Seal -->
      <div class="sanguosha-header-badges">
        <div class="sanguosha-poker-tag poker-${suit.color} ${suit.color === 'heart' || suit.color === 'diamond' ? 'poker-red' : 'poker-black'}" title="${suit.name} ${rank}">
          <span class="poker-suit-symbol">${suit.symbol}</span>
          <span class="poker-rank-num">${rank}</span>
        </div>
        <div class="sanguosha-cost-seal" title="军令消耗: ${card.cost} 点">
          <span>${card.cost}</span>
        </div>
      </div>

      <!-- Sanguosha Category Plaque (基本·杀 / 锦囊·计 / 战法·阵) -->
      <div class="sanguosha-category-plaque">${categoryLabel}</div>

      <!-- Sanguosha Calligraphy Title Plate -->
      <div class="sanguosha-title-plate">
        <span class="sanguosha-title-text">${card.name}${isUpgradedPreview || card.upgraded ? '+' : ''}</span>
      </div>

      <!-- Sanguosha Center Photographic Art Window (绝非纯色块，真实照片级插画原画) -->
      <div class="sanguosha-art-window">
        <img src="${artUrl}" class="sanguosha-art-img" alt="${card.name}" draggable="false" onerror="this.onerror=null;this.src='/assets/cards/card_spear_pierce.jpg';" />
        <div class="sanguosha-art-vignette"></div>
      </div>

      <!-- Sanguosha Description Scroll Box -->
      <div class="sanguosha-desc-scroll">
        <div class="sanguosha-desc-text">${this.formatCardDescription(card, player)}</div>
      </div>

      <!-- Sanguosha Classical Poem / Battle Quote Footer -->
      <div class="sanguosha-flavor-footer">${flavorText}</div>
    `;
  }

  // --- Campaign / Life-Cycle Methods ---
  public startNewCampaign(generalId: CharacterId, faction: FactionId): void {
    this.runState = new RunState(generalId, faction);
    this.soundEngine.playWarDrum(1.5);
    this.screen = 'PROLOGUE';
    this.activeModal = 'NONE';
    this.notify(`主公誓师出征！【${ALL_GENERALS[generalId].name}】率军踏上中原战途！`);
    this.render();
  }

  public continueSavedGame(): void {
    const success = this.runState.loadFromStorage();
    if (success) {
      this.soundEngine.playMarch();
      this.activeModal = 'NONE';
      this.screen = 'MAP';
      this.notify(`重返三军大营！主公【${this.runState.characterName}】号令三军继续推进！`);
      this.render();
    } else {
      this.notify('未发现有效战役竹简存档，请开启新的征战！');
    }
  }

  public chooseNeowBlessing(type: 'GOLD' | 'HP' | 'CARD' | 'DRAW'): void {
    if (type === 'GOLD') {
      this.runState.addGold(120);
      this.notify('南华仙书赐福：获赠 120 铢军饷！');
    } else if (type === 'HP') {
      this.runState.modifyMaxHp(15);
      this.notify('南华仙书赐福：气血大增，最大生命 +15！');
    } else if (type === 'CARD') {
      const unupgraded = this.runState.deck.filter((c) => !c.upgraded);
      if (unupgraded.length > 0) {
        const picked = this.runState.rng.choice(unupgraded);
        this.runState.upgradeCard(picked);
        this.notify(`南华仙书赐福：淬炼战策，强化为《${picked.name}》！`);
      }
    } else if (type === 'DRAW') {
      this.runState.baseDrawPerTurn = (this.runState.baseDrawPerTurn || 5) + 1;
      this.notify('南华仙书赐福：文韬武略，每回合起手抽牌数 +1！');
    }

    this.soundEngine.playMarch();
    this.screen = 'MAP';
    this.render();
  }

  public enterNode(node: MapNode): void {
    const target = this.runState.advanceToNode(node.id);
    if (!target) return;

    this.soundEngine.playMarch();

    switch (target.type) {
      case 'BATTLE':
        this.startBattle(false);
        break;
      case 'ELITE':
        this.startBattle(true);
        break;
      case 'BOSS':
        this.startBossBattle();
        break;
      case 'REST':
        this.screen = 'REST';
        this.render();
        break;
      case 'SHOP':
        this.openShop();
        break;
      case 'EVENT':
        this.openEvent();
        break;
      case 'TREASURE':
        this.openTreasure();
        break;
      case 'HERO_CAMP':
        this.activeModal = 'HERO_CAMP';
        this.soundEngine.playVictory();
        this.notify('进驻帅帐点将台！主公可在此调换出阵主帅与三位副将！');
        this.render();
        break;
    }
  }

  public getEnemiesPoolForAct(): EnemyDef[] {
    switch (this.runState.act) {
      case 1:
        return enemiesAct1 as unknown as EnemyDef[];
      case 2:
        return enemiesAct2 as unknown as EnemyDef[];
      case 3:
        return enemiesAct3 as unknown as EnemyDef[];
      case 4:
      default:
        return enemiesAct4 as unknown as EnemyDef[];
    }
  }

  public startBattle(isElite: boolean): void {
    const pool = this.getEnemiesPoolForAct();
    let enemyDefs: EnemyDef[] = [];

    if (isElite) {
      const elite = pool.find((e) => e.enemy_id.startsWith('elite_'));
      if (elite) enemyDefs = [elite];
    } else {
      const regulars = pool.filter((e) => e.enemy_id.startsWith('enemy_'));
      if (regulars.length > 0) {
        const count = this.runState.rng.range(1, Math.min(2, regulars.length));
        const picked = this.runState.rng.shuffle(regulars).slice(0, count);
        enemyDefs = picked;
      }
    }

    if (enemyDefs.length === 0) {
      enemyDefs = [pool[0]];
    }

    if (isElite && enemyDefs[0]) {
      const eliteQuotes: Record<string, string> = {
        elite_guan_hai: '管亥：「黄巾铁骨，岂惧尔等官军小将！吃我一刀！」',
        elite_gao_shun: '高顺：「陷阵之志，有死无生！」',
        elite_dian_wei: '典韦：「主公在此，谁敢近前一步？恶来双戟在此！」'
      };
      const quote = eliteQuotes[enemyDefs[0].enemy_id];
      if (quote) this.notify(quote);
    }

    this.initBattleSession(enemyDefs);
  }

  public startBossBattle(): void {
    const pool = this.getEnemiesPoolForAct();
    const boss = pool.find((e) => e.enemy_id.startsWith('boss_')) || pool[pool.length - 1];
    const bossQuotes: Record<string, string> = {
      boss_zhang_jiao: '天公将军·张角：「苍天已死，黄天当立！岁在甲子，天下大吉！」',
      boss_lv_bu: '虎牢飞将·吕布：「人中吕布，马中赤兔！虎牢关前，何人敢与我一战？！」',
      boss_cao_cao: '魏武丞相·曹操：「对酒当歌，人生几何！天下英雄，唯使君与操耳！」',
      boss_destiny_spirit: '大魏太傅·司马懿：「善败者不亡，能忍乃大谋！渭水高垒在此，请君入阵！」'
    };
    if (boss && bossQuotes[boss.enemy_id]) {
      this.notify(bossQuotes[boss.enemy_id]);
    }
    this.initBattleSession([boss]);
  }

  private initBattleSession(enemyDefs: EnemyDef[]): void {
    this.selectedCard = null;
    this.draggingCard = null;
    this.supportSkillCooldown = {};
    this.battleStartHp = this.runState.currentHp;

    const gen = ALL_GENERALS[this.runState.characterId];

    // Compute extra attack/block/energy from weapon/mount/treasure equipment with effective discount logic
    const effWeapon = this.runState.equipment.weapon
      ? getEffectiveEquipmentStats(this.runState.equipment.weapon, this.runState.characterId).stats
      : {};
    const effMount = this.runState.equipment.mount
      ? getEffectiveEquipmentStats(this.runState.equipment.mount, this.runState.characterId).stats
      : {};
    const effTreasure = this.runState.equipment.treasure
      ? getEffectiveEquipmentStats(this.runState.equipment.treasure, this.runState.characterId).stats
      : {};

    let totalMaxHp = this.runState.maxHp;
    let extraEnergy = gen ? (gen.energy > 3 ? gen.energy - 3 : 0) : 0;
    if (effWeapon.energyBonus) extraEnergy += effWeapon.energyBonus;
    if (effMount.energyBonus) extraEnergy += effMount.energyBonus;
    if (effTreasure.energyBonus) extraEnergy += effTreasure.energyBonus;

    const playerUnit = new PlayerUnit(
      this.runState.characterId,
      this.runState.characterName,
      this.runState.characterTitle,
      totalMaxHp,
      this.runState.currentHp
    );

    if (extraEnergy > 0) {
      playerUnit.maxEnergy = 3 + extraEnergy;
      playerUnit.energy = playerUnit.maxEnergy;
    }

    // Apply initial synergy / equipment buffs
    if (effWeapon.damageBonus) {
      playerUnit.addBuff('STRENGTH', Math.max(1, Math.floor(effWeapon.damageBonus / 3)));
    }
    if (effWeapon.thornsBonus) {
      playerUnit.addBuff('THORNS', effWeapon.thornsBonus);
    }
    if (effMount.blockBonus) {
      playerUnit.gainBlock(effMount.blockBonus);
    }

    // General trait initial buffs
    if (this.runState.characterId === 'XIAHOU_DUN') {
      playerUnit.addBuff('THORNS', 3);
    } else if (this.runState.characterId === 'GUAN_YU') {
      playerUnit.addBuff('BLADE_STANCE', 2);
    } else if (this.runState.characterId === 'LIU_BEI') {
      playerUnit.addBuff('STRENGTH', 1);
      playerUnit.gainBlock(6);
    } else if (this.runState.characterId === 'YUAN_SHAO') {
      playerUnit.addBuff('STRENGTH', 2);
    } else if (this.runState.characterId === 'YUAN_SHU') {
      playerUnit.gainBlock(15);
      this.runState.addGold(20);
    }

    // 周目递增难度逻辑：根据当前周目数动态提升敌军气血、伤害与坚甲
    const scaling = this.runState.getEnemyScaling();
    const enemyUnits = enemyDefs.map((def, idx) => {
      const baseHp = this.runState.rng.range(def.max_hp_range[0], def.max_hp_range[1]);
      const scaledHp = Math.round(baseHp * scaling.hpMultiplier);
      const enemy = new EnemyUnit(def, scaledHp, idx);
      if (scaling.bonusBlock > 0) {
        enemy.gainBlock(scaling.bonusBlock);
      }
      if (this.runState.cycle > 1) {
        enemy.addBuff('STRENGTH', Math.min(6, this.runState.cycle - 1));
      }
      return enemy;
    });

    if (this.runState.cycle > 1) {
      this.notify(`【${scaling.cycleTitle}】敌军戒备森严：全属性强化，气血 +${Math.round((scaling.hpMultiplier - 1) * 100)}%！`);
    }

    const deckManager = new DeckManager(this.runState.rng);
    deckManager.initialize(this.runState.deck);

    const orbManager =
      this.runState.characterId === 'ZHUGE_LIANG' ? new OrbManager(3) : (null as any);

    const actionQueue = new ActionQueueManager();
    const eventBus = new EventBus();
    const damagePipeline = new DamagePipeline();

    this.currentBattle = new BattleStateMachine(
      playerUnit,
      enemyUnits,
      deckManager,
      orbManager,
      actionQueue,
      eventBus,
      damagePipeline,
      this.runState.relics,
      this.runState.rng,
      this.vfxManager,
      this.soundEngine,
      (msg) => this.notify(msg),
      (victory) => this.handleBattleEnded(victory),
      () => {
        if (this.screen === 'BATTLE') {
          this.updateBattleScreenDom();
        } else {
          this.render();
        }
      }
    );
    this.currentBattle.battleSpeed = this.gameSettings.battleSpeed;
    this.currentBattle.baseDrawPerTurn = this.runState.baseDrawPerTurn || 5;
    this.currentBattle.onPlayerTurnBeginHook = () => {
      for (const gid of Object.keys(this.supportSkillCooldown)) {
        if (this.supportSkillCooldown[gid] > 0) {
          this.supportSkillCooldown[gid]--;
        }
      }
    };

    // Apply active synergy combat triggers
    if (this.runState.activeSynergies.length > 0) {
      this.runState.activeSynergies.forEach((syn) => {
        if (syn.id === 'syn_guan_yu_wusheng') {
          playerUnit.addBuff('BLADE_STANCE', 3);
          this.notify(`【羁绊共鸣】武圣临世！关羽起手获得 3 点【刀势】！`);
        } else if (syn.id === 'syn_cao_cao_tianxia') {
          playerUnit.gainEnergy(1);
          enemyUnits.forEach((e) => {
            e.addBuff('WEAK', 2);
            e.addBuff('VULNERABLE', 2);
          });
          this.notify(`【羁绊共鸣】天下归心！曹操威慑全军，施加怯战与破绽！`);
        } else if (syn.id === 'syn_zhao_yun_changsheng') {
          playerUnit.gainBlock(12);
          this.notify(`【羁绊共鸣】龙战于野！赵云开局筑起 12 点龙胆格挡！`);
        } else if (syn.id === 'syn_zhou_yu_chibi') {
          enemyUnits.forEach((e) => e.addBuff('OIL_BURN', 4));
          this.notify(`【羁绊共鸣】红莲破阵！周瑜开局给全场施加 4 层火油！`);
        } else if (syn.id === 'syn_gan_ning_baiqi') {
          playerUnit.addBuff('DART_BOOST', 6);
          this.notify(`【羁绊共鸣】百骑劫营！甘宁暗器伤害提升 6 点！`);
        } else if (syn.id === 'syn_liu_bei_zhaolie') {
          playerUnit.gainBlock(15);
          playerUnit.addBuff('STRENGTH', 2);
          this.notify(`【羁绊共鸣】桃园昭烈！刘备起手获得 15 点坚甲与 2 点武力！`);
        } else if (syn.id === 'syn_yuan_shao_mengzhu') {
          playerUnit.addBuff('STRENGTH', 3);
          this.notify(`【羁绊共鸣】盟主天威！袁绍号令全军，初始武力提升 3 点！`);
        } else if (syn.id === 'syn_yuan_shu_pretender') {
          playerUnit.gainBlock(20);
          enemyUnits.forEach((e) => e.addBuff('POISON', 3));
          this.notify(`【羁绊共鸣】淮南僭号！袁术掠夺敌势，全场施加 3 层剧毒！`);
        }
      });
    }

    // Apply active General Bonds (主将与辅助副将专属羁绊加成)
    if (this.runState.activeGeneralBonds.length > 0) {
      this.runState.activeGeneralBonds.forEach((bond) => {
        this.notify(`【将星专属羁绊】${bond.name} 触发！${bond.effectDesc}`);
        if (bond.buffs.maxHpBonus) {
          playerUnit.maxHp += bond.buffs.maxHpBonus;
          playerUnit.currentHp = Math.min(playerUnit.maxHp, playerUnit.currentHp + bond.buffs.maxHpBonus);
        }
        if (bond.buffs.blockBonusPerTurn) {
          this.currentBattle!.bondBlockPerTurn += bond.buffs.blockBonusPerTurn;
        }
        if (bond.buffs.drawBonus) {
          this.currentBattle!.bondExtraDraw += bond.buffs.drawBonus;
        }
        if (bond.buffs.lethalImmunity) {
          this.currentBattle!.hasLethalImmunity = true;
        }
        if (bond.buffs.energyBonus) {
          playerUnit.maxEnergy = Math.min(9, playerUnit.maxEnergy + bond.buffs.energyBonus);
          playerUnit.energy = playerUnit.maxEnergy;
        }
        if (bond.buffs.bleedOrVulnerableAtStart) {
          enemyUnits.forEach((e) => {
            e.addBuff('VULNERABLE', 2);
            e.addBuff('WEAK', 1);
          });
        }
        if (bond.buffs.firstTurnCrit) {
          playerUnit.addBuff('STRENGTH', 3);
        }
        if (bond.buffs.damagePercentBonus) {
          playerUnit.addBuff('STRENGTH', Math.max(1, Math.round(bond.buffs.damagePercentBonus / 10)));
        }
        if (bond.buffs.counterDamage) {
          playerUnit.addBuff('THORNS', bond.buffs.counterDamage);
        }
      });
    }

    this.soundEngine.playWarDrum(1.2);
    this.screen = 'BATTLE';
    this.render();
    this.currentBattle.startBattle().then(() => {
      if (this.screen === 'BATTLE') {
        this.updateBattleScreenDom();
      } else {
        this.render();
      }
    });
  }

  private handleBattleEnded(victory: boolean): void {
    if (!this.currentBattle) return;

    this.runState.currentHp = Math.min(
      this.runState.maxHp,
      Math.max(0, this.currentBattle.player.currentHp)
    );

    if (victory) {
      const isBoss = this.currentBattle.enemies.some((e) => e.enemy_id.startsWith('boss_'));
      const isElite = this.currentBattle.enemies.some((e) => e.enemy_id.startsWith('elite_'));

      const bossEnemy = this.currentBattle.enemies.find((e) => e.enemy_id.startsWith('boss_'));
      if (bossEnemy && BOSS_DIALOGUES[bossEnemy.enemy_id]) {
        const dialog = BOSS_DIALOGUES[bossEnemy.enemy_id].postVictory;
        if (dialog.length > 0) {
          this.notify(`${dialog[0].speaker}：“${dialog[0].text}”`);
        }
      }

      // 战后整军裹伤回血（普通战 +8%，精英战 +14%）
      const postHealPct = isBoss ? 0.45 : isElite ? 0.14 : 0.08;
      const postHealAmt = Math.max(isElite ? 8 : 4, Math.round(this.runState.maxHp * postHealPct));
      const beforeHp = this.runState.currentHp;
      this.runState.heal(postHealAmt);
      const actualPostHeal = this.runState.currentHp - beforeHp;
      if (actualPostHeal > 0) {
        this.notify(`战后整军裹伤，恢复 ${actualPostHeal} 点气血！`);
      }

      // 战场表现评价奖赏（无伤完胜 / 速战克敌）
      const turnsTaken = this.currentBattle.turnCount || 1;
      const tookZeroDamage = this.runState.currentHp >= this.battleStartHp;
      const fastWin = turnsTaken <= 3;
      const perfBonusGold = (tookZeroDamage ? 15 : 0) + (fastWin ? 10 : 0);
      const bondGoldMult =
        1 +
        this.runState.activeGeneralBonds.reduce(
          (sum, b) => sum + (b.buffs.goldBonusPercent || 0) / 100,
          0
        );

      const bonusTags: string[] = [];
      if (tookZeroDamage) bonusTags.push('无伤完胜 +15铢 & 稀有率提升');
      if (fastWin) bonusTags.push(`速胜克敌(${turnsTaken}回合) +10铢`);

      // 按关卡规则随机生成战利品（铜钱、加权稀有度战策、兵符、及神兵/寻常军备）
      const actBonus = (this.runState.act - 1) * (isBoss ? 14 : isElite ? 8 : 5);
      const baseGold =
        (isBoss
          ? this.runState.rng.range(90, 120)
          : isElite
          ? this.runState.rng.range(48, 65)
          : this.runState.rng.range(24, 36)) +
        actBonus +
        perfBonusGold;
      this.rewardGold = Math.round(baseGold * bondGoldMult);
      this.runState.addGold(this.rewardGold);

      this.rewardCardClaimed = false;
      this.rewardSourceTitle = isBoss
        ? '斩将夺关 · 大捷凯旋'
        : isElite
        ? '力克强敌 · 战功卓著'
        : '战斗凯旋 · 军威赫赫';
      this.rewardBonusDesc = bonusTags.length > 0 ? `军功评价：${bonusTags.join(' · ')}` : '';

      const fullPool = getCardsForCharacter(this.runState.characterId).filter(
        (c) => c.rarity !== 'STATUS' && c.rarity !== 'CURSE'
      );
      const rareBoost = tookZeroDamage ? 12 : 0;
      const rarityWeights: Record<string, number> = isBoss
        ? { COMMON: 0, UNCOMMON: 15, RARE: 85 }
        : isElite
        ? { COMMON: 24, UNCOMMON: 52, RARE: 24 + rareBoost }
        : { COMMON: Math.max(40, 64 - rareBoost), UNCOMMON: 28, RARE: 8 + rareBoost };

      const chosenCards: CardData[] = [];
      const usedIds = new Set<string>();
      for (let i = 0; i < 3 && fullPool.length > usedIds.size; i++) {
        const totalW = rarityWeights.COMMON + rarityWeights.UNCOMMON + rarityWeights.RARE;
        const roll = this.runState.rng.next() * totalW;
        const targetRarity =
          roll < rarityWeights.RARE
            ? 'RARE'
            : roll < rarityWeights.RARE + rarityWeights.UNCOMMON
            ? 'UNCOMMON'
            : 'COMMON';
        let candidates = fullPool.filter((c) => c.rarity === targetRarity && !usedIds.has(c.id));
        if (candidates.length === 0) {
          candidates = fullPool.filter((c) => !usedIds.has(c.id));
        }
        // Favor character-signature cards (~62% weight boost) while keeping neutral pool accessible
        const ownGens = candidates.filter((c) => c.character === this.runState.characterId);
        const picked =
          ownGens.length > 0 && this.runState.rng.next() < 0.62
            ? this.runState.rng.choice(ownGens)
            : this.runState.rng.choice(candidates);
        if (picked) {
          usedIds.add(picked.id);
          chosenCards.push(JSON.parse(JSON.stringify(picked)));
        }
      }
      this.rewardCards = chosenCards;

      this.rewardRelic = null;
      this.rewardEquipment = null;

      // 兵符掉落规则：精英/首领必掉，普通关卡 20% 几率随机获得传世兵符
      const availableRelics = (relicsData as RelicDef[]).filter(
        (r) => !this.runState.relics.some((existing) => existing.id === r.id)
      );
      if (availableRelics.length > 0 && (isElite || isBoss || this.runState.rng.next() < 0.2)) {
        const relicPool =
          !isElite && !isBoss
            ? availableRelics.filter((r) => r.rarity === 'COMMON' || r.rarity === 'UNCOMMON')
            : availableRelics;
        if (relicPool.length > 0) {
          this.rewardRelic = this.runState.rng.choice(relicPool);
        }
      }

      // 装备与专属神兵掉落规则：
      // 使用 enemy_id + runSeed rng 精准匹配专属神兵掉落表；普通关 22%，精英 75%，首领 100%！
      const primaryEnemy = this.currentBattle?.enemies[0];
      const enemyId = primaryEnemy ? primaryEnemy.enemy_id : '';
      const nodeType: MapNodeType = isBoss ? 'BOSS' : isElite ? 'ELITE' : 'BATTLE';
      const potentialDrops = rollStageEquipmentDrops(enemyId, nodeType, this.runState.act, this.runState.rng);
      const unownedDrops = potentialDrops.filter(
        (it) =>
          this.runState.equipment.weapon?.id !== it.id &&
          this.runState.equipment.mount?.id !== it.id &&
          this.runState.equipment.treasure?.id !== it.id &&
          !this.runState.inventoryEquipment.some((ie) => ie.id === it.id)
      );
      if (unownedDrops.length > 0) {
        this.rewardEquipment = unownedDrops[0];
      }

      if (isBoss) {
        if (this.runState.act >= 4) {
          this.soundEngine.playVictory();
          this.vfxManager.triggerVictoryAnimation('player');
          this.screen = 'VICTORY';
          this.render();
          return;
        } else {
          this.runState.nextAct();
          this.notify(`平定第 ${this.runState.act - 1} 幕战局，全军重整旗鼓进军下一幕！`);
        }
      }

      this.soundEngine.playVictory();
      this.vfxManager.triggerVictoryAnimation('player');
      setTimeout(() => {
        this.screen = 'REWARD';
        this.render();
      }, 700);
    } else {
      this.soundEngine.playDefeat();
      this.vfxManager.triggerDefeatAnimation('player');
      setTimeout(() => {
        this.screen = 'DEFEAT';
        this.render();
      }, 900);
    }
  }

  // --- Support General Tactical Call (3-turn cooldown, full 35 generals) ---
  public triggerSupportSkill(generalId: CharacterId): void {
    if (!this.currentBattle) return;
    if (this.currentBattle.phase !== 'PLAYER_ACTION') return;
    if ((this.supportSkillCooldown[generalId] || 0) > 0) return;

    const gen = ALL_GENERALS[generalId];
    if (!gen) return;

    this.supportSkillCooldown[generalId] = 3;
    this.soundEngine.playWarDrum(1.3);
    this.soundEngine.playCharacterVoice(generalId, 'crit');
    this.notify(`【副将援护】${gen.name} 施展 ${gen.supportSkillName}！（冷却 3 回合）`);

    const aliveEnemies = this.currentBattle.enemies.filter((e) => !e.isDead());
    const firstAlive = aliveEnemies[0];
    const target = firstAlive || this.currentBattle.player;
    this.vfxManager.playGeneralAttackVfx(generalId, target, true, true);

    const dealSupportDamage = (enemy: EnemyUnit, amt: number, dmgType: string = 'NORMAL') => {
      const unblocked = enemy.takeDamage(amt, dmgType);
      this.vfxManager.spawnDamageText(enemy, amt, dmgType, true);
      this.vfxManager.updateUnitHpBarWithGhost(enemy.id, enemy.currentHp, enemy.maxHp);
      return unblocked;
    };

    switch (generalId) {
      case 'GUAN_YU':
        aliveEnemies.forEach((e) => {
          dealSupportDamage(e, 10, 'NORMAL');
          e.addBuff('FRAIL', 1);
        });
        break;
      case 'ZHAO_YUN':
        this.currentBattle.player.gainBlock(10);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 10, 'BLOCK');
        delete this.currentBattle.player.buffs.WEAK;
        delete this.currentBattle.player.buffs.VULNERABLE;
        break;
      case 'ZHUGE_LIANG':
        this.currentBattle.player.gainEnergy(1);
        this.currentBattle.deckManager.drawMultiple(2);
        break;
      case 'ZHANG_FEI':
        aliveEnemies.forEach((e) => {
          e.addBuff('WEAK', 1);
          e.addBuff('VULNERABLE', 1);
        });
        break;
      case 'MA_CHAO':
        if (firstAlive) {
          dealSupportDamage(firstAlive, 11, 'NORMAL');
          firstAlive.addBuff('VULNERABLE', 1);
        }
        break;
      case 'HUANG_ZHONG':
        if (firstAlive) {
          dealSupportDamage(firstAlive, 12, 'NORMAL');
        }
        break;
      case 'PANG_TONG':
        aliveEnemies.forEach((e) => {
          e.addBuff('OIL_BURN', 3);
          e.addBuff('VULNERABLE', 1);
        });
        break;
      case 'JIANG_WEI':
        this.currentBattle.player.gainBlock(7);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 7, 'BLOCK');
        if (firstAlive) dealSupportDamage(firstAlive, 8, 'NORMAL');
        break;
      case 'WEI_YAN':
        if (firstAlive) {
          dealSupportDamage(firstAlive, 12, 'NORMAL');
          this.currentBattle.player.heal(3);
          this.vfxManager.spawnDamageText(this.currentBattle.player, 3, 'HEAL');
        }
        break;
      case 'CAO_CAO':
        this.currentBattle.player.addBuff('STRENGTH', 1);
        this.currentBattle.player.gainBlock(7);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 7, 'BLOCK');
        break;
      case 'XIAHOU_DUN':
        this.currentBattle.player.addBuff('THORNS', 3);
        this.currentBattle.player.gainBlock(9);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 9, 'BLOCK');
        break;
      case 'XIAHOU_YUAN':
        aliveEnemies.forEach((e) => dealSupportDamage(e, 8, 'NORMAL'));
        break;
      case 'XU_CHU':
        this.currentBattle.player.gainBlock(12);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 12, 'BLOCK');
        if (firstAlive) dealSupportDamage(firstAlive, 9, 'NORMAL');
        break;
      case 'ZHANG_LIAO':
        if (firstAlive) {
          dealSupportDamage(firstAlive, 11, 'NORMAL');
          firstAlive.addBuff('VULNERABLE', 1);
        }
        break;
      case 'SIMA_YI':
        this.currentBattle.player.gainBlock(8);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 8, 'BLOCK');
        if (firstAlive) firstAlive.addBuff('WEAK', 2);
        break;
      case 'DIAN_WEI':
        if (firstAlive) dealSupportDamage(firstAlive, 13, 'NORMAL');
        break;
      case 'GUO_JIA':
        this.currentBattle.deckManager.drawMultiple(2);
        this.currentBattle.player.gainEnergy(1);
        break;
      case 'XU_HUANG':
        if (firstAlive) {
          firstAlive.block = 0;
          dealSupportDamage(firstAlive, 10, 'NORMAL');
        }
        break;
      case 'ZHEN_JI':
        this.currentBattle.player.gainBlock(8);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 8, 'BLOCK');
        this.currentBattle.player.heal(5);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 5, 'HEAL');
        break;
      case 'SUN_QUAN':
        this.currentBattle.player.gainBlock(8);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 8, 'BLOCK');
        this.currentBattle.deckManager.drawMultiple(1);
        this.currentBattle.player.gainEnergy(1);
        break;
      case 'ZHOU_YU':
        aliveEnemies.forEach((e) => {
          dealSupportDamage(e, 9, 'FIRE');
          e.addBuff('OIL_BURN', 3);
        });
        break;
      case 'GAN_NING':
        this.currentBattle.player.addBuff('DART_BOOST', 3);
        this.currentBattle.deckManager.drawMultiple(1);
        break;
      case 'SUN_CE':
        if (firstAlive) {
          dealSupportDamage(firstAlive, 6, 'NORMAL');
          if (!firstAlive.isDead()) dealSupportDamage(firstAlive, 6, 'NORMAL');
        }
        break;
      case 'LU_XUN':
        aliveEnemies.forEach((e) => {
          e.addBuff('OIL_BURN', 3);
          dealSupportDamage(e, 7, 'FIRE');
        });
        break;
      case 'TAISHI_CI':
        if (firstAlive) {
          dealSupportDamage(firstAlive, 6, 'NORMAL');
          if (!firstAlive.isDead()) dealSupportDamage(firstAlive, 6, 'NORMAL');
        }
        break;
      case 'LU_MENG':
        if (firstAlive) dealSupportDamage(firstAlive, 10, 'NORMAL');
        this.currentBattle.player.gainBlock(5);
        break;
      case 'HUANG_GAI':
        this.currentBattle.player.loseHpDirectly(2);
        aliveEnemies.forEach((e) => dealSupportDamage(e, 13, 'FIRE'));
        break;
      case 'SUN_SHANGXIANG':
        this.currentBattle.player.heal(4);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 4, 'HEAL');
        if (firstAlive) dealSupportDamage(firstAlive, 7, 'NORMAL');
        break;
      case 'LU_BU':
        aliveEnemies.forEach((e) => dealSupportDamage(e, 11, 'NORMAL'));
        break;
      case 'DIAO_CHAN':
        this.currentBattle.player.gainBlock(7);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 7, 'BLOCK');
        if (firstAlive) firstAlive.addBuff('WEAK', 2);
        break;
      case 'ZHANG_JIAO':
        aliveEnemies.forEach((e) => dealSupportDamage(e, 9, 'THUNDER'));
        break;
      case 'YUAN_SHAO':
        this.currentBattle.player.addBuff('STRENGTH', 2);
        this.currentBattle.deckManager.drawMultiple(1);
        break;
      case 'YUAN_SHU':
        this.currentBattle.player.gainBlock(9);
        this.runState.addGold(15);
        this.notify('【仲家征赋】额外筹措军饷 +15 铢！');
        break;
      case 'GONGSUN_ZAN':
        aliveEnemies.forEach((e) => dealSupportDamage(e, 9, 'NORMAL'));
        this.currentBattle.player.gainBlock(5);
        break;
      case 'LIU_BEI':
        this.currentBattle.player.heal(6);
        this.vfxManager.spawnDamageText(this.currentBattle.player, 6, 'HEAL');
        this.currentBattle.player.gainBlock(8);
        this.currentBattle.deckManager.drawMultiple(1);
        break;
    }

    if (this.currentBattle.checkBattleEnd()) return;

    if (this.screen === 'BATTLE') {
      this.updateBattleScreenDom();
    } else {
      this.render();
    }
  }

  // --- Card Execution Handling ---
  public tryPlayCard(card: CardData, targetEnemy?: EnemyUnit): void {
    if (!this.currentBattle) return;

    if (!this.currentBattle.canPlayCard(card)) {
      this.soundEngine.playBlock();
      if (this.currentBattle.player.energy < card.cost) {
        this.notify('军令不足！无法使用此牌');
      } else {
        this.notify('行动结算中，请稍候...');
      }
      return;
    }

    const aliveEnemies = this.currentBattle.enemies.filter((e) => !e.isDead());

    if (card.target === 'SINGLE_ENEMY') {
      if (targetEnemy) {
        this.executeCardOnTarget(card, targetEnemy);
      } else if (aliveEnemies.length === 1) {
        this.executeCardOnTarget(card, aliveEnemies[0]);
      } else {
        this.selectedCard = card;
        this.notify(`已选择《${card.name}》，请点击指定攻击目标！`);
        this.updateBattleScreenDom();
      }
    } else {
      this.executeCardOnTarget(card);
    }
  }

  private executeCardOnTarget(card: CardData, target?: EnemyUnit): void {
    if (!this.currentBattle) return;
    this.selectedCard = null;
    this.draggingCard = null;
    this.targetingArrow.hide();

    this.currentBattle.playCard(card, target).then(() => {
      if (this.screen === 'BATTLE') {
        this.updateBattleScreenDom();
      } else {
        this.render();
      }
    });
  }

  public openRestSite(): void {
    this.screen = 'REST';
    this.render();
  }

  public doRestHeal(): void {
    const healAmount = Math.max(20, Math.floor(this.runState.maxHp * 0.45));
    const healed = this.runState.heal(healAmount);
    this.soundEngine.playHeal();
    this.notify(`在军帐中整军休憩，恢复了 ${healed} 点气血！`);
    this.screen = 'MAP';
    this.render();
  }

  public doRestForge(cardId: string): void {
    const card = this.runState.deck.find((c) => c.id === cardId && !c.upgraded);
    if (card) {
      this.runState.upgradeCard(card);
      const smallHeal = Math.max(4, Math.floor(this.runState.maxHp * 0.12));
      const healed = this.runState.heal(smallHeal);
      this.soundEngine.playHeavyHit();
      this.notify(`军械司炉火淬炼，成功将《${card.name}》强化，并敷药恢复 ${healed} 点气血！`);
    }
    this.screen = 'MAP';
    this.render();
  }

  public doRestMedical(): void {
    this.runState.modifyMaxHp(6);
    const healAmount = Math.max(12, Math.floor(this.runState.maxHp * 0.25));
    const healed = this.runState.heal(healAmount);
    this.soundEngine.playHeal();
    this.notify(`随军名医调理经脉：气血上限 +6，并恢复 ${healed} 点气血！`);
    this.screen = 'MAP';
    this.render();
  }

  public doSwitchGeneral(generalId: CharacterId): void {
    const success = this.runState.swapMainGeneral(generalId);
    if (success) {
      this.soundEngine.playCharacterVoice(generalId, 'select');
      this.notify(`帅营令旗变换！主将切换为【${ALL_GENERALS[generalId].name}】！专属神兵羁绊即时生效！`);
      this.render();
    } else {
      const check = this.runState.canSwapToGeneral(generalId);
      this.notify(check.reason || '当前周目不可切换为主帅！');
    }
  }

  public openShop(): void {
    this.shopHealUsed = false;
    const cardPool = getCardsForCharacter(this.runState.characterId).filter(
      (c) => c.rarity !== 'STATUS' && c.rarity !== 'CURSE'
    );
    const pickedCards = this.runState.rng.shuffle(cardPool).slice(0, 4);
    const discountIdx = pickedCards.length > 0 ? this.runState.rng.range(0, pickedCards.length - 1) : -1;
    this.shopCards = pickedCards.map((c, idx) => {
      const basePrice = c.rarity === 'RARE' ? 115 : c.rarity === 'UNCOMMON' ? 72 : 42;
      const isDiscount = idx === discountIdx;
      return {
        card: JSON.parse(JSON.stringify(c)),
        price: isDiscount ? Math.round(basePrice * 0.65) : basePrice,
        discount: isDiscount
      };
    });

    const availableRelics = (relicsData as RelicDef[]).filter(
      (r) => !this.runState.relics.some((existing) => existing.id === r.id)
    );
    this.shopRelics = this.runState.rng.shuffle(availableRelics).slice(0, 2).map((r) => ({
      relic: r,
      price: r.rarity === 'BOSS' || r.rarity === 'RARE' ? 165 : r.rarity === 'UNCOMMON' ? 130 : 95
    }));

    // 商店只售卖普通军备（非专属装备），绝不出售专属神兵！
    const normalItems = getNormalEquipmentPool().filter(
      (it) =>
        this.runState.equipment.weapon?.id !== it.id &&
        this.runState.equipment.mount?.id !== it.id &&
        this.runState.equipment.treasure?.id !== it.id &&
        !this.runState.inventoryEquipment.some((ie) => ie.id === it.id)
    );
    this.shopEquipments = this.runState.rng.shuffle(normalItems).slice(0, 3).map((e) => ({
      equipment: e,
      price: e.goldPrice || 70
    }));

    this.screen = 'SHOP';
    this.render();
  }

  public buyCard(index: number): void {
    const item = this.shopCards[index];
    if (!item) return;
    if (this.runState.spendGold(item.price)) {
      this.runState.addCard(item.card);
      this.shopCards.splice(index, 1);
      this.soundEngine.playGoldCoins();
      this.notify(`从西域行商处购得《${item.card.name}》！`);
      this.render();
    } else {
      this.notify('军资铜钱不足！');
    }
  }

  public buyRelic(index: number): void {
    const item = this.shopRelics[index];
    if (!item) return;
    if (this.runState.spendGold(item.price)) {
      this.runState.addRelic(item.relic);
      this.shopRelics.splice(index, 1);
      this.soundEngine.playGoldCoins();
      this.notify(`佩戴兵符【${item.relic.name}】！`);
      this.render();
    } else {
      this.notify('军资铜钱不足！');
    }
  }

  public buyEquipment(index: number): void {
    const item = this.shopEquipments[index];
    if (!item) return;
    if (this.runState.spendGold(item.price)) {
      this.runState.equipItem(item.equipment);
      this.shopEquipments.splice(index, 1);
      this.soundEngine.playGoldCoins();
      this.notify(`购入绝世神兵【${item.equipment.name}】并直接装配！`);
      this.render();
    } else {
      this.notify('军资铜钱不足！');
    }
  }

  public buyShopHeal(): void {
    if (this.shopHealUsed) return;
    if (this.runState.currentHp >= this.runState.maxHp) {
      this.notify('主公气血充盈，无需煎药！');
      return;
    }
    if (this.runState.spendGold(45)) {
      this.shopHealUsed = true;
      const healAmt = Math.max(15, Math.floor(this.runState.maxHp * 0.35));
      const actual = this.runState.heal(healAmt);
      this.soundEngine.playHeal();
      this.notify(`医官煎药调理：恢复 ${actual} 点气血！`);
      this.render();
    } else {
      this.notify('军资铜钱不足 45 铢！');
    }
  }

  public removeCardFromShop(cardId: string): void {
    const cost = 45 + this.shopRemoveCount * 15;
    if (this.runState.spendGold(cost)) {
      if (this.runState.removeCard(cardId)) {
        this.shopRemoveCount++;
        this.soundEngine.playSlash();
        this.notify(`精简军备，消耗 ${cost} 铢永久移除 1 张卡牌！`);
        this.render();
      }
    } else {
      this.notify(`铜钱不足 ${cost} 铢！`);
    }
  }

  public openEvent(): void {
    // 50% chance to trigger deep Romance of the Three Kingdoms Faction Crossroads Event!
    const triggerHistoric = Math.random() < 0.6;
    if (triggerHistoric) {
      this.currentEvent = { ...this.runState.rng.choice(FACTION_HISTORIC_EVENTS) };
      // 动态保证武将招募奇遇随机且永不重复：仅在未招募的名将中随机挑选 3 位
      if (this.currentEvent.id === 'evt_recruit_hero') {
        const recruited = this.runState.getAllRecruitedGeneralIds();
        const unrecruited = (Object.keys(ALL_GENERALS) as CharacterId[]).filter((id) => !recruited.includes(id));
        if (unrecruited.length > 0) {
          const shuffled = [...unrecruited].sort(() => 0.5 - Math.random());
          const candidates = shuffled.slice(0, 3);
          this.currentEvent.dynamicChoices = candidates.map((id) => {
            const g = ALL_GENERALS[id];
            const isSameFaction = g.faction === this.runState.faction;
            const factionName = FACTION_INFO[g.faction]?.name || '';
            return {
              id: `opt_recruit_${id.toLowerCase()}`,
              text: isSameFaction
                ? `【招纳${g.name}】${g.title}（【${factionName}】同阵营名将：既可任副将，亦可拜为主帅！）`
                : `【招纳${g.name}】${g.title}（【${factionName}】豪杰：仰慕大义归顺，可任随军辅助副将！）`,
              outcomeText: `“末将${g.name}，愿随主公破敌定天下！”${g.name}入阵，${isSameFaction ? '同阵营将领可随时拜为主帅或副将！' : '异阵营名将加入随军副将席！'}`,
              effect: {
                recruitGeneralId: id,
                gold: 40,
                hpChange: 15
              }
            };
          });
        } else {
          this.currentEvent.dynamicChoices = [
            {
              id: 'opt_recruit_maxed',
              text: '【整肃三军】天下名将皆已齐聚帐下！休整三军士卒，全军军心振奋！',
              outcomeText: '三军将士欢声雷动，全员士气大振！回复 25 点生命，获得 100 铜钱！',
              effect: {
                gold: 100,
                hpChange: 25
              }
            }
          ];
        }
      }
    } else {
      const events = eventsData as any[];
      this.currentEvent = { ...this.runState.rng.choice(events) };
    }
    this.screen = 'EVENT';
    this.render();
  }

  public handleEventChoice(optionId: string): void {
    if (!this.currentEvent) return;

    // Check if it is a Faction Historic Event (supporting dynamicChoices)
    const historic = FACTION_HISTORIC_EVENTS.find((e) => e.id === this.currentEvent.id);
    if (historic || this.currentEvent.dynamicChoices) {
      const choicesList = this.currentEvent.dynamicChoices || (historic ? historic.choices : []);
      const choice = choicesList.find((c: any) => c.id === optionId);
      if (choice) {
        if (choice.effect.gold) this.runState.addGold(choice.effect.gold);
        if (choice.effect.hpChange) {
          if (choice.effect.hpChange > 0) this.runState.heal(choice.effect.hpChange);
          else this.runState.currentHp = Math.max(1, this.runState.currentHp + choice.effect.hpChange);
        }
        if (choice.effect.maxHpChange) this.runState.modifyMaxHp(choice.effect.maxHpChange);
        if (choice.effect.weaponId) {
          const wpn = ALL_WEAPONS.find((w) => w.id === choice.effect.weaponId);
          if (wpn) this.runState.equipItem(wpn);
        }
        if (choice.effect.mountId) {
          const mnt = ALL_MOUNTS.find((m) => m.id === choice.effect.mountId);
          if (mnt) this.runState.equipItem(mnt);
        }
        if (choice.effect.cardId) {
          const card = getAllCards().find((c) => c.id === choice.effect.cardId);
          if (card) this.runState.addCard(JSON.parse(JSON.stringify(card)));
        }
        if (choice.effect.relicId) {
          const rel = (relicsData as RelicDef[]).find((r) => r.id === choice.effect.relicId);
          if (rel) this.runState.addRelic(rel);
        }
        if (choice.effect.recruitGeneralId) {
          this.runState.recruitGeneral(choice.effect.recruitGeneralId);
        }
        this.notify(choice.outcomeText);
      }
    } else if (this.currentEvent.id === 'event_bone_scrape') {
      if (optionId === 'opt_scrape') {
        const dmg = Math.floor(this.runState.currentHp * 0.15);
        this.runState.currentHp = Math.max(1, this.runState.currentHp - dmg);
        this.runState.modifyMaxHp(8);
        this.runState.addGold(100);
        this.notify(`神医刮骨：失去 ${dmg} 生命，最大生命 +8，获赠 100 铜钱！`);
      } else {
        const heal = Math.floor(this.runState.maxHp * 0.3);
        this.runState.heal(heal);
        this.notify(`神医敷药：调理气血，回复 ${heal} 点生命！`);
      }
    } else if (this.currentEvent.id === 'event_straw_boats') {
      if (optionId === 'opt_drum_arrows') {
        this.runState.currentHp = Math.max(1, this.runState.currentHp - 10);
        const relic = (relicsData as RelicDef[]).find((r) => r.id === 'relic_zhuge_crossbow');
        if (relic) this.runState.addRelic(relic);
        this.notify('满载羽箭：获得兵符【元戎连弩机】！');
      } else {
        this.runState.addGold(50);
        this.notify('顺流撤离：打捞辎重，获得 50 铜钱！');
      }
    } else if (this.currentEvent.id === 'event_three_visits') {
      if (optionId === 'opt_wait_respect') {
        this.runState.modifyMaxHp(5);
        this.notify('卧龙点拨：感悟大道，全军士气大振，最大生命 +5！');
      } else {
        this.runState.spendGold(40);
        const card = getAllCards().find((c) => c.id === 'zgl_qimen_dunjia') || getAllCards()[0];
        if (card) this.runState.addCard(card);
        this.notify('奉礼求策：获赠强力兵法《奇门遁甲》！');
      }
    } else if (this.currentEvent.id === 'event_warm_wine') {
      if (optionId === 'opt_kill_instant') {
        const relic = (relicsData as RelicDef[]).find((r) => r.id === 'relic_warm_wine_goblet');
        if (relic) this.runState.addRelic(relic);
        this.runState.addGold(80);
        this.notify('酒尚温而斩敌归来：获得传奇兵符【温酒金樽】与 80 铜钱！');
      } else {
        const healed = this.runState.heal(25);
        this.runState.addGold(50);
        this.notify(`一饮而尽，气血沸腾：回复 ${healed} 点气血并获赠 50 铜钱！`);
      }
    }

    this.screen = 'MAP';
    this.render();
  }

  public openTreasure(): void {
    const goldGain = this.runState.rng.range(48, 72) + (this.runState.act - 1) * 12;
    this.rewardGold = goldGain;
    this.runState.addGold(goldGain);

    const supplyHeal = Math.max(8, Math.floor(this.runState.maxHp * 0.12));
    const actualHeal = this.runState.heal(supplyHeal);

    const availableRelics = (relicsData as RelicDef[]).filter(
      (r) => !this.runState.relics.some((existing) => existing.id === r.id)
    );
    this.rewardRelic = availableRelics.length > 0 ? this.runState.rng.choice(availableRelics) : null;

    this.rewardEquipment = null;
    if (this.runState.rng.next() < 0.6) {
      const unownedTreasures = ALL_TREASURES.filter(
        (t) =>
          this.runState.equipment.treasure?.id !== t.id &&
          !this.runState.inventoryEquipment.some((ie) => ie.id === t.id)
      );
      if (unownedTreasures.length > 0) {
        this.rewardEquipment = this.runState.rng.choice(unownedTreasures);
      }
    }

    this.rewardCards = [];
    this.rewardCardClaimed = true;
    this.rewardSourceTitle = '军资宝库 · 秘藏开匣';
    this.rewardBonusDesc = actualHeal > 0 ? `顺手取用宝库干粮药草，恢复 ${actualHeal} 点气血！` : '';

    this.soundEngine.playGoldCoins();
    this.screen = 'REWARD';
    this.render();
  }

  private initGlobalInputHandlers(): void {
    window.addEventListener('mousemove', (e) => {
      if (this.draggingCard && this.screen === 'BATTLE') {
        const dist = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
        if (dist > 8) {
          this.isPointerDragging = true;
          this.targetingArrow.update(this.dragStartX, this.dragStartY, e.clientX, e.clientY);
        }
      } else if (this.selectedCard && this.screen === 'BATTLE') {
        const startX = window.innerWidth / 2;
        const startY = window.innerHeight - 120;
        this.targetingArrow.update(startX, startY, e.clientX, e.clientY);
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (this.draggingCard && this.screen === 'BATTLE') {
        const card = this.draggingCard;
        const wasDragging = this.isPointerDragging;
        this.draggingCard = null;
        this.isPointerDragging = false;
        this.targetingArrow.hide();

        if (wasDragging) {
          let targetEnemy: EnemyUnit | undefined = undefined;
          if (this.currentBattle) {
            for (const enemy of this.currentBattle.enemies) {
              if (enemy.isDead()) continue;
              const el = document.getElementById(`unit-${enemy.id}`);
              if (el) {
                const rect = el.getBoundingClientRect();
                if (
                  e.clientX >= rect.left - 25 &&
                  e.clientX <= rect.right + 25 &&
                  e.clientY >= rect.top - 25 &&
                  e.clientY <= rect.bottom + 25
                ) {
                  targetEnemy = enemy;
                  break;
                }
              }
            }
          }

          if (e.clientY < window.innerHeight * 0.78 || targetEnemy) {
            this.tryPlayCard(card, targetEnemy);
          } else {
            const draggingEl = document.querySelector('.hand-card.dragging');
            if (draggingEl) draggingEl.classList.remove('dragging');
            this.updateHandTransforms(-1);
          }
        }
      }
    });

    // Resize handler: recalculate hand transforms & map routes dynamically without full-page re-rendering
    window.addEventListener('resize', () => {
      if (this.currentBattle && this.screen === 'BATTLE') {
        this.updateHandTransforms(-1);
      } else if (this.screen === 'MAP') {
        this.renderMapRouteLines();
      }
    });
  }

  public render(): void {
    const root = document.getElementById('game-app');
    if (!root) return;

    const isBossBattle =
      this.screen === 'BATTLE' &&
      Boolean(this.currentBattle?.enemies.some((e) => e.enemy_id.startsWith('boss_')));
    void this.soundEngine.playSceneBGM(this.screen, this.runState.act, isBossBattle);

    let html = '';

    // Render Navigation Header (when not in full cover or faction select)
    if (this.screen !== 'START_COVER' && this.screen !== 'FACTION_SELECT') {
      html += this.renderHeader();
    }

    html += `<main class="game-content ${this.screen === 'START_COVER' ? 'cover-fullscreen' : ''}">`;

    switch (this.screen) {
      case 'START_COVER':
        html += this.renderStartCoverScreen();
        break;
      case 'FACTION_SELECT':
        html += this.renderFactionSelectScreen();
        break;
      case 'PROLOGUE':
        html += this.renderPrologueScreen();
        break;
      case 'MAP':
        html += this.renderMapScreen();
        break;
      case 'BATTLE':
        html += this.renderBattleScreen();
        break;
      case 'REWARD':
        html += this.renderRewardScreen();
        break;
      case 'REST':
        html += this.renderRestScreen();
        break;
      case 'SHOP':
        html += this.renderShopScreen();
        break;
      case 'EVENT':
        html += this.renderEventScreen();
        break;
      case 'VICTORY':
        html += this.renderVictoryScreen();
        break;
      case 'DEFEAT':
        html += this.renderDefeatScreen();
        break;
    }

    html += `</main>`;

    // Active Modal Layer
    if (this.activeModal !== 'NONE') {
      html += this.renderActiveModal();
    }

    html += `<div id="toast-container"></div>`;
    root.innerHTML = html;
    this.bindEvents();
    if (this.screen === 'MAP') {
      requestAnimationFrame(() => {
        this.focusCurrentMapNode();
        this.renderMapRouteLines();
      });
    }
  }

  private focusCurrentMapNode(): void {
    const viewport = document.getElementById('map-scroll-viewport');
    if (!viewport) return;
    const target =
      viewport.querySelector<HTMLElement>('.map-node.hero-here') ||
      viewport.querySelector<HTMLElement>('.map-node.available') ||
      viewport.querySelector<HTMLElement>('.active-floor-row');
    if (target) {
      target.scrollIntoView({ block: 'center', inline: 'nearest' });
    }
  }

  private renderMapRouteLines(): void {
    const stage = document.getElementById('map-nodes-stage');
    const svg = document.getElementById('map-routes-svg');
    if (!stage || !svg) return;

    const w = stage.clientWidth;
    const h = stage.clientHeight;
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);

    const posMap = new Map<string, { x: number; y: number }>();
    stage.querySelectorAll<HTMLElement>('.map-node[data-id]').forEach((el) => {
      const id = el.dataset.id;
      if (!id) return;
      // offsetLeft/offsetTop of translate(-50%,-50%) node = exact layout center, immune to CSS transforms & scroll
      let x = el.offsetLeft;
      let y = el.offsetTop;
      let cur = el.offsetParent as HTMLElement | null;
      while (cur && cur !== stage) {
        x += cur.offsetLeft;
        y += cur.offsetTop;
        cur = cur.offsetParent as HTMLElement | null;
      }
      posMap.set(id, { x, y });
    });

    let linesHtml = '';
    for (const node of this.runState.mapNodes) {
      const from = posMap.get(node.id);
      if (!from || !node.children) continue;
      for (const nextId of node.children) {
        const to = posMap.get(nextId);
        if (!to) continue;
        const nextNode = this.runState.mapNodes.find((n) => n.id === nextId);
        // Slay-the-Spire curved Bézier dotted route:
        // Walked route lights up bright gold; reachable next hops show warm amber; others stay ink-black
        const isWalkedRoute = Boolean(node.visited && nextNode?.visited);
        const isCurrentBranch = Boolean(
          (node.id === this.runState.currentNodeId && nextNode?.available) ||
            (!this.runState.currentNodeId && node.floor === 0 && nextNode?.floor === 1)
        );
        const stroke = isWalkedRoute
          ? '#ffd700'
          : isCurrentBranch
          ? 'rgba(245, 158, 11, 0.72)'
          : 'rgba(18, 13, 10, 0.85)';
        const width = isWalkedRoute ? '3.8' : isCurrentBranch ? '2.8' : '2.4';
        const dash = isWalkedRoute ? '5 6' : '3 7';
        const filterAttr = isWalkedRoute
          ? ' style="filter: drop-shadow(0 0 6px rgba(255, 215, 0, 0.95));"'
          : '';

        const dy = to.y - from.y;
        const dx = to.x - from.x;
        // Organic S-curve control points along vertical climb
        const cy1 = from.y + dy * 0.42;
        const cy2 = from.y + dy * 0.58;
        const cx1 = from.x + dx * 0.14;
        const cx2 = to.x - dx * 0.14;
        linesHtml += `<path d="M ${from.x.toFixed(1)} ${from.y.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${to.x.toFixed(1)} ${to.y.toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" stroke-linecap="round"${filterAttr} />`;
      }
    }
    svg.innerHTML = linesHtml;
  }

  // === Universal Header with Faction, Party, Equipment & Top Controls ===
  private renderHeader(): string {
    const faction = FACTION_INFO[this.runState.faction] || FACTION_INFO['SHU'];
    const activeGen = ALL_GENERALS[this.runState.characterId];
    const supports = this.runState.activeSupportGeneralIds.map((id) => ALL_GENERALS[id]).filter(Boolean);

    return `
      <header class="game-header">
        <div class="brand-plaque open-settings-btn" title="汉室帝统 · 传国玉玺信物 (点击打开军机处)">
          <div class="dragon-crest"><img src="/assets/ui/imperial_seal_header.png" class="header-imperial-seal-img" alt="传国玉玺" /></div>
          <div class="brand-title">乱世残卷</div>
        </div>

        <!-- Faction Flag & Active Main General -->
        <div class="faction-banner-plaque faction-${this.runState.faction.toLowerCase()} open-hero-camp-btn" title="主帅阵列：${this.runState.characterName} · ${this.runState.characterTitle}\n专属天赋: ${activeGen?.traitDesc || ''}\n(点击进入帅帐点将台调换主帅与副将)">
          <img src="${SvgCharacters.getUnitImageUrl(this.runState.characterId)}" class="tally-avatar-circle" alt="${this.runState.characterName}" />
          <span class="faction-crest-badge">${faction.crestChar}</span>
          <div class="faction-banner-info">
            <span class="faction-title-text">${this.runState.characterName}</span>
          </div>
        </div>

        <!-- Compact 3 Support Generals Slots -->
        <div class="party-generals-tray">
          ${supports
            .map((g, idx) => `
              <div class="party-hero-tally reserve-general open-hero-camp-btn" 
                   data-gen-id="${g.id}"
                   title="副将 ${idx + 1}：${g.name} · ${g.title}\n援战战技：${g.supportSkillName} ${g.supportSkillDesc}">
                <img src="${SvgCharacters.getUnitImageUrl(g.id)}" class="tally-avatar-circle" alt="${g.name}" />
                <span class="tally-general-name">${g.name}</span>
              </div>
            `)
            .join('')}
          ${[...Array(Math.max(0, 3 - supports.length))]
            .map(() => `
              <div class="tally-empty-slot open-hero-camp-btn" title="点击打开帅帐点将台，调配随军副将 (${supports.length}/3)">
                <span>+</span>
              </div>
            `)
            .join('')}
        </div>

        <!-- Active General Bonds & Equipment Synergies Tray -->
        ${
          this.runState.activeGeneralBonds.length > 0 || this.runState.activeSynergies.length > 0
            ? `
          <div class="header-bonds-tray">
            ${this.runState.activeGeneralBonds
              .map((b) => `
                <span class="general-bond-header-pill open-hero-camp-btn" title="将星专属羁绊【${b.name}】：${b.effectDesc}">
                  羁绊·${b.title}
                </span>
              `)
              .join('')}
            ${this.runState.activeSynergies
              .map((s) => `
                <span class="synergy-header-pill open-equipment-btn" title="神兵坐骑羁绊【${s.name}】：${s.description}">
                  神兵·${s.name}
                </span>
              `)
              .join('')}
          </div>
        `
            : ''
        }

        <!-- Compact Military Stats Board -->
        <div class="military-stats-board">
          <div class="hero-hp-vessel" title="全军气血生命">
            <div class="vessel-badge">${GameIcons.HP_HEART}</div>
            <div class="vessel-info">
              <span class="vessel-val"><b>${this.runState.currentHp}</b>/${this.runState.maxHp}</span>
            </div>
          </div>
          <div class="military-treasury-tally" title="军储五铢铜资">
            <div class="tally-badge">${GameIcons.COIN}</div>
            <div class="tally-info">
              <span class="tally-val"><b>${this.runState.gold}</b></span>
            </div>
          </div>
          <div class="campaign-map-tablet" title="当前战役：第${this.runState.act}幕 第${this.runState.currentFloor + 1}层 · 周目${this.runState.cycle || 1} (${this.runState.getEnemyScaling().cycleTitle})">
            <div class="tablet-badge">${GameIcons.MAP_SCROLL}</div>
            <div class="tablet-info">
              <span class="tablet-val"><b>${this.runState.act}幕${this.runState.currentFloor + 1}层</b> · 周目${this.runState.cycle || 1}</span>
            </div>
          </div>
        </div>

        <!-- Compact Equipment & Right Action Controls -->
        <div class="header-action-buttons">
          <button class="header-icon-btn open-equipment-btn" title="神兵坐骑：${this.runState.equipment.weapon?.name || '无神兵'} / ${this.runState.equipment.mount?.name || '无坐骑'}">
            ${GameIcons.WEAPON_ICON}
            <span class="btn-text">神兵</span>
          </button>
          <button class="header-icon-btn quick-speed-btn" title="切换战速 (当前 ${this.gameSettings.battleSpeed}x)">
            <span style="color:#fde047; font-weight:bold; font-size:0.76rem;">${this.gameSettings.battleSpeed}x</span>
          </button>
          <button class="header-icon-btn quick-mute-btn" title="${this.soundEngine.isMutedState() ? '已静音 (点击解除)' : '音效开启 (点击静音)'}">
            <span style="font-size:0.74rem; font-weight:bold; color:#cbd5e1;">${this.soundEngine.isMutedState() ? '静音' : '鸣金'}</span>
          </button>
          <button class="header-icon-btn open-hero-camp-btn" title="帅帐点将台 · 调换主将与副将">
            ${GameIcons.TIGER_TALLY}
            <span class="btn-text">点将</span>
          </button>
          <button class="header-icon-btn open-compendium-btn" title="查看战策秘卷 / 当前实战牌组">
            ${GameIcons.DECK_BOOK}
            <span class="btn-text">秘卷</span>
          </button>
          <button class="header-icon-btn open-settings-btn" title="军机处 · 设置与存档">
            ${GameIcons.SETTINGS_GEAR}
            <span class="btn-text">军机</span>
          </button>
        </div>
      </header>
    `;
  }

  // === 1. Start Cover / Main Menu Screen (商业级成品游戏首页) ===
  private renderStartCoverScreen(): string {
    const hasSave = RunState.hasSaveData();
    const saveSummary = hasSave ? RunState.getSaveSummary() : null;

    return `
      <div class="start-cover-screen">
        <div class="cover-bg-image" style="background-image: url('/assets/backgrounds/bg_cover_warlords.jpg');"></div>
        <div class="cover-overlay-vignette"></div>

        <div class="cover-hero-content">
          <div class="cover-dragon-crest"><img src="/assets/ui/imperial_seal_majestic.png" class="cover-imperial-seal-img" alt="传国玉玺" /></div>
          <div class="cover-dynasty-badge">建安年间 · 三国群雄逐鹿卡牌肉鸽</div>
          <h1 class="cover-main-title">乱世残卷</h1>
          <div class="cover-sub-title">汉末烽烟 · 群雄逐鹿</div>
          <div class="cover-tagline">“滚滚长江东逝水，浪花淘尽英雄。执三尺青锋，会盟天下豪杰！”</div>

          <!-- Main Menu Action Buttons -->
          <div class="cover-menu-actions">
            <button class="cover-primary-btn start-campaign-btn">
              <span class="btn-crest">${GameIcons.SWORD_ATTACK}</span>
              <span class="btn-text">征战四方 · 新的征程</span>
            </button>

            ${
              hasSave && saveSummary
                ? `
              <button class="cover-continue-btn continue-game-btn">
                <span class="btn-crest">${GameIcons.MAP_SCROLL}</span>
                <div class="continue-btn-info">
                  <span class="continue-main">继续征程 · 恢复战事</span>
                  <span class="continue-sub">【${saveSummary.factionName}】${saveSummary.characterName} · 周目 ${saveSummary.cycle || 1} · 第 ${saveSummary.act} 幕 第 ${saveSummary.floor} 层 · 气血 ${saveSummary.hp}/${saveSummary.maxHp}</span>
                </div>
              </button>
            `
                : ''
            }

            <div class="cover-secondary-group">
              <button class="cover-secondary-btn open-save-slots-btn" title="查看、读取与管理多个独立战事档案">
                <img src="/assets/ui/sys_scroll_round.png" class="cover-btn-medallion" alt="宗卷" />
                <span>战事宗卷</span>
              </button>
              <button class="cover-secondary-btn open-encyclopedia-btn" title="查看名将与神兵图鉴">
                <img src="/assets/ui/medal_ui_dragon.png" class="cover-btn-medallion" alt="神兵鉴" />
                <span>群英神兵鉴</span>
              </button>
              <button class="cover-secondary-btn open-settings-btn" title="军机备忘设置与音律调控">
                <img src="/assets/ui/medal_ui_tiger.png" class="cover-btn-medallion" alt="军机" />
                <span>军机设置</span>
              </button>
              <button class="cover-secondary-btn quit-game-btn" title="暂退游戏">
                <img src="/assets/ui/sys_bag_round.png" class="cover-btn-medallion" alt="暂别" />
                <span>暂别乱世</span>
              </button>
            </div>
          </div>

          <div class="cover-footer-info">
            <span>三国题材 DBG Roguelike · 纯血国风商业级重构版</span>
          </div>
        </div>
      </div>
    `;
  }

  // === 2. Faction & Starter General Selection Screen (阵营与武将挑选) ===
  private renderFactionSelectScreen(): string {
    const currentFactionInfo = FACTION_INFO[this.selectedFactionTab];
    const starterIds = currentFactionInfo.starterGenerals;

    return `
      <div class="faction-select-screen-container">
        ${SvgBackgrounds.getActBackground(1)}
        <div class="faction-select-card ink-card">
          <div class="screen-top-bar">
            <button class="btn-secondary back-to-cover-btn">◀ 返回首页</button>
            <h2 class="dynasty-title">请主公择定中原阵营与首发出阵主将</h2>
            <div class="placeholder-spacer"></div>
          </div>

          <!-- Faction Selector Tabs -->
          <div class="faction-tabs-bar">
            ${(['SHU', 'WEI', 'WU', 'QUN'] as FactionId[])
              .map((fId) => {
                const info = FACTION_INFO[fId];
                const isActive = this.selectedFactionTab === fId;
                return `
                  <button class="faction-tab-btn faction-btn-${fId.toLowerCase()} ${isActive ? 'active-tab' : ''}" data-faction="${fId}">
                    <span class="tab-crest">${info.crestChar}</span>
                    <span class="tab-name">${info.name}</span>
                    <span class="tab-flag">${info.flagTitle}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <!-- Faction Lore & Specialty Description -->
          <div class="faction-lore-banner faction-theme-${this.selectedFactionTab.toLowerCase()}">
            <div class="lore-motto">${currentFactionInfo.motto}</div>
            <div class="lore-desc">${currentFactionInfo.description}</div>
          </div>

          <!-- General Cards Grid -->
          <div class="generals-selection-grid">
            ${starterIds
              .map((genId) => {
                const gen = ALL_GENERALS[genId];
                const isSelected = this.selectedGeneralForNewGame === genId;
                return `
                  <div class="general-card ${isSelected ? 'selected' : ''}" data-gen-id="${genId}">
                    <div class="general-avatar-visual">
                      ${SvgCharacters.renderGeneralCardVisual(genId, gen.name)}
                    </div>
                    <div class="general-identity">
                      <h3 class="gen-name">${gen.name}</h3>
                      <span class="gen-title">${gen.title}</span>
                    </div>
                    <div class="gen-stats-row">
                      <span>气血: <b>${gen.maxHp}</b></span>
                      <span>武力加成: <b>+${gen.attackBonus}</b></span>
                      <span>初始军令: <b>${gen.energy}</b></span>
                    </div>
                    <div class="gen-trait-box">
                      <div class="trait-name">${gen.traitName}</div>
                      <div class="trait-desc">${gen.traitDesc}</div>
                    </div>
                    <div class="gen-support-box">
                      <span class="sup-label">副将助阵战技:</span>
                      <span class="sup-desc">${gen.supportSkillName} ${gen.supportSkillDesc}</span>
                    </div>
                    <button class="btn-primary choose-general-btn" data-gen-id="${genId}">
                      ${isSelected ? '已选定为主将' : '选定此将'}
                    </button>
                  </div>
                `;
              })
              .join('')}
          </div>

          <!-- Final Confirm March Button -->
          <div class="faction-confirm-bar">
            <button class="btn-primary-large confirm-march-btn">
              <span class="btn-crest">${GameIcons.SWORD_ATTACK}</span>
              <span>领军出征 · 誓定中原</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  // === 3. Prologue Screen (序幕剧情与南华赐福) ===
  private renderPrologueScreen(): string {
    const act = ACT_LORE[this.runState.act];
    const gen = ALL_GENERALS[this.runState.characterId];

    return `
      <div class="prologue-screen-container">
        ${SvgBackgrounds.getActBackground(this.runState.act)}
        <div class="prologue-screen ink-card">
          <h2>${act.title} · 主将【${gen.name}】誓师</h2>
          <div class="lore-box">
            ${PROLOGUE_DIALOGUE.map(
              (d) => `<p><b style="color: ${d.color}">${d.speaker}</b>: ${d.text}</p>`
            ).join('')}
          </div>
          <p class="act-intro">${act.introText}</p>
          
          <div class="neow-blessings">
            <h3>选择南华仙书赐福（严守军令：零装备开局，战功全凭沙场缴获）：</h3>
            <div class="blessing-buttons">
              <button class="btn-secondary blessing-btn" data-blessing="GOLD">${GameIcons.BLESSING_GOLD} 获赠 120 铢军饷</button>
              <button class="btn-secondary blessing-btn" data-blessing="HP">${GameIcons.HP_HEART} 固本培元 · 最大生命值 +15</button>
              <button class="btn-secondary blessing-btn" data-blessing="CARD">${GameIcons.SWORD_ATTACK} 淬炼强化 1 张初始战策</button>
              <button class="btn-secondary blessing-btn" data-blessing="DRAW">${GameIcons.DRAW_PILE} 文韬武略 · 起手抽牌数 +1</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === 4. Map Screen ===
  private renderMapScreen(): string {
    this.runState.ensureNextFloorAvailable();
    const act = ACT_LORE[this.runState.act];
    const nodes = this.runState.mapNodes;
    const maxFloor = 14;

    const nodeTypeTitles: Record<string, string> = {
      BATTLE: '前哨交锋 · 击败守军获得赏金与新战策',
      ELITE: '猛将营寨 · 险战敌将，必得兵符与高阶战策',
      EVENT: '群雄奇遇 · 触发三国演义历史抉择',
      SHOP: '西域行商 · 购买战策、兵符与寻常军备',
      REST: '大军营帐 · 埋锅造饭回血 / 淬炼战牌 / 换帅',
      TREASURE: '军资宝库 · 开启宝箱获得军饷与兵符',
      HERO_CAMP: '名将营地 · 结交招揽三国豪杰',
      BOSS: '关隘主帅 · 决战本幕守关大将'
    };

    let gridHtml = '';
    for (let floor = maxFloor; floor >= 0; floor--) {
      const floorNodes = nodes.filter((n) => n.floor === floor);
      const isCurrentFloor = floor === this.runState.currentFloor;
      gridHtml += `
        <div class="map-row ${isCurrentFloor ? 'active-floor-row' : ''} ${floor === maxFloor ? 'boss-floor-row' : ''}" data-floor="${floor}">
          <span class="floor-label">第 ${floor + 1} 层</span>
          <div class="nodes-container">
            ${floorNodes
              .map((node) => {
                const nodeIcon = GameIcons.getMapNodeSvg(node.type);
                const isCurrentHeroLocation =
                  this.runState.currentNodeId === node.id ||
                  (node.visited && node.floor === this.runState.currentFloor);
                const statusClass = node.visited
                  ? 'visited'
                  : node.available
                  ? 'available'
                  : 'locked';
                // Deterministic Slay-the-Spire 7-column track + organic trail jitter
                const hash = node.id.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7);
                const leftPct = node.type === 'BOSS' ? 50 : ((node.col + 0.5) / 7) * 100;
                const jitterX = node.type === 'BOSS' ? 0 : ((hash % 25) - 12);
                const jitterY = node.type === 'BOSS' ? 0 : (((hash >> 3) % 15) - 7);
                const titleText = nodeTypeTitles[node.type] || node.type;
                return `
                <div class="map-node ${statusClass} node-type-${node.type.toLowerCase()} ${
                  isCurrentHeroLocation ? 'hero-here' : ''
                }" 
                     style="left: calc(${leftPct.toFixed(2)}% + ${jitterX}px); top: calc(50% + ${jitterY}px);"
                     data-id="${node.id}" title="${titleText}">
                  <span class="node-icon">${nodeIcon}</span>
                  ${
                    isCurrentHeroLocation
                      ? `
                    <div class="hero-marching-token" title="【主公大军驻扎于此】">
                      <div class="marching-avatar">${ALL_GENERALS[this.runState.characterId]?.avatarChar || '将'}</div>
                      <div class="marching-pulse"></div>
                      <div class="marching-tag">主帅</div>
                    </div>
                  `
                      : ''
                  }
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    return `
      <div class="map-screen-container">
        ${SvgBackgrounds.getMapBackground(this.runState.act)}
        <div class="map-screen">
          <div class="map-header">
            <h2>${act.title} · ${act.subtitle}</h2>
            <div class="legend">
              <span class="legend-item">${GameIcons.getMapNodeSvg('COMBAT')} 前哨战</span>
              <span class="legend-item">${GameIcons.getMapNodeSvg('ELITE')} 猛将营</span>
              <span class="legend-item">${GameIcons.getMapNodeSvg('EVENT')} 奇遇交汇</span>
              <span class="legend-item">${GameIcons.getMapNodeSvg('SHOP')} 西域行商</span>
              <span class="legend-item">${GameIcons.getMapNodeSvg('REST')} 大军营帐</span>
              <span class="legend-item">${GameIcons.getMapNodeSvg('TREASURE')} 军资宝库</span>
              <span class="legend-item">${GameIcons.getMapNodeSvg('BOSS')} 守关大将</span>
            </div>
          </div>
          <div class="map-scroll-casing">
            <div class="scroll-rod-cap rod-top"></div>
            <div class="map-scroll-area" id="map-scroll-viewport">
              <div class="map-nodes-stage" id="map-nodes-stage">
                <svg class="map-routes-svg" id="map-routes-svg"></svg>
                ${gridHtml}
              </div>
            </div>
            <div class="scroll-rod-cap rod-bottom"></div>
          </div>
        </div>
      </div>
    `;
  }

  // === Targeted Combat HUD Updater (Never destroys #unit-player or .enemy-unit DOM) ===
  public updateBattleHudOnly(): void {
    if (!this.currentBattle || this.screen !== 'BATTLE') return;

    const player = this.currentBattle.player;
    const enemies = this.currentBattle.enemies;

    // 1. Update Player HP Bar
    const playerHpFill = document.querySelector<HTMLElement>('#hp-bar-player .hp-bar-fill');
    const playerHpGhost = document.querySelector<HTMLElement>('#hp-bar-player .hp-bar-ghost');
    const playerHpText = document.querySelector<HTMLElement>('#hp-bar-player .hp-text');
    const playerPct = Math.max(0, Math.min(100, (player.currentHp / player.maxHp) * 100));
    if (playerHpFill) playerHpFill.style.width = `${playerPct}%`;
    if (playerHpGhost) playerHpGhost.style.width = `${playerPct}%`;
    if (playerHpText) playerHpText.textContent = `${player.currentHp} / ${player.maxHp}`;

    // 2. Update Player Block Badge
    const playerSprite = document.querySelector<HTMLElement>('#unit-player .player-sprite');
    if (playerSprite) {
      let blockBadge = playerSprite.querySelector<HTMLElement>('.block-badge');
      if (player.block > 0) {
        if (!blockBadge) {
          blockBadge = document.createElement('div');
          blockBadge.className = 'block-badge';
          playerSprite.appendChild(blockBadge);
        }
        blockBadge.innerHTML = `<span class="badge-icon">${GameIcons.SHIELD}</span> <span>${player.block}</span>`;
      } else if (blockBadge) {
        blockBadge.remove();
      }
    }

    // 3. Update Player Buffs
    const playerBuffsList = document.querySelector<HTMLElement>('#unit-player .buffs-list');
    if (playerBuffsList) {
      playerBuffsList.innerHTML = Object.entries(player.buffs)
        .filter(([, v]) => (v as number) > 0)
        .map(([k, v]) => `
          <span class="buff-tag buff-${k.toLowerCase()}" title="${k}: ${v}">
            ${k === 'STRENGTH' ? '武力' : k === 'BLADE_STANCE' ? '刀势' : k === 'THORNS' ? '刚烈' : k === 'FOCUS' ? '运筹' : k.slice(0, 2)} ${v}
          </span>
        `)
        .join('');
    }

    // 4. Update Zhuge Liang Orbs if present
    if (this.currentBattle.orbManager) {
      const orbs = this.currentBattle.orbManager.getOrbs();
      const maxSlots = this.currentBattle.orbManager.getMaxSlots();
      const orbContainer = document.querySelector<HTMLElement>('#unit-player .orb-container');
      if (orbContainer && maxSlots > 0) {
        orbContainer.innerHTML = Array.from({ length: maxSlots })
          .map((_, i) => {
            const orb = orbs[i];
            return `
              <div class="orb-slot ${orb ? 'filled' : 'empty'} orb-${orb?.type.toLowerCase() || 'empty'}">
                ${orb ? `<span class="orb-name">${orb.name}</span>` : ''}
              </div>
            `;
          })
          .join('');
      }
    }

    // 5. Update Energy Crucible
    const energyVal = document.querySelector<HTMLElement>('.energy-crucible .energy-val');
    const energyMax = document.querySelector<HTMLElement>('.energy-crucible .energy-max');
    if (energyVal) energyVal.textContent = `${player.energy}`;
    if (energyMax) energyMax.textContent = `${player.maxEnergy}`;

    // 6. Update Pile Counts
    const drawCount = document.querySelector<HTMLElement>('[data-pile="DRAW"] .slip-count');
    const discardCount = document.querySelector<HTMLElement>('[data-pile="DISCARD"] .slip-count');
    const exhaustCount = document.querySelector<HTMLElement>('[data-pile="EXHAUST"] .slip-count');
    if (drawCount) drawCount.textContent = `${this.currentBattle.deckManager.getDrawPile().length}`;
    if (discardCount) discardCount.textContent = `${this.currentBattle.deckManager.getDiscardPile().length}`;
    if (exhaustCount) exhaustCount.textContent = `${this.currentBattle.deckManager.getExhaustPile().length}`;

    // 7. Update End Turn Button
    const endTurnBtn = document.querySelector<HTMLButtonElement>('.end-turn-btn');
    if (endTurnBtn) {
      endTurnBtn.disabled = this.currentBattle.phase !== 'PLAYER_ACTION';
      const tallyTurn = endTurnBtn.querySelector<HTMLElement>('.tally-turn');
      if (tallyTurn) tallyTurn.textContent = `第 ${this.currentBattle.turnCount} 回合`;
    }

    // 8. Update Enemy Units
    enemies.forEach((enemy) => {
      const enemyEl = document.getElementById(`unit-${enemy.id}`);
      if (!enemyEl) return;
      if (enemy.isDead()) {
        enemyEl.style.opacity = '0.2';
        enemyEl.style.pointerEvents = 'none';
        return;
      }

      // Enemy HP Bar
      const hpFill = enemyEl.querySelector<HTMLElement>(`#hp-bar-${enemy.id} .hp-bar-fill`);
      const hpGhost = enemyEl.querySelector<HTMLElement>(`#hp-bar-${enemy.id} .hp-bar-ghost`);
      const hpText = enemyEl.querySelector<HTMLElement>(`#hp-bar-${enemy.id} .hp-text`);
      const enemyPct = Math.max(0, Math.min(100, (enemy.currentHp / enemy.maxHp) * 100));
      if (hpFill) hpFill.style.width = `${enemyPct}%`;
      if (hpGhost) hpGhost.style.width = `${enemyPct}%`;
      if (hpText) hpText.textContent = `${enemy.currentHp} / ${enemy.maxHp}`;

      // Enemy Block Badge
      const enemySprite = enemyEl.querySelector<HTMLElement>('.enemy-sprite');
      if (enemySprite) {
        let blockBadge = enemySprite.querySelector<HTMLElement>('.block-badge');
        if (enemy.block > 0) {
          if (!blockBadge) {
            blockBadge = document.createElement('div');
            blockBadge.className = 'block-badge';
            enemySprite.appendChild(blockBadge);
          }
          blockBadge.innerHTML = `<span class="badge-icon">${GameIcons.SHIELD}</span> <span>${enemy.block}</span>`;
        } else if (blockBadge) {
          blockBadge.remove();
        }
      }

      // Enemy Buffs
      const buffsList = enemyEl.querySelector<HTMLElement>('.buffs-list');
      if (buffsList) {
        buffsList.innerHTML = Object.entries(enemy.buffs)
          .filter(([, v]) => (v as number) > 0)
          .map(([k, v]) => `
            <span class="buff-tag buff-${k.toLowerCase()}" title="${k}: ${v}">
              ${k === 'STRENGTH' ? '武' : k === 'OIL_BURN' ? '油' : k === 'THORNS' ? '烈' : k === 'VULNERABLE' ? '破' : k.slice(0, 2)} ${v}
            </span>
          `)
          .join('');
      }

      // Enemy Intent
      const intentEl = enemyEl.querySelector<HTMLElement>('.intent-container');
      if (intentEl && enemy.intent) {
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = IntentIndicator.render(enemy.intent);
        const newIntent = tempDiv.firstElementChild;
        if (newIntent) {
          intentEl.replaceWith(newIntent);
        }
      }
    });

    // 9. Update Hand Card Affordability & Combo States
    const hand = this.currentBattle.deckManager.getHand();
    const cardEls = document.querySelectorAll<HTMLElement>('.hand-container .hand-card');
    cardEls.forEach((cardEl) => {
      const idx = parseInt(cardEl.dataset.index || '-1', 10);
      if (idx >= 0 && idx < hand.length) {
        const card = hand[idx];
        const canAfford = player.energy >= card.cost;
        const hasCombo = card.combo_require && this.currentBattle?.playedTagsThisTurn.includes(card.combo_require);
        if (canAfford) {
          cardEl.classList.add('affordable');
          cardEl.classList.remove('unaffordable');
        } else {
          cardEl.classList.remove('affordable');
          cardEl.classList.add('unaffordable');
        }
        if (hasCombo) {
          cardEl.classList.add('combo-active');
        } else {
          cardEl.classList.remove('combo-active');
        }
        const hint = cardEl.querySelector<HTMLElement>('.card-play-hint');
        if (hint) hint.textContent = canAfford ? '【出牌】' : '【军令不足】';
      }
    });
  }

  // === Dynamic Hand Card Positioning & Adaptive Spacing ===
  public updateHandTransforms(hoveredIndex: number = -1): void {
    if (!this.currentBattle) return;
    const hand = this.currentBattle.deckManager.getHand();
    if (!hand || hand.length === 0) return;
    const transforms = HandCardLayout.calculateTransforms(
      hand.length,
      hoveredIndex,
      typeof window !== 'undefined' ? window.innerWidth : 1440
    );
    const cardEls = document.querySelectorAll<HTMLElement>('.hand-container .hand-card');
    cardEls.forEach((cardEl) => {
      const idx = parseInt(cardEl.dataset.index || '-1', 10);
      if (idx >= 0 && idx < transforms.length) {
        const tf = transforms[idx];
        const isSelected = this.selectedCard === hand[idx];
        cardEl.style.setProperty('--card-x', `${tf.translateX}px`);
        cardEl.style.setProperty('--card-y', `${tf.translateY}px`);
        cardEl.style.setProperty('--card-rot', `${tf.rotateDeg}deg`);
        cardEl.style.setProperty('--card-scale', `${tf.scale}`);
        cardEl.style.zIndex = isSelected ? '120' : `${tf.zIndex}`;
      }
    });
  }

  // === Update only the hand cards container in place ===
  public renderHandCardsOnly(): void {
    if (!this.currentBattle || this.screen !== 'BATTLE') return;
    const handContainer = document.querySelector<HTMLElement>('.hand-container');
    if (!handContainer) return;

    const player = this.currentBattle.player;
    const hand = this.currentBattle.deckManager.getHand();
    const transforms = HandCardLayout.calculateTransforms(
      hand.length,
      -1,
      typeof window !== 'undefined' ? window.innerWidth : 1440
    );

    handContainer.innerHTML = hand
      .map((card, idx) => {
        const tf = transforms[idx] || { translateX: 0, translateY: 0, rotateDeg: 0, zIndex: 10, scale: 1.0 };
        const canAfford = player.energy >= card.cost;
        const isSelected = this.selectedCard === card;
        const hasCombo =
          card.combo_require && this.currentBattle?.playedTagsThisTurn.includes(card.combo_require);

        return `
          <div class="hand-card sanguosha-card card-type-${card.type.toLowerCase()} ${canAfford ? 'affordable' : 'unaffordable'} ${isSelected ? 'selected' : ''} ${hasCombo ? 'combo-active' : ''}"
               data-index="${idx}"
               style="--card-x: ${tf.translateX}px; --card-y: ${tf.translateY}px; --card-rot: ${tf.rotateDeg}deg; --card-scale: ${tf.scale}; z-index: ${isSelected ? 120 : tf.zIndex};">
            ${this.renderSanguoshaCardInner(card, false, player)}
            <div class="card-play-hint">${canAfford ? '【出牌】' : '【军令不足】'}</div>
            ${card.exhaust ? '<div class="card-badge">消耗</div>' : ''}
          </div>
        `;
      })
      .join('');

    this.attachHandCardEventListeners();
  }

  public updateBattleScreenDom(): void {
    this.updateBattleHudOnly();
    this.renderHandCardsOnly();
    document.querySelectorAll<HTMLButtonElement>('.support-call-btn').forEach((btn) => {
      const gid = btn.dataset.supportGen;
      if (!gid) return;
      const cd = this.supportSkillCooldown[gid] || 0;
      const inCooldown = cd > 0;
      btn.disabled = inCooldown;
      btn.classList.toggle('used', inCooldown);
      btn.classList.toggle('ready', !inCooldown);
      const statusEl = btn.querySelector('.support-status');
      if (statusEl) {
        statusEl.textContent = inCooldown ? `冷却 ${cd} 回合` : '待命';
      }
    });
  }

  // === 5. Battle Screen (完整战阵、武将特效、副将助战与技能牌查看) ===
  private renderBattleScreen(): string {
    if (!this.currentBattle) return '';

    const player = this.currentBattle.player;
    const enemies = this.currentBattle.enemies;
    const hand = this.currentBattle.deckManager.getHand();
    const orbs = this.currentBattle.orbManager ? this.currentBattle.orbManager.getOrbs() : [];
    const maxSlots = this.currentBattle.orbManager ? this.currentBattle.orbManager.getMaxSlots() : 0;
    const transforms = HandCardLayout.calculateTransforms(
      hand.length,
      -1,
      typeof window !== 'undefined' ? window.innerWidth : 1440
    );

    // Support generals in party who are NOT the active general
    const supportGenerals = this.runState.partyGeneralIds.filter((id) => id !== this.runState.characterId);

    return `
      <div class="battle-screen">
        ${SvgBackgrounds.getActBackground(this.runState.act)}

        <!-- Battlefield -->
        <div class="battlefield">
          <!-- Seer: Peak Battle Skill Announcement Banner Overlay -->
          <div id="seer-skill-banner-overlay" class="seer-banner-overlay"></div>

          <!-- Player Unit -->
          <div class="unit-wrapper player-side" id="unit-player">
            <!-- Zhuge Liang Orbs -->
            ${
              maxSlots > 0
                ? `
              <div class="orb-container">
                ${Array.from({ length: maxSlots })
                  .map((_, i) => {
                    const orb = orbs[i];
                    return `
                    <div class="orb-slot ${orb ? 'filled' : 'empty'} orb-${orb?.type.toLowerCase() || 'empty'}">
                      ${orb ? `<span class="orb-name">${orb.name}</span>` : ''}
                    </div>
                  `;
                  })
                  .join('')}
              </div>
            `
                : ''
            }

            <div class="unit-sprite player-sprite">
              ${SvgCharacters.renderUnitVisual(this.runState.characterId, this.runState.characterName, true)}
              ${player.block > 0 ? `<div class="block-badge"><span class="badge-icon">${GameIcons.SHIELD}</span> <span>${player.block}</span></div>` : ''}
            </div>

            <div class="unit-info">
              <div class="unit-name">${this.runState.characterName}</div>
              <div class="unit-sub-title">${this.runState.characterTitle}</div>
              <div class="hp-bar-bg" id="hp-bar-player">
                <div class="hp-bar-ghost" style="width: ${(player.currentHp / player.maxHp) * 100}%"></div>
                <div class="hp-bar-fill player-fill" style="width: ${(player.currentHp / player.maxHp) * 100}%"></div>
                <span class="hp-text">${player.currentHp} / ${player.maxHp}</span>
              </div>
              <div class="buffs-list">
                ${Object.entries(player.buffs)
                  .map(
                    ([k, v]) => `
                  <span class="buff-tag buff-${k.toLowerCase()}" title="${k}: ${v}">
                    ${k === 'STRENGTH' ? '武力' : k === 'BLADE_STANCE' ? '刀势' : k === 'THORNS' ? '刚烈' : k === 'FOCUS' ? '运筹' : k.slice(0, 2)} ${v}
                  </span>
                `
                  )
                  .join('')}
              </div>
            </div>

            <!-- Support Generals Tactical Bar (副将助战技能) -->
            ${
              supportGenerals.length > 0
                ? `
              <div class="battle-support-tactics-bar">
                <span class="support-title-label">副将援护:</span>
                ${supportGenerals
                  .map((id) => {
                    const g = ALL_GENERALS[id];
                    const cd = this.supportSkillCooldown[id] || 0;
                    const inCooldown = cd > 0;
                    return `
                    <button class="support-call-btn ${inCooldown ? 'used' : 'ready'}" data-support-gen="${id}" ${inCooldown ? 'disabled' : ''} title="${g.name} ${g.supportSkillName}: ${g.supportSkillDesc}">
                      <span class="support-avatar">${g.avatarChar}</span>
                      <span class="support-skill-name">${g.supportSkillName}</span>
                      <span class="support-status">${inCooldown ? `冷却 ${cd} 回合` : '待命'}</span>
                    </button>
                  `;
                  })
                  .join('')}
              </div>
            `
                : ''
            }
          </div>

          <!-- Enemies Units -->
          <div class="enemies-container">
            ${enemies
              .map((enemy) => {
                if (enemy.isDead()) return '';
                const isTargetCandidate = this.selectedCard && this.selectedCard.target === 'SINGLE_ENEMY';
                return `
                <div class="unit-wrapper enemy-side ${isTargetCandidate ? 'targetable' : ''}" id="unit-${enemy.id}" data-enemy-id="${enemy.id}">
                  ${IntentIndicator.render(enemy.intent)}

                  <div class="unit-sprite enemy-sprite">
                    ${SvgCharacters.renderUnitVisual(enemy.enemy_id, enemy.name, false)}
                    ${enemy.block > 0 ? `<div class="block-badge"><span class="badge-icon">${GameIcons.SHIELD}</span> <span>${enemy.block}</span></div>` : ''}
                    ${isTargetCandidate ? `<div class="target-crosshair"><span class="crosshair-icon">${GameIcons.TARGET_CROSSHAIR}</span> <span>击破</span></div>` : ''}
                  </div>

                  <div class="unit-info">
                    <div class="unit-name">${enemy.name}</div>
                    <div class="hp-bar-bg" id="hp-bar-${enemy.id}">
                      <div class="hp-bar-ghost" style="width: ${(enemy.currentHp / enemy.maxHp) * 100}%"></div>
                      <div class="hp-bar-fill enemy-fill" style="width: ${(enemy.currentHp / enemy.maxHp) * 100}%"></div>
                      <span class="hp-text">${enemy.currentHp} / ${enemy.maxHp}</span>
                    </div>
                    <div class="buffs-list">
                      ${Object.entries(enemy.buffs)
                        .map(
                          ([k, v]) => `
                        <span class="buff-tag buff-${k.toLowerCase()}" title="${k}: ${v}">
                          ${k === 'STRENGTH' ? '武' : k === 'OIL_BURN' ? '油' : k === 'THORNS' ? '烈' : k === 'VULNERABLE' ? '破' : k.slice(0, 2)} ${v}
                        </span>
                      `
                        )
                        .join('')}
                    </div>
                  </div>
                </div>
              `;
              })
              .join('')}
          </div>
        </div>

        <!-- Bottom Command Deck -->
        <div class="battle-bottom-deck">
          <div class="battle-controls">
            <!-- Eight Trigrams Bronze Energy Crucible -->
            <div class="energy-crucible" title="主公军令 (出牌所需点数)">
              <div class="crucible-trigram-ring"></div>
              <div class="crucible-core">
                <span class="energy-val">${player.energy}</span>
                <span class="energy-slash">/</span>
                <span class="energy-max">${player.maxEnergy}</span>
              </div>
              <div class="crucible-label">军令</div>
            </div>

            <!-- Military Command Slips (Interactive Click to Inspect Pile) -->
            <div class="deck-slips-container">
              <div class="military-slip inspect-pile-btn" data-pile="DRAW" title="查看抽牌堆中全部可用战牌">
                <span class="slip-icon">${GameIcons.DRAW_PILE}</span>
                <span class="slip-title">牌堆</span>
                <span class="slip-count">${this.currentBattle.deckManager.getDrawPile().length}</span>
              </div>
              <div class="military-slip inspect-pile-btn" data-pile="DISCARD" title="查看已打出及弃置战牌">
                <span class="slip-icon">${GameIcons.DISCARD_PILE}</span>
                <span class="slip-title">弃牌</span>
                <span class="slip-count">${this.currentBattle.deckManager.getDiscardPile().length}</span>
              </div>
              <div class="military-slip inspect-pile-btn" data-pile="EXHAUST" title="查看战局中已焚毁战策">
                <span class="slip-icon">${GameIcons.EXHAUST_PILE}</span>
                <span class="slip-title">损耗</span>
                <span class="slip-count">${this.currentBattle.deckManager.getExhaustPile().length}</span>
              </div>

              <!-- View All Skill Cards Button (对局中随时查看所有技能牌功能) -->
              <button class="military-slip compendium-pill-btn open-compendium-btn" title="查看当前实战牌组及全部武将技能牌图鉴">
                <span class="slip-icon">${GameIcons.DECK_BOOK}</span>
                <span class="slip-title">战策图鉴</span>
              </button>
            </div>

            <!-- Grand Tiger Tally End Turn Button -->
            <button class="tiger-tally-btn end-turn-btn" ${this.currentBattle.phase !== 'PLAYER_ACTION' ? 'disabled' : ''}>
              <div class="tally-face">
                <div class="tally-title">鸣金收兵</div>
                <div class="tally-turn">第 ${this.currentBattle.turnCount} 回合</div>
              </div>
            </button>
          </div>

          <!-- Hand Cards Flat Tray -->
          <div class="hand-container">
            ${hand
              .map((card, idx) => {
                const tf = transforms[idx] || { translateX: 0, translateY: 0, rotateDeg: 0, zIndex: 10, scale: 1.0 };
                const canAfford = player.energy >= card.cost;
                const isSelected = this.selectedCard === card;
                const hasCombo =
                  card.combo_require && this.currentBattle?.playedTagsThisTurn.includes(card.combo_require);

                const cardIconSvg =
                  card.type === 'ATTACK'
                    ? GameIcons.SWORD_ATTACK
                    : card.type === 'SKILL'
                    ? GameIcons.SCROLL_SKILL
                    : GameIcons.POWER_TALLY;

                return `
                <div class="hand-card sanguosha-card card-type-${card.type.toLowerCase()} ${canAfford ? 'affordable' : 'unaffordable'} ${isSelected ? 'selected' : ''} ${hasCombo ? 'combo-active' : ''}"
                     data-index="${idx}"
                     style="--card-x: ${tf.translateX}px; --card-y: ${tf.translateY}px; --card-rot: ${tf.rotateDeg}deg; --card-scale: ${tf.scale}; z-index: ${isSelected ? 120 : tf.zIndex};">
                  ${this.renderSanguoshaCardInner(card, false, player)}
                  <div class="card-play-hint">${canAfford ? '【出牌】' : '【军令不足】'}</div>
                  ${card.exhaust ? '<div class="card-badge">消耗</div>' : ''}
                </div>
              `;
              })
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  // === 6. Reward Screen ===
  private renderRewardScreen(): string {
    return `
      <div class="reward-screen-container">
        ${SvgBackgrounds.getActBackground(this.runState.act)}
        <div class="reward-screen ink-card">
          <h2>${this.rewardSourceTitle || '战斗凯旋 · 军威赫赫'}</h2>
          <p class="subtitle">${this.rewardBonusDesc || '缴获敌方军资、收缴神兵与阵前领悟'}</p>

          <div class="reward-gold-box">
            <span class="reward-icon">${GameIcons.COIN}</span> 缴获铜钱: <b>+${this.rewardGold}</b> 铢
          </div>

          ${
            this.rewardRelic
              ? `
            <div class="reward-relic-box">
              <h3>斩获传世兵符：【${this.rewardRelic.name}】</h3>
              <p>${this.rewardRelic.description}</p>
              <button class="btn-primary claim-relic-btn">收入军囊</button>
            </div>
          `
              : ''
          }

          ${
            this.rewardEquipment
              ? `
            <div class="reward-relic-box reward-equip-box">
              <h3>缴获敌将绝世神兵：【${this.rewardEquipment.name}】</h3>
              <p>${this.rewardEquipment.description}</p>
              <button class="btn-primary claim-equip-btn">立即装备神兵</button>
            </div>
          `
              : ''
          }

          ${
            this.rewardCards.length > 0 && !this.rewardCardClaimed
              ? `
            <div class="reward-cards-selection">
              <h3>阵前顿悟战策（三选一编入实战牌组）：</h3>
              <div class="cards-grid">
                ${this.rewardCards
                  .map(
                    (card, idx) => `
                  <div class="reward-card sanguosha-card card-type-${card.type.toLowerCase()}" data-card-idx="${idx}">
                    ${this.renderSanguoshaCardInner(card)}
                    <button class="btn-secondary pick-card-btn" data-card-idx="${idx}">收录此牌</button>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : this.rewardCardClaimed
              ? `<div class="reward-claimed-banner">战策已收录入实战牌组，请确认上方兵符/神兵皆已领取后点击前行。</div>`
              : ''
          }

          <button class="btn-primary proceed-btn">整军前行</button>
        </div>
      </div>
    `;
  }

  // === 7. Rest Screen (大军营帐：修整、淬炼、名医调理、更换主将) ===
  private renderRestScreen(): string {
    const healAmount = Math.max(20, Math.floor(this.runState.maxHp * 0.45));
    const medicalHeal = Math.max(12, Math.floor(this.runState.maxHp * 0.25));
    const forgeHeal = Math.max(4, Math.floor(this.runState.maxHp * 0.12));
    const unupgradedCards = this.runState.deck.filter((c) => !c.upgraded);

    return `
      <div class="rest-screen-container">
        ${SvgBackgrounds.getActBackground(this.runState.act)}
        <div class="rest-screen ink-card">
          <h2>大军营帐 · 战阵休整</h2>
          <p class="subtitle">篝火明灭，正是埋锅造饭、疗伤调息、淬炼神锋、调兵遣将之时。</p>

          <div class="rest-choices">
            <div class="rest-option" id="btn-rest-heal">
              <div class="option-icon">${GameIcons.REST_HEAL}</div>
              <h3>【休整调息】</h3>
              <p>全军埋锅造饭，回复 <b>${healAmount}</b> 点气血（当前：${this.runState.currentHp}/${this.runState.maxHp}）。</p>
              <button class="btn-primary">休整回血</button>
            </div>

            <div class="rest-option" id="btn-rest-medical">
              <div class="option-icon">${GameIcons.HP_HEART}</div>
              <h3>【名医会诊】</h3>
              <p>随军医官煎药滋补，气血上限永久 <b>+6</b>，并回复 <b>${medicalHeal}</b> 点气血。</p>
              <button class="btn-secondary">固本培元</button>
            </div>

            <div class="rest-option" id="btn-rest-forge">
              <div class="option-icon">${GameIcons.REST_FORGE}</div>
              <h3>【军械淬炼】</h3>
              <p>强化 1 张实战战牌，同时炉边敷药回复 <b>${forgeHeal}</b> 点气血。</p>
              <button class="btn-secondary">军械铸炼</button>
            </div>

            <div class="rest-option" id="btn-rest-switch">
              <div class="option-icon">${GameIcons.HERO_CREST}</div>
              <h3>【帅营点将】</h3>
              <p>在已入帐的名将中调换当前出阵主将。</p>
              <button class="btn-secondary">点兵换将</button>
            </div>
          </div>

          <!-- Forge selection -->
          <div id="forge-deck-list" class="rest-sub-drawer" style="display: none; margin-top: 20px;">
            <h3>请选择需要淬炼的战牌：</h3>
            <div class="forge-grid">
              ${unupgradedCards
                .map(
                  (c) => `
                <div class="forge-card-pick card-type-${c.type.toLowerCase()}" data-card-id="${c.id}">
                  <span class="card-name">${c.name}</span>
                  <span class="card-desc">${this.formatCardDescription(c)}</span>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <!-- Switch General Drawer -->
          <div id="switch-general-list" class="rest-sub-drawer" style="display: none; margin-top: 20px;">
            <h3>选择换上的出阵主将：</h3>
            <div class="generals-switch-grid">
              ${this.runState.partyGeneralIds
                .map((id) => {
                  const g = ALL_GENERALS[id];
                  const isCurrent = id === this.runState.characterId;
                  const swapCheck = this.runState.canSwapToGeneral(id);
                  return `
                  <div class="switch-gen-card ${isCurrent ? 'current-active' : ''}">
                    <h4>${g.name} · ${g.title}</h4>
                    <p>${g.traitDesc}</p>
                    ${
                      isCurrent
                        ? '<span class="status-badge">正在出阵中</span>'
                        : swapCheck.allowed
                        ? `<button class="btn-secondary select-switch-gen-btn" data-gen-id="${id}">迎为主将</button>`
                        : `<button class="btn-secondary select-switch-gen-btn" data-gen-id="${id}" disabled title="${swapCheck.reason}">异阵营副将 (不可换帅)</button>`
                    }
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === 8. Shop Screen ===
  private renderShopScreen(): string {
    return `
      <div class="shop-screen-container">
        ${SvgBackgrounds.getActBackground(this.runState.act)}
        <div class="shop-screen ink-card">
          <h2>西域行商 · 辎重商肆</h2>
          <p class="subtitle">驼铃声响，贩售诸国奇珍、战法兵刃与遗策。</p>

          <div class="shop-shelf">
            <h3>【研习战策】</h3>
            <div class="cards-grid">
              ${this.shopCards
                .map(
                  (item, idx) => `
                <div class="shop-card-wrapper">
                  <div class="shop-card-item sanguosha-card card-type-${item.card.type.toLowerCase()}">
                    ${this.renderSanguoshaCardInner(item.card)}
                  </div>
                  <button class="btn-secondary buy-card-btn" data-shop-idx="${idx}">
                    ${GameIcons.COIN} ${item.price} 铢${item.discount ? ' 【特惠】' : ''} 购入
                  </button>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          ${
            this.shopEquipments.length > 0
              ? `
            <div class="shop-shelf">
              <h3>【神兵利刃】</h3>
              <div class="relics-grid">
                ${this.shopEquipments
                  .map(
                    (item, idx) => `
                  <div class="shop-relic-item">
                    <h4>【${item.equipment.name}】</h4>
                    <p>${item.equipment.description}</p>
                    <button class="btn-primary buy-equip-btn" data-shop-idx="${idx}">
                      ${GameIcons.COIN} ${item.price} 铢 购入装备
                    </button>
                  </div>
                `
                  )
                  .join('')}
              </div>
            </div>
          `
              : ''
          }

          <div class="shop-shelf">
            <h3>【奇绝兵符】</h3>
            <div class="relics-grid">
              ${this.shopRelics
                .map(
                  (item, idx) => `
                <div class="shop-relic-item">
                  <h4>【${item.relic.name}】</h4>
                  <p>${item.relic.description}</p>
                  <button class="btn-secondary buy-relic-btn" data-shop-idx="${idx}">
                    ${GameIcons.COIN} ${item.price} 铢 购入
                  </button>
                </div>
              `
                )
                .join('')}
            </div>
          </div>

          <div class="shop-service-box">
            <h3>【随军医官 & 精简军势】</h3>
            <div style="display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-bottom:10px;">
              <button class="btn-primary" id="btn-shop-heal" ${this.shopHealUsed ? 'disabled' : ''}>
                ${GameIcons.COIN} 45 铢 煎药调养（恢复 35% 气血${this.shopHealUsed ? ' · 已调养' : ''}）
              </button>
              <span style="font-size:0.84rem; color:#d1b89d;">或消耗 <b>${45 + this.shopRemoveCount * 15}</b> 铢永久遗弃 1 张冗余战策：</span>
            </div>
            <div class="purge-deck-preview">
              ${this.runState.deck
                .map(
                  (c) => `
                <button class="btn-purge-card purge-card-pick" data-card-id="${c.id}">${c.name}</button>
              `
                )
                .join('')}
            </div>
          </div>

          <button class="btn-primary proceed-btn">整顿辎重前行</button>
        </div>
      </div>
    `;
  }

  // === 9. Event Screen (含三国演义重大历史交汇点剧情) ===
  private renderEventScreen(): string {
    if (!this.currentEvent) return '';
    const evt = this.currentEvent;

    return `
      <div class="event-screen-container">
        ${SvgBackgrounds.getActBackground(evt.bgAct || this.runState.act)}
        <div class="event-screen ink-card">
          <div class="event-banner-header">
            ${evt.bannerCrest && evt.bannerCrest.startsWith('/') ? `<img src="${evt.bannerCrest}" class="event-crest-img" alt="crest" />` : ''}
            <div class="event-header-titles">
              <h2>${evt.title}</h2>
              <span class="event-location-badge">${evt.location || '中原烽火古道'}</span>
            </div>
          </div>

          <div class="event-narrative-box">
            ${(evt.narrative || evt.description || '')
              .split('\n\n')
              .map((p: string) => `<p>${p}</p>`)
              .join('')}
          </div>

          <div class="event-choices-list">
            ${(evt.dynamicChoices || evt.choices || evt.options || [])
              .map(
                (opt: any) => `
              <button class="btn-event-option choose-event-btn" data-opt-id="${opt.id}">
                <span class="opt-bullet">◆</span>
                <span class="opt-text">${opt.text}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;
  }

  // === 10. Victory & Defeat Screens ===
  private renderVictoryScreen(): string {
    const cycle = this.runState.cycle || 1;
    const nextCycle = cycle + 1;
    const eqCount =
      (this.runState.equipment.weapon ? 1 : 0) +
      (this.runState.equipment.mount ? 1 : 0) +
      (this.runState.equipment.treasure ? 1 : 0) +
      this.runState.inventoryEquipment.length;

    return `
      <div class="victory-screen-container">
        ${SvgBackgrounds.getActBackground(4)}
        <div class="victory-screen ink-card">
          <div class="victory-seal-crest"><img src="/assets/ui/imperial_seal_majestic.png" class="victory-imperial-seal-img" alt="传国玉玺" /></div>
          <h1 class="victory-title">天下一统 · 功垂竹帛</h1>
          <p class="subtitle">四海升平，中原群雄皆定，汉末乱世终归大治！已成功通关【周目 ${cycle}】！</p>
          <div class="victory-hero-box">
            ${SvgCharacters.renderUnitVisual(this.runState.characterId, this.runState.characterName, true)}
            <h3>大将军 · 【${this.runState.characterName}】</h3>
            <p>功业永载史册，四海归心！</p>
          </div>

          <div class="cycle-advance-card">
            <div class="cycle-carryover-banner">
              <h4>【多周目将士与神兵永续继承机制】</h4>
              <p>恭喜主公凯旋！随军征召的 <b>${this.runState.partyGeneralIds.length}</b> 位传世名将、已装备及辎重中的 <b>${eqCount}</b> 件神兵重宝，将<b>完整保留</b>并直接跨入下一周目！</p>
            </div>
            <div class="cycle-difficulty-preview">
              <h4>【下一轮战事：周目 ${nextCycle} · 难度升级】</h4>
              <ul>
                <li>敌军全员气血基础递增 <b>+30%</b>，攻伐战力递增 <b>+20%</b></li>
                <li>敌军全员附加破军坚壁，难度逐层攀升</li>
                <li>更高概率截获绝世神兵战马，挑战乱世霸业极限！</li>
              </ul>
            </div>
          </div>

          <div class="victory-actions-group">
            <button class="cover-primary-btn advance-cycle-btn">
              <span class="btn-crest">${GameIcons.SWORD_ATTACK}</span>
              <span class="btn-text">携全军将士踏入【周目 ${nextCycle}】</span>
            </button>
            <button class="cover-secondary-btn restart-btn">
              <span>封刀归隐 · 结束本次征战</span>
            </button>
          </div>
        </div>
      </div>
    `;
  }

  private renderDefeatScreen(): string {
    return `
      <div class="defeat-screen-container">
        ${SvgBackgrounds.getActBackground(this.runState.act)}
        <div class="defeat-screen ink-card">
          <h1 class="defeat-title">折戟沉沙 · 大业未半</h1>
          <p class="subtitle">出师未捷身先死，长使英雄泪满襟。青山依旧在，几度夕阳红。</p>
          <div class="defeat-hero-box">
            ${SvgCharacters.renderUnitVisual(this.runState.characterId, this.runState.characterName, true)}
            <h3>主将陨落 · 【${this.runState.characterName}】</h3>
          </div>
          <button class="btn-primary restart-btn">重整旗鼓 · 再入中原</button>
        </div>
      </div>
    `;
  }

  // === Universal Active Modal Renderer ===
  private renderActiveModal(): string {
    switch (this.activeModal) {
      case 'SETTINGS':
        return this.renderSettingsModal();
      case 'SAVE_SLOTS':
        return this.renderSaveSlotsModal();
      case 'COMPENDIUM':
        return this.renderCompendiumModal();
      case 'EQUIPMENT_VIEWER':
        return this.renderEquipmentModal();
      case 'HERO_CAMP':
        return this.renderHeroCampModal();
      case 'ENCYCLOPEDIA':
        return this.renderEncyclopediaModal();
      case 'DECK_PILE_VIEWER':
        return this.renderPileViewerModal();
      case 'QUIT_CONFIRM':
        return this.renderQuitConfirmModal();
      default:
        return '';
    }
  }

  // === Save Slots Modal (战事宗卷 · 多槽位存档管理) ===
  private renderSaveSlotsModal(): string {
    const slots = RunState.getSlotList();
    const currentSlot = this.runState.currentSlotId || 'slot_1';

    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card save-slots-modal-box">
          <div class="modal-header">
            <div class="header-title-box">
              <span class="modal-seal-crest"><img src="/assets/ui/imperial_seal_header.png" class="modal-imperial-seal-img" alt="传国玉玺" /></span>
              <h3>战事宗卷 · 多槽位军略存档室</h3>
            </div>
            <button class="close-modal-btn">×</button>
          </div>

          <div class="save-slots-intro">
            <span>支持多份独立战事宗卷。每个存档支持通关后<b>【开启新周目】</b>，难度逐周目递增，招募武将与神兵永续继承！</span>
          </div>

          <div class="save-slots-grid">
            ${slots
              .map((s) => {
                const isCurrent = s.slotId === currentSlot;
                if (!s.isOccupied || !s.meta) {
                  return `
                    <div class="save-slot-card empty-slot ${isCurrent ? 'active-slot-highlight' : ''}">
                      <div class="slot-card-top">
                        <span class="slot-id-tag">${s.slotName}</span>
                        <span class="slot-status-pill empty">待起草</span>
                      </div>
                      <div class="slot-card-body empty-body">
                        <div class="empty-scroll-icon">${GameIcons.MAP_SCROLL}</div>
                        <p class="empty-text">竹简空置 · 尚无征战宗卷记录</p>
                      </div>
                      <div class="slot-card-actions">
                        <button class="slot-btn slot-new-btn" data-slot-id="${s.slotId}">
                          <span>立起此卷 · 开辟新朝</span>
                        </button>
                      </div>
                    </div>
                  `;
                }

                const m = s.meta;
                return `
                  <div class="save-slot-card occupied-slot ${isCurrent ? 'active-slot-highlight' : ''}">
                    <div class="slot-card-top">
                      <span class="slot-id-tag">${s.slotName}</span>
                      <span class="slot-cycle-badge">【周目 ${m.cycle}】</span>
                      <span class="slot-status-pill occupied">军阵正盛</span>
                    </div>

                    <div class="slot-card-body">
                      <div class="slot-general-summary">
                        <span class="slot-faction-crest faction-${m.faction.toLowerCase()}">${m.factionName}</span>
                        <div class="slot-general-names">
                          <h4 class="slot-gen-name">${m.characterName}</h4>
                          <span class="slot-progress">第 <b>${m.act}</b> 幕 · 第 <b>${m.floor}</b> 层</span>
                        </div>
                      </div>

                      <div class="slot-metrics-row">
                        <div class="metric-item" title="全军气血">
                          <span class="m-icon">${GameIcons.HP_HEART}</span>
                          <span>${m.currentHp} / ${m.maxHp}</span>
                        </div>
                        <div class="metric-item" title="五铢军资">
                          <span class="m-icon">${GameIcons.COIN}</span>
                          <span>${m.gold} 铢</span>
                        </div>
                        <div class="metric-item" title="随军名将">
                          <span class="m-icon">${GameIcons.HERO_CREST}</span>
                          <span>${m.generalsCount} 位将领</span>
                        </div>
                        <div class="metric-item" title="装备宝物">
                          <span class="m-icon">${GameIcons.WEAPON_ICON}</span>
                          <span>${m.equipmentCount} 件神兵</span>
                        </div>
                      </div>

                      <div class="slot-timestamp">
                        <span>上次落印：${new Date(m.savedAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div class="slot-card-actions">
                      <button class="slot-btn slot-load-btn" data-slot-id="${s.slotId}">
                        <span>调阅宗卷 · 继续推进</span>
                      </button>
                      <button class="slot-btn slot-overwrite-btn" data-slot-id="${s.slotId}" title="以此槽位开启新游戏">
                        <span>重新起兵</span>
                      </button>
                      <button class="slot-btn slot-delete-btn" data-slot-id="${s.slotId}" title="删除此存档">
                        <span>焚毁归尘</span>
                      </button>
                    </div>
                  </div>
                `;
              })
              .join('')}
          </div>

          <div class="save-slots-footer">
            <button class="cover-secondary-btn close-modal-btn">返回主阵营</button>
          </div>
        </div>
      </div>
    `;
  }

  // === Settings Modal (局内设置：音量、速度、存档并暂离) ===
  private renderSettingsModal(): string {
    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card settings-modal-box">
          <div class="modal-header">
            <h3>军机幕府 · 战局备忘设置</h3>
            <button class="close-modal-btn">×</button>
          </div>
          <div class="modal-body">
            <div class="settings-group">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 8px;">
                <label style="margin:0;">金戈战乐与音效音量</label>
                <button class="btn-secondary toggle-mute-btn" style="padding: 4px 14px; font-size: 0.82rem; cursor: pointer;">
                  ${this.soundEngine.isMutedState() ? '已静音（点击解除）' : '音效开启（点击静音）'}
                </button>
              </div>
              <input type="range" id="setting-sfx-volume" min="0" max="1" step="0.05" value="${this.soundEngine.isMutedState() ? 0 : this.soundEngine.masterVolume}" class="range-slider" />
            </div>

            <div class="settings-group">
              <label>战阵推演战速（全盘动画与结算加速）</label>
              <div class="speed-toggle-group">
                <button class="speed-btn ${this.gameSettings.battleSpeed === 1.0 ? 'active' : ''}" data-speed="1.0">1.0x 稳健</button>
                <button class="speed-btn ${this.gameSettings.battleSpeed === 1.5 ? 'active' : ''}" data-speed="1.5">1.5x 疾风</button>
                <button class="speed-btn ${this.gameSettings.battleSpeed === 2.0 ? 'active' : ''}" data-speed="2.0">2.0x 惊雷</button>
              </div>
            </div>

            <div class="settings-group">
              <label>重刃暴击屏震</label>
              <button class="btn-secondary toggle-shake-btn">${this.gameSettings.screenShake ? '震屏开启 [开]' : '震屏关闭 [关]'}</button>
            </div>

            <div class="settings-action-buttons">
              <button class="btn-secondary open-save-slots-btn">
                <span>战事宗卷 · 多槽位存档管理</span>
              </button>
              <button class="btn-primary-large save-and-quit-btn">
                <span>存档并暂离营帐（保存并退出至首页）</span>
              </button>
              <button class="btn-secondary abandon-run-btn">
                <span>破釜沉舟（放弃当前战役并重开）</span>
              </button>
              <button class="btn-primary close-modal-btn">
                <span>重返战阵（继续当前游戏）</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === Compendium Modal (对局中随时查看所有技能牌、牌组、全图鉴) ===
  private renderCompendiumModal(): string {
    const currentDeck = this.runState.deck;
    const generalCards = getCardsForCharacter(this.runState.characterId);
    const allCards = getAllCards();

    let displayCards: CardData[] = [];
    if (this.compendiumTab === 'DECK') displayCards = currentDeck;
    else if (this.compendiumTab === 'GENERAL_CARDS') displayCards = generalCards;
    else displayCards = allCards;

    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card compendium-modal-box">
          <div class="modal-header">
            <h3>战策秘卷 · 全部技能牌与牌库图鉴</h3>
            <button class="close-modal-btn">×</button>
          </div>

          <div class="compendium-tabs-bar">
            <button class="comp-tab-btn ${this.compendiumTab === 'DECK' ? 'active' : ''}" data-tab="DECK">
              当前实战牌组 (${currentDeck.length}张)
            </button>
            <button class="comp-tab-btn ${this.compendiumTab === 'GENERAL_CARDS' ? 'active' : ''}" data-tab="GENERAL_CARDS">
              【${this.runState.characterName}】专属技能牌典 (${generalCards.length}张)
            </button>
            <button class="comp-tab-btn ${this.compendiumTab === 'ALL_CARDS' ? 'active' : ''}" data-tab="ALL_CARDS">
              三军全技能牌总览 (${allCards.length}张)
            </button>

            <button class="comp-upgrade-toggle-btn toggle-upgrade-preview">
              ${this.previewUpgradedCards ? '当前展示: 淬炼+ 强化版' : '当前展示: 基础版'}
            </button>
          </div>

          <div class="modal-body compendium-scroll-body">
            <div class="compendium-cards-grid">
              ${displayCards
                .map((card) => {
                  const displayCard = this.previewUpgradedCards
                    ? { ...card, upgraded: true }
                    : card;
                  return `
                  <div class="compendium-card-item sanguosha-card card-type-${card.type.toLowerCase()}">
                    ${this.renderSanguoshaCardInner(displayCard, this.previewUpgradedCards && !card.upgraded)}
                    ${card.exhaust ? '<div class="card-badge">消耗</div>' : ''}
                  </div>
                `;
                })
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === Hero Camp Modal (换将点 / 帅帐点将台) ===
  private renderHeroCampModal(): string {
    const cycle = this.runState.cycle || 1;
    const isCycle2Plus = cycle >= 2;
    const faction = FACTION_INFO[this.runState.faction] || FACTION_INFO['SHU'];
    const mainGen = ALL_GENERALS[this.runState.characterId] || ALL_GENERALS['GUAN_YU'];
    const supports = this.runState.activeSupportGeneralIds.map((id) => ALL_GENERALS[id]).filter(Boolean);
    const recruitedAll = this.runState.getAllRecruitedGeneralIds();
    const activePartySet = new Set(this.runState.partyGeneralIds);
    const reserveGens = recruitedAll.filter((id) => !activePartySet.has(id)).map((id) => ALL_GENERALS[id]).filter(Boolean);

    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card hero-camp-modal-box">
          <div class="modal-header">
            <div class="header-title-box">
              <span class="modal-seal-crest">${GameIcons.TIGER_TALLY}</span>
              <h3>帅帐点将台 · 营中列阵与将星羁绊</h3>
            </div>
            <button class="close-modal-btn">×</button>
          </div>
          <div class="modal-body compendium-scroll-body">
            <!-- Cycle Rule Notice Banner -->
            <div class="hero-camp-intro-banner ${isCycle2Plus ? 'cycle-2-banner' : 'cycle-1-banner'}">
              ${
                isCycle2Plus
                  ? `<b>【第 ${cycle} 周目 · 天下归心】</b> 诸侯壁垒已破！主公可自由指派<b>任意阵营</b>的已招募战将为主帅，随军切换大营旗号！辅助副将至多派遣 3 名。`
                  : `<b>【第 1 周目 · 同心协力】</b> 营中换将点仅可委任<b>【${faction.name}】同阵营</b>随军将领为主帅；<b>二周目及以上将解锁跨阵营自由换将！</b>辅助副将至多派遣 3 名。`
              }
            </div>

            <!-- Current Party Formation (1 Main + up to 3 Supports) -->
            <div class="camp-section-header">
              <h4>${GameIcons.SWORD_ATTACK} 【当前三军出战编制】 (主将 1 名 + 辅助副将至多 3 名)</h4>
              <span style="font-size: 0.8rem; color: #cbd5e1;">副将编制：<b>${supports.length} / 3</b></span>
            </div>

            <div class="camp-formation-grid">
              <!-- Main General Slot -->
              <div class="camp-slot-card main-general-card">
                <div class="camp-slot-header">
                  <span class="camp-slot-badge badge-main">出阵主帅</span>
                  <span class="faction-crest-badge" style="font-size:0.8rem;">${FACTION_INFO[mainGen.faction]?.crestChar}</span>
                </div>
                <div class="camp-gen-avatar-box">
                  <img src="${SvgCharacters.getUnitImageUrl(mainGen.id)}" class="camp-gen-avatar-img" alt="${mainGen.name}" />
                </div>
                <div class="camp-gen-info-box">
                  <h5>${mainGen.name}</h5>
                  <span class="camp-gen-title-text">${mainGen.title}</span>
                </div>
                <div class="camp-skill-block">
                  <div class="camp-skill-label">专属天赋：${mainGen.traitName}</div>
                  <div>${mainGen.traitDesc}</div>
                </div>
                <div style="font-size:0.75rem; color:#fde68a; text-align:center; padding: 4px 0; font-weight:bold;">
                  【三军统帅】
                </div>
              </div>

              <!-- Support Slots (1..3) -->
              ${[0, 1, 2]
                .map((idx) => {
                  const sup = supports[idx];
                  if (sup) {
                    return `
                    <div class="camp-slot-card support-occupied">
                      <div class="camp-slot-header">
                        <span class="camp-slot-badge badge-support">随军副将 ${idx + 1}</span>
                        <span class="faction-crest-badge" style="font-size:0.75rem;">${FACTION_INFO[sup.faction]?.crestChar}</span>
                      </div>
                      <div class="camp-gen-avatar-box">
                        <img src="${SvgCharacters.getUnitImageUrl(sup.id)}" class="camp-gen-avatar-img" alt="${sup.name}" />
                      </div>
                      <div class="camp-gen-info-box">
                        <h5>${sup.name}</h5>
                        <span class="camp-gen-title-text">${sup.title}</span>
                      </div>
                      <div class="camp-skill-block">
                        <div class="camp-skill-label">助阵：${sup.supportSkillName}</div>
                        <div>${sup.supportSkillDesc}</div>
                      </div>
                      <button class="camp-action-btn camp-remove-btn remove-support-btn" data-gen-id="${sup.id}">
                        移出副将席位
                      </button>
                    </div>
                  `;
                  } else {
                    return `
                    <div class="camp-slot-card empty-support-slot">
                      <div style="font-size: 1.8rem; color: #8c6a28;">+</div>
                      <div style="font-weight: bold; color: #a89485;">副将席位 ${idx + 1}</div>
                      <div style="font-size: 0.72rem; color: #64748b;">(自下方后备营挑选将领调入)</div>
                    </div>
                  `;
                  }
                })
                .join('')}
            </div>

            <!-- General Bonds Synergies Section (16 Historic Bonds) -->
            <div class="camp-section-header">
              <h4>${GameIcons.HERO_CREST} 【将星专属羁绊】 (主将与副将组合共鸣)</h4>
              <span style="font-size:0.8rem; color:#fde68a;">
                当前激活：<b>${this.runState.activeGeneralBonds.length}</b> 个将星羁绊
              </span>
            </div>

            <div class="camp-bonds-grid">
              ${GENERAL_BOND_DEFINITIONS.map((bond) => {
                const isActive = this.runState.activeGeneralBonds.some((b) => b.id === bond.id);
                return `
                  <div class="general-bond-card ${isActive ? 'bond-activated' : ''}">
                    <div class="bond-card-header">
                      <span class="bond-title-badge">【羁绊】${bond.name}</span>
                      <span class="bond-status-tag ${isActive ? 'active' : 'inactive'}">
                        ${isActive ? '已激活生效' : '未激活'}
                      </span>
                    </div>
                    <div class="bond-requires-text">
                      组阵要求：<b>主将【${ALL_GENERALS[bond.mainGeneralId]?.name}】</b> + 副将【${bond.requiredSupportIds.map((id) => ALL_GENERALS[id]?.name).join('、')}】
                    </div>
                    <div class="bond-effect-desc">
                      <b>羁绊威力：</b>${bond.effectDesc}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>

            <!-- Recruited Reserve Generals (营中后备武将行伍) -->
            <div class="camp-section-header">
              <h4>${GameIcons.TIGER_TALLY} 【营中待命武将】 (共 ${recruitedAll.length} 名随军武将)</h4>
              <span style="font-size:0.78rem; color:#94a3b8;">
                提示：${isCycle2Plus ? '二周目全阵营自由调配' : '一周目仅可切换同阵营为主帅'}
              </span>
            </div>

            ${
              reserveGens.length === 0
                ? `
                <div style="text-align: center; padding: 24px; color: #8c7b6c; font-size: 0.88rem; background: rgba(0,0,0,0.3); border-radius: 6px;">
                  营中暂无空闲待命将领。在后续关卡、奇遇招募更多将领加入三军大营！
                </div>
              `
                : `
                <div class="camp-barracks-grid">
                  ${reserveGens
                    .map((g) => {
                      const canSwapMain = this.runState.canSwapToGeneral(g.id).allowed;
                      const canAddSupport = supports.length < 3;
                      return `
                      <div class="barracks-general-card">
                        <div class="barracks-avatar-box">
                          <img src="${SvgCharacters.getUnitImageUrl(g.id)}" class="barracks-avatar-img" alt="${g.name}" />
                        </div>
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                          <b style="color:#fde68a; font-size:0.9rem;">${g.name}</b>
                          <span style="font-size:0.75rem; color:#94a3b8;">${FACTION_INFO[g.faction]?.name}</span>
                        </div>
                        <div style="font-size:0.72rem; color:#94a3b8;">${g.title}</div>
                        <div style="font-size:0.72rem; color:#cbd5e1; background:rgba(0,0,0,0.3); padding:4px; border-radius:3px;">
                          <b>援战：</b>${g.supportSkillName} ${g.supportSkillDesc}
                        </div>
                        <div class="barracks-actions-row">
                          <button class="barracks-btn set-main-btn" 
                                  data-gen-id="${g.id}" 
                                  ${canSwapMain ? '' : 'disabled title="一周目仅可委任同阵营主帅，二周目解锁全阵营！"'}>
                            委任出阵主将
                          </button>
                          <button class="barracks-btn add-support-btn" 
                                  data-gen-id="${g.id}"
                                  ${canAddSupport ? '' : 'disabled title="副将席位已满（上限3人），请先移出一名副将！"'}>
                            调入副将席
                          </button>
                        </div>
                      </div>
                    `;
                    })
                    .join('')}
                </div>
              `
            }
          </div>
        </div>
      </div>
    `;
  }

  // === Equipment & Mounts Modal (神兵宝马与专属羁绊) ===
  private renderEquipmentModal(): string {
    const eq = this.runState.equipment;
    const synergies = this.runState.activeSynergies;
    const activeSlot = this.equipmentModalActiveSlot || 'WEAPON';

    let slotTitle = '';
    if (activeSlot === 'WEAPON') {
      slotTitle = '神兵锋刃';
    } else if (activeSlot === 'MOUNT') {
      slotTitle = '传世神驹';
    } else {
      slotTitle = '奇珍重铠';
    }

    // 严谨获取玩家当前行囊中缴获的该类装备（开局为空，必须在关卡、商店或奇遇缴获！）
    const inventorySlotItems = this.runState.inventoryEquipment.filter((item) => item.type === activeSlot);
    const currentEquipped = activeSlot === 'WEAPON' ? eq.weapon : activeSlot === 'MOUNT' ? eq.mount : eq.treasure;

    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card equipment-modal-box">
          <div class="modal-header">
            <div class="header-title-box">
              <span class="modal-seal-crest">${GameIcons.WEAPON_ICON}</span>
              <h3>军中神兵库 · 兵刃战马与专属羁绊</h3>
            </div>
            <button class="close-modal-btn">×</button>
          </div>
          <div class="modal-body compendium-scroll-body">
            <!-- 3 Slots Interactive Row -->
            <div class="equipped-slots-overview">
              <!-- Slot 1: Weapon -->
              <div class="equipped-card-slot interactive-slot ${activeSlot === 'WEAPON' ? 'slot-focused' : ''}" data-slot="WEAPON">
                <div class="slot-header-bar">
                  <h4>专属兵刃神锋</h4>
                  <span class="slot-tag ${eq.weapon ? 'tag-equipped' : 'tag-empty'}">${eq.weapon ? '已装配' : '空置'}</span>
                </div>
                ${
                  eq.weapon
                    ? (() => {
                        const eff = getEffectiveEquipmentStats(eq.weapon, this.runState.characterId);
                        return `
                        <div class="equip-detail-item">
                          <div class="item-name">${eq.weapon.name}</div>
                          <div class="item-exclusive-badge ${eff.isExclusive ? 'exclusive-gold' : 'discount-silver'}">
                            ${eff.isExclusive ? '专属装备 (满额100%威力)' : '非专属 (折扣70%威力)'}
                          </div>
                          <div class="item-desc">${eq.weapon.description}</div>
                          <div class="item-stats">伤害加成: +${eff.stats.damageBonus || 0}</div>
                          <div class="item-flavor">“${eq.weapon.flavor}”</div>
                          <button class="slot-switch-btn unequip-item-btn" data-slot="WEAPON">卸下放入辎重库</button>
                        </div>
                      `;
                      })()
                    : `
                    <div class="empty-slot-hint">未装备兵刃神锋 (点击下方挑选装配)</div>
                  `
                }
              </div>

              <!-- Slot 2: Mount -->
              <div class="equipped-card-slot interactive-slot ${activeSlot === 'MOUNT' ? 'slot-focused' : ''}" data-slot="MOUNT">
                <div class="slot-header-bar">
                  <h4>传世骏马坐骑</h4>
                  <span class="slot-tag ${eq.mount ? 'tag-equipped' : 'tag-empty'}">${eq.mount ? '已装配' : '空置'}</span>
                </div>
                ${
                  eq.mount
                    ? (() => {
                        const eff = getEffectiveEquipmentStats(eq.mount, this.runState.characterId);
                        return `
                        <div class="equip-detail-item">
                          <div class="item-name">${eq.mount.name}</div>
                          <div class="item-exclusive-badge ${eff.isExclusive ? 'exclusive-gold' : 'discount-silver'}">
                            ${eff.isExclusive ? '专属座驾 (满额100%威力)' : '非专属 (折扣70%威力)'}
                          </div>
                          <div class="item-desc">${eq.mount.description}</div>
                          <div class="item-stats">护甲加成: +${eff.stats.blockBonus || 0} | 军令加成: +${eff.stats.energyBonus || 0}</div>
                          <div class="item-flavor">“${eq.mount.flavor}”</div>
                          <button class="slot-switch-btn unequip-item-btn" data-slot="MOUNT">卸下放入辎重库</button>
                        </div>
                      `;
                      })()
                    : `
                    <div class="empty-slot-hint">未装备神驹战马 (点击下方挑选装配)</div>
                  `
                }
              </div>

              <!-- Slot 3: Treasure -->
              <div class="equipped-card-slot interactive-slot ${activeSlot === 'TREASURE' ? 'slot-focused' : ''}" data-slot="TREASURE">
                <div class="slot-header-bar">
                  <h4>奇珍宝物重铠</h4>
                  <span class="slot-tag ${eq.treasure ? 'tag-equipped' : 'tag-empty'}">${eq.treasure ? '已装配' : '空置'}</span>
                </div>
                ${
                  eq.treasure
                    ? (() => {
                        const eff = getEffectiveEquipmentStats(eq.treasure, this.runState.characterId);
                        return `
                        <div class="equip-detail-item">
                          <div class="item-name">${eq.treasure.name}</div>
                          <div class="item-exclusive-badge ${eff.isExclusive ? 'exclusive-gold' : 'discount-silver'}">
                            ${eff.isExclusive ? '专属奇珍 (满额100%威力)' : '非专属 (折扣70%威力)'}
                          </div>
                          <div class="item-desc">${eq.treasure.description}</div>
                          <div class="item-flavor">“${eq.treasure.flavor}”</div>
                          <button class="slot-switch-btn unequip-item-btn" data-slot="TREASURE">卸下放入辎重库</button>
                        </div>
                      `;
                      })()
                    : `
                    <div class="empty-slot-hint">未装备奇珍重宝 (点击下方挑选装配)</div>
                  `
                }
              </div>
            </div>

            <!-- Active Slot Equipment Selection Drawer (Only displays acquired inventory items!) -->
            <div class="equipment-selection-drawer">
              <div class="drawer-header">
                <h4>【更换军库装备 · ${slotTitle}】<span class="drawer-rule-tip">（每种槽位仅可装配一件；专属装备激活满额威力，非专属装备效果折扣70%）</span></h4>
                <div class="drawer-slot-tabs">
                  <button class="drawer-tab-btn ${activeSlot === 'WEAPON' ? 'active' : ''}" data-slot="WEAPON">
                    缴获兵刃 (${this.runState.inventoryEquipment.filter((i) => i.type === 'WEAPON').length})
                  </button>
                  <button class="drawer-tab-btn ${activeSlot === 'MOUNT' ? 'active' : ''}" data-slot="MOUNT">
                    缴获骏马 (${this.runState.inventoryEquipment.filter((i) => i.type === 'MOUNT').length})
                  </button>
                  <button class="drawer-tab-btn ${activeSlot === 'TREASURE' ? 'active' : ''}" data-slot="TREASURE">
                    缴获宝物 (${this.runState.inventoryEquipment.filter((i) => i.type === 'TREASURE').length})
                  </button>
                </div>
              </div>

              ${
                inventorySlotItems.length === 0
                  ? `
                <div style="text-align: center; padding: 28px 16px; background: rgba(0,0,0,0.3); border-radius: 6px; border: 1px dashed rgba(140, 106, 40, 0.4); margin: 12px 0;">
                  <div style="font-size: 1.1rem; color: #ffd700; margin-bottom: 6px;">
                    【军中辎重行囊暂无缴获的该类装备】
                  </div>
                  <p style="font-size: 0.85rem; color: #cbd5e1; max-width: 600px; margin: 0 auto; line-height: 1.6;">
                    <b>装备斩获途径</b>：<br>
                    • <b>专属名将神兵与神驹</b>：仅在讨伐对应的关卡敌将/Boss时以 30%~45% 概率斩获（击败吕布掉落方天画戟/赤兔马，击败曹操掉落倚天剑/爪黄飞电，击败关羽掉落青龙偃月刀等）。<br>
                    • <b>普通良品装备</b>：可在行商集市、奇遇事件或普通战役获胜后随机获取。
                  </p>
                </div>
              `
                  : `
                <div class="equipment-items-grid">
                  ${inventorySlotItems
                    .map((item) => {
                      const eff = getEffectiveEquipmentStats(item, this.runState.characterId);
                      return `
                      <div class="equip-choice-card ${eff.isExclusive ? 'exclusive-card' : 'discounted-card'}">
                        <div class="equip-card-top">
                          <span class="equip-card-title">${item.name}</span>
                          <span class="equip-exclusive-tag ${eff.isExclusive ? 'exclusive-gold' : 'discount-silver'}">
                            ${eff.isExclusive ? '专属装备 (100%威力)' : '非专属 (折扣70%威力)'}
                          </span>
                        </div>
                        <div class="equip-stats-row">
                          ${eff.stats.damageBonus !== undefined ? `<span class="stat-pill">伤害 +${eff.stats.damageBonus}</span>` : ''}
                          ${eff.stats.blockBonus !== undefined ? `<span class="stat-pill">格挡 +${eff.stats.blockBonus}</span>` : ''}
                          ${eff.stats.energyBonus ? `<span class="stat-pill">军令 +${eff.stats.energyBonus}</span>` : ''}
                          ${eff.stats.maxHpBonus ? `<span class="stat-pill">气血上限 +${eff.stats.maxHpBonus}</span>` : ''}
                          ${eff.stats.critBonus ? `<span class="stat-pill">暴击 +${eff.stats.critBonus}%</span>` : ''}
                          ${eff.stats.cardDrawBonus ? `<span class="stat-pill">抽牌 +${eff.stats.cardDrawBonus}</span>` : ''}
                        </div>
                        <div class="equip-desc-text">${item.description}</div>
                        ${item.synergyBonusDesc ? `<div class="equip-synergy-preview"><b>专属特效：</b>${item.synergyBonusDesc}</div>` : ''}
                        <div class="equip-action-row">
                          <button class="equip-act-btn equip-now-btn" data-slot="${activeSlot}" data-item-id="${item.id}">装配上阵 (替换旧装)</button>
                        </div>
                      </div>
                    `;
                    })
                    .join('')}
                </div>
              `
              }
            </div>

            <!-- Active & Inactive Synergies -->
            <div class="synergies-section">
              <h3>【名将神兵专属羁绊】</h3>
              <div class="synergies-list">
                ${SYNERGY_DEFINITIONS.map((syn) => {
                  const isActive = synergies.some((s) => s.id === syn.id);
                  const isCurrentGen = syn.generalId === this.runState.characterId;
                  return `
                    <div class="synergy-rule-item ${isActive ? 'active-synergy-item' : ''} ${isCurrentGen ? 'current-gen-synergy' : ''}">
                      <div class="syn-header">
                        <span class="syn-title">${syn.name}</span>
                        <span class="syn-status">${isActive ? '已激活加成' : '未激活'}</span>
                      </div>
                      <div class="syn-desc">${syn.description}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- General Bonds in Equipment Modal -->
            <div class="synergies-section" style="margin-top: 20px;">
              <h3>【将星出战组合专属羁绊】</h3>
              <div class="synergies-list">
                ${GENERAL_BOND_DEFINITIONS.map((bond) => {
                  const isActive = this.runState.activeGeneralBonds.some((b) => b.id === bond.id);
                  return `
                    <div class="synergy-rule-item ${isActive ? 'active-synergy-item' : ''}">
                      <div class="syn-header">
                        <span class="syn-title">${bond.name}</span>
                        <span class="syn-status">${isActive ? '已激活加成' : '未激活'}</span>
                      </div>
                      <div style="font-size:0.75rem; color:#94a3b8; margin: 2px 0;">
                        主将【${ALL_GENERALS[bond.mainGeneralId]?.name}】 + 副将【${bond.requiredSupportIds.map((id) => ALL_GENERALS[id]?.name).join('、')}】
                      </div>
                      <div class="syn-desc">${bond.effectDesc}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === Encyclopedia Modal (群英神兵图鉴) ===
  private renderEncyclopediaModal(): string {
    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card encyclopedia-modal-box">
          <div class="modal-header">
            <h3>群英神兵秘卷 · 英雄与神兵谱</h3>
            <button class="close-modal-btn">×</button>
          </div>
          <div class="modal-body compendium-scroll-body">
            <h3>【魏蜀吴十二名将志】</h3>
            <div class="heroes-encyclopedia-grid">
              ${(Object.keys(ALL_GENERALS) as CharacterId[])
                .map((id) => {
                  const g = ALL_GENERALS[id];
                  return `
                  <div class="hero-encyclo-card faction-border-${g.faction.toLowerCase()}">
                    <h4>${g.name} · ${g.title} (${g.faction === 'SHU' ? '蜀' : g.faction === 'WEI' ? '魏' : '吴'})</h4>
                    <p><b>专属天赋：</b>${g.traitName} - ${g.traitDesc}</p>
                    <p><b>副将助阵：</b>${g.supportSkillName} - ${g.supportSkillDesc}</p>
                  </div>
                `;
                })
                .join('')}
            </div>

            <h3 style="margin-top: 24px;">【三国传世神兵与坐骑】</h3>
            <div class="weapons-encyclopedia-grid">
              ${[...ALL_WEAPONS, ...ALL_MOUNTS]
                .map(
                  (item) => `
                <div class="weapon-encyclo-card">
                  <h4>${item.name} (${item.type === 'WEAPON' ? '神兵' : '神驹'})</h4>
                  <p>${item.description}</p>
                  <p class="flavor">“${item.flavor}”</p>
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === Pile Viewer Modal (抽牌堆/弃牌堆/损耗堆详情) ===
  private renderPileViewerModal(): string {
    if (!this.currentBattle) return '';
    let pileCards: CardData[] = [];
    let title = '';

    if (this.pileViewerType === 'DRAW') {
      pileCards = this.currentBattle.deckManager.getDrawPile();
      title = `抽牌堆战策明细 (剩余 ${pileCards.length} 张)`;
    } else if (this.pileViewerType === 'DISCARD') {
      pileCards = this.currentBattle.deckManager.getDiscardPile();
      title = `弃牌堆战策明细 (共 ${pileCards.length} 张)`;
    } else {
      pileCards = this.currentBattle.deckManager.getExhaustPile();
      title = `损耗堆战策明细 (共 ${pileCards.length} 张)`;
    }

    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card compendium-modal-box">
          <div class="modal-header">
            <h3>${title}</h3>
            <button class="close-modal-btn">×</button>
          </div>
          <div class="modal-body compendium-scroll-body">
            <div class="compendium-cards-grid">
              ${pileCards
                .map(
                  (card) => `
                <div class="compendium-card-item sanguosha-card card-type-${card.type.toLowerCase()}">
                  ${this.renderSanguoshaCardInner(card)}
                </div>
              `
                )
                .join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === Quit Game Confirmation Modal ===
  private renderQuitConfirmModal(): string {
    return `
      <div class="custom-modal-backdrop">
        <div class="custom-modal-dialog ink-card quit-modal-box">
          <div class="modal-header">
            <h3>撤回营帐 · 暂歇三军</h3>
            <button class="close-modal-btn">×</button>
          </div>
          <div class="modal-body">
            <p class="quit-narrative">
              “青山依旧在，几度夕阳红。”<br/>
              主公若欲暂歇三军，当前大军战备已妥善封存于竹简档案之中，随时可重返征途！
            </p>
            <div class="quit-actions-row">
              <button class="btn-primary close-modal-btn">继续征伐天下</button>
              <button class="btn-secondary confirm-quit-btn">确认离开营帐</button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // === Hand Card Interaction Listeners (Hover push-apart, drag, play) ===
  private attachHandCardEventListeners(): void {
    document.querySelectorAll('.hand-card').forEach((el) => {
      // Prevent browser default image ghost drag
      el.addEventListener('dragstart', (e) => e.preventDefault());

      el.addEventListener('mouseenter', () => {
        if (this.isPointerDragging || this.draggingCard) return;
        const idx = parseInt((el as HTMLElement).dataset.index || '-1', 10);
        this.updateHandTransforms(idx);
      });

      el.addEventListener('mouseleave', () => {
        if (this.isPointerDragging || this.draggingCard) return;
        this.updateHandTransforms(-1);
      });

      el.addEventListener('mousedown', (e) => {
        // Prevent default native selection & dragging
        e.preventDefault();
        const me = e as MouseEvent;
        const idx = parseInt((el as HTMLElement).dataset.index || '-1', 10);
        if (idx !== -1 && this.currentBattle) {
          const card = this.currentBattle.deckManager.getHand()[idx];
          if (card) {
            this.draggingCard = card;
            this.dragStartX = me.clientX;
            this.dragStartY = me.clientY;
            this.isPointerDragging = false;
            el.classList.add('dragging');
            this.soundEngine.playCardDraw();
          }
        }
      });

      el.addEventListener('click', (e) => {
        e.preventDefault();
        // If user was actively dragging and released, mouseup handled it
        if (this.isPointerDragging) return;
        const idx = parseInt((el as HTMLElement).dataset.index || '-1', 10);
        if (idx !== -1 && this.currentBattle) {
          const card = this.currentBattle.deckManager.getHand()[idx];
          if (card) this.tryPlayCard(card);
        }
      });
    });
  }

  // === Events Binding ===
  private bindEvents(): void {
    // Start cover screen buttons
    const startCampaignBtn = document.querySelector('.start-campaign-btn');
    if (startCampaignBtn) {
      startCampaignBtn.addEventListener('click', () => {
        this.soundEngine.playVictory();
        this.screen = 'FACTION_SELECT';
        this.render();
      });
    }

    const continueGameBtn = document.querySelector('.continue-game-btn');
    if (continueGameBtn) {
      continueGameBtn.addEventListener('click', () => {
        this.continueSavedGame();
      });
    }

    const quitGameBtn = document.querySelector('.quit-game-btn');
    if (quitGameBtn) {
      quitGameBtn.addEventListener('click', () => {
        this.activeModal = 'QUIT_CONFIRM';
        this.render();
      });
    }

    const openEncyclopediaBtn = document.querySelector('.open-encyclopedia-btn');
    if (openEncyclopediaBtn) {
      openEncyclopediaBtn.addEventListener('click', () => {
        this.activeModal = 'ENCYCLOPEDIA';
        this.render();
      });
    }

    const backToCoverBtn = document.querySelector('.back-to-cover-btn');
    if (backToCoverBtn) {
      backToCoverBtn.addEventListener('click', () => {
        this.soundEngine.playCardPlay();
        this.screen = 'START_COVER';
        this.render();
      });
    }

    // Faction Select Screen listeners
    document.querySelectorAll('.faction-tab-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const fId = (e.currentTarget as HTMLElement).dataset.faction as FactionId;
        if (fId) {
          this.selectedFactionTab = fId;
          const starter = FACTION_INFO[fId].starterGenerals[0];
          this.selectedGeneralForNewGame = starter;
          this.soundEngine.playCardPlay();
          this.render();
        }
      });
    });

    document.querySelectorAll('.choose-general-btn, .general-card').forEach((el) => {
      el.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.genId as CharacterId;
        if (genId) {
          this.selectedGeneralForNewGame = genId;
          this.soundEngine.playCharacterVoice(genId, 'select');
          this.render();
        }
      });
    });

    const confirmMarchBtn = document.querySelector('.confirm-march-btn');
    if (confirmMarchBtn) {
      confirmMarchBtn.addEventListener('click', () => {
        this.startNewCampaign(this.selectedGeneralForNewGame, this.selectedFactionTab);
      });
    }

    // Modal close buttons
    document.querySelectorAll('.close-modal-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeModal = 'NONE';
        this.render();
      });
    });

    // Header buttons
    const openSettingsBtn = document.querySelectorAll('.open-settings-btn');
    openSettingsBtn.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeModal = 'SETTINGS';
        this.render();
      });
    });

    const openCompendiumBtn = document.querySelectorAll('.open-compendium-btn');
    openCompendiumBtn.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeModal = 'COMPENDIUM';
        this.render();
      });
    });

    const openEquipmentBtn = document.querySelectorAll('.open-equipment-btn');
    openEquipmentBtn.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeModal = 'EQUIPMENT_VIEWER';
        this.render();
      });
    });

    // Hero Camp (帅帐点将台) open triggers
    document.querySelectorAll('.open-hero-camp-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeModal = 'HERO_CAMP';
        this.render();
      });
    });

    // Hero Camp actions: swap main general, add/remove support generals
    document.querySelectorAll('.set-main-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.genId as CharacterId;
        if (!genId) return;

        const check = this.runState.canSwapToGeneral(genId);
        if (!check.allowed) {
          this.notify(check.reason || '当前周目不可委任该武将为主帅！');
          return;
        }

        const success = this.runState.swapMainGeneral(genId);
        if (success) {
          this.soundEngine.playCardPlay();
          this.notify(`主帅已委任为【${ALL_GENERALS[genId].name}】！专属神兵羁绊与将星共鸣即时转换！`);
          this.render();
        }
      });
    });

    document.querySelectorAll('.add-support-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.genId as CharacterId;
        if (!genId) return;

        const success = this.runState.addSupportGeneral(genId);
        if (success) {
          this.soundEngine.playCardPlay();
          this.notify(`已调遣【${ALL_GENERALS[genId].name}】入驻三军副将席位！将星羁绊已重新校验生效！`);
          this.render();
        } else {
          this.notify('副将席位已满（上限3人），请先移出一名副将！');
        }
      });
    });

    document.querySelectorAll('.remove-support-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.genId as CharacterId;
        if (!genId) return;

        this.runState.removeSupportGeneral(genId);
        this.soundEngine.playCardPlay();
        this.notify(`已将【${ALL_GENERALS[genId].name}】调至营中待命。`);
        this.render();
      });
    });

    // Equipment Modal interactions: slot switching, drawer tabs, equip and unequip
    document.querySelectorAll('.interactive-slot, .slot-switch-btn, .drawer-tab-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const slot = (e.currentTarget as HTMLElement).dataset.slot as 'WEAPON' | 'MOUNT' | 'TREASURE';
        if (slot) {
          this.equipmentModalActiveSlot = slot;
          this.soundEngine.playCardPlay();
          this.render();
        }
      });
    });

    document.querySelectorAll('.equip-now-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const slot = (e.currentTarget as HTMLElement).dataset.slot as 'WEAPON' | 'MOUNT' | 'TREASURE';
        const itemId = (e.currentTarget as HTMLElement).dataset.itemId;
        if (!itemId || !slot) return;

        const item = this.runState.inventoryEquipment.find((i) => i.id === itemId);
        if (item) {
          this.runState.equipItem(item);
          const eff = getEffectiveEquipmentStats(item, this.runState.characterId);
          this.soundEngine.playCardPlay();
          this.notify(`已装配【${item.name}】！${eff.isExclusive ? '激活专属满额威力与羁绊加成！' : '（非专属装备，发挥70%效能）'}`);
          this.render();
        }
      });
    });

    document.querySelectorAll('.unequip-item-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const slot = (e.currentTarget as HTMLElement).dataset.slot as EquipmentType;
        if (slot) {
          this.runState.unequipItem(slot);
          this.soundEngine.playCardPlay();
          this.notify(`已将该槽位装备卸下收入辎重囊。`);
          this.render();
        }
      });
    });

    // Party generals tally click to open hero camp or switch active general
    document.querySelectorAll('.party-hero-tally').forEach((el) => {
      el.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.genId as CharacterId;
        if (genId && genId !== this.runState.characterId) {
          const success = this.runState.swapMainGeneral(genId);
          if (success) {
            this.soundEngine.playCardPlay();
            this.notify(`主帅已委任为【${ALL_GENERALS[genId].name}】！专属神兵羁绊即时转换。`);
            this.render();
          } else {
            this.activeModal = 'HERO_CAMP';
            this.render();
          }
        }
      });
    });

    // Inspect Piles (Draw, Discard, Exhaust)
    document.querySelectorAll('.inspect-pile-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const pile = (e.currentTarget as HTMLElement).dataset.pile as 'DRAW' | 'DISCARD' | 'EXHAUST';
        if (pile) {
          this.pileViewerType = pile;
          this.activeModal = 'DECK_PILE_VIEWER';
          this.render();
        }
      });
    });

    // Compendium Tabs
    document.querySelectorAll('.comp-tab-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const tab = (e.currentTarget as HTMLElement).dataset.tab as 'DECK' | 'GENERAL_CARDS' | 'ALL_CARDS';
        if (tab) {
          this.compendiumTab = tab;
          this.render();
        }
      });
    });

    const toggleUpgradePreview = document.querySelector('.toggle-upgrade-preview');
    if (toggleUpgradePreview) {
      toggleUpgradePreview.addEventListener('click', () => {
        this.previewUpgradedCards = !this.previewUpgradedCards;
        this.render();
      });
    }

    // Settings actions
    const sfxSlider = document.getElementById('setting-sfx-volume') as HTMLInputElement;
    if (sfxSlider) {
      sfxSlider.addEventListener('input', (e) => {
        const val = parseFloat((e.target as HTMLInputElement).value);
        this.soundEngine.setVolume(val);
        this.soundEngine.setBgmVolume(val);
        this.gameSettings.sfxVolume = val;
        this.gameSettings.bgmVolume = val;
        localStorage.setItem('game_settings_sfx_vol', val.toString());
        // Update mute button text if muted by slider
        const muteBtns = document.querySelectorAll('.toggle-mute-btn');
        muteBtns.forEach((mb) => {
          mb.textContent = this.soundEngine.isMutedState() ? '已静音（点击解除）' : '音效开启（点击静音）';
        });
      });
    }

    // Speed toggle buttons in Settings Modal (1.0x, 1.5x, 2.0x)
    document.querySelectorAll('.speed-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const speed = parseFloat((e.currentTarget as HTMLElement).dataset.speed || '1.0');
        this.setBattleSpeed(speed);
      });
    });

    // Quick Speed toggle button in Header
    document.querySelectorAll('.quick-speed-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const current = this.gameSettings.battleSpeed;
        const nextSpeed = current === 1.0 ? 1.5 : current === 1.5 ? 2.0 : 1.0;
        this.setBattleSpeed(nextSpeed);
      });
    });

    // Mute toggle buttons in Settings Modal and Header
    document.querySelectorAll('.toggle-mute-btn, .quick-mute-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.toggleAudioMute();
      });
    });

    // Screen Shake toggle
    document.querySelectorAll('.toggle-shake-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.gameSettings.screenShake = !this.gameSettings.screenShake;
        localStorage.setItem('game_settings_screen_shake', this.gameSettings.screenShake ? '1' : '0');
        this.notify(this.gameSettings.screenShake ? '震屏特效已开启' : '震屏特效已关闭');
        this.render();
      });
    });

    const saveAndQuitBtn = document.querySelector('.save-and-quit-btn');
    if (saveAndQuitBtn) {
      saveAndQuitBtn.addEventListener('click', () => {
        this.runState.saveToStorage();
        this.soundEngine.playCardPlay();
        this.activeModal = 'NONE';
        this.screen = 'START_COVER';
        this.notify('战事功业已妥善封存于竹简档案，主公暂歇三军！');
        this.render();
      });
    }

    const abandonRunBtn = document.querySelector('.abandon-run-btn');
    if (abandonRunBtn) {
      abandonRunBtn.addEventListener('click', () => {
        this.runState.clearStorage();
        this.activeModal = 'NONE';
        this.screen = 'START_COVER';
        this.notify('破釜沉舟，前事已了，主公可再开新朝！');
        this.render();
      });
    }

    // In-Battle Support Tactics buttons
    document.querySelectorAll('.support-call-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.supportGen as CharacterId;
        if (genId) {
          this.triggerSupportSkill(genId);
        }
      });
    });

    // Blessing buttons
    document.querySelectorAll('.blessing-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const blessing = (e.currentTarget as HTMLElement).dataset.blessing as any;
        if (blessing) this.chooseNeowBlessing(blessing);
      });
    });

    // Map Node buttons
    document.querySelectorAll('.map-node.available').forEach((el) => {
      el.addEventListener('click', (e) => {
        const nodeId = (e.currentTarget as HTMLElement).dataset.id;
        const node = this.runState.mapNodes.find((n) => n.id === nodeId);
        if (node) this.enterNode(node);
      });
    });

    // Hand Card Interactions (Hover push-apart, drag, play)
    this.attachHandCardEventListeners();

    // Target selection click
    document.querySelectorAll('.unit-wrapper.enemy-side').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (this.selectedCard && this.currentBattle) {
          const enemyId = (e.currentTarget as HTMLElement).dataset.enemyId;
          const target = this.currentBattle.enemies.find((en) => en.id === enemyId);
          if (target && !target.isDead()) {
            this.tryPlayCard(this.selectedCard, target);
          }
        }
      });
    });

    // End Turn Button
    const endTurnBtn = document.querySelector('.end-turn-btn');
    if (endTurnBtn) {
      endTurnBtn.addEventListener('click', () => {
        if (this.currentBattle && this.currentBattle.phase === 'PLAYER_ACTION') {
          this.soundEngine.playWarDrum(1.2);
          this.currentBattle.endPlayerTurn();
        }
      });
    }

    // Reward buttons (stay on REWARD screen so Relic / Equipment / Card can be claimed in any order)
    document.querySelectorAll('.pick-card-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.cardIdx || '0');
        const card = this.rewardCards[idx];
        if (card) {
          this.runState.addCard(card);
          this.soundEngine.playCardDraw();
          this.notify(`收录战策《${card.name}》进入实战牌组！`);
          this.rewardCards = [];
          this.rewardCardClaimed = true;
          this.render();
        }
      });
    });

    const claimRelicBtn = document.querySelector('.claim-relic-btn');
    if (claimRelicBtn && this.rewardRelic) {
      claimRelicBtn.addEventListener('click', () => {
        this.runState.addRelic(this.rewardRelic!);
        this.notify(`佩戴兵符【${this.rewardRelic!.name}】！`);
        this.rewardRelic = null;
        this.render();
      });
    }

    const claimEquipBtn = document.querySelector('.claim-equip-btn');
    if (claimEquipBtn && this.rewardEquipment) {
      claimEquipBtn.addEventListener('click', () => {
        this.runState.equipItem(this.rewardEquipment!);
        this.notify(`装配绝世神兵【${this.rewardEquipment!.name}】！`);
        this.rewardEquipment = null;
        this.render();
      });
    }

    const proceedBtn = document.querySelector('.proceed-btn');
    if (proceedBtn) {
      proceedBtn.addEventListener('click', () => {
        this.soundEngine.playMarch();
        this.screen = 'MAP';
        this.render();
      });
    }

    // Rest buttons
    const restHeal = document.getElementById('btn-rest-heal');
    if (restHeal) {
      restHeal.addEventListener('click', () => this.doRestHeal());
    }

    const restMedical = document.getElementById('btn-rest-medical');
    if (restMedical) {
      restMedical.addEventListener('click', () => this.doRestMedical());
    }

    const restForge = document.getElementById('btn-rest-forge');
    if (restForge) {
      restForge.addEventListener('click', () => {
        const forgeList = document.getElementById('forge-deck-list');
        if (forgeList) forgeList.style.display = 'block';
      });
    }

    const restSwitch = document.getElementById('btn-rest-switch');
    if (restSwitch) {
      restSwitch.addEventListener('click', () => {
        this.activeModal = 'HERO_CAMP';
        this.render();
      });
    }

    document.querySelectorAll('.select-switch-gen-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const genId = (e.currentTarget as HTMLElement).dataset.genId as CharacterId;
        if (genId) this.doSwitchGeneral(genId);
      });
    });

    document.querySelectorAll('.forge-card-pick').forEach((el) => {
      el.addEventListener('click', (e) => {
        const cardId = (e.currentTarget as HTMLElement).dataset.cardId;
        if (cardId) this.doRestForge(cardId);
      });
    });

    // Shop buttons
    document.querySelectorAll('.buy-card-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.shopIdx || '0');
        this.buyCard(idx);
      });
    });

    document.querySelectorAll('.buy-relic-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.shopIdx || '0');
        this.buyRelic(idx);
      });
    });

    document.querySelectorAll('.buy-equip-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt((e.currentTarget as HTMLElement).dataset.shopIdx || '0');
        this.buyEquipment(idx);
      });
    });

    document.querySelectorAll('.purge-card-pick').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const cardId = (e.currentTarget as HTMLElement).dataset.cardId;
        if (cardId) this.removeCardFromShop(cardId);
      });
    });

    const shopHealBtn = document.getElementById('btn-shop-heal');
    if (shopHealBtn) {
      shopHealBtn.addEventListener('click', () => this.buyShopHeal());
    }

    // Event buttons
    document.querySelectorAll('.choose-event-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const optId = (e.currentTarget as HTMLElement).dataset.optId;
        if (optId) this.handleEventChoice(optId);
      });
    });

    // Restart button
    document.querySelectorAll('.restart-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.screen = 'FACTION_SELECT';
        this.render();
      });
    });

    // Advance to Next Cycle (周目递增，保留所有武将与神兵)
    const advanceCycleBtn = document.querySelector('.advance-cycle-btn');
    if (advanceCycleBtn) {
      advanceCycleBtn.addEventListener('click', () => {
        this.runState.advanceToNextCycle();
        this.soundEngine.playMarch();
        this.notify(`【轮回转世 · 霸业再起】全军将领与神兵已完好继承！踏入【周目 ${this.runState.cycle}】修罗战场！`);
        this.screen = 'MAP';
        this.render();
      });
    }

    // Save Slots Modal open buttons
    document.querySelectorAll('.open-save-slots-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeModal = 'SAVE_SLOTS';
        this.render();
      });
    });

    // Save Slots Modal inner interactions
    document.querySelectorAll('.slot-load-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const slotId = (e.currentTarget as HTMLElement).dataset.slotId;
        if (slotId) {
          const success = this.runState.loadFromStorage(slotId);
          if (success) {
            this.soundEngine.playMarch();
            this.activeModal = 'NONE';
            this.screen = 'MAP';
            this.notify(`成功读取战事宗卷！主将【${this.runState.characterName}】率军推进【周目 ${this.runState.cycle}】！`);
            this.render();
          } else {
            this.notify('此槽位读取失败，请检查战事档案！');
          }
        }
      });
    });

    document.querySelectorAll('.slot-new-btn, .slot-overwrite-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const slotId = (e.currentTarget as HTMLElement).dataset.slotId;
        if (slotId) {
          this.runState.currentSlotId = slotId;
          this.activeModal = 'NONE';
          this.screen = 'FACTION_SELECT';
          this.notify(`已锁定宗卷槽位，请主公挑选出征阵营与主将！`);
          this.render();
        }
      });
    });

    document.querySelectorAll('.slot-delete-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const slotId = (e.currentTarget as HTMLElement).dataset.slotId;
        if (slotId) {
          RunState.deleteSlot(slotId);
          this.soundEngine.playFire();
          this.notify('此份战事密卷已被焚毁归尘！');
          this.render();
        }
      });
    });

    // Confirm Quit
    const confirmQuitBtn = document.querySelector('.confirm-quit-btn');
    if (confirmQuitBtn) {
      confirmQuitBtn.addEventListener('click', () => {
        this.activeModal = 'NONE';
        this.screen = 'START_COVER';
        this.render();
      });
    }
  }
}
