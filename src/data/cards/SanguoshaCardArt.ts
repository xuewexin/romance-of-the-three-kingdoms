import { CardData } from '../../types.ts';

export interface CardSuitInfo {
  symbol: string;
  name: string;
  color: 'spade' | 'heart' | 'club' | 'diamond';
}

export class SanguoshaCardArt {
  // Deterministic poker suit mapping
  public static getCardSuit(card: CardData): CardSuitInfo {
    const hash = this.hashString(card.id || card.name);
    const mod = Math.abs(hash) % 4;

    if (card.type === 'ATTACK') {
      // Attacks heavily lean Spades and Diamonds
      return mod % 2 === 0
        ? { symbol: '♠', name: '黑桃', color: 'spade' }
        : { symbol: '♦', name: '方块', color: 'diamond' };
    } else if (card.type === 'SKILL') {
      // Skills lean Hearts and Clubs
      return mod % 2 === 0
        ? { symbol: '♥', name: '红桃', color: 'heart' }
        : { symbol: '♣', name: '梅花', color: 'club' };
    } else {
      // Power / Stance cards lean Spades and Hearts
      return mod % 2 === 0
        ? { symbol: '♠', name: '黑桃', color: 'spade' }
        : { symbol: '♥', name: '红桃', color: 'heart' };
    }
  }

  // Deterministic poker rank mapping (A, 2..K)
  public static getCardRank(card: CardData): string {
    const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
    const hash = Math.abs(this.hashString((card.id || card.name) + '_rank'));
    
    // Make powerful/legendary cards have A, Q, K
    if (card.cost >= 2 || card.rarity === 'RARE') {
      const highRanks = ['A', 'Q', 'K', '10', 'J'];
      return highRanks[hash % highRanks.length];
    }
    return ranks[hash % ranks.length];
  }

  // Sanguosha Card Category Plaque
  public static getCardCategoryLabel(card: CardData): string {
    switch (card.type) {
      case 'ATTACK':
        return '基本 · 杀';
      case 'SKILL':
        return '锦囊 · 计';
      case 'POWER':
        return '战法 · 阵';
      default:
        return '军令 · 策';
    }
  }

  // Sanguosha Thematic Illustration Photo
  public static getCardIllustration(card: CardData): string {
    const id = (card.id || '').toLowerCase();
    const name = card.name || '';

    // Specific famous cards
    if (id.includes('seven_in_seven') || name.includes('七进七出')) {
      return '/assets/cards/card_seven_in_seven_out.jpg';
    }
    if (id.includes('dragon_pierce') || name.includes('龙胆') || name.includes('突刺') || name.includes('刺击')) {
      return '/assets/cards/card_spear_pierce.jpg';
    }
    if (id.includes('warm_wine') || name.includes('温酒') || name.includes('酒') || name.includes('桃园')) {
      return '/assets/cards/card_wine_vessel.jpg';
    }
    if (id.includes('crescent') || name.includes('青龙') || name.includes('劈砍') || name.includes('绝锋')) {
      return '/assets/cards/card_blade_cleave.jpg';
    }
    if (id.includes('defend') || id.includes('defense') || name.includes('盾') || name.includes('一身是胆') || name.includes('筑防') || name.includes('铁桶')) {
      return '/assets/cards/card_iron_defense.jpg';
    }
    if (name.includes('羽扇') || name.includes('筹谋') || name.includes('八阵') || name.includes('奇门')) {
      return '/assets/cards/card_feather_fan.jpg';
    }
    if (name.includes('赤壁') || name.includes('火') || name.includes('连营') || name.includes('红莲')) {
      return '/assets/cards/card_burning_ships.jpg';
    }
    if (name.includes('草船')) {
      return '/assets/cards/card_straw_boats.jpg';
    }
    if (name.includes('空城')) {
      return '/assets/cards/card_empty_city.jpg';
    }
    if (name.includes('箭') || name.includes('弓') || name.includes('穿杨')) {
      return '/assets/cards/card_arrow_rain.jpg';
    }
    if (name.includes('决斗') || name.includes('无双') || name.includes('双戟')) {
      return '/assets/cards/card_duel_clash.jpg';
    }
    if (name.includes('雷') || name.includes('天师') || name.includes('雷公')) {
      return '/assets/cards/card_thunder_lightning.jpg';
    }
    if (name.includes('骑') || name.includes('冲锋') || name.includes('长驱')) {
      return '/assets/cards/card_cavalry_charge.jpg';
    }
    if (name.includes('月') || name.includes('洛神') || name.includes('闭月')) {
      return '/assets/cards/card_moon_allure.jpg';
    }
    if (name.includes('丈八') || name.includes('断桥') || name.includes('怒喝')) {
      return '/assets/cards/card_snake_spear.jpg';
    }
    if (name.includes('水') || name.includes('白衣渡江')) {
      return '/assets/cards/card_water_flood.jpg';
    }
    if (name.includes('铁索') || name.includes('苦肉')) {
      return '/assets/cards/card_iron_link.jpg';
    }
    if (name.includes('锦帆') || name.includes('劫营') || name.includes('袖箭') || name.includes('千刃')) {
      return '/assets/cards/card_frenzy_daggers.jpg';
    }
    if (name.includes('令') || name.includes('挟天子') || name.includes('天命')) {
      return '/assets/cards/card_imperial_decree.jpg';
    }
    if (name.includes('计') || name.includes('策') || name.includes('无中') || name.includes('借刀') || name.includes('以逸') || name.includes('围魏') || name.includes('声东') || name.includes('金蝉') || name.includes('草木') || name.includes('釜底') || name.includes('趁火') || name.includes('擒贼') || name.includes('走为')) {
      return '/assets/cards/card_stratagem_scroll.jpg';
    }

    // Default fallback by card type
    if (card.type === 'ATTACK') return '/assets/cards/card_spear_pierce.jpg';
    if (card.type === 'SKILL') return '/assets/cards/card_stratagem_scroll.jpg';
    return '/assets/cards/card_imperial_decree.jpg';
  }

  // Sanguosha Classical Poem / Battle Quote Flavor Text
  public static getCardFlavor(card: CardData): string {
    const name = card.name || '';
    const id = (card.id || '').toLowerCase();

    const poemMap: Record<string, string> = {
      '龙胆贯穿': '匹马单枪敢独行，摧锋破敌任纵横。',
      '七进七出': '血染征袍透甲红，当阳谁敢与争锋！',
      '一身是胆': '子龙一身都是胆，万夫不当真虎威。',
      '温酒斩华雄': '威镇华夏英雄气，杯酒尚温斩将归。',
      '青龙偃月斩': '汉末才无敌，云长独出群。',
      '刮骨疗毒': '破臂流血盈盆，神医妙手公谈笑。',
      '水淹七军': '襄樊怒涛乘雨发，八阵惊破于禁魂。',
      '桃园结义': '同心协力救困扶危，上报国家下安黎庶。',
      '丈八破阵': '豹头环眼怒圆睁，丈八蛇矛万骑崩！',
      '长坂断桥吼': '长坂桥头杀气生，横枪立马喝退曹！',
      '神威天将军': '西凉白袍威名动，羌胡皆唤天将军。',
      '百步穿杨': '白发雄风威凛凛，老将翻弓落敌酋。',
      '定军斩夏侯': '金角一鸣摧定军，匹马腰斩妙才身。',
      '铁索连环策': '战船连环锁大江，借与东风作烈焰。',
      '奇门遁甲': '功盖三分国，名成八阵图。',
      '空城弄琴': '瑶琴三尺胜雄师，诸葛神机鬼莫知。',
      '草船借箭': '雾锁大江迷两岸，借得曹瞒十万矢。',
      '火烧赤壁': '羽扇纶巾，谈笑间，樯橹灰飞烟灭。',
      '借东风': '七星坛上禳风雨，借得天机破曹军。',
      '对酒当歌': '对酒当歌，人生几何？譬如朝露，去日苦多。',
      '倚天绝锋': '青釭倚天出汉阙，乱世挥戈定九州。',
      '挟天子令诸侯': '奉天子以令不臣，天下英雄入吾觳中。',
      '拔矢啖睛': '父精母血不可弃，吞睛猛将震三军！',
      '八百破十万': '合肥城下张文远，八百壮士破江东。',
      '鹰视狼顾': '深谋潜伏待天时，九品中正掌乾坤。',
      '遗计定辽东': '运筹鬼谋郭奉孝，白狼山下定朔北。',
      '红莲业火': '顾曲周郎风姿绝，赤壁烽烟化红莲。',
      '连营燎原': '陆逊书生知兵法，夷陵七百里烽火。',
      '辕门双戟': '大丈夫生于乱世，当带三尺之剑立不世之功！',
      '无双破阵': '人中吕布马中赤兔，方天画戟天下谁敌！',
      '闭月惑心': '一点樱桃启绛唇，两行碎玉喷阳春。',
      '雷公助我': '苍天已死，黄天当立！岁在甲子，天下大吉！',
      '围魏救赵': '批亢捣虚，形格势禁，攻其必救。',
      '借刀杀人': '敌已明，友未定，引友杀敌，不自出力。',
      '以逸待劳': '困敌之势，不以战；损刚益柔。',
      '声东击西': '敌志乱萃，不虞，坤下兑上之象。',
      '金蝉脱壳': '存其形，完其势；友不疑，敌不动。',
      '草木皆兵': '疑中生疑，残兵疑阵，风声鹤唳。',
      '无中生有': '诳也，非诳也，实其所诳也。',
      '趁火打劫': '敌之害大，就势取利，刚决柔也。',
      '擒贼擒王': '摧其坚，夺其魁，以解其体。',
      '空城计': '虚者虚之，疑中生疑，示之以疑。',
      '走为上计': '全师避敌，以退为进，待机而动。'
    };

    if (poemMap[name]) return poemMap[name];
    if (card.type === 'ATTACK') return '临阵摧锋，三军辟易！';
    if (card.type === 'SKILL') return '运筹帷幄之中，决胜千里之外。';
    return '受命于天，帝道威赫。';
  }

  private static hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}
