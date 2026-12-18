import { FactionId, CharacterId } from '../types.ts';

export interface FactionEventChoice {
  id: string;
  text: string;
  requirement?: { faction?: FactionId; character?: CharacterId };
  outcomeText: string;
  effect: {
    gold?: number;
    hpChange?: number;
    maxHpChange?: number;
    cardId?: string;
    relicId?: string;
    weaponId?: string;
    mountId?: string;
    recruitGeneralId?: CharacterId;
  };
}

export interface FactionHistoricEvent {
  id: string;
  title: string;
  subtitle: string;
  location: string;
  narrative: string;
  bannerCrest: string;
  bgAct: number;
  choices: FactionEventChoice[];
}

export const FACTION_HISTORIC_EVENTS: FactionHistoricEvent[] = [
  // 1. 赤壁鏖兵 · 孙刘连舟 vs 曹魏锁链 (Shu & Wu are Allies, Wei is the Opponent)
  {
    id: 'evt_red_cliffs_battle',
    title: '赤壁鏖兵 · 烟锁大江',
    subtitle: '建安十三年冬 · 孙刘联盟抗曹',
    location: '赤壁江面 · 连环战船',
    narrative: `江风猎猎，曹操八十三万大军乘千艘铁索战船陈兵大江，旌旗蔽日。江东大都督周瑜与蜀汉军师诸葛亮登临高台，共商破曹之策。\n\n此时此刻，孙刘两家歃血为盟，胜败系于天时地利！`,
    bannerCrest: '/assets/ui/events/crest_red_cliffs.png',
    bgAct: 3,
    choices: [
      {
        id: 'opt_fire_ships',
        text: '【孙刘合谋】配合黄盖苦肉计火船，乘东风直冲曹军铁索战船（全阵营可用）',
        outcomeText: '“烈火乘风，江水皆赤！”数十艘火船如火龙破浪，曹操水寨顿成一片火海！缴获丰厚军资，领悟战策。',
        effect: {
          gold: 80,
          hpChange: -5,
          cardId: 'gy_crescent_slash'
        }
      },
      {
        id: 'opt_east_wind',
        text: '【七星祭风】诸葛孔明登七星坛借东南大风，风助火威（蜀吴专属优势）',
        requirement: { faction: 'SHU' },
        outcomeText: '狂风骤起，旌旗乱卷！东风呼啸如雷，全军士气大振，获得神机赐福与军资！',
        effect: {
          gold: 80,
          hpChange: 20,
          weaponId: 'wpn_steel_saber'
        }
      },
      {
        id: 'opt_wei_break_chains',
        text: '【魏武断链】曹操挥剑亲斩火缆，令铁骑列阵死守大营（曹魏专属抵抗）',
        requirement: { faction: 'WEI' },
        outcomeText: '“烈火虽凶，安能挫我魏武雄心！”拼死斩断铁锁开辟生路，全军在绝境中激发出钢铁般的狂怒意志！',
        effect: {
          maxHpChange: 12,
          hpChange: -10,
          weaponId: 'wpn_iron_spear'
        }
      }
    ]
  },

  // 2. 华容道相逢 · 义重如山 (Guan Yu spares Cao Cao in gratitude)
  {
    id: 'evt_huarong_path',
    title: '华容隘口 · 义重如山',
    subtitle: '建安十三年 · 曹操败走华容',
    location: '荆州华容狭道',
    narrative: `赤壁火熄，曹操领残兵败将狼狈逃至华容道。泥泞陷足，兵疲马乏。正当曹军行至狭隘之处，一声炮响，关云长横刀勒马截住去路！\n\n昔日许都白马旧恩浮现眼前，英雄相顾，何去何从？`,
    bannerCrest: '/assets/ui/events/crest_huarong.png',
    bgAct: 2,
    choices: [
      {
        id: 'opt_righteous_release',
        text: '【义释曹公】念及昔日赠袍赐马之重恩，勒马侧身，放行曹军',
        outcomeText: '“大丈夫处世，恩怨分明！”关云长长叹一声，放开隘口。曹操仓皇致谢，两军豪杰皆为武圣忠义所折服！获赠精良战马与军饷。',
        effect: {
          hpChange: 25,
          gold: 80,
          mountId: 'mnt_brown_horse'
        }
      },
      {
        id: 'opt_iron_justice',
        text: '【立军令状】秉公执法，以军令大义截击曹操亲卫铁骑',
        outcomeText: '刀光过处，斩断旧情！击破曹军顽抗亲卫，缴获精良战刀与丰厚军饷！',
        effect: {
          gold: 140,
          hpChange: -8,
          weaponId: 'wpn_steel_saber'
        }
      }
    ]
  },

  // 3. 樊城水淹七军与白衣渡江 (Shu and Wu become enemies!)
  {
    id: 'evt_fancheng_white_robe',
    title: '樊城波涛 · 白衣渡江',
    subtitle: '建安二十四年 · 蜀吴反目争荆州',
    location: '襄樊汉水与江陵烽火台',
    narrative: `关羽水淹于禁七军，威震华夏，曹操几欲迁都避其锋芒。然而东吴吕蒙与陆逊定计“白衣渡江”，潜夺荆州；昔日赤壁盟友，如今终在天下大势前兵戎相见！`,
    bannerCrest: '/assets/ui/events/crest_fancheng.png',
    bgAct: 4,
    choices: [
      {
        id: 'opt_flood_seven_armies',
        text: '【水淹七军】开闸决汉水破樊城，降服于禁、怒斩庞德（汉水神威）',
        outcomeText: '滚滚波涛席卷敌营，七军皆成波臣！缴获重甲铁枪，蜀汉声威达至巅峰！',
        effect: {
          gold: 120,
          maxHpChange: 10,
          weaponId: 'wpn_iron_spear'
        }
      },
      {
        id: 'opt_white_robe_raid',
        text: '【白衣袭城】东吴战船伪装商贾夜拔烽火台，收复南郡重镇（东吴奇策）',
        outcomeText: '“悄然无声下江陵！”吕蒙兵不血刃占领江陵城，获得东吴战船与丰饶江东税赋！',
        effect: {
          gold: 150,
          hpChange: 10,
          cardId: 'gn_bells_dart'
        }
      }
    ]
  },

  // 4. 夷陵之战 · 七百里连营 (Shu & Wu Death Match)
  {
    id: 'evt_yiling_firestorm',
    title: '猇亭激战 · 夷陵连营',
    subtitle: '章武二年 · 蜀吴国运决战',
    location: '夷陵山谷大江两岸',
    narrative: `刘备为报关张之仇，倾全国之兵东征，依山傍水扎下七百里连营。东吴大都督陆逊坚壁清野，待盛夏酷暑、草木干燥之时，备齐茅草火油，顺风大举夜袭！`,
    bannerCrest: '/assets/ui/events/crest_yiling.png',
    bgAct: 3,
    choices: [
      {
        id: 'opt_luxun_burn_camps',
        text: '【烈火焚天】一束茅草引天火，火烧连营七百里大破蜀军（东吴儒将神策）',
        outcomeText: '“烈焰腾空，照夜如昼！”蜀军四十余座大营俱为灰烬，缴获大量战利品与精铁军刃！',
        effect: {
          gold: 130,
          maxHpChange: 8,
          weaponId: 'wpn_steel_saber'
        }
      },
      {
        id: 'opt_stone_sentinel_maze',
        text: '【石兵八阵】蜀军败退白帝城，诸葛孔明预设石兵八阵困住东吴追兵',
        outcomeText: '江水轰鸣，巨石如万马奔腾，狂风飞沙走石！东吴追兵惊骇退兵，双方暂时弭兵罢战，互有领悟。',
        effect: {
          hpChange: 25,
          gold: 90
        }
      }
    ]
  },

  // 5. 路上招募名将事件 (Recruiting New Generals along the way)
  {
    id: 'evt_recruit_hero',
    title: '烽火招贤 · 豪杰入帐',
    subtitle: '乱世相惜 · 忠勇相投',
    location: '营前古道驿亭',
    narrative: `大军行经战区，探子来报：前方有一位身怀绝技的名将单骑闯营，或因战乱流离，或因阵营变迁，欲寻一位明主共谋匡济天下之大业！`,
    bannerCrest: '/assets/ui/events/crest_recruit.png',
    bgAct: 2,
    choices: [
      {
        id: 'opt_recruit_zhao_yun',
        text: '【招纳赵云】常山赵子龙银枪白马，求入阵中共定天下（加入随军副将）',
        outcomeText: '“末将赵云，愿为主公肝脑涂地！”赵云常胜龙胆加入随军副将，全军格挡与护主战技大幅提升！',
        effect: {
          recruitGeneralId: 'ZHAO_YUN',
          hpChange: 15,
          gold: 40
        }
      },
      {
        id: 'opt_recruit_zhang_liao',
        text: '【招降张辽】雁门张文远忠勇无双，闻主公威名阵前归顺（加入随军副将）',
        outcomeText: '“文远愿效犬马之劳！”张辽威震逍遥津加入随军副将，全军突袭爆发力倍增！',
        effect: {
          recruitGeneralId: 'ZHANG_LIAO',
          gold: 60,
          hpChange: 10
        }
      },
      {
        id: 'opt_recruit_zhou_yu',
        text: '【请教周郎】江东周公瑾雄姿英发，共商水火破阵奇策（加入随军副将）',
        outcomeText: '“周瑜愿助主公一臂之力！”周瑜加入随军副将，开启全军烈火轰炸强力支援！',
        effect: {
          recruitGeneralId: 'ZHOU_YU',
          gold: 50,
          hpChange: 12
        }
      }
    ]
  },

  // 6. 虎牢关 · 三英战吕布
  {
    id: 'evt_hulao_pass',
    title: '虎牢雄关 · 飞将截道',
    subtitle: '初平二年 · 关东讨董盟军会战',
    location: '洛阳东 · 虎牢关前',
    narrative: `雄关百丈，旌旗翻涌。吕布头戴三叉束发紫金冠，倒拖方天画戟，胯下赤兔马嘶鸣震谷，连斩盟军数员大将。\n\n关前鼓声震天，十八路诸侯屏息凝神，正是名扬天下之机！`,
    bannerCrest: '/assets/ui/btn_plaque_halberd.png',
    bgAct: 2,
    choices: [
      {
        id: 'opt_hulao_charge',
        text: '【挺兵迎战】直面虎牢关飞将，以战养战淬炼杀伐之气',
        outcomeText: '刀戟交鸣，火星四溅！虽负轻伤，却激发出无匹战意，缴获军饷并领悟斩将绝学！',
        effect: {
          hpChange: -8,
          gold: 90,
          maxHpChange: 6
        }
      },
      {
        id: 'opt_hulao_recruit_gongsun',
        text: '【联手白马】与幽州公孙瓒白马义从合兵侧翼牵制（招募公孙瓒入营）',
        outcomeText: '白马银枪破阵而来！公孙瓒感佩主公胆识，率部协同助战，军势大振！',
        effect: {
          recruitGeneralId: 'GONGSUN_ZAN',
          gold: 50,
          hpChange: 10
        }
      }
    ]
  },

  // 7. 长坂坡 · 单骑血战当阳桥
  {
    id: 'evt_changban_bridge',
    title: '长坂烟尘 · 当阳孤忠',
    subtitle: '建安十三年秋 · 乱军重围突阵',
    location: '荆州当阳 · 长坂桥头',
    narrative: `长坂坡上尘烟蔽日，曹军虎豹骑铁蹄如雷滚滚追至。桥头孤身立着一员大将，横矛怒目，一声断喝震得桥下江水倒流！\n\n乱军之中散落着精良甲胄与补给辎重，战机瞬息即逝。`,
    bannerCrest: '/assets/ui/btn_plaque_dragon.png',
    bgAct: 3,
    choices: [
      {
        id: 'opt_changban_guard',
        text: '【据桥死守】整顿盾阵护佑百姓撤离，收拢散落军备',
        outcomeText: '铁血忠义感天动地，全军气血恢复并缴获精良护甲与军资！',
        effect: {
          hpChange: 22,
          gold: 75
        }
      },
      {
        id: 'opt_changban_weiyan',
        text: '【奇兵接应】收编乱军中杀出重围的悍将魏延（招募魏延入营）',
        outcomeText: '“末将魏延，愿随主公杀出一条血路！”狂骨悍将加入军帐，战力飙升！',
        effect: {
          recruitGeneralId: 'WEI_YAN',
          gold: 45,
          hpChange: 12
        }
      }
    ]
  }
];
