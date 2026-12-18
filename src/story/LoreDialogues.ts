import { DialogueLine } from '../types.ts';

export const ACT_LORE: Record<number, { title: string; subtitle: string; introText: string; environmentVisual: string }> = {
  1: {
    title: '第一幕：黄巾起义',
    subtitle: '巨鹿原野 · 苍天已死黄天立',
    introText:
      '中平元年，十常侍弄权于朝堂，百姓流离失所。巨鹿人张角得《太平要术》，自称“天公将军”，携弟张宝、张梁起兵三十六方，头裹黄巾，旬月之间天下震动。汉室征发义军会师巨鹿，讨贼平乱！',
    environmentVisual: '黄巾旌旗遮野、燃着烽烟的河北麦田、张角黄天法坛与汉军营垒'
  },
  2: {
    title: '第二幕：讨伐董卓',
    subtitle: '汜水关至虎牢关 · 十八路诸侯会盟',
    introText:
      '董卓引西凉铁骑入洛阳，废少帝、立献帝，纵兵焚掠东都二百里。曹操矫诏发檄，袁绍为盟主，会合十八路诸侯共讨国贼。关外汜水、虎牢两道雄关，勇将华雄、陷阵高顺与“人中吕布”正横戟以待！',
    environmentVisual: '巍峨险峻的虎牢石关、熊熊烈火映照的西凉军旗、折戟断矛的战场焦土'
  },
  3: {
    title: '第三幕：赤壁鏖兵',
    subtitle: '长江赤壁 · 铁索连舟与东风烈火',
    introText:
      '建安十三年冬，曹操平定河北后率大军南下荆襄，号称八十三万雄师陈兵乌林、赤壁，铁索连舟横亘大江。周瑜与诸葛亮定下苦肉、连环、借东风之奇计，烈焰乘风破曹舟，决战长江天险！',
    environmentVisual: '大江波涛涌动、铁索相连的曹军楼船、借东风而起漫天火雨'
  },
  4: {
    title: '第四幕：五丈秋风',
    subtitle: '渭水五丈原 · 三分归一统之战',
    introText:
      '三国鼎立，豪杰辈出。魏蜀吴连年征战于襄樊、定军山与渭水之滨。大魏太傅司马懿深沟高垒、鹰视狼顾，与我军对峙于秋风萧瑟的五丈原。此战定乾坤，胜者方能一统中原、重定天下！',
    environmentVisual: '秋风卷旗的五丈原大营、渭水两岸连绵堡垒、星辉映照的帅帐孤灯'
  }
};

export const PROLOGUE_DIALOGUE: DialogueLine[] = [
  {
    speaker: '南华老仙',
    avatar: '仙',
    text: '“天下大势，分久必合，合久必分。如今汉室倾颓，群雄并起，苍生正待定鼎之人。”',
    color: '#d4af37'
  },
  {
    speaker: '南华老仙',
    avatar: '仙',
    text: '“从巨鹿黄巾，到虎牢鏖兵、赤壁烈火、五丈秋风——每一步皆是英雄立命之抉择。”',
    color: '#d4af37'
  },
  {
    speaker: '南华老仙',
    avatar: '仙',
    text: '“主公执剑而行，广纳贤才、慎用奇策。启程之前，请受老夫一记锦囊赐福——”',
    color: '#d4af37'
  }
];

export const BOSS_DIALOGUES: Record<string, { preBattle: DialogueLine[]; postVictory: DialogueLine[] }> = {
  boss_zhang_jiao: {
    preBattle: [
      {
        speaker: '张角',
        avatar: '雷',
        text: '“苍天已死，黄天当立！岁在甲子，天下大吉！尔等官军何敢阻我大业！”',
        color: '#ffd700'
      }
    ],
    postVictory: [
      {
        speaker: '张角',
        avatar: '雷',
        text: '“大贤良师气数已尽……三十六方教众，终究散作微尘……”',
        color: '#8c8c8c'
      }
    ]
  },
  boss_lv_bu: {
    preBattle: [
      {
        speaker: '吕布',
        avatar: '戟',
        text: '“吾乃九原吕奉先！马中赤兔，人中吕布，十八路诸侯谁敢与我一战！”',
        color: '#ff4d4f'
      }
    ],
    postVictory: [
      {
        speaker: '吕布',
        avatar: '戟',
        text: '“想不到关外竟有如此豪杰……虎牢关破，赤兔，走！”',
        color: '#8c8c8c'
      }
    ]
  },
  boss_cao_cao: {
    preBattle: [
      {
        speaker: '曹操',
        avatar: '魏',
        text: '“对酒当歌，人生几何！孤横槊赋诗于大江之上，且看尔等如何破我连环水寨！”',
        color: '#722ed1'
      }
    ],
    postVictory: [
      {
        speaker: '曹操',
        avatar: '魏',
        text: '“大意轻信庞统连环之计，致使赤壁遭火……然孤兵力犹存，来日中原再决高下！”',
        color: '#8c8c8c'
      }
    ]
  },
  boss_destiny_spirit: {
    preBattle: [
      {
        speaker: '司马懿',
        avatar: '魏',
        text: '“善败者不亡，能忍乃大谋。渭水高垒在此，请君入阵一试！”',
        color: '#faad14'
      }
    ],
    postVictory: [
      {
        speaker: '司马懿',
        avatar: '魏',
        text: '“天下奇才竟至于斯……此战既败，中原大势，归于主公矣。”',
        color: '#52c41a'
      }
    ]
  }
};
