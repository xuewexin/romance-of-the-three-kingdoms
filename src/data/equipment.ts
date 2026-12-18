import { EquipmentItem, SynergyDef, CharacterId, MapNodeType } from '../types.ts';

// === 1. 兵刃神锋 (WEAPONS) ===
export const ALL_WEAPONS: EquipmentItem[] = [
  // --- 专属神兵 (只可在对应关卡中概率掉落) ---
  {
    id: 'wpn_green_dragon',
    name: '青龙偃月刀',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '重八十二斤，又名冷艳锯。挥动时寒光如匹练，有青龙腾空之势。',
    flavor: '“汉寿亭侯万人敌，冷艳锯前无全军。”',
    stats: { damageBonus: 6, critBonus: 15 },
    exclusiveGeneralId: 'GUAN_YU',
    isExclusive: true,
    synergyName: '【青龙出海】',
    synergyBonusDesc: '关羽装备时：武技基础伤害额外 +4，每回合开始自动获得 2 点【刀势】。'
  },
  {
    id: 'wpn_silver_spear',
    name: '亮银龙胆枪',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '枪身通体纯银玄铁铸造，透体生寒，枪出如游龙翻江。',
    flavor: '“匹马单枪敢独行，摧锋破敌任纵横。”',
    stats: { damageBonus: 4, blockBonus: 4 },
    exclusiveGeneralId: 'ZHAO_YUN',
    isExclusive: true,
    synergyName: '【龙胆破阵】',
    synergyBonusDesc: '赵云装备时：出杀时格挡加成翻倍，攻击附带 15% 护甲穿透。'
  },
  {
    id: 'wpn_yitian_sword',
    name: '倚天剑',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '曹操佩剑，剑长三尺，刃如秋霜，取“拔剑倚天”之雄浑霸意。',
    flavor: '“安得倚天剑，跨海斩长鲸！”',
    stats: { damageBonus: 5, energyBonus: 1 },
    exclusiveGeneralId: 'CAO_CAO',
    isExclusive: true,
    synergyName: '【倚天镇世】',
    synergyBonusDesc: '曹操装备时：开局全场敌人施加 2 层【破绽】，军令上限 +1。'
  },
  {
    id: 'wpn_serpent_spear',
    name: '丈八蛇矛',
    type: 'WEAPON',
    rarity: 'RARE',
    description: '长一丈八寸，矛尖弯曲如蛇信，以镔铁点钢点就，凶悍绝伦。',
    flavor: '“长坂桥头杀气生，横枪立马眼圆睁。”',
    stats: { damageBonus: 7, thornsBonus: 2 },
    exclusiveGeneralId: 'ZHANG_FEI',
    isExclusive: true,
    synergyName: '【怒矛断魂】',
    synergyBonusDesc: '张飞装备时：每当打出重击，破除敌方全部护甲并造成粉碎。'
  },
  {
    id: 'wpn_white_fan',
    name: '白羽玄机扇',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '卧龙先生随身之物，白鹤羽织就，暗藏奇门遁甲与六十四卦神机。',
    flavor: '“羽扇纶巾，谈笑间，樯橹灰飞烟灭。”',
    stats: { damageBonus: 2, cardDrawBonus: 1 },
    exclusiveGeneralId: 'ZHUGE_LIANG',
    isExclusive: true,
    synergyName: '【神机妙算】',
    synergyBonusDesc: '诸葛亮装备时：初始四象阵眼全部激活，每次唤醒额外触发 1 次雷暴。'
  },
  {
    id: 'wpn_ancient_blade',
    name: '古锭宝刀',
    type: 'WEAPON',
    rarity: 'RARE',
    description: '孙坚传家之宝，周瑜配以行军。刀身雕镂古朴，出鞘有裂帛之音。',
    flavor: '“江东豪烈传世代，三尺宝刀耀日月。”',
    stats: { damageBonus: 5, critBonus: 10 },
    exclusiveGeneralId: 'ZHOU_YU',
    isExclusive: true,
    synergyName: '【烈焰炽刃】',
    synergyBonusDesc: '周瑜装备时：所有攻击牌附带 4 点【火油】引爆伤害。'
  },
  {
    id: 'wpn_river_halberd',
    name: '霸江双戟',
    type: 'WEAPON',
    rarity: 'RARE',
    description: '双戟重四十斤，系红绡锦缎与铜铃，擅长近身乱舞与投掷。',
    flavor: '“锦帆过处浪翻涌，腰佩金铃斩逆流。”',
    stats: { damageBonus: 4, cardDrawBonus: 1 },
    exclusiveGeneralId: 'GAN_NING',
    isExclusive: true,
    synergyName: '【锦帆索命】',
    synergyBonusDesc: '甘宁装备时：袖箭暗器类卡牌伤害额外增加 5 点。'
  },
  {
    id: 'wpn_sky_piercer',
    name: '方天画戟',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '天下第一猛将吕布之随身神兵，两面月牙利刃，锋芒无匹。',
    flavor: '“人中吕布，马中赤兔！方天画戟扫六合。”',
    stats: { damageBonus: 9, maxHpBonus: -5 },
    exclusiveGeneralId: 'LU_BU',
    isExclusive: true,
    synergyName: '【神威无双】',
    synergyBonusDesc: '吕布装备时：武技基础伤害额外 +6，首回合打出武技必定附带全场破绽。'
  },
  {
    id: 'wpn_twin_swords',
    name: '双股雌雄剑',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '镔铁所造，一长一短，左雌右雄。乃刘备起兵于涿郡时所铸神锋。',
    flavor: '“运筹汉室存宗庙，手把双锋振古风。”',
    stats: { damageBonus: 5, blockBonus: 5, maxHpBonus: 10 },
    exclusiveGeneralId: 'LIU_BEI',
    isExclusive: true,
    synergyName: '【仁者无敌】',
    synergyBonusDesc: '刘备装备时：每次打出战牌同时获得 4 点格挡并回复 3 点气血。'
  },
  {
    id: 'wpn_sizhao_sword',
    name: '思召宝剑',
    type: 'WEAPON',
    rarity: 'LEGENDARY',
    description: '袁绍佩剑，剑身铭刻“思召”，乃盟主号令四世三公之重器。',
    flavor: '“四世三公盟主令，思召出鞘震八荒。”',
    stats: { damageBonus: 6, cardDrawBonus: 1 },
    exclusiveGeneralId: 'YUAN_SHAO',
    isExclusive: true,
    synergyName: '【盟主号令】',
    synergyBonusDesc: '袁绍装备时：开局额外抽取 2 张箭雨牌，全军武力 +2。'
  },
  {
    id: 'wpn_pretender_sword',
    name: '仲家僭帝剑',
    type: 'WEAPON',
    rarity: 'RARE',
    description: '袁术僭号称帝时于淮南所铸宝剑，刻九龙伪纹，出鞘带贪戾之气。',
    flavor: '“代汉者当涂高，淮南僭号梦黄粱。”',
    stats: { damageBonus: 5, thornsBonus: 3 },
    exclusiveGeneralId: 'YUAN_SHU',
    isExclusive: true,
    synergyName: '【贪婪暴敛】',
    synergyBonusDesc: '袁术装备时：击中敌人掠夺 15 军饷，附加 3 层流血与重伤。'
  },

  // --- 普通军用兵刃 (商店、奇遇与常规胜仗随机获得) ---
  {
    id: 'wpn_qinggang_sword',
    name: '青釭宝剑',
    type: 'WEAPON',
    rarity: 'RARE',
    description: '削铁如泥切金玉，长坂坡前夺神锋。虽非本命，亦具裂石破甲神威。',
    flavor: '“削铁如泥切金玉，长坂坡前夺神锋。”',
    stats: { damageBonus: 5, critBonus: 10 },
    isExclusive: false,
    goldPrice: 95
  },
  {
    id: 'wpn_iron_saber',
    name: '环首大铁刀',
    type: 'WEAPON',
    rarity: 'COMMON',
    description: '汉代军伍标准配发精钢环首刀，厚背薄刃，劈斩势大力沉。',
    flavor: '“大汉雄风今犹在，三尺环首斩胡尘。”',
    stats: { damageBonus: 3 },
    isExclusive: false,
    goldPrice: 50
  },
  {
    id: 'wpn_steel_spear',
    name: '百炼点钢枪',
    type: 'WEAPON',
    rarity: 'UNCOMMON',
    description: '精铁点钢打制，韧性极佳，兼具穿刺破阵与近身格挡之用。',
    flavor: '“一点寒芒先到，随后枪出如龙。”',
    stats: { damageBonus: 4, blockBonus: 2 },
    isExclusive: false,
    goldPrice: 65
  },
  {
    id: 'wpn_baipi_sword',
    name: '百辟青锋剑',
    type: 'WEAPON',
    rarity: 'RARE',
    description: '名匠千锤百炼打造的佩剑，剑身龙鳞云纹，寒光凛然。',
    flavor: '“百炼名剑带霜雪，三军辟易气凌霄。”',
    stats: { damageBonus: 5, critBonus: 8 },
    isExclusive: false,
    goldPrice: 85
  },
  {
    id: 'wpn_zhemu_bow',
    name: '强劲柘木弓',
    type: 'WEAPON',
    rarity: 'UNCOMMON',
    description: '深山老柘木加牛角鞣制，拉满如满月，箭发连珠破重甲。',
    flavor: '“落日雕弓挽满月，千步穿杨射敌酋。”',
    stats: { damageBonus: 4, cardDrawBonus: 1 },
    isExclusive: false,
    goldPrice: 75
  },
  {
    id: 'wpn_iron_halberd',
    name: '精铁斩马戟',
    type: 'WEAPON',
    rarity: 'UNCOMMON',
    description: '沉重步战长戟，前端尖矛配合横刃，专克奔袭骑兵。',
    flavor: '“长戟横击铁骑靡，断鞍裂甲血染袍。”',
    stats: { damageBonus: 6 },
    isExclusive: false,
    goldPrice: 70
  }
];

// === 2. 传世骏马 (MOUNTS) ===
export const ALL_MOUNTS: EquipmentItem[] = [
  // --- 专属神驹 (只可在对应关卡中概率掉落) ---
  {
    id: 'mnt_red_hare',
    name: '赤兔马',
    type: 'MOUNT',
    rarity: 'LEGENDARY',
    description: '日行千里，夜走八百，浑身上下火炭般赤红，奔腾如狂飙过境。',
    flavor: '“奔腾千里荡尘埃，渡水登山紫雾开。”',
    stats: { energyBonus: 1, damageBonus: 3 },
    exclusiveGeneralId: 'GUAN_YU',
    isExclusive: true,
    synergyName: '【千里绝尘】',
    synergyBonusDesc: '关羽装备时：首回合打出的第 1 张武技牌费用减为 0，暴击率提升 25%。'
  },
  {
    id: 'mnt_jade_lion',
    name: '照夜玉狮子',
    type: 'MOUNT',
    rarity: 'LEGENDARY',
    description: '通体如白玉雪缎，能于黑夜中放豪光，落入陷马坑亦能凌空跃起。',
    flavor: '“长坂坡前飞白雪，玉狮腾空救幼主。”',
    stats: { blockBonus: 6, maxHpBonus: 10 },
    exclusiveGeneralId: 'ZHAO_YUN',
    isExclusive: true,
    synergyName: '【白夜飞跃】',
    synergyBonusDesc: '赵云装备时：受到致命重创时免除死亡（每局限一次），恢复 30% 气血！'
  },
  {
    id: 'mnt_yellow_lightning',
    name: '爪黄飞电',
    type: 'MOUNT',
    rarity: 'LEGENDARY',
    description: '曹操许田围猎时所骑神驹，四蹄焦黄，飞驰宛若雷电惊空。',
    flavor: '“爪黄踏雾追奔电，飞电腾空卷狂飙。”',
    stats: { cardDrawBonus: 2, energyBonus: 1 },
    exclusiveGeneralId: 'CAO_CAO',
    isExclusive: true,
    synergyName: '【围猎号令】',
    synergyBonusDesc: '曹操装备时：首回合额外抽取 2 张战牌，并使全军获得 2 点武力。'
  },
  {
    id: 'mnt_shadow_runner',
    name: '绝影',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '曹操宛城脱险坐骑，跑起来不见残影，中三箭仍驮主飞渡淯水。',
    flavor: '“绝影无尘奔白日，宛城救主越惊涛。”',
    stats: { blockBonus: 8, maxHpBonus: 6 },
    exclusiveGeneralId: 'CAO_CAO',
    isExclusive: true
  },
  {
    id: 'mnt_dilu',
    name: '的卢',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '刘备乘骑跃过檀溪之奇骏，额有白毛斑点，险境破局神兽。',
    flavor: '“一川烟水涨檀溪，跃马腾空破险泥。”',
    stats: { blockBonus: 6, cardDrawBonus: 1, maxHpBonus: 10 },
    exclusiveGeneralId: 'LIU_BEI',
    isExclusive: true,
    synergyName: '【跃马檀溪】',
    synergyBonusDesc: '刘备装备时：回合开始获得 6 点护甲，脱离濒死时回复 15 点气血。'
  },
  {
    id: 'mnt_hebei_steed',
    name: '河北名驹',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '河北大原所产雄壮战马，披金丝铜甲，奔踏沉稳如岳。',
    flavor: '“冀州平原连千里，铁蹄踏处扬雄尘。”',
    stats: { damageBonus: 4, blockBonus: 4 },
    exclusiveGeneralId: 'YUAN_SHAO',
    isExclusive: true
  },
  {
    id: 'mnt_dark_stallion',
    name: '乌骓马',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '黑缎般皮毛，四蹄如踏云墨，负千钧之甲亦奔行如电。',
    flavor: '“踏破当阳万重阵，乌骓破浪啸江东。”',
    stats: { damageBonus: 4, maxHpBonus: 15 },
    exclusiveGeneralId: 'ZHANG_FEI',
    isExclusive: true
  },
  {
    id: 'mnt_crimson_saddle',
    name: '雕鞍赤骢',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '江东大都督周瑜之军中坐骑，鞍配金铃锦毯，临江驰骋风华绝代。',
    flavor: '“三江水寨催白浪，赤骢鞍上顾曲郎。”',
    stats: { damageBonus: 3, cardDrawBonus: 1 },
    exclusiveGeneralId: 'ZHOU_YU',
    isExclusive: true
  },
  {
    id: 'mnt_feather_fleet',
    name: '翻羽神驹',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '甘宁水陆兼行之快马，四蹄生轻风，涉水拔泥若等闲。',
    flavor: '“夜袭曹营百骑影，翻羽飞踏疾如风。”',
    stats: { damageBonus: 3, energyBonus: 1 },
    exclusiveGeneralId: 'GAN_NING',
    isExclusive: true
  },

  // --- 普通军中战马 (商店、奇遇与常规胜仗随机获得) ---
  {
    id: 'mnt_dawan',
    name: '大宛良驹',
    type: 'MOUNT',
    rarity: 'UNCOMMON',
    description: '西域大宛名种良马，筋骨健硕耐力长久，能负重甲长驱奔袭。',
    flavor: '“天马西来汗血流，腾骧万里踏清秋。”',
    stats: { blockBonus: 4, maxHpBonus: 8 },
    isExclusive: false,
    goldPrice: 70
  },
  {
    id: 'mnt_liangzhou',
    name: '凉州铁骑战马',
    type: 'MOUNT',
    rarity: 'COMMON',
    description: '西凉边陲健马，高大凶悍耐寒受劳，为大汉西陲铁骑之主干。',
    flavor: '“凉州大马横行野，羌胡胡笳动朔风。”',
    stats: { blockBonus: 5 },
    isExclusive: false,
    goldPrice: 45
  },
  {
    id: 'mnt_youzhou',
    name: '幽州雪花白马',
    type: 'MOUNT',
    rarity: 'UNCOMMON',
    description: '公孙瓒白马义从纯血马种，四蹄轻快，灵动迅疾。',
    flavor: '“义之所至，生死相随！苍天为鉴，白马为证！”',
    stats: { maxHpBonus: 10, cardDrawBonus: 1 },
    isExclusive: false,
    goldPrice: 75
  },
  {
    id: 'mnt_xiyu',
    name: '西域红鬃骢',
    type: 'MOUNT',
    rarity: 'RARE',
    description: '丝路商旅贩来的健壮骏驹，毛色赭红如火，耐力非凡。',
    flavor: '“金羁络头踏月色，玉勒横牵走流沙。”',
    stats: { damageBonus: 3, blockBonus: 3 },
    isExclusive: false,
    goldPrice: 85
  }
];

// === 3. 奇珍重宝 (TREASURES) ===
export const ALL_TREASURES: EquipmentItem[] = [
  // --- 专属奇珍 (只可在对应关卡中概率掉落) ---
  {
    id: 'trs_mengde_book',
    name: '《孟德新书》',
    type: 'TREASURE',
    rarity: 'RARE',
    description: '曹操总结平生戎马战阵所撰十三篇兵书，洞悉用兵虚实。',
    flavor: '“兵者诡道也，孟德十三篇算尽机先。”',
    stats: { energyBonus: 1, cardDrawBonus: 1 },
    exclusiveGeneralId: 'CAO_CAO',
    isExclusive: true
  },
  {
    id: 'trs_mock_seal',
    name: '仿制传国玺',
    type: 'TREASURE',
    rarity: 'RARE',
    description: '袁术得传国玉玺后于寿春仿制的私玺，虽缺真龙帝气，却蕴含豪横野心。',
    flavor: '“妄称天命据淮南，幻梦终随流水去。”',
    stats: { energyBonus: 1, maxHpBonus: 15, thornsBonus: 3 },
    exclusiveGeneralId: 'YUAN_SHU',
    isExclusive: true,
    synergyName: '【伪帝狂宴】',
    synergyBonusDesc: '袁术装备时：开局获得 15 点坚甲与 1 点军令，受创时施加中毒与流血。'
  },
  {
    id: 'trs_taiping_book',
    name: '《太平要术》天卷',
    type: 'TREASURE',
    rarity: 'RARE',
    description: '南华老仙传予张角之道法残卷，呼风唤雨，役使雷电符箓。',
    flavor: '“岁在甲子，天下大吉；雷法驱策鬼神惊。”',
    stats: { damageBonus: 5, cardDrawBonus: 1 },
    exclusiveGeneralId: 'ZHANG_JIAO',
    isExclusive: true
  },
  {
    id: 'trs_imperial_seal',
    name: '传国玉玺',
    type: 'TREASURE',
    rarity: 'LEGENDARY',
    description: '和氏璧所雕，螭虎钮，受命于天既寿永昌，至高皇权九鼎信物。',
    flavor: '“受命于天，既寿永昌！九五之尊号令天下。”',
    stats: { energyBonus: 1, maxHpBonus: 25 },
    exclusiveGeneralId: 'LIU_BEI',
    isExclusive: true
  },

  // --- 普通奇珍与重铠 (商店、奇遇与常规胜仗随机获得) ---
  {
    id: 'trs_gold_armor',
    name: '锁子黄金甲',
    type: 'TREASURE',
    rarity: 'LEGENDARY',
    description: '金丝软锁连缀而成的无双宝甲，水火不侵，刀箭难伤。',
    flavor: '“身披金甲耀朝暾，万骑军中自独尊。”',
    stats: { blockBonus: 8, maxHpBonus: 16 },
    isExclusive: false,
    goldPrice: 110
  },
  {
    id: 'trs_zhuge_crossbow',
    name: '诸葛元戎连弩',
    type: 'TREASURE',
    rarity: 'LEGENDARY',
    description: '卧龙先生所制神械，一弩十矢俱发，箭矢涂有特制狼毒。',
    flavor: '“机巧鬼工超万世，千箭连发撼山河。”',
    stats: { damageBonus: 6, critBonus: 20 },
    isExclusive: false,
    goldPrice: 120
  },
  {
    id: 'trs_art_of_war',
    name: '《孙子兵法》竹简',
    type: 'TREASURE',
    rarity: 'LEGENDARY',
    description: '兵圣孙武遗策，风林火山、奇正相生之无上兵道秘要。',
    flavor: '“知彼知己者，百战不殆；不知彼而知己，一胜一负。”',
    stats: { energyBonus: 1, damageBonus: 3, blockBonus: 3 },
    isExclusive: false,
    goldPrice: 115
  },
  {
    id: 'trs_iron_breastplate',
    name: '青铜护心宝镜',
    type: 'TREASURE',
    rarity: 'COMMON',
    description: '系于将士胸口的厚重青铜圆镜，可阻挡强弓冷箭命中胸腹死穴。',
    flavor: '“铜镜护心挡飞矢，披坚执锐立军前。”',
    stats: { blockBonus: 5, maxHpBonus: 10 },
    isExclusive: false,
    goldPrice: 50
  },
  {
    id: 'trs_chainmail',
    name: '鱼鳞百炼甲',
    type: 'TREASURE',
    rarity: 'UNCOMMON',
    description: '密布铁甲叶的重型战甲，贴身柔韧，防劈抗刺性能极强。',
    flavor: '“寒光耀映鱼鳞铠，甲叶声随战鼓扬。”',
    stats: { blockBonus: 7, thornsBonus: 2 },
    isExclusive: false,
    goldPrice: 65
  },
  {
    id: 'trs_tiger_tally',
    name: '精雕玄铁虎符',
    type: 'TREASURE',
    rarity: 'RARE',
    description: '三军调兵信物，玄铁铸虎，见符如见帅，大幅提升将领威慑力。',
    flavor: '“调兵遣将凭虎节，号令一声动地轴。”',
    stats: { energyBonus: 1, damageBonus: 2 },
    isExclusive: false,
    goldPrice: 85
  },
  {
    id: 'trs_jade_pendant',
    name: '温润和田暖玉',
    type: 'TREASURE',
    rarity: 'UNCOMMON',
    description: '采自昆仑山巅的羊脂白玉，温润通透，佩之能宁心凝神、缓和气血。',
    flavor: '“君子比德如温玉，气沉丹田抚心平。”',
    stats: { maxHpBonus: 15, blockBonus: 3 },
    isExclusive: false,
    goldPrice: 70
  },
  {
    id: 'trs_medical_scroll',
    name: '华佗《青囊医经》',
    type: 'TREASURE',
    rarity: 'RARE',
    description: '神医华佗秘传医理残篇，熟读可通晓止血生肌、舒经活络之法。',
    flavor: '“悬壶济世活白骨，妙手回春转死生。”',
    stats: { maxHpBonus: 20, blockBonus: 4 },
    isExclusive: false,
    goldPrice: 90
  }
];

export const ALL_EQUIPMENT_ITEMS: EquipmentItem[] = [
  ...ALL_WEAPONS,
  ...ALL_MOUNTS,
  ...ALL_TREASURES
];

// === 专属羁绊定义 (主将同时穿戴本命神兵+神驹激活) ===
export const SYNERGY_DEFINITIONS: SynergyDef[] = [
  {
    id: 'syn_liu_bei_zhaolie',
    name: '【桃园昭烈 · 跃马檀溪】',
    generalId: 'LIU_BEI',
    weaponId: 'wpn_twin_swords',
    mountId: 'mnt_dilu',
    description: '同时装备【双股雌雄剑】与【的卢】：气血上限 +20，每回合回复 6 点气血，打出战牌时全军获得 4 点护甲！'
  },
  {
    id: 'syn_yuan_shao_mengzhu',
    name: '【四世三公 · 盟主天威】',
    generalId: 'YUAN_SHAO',
    weaponId: 'wpn_sizhao_sword',
    mountId: 'mnt_hebei_steed',
    description: '同时装备【思召宝剑】与【河北名驹】：箭雨伤害提升 100%，首回合必定暴击，军饷结算收益翻倍！'
  },
  {
    id: 'syn_yuan_shu_pretender',
    name: '【淮南僭号 · 贪婪横征】',
    generalId: 'YUAN_SHU',
    weaponId: 'wpn_pretender_sword',
    mountId: 'mnt_shadow_runner',
    description: '同时装备【仲家僭帝剑】与【绝影】：开局掠夺敌方 30 军饷并转为坚甲，攻击附加 3 层流血与虚弱！'
  },
  {
    id: 'syn_lu_bu_wushuang',
    name: '【鬼神降世 · 天下无双】',
    generalId: 'LU_BU',
    weaponId: 'wpn_sky_piercer',
    mountId: 'mnt_red_hare',
    description: '同时装备【方天画戟】与【赤兔马】：暴击伤害额外增加 60%，每回合开局为全场敌人施加 2 层【破绽】，军令上限 +1！'
  },
  {
    id: 'syn_zhao_yun_changsheng',
    name: '【常胜无双 · 龙战于野】',
    generalId: 'ZHAO_YUN',
    weaponId: 'wpn_silver_spear',
    mountId: 'mnt_jade_lion',
    description: '同时装备【亮银龙胆枪】与【照夜玉狮子】：出牌时格挡加成 +5，受到致命伤害时免死并反弹全场 20 点伤害！'
  },
  {
    id: 'syn_cao_cao_tianxia',
    name: '【对酒当歌 · 天下归心】',
    generalId: 'CAO_CAO',
    weaponId: 'wpn_yitian_sword',
    mountId: 'mnt_yellow_lightning',
    description: '同时装备【倚天剑】与【爪黄飞电】：军令上限 +1，每回合开局为全场敌人施加 2 层【怯战】与【破绽】！'
  },
  {
    id: 'syn_zhang_fei_dangyang',
    name: '【万人敌 · 怒喝长坂】',
    generalId: 'ZHANG_FEI',
    weaponId: 'wpn_serpent_spear',
    mountId: 'mnt_dark_stallion',
    description: '同时装备【丈八蛇矛】与【乌骓马】：暴击伤害额外增加 100%，粉碎敌方全部护甲！'
  },
  {
    id: 'syn_zhuge_liang_wolong',
    name: '【卧龙观星 · 奇门八卦】',
    generalId: 'ZHUGE_LIANG',
    weaponId: 'wpn_white_fan',
    mountId: 'mnt_dilu',
    description: '同时装备【白羽玄机扇】与【的卢】：开局四象阵眼全部激活，每次唤醒额外触发 1 次雷暴与 6 点格挡！'
  },
  {
    id: 'syn_zhou_yu_chibi',
    name: '【赤壁周郎 · 红莲破阵】',
    generalId: 'ZHOU_YU',
    weaponId: 'wpn_ancient_blade',
    mountId: 'mnt_crimson_saddle',
    description: '同时装备【古锭宝刀】与【雕鞍赤骢】：火焰引爆伤害提升 80%，每次点燃敌军恢复 1 点军令！'
  },
  {
    id: 'syn_gan_ning_baiqi',
    name: '【百翎锦帆 · 劫营神威】',
    generalId: 'GAN_NING',
    weaponId: 'wpn_river_halberd',
    mountId: 'mnt_feather_fleet',
    description: '同时装备【霸江双戟】与【翻羽神驹】：开局自动将 3 张 0 费《金铃袖箭》加入手牌，暗器伤害翻倍！'
  }
];

export interface EffectiveStatsResult {
  stats: EquipmentItem['stats'];
  isExclusive: boolean;
  discountRate: number; // 1.0 if exclusive, 0.7 if non-exclusive
}

/**
 * 计算装备在当前武将身上的实际属性：
 * 专属武将佩戴：100% 满额威力 + 激活专属羁绊加成；
 * 非专属武将佩戴：效果折扣 70% 威力，无法激活专属羁绊。
 */
export function getEffectiveEquipmentStats(
  item: EquipmentItem,
  currentGeneralId: CharacterId
): EffectiveStatsResult {
  const isExclusive = !item.exclusiveGeneralId || item.exclusiveGeneralId === currentGeneralId;
  const discountRate = isExclusive ? 1.0 : 0.7;

  const effStats: EquipmentItem['stats'] = {};
  if (item.stats.damageBonus !== undefined) {
    effStats.damageBonus = isExclusive
      ? item.stats.damageBonus
      : Math.max(1, Math.round(item.stats.damageBonus * 0.7));
  }
  if (item.stats.blockBonus !== undefined) {
    effStats.blockBonus = isExclusive
      ? item.stats.blockBonus
      : Math.max(1, Math.round(item.stats.blockBonus * 0.7));
  }
  if (item.stats.energyBonus !== undefined) {
    effStats.energyBonus = isExclusive
      ? item.stats.energyBonus
      : (item.stats.energyBonus >= 2 ? 1 : 0);
  }
  if (item.stats.maxHpBonus !== undefined) {
    effStats.maxHpBonus = isExclusive
      ? item.stats.maxHpBonus
      : Math.round(item.stats.maxHpBonus * 0.7);
  }
  if (item.stats.critBonus !== undefined) {
    effStats.critBonus = isExclusive
      ? item.stats.critBonus
      : Math.max(5, Math.round(item.stats.critBonus * 0.7));
  }
  if (item.stats.cardDrawBonus !== undefined) {
    effStats.cardDrawBonus = isExclusive
      ? item.stats.cardDrawBonus
      : Math.max(0, Math.floor(item.stats.cardDrawBonus * 0.7));
  }
  if (item.stats.thornsBonus !== undefined) {
    effStats.thornsBonus = isExclusive
      ? item.stats.thornsBonus
      : Math.max(1, Math.round(item.stats.thornsBonus * 0.7));
  }

  return { stats: effStats, isExclusive, discountRate };
}

export function checkActiveSynergies(
  generalId: CharacterId,
  weapon?: EquipmentItem,
  mount?: EquipmentItem
): SynergyDef[] {
  return SYNERGY_DEFINITIONS.filter((syn) => {
    if (syn.generalId !== generalId) return false;
    if (syn.weaponId && weapon?.id !== syn.weaponId) return false;
    if (syn.mountId && mount?.id !== syn.mountId) return false;
    return true;
  });
}

// === 4. 普通装备池（商店、奇遇与常规胜仗专用，绝无专属装备） ===
export function getNormalEquipmentPool(): EquipmentItem[] {
  return ALL_EQUIPMENT_ITEMS.filter((item) => item.isExclusive !== true);
}

export function getRandomShopEquipment(count: number = 3): EquipmentItem[] {
  const normalPool = getNormalEquipmentPool();
  const shuffled = [...normalPool].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}

// === 5. 关卡专属掉落映射规则 (专属装备只可在相对应的关卡中概率掉落) ===
export interface StageExclusiveRule {
  itemId: string;
  probability: number;
}

export const STAGE_EXCLUSIVE_DROPS: Record<string, StageExclusiveRule[]> = {
  // 吕布之战 (虎牢关 / 下邳) -> 方天画戟 / 赤兔马
  boss_lv_bu: [
    { itemId: 'wpn_sky_piercer', probability: 0.35 },
    { itemId: 'mnt_red_hare', probability: 0.35 }
  ],
  // 张角之战 (黄巾雷坛) -> 《太平要术》天卷
  boss_zhang_jiao: [
    { itemId: 'trs_taiping_book', probability: 0.45 }
  ],
  yellow_warrior: [
    { itemId: 'trs_taiping_book', probability: 0.30 }
  ],
  // 曹操之战 (官渡 / 赤壁 / 华容道) -> 倚天剑 / 爪黄飞电 / 《孟德新书》
  boss_cao_cao: [
    { itemId: 'wpn_yitian_sword', probability: 0.35 },
    { itemId: 'mnt_yellow_lightning', probability: 0.35 },
    { itemId: 'trs_mengde_book', probability: 0.35 }
  ],
  // 宛城恶来之战 -> 绝影
  elite_dian_wei: [
    { itemId: 'mnt_shadow_runner', probability: 0.40 }
  ],
  // 袁绍之战 -> 思召宝剑 / 河北名驹
  boss_yuan_shao: [
    { itemId: 'wpn_sizhao_sword', probability: 0.40 },
    { itemId: 'mnt_hebei_steed', probability: 0.40 }
  ],
  // 袁术之战 -> 仲家僭帝剑 / 仿制传国玺 / 传国玉玺
  boss_yuan_shu: [
    { itemId: 'wpn_pretender_sword', probability: 0.40 },
    { itemId: 'trs_mock_seal', probability: 0.40 },
    { itemId: 'trs_imperial_seal', probability: 0.25 }
  ],
  // 周瑜之战 -> 古锭宝刀 / 雕鞍赤骢
  boss_zhou_yu: [
    { itemId: 'wpn_ancient_blade', probability: 0.35 },
    { itemId: 'mnt_crimson_saddle', probability: 0.35 }
  ],
  // 甘宁之战 -> 霸江双戟 / 翻羽神驹
  boss_gan_ning: [
    { itemId: 'wpn_river_halberd', probability: 0.35 },
    { itemId: 'mnt_feather_fleet', probability: 0.35 }
  ],
  // 关羽之战 -> 青龙偃月刀
  boss_guan_yu: [
    { itemId: 'wpn_green_dragon', probability: 0.35 }
  ],
  // 张飞之战 -> 丈八蛇矛 / 乌骓马
  boss_zhang_fei: [
    { itemId: 'wpn_serpent_spear', probability: 0.35 },
    { itemId: 'mnt_dark_stallion', probability: 0.35 }
  ],
  // 赵云之战 -> 亮银龙胆枪 / 照夜玉狮子
  boss_zhao_yun: [
    { itemId: 'wpn_silver_spear', probability: 0.35 },
    { itemId: 'mnt_jade_lion', probability: 0.35 }
  ],
  // 诸葛亮之战 -> 白羽玄机扇
  boss_zhuge_liang: [
    { itemId: 'wpn_white_fan', probability: 0.35 }
  ],
  // 刘备之战 -> 双股雌雄剑 / 的卢
  boss_liu_bei: [
    { itemId: 'wpn_twin_swords', probability: 0.35 },
    { itemId: 'mnt_dilu', probability: 0.35 }
  ]
};

/**
 * 关卡战胜结算掉落计算：
 * 1. 专属装备：仅当战胜对应敌人时，按对应概率判定是否掉落（概率随机获取）；
 * 2. 普通装备：常规战役 22% 概率、精英战役 75% 概率、首领战役 100% 必得一件战备。
 */
export function rollStageEquipmentDrops(
  enemyId: string,
  nodeType: MapNodeType,
  act: number,
  rng?: { next: () => number }
): EquipmentItem[] {
  const rand = () => (rng ? rng.next() : Math.random());
  const drops: EquipmentItem[] = [];

  // A. 尝试判定对应关卡的专属装备随机掉落
  const cleanEnemyId = enemyId.toLowerCase();
  for (const [key, rules] of Object.entries(STAGE_EXCLUSIVE_DROPS)) {
    if (cleanEnemyId.includes(key.toLowerCase()) || key.toLowerCase().includes(cleanEnemyId)) {
      for (const rule of rules) {
        if (rand() < rule.probability) {
          const item = ALL_EQUIPMENT_ITEMS.find((it) => it.id === rule.itemId);
          if (item && !drops.some((d) => d.id === item.id)) {
            drops.push(item);
          }
        }
      }
    }
  }

  // B. 普通装备概率掉落 (普通关卡 22%, 精英关卡 75%, 首领关卡 100%)
  const normalPool = getNormalEquipmentPool();
  let normalDropChance = 0.22;
  if (nodeType === 'ELITE') normalDropChance = 0.75;
  if (nodeType === 'BOSS') normalDropChance = drops.length > 0 ? 0.35 : 1.0;

  if (rand() < normalDropChance && normalPool.length > 0) {
    // 随幕数渐进筛选品质：前两幕偏寻常军备，后两幕更高几率出精良军备
    const tierPool =
      act <= 2
        ? normalPool.filter((i) => i.rarity === 'COMMON' || i.rarity === 'UNCOMMON')
        : normalPool.filter((i) => i.rarity !== 'COMMON');
    const pickFrom = tierPool.length > 0 ? tierPool : normalPool;
    const randomNormal = pickFrom[Math.floor(rand() * pickFrom.length)];
    if (!drops.some((d) => d.id === randomNormal.id)) {
      drops.push(randomNormal);
    }
  }

  return drops;
}
