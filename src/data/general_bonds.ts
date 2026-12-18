import { CharacterId } from '../types.ts';

export interface GeneralBondDef {
  id: string;
  name: string;
  mainGeneralId: CharacterId;
  requiredSupportIds: CharacterId[]; // All of these must be among the 3 active support generals
  title: string;
  description: string;
  effectDesc: string;
  buffs: {
    maxHpBonus?: number;
    blockBonusPerTurn?: number;
    damagePercentBonus?: number;
    energyBonus?: number;
    drawBonus?: number;
    firstTurnCrit?: boolean;
    lethalImmunity?: boolean;
    goldBonusPercent?: number;
    counterDamage?: number;
    bleedOrVulnerableAtStart?: boolean;
    fireBonusPercent?: number;
  };
}

export const GENERAL_BOND_DEFINITIONS: GeneralBondDef[] = [
  // 1. 蜀汉 (SHU)
  {
    id: 'bond_taoyuan',
    name: '【桃园结义 · 生死同契】',
    mainGeneralId: 'LIU_BEI',
    requiredSupportIds: ['GUAN_YU', 'ZHANG_FEI'],
    title: '桃园三结义',
    description: '主将刘备，副将同时在阵关羽、张飞。誓同生死，九死不悔。',
    effectDesc: '气血上限 +25，每回合开局获得 8 点格挡，出牌伤害 +20%！',
    buffs: {
      maxHpBonus: 25,
      blockBonusPerTurn: 8,
      damagePercentBonus: 20
    }
  },
  {
    id: 'bond_wolong_changshang',
    name: '【卧龙常胜 · 水龙吟】',
    mainGeneralId: 'ZHUGE_LIANG',
    requiredSupportIds: ['ZHAO_YUN'],
    title: '卧龙常胜',
    description: '主将诸葛亮，副将赵云辅佐。妙算神机，常胜龙胆。',
    effectDesc: '每回合额外抽牌 +1，出牌伤害 +15%，反弹受创伤害 10 点！',
    buffs: {
      drawBonus: 1,
      damagePercentBonus: 15,
      counterDamage: 10
    }
  },
  {
    id: 'bond_yibo_chuancheng',
    name: '【衣钵传承 · 九伐中原】',
    mainGeneralId: 'ZHUGE_LIANG',
    requiredSupportIds: ['JIANG_WEI'],
    title: '衣钵相传',
    description: '主将诸葛亮，副将姜维。丞相遗策，天水幼麒誓定中原。',
    effectDesc: '军令上限 +1，每回合开局为全体敌军施加 2 层【破绽】！',
    buffs: {
      energyBonus: 1,
      bleedOrVulnerableAtStart: true
    }
  },
  {
    id: 'bond_wolong_fengchu',
    name: '【卧龙凤雏 · 得一安天下】',
    mainGeneralId: 'LIU_BEI',
    requiredSupportIds: ['ZHUGE_LIANG', 'PANG_TONG'],
    title: '龙凤齐聚',
    description: '主将刘备，副将同时含卧龙诸葛亮、凤雏庞统。天下两奇才同帐帷幄。',
    effectDesc: '军令上限 +1，每回合抽牌 +2，打出计谋牌伤害提升 35%！',
    buffs: {
      energyBonus: 1,
      drawBonus: 2,
      damagePercentBonus: 35
    }
  },
  {
    id: 'bond_danqi_jiuzhu',
    name: '【赤胆忠心 · 单骑救主】',
    mainGeneralId: 'ZHAO_YUN',
    requiredSupportIds: ['LIU_BEI'],
    title: '单骑救主',
    description: '主将赵云，副将刘备。主臣相知，一身是胆护幼主。',
    effectDesc: '每回合开局获得 10 点格挡，受到致命伤害时免死并回血 25 点（每场限一次）！',
    buffs: {
      blockBonusPerTurn: 10,
      lethalImmunity: true
    }
  },
  {
    id: 'bond_xionghu_zhijiang',
    name: '【熊虎之将 · 威震华夏】',
    mainGeneralId: 'GUAN_YU',
    requiredSupportIds: ['ZHANG_FEI'],
    title: '万人之敌',
    description: '主将关羽，副将张飞。万人之敌，世之虎将。',
    effectDesc: '出牌伤害 +25%，第一回合暴击率 100%，斩击无视敌方 50% 护甲！',
    buffs: {
      damagePercentBonus: 25,
      firstTurnCrit: true
    }
  },

  // 2. 曹魏 (WEI)
  {
    id: 'bond_dianwei_siwei',
    name: '【古之恶来 · 誓死断后】',
    mainGeneralId: 'CAO_CAO',
    requiredSupportIds: ['DIAN_WEI'],
    title: '古之恶来',
    description: '主将曹操，副将典韦。双戟撼三军，宛城舍身护魏王。',
    effectDesc: '气血上限 +30，受到致命伤害时免死并反震全场敌人 35 点巨额伤害！',
    buffs: {
      maxHpBonus: 30,
      lethalImmunity: true,
      counterDamage: 35
    }
  },
  {
    id: 'bond_gujia_shisheng',
    name: '【十胜十败 · 鬼谋佐魏】',
    mainGeneralId: 'CAO_CAO',
    requiredSupportIds: ['GUO_JIA'],
    title: '奉孝鬼谋',
    description: '主将曹操，副将郭嘉。运筹决胜，遗计定北疆。',
    effectDesc: '每回合抽牌 +1，所有手牌费用上限不超过 2 点，出牌伤害 +15%！',
    buffs: {
      drawBonus: 1,
      damagePercentBonus: 15
    }
  },
  {
    id: 'bond_xiahou_danjing',
    name: '【宗亲死节 · 拔矢啖睛】',
    mainGeneralId: 'CAO_CAO',
    requiredSupportIds: ['XIAHOU_DUN'],
    title: '拔矢啖睛',
    description: '主将曹操，副将夏侯惇。同族血亲，烈火忠骨。',
    effectDesc: '每当受到伤害，全军反弹 12 点震击伤害并获得 6 点护甲！',
    buffs: {
      counterDamage: 12,
      blockBonusPerTurn: 6
    }
  },
  {
    id: 'bond_zhangliao_xuhuang',
    name: '【威震逍遥 · 虎啸合肥】',
    mainGeneralId: 'ZHANG_LIAO',
    requiredSupportIds: ['XU_HUANG'],
    title: '五子良将',
    description: '主将张辽，副将徐晃。长驱直入，八百破十万。',
    effectDesc: '出牌伤害 +20%，每回合开局为全场敌人施加 2 层【破绽】！',
    buffs: {
      damagePercentBonus: 20,
      bleedOrVulnerableAtStart: true
    }
  },

  // 3. 孙吴 (WU)
  {
    id: 'bond_jiangdong_shuangbi',
    name: '【总角之好 · 江东双璧】',
    mainGeneralId: 'ZHOU_YU',
    requiredSupportIds: ['SUN_CE'],
    title: '江东双璧',
    description: '主将周瑜，副将孙策。小霸王克定江东，美周郎谈笑定天下。',
    effectDesc: '第一回合必定暴击，出牌伤害 +30%，军令上限 +1！',
    buffs: {
      firstTurnCrit: true,
      damagePercentBonus: 30,
      energyBonus: 1
    }
  },
  {
    id: 'bond_kurou_liehuo',
    name: '【苦肉烈火 · 赤壁同袍】',
    mainGeneralId: 'ZHOU_YU',
    requiredSupportIds: ['HUANG_GAI'],
    title: '赤壁苦肉',
    description: '主将周瑜，副将黄盖。一愿打一愿挨，烈火漫卷乌林。',
    effectDesc: '火焰与引爆伤害 +60%，每引爆一次火焰全军回复 8 点气血！',
    buffs: {
      fireBonusPercent: 60,
      damagePercentBonus: 20
    }
  },
  {
    id: 'bond_guamuxiangkan',
    name: '【刮目相看 · 江表都督】',
    mainGeneralId: 'LU_MENG',
    requiredSupportIds: ['LU_XUN'],
    title: '江表都督',
    description: '主将吕蒙，副将陆逊。白衣渡江袭荆襄，火烧连营定乾坤。',
    effectDesc: '每回合抽牌 +1，每回合开局获得 8 点格挡，出牌伤害 +15%！',
    buffs: {
      drawBonus: 1,
      blockBonusPerTurn: 8,
      damagePercentBonus: 15
    }
  },
  {
    id: 'bond_jinqiao_taishi',
    name: '【锦帆神射 · 笃烈信义】',
    mainGeneralId: 'TAISHI_CI',
    requiredSupportIds: ['GAN_NING'],
    title: '锦帆神射',
    description: '主将太史慈，副将甘宁。当世神射与百骑勇将，江东锋刃。',
    effectDesc: '出牌伤害 +25%，第一回合必定暴击，军令上限 +1！',
    buffs: {
      damagePercentBonus: 25,
      firstTurnCrit: true,
      energyBonus: 1
    }
  },

  // 4. 群雄 (QUN)
  {
    id: 'bond_yingxiong_meiren',
    name: '【英雄美人 · 绝色凤仪】',
    mainGeneralId: 'LU_BU',
    requiredSupportIds: ['DIAO_CHAN'],
    title: '英雄美人',
    description: '主将吕布，副将貂蝉。倾国倾城，神威盖世，凤仪亭前连环谋。',
    effectDesc: '开局令全体敌军陷入 2 回合【怯战】（无法攻击），吕布出牌伤害 +35%，暴击伤害 +60%！',
    buffs: {
      damagePercentBonus: 35,
      bleedOrVulnerableAtStart: true
    }
  },
  {
    id: 'bond_runan_tongzhi',
    name: '【四世三公 · 汝南同枝】',
    mainGeneralId: 'YUAN_SHAO',
    requiredSupportIds: ['YUAN_SHU'],
    title: '汝南双雄',
    description: '主将袁绍，副将袁术。四世三公门生故吏遍天下。',
    effectDesc: '初始军饷 +100，战斗结算收益翻倍，每回合开局全军获得 8 点格挡！',
    buffs: {
      goldBonusPercent: 100,
      blockBonusPerTurn: 8,
      maxHpBonus: 20
    }
  },
  {
    id: 'bond_jiangdong_jiye',
    name: '【江东基业 · 碧眼坐断东南】',
    mainGeneralId: 'SUN_QUAN',
    requiredSupportIds: ['ZHOU_YU'],
    title: '坐断东南',
    description: '主将孙权，副将周瑜。内事不决问张昭，外事不决问周瑜，三世基业稳如磐石。',
    effectDesc: '气血上限 +20，每回合开局获得 10 点格挡，全军伤害 +18%！',
    buffs: {
      maxHpBonus: 20,
      blockBonusPerTurn: 10,
      damagePercentBonus: 18
    }
  },
  {
    id: 'bond_huwei_shuangxiong',
    name: '【虎卫双雄 · 恶来虎痴】',
    mainGeneralId: 'XU_CHU',
    requiredSupportIds: ['DIAN_WEI'],
    title: '铜墙铁壁',
    description: '主将许褚，副将典韦。曹魏宿卫双壁并肩死战，万夫莫开。',
    effectDesc: '气血上限 +30，每回合开局获得 12 点格挡，反弹受创伤害 12 点！',
    buffs: {
      maxHpBonus: 30,
      blockBonusPerTurn: 12,
      counterDamage: 12
    }
  },
  {
    id: 'bond_baima_yicong',
    name: '【白马义从 · 幽州铁骑】',
    mainGeneralId: 'GONGSUN_ZAN',
    requiredSupportIds: ['ZHAO_YUN'],
    title: '白马破虏',
    description: '主将公孙瓒，副将赵云。白马长枪并辔冲阵，锐不可当。',
    effectDesc: '首回合必定暴击，每回合额外抽牌 +1，伤害 +20%！',
    buffs: {
      firstTurnCrit: true,
      drawBonus: 1,
      damagePercentBonus: 20
    }
  }
];

export function checkActiveGeneralBonds(
  mainGeneralId: CharacterId,
  activeSupportIds: CharacterId[]
): GeneralBondDef[] {
  const activeBonds: GeneralBondDef[] = [];
  const supportSet = new Set(activeSupportIds);

  for (const bond of GENERAL_BOND_DEFINITIONS) {
    if (bond.mainGeneralId === mainGeneralId) {
      const allRequiredPresent = bond.requiredSupportIds.every((id) => supportSet.has(id));
      if (allRequiredPresent) {
        activeBonds.push(bond);
      }
    }
  }

  return activeBonds;
}
