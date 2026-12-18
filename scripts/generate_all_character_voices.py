import asyncio
from pathlib import Path
import edge_tts

ROOT = Path(r"e:\Romance of the Three Kingdoms")
VOICES_DIR = ROOT / "public" / "assets" / "audio" / "voices"
VOICES_DIR.mkdir(parents=True, exist_ok=True)

# Voice actors:
# zh-CN-YunjianNeural : deep heroic martial voice (warriors, fierce generals)
# zh-CN-YunyangNeural : dignified authoritative baritone (monarchs, prime ministers)
# zh-CN-YunxiNeural   : crisp agile young/scholarly male (youthful generals, strategists)
# zh-TW-YunJheNeural  : seasoned calm elder/veteran voice
# zh-CN-XiaoxiaoNeural: graceful classical female (Diao Chan, Zhen Ji)
# zh-CN-XiaoyiNeural  : bright spirited young female (Sun Shangxiang)

CHARACTER_SCRIPTS = {
    # === Existing 5 (keep existing .wav for attack/crit/victory/defeat, add select or fill missing) ===
    "guanyu": ("zh-CN-YunjianNeural", "-5%", "-4Hz", {
        "select": "关某在此，纵千军万马，亦如探囊取物！",
        "attack": "看刀！青龙偃月，斩！",
        "crit": "武圣在此，尔等插标卖首之徒，受死！",
        "victory": "大局已定，温酒尚温！",
        "defeat": "大意失守，愧对大哥重托……",
    }),
    "zhugeliang": ("zh-CN-YunyangNeural", "-4%", "+0Hz", {
        "select": "亮虽不才，愿效犬马之劳，鞠躬尽瘁！",
        "attack": "奇门遁甲，天雷破阵！",
        "crit": "借得东风起，万敌化灰烟！",
        "victory": "运筹帷幄之中，决胜千里之外。",
        "defeat": "谋事在人，成事在天，惜哉……",
    }),
    "ganning": ("zh-CN-YunxiNeural", "+6%", "-2Hz", {
        "select": "锦帆百骑在此，今夜去劫曹营！",
        "attack": "听我铜铃响，双刀取敌将！",
        "crit": "百骑劫魏营，杀他个片甲不留！",
        "victory": "痛快！江东水师威震大江！",
        "defeat": "啧，风紧，先行撤退！",
    }),
    "caocao": ("zh-CN-YunyangNeural", "-6%", "-5Hz", {
        "select": "宁教我负天下人，休教天下人负我！",
        "attack": "倚天剑下，莫敢不从！",
        "crit": "对酒当歌，人生几何！踏平敌阵！",
        "victory": "周公吐哺，天下归心！",
        "defeat": "胜败乃兵家常事，撤军重整！",
    }),
    "lvbu": ("zh-CN-YunjianNeural", "+2%", "-6Hz", {
        "select": "马中赤兔，人中吕布，何人敢与一战！",
        "attack": "方天画戟，横扫千军！",
        "crit": "天下无双！给本将碾碎他们！",
        "victory": "还有谁！统统不堪一击！",
        "defeat": "赤兔，今日竟失蹄于此么……",
    }),

    # === 蜀汉 ===
    "liu_bei": ("zh-CN-YunyangNeural", "-3%", "+0Hz", {
        "select": "备虽织席贩履，志在匡扶汉室，安抚苍生！",
        "attack": "双股剑出，诛除国贼！",
        "crit": "汉贼不两立，王业不偏安！杀！",
        "victory": "唯贤是举，得众心者得天下！",
        "defeat": "天不佑汉，令弟兄们受苦了……",
    }),
    "zhao_yun": ("zh-CN-YunxiNeural", "+3%", "-1Hz", {
        "select": "常山赵子龙在此，主公莫惊！",
        "attack": "亮银枪动，破阵摧锋！",
        "crit": "一身是胆，七进七出，无人可挡！",
        "victory": "敌阵已破，末将幸不辱命！",
        "defeat": "力竭暂退，容后再护主公杀出！",
    }),
    "zhang_fei": ("zh-CN-YunjianNeural", "+4%", "-9Hz", {
        "select": "燕人张翼德在此，谁敢与我决一死战！",
        "attack": "喝啊——丈八蛇矛刺！",
        "crit": "当阳桥头一声吼，吓退百万曹兵！",
        "victory": "哈哈哈哈，俺老张杀得痛快！",
        "defeat": "气煞我也，这口恶气岂能忍！",
    }),
    "ma_chao": ("zh-CN-YunjianNeural", "+5%", "-3Hz", {
        "select": "西凉锦马超，誓破曹贼！",
        "attack": "西凉铁骑，长枪直入！",
        "crit": "神威天将军在此，谁敢拦路！",
        "victory": "凉州铁蹄所向，寸草不留！",
        "defeat": "报仇未雪，岂甘退走！",
    }),
    "huang_zhong": ("zh-TW-YunJheNeural", "-6%", "-4Hz", {
        "select": "老夫黄汉升，宝刀未老，百步穿杨！",
        "attack": "看箭！铁胎硬弓拉满月！",
        "crit": "定军山前斩敌将，老当益壮！",
        "victory": "哈哈，谁言老将不能立功！",
        "defeat": "筋骨微倦，且暂歇息……",
    }),
    "pang_tong": ("zh-CN-YunxiNeural", "+0%", "-3Hz", {
        "select": "卧龙凤雏，得一可安天下！",
        "attack": "连环计策，锁死敌营！",
        "crit": "凤雏展翅，烈火焚尽连环舟！",
        "victory": "略施小计，敌军已然土崩瓦解。",
        "defeat": "落凤坡前，竟伏有乱箭……",
    }),
    "jiang_wei": ("zh-CN-YunxiNeural", "+2%", "+1Hz", {
        "select": "天水姜伯约，愿承武侯北伐大志！",
        "attack": "一计未成，再出奇兵！",
        "crit": "九伐中原，枪出如麒麟破军！",
        "victory": "北伐功成一步，岂敢懈怠！",
        "defeat": "臣等正欲死战，陛下何故先降……",
    }),
    "wei_yan": ("zh-CN-YunjianNeural", "+2%", "-7Hz", {
        "select": "若予精兵五千，直取长安！",
        "attack": "谁敢挡我狂骨一刀！",
        "crit": "奇袭子午谷，一刀劈开天门！",
        "victory": "哈哈哈，何人再敢言我反骨！",
        "defeat": "谁敢杀我……呃啊……",
    }),

    # === 曹魏 ===
    "sima_yi": ("zh-CN-YunyangNeural", "-8%", "-6Hz", {
        "select": "鹰视狼顾，能忍乃成天下大谋。",
        "attack": "静以制动，一剑封喉。",
        "crit": "天时地利皆入吾彀，受死吧！",
        "victory": "善败者不亡，终局已归老夫。",
        "defeat": "孔明虽逝，余威犹存，暂退避之。",
    }),
    "xiahou_dun": ("zh-CN-YunjianNeural", "+0%", "-6Hz", {
        "select": "父精母血，不可弃也！随我冲阵！",
        "attack": "独目寒光，铁鞭怒砸！",
        "crit": "拔矢啖睛之勇，岂容尔等嚣张！",
        "victory": "主公托付之重任，已然达成！",
        "defeat": "血战不退，虽败犹荣！",
    }),
    "xiahou_yuan": ("zh-CN-YunjianNeural", "+6%", "-3Hz", {
        "select": "虎步关右，三日五百，六日一千！",
        "attack": "疾风连矢，射穿敌阵！",
        "crit": "兵贵神速，万箭齐发！",
        "victory": "奇袭大获全胜，乘胜追击！",
        "defeat": "定军山失守，悔不听张郃之言……",
    }),
    "zhang_liao": ("zh-CN-YunyangNeural", "+2%", "-2Hz", {
        "select": "张文远在此，八百虎士可破十万敌军！",
        "attack": "冲锋陷阵，斩将夺旗！",
        "crit": "威震逍遥津，直取敌酋！",
        "victory": "东吴小儿，闻吾名尚敢夜啼否！",
        "defeat": "敌众我寡，整阵徐退！",
    }),
    "dian_wei": ("zh-CN-YunjianNeural", "-2%", "-10Hz", {
        "select": "主公在此，古之恶来保驾护航！",
        "attack": "八十斤双铁戟，吃我一劈！",
        "crit": "逐虎过涧之神力，统统退散！",
        "victory": "只要有俺典韦在，休想伤主公分毫！",
        "defeat": "门户虽破，死战不退！",
    }),
    "xu_chu": ("zh-CN-YunjianNeural", "-4%", "-9Hz", {
        "select": "虎痴许仲康，力可倒曳双牛！",
        "attack": "重锤砸下，看你接不接得住！",
        "crit": "裸衣战马超，再来酣战三百合！",
        "victory": "俺保护主公，谁敢靠近一步！",
        "defeat": "打得真痛快，下回再来过！",
    }),
    "guo_jia": ("zh-CN-YunxiNeural", "+0%", "+2Hz", {
        "select": "奉孝略施十胜十败之论，胜负早分。",
        "attack": "奇谋鬼才，算无遗策。",
        "crit": "遗计定辽东，破敌于千里之外！",
        "victory": "兵不血刃而定大局，妙哉。",
        "defeat": "嘉体弱多病，恐不能长伴主公……",
    }),
    "xu_huang": ("zh-TW-YunJheNeural", "-2%", "-5Hz", {
        "select": "徐公明军纪严整，如周亚夫再世！",
        "attack": "开山大斧，稳步推进！",
        "crit": "长驱直入，连破敌营十二座！",
        "victory": "治军严明，方得全胜归来！",
        "defeat": "前军受阻，速退保大营！",
    }),
    "zhen_ji": ("zh-CN-XiaoxiaoNeural", "-4%", "+2Hz", {
        "select": "翩若惊鸿，婉若游龙，甄宓见过诸君。",
        "attack": "素手拨琴弦，清波荡敌氛。",
        "crit": "凌波微步，倾城一击！",
        "victory": "愿乱世早平，四海重享清平。",
        "defeat": "红颜薄命，且自保重……",
    }),

    # === 东吴 ===
    "sun_quan": ("zh-CN-YunyangNeural", "+0%", "-1Hz", {
        "select": "坐断东南战未休，生子当如孙仲谋！",
        "attack": "紫电神剑出鞘，守我江东！",
        "crit": "江东父老在此，岂容北军欺凌！",
        "victory": "长江天险，固若金汤，全军凯旋！",
        "defeat": "暂退江东，另图北上之机。",
    }),
    "zhou_yu": ("zh-CN-YunxiNeural", "+1%", "+1Hz", {
        "select": "羽扇纶巾，谈笑间樯橹灰飞烟灭！",
        "attack": "剑指江面，火船齐发！",
        "crit": "赤壁烈焰漫天，曹军片甲不留！",
        "victory": "曲有误周郎顾，此战大捷！",
        "defeat": "既生瑜，何生亮……苍天不公！",
    }),
    "sun_ce": ("zh-CN-YunjianNeural", "+6%", "+0Hz", {
        "select": "江东小霸王孙伯符在此，谁敢不服！",
        "attack": "霸王双戟，横扫千军！",
        "crit": "荡平江东六郡，唯我小霸王！",
        "victory": "江东基业已定，天下可图！",
        "defeat": "一时大意暗箭所伤，恨煞我也……",
    }),
    "lu_xun": ("zh-CN-YunxiNeural", "+0%", "+2Hz", {
        "select": "书生陆伯言，请为主公执掌帅印。",
        "attack": "火攻计成，连营俱焚！",
        "crit": "猇亭烈火七百里，敌军无所遁形！",
        "victory": "稳守待敌疲敝，一举破之。",
        "defeat": "且收兵回营，勿中敌计。",
    }),
    "taishi_ci": ("zh-CN-YunjianNeural", "+3%", "-3Hz", {
        "select": "大丈夫生于乱世，当带三尺剑立不世之功！",
        "attack": "短戟飞矢，连环出击！",
        "crit": "信义笃烈，一戟穿云破甲！",
        "victory": "不负知遇之恩，大捷而归！",
        "defeat": "所志未遂，奈何死乎……",
    }),
    "lu_meng": ("zh-CN-YunyangNeural", "+0%", "-2Hz", {
        "select": "士别三日，即更刮目相待！",
        "attack": "白衣渡江，奇袭南郡！",
        "crit": "奇兵天降，断敌归路！",
        "victory": "兵不血刃而夺重镇，乃真名将也。",
        "defeat": "筹划疏漏，引兵速退！",
    }),
    "huang_gai": ("zh-TW-YunJheNeural", "+0%", "-6Hz", {
        "select": "老臣黄公覆，虽受杖刑亦不改忠肝义胆！",
        "attack": "铁鞭挥下，碎骨裂甲！",
        "crit": "苦肉火船乘风冲阵，燃尽曹舟！",
        "victory": "赤壁烈火一战，老夫足慰平生！",
        "defeat": "老迈力衰，愧对孙氏三代……",
    }),
    "sun_shangxiang": ("zh-CN-XiaoyiNeural", "+5%", "+3Hz", {
        "select": "弓腰姬孙尚香在此，谁敢小觑女子！",
        "attack": "看箭！连珠飞矢破空去！",
        "crit": "本小姐长弓满月，百发百中！",
        "victory": "哼，叫你们见识东吴女将的厉害！",
        "defeat": "哎呀，今天失手了，快溜！",
    }),

    # === 群雄 ===
    "diao_chan": ("zh-CN-XiaoxiaoNeural", "-2%", "+4Hz", {
        "select": "闭月羞花舞霓裳，小女子见过将军。",
        "attack": "水袖轻拂，暗藏杀机。",
        "crit": "连环计成，董吕反目，一击定局！",
        "victory": "得报司徒大义，死亦无憾。",
        "defeat": "月隐云散，暂避乱兵……",
    }),
    "zhang_jiao": ("zh-TW-YunJheNeural", "-4%", "-5Hz", {
        "select": "贫道张角，奉黄天大义聚众三十六方！",
        "attack": "五斗米法，雷火随行！",
        "crit": "苍天已死，黄天当立！九天引雷！",
        "victory": "岁在甲子，天下大吉！",
        "defeat": "天道难违，贫道无力回天……",
    }),
    "yuan_shao": ("zh-CN-YunyangNeural", "-3%", "-2Hz", {
        "select": "四世三公，十八路诸侯共推吾为盟主！",
        "attack": "河北名门大军，进击！",
        "crit": "思召宝剑出鞘，天下谁敢不从！",
        "victory": "冀州雄师威震四海，果乃名门正统！",
        "defeat": "悔不听田丰沮授之言啊！",
    }),
    "yuan_shu": ("zh-CN-YunyangNeural", "+2%", "-3Hz", {
        "select": "玉玺在握，淮南九江皆吾疆土！",
        "attack": "大胆逆贼，见驾还不下跪！",
        "crit": "受命于天既寿永昌，给我碾碎他们！",
        "victory": "哈哈哈，天下诸侯皆当俯首！",
        "defeat": "可恨……连一碗蜜水都寻不得么……",
    }),
    "gongsun_zan": ("zh-CN-YunjianNeural", "+4%", "-2Hz", {
        "select": "幽州白马义从在此，胡骑闻风丧胆！",
        "attack": "白马银枪，长驱破敌！",
        "crit": "义之所至，生死相随！突击！",
        "victory": "白马义从所向无敌，塞北安宁！",
        "defeat": "易京楼危，难守此关……",
    }),

    # === 敌军精锐与兵卒 ===
    "soldier_yellow_priest": ("zh-TW-YunJheNeural", "+4%", "-2Hz", {
        "attack": "黄天符火，燃尽官军！",
        "crit": "大贤良师法旨在此，受死！",
        "victory": "黄巾必胜，天下大吉！",
        "defeat": "符坛已破，快逃……",
    }),
    "soldier_yellow_turban": ("zh-CN-YunjianNeural", "+3%", "-5Hz", {
        "attack": "苍天已死！冲上去砍！",
        "crit": "喝啊！黄巾铁甲碎石斩！",
        "victory": "官军败退了，弟兄们冲啊！",
        "defeat": "顶不住了，快撤……",
    }),
    "soldier_xiliang": ("zh-CN-YunjianNeural", "+5%", "-7Hz", {
        "attack": "西凉铁骑，踏平敌阵！",
        "crit": "重甲奔袭，碾碎一切！",
        "victory": "长安在望，无人可挡西凉铁蹄！",
        "defeat": "马失前蹄，撤回关内！",
    }),
    "soldier_wu_water": ("zh-CN-YunxiNeural", "+4%", "-2Hz", {
        "attack": "江东水师，跳帮强攻！",
        "crit": "猛火油浇灌，焚毁战船！",
        "victory": "大江之上，唯我水军称雄！",
        "defeat": "船舱进水，快跳江逃生！",
    }),
    "soldier_dongzhuo_guard": ("zh-CN-YunjianNeural", "+0%", "-6Hz", {
        "attack": "陷阵之志，有死无生！",
        "crit": "铁壁破阵，锐不可当！",
        "victory": "陷阵营威名，岂是浪得！",
        "defeat": "宁战死于阵前，绝不退缩！",
    }),
    "hua_xiong": ("zh-CN-YunjianNeural", "-2%", "-9Hz", {
        "attack": "汜水关前，谁敢与吾一战！",
        "crit": "九环大刀劈落，取你性命！",
        "victory": "十八路诸侯，皆土鸡瓦狗耳！",
        "defeat": "酒尚温，竟被此人一刀斩于马下……",
    }),
}


async def gen_one(sem: asyncio.Semaphore, slug: str, state: str, voice: str, rate: str, pitch: str, text: str):
    out_mp3 = VOICES_DIR / f"{slug}_{state}.mp3"
    out_wav = VOICES_DIR / f"{slug}_{state}.wav"
    # Skip if an authentic voice file already exists and is > 10KB
    if (out_mp3.exists() and out_mp3.stat().st_size > 10_000) or (out_wav.exists() and out_wav.stat().st_size > 10_000):
        return "skip"
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text=text, voice=voice, rate=rate, pitch=pitch)
                await comm.save(str(out_mp3))
                return "ok"
            except Exception as e:
                if attempt == 2:
                    print(f"FAIL {slug}_{state}: {e}")
                    return "fail"
                await asyncio.sleep(0.8 * (attempt + 1))


async def main():
    sem = asyncio.Semaphore(6)
    tasks = []
    for slug, (voice, rate, pitch, lines) in CHARACTER_SCRIPTS.items():
        for state, text in lines.items():
            tasks.append(gen_one(sem, slug, state, voice, rate, pitch, text))
    results = await asyncio.gather(*tasks)
    ok = results.count("ok")
    skip = results.count("skip")
    fail = results.count("fail")
    print(f"Voice generation finished: {ok} generated, {skip} kept existing, {fail} failed (total {len(results)})")


if __name__ == "__main__":
    asyncio.run(main())
