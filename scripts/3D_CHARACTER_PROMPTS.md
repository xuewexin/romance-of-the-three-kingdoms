# 仿真 3D 写实三国武将模型生图提示词规范 (Photorealistic 3D CG Prompt Standard)

> [!NOTE]
> 本提示词规范严格仿照现有高质量全身 3D 写实武将（如 `sun_ce`、`zhugeliang`、`lu_xun`、`zhou_yu`、`zhen_ji`、`diao_chan`、`ganning`）的渲染质感、八头身写实比例、PBR 材质与体积轮廓光编写。
> 严禁出现 2D 漫画描边、赛璐璐平涂或半身截断。

---

## 一、通用仿真 3D CG 核心母版提示词 (Master 3D Prompt Template)

### 方案 A：单张 16:9 五连动作仿真 3D 精灵图（节省额度，一次出 5 态）
```text
Photorealistic 3D CG game character render sprite sheet in Unreal Engine 5 / Total War: Three Kingdoms / Dynasty Warriors cinematic promotional art style, showing 5 full-body poses (HEAD TO TOE, full armored boots/shoes clearly visible, NOT cropped at knees or waist) of the EXACT SAME Chinese Three Kingdoms warrior [NAME], arranged evenly in one horizontal row from left to right with wide clean separation between poses:
(1) idle combat-ready standing stance,
(2) [ATTACK_POSE],
(3) [DEFEND_POSE],
(4) triumphant heroic victory pose,
(5) defeated wounded kneeling pose.

Character DNA strictly identical across all 5 poses: [CHARACTER_DNA_3D].
Visual quality & rendering style: Hyper-detailed physically-based (PBR) 3D character model, brushed blackened iron and hammered antique gold/bronze lamellar armor with intricate relief carvings, rich woven silk brocade fabric folds with gold-thread embroidery, realistic skin subsurface scattering, lifelike facial features, individual hair strands, dramatic three-point volumetric studio rim lighting, heroic realistic 8-head human proportions. Strictly NO 2D comic outlines, NO cel-shading, NO ink-line illustration, NO flat textures.
Facing & Composition: Strictly FACING RIGHT (three-quarter profile facing rightwards) on a consistent ground baseline. Isolated on a completely flat uniform pure chroma green background #00FF00, zero ground shadows, no floor, no text, no numbers, no borders, no grid lines.
```

### 方案 B：超高精度 3:4 单态全身 3D CG 渲染（顶级画质，匹配 480×640 原画精度）
```text
Photorealistic 3D CG game character render in Unreal Engine 5 / Total War: Three Kingdoms cinematic art style, single full-body standing figure (HEAD TO TOE, full armored boots/shoes visible, NOT cropped at knees or waist) of Chinese Three Kingdoms [NAME] in [SINGLE_POSE_DESC].
Character DNA: [CHARACTER_DNA_3D].
Hyper-detailed PBR materials, realistic skin subsurface scattering, individual hair strands, volumetric 3-point rim lighting, heroic realistic 8-head proportions filling 88% of frame height. Strictly NO 2D outlines, NO cel-shading.
Strictly FACING RIGHT (three-quarter profile facing rightwards). Isolated on a completely flat uniform pure chroma green background #00FF00, zero shadows, no floor, no text. Aspect ratio 3:4.
```

---

## 二、待重绘 / 升级的 18 位武将 3D 专属设定词表 (Character DNA)

### A. 需由 2D 升级为仿真 3D 写实全身的 6 位核心名将
1. **`guanyu` (关羽)** — Tall heroic Han general with noble crimson-red skin tone, long flowing silky black beard, sharp phoenix eyes, sculpted dark emerald silk battle robe draped over blackened iron & hammered gold dragon lamellar armor, taotie beast-face belt buckle, tattered crimson cape, wielding the massive engraved metal Green Dragon Crescent Blade (`青龙偃月刀`), dark iron-plated boots.
2. **`caocao` (曹操)** — Stern charismatic Wei warlord with realistic weathered royal features and neat beard, gilded dark iron imperial coronet, obsidian lacquer & gold dragon lamellar armor, deep crimson-purple silk brocade cloak, ornate bronze-hilted Yitian longsword (`倚天剑`), armored boots.
3. **`liu_bei` (刘备)** — Noble benevolent Han ruler-general with dignified bearded face, jade-trimmed golden imperial coronet, emerald-green & gold dragon-embroidered silk war robe over bronze scale armor, crimson cape, wielding Twin Dragon Swords (`双股雌雄剑`), dark leather & bronze greave boots.
4. **`zhao_yun` (赵云)** — Handsome heroic young Shu general, sculpted silver phoenix helmet with flowing white horsehair plume, crisp white silk brocade surcoat over mirror-polished silver scale lamellar armor, crimson waist sash, ornate silver Longdan spear (`亮银龙胆枪`), silver-greaved armored boots.
5. **`zhang_fei` (张飞)** — Towering burly warrior with fierce wide eyes and wild bristling black beard, heavy blackened iron beast-face armor with bronze studs and crimson tassels, tattered dark cape, wielding the wavy-bladed steel Zhangba Serpent Spear (`丈八蛇矛`), heavy iron war boots.
6. **`lvbu` (吕布)** — Imposing towering unstoppable warrior, iconic twin long crimson pheasant tail feathers (`雉尾翎`) on a sculpted golden coronet, pitch-black and crimson gold beast-face heavy plate armor, billowing dark crimson silk cape, ornate Sky Piercer Fangtian Huaji halberd (`方天画戟`), heavy gilded war boots.

### B. 急需补齐全身 3D 动作的 12 位武将
7. **`ma_chao` (马超)** — Young gallant Xiliang cavalry general, sculpted silver lion-head helmet with white plume, gleaming silver wolf-fur pauldrons over silver-and-white silk lamellar armor, crimson sash, wielding ornate silver Xiliang Cavalry Spear (`西凉银枪`), silver armored riding boots.
8. **`huang_gai` (黄盖)** — Muscular veteran Wu general with weathered sun-bronzed skin and full grizzled beard, crimson cloth headband, scarred bare chest strapped with bronze-studded leather & dark iron shoulder armor, billowing dark red sash, wielding heavy octagonal iron whip (`玄铁鞭`), iron-shod war boots.
9. **`sun_shangxiang` (孙尚香)** — Athletic fiery Wu warrior princess with high topknot and ornate gold hairpin, fitted crimson and dark gold lacquered lamellar battle armor over a flowing red silk war skirt, quiver of feathered arrows on back, wielding carved recurve war bow (`雕弓`), tall red-gold leather boots.
10. **`zhang_jiao` (张角)** — Wild-eyed Yellow Turban Taoist sorcerer with untamed grey-black hair and yellow cloth turban headdress, tattered ochre-gold and charcoal silk Taoist robes adorned with floating weathered yellow paper talismans, wielding gnarled bronze-topped Nine-Section Lightning Staff (`九节杖`), traditional cloth-wrapped boots.
11. **`dian_wei` (典韦)** — Massive muscular bodyguard warrior with fierce scarred face, heavy dark iron sleeveless plate armor exposing muscular arms, bronze beast-face belt, wielding twin heavy dark-steel short halberds (`双铁戟`), heavy iron boots.
12. **`huang_zhong` (黄忠)** — Dignified veteran Shu general with flowing snow-white beard and sharp eagle eyes, antique gold & dark brown heavy lamellar armor with crimson cloak, iron-wood recurve bow slung across shoulder and heavy broadsword (`铁胎弓与大刀`), armored boots.
13. **`jiang_wei` (姜维)** — Refined resolute young Shu commander, silver-crested scholar-general helmet, azure-and-silver lamellar armor with flowing white cloak, wielding ornate silver Tianshui Spear (`天水长枪`), silver greave boots.
14. **`pang_tong` (庞统)** — Eccentric sharp-eyed strategist with dark silk cowl/headwrap, layered charcoal-black and deep violet embroidered scholar robes with bronze trim, holding dark-feathered strategist fan and knotted wooden staff (`羽扇策杖`), dark cloth boots.
15. **`sima_yi` (司马懿)** — Cold calculating Wei grand strategist with sharp hawk-like eyes and neat dark beard, dark iron-trimmed scholar crown, layered obsidian-black and slate-grey silk brocade robes with subtle silver wolf motifs, holding ornate feather fan and imperial sword (`羽扇长剑`), dark silk boots.
16. **`xiahou_dun` (夏侯惇)** — Fierce one-eyed Wei vanguard general with black leather eyepatch over left eye, blackened iron and crimson-laced heavy armor, billowing dark cape, wielding heavy steel cavalry spear and iron mace (`长枪铁鞭`), heavy iron boots.
17. **`xu_huang` (徐晃)** — Stoic heavily-armored Wei general, dark iron helmet with red plume, full blackened steel mountain-pattern lamellar armor with bronze lion pauldrons and crimson cape, wielding massive long-handled Steel Mountain Axe (`开山大斧`), heavy steel boots.
18. **`zhang_liao` (张辽)** — Disciplined formidable Wei general, dark horned iron helmet, steel mountain-pattern armor with grey wolf-fur shoulder cape, wielding heavy crescent-moon polearm halberd (`月牙长刀`), iron-plated war boots.
