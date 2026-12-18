import { CharacterId, FactionId } from '../types.ts';

/*
 * 素材生成约定（不可由代码绕过）：
 * 1. 人物立绘与特效位图一律由 AI 图像模型生成全新位图（PNG/JPG），代码只负责路径注册、
 *    七态帧切换、回退兜底，不得用 Canvas/SVG/几何程序去“画”人物立绘或专属特效贴图。
 * 2. SVG 仅作为素材缺失时的兜底轮廓，不替代正式 AI 位图素材。
 * 3. range: MELEE = 近战，攻击时冲刺到目标身前一击；RANGED = 军师法术 / 弓箭，原地出手，特效在目标处绽放。
 */

export type ArtState = 'idle' | 'attack' | 'defend' | 'crit' | 'ultimate' | 'defeat' | 'victory';
export type AttackRange = 'MELEE' | 'RANGED';

export interface CharacterArtDef {
  id: CharacterId;
  name: string;
  faction: FactionId;
  /** 素材目录 slug：/assets/characters/<slug>/ */
  slug: string;
  weapon: string;
  /** 立绘生成提示词线索（服装、气质、配色） */
  motif: string;
  vfx: string;
  /** 近战冲刺 / 远程原地 */
  range: AttackRange;
  /** 旧版兜底立绘（七态图未补齐时使用） */
  legacy: string;
}

export const CHARACTER_ART: Record<CharacterId, CharacterArtDef> = {
  LIU_BEI: {
    id: 'LIU_BEI', name: '刘备', faction: 'SHU', slug: 'liu_bei',
    weapon: '双股雌雄剑', motif: '青绿王袍缀金纹，仁德温厚的中山靖王之后，神色宽仁沉稳，冠冕端正', vfx: 'EMERALD_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/liu_bei.jpg'
  },
  GUAN_YU: {
    id: 'GUAN_YU', name: '关羽', faction: 'SHU', slug: 'guanyu',
    weapon: '青龙偃月刀', motif: '丹凤眼卧蚕眉，五绺长髯，绿袍金甲，红脸威仪忠义凛然', vfx: 'EMERALD_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/guanyu.jpg'
  },
  ZHAO_YUN: {
    id: 'ZHAO_YUN', name: '赵云', faction: 'SHU', slug: 'zhao_yun',
    weapon: '亮银龙胆枪', motif: '白袍银盔束白翎，银鳞甲，一身是胆的英武儒将', vfx: 'SILVER_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/zhao_yun.jpg'
  },
  ZHUGE_LIANG: {
    id: 'ZHUGE_LIANG', name: '诸葛亮', faction: 'SHU', slug: 'zhugeliang',
    weapon: '白羽扇纶巾', motif: '素白道袍青灰束带，羽扇纶巾，卧龙从容睿智，衣袂轻扬', vfx: 'EIGHT_TRIGRAMS',
    range: 'RANGED', legacy: '/assets/characters/zhugeliang.jpg'
  },
  ZHANG_FEI: {
    id: 'ZHANG_FEI', name: '张飞', faction: 'SHU', slug: 'zhang_fei',
    weapon: '丈八蛇矛', motif: '黑铁甲虬髯，豹头环眼燕颔虎须，怒喝如山的莽勇猛将', vfx: 'THUNDER_ROAR',
    range: 'MELEE', legacy: '/assets/characters/zhang_fei.jpg'
  },
  MA_CHAO: {
    id: 'MA_CHAO', name: '马超', faction: 'SHU', slug: 'ma_chao',
    weapon: '西凉长枪', motif: '银甲白袍狮盔，西凉锦马超，悍勇凌厉的铁骑名将', vfx: 'SILVER_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/ma_chao.jpg'
  },
  HUANG_ZHONG: {
    id: 'HUANG_ZHONG', name: '黄忠', faction: 'SHU', slug: 'huang_zhong',
    weapon: '铁胎弓与大刀', motif: '老将白须，金褐重甲，沉稳老辣，挽弓持刀老当益壮', vfx: 'EMERALD_DRAGON',
    range: 'RANGED', legacy: '/assets/characters/huang_zhong.jpg'
  },
  PANG_TONG: {
    id: 'PANG_TONG', name: '庞统', faction: 'SHU', slug: 'pang_tong',
    weapon: '羽扇策杖', motif: '黑袍凤雏，奇谋之士，面容清癯目光锐利', vfx: 'EIGHT_TRIGRAMS',
    range: 'RANGED', legacy: '/assets/characters/pang_tong.jpg'
  },
  JIANG_WEI: {
    id: 'JIANG_WEI', name: '姜维', faction: 'SHU', slug: 'jiang_wei',
    weapon: '天水长枪', motif: '银甲儒将装束，天水麒麟儿，坚毅沉稳', vfx: 'SILVER_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/jiang_wei.jpg'
  },
  WEI_YAN: {
    id: 'WEI_YAN', name: '魏延', faction: 'SHU', slug: 'wei_yan',
    weapon: '狂骨大刀', motif: '墨绿重甲狂骨猛将，傲骨嶙峋，奇袭子午谷', vfx: 'EMERALD_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/wei_yan/idle.png'
  },
  CAO_CAO: {
    id: 'CAO_CAO', name: '曹操', faction: 'WEI', slug: 'caocao',
    weapon: '倚天长剑', motif: '紫金龙衮王袍，枭雄威仪，睥睨天下的魏王气质', vfx: 'OVERLORD_BLADE',
    range: 'MELEE', legacy: '/assets/enemies/caocao/idle.png'
  },
  XIAHOU_DUN: {
    id: 'XIAHOU_DUN', name: '夏侯惇', faction: 'WEI', slug: 'xiahou_dun',
    weapon: '长枪铁鞭', motif: '独眼黑甲，刚烈不屈，啖睛血怒的猛将', vfx: 'BLOOD_FURY',
    range: 'MELEE', legacy: '/assets/characters/xiahou_dun.jpg'
  },
  XIAHOU_YUAN: {
    id: 'XIAHOU_YUAN', name: '夏侯渊', faction: 'WEI', slug: 'xiahou_yuan',
    weapon: '疾风神弓', motif: '紫金重甲神射手，三日五百里疾行奔袭', vfx: 'OVERLORD_BLADE',
    range: 'RANGED', legacy: '/assets/characters/xiahou_yuan/idle.png'
  },
  ZHANG_LIAO: {
    id: 'ZHANG_LIAO', name: '张辽', faction: 'WEI', slug: 'zhang_liao',
    weapon: '长刀', motif: '紫袍铁甲，威震逍遥津的名将，冷峻凌厉', vfx: 'TERROR_BLITZ',
    range: 'MELEE', legacy: '/assets/characters/zhang_liao.jpg'
  },
  SIMA_YI: {
    id: 'SIMA_YI', name: '司马懿', faction: 'WEI', slug: 'sima_yi',
    weapon: '长剑羽扇', motif: '深灰黑袍，鹰视狼顾，深沉隐忍的谋士统帅', vfx: 'SHADOW_TIGER',
    range: 'RANGED', legacy: '/assets/characters/sima_yi.jpg'
  },
  DIAN_WEI: {
    id: 'DIAN_WEI', name: '典韦', faction: 'WEI', slug: 'dian_wei',
    weapon: '双铁戟', motif: '魁梧重甲，膂力过人，舍身死战的古之恶来', vfx: 'BLOOD_FURY',
    range: 'MELEE', legacy: '/assets/characters/dian_wei.jpg'
  },
  XU_CHU: {
    id: 'XU_CHU', name: '许褚', faction: 'WEI', slug: 'xu_chu',
    weapon: '碎岩重锤', motif: '虎痴重铠，膂力绝伦，裸衣战马超的曹魏虎卫', vfx: 'BLOOD_FURY',
    range: 'MELEE', legacy: '/assets/characters/xu_chu/idle.png'
  },
  GUO_JIA: {
    id: 'GUO_JIA', name: '郭嘉', faction: 'WEI', slug: 'guo_jia',
    weapon: '羽扇', motif: '青衫谋士，飘逸洒脱，奇策百出的鬼才', vfx: 'SHADOW_TIGER',
    range: 'RANGED', legacy: '/assets/characters/guo_jia.jpg'
  },
  XU_HUANG: {
    id: 'XU_HUANG', name: '徐晃', faction: 'WEI', slug: 'xu_huang',
    weapon: '开山大斧', motif: '重甲长柄悍将，沉稳刚猛，长驱直入', vfx: 'OVERLORD_BLADE',
    range: 'MELEE', legacy: '/assets/characters/xu_huang.jpg'
  },
  ZHEN_JI: {
    id: 'ZHEN_JI', name: '甄姬', faction: 'WEI', slug: 'zhen_ji',
    weapon: '水袖古琴', motif: '洛神华服襦裙，清冷温婉，凌波微步的绝世美人', vfx: 'SHADOW_TIGER',
    range: 'RANGED', legacy: '/assets/characters/zhen_ji.jpg'
  },
  SUN_QUAN: {
    id: 'SUN_QUAN', name: '孙权', faction: 'WU', slug: 'sun_quan',
    weapon: '紫电古剑', motif: '碧眼紫髯江东之主，赤金王袍佩紫电神剑', vfx: 'PHOENIX_FIRESTORM',
    range: 'MELEE', legacy: '/assets/characters/sun_quan/idle.png'
  },
  ZHOU_YU: {
    id: 'ZHOU_YU', name: '周瑜', faction: 'WU', slug: 'zhou_yu',
    weapon: '长剑火扇', motif: '红袍都督，儒将风流，赤壁烈火中意气风发', vfx: 'PHOENIX_FIRESTORM',
    range: 'RANGED', legacy: '/assets/characters/zhou_yu.jpg'
  },
  GAN_NING: {
    id: 'GAN_NING', name: '甘宁', faction: 'WU', slug: 'ganning',
    weapon: '双刀铜铃', motif: '橙黑锦帆战袍，腰悬铜铃，百骑夜袭的悍勇游侠', vfx: 'GOLDEN_BELLS',
    range: 'MELEE', legacy: '/assets/characters/ganning.jpg'
  },
  SUN_CE: {
    id: 'SUN_CE', name: '孙策', faction: 'WU', slug: 'sun_ce',
    weapon: '双戟长枪', motif: '红金霸王装束，江东小霸王，豪迈霸道', vfx: 'BAWANG_FLURRY',
    range: 'MELEE', legacy: '/assets/characters/sun_ce.jpg'
  },
  LU_XUN: {
    id: 'LU_XUN', name: '陆逊', faction: 'WU', slug: 'lu_xun',
    weapon: '长剑羽扇', motif: '白袍儒将，书生外表下藏着火攻谋略，沉静锐利', vfx: 'CAMP_FIRESTORM',
    range: 'RANGED', legacy: '/assets/characters/lu_xun.jpg'
  },
  TAISHI_CI: {
    id: 'TAISHI_CI', name: '太史慈', faction: 'WU', slug: 'taishi_ci',
    weapon: '双戟短弓', motif: '铁甲忠勇，信义笃烈，弓马娴熟', vfx: 'GOLDEN_BELLS',
    range: 'MELEE', legacy: '/assets/characters/taishi_ci.jpg'
  },
  LU_MENG: {
    id: 'LU_MENG', name: '吕蒙', faction: 'WU', slug: 'lu_meng',
    weapon: '长刀', motif: '由布甲转为儒将装束，士别三日刮目相待，沉稳多谋', vfx: 'GOLDEN_BELLS',
    range: 'MELEE', legacy: '/assets/characters/lu_meng.jpg'
  },
  HUANG_GAI: {
    id: 'HUANG_GAI', name: '黄盖', faction: 'WU', slug: 'huang_gai',
    weapon: '铁鞭', motif: '老将，忠勇刚毅，苦肉计火攻战船的宿将', vfx: 'PHOENIX_FIRESTORM',
    range: 'MELEE', legacy: '/assets/characters/huang_gai.jpg'
  },
  SUN_SHANGXIANG: {
    id: 'SUN_SHANGXIANG', name: '孙尚香', faction: 'WU', slug: 'sun_shangxiang',
    weapon: '弓箭', motif: '红甲女将，飒爽英气，侍婢执弓的弓腰姬', vfx: 'GOLDEN_BELLS',
    range: 'RANGED', legacy: '/assets/characters/sun_shangxiang.jpg'
  },
  LU_BU: {
    id: 'LU_BU', name: '吕布', faction: 'QUN', slug: 'lvbu',
    weapon: '方天画戟', motif: '紫金冠雉尾翎，黑金重甲，天下第一猛将的凌厉霸气', vfx: 'OVERLORD_BLADE',
    range: 'MELEE', legacy: '/assets/enemies/lvbu/idle.png'
  },
  DIAO_CHAN: {
    id: 'DIAO_CHAN', name: '貂蝉', faction: 'QUN', slug: 'diao_chan',
    weapon: '水袖舞', motif: '粉罗裙水袖翩跹，闭月之貌，柔弱中藏机谋', vfx: 'SHADOW_TIGER',
    range: 'RANGED', legacy: '/assets/characters/diao_chan.jpg'
  },
  ZHANG_JIAO: {
    id: 'ZHANG_JIAO', name: '张角', faction: 'QUN', slug: 'zhang_jiao',
    weapon: '九节杖', motif: '黄巾道袍天师装束，太平道者，持杖施法召唤风雷', vfx: 'EIGHT_TRIGRAMS',
    range: 'RANGED', legacy: '/assets/enemies/zhang_jiao.jpg'
  },
  YUAN_SHAO: {
    id: 'YUAN_SHAO', name: '袁绍', faction: 'QUN', slug: 'yuan_shao',
    weapon: '长剑', motif: '华贵金袍，四世三公名门威仪，矜贵雍容', vfx: 'GOLDEN_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/yuan_shao.jpg'
  },
  YUAN_SHU: {
    id: 'YUAN_SHU', name: '袁术', faction: 'QUN', slug: 'yuan_shu',
    weapon: '长剑', motif: '紫袍僭帝装束，骄奢自矜的淮南诸侯', vfx: 'PURPLE_VOID',
    range: 'MELEE', legacy: '/assets/characters/yuan_shu.jpg'
  },
  GONGSUN_ZAN: {
    id: 'GONGSUN_ZAN', name: '公孙瓒', faction: 'QUN', slug: 'gongsun_zan',
    weapon: '白马银枪', motif: '白袍银甲白马义从统帅，幽州铁骑威震塞北', vfx: 'SILVER_DRAGON',
    range: 'MELEE', legacy: '/assets/characters/gongsun_zan/idle.png'
  }
};

/** 敌兵与独立敌将美术定义 */
export const ENEMY_ART_DEFS: Record<string, Omit<CharacterArtDef, 'id'> & { id: string }> = {
  enemy_yellow_chanter: {
    id: 'enemy_yellow_chanter', name: '黄巾诵咒师', faction: 'QUN', slug: 'soldier_yellow_priest',
    weapon: '骷髅法杖', motif: '黄巾妖术祭司', vfx: 'EIGHT_TRIGRAMS', range: 'RANGED',
    legacy: '/assets/characters/soldier_yellow_priest/idle.png'
  },
  enemy_talisman_warrior: {
    id: 'enemy_talisman_warrior', name: '符水力士', faction: 'QUN', slug: 'soldier_yellow_turban',
    weapon: '战斧与法杖', motif: '黄巾军狂热力士', vfx: 'THUNDER_ROAR', range: 'MELEE',
    legacy: '/assets/characters/soldier_yellow_turban/idle.png'
  },
  yellow_warrior: {
    id: 'yellow_warrior', name: '黄巾战卒', faction: 'QUN', slug: 'soldier_yellow_turban',
    weapon: '战斧', motif: '黄巾军士兵', vfx: 'THUNDER_ROAR', range: 'MELEE',
    legacy: '/assets/characters/soldier_yellow_turban/idle.png'
  },
  enemy_xiliang_cavalry: {
    id: 'enemy_xiliang_cavalry', name: '西凉铁骑', faction: 'QUN', slug: 'soldier_xiliang',
    weapon: '重型狼牙骨朵', motif: '西凉重装铁骑', vfx: 'BLOOD_FURY', range: 'MELEE',
    legacy: '/assets/characters/soldier_xiliang/idle.png'
  },
  enemy_water_soldier: {
    id: 'enemy_water_soldier', name: '江东死士', faction: 'WU', slug: 'soldier_wu_water',
    weapon: '分水战戟', motif: '丹阳精锐水师', vfx: 'GOLDEN_BELLS', range: 'MELEE',
    legacy: '/assets/characters/soldier_wu_water/idle.png'
  },
  elite_gao_shun: {
    id: 'elite_gao_shun', name: '陷阵统领·高顺', faction: 'QUN', slug: 'soldier_dongzhuo_guard',
    weapon: '陷阵重斧', motif: '董卓陷阵亲卫', vfx: 'BLOOD_FURY', range: 'MELEE',
    legacy: '/assets/characters/soldier_dongzhuo_guard/idle.png'
  },
  elite_guan_hai: {
    id: 'elite_guan_hai', name: '魔煞悍将·管亥', faction: 'QUN', slug: 'hua_xiong',
    weapon: '九环大砍刀', motif: '西凉狂风斩悍将', vfx: 'BLOOD_FURY', range: 'MELEE',
    legacy: '/assets/characters/hua_xiong/idle.png'
  }
};

/** 敌方 / 别名 -> 武将 ID 映射 */
export const ART_ALIASES: Record<string, CharacterId> = {
  boss_lv_bu: 'LU_BU',
  boss_cao_cao: 'CAO_CAO',
  boss_zhang_jiao: 'ZHANG_JIAO',
  elite_dian_wei: 'DIAN_WEI',
  boss_destiny_spirit: 'SIMA_YI'
};

export function resolveArtDef(id: string): (Omit<CharacterArtDef, 'id'> & { id: string }) | null {
  if (ENEMY_ART_DEFS[id]) return ENEMY_ART_DEFS[id];
  const cid = resolveCharacterId(id);
  return cid ? CHARACTER_ART[cid] : null;
}

export function resolveCharacterId(id: string): CharacterId | null {
  if ((CHARACTER_ART as Record<string, CharacterArtDef>)[id]) return id as CharacterId;
  if (ART_ALIASES[id]) return ART_ALIASES[id];
  return null;
}

export function artFolder(def: Pick<CharacterArtDef, 'slug'>): string {
  return `/assets/characters/${def.slug}`;
}

export function stateImage(def: Pick<CharacterArtDef, 'slug'>, state: ArtState): string {
  return `${artFolder(def)}/${state}.png`;
}

/** 查询某角色攻击距离；未注册时默认近战 */
export function attackRange(id: string): AttackRange {
  const def = resolveArtDef(id);
  return def ? def.range : 'MELEE';
}

/** 查询角色美术定义；未注册返回 null */
export function characterDef(id: string): (Omit<CharacterArtDef, 'id'> & { id: string }) | null {
  return resolveArtDef(id);
}

export type CombatRole = 'MELEE' | 'TACTICIAN' | 'ARCHER';

/** 战斗定位：近战冲锋 / 军师原地施法 / 弓箭原地射击 */
export function getCharacterCombatRole(id: string): CombatRole {
  const def = resolveArtDef(id);
  if (!def || def.range === 'MELEE') return 'MELEE';
  return def.weapon.includes('弓') ? 'ARCHER' : 'TACTICIAN';
}
