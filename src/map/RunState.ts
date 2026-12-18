import { CharacterId, CardData, RelicDef, MapNode, FactionId, EquipmentItem, SynergyDef, EquipmentType } from '../types.ts';
import { SeededRandom } from '../core/SeededRandom.ts';
import { DagMapGenerator } from './DagMapGenerator.ts';
import { ALL_GENERALS, FACTION_INFO } from '../data/generals.ts';
import { checkActiveSynergies, ALL_EQUIPMENT_ITEMS } from '../data/equipment.ts';
import { checkActiveGeneralBonds, GeneralBondDef } from '../data/general_bonds.ts';
import { getStarterDeckForGeneral } from '../data/cards/card_registry.ts';

export interface SaveSlotMeta {
  slotId: string;
  slotName: string;
  faction: FactionId;
  factionName: string;
  characterId: CharacterId;
  characterName: string;
  cycle: number;
  act: number;
  floor: number;
  currentHp: number;
  maxHp: number;
  gold: number;
  generalsCount: number;
  equipmentCount: number;
  savedAt: string;
}

export class RunState {
  public faction: FactionId = 'SHU';
  public characterId: CharacterId = 'GUAN_YU';
  public characterName: string = '关羽';
  public characterTitle: string = '汉寿亭侯 · 忠义武圣';

  // 队伍编制：主将 1 名 + 辅助武将至多 3 名；超出者进入营中后备 (reserveGeneralIds)
  public activeSupportGeneralIds: CharacterId[] = [];
  public reserveGeneralIds: CharacterId[] = [];

  // 获取当前上阵武将（主将 + 至多 3 名辅助副将）
  public get partyGeneralIds(): CharacterId[] {
    return [this.characterId, ...this.activeSupportGeneralIds];
  }

  // 兼容旧接口写入
  public set partyGeneralIds(list: CharacterId[]) {
    if (!list || list.length === 0) return;
    this.characterId = list[0];
    this.activeSupportGeneralIds = list.slice(1, 4);
    this.reserveGeneralIds = list.slice(4);
  }

  public cycle: number = 1; // 周目系统：多周目难度递增，但获得的武将和装备永不消失；二周目可自由切换阵容
  public currentSlotId: string = 'slot_1';
  public baseDrawPerTurn: number = 5; // 每回合基础起手抽牌数

  public maxHp: number = 80;
  public currentHp: number = 80;
  public gold: number = 99;
  public act: number = 1;
  public currentFloor: number = 0;
  public currentNodeId: string | null = null;
  public deck: CardData[] = [];
  public relics: RelicDef[] = [];
  public mapNodes: MapNode[] = [];
  public seed: number;
  public rng: SeededRandom;
  public ascension: number = 0;

  // Equipment & Mounts：开局没有任何装备、武器以及坐骑，均须在战役/商店/奇遇中获得！
  public equipment: {
    weapon?: EquipmentItem;
    mount?: EquipmentItem;
    treasure?: EquipmentItem;
  } = {};
  public inventoryEquipment: EquipmentItem[] = [];
  public activeSynergies: SynergyDef[] = [];
  public activeGeneralBonds: GeneralBondDef[] = [];

  constructor(characterId: CharacterId = 'GUAN_YU', faction: FactionId = 'SHU', seed?: number) {
    this.faction = faction;
    this.characterId = characterId;
    this.activeSupportGeneralIds = [];
    this.reserveGeneralIds = [];
    this.seed = seed ?? Math.floor(Math.random() * 1000000);
    this.rng = new SeededRandom(this.seed);
    this.initCharacter(characterId);
    this.deck = getStarterDeckForGeneral(characterId);
    this.mapNodes = DagMapGenerator.generate(this.act, this.rng);
  }

  public initCharacter(id: CharacterId): void {
    this.characterId = id;
    const gen = ALL_GENERALS[id];
    if (gen) {
      this.characterName = gen.name;
      this.characterTitle = gen.title;
      this.faction = gen.faction;
      this.maxHp = gen.maxHp;
      this.currentHp = gen.maxHp;
    } else {
      this.characterName = '关羽';
      this.characterTitle = '汉寿亭侯 · 忠义武圣';
      this.maxHp = 80;
      this.currentHp = 80;
    }

    // 严正遵循需求：开局没有任何装备、武器以及坐骑！
    this.equipment = {
      weapon: undefined,
      mount: undefined,
      treasure: undefined
    };
    this.inventoryEquipment = [];
    this.activeSynergies = [];
    this.recalculateGeneralBonds();
  }

  /**
   * 获得所有已招募随军的武将列表（主将 + 当前辅助武将 + 营中后备武将）
   */
  public getAllRecruitedGeneralIds(): CharacterId[] {
    const list: CharacterId[] = [this.characterId, ...this.activeSupportGeneralIds, ...this.reserveGeneralIds];
    return Array.from(new Set(list));
  }

  /**
   * 招募随军名将：
   * 辅助武将席位上限为 3 个；满 3 个后新招募的武将进入营中待命（可在帅帐换将点调换上阵）。
   */
  public recruitGeneral(id: CharacterId): boolean {
    const all = this.getAllRecruitedGeneralIds();
    if (all.includes(id)) {
      return false;
    }

    if (this.activeSupportGeneralIds.length < 3) {
      this.activeSupportGeneralIds.push(id);
    } else {
      this.reserveGeneralIds.push(id);
    }

    // 招兵买马激励全军，提升血气上限
    this.modifyMaxHp(8);
    this.heal(8);
    this.recalculateGeneralBonds();
    this.saveToStorage();
    return true;
  }

  /**
   * 换将判定条件：
   * 一周目：受阵营军令约束，仅可换成在这一路上获得的【同阵营武将】；
   * 二周目及以上：打破界限，可以自由切换跨阵营群雄！
   */
  public canSwapToGeneral(targetId: CharacterId): { allowed: boolean; reason?: string } {
    const allRecruited = this.getAllRecruitedGeneralIds();
    if (!allRecruited.includes(targetId)) {
      return { allowed: false, reason: '该将领尚未在征途战役中招募随军！' };
    }
    if (targetId === this.characterId) {
      return { allowed: false, reason: '该武将已是当前出阵领军主将！' };
    }

    const gen = ALL_GENERALS[targetId];
    if (!gen) {
      return { allowed: false, reason: '未寻获该武将档案。' };
    }

    // 一周目严守阵营；二周目可切换阵容
    if ((this.cycle || 1) <= 1 && gen.faction !== this.faction) {
      const factionName = FACTION_INFO[this.faction]?.name || '本阵营';
      return {
        allowed: false,
        reason: `一周目恪守军令！仅可调换同属【${factionName}】的随军将领。通关进入二周目后，即可打破界限自由跨阵营换帅！`
      };
    }

    return { allowed: true };
  }

  /**
   * 在帅帐点将台调换主将：
   */
  public swapMainGeneral(newMainId: CharacterId): boolean {
    const check = this.canSwapToGeneral(newMainId);
    if (!check.allowed) return false;

    const oldMainId = this.characterId;

    // 从副将与后备中移出新主将
    this.activeSupportGeneralIds = this.activeSupportGeneralIds.filter((id) => id !== newMainId);
    this.reserveGeneralIds = this.reserveGeneralIds.filter((id) => id !== newMainId);

    // 原主将进入副将席位（若满 3 人则进入后备）
    if (this.activeSupportGeneralIds.length < 3) {
      this.activeSupportGeneralIds.push(oldMainId);
    } else {
      this.reserveGeneralIds.push(oldMainId);
    }

    this.characterId = newMainId;
    const gen = ALL_GENERALS[newMainId];
    if (gen) {
      this.characterName = gen.name;
      this.characterTitle = gen.title;
      // 若处于二周目且换了不同阵营武将，自动同步阵容属性
      if ((this.cycle || 1) >= 2) {
        this.faction = gen.faction;
      }
    }

    this.recalculateSynergies();
    this.recalculateGeneralBonds();
    this.saveToStorage();
    return true;
  }

  /**
   * 调配辅助副将席位（至多 3 名）
   */
  public setSupportGenerals(supportIds: CharacterId[]): boolean {
    if (supportIds.length > 3) return false;

    const allRecruited = this.getAllRecruitedGeneralIds().filter((id) => id !== this.characterId);
    for (const sid of supportIds) {
      if (!allRecruited.includes(sid)) return false;
    }

    this.activeSupportGeneralIds = [...supportIds];
    this.reserveGeneralIds = allRecruited.filter((id) => !this.activeSupportGeneralIds.includes(id));
    this.recalculateGeneralBonds();
    this.saveToStorage();
    return true;
  }

  public addSupportGeneral(genId: CharacterId): boolean {
    if (this.activeSupportGeneralIds.length >= 3) return false;
    if (this.characterId === genId) return false;
    if (this.activeSupportGeneralIds.includes(genId)) return false;
    this.activeSupportGeneralIds.push(genId);
    this.reserveGeneralIds = this.reserveGeneralIds.filter((id) => id !== genId);
    this.recalculateGeneralBonds();
    this.saveToStorage();
    return true;
  }

  public removeSupportGeneral(genId: CharacterId): boolean {
    if (!this.activeSupportGeneralIds.includes(genId)) return false;
    this.activeSupportGeneralIds = this.activeSupportGeneralIds.filter((id) => id !== genId);
    if (!this.reserveGeneralIds.includes(genId)) {
      this.reserveGeneralIds.push(genId);
    }
    this.recalculateGeneralBonds();
    this.saveToStorage();
    return true;
  }

  /**
   * 重新计算主武将与辅助武将的将星专属羁绊
   */
  public recalculateGeneralBonds(): void {
    this.activeGeneralBonds = checkActiveGeneralBonds(
      this.characterId,
      this.activeSupportGeneralIds
    );
  }

  public equipItem(item: EquipmentItem): void {
    if (item.type === 'WEAPON') {
      if (this.equipment.weapon) this.inventoryEquipment.push(this.equipment.weapon);
      this.equipment.weapon = item;
    } else if (item.type === 'MOUNT') {
      if (this.equipment.mount) this.inventoryEquipment.push(this.equipment.mount);
      this.equipment.mount = item;
    } else if (item.type === 'TREASURE') {
      if (this.equipment.treasure) this.inventoryEquipment.push(this.equipment.treasure);
      this.equipment.treasure = item;
    }

    if (item.stats.maxHpBonus) {
      this.modifyMaxHp(item.stats.maxHpBonus);
    }
    this.recalculateSynergies();
    this.saveToStorage();
  }

  public unequipItem(slot: EquipmentType): void {
    if (slot === 'WEAPON' && this.equipment.weapon) {
      this.inventoryEquipment.push(this.equipment.weapon);
      this.equipment.weapon = undefined;
    } else if (slot === 'MOUNT' && this.equipment.mount) {
      this.inventoryEquipment.push(this.equipment.mount);
      this.equipment.mount = undefined;
    } else if (slot === 'TREASURE' && this.equipment.treasure) {
      this.inventoryEquipment.push(this.equipment.treasure);
      this.equipment.treasure = undefined;
    }
    this.recalculateSynergies();
    this.saveToStorage();
  }

  public recalculateSynergies(): void {
    this.activeSynergies = checkActiveSynergies(
      this.characterId,
      this.equipment.weapon,
      this.equipment.mount
    );
  }

  public advanceToNode(nodeId: string): MapNode | null {
    const targetNode = this.mapNodes.find((n) => n.id === nodeId);
    if (!targetNode) return null;

    targetNode.visited = true;
    this.currentNodeId = nodeId;
    this.currentFloor = targetNode.floor;

    // Update available children
    for (const node of this.mapNodes) {
      node.available = false;
    }
    for (const childId of targetNode.children) {
      const child = this.mapNodes.find((n) => n.id === childId);
      if (child) child.available = true;
    }

    this.saveToStorage();
    return targetNode;
  }

  public ensureNextFloorAvailable(): void {
    if (!this.currentNodeId) {
      for (const n of this.mapNodes) {
        if (n.floor === 0) n.available = true;
      }
    } else {
      const current = this.mapNodes.find((n) => n.id === this.currentNodeId);
      if (current) {
        for (const childId of current.children) {
          const child = this.mapNodes.find((n) => n.id === childId);
          if (child) child.available = true;
        }
      }
    }
  }

  public heal(amount: number): number {
    const before = this.currentHp;
    this.currentHp = Math.min(this.maxHp, this.currentHp + Math.max(0, amount));
    this.saveToStorage();
    return this.currentHp - before;
  }

  public takeDamage(amount: number): boolean {
    this.currentHp = Math.max(0, this.currentHp - amount);
    this.saveToStorage();
    return this.currentHp <= 0;
  }

  public modifyMaxHp(amount: number): void {
    this.maxHp = Math.max(1, this.maxHp + amount);
    if (amount > 0) {
      this.currentHp = Math.min(this.maxHp, this.currentHp + amount);
    } else {
      this.currentHp = Math.min(this.maxHp, this.currentHp);
    }
    this.saveToStorage();
  }

  public addGold(amount: number): void {
    this.gold = Math.max(0, this.gold + amount);
    this.saveToStorage();
  }

  public spendGold(amount: number): boolean {
    if (this.gold >= amount) {
      this.gold -= amount;
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public addCard(card: CardData): void {
    this.deck.push({ ...card, instanceId: `card_${Date.now()}_${Math.random().toString(36).substring(2, 7)}` });
    this.saveToStorage();
  }

  public removeCard(cardOrId: string | CardData): boolean {
    const targetId = typeof cardOrId === 'string' ? cardOrId : (cardOrId.instanceId || cardOrId.id);
    const idx = this.deck.findIndex((c) => c.instanceId === targetId || c.id === targetId);
    if (idx !== -1) {
      this.deck.splice(idx, 1);
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public upgradeCard(cardOrId: string | CardData): boolean {
    const targetId = typeof cardOrId === 'string' ? cardOrId : (cardOrId.instanceId || cardOrId.id);
    const card = this.deck.find((c) => c.instanceId === targetId || c.id === targetId);
    if (card && !card.upgraded) {
      card.upgraded = true;
      card.name = card.name.endsWith('+') ? card.name : `${card.name}+`;
      if (card.damage) card.damage = Math.round(card.damage * 1.35);
      if (card.block) card.block = Math.round(card.block * 1.35);
      this.saveToStorage();
      return true;
    }
    return false;
  }

  public addRelic(relic: RelicDef): void {
    if (!this.relics.some((r) => r.id === relic.id)) {
      this.relics.push({ ...relic });
      this.saveToStorage();
    }
  }

  public nextAct(): void {
    this.act++;
    this.currentFloor = 0;
    this.currentNodeId = null;
    this.mapNodes = DagMapGenerator.generate(this.act, this.rng);
    this.saveToStorage();
  }

  /**
   * 胜战通关进入新周目：
   * 难度递增，但已招募的所有武将与装备永不消失！
   * 进入二周目后可自由切换阵营与跨阵营主将！
   */
  public advanceToNextCycle(newStartingFaction?: FactionId, newStartingGeneral?: CharacterId): void {
    this.cycle = (this.cycle || 1) + 1;
    this.act = 1;
    this.currentFloor = 0;
    this.currentNodeId = null;
    this.currentHp = this.maxHp;
    this.mapNodes = DagMapGenerator.generate(1, this.rng);

    if (newStartingFaction && this.cycle >= 2) {
      this.faction = newStartingFaction;
    }
    if (newStartingGeneral && this.cycle >= 2) {
      this.swapMainGeneral(newStartingGeneral);
    }

    this.saveToStorage();
  }

  public getEnemyScaling() {
    const cycle = Math.max(1, this.cycle || 1);
    const hpMultiplier = 1 + (cycle - 1) * 0.30;       // 每周目敌军气血递增 30%
    const damageMultiplier = 1 + (cycle - 1) * 0.20;   // 每周目敌军伤害递增 20%
    const blockMultiplier = 1 + (cycle - 1) * 0.25;    // 每周目护甲递增 25%
    const bonusBlock = (cycle - 1) * 8;                // 高周目初始额外护甲
    const cycleTitles = [
      '第一周目 · 初出茅庐',
      '第二周目 · 群雄逐鹿',
      '第三周目 · 兵戎万里',
      '第四周目 · 天下问鼎',
      '第五周目 · 一统乾坤'
    ];
    const cycleTitle = cycle <= 5 ? cycleTitles[cycle - 1] : `第${cycle}周目 · 乱世极境`;
    return { cycle, hpMultiplier, damageMultiplier, blockMultiplier, bonusBlock, cycleTitle };
  }

  public saveToStorage(slotId?: string): void {
    try {
      const targetSlot = slotId || this.currentSlotId || 'slot_1';
      this.currentSlotId = targetSlot;

      const data = {
        faction: this.faction,
        characterId: this.characterId,
        activeSupportGeneralIds: this.activeSupportGeneralIds,
        reserveGeneralIds: this.reserveGeneralIds,
        partyGeneralIds: this.partyGeneralIds,
        equipment: this.equipment,
        inventoryEquipment: this.inventoryEquipment,
        cycle: this.cycle || 1,
        maxHp: this.maxHp,
        currentHp: this.currentHp,
        gold: this.gold,
        act: this.act,
        currentFloor: this.currentFloor,
        currentNodeId: this.currentNodeId,
        deck: this.deck,
        relics: this.relics,
        seed: this.seed,
        ascension: this.ascension,
        mapNodes: this.mapNodes,
        savedAt: new Date().toISOString()
      };
      localStorage.setItem(`THREE_KINGDOMS_SAVE_${targetSlot}`, JSON.stringify(data));
      localStorage.setItem('THREE_KINGDOMS_SPIRE_SAVE', JSON.stringify(data));
      localStorage.setItem('THREE_KINGDOMS_ACTIVE_SLOT', targetSlot);
    } catch (e) {
      console.warn('Failed to save to localStorage:', e);
    }
  }

  public loadFromStorage(slotId?: string): boolean {
    try {
      const targetSlot = slotId || localStorage.getItem('THREE_KINGDOMS_ACTIVE_SLOT') || 'slot_1';
      let saved = localStorage.getItem(`THREE_KINGDOMS_SAVE_${targetSlot}`);
      if (!saved && targetSlot === 'slot_1') {
        saved = localStorage.getItem('THREE_KINGDOMS_SPIRE_SAVE');
      }
      if (!saved) return false;
      const data = JSON.parse(saved);
      this.currentSlotId = targetSlot;
      this.faction = data.faction || 'SHU';
      this.characterId = data.characterId || 'GUAN_YU';
      this.cycle = data.cycle || 1;

      // 恢复编制：主将 + 辅助副将（上限3名） + 营中后备
      if (data.activeSupportGeneralIds) {
        this.activeSupportGeneralIds = data.activeSupportGeneralIds.slice(0, 3);
        this.reserveGeneralIds = data.reserveGeneralIds || [];
      } else if (data.partyGeneralIds) {
        const remaining = data.partyGeneralIds.filter((id: CharacterId) => id !== this.characterId);
        this.activeSupportGeneralIds = remaining.slice(0, 3);
        this.reserveGeneralIds = remaining.slice(3);
      }

      const gen = ALL_GENERALS[this.characterId];
      if (gen) {
        this.characterName = gen.name;
        this.characterTitle = gen.title;
      }

      this.equipment = data.equipment || {};
      this.inventoryEquipment = data.inventoryEquipment || [];
      this.recalculateSynergies();
      this.recalculateGeneralBonds();

      this.maxHp = data.maxHp;
      this.currentHp = data.currentHp;
      this.gold = data.gold;
      this.act = data.act;
      this.currentFloor = data.currentFloor;
      this.currentNodeId = data.currentNodeId;
      this.deck = data.deck || [];
      this.relics = data.relics || [];
      this.seed = data.seed;
      this.ascension = data.ascension || 0;
      this.mapNodes = data.mapNodes || [];
      this.rng = new SeededRandom(this.seed);
      return true;
    } catch (e) {
      console.error('Failed to load from storage:', e);
      return false;
    }
  }

  public clearStorage(slotId?: string): void {
    const targetSlot = slotId || this.currentSlotId || 'slot_1';
    localStorage.removeItem(`THREE_KINGDOMS_SAVE_${targetSlot}`);
    if (targetSlot === 'slot_1') {
      localStorage.removeItem('THREE_KINGDOMS_SPIRE_SAVE');
    }
  }

  public static hasSaveData(slotId?: string): boolean {
    try {
      if (slotId) {
        return !!localStorage.getItem(`THREE_KINGDOMS_SAVE_${slotId}`);
      }
      return (
        !!localStorage.getItem('THREE_KINGDOMS_SPIRE_SAVE') ||
        !!localStorage.getItem('THREE_KINGDOMS_SAVE_slot_1') ||
        !!localStorage.getItem('THREE_KINGDOMS_SAVE_slot_2') ||
        !!localStorage.getItem('THREE_KINGDOMS_SAVE_slot_3')
      );
    } catch {
      return false;
    }
  }

  public static getSlotList(): {
    slotId: string;
    slotName: string;
    isOccupied: boolean;
    meta: SaveSlotMeta | null;
  }[] {
    const defaultSlots = [
      { slotId: 'slot_1', slotName: '战事宗卷 · 乾位（天字一号卷）' },
      { slotId: 'slot_2', slotName: '战事宗卷 · 坤位（地字二号卷）' },
      { slotId: 'slot_3', slotName: '战事宗卷 · 震位（玄字三号卷）' },
      { slotId: 'slot_4', slotName: '战事宗卷 · 巽位（黄字四号卷）' },
      { slotId: 'slot_5', slotName: '战事宗卷 · 坎位（秘策五号卷）' }
    ];

    return defaultSlots.map((s) => {
      let saved = localStorage.getItem(`THREE_KINGDOMS_SAVE_${s.slotId}`);
      if (!saved && s.slotId === 'slot_1') {
        saved = localStorage.getItem('THREE_KINGDOMS_SPIRE_SAVE');
      }
      if (!saved) {
        return { slotId: s.slotId, slotName: s.slotName, isOccupied: false, meta: null };
      }
      try {
        const d = JSON.parse(saved);
        const factionInfo = FACTION_INFO[d.faction as FactionId] || FACTION_INFO['SHU'];
        const gen = ALL_GENERALS[d.characterId as CharacterId] || ALL_GENERALS['GUAN_YU'];
        const eqCount =
          (d.equipment?.weapon ? 1 : 0) +
          (d.equipment?.mount ? 1 : 0) +
          (d.equipment?.treasure ? 1 : 0) +
          (d.inventoryEquipment?.length || 0);

        const totalGens = (d.activeSupportGeneralIds?.length || 0) + (d.reserveGeneralIds?.length || 0) + 1;

        return {
          slotId: s.slotId,
          slotName: s.slotName,
          isOccupied: true,
          meta: {
            slotId: s.slotId,
            slotName: s.slotName,
            faction: d.faction || 'SHU',
            factionName: factionInfo.name,
            characterId: d.characterId || 'GUAN_YU',
            characterName: gen.name,
            cycle: d.cycle || 1,
            act: d.act || 1,
            floor: (d.currentFloor || 0) + 1,
            currentHp: d.currentHp,
            maxHp: d.maxHp,
            gold: d.gold || 0,
            generalsCount: d.partyGeneralIds?.length || totalGens,
            equipmentCount: eqCount,
            savedAt: d.savedAt || ''
          }
        };
      } catch {
        return { slotId: s.slotId, slotName: s.slotName, isOccupied: false, meta: null };
      }
    });
  }

  public static deleteSlot(slotId: string): void {
    localStorage.removeItem(`THREE_KINGDOMS_SAVE_${slotId}`);
    if (slotId === 'slot_1') {
      localStorage.removeItem('THREE_KINGDOMS_SPIRE_SAVE');
    }
  }

  public static getSaveSummary(slotId?: string): {
    factionName: string;
    characterName: string;
    cycle: number;
    act: number;
    floor: number;
    hp: number;
    maxHp: number;
    savedAt?: string;
  } | null {
    try {
      const targetSlot = slotId || localStorage.getItem('THREE_KINGDOMS_ACTIVE_SLOT') || 'slot_1';
      let saved = localStorage.getItem(`THREE_KINGDOMS_SAVE_${targetSlot}`);
      if (!saved && targetSlot === 'slot_1') {
        saved = localStorage.getItem('THREE_KINGDOMS_SPIRE_SAVE');
      }
      if (!saved) return null;
      const data = JSON.parse(saved);
      const factionInfo = FACTION_INFO[data.faction as FactionId] || FACTION_INFO['SHU'];
      const gen = ALL_GENERALS[data.characterId as CharacterId] || ALL_GENERALS['GUAN_YU'];
      return {
        factionName: factionInfo.name,
        characterName: gen.name,
        cycle: data.cycle || 1,
        act: data.act || 1,
        floor: (data.currentFloor || 0) + 1,
        hp: data.currentHp,
        maxHp: data.maxHp,
        savedAt: data.savedAt
      };
    } catch {
      return null;
    }
  }
}
