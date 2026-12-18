import { CardData, CharacterId } from '../../types.ts';
import guanyuCardsRaw from '../../../data/cards/guanyu.json';
import zhugeliangCardsRaw from '../../../data/cards/zhugeliang.json';
import ganningCardsRaw from '../../../data/cards/ganning.json';

const guanyuCards = guanyuCardsRaw as CardData[];
const zhugeliangCards = zhugeliangCardsRaw as CardData[];
const ganningCards = ganningCardsRaw as CardData[];

// === 通用战策与三十六计技能牌 (Universal / Neutral Stratagems) ===
export const UNIVERSAL_STRATAGEMS: CardData[] = [
  {
    id: 'strat_wei_wei',
    name: '围魏救赵',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['STRATAGEM', 'STRIKE'],
    description: '造成 {damage} 点伤害，自身获得 {block} 点格挡。',
    base_stats: { damage: 7, block: 5 },
    upgraded_stats: { damage: 10, block: 7 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'strat_jie_dao',
    name: '借刀杀人',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['STRATAGEM', 'TACTICS'],
    description: '对目标施加 {stacks} 层【怯战】，并造成 {damage} 点反制伤害。',
    base_stats: { stacks: 1, damage: 6 },
    upgraded_stats: { stacks: 2, damage: 9 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'WEAK', value_ref: 'stacks' },
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'strat_yi_yi',
    name: '以逸待劳',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['STRATAGEM', 'DEFEND'],
    description: '获得 {block} 点格挡。下回合开始时额外获得 1 点军令。',
    base_stats: { block: 7 },
    upgraded_stats: { block: 10 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'strat_sheng_dong',
    name: '声东击西',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['STRATAGEM', 'STRIKE'],
    description: '造成 {damage} 点伤害，并施加 1 层【破绽】。',
    base_stats: { damage: 6 },
    upgraded_stats: { damage: 9 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1 }
    ]
  },
  {
    id: 'strat_jin_chan',
    name: '金蝉脱壳',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['STRATAGEM', 'DEFEND'],
    description: '获得 {block} 点格挡。若手牌中有状态或诅咒牌，将其消耗。',
    base_stats: { block: 8 },
    upgraded_stats: { block: 11 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'strat_cao_mu',
    name: '草木皆兵',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 2,
    target: 'ALL_ENEMIES',
    tags: ['STRATAGEM'],
    description: '疑心生暗鬼。对全体敌军施加 2 层【怯战】与 1 层【破绽】。',
    base_stats: {},
    upgraded_stats: { cost: 1 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'WEAK', stacks: 2, target: 'ALL_ENEMIES' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1, target: 'ALL_ENEMIES' }
    ]
  },
  {
    id: 'strat_fu_di',
    name: '釜底抽薪',
    character: 'NEUTRAL',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['STRATAGEM', 'STRIKE'],
    description: '造成 {damage} 点伤害，令目标失去 2 点武力（持续本回合）。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'strat_wu_zhong',
    name: '无中生有',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['STRATAGEM', 'TACTICS'],
    description: '妙策奇谋，从牌库抽取 {draw} 张战牌。',
    base_stats: { draw: 2 },
    upgraded_stats: { draw: 3 },
    actions: [
      { type: 'DRAW_CARDS', value_ref: 'draw' }
    ]
  },
  {
    id: 'strat_chen_huo',
    name: '趁火打劫',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['STRATAGEM', 'STRIKE'],
    description: '造成 {damage} 点伤害。若目标处于负面状态，恢复 1 点军令并抽 1 张牌。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'strat_qin_zei',
    name: '擒贼擒王',
    character: 'NEUTRAL',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'SINGLE_ENEMY',
    tags: ['STRATAGEM', 'HEAVY'],
    description: '直捣中军，造成 {damage} 点穿甲伤害，无视目标护甲。',
    base_stats: { damage: 14 },
    upgraded_stats: { damage: 18 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'strat_kong_cheng',
    name: '空城计',
    character: 'NEUTRAL',
    rarity: 'RARE',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['STRATAGEM', 'DEFEND'],
    description: '焚香抚琴。获得 {block} 点格挡；若当前手牌数不超过 2 张，格挡额外翻倍。',
    base_stats: { block: 9 },
    upgraded_stats: { block: 13 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'strat_zou_wei',
    name: '走为上计',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'SKILL',
    cost: 0,
    target: 'SELF',
    tags: ['STRATAGEM'],
    description: '全军转进，保留手中 1 张关键战牌至下回合，获得 {block} 点格挡。',
    base_stats: { block: 4 },
    upgraded_stats: { block: 6 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'strat_jun_ling',
    name: '军令如山',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'POWER',
    cost: 1,
    target: 'SELF',
    tags: ['STRATAGEM', 'POWER'],
    description: '铁律严明。每回合开始时额外抽取 1 张战牌。',
    base_stats: {},
    upgraded_stats: { cost: 0 },
    actions: [
      { type: 'DRAW_CARDS', value: 1 }
    ]
  },
  {
    id: 'strat_lie_zhen',
    name: '列阵筑盾',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['DEFEND'],
    description: '盾兵列阵，获得 {block} 点格挡。',
    base_stats: { block: 7 },
    upgraded_stats: { block: 10 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'strat_po_zhen',
    name: '破阵战鼓',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['TACTICS'],
    description: '战鼓擂鸣！本回合所有攻击伤害提升 2 点，抽取 1 张战牌。',
    base_stats: { boost: 2 },
    upgraded_stats: { boost: 3 },
    actions: [
      { type: 'DRAW_CARDS', value: 1 }
    ]
  },
  {
    id: 'uni_qingnang_herb',
    name: '青囊急救',
    character: 'NEUTRAL',
    rarity: 'COMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    exhaust: true,
    tags: ['DEFEND', 'HEAL'],
    description: '依循《青囊书》方略救治伤兵，获得 {block} 点格挡并恢复 {heal} 点气血。【消耗】。',
    base_stats: { block: 5, heal: 5 },
    upgraded_stats: { block: 8, heal: 8 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' },
      { type: 'HEAL', value_ref: 'heal' }
    ]
  },
  {
    id: 'uni_guagu_healing',
    name: '刮骨疗毒',
    character: 'NEUTRAL',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    exhaust: true,
    tags: ['HEAL'],
    description: '拔除体内破甲、怯战等负面状态，恢复 {heal} 点气血并抽 1 张战牌。【消耗】。',
    base_stats: { heal: 8 },
    upgraded_stats: { heal: 12 },
    actions: [
      { type: 'REMOVE_ALL_DEBUFFS' },
      { type: 'HEAL', value_ref: 'heal' },
      { type: 'DRAW_CARD', value: 1 }
    ]
  },
  {
    id: 'uni_peach_oath_wine',
    name: '煮酒壮行',
    character: 'NEUTRAL',
    rarity: 'RARE',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    exhaust: true,
    tags: ['HEAL', 'TACTICS'],
    description: '对酒当歌激励士气，恢复 {heal} 点气血，获得 1 层【武力】并恢复 1 点军令。【消耗】。',
    base_stats: { heal: 10 },
    upgraded_stats: { heal: 15 },
    actions: [
      { type: 'HEAL', value_ref: 'heal' },
      { type: 'APPLY_BUFF', buff_id: 'STRENGTH', stacks: 1 },
      { type: 'GAIN_ENERGY', value: 1 }
    ]
  }
];

// === 每一个武将的专属技能卡牌库 (All Generals Dedicated Skill Kits) ===
export const GENERAL_EXCLUSIVE_CARDS: CardData[] = [
  // --- 赵云 (ZHAO_YUN) ---
  {
    id: 'zy_dragon_pierce',
    name: '龙胆贯穿',
    character: 'ZHAO_YUN',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['SPEAR', 'STRIKE'],
    description: '造成 {damage} 点穿透伤害。若本回合打出过格挡牌，获得 {block} 点格挡。',
    base_stats: { damage: 7, block: 4 },
    upgraded_stats: { damage: 10, block: 6 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },
  {
    id: 'zy_seven_in_seven_out',
    name: '七进七出',
    character: 'ZHAO_YUN',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'ALL_ENEMIES',
    tags: ['SPEAR', 'MULTI_HIT'],
    description: '银枪翻飞，对全体敌军造成 {damage} 点伤害 2 次，获得 {block} 点格挡。',
    base_stats: { damage: 6, block: 6 },
    upgraded_stats: { damage: 8, block: 9 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage', hits: 2, target: 'ALL_ENEMIES' },
      { type: 'GAIN_BLOCK', value_ref: 'block', target: 'SELF' }
    ]
  },
  {
    id: 'zy_iron_defense',
    name: '一身是胆',
    character: 'ZHAO_YUN',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['DEFEND'],
    description: '获得 {block} 点格挡。下回合开始时额外抽取 1 张战牌。',
    base_stats: { block: 8 },
    upgraded_stats: { block: 11 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },

  // --- 张飞 (ZHANG_FEI) ---
  {
    id: 'zf_serpent_thrust',
    name: '丈八破阵',
    character: 'ZHANG_FEI',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['SPEAR', 'STRIKE'],
    description: '造成 {damage} 点重击伤害并附加 1 层【破绽】。',
    base_stats: { damage: 8 },
    upgraded_stats: { damage: 11 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1 }
    ]
  },
  {
    id: 'zf_dangyang_roar',
    name: '长坂断桥吼',
    character: 'ZHANG_FEI',
    rarity: 'RARE',
    type: 'SKILL',
    cost: 2,
    target: 'ALL_ENEMIES',
    exhaust: true,
    tags: ['ROAR'],
    description: '桥头怒喝！对全体敌军施加 1 层【怯战】与 1 层【破绽】，自身获得 {block} 点格挡。',
    base_stats: { block: 8 },
    upgraded_stats: { block: 12 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'WEAK', stacks: 1, target: 'ALL_ENEMIES' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1, target: 'ALL_ENEMIES' },
      { type: 'GAIN_BLOCK', value_ref: 'block', target: 'SELF' }
    ]
  },

  // --- 马超 (MA_CHAO) ---
  {
    id: 'mc_iron_cavalry',
    name: '西凉铁骑冲',
    character: 'MA_CHAO',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['CAVALRY', 'STRIKE'],
    description: '造成 {damage} 点突刺伤害。首回合打出时额外造成 4 点伤害。',
    base_stats: { damage: 8 },
    upgraded_stats: { damage: 11 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'mc_divine_general',
    name: '神威天将军',
    character: 'MA_CHAO',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'SINGLE_ENEMY',
    tags: ['CAVALRY', 'HEAVY'],
    description: '神威贯穿！造成 {damage} 点破甲重击，使目标陷入 2 层【破绽】。',
    base_stats: { damage: 13 },
    upgraded_stats: { damage: 17 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 2 }
    ]
  },

  // --- 黄忠 (HUANG_ZHONG) ---
  {
    id: 'hz_hundred_steps',
    name: '百步穿杨',
    character: 'HUANG_ZHONG',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['BOW', 'STRIKE'],
    description: '远射造成 {damage} 点伤害。若目标意图为攻击，额外造成 3 点伤害。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'hz_dingjun_shot',
    name: '定军斩夏侯',
    character: 'HUANG_ZHONG',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'SINGLE_ENEMY',
    tags: ['BOW', 'FATAL'],
    description: '居高临下！射出致命重矢造成 {damage} 点伤害，必触发暴击。',
    base_stats: { damage: 14 },
    upgraded_stats: { damage: 18 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },

  // --- 庞统 (PANG_TONG) ---
  {
    id: 'pt_iron_link',
    name: '铁索连环策',
    character: 'PANG_TONG',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'ALL_ENEMIES',
    tags: ['STRATAGEM'],
    description: '连环战船，对全体敌军施加 2 层【火油】与 1 层【破绽】。',
    base_stats: { oil: 2 },
    upgraded_stats: { oil: 3 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'OIL_BURN', value_ref: 'oil', target: 'ALL_ENEMIES' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1, target: 'ALL_ENEMIES' }
    ]
  },

  // --- 姜维 (JIANG_WEI) ---
  {
    id: 'jw_successor',
    name: '幼麟志继',
    character: 'JIANG_WEI',
    rarity: 'UNCOMMON',
    type: 'POWER',
    cost: 1,
    target: 'SELF',
    tags: ['POWER'],
    description: '每回合首次打出武技牌获得 3 点格挡；首次打出韬略牌造成 3 点穿刺反击。',
    base_stats: {},
    upgraded_stats: { cost: 0 },
    actions: [
      { type: 'GAIN_BLOCK', value: 3 }
    ]
  },

  // --- 曹操 (CAO_CAO) ---
  {
    id: 'cc_yitian_slash',
    name: '倚天绝锋',
    character: 'CAO_CAO',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['SWORD', 'STRIKE'],
    description: '造成 {damage} 点霸道伤害。若目标处于负面状态，额外造成 3 点伤害。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },
  {
    id: 'cc_short_song',
    name: '对酒当歌',
    character: 'CAO_CAO',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['TACTICS'],
    description: '恢复 1 点军令，抽取 2 张战牌。获得 1 点【武力】。',
    base_stats: { draw: 2 },
    upgraded_stats: { draw: 3 },
    actions: [
      { type: 'DRAW_CARDS', value_ref: 'draw' },
      { type: 'APPLY_BUFF', buff_id: 'STRENGTH', stacks: 1 }
    ]
  },
  {
    id: 'cc_overlord_command',
    name: '挟天子令诸侯',
    character: 'CAO_CAO',
    rarity: 'RARE',
    type: 'POWER',
    cost: 2,
    target: 'SELF',
    tags: ['DOMINANCE'],
    description: '君临天下。每回合初令全体敌军陷入 1 层【怯战】。',
    base_stats: {},
    upgraded_stats: { cost: 1 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'STRENGTH', stacks: 1 }
    ]
  },

  // --- 夏侯惇 (XIAHOU_DUN) ---
  {
    id: 'xhd_blood_counter',
    name: '刚烈逆鳞',
    character: 'XIAHOU_DUN',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['THORNS', 'STRIKE'],
    description: '造成 {damage} 点伤害，自身获得 2 层【刚烈】反伤。',
    base_stats: { damage: 6 },
    upgraded_stats: { damage: 9 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'THORNS', stacks: 2 }
    ]
  },
  {
    id: 'xhd_swallow_eye',
    name: '拔矢啖睛',
    character: 'XIAHOU_DUN',
    rarity: 'RARE',
    type: 'POWER',
    cost: 2,
    target: 'SELF',
    tags: ['BLOOD_FURY'],
    description: '失去 3 点气血，永久获得 2 点【武力】和 3 层【刚烈】！',
    base_stats: {},
    upgraded_stats: { cost: 1 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'STRENGTH', stacks: 2 },
      { type: 'APPLY_BUFF', buff_id: 'THORNS', stacks: 3 }
    ]
  },

  // --- 张辽 (ZHANG_LIAO) ---
  {
    id: 'zl_xiaoyao_blitz',
    name: '八百破十万',
    character: 'ZHANG_LIAO',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'SINGLE_ENEMY',
    tags: ['BLITZ', 'STRIKE'],
    description: '震威斩击！造成 {damage} 点伤害。若首回合打出，额外造成 5 点伤害！',
    base_stats: { damage: 13 },
    upgraded_stats: { damage: 17 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1 }
    ]
  },

  // --- 司马懿 (SIMA_YI) ---
  {
    id: 'smy_ghost_scheme',
    name: '鹰视狼顾',
    character: 'SIMA_YI',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['TACTICS'],
    description: '给目标施加 1 层【怯战】与 1 层【断粮】，自身获得 {block} 点格挡。',
    base_stats: { block: 6 },
    upgraded_stats: { block: 9 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'WEAK', stacks: 1 },
      { type: 'APPLY_BUFF', buff_id: 'FRAIL', stacks: 1 },
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },

  // --- 典韦 (DIAN_WEI) ---
  {
    id: 'dw_evil_come',
    name: '古之恶来',
    character: 'DIAN_WEI',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'SINGLE_ENEMY',
    tags: ['HEAVY'],
    description: '舍身重戟！损耗自身 2 点气血，对目标造成 {damage} 点狂暴重创。',
    base_stats: { damage: 15 },
    upgraded_stats: { damage: 19 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },

  // --- 郭嘉 (GUO_JIA) ---
  {
    id: 'gj_legacy_strategy',
    name: '遗计定辽东',
    character: 'GUO_JIA',
    rarity: 'RARE',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    exhaust: true,
    tags: ['TACTICS'],
    description: '损耗自身 2 点气血，立即抽取 3 张战牌，本回合手牌军令消耗减 1。',
    base_stats: {},
    upgraded_stats: { cost: 0 },
    actions: [
      { type: 'DRAW_CARDS', value: 3 }
    ]
  },

  // --- 徐晃 (XU_HUANG) ---
  {
    id: 'xh_long_drive',
    name: '长驱直入',
    character: 'XU_HUANG',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['AXE', 'STRIKE'],
    description: '劈山重斩，造成 {damage} 点伤害并破除目标 5 点护甲。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },

  // --- 甄姬 (ZHEN_JI) ---
  {
    id: 'zj_luoshen_walk',
    name: '洛神凌波',
    character: 'ZHEN_JI',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['DEFEND'],
    description: '凌波微步。获得 {block} 点格挡，抽取 1 张战牌。',
    base_stats: { block: 6 },
    upgraded_stats: { block: 9 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' },
      { type: 'DRAW_CARDS', value: 1 }
    ]
  },

  // --- 周瑜 (ZHOU_YU) ---
  {
    id: 'zy_red_lotus_fire',
    name: '红莲业火',
    character: 'ZHOU_YU',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['FIRE', 'STRIKE'],
    description: '造成 {damage} 点真火伤害，施加 2 层【火油】。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'OIL_BURN', stacks: 2 }
    ]
  },
  {
    id: 'zy_burn_red_cliffs',
    name: '火烧赤壁',
    character: 'ZHOU_YU',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 3,
    target: 'ALL_ENEMIES',
    exhaust: true,
    tags: ['FIRE'],
    description: '大江漫天烈焰！对全体敌军造成 {damage} 点火焰穿甲伤害，全员施加 3 层【火油】。',
    base_stats: { damage: 16 },
    upgraded_stats: { damage: 21 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage', target: 'ALL_ENEMIES' },
      { type: 'APPLY_BUFF', buff_id: 'OIL_BURN', stacks: 3, target: 'ALL_ENEMIES' }
    ]
  },

  // --- 孙策 (SUN_CE) ---
  {
    id: 'sc_bawang_strike',
    name: '小霸王怒击',
    character: 'SUN_CE',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['STRIKE'],
    description: '造成 {damage} 点霸道打击。若上张牌也是攻击牌，伤害增加 3 点。',
    base_stats: { damage: 7 },
    upgraded_stats: { damage: 10 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' }
    ]
  },

  // --- 陆逊 (LU_XUN) ---
  {
    id: 'lx_camp_fire',
    name: '连营燎原',
    character: 'LU_XUN',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'ALL_ENEMIES',
    tags: ['FIRE'],
    description: '顺风引火！对全体敌军造成 {damage} 点伤害，每层【火油】额外造成 2 点扩散伤害。',
    base_stats: { damage: 9 },
    upgraded_stats: { damage: 13 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage', target: 'ALL_ENEMIES' }
    ]
  },

  // --- 太史慈 (TAISHI_CI) ---
  {
    id: 'tsc_dual_halberd',
    name: '辕门双戟',
    character: 'TAISHI_CI',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['BOW', 'STRIKE'],
    description: '信义双戟，连续造成 {damage} 点伤害 2 次。',
    base_stats: { damage: 4 },
    upgraded_stats: { damage: 6 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage', hits: 2 }
    ]
  },

  // --- 吕蒙 (LU_MENG) ---
  {
    id: 'lm_white_robe',
    name: '白衣渡江',
    character: 'LU_MENG',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['TACTICS'],
    description: '悄然潜行，获得 {block} 点格挡；下回合打出的第 1 张攻击牌伤害增加 4 点。',
    base_stats: { block: 7 },
    upgraded_stats: { block: 10 },
    actions: [
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },

  // --- 黄盖 (HUANG_GAI) ---
  {
    id: 'hg_bitter_meat',
    name: '苦肉连环',
    character: 'HUANG_GAI',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SELF',
    tags: ['FIRE'],
    description: '忠烈自残。失去 2 点气血，恢复 1 点军令并抽取 2 张战牌。',
    base_stats: {},
    upgraded_stats: { cost: 0 },
    actions: [
      { type: 'DRAW_CARDS', value: 2 }
    ]
  },

  // --- 孙尚香 (SUN_SHANGXIANG) ---
  {
    id: 'ssx_bow_waist',
    name: '弓腰姬连射',
    character: 'SUN_SHANGXIANG',
    rarity: 'COMMON',
    type: 'ATTACK',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['BOW'],
    description: '灵动穿心！造成 {damage} 点伤害，并抽取 1 张手牌。',
    base_stats: { damage: 5 },
    upgraded_stats: { damage: 8 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'DRAW_CARDS', value: 1 }
    ]
  },

  // --- 吕布 (LU_BU) ---
  {
    id: 'lb_wushuang_strike',
    name: '无双破阵',
    character: 'LU_BU',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'ALL_ENEMIES',
    tags: ['HEAVY'],
    description: '方天画戟扫六合！对全体敌军造成 {damage} 点无双重击。',
    base_stats: { damage: 13 },
    upgraded_stats: { damage: 17 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage', target: 'ALL_ENEMIES' }
    ]
  },

  // --- 貂蝉 (DIAO_CHAN) ---
  {
    id: 'dc_moon_allure',
    name: '闭月惑心',
    character: 'DIAO_CHAN',
    rarity: 'UNCOMMON',
    type: 'SKILL',
    cost: 1,
    target: 'SINGLE_ENEMY',
    tags: ['TACTICS'],
    description: '施展离间之计，令目标陷入 2 层【怯战】，自身获得 {block} 点格挡。',
    base_stats: { block: 6 },
    upgraded_stats: { block: 9 },
    actions: [
      { type: 'APPLY_BUFF', buff_id: 'WEAK', stacks: 2 },
      { type: 'GAIN_BLOCK', value_ref: 'block' }
    ]
  },

  // --- 张角 (ZHANG_JIAO) ---
  {
    id: 'zj_thunder_assist',
    name: '雷公助我',
    character: 'ZHANG_JIAO',
    rarity: 'RARE',
    type: 'ATTACK',
    cost: 2,
    target: 'SINGLE_ENEMY',
    tags: ['THUNDER'],
    description: '引落九天神雷，造成 {damage} 点雷霆穿甲伤害，并施加 1 层【感电/破绽】。',
    base_stats: { damage: 12 },
    upgraded_stats: { damage: 16 },
    actions: [
      { type: 'DEAL_DAMAGE', value_ref: 'damage' },
      { type: 'APPLY_BUFF', buff_id: 'VULNERABLE', stacks: 1 }
    ]
  }
];

export function getAllCards(): CardData[] {
  return [
    ...guanyuCards,
    ...zhugeliangCards,
    ...ganningCards,
    ...UNIVERSAL_STRATAGEMS,
    ...GENERAL_EXCLUSIVE_CARDS
  ];
}

export function getCardsForCharacter(characterId: CharacterId): CardData[] {
  const all = getAllCards();
  const direct = all.filter((c) => c.character === characterId);
  const universal = all.filter((c) => c.character === 'NEUTRAL');

  // Combine general's exclusive set with full thematic universal stratagems (including healing cards)
  if (direct.length > 0) {
    return [...direct, ...universal];
  }

  // Fallback to faction-related pool
  if (['LIU_BEI', 'GUAN_YU', 'ZHAO_YUN', 'ZHANG_FEI', 'MA_CHAO', 'HUANG_ZHONG', 'PANG_TONG', 'JIANG_WEI'].includes(characterId)) {
    return [...guanyuCards, ...universal];
  } else if (characterId === 'ZHUGE_LIANG') {
    return [...zhugeliangCards, ...universal];
  } else if (['CAO_CAO', 'XIAHOU_DUN', 'ZHANG_LIAO', 'SIMA_YI', 'DIAN_WEI', 'GUO_JIA', 'XU_HUANG', 'ZHEN_JI'].includes(characterId)) {
    return [...guanyuCards.slice(0, 5), ...universal];
  } else if (['YUAN_SHAO', 'YUAN_SHU', 'LU_BU', 'DIAO_CHAN', 'ZHANG_JIAO'].includes(characterId)) {
    return [...ganningCards.slice(0, 4), ...guanyuCards.slice(0, 3), ...universal];
  } else {
    return [...ganningCards, ...universal];
  }
}

export function getStarterDeckForGeneral(characterId: CharacterId): CardData[] {
  const pool = getCardsForCharacter(characterId);
  const strikes = pool.filter((c) => c.tags?.includes('STRIKE') || c.type === 'ATTACK');
  const defends = pool.filter((c) => c.tags?.includes('DEFEND') || c.type === 'SKILL');
  const signature = pool.find((c) => c.character === characterId && c.rarity !== 'COMMON') || pool[0];

  const deck: CardData[] = [];
  // 4 strikes (balanced 6-7 dmg)
  const strikeBase = strikes[0] || pool[0];
  for (let i = 0; i < 4; i++) deck.push(JSON.parse(JSON.stringify(strikeBase)));
  // 4 defends (balanced 5-7 block)
  const defendBase = defends[0] || pool[1] || pool[0];
  for (let i = 0; i < 4; i++) deck.push(JSON.parse(JSON.stringify(defendBase)));
  // 1 signature card tailored to this general
  if (signature) deck.push(JSON.parse(JSON.stringify(signature)));
  // 1 Universal Stratagem + 1 青囊急救 (balanced early sustain)
  const universalStarter = UNIVERSAL_STRATAGEMS[0];
  if (universalStarter) deck.push(JSON.parse(JSON.stringify(universalStarter)));
  const qingnang = UNIVERSAL_STRATAGEMS.find((c) => c.id === 'uni_qingnang_herb');
  if (qingnang) deck.push(JSON.parse(JSON.stringify(qingnang)));

  return deck;
}
