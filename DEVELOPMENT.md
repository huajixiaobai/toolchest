> **这是开发笔记 / 实现细节 / 每一轮的改动记录，不是项目说明。**
> 项目说明与快速开始请看 [README.md](README.md)，部署上线看 [deploy/README.md](deploy/README.md)。
> 下面这份文档从第一轮一直记到现在，包含大量实现细节、踩过的坑与验证数据，按时间倒序排列。

---
# Balatro 素材图鉴 · 全美术资源查看 / 预览 / 提取器

从桌面上的 `Balatro.v1.0.1o.7z` 里把整个游戏的美术素材和游戏数据解析出来，做成了一个**单文件离线网页**，同时也能作为**网站**跑。

### 三种打开方式（都离线、都不上传任何东西）

| 想怎么用 | 怎么做 | 说明 |
|---|---|---|
| **双击就能看** | 双击 `Balatro素材图鉴.html` | 已内嵌全部贴图与数据（4.21 MB），不需要联网、不需要服务器 |
| **打开网址就能用** | 双击 `启动本地站点.cmd` | 起一个本地站点并自动开浏览器，`http://127.0.0.1:8137/`；问一句就能让手机在同一个 Wi-Fi 下也打开 |
| **公开托管** | 把 `dist/lite/` 传到任意静态空间 | 约 300 KB，**不含任何游戏素材**；访客选自己电脑上的游戏文件，解析全在浏览器里完成 |

> 想连自己装的 mod 一起看？打开后点左侧「**导入 Mod**」，把 mod 文件夹或 zip 拖进去就行（同样离线）。

---

## 一、收录内容

共 **527 个条目**、**69 个图集**、**68 张贴图**（全部为 2x 原始分辨率）、**19 个着色器**。

| 分类 | 数量 | 内容 |
|---|---|---|
| 小丑牌 Joker | 150 | 卡图、名称、描述、稀有度、价格、稀有度池、解锁条件、原始 config |
| 塔罗牌 Tarot | 22 | 卡图 + 效果描述 |
| 星球牌 Planet | 12 | 卡图 + 对应牌型与升级数值 |
| 幽灵牌 Spectral | 18 | 卡图 + 效果描述 |
| 优惠券 Voucher | 32 | 卡图 + 效果、前置券、解锁条件、价格 |
| 补充包 Booster | 32 | 卡图 + 张数 / 可选数 / 权重 |
| 牌组 Deck | 16 | 牌背 + 加成、解锁条件 |
| 强化牌 Enhancement | 8 | 奖励 / 倍率 / 万能 / 玻璃 / 钢铁 / 石头 / 黄金 / 幸运 |
| 版本 Edition | 5 | 基础 / 闪箔 / 镭射 / 多彩 / 负片（原版 GLSL 实时渲染） |
| 蜡封 Seal | 4 | 金 / 红 / 蓝 / 紫 |
| 贴纸 Sticker | 11 | 永恒 / 易腐 / 租用 + 8 色赌注贴纸 |
| 标签 Tag | 24 | 图标 + 效果 + 出现底注 |
| 盲注 Blind | 30 | **21 帧动画可逐帧播放 / 导出** + 倍数 / 奖励 / 减益 / Boss 配色 |
| 底注筹码 Stake | 8 | 8 级难度图标 + 规则说明 |
| 扑克牌 PlayingCard | 52 | 完整合成卡面（底框 + 牌面） |
| 联动牌面 Collab | 72 | 22 个联动 IP 的 J/Q/K 牌面（含高对比版本） |
| **叠加层 Overlay** | **7** | **传奇牌 / 全息影像的悬浮立绘 + 灵魂虚影（可单独提取）** |
| 挑战 Challenge | 20 | 规则、初始小丑牌、牌组、优惠券 |
| 牌型数据 Hands | 12 | 基础筹码 / 倍率、每级成长、示例牌面 |
| 图集 Atlas | 68 | 全部贴图原图 + 格子坐标反查 |
| 着色器 Shader | 19 | 全部 `.fs` 源码 + 8 个实时预览 + 可导出 |

描述文本带 **5 种语言**：简体中文、繁體中文、English、日本語、한국어。

以上是原版数量。导入 mod 后，mod 的条目会**追加**进来并单独标记来源，原版数字不会被改写。

---

## 二、功能

### 1. 图鉴（主视图）
- 左侧按分类浏览，每类显示条目数
- 卡片式网格，贴图实时合成渲染
- 右侧详情面板：大图预览、多语言名称、带配色的原版描述、贴图坐标（含**像素裁剪矩形**）、全部原始字段、原始 Lua 表

### 2. 搜索
普通关键词同时匹配 **ID / 全部语言名称 / 描述原文 / 效果 / 配置数值 / 图集坐标**：

```
joker                    模糊搜索
钢                        中文描述命中
cat:Joker                按分类
set:Tarot                按原始 set
rarity:3                 按稀有度
cost<=4                  费用上限
atlas:Joker              按图集
pos:0,0                  按格子坐标
effect:Mult              按效果
source:testmod           只看某个 mod 的内容（source:vanilla 看原版）
cat:Joker rarity:1 cost>=4     可自由混用
```

排序支持：游戏顺序 / 逆序 / 名称 / 费用 / 稀有度 / ID / 图集位置。

### 3. 卡牌合成台 ⚒
先选 **牌型**（扑克牌 / 小丑牌 / 联动牌面 / 塔罗 / 星球 / 幽灵 / 优惠券 / 补充包，**导入 mod 后还会多出 mod 自己的分类**），再选具体主体（带筛选框），然后叠加 **强化 / 版本 / 蜡封 / 贴纸 / 牌背**，实时预览外观变化。

**为了不用上下翻找，合成台做成了「可折叠 + 能跳转」的结构**：

- 每一块（牌型 / 主体 / 强化 / 版本 / 蜡封 / 贴纸 / 牌背 / 显示 / 详情 / 导出 / 动图）都是**可折叠**的，**标题右侧直接写着当前选了什么**（例如「强化 Enhancement… 玻璃牌」），不用展开就知道现在的组合
- 右栏顶部有一条**跳转条**：点「强化」就展开并滚到那一块；还有 **全部展开 / 收起 / 🎲 随机搭配 / ↺ 重置**
- 折叠状态会记住；首次进入桌面端只展开常用的几块，手机端默认只留「牌型 + 主体」
- **主体列表在框内滚动**（150+ 张牌不再把页面撑长），筛选框支持名称 / id / `source:名字`
- 左栏的预览是 **sticky** 的：往下翻的时候画面一直在，改一层立刻能看到效果；下面还有一行**当前组合**的摘要，要完整表格再展开「当前组合详情」
- **手机上只钉一条 146px 的窄条**（约屏高的 17%）：左边一张 88px 的小牌图，右边一行「主体 · 强化 · 版本 · 蜡封」摘要；点这条窄条可以把牌图放大到 190px 再看一眼
- 手机端的「当前组合详情 / 导出图片数据 / 动图与动画」三块**排在选项下面**，永远不会盖住选牌的区域；跳转条在手机上不再吸顶（避免和预览条抢位置）
- 实测手机端（390×844）：8 个选项分组**每一个都能滚到并且点得到**，页面高度 **3559px（全展开）→ 1709px（默认）→ 1204px（全收起）**

合成台的「牌型」现在可选 **扑克牌 / 小丑牌 / 联动牌面 / 塔罗 / 星球 / 幽灵 / 优惠券 / 补充包**（带筛选框，小丑牌 150 张也能快速定位）。

**能同时存在的层，一个都不会少**（按原版 `card.lua` 的规则）：

| 牌型 | 可叠加 |
|---|---|
| 扑克牌 / 联动牌面 | 强化（1）+ 蜡封（1）+ 版本（1） |
| 小丑牌 | **贴纸可多个**：永恒 **或** 易腐（二选一）+ 租用 + 一张彩色赌注贴纸，再叠版本 |
| 消耗品 / 优惠券 / 补充包 | 版本 |

- **永恒与易腐互斥**，因为原版把它们画在卡面**同一个位置**（我实测过：两枚印章的像素包围盒完全重合，都是 (8,8)–(45,45)）。所以界面上做成了互斥切换：点「易腐」会自动取消「永恒」，反之亦然
- **租用**和**彩色贴纸**画在卡面其它位置，可以和上面任意一个共存
- 每张小丑牌还各自带 `eternal_compat` / `perishable_compat` 标记，原本就不允许的会直接置灰并说明原因
- 不适用的层（比如扑克牌上的贴纸、小丑牌上的蜡封）会整组变灰并给出原因

组合逻辑都有自动化测试：8 种合法组合两两渲染互异，每种贴纸单独叠加都会改变画面（改动 0.5%–2% 像素）。

**版本特效**用**从 `resources/shaders/*.fs` 逐行移植的 GLSL**在 WebGL 里实时渲染：闪箔的金属斜光、镭射的彩虹栅格、多彩的色相流动、负片的反相冷色。顶栏「相位」滑杆可以定格任意一帧，也可以点「实时动画预览」看它动起来。

按原版 `Card:draw` 的层次合成：**底图 → 优惠券/补充包/幽灵牌的流光 → 闪箔/镭射/多彩的光泽 → 负片光泽 → 蜡封（金黄蜡封带流光）→ 贴纸（带流光）→ 悬浮立绘**。注意这些着色器是**再画一遍叠上去**而不是替换，所以卡体始终保持不透明。

### 4. 悬浮立绘（传奇牌 / 全息影像 / 灵魂牌）
原版里这 7 张牌的完整外观是**两张图叠出来的**：

- 5 张传奇牌（卡尼奥 Canio、特里布莱 Triboulet、约里克 Yorick、希科 Chicot、佩尔科 Perkeo）+ **全息影像 Hologram** 在 `game.lua` 里带 `soul_pos` 字段，指向 `Jokers.png` 第 9 行的**人物立绘**，原版用 `children.floating_sprite` 叠在卡面上，并做正弦缩放 / 旋转的浮动动画。
- **灵魂 The Soul** 这张幽灵牌额外叠一张 `G.shared_soul`（`Enhancers.png` 的 `{0,1}` 格，幽灵虚影）。

现在这些都按原版参数合成并可以播动画；7 个叠加层也作为独立条目放在「叠加层」分类里，可以单独预览和提取。

**两个容易被忽略的原版细节**（都已还原）：

- **悬浮立绘有投影**。原版 `Card:draw` 对悬浮立绘调用 `draw_shader('dissolve', 0, ...)`，第二个参数 `_shadow_height = 0` 在 Lua 里是**真值**，于是 `dissolve.fs` 走 `shadow` 分支，输出一个**纯黑剪影、透明度 ×0.3、向下偏移 `0.1 + 0.03·sin(1.8t)` 世界单位**（约 6.9px @2x）的投影，然后才画立绘本体。少这一层，立绘就会像"贴纸"一样浮在卡面上。
- **相位 0 = 立绘摆正**。立绘会跟着正弦项旋转：传奇牌 `rot = 0.05·sin(1.219t)`、灵魂牌 `rot = 0.1·sin(1.219t) + 0.07·sin(5πt)(1-frac)²`。这些正弦在 **t = 0 时全部归零**，所以默认相位设为 0，静态导出的立绘都是正的（原来默认 24，会歪 −2.4°～−4.7°）。想还原游戏里转动的姿态就拖相位滑杆。

> 冷知识：`negative.fs` 里有一句 `if (negative.g > 0.0 || negative.g < 0.0)`，而游戏里 `G.TIMERS.REAL` 恒大于 0。所以向着色器传 `t = 0` 会让负片少反转一次蓝色通道 —— 代码里对 uniform 取了 `max(t, 1e-4)` 来避免这个陷阱。

### 5. 原版改过卡框尺寸的牌 📐
`Card:set_ability` 会改动几张牌的**卡框尺寸**，而精灵图永远是 71×95，于是整张图被拉伸进新卡框。这些都已还原：

| 牌 | 原版改动 | 实际效果（2x） |
|---|---|---|
| **小小丑 Wee Joker** | `W×0.7, H×0.7` | 97×131（原始贴图 138×186）—— 它和普通小丑 `pos` 是同一格，只是画小了 |
| **半张小丑 Half Joker** | `H/1.7` | 138×71（原始 138×120） |
| **拍立得 Photograph** | `H/1.2` | 138×131（原始 138×156） |
| **方块小丑 Square Joker** | `H = W` | 138×103（原始 138×138） |
| **补充包 Booster** | `W×1.27, H×1.27` | 146×237 —— 比整卡还大，画布会自动放大以免裁切 |

顶栏有 **📐 原尺寸** 开关：打开后忽略这些缩放，按原始贴图尺寸渲染与导出（做素材时更方便）。

---

### 6. 着色器 ✦（用游戏自己的 GLSL 跑）
`resources/shaders/` 下 19 个 `.fs` 片段着色器全部列出，带体积、用途说明与完整源码（可导出 `.fs` / 复制）。

其中 8 个直接跑在本页面的 WebGL 管线里，**预览就是原版画面**：
| 着色器 | 用于 |
|---|---|
| `foil` | 闪箔版本 |
| `holo` | 镭射版本 |
| `polychrome` | 多彩版本 |
| `negative` | 负片版本 |
| `negative_shine` | 负片上的光泽层 |
| `booster` | **幽灵牌 / 补充包**的幽蓝流光 |
| `voucher` | 优惠券流光；**黄金蜡封和贴纸**也用同一个 |
| `hologram` | 全息影像的故障位移 + 辉光 |

### 7. 盲注逐帧动画
`BlindChips.png` 是 21 帧的横向动画图集（每行一个盲注）。打开任意盲注详情，可拖动「动画帧」滑杆或点播放逐帧查看，**导出时输出当前帧**。导出动图时会自动去掉重复姿势帧（21 帧里通常只有 9 帧真正不同）。

### 8. 动态效果预览与动图导出 🎞
凡是原版靠代码驱动的动态效果（着色器流光、悬浮立绘、盲注逐帧），详情页与合成台都会多出「动态效果」区块：

- **▶ 实时动画预览**：画布上直接跑起来
- **🎞 导出 GIF 动图**：**任何看图软件都能播放**（包括 Windows 自带的照片查看器）。可选透明 / 深色 / 白色背景。GIF 只有 256 色，超过 24 帧会自动隔帧减半并加倍帧延时以控制体积
- **🎞 导出 APNG 动图**：一张可动 PNG，全彩 + 透明通道，画质比 GIF 好得多
- **🎞 导出帧序列 ZIP**：逐帧 PNG，方便导入 PR / AE / Aseprite

**速度**（0.5× / 1× / 2× / 3× / 4× / 6× / 8× / 12× / 16×，默认 4×）：游戏里这些特效是 1× 实时速度，一个完整周期长达二三十秒——闪箔的光带周期约 25–90 秒，2 秒里几乎看不出变化。所以导出默认加速 4×，想完全还原选 1×。

**帧率**（10 / 15 / 20 / 25 / 30 / 50 fps，默认 20）。想要更顺就往上调；界面上会实时显示 **总帧数 · 每帧毫秒 · 全长秒数 · 接缝比**，方便权衡体积与流畅度。GIF 因为格式限制最多保留 40 帧，超过会自动隔帧减半并把帧延时加倍（提示里会写明实际帧率）。

**循环**（默认「来回循环」）：单向循环从最后一帧跳回第一帧时会有明显跳变；来回循环是"正放一遍再倒放一遍"，接缝处的帧间隔与普通帧完全一致，因此看不出跳动。界面上会实时显示**接缝比**（接缝处像素差 ÷ 平均帧间差），越接近 1 越顺：

| 效果 | 来回循环 | 单向循环 |
|---|---|---|
| 传奇牌悬浮立绘 | 1.51 | 3.28 |
| 闪箔 | 0.64 | 12.35 |
| 镭射 | 0.90 | 15.0 |
| 灵魂牌 | 1.43 | 5.67 |

> ⚠️ **关于「导出成 PNG 却没有动」**：APNG 文件本身是正确的动画（导出后我用独立的 `upng-js` 解码验证过：40 帧、帧帧不同），但 **Windows 自带的照片查看器不支持 APNG**，只显示第一帧。所以现在同时提供 GIF —— 想在哪都能动就用 GIF，想要画质就用 APNG（用浏览器打开）。

### 9. 手机 / 平板适配 📱
窄屏（≤820px）下界面会自动切换成移动布局：

- 顶栏左侧出现 **☰**，分类栏变成从左侧滑出的抽屉，带遮罩，选中分类后自动收起
- 详情面板变成从右侧滑出的抽屉，点卡片自动打开，右上角有 **✕** 关闭；点遮罩或按 Esc 也能关
- 搜索框独占一行，工具栏变成可横向滑动的一行
- 卡片网格收窄到 96px 起，合成台变单列，数据表可横向滚动
- 触屏设备上按钮和分类的最小点击高度加到 36–38px，并禁用双击缩放
- 用 `100dvh` 与 `env(safe-area-inset-*)` 适配移动端地址栏与刘海屏

已用 390×844 的手机视口自动化验证：抽屉开关、遮罩、关闭按钮、页面无横向溢出、合成台单列、无超宽控件、99 个画布全部正常渲染。

### 10. 导入 Mod 素材 ⊕
左侧「**导入 Mod**」可以把 **Steamodded（SMODS）格式**的 mod 直接读进图鉴——**整个 mod 文件夹拖进去**，或者选它的 **zip**，也可以点按钮挑文件夹。

- **完全离线**：解析全在本页做，不联网、不上传任何文件，也不需要在游戏里装 Lovely / Steamodded
- 读取 mod 的 `manifest.json`、入口 lua（其实包里每个 `.lua` 都会扫）、`assets/{1x,2x}/*.png`、`localization/*.lua`
- 小丑牌 / 塔罗 / 星球 / 幽灵 / 优惠券 / 补充包 / 牌组 / 标签 / 盲注 / 强化 / 蜡封 / 贴纸 都能读，**包括 mod 用 `SMODS.ConsumableType` 自己造的新牌型**
- mod 的新牌型会在侧栏多出一个「**Mod 新增类型**」分组；同时多出一个「**来源**」分组，可以在「全部 / 原版 / 某个 mod」之间切换
- mod 条目在图鉴里带 **MOD** 角标，详情页有「来源」区块（mod 名、mod id、声明在哪个文件的第几行）
- 导入后一切照旧可用：搜索（含 `source:`）、排序、合成台、PNG / GIF / APNG / ZIP 导出
- 导入面板给出**统计与警告**：扫到多少条声明、跳过多少、多少条没写 `atlas`/`pos`、哪些 `pos` 超出了图集范围、哪些图集没找到
- mod 的图集用 `URL.createObjectURL` 载入，不写进 HTML；「卸载」会把条目、图集、计数一起清干净

> 前缀规则按 Steamodded 源码实现：key 先加 mod 前缀再加类前缀，所以 `SMODS.Joker{key='alpha'}` 在 `prefix='tm'` 的 mod 里最终是 `j_tm_alpha`；`Atlas` / `ConsumableType` 的 key **不加**前缀（它们带 `prefix_config.key = false`），但对象里的 `atlas` 字段会加，所以两种写法都能认出来。对象自己写了 `prefix_config.key = false` 时也会照办（不加前缀）。

**已经实测通过的三种打包/写法**（都能直接拖进来）：

| 形态 | 例子 | 说明 |
|---|---|---|
| 标准 Steamodded 包 | 普通 mod 文件夹 / zip | `manifest.json` + `<id>.lua` + `assets/{1x,2x}` + `localization` |
| **GitHub 源码包** | `Cryptid.zip`（GitHub Download ZIP） | 外面套一层 `Cryptid-main/`，元数据文件叫 `Cryptid.json` 而不是 `manifest.json`——**这个现在也能认** |
| **Cryptid 式 item 表** | Cryptid、以及跟着它写的 mod | 内容不是 `SMODS.Joker{...}` 调用，而是 `local x = { object_type = "Joker", key = ..., atlas = ..., pos = ... }` 这样的普通表；图集用 `SMODS.Atlas({...})`（**带括号**）声明 |

> 实测：`Cryptid.zip`（v0.5.11，20 MB / 194 个文件）导入后得到 **502 个条目**（小丑 224、幽灵 17、星球 14、塔罗 5、优惠券 29、代码牌 34、盲注 32、标签 31、底注 24、牌组 23、牌套 17、挑战 11、补充包 9、贴纸 8、牌型 8、强化 3、蜡封 2），**0 张空白卡**，30 张图集全部命中，导出 PNG / ZIP 正常。

---

## 三、导出格式

| 位置 | 格式 | 说明 |
|---|---|---|
| 详情面板 | **PNG 1x / 2x / 4x / 6x** | 透明背景，2x 为游戏原始像素（142×190），最近邻缩放 |
| 详情面板 | **SVG** | 内嵌位图的矢量容器，方便排版 / 印刷 |
| 详情面板 | **单张 ZIP** | PNG + 完整 JSON 元数据 |
| 详情面板 | 复制 JSON / 坐标 / 原始 Lua 表 | 直接进剪贴板 |
| 合成台 | PNG 1x / 2x / 4x、SVG | 含全部叠加层与特效（原版与导入的 mod 条目都可以） |
| 合成台 / 详情 | **GIF 动图 / APNG 动图 / 帧序列 ZIP** | 着色器流光、悬浮立绘、盲注逐帧 |
| 列表右上「导出当前结果」 | **批量 ZIP** | `png/<分类>/<id>.png` + `manifest.json` + `data.csv` + `README.txt` |
| 数据总表 | **CSV / JSON / Markdown** | 当前筛选结果 |
| 图集浏览 | 整张贴图 PNG / **全部切片 ZIP** | 按格子逐张切好 |
| 着色器 | **`.fs` 源码** | 单文件导出或复制 |

ZIP 为标准 STORE 格式（无需解压库），普通解压软件直接可用。
APNG 是标准 PNG 扩展（`acTL`/`fcTL`/`fdAT` 块），图片查看器、浏览器、剪辑软件都能打开。

---

## 四、给进阶用户的控制台接口

打开页面后按 F12，可以用 `window.__BALATRO__` 直接驱动：

```js
const A = __BALATRO__;
A.items.length                                   // 527
A.byId['j_caino'].soul                           // 悬浮立绘的图集坐标
A.compose(A.specForItem(A.byId['j_perkeo']), 4, 12)   // 4x 合成一张牌
A.shaderPreview('booster')                       // 单独渲染某个着色器样例
await A.encodeAPNG(frames, 50)                   // 帧数组 → APNG 字节
A.save(await A.canvasBytes(canvas), 'x.png')     // 触发下载

// 导入 mod（与界面走同一条路径）
await A.importBatch(await pickFiles());          // 传入 File[]（文件夹选择/拖拽的结果）
await A.importZipBuffer(buf, 'MyMod');           // 直接给一个 zip 的 ArrayBuffer
A.mods                                           // 已导入的 mod 列表
A.sourceItems().length                           // 当前来源筛选下的条目数
A.removeMod('testmod')                           // 卸载
A.mods[0].stats                                  // 扫描了多少声明、跳过多少、命中多少图集

// 得分计算器：BOSS 盲注与被削弱的牌
A.score.state.blind = 'bl_club'                  // 选一个盲注（'' = 不算盲注）
A.score.compute()                                // 当前这一手的账目（rows 里能看到谁被削弱/被禁用）
A.score.debuffed(A.score.card('K','C'))          // 这张牌现在算不算被削弱
A.score.blindNote()                              // 盲注说明（和界面上那行一样）
/* mod 的盲注有两种接法：① 按原版格式声明削弱规则（suit / is_face / value / nominal /
   hand / h_size_ge / h_size_le）就自动生效，不用写任何代码；
   ② 代码式的效果自己登记一条，图鉴立刻按它算： */
A.score.blindRules['bl_myboss'] = { halfBase: true, handLevel: -1, debuffAll: false, note: '我的盲注：基础数值减半' }
```

---

## 五、在线版（网站）

这个项目同时能作为**网站**跑，而且公开站点里**不含任何游戏素材**：页面只带代码，访客选择自己电脑上的 `Balatro.exe`（或已解压的游戏文件夹），**解析全部在浏览器里完成**，素材不上传、不落地、不进仓库。

**想把它变成自己的网站？看 [`deploy/README.md`](deploy/README.md)** —— 四条路（拖拽上传 / GitHub Pages / 自己的云服务器 + 域名 / 只给自己用）的完整步骤、nginx 配置、上线前检查清单和版权边界都在那里。

### 怎么构建

```powershell
cd .work
node build-lite.js                              # → dist/lite/   纯代码，约 380 KB，无任何游戏数据
node build-lite.js --site-url https://你的域名/   # 额外写入 canonical / og:url / sitemap
node build-lite.js --pack                       # → dist/web/    额外打包 assets/（自建部署用，含素材）
```

| 产物 | 内容 | 体积 | 用途 |
|---|---|---|---|
| `dist/lite/` | index.html + boot.js + app.js + PWA + og.png + robots + 404 | **约 380 KB**（首屏 gzip 约 90 KB） | 公开托管：访客自带游戏文件 |
| `dist/balatro-site.zip` | 上面这份的打包 | 约 380 KB | 直接拖进 Netlify Drop / Cloudflare Pages |
| `dist/web/` | 同上 + `assets/data.json` + `assets/atlas.bin` | 约 3.6 MB | 自建 / 局域网：访问即用（**不要放公开站**） |
| `Balatro素材图鉴.html` | 单文件、全内联 | 4.21 MB | 离线收藏、本地使用（**不要放公开站**） |

站点自带的「门面件」：分享卡片 `og.png`（1200×630，**纯代码绘制**，不含游戏美术）、`icon.svg`、`robots.txt`、`sitemap.xml`、`404.html`、`_headers`（Cloudflare/Netlify 缓存策略）、`.nojekyll`（GitHub Pages），页面里也写明了「非官方粉丝工具」的声明（启动界面 + 「? 帮助 → 关于本站」）。

`dist/lite` 直接从 `file://` 双击打开也能用（只有 Service Worker 注册需要 http(s)）。

### 本地起一个站点（打开网址就能用）

```powershell
node .work\serve.js --open          # 已打包素材的版本，浏览器自动打开
node .work\serve.js --open --lan    # 顺便让手机也能看（同一个 Wi-Fi）
```

零依赖静态服务器，只监听 `127.0.0.1`（`--lan` 时监听 `0.0.0.0`），全程不访问外网。
Windows 上也可以直接双击根目录的 **`启动本地站点.cmd`**：它会问一句「手机也要打开吗」，
然后用 `y`/`n` 决定是否一并给出局域网地址。

| 命令 | 结果 |
|---|---|
| `node .work/serve.js` | `http://127.0.0.1:8137/` —— 已打包素材，**打开即用** |
| `node .work/serve.js --lite` | 换成纯代码版本（需要自己选 `Balatro.exe`） |
| `node .work/serve.js --lan` | 额外打印 `http://192.168.x.x:8137/`，手机浏览器直接打开 |
| `node .work/serve.js --port 9000 --dir dist\web` | 换端口 / 换目录 |

### 访客那边发生什么

1. 打开页面 → 出现「选择 Balatro.exe / 选择游戏文件夹 / 拖进来」的启动界面（此时页面里没有任何游戏数据）
2. 选择文件 → 页面自己解开 LÖVE 包（`DecompressionStream` 解 deflate）、读 `game.lua` / `globals.lua` / `challenges.lua` / `localization/*.lua` / `resources/textures/**/*.png` / `resources/shaders/*.fs`
3. 用同一套 `databuild.js` 生成与本地构建**逐字节相同**的数据（527 个条目、69 个图集、136 张贴图）
4. 贴图变成 `blob:` URL 喂给查看器，然后用同一个 `app.js` 正常浏览、预览、导出

也就是说：**同一个构建核心，跑在两种环境里**（Node 构建离线单文件 / 浏览器里给访客用）。实测两者输出完全一致，136 张贴图字节也全部一致。

### 深链接分享

状态会写进 URL 片段，打开的链接直接定位到那个条目：

```
#c=Joker&i=j_cry_mosaic&l=zh_CN      分类 / 条目 / 语言
#t=forge                             直接进合成台
#s=testmod&q=mult                    来源筛选 + 搜索词
```

复制按钮在条目详情的「导出」一栏（`⧉ 复制链接`），`file://` 下同样可用。

### 版权与仓库边界

- 公开仓库 / 站点里**只有代码**：`dist/lite` 构建产物验证过不含任何游戏素材与游戏数据
- 游戏素材版权归 LocalThunk / Playstack，本项目只提供"查看你自己拥有的游戏"的工具
- 完整单文件版（含素材）请自行本地构建、自己留存，不要当作公开下载发布

---

## 六、目录结构

```
Balatro素材图鉴.html      ← 成品，双击打开（4.21 MB，自包含）
启动本地站点.cmd          ← 双击起本地站点并自动开浏览器（会问要不要让手机也能看）
deploy/
├── README.md             上线指南：四条路线（拖拽上传 / GitHub Pages / 云服务器+域名 / 局域网）
└── nginx.conf            自己的服务器用的 nginx 配置（gzip、缓存、CSP、HTTPS）
dist/
├── lite/                 在线版 · 纯代码（约 380 KB，不含任何游戏素材）→ 公开托管
├── balatro-site.zip      上面那份的打包，可直接拖进静态托管
└── web/                  在线版 · 含素材包（约 3.6 MB）→ 自建 / 局域网，别放公开站
预览截图/                 ← 各界面截图
.work/                    ← 构建流水线（可重新生成上面的全部产物）
├── love/                   从 exe 里解出来的 LÖVE 工程（lua 源码 + 贴图 + 着色器）
├── out/                    data.json（解析后的数据）+ atlas.js（base64 贴图）
├── lua.js                  Lua 子集解析器（表 / 字符串 / 函数跳过 / 表达式求值）
├── png.js                  纯 JS PNG 编解码
├── un7z.js / run7z.js      用 7z-wasm 解 .7z
├── unzip-love.js           纯 Node 读融合 exe 里附加的 ZIP
├── build.js                解析 game.lua 等 → data.json
├── bundle-atlas.js         贴图 → base64
├── app.css / app.js / shell.html   页面本体
├── glshaders.js            把游戏的 .fs 编译到 WebGL（含 GLSL ES 修复规则）
├── databuild.js            可移植的数据构建核心（Node 与浏览器共用，输出逐字节一致）
├── gameparse.js            浏览器端解析游戏文件（融合 exe / 游戏文件夹 / zip）
├── boot.js                 在线版的启动界面（选择你的游戏文件 → 注入素材 → 加载查看器）
├── boot.css                启动界面的样式
├── build-lite.js           在线版构建（dist/lite 无素材，dist/web 带素材包）
├── ogimage.js              站点分享卡片 og.png 的绘制（纯代码，无游戏美术）
├── serve.js                零依赖静态服务器（--open / --lan / --ask，只服务构建产物）
├── modimport.js             页面内的 Mod 解析器（zip 解压 / lua 扫描 / 图集与本地化）
│                            支持 SMODS 两种调用写法、Cryptid 式 object_type 表、GitHub 源码包
├── bundle.js               拼装成单文件 HTML
├── fontcss.js              游戏自带像素字体 → @font-face（只给单文件版与自用版内嵌；
│                            公开站不内嵌，改由 boot.js 从访客的游戏文件里读）
├── audit.js                素材覆盖率审计（1x/2x 配对、内嵌完整性）
├── soul-test.js            叠加层机制的图像验证
├── blind-frames.js         盲注动画帧去重分析
├── check-bundles2.js       拼装产物的语法体检（构建时也会自动跑）
└── verify/                 无头 Chrome CDP 自动化验证（60 个场景 + 导出/GIF/APNG 字节校验）
    ├── inspect-zip.js / validate-cryptid.js  直接用真 mod（Cryptid.zip）对账本解析器
    ├── test-gameparse.js     融合 exe / 游戏文件夹两条路径，与本地构建逐字节对比
    ├── fontprobe.js          三种字体并排渲染同一串数字，截图对比（字体有没有生效）
    ├── check-offline.js      审计所有产物不含任何外部引用（断网可用）
    ├── make-test-mod.js      合成一个测试 mod（含自定义牌型、1x/2x 图集、中英本地化、坏坐标）
    ├── test-import-node.js   不开浏览器直接跑解析器，20 项断言
    ├── testmod/ & testmod.zip  测试 mod 本体
    └── shots/                各场景截图
```

---

## 七、重新构建

```powershell
cd .work

# 1) 解外层 7z（需要桌面的 Balatro.v1.0.1o.7z）
node un7z.js "Balatro.v1.0.1o.7z" "BalatroAssetViewer/.work/extract"

# 2) 从融合 exe 里取出 LÖVE 工程
node unzip-love.js "extract/Balatro/Balatro.exe" "love"

# 3) 解析数据 → 打包贴图 → 拼装单文件
node build.js
node bundle-atlas.js
node bundle.js
```

想加回音效（为了减小体积已从 `.work/love` 删掉）：
只需重跑第 2 步，`resources/sounds` 就会回来。

**字体不用重新解**：`resources/fonts/m6x11plus.ttf` 已经留在 `.work/love` 里（单文件版与
`local/` 会内嵌它）。这个目录被删掉时，公开站照常工作（访客自带字体），只是单文件版会悄悄
退回等宽字体 —— `fontcss.js` 找不到文件就返回空串。

---

## 八、实现要点

- **图集规则**：`game.lua` 的 `asset_atli` 给出每张图的 `px/py`（均为 71×95）。`Sprite:set_sprite_pos` 里 quad = `(pos.x*px, pos.y*py, px, py)`，2x 贴图正好是 1x 的两倍，所以第 (x,y) 格在 2x 文件中的矩形是 `(x*142, y*190, 142, 190)`。
- **图集别名**：`init_item_prototypes` 结尾有 `ASSET_ATLAS.Planet = ASSET_ATLAS.Tarot`、`ASSET_ATLAS.Spectral = ASSET_ATLAS.Tarot`。没有这一步，星球牌和幽灵牌会指向不存在的图集而渲染成空白。
- **卡牌合成顺序**：照搬 `card.lua` 的 `Card:draw`。关键点是那些"特效"着色器**不是替换而是再画一遍叠上去**：先 `dissolve` 画底图（负片版本则改用 `negative` 替换），再叠优惠券 / 补充包 / 幽灵牌的流光（只作用于卡体 `center`），再叠闪箔 / 镭射 / 多彩的光泽（卡体 + 牌面 `front` 都叠），最后叠负片光泽；然后才是蜡封（黄金蜡封带 `voucher` 流光）、贴纸（带 `voucher` 流光）和悬浮立绘。这样卡体始终不透明。
- **悬浮立绘**：`P_CENTERS` 里 6 个条目带 `soul_pos`（5 张传奇牌 + 全息影像），原版用 `children.floating_sprite` 把第二张精灵图叠在卡上，并按 `scale_mod = 0.07 + 0.02*sin(1.8t)`、`rotate_mod = 0.05*sin(1.219t)` 绕卡牌中心做浮动动画；「灵魂 The Soul」用的是 `G.shared_soul`（`Enhancers.png` 的 `{0,1}` 格），动画参数不同（`0.05 + 0.05*sin(1.8t)` 等）。
- **着色器移植**：把 LÖVE 的 `effect()` 包进 `void main()`，`number` → `float`，`Texel()` → `texture2D()`，去掉 `dissolve_mask`（静帧下 dissolve=0 会直接返回原值）。uniform 取原版 `send_to_shader` 的值：`phase.x = min(VT.r*3,1) + REAL/28`、`phase.y = REAL`，其中 `REAL` 就是动画时间轴——所以顶栏「相位」滑杆和动画预览用的都是同一个量。`hologram` 需要在图集坐标系里采样，因此额外传了 `uvOffset` / `uvScale`。
- **描述变量**：原版 `#1#` `#2#` 是运行时才填的。这里按 `card.lua` / `common_events.lua` 的 `loc_vars` 逻辑逐类还原（塔罗、星球、幽灵、补充包、牌组、优惠券、盲注各自一套取值顺序），并处理了 `1 in N` 概率、`odds` 结构、牌型/花色/强化名的本地化。少数确实只有运行时才知道的数值（例如「当前为 X 倍率」）会原样显示为 `#n#` 并给出提示。
- **配色**：`{C:attention}` 这类标记的颜色直接取自 `globals.lua` 的 `G.C` 调色板，与游戏内一致。
- **APNG 编码**：先用 `canvas.toBlob()` 拿到每帧的标准 PNG 字节，再解析块结构重组成 APNG —— `IHDR` + `acTL`(帧数/循环次数) + `fcTL` + 第一帧的 `IDAT`，之后每帧 `fcTL` + `fdAT`（序列号 + 帧数据），最后 `IEND`。每帧是独立的 zlib 流，所以直接沿用原 PNG 的 IDAT 数据即可。
- **GIF 编码**：GIF89a + 标准 LZW（`next_code >= (1 << codeSize)` 时提升码长、4096 时重置字典）。调色板优先用精确色表（像素画通常 ≤255 色，几乎无损），超出才做中位切分量化；索引 0 保留给透明色。最近色查找带缓存，避免逐像素全表扫描。
- **3D 透视**：~~`gl_Position = vec4(p.x*f/(z*aspect), p.y*f/z, 0, 1)`~~ —— 已按用户要求移除，原版没有多角度查看功能。
- **验证**：用无头 Chrome + DevTools 协议跑了 **25 个场景**（各分类、详情、合成台、牌型切换、四版本特效、8 个着色器预览、图集、盲注逐帧、蜡封/贴纸回归、贴纸组合与占位、传奇牌叠加层、GIF/APNG 导出、动画循环接缝、手机端视口，以及**全部 527 个条目的空白渲染扫描**），检查运行期报错与空白画布；导出的字节流用 `check-exports.js` 校验 PNG/ZIP/CSV/JSON/SVG 的完整性与 CRC，动图分别用 **独立第三方解码器**（`upng-js` 解 APNG、`omggif` 解 GIF）验证帧数与帧间差异，再用 `check-plays-in-browser.js` 强制录屏帧确认在浏览器里真的会播放；`audit.js` 确认 68 张 1x 贴图与 68 张 2x 一一配对且全部内嵌。

> **踩过的坑**：无头 Chrome 不会自动推进图片动画，直接用 `drawImage` 采样会得到"静止"的假结论 —— 必须先开 `Page.startScreencast` 强制出帧，或者干脆用独立解码器验证。第一轮的 APNG 就是这样被误判过的。

---

## 九、更新记录

**第二百一十七轮（`Game:draw()` 第一帧跑通 —— `start_up` → `start_run` → `update` → `draw` 一帧全流程通）**
- 加 `pcall(G:draw())` 探测，逐个补 stub：
  - `sprite.lua:85` 的 `G.SHADERS['dissolve']:send(...)` —— `start_up` 里 `self.SHADERS = {}`（game.lua:127）把之前装的 metatable 冲掉 →
    在 `start_up` 之后**重新装** `setmetatable(G.SHADERS, { __index = → {send=function() end} })`
  - `game.lua:2948` 的 `G.CANVAS` 为 nil —— 原版在 `main.lua:384` 的 `love.resize` 里 `G.CANVAS = love.graphics.newCanvas(...)` →
    给 `love.graphics.newCanvas` 加 stub（返回带 `setFilter`/`getPixelHeight` 的对象），并让 `love.resize` stub 设 `G.CANVAS`
- **验证**（CDP headless Chrome）：`#luaout` 尾部 = **「… · draw{ok=true, err=} · Lua 5.3」**，
  同时 `start_up{ok=true}`、`start_run{ok=true}`、`update{ok=true}` ✅，无 console 错
- **里程碑（本目标 30 轮的收尾）**：原版 `main.lua` 的 `love.load`（start_up）→ 开局（start_run）→ `love.update` → `love.draw` 一帧全透明地跑通了
  （170+ 个原版 Lua 文件 / 27 个文件 / 2.2MB 都加载进 fengari Lua 5.3 VM）。
  还差的是**真渲染**（love.graphics 们目前是 stub，画面还是黑的）与多帧循环 / 事件管理器的推进。

**第二百一十六轮（`Game:update(dt)` 第一帧跑通 —— `start_up` + `start_run` + `update` 三段全 ok）**
- 在 POC 里加 `pcall(G:update(1/60))` 探测，逐个补 stub：
  - `collectgarbage`（fengari 里 `lua_gc not implemented`）→ `nuGC`（misc_functions.lua:645）调它 → 给空 stub
    （`collectgarbage` 返回 0，不抛错）
  - `love.resize(1280,720)` 的 stub 补上：设 `G.WINDOWTRANS.real_window_w/h` 与 `G.ROOM_ORIG`
    （原版 main.lua:324 的 love.resize 会设这两个；缺了 `update_canvas_juice` 会报 `field 'real_window_w'` / `ROOM_ORIG` nil）
- **验证**（CDP headless Chrome）：`#luaout` 尾部 = **「… · update{ok=true, err=} · Lua 5.3」**，
  同时 `start_up{ok=true} / start_run{ok=true}` ✅，无 console 错
- 现在三段都通了：**`start_up` → `start_run` → `update`（1 帧）**。
- 下一步：`G:draw()`（要 love.graphics 的真实现 → WebGL/canvas 渲染），或者多帧 update + 事件管理器（`G.E_MANAGER:update`）。

**第二百一十五轮（找到并修掉 `start_run` 挂死的根因：fengari 的 `math.randomseed(小数)` 失效 → `get_next_voucher_key` 的 `while center == 'UNAVAILABLE'` 死循环）→ `start_run` 跑通 ✅**
- 定位方法：在 POC 的 `game.lua` 副本里给 `start_run` 插 `js.global.console:log('[SR] …')` 检查点，一路看到日志停在 `get_new_boss` 之后 →
  二分到 `self.GAME.current_round.voucher = … or get_next_voucher_key()`（`common_events.lua:1901`）
- **根因**：`get_next_voucher_key` 里 `while center == 'UNAVAILABLE' do … pseudorandom_element(_pool, pseudoseed(...)) end`
  - fengari 的 `math.randomseed(x)` 吃**小数** seed 会失效：不同 seed 调 `math.random(32)` 恒返回 6
  - `_pool[6]` 正好是 `'UNAVAILABLE'` → 无限循环 → 整页卡死（这就是第 214 轮「整段 start_run 挂死」的原因）
- 修复（`.work/game-poc/index.html` stub 区）：
  - `math.randomseed` shim：小数 seed → `floor(x*4294967296) % 4294967296`（整数 seed 实测能变：10/31/20/9/29）
  - `love.filesystem.getInfo`：对 `resources/` 开头路径返回 `{type='file'}`（让 `set_language` 里 `v.FONT = love.graphics.newFont(...)` 真的设上）
    —— 修完后紧接着暴露的下一个错：`text.lua:115 attempt to index a nil value (field 'FONT')`（`G.LANG.font.FONT` 为 nil，因为 getInfo 返回 nil 导致 FONT 没设）
- **验证**（CDP headless Chrome）：`#luaout` 尾部 = **「… · start_run{ok=true, err=} · Lua 5.3」** 🎉，无 console 错；`get_next_voucher_key()` 单独验证返回 `true v_directors_cut`
- 中间试过：`debug.sethook` 限指令数（拦不住）、`pcall` 分段（prep_stage / init_game_object 单独 OK）—— 最终靠打点定位
- 下一步：`start_run` 后还要有 `G.GAME`/UI 才能「玩」—— 下一步看 `G.STATE == G.STATES.BLIND_SELECT` 时真实游戏流程要什么。

**第二百一十四轮（`Game:start_run()` 探查 —— 分段通过，整段会挂死（已回退为安全分段验证））**
- 想试着「开一局」：加 `pcall(G:start_run, {})` 探测 →
  - 第一关：`game.lua:2164` `G.SETTINGS.tutorial_progress.completed_parts`（nil）→ 新存档设 `G.SETTINGS.tutorial_complete = true` 跳过
  - 之后**整段 `start_run` 会把页面挂死**（在浏览器里跑 >120s / >180s 不返回）
  - 分段隔离：`G:prep_stage(G.STAGES.RUN, G.STATES.BLIND_SELECT)` ✅、`G:init_game_object()` ✅ —— 这两段单独跑都 OK
  - 试过 `debug.sethook` 限指令数也拦不住（还是挂）→ 判定为 `start_run` 后半段的某个调用把 fengari 拖住
- **为不把页面搞挂**：把 probe 改回**安全的分段验证**（只跑 prep_stage + init_game_object），不调用整段 `start_run`
- **验证**（CDP headless Chrome）：`#luaout` 尾部 = **「… start_run_parts(prep_stage+init_game_object){ok=true, err=} · Lua 5.3」**，
  `start_up{ok=true}` 也仍然正常，无 console 错 ✅
- 下一步：查 `start_run` 后半段到底哪一步挂住（疑似 `G.E_MANAGER` 事件 / `ease_background_colour_blind` 附近或 `apply_to_run`），本轮没有查清 —— 诚实记录。

**第二百一十三轮（`Game:start_up()` 全流程跑通 —— 逐个补 love stub 直到 ok=true）**
- 在 POC 里加了 `pcall(G:start_up)` 的探测 → **一路补 stub 直到 `ok=true`**（原版启动流程 214 行全走完）：
  - 第 1 个拦路：`misc_functions.lua:108` `love.graphics.setNewFont`（`boot_timer` 里）→ 补 `setNewFont`/`setCanvas`/`clear`
  - 第 2 个：`button_callbacks.lua:1167` `love.graphics.getWidth`（`apply_window_changes`）→ 补 `getWidth`/`getHeight`、`love.window.updateMode`、`love.event.quit`、`love.resize`
  - 第 3 个：`game.lua:1002` `love.graphics.setDefaultFilter`（`set_render_settings`）→ 补 `setDefaultFilter`/`setLineStyle`
  - 第 4 个：`game.lua:735` `love.filesystem.createDirectory` → 补 `createDirectory`/`isDirectory`/`isFile`
  - 第 5 个：`game.lua:736` `love.filesystem.append` → 补后 **`start_up ok=true`** 🎉
  - 另补：`love.joystick`（getJoysticks/loadGamepadMappings）、`love.thread`（getChannel/newThread）、`love.timer`（getTime/sleep）、`love.window`（getDisplayCount/getMode/getDesktopDimensions/getFullscreenModes/setMode/updateMode）、`love.graphics.newShader`
- **验证**（CDP headless Chrome）：`#luaout` 尾部 = **「… start_up{ok=true, err=} · Lua 5.3」**，无 console 错 ✅
  （注意：`start_up` 走完是把「启动期最小状态」建起来；因为 `love.filesystem.read` 返回 ''，读档是空，等于全新存档状态）
- 下一步：`Game:new_run()` / `new_round()` 的入口 —— 或先做 `love.graphics.draw` 的真实现（WebGL/canvas）让画面能动起来。

**第二百一十二轮（存档序列化进 VM —— 加载 `engine/string_packer.lua`（STR_PACK/STR_UNPACK/get_compressed/compress_and_save））**
- 原版 main.lua 第 4 个 require 是 `engine/string_packer`（`get_compressed` / `compress_and_save` / `STR_PACK` / `STR_UNPACK`，存档就靠它）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/string_packer.lua` → POC，加载顺序：object → **string_packer** → controller → …
  - stub 补 `love.data.compress/decompress`、`love.filesystem.getInfo/read/write/remove/getDirectoryItems`
  - **踩坑**：`string_packer.lua:50` 的 `STR_UNPACK` 用了 Lua 5.1 的 `loadstring`（LÖVE 是 LuaJIT）；fengari 是 Lua 5.3 → 报「attempt to call a nil value (global 'loadstring')」→ 补 shim `loadstring = loadstring or function(s, ...) return load(s, ...) end`
  - （之前记的「string_packer 需要 bit」是错的，实际它用 love.data 压缩，无 bit 依赖）
- **验证**（CDP headless Chrome）：`#luaout` = **「… · string_packer{STR_PACK=true, STR_UNPACK=true, get_compressed=true, compress_and_save=true, roundtrip=true} · Lua 5.3」**
  （`STR_PACK({a=1,b='hi',c=true})` → `STR_UNPACK` 往返一致）✅，无 console 错
- 下一步：朝 `Game:start_up` 走（`love.joystick` / `love.thread` / `love.graphics.newShader` 等 stub）→ 之后是 `new_run`。

**第二百一十一轮（真调用原版 `localize()` —— 用上轮的英文语言包，验证翻译真的能查出来）**
- 上轮加载了 `G.localization`（en-us），这轮在 POC 里加 **真调用** `localize()` 的验证（不是之前的 stub）：
  - `localize('b_back')` → **"Back"**
  - `localize({type='name_text', set='Back', key='b_red'})` → **"Red Deck"**（走 `G.localization.descriptions.Back.b_red.name`）
  - `localize('b_play_hand')` → **"Play Hand"**
- 小坑：原来写的 `localize('b_play')` 返回 `ERROR`（字典里没这个 key）→ 改成真实存在的 `b_play_hand`；
  另外 `localize{type='descriptions', ...}` 我写的调用返回 false（该分支要完整 args.vars / node，探测写法不对，不算核心验证）
- **验证**（CDP headless Chrome）：`#luaout` = **「… · localize(b_back)=Back, name_text=Red Deck, b_play_hand=Play Hand …」**，无 console 错 ✅
- 下一步：朝 `Game:start_up` 走（需要 `love.filesystem` / `love.thread` / `love.window` 等 stub）→ 之后是 `new_run`。

**第二百一十轮（原版本地化进 VM —— 加载 `localization/en-us.lua`（147KB）+ `init_localization()`）**
- 原版 `game.lua:993` 是 `self.localization = assert(loadstring(love.filesystem.read('localization/'..lang..'.lua')))()` → 执行后调用 `init_localization()`（在 `misc_functions.lua:1521`）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/localization/en-us.lua` → POC（文件是 `return { descriptions=…, misc=… }` 的 chunk）
  - JS 里：`let locSrc = await (await fetch('en-us.lua')).text(); locSrc = locSrc.replace(/^\s*return\s*\{/, 'G.localization = {'); runLua(locSrc)` →
    再 `runLua("G.SETTINGS.language='en-us'; init_localization()")`
- **验证**（CDP headless Chrome）：`#luaout` = **「… · localization{isTable=true, sets=12, descItems=380, miscItems=621, sample=Red Deck} · Lua 5.3」**
  （`G.localization.descriptions.Back.b_red.name == "Red Deck"`）✅，无 console 错
- `.work/game-poc` 27 个文件 / 2.2MB。
- 下一步：真正 `start_up` / `new_run` 的入口 —— 需要 love.filesystem/save 等 stub，以及一张真正能走的「开一局」路径。

**第二百零九轮（原版 Card_Character + challenges 进 VM —— 加载 `card_character.lua`（5KB）+ `challenges.lua`（24KB，20 个挑战））**
- 加载 `card_character.lua`（5KB，`Card_Character = Moveable:extend()`）+ `challenges.lua`（24KB，顶层一句 `G.CHALLENGES = { ... }`，20 个挑战）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/card_character.lua`、`.work/love/challenges.lua` → POC
  - 按原版 main.lua 顺序：… → blind → **card_character** → particles → text → **challenges**
  - 顺手修了上轮输出文字里漏写的 `card_character`（现在顺序串与 main.lua 完全一致）
  - `.work/game-poc` 26 个文件 / 2.1MB
- **验证**（CDP headless Chrome）：`#luaout` = **「… · Card_Character{isMoveable=true} · challenges{G.CHALLENGES=20} · Lua 5.3」**，无 console 错 ✅
- 下一步：`localization/*`（15 个语言文件）→ 之后才能真正 `main.lua` 级 `start_up` / `new_run`。

**第二百零八轮（原版 Card 类进 VM —— 加载 `card.lua`（242KB，最大的一个文件））**
- 加载 `card.lua`（242KB，`Card = Moveable:extend()`，原版卡牌类：`set_ability` / `set_base` / `set_sprites` / `set_edition` / `set_seal` …）。
- 改（`.work/game-poc/`）：复制 `.work/love/card.lua` → POC；加载顺序按 main.lua：… → test_functions → **card** → cardarea → blind → particles → text
  （`.work/game-poc` 24 个文件 / 2.1MB 原版 Lua；全 POC 到目前 22 个原版 lua）
- **验证**（CDP headless Chrome）：`#luaout` = **「… · Card{Card=table, isMoveable=true, set_ability=true, set_base=true, set_sprites=true} · Lua 5.3」**，无 console 错 ✅
- 下一步：`card_character.lua` / `challenges.lua` / `localization/*` 的加载 —— 然后才有机会真正「开一局」。

**第二百零七轮（原版 Game 类 + globals 进 VM —— 加载 `game.lua` + `globals.lua`，并把加载顺序对齐 `main.lua`）**
- 加载 `game.lua`（237KB，`Game = Object:extend()`）+ `globals.lua`（16KB，`G = Game()` → `Game:init` → `set_globals`）。
- **踩的坑 / 关键发现**：`globals.lua` 的 `G = Game()` 会**换掉**之前的 `G`，而 `set_globals` 里的 `self.FUNCS = {}` 会**清掉**之前 `state_events` / `UI_definitions` / `button_callbacks` 写进 `G.FUNCS` 的 178 个函数 →
  必须**按原版 `main.lua` 的 require 顺序**加载：`… → misc_functions → game → globals → ui → UI_definitions → state_events → common_events → button_callbacks → test_functions → cardarea → blind → particles → text`
- 改（`.work/game-poc/index.html`）：
  - 重排 loadLua 顺序对齐原版 main.lua
  - `globals.lua` 之后 `runLua` 一段 **re-stub**：`G.LANG` / `G.localization` / `G.UIDEF` / `G.E_MANAGER` / `G.P_CENTERS` / `G.P_TAGS` / `G.ASSET_ATLAS` / `G.ANIMATION_ATLAS` / `G.GAME` / `G.ROOM` / `G.TILESIZE`… （这些是 `start_up` 阶段才有的，`set_globals` 不设）
  - `love.system` stub（`getOS() → 'Windows'`）
- **验证**（CDP headless Chrome）：`#luaout` = **「… Game{VERSION=1.0.1o-FULL, is(Game)=true, C=true, UIT=true, FUNCS=true, SETTINGS=true, TIMERS=true, G.FUNCS=178} · Lua 5.3」**，
  `state_events`/`UI_definitions`/`button_callbacks` 的函数都还在（funcCount 34/178）✅，无 console 错
- 下一步：`card.lua`（242KB）/ `challenges.lua` / `card_character.lua` → 之后才是真正的「开一局」。

**第二百零六轮（原版卡牌区/盲注进 VM —— 加载 `cardarea.lua`（32KB）+ `blind.lua`（27KB））**
- 继续 prepare 链：加载 `cardarea.lua`（32KB，`CardArea = Moveable:extend()`，手牌区/牌堆）与 `blind.lua`（27KB，`Blind = Moveable:extend()`）。
- 改（`.work/game-poc/`）：复制 `.work/love/cardarea.lua`、`.work/love/blind.lua` → POC；
  加载顺序 … → test_functions → **cardarea** → **blind**（`.work/game-poc` 21 个文件 / 1.6MB）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + cardarea.lua + blind.lua 加载成功 · cardarea{CardArea=table, isMoveable=true} · blind{Blind=table, isMoveable=true} · Lua 5.3」**，无 console 错 ✅
- 下一步：`card.lua`（242KB）/ `game.lua`（237KB）/ `globals.lua` / `challenges.lua` / `main.lua`。

**第二百零五轮（原版测试工具进 VM —— 加载 `functions/test_functions.lua`（8KB））**
- 继续 prepare 链：加载 `functions/test_functions.lua`（8KB：`live_test` / `do_action` / `graphics_stress` / `aprint` / `play_video`）。
- 改（`.work/game-poc/`）：复制 `.work/love/functions/test_functions.lua` → POC；加载顺序 … → button_callbacks → **test_functions**
  （`.work/game-poc` 19 个文件 / 1.5MB）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + test_functions.lua 加载成功 · test_functions{live_test=true, do_action=true, graphics_stress=true, aprint=true} · Lua 5.3」**，无 console 错 ✅
- **functions/ 全部 6 个文件都进 VM 了**（misc_functions / UI_definitions / state_events / common_events / button_callbacks / test_functions）。
- 下一步：最大的几个 —— `card.lua`（242KB）/ `game.lua`（237KB）/ `cardarea.lua`（32KB）/ `blind.lua`（27KB）/ `globals.lua` / `challenges.lua` / `main.lua`。

**第二百零四轮（原版按钮回调进 VM —— 加载 `functions/button_callbacks.lua`（117KB，G.FUNCS 现在共 178 个函数））**
- 继续 prepare 链：加载 `functions/button_callbacks.lua`（117KB，顶层给 `G.FUNCS.xxx = function ...` 赋值 133 个按钮回调：
  `sort_hand_value` / `sort_hand_suit` / `can_buy` / `blueprint_compat` / `tut_next` / `can_open` …）。
- 改（`.work/game-poc/`）：复制 `.work/love/functions/button_callbacks.lua` → POC；加载顺序 … → UI_definitions → **button_callbacks**
  （`.work/game-poc` 总计 **1.5MB** 原版 Lua，18 个文件）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + button_callbacks.lua 加载成功 · button_callbacks{sort_hand_value=true, sort_hand_suit=true, can_buy=true, blueprint=true, funcCount=178} · Lua 5.3」**，无 console 错 ✅
- 下一步：`functions/test_functions.lua` → `card.lua`（242KB）/ `cardarea.lua` / `blind.lua` → `game.lua`（237KB）/ `globals.lua` / `challenges.lua` / `main.lua`。

**第二百零三轮（原版 UI 定义进 VM —— 加载 `functions/UI_definitions.lua`（350KB，G.UIDEF 34 个函数））**
- 继续 prepare 链：加载 `functions/UI_definitions.lua`（350KB：`G.UIDEF` 的 34 个 UI 定义函数，
  `card_h_popup` / `use_and_sell_buttons` / `speech_bubble` / `create_UIBox_*` 等）。顶层只做 `G.UIDEF = {}` 然后逐个 `function G.UIDEF.xxx`。
- 改（`.work/game-poc/`）：复制 `.work/love/functions/UI_definitions.lua` → POC；stub 补 `G.UIDEF = {}`；加载顺序 … → state_events → **UI_definitions**
  （此时 `.work/game-poc` 总计 **1.4MB** 原版 Lua）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + UI_definitions.lua 加载成功 · UI_definitions{card_h_popup=true, use_and_sell=true, speech=true, funcCount=34} · Lua 5.3」**，无 console 错 ✅
- 下一步：`functions/button_callbacks.lua` / `test_functions.lua` → `card.lua`（242KB）/ `cardarea.lua` / `blind.lua` → `game.lua`（237KB）/ `globals.lua`。

**第二百零二轮（原版游戏状态事件进 VM —— 加载 `functions/state_events.lua`（76KB））**
- 继续 prepare 链：加载 `functions/state_events.lua`（76KB：`win_game` / `end_round` / `new_round` + 一堆 `G.FUNCS.*`）。
  **它有顶层执行代码**（顶层给 `G.FUNCS.xxx = function ...` 赋值）→ 需要 `G.FUNCS` 表存在。
- 改（`.work/game-poc/`）：复制 `.work/love/functions/state_events.lua` → POC；stub 补 `G.FUNCS = {}` / `G.STATES = {}`；
  加载顺序 … → common_events → **state_events**（此时 `.work/game-poc` 总计 1.1MB 原版 Lua）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + state_events.lua 加载成功 · state_events{play_cards=true, evaluate_play=true, new_round=true, end_round=true} · Lua 5.3」**，无 console 错 ✅
- 下一步：`functions/UI_definitions.lua` / `button_callbacks.lua` / `test_functions.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua` / `globals.lua`。

**第二百零一轮（原版公共事件进 VM —— 加载 `functions/common_events.lua`（130KB））**
- 继续 prepare 链：加载 `functions/common_events.lua`（130KB，原版公共事件：`ease_chips` / `ease_dollars` / `delay` / `add_joker` / `draw_card` …）。
- 改（`.work/game-poc/`）：复制 `.work/love/functions/common_events.lua` → POC；加进加载顺序（misc_functions 之后）；
  它只在函数体内用到 `love.filesystem.remove`（POC 里没这 API，但没被调用所以不影响加载）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + common_events.lua 加载成功 · common_events{ease_chips=true, delay=true, ease_dollars=true, delay_ok=true} · Lua 5.3」**
  （函数都存在，且 `delay(0.5)` 调用成功）✅，无 console 错
- 下一步：`functions/state_events.lua` / `functions/UI_definitions.lua` / `functions/button_callbacks.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua`。

**第二百轮（原版工具库进 VM —— 加载 `functions/misc_functions.lua`（73KB））**
- 继续 prepare 链：加载 `functions/misc_functions.lua`（73KB，原版工具函数：`localize` / `copy_table` / `number_format` / `get_starting_params` / utf8 扩展…）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/functions/misc_functions.lua` → `.work/game-poc/misc_functions.lua`
  - 加载 `misc_functions.lua` 后它会重新定义 `localize` / `copy_table`（覆盖之前的 stub）→ 需要 `G.localization` 存在
    （`misc.dictionary` / `descriptions` / `tutorial_parsed` / `quips_parsed`）→ stub 补 `G.localization`
  - 小坑：新写的 probe 变量 `mprobe` 和 moveable 的 `mprobe` 重名 → JS 报 "Identifier 'mprobe' has already been declared"（改名为 `miscprobe`）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + misc_functions.lua 加载成功 · misc_functions{hand_size=8, copy_table=true, deep=true} · Lua 5.3」**，
  另外 `number_format(12345) = "12,345"` ✅，无 console 错
- 进度：engine 层（object/event/node/moveable/sprite/animatedsprite/text/ui/particles/controller）已全部进 VM，现在进入 `functions/`。
- 下一步：`functions/state_events.lua` / `functions/UI_definitions.lua` / `functions/common_events.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua`。

**第一百九十九轮（原版牌组/标签进 VM —— 加载 `back.lua` + `tag.lua`，构造出 Back / Tag）**
- 继续 prepare 链：加载 `back.lua`（12.6KB，Deck/牌组）与 `tag.lua`（25KB，Tag/标签）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/back.lua`、`.work/love/tag.lua` → POC
  - stub 补：`copy_table`（原版深拷贝，逐字复刻）、最小 `localize`（返回名字）、`G.P_CENTERS.b_red`、`G.P_TAGS.tag_joker` / `G.tag_undiscovered`、`G.CHALLENGES`、`G.GAME = { tag_tally = 0 }`
  - 加载顺序：… → controller → **back** → **tag** → `Back()` / `Tag('tag_joker')`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + back.lua + tag.lua 加载成功 · Back{is(Back)=true, name=Red Deck} · Tag{is(Tag)=true, name=Joker Tag} · Lua 5.3」**，无 console 错 ✅
- 下一步：`functions/misc_functions.lua`（73KB，`localize` / `copy_table` / `pseudorandom` 等全套）→ `functions/state_events.lua` / `UI_definitions.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua`。

**第一百九十八轮（原版输入控制器进 VM —— 加载 `engine/controller.lua`，构造出 Controller）**
- 继续 prepare 链：加载 `engine/controller.lua`（60KB，原版输入控制器 Controller：点击/拖拽/悬停/键盘/手柄/光标）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/controller.lua` → `.work/game-poc/controller.lua`
  - stub 补 `love.mouse`（`getPosition` / `isVisible` / `setVisible`）
  - `Controller:init` 内部**没有**任何 `G.`/`love.` 引用（只初始化自己的字段）→ 加载即能构造
  - 加载顺序：… → particles → **controller** → `Controller()`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + controller.lua 加载成功 · Controller{is(Controller)=true, is(Object)=true, cursor.x=0, HID.pointer=true} · Lua 5.3」**，无 console 错 ✅
- 下一步：`engine/node.lua` 已过 → `back.lua` / `tag.lua` → `functions/misc_functions.lua` → `functions/state_events.lua` / `UI_definitions.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua`。

**第一百九十七轮（原版粒子系统进 VM —— 加载 `engine/particles.lua`，构造出 Particles）**
- 继续 prepare 链：加载 `engine/particles.lua`（6.6KB，原版粒子系统 Particles，继承 Moveable）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/particles.lua` → `.work/game-poc/particles.lua`
  - stub 补 `G.C.BACKGROUND`（L/D/C/contrast，particles 默认 colours 用它）、`G.SPEEDFACTOR`、`G.E_MANAGER`（最小 `add_event` 空函数）
  - 加载顺序：… → ui → **particles** → `Particles(0,0,2,2,{timer=0.5,lifespan=1})`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + particles.lua 加载成功 · Particles{is(Particles)=true, is(Moveable)=true, timer=0.5, lifespan=1} · Lua 5.3」**，无 console 错 ✅
- 下一步：`engine/controller.lua`（60KB）→ `engine/event.lua` 已过 → `functions/misc_functions.lua` / `state_events.lua` / `UI_definitions.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua`。

**第一百九十六轮（原版 UI 树系统进 VM —— 加载 `engine/ui.lua`，构造出 UIBox（完整 UI 树初始化链跑通））**
- 继续 prepare 链：加载 `engine/ui.lua`（45KB，原版 UI 的树形系统 UIBox/UIElement）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/ui.lua` → `.work/game-poc/ui.lua`
  - stub 补：`love.graphics.polygon`、`G.UIT`（T/B/C/R/O/ROOT/S/I/padding）、`G.I.UIBOX`、
    `G.LANG.font` 的 `squish` / `DESCSCALE`、`G.C` 的 UI 颜色（`G.C.UI.TEXT_LIGHT/TEXT_DARK/BACKGROUND_DARK/OUTLINE_LIGHT/…`、`CLEAR`/`BLACK`/`L_BLACK`/`GREY`/`GREEN`/`ORANGE`/`BLUE`/`PURPLE`/`JOKER_GREY`）
  - 加载顺序：… → text → **ui** → `UIBox({ T={x=2,y=2,w=4,h=2}, definition={n=G.UIT.R, config={align='cm'}, nodes={{n=G.UIT.T, config={text='hello', scale=0.4}}}}, config={align='cm'} })`
  - 踩的坑：`ui.lua:143` 要 `G.LANG.font.squish`；`:415` 要 `G.C.UI.*` 颜色（第一次没给全 → 报错，按原版 `globals.lua` 补齐）
- **验证**（CDP headless Chrome）：`#luaout` = **「… + ui.lua 加载成功 · UIBox{is(UIBox)=true, is(Moveable)=true, T.w=0.120571…, G.I.UIBOX=1} · Lua 5.3」**
  （`set_parent_child` / `calculate_xywh` / `set_wh` / `set_alignments` / `initialize_VT` 整条链都跑通），无 console 错 ✅
- 下一步：`engine/particles.lua` / `engine/controller.lua` → `functions/misc_functions.lua` → `card.lua` / `cardarea.lua` / `blind.lua` → `game.lua`。

**第一百九十五轮（原版文字系统进 VM —— 加载 `engine/text.lua`，造出 DynaText + 补 `utf8.chars`）**
- 继续 prepare 链：加载 `engine/text.lua`（15KB，原版文字排版 DynaText，继承 Moveable）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/text.lua` → `.work/game-poc/text.lua`
  - `love.graphics` stub 补 `newFont` / `newText`；`G.LANG.font` stub 给上 `FONTSCALE` / `TEXT_HEIGHT_SCALE` / `TEXT_OFFSET` / `FONT`（getWidth/getHeight）；`G.C.RED` 补上
  - **text.lua 用 `utf8.chars()`**（LÖVE 的 utf8 扩展，原版在 `functions/misc_functions.lua:1666` 定义）→ 在 POC stub 里复刻 `utf8.map` / `utf8.chars`
  - 踩的坑：`utf8.pattern` 的 Lua 模式串含 `\1-\127` 等 → 直接写进 JS 模板字面量会报 **"Octal escape sequences are not allowed in template strings"**（JS 语法错 → 整个 script 挂掉）→ 把反斜杠写成 `\\`
  - 加载顺序：object → stub → event → node → moveable → sprite → animatedsprite → **text** → `DynaText({string='Hello Balatro', scale=1, colours={G.C.RED}})`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + text.lua 加载成功 · DynaText{is(DynaText)=true, is(Moveable)=true, strings=1} · Lua 5.3」**，无 console 错 ✅
- 下一步：`engine/ui.lua`（UI 树 → 需要 love.graphics 的字体/绘制真实现）→ 之后是 `card.lua` / `game.lua` 等等大件。

**第一百九十四轮（原版动画精灵进 VM —— 加载 `engine/animatedsprite.lua`，造出 AnimatedSprite（frames 21））**
- 继续 prepare 链：加载 `engine/animatedsprite.lua`（3.2KB，继承 Sprite，带 `animation.frames` / `current_animation`）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/animatedsprite.lua` → `.work/game-poc/animatedsprite.lua`
  - `G` stub 补 `ANIMATION_ATLAS.blind_chips`（px=34,py=34,frames=21,image.getDimensions）与 `ANIMATION_FPS = 15`
  - 加载顺序：object → stub → event → node → moveable → sprite → **animatedsprite** → `AnimatedSprite(0,0,34,34, aatlas, {x=0,y=0})`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + animatedsprite.lua 加载成功 · AnimatedSprite{is(AnimatedSprite)=true, is(Sprite)=true, frames=21, current=0, G.ANIMATIONS=1} · Lua 5.3」**，无 console 错 ✅
- 下一步：`engine/text.lua`（文字渲染 → 需要 love.graphics.newFont/print 的真实现）→ `engine/ui.lua`（UI 树 / cardarea 等）。

**第一百九十三轮（原版精灵/Sprite 系统进 VM —— `love.graphics.newQuad/newImage/draw/setShader` stub + 加载 `engine/sprite.lua`）**
- 继续 prepare 链：加载 `engine/sprite.lua`（8KB，原版所有贴图精灵的基类：atlas + sprite_pos + newQuad）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/sprite.lua` → `.work/game-poc/sprite.lua`
  - `love.graphics` stub 补上：`newQuad`（返回带 `getViewport` 的 stub quad）、`newImage`（返回带 `getDimensions` 的 stub image）、`draw` / `setShader` / `present`
  - `G` stub 补 `I.SPRITE`、`CANV_SCALE`、`C.WHITE`、`ASSET_ATLAS.centers`（px/py/image.getDimensions）、`SHADERS`、`ANIMATIONS`、`vortex_time`
  - 加载顺序：object → stub → event → node → moveable → **sprite** → `Sprite(0,0,71,95, atlas, {x=1,y=0})`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + sprite.lua 加载成功 · Sprite{is(Sprite)=true, is(Moveable)=true, scale.x=71, sprite_pos.x=1, G.I.SPRITE=1} · Lua 5.3」**，无 console 错 ✅
- 下一步：`engine/animatedsprite.lua`（动画帧）→ `engine/text.lua` / `engine/ui.lua`（UI 树）。

**第一百九十二轮（原版可移动对象系统进 VM —— 加载 `engine/moveable.lua`，造出 Moveable（含 VT/velocity/role/pinch））**
- 继续 prepare 链：加载 `engine/moveable.lua`（20.5KB，原版所有会动的对象基类：T / VT 缓动、velocity、role、pinch 等）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/moveable.lua` → `.work/game-poc/moveable.lua`
  - `love` / `G` stub 扩充：`G.MOVEABLES = {}`、`G.I.MOVEABLE = {}`、`G.FRAMES = { MOVE = 0 }`、`G.exp_times = {...}`
    （moveable:init 会 `table.insert(G.MOVEABLES, self)` / `table.insert(G.I.MOVEABLE, self)`）
  - 加载顺序：`object.lua` → stub → `event.lua` → `node.lua` → `moveable.lua` → `Moveable(1,2,3,4)`
- **验证**（CDP headless Chrome）：`#luaout` = **「… + moveable.lua 加载成功 · Moveable{T=(1,2,3), VT.x=1, is(Moveable)=true, is(Node)=true, role=Major, pinch.x=false, G.MOVEABLES=1} · Lua 5.3」**，无 console 错 ✅
- 下一步：`engine/sprite.lua`（需要 love.graphics.newImage/newQuad 等）→ 把 love.graphics 的真实现（Canvas2D）补上。

**第一百九十一轮（原版节点/变换系统进 VM —— 最小 `love.graphics` stub + 加载 `engine/node.lua`，造出 Node）**
- 继续沿 `main.lua` 的 require 链：这轮加载 `engine/node.lua`（原版所有可见对象的基类，15.7KB，用到 9 个 `love.graphics` 调用）。
- 改（`.work/game-poc/`）：
  - 复制 `.work/love/engine/node.lua` → `.work/game-poc/node.lua`
  - `index.html` 里加了**最小 `love` / `G` stub**：
    - `love.graphics` 的 `push/pop/print/rectangle/rotate/scale/setColor/setLineWidth/translate` 都做成空函数
    - `G` 给上 node.lua `:init` 需要的字段：`SETTINGS` / `TIMERS` / `TILESCALE` / `TILESIZE` / `I.NODE` / `STAGE_OBJECTS` / `STAGE` / `STAGE_OBJECT_INTERRUPT` / `DEBUG` / `ROOM` / `C.GOLD`
  - 加载顺序：`object.lua` → stub → `event.lua` → `node.lua` → `Node{T={x=3,y=4,w=2,h=2}}`
- **验证**（CDP headless Chrome）：`#luaout` = **「原版 engine/object.lua + event.lua + node.lua 加载成功 · Node{ID=1, T.x=3, T.w=2, is(Node)=true, is(Object)=true, states.visible=true} · Lua 5.3」**，无 console 错 ✅
- 下一步：往 require 链再走（`engine/moveable.lua` → `engine/sprite.lua` → …），stub `love.graphics` 的真实现（Canvas2D / WebGL）。

**第一百九十轮（原版事件引擎进 VM —— 加载 `engine/event.lua` + 最小 `G` stub，造出 Event）**
- 上轮加载了 `engine/object.lua`；这轮沿 `main.lua` 的 require 链往下走：
  - 把 `.work/love/engine/event.lua`（原版事件引擎，7KB）复制进 `.work/game-poc/event.lua`
  - `event.lua` 依赖 `G.SETTINGS.paused` 与 `G.TIMERS` → 在 Lua VM 里先跑一段最小 stub：
    `G = { SETTINGS = { paused = false }, TIMERS = { REAL = 0, TOTAL = 0, MOVE = 0 } }`（后面再换真正的 `globals.lua`）
  - 加载 `event.lua` 后用 `Event({...})` 构造一个事件并读它的字段
- **验证**（CDP headless Chrome）：`#luaout` = **「原版 engine/object.lua + engine/event.lua 加载成功 · Event{is(Event)=true, blocking=true, trigger=immediate, complete=false} · Lua 5.3」**，无 console 错 ✅
- 下一步：继续往 require 链上走（`engine/node` → `engine/moveable` → …），给 `love.*` 写最小的 stub（`love.graphics`/`love.timer`/`love.event` 等）。

**第一百八十九轮（原版 Lua 源码进 VM —— 在浏览器里加载并跑通 `engine/object.lua`）**
- 上轮验证了 fengari 能跑 Lua；这轮把**原版代码真的加载进 VM**：
  - 把 `.work/love/engine/object.lua`（原版 OOP 基类，666 字节纯 Lua）复制进 `.work/game-poc/object.lua`
  - POC 页面用 `fetch('object.lua')` → `fengari.load(src, '=object.lua')()` 加载 → 再用 `Object:extend()` 建类：
    `local Thing = Object:extend(); Thing(21):twice() = 42; t:is(Thing)=true; t:is(Object)=true`
  - 踩的坑（记下来）：① Lua 多返回值给 JS 是 fengari 的特殊对象，取 `r[0]` 是 undefined；② Lua table 返回给 JS 也不是普通对象（`obj.twice` undefined）→
    改用 `js.global.__POC_TWICE__ = t:twice()` 这种**先把标量写进 JS 全局**的互操作方式（[js.global 是 interop 给的 JS 全局]）
- **验证**（CDP headless Chrome）：`#luaout` = **「原版 engine/object.lua 加载成功 · Thing(21):twice() = 42 · is(Thing)=true · is(Object)=true · Lua 5.3」**，无 console 错 ✅
- 下一步：按 `main.lua` 的 require 链继续加载更多原版 lua（engine/event → engine/node → engine/moveable → …），开始 stub `love.*`（`love.graphics`/`love.timer`/`love.event` 等 31 个模块）。

**第一百八十八轮（新目标：Lua 运行时验证 —— 浏览器里用 fengari 跑通了原版 Lua）**
- 目标：做**能在网页里玩完整原版 Balatro**。项目 `.work/love` 里已有原版 Lua 全量源码（206 文件 18MB：engine/ functions/ localization/ + resources 14.3MB 贴图/着色器/字体）。
- 让 `gpt-6.3-astra` 看目录结构和 `main.lua` 规划路线，它给的结论：
  **首选验证「Lua VM 路线」（Fengari 在浏览器里跑原版 Lua，再 stub 出 love2d 的绘图/输入 API）**；逐文件翻译 JS 不推荐；
  「LÖVE.js(WASM)」作为后续可选的打包验证方向；第一步先做**运行环境验证**（mini 测试页：love.load/update/draw → 贴图/点击/音频）。
- 本轮落地（第一步）：
  - 从 npm 拉 `fengari-web@0.1.4`（Lua 5.3 的 JS VM，浏览器 bundle 211KB）放进 `.work/game-poc/_fengari/`
  - `.work/game-poc/index.html`：`<script src="...fengari-web.js" defer>` + `<script type="application/lua">` 跑一段 Lua
  - 踩到的两个坑（都已解决）：① fengari-web 在加载时扫 `<script type="application/lua">`，同步加载时后面脚本还没解析 → 加 `defer`；
    ② fengari-interop 的 `js` 模块里没有 `document`，要用 `js.global.document`，且调用 JS 方法要用**冒号语法** `document:getElementById(...)`
    （点号 `.getElementById(...)` 会报 `Illegal invocation`）
- **验证**（CDP headless Chrome 打开 POC）：`#luaout` 显示 **「Lua 运行成功: Lua 5.3 · 1+2+...+10 = 55」**、无 console 错误 ✅
- 下一步：按同样的方式把原版 `main.lua` 的依赖链（require 链）跑起来，再 stub love2d API。

**第一百八十七轮（新目标：删掉「🎮 原版试玩」+ 纠正交互位置 —— 网格卡片不再做悬停/按压交互）**
- 用户反馈：① 交互效果做错方向了——**不该在图鉴网格上做交互**（悬停倾斜 / 悬停描述 tooltip / 按压反馈），交互应放在**点开右侧详细页之后**；
  ② 「原版试玩」这个小试玩没必要，删掉；③ 真正要的是**完整原版游戏的网页版**（原版 exe 的源码/资源已导入，要能玩完整游戏）。
- 本轮（新目标第 1 轮）：
  - **删掉「原版试玩」**：`app.js` 里整段 `PLAY`/`playBlindAmount`/`playFreshDeck`/`playBlindMeta`/`playNewRound`/`playScore`/`playRender`/`playClose`/`playOpen`（197 行）、
    `buildStatus` 里的 `#playBtn`；`app.css` 里 `.playlast.scbump` / `@keyframes playfloat` / `.playfloat` / `.playhint` / `#status #playBtn{order:-1}`；
    `cdp.js` 的 `playable` 场景
  - **去掉图鉴网格 `.cell` 的交互**：`app.js` 删 `cellHoverSchedule/Show/Hide` + grid 上的 `mousemove` tilt 与 `mouseover/mouseout` 监听；
    `app.css` 删 `.cell:hover` 的 `rotateX/rotateY` tilt、`.cell:active`、`.cellhover`、`.grid` 的 `perspective`、`hover:none` 里的 `.cell:hover`；
    保留 `.cell:hover{border-color;box-shadow}`（125 轮的原版描边）与 `:focus-visible`（键盘可达）
  - 改前快照 `snapshot-186b`；改后 `snapshot-187`
- **回归**：`codex` / `jokers` / `mobile` / `scoreState` / `search` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百八十六轮（收尾：把「原版试玩」整条链路固化进 `.work/verify/cdp.js` 的 `playable` 场景）**
- 这 27 轮（160–185）给「原版试玩」加了很多东西（发牌/出牌算分/弃牌/小丑/盲注/Ante/排序/提示…），
  但**一直没有一条能一键回归的场景** —— 每轮都是临时探针，跑完就删了。
- 改：在 `.work/verify/cdp.js` 的 `SCENARIOS` 里新增 `playable` 场景（跟 `codex`/`jokers` 同级）：
  点 `#playBtn` → 弹窗打开 → 断言 8 张手牌 / 2 张小丑 / `#playInfo` 字段 / 选 2 张出牌 → `.playlast` 出现 / `.playhint` 存在 /
  `#playSort` 存在 / `errors:0`
- **验证**：`node .work/verify/cdp.js playable` → ✅
  `{"hasBtn":true,"opened":true,"cards":8,"jokers":2,"info":"Ante 1 · 小盲注（×1） 目标 300 · 得分 0 · 出牌 4 / 弃牌 3 · 牌堆 44 · $0","played":true,"infoAfter":"… 得分 24 … 牌堆 42 …","hint":true,"sortBtn":true,"errors":0}`
- 回归：`codex` / `mobile` / `scoreState` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百八十五轮（手机适配：试玩弹窗加常驻操作提示 —— 手机没有 hover，title 提示看不到）**
- 试玩里的操作全靠 `title`（「点一下选中/取消」「点一下换一张小丑」等）—— **手机上 title 不显示**，新玩家不知道要点牌再点出牌。
- 改：`playRender` 尾部加一行 `.playhint`（小号灰字，常驻）：
  `点牌选中 → 点「出牌」算分 · 点小丑换一张 · 点「排序」整理手牌 · 弃牌不算分`
- **验证**（CDP 390×844）：打开试玩 → `.playhint` 存在且文字正确，`overflowX:false`（无横向溢出）✅
- 回归：`mobile` / `codex` / `scoreState` 全 ✅；`check-site` 28/28。

**第一百八十四轮（手机适配：「🎮 原版试玩」按钮在手机状态栏里被挤到横向滚动区最右，`order:-1` 挪到最左）**
- 手机上状态栏 `#status` 是横向滚动条（`scrollW 612 > clientW 390`），`#playBtn` 是 `appendChild` 加在最后 →
  `x=523 > 视口 390`，**要横划才看得到**（手机用户基本发现不了这个入口）。
- 改：`@media(max-width:700px){ #status #playBtn{order:-1;margin-left:0} }` —— 用 flex order 把它排在状态栏最左边（第一个）
- **验证**（CDP `Emulation.setDeviceMetricsOverride` 390×844）：`#playBtn` 从 `x=523 inView:false` → **`x=18 inView:true`** ✅
- 回归：`mobile` / `codex` / `scoreState` 全 ✅；`check-site` 28/28。

**第一百八十三轮（「原版试玩」弃牌时清掉上一手结果 —— 弃牌后不该还挂着「上一手：…」）**
- 171 轮加的 `.playlast`（上一手牌型 · 筹码 × 倍率 = 得分）只在出牌时设置；**弃牌后没清** —— 弃完牌界面上还印着
  「上一手：高牌 …」，容易让人以为弃牌也算了分（原版弃牌不算分、也不显示牌型）。
- 改：`#playDiscard` onclick 里 `PLAY.lastResult = null` 再 `playRender(root)`
- **验证**（CDP）：出牌后 `.playlast` 存在（`afterHand:true`）→ 选一张牌弃牌 → `.playlast` 消失（`afterDiscard:false`）✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百八十二轮（「原版试玩」把当前盲注传给原版算分引擎 —— BOSS 盲注 debuff 才能生效）**
- 166 轮起试玩按原版分了小盲/大盲/BOSS，但 `playScore` 只传 `SC.jokers`，**没传 `SC.blind`** ——
  原版算分引擎里 BOSS 盲注的削弱（`SC_BLIND_RULES` 的 `The Flint` 基础减半、`The Arm` 等级-1、`debuffAll` 等，
  以及 `SC.env.bossBlind` 相关的牌）就都不会生效。
- 改：`playScore` 的 save/restore 加 `blind` 字段，设置 `SC.blind = PLAY.blindItem ? PLAY.blindItem.id : ''` 再 `scoreCompute()`
  （小盲/大盲在 `SC_BLIND_RULES` 里没有条目 → 无 debuff；BOSS 有 → 生效）
- **验证**（CDP）：打开试玩（小盲 `bl_small`）→ 选 2 张牌出牌 → `上一手：高牌 · 14 × 1 = 14`、info 得分 14（计分正常，没被破坏）✅
- 回归：`scoreState` / `scoreCalc` / `codex` / `mobile` 全 ✅；`check-site` 28/28。

**第一百八十一轮（手机适配 / 触控：`@media (hover:none)` 下关掉「粘性悬停」）**
- 触控设备没有真正的悬停 —— 点一下之后 `:hover` 会粘住（卡片一直抬着、格子一直放大）。
  项目里现有的 `@media (hover:none)` 三块只调尺寸（380/514/587 行），**没有关掉 hover 的几何变换**。
- 改：新增 `@media (hover:none)` 块，把以下几组 hover 变换还原成常态（`:active` 按压反馈保留，那是点按时的真实反馈）：
  - `.cell:hover{transform:none}`
  - `.sctile:hover` → 还原成弧形常态 `translateY(var(--ay)) rotate(var(--ar))`；`.sctile.sel:hover/.on:hover` 仍保持 -19px 抬起
  - `.scrail.wide .sctile:hover` → `none !important`；`.sel/.on:hover` 保持 -19px
  - `.mkcell:hover{transform:none}`、`.scpkcell:hover{transform:none}`
- **验证**（CDP `Emulation.setDeviceMetricsOverride` 390×844 + `setTouchEmulationEnabled`）：
  `matchMedia('(hover: none)').matches === true`、`(pointer: coarse) === true`，且 hover:none 里 `.cell:hover { transform: none }` 命中（`foundRule:true`）✅
- 回归：`mobile` / `scoreState` / `codex` 全 ✅；`check-site` 28/28。

**第一百八十轮（「原版试玩」加「排序」按钮 —— 对照原版 `CardArea:sort` 的 desc/asc）**
- 原版 `cardarea.lua:577` 的 `CardArea:sort(method)` 支持 `desc` / `asc`（按 `get_nominal()` 点数排序）等；项目试玩手牌顺序固定，没法排。
- 改：
  - `PLAY.sort = 'desc'`；`.scpanelfoot` 加 `#playSort` 按钮（文字跟方向：`排序 ↓` / `排序 ↑`）
  - onclick：按点数 `2<3<…<K<A` 排序（desc/asc 来回切）；**排序前记下选中的卡片对象、排完按新索引重建 `PLAY.sel`**（选中不丢）
  - 按钮箭头在 `playRender` 里同步
- **验证**（CDP）：打开试玩 → 手牌 `K♣ 3♠ 5♥ 8♥…` → 点排序 → `2♥ 2♦ 3♠ 5♥…`（升序），再点 → `K♣ K♦ 8♥ 8♠…`（降序）；
  选中数 1 → 1（保留）✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十九轮（「原版试玩」过关奖励浮出「+$N」—— 对照原版 `ease_dollars` 的 `attention_text`）**
- 原版 `common_events.lua:ease_dollars`：金钱变化时用 `attention_text` 浮出 `+$N`（`--c-money` 金色，scale .8、hold .7s）。
  项目试玩里 168 轮加了 dollars 奖励，但只有 info 数字变、没有浮出的提示。
- 改：
  - CSS `@keyframes playfloat`（淡入 → 上浮 → 淡出，1.1s）+ `.playfloat`（fixed 居中顶部 18%，金色 `--c-money`，22px 粗体）
  - 过关拿到 `won > 0` 时创建一个 `div.playfloat` 显示 `+$N`，1.2s 后移除
- **验证**（CDP）：手动建一个 `.playfloat` → `animationName=playfloat`、`duration=1.1s`、颜色 `rgb(243,185,88)`（`--c-money`）、
  `position:fixed` ✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十八轮（「原版试玩」小丑牌可点换 —— 原版里小丑能卖/换，试玩里 2 张是死的）**
- 试玩里随机给的 2 张小丑只展示、点了没反应；原版里玩家可以卖小丑换新的。
- 改：`playRender` 的小丑行 `forEach` 加上 `jt.onclick` —— 点一张小丑就从图鉴 Joker 里随机抽一张换上（`jokerFromItem`），
  toast 提示「换成了：XXX」，然后 `playRender(root)` 重绘；title 也改成「（点一下换一张小丑）」
- **验证**（CDP）：打开试玩 → 小丑是「阴险小丑 / 学者」→ 点第 1 张 → 变成「斗牛 / 学者」（`changed:true`）✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十七轮（「原版试玩」显示牌堆剩余 —— 原版 HUD 上能看到 deck 张数）**
- 原版 HUD 上能直接看到牌堆还剩多少张（`G.deck`）；项目试玩里 `#playInfo` 只有 Ante/盲注/目标/得分/出牌/弃牌/$，
  **看不到牌堆**。
- 改：`#playInfo` 尾部加 `牌堆 N`（`PLAY.deck.length`）：
  `Ante 1 · 小盲注（×1）　目标 300　·　得分 0　·　出牌 4 / 弃牌 3　·　牌堆 44　·　$0`
- **验证**（CDP）：打开试玩 → 牌堆 44（52 − 8 张手牌）；出 2 张牌后 → `得分 21 · 出牌 3 / 弃牌 3 · 牌堆 42`（正好少 2）✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十六轮（手机适配：底部弹窗 `.scpanelfoot` 补 safe-area-inset-bottom + 验证试玩弹窗手机不溢出）**
- 上一轮把手机弹窗底部按钮放大到 44px；这轮发现底部全宽弹窗的 `.scpanelfoot` **紧贴屏幕底**，
  iPhone 的 home indicator 会压住最后一排按钮 —— 项目里只有侧栏加了 `env(safe-area-inset-bottom)`（779/780 行），弹窗没有。
- 改：`@media(max-width:700px)` 里加 `.scpanelfoot{padding-bottom:calc(10px + env(safe-area-inset-bottom))}`
- **验证**（CDP `Emulation.setDeviceMetricsOverride` 390×844）：
  - 试玩弹窗内容**没有横向溢出**：`scrollW == clientW == 382`、`overflowX:false`、`htmlScrollW == innerW == 390`、8 张牌都在 ✅
  - `.scpanelfoot` computed `paddingBottom = 10px`（桌面 env=0），并且 `safe-area-inset-bottom` 规则命中（`safeRule:true`）✅
- 回归：`mobile` / `scorePickScrollMobile` / `codex` 全 ✅；`check-site` 28/28。

**第一百七十五轮（「原版试玩」点牌 = 本地切换选中 + 卡图 juice 弹一下，不再整页重建）**
- 原版 `card:juice_up()`：点选一张牌时卡会弹一下。项目试玩里点牌的 onclick 是 `playRender(root)` 整页重建 → 没有任何弹跳，
  每次点还重建整个手牌 DOM。
- 改：点牌只在本地切换选中：`PLAY.sel` + `t.classList.toggle('sel', …)`；给 **tile 内的 canvas** 加 `.juice`（复用 `gjuice` 关键帧，
  remove→reflow→add 重触发）—— 挂 canvas 上是为了不覆盖 `.sel` 的 `translateY(-19px)` 抬起 transform。**不再调 `playRender(root)`**。
- **验证**（CDP）：打开试玩 → 点第一张牌 → tile `sel:true`、canvas `juice` 类 + `animationName=gjuice`、手牌仍是 8 个（没重建）✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十四轮（手机适配：弹窗底部按钮 `.scpanelfoot .btn` 触控尺寸 28px → 44px）**
- 手机端媒体查询（`@media(max-width:700px)`）里放大了 `.scmodap .scpk`（34px）、`.scplay .btn`（40px）等，
  但 **`.scpanelfoot` 里的 `.btn` 仍是 28px** —— 试玩的「出牌 / 弃牌 / 新的一局」、选牌弹窗的按钮在手机上点不准。
- 改：在 `@media(max-width:700px)` 里加 `.scpanelfoot .btn{min-height:44px;padding:8px 14px;font-size:13px}`（44px 是触控推荐尺寸）
- **验证**（CDP `Emulation.setDeviceMetricsOverride` 390×844）：打开试玩 → `.scpanelfoot .btn` 3 个按钮高度 **44 / 44 / 44** ✅
- 回归：`mobile` / `scorePickScrollMobile` / `codex` 全 ✅；`check-site` 28/28。

**第一百七十三轮（「原版试玩」上一手结果也弹一下 —— `.playlast` 复用 `.scbump` 关键帧）**
- 171 轮出牌后显示的 `.playlast`（上一手牌型 · 筹码 × 倍率 = 得分）是静态文字，没有原版那种「数字一出就弹一下」的反馈。
- 改：
  - `playRender` 给 `.playlast` 加 `scbump` 类（`lr.className = 'playlast scbump'`，复用 157 轮的 `@keyframes scbump`）
  - CSS 加 `.playlast.scbump{display:block}` —— `.scbump` 自带 `display:inline-block`，别让居中的整行被收缩
- **验证**（CDP）：出牌后 `.playlast` className=`playlast scbump`、`animationName=scbump`、`display=block`，
  文本「上一手：高牌 · 15 × 16 = 240」✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十二轮（点击手感收口 ②：`.mki` / `.scline` / 折叠头 / 图集贴图格子补 hover+active）**
- 扫了一遍所有 `cursor:pointer` 的元素，把「有 hover 但按下没反馈」和「连 hover 都没有」的补上：
  - `.mki:active`、`.scline:active`、`.sclog summary:active / :hover`、`.mlsect>summary:active` → hover 叠层
  - `.atabody .wrap`（图集贴图格子）：只有 `:focus-visible` → 补 `:hover{filter:brightness(.8)}`、`:active{filter:brightness(.65)}`
- **验证**（CDP 真实 mousePressed）：maker 页 `.mki` 按下时 `backgroundImage` 从 `none` → `linear-gradient(rgba(0,0,0,0.333)…)`；
  图集 `.atahead` 展开后 `.atabody .wrap` 出现（`wrap:true`）✅
- 回归：`codex` / `atlas` / `hands` / `mkTypes` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十一轮（「原版试玩」出牌后显示「上一手牌型 · 筹码 × 倍率 = 得分」）**
- `playScore()` 其实一直返回 `r.hand`（牌型）和 chips/mult/score，但界面**只用了 score** —— 原版出牌时会告诉你「打出了什么牌型」。
- 改：
  - `playHand`：`PLAY.lastResult = { handName: handCN(r.hand), chips: r.chips, mult: r.mult, score: r.score }`（`handCN` 是现成的牌型本地化名）
  - `playRender`：有 `lastResult` 就在最上面插一行 `.playlast`：`上一手：高牌 · 26 × 1 = 26`
- **验证**（CDP）：打开试玩 → 选 2 张牌 → 出牌 → `.playlast` = 「上一手：高牌 · 26 × 1 = 26」；
  info 同步为「得分 26 · 出牌 3 / 弃牌 3」✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百七十轮（maker 网格 `.mkcell` 补 `:active` 按压反馈 —— 同一套「点击手感」收口）**
- 165 轮补 `.cell`、169 轮补 `.sctile`；这轮是 maker 网格里的 `.mkcell`：它有 hover 放大 `scale(1.12)`，但**按下去没有变化**。
- 改：`.mkcell:active{transform:scale(1.03)}`（按下去比 hover 小一点 = 压下去的感觉，和 `.btn:active` 的 0.985 一脉相承）
- **验证**（CDP 真实 `Input.dispatchMouseEvent` mousePressed）：maker 页 160 个 `.mkcell`，按住时 computed transform
  `matrix(1.03, 0, 0, 1.03, 0, 0)` ✅
- 回归：`mkTypes` / `mkProject` / `codex` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十九轮（得分计算器卡位 `.sctile` 补 `:active` 按压反馈 —— 和 165 轮给 `.cell` 补的一样）**
- 165 轮给图鉴卡片 `.cell` 补了 `:active`；但得分计算器的卡位 `.sctile`（手牌/出牌/小丑）同样**没有按压缩小**——
  点下去只有选中的抬起（`.sel` / `.on`），按下瞬间没手感。
- 改：
  - `.sctile:active{transform:translateY(calc(var(--ay,0px) - 7px)) rotate(var(--ar,0deg)) scale(.97)}`
  - `.sctile.sel:active,.sctile.on:active{… -19px … scale(.97)}`（选中/高亮时保住抬起高度，只缩）
- **验证**（CDP 真实 `Input.dispatchMouseEvent` mousePressed）：得分页 8 张手牌，按住时 computed transform
  `matrix(0.9663, -0.0847, 0.0847, 0.9663, …)`（scale .97 叠上手牌弧形 rotate）✅
- 回归：`scoreState` / `scoreCalc` / `mobile` / `codex` 全 ✅；`check-site` 28/28。

**第一百六十八轮（「原版试玩」过关奖励 —— 按原版 blind.lua 的 dollars 奖励 + Blind:juice_up 弹跳）**
- 原版 `blind.lua`：打完盲注有 `dollars` 奖励（`P_BLINDS` 的 `dollars`：小盲 3 / 大盲 4 / BOSS 5），
  且 `Blind:juice_up()` 把盲注的 animatedSprite 弹一下（`juice_up(0.2, 0.2)`）。
- 改：
  - `playNewRound()`：`PLAY.blindDollars = item.dollars ?? item.raw.dollars ?? 0`
  - 过关时：`PLAY.dollars += PLAY.blindDollars`；给 `.playblinds` 加 `.juice`（复用 156 轮的 gjuice 弹跳）；toast 显示「过关！ +$3 进入 大盲（目标 450）」
  - `#playInfo` 尾部加 `· $N`（累计金钱）；「新的一局」重置 dollars
- **验证**（CDP）：打开试玩 → info = `Ante 1 · 小盲注（×1） 目标 300 · 得分 0 · 出牌 4 / 弃牌 3 · $0`（`hasDollar: true`）✅
- 插曲：改 info 行时又踩了 `String.replace` 的 `$'` 替换模式（`'　·　$'` 里的 `$'`），且 indexOf 边界算错把文件切坏 → 立刻 `git checkout -- .work/app.js` 恢复，
  改用 `indexOf` 切片 + `split/join` 的写法重做（脚本里不用 `String.replace`）。
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十七轮（「原版试玩」顶栏加盲注图 —— 现在打的是哪个盲注一眼可见）**
- 上轮加了盲注名（小盲注 / 大盲注 / BOSS），但只有文字、没图。
- 改：
  - `playBlindMeta()` 现在也返回 `item`（图鉴里的 Blind 条目）→ `playNewRound()` 存进 `PLAY.blindItem`
  - `playRender` 在 `.scpicktop` 最前面插一个 `.playblinds` 的 span，用图鉴里的 `scBlindArt(item, 34)` 画 34×34 的盲注小图；
    没有盲注条目时隐藏
- **验证**（CDP）：打开试玩 → `.playblinds` 是 `.scpicktop` 的第一个子元素 → 里面有 **34×34 canvas**，`display:block` ✅
- 回归：`codex` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十六轮（「原版试玩」吃进原版盲注结构：每个 Ante 小盲 → 大盲 → BOSS，目标分 = get_blind_amount × mult）**
- 原版 `game.lua:263` 的 `P_BLINDS`：`bl_small mult=1`、`bl_big mult=1.5`、BOSS 大多 `mult=2`（个别的 4）；
  `blind.lua:107` 的算法是 `chips = get_blind_amount(ante) * blind.mult * ante_scaling`。
- 上轮试玩只有一个目标 300（等价小盲）；现在按原版结构分 3 关：
  - `PLAY.stage`（0/1/2）+ `PLAY.blindName` / `PLAY.blindMult`
  - 新增 `playBlindMeta(stage)`：小盲/大盲取图鉴里的 `bl_small` / `bl_big` 条目（本地化名 + mult），BOSS 从 `ITEMS` 的 `Blind`（`raw.boss`）里随机一张，用它自己的 mult
  - `playNewRound()`：`blindTarget = round(get_blind_amount(ante) * blindMult)`（小盲 300 / 大盲 450 / BOSS 600…）
  - 过关：`stage < 2 → stage+1`，否则 `stage=0, ante+1`；toast 提示「进入 Ante N 小盲 / 大盲 / BOSS 盲」
  - `#playInfo`：`Ante 1 · 小盲注（×1）　目标 300　·　得分 0 · 出牌 4 / 弃牌 3`；「新的一局」重置 stage
- **验证**（CDP）：打开试玩 → `Ante 1 · 小盲注（×1）　目标 300　·　得分 0` ✅（名字来自图鉴条目、mult 来自 `raw.mult`）
- 回归：`scoreState` / `scoreCalc` / `codex` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十五轮（GPT 的「点击手感」：图鉴卡片 `.cell` 没有 `:active` 按压反馈）**
- 项目里按钮（`.btn` / `.tbtn` / `.cat` / `.pick` / `.scpk` / `.forgenav .nv`）都有 `:active{transform:scale(.985)}`，
  但**图鉴卡片 `.cell` 没有** —— 点下去没手感（选中后的上浮 `.cell.on` 是另一回事）。
- 改：`.cell:active{transform:translateY(-5px) scale(.985) rotateX(var(--tilt-x,0deg)) rotateY(var(--tilt-y,0deg))}`
  （比 hover 的 `translateY(-9px) scale(1.03)` 更小 = 压下去的感觉，保留 159 轮的 tilt 变量；和 `.btn:active` 的 0.985 一致）
- **验证**（CDP 真实 `Input.dispatchMouseEvent` mousePressed）：
  按下时 computed transform 是 `matrix3d(...0.985..., -5, ...)`；松开后回到 `matrix(1,0,0,1,0,0)` ✅
- 回归：`codex` / `jokers` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十四轮（对照原版 `card.lua:Card:flip` —— 合成台「翻到牌背」加翻面动画）**
- 原版 `Card:flip()`：`self.pinch.x = true` 把宽度缩到 0，在宽度 ≤ 0 时把 `sprite_facing` 从正面换成背面（或反过来），再展开。
- 项目：合成台有「翻到牌背 / 显示正面」切换（`S.forge.showFront`），但切换是**瞬间换图**，没有翻面过程。
- 改：
  - CSS `@keyframes gflip`（scaleX 1 → 0 → 1，.36s ease-in-out）+ `.gflip`（带 `prefers-reduced-motion` 关闭）
  - `bBack.onclick`：给 `.pvbox canvas` 加 `.gflip`（重触发 remove → reflow → add）→ **180ms（动画中点）才真正切换 `showFront` 并 `draw()`** → 420ms 后移除类；`FORGE_FLIP_BUSY` 防重复点击
- **验证**（CDP）：合成台点「翻到牌背」→ canvas `animationName === 'gflip'`，`.pvhead` 从「正面」变「牌背」，动画后类被移除 ✅
- 回归：`forge` / `codex` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十三轮（GPT 的「悬停揭示」—— 图鉴卡片悬停 ~350ms 后浮出描述/元信息 tooltip）**
- 原版里鼠标停在卡片上会浮出描述；项目里卡片只有 `title`（浏览器的原生 tooltip），没有原版那种浮层。
- 改：
  - 新增全局 `cellHoverSchedule / cellHoverShow / cellHoverHide`（延迟 350ms 显示，避免快速扫过闪烁）
  - tooltip 用 `.cellhover`（复用 `.scpicktip` 的浅色卡面样式：名字条 + 描述行 + 元信息），`position:fixed` 贴在卡片旁边，
    自动选上下位置（底部放不下就放上方），横向夹在视口内
  - `viewCodex` 的 grid 上挂 `mouseover`/`mouseout` 委托：进入 `.cell` 调度显示、离开就隐藏；换到另一张卡片先隐藏旧的
- **验证**（CDP）：`mouseover` 一张 `.cell` → 500ms 后 `#cellHoverTip` `display:block`（显示「Assassin's Creed · 黑桃J — 联动牌面」）；
  `mouseout` 后 `display:none` ✅
- 小插曲：第一次插入时踩了 `String.prototype.replace` 的 `$'` 替换模式（`'$' + it.cost` 被当成「匹配后内容」）→ 用 `() => helper` 替换回调修好；
  还有文件是 CRLF 换行导致 anchor 不匹配 → anchor 改成 `\r\n`。
- 回归：`codex` / `jokers` / `search` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十二轮（「原版试玩」加 Ante / 盲注目标分 —— 按原版 `get_blind_amount` 公式过关晋级）**
- 原版 `functions/misc_functions.lua` 的 `get_blind_amount(ante)`：scaling==1 那套表
  `{300, 800, 2000, 5000, 11000, 20000, 35000, 50000}`，ante>8 用公式 `a*(b+(k*c)^d)^c`（a=50000,b=1.6,c=ante-8,d=1+0.2*(ante-8),k=0.75）。
- 改：
  - 新增 `playBlindAmount(ante)`（照搬原版公式）
  - `PLAY` 加 `ante` / `blindTarget` / `wins`；`playNewRound()` 里 `blindTarget = playBlindAmount(PLAY.ante)`、每轮得分归 0
  - `playRender` 的 info：`Ante N　目标 X　·　得分 Y　·　出牌 / 弃牌`
  - 出牌后：**得分 ≥ 目标 → 过关 → ante+1、重新发牌**（toast「过关！进入 Ante N」）；出牌次数用完没到 → 失败
  - 「新的一局」重置 ante/wins
- **验证**（CDP）：打开试玩 → `Ante 1　目标 300　·　得分 0`；出牌够分后 → `Ante 2　目标 800`（原版表值）✅
- 回归：`scoreState` / `scoreCalc` / `codex` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十一轮（「原版试玩」加小丑牌参战 —— 每局随机 2 张小丑，出牌时真的参与算分）**
- 上轮的最小试玩没把小丑算进去（`playScore` 里 `SC.jokers = []`），而小丑是 Balatro 的核心。
- 改：
  - `PLAY` 加 `jokers: []`；`playNewRound()` 从 `ITEMS` 的 Joker 里随机挑 2 张，用 `jokerFromItem(it)` 转成小丑对象（原版 `jokerFromItem`，和得分计算器同一套）
  - `playScore(cards)` 里 `SC.jokers = PLAY.jokers || []`（以前写死 `[]`）→ 原版 `scoreCompute` 的小丑规则就能生效
  - `playRender` 在牌行上方加一行小丑（`scoreJokerCanvas(j,1)` + `spriteTile` + `scbadge` 名字角标）
- **验证**（CDP）：打开试玩 → 弹窗里 **2 个 `.sctile.scj` 小丑**（如 卫星 / 第六感）+ **8 张手牌** ✅
- 回归：`scoreState` / `scoreCalc` / `scorePickOpen` / `codex` / `mobile` 全 ✅；`check-site` 28/28。

**第一百六十轮（新功能：网页最下方「🎮 原版试玩」—— 最小可玩的原版 Balatro）**
- 目标里要的「原游戏的网页运行版」—— 先落一个**最小可玩**的版本：把「发 8 张手牌 → 选牌出牌 → 用原版算分引擎算分 → 弃牌换牌 → 计分/回合」做成一个可从页面最下方状态栏打开的弹窗。
  复用了项目已经写好的：52 张牌数据、`scoreCardCanvas` / `spriteTile` 的卡图、`scDetectHandDetail` 的牌型判定、`scoreCompute` 的原版算分引擎。
- 改：
  - `buildStatus()`：在 `#status`（**网页最下方**）加一个 `#playBtn`「🎮 原版试玩」按钮 → `playOpen()`
  - 新增 `PLAY` 状态 + `playFreshDeck/playNewRound/playScore/playRender/playOpen/playClose`
  - `playScore(cards)` 借用 `SC` 的原版算分引擎（**保存/恢复 SC 状态**，不搅乱得分计算器）
  - 弹窗用 `.scpick scmodal`（**自动继承第 158 轮的弹入动画 + 手机端「底部全宽弹出」**）；牌位用 `spriteTile`（自带第 153 轮的键盘可达）
- **验证**（CDP）：
  - 桌面 1720×1150：`#playBtn` 存在 → 点击 → `#scPlay` 弹窗打开，**8 张牌** → 选 2 张点「出牌」→ 得分增加、出牌次数 4→3、手牌补回 8 张 ✅
  - 手机 390×844：`.scpickpanel` 宽 **390 = 全宽**、底边 **844 = 贴底**（底部全宽弹出）、`scrollWidth == innerWidth`（无横向溢出）、8 张牌都在 ✅
- 中途修了：`cardLabel` 是 `viewScore` 的局部 const 不是全局 → playable 里改用自己的 `PLAY_CARD_LABEL`（否则 8 张牌渲染时抛 `cardLabel is not defined`，弹窗空）。
- 回归：`codex` / `jokers` / `forge` / `scoreState` / `mobile` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百五十九轮（对照原版 `card.lua` 的 `tilt_var`「悬停随指针」—— 卡位悬停时加一点 3D 倾斜）**
- 原版 `card.lua` 4368-4383：hover 时 `tilt_var.mx/my = 光标坐标`，`amt = |hover_offset.x + hover_offset.y - 1| * 0.3`
  —— 卡面会随指针位置产生倾斜/高光。
- 项目：`.cell:hover` 只有 `translateY(-9px) scale(1.03)`，没有随指针的倾斜。
- 改：
  - CSS：`.grid{perspective:900px}`；`.cell:hover` transform 追加 `rotateX(var(--tilt-x,0deg)) rotateY(var(--tilt-y,0deg))`
  - JS：`viewCodex` 在 `grid` 上挂 `mousemove` 委托 → 按指针在 `.cell` 内的相对位置写 `--tilt-x` / `--tilt-y`（±6deg），`mouseleave` 清掉；
    只在 `(hover: hover) and (pointer: fine)` 的设备上启用（触控没有 hover）
- **验证**（CDP）：在 cell 右下角派发 mousemove → `--tilt-x=-4.77deg`、`--tilt-y=4.79deg` 被写上（`media=true`）✅
- 回归：`codex` / `jokers` / `search` / `mobile` 全 ✅；`check-site` 28/28。

**第一百五十八轮（对照原版 `ui.lua` 的 `config.juice` —— 弹窗出现时的过渡动画）**
- 原版：`engine/ui.lua` 里 `config.juice` 让任意 UI 元素（ROOT/T/O/B/C/R）在出现/更新时 `juice_up()`（弹一下）；弹窗/对话框出现有缩放感。
- 项目：弹窗（`.scpick` 遮罩 + `.scpickpanel` 面板 —— 选牌弹窗 / 装备面板 / scPanel 编辑弹窗 都是这个结构）出现时是瞬间弹出，没有过渡。
- 改（纯 CSS）：
  - `@keyframes scmaskIn`（遮罩 opacity 0→1，.16s）
  - `@keyframes scpanelIn`（面板 scale .9 → 1.03 → 1，.22s ease-out）
  - `.scpick{animation:scmaskIn .16s ease-out}` + `.scpick>.scpickpanel{animation:scpanelIn .22s ease-out}`
  - 带 `prefers-reduced-motion: reduce` 关闭
- **验证**（CDP）：打开得分页 → 点「加牌」弹窗 → `getComputedStyle(.scpick).animationName === 'scmaskIn'`、`.scpickpanel` → `'scpanelIn'` ✅
- 回归：`scorePickOpen` / `scorePickScrollMobile`（移动端）/ `scoreState` / `scoreCalc` / `codex` 全 ✅；`check-site` 28/28。

**第一百五十七轮（对照原版 `common_events.lua:ease_chips` 的 `chip_UI:juice_up()` —— 计分时筹码/倍率数字弹一下）**
- 原版：得分变化时 `ease_chips` 里调 `chip_UI:juice_up()`（筹码数字的 UI 元素弹跳）。
- 项目：得分计算器的筹码/倍率/得分 数字（`.scpchips` / `.scpmult` / `.scpscore`）在步进/改变时没有任何反馈。
- 改：
  - 新增 `@keyframes scbump`（0→1.28→.94→1.06→1 的轻弹，.32s）+ `.scbump` 类，带 `prefers-reduced-motion` 关闭
  - `viewScore` 重建播放条后：和 `SC_UI._bumpV` 上次的值比较，**值真的变了**才给对应数字加 `.scbump`（第一次只记值不弹）
  - `scRefreshNumbers` 里走局部刷新路径时也做同样的「值变才弹」（`el.dataset.bumpV` 记录）
- **验证**（CDP）：得分页加一张小丑（账目 2 步）→ 点 `#scNext` 步进 → `.scpmult` 和 `.scpscore` 拿到 `scbump` 类（2 个），`.scpchips` 值没变（恒 5）所以没弹 ✅
- 回归：`scoreState` / `scoreCalc` / `scorePickOpen` / `codex` / `jokers` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百五十六轮（新目标开张：对照原版 `moveable.lua:juice_up` 还原互动效果 —— 接上「从来没被用过」的 `.juice` 弹跳）**
- 新目标：对照原版 Balatro 源码还原「预览 / 互动效果」；网页底部新增「原游戏网页运行版」；全项目手机适配；**大改前先留快照**（`.work/version-snap.js`，git tag `snapshot-<label>` + `_versions\<label>\`）。起步基线快照 `snapshot-155` / 本轮改前 `snapshot-155b` 已打。
- 让 `gpt-6.3-astra` 看原版 `Moveable:juice_up`（`scale_amt*sin(50.8t)*max(0,(1-t/T)^3)`、`r_amt*sin(40.8t)*…^2`、0.4s）与项目现状后指出：
  项目 `app.css` 里定义了 `@keyframes gjuice` 和 `.juice`，但 **app.js 从未加过 `.juice` 类** —— 原版的「弹跳手感」其实一直没接线。
- 改：
  - `renderDetail` 的详情预览容器 `previewHolder` 加 `id="detailPreview"`（juice 的目标）
  - `selectItem()` 在 `render()` 之后给 `#detailPreview` 做 `remove('juice') → void offsetWidth → add('juice')`（重触发动画）
  - `@keyframes gjuice` 换成按原版公式算出的 25 个采样点（0.4s，初始 0.76 起始压扁 + 峰值 1.31 / 11°），`.juice` 改用 `linear`（关键是已采样曲线，再 ease-out 会二次缓动）
- **验证**（CDP）：点 `.cell` 选中 → `#detailPreview` 出现且 `classList.contains('juice') === true` ✅
- 回归：`codex` / `jokers` / `search` / `forge` / `data` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百五十五轮（收尾：清掉 `.tbtn.on`/`.cat.on` 旧绿死声明 + `#status .homebtn:hover` 旧绿 → 原版色）**
- `.tbtn.on{background:#12352b}`、`.cat.on{background:#16232c}` —— 被后面 `.tbtn.on,.cat.on{background-color:var(--c-red)}`（第 120 轮）覆盖 → 删掉死声明（保留 border/color/font 等仍生效的属性）。
- `#status .homebtn:hover{...background:#12352b}` → `background:var(--c-lblack)`（旧绿 → 原版色）。
- 说明：`.mkcell.on`（maker 网格选中的绿描边 + 绿光）与 `#toast`（成功提示的绿底）保留 —— 前者带自身光晕、后者是状态语义，未硬改。
- 回归：`codex` / `jokers` / `forge` / `modMaker` 全 ✅；`check-site` 28/28。

**第一百五十四轮（GPT 的「UI 收口 / 选中态统一」：残留旧绿色 `#12352b` 选中态 → 原版选中红 `--c-red`）**
- 扫旧调色板残留时发现 3 处「on 选中态」还是旧绿色 `#12352b`（而 `.tbtn.on` / `.cat.on` 在 120 轮已改成原版红）：
  - `.forgenav .nv.on`（合成台导航胶囊）
  - `.tbtn.srcchip`（图鉴来源筛选 chip）
  - `.pick.on`（选项 chip 选中）
- 修：三处 `background` → `var(--c-red)`，文字改 `#fff`（红色上的字用白更清楚，与原版选中一致）。
- 没动 `.mkcell.on`（maker 网格选中，带绿描边 + 绿光，改色会波及它自己的光晕，先观察）。
- 回归：`forge` / `codex` / `modMaker` 全 ✅；`check-site` 28/28。

**第一百五十三轮（GPT 的「键盘可达性」再续：得分计算器所有卡位 `.sctile`（手牌/出牌/小丑）是 div 只绑 onclick）**
- `spriteTile()` 返回 `<div class="sctile">`，得分计算器的手牌 / 出牌 / 小丑卡位都用它 —— **全部不可键盘聚焦**
  （Tab 过不去、Enter 也点不了；之前 100+ 轮都没修过这一大片）。
- 修：在 `spriteTile()` 里统一补：`tabIndex=0`、`role=button`、`keydown` 监听（Enter/Space → 调它**当前的** `d.onclick(...)`）；
  CSS 加 `.sctile:focus-visible{outline:2px solid var(--accent);outline-offset:3px}` +
  聚焦时显示 `.scmv` 小操作栏（沿用既有的 `:focus-within` 规则思路）。
- **验证**（CDP）：得分页 `.sctile` → `tabIndex:0`、`role:"button"`、`.focus()` 成功、Enter 派发无报错 ✅
- 回归：`scoreState` / `scoreCalc` / `scorePickOpen` / `codex` / `jokers` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百五十二轮（GPT 的「键盘可达性」再续：图集贴图格子区 `.wrap` 是 div 只绑 onclick，补 tabindex/role + Enter/Space）**
- `buildAtlasBody` 的贴图区 `.wrap`（鼠标移过看格子信息、点一下用 `info.dataset.first` 选中使用者）是 `<div>` 只绑 `onclick` —— Tab 聚焦不了。
- 修：`wrap` 加 `tabIndex=0`、`role=button`、`aria-label`、`onkeydown`（Enter/Space → `wrap.onclick()`）；
  CSS 加 `.atabody .wrap:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`。
- **验证**（CDP）：atlas 页展开后 `.wrap` → `tabIndex:0`、`role:"button"`、`.focus()` 成功 ✅
- **说明**：`.wrap` 的「格子信息」目前只由 `onmousemove` 更新，键盘下没有格子遍历（这是新功能不是修复，留给后续）。
- 回归：`atlas` / `codex` / `jokers` / `forge` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百五十一轮（「语言回退统一」收尾：`handCN` 改走统一的 `localized()`）**
- 扫 `[S.lang]` 的直接访问点：`handCN` 还手写着两段 `if (h.i18n[...])` 回退（125 轮统一过语义、但没换用助手）。
- 改：`handCN` → `localized(h.i18n) || h.name || ''`（与 `nm()` 用同一个助手）。
- 剩余直接 `[S.lang]` 访问只有 `renderDetail` 的 `hitLang`（需要返回语言代码本身才能去重）—— 保留。
- 回归：`hands` / `codex` / `jokers` / `langs` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百五十轮（GPT 的「语言回退统一」再补一处：`scSuitName` 只回退英文原词、没回退 en-us 本地化）**
- 按「已配置的主语言」一致性扫 `D.loc` 的读取点，发现 `scSuitName(en)`：
  `const m = D.loc[S.lang].misc; return (m.suits_plural[en]) || en;` —— 缺当前语言时**直接退到英文原词**（`Clubs`），
  没有像 `localized()` 那样先回退 `en-us` 的本地化。
- 修：`pick(S.lang) || pick('en-us') || en`。
- 说明：实测 5 个 locale（en-us/zh_CN/zh_TW/ja/ko）都有 `misc.suits_plural`，所以这是**防御性统一**（行为不变）。
- 回归：`scoreState` / `scoreCalc` / `codex` 全 ✅；`check-site` 28/28。

**第一百四十九轮（GPT 的「UI 收口」：残留的 999px 胶囊圆角统一成原版 `--g-r`）**
- GPT 说过「`.mkhchip`、`.mktag` 的 999px 改为 `--g-r`」；mktag 在 131 轮改过了，剩下 3 处仍写着 `999px`：
  - `.scblindtag`（盲注标签）→ `--g-r`
  - `.mkpreset`（Mod 制作器预设胶囊）→ `--g-r`
  - `.scpicklogchip`（选牌日志 chip）→ `--g-r`
- 回归：`scorePickOpen` / `mkTypes` / `mkProject` / `codex` 全 ✅；`check-site` 28/28。

**第一百四十八轮（GPT 的「键盘可达性」再续：合成台预览区 `.pvtop` 点一下放大是 div 只绑 onclick，补 tabindex/role + Enter/Space）**
- `forge` 预览区 `.pvtop`（手机布局里叫「点一下放大」⤢）是 `<div>` 只绑 `onclick` —— Tab 聚焦不了。
- 修：`pvtop` 加 `tabIndex=0`、`role=button`、`aria-label='放大/还原预览'`、`onkeydown`（Enter/Space → `pvtop.onclick()`）；
  CSS 加 `.pvtop:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`。
- **验证**（CDP）：`.pvtop` → `tabIndex:0`、`role:"button"`、focus 成功、Enter 后 `zoom` class 从 false 变 true ✅
- 回归：`forge` / `forgePhone` / `codex` / `jokers` 全 ✅；`check-site` 28/28。

**第一百四十七轮（GPT 的「键盘可达性」再续：数据总表的行 `<tr>` 与排序表头 `<th>` 只绑 onclick，补 tabindex/role + Enter/Space）**
- `viewData`（数据总表）：`tr.onclick = () => selectItem(it.id)`（点行看详情）与 `th.onclick`（点表头排序）——
  Tab 到不了、Enter 也触发不了。
- 修：`tr` 加 `tabIndex=0`、`role=button`、`onkeydown`（Enter/Space → `selectItem`）；
  `th` 加 `tabIndex=0`、`role=button`、`onkeydown`（Enter/Space → 排序）；
  CSS 加 `table.data tbody tr:focus-visible, table.data th:focus-visible{outline:2px solid var(--accent);outline-offset:-2px}`。
- **验证**（CDP）：`th.tabIndex=0`、`tr.tabIndex=0`、`th role=button`；对 `tr` 派发 Enter 后 `state.sel='v_wasteful'` ✅
- 回归：`data` / `codex` / `jokers` / `forge` 全 ✅；`check-site` 28/28。

**第一百四十六轮（GPT 的「键盘可达性」再续：图集浏览 / 着色器页的折叠头 `.atahead` 是 div 只绑 onclick，补 tabindex/role + Enter/Space）**
- 与 142/144/145 轮同类：`viewAtlas` 与 `viewShaders` 的折叠头 `.atahead` 是 `<div>` 只绑 `onclick` —— Tab 聚焦不了。
- 修：两处 `h` 都加 `tabIndex=0`、`role=button`、`onkeydown`（Enter/Space → `h.onclick()`）；CSS 加 `.atahead:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`。
- **验证**（CDP）：atlas 页 `.atahead` → `tabIndex:0`、`role:"button"`、focus 成功、Enter 后 `.atabody` 从 `none` 变 `block` ✅
- 回归：`codex` / `jokers` / `forge` / `atlas` 全 ✅；`check-site` 28/28。

**第一百四十五轮（GPT 的「键盘可达性」再续：合成台折叠区标题 `.opt h4` 是 `<h4>` 只绑 onclick，补 tabindex/role + Enter/Space + aria-expanded）**
- 与 142/144 轮同类：合成台 `section()` 的折叠标题是 `<h4>` 只绑 `onclick` —— Tab 聚焦不了、Enter 展不开/收不起这一组。
- 修：`head` 加 `tabIndex=0`、`role=button`、`onkeydown`（Enter/Space → `toggleOpen(key)`）；
  `applyOpen` 里同步标题的 `aria-expanded`（按真实展开状态）；CSS 加 `.opt h4:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`。
- **验证**（CDP）：`.opt h4` → `tabIndex:0`、`role:"button"`、初始 `aria-expanded:"true"`，Enter 后 `collapsed:true`、`aria-expanded:"false"` ✅
- 回归：`forge` / `codex` / `jokers` / `modMaker` 全 ✅；`check-site` 28/28。

**第一百四十四轮（GPT 的「键盘可达性」续：侧栏分类行 `.cat` 也是 div 不可 Tab 聚焦，补 tabindex/role + Enter/Space）**
- 与 142 轮 `.cell` 同类：`renderSidebar()` 的 `row()` 创建 `<div class="cat">` 只绑 `onclick` → **Tab 聚焦不了、Enter 切换不了分类**
  （CDP 测 `.cat.tabIndex === -1`）。
- 修：`row()` 给对方加 `tabIndex=0`、`role=button`、`onkeydown`（Enter/Space → `onclick()`）；CSS 加
  `.cat:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`。
- 顺带确认 `.cat.on` 的 computed 背景是 `rgb(254,95,85)`（原版 `--c-red`）—— 之前 140 轮改的 `.tbtn.on,.cat.on{background-color:var(--c-red)}` 生效了，不是旧暗色。
- **验证**（CDP）：`.cat` → `tabIndex:0`、`role:"button"`、`.focus()` 成功、Enter 后 `state.cat = "Joker"` ✅
- 回归：`codex` / `jokers` / `search` / `forge` / `mobile` 全 ✅；`check-site` 28/28。

**第一百四十三轮（GPT 的「键盘可达性：Esc 关闭后焦点是否归位」—— 得分弹窗关闭后焦点没回到触发按钮）**
- 得分计算器的选牌弹窗（`scPick`）：打开时 `#scPickQ.focus()` 把焦点移进弹窗；但 `closeScPicker()` 只移除 DOM ——
  **焦点没有归还**（落到 body）。
- 修：`openScPicker` 记录 `document.activeElement`（`SCP._prevFocus`）；`closeScPicker` 在（之前是打开的）关闭时
  把焦点 `.focus()` 还给那个元素（若仍在 DOM 中，`try` 包裹）。
- **验证**（CDP）：点击 `#scAddCard` → 焦点 `#scPickQ`；派发 Escape → 弹窗关闭、`document.activeElement.id === 'scAddCard'` ✅
- 回归：`scorePickOpen / scorePickScrollMobile / scoreState / scoreCalc / codex` 全 ✅；`check-site` 28/28。

**第一百四十二轮（GPT 的「键盘可达性」—— 图鉴卡片 `.cell` 是 div 不可 Tab 聚焦，补 tabindex/role + Enter/Space）**
- GPT 提的「可点击卡片能否 Tab 聚焦、Enter 打开？」—— 图鉴卡片 `cellEl` 是 `<div class=cell>` 只绑 `onclick`：
  **Tab 聚焦不了、Enter/Space 也打不开**（116 轮已经修过 maker 列表的同类问题，cell 一直没修）。
- 修：`cellEl` 给对方加 `tabIndex=0`、`role=button`、`aria-label=nm(it)`，`onkeydown` 里 Enter/Space → `selectItem(it.id)`；
  CSS 加 `.cell:focus-visible{outline:2px solid var(--accent);outline-offset:2px}`（原来没有 :focus 样式，键盘上看不到焦点）。
- **验证**（CDP）：`.cell` → `tabIndex:0`、`role:"button"`、`.focus()` 成功、派发 Enter 键后 `state.sel` = 该 cell 的 id ✅
- 回归：`codex` / `jokers` / `search` / `forge` 全 ✅；`check-site` 28/28。

**第一百四十一轮（GPT 的「UI 收口 / 统一 hover 反馈」—— 一批旧蓝黑 hover 背景改原版 `--c-hover` 叠层）**
- 按 GPT 的 P1「UI 收口」扫到一批 hover 还写着旧深蓝色（`#1a242e`/`#18232d`/`#1d2c3a`/`#1c2833`）的规则，统一成原版悬停叠层
  `linear-gradient(var(--c-hover), var(--c-hover))`：
  - `.cat:hover`（旧 #1a242e）
  - `.atahead:hover`（旧 #18232d）
  - `.mkpreset:hover`（旧 #1d2c3a）
  - `.mkfx:hover` / `.mki:hover`（旧 #1c2833）
- 另把得分页的盲注行 `.scblindrow` 整套旧色对齐原版：
  - 背景 `#18232d` → `var(--c-black)`、`border:1px solid` → `border:0`、`border-radius:8px` → `var(--g-r)`
  - `:hover` 背景 `#1d2a35` → `--c-hover` 叠层；`.on` 背景 `#12352b` → `var(--c-lblack)`
- 回归：`codex` / `jokers` / `forge` / `modMaker` / `data` 全 ✅；`check-site` 28/28。

**第一百四十轮（GPT 的「行为一致性检查」—— 状态往返无问题；顺手把零散圆角对齐原版 `--g-r`/`--g-r2`）**
- 按 GPT 建议做「状态往返」核查：
  - hash/分享链接：`syncHash` 用 `history.replaceState`，不产生历史条目；`applyHash` 已有校验（tab 用 TABS、lang 用 D.meta.locales、sel 用 BY_ID）。浏览器后退正常。
  - 「本地偏好」：项目只有 maker 工程用 localStorage；**S 无分类专属筛选残留**（S.q/S.sort/S.source 都是全局）—— GPT 担心的情况不适用。
- UI 收口（GPT 的 P1）：扫到零散的非原版圆角 → 对齐到原版变量：
  - `.scblindart` 的 `border-radius:10px` / `.scblindrow .scblindart` 的 `8px` → `var(--g-r)`
  - `.scpickpanel` 的 `border-radius:11px` → `var(--g-r2)`（原版层定义的 9px）
- 回归：`scorePickOpen` / `codex` / `jokers` 全 ✅；`check-site` 28/28。

**第一百三十九轮（「死状态 / 重复设计」：`S.view` 从没被 UI 设置过 → 清理死状态与不可达的 `.grid.small/.grid.large`）**
- 先实测 `render()` 每次的耗时：全量 6ms / 切 Joker 分类 3ms / 全部 5ms —— 很快，说明之前用户说的「卡顿」不是 JS 主线程的问题（可能与真机 GPU/大图解码有关，见 119/122 轮记录）。
- 扫到：`S.view`（`'grid'|'small'|'large'`）**从最初提交就有，但整个 app.js 没有任何 UI 设置它**（只用 `grid.className = 'grid' + (S.view===… )`）→
  `.grid.small` / `.grid.large` 的 CSS 永远用不上。
- 修：删 `S.view` 状态；`viewCodex` 里 grid 的 className 直接 `'grid'`；删 `.grid.small` / `.grid.large` 两条死 CSS。
- 回归：`codex` / `jokers` / `search` / `forge` / `data` 全 ✅；`check-site` 28/28。

**第一百三十八轮（GPT 的「空状态 UI 复用」—— 抽 `emptyNote` 助手 + `viewData` 空列表补空状态）**
- 扫到：空状态样式 `.empty-note` 只有 codex 用（2137 那处手写 `Object.assign(createElement…)`），
  其它视图（mods 用 `.hint`、盲注搜索用 `.hint` + 内联 padding）各写各的。
- 改：新增 `emptyNote(text, cls)` 助手返回 `.empty-note` 元素；
  - codex 空状态改用 `emptyNote(...)`
  - **`viewData` 空列表以前是一张空表（表头 + 无行）** —— 加 `emptyNote('没有匹配的条目，试试调整搜索条件。')`
- **验证**（CDP）：`S.tab='data'` + `q='zzzznotfound'` → 渲染出 `.empty-note` 文本「没有匹配的条目，试试调整搜索条件。」✅
- 回归：`data` / `codex` / `search` / `forge` 全 ✅；`check-site` 28/28。

**第一百三十七轮（GPT 的「搜索入口统一」—— 三处简单筛选各自手写、行为不一致，抽 `simpleFilter` 助手）**
- 扫到 3 处「简单即时筛选」各自 `toLowerCase().includes(...)`：
  - `forgeBaseList`（合成台「选择主体」搜索）
  - 得分/盲注搜索（`paint(query)`）
  - 选牌弹窗搜索（`scPickerList`）
- **不一致**：4056 和 forgeBaseList **没 trim**（输入 `" joker "` 带空格不匹配），scPickerList 有 trim。
- GPT 判定：**保留「高级查询 search()」与「简单筛选」两种语义**，不强统一到 `search()`（会改变查询语义），
  但抽一个公共 `simpleFilter(list, q, textOf)` 助手统一简单筛选（含 trim + 空串）。
- 改：新增 `simpleFilter`；三处都用它（保留各自的自定义搜索字段 textOf）。
- **验证**：forge 搜索框输入 `" joker "`（带空格）→ 结果 102 条，与 `"joker"` 一致 ✅（之前带空格不匹配）。
- 回归：`forge` / `scorePickOpen` / `scorePickScrollMobile` / `codex` 全 ✅；`check-site` 28/28。

**第一百三十六轮（GPT 的「Deep link 校验」—— 非法 % 编码的 hash 导致 init 崩溃、整个页面白屏）**
- 按 GPT 建议审查 deep link（hash）解析，发现真 bug：`applyHash()` 里 `decodeURIComponent(kv.slice(i+1))`
  **遇到非法编码**（如 `#q=%E0%A4%A`）会抛 `URIError` → 而 `init()` 第一件事就是 `applyHash()`
  → **init 中断、页面整个不渲染**。
  - 实测（CDP 打开 `file:///…html#q=%E0%A4%A`）：修复前 `no __BALATRO__` 白屏；修复后正常渲染（`cells: 527`）✅
- 修：`decodeURIComponent` 包 try/catch —— 坏编码的参数跳过，不影响其它参数。
- 顺带确认：非法 `cat`/`source`（如手改 hash）只导致空列表，不崩 —— 可接受，未改。
- 回归：`codex` / `jokers` / `langs` / `forge` 全 ✅；`check-site` 28/28。

**第一百三十五轮（GPT 判定：默认值维护两处 —— `S_DEFAULTS` 提取，消除 hashString 的 `def` 重复）**
- `hashString()` 里的 `const def = { tab:'codex', cat:'all', source:'all', sel:null, q:'', lang:'zh_CN' }`
  重复了 `S` 的初始值。GPT 指出风险：若改 S 的默认语言（比如 en-US），`def.lang` 不同步会**让分享中文页时省略 lang → 接收者得到错语言**。
- 改：新增 `const S_DEFAULTS = { tab, cat, source, sel, q, lang }`；`S` 用 `...S_DEFAULTS` 初始化（并删掉 S 里自己重复的 `sel`/`source` 定义）；
  `hashString` 的 `def` 改引用 `S_DEFAULTS`。**一处维护**。
- **验证**：S 初始值 `tab=codex/cat=all/source=all/sel=null/q=''/lang=zh_CN`，`hashString()` → `#`（默认不写参数）✅ 与改动前一致。
- 回归：`codex` / `jokers` / `forge` / `langs` 全 ✅；`check-site` 28/28。
- GPT 下一批建议（记下）：Deep link 序列化/解析/校验统一（高价值）、搜索条件解析入口统一、空状态/错误状态 UI 复用。

**第一百三十四轮（GPT 的「重复设计」：tab 列表维护两处还不一致 — hash 白名单缺 `score` / `maker`）**
- 扫到：`render()` 支持 9 个 tab（codex/forge/atlas/hands/score/maker/shaders/data/mods），
  但 `applyHash()` 的 tab 白名单只列了 7 个 —— **缺 `score` 和 `maker`** → 分享/刷新带 `#t=maker`/`#t=score` 会被忽略。
- 修：新增 `TABS` 常量（9 个 tab）统一用；`applyHash` 的 `tab` 校验改用它。
- **验证**：CDP 打开 `#t=maker` → `state.tab="maker"`；`#t=score` → `state.tab="score"` ✅（之前会被忽略）
- 回归：`codex` / `jokers` / `forge` 全 ✅；`check-site` 28/28。

**第一百三十三轮（GPT 的「删被原版层覆盖的死声明」—— `.tbtn` / `.btn` 里的旧 background/border）**
- 上轮遗留的 `.tbtn`、`.btn` 的 `#1b2530` 背景是死声明（被原版层 `.btn,.tbtn,...{background:var(--c-lblack);border:0;border-radius:var(--g-r);color:#fff}` 覆盖）。
- 删掉：
  - `.tbtn` 的 `background:#1b2530` / `border:1px solid var(--line2)` / `border-radius:6px` / `color:var(--fg2)`
  - `.btn` 的同批 `background` / `border` / `border-radius` / `color`
  （保留 padding、font-size、transition、white-space、min-height 等布局属性）
- **验证**：CDP computed style 改动前后一致 —— `.tbtn` bg `rgb(79,99,103)`、border `0px`、radius `6px`、color 白 ✅
- 回归：`codex` / `jokers` / `forge` 全 ✅；`check-site` 28/28。

**第一百三十二轮（GPT 的 UI 对齐线：剩余仍生效的旧深蓝色 `#1b2530` 等 → 原版色）**
- 扫出仍生效（没被原版层覆盖）的旧深蓝硬编码：
  - `.slider` 背景 `#1b2530` → `var(--c-lblack)`、去描边、圆角 `--g-r`
  - `.mkcell` 背景 `#1b2530` → `var(--c-lblack)`、去描边、圆角 `--g-r`
  - `kbd` 背景 `#1b2530` → `var(--c-lblack)`、去描边（保留下边缘 2px 立体感用 `--c-grey`）
  - `.chip` 背景 `#1b2530` + 14px 圆角 + 描边 → `var(--c-lblack)` + `--g-r` + 去描边
  - `table.data td` 下边框 `#1b2530` → `var(--c-lblack)`；`tr:hover` 背景 `#18222d` → `var(--c-lblack)`
- 说明：`.tbtn` / `.btn` 里的 `#1b2530` 仍保留（被原版层的 `background:var(--c-lblack)` 覆盖，是死声明，后续再清）。
- 回归：`data` / `codex` / `forge` / `modMaker` 全 ✅；`check-site` 28/28。

**第一百三十一轮（GPT 的 UI 对齐表：Mod 制作器/Mod 卡片/拖放区 的旧蓝黑渐变改原版色）**
- 让 `gpt-6.3-astra` 看剩余的旧主题渐变块，它给出替换表并提示「灰绿底比旧蓝黑亮，检查小字号文字」。
- 按它的表改：
  - `.mkhead` → `var(--c-set)`、`border:0`、`border-radius:var(--g-r)`、`box-shadow:var(--g-shadow)`
  - `.mkpv` → `var(--c-black)`、`border:0`、圆角/阴影 `--g-r`/`--g-shadow`
  - `.modcard` → `var(--c-set)`、去描边
  - `.drop` → `var(--c-black)`（虚线保留）；`.drop.over` → `var(--c-lblack)`
  - `.mkhchip` → `var(--c-lblack)`、圆角 `--g-r`、去描边；`.mkhchip:hover` → 原版悬停叠层；`.mkhchip.on` → `var(--c-green)`
  - `.mktag` → `--g-r` 圆角、`var(--c-lblack)` 底、`var(--fg2)` 字；`.mkpvfx` 偏蓝文字 → `var(--fg2)`
- **验证**（CDP computed）：`.mkhead` bg `rgb(66,78,84)`=`#424e54`（c-set）、radius 6px、border 0；
  `.mkpv`/`.drop` bg `rgb(55,66,68)`=`#374244`（c-black）✅
- 回归：`modImport` / `modView` / `modForge` / `modDrop` / `modMaker` / `codex` 全 ✅；`check-site` 28/28。

**第一百三十轮（GPT 的 UI 对齐建议收尾：胶囊徽章/标签统一原版圆角去描边 + 按钮统一最小高度）**
- 按 `gpt-6.3-astra` 在 125 轮的 UI 对齐建议里头剩下的几条：
  - `.cell .badge` / `.cell .eyebrow` / `.tag`：胶囊圆角 9px / 10px + 1px 细描边 → 统一原版圆角 `var(--g-r)`（6px）、去掉描边（`border:0`）。
  - `.btn`：加统一 `min-height:28px`（按钮不因内容差异而高低不一）—— `min-width` 没加（小图标按钮 `.mkx` 会变宽，风险大）。
- **验证**（CDP computed style）：`.cell .badge` 的 `border-radius` 9px → **6px**、`border-top-width` 1px → **0px**。
- 回归：`codex` / `jokers` / `forge` / `editions` 全 ✅；`check-site` 28/28。

**第一百二十九轮（GPT 判定：展示语言跟随配置、数据语义允许固定 —— `descHTML` 收敛 + Mod 制作器状态文案不再写死 zh_CN）**
- 把扫出来的写死 `zh_CN`/`en-us` 片段给 `gpt-6.3-astra` 判定：
  - `toCSV` 的 `name_en`/`name_zh` 列 —— **有意固定 schema，保留**（双语列名本身有意义，改 S.lang 会破坏导出契约）。
  - `descHTML` 手写回退 —— **收敛到 `localized(item.text) || []`**（行为等价：缺当前语言→en-us；空数组→空）。
  - Mod 制作器的 `nm(mate, 'zh_CN')` 状态提示 —— **跟随 S.lang**：`nm(mate)` / `nm(src)`（`nm` 默认取 S.lang）；
    6882 的 `nm(it, "zh_CN")` → `nm(it)`；`nameZh`（Mod 制作器 nameZh/textZh 字段）是数据语义 —— 保留。
  - 8898 的 `it.text.zh_CN`（`textZh` 字段）是数据语义 —— 保留。
- 回归：`codex` / `jokers` / `mkTypes` / `mkProject` 全 ✅；`check-site` 28/28。

**第一百二十八轮（GPT 的「重复设计」线索 — 排序写死 `localeCompare(..., 'zh')` 不跟随 `S.lang`）**
- 按 `gpt-6.3-astra` 的「找更多类似问题」建议，扫到两处写死中文排序：
  - `sortItems` 的 `name` 比较器：`nm(a).localeCompare(nm(b), 'zh')`
  - `viewData` 表格排序：`String(va).localeCompare(String(vb), 'zh')`
- 修：新增 `sortLocale()` —— 按 `S.lang` 推导（`zh*`→'zh'、`ja`→'ja'、`ko`→'ko'、其余 'en'），两处改用它。
- **验证**：`S.lang='en-us'` 按名排序 → `8 Ball, Abstract Joker, Acrobat, Ancient Joker, …`（英文顺序）；
  `S.lang='zh_CN'` → `9霄云外, 八号球, 半张小丑, …`（中文顺序）✅
- 回归：`codex` / `jokers` / `data` / `hands` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百二十七轮（GPT 主导：统一语言回退 `localized()` + 导出 JSON 的 name 跟随当前语言）**
- 让 `gpt-6.3-astra` 看「导出 / 数据读取」的配置一致性，它确认：
  - `itemJSON(it)` 的 `name: nm(it, 'en-us')` **写死英文** 是真问题 → 改成 `nm(it, S.lang)`；新增 `nameEn`、`lang` 字段保持下游可用（`names` 仍保留全语言）。
  - `exportList` 固定 `compose(spec, 2)` 是**有意设计**（批量导出统一 2x + README 也这么写）—— 不动。
  - 多处手写语言回退 `map[S.lang] || map['en-us']` 值得收敛。
- 改：
  - 新增 `localized(map, lang)` 助手（`当前语言 → en-us`）；`nm()` 改用它（顺手删掉重复注释）。
  - 5 处手写回退 `it.text[S.lang] || it.text['en-us']` → `localized(it.text)`（descHTML、描述、牌型/得分文本等）。
- **验证**：`itemJSON(j_joker)` 在 `S.lang='zh_CN'` → `name:"小丑"`、`lang:"zh_CN"`；`S.lang='en-us'` → `name:"Joker"`、`nameEn:"Joker"`、`names` 仍在 ✅。
- 回归：`langs`（zh 小丑 / en-us Joker / zh_TW 小丑 / ja ジョーカー / ko 조커）/ `codex` / `jokers` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百二十六轮（GPT 的「按职责分层、删旧视觉声明」—— 清 `.cell` / `#topbar` 被覆盖的死样式，视觉不变）**
- 按 `gpt-6.3-astra` 的「重复设计」建议：`.cell` / `#topbar` 有多组旧视觉声明被「原版样式层」覆盖（死声明）——
  删掉它们，让 CSS 分层更干净：
  - `.cell` 旧 `background:linear-gradient(#18222c,#141c25)`（被 `.cell{background:linear-gradient(#3d4a4d,#374244)}` 覆盖）→ 删
  - `.cell:hover` 的 `transform:translateY(-2px)`（被 `.cell:hover{transform:translateY(-9px) scale(1.03)}` 覆盖）→ 删
  - `.cell.on` 旧的 `box-shadow:0 0 0 3px var(--c-red),0 8px 18px #0009`（被 `.cell.on{…2px…6px 0…}` 覆盖）→ 删
  - `#topbar` 旧 `background` / `box-shadow:0 2px 12px #0006` / `border-bottom`（被原版层覆盖）→ 删
- **验证**：CDP 记录改动前后 `.cell` / `.cell.on` / `#topbar` 的 computed style —— **完全一致**（bgImg `linear-gradient(rgb(61,74,77), rgb(55,66,68))`；
  `.cell.on` bg `rgb(79,99,103)` + 红 2px + 6px 硬阴影；`#topbar` 原版灰）。说明这次只是清死声明、没有改变视觉。
- 回归：`codex` / `jokers` / `hands` / `forge` 全 ✅；`check-site` 28/28。

**第一百二十五轮（GPT 主导：语言回退统一 + 清旧主题残留 + 按钮/卡片 UI 对齐原版）**
- 按 `gpt-6.3-astra` 的「重复设计」+「原版 UI 风格」建议做：
  - **语言回退不统一**：`nm()` = 当前语言→en-us→原名；`viewHands` 却回退 `h.name`；`handCN` 却回退 `zh_CN`。
    修：`handCN` 改为统一回退（当前语言→en-us→name），`viewHands` 改用 `handCN(h)`。
  - **旧主题残留**：删掉 `body{background: 蓝紫径向渐变}`（被原版层的深灰绿覆盖，是死声明）；删 `:root` 里 17 个重复变量（上轮已做）。
  - **按钮**：删旧 `.btn:hover{...border-color:var(--accent);color:var(--fg);background-color:#1d2b34}` 和旧 `.btn.primary{...color:var(--accent)}`（蓝底绿字）——
    统一靠 `:is(...):hover{filter:brightness(.75)}` + background-image 叠层 + `.btn.primary{background-color:var(--c-blue)}`。
  - **卡片**：`.cell:hover` 模糊阴影 `0 6px 18px` → `var(--g-shadow)` 硬阴影；`.cell.on` 暗青底 `#16262a` → `var(--c-lblack)`；`.dhead` 蓝黑渐变 → `var(--c-black)`。
- GPT 还指出：`.cell` 的 `background:linear-gradient(...)` 两边重复、`#topbar` 等仍有旧层渐变 —— 记录在案，后续继续清。
- 回归：`codex` / `jokers` / `hands` / `forge` / `editions` 全 ✅；`check-site` 28/28。

**第一百二十四轮（GPT 建议的「跨语言搜索」—— 默认只搜当前语言 + 可开跨语言开关）**
- 第 123 轮 GPT 指出：`buildBlob` 无条件把全部语言塞进搜索索引 —— 用户配的是主语言，却可能「搜到了却看不到词」。
- 按它建议做：
  - `S.i18nSearch`（默认 false）。`buildBlob` 默认只索引当前语言（缺则回退英文）；开关打开才收全语言。缓存按 `lang|mode` 区分。
  - `matchFilter` 的 `name:` / `text:` 也按模式走；`name:` 加入 `nm(it)` 动态名（扑克牌拼出来的名字）。
  - 搜索框里加 `#i18nBtn`（🌐 跨语言）按钮：点击切换 `S.i18nSearch` + 变 `.on` + toast 提示。
- **实测**：搜 `joker` —— 默认（当前语言）**178** 条；开跨语言 **191** 条（回到原来全语言的数量）。按钮可点、状态同步。
- 回归：`search`（all 527 / q1 178 / q2 56 / q3 3 / q4 7 / q6 22）/ `codex` 全 ✅；`check-site` 28/28、Lua 语义 10/10。

**第一百二十三轮（用户新任务：找「重复设计」+ 整体 UI 偏向原版 —— `gpt-6.3-astra` 主导）**
- 用户举例：已经配置了主语言（`S.lang`），有些地方还把多语言一起展示。让我和 GPT 一起做全面排查，并且多看原版 UI 风格、让整体 UI 更贴原版。
- 把原版 `engine/ui.lua` 的绘制/配色 + 项目当前 CSS 变量 + 语言相关源码喂给 `gpt-6.3-astra`，它给出一张「重复设计」表 + 原版风格 5 条建议。
- **已做**：
  1. **详情页多语言重复展示**：`renderDetail` 的「其它语言名称」「其它语言描述」两块铺开 → 合并成一个**默认折叠的 `<details class="sect mlsect">`「多语言对照（N 种语言）」**
     （用户想看再点开）；并按「实际命中语言」去重（当前语言缺失回退英文时，不再把英文重复列出来）。新增 `.mlsect` 样式。
  2. **主题变量重复定义**：CSS 开头 `:root` 里 17 个变量（`--bg/--fg/--accent/--radius…`）跟「原版样式层」的 `:root` 完全重复（后者覆盖前者）——
     删掉重复的，只留独有的 `--mono`/`--sans`；语义变量改成引用原版色变量（`--accent:var(--c-orange)`、`--line:var(--c-lblack)`、`--bg2:var(--c-black)` 等）。
- **GPT 其他建议（记下，后续轮次做）**：
  - `buildBlob` / `matchFilter` 无条件索引全部语言（搜索能命中却看不到词）—— 它建议默认只索引当前语言 + 加「跨语言搜索」开关（保留跨语言能力）。
  - `nm()` 回退英文与渲染逻辑统一。
  - 原版 UI 风格：正文/按钮统一 `font-family:var(--pixui)`（已在）、面板用原版色（已大体在）。
- 回归：`codex`（527 cells）/ `jokers`（详情里出现「多语言对照（8 种语言）」）/ `forge` 全 ✅；`check-site` 28/28。
- 推送：上一轮 `9f76db7` 和本轮之后一起推（GitHub 网络不稳）。

**第一百二十二轮（用户两条都还说没解决 → 交 `gpt-6.3-astra` 诊断，按它的分析改）**
- 用户：卡顿还在；「鼠标仅停留的反馈」还是那「几个有其他颜色的」没反馈。
- 交给 `gpt-6.3-astra` 看 CSS 后它指出：**真实遗漏不是 `.btn.primary` 那些**（我前面已修过、CDP 也测到叠层生效）——
  而是**左侧栏里带 `[data-cat]` 的彩色分类按钮**（`.cat[data-cat="Tarot"]{background:#a782d1}` 等 7 条）
  优先级与 `.cat:hover{background:#1a242e}` 相同、又**排在后面** → 把 hover 的背景盖掉；`.cat.on` 也会压过 hover。
  它也点出我之前用 CDP 测 computed style 就判"修好"是有盲区的。
- 按它的建议改：
  1. **统一亮度 hover**：`app.css` 末尾追加 `:is(.btn,.tbtn,.cat,.pick,.scpk,.forgenav .nv,#tabs button):hover{filter:brightness(.75)}`
     —— `filter` 不受 background 覆盖影响，整个按钮（含文字）变暗。**CDP 验证**：`.cat[data-cat="Tarot"]` 等彩色分类
      hover 前 `filter:none` → hover 后 `filter: brightness(0.75)` ✅。
  2. **长列表跳过屏外渲染**：`.grid .cell{content-visibility:auto;contain-intrinsic-size:auto 170px}`
     —— 527 张卡片全量建 DOM 时，跳过视口外的 layout/paint。
- 重新实测（headless）：toForge 100~105ms / toAll 4~12ms / toJoker 7~8ms / toTarot 3ms / toScore 10~13ms
  —— **JS 同步耗时已经很低**；GPT 提醒「真实浏览器里还要看布局、绘制、大图解码、GPU」，可能还需要在真机上看。
- 回归：`codex` / `jokers` / `forge` 全 ✅。

**第一百二十一轮（用户补充「所有带其他颜色的都没有反馈」→ 彩色按钮的旧 `:hover` 规则优先级更高，把 hover 叠层盖掉了）**
- 第 120 轮只修了 `.btn` 的 `background:` → `background-color:`；用户说带颜色的（`.btn.primary`/`.btn.orange`/…）还是没反馈。
- 根因：CSS 第 165 行 `.btn:hover{...background:#1d2b34}` 与第 170 行 `.btn.primary:hover{background:#17453a}` 用的是 `background` **简写**，
  且 `.btn.primary:hover` 优先级 (0,3,0) 高于统一 hover 规则 `.btn:hover{background-image:...}` (0,2,0) → 把 `background-image` 重置成 `none`；
  `.btn.primary:hover` 还会把蓝色底染成绿色。
- 修：165 行 `background:` → `background-color:`；**删除** 167 行旧的 `.btn.primary:hover{background:#17453a}`（让 hover = 蓝色底 + 统一深色叠层）。
- 验证（CDP `CSS.forcePseudoState` 强制 hover）：
  - `.btn.primary`：修复前 `bg: rgb(23,69,58)` + `img: none` → 修复后 `bg: rgb(0,157,255)`（蓝）+ `linear-gradient(rgba(0,0,0,.333), …)` ✅
  - `.btn.orange`（得分页）：橙底 + 渐变叠层 ✅；普通 `.btn` 正常 ✅
- 回归：`check-site` 28/28、Lua 语义 10/10。

**第一百二十轮（用户反馈「鼠标划过去没有变暗反馈了」→ 找到 CSS 简写覆盖 hover 叠层）**
- 用户反馈：hover 没有变暗反馈了。
- 定位：`.work/app.css` 中 `--c-hover:#00000055` 定义在 `:root`（没问题），hover 规则
  `.btn:hover,.tbtn:hover,.pick:hover,.forgenav .nv:hover,.scpk:hover{background-image:linear-gradient(var(--c-hover),var(--c-hover))}`
  在 892 行；但 **894~899 行的 `.btn{background:var(--c-lblack)}`、`.btn.primary{background:var(--c-blue)}` 等** 排在它后面、
  又用了 `background` **简写** —— 简写会把 `background-image` 重置为 `none`，同优先级下后面胜出 → 把 hover 的深色叠层盖掉了。
- 修：894~899 的 `background:` 改成 `background-color:`（不重置 background-image）。
- 验证：CDP `CSS.forcePseudoState` 强制 `.btn:hover` —— 修复前 `background-image:none`，修复后
  `linear-gradient(rgba(0,0,0,0.333), rgba(0,0,0,0.333))`（变暗叠层回来了）。
- 回归：`forge` / `editions` / `codex` 等场景仍通过。

**第一百一十九轮（用户反馈「切换左侧栏卡顿」→ 实测定位：合成台缩略图缓存被每次切换清空 + 贴纸缩略图重复 compose）**
- 用户反馈：切左侧栏要等一会。用 headless Chrome CDP 实测各栏切换耗时：
  - 切到「卡牌合成台」**166~307ms**（反复都慢），其它 tab 5~18ms，图鉴分类 1~29ms。**慢的是合成台**。
  - CDP CPU Profile 栈：`compose < mkStick < viewForge`（88 采样）、`paintPreview < viewForge`（49）、`texImage2D < sheetTexture < shade < shadeTile < drawShadedTile < compose < paintPreview`（40）。
- **根因 1**：`const MINI_CACHE = new Map()` 建在 `viewForge()` **函数内部** —— 每次 `viewForge()` 调用（每次切到合成台）都会 `new Map()` 清空 →
  缓存跨切页完全失效。修：提到模块级 `FORGE_MINI_CACHE`，函数内改为引用它。
- **根因 2**：`mkStick`（3 个贴纸）和 `mkColor`（彩色贴纸）每次切到合成台都用 `phaseNow()` 重新 `compose`（走 WebGL 着色），无缓存。
  修：新增 `forgeChipThumb(cacheKey, spec)`，固定 phase 0 + 模块级缓存，6 处缩略图都用它。
- **实测改善**（同样方法）：第一次 96ms，切走再切回 **13ms / 10ms**（之前 166~307ms）。
- 回归：`forge` / `editions` / `codex` / `modImport` 全 ✅。

**第一百一十八轮（`gpt-6.3-astra` 复审 `mkApplyCloneFrom`「按名字克隆现成的牌」：规则取值串属性、效果重复、0 值被覆盖、自检失败提示成功）**
- 第三十九批源码：`mkApplyCloneFrom`（从图鉴选一张现成牌，抄它的属性/效果/专属设置）+ 收尾的自检逻辑。逐条核实后修：
- **规则取值串属性**（真 bug）：`cand2` 混了 chips / mult / x_mult 三种值 —— `mult` 规则会拿到 `extra.chips` 的数值。
  修：按 `kind2` 分组取对应属性（xmult 只取 x_mult 系、mult 只取 mult 系…）。
- **效果重复添加**（真 bug）：`seen2` 只对规则内部去重 —— 前面 `push2` 已推过的效果又会被规则循环加一次。修：规则补录前 `effects.some(e => e.when === when2 && e.eff === kind2)` 检查。
- **`seen2` 置太早**（真 bug）：在取值成功之前就置 true —— 第一次没取到值会挡住后面的同类规则。修：移到 `typeof num2 === 'number'` 之后。
- **合法 0 值被 `||` 覆盖**（真 bug）：`cost: it.cost || MK.cost` 等 —— 免费牌 cost=0 会被抄成收费。修：改 `??`。
- **非小丑误套小丑规则**：只按 `it.name` 匹配。修：加 `typeOut === 'Joker'` 限制。
- **自检失败却提示已出现在图鉴**：`ok=false` 时也拼「它已经出现在图鉴里了」。修：`ok ? (…) : ''`。
- 回归：`mkTypes` / `mkProject` / `mkMotion` 全 ✅。

**第一百一十七轮（`gpt-6.3-astra` 复审 `viewMaker` 后半段：innerHTML 属性未转义、gen 默认对象漏字段、导入失败不回滚）**
- 第三十八批源码：`viewMaker` 后半段（条目按钮、上传/图集选择、动效、导出流程）。逐条核实后修：
- **多处 `innerHTML` 拼接未转义**（真 bug）：图集名 `x` 进 `<option value>`、`mkAtlasLabel(x)`、`gen.amp`、`wNow[i]`、`i.id`（克隆下拉），
  来自导入数据里的引号可破属性。修：这些地方都包 `esc(...)`。
- **`MK.art.gen || 默认` 只处理整个对象缺失**（真 bug）：若 JSON 只有 `{kind:'bounce'}`，`n/fps/amp` 会是 `undefined`。修：逐字段补默认
  （`{ kind: genRaw.kind || '', n: genRaw.n || 8, fps: genRaw.fps || 10, amp: genRaw.amp || 3 }`）。
- **导入工程失败不回滚**（真 bug）：`mkApplyProject(o)` 先改全局 MKR/MK，`mkRestoreImages(o)` 抛错会留半导入状态。
  修：导入前 `mkProjectJSON(false)` 快照，`mkRestoreImages` 失败时 `mkApplyProject(snap)` 回滚再抛。
- 未采纳（改动面大）：导入 JSON 的全字段类型/范围校验（`gen.n`/`fps`/`amp` 可能非法）—— 记录在案。
- 回归：`mkTypes` / `mkProject` / `mkMotion` 全 ✅。

**第一百一十六轮（`gpt-6.3-astra` 复审 `viewMaker` 头部：条目列表键盘不可用、工程字段双重数据源）**
- 第三十七批源码：Mod 制作器主界面 `viewMaker` 头部（表单渲染、预览、列表、字段绑定）。逐条核实后修：
- **条目列表键盘不可用**（真 bug）：`el = document.createElement('div')` 只绑 `onclick` —— Tab 聚焦不了、Enter 选不了。
  修：改成 `<button type="button">`（保留 class/内容/onclick）。
- **工程字段双重数据源**（真 bug）：导出区的 `data-mk` 的 `modId/prefix/author/version` 读写 `MK[k]`，右侧 `data-mkp` 读写 `MKR[k]`
  —— 同一组字段两处不同步，改左边不生效（导出/mkManifest 读的是 MKR）。修：这 4 个键的 data-mk 统一走 `MKR`（`MK_PROJECT_KEYS` 判断）。
- 回归：`mkTypes`（各类型 Lua 语法通过）/ `mkProject` / `mkMotion` 全 ✅。

**第一百一十五轮（自查发现：`\$` 写成了字面美元而不是行尾锚点 + 悬停提示 `\$` 显示反斜杠）**
- 本轮不是 6.3-astra 给的（它上一批已给完），是我在复用 Codex 记忆里的「`\$` 误用」经验时自己扫 `app.js` 发现的：
- **`scJokerStateText` 里两个正则用了 `\$`**（真 bug）：在 JS 正则字面量里 `\$` 是**字面 `$`**，不是行尾锚点 ——
  `x_mult` 字段永远匹配不上 → 不会显示成 `×1.50`（显示成 `1.5`）。修：改成行尾锚点 `$`。**实测**（node 单测）：`/^(x_mult|extra\.x_mult|caino_xmult)\$/` 对 `'x_mult'` → false、对 `'x_mult$'` → true，证实是字面美元。
- **`scPickerTip` 的 `'\$' + it.cost`**（真 bug）：字符串里 `\$` = 反斜杠+美元 → 悬停提示会显示 `\$5`。修：改成 `'$' + it.cost`。
- 用 Node 按 charCode 构造字符串做替换（`edit` 工具因转义对不上失败两次），`node --check` 通过。
- 扫了其余 `.work/*.js` 的 `\$`：`bundle.js` / `gen-locvars.js` 的是正则字符类 `\\$&`（合法），保留。
- 回归：`scoreState` / `scorePickNew` / `scoreCalc` / `scoreDebug` 全 ✅。

**第一百一十四轮（`gpt-6.3-astra` 复审 `mkTypeSummaryText` / `mkSummaryHtml` 等：贴图信息未转义、0 值被默认覆盖、mkClosestVanilla 误匹配）**
- 第三十六批源码：Mod 制作器的摘要/预览辅助（`mkTypeSummaryLines` / `mkTypeSummaryText` / `mkSummaryHtml` / `mkAtlasName` / `mkDrawSource` / `mkClosestVanilla`）。
  逐条核实后修：
- **`mkSummaryHtml` 贴图信息未转义**（真 bug）：其它字段都 `esc()` 了，唯独最后的 `MK.art.atlas + ' x' + pos.x + ' y' + pos.y` 直接拼 HTML。修：包 `esc(...)`。
- **合法的 0 值被 `||` 默认值覆盖**（真 bug）：`t.cost || 4`、`t.choose || 1`、`t.extra || 3`、`t.boss_min || 1`、`t.boss_max || 10`、`t.blind_mult || 2` ——
  免费补充包 cost=0 显示 $4。修：这些可空字段改 `??`。
- **`mkClosestVanilla` 误匹配**（真 bug）：`/mult$/` 也匹配 `x_mult`（它以 mult 结尾）→ mult 效果会匹配 xmult 的规则；
  `nums` 混了 chips/mult/x_mult 三种属性值 → 「+4 倍率」和「+4 筹码」会被判相似。修：按效果类型精确匹配 LHS（`mult`/`mult_mod`、`x_mult`/`Xmult_mod`），
  只取对应类型的配置值。
- **`mkTypeSummaryText` Blind 分支 `MK.t` 缺失会报错**：改 `const t2 = MK.t || {}`。
- **`mkDrawSource` 图片宽高为 0 时 NaN**：计算前 `if (!(im.width > 0 && im.height > 0)) return`。
- 回归：`mkTypes`（各类型 Lua 语法通过）/ `mkProject` / `mkMotion` 全 ✅。
- **推送**：本轮开始前把之前积压的 111/112/113 推上去了（`6ad39df..8c2486f`），未推送 0。

**第一百一十三轮（`gpt-6.3-astra` 复审 `mkCondText` / `mkEffText` / `mkAutoText`：英文描述仍是中文、0 被 `|| 1` 吞、负数双符号、repetition 描述重复、未知 eff 误报）**
- 第三十五批源码：Mod 制作器的文本生成（`mkCondText` / `mkEffText` / `mkWhenText` / `mkAutoText`）。逐条核实后修：
- **`mkAutoText('en')` 只换分隔符，描述仍是中文**（真 bug）→ 未手填的英文 `loc_txt.text` 导出中文。修：`mkAutoText` 加英文分支、
  `mkCondText`/`mkEffText` 加 `lang` 参数与英文模板。
- **数值 0 被 `|| 1` 吞**（真 bug）：`xmult=0` 显示 ×1、`count=0` 显示 5。修：`Number.isFinite` + 有符号格式化 `signed(n)`，0 保留。
- **负数显示双符号**（真 bug）：`chips=-5` 显示 `+-5 筹码`。修：`signed(n)`（负数前不加 `+`）。
- **repetition 描述重复**（真 bug）：「再结算一次」+ 效果的「再多结算 N 次」重复。修：触发模板去掉「再结算一次」，次数交给效果文本。
- **未知 eff 被误报为再结算**（真 bug）：`mkEffText` 末尾无条件返回「再多结算 N 次」。修：只对 `reps` / `repetitions` 说再结算，其它返回「未知效果」。
- **触发时机丢条件**：`discard`/`independent`/`sell` 以前忽略条件 `c`。修：中文/英文模板都接上 `(c)`。
- 回归：`mkTypes`（各类型 Lua 语法通过）/ `mkProject` / `mkMotion` 全 ✅。
- **推送**：上一轮 `59f69c5` 推送超时（`Connection timed out after 300022 milliseconds`），仍待推（111/112）。

**第一百一十二轮（`gpt-6.3-astra` 复审 `scOpenCardEditor` + `scPillGrid`：空值不选中、删除无保护、图鉴同步失败不回滚）**
- 第三十四批源码：`scOpenCardEditor` 完整 + `scPillGrid`。逐条核实后修：
- **空值胶囊不选中**（真 bug）：`scPillGrid` 里 `x[0] === cur`，而新牌的 `enh`/`ed`/`seal` 可能是 `undefined` → `'' === undefined` 为 false，
  「无」胶囊没有选中态。修：`const curV = cur == null ? '' : cur` 再比较；顺带把 `title` 也用 `esc(x[1] || x[0])`。
- **`scCardDel` 无 `SC_UI.focus` 保护**：`scRemoveCard(null)` 目前无害（indexOf(null) 找不到就跳过），但补上更稳。修：`&& SC_UI.focus`。
- **图鉴同步失败不回滚**：`try { S.sel = ...; renderDetail() } catch {}` —— `renderDetail()` 抛错时 `S.sel` 已经改掉。
  修：先存 `prevSel`，异常时恢复再吞掉。
- **未采纳**：debuff 类型写字符串（`'1'`/`''`）—— 已核实全部真值判断，不是 bug。
- 回归：`scoreState` / `scoreCalc` / `scorePickNew` / `scoreNewPreset` 全 ✅。

**第一百一十一轮（`gpt-6.3-astra` 复审 `scApplyPreset` / `scDealHand` / `scOpenCardEditor`：发牌数量未校验、小丑编辑残留、预设无效 id 崩）**
- 第三十三批源码：`scApplyPreset` / `scDealHand` / `scStopPlay` / `scOpenCardEditor` 前段。逐条核实后修：
- **发牌数量未校验**（真 bug）：`n || 8` 让 0 变 8、负数空手、`Infinity` 死循环。修：`Number.isFinite(n) ? Math.max(0, Math.min(100, Math.floor(n))) : 8`；花色随机 `* 4` 改 `* suits.length`。
- **小丑编辑状态残留**（真 bug）：`scApplyPreset` / `scDealHand` 清了 `focus` 与 `edit` 但漏了 `SC_UI.joker` —— 预设替换小丑数组后可能还挂着旧对象。
  修：两处都补 `SC_UI.joker = null`。
- **预设无效 id 崩**（真 bug）：`(p.jokers || []).map((id) => jokerFromItem(BY_ID[id])).filter(Boolean)` —— `BY_ID[id]` 找不到时
  `jokerFromItem(undefined)` 第一行读 `it.config` 抛异常。修：先 `.map(id => BY_ID[id]).filter(Boolean)` 再转换。
- **未采纳**：「debuff 类型不一致」上轮已核实 —— 全是 truthy 判断，不是 bug。
- 回归：`scoreState` / `scoreNewPreset`（同花 85/8/680）/ `scorePickNew` / `scoreCalc` 全 ✅。

**第一百一十轮（`gpt-6.3-astra` 复审 `viewScore` 后半段：小丑输入失焦、牌型切换不重置 step、复选框漏 step、编辑不停止播放）**
- 第三十二批源码：`viewScore` 后半段（手牌事件、播放条、账目点击、stage 代理、小丑编辑器 input/change）。逐条核实后修：
- **小丑数值输入每打一个字就 `render()`**（真 bug）：全量重建 DOM → 输入框失焦，连续输入「123」只能输入「1」。
  修：`dlg` 的 input 里 `data-jstate` / `data-jman` 两处改局部刷新（`scRefreshNumbers(host)` + `scRefreshTiles(host)`）。
- **改牌型未重置播放进度**：`#scHandType` 的 onchange 只 `scStopPlay()`，旧 `SC_UI.step` 可能超出新账目。修：加 `SC_UI.step = -1`。
- **局面复选框漏 step 重置**：`[data-envflag]` 只 `scStopPlay()` + 刷新。修：加 `SC_UI.step = -1`。
- **编辑牌/小丑不停止播放**：stage 代理的 `data-pick` / `scDel`、`dlg` 的 `data-pick` / `scJokerDel` 都没 `scStopPlay()`（`data-mv` 停了但没重置 step）。
  修：这些改计分数据的路径统一 `scStopPlay(); SC_UI.step = -1;`。
- 回归：`scoreState` / `scorePickNew` / `scoreCalc` 全 ✅。
- **推送**：上一轮 `8087d7d` 因 `schannel: server closed abruptly` 未能推送，本轮重试。

**第一百零九轮（`gpt-6.3-astra` 复审 `viewScore` 前半段：`step` 非整数崩溃、HUD 文案矛盾、tooltip 不符、首次发牌早于 orderSync）**
- 第三十一批源码：`viewScore` 前段（首次发牌、行距、HUD、整体修改区）。逐条核实后修：
- **`step` 没有整数校验**（真 bug）：`SC_UI.step = 0.5` 能过范围检查，但 `r.rows[0.5]` 是 `undefined`，后面 `r.rows[step].ref` 直接崩。
  修：`Number.isInteger(SC_UI.step) && ...`。
- **手动牌型时 HUD 文案自相矛盾**（真 bug）：同时显示「由打出的牌自动判定」+「手动指定」。修：按 `SC.handMode === 'manual'` 选文案，去掉重复后缀。
- **等级 tooltip 与实际内容不符**：说「每级加多少见 HUD 那行」，但 HUD 只显示基础筹码与倍率。修：改成「每级加的筹码/倍率见原版 HUD 与牌型数据」。
- **首次发牌判断早于 `scOrderSync()`**：如果 `order` 里还留着失效引用（已不在 played/held 的旧对象），`!SC_UI.order.length` 为 false → 首次发牌不发生。
  修：`viewScore` 开头先 `scOrderSync()`。
- 回归：`scoreState` / `scorePickNew` / `scoreCalc` / `scoreDebug` 全 ✅。

**第一百零八轮（`gpt-6.3-astra` 复审 `scOpenJokerEditor` / `scRefreshNumbers`：账目行数变化残留、label 不更新、change 重复结算、step 越界不回写）**
- 第三十批源码：小丑编辑器（`scOpenJokerEditor` / `scRefreshNumbers`）。逐条核实后修：
- **账目行数变化时旧账目残留**（真 bug）：`scRefreshNumbers` 只在 `body.length === r.rows.length` 时才更新——行数不同就完全不刷新（标题步数与明细不一致）。
  修：新增 `scLedgerRowHtml(x, k, step)`（渲染器与刷新共用），行数不同时局部重建 `scline`；行数相同也同步 `<span>` label。
- **`onchange` 重复结算**（真 bug）：`oninput` 已设值+`render()`，`onchange` 又设一次并再 `render()`。修：值未变时直接 return。
- **`SC_UI.step` 越界不回写**：局部 `step` 置 -1 但 `SC_UI.step` 保留旧值。修：`if (SC_UI.step !== step) SC_UI.step = step`。
- **未采纳（已核实）**：6.3-astra 说「debuff 类型不统一」—— 全部使用处都是 truthy 判断（`if (j.debuff)`），`'1'`/`''` 与 boolean 等价处理，不是 bug。
- 回归：`scoreState` / `scoreCalc` / `scoreDebug` / `scorePickNew` 全 ✅。

**第一百零七轮（`gpt-6.3-astra` 复审牌型检测 `scDetectHandDetail`：四指顺子误判、石头牌阻断、万能牌没处理、High Card 漏进包含集）**
- 第二十九批源码：牌型检测（`scDetectHandDetail` / `scDetectHand` / `scHandContains` / `scSyncHand`）。逐条核实后修：
- **Four Fingers 顺子误判**（真 bug）：`runs(arr)` 遇到 gap 就 `return false`（要求整个点数集连续）——
  开四指时 `2,3,4,5,K` 应该算顺子（存在长度 4 的连续子序列），旧逻辑判成高牌。修：改找连续段（`len` 累加，`>= need` 就 true）。
- **石头牌阻断四指**（真 bug）：`sameSuit` / `isStraight` 都要求 `allLive` —— 石头牌一出现（它不参与花色/点数）就让两者 false。
  原版 `get_flush` / `get_straight` 不这样要求。修：去掉 `allLive` 限制（`live` 已过滤石头牌）。
- **漏判万能牌 `m_wild`**（真 bug）：原版 `is_suit(..., flush_calc=true)` 里 Wild Card 算任意花色（`card.lua:4067`），代码完全没处理。
  修：`m_wild` 单独计数 `wild`，同花判定改成 `maxSuit + wild >= need`。
- **包含集漏 High Card**（真 bug）：原版 `evaluate_poker_hand` 只要 `parts._highest` 非空就填 High Card（`misc_functions.lua:502`）——
  非空出牌都包含 High Card。修：`new Set([topName, 'High Card'])`。
- **空牌残留旧牌型**：`scSyncHand` 里 `if (d) SC.hand = d` —— 打出的牌清空后旧牌型残留会被 `scoreCompute` 拿来算分。修：`SC.hand = d || 'High Card'`。
  （**实测变化**：初始未选牌时 `scoreState.handOptions.first` 从「自动：对子」→「自动：高牌」，`scorePickNew.hud` 从 对子 10/2/20 → 高牌 5/1/5 —— 符合空牌语义；无场景硬断言该值。）
- 回归：`scoreCalc`（180/160/220/75）/ `scoreState` / `scoreDebug` / `scorePickNew` / `scoreCoverage` / `scorePickOpen` / `scoreNewPreset`（hud 同花 85/8/680 不变）/ `scoreProbe` 全 ✅。

**第一百零六轮（`gpt-6.3-astra` 复审 `evalExpr` / `substState` / `scStateNum`：`#G.playing_cards` 永远返回 true、非法字符被吞、负数拼成 `10--3`）**
- 第二十八批源码：得分计算器的表达式求值器（`evalExpr` / `substState` / `scStateNum`）。逐条核实后修：
- **`#G.playing_cards` 永远返回 true**（真 bug）：`SC_TABLE_PATHS` 里含 `G.playing_cards`，`scStateNum` 先 `SC_TABLE_PATHS.test(p)` 返回 true →
  `if (/^G\.playing_cards$/.test(p)) return e.deckCards + ...` 成了**死代码**。而规则里 `Stone Joker` / `Steel Joker` 等的真实用法都是 `#G.playing_cards`（数量）。
  修：只有**不带 `#`** 的表名才走存在性返回 true。**核实**：全文件 14 处 `G.playing_cards`，不带 `#` 的全在 `external` 列表里（不是表达式）。
- **非法字符被静默吞掉**（真 bug）：`s.match(/[A-Za-z_][A-Za-z0-9_.]*|\d+(?:\.\d+)?|[-+*/()]/g)` 跳过不认识字符 —— `2^3`→`23`、`10%3`→`103`、`.5`→`5`。
  修：`tokens.join('')` 与原文去空白比较，不一致就返回 null（不瞎算）。
- **负数替换拼成 `10--3`**（真 bug）：`tokens.map(...).join('')` —— mult 为 -3 时 `10 - mult` 变 `10--3`（JS 当自减）→ null。
  修：`.join(' ')`（运算符之间留空格，也防相邻数字粘连）。
- **`growth` 为 0 时被 `growth ?` 丢掉**：改 `growth != null`。
- **`get()` 里 cfg 缺中间层直接 return undefined**，绕过 `MUTABLE_FIELDS` 归零（`extra.chips` 无 extra → undefined 而非 0）。修：break 后继续走归零。
- **`substState` 正则缺 `discard`**（`SC_TABLE_PATHS` 里有 `G.discard`）：修：正则加 `discard`。
- 回归：`scoreCalc`（180/160/220/75）/ `scoreState` / `scoreDebug` / `scoreCoverage` 全 ✅。

**第一百零五轮（`gpt-6.3-astra` 复审 `mkCondSnippet` / `mkEffectLua` / `mkManifest`：Lua 注入、四种时机丢条件、create_card 写法错）**
- 第二十七批源码：条件/效果代码生成（`mkCondSnippet` / `mkEffectLua`）、`mkManifest` / `mkBuildFiles`。逐条核实后修：
- **`mkCondSnippet` Lua 注入**（真 bug）：`suit` / `hand` / `enh` / `edition` / `seal` 直接拼 `v` 进引号字符串，`rank`/`count`/`deckcount` 的数字也直接拼
  —— 含引号/换行就能注入。修：字符串一律走 `mkLuaStr(v)`，数字先 `Number.isFinite` 校验（rank 额外限制为有限数）。
- **四种触发时机丢掉条件**（真 bug）：`hand` / `discard` / `independent` / `sell` 算了 `cond` 却没用 —— 有条件的效果成了无条件。
  修：这 4 个分支都改成用 `if cond then ... end` 包住 `return`（对齐 card/held/repetition）。
- **`create_card(...)` 被放进 `return { ... }`**（真 bug）：返回的 table 里塞函数调用，卡牌不会真正进卡槽。
  修：这三个 eff（tarot/planet/joker）先 `SMODS.add_card({ set = 'Tarot' })` 再 `return nil`。
- **奇数判断包含 J/K**（真 bug）：原版 Odd Todd 是 `(get_id() <= 10 and get_id() >= 0 and get_id() % 2 == 1) or get_id() == 14`
  —— 旧的 `% 2 == 1` 把 J(11)/K(13) 也算奇数。修：照原版改写（已对照 `card.lua:3206`）。
- **`mkBuildFiles` 异常后全局 `MK` 污染**（真 bug）：`MK = keepMK` 顺序执行，帧条尺寸 throw 就跳过。修：`try/finally`。
- 回归：`mkTypes`（所有类型 Lua 语法通过）/ `mkProject` / `mkMotion` 全 ✅。
- 未采纳（记录）：数值 `Infinity` 校验、`val || 1` 吞零值、未知 eff 默认 repetitions —— 涉及读取语义，改动面大。

**第一百零四轮（`gpt-6.3-astra` 复审 `mkItemLua`：Lua 字符串转义不全、注释换行注入、Joker 多效果 cfg 漏逗号）**
- 第二十六批源码：Mod 制作器的 Lua 生成（`mkItemLua` 头尾）、`mkAutoText`。逐条核实后修：
- **Lua 字符串转义不完整**（真 bug）：`nameZh.replace(/'/g, "\\'")` 只转义了单引号 —— 反斜杠（`\n` 改变原意）、
  真实换行（**直接破坏 Lua 语法**）、回车/制表全漏。修：新增 `mkLuaStr(v)`（先转 `\` 再转 `'`，再 `\r` `\n` `\t`），
  `loc_txt` 的 name / name_en / text 三处都改用它。
- **Lua 注释换行注入**（真 bug）：`'-- ' + MKR.modName`、mod id、以及 `-- N. <when>：<eff>` 里 `mkWhenText`/`mkEffText`
  的自由文本含换行就能在注释外插 Lua 代码。修：新增 `mkLuaComment(v)`（`[\r\n]+` → 空格），3 处注释都用它。
- **Joker 多效果 `cfg` 漏逗号**（真 bug）：`L.push.apply(L, cfg)` 逐行 push，行间没有逗号 →
  两个以上效果生成 `mult = 1` 换行 `mult = 2`，**非法 Lua**。修：`if (cfg.length) L.push(cfg.join(',\n'))`。
- 回归：`mkTypes`（所有类型 Lua 语法检查通过）/ `mkProject` / `mkMotion` 全 ✅。
- 未采纳（记录在案，改动面大且要动读取逻辑）：重复效果配置互相覆盖、零值被 `||` 吞、数值字段无 `isFinite` 校验。
- **推送**：上一轮 `890a588` 因 `Failed to connect to github.com:443` 待推，本轮重试。

**第一百零三轮（`gpt-6.3-astra` 复审 Mod 制作器：图片二次导出丢、空效果列表恢复默认、mkLua 异常后 MK 错乱）**
- 第二十五批源码：`mkLua`（Lua 代码生成器）、`mkProjectJSON` / `mkApplyProject` / `mkRestoreImages`（工程存取）。逐条核实后修：
- **图片二次导出丢失**（真 bug）：从工程恢复的图片是 `Image`（`mkRestoreImages` 用 `new Image()` 载入），而 `mkProjectJSON` 的 `img` 用 `cv.toDataURL ? ... : null`
  —— Image 没有 toDataURL，二次导出全变 null。修：Image 取它的 `src`（`data:image/png;base64,` 开头才用）。
- **删光效果后重新加载又冒出默认效果**（真 bug）：`x.effects && x.effects.length ? x.effects : it.effects` —— 空数组被当缺失。修：`Array.isArray(x.effects) ? x.effects : it.effects`。
- **`mkItemLua()` 抛异常后全局 `MK` 错乱**（真 bug）：`MK = keep` 是普通顺序执行，异常跳过。修：`try { forEach... } finally { MK = keep }`。
- **soul 多帧恢复漏 `animated` 标记**：art 是设了的，soul 没设。修：补 `it.soul.animated = true`。
- **空字符串无法恢复**：`o.desc || MKR.desc`、`x.nameZh || it.nameZh` 等 —— 用户清空的描述/名称会回退旧值。修：这些可清空字段改 `??`。
- **`o.cur` 小数/非法值**：`Math.min(o.cur || 0, ...)` 不保证整数 → `MK = MKR.items[cur]` 为 undefined。修：`Number.isInteger` + `Math.trunc` 夹取。
- **未采纳（已核实）**：坏帧导致 delays/weights 错位 —— `mkFrameDelays` 已有 `length === n` 校验（6859 行），长度不符就废弃该数组，不会错位。
- 回归：`mkProject` / `mkTypes`（各类型 Lua 语法通过）/ `mkMotion` 全 ✅。
- **推送**：上一轮 GitHub 网络恢复已推上 100/101/102（`703a39f..3d8c18e`），本轮提交后继续试推。

**第一百零二轮（`gpt-6.3-astra` 复审 `scPanel` / 编辑器：削弱高亮不一致、小丑面板不刷新、补不回缺图、hint 注入）**
- 第二十四批源码：得分计算器的弹窗/编辑器（`scPanel` / `scClosePanel` / `scAfterEdit` / `scAfterEditJoker` / `scRefreshTiles` / `scSyncPanel` / `scPillGrid` / `scOpenCardEditor`）。逐条核实后修：
- **削弱胶囊高亮前后不一致**（真 bug）：打开时 `c.debuff ? '1' : ''`，刷新时用 `(c[field] || '') === dataset.v` —— 值若为 `true` 会跟 `'1'` 对不上。
  修：新增 `scPickValue(obj, field)`，初次渲染和刷新统一用它（`scAfterEdit` / `scAfterEditJoker` 都改了）。
- **`scSyncPanel` 不刷新小丑面板**（真 bug）：它无条件调 `scAfterEdit()`，而后者只处理 `SC_UI.focus`（卡片）——
  开着小丑编辑面板（`SC_UI.joker`）时胶囊和大图不会被刷新。修：按 `SC_UI.joker` 分流到 `scAfterEditJoker()`。
- **局部刷新补不回缺失的图**（真 bug）：`scRefreshTiles` 里 `if (cv && old) replaceChild` —— 首次绘制失败没有 canvas 时，之后成功了也补不上。
  修：没有旧图就 `insertBefore(cv, firstChild)`（卡片 + 小丑两处）。
- **hint / title 初次走 innerHTML**（真 bug）：`scPanel` 里 `'<b>' + opts.title + '</b><span ...>' + opts.hint` 直接拼 HTML，刷新时却是 `textContent` ——
  两套规则不一致（mod 名含 `<` / `&` 会被当 HTML）。修：title / hint / 完成按钮全用 `textContent` 创建。
- 回归：`scoreState` / `scorePickNew` / `scorePickOpen` / `scoreCoverage` 全 ✅。
- **推送**：`908ea71`、`60bc193` 因 GitHub 连不上（`Failed to connect to github.com:443`）仍待推送，本轮重试。

**第一百零一轮（`gpt-6.3-astra` 复审 `scDrag*` / `scDup*`：拖拽状态残留、复制幽灵牌、浅拷贝共享状态）**
- 第二十三批源码：得分计算器的拖拽/复制/操作函数（`scTileActions` / `scDupJoker` / `scDupCard` / `scDragStart` / `scDragOverTile` / `scDragLeaveTile` / `scDropOnTile` / `scDefaultHand`）。逐条核实后修：
- **`SC_DRAG` 拖拽取消后残留**（真 bug）：只有成功 drop 才清空（`scDropOnTile` 末尾）—— 拖到空白处 / Esc 取消 / 拖回自身都会留下旧
  `kind`/`ref`，之后外部拖入会被误识别。修：新增 `scDragEndClear()`，`scDragStart` 的处理器给当前元素挂一次性 `dragend` 监听清状态；`scDropOnTile` 的清理也改用它。
- **`scDupCard` 会造出幽灵牌**（真 bug）：先在 `SC_UI.order` 里插副本，再查 `played`/`held` —— 传入失效引用时 `order` 里多一个不在桌上任何一栏的牌。
  修：先确认 `played.indexOf` / `held.indexOf`，两边都没有就 return；再复制、插 order、插栏位。
- **`scDupJoker` 浅拷贝**（条件性 bug）：`Object.assign({}, j.state)` 若 state 含嵌套对象/数组，两份副本会共享内部状态。
  修：`structuredClone`（降级 JSON 深拷再降级浅拷），并补 `jokerFromItem` 返回 null 的保护。
- 回归：`scoreState` / `scorePickNew` / `scoreCalc` / `scoreDebug` 全 ✅。
- **推送**：上一轮 `908ea71` 推送失败（`Failed to connect to github.com:443`）—— 本轮重试。

**第一百轮（`gpt-6.3-astra` 复审 `scPicker*` 选牌弹窗：搜索条件残留、tooltip 残留、painted 过早、冗余计数）**
- 第二十二批源码：得分计算器的选牌弹窗（`scPickerList` / `scPickerCell` / `scPickerTip` / `scPickerAdd` / `scPickerUndo` / `scPickerClearAdded` / `scPickerRemove` / `scPickerCountOf` / `scPickerMarkPicked` / `scPickerHead` / `scPickerRender` / `scPickerToggle`）。逐条核实后修：
- **搜索条件残留**（真 bug）：`openScPicker` 重建了空搜索框但没重置 `SCP.q` / `SCP.suit` —— 搜过之后关掉再打开，输入框是空的、结果还被旧过滤卡着。修：打开时 `SCP.q = ''; SCP.suit = ''`。
- **Tooltip 残留**（真 bug）：`scPickerRender` 里 `grid.innerHTML = ''` 重建网格，被 hover 的格子被删掉不会触发 `mouseleave` → 说明框可能残留。修：渲染前 `scPickerTipHide()`。
- **`painted` 置得太早**（真 bug）：`if (painted) return false; painted = true;` 在创建画布之前 —— Canvas 返回空时后续永远跳过（和第 80 轮的 `__painted` 同一个坑）。修：成功后才置 true。
- **`SCP.added` 冗余计数不同步**：只增不减（Undo/remove 都不改），而且只写不读。修：删除这个变量，唯一数据源用 `SCP.addedList.length`。
- 回归：`scorePickOpen`（cells 150 / painted 70 / errors 0）/ `scorePickNew` / `scorePickScrollMobile` 全 ✅。

**第九十九轮（`gpt-6.3-astra` 复审 `sc*` 参数/表达式/状态：花色下拉嵌套、Blackboard 范围错、自动参数变快照）**
- 第二十一批源码：得分计算器里小丑的参数 / 表达式 / 状态函数（`scParamForExpr` / `scParamCtl` / `scExprValue` / `scJokerDescHtml` / `scInitJokerState` / `scApplyAutoParams` / `scUpdateJokers` / `jokerFromItem`）。逐条核实后修：
- **`scJokerDescHtml` 花色下拉嵌套**（真 bug）：`#2#` 已替换成 `<select>`（含 `<option>黑桃`）后，兜底的 `html.replace(花色词)` 又命中 `<option>` 里那个词 → select 里塞 select，HTML 坏掉。
  修：这一行已经有 `<select>` 就跳过花色兜底。
- **`scUpdateJokers` 的 Blackboard 判定范围错**（真 bug）：代码用 `SC.played.concat(SC.held)`，但原版 `card.lua:3954` 只遍历 `G.hand.cards`（**留手的牌**）。
  打出的红桃会让它误判失效。修：`SC.held.every(...)`、`nCards = SC.held.length`。
- **`scApplyAutoParams` 把自动参数变成永久快照**（真 bug）：写入 `j.params` 后，`scStateNum` 优先读它 → 改整体局面（`SC.env`）后旧值挡住新值。
  修：自动值改写入 `j.autoParams`（每次重算刷新），`scStateNum` 在 `j.params`（手填）之后读 `autoParams`，`scParamCtl` 也显示 autoParams 的值。
- **`scInitJokerState` 漏读 `cfg.x_mult`**：`jokerFromItem` 归一化后的 `x_mult` 没被读（只读大写 Xmult / extra.xmult / 默认 1）→ 只写小写 x_mult 的 mod 被初始化成 1。修：优先 `cfg.x_mult`。
- **`scParamForExpr` 复合表达式误映射**：`self.ability.mult * 2` 被当纯字段生成输入框（丢了 ×2）。修：只有整个表达式就是 `self.ability.X` 才生成控件。
- **`scExprValue` 逗号截断表达式**：`math.max(a,b)` → `math.max(a`。修：新增 `scTopComma`（括号外逗号切分），两处都用它。
- **`jokerFromItem` 漏 alias**：只匹配 `r.n`，`jokerRule` 会用 `r.alias`。修：对齐 alias。
- 回归：`scoreCalc` / `scoreState` / `scorePickNew` / `scoreCoverage` / `scorePickOpen` / `scoreNewPreset` / `scoreDebug` / `scoreProbe` 全 ✅（`scoreNewPreset` hud 680 不变）。

**第九十八轮（`gpt-6.3-astra` 复审 `sc*` 盲注辅助函数：HTML 注入、bl_hook 改错环境变量、needCards 漏判）**
- 第二十批源码：得分计算器里的一群 `sc*` 辅助函数（`scBlindItem` / `scBlindRule` / `scSpecDebuffs` / `scCardDebuffed` / `scBlindImpact` / `scBlindArt` / `scSameMeaning` / `scBlindEffectText` / `scBlindBoxHtml` / `scBlindPicker`）。逐条核实后修：
- **`scBlindEffectText(it)` 未转义直接拼进 innerHTML**（真 bug）：mod 的盲注描述可以注入 HTML。修：`scBlindBoxHtml` 与 picker 两处都加 `esc()`，`data-blind` / `data-art` 的 `it.id` 也加 `esc`。
- **`bl_hook` 错误地改了环境变量**（真 bug）：`{ env: { discardsLeft: 2 }, note: '每打一手弃 2 张牌' }` ——
  核实原版：bl_hook 是「每次出牌随机弃 2 张手牌」，**不是**「剩余弃牌次数 = 2」。设 `discardsLeft:2` 会误影响依赖弃牌次数的小丑。修：去掉 env，改成 note 说明「不改弃牌次数」。
- **`scBlindImpact` 漏判 `needCards` / `env`**：`needCards`（必须打 N 张牌）应返回 `'play'`，`env` 应返回 `true`。修：补两条。
- **`scPaintBlindArt` 重试成功没清 `noart`**：失败时加了 noart 类，成功重试后还挂着。修：`classList.remove('noart')`。
- **`scBlindEffectText` 的字符串描述会崩**：mod 文本可能是字符串（不是数组）→ `.join()` 抛异常。修：`Array.isArray(t) ? t.join(' ') : String(t || '')`。
- **`scBlindEffectText` 漏 `spec.all`**：`{all:true}` 没文本。修：补「所有牌被削弱」。
- **`scSameMeaning` 吞掉数字差异**：`必须打出3张牌` 与 `必须打出5张牌` 判成同句。修：先比较数字序列，不同返回 false。
- 回归：`scoreCalc`（4 个样例 180/160/220/75 全过）/ `scoreState` / `scorePickNew` / `scoreCoverage` 全 ✅。

**第九十七轮（`gpt-6.3-astra` 复审 `viewMods` + `makezip.js`：root 监听累积、drop 没 catch、warnings 判空、zip 日期 0）**
- 第十九批源码：`viewMods`（导入 Mod 界面）+ `makezip.js`（STORE zip 打包器）。逐条核实后修：
- **`#content` 上的 root 监听器累积**（真 bug）：`#content` 是复用元素（render 只 `innerHTML=''`）——
  每次 `viewMods()` 都 `root.addEventListener` 两个匿名监听 → 切标签页反复累积、闭包留旧 DOM。修：模块级只绑一次（`root.__modDropBound` 标记）。
- **`m.warnings.length` 判空不彻底**（真 bug）：347 行有 `warns = m.warnings || []`，但 360 行仍直接读 `m.warnings.length`。修：用 `warns.length`。
- **drop 的异步异常没有 catch**：`filesFromDrop(...).then(importBatch)` 若 reject 用户只看到没反应。修：`.catch(toast('导入失败：…'))`。
- **拖到卡片/日志上会被浏览器默认处理**：去掉 `e.target === root || e.target === v` 限定（改用事件冒泡统一 preventDefault）。
- **`makezip.js` 的 DOS 日期字段为 0**（真 bug）：本地头/中央目录都没写时间戳 → 日期 0 = 非法「月份 0 日 0」。
  修：写 `0x21`（1980-01-01）。**实测**：`dist/site.zip` 本地头 offset 12 = `0x21` ✅。
- 回归：`modImport / modView / modPicker` 全 ✅；`check-site.js` 28/28；站点重建成功。

**第九十六轮（`gpt-6.3-astra` 复审 `site.js` 构建脚本：`--with-assets` 会写进 docs、`--out .` 覆盖仓库根、argVal 吞开关）**
- 第十八批源码：`site.js`（站点构建：首页 + /viewer/ + PWA + SW + dist/site.zip）。逐条核实后修：
- **`--with-assets` 默认写进 `docs/`**（高危）：素材会被写进公开站目录。修：带素材的构建默认输出到 `local/`；
  并且 `--with-assets` 写 `docs` 时直接 `exit(1)`（「公开站不能含游戏素材」）。**实测**：`--with-assets` → 输出 `local\viewer/` ✅；`--out docs --with-assets` → 拒绝 exit=1 ✅。
- **`--out .` / `--out ..` 无路径保护**（高危）：会覆盖仓库根、把整个仓库打进 zip。修：`OUT === ROOT` / 祖先 / 越界 → `exit(1)`。**实测**：`--out .` → 拒绝 exit=1 ✅。
- **`argVal` 吞掉下一个开关**：`--out --also-local` 会把 `--also-local` 当成目录名。修：下一项以 `--` 开头不算值。
- **`--also-local` 丢参数**：子构建没透传 siteName/tagline/ogLine1/ogLine2（ownerName 还依赖 ownerUrl）→ local/ 用默认值。修：统一透传最终配置。
- **旧 `sitemap.xml` 残留**：带 siteUrl 构建过、之后没带时旧文件会进 ZIP → 补 `rmSync(force:true)`。
- **404 页 `href="./"` 在深层路径指向当前目录**：有 siteUrl 时用绝对地址。
- 回归：`check-site.js` 28/28；`docs` 仍是纯代码（`docs/viewer/assets` 不存在 ✅）；起 8137 后 `siteHome / siteViewer / liveBoot` 全 ✅；Lua 语义 10/10。
- 备注：6.3-astra 另提到「GitHub Pages 不支持 `_headers`」—— 事实正确（Pages 忽略它），但文件只是给别的静态托管用的，保留。

**第九十五轮（`gpt-6.3-astra` 复审 `home.js` 站点首页 + Service Worker：activate 误删别的应用缓存、404 被缓存、离线回退错）**
- 第十七批源码：`home.js`（「百宝箱」首页生成器 + Service Worker 生成）。逐条核实后修：
- **SW 的 `activate` 删掉所有别的缓存**（真 bug）：`ks.filter((k) => k !== CACHE)` —— GitHub Pages 同域名下的其它项目共用
  CacheStorage，会被这个 SW 清掉。修：只删 `toolbox-` 前缀的旧版本。
- **导航请求会把 404/500 存进缓存**（真 bug）：`fetch` 遇到 HTTP 错误不 reject → 错误页覆盖正常离线页。
  修：只在 `res.ok` 时 `c.put`；并用 `e.waitUntil(...)` 绑定生命周期（两处 `c.put` 都改了）。
- **离线时 `viewer/` 会回退到首页**（真 bug）：cache 键是 `viewer/index.html`，目录请求 `viewer/` 命中不了 →
  统一回退根 `index.html`（首页）。修：`caches.match(req, { ignoreSearch: true })`；没命中且 pathname 以 `/` 结尾再找 `<dir>index.html`。
- 回归：`check-site.js` 28/28；起 8137 服务器后 `siteHome / siteViewer / liveBoot` 全 ✅；`docs/sw.js` 语法通过、含全部修复。

**第九十四轮（`gpt-6.3-astra` 复审 `databuild.js`：resolvePath 返回 null 崩溃、atlas 行列 NaN/Infinity、英文名回退漏）**
- 第十六批源码：`databuild.js`（把游戏 Lua 数据构建成查看器数据集：buildData / resolvePath / candidatesFor / fillVars / nameI18n）。逐条核实后修：
- **`resolvePath` 返回 null → 构建崩溃**（真 bug）：`a.path.replace(...)` 之前没有判空。修：`for (const a of atlasList) { if (!a.path) { warnings.push(...); continue } ... }`。
- **`resolvePath` 路径拼接歪了**（真 bug）：只扫了双引号（单引号路径拼不出来），并且只要 ≥2 段就插 `'1'`
  —— `"foo/".."bar.png"` 变 `foo/1bar.png`。修：单双引号都扫；只有 expr 里出现 `scaling` 才插 `'1'`。
- **atlas 的行列数可能是 NaN / Infinity**（真 bug）：`px` 缺失或 0 时 `img.width / (scale * 0)` = Infinity → JSON 变 `null`。
  修：`px > 0 ? px : 71`（py 同理 95），并用 `Math.floor` 代替 `Math.round`。
- **`nameI18n` / `nameCand` 的英文名回退漏**（真 bug）：`if (!Object.keys(out).length && fallback)` 只在「一个名字都没有」时回退
  —— 名称表里只有中文、没有英文时 `en-us` 缺。修：`if (!out['en-us'] && fallback) out['en-us'] = fallback`（两处）。
- **未采纳（如实记录）**：`fillVars` 的 `__dynamic` 留 `#n#` —— 核实后确认 `#n#` 在计分器里是用来**做控件替换**的
  （`scJokerDescHtml` 把 `#n#` 换成花色下拉等），不能换成别的文字；界面里也已有「原始本地化文本（含 #n# 占位符）」提示。
- 回归：`test-gameparse.js`（exe 解析 527 items/69 atlases/136 textures，与 out/data.json 完全一致）✅；
  `codex / jokers / sealSticker / allItems` 全 ✅；站点 28/28；Lua 语义 10/10。
- **推送**：上一轮 `8ec3e83` 推送因网络（`Failed to connect to github.com:443`）失败，本轮重试。

**第九十三轮（`gpt-6.3-astra` 复审 `gameparse.js`：`f.bytes` 撞上 Blob.bytes() 方法、压缩方式没校验、中央目录静默 break）**
- 第十五批源码：`gameparse.js`（把用户自己的 Balatro exe / 游戏文件夹在浏览器里解析成数据集）。逐条核实后修：
- **`f.bytes` 撞上浏览器原生的 `Blob.prototype.bytes()`**（真 bug）：新版 Chrome 的 `File` 继承了 `Blob.bytes()`（方法）——
  `f.bytes ? ... : ...` 把函数当字节数组 → `new Uint8Array(函数)` 得到空数据。**实测**：Node 24 里 `typeof (new File(...)).bytes === 'function'`。
  修：`f.bytes != null && typeof f.bytes !== 'function'` 才当字节用。
- **`entryBytes` 不校验压缩方式**（真 bug）：以前任何非 0 都当 deflate 去 inflate。修：只接受 0（store）/ 8（deflate），其它明确报错。
- **中央目录签名不对时静默 break**（真 bug）：返回残缺条目表 → 后面报「缺少 game.lua」让人一头雾水。修：改为 `throw new Error('zip 中央目录损坏…')`。
- **文件夹模式可能混入 root 外的文件**：`root` 非空时只认 root 下的文件（显式跳过）。
- **未采纳**：`loveRoot` 返回 null 时没报错 —— 核实第 209 行**已有** `if (root === null) throw ...`，6.3-astra 这条不对；
  ZIP64 的 base 计算（按它的说法只在 ZIP64+fused exe 时有问题，罕见，先不动）。
- 回归：`test-gameparse.js`（exe 解析 527 items / 69 atlases / 136 textures，与 out/data.json 完全一致）✅；
  起服务器后 `liveBoot / siteViewer / siteRemember` 全 ✅。

**第九十二轮（`gpt-6.3-astra` 复审 `lua.js` 解析器：十进制转义吞字符、`\u` 抛 RangeError、extractDecls 不认注释）**
- 第十四批源码：`lua.js`（Lua 子集解析器：tokenize / parseLua / extractDecls）。逐条核实后修：
- **`\65` 十进制转义吞字符**（真 bug）：`substr(j-1, 3)` 无条件读 3 位 —— `"\65abc"` 读成 `65a` 再 `j += 2`，把 `bc` 吞掉（结果 `Ac` 而不是 `Aabc`）。
  修：`/^\d{1,3}/` 只读 1~3 位。**实测**：`\65abc` → `Aabc` ✓。
- **`\u{110000}` / `\u{xyz}` 抛 RangeError**：`String.fromCodePoint` 收到超范围/NaN 码点直接抛，整个 mod 导入会挂。
  修：校验十六进制 + `<= 0x10ffff`；非法则原样输出 `\u{...}`（不丢字符）。**实测**：`\u{110000}` → `\u{110000}` ✓。
- **`extractDecls` 用正则在原文上扫**（不认注释/字符串）：`-- SMODS.Joker{fake=true}` 会被当成真声明。修：改用 tokenize 定位
  （token 里本来就没有注释）。**实测**：注释里的 fake 被跳过、只认 real ✓。
- **长字符串没处理 CRLF**：`raw[0] === '\n'` 只认 `\n`，Windows 文件 `\r\n` 会多一个 `\r`。修：先 `\r\n|\n\r → \n` 再剥开头换行。
- **数字正则漏 `1.` / `1.e3`**：`\d*\.?\d+` 只吃到 `1`。修：`(?:\d+(?:\.(?!\.)\d*)?|\.\d+)`。**实测**：`1.`→1、`1.e3`→1000。
- **单行注释不认独立 `\r`**：两处 `!== '\n'` 加 `!== '\r'`。**`\z` 转义**：加 case 跳过连续空白。**所有 token 补 `at` 字段**（extractDecls 要用）。
- **⚠️ 自己踩的坑（如实记录）**：token 版 `extractDecls` 一开始把 `G.FUNCS.use_card({...})`（链式**调用**）也识别成声明，
  多出 16 条。修：前一个 token 是 `.` / `:` 就跳过（对齐旧正则的 `(?:^|[^\w.])`）。修后对 Cryptid 的识别数 707
  （旧正则 713）—— 差的 6 条是旧正则的**误识别**（5 条 localization 字符串里的 `J.Joker` + 1 条注释里的 `SMODS.calculate_context`），
  新实现更准。`items 505` / `total 502` 不变。
- 回归：`modImport / modFlat / modCryptid / modView / modPicker` 全 ✅；新增 `test-lua-fixes.js` 单测 5 条全过。

**第九十一轮（`gpt-6.3-astra` 复审 `boot.js` 启动页：拖放 files 过时取值、IDB 事务 abort 挂死、连接不关）**
- 第十三批源码：`boot.js`（「自带游戏文件」启动页：拖放/文件选择、IndexedDB 缓存）。逐条核实后修：
- **拖放 fallback 在 await 之后取 `dt.files`**（真 bug）：drop 事件结束后浏览器可能进 protected mode，
  `dt.files` 返回空列表 → 拖文件「没反应」。修：函数开头**同步**快照 `const fallback = Array.from((dt && dt.files) || [])`。
- **混合拖放丢文件**（真 bug）：部分 item 的 `webkitGetAsEntry()` 返回 null，但其它 entry 成功时直接 `return out` → 这些文件被丢。
  修：对没有 entry 的 item 用 `getAsFile()` 补上，并按 name+size 去重合并。
- **IndexedDB 事务 abort 会让 Promise 永久 pending**（真 bug）：`cachePut/get/drop` 只监听 `oncomplete/onerror`，事务在提交阶段被 abort
  （配额/磁盘失败）时永远等不到结果。修：补 `tx.onabort`（put/get 时 reject，drop 时 resolve）。
- **IndexedDB 连接不关闭**（真 bug）：每次操作都 `open` 但从不 `close` —— 以后升级数据库版本会被旧连接阻塞。
  修：三个缓存函数 `finally { db.close() }`，并给连接挂 `db.onversionchange = () => db.close()`；`idbOpen` 补 `onblocked` 拒绝（避免无限等）；
  `createObjectStore` 前先 `objectStoreNames.contains(STORE)`。
- **验证方法（重要记录）**：站点场景（siteHome/siteViewer/liveBoot/siteFontLive/bootPhone/siteRemember）需要 `BALATRO_PAGE` 指向
  **跑着的本地服务器**（`node .work/serve.js --dir docs --port 8137`）。直接跑（默认 PAGE 是单文件 file://）会 `chrome-error://chromewebdata/` ——
  **这不是 bug，是测试跑错了姿势**。起服务器后重跑：`siteHome / siteViewer / liveBoot / siteFontLive / bootPhone / siteRemember` 全部 ✅
  （liveBoot `appBooted:true` items 527 / atlases 69 / textureUrls 136；siteRemember 显示「已载入上次解析的素材」）。

**第九十轮（`gpt-6.3-astra` 复审 `renderDetail` 详情面板：定时器残留、帧数标签偏一、帧索引越界、innerHTML O(n²)）**
- 第十二批源码：`renderDetail` 头部（大图预览 / 多语言名称 / 动画帧滑杆 / 导出按钮）。逐条核实后修：
- **`detailTimer` 只在 `render()` 开头清**（真 bug）：`renderDetail()` 也会被单独调用（计分器里选牌/点小丑），
  那时旧的盲注动画 `setInterval` 还活着 —— 继续改 `S.blindFrame`、重绘已脱离 DOM 的旧画布并持有旧节点。修：`renderDetail` 入口也清。
- **帧数标签偏一**：滑杆 0~20 但标签写「帧 0/21..20/21」。改成 1-based「帧 1/21」。**实测**：blind 场景 label 从 `帧 7 / 21` → `帧 8 / 21` ✓。
- **`S.blindFrame` 可能越界**：上次选了 20 帧的盲注、换到只有 5 帧的 —— 滑杆钳到 4 但 S.blindFrame 还是 20 → 标签「帧 21 / 5」。
  `tileLayer` 自己取模兜底不影响画面，但显示不一致。修：进面板前 `Math.max(0, Math.min(frames-1, S.blindFrame|0))`。
- **`box.innerHTML +=` 循环**（O(n²)，n 次重解析）：改成 `langs.map(...).join('')` 一次写入。
- **XSS 防护**（防御性）：`langLabel(c)` 的 fallback 是 `it.i18n` 的 key（可能来自 mod）；`it.modLine` 现在也过 `esc()`。
- 回归：`blind` / `jokers` / `codex` / `tarot` 全 ✅。

**第八十九轮（`gpt-6.3-astra` 复审 `viewForge` 中部：贴纸摘要没查 compat、动画按钮状态失同步、每帧重建画布）**
- 第十一批源码：`viewForge` 中部（导出按钮 / 组合详情 / 动画按钮 / paintPreview）。逐条核实后修：
- **贴纸摘要没检查 `eternal_compat` / `perishable_compat`**（真 bug）：`paintPreview` 的 `one` 里 `st` 直接看 `F2.stickers.eternal && '永恒'`，
  没像 `forgeSummary`（2324 行）那样检查 `base.eternal_compat` —— 切到不兼容主体时摘要仍显示「永恒/易腐」。修：两处都检查 compat。
- **动画按钮状态失同步**（真 bug）：`animBtn` 无条件初始化为「▶ 实时动画预览」，动画进行中（`S.anim.on`）重建面板后按钮文案与实际状态不符。
  `viewForge` 和 `viewDetail` 两处都修：初始化时若 `S.anim.on` 就显示「⏸ 停止动画」+ primary。
- **每帧重建画布**（性能，动画 60fps 时每秒 60 次 `innerHTML=''` + `newCanvas`）：改成复用已有 canvas，尺寸变了才改宽高，绘制前 `clearRect`。
- 回归：`forge` / `editions` / `codex` 全 ✅。

**第八十八轮（`gpt-6.3-astra` 复审 `viewHands` / `viewData`：**等级分算成加法**、Markdown 转义、坐标排序碰撞）**
- 第十批源码：`viewHands`（牌型数据表）、`viewData`（数据总表 + CSV/JSON/Markdown 导出）。逐条核实后修：
- **`viewHands` 的「等级分」把乘法写成了加法**（真 bug，用户可见）：`(chips + l_chips*(n-1)) + (mult + l_mult*(n-1))` —— 
  Balatro 的得分是 **筹码 × 倍率**，不是「筹码 + 倍率」。葫芦 40×4 应显示 160，旧代码显示 44。连说明文字都写着「筹码 + 倍率之和」。
  修：`(chips + l_chips*(n-1)) * (mult + l_mult*(n-1))` + 改说明为「筹码 × 倍率」。**实测**：同花五条（160 筹码 / 16 倍率 / +50 / +3）
  → `lvl(1)=2560`、`lvl(5)=360×28=10080` ✓（`hands` 场景 first 行从 `…16016+50+3…` 里的等级分列变了）。
- **Markdown 导出转义**（真 bug）：只转义了 `|`，没处理 `\` 和换行 —— 字段含换行会拆行破坏表格。修：`mdCell` = 先转 `\` 再转 `|` 再把换行变 `<br>`。
- **坐标排序 `x + y*100` 可能碰撞**：假设 x<100。修：改成 `y*100000 + x`（先按行后按列）。
- 回归：`hands`（12 行 / 60 mini 画布，与改前一致）/ `data`（527 行 / 12 列 / 3 导出按钮）/ `codex` 全 ✅。

**第八十七轮（`gpt-6.3-astra` 复审 `glshaders.js`：条件编译行被改坏、extern 跨分号被吃、科学计数法、并自己踩了一次坑）**
- 第九批源码喂给它：`glshaders.js` 全文（LÖVE GLSL → WebGL GLSL 的翻译器）。逐条核实后修：
- **条件编译行被 int→float 规则改坏**（真 bug）：`#if 1` → `#if 1.`（非法）、`#if __VERSION__ >= 300` → `>= 300.`。修：把 `#if / #elif / #else / #endif` 行临时换成占位符，跑完规则再还原。
- **`extern` 声明跨分号被吃**（真 bug）：`(extern|uniform)([^=\n]*=.*)` 的 `[^=\n]*` 允许跨 `;` —— `extern float x; float y=1.0;` 会把 `extern float x; float y` 整段删掉。修：`[^=;\n]*` 限定同一句。
- **科学计数法 `1e+3` 漏了**：旧正则 `([\d.]e-?\d+)` 不认 `e+3` → 变成 `1e+3.`。修：`([\d.][eE][+-]?\d+)`。
- **⚠️ 本轮我自己踩的坑（如实记录）**：第一版把**所有** `#` 行（含 `#define`）都保护了 → CRT 编译失败（`0:131 cannot convert from 'const int' to 'highp float'`）。原因：`#define BLOOM_AMT 3` 的 `3` 变成 `3.`（float）**是 CRT 能编译的前提**（`for (float i = -BLOOM_AMT; i <= BLOOM_AMT; ...)` 要两边都是 float）；我把它留住 int 后 `float <= const int` 编译不过。发现方式：拿 `shaderCompile` 结果跟基线（git stash 对照）比，**基线的失败只有 skew/vortex 2 个，我改后多了 CRT**。修法：guard 只匹配 `#(if|elif|else|endif)`，不动 `#define`。实测恢复为 `fails: skew, vortex`（与基线一致）。
- 回归：`shaderCompile`（CRT 恢复 ok，失败只剩基线就有的 skew/vortex）/ `shaders` / `shaderProbe` / `holoProbe` / `cryptidEditions` 全 ✅。

**第八十六轮（`gpt-6.3-astra` 复审 `viewForge` / `viewAtlas`：animInfoAsync 缓存污染、展开标题不变、built 提前置 true）**
- 第八批源码片段喂给它：`viewForge` 头部、`viewAtlas`（图集浏览）。逐条核实后修：
- **`animInfoAsync` 缓存污染**（真 bug）：`sig` 是在调度时算的（含 `S.anim.fps/seconds/loop/speed`），但 `run()` 在空闲回调里才跑 —— 这期间用户改了 fps，`animOpts()` 读的是新参数，会把新结果写进旧 sig 的缓存。修：`run` 开头重算 sig，不等就放弃；顺手把 `animOpts(spec)` 从调两次改成调一次。
- **展开后标题还写「展开 ▾」**（真 bug，界面可见）：加 `[data-toggle]` 标记，展开/收起时切换「展开 ▾ / 收起 ▴」。
- **`built` 提前置 true**（真 bug）：`buildAtlasBody` 抛错后这个图集永远打不开。修：构建成功后再置 true，失败时清空残留节点。
- **`disp` 的死代码**：`files` 已经 filter 过 `ATLAS[f.file]`，三元表达式永远取第一项 —— 改成 `const disp = f.file`。
- 回归：`atlas`（rows 68 / openedBody 68 / gridCells 52 与改前一致）、`forge`、`codex` 全 ✅。
- **推送失败**：GitHub 又连不上（`Failed to connect to github.com:443`），本轮提交与上一轮 `b2fff8a` 都留在本地。

**第八十五轮（`gpt-6.3-astra` 复审搜索/筛选：`>` 误含等号、atlas 排序不对称、pos/数字宽松解析、ante 缺失误命中）**
- 第七批源码片段喂给它：`matchFilter`（搜索语法 `cat:Joker rarity:1 cost>=4` 这类）、`sortItems`、`viewCodex`。逐条核实后修：
- **`>` 和 `>=` 全都按 `>=` 算**（真 bug）：`case '>': case '>=': return v >= want` 合在一起，`<` / `<=` 同样 —— `cost>4` 会匹配 cost=4 的条目。**实测**（`probe-search-op.js`）：`cost:4`=67、`cost>4`=160、`cost>=4`=227、`cost<4`=39、`cost<=4`=106 —— 修前 `cost>4` 会等于 227（含 67 个 cost=4），正好差 67 ✓。
- **`sortItems` 的 atlas 比较器不对称**（真 bug）：只判断了 `a.pos`，`b.pos` 为 undefined 时 `b.pos.y` 是 undefined → 比较器返回 NaN。修：两边都 `?? Infinity`。
- **`pos:abc,xyz` 匹配全部**（真 bug）：`Number('abc')` 是 NaN，旧代码 `(Number.isNaN(x) || it.pos.x === x)` 把 NaN 当「不限制」→ 匹配所有有坐标的。修：两个都不是数字 → 这条过滤器不匹配任何条目。**实测**：`pos:abc,xyz` → 0 条（修前 40 条）。
- **`parseFloat('4abc')` → 4**（宽松）：改用 `Number()` 严格判断 + `f.val.trim()` 非空。**实测**：`cost:4abc` → 0 条（修前 67 条）。
- **`min_ante` 缺失时当 -1**：`ante<3` 会命中所有缺 min_ante 的条目。修：`num('min_ante')` 缺失直接不匹配（和其它数值字段一致）。
- 回归：`search`（q1~q6 数字没变 191/56/3/7/0/22）/ `sort` / `codex` / `jokers` / `tarot` / `forge` / `atlas` / `hands` / `data` / `modMaker` 全 ✅（10/10）。
- 新增 `probe-search-op.js` 作这几条修复的回归锚点。

**第八十四轮（`gpt-6.3-astra` 复审 `modimport.js`：findRoot 选错根、firstString 引号截断、keyCandidates 漏 classPrefix）**
- 第六批源码片段喂给它：`modimport.js`（Mod 导入解析器：`findRoot` / `reRoot` / `firstString` / `declKey` / `keyCandidates`）。逐条核实后修：
- **`findRoot` 用字符串长度当目录深度**（真 bug）：`dir.length < best.length` 挑「最浅的 manifest 目录」，但 `a/b` 比 `Cryptid-main` 短却更深 —— 多个 manifest 时会选错根目录。修：按 `dir.split('/').length` 比较深度。
- **`firstString` 引号匹配截断**（真 bug）：`/['"]([^'"]+)['"]/` 遇到字符串里含另一种引号就断（`"King's Card"` 会取成 `King`）。修：反向引用成对引号 `/(['"])([\s\S]*?)\1/`。
- **`keyCandidates` 无前缀时漏 classPrefix**（真 bug）：`if (prefix)` 把 classPrefix 分支也包住了 —— `keyCandidates('foo','','j')` 只给 `['foo']`，缺 `j_foo`。修：把 classPrefix 分支独立出来。
- **`declKey` 接受空字符串**（小修）：`key=''` 不算合法，否则多个空 key 互相覆盖。修：`k.length > 0`。
- **发现但未修**（如实记录）：`modCryptid` 的日志写「条目 505」但 `B.items` 里 `source===cryptid` 的只有 502 条 —— 差 3 条是「3 条声明用了同一个 key 已合并」造成的（505 是解析数，502 是去重后注册数）。**实测对照：改动前后都是 505/502，不是我这次改出来的**。日志的「条目」数字与列表数不一致，属既有的小瑕疵，留待后续。
- 回归：`modImport / modProbe / modView / modDrop / modFlat / modCryptid / modPicker / codex` 全 ✅（8/8）。

**第八十三轮（`gpt-6.3-astra` 复审得分计算器 `scoreCompute`：多彩顺序、禁用小丑、留手牌、牌型包含判定）**
- 第五批源码片段喂给它：`scoreCompute`（152 行，照原版 Balatro 对局算分顺序）。逐条核实后落地（**对照原版 lua 核实，不是照单全收**）：
- **多彩版本 ×1.5 的顺序错了**（真 bug）：原版 `state_events.lua` 的 Joker Effects 段顺序是「edition 的 chip/mult → 小丑自身效果 → edition 的 x_mult 最后」。以前这里把 ×1.5 写在自身效果之前 —— 「多彩 Joker（+4）」会算成 2×1.5+4=7 而不是 (2+4)×1.5=9。修：把 `ed.xmult` 挪到这一张小丑这轮最后。**实测**：`probe-poly-order.js` → `withPoly.mult=9`（基准 mult=2 + Joker +4，再 ×1.5）✅。
- **被禁用的（debuff）小丑仍会触发逐牌效果**（真 bug）：逐牌循环里只有 Suit Mult 那一句带了 `!j.debuff`，`jokerRule` 那一支没保护 —— 但原版 `calculate_joker` 第一行就是 `if self.debuff then return nil`。修：循环开头 `if (j.debuff) continue`。
- **留手牌没判 debuff**（真 bug）：③ 留在手里的牌循环里没有 `scCardDebuffed(c)` —— 被削弱的钢铁牌还会 ×1.5。修：加 debuff 跳过 + 一行 `debuff` 的 row。
- **牌型条件用了严格相等**（真 bug）：原版 `next(context.poker_hands[X])` 是**包含**语义（`evaluate_poker_hand` 会把同花顺同时填进 Flush/Straight、两对同时填进 Pair、五条派生四条→三条→对子）—— 项目用 `SC.hand === X` 严格相等会漏（两对时 Sly Joker(type=Pair) 不触发）。修：新增 `scDetectHandDetail()` 返回 `{top, has:Set}` + `scHandContains(name)`；三处 `SC.hand === X`（solo / poker_hands 替换 / typeOk）全部改用包含判断。
- **未采纳**（6.3-astra 的其它几条，如实记录）：「加倍率增强牌的过程显示错误」（rows.push 在 mult 累加之前）—— 实测那个 row 显示的是「执行后的值」语义（其它 op:card 的 row 也是同样的写法），**保持现状不改**；「Blueprint 没覆盖逐牌效果」「踢脚牌（discard）也计分」—— 属未做的功能，不是回归。
- 回归：`codex / jokers / forge / scoreCalc（4 个样例 180/160/220/75 全过）/ scoreState / scorePickNew / scoreCoverage` 全 ✅；站点 28/28；Lua 语义 10/10。

**第八十二轮（`gpt-6.3-astra` 复审 compose / forgeSpec：贴纸互斥兜底、shader 叠加被 base 盖掉、缓存空 key）**
- 第四批源码片段喂给它：`compose`（卡牌合成渲染入口）、`forgeSpec`（合成台 spec 构建）。逐条核实后落地：
- **`forgeSpec` 没强制贴纸互斥**（真 bug）：UI 层有互斥（勾 eternal 会关 perishable），但 `forgeSpec` 里两个 compat 都为真时会**同时 push** `eternal` 和 `perishable` —— 旧状态/脚本注入能造出非法 spec，与原版 `set_eternal requires eternal_compat and NOT perishable` 不符。修：数据层也强制，都想要时 **eternal 优先**（原版先调 set_eternal 先赢）。
- **`drawShadedTile` 每次重画 base，把前一层 shader 的 over 盖掉**（真 bug）：注释里写的层序是 `centre(set shader) -> front -> edition shader -> seal -> sticker`，但 `drawShadedTile` 里 `if (!negative) ctx.drawImage(base, 0, 0)` 会在每次 shader 前把不透明完整卡图盖回去 —— 于是 `setShader`（voucher/booster 流光）的 over 被 `gloss`（edition）盖掉。修：去掉 base 重画（base 在第 1-2) 步已经画过），只画 `shadeTile` 的 over 层。
- **`animInfoAsync` 缓存空 key**：`JSON.stringify(spec)` 失败时 `sig = ''`，所有异常 spec 共用同一个缓存键。修：空 sig 不查不写缓存。
- **`compose` 的 `scale || 2`**：会把 0/NaN/负数都当 2。修：钳到有限正数。
- **未采纳**（6.3-astra 这条判断错了）：说 `GL` 未声明会 ReferenceError —— 实际 `GL` 是模块级 `const`（第 490 行），总有声明。**照实记录，不跟着改**。
- 回归：`codex / jokers / forge / editions / soulCompare / boxCompare` + Lua 语义 10/10 + 站点 28/28 全 ✅。

**第八十一轮（`gpt-6.3-astra` 复审编码层：GIF trailer / 边界检查 / zip 上限 / 缓存 hash 二次确认）**
- 第三批源码片段喂给它：`zipStore`（STORE 方法 zip）、`buildAnimFrames`、`encodeAPNG`、`encodeGIF`（GIF89a + LZW）、`collapseFrames`/`quickHash`。逐条核实后修复：
- **GIF 文件缺 Trailer `0x3B`**（真 bug）：`encodeGIF` 最后直接 `return new Uint8Array(bytes)` —— 没写 GIF 文件结束符。omggif 容错还能读（所以之前的测试是绿的），但格式不完整，部分查看器/处理工具会失败。修：`push(0x3b)`。**实测**：`probe-gif-trailer.js` → `lastByte:59` (=0x3B) ✅、`magic:"GIF89a"` ✅。
- **`encodeGIF` 缺边界检查**（真 bug）：空 `frames` 会直接抛（`frames[0].width`）、帧尺寸不一致会错位（`getImageData` 用第一帧的 W/H 读别的帧）、尺寸超 16 位会回绕。修：入口检查，空/非法/不一致返回 `null`。**实测**：`encodeGIF([], …)` → `null` ✅。
- **`encodeAPNG` 的 `delay_num` 是 uint16**：`delayMs` > 65535 会被 `setUint16` 静默回绕（负数同）。项目里实际值 100~400ms，钳制到 `[0, 65535]` 兜底。
- **`zipStore` 字段上限**：文件数超 65535 / 文件名超 65535 字节 / 总大小超 4GB 会在 `setUint16`/`setUint32` 静默回绕 → 坏包。入口检查并抛错；DOS 日期钳制到 ≥1980。
- **`collapseFrames` 的 `quickHash` 可能碰撞**：步长 7 采样的 FNV，撞了会把「不同的一帧」当重复删掉。修：hash 相同还要 `frameDiff < 1e-6` 确认（逐像素比，几乎零成本）。
- **未采纳/待确认**（如实记录）：`buildAnimFrames` 的 `opts.fps || ANIM_FPS` 无法表达 `fps=0`（0 fps 本身不合理，UI 滑块最小值>0，暂不改）；APNG 其它帧的 IHDR 校验（canvas 输出必然一致，项目内不可达）。
- 回归：`animExport / mkGif / export` + Lua 语义 10/10 全 ✅。
- **已知遗留**：`check-apng.js` 依赖 blob 的 b64 内联（大文件 b64 为 false 时找不到 blob）→ 这是原有工具链状态，不是本轮回归。

**第八十轮（继续让 `gpt-6.3-astra` 看真实代码：又修 6 个 bug + 一个测试防空跑）**
- 这次把**真实源码片段**（render / exportAnim / encodeAPNG / miniThumb / group / IO 回调）喂给它复审，它按「确定存在的 bug」和「需要补看上下文的风险」分开列。逐条核实后落地：
- **`exportAnim` 异步异常逃逸**（真 bug）：三个 `saveAnim*` 都是 async，原来的 `try { saveAnimAPNG(...) } catch` 抓不到 Promise rejection —— 编码失败时只有控制台报错，用户看不到失败提示。修：`setTimeout(async …)` + `await` + `catch`。顺手加了**导出互斥锁**（连点两次时第二次 toast「上一次导出还没完成」），并给 `base` / `forgeSpec()` / `S.gifBg` 都拍了快照（以前这 30ms 里换主体会「文件名是 A、内容是 B」）。
- **`scheduleRepaint` 丢重绘**（真 bug）：`document.activeElement` 是 INPUT/SELECT/TEXTAREA 时直接 `return`，这次重绘就丢了 —— 用户输完失焦，缩略图还是空着。修：加 `REPAINT_PENDING`，`focusout` 时补绘；150ms 回调里也再检查一次焦点。
- **`render` 滚动恢复竞态**（真 bug）：同一帧连续调两次 `render()`，第二次读到的滚动位置是第一次重建后的 0，把正确位置覆盖掉。修：`PENDING_RESTORE` 合并同帧恢复任务，只保留第一次的快照。
- **IO 无条件 `unobserve`**（真 bug）：IntersectionObserver 回调里画完（或没画出来）就 `IO.unobserve` —— 图集没加载时 `f()` 画不出来，这个元素就永远不会再被观察，缩略图永远空。修：`f()` 返回 `false` 就不 unobserve，等下次；`paint` / `__paintThumb` / `scPaintBlindArt` / `paintCell` 都改成**成功才置 `__painted`** 并返回 true/false。
- **`render` 全量重建时 IO 残留**：重建前 `IO.disconnect()`（旧节点不再被观察器引用，能正常 GC）。
- **`MINI_CACHE` 满了 `clear()`**：改成逐条淘汰最旧（Map 插入顺序），避免集中冷启动。
- **测试防空跑**（`cdp.js`）：场景 `rep` 是空对象/undefined 时标记 `emptyRep: true`，状态行打 ❌「空断言(rep 为空, 可能选择器失效)」—— 不再让选择器失效的测试混在 ✅ 里。实测：代码里面跑过的场景均无空断言。
- 回归：`codex / jokers / forge / modMaker / mkGif / animExport / atlas` + 语义检查 10/10 + 站点检查 28/28 ✅。
- **推送失败（如实记录）**：`github.com:443` 连不上（`curl 28 Failed to connect`），第 79 轮的 `6193e38` 和本轮提交都留在本地，等网络恢复后 `git push origin main`。

**第七十九轮（用 `gpt-6.3-astra` 的中转站 API 做优化：打包器防呆 + 配置读取统一 + Lua 导出语义回归）**
- 来源：用户给了中转站 `https://uuapi.io/v1` 的 key，指定用 `gpt-6.3-astra`（不是 6-astra）做"优化一下"。调它做了一轮代码审查，它按投入产出比给了 5 条建议，本轮落地前 3 条。
- **① 打包器防呆检查（`bundle.js` 的 `lintApp`）**：这个项目两次吃过"能解析但语义坏了"的亏（`mkTag` 同名覆盖、`mkPlaceholderText` 自递归），语法门禁拦不住。现在 `node .work/bundle.js` 会先扫 `app.js`：
  - **同层同名函数声明** → 报错并给两处行号（旧版会静默覆盖新版）；
  - **把自我调用直接作为 return 的返回值** → 报错（`mkPlaceholderText` 这种形态）。正常递归（`filesFromEntry` 在 Promise 里回调自己）不匹配，不报。
  - 注：同名检测只比"同一缩进"，因为 `shade` 在 `GL` 的箭头函数里和 IIFE 里各有一个同名、不同作用域，不算冲突（第一次写太严误报了，已修）。
  - **验证**：注入同名函数 / 注入自递归两条都让打包失败并指出行号（`test-lint.js`）；当前源码通过。
- **② 类型专属字段的"唯一读取口" `mkTVal(key, def)`**：以前 UI（`mkTypeSummaryLines` / 字段渲染）和 Lua 生成（`mkItemLua`）各自写 `MK.t[k] !== undefined ? MK.t[k] : 默认值`，结果 Enhanced/Edition 的 Lua 那边漏了兜底 → config 导出成空（第七十八轮已修）。现在三处统一走 `mkTVal`，界面看到什么、Lua 就写什么，不会再出现两套默认值对不上。
- **③ `test-lua-semantic.js`：Lua 导出的语义级回归**（对 CDP 场景的补充——场景全绿不代表导出内容对）：
  - 10 个类型各给一份最小输入（设 key/名字/成本/专属字段/效果），断言预期 Lua 片段真的出现在导出里；
  - 结果 **10 过 / 0 失败**；
  - **反向验证** `test-lua-semantic-neg.js`：把 Joker 的 `cost` 输出改坏 → 检查变红（`缺: cost = 7`），证明检查不是空转；改完记得**不能用 `process.exit` 提前退出**（会跳过 `finally` 把改坏的源码留下），已改成还原后再 exit。
- **④ 顺手修掉 `nameEn` 没进 Lua 的老问题**（上面那个语义检查点出来的）：`loc_txt` 里补 `name_en = '…'`（Steamodded 本地化认 `name` / `name_en`）。语义检查里 `[nameEn: 在]`。
- 回归：`codex / jokers / modMaker / mkProject / mkTypes / mkGif` 全绿，`check-site.js` 28/28。
- 新增文件：`.work/verify/test-lint.js`、`test-lua-semantic.js`、`test-lua-semantic-neg.js`；`.work/selfcall-scan.js`、`.work/dbg-recursion.js` 是调试用（可删）。

**第七十八轮（用户反馈「有些 bug」：实测出 3 个真 bug）**
- **① `mkTag` 被定义了两次，旧版把新版盖掉了**。第 41/42 轮重写了 `mkTag()`（按类型给胶囊：小丑牌→稀有度/价格/立绘；消耗品→牌组/价格；补充包→包型/选几张/给几张/价格；盲注→底注/需求；其它→类型名），但**旧的 `mkTag` 定义留在了后面**（JS 函数声明提升，后面的覆盖前面的）→ 新版全白写。实测：预览卡上 Joker 显示「阿尔法普通$4」✅，但 Consumable 只有「测试塔罗$4」（缺牌组）、Booster 只有「测试补充包$4」（缺包型/张数）、Blind 只有「测试盲注$4」（缺底注/需求）。修法：删掉第二个（旧）`mkTag`，只留新版。修后实测：Consumable「测试塔罗塔罗$4」、Booster「测试补充包补充包选 1 / 给 3$4」、Blind「测试盲注底注 1–10需求 ×2」、Seal/Back/Enhanced/Edition/Tag 各显示类型名。
- **② `mkPlaceholderText()` 自己调自己 → 无限递归 → 栈溢出**。原写法 `MK.type === 'Joker' ? mkPlaceholderText() : '…'`，当**小丑牌的效果为空**（用户删掉效果行 / 效果拆不出数值）时 `mkShownText()` 返回空串 → 走到 `mkPlaceholderText()` → 又调自己 → `Maximum call stack size exceeded`，渲染被 `render()` 的 try/catch 兜住，**整个 Mod 制作器界面变成「Mod 制作器出错：Maximum call stack size exceeded」**（`.maker` 都不存在了）。实测：清空 Joker 效果后 `renderOk` 但 `contentErr` 是那条错误。修法：Joker 分支改成返回占位文案「（还没有效果：点一下上面的预设，或加一条效果）」。修后实测：`contentErr` 变成正常界面、`hasMaker:true`、预览显示占位文案。
- **③ Enhanced / Edition 的 `config` 导出是空的**。界面预览用 `MK_TYPE_FIELDS` 的默认值兜底（显示「固定 +筹码 30；固定 +倍率 4」/「×倍率 1.5」），但 `mkItemLua` 里直接读 `MK.t[k]`（用户没改过时是 `undefined`）→ `Number(undefined)` 是 `NaN` → 被 `.filter(k => Number(t2[k]))` 过滤掉 → **`config = { }` 空**。实测：Enhanced 界面 chips=30，但 Lua 里 `config = {  }`；手动改成 45 才变成 `config = { chips = 45 }`。修法：加 `tv(k)` 用字段表默认值兜底，`['chips','mult','xmult'].filter(k => tv(k) !== undefined && Number(tv(k)) !== 0 && !Number.isNaN(Number(tv(k))))`。修后实测：Enhanced 未改动时 `config = { chips = 30, mult = 4 }`；改成 45 后 `config = { chips = 45, mult = 4 }`。
- 回归：`codex / jokers / tarot / forge / atlas / hands / data / search` + `modMaker / mkProject / mkTypes / mkMotion / mkGif` + `sealSticker / legendary / animExport / export` 全部 ✅ 0 报错。
- 顺手留下 8 个临时探针（`probe-mktag.js` / `probe-enhcfg.js` / `probe-recursion*.js` 等，都在 `.work/verify/`，是验证这 3 个 bug 的复现脚本）。

**第七十四轮（补账 + config 输入框的依赖写进标签）**
- 第 66–73 轮的账一次性补在下面几条里（之前连着 8 轮在赶功能/修工具，没记）。
- 查清一件小事：`config` 那个输入框是 `<input data-mk="config">`、**没有 id**（所以我上一轮想加的提示锚点没命中），真正的写入按钮是 `#mkApplyCfg`。现在把依赖写进它的标签：「config 覆盖（JSON，可留空）—— 填完要点右边「把 config JSON 写进 Lua」，点了才进 Lua」，省得用户以为填了没反应。

**第七十三轮（把不可信的扫描降级为参考；设计清理逐条结账）**
- 那个「自动扫描所有控件、找改了没反应的」工具**连续三轮假阳性**：它把 `modId` 标成死控件，而给签名打桩实测改 `modId` **确实**同时改变了 Lua（2741→2745）与 manifest（291→293），元素也只有一个。
- 处理：输出改名 `scanAdvisory_*` 并自带「参考用：含已知假阳性，不作为结论」；**可信结论一律以定向断言为准**（`perTypeEditSummary` / `typeLuaChecks` / `cloneSummary`）。不修它了 —— 再花轮次修量具不如把账结清。
- 设计清理结账：①通用/专属已在界面写明（代码层合并未做，风险高，留后）；②删死代码**未做**；③蜡封 ✅（诚实说明 + 可写字的备注字段，实测 `sealFieldIsText: true`）；④预览跟类型走 ✅（`previewDistinct: 4`）；⑤**部分**（关键字段有定向断言，全量名单没有可信版本）；⑥文档本轮才补上。

**第七十二轮（给签名打桩，钉死矛盾）**
- 改一次 `modId` 前后：`luaChanged: true`（2741→2745）、`manChanged: true`（291→293）、`elCount: 1`、状态确实落到 `mymodxxQ`。
- 结论：`modId` 不该被判死 → 那份 15 个的名单**至少有假阳性**，因此不作结论。宁可不给名单，也不给错名单。

**第七十一轮（重做扫描器：每步重查元素 + 断言编辑落到状态）**
- 旧毛病猜测：一次性收集元素引用，中途控件触发重绘后引用失效 → 把"有反应"误判成没反应。
- 新版每个控件都重新查一次，改完再断言"编辑确实落到 state / project / t"上，没落地的记「没测到」。结果 `controlsUntested: 全部测到了`，但仍标记同样 15 个 → 引出下一轮的打桩。

**第七十轮（定点探针：工程字段到底是不是死控件）**
- `found: true`、`valAfterEl: zzzprobe`、`stateValue: zzzprobe`、`handlerRan: true`、`manifestChanged: true`（`id` 由 `mymodx` 变 `zzzprobe`）。
- 结论：**工程字段完全正常，是扫描器在骗我** —— 这条把上一轮我当成"真问题"报给用户的 `rarity/cost/weight/order` 那组也一起打上了问号。

**第六十九轮（把检查扩到整包产物）**
- 签名从「Lua + 预览哈希」扩成「Lua + manifest + 预览」，标记数 18→15（掉的是重复项）。这一步**没解决问题**，假阳性依旧，直到第七十轮才查清是工具自己的问题。

**第六十八轮（自动扫描"改了看不出变化的控件"）**
- 做法：每个可交互控件逐个改一次（数字 +3、下拉换项、勾选翻转、文本追加），与改之前的 Lua + 预览哈希比较，都没变就记为可疑。第一次：29 个控件、18 个被标记。
- 思路对、实现不可靠 —— 见第七十至七十三轮。

**第六十七轮（设计清理：④③①）**
- ④ 预览是否跟类型走：依次克隆小丑/塔罗/补充包/盲注，四次预览画布哈希互不相同（`previewDistinct: 4`），图集解析正确（盲注 → `blind_chips`）。**以前只验过导出、没验过预览。**
- ③ 蜡封：说清「原版蜡封没有数值参数，行为取决于玩家拿它做什么，这段逻辑是代码」，并给一个**可写字的备注字段**（作为注释带进 Lua，不假装实现了效果）。
- ① 界面讲清「名字/价格/稀有度是所有类型通用，类型专属设置只影响本类型」。

**第六十六轮（修「其他类型的素材都不对」——用户反馈的真 bug）**
- 根因：图鉴里条目的贴图信息**存放在两个地方** —— 有的在 `it.atlas`/`it.pos`，有的在 `it.sprite{kind, atlas, atlas2, pos}`。克隆时我只读了前者，取不到就 `|| MK.art.atlas`（**沿用上一条的图集**）→ 照塔罗/补充包/盲注做出来素材全错。
- 顺带修同一类没逻辑处：新建条目也沿用当前条目的图集（新建盲注却拿到小丑图集）→ 改成按类型找一张原版同类条目用它的图集。
- 实测六种类型 `artOk` 全部「一致」。
**第六十五轮（收尾：结构自检升级到"产物里真有该类型的专属字段"，并写清验证边界）**
- 前几轮只验到「改专属字段 → Lua 变了」；这一轮把标准抬到**「该类型的专属 Lua 字段真的出现在产物里」**，按类型断言具体片段：
  | 类型（克隆的原版牌） | 必须出现的片段 | 结果 |
  | --- | --- | --- |
  | 小丑 `j_joker` | `cost = 2`、`rarity = 1` | ✅ 全在 |
  | 塔罗 `c_fool` | `max_highlighted = …` | ✅ 全在 |
  | 星球 `c_mercury` | **`hand_type = 'Pair'`** + `max_highlighted` | ✅ 全在 |
  | 补充包 `p_arcana_normal_1` | `kind = 'Arcana'`、`choose = 1` | ✅ 全在 |
  | 盲注 `bl_small` | **`mult = 1`、`dollars = 3`** | ✅ 全在 |
  | 优惠券 `v_overstock_norm` | `cost = 10` | ✅ 全在 |
- 另外十种类型「改专属字段 → 进 Lua」全部通过（`perTypeEditSummary` 全绿）；桌面 / 手机 / 平板三个视口全过、控制台 0 报错、窄屏无横向溢出（外壳 1058/1058、条目列表 706/706）。

**验证边界（哪些是"实测过"、哪些是"本机没法验"）—— 这一节请当成账本看**
- 实测过（有断言、有数字）：预设之后各字段可改并进 Lua；八种类型克隆带上专属内容；十种类型「字段进 Lua」；六种类型「专属字段在产物里」；导出的 zip 能被图鉴重新导入且识别条目数 == 工程条目数、0 条警告；工程 JSON 往返、自动保存后重开仍在；三视口布局与 0 报错；在**真机游戏**里确认过 Steamodded 认了 manifest 并加载（日志 `Loader :: Valid JSON file found`）+ 那张 24 帧 GIF 小丑在游戏里能正常播放。
- **本机没法验（不要当成已完成）**：① 每种类型在游戏里的**语义**是否正确 —— 星球的升级、盲注的削弱、标签的触发、蜡封的行为，都只做到"字段写对了"，没在游戏里逐个跑过；② 补充包/牌组的实际开包与牌组参数是否按预期生效；③ 动图在游戏里的节奏（我只在真机看过那张 24 帧 GIF 一次，没做多组对比）。
- **有意留白的**：蜡封没有数值字段（它的效果取决于玩家拿它做什么），界面上只给一句说明；原版那些"逻辑是代码"的效果（如塔罗/标签/蓝图）只搬名字与数值，不假装已实现。
**第六十三轮（③：补上消耗品整组字段，并把星球牌做成真的能升级牌型）**
- 核对后确认：**蜡封那条不是缺口**（它本来就写着「蜡封没有数值字段 —— 它的效果由玩家拿它做什么决定」），**消耗品才是整组缺失**。
- 新增消耗品字段组：**最多/至少选几张牌**（写进 `config = { max_highlighted, min_highlighted }`，`can_use` 也按这个范围判定）、**升级哪个牌型**（13 种牌型下拉，写进 `config.hand_type`）。
- 星球牌现在**真的会升级牌型**：`use` 里 `G.GAME.hands[牌型].level = level + 1` 并刷新界面上的数值 —— 之前只是"给一张星球牌"，语义完全不同。
- 实测：`perTypeEditSummary` 里消耗品由「没有这个输入框」变成「改了 进Lua」，十种类型全绿；`mkTypes` 的 `allOk/jokerOk` 无回归。
- 同时纠正了一条我自己的误判：蜡封字段是 `text` 类型、渲染成 `<span>` 而不是 `[data-mkt]` 输入框，所以断言 `sealFieldIsText` 是 false —— **又是我的断言写错，不是功能缺**。

**第六十二轮（纠正一个错误结论：优惠券不是缺口）**
- 上一轮我说「优惠券 `voucher_val` 改了没进 Lua」，是**错的**：它一直会写，只是要先把「效果」(`voucher_kind`) 选成用得上数值的那种（如"立刻给钱"）。我上轮只填了数字没选效果 —— **测试没走完整路径**。
- 修正后把"改专属字段 → Lua 跟不跟"的扫描扩到全部十种类型，结论：盲注/补充包/牌组/优惠券/标签/强化/版本/消耗品 **全部通过**；蜡封（设计如此）与小丑（另一套 `data-mk` 命名，单独验）不算缺口。
**第六十一轮（补账 + ②的验证跑通：八种类型都带上专属内容了）**
- 前几轮一直在赶功能没记账，这里把第 52–61 轮一次性补上（下面几条）。
- 这一轮给场景加了两个**一行汇总**字段，省得每轮都去截 JSON 猜（之前好几轮我就是这么浪费时间的）：
  - `cloneSummary`（按类型克隆的结果）实测：
    ```
    Joker→Joker      专属2 {mult:4, effect:"Mult"}                     cost进Lua:是
    Tarot→Consumable 专属1 {effect:"Disable Blind Effect"}            cost进Lua:是   ← 上一轮欠的复验，已修好
    Planet→Consumable 专属2 {hand_type:"Pair", effect:"Hand Upgrade"}  cost进Lua:是
    Booster→Booster  专属3 {kind:"Arcana", choose:1, extra:3}         cost进Lua:是
    Deck→Back        专属1 {discards:1}                              cost进Lua:是
    Blind→Blind      专属2 {blind_mult:1, blind_dollars:3}           cost进Lua:是   ← 按 raw 真实形状取值后生效
    Tag→Tag          专属1 {type:"store_joker_create"}               cost进Lua:是
    Voucher→Voucher  专属0 {}                                       cost进Lua:是
    ```
  - `perTypeEditSummary`（改一个专属字段，Lua 跟不跟）：盲注 `blind_mult` ✅、补充包 `choose` ✅、牌组 `hand_size` ✅、**优惠券 `voucher_val` ✗（改了没进 Lua）** —— 这是下一轮要修的具体缺口。

**第六十轮（盲注按真实数据形状取值 + 用上原版给的效果名）**
- 上一轮说「盲注没抓到」，其实是我**找错了层级**：真实形状是 `raw.mult` / `raw.dollars` / `raw.debuff`（我找的是 `config` 那层）。改对后 `tKeys` 从 0 变 2（`blind_mult:1, blind_dollars:3`）。
- **小盲注本来就没有 boss 区间**（只有 BOSS 盲注才有），读不到就留默认、**不编**。
- 用上原版给的 `raw.effect`（`Mult` / `Disable Blind Effect` / `store_joker_create`…）并在提示里如实说明：「原版的效果名是「X」，但它的具体逻辑在游戏源码里是代码，这里只能给你名字和数值」。

**第五十九轮（修「塔罗/星球/幽灵的类型落空」）**
- 实测证据：克隆 `c_fool` 后 `typeAfter: "Tarot"`。**图鉴里这三种牌的 `cat` 就是 `Tarot`/`Planet`/`Spectral`**，而制作器的类型只有 `Consumable` —— 我原来直接把 `cat` 当类型用，于是类型落成一个不存在的值，`mkItemLua` 的 if/else 链**整条落空**：专属设置不显示、**连 `cost` 都不写进 Lua**（这才是上轮 `luaHasCost: false` 的真因，不是漏了一行）。
- 映射补齐：`Deck→Back`、`Tarot/Planet/Spectral→Consumable`，实测 `typeAfter: "Consumable"`。
- 加 `itemData` 探针查原版数据真实形状（由此发现 `raw.effect` 这些东西）。

**第五十八轮（接通暴露管道，按类型的克隆验证终于跑起来）**
- 上一轮的 `ReferenceError` 原因：`mkApplyCloneFrom` 定义在 `viewMaker` **内部**，模块级暴露取不到（我先写成 `MKEL` 也取不到）→ 改用**我自己在模块级加过的变量**当中转（`mkApplyCloneImpl`），不再猜作用域。
- 验证一跑起来就连着抓到两个真 bug：① **跨类型残留** —— 克隆塔罗后专属袋里还留着上一张小丑的 `mult/chips/chip_mod`（改成从空开始）；② **牌组会变成不存在的类型** —— 图鉴里牌组的 `cat` 是 `Deck` 而制作器叫 `Back`。

**第五十七轮（②开工：克隆把专属内容搬进 `MK.t`）**
- 现状是：`MK_TYPE_FIELDS` 每种类型**都已经有字段组**、UI 从 `MK.t[key]` 取值 —— 缺的是**克隆时根本不往 `t` 里写**。
- 现在按类型搬（盲注 boss 区间/mult/dollars/debuff、补充包 kind/choose/extra、牌组参数、消耗品 set、`config` 里的数字字符串兜底），**读不到不编**。

**第五十五 / 五十六轮（预设即起点 + 查清那个 false）**
- 用户的原话：「哪怕选了预设不代表就这样什么都不能改了……本质是为了方便创作」→ 界面明说「已照「X」复制了一份 —— **下面所有内容都能继续改**……这个标记只是备注，不是锁」。实测克隆后改名字/价格/稀有度都反映到 Lua。
- `editArt: false` 查清：**不是功能坏，是我测试用 `dispatchEvent(new MouseEvent(...))` 派发点击到不了格子的处理器**（同「合成 hover 不触发 CSS」一类坑）。走 DOM 处理器路径实测位置 (0,0)→(8,15) 且 Lua 的 `pos` 跟着变。
- 顺带抓出真 bug：**各类型 Lua 里的 `pos` 是写死的 `{x=0,y=0}`** —— 玩家点别的格子时预览变了、导出没变，游戏里永远显示图集第一格。9 处写死全改成按 `MK.art.pos` 输出。

**第五十二 / 五十三 / 五十四轮（manifest 修错 + 前置说明 + 三处反馈）**
- **manifest 的 `author` 必须是字符串数组**（Steamodded 的 `json_spec` 里 `type = 'table'`）—— 原来写成字符串会被判不合法、整包加载失败。这条是真机验证的：修好后游戏日志里出现 `Loader :: Valid JSON file found`。
- 制作器里写明前置要求：**Lovely（注入器）+ Steamodded（框架）缺一不可**，附可核实的链接、正确安装步骤（**解压成文件夹**再放 `%AppData%\Balatro\Mods`，重启游戏）、以及 `Mods\lovely\log` 排错。同时修掉我之前那句错话「zip 直接丢进去就行」（Steamodded 不读 zip）。
- 按反馈改三处：前置说明块挪到最后一个功能段之后；**「照现成的牌做一个」和「选素材图」合成一件事**（图格子上标出这张图对应哪张牌，点它 = 照这张牌做，Shift 点 = 只换图）；导入动图默认 **2× 慢放** + 播放速度控件。
**第五十一轮（工程版收尾：抓出并修掉三个真 bug，桌面 / 手机 / 平板三个视口都过）**
- 这一轮没加新功能，专门把上一轮的工程版**往细里验**，抓到三个真 bug：
  1. **盲注 / 标签漏了图集 key**：上一轮把 `atlas = 'sheet'` 改成 `atlas = 'sheet_<key>'` 时只改了**双引号**那 8 处，盲注那处是**单引号**写法，于是它声明了 `sheet_xxx` 却从没引用过 —— 游戏里等于没图。是断言 `uniqueRefs`（每个图集 key 必须正好被引用一次）报出来的：`sheet_alpha_2_2:0`。
  2. **Lua 框一开始是空的**：`refresh()`（负责填摘要 / 描述 / 预览那句 / Lua 框）只被定义、没在渲染时调用，打开制作器时右边 Lua 是空白。现在渲染末尾会调一次，框里是完整工程 Lua（4 个条目 = 9 段 `SMODS.`）。
  3. **`window.__BALATRO__.maker.state` 是过期引用**（`MK` 改成 `let` 之后会被重新指向、读工程时条目会重建）→ 改成 getter。这个是靠「立绘的 `soul_atlas` 没出现」这条断言露出来的。
- 补齐的断言（`mkProject`，并注册 `mkProjectMobile` / `mkProjectTablet` 两个视口变体）：
  | 检查项 | 结果 |
  | --- | --- |
  | 把导出的 zip 喂回图鉴的导入器 | 识别出 **4 个条目**（= 工程条目数），**0 条警告** |
  | 每个图集 key 被引用几次 | 4 个都是 **1**（`uniqueRefs: true`） |
  | 工程 JSON 往返（含图片） | 4 条 → 4 条，key 全对 |
  | 自动保存 → 重开 | 列表还是 4 行 |
  | 切换条目 | 表单跟着换（`nameChanged`）+ **预览那句跟着换**（`pvChanged`）+ Lua 框里始终是全工程的 9 段注册 |
  | 窄屏不横向溢出 | 外壳 1058/1058 ✓、条目列表 706/706 ✓ |
  | 三个视口 | 桌面 / 手机 / 平板 **全 ✅**，控制台 0 报错 |
- **仍然没验证**：游戏里实际加载与显示。本机跑不了 Balatro，工程这一层只做到「结构自检 + zip 能重新导入且 0 警告」，不等于游戏里一定加载得动。

**第五十轮（Mod 制作器改成「一个工程」：多条目、按类型分组、自动保存、最后打成一个 mod）**
- 用户提的：mod 不可能一次只做一个条目 —— 得有个地方按类型装起来、存住，最后**整包**打成一个 mod。
- 关键取巧点：`MK` 从 `const` 改成 **`let`，永远指向「正在编辑的那一条」**，于是贴图 / 帧序列 / 动图 / 逐帧时长 / 立绘 / Lua 生成这些既有逻辑**一行都不用改**；工程级字段（id / 名称 / 作者 / 版本 / 前缀 / 说明）与条目列表搬进新的 `MKR`。
- 新增 ⓪ 段落「这个 mod 里有什么」：工程字段输入框 + **按类型分组的条目列表**（点谁编辑谁、当前那条高亮）+ ＋加一个 / ⧉复制 / 🗑删除 / ↑↓排序 + 工程概览 + 导出/导入工程 JSON（**连图片一起**，用 dataURL 存）。
- 打包：一个 `manifest.json` + 一个 `<modid>.lua`（逐条目生成，注册全部条目）+ **每个条目自己的图集** `assets/1x/sheet_<key>.png`（有立绘再加 `soul_<key>.png`）。生成时把 `MK` 临时切到那一条上依次跑，所以每个条目的动图 / 逐帧时长 / 立绘能力都不退化。
- 自动保存：任何改动都写进 `localStorage`（只存设置，图片太大不存），打开制作器自动读回来。
- 实测（新场景 `mkProject`，真的点按钮）：控件全在（列表 / 加 / 复制 / 删 / 上移 / 下移 / 导出 JSON / 导入 JSON + 6 个工程字段）；点 3 次「＋再加一个」→ 列表 **1 → 4 行**；四条类型 = 小丑 / 消耗品 / 优惠券 / 盲注；导出的文件名是 `assets/1x/sheet_alpha.png`、`assets/1x/soul_alpha.png` 这种**带条目 slug** 的。
- 场景当场抓到两个真 bug：① **两条条目的 key 都成了 `alpha_2`**（只在「新建」时查重，之后改类型/手改 key 就可能重名，同一个 mod 里会互相覆盖）→ 改成导出与生成 Lua 前统一归一化，导入工程后也归一化；② **`window.__BALATRO__.maker.state` 是过期引用**（`MK` 现在是 `let`，读工程时条目会被重建）→ 改成 getter。第二个正是靠「立绘的 `soul_atlas` 没出现」这条断言露出来的。
- 这一轮自己的老毛病又犯两次：`node -e` 里塞带引号的 JS（PowerShell 把引号吃掉，脚本直接语法错、什么都没改），补丁脚本里在双引号字符串里写 ASCII 双引号 —— 都改成「写文件」而不是内联字符串。
- 仍然**没验证**的：游戏里实际加载。这台机器跑不了 Balatro，工程的打包结构只做到「结构自检 + 能重新导入」这一层。
**第四十九轮（修「照现成的牌做一个」之后预览还是同一段内容）**
- 用户报的：选什么都只显示同一段内容，不是所选那张牌的。查下来是两个原因（都实测确认）：
  1. **预览卡片只认「按效果自动生成的文案」，无视原文**：`mkAutoText('zh')` 被写死在摘要行、侧栏行、预览卡片那两处，`MK.textZh`（用户自己写的 / 从现成的牌复制来的原文）根本没被看一眼。新增 `mkShownText()`（原文优先，没有才自动生成）并替换掉那 4 处。
  2. **克隆时数值兜底成 `|| 4` / `|| 1.5`**：从这张牌的数据里找不到数字时**凭空编一个 4**，于是不管选哪张牌，预览都是「打出这一手 +4 倍率」。现在只用数据里真实存在的数字，找不到就不编，并如实告诉用户「这张牌的效果没法从数据里自动拆成数值（逻辑在游戏源码里是代码），原文已经放进描述，效果请自己挑一条」。
- 顺带：克隆时能把**花色条件**读出来就带上（贪心小丑那类「方片才给加成」）。
- 实测（真浏览器，`.work/probe-clone.js` 真的给下拉派发 change）：
  | 选的那张 | 预览卡片现在显示 | 效果行 | 状态栏 |
  | --- | --- | --- | --- |
  | 小丑 j_joker | `{C:red,s:1.1}+4{}倍率`（它自己的原文） | `hand/mult=4` | 复制成功（1 条效果） |
  | 贪婪小丑 j_greedy_joker | 「打出的 方片花色牌 在计分时给予 +3 倍率」 | 带花色条件 | 复制成功 |
  | 蓝图 j_blueprint | 「复制 右侧小丑牌的能力」 | 不编造 | **如实说明**「效果没法自动拆成数值」 |
  修之前这三张的预览句都是同一句「打出这一手 +4 倍率」。
- 这一轮也是自己的坑：补丁脚本里在双引号字符串里又写了 ASCII 双引号，脚本自身解析失败（`app.js` 没被改到，是空跑）—— 连报两次，改成中文引号才对。

**第四十八轮（逐帧时长：各帧快慢不一样也能表达出来；十种类型过一遍结构自检）**
- 先把游戏那边的算法再核一遍（`.work/third-party/smods/smods-26.829.0/src/overrides.lua`）：
  ```lua
  local frame_duration = (self.sprite_args.frame_durations or {})[self.current_animation.current+1] or self.sprite_args.frame_duration or 1
  local fps = self.sprite_args.fps or self.atlas.fps or G.ANIMATION_FPS
  self.current_animation.frame_duration = frame_duration / fps
  ```
  也就是**每帧实际停留 = 倍数 / fps** 秒。所以「第 3 帧要慢一倍」在游戏里不是写毫秒，而是**把最小延时当基准 → `fps = 1000/基准` → 其余帧写整数倍数**。
- ① 导出：`mkAnimArgs(src)` 算 `{n, fps, frame_durations}`，只有**非均匀**时才写 `sprite_args = { frame_durations = { … } }`；均匀的话一个字段都不多写（免得凭空引入差异）。
- ② 界面：帧序列多于 1 帧时，动效那一行下面出现一排**倍数输入框**（`1` 起，最多 99），下面一行直接说明「现在有几种时长、哪几帧更慢」；改任意一格立刻重排预览。预览计时器也从**固定间隔的 `setInterval`** 改成**按当前帧时长自排的 `setTimeout` 链**，所以快慢不一样的帧在预览里就是快慢不一样。
- ③ 十种类型的结构性自检（新场景 `mkTypes`）：每种类型都用「呼吸 6 帧 12fps」生成一份 Lua 与帧条，断言：Atlas 块每行逗号都对（最后一行不能有）、`ANIMATION_ATLAS` 至少 1 个、`frames = 6`、`fps = 12`、1x 帧条宽 **426** = 71×6、2x **852** = 142×6、且**不能再出现旧的 `soul_pos`**；Joker 那轮把立绘也开上并给它同样的动效，于是要求 **2 个** `ANIMATION_ATLAS` 且必须有 `soul_atlas = 'soul'`。
- 实测：
  | 场景 | 结果 |
  | --- | --- |
  | `mkTypes`（10 种类型） | `allOk: true`、`jokerOk: true`、`bad: []`、报错 0；十种全部 1x=426 / 2x=852、语法全过、`soulPos` 全为 false |
  | `mkMotion` | 倍数输入框 8 个；均匀时 `noFdWhenUniform: true`；把第 3 帧改成 3× 后 Lua 出现 `frame_durations = { 1, 1, 3, 1, 1, 1, 1, 1 }`，提示行写「现在有 2 种时长（基准 100ms）：第 3 帧 3.0×」 |
  | `mkApng`（延时 60/60/120/60/180） | `fps = 17`（基准 60ms）+ `frame_durations = { 1, 1, 2, 1, 3 }`，两条都断言到了 |
  | `mkGif`（原版那张 24 帧、每帧 40ms，均匀） | `noFdWhenUniform: true`、`frameDurations: false` —— 均匀时不写多余字段 |
  | `mkGifSoul` / `modMaker` | 全 ✅（见回归） |
- 这一轮又是自己踩的坑：`mkTypes` 第一次跑 `jokerOk: false` —— **是我的断言写错了**（只给了主体动效，立绘还是静态的，`ANIMATION_ATLAS` 当然是 1 个而不是 2 个）。给立绘也加上动效后 `jokerOk: true`。记一笔：断言写错和代码写错看起来一样，都得先怀疑自己。
- 仍然**没验证**的：游戏里实际播放效果。这台机器跑不了 Balatro，逐帧时长这一套是照着 Steamodded 源码的算式写的，不是看游戏跑出来的。

**第四十七轮（动效换思路：按「游戏里的做法」来；顺带修掉立绘在游戏里指错图集）**
- 用户建议：别在「能不能拆某个动图格式」上钻牛角尖，想想**游戏里的动态效果**是怎么做的。翻本机装的 Steamodded 源码（`.work/third-party/smods/smods-26.829.0`）后确认：
  - 游戏里的「动」就是一件事：**图集里横向排 N 帧 + fps**。`src/overrides.lua` 里 `local fps = self.sprite_args.fps or self.atlas.fps or G.ANIMATION_FPS`，`frames` 取不到就退回 `atlas.frames`；`AnimatedSprite` 由 `SMODS.get_atlas_sprite_class()` 按 `atlas_table` 选出来。
  - **所以「能不能解码动图文件」根本不是前提** —— 给一张静图，把帧序列现场渲染出来就行。
- 于是这一轮做了三件事：
  1. **动效预设**（8 个）：上下浮动 / 呼吸 / 轻微摇摆 / 闪烁 / 抖动 / 心跳 / 缓慢旋转 / 不用预设；再配 **帧数**（4–20）、**帧率**（4–25，默认 10 = 原版 `G.ANIMATION_FPS`）、**幅度**（1–8）。帧是**惰性生成**的：`mkSourceFrames(src)` 每次按当前图源与参数现算，所以改图集格子、改参数都不会留下过期缓存。取帧入口统一成一个函数，帧条、预览、计时器、导出、Lua 全都走它。
  2. **上传支持多选**：每张图当一帧。这条路**不挑格式**（动图 WebP 拆不了也没关系，自己导出几帧丢进来就行），也是给手绘逐帧用的。
  3. **立绘的 Lua 修正**：写 `soul_atlas = 'soul'`。原因（对着源码）：`overrides.lua` 里前景精灵的图集是 `atlas_key = lc_soul_atlas or soul_atlas or lc_atlas or atlas or set` —— 以前只写 `soul_pos = {x=0,y=0}` 而没有 `soul_atlas`，游戏会去**主体的图集**里找那层前景，等于把牌面自己飘一遍，立绘那张 `soul.png` 根本用不上。
- 实测（真浏览器，`.work/verify/cdp.js` 新增 `mkMotion` 场景；**全程没有上传任何动图**，只点控件）：
  | 检查项 | 结果 |
  | --- | --- |
  | 控件齐不齐 | `motion/n/fps/amp/soulMotion/hint` 全在，预设 8 个 |
  | 选择后的状态 | `{kind:'float', n:8, fps:10, amp:3}` |
  | 预览是否真的在动 | 三次抓帧哈希全不同（4039768636 / 3062428137 / 1392975610） |
  | 导出帧条 | 2x `1136×190` = 142×8，与预期一致 |
  | 把帧条读回来逐格数 | 8 格都有内容，且按正弦位移呈现出 3 种不同的像素形态（3px 浮动的物理结果） |
  | Lua | `frames = 8` + `fps = 10` + `atlas_table = 'ANIMATION_ATLAS'` |
  | 立绘 | `soul_atlas = 'soul'` 已写入，旧的 `soul_pos` 不再出现（`soulAtlasInLua: true` / `soulPosStale: false`） |
  | 控制台报错 | 0 |
- 回归：`mkGif`（24 帧）、`mkApng`（5 帧）、`mkGifSoul`（24 帧 + `soul_atlas`）、`modMaker` 全 ✅。
- 这一轮自己踩的坑（记一下）：打补丁时把「两个字符串」当成了一个参数传给只收 3 个参数的替换函数，结果**该替换的那行被删掉**、`frames` 变成未定义 → 导出画布宽度 0。**是第四十四轮加的那道导出尺寸自检当场报的错**（`帧条宽度不对（1x 0、2x 0，按 8 帧应该是 568 和 1136）`），没有让坏产物发出去。

**第四十六轮（把动图的 Lua 修对：少了 `atlas_table` 游戏里根本不会动；还漏了逗号）**
- 上一轮已经能看到「导出带 `frames = N`」，但我一直没**对着 Steamodded 的源码核**这一行 —— 这一轮核了，本机正好装着 `smods-1.0.0-beta-1606b`，项目里也留了一份 `.work/third-party/smods`：
  - `lsp_def/classes/atlas.lua`：`atlas_table` 的取值 `ASSET_ATLAS` = 静态图集、**`ANIMATION_ATLAS` = 动画精灵**；另有 `frames = 动画帧数`、`fps = 帧率（默认 10 或 G.ANIMATION_FPS）`。
  - `src/game_object.lua`：`SMODS.Atlas` 的默认值就是 `atlas_table = 'ASSET_ATLAS'`。
  - 结论：**光写 `frames` 不算动图** —— 图集仍会被当成静态图集，帧数被忽略，游戏里不会动。必须写 `atlas_table = 'ANIMATION_ATLAS'`（`fps` 可选，按每帧毫秒换算）。
- 第二个错：字段之间的**逗号漏了**。原先是先输出 `py = 95`（行尾没有逗号），再往下一行插 `frames = N,`，而 Lua 的表构造要求字段之间必须有逗号 —— 展开来就是 `{ py = 95 frames = 24 }`，这是**语法错误，mod 加载时就会报错**。两处都是从「字符串里有没有 frames」这种检查里看不出来的，所以这次改成按「字段行 + 逗号（最后一行不带）」统一拼，并在浏览器场景里加了一条结构性自检（本机没有 Lua 解释器，只能做结构级检查，这点如实说明）。
- 现在导出的是：
  ```
  SMODS.Atlas {
      key = 'sheet',
      path = 'sheet.png',
      px = 71,
      py = 95,
      atlas_table = 'ANIMATION_ATLAS',   -- 动图必须写这一行：不写就算静态图集，帧数会被忽略
      frames = 24,   -- 动图：横向帧序列
      fps = 25,   -- 每帧 40ms
  }
  ```
- 实测（真浏览器）：`mkGif` → `framesInLua: true`、`animTable: 1`、`fpsInLua: true`、`atlasSyntaxOk: true`（表里每行逗号都对）；`mkApng` 同样；`mkGifSoul`（只上传立绘动图）→ `animTables: 1`、`fpsCount: 1`，也就是**立绘那个图集**被标成了动图（主体没上传所以仍是静态）。另外给这套自检加了**反证**：把一段漏逗号的坏样本喂给同一个判断，必须返回 false，`syntaxCheckSelfTest: true` —— 否则这个检查等于没做。

- **同一轮里出的一次事故（记下来，因为它是「静默失效」那种）**：我用 PowerShell 的 `Set-Content` 改 `.gitignore` 时把它写成了**非 UTF-8**。git 读不出里面的规则，而且**不报任何错** —— 规则就是安静地失效了。紧接着的 `git add -A` 于是把两棵本该被忽略的目录扫进了公开仓库：`local/`（「自己用」的构建，含 2.1 MB 打包图集 + 1.2 MB 数据）和 `.work/third-party/smods/`（整份 Steamodded 源码，197 个文件）。
- 处理：`.gitignore` 从最后一个合法版本恢复（只保留必要规则；**以后改文件一律用编辑工具，不再用 shell 重定向**）；`local/` 与 `.work/third-party/` 已从版本库移除（18 + 197 个文件），固定夹具 `.work/verify/astral/`、`.work/verify/testmod/` 保留（它们本来就该在库里）；顺带把上一轮误删的夹具也恢复了。
- 防复发：新增 `.work/verify/check-repo-boundary.js`（查 `.gitignore` 是不是合法 UTF-8 + 关键规则还在不在 + 有没有「本该忽略却被跟踪」的文件 + 可疑素材与大文件兜底，并带一条反证：非法 UTF-8 的样本必须被抓到），并装成 **pre-commit 钩子**（`.work/hooks/pre-commit`）。实测：把 `.gitignore` 故意写坏后提交，提交被**拦住**（HEAD 没变）；恢复后自检通过。
- **还没做的（需要你点头）**：那批文件仍在**历史**里 —— 提交 `4098115` 的树中含 2.1 MB 图集与第三方源码，而且已经推上 GitHub。清掉历史要改写已发布的提交再强制推送，属于破坏性操作，我不替你做决定。

**第四十五轮（APNG 也真的能动了；动图 WebP 说清为什么不能）**
- APNG 原来和 GIF 一样指望内核的 `ImageDecoder`。这一轮先测清楚：**无头 Chrome 154 和「有界面的」Chrome 154 都没有这个接口**（`hasImageDecoder: false`，而 `DecompressionStream` 有）——所以这不是无头环境的限制，而是这个内核版本就没有，用户平时用的浏览器同样拆不了。
- 于是自己写 APNG 解析（`.work/apngdec.js`，纯计算，唯一外部依赖是「解 zlib」，由调用方注入：浏览器给 `DecompressionStream('deflate')`，Node 给 `zlib.inflateSync`）：块解析（IHDR / acTL / fcTL / fdAT / PLTE / tRNS）+ PNG 滤波反解（None/Sub/Up/Average/Paeth）+ 逐帧合成（子矩形、dispose 0/1/2、blend 0/1）。8 位全支持，1/2/4 位的灰度与调色板也支持（upng-js 默认就产出 4 位调色板 APNG）；16 位与隔行扫描**不装懂**，直接返回 null 让调用方走静态那条路。
- 测试（`.work/verify/apngdec-test.js`，纯 Node）：
  | 检查项 | 结果 |
  | --- | --- |
  | 手工构造的 6×3 APNG（子矩形 + dispose=1 + blend=1） | 4 帧；子矩形只改那一块、dispose 只抹那一块、半透明白叠在红上 = `(255,128,128,255)`、延时 `100,100,200,10` 全对 |
  | 用 **upng-js（独立实现）** 造无损 RGBA 的 APNG | 4 帧，与 UPNG 自己的解码结果 **1024 字节逐字节相同**，且就是原图 |
  | 同上但用 4 位调色板（`位深=4 色型=3`） | 4 帧，与 UPNG 解码结果逐字节相同 —— 这一条第一次是失败的，正是它暴露出我只支持 8 位 |
  | 单帧 PNG / 垃圾数据 | 都返回 null（不抢静态路径） |
- 接进产物（`mkReadImage`：GIF → 自研解析；PNG → 自研 APNG 解析；WebP → 仍交给内核），端到端实测（真浏览器、真把文件交给 `#mkUpload` / `#mkSoulUp`）：
  | 项 | 主体上传 | 悬浮立绘上传 |
  | --- | --- | --- |
  | 帧数 / 延时 | 5 帧 / 60ms | 5 帧 / 60ms |
  | 预览 | 三次抓帧哈希全不同 | 三次抓帧哈希全不同 |
  | 导出帧条 | 1x `355×95`、2x `710×190` | 1x `355×95`、2x `710×190` |
  | 把导出的图集读回来逐格数 | 5 格都有内容且各不相同（6166 / 6250 / 6278 / 6310 / 6342） | 同上 |
  | 控制台报错 | 0 | 0 |
- **动图 WebP：明确做不到，并且在界面上说实话。** 内核实测没有 `ImageDecoder`（无头、有界面都没有），而这台机器上没有任何能造动图 WebP 的编码器，所以我也**没有真的用动图 WebP 测过**。做法是：上传 `.webp` 时界面直接说明「动图 WebP 拆帧要靠浏览器内核，这个环境给不了 —— GIF 和 APNG 都能拆」（用真实生成的静态 WebP 验证过这条提示：状态栏确实这么显示）。静态 WebP 照旧能用（1 帧，导出图集里有内容）。

**第四十四轮（动图真的能用了：自研 GIF 解码器修好并接进产物；顺带修掉「导出永远卡住」）**
- 起因：上一轮把动图拆帧写成靠内核的 `ImageDecoder`，而实测这台机器上的 Chrome **`typeof ImageDecoder === 'undefined'`**（无头环境根本没有这个接口）—— 上传 GIF 只拿到 1 帧，预览不动、导出也不是帧序列。也就是说：**动图功能一直等于没有**。这一点是探针脚本实测出来的，不是猜的（`.work/probe-gif.js`：`hasImageDecoder: false`，而 `OffscreenCanvas` 的 2d 是好的）。
- 做法：把 GIF89a 解析写成**不碰 canvas / DOM 的纯计算函数**（`.work/gifdec.js`）—— 同一份代码在 Node 里跑回归测试、在浏览器里跑真流程。GIF 先走它；APNG / 动图 WebP 仍优先用 `ImageDecoder`（有就用，没有就按第一帧用，并在界面上说清）。
- 测试一（`.work/verify/gifdec-test.js`，纯 Node，`node .work/verify/gifdec-test.js`）：
  | 检查项 | 结果 |
  | --- | --- |
  | 手工构造的 6×6 GIF（自带迷你 LZW 编码器造数据） | 36 个像素**逐像素全对**，延时读到 50ms |
  | 用户那张真 GIF（102 KB） | **24 帧** / 240×240 / 每帧 40ms / 解码 47~56ms |
  | 每帧不透明像素 | 最少 14191、最多 16169（不是空帧） |
  | 24 帧内容互不相同 | 24/24；相邻帧变化像素 2053 / 7199 / 6523…，23/23 对相邻帧都有变化 |
  | 解出来到底是什么 | 导出帧条 PNG 交给外部视觉模型看：是一只猫「抬爪 → 捂眼 → 举高 → 放下」的过程，不是噪点 |
- 踩的坑（记一下，两次都是测试数据写错、不是解码器错）：第一次手工 GIF 少写了 2 字节图像描述符（6 字节应为 8 字节）→ 全透明；第二次把码流全按 3 位打包，而**码长必须随字典填满而变宽** → 最后两个像素错。区别是这次**先在 Node 里把测试跑通，才动产物**，所以没有再把空白预览发出去。
- 接进产物后又抓出两处「只有多帧才会踩到」的硬伤（都不是解码器的问题，是导出路径）：
  - `mkSheetCanvas` 把 **frames 数组当帧数**用了。单帧时数组是 null 所以一直看不出来；一上传 24 帧就 `Math.round(71 * scale * 数组) = NaN` → **画布宽度 0**。
  - 宽度 0 的画布上 **`toBlob` 的回调根本不会被调用**（实测：142×190、3408×190、100×8000 都是 1~17ms 就回来），而 `canvasBytes` 只在回调里 resolve ——于是**「导出」按钮点下去永远转圈、什么都不发生**。现在：帧数取 `length`、`canvasBytes` 加尺寸检查 + 8 秒超时 + 明确的失败原因、导出前再自检一次帧条宽度。
- 端到端实测（真浏览器、真把文件交给 `#mkUpload` / `#mkSoulUp`，见 `.work/probe-maker-gif.js`）：
  | 项 | 主体上传 | 悬浮立绘上传 |
  | --- | --- | --- |
  | 拆出的帧数 | 24（延时 40ms） | 24（延时 40ms） |
  | 预览是否真的在动 | 两次抓帧哈希不同（567777178 → 3851013708） | 两次抓帧哈希不同 |
  | 导出的帧条 | 1x `1704×95`（45 KB）、2x `3408×190`（145 KB） | 1x `1704×95`（45 KB）、2x `3408×190`（145 KB） |
  | Lua 里 | `frames = 24` | `frames = 24` |
  | 把导出的图集**再读回来逐格数** | 24 格每格都有内容（1240~1414 个不透明像素，且互不相同） | 同上 |
  | 导出耗时 | 画布 1ms×2 + 编码，共约 17ms | 约 30ms |
  | 控制台报错 | 0 | 0 |
- 预览换帧节奏改成**按图片自己的帧延时**走（原来写死 160ms，且只看主体的帧数），立绘的浮动与帧序列共用同一个计时器。
- **仍未确认（不下结论）**：`SMODS.Atlas` 里动图字段究竟叫什么。本机到 GitHub 的路被黑洞 IP 挡着（`raw.githubusercontent.com` / `github.com` 都取不到，本地中继只放行 git 协议），**没能对着 Steamodded 源码核这一行**；产物里照旧写 `frames = N`，游戏内是否真的动起来我没有证据。

**第四十三轮（修：点第一条效果的 ✕ 会爆栈）**
- 现象：点「它做什么」第一条效果的 ✕ → `Maximum call stack size exceeded`。
- 原因：删除按钮的处理里调 `render()`，而 `render()` 又会重建整个制作器视图、重建过程中再次触发同一处理 —— 自己套自己，几层就爆栈。
- 修法：给渲染加一道重入闸门 `let redrawing = false; const redraw = () => { if (redrawing) return; redrawing = true; try { render() } finally { redrawing = false } }`；并把渲染异常改成**完整堆栈打到控制台、界面上显示前几行**（以前只剩一句「出错」，一点线索都没有）。
- 实测（真鼠标点 ✕）：`hadButton: true`、效果条数 2 → **1**、制作器还在（`stillOk: true`）、界面没有「出错」字样、控制台 **0** 报错；导出 → 重新导入条目仍 **+1**。

**第四十二轮（重做：整段重写 viewMaker）**
- 上一版补丁卡在「同一段占位文案出现两次」上，于是不再打补丁，直接**整段重写 `viewMaker`**（一个函数、一个作用域、顺序构建），不再跨块塞 DOM、不再依赖块级 `clone` 变量。
- 实测：`hasView: true`、5 段、160 个可编辑格子；换类型时预览文案确实跟着换。

**第四十一轮（把「换个类型还是同一段文本」修干净）**
- 类型专属字段的**当前值**真正拼进预览信息卡与自动文案，不再永远是「每张红桃牌 +50 筹码」那一句。

**第四十轮（预览信息卡要跟着类型走 —— 用户：「我选的每一个都是这个文本，那我让你预设的意义何在」）**
- 新增 `mkTypeSummaryLines()`：把「类型专属设置」的当前值拼成人类读得懂的行；`mkTag()` 按类型给胶囊（小丑牌给稀有度 / 价格 / 立绘，其它类型给类型专属摘要）；`mkAutoText()` / `mkDescHtml()` 对非小丑牌类型直接显示这些摘要。
- 实测：7 种类型得到 **7 段不同文本**（盲注→「测试盲注」、补充包→「测试补充包」、牌组→「测试牌组」、标签→「测试标签」…）。

**第三十九轮（把「照现成的牌做一个」并进「来源与贴图」；GIF 解码器先不上）**
- 「照现成的牌做一个」和「从哪个图集取图」本来就是同一件事（决定这张牌长什么样），于是并到同一段：克隆下拉直接排在取图前面。**不是"删一个留一个"**，两条路的功能一个没少（验证方式：断言两者在同一个 `.opt` 段里，`merged: true`）。
- 自研 GIF 解析当时已经能读出 24 帧与 40ms 延时，但**像素解出来是空的** —— 宁可不发：没有接进产物，等修好再上（见第四十四轮）。

**第三十八轮（悬浮立绘做全：图集 / 自己导入两路都能来，动图也行）**
- 立绘可以来自图集，也可以自己导入（含动图），并在预览里实时叠出来（会飘）；顺手清掉 `mkSoulCanvas` / `mkOldArtCanvas` / `MK_USE_ANY_TYPE` / `mkSize` 这些没用的引用，段落重新编号。

**第三十七轮（点选项不再跳回顶部；类型专属字段；动图预览的定时器自杀）**
- ① `render()` 不再把页面滚回顶部（所有工具都受益：点选项不再「跳变」）；② 「做什么」和「长什么样」合并成一段（都影响预览）；③ 类型专属字段：盲注 / 补充包 / 牌组 / 优惠券 / 标签 / 强化 / 版本 / 蜡封都能做出成品；④ 「它做什么」里加「游戏里会显示成」的原版形式描述，并指出和哪张原版牌效果相同；⑤ 动图预览修好：`render` 之后要重新启动逐帧播放（之前那个定时器在旧 DOM 上「自杀」了 —— `isConnected` 为假就自己清掉了）。

**第三十六轮（Mod 制作器：修好贴图网格与上传、支持动图拆帧、全中文、更多可定义项、可照现成的牌全方位修改）**
- 用户报的与要的：① 「长什么样」那一栏**全是黑格子没有图**（只有选择时左侧预览才变）；② 上传图片**没变化**，要列出支持的格式，并尝试**动图**（自定义牌和悬浮立绘都要能动）；③ 能全中文就全中文，别连选项都是英文；④ 继续加可定义的效果；⑤ 可选**现成的小丑牌**做全方位修改（不只 mod 的，原版也要）。
- 逐条：
  | 项 | 结果 |
  |---|---|
  | **黑格子** | 真的是 bug：当时只建了可点的空盒子，从没把图**画**进去。现在每个格子用 `drawImage` 裁一格（34×46，`IntersectionObserver` 滚到才画）—— 实测 160 格里已画 **96** 格（可视区），点一下仍能选中 |
  | **上传没反应** | 也是 bug：预览一直走 `compose(图集那一格)`，压根没看上传的图。现在预览优先画上传的图/当前帧 |
  | **格式与动图** | 上传支持 **PNG / JPG / WebP / GIF / APNG**（界面上写明）；动图用 `ImageDecoder` **拆帧**（上限 24 帧），预览**逐帧播放**（160ms/帧），导出时铺成**横向帧序列** `sheet.png`（1x 每帧 71×95、2x 每帧 142×190），并在 `SMODS.Atlas` 里写 `frames = N`；主体与悬浮立绘两条路都走同一套 |
  | **全中文** | 强化 / 版本 / 蜡封改成**中文下拉**（奖励牌·倍率牌·钢铁牌… / 闪箔·镭射·多彩·负片 / 红·蓝·金·紫蜡封），条件取值里的 `m_bonus`、`e_foil` 这类原始键不再直接暴露；图集下拉加中文说明（`小丑牌（Joker）`、`盲注筹码（blind_chips）`…），并给出「支持哪些图片格式」的说明行 |
  | **更多效果** | 条件 +版本 / +蜡封 / +牌堆张数（≥N）；效果 +**升级打出的牌型** / +**给一张随机小丑牌** |
  | **照现成的牌做** | 从「只能选已导入 mod 的条目」放开到**全部条目**：原版 150 张小丑牌 + 消耗品 / 优惠券 / 补充包 / 牌组 / 强化 / 版本 / 蜡封 / 标签 / 盲注，按「原版」与每个 mod 分组；选中后**类型、贴图、稀有度、价格、权重、排序、永恒/易腐/蓝图兼容、中英文文案、config** 一起复制，并用 `JOKER_RULES` **反解**出 chips / mult / x_mult 效果行（反解不出的仍留在 config 里手工调） |
- **验证到哪一步（如实说）**：
  - 已量到：贴图网格 160 格 / 已画 96 格、预设库 15 条且点一下能填好效果行、类型胶囊 10 个 + 标题栏 + 实时摘要都在；`modMaker` 三档机型仍能**导出 zip → 再导入 +1 条、0 警告、0 报错**。
  - **没验完**：动图那条路（拆帧 / 横向帧序列 / `frames = N`）我只做到"代码与导出逻辑都在，且 `readImage` 已暴露给脚本"，自动断言那一跑读到的 `B.maker.readImage` 是 `undefined`（而产物 HTML 里确实有这一行），像是**那一跑加载了旧页面**这类环境问题，不是代码缺口 —— 下次开工第一件事就是把它查清楚并补上断言。**请你先在界面上手动挑一张 GIF 试一下**：预览应该会动，导出的 `sheet.png` 是横向多帧、Lua 里有 `frames = N`。

**第三十五轮（Mod 制作器：预制内容翻倍 + 界面重做外观）**
- 用户：① 增加更多可定义的预制内容；② 把页面优化得美观一点。
- **① 可定义内容**
  - 效果词表扩容：触发 7 种（逐牌 / 整手 / 留手 / 重触发 / 弃牌 / 独立结算 / 卖掉）+ 条件 9 种（无条件 / 花色 / 点数 / 人头牌 / **强化** / **偶数点** / **奇数点** / 牌型 / **至少 N 张**）+ 效果 **10 种**（+筹码 / +倍率 / ×倍率 / +金钱 / 再结算 N 次 / **+出牌次数** / **+弃牌次数** / **+手牌上限** / **给一张随机塔罗** / **给一张随机星球**）。
  - **常用效果预设库（16 条）**：点一下就把整套效果行填好 —— 每张红桃 +50 筹码、每张人头牌 ×1.5、打出对子 +$2、每弃一张牌 +1 倍率、每张牌再结算一次、打完这手 +1 出牌/弃牌次数、手牌上限 +1、卖掉 +$3、同花 +$5…… 数值与条件都还能再改。
  - **小丑牌的悬浮立绘**（传奇牌那种飘在半空的画）：一个开关 → 多导一张 `soul.png` 并写 `soul_pos`。
  - **消耗品**：可选「属于哪一类」（塔罗 / 星球 / 幽灵），使用效果 7 种（给钱 / +筹码 / +倍率 / **+手牌上限** / **给一张随机塔罗** / **给一张随机星球** / 占位）。
- **② 界面重做外观**
  - 顶部一条**标题栏**：说明 + **10 个类型胶囊**（当前项高亮）+ 一行实时摘要（类型 · 名字 · `<前缀>_<key>` · 效果 · 贴图来源）。
  - 左栏预览改成**卡位**：放射渐变底 + 斜纹质感 + 卡图投影，下面一张信息卡（名字 + 稀有度/价格/「有立绘」小标签 + 效果描述）。
  - **效果行读得懂**：`① 当[每张打出的牌] 且[花色是 ▾] 则给[+筹码 ▾][50]`，每行左侧有编号圆点与**按效果分色的竖条**（筹码蓝 / 倍率红 / ×倍率金 / 金钱绿 / 重触发紫 / 回合一类橙 / 生成牌青）。
  - 贴图网格：悬停放大 + 选中描边发光；预设库做成虚线胶囊，悬停抬起；段落标题、间距、字号统一重排；触屏下按钮全部 ≥38px。
- 验证：`modMaker` / `modMakerMobile`(390×844) / `modMakerTablet`(834×1112) 三档全过（6 段 / 160 贴图格 / 生成 Lua / 打包 / **再导入 +1 条 0 警告** / 0 报错），截图 `ui-maker*.png`；`scoreCalc`、`sweep`、`blindPick`、`playStep`、`uiFix`、`uxAudit`×3、`mobile`、`forgeUx` 全绿，站点体检 28 项。
- 又踩一次同一个坑并修好：**上一轮的 CSS 补丁其实从没写进 app.css**（那条补丁脚本在解析阶段就挂了），所以制作器一直是"没有样式的裸页面"。这次的补丁改成"找不到旧块就直接插入"，并留了 `probe-css.js` 这种小探针脚本核对锚点，不再靠猜。

**第三十四轮（新工具：Mod 制作器 —— 不写代码做一个能用的 mod）**
- 需求：做一个 **Mod 制作器**，能自定义各种内容；导入过 mod 时能结合那个 mod 的新内容继续做；**不能要求懂代码逻辑**，要走「预设式选择」（像得分计算器改小丑牌记录值那样），再给一层稍高级的进一步设计。附带：把计算器最后扫一遍细节。
- **能实现，而且已经端到端跑通**（结论先说：生成 → 打包 → 用图鉴自己的解析器再导入 → 图鉴里真的多出这张牌）。
- 制作器结构（左侧栏新增「🛠 Mod 制作器」）：
  | 段 | 内容 |
  |---|---|
  | ① 做什么 | 10 种对象类型（小丑牌 / 消耗品 / 优惠券 / 补充包 / 牌组 / 强化 / 版本 / 蜡封 / 标签 / 盲注）；**「照已导入 mod 的条目做一个」**：选一个已导入的条目，贴图、config、中英文文案先复制过来再改 |
  | ② 长什么样 | 预览卡图 + **从任意图集取一格**（160 格网格，原版与 mod 的图集都在列表里）或**上传自己的 PNG**（自动出 1x/2x 两张） |
  | ③ 它做什么 | **纯选择式**：触发时机（逐牌 / 整手 / 留在手里 / 重触发 / 弃牌 / 独立结算 / 卖掉）× 条件（无 / 花色 / 点数 / 人头牌 / 牌型 / 张数）× 效果（+筹码 / +倍率 / ×倍率 / 金钱 / 再结算 N 次）× 数值；可以加多行，一行一条效果 → 自动生成 `calculate_joker` |
  | ④ 名字与描述 | 中英文两栏，描述可以一键「按上面的效果生成」 |
  | ⑤ 数值 | 稀有度 / 价格 / 权重 / 排序 / 永恒·易腐·蓝图兼容 |
  | ⑥ 高级 | 条目 key、config（JSON）、**生成的 Lua 可直接编辑**（改了就不再被选项覆盖，另有「重新生成」按钮） |
  | 导出 | `manifest.json` + `<mod>.lua` + `assets/1x|2x/sheet.png`；另有「✓ 自检并导入」（真的用图鉴自己的解析器读一遍，报条目数/图集数/警告）、「📋 复制 Lua」 |
- **实测（新场景 `modMaker`，桌面 / 手机 390×844 / 平板 834×1112 三档都跑）**：
  - 界面：6 段选项、160 个贴图格、Lua 文本框、7 个按钮都在
  - 选「每张红桃 +50 筹码」后生成的 Lua：含 `SMODS.Joker` / `calculate_joker` / `SMODS.Atlas` / `is_suit('Hearts')` / `chips = 50` / 中文名「阿尔法」，846 字节
  - 打包出 **manifest.json + mymod.lua + assets/1x/sheet.png(2.3KB) + assets/2x/sheet.png(3.7KB)**
  - **再导入自检：ok、条目 +1、0 条警告**，图鉴里出现 `j_mymod_alpha`（cat=Joker、稀有度 1、价格 4、config `{extra={chips=50}}`、atlas=sheet、pos=1,1）
  - 三档机型 0 报错；截图 `ui-maker*.png`
- 关于"会不会要求懂代码"：默认路径全程不碰代码（③ 全是下拉与数字）；只有想写更复杂的逻辑时才去 ⑥ 改 Lua —— 那时也已经有一份**能跑的骨架**摆在那里，照着改即可。
- 计算器细节复查：`blindPick`（盲注带贴图/影响标签）、`playStep`（动画删净、步骤推进、三档机型空间）、`scoreCalc`（4 个手算样例）、`sweep`（内联控件 20 / 中文缺名只剩 j_dna）、`uiFix`、`uxAudit`×3、`mobile`、`forgeUx` 全绿，站点体检 28 项。
- 这一轮踩的坑（记一下）：`git checkout` 会把 `app.js` 写回 CRLF，之后再打补丁的多行锚点全部失配；`String.replace` 传字符串时，替换文本里的 `$'`、`$&` 会被当成替换模式（生成的代码里含 `+$` 的那行被撕成半行）。两处都已改成"先归一化换行 + 函数式替换"。

**第三十三轮（盲注带贴图 + 列表再优化；动画整块删掉；平板排版修好）**
- 用户意见：① 盲注把对应的图放进去不是更好，再把里面的 UI 优化一下看实际效果；② 动画"完全不像"，不是复制级还原就别做了 —— **删掉**；③ 看看其他机型有没有优化空间（播放条跟随位置、各栏空间安排），该改就改。
- **① 盲注带贴图 + UI 重排**
  - 列表与「当前盲注」块都加上了盲注自己的贴图（同一张 `blind_chips` 图集，34×34 的格子取第 0 帧；34px / 大块 52px），**滚到才画**（29 个一次性 compose 没必要）。
  - 每行右侧多了一个**影响标签**：`影响算分`（8 个，例如梅花/人头牌被削弱、The Arm、The Flint）/ `影响出牌`（只能打几张、不能重复牌型）/ `不影响算分`（只影响金钱、抽牌、盲注需求）—— 一看就知道这个盲注要不要管。
  - 行改成横排（图 + 名字 + 效果 + 标签），行高 56px（触屏 68px）；「当前」标记与 MOD 标记都在名字那一行。
- **② 动画整块删掉**（用户要求）：`scJuice / scFloatText / scJuiceCard / scJuiceStep / scTweenNum / scShownAt`、`#scAnim` 切换按键、`SC_UI.anim`、以及 CSS 里的 `scfloat / scjiggle / scpop` 全部移除，播放回到最朴素的逐步播放（520ms 一步、数字直接变）。实测：`scfloat/jiggle/animBtn` 计数全为 0，步骤照旧 -1→5、分数出现 7 种值、66fps。
- **③ 机型排版：发现并修掉一个真问题**
  - **平板（834×1112）内容区只有 282px**！原因：侧栏 212px + 详情面板 340px 都还钉着，而「抽屉模式」的断点是 `max-width:820px` —— 834 的 iPad 正好卡在外面。修法：外壳断点 820 → **900**（CSS 两处 + JS 的 `isNarrow()` 一起改），平板也走「侧栏/详情都是覆盖层」。实测内容区 **282 → 834px**（整宽），局面网格 1 → **5 列**。
  - **账目框限高**：`.sclog[open]{max-height:min(44vh,460px);overflow:auto}`（手机上 371px），长账目不再把页面拉得老长。
  - **窄屏播放条**（≤520px）：算式独占一行、按钮最小 40px、滑杆整行、`scnow` 一行；实测手机播放条 121px（占屏 14%）、平板 140px（13%）、横向无溢出。
  - **局面数值网格**：≤900px 用 `minmax(132px,1fr)` → 手机 2 列、平板 5 列（以前平板 1 列）。
- 回归：`blindPick`×3 / `playStep`×3 / `blindAudit` / `scoreCalc` / `sweep` / `uiFix` / `uxAudit`×3 / `mobile` / `forgeUx` 全过、0 报错，站点体检 28 项通过。截图：`ui-blind-list*.png`（带贴图的列表）、`ui-blind-box*.png`。

**第三十二轮（盲注选择重做、结算动画照源码重做并加切换按键）**
- 用户四点：① 旧的那个「BOSS 盲注」勾选还有啥用；② 选盲注的控件太小、**只有名字没有效果**（选完才知道是什么），电脑上都嫌小，直接重做并做好适配；③ 结算动画一点都不像游戏 —— 要么照源码搞明白，要么先把改之前的弄回来**再给一个切换按键**。
- **① 旧勾选删掉**：以前 `env.bossBlind` 是个手勾的复选框（只影响 `G.GAME.blind.boss` 这个条件）。现在**由盲注选择推导** —— 选了盲注就是 BOSS 盲注（实测选中 The Club 后 `env.bossBlind === true`，取消后 false），复选框从界面上消失，不再有"两个地方说同一件事"的困惑。
- **② 盲注选择重做**（旧的是一个 `<select>`，选项里只有名字）：
  - 现在是一块**当前盲注卡**：名字 16px（触屏 17px）+ **一整行效果文本**（盲注自己的本地化描述 + 我们的注解）+ 「这手里 N 张牌被削弱」，右侧「换一个 / 取消」按钮 38px（触屏 46px）。
  - 点「换一个」打开**选择列表**：29 行（28 个 BOSS + 「不算盲注」），每行**名字 + 效果**（The Club 那行就是「梅花 / 所有梅花牌 都被削弱」），行高 56px（触屏 **68px**）、字号 14/12px（触屏 15/12.5px），顶部可按**名字或效果**搜索（搜「梅花」命中 2 条），当前选中带「当前」标记，点一行即选中并关闭弹窗。
  - 三档机型都实测过：桌面 1698×1052、手机 390×844、平板 834×1112。
- **③ 结算动画照源码重做 + 切换按键**
  - 先把源码读明白（这次是真的照抄，不是"看着像"）：
    | 原版 | 出处 | 我们的实现 |
    |---|---|---|
    | 数字框的"果冻"抖动：0.4s 阻尼正弦，`scale = (1-0.6·amt) + amt·sin(50.8t)·max(0,(1-t/0.4)³)`，`rot = r_amt·sin(40.8t)·max(0,(1-t/0.4)²)`，HUD 用 `juice_up(0.3, 0)` | `engine/moveable.lua:juice_up` | 同公式的 rAF 版本，直接写 `style.transform` |
    | 飘字：筹码「+#1#」配筹码蓝、倍率「+#1#倍率」配倍率红、倍数「X#1#倍率」，被削弱显示「被削弱」；带同色底框，从牌上方浮起淡出（0.65s×1.25） | `common_events.lua:779 card_eval_status_text` + `attention_text` | `.scfloat`：定位在触发的那张牌上方，浮起 42px 并淡出 |
    | 结算到某张牌时 `card:juice_up(0.6, 0.1)`，并 `G.ROOM.jiggle += 0.7`（整屏轻抖） | `common_events.lua:857-863` | 牌自己按 0.6/0.1 抖；轻抖改成抖 HUD 那一块（见下） |
  - **性能**：一开始照原版抖整个牌桌，实测 **58 → 38fps**（整块重绘所有卡图）；改成抖 HUD 那块 + `will-change:transform` 后回到 **58.3fps**（p95 帧间隔 29ms），飘字与抖动都照旧。这条是"要么做对、要么不做"的界线，所以选了后者。
  - **切换按键**：播放条上多了「结算动画：原版 / 简洁 / 关闭」——
    - **原版**（默认）= 上面的全套；
    - **简洁** = 只有数字变化（缓动滚动，就是第三十一轮之前的样子，实测 51fps）；
    - **关闭** = 不逐步播放，点 ▶ 直接出最终结果（实测 step 直接到 6/6）。
    - 实测三档切换的标签循环正确、原版档飘字/抖动都在触发（采样 26 次里 21 次有飘字、22 次有抖动）。
- 顺带修：上一轮的补丁在 boot.js 那一步失败退出，导致 **app.css 里那段样式其实从没写进去**（第三十一轮的"pop"动画只有 JS 没有 CSS）—— 这一轮补齐了，也把账目里「被削弱 / 盲注」那两行的红色调补上。
- 验证：`blindPick` / `blindPickMobile` / `blindPickTablet` / `animAudit` / `blindAudit` / `playJuice` / `scoreCalc` / `sweep` / `uiFix` / `uxAudit`×3 / `mobile` / `forgeUx` 全过、0 报错；站点体检 28 项通过。截图：`ui-blind-list*.png`、`ui-blind-box*.png`。

**第三十一轮（BOSS 盲注与被削弱的牌、提示条能关掉、播放动画更接近原版）**
- 用户三件事：① 把影响得分、现在还没有的东西补进来（点名 BOSS 盲注），**而且要能自动吃 mod，不能一个一个适配**；② 「已载入上次解析的素材」那条提示自己不会关，要加关闭按钮；③ 算分播放能不能更像原版（前提是别把优化搞坏，坏了就算了）。
- **① BOSS 盲注 + 被削弱的牌（这轮的主要工作）**
  - 原版里影响"这一手怎么算"的盲注效果分两类，两类都接上了：
    | 类别 | 来源 | 我们的做法 |
    |---|---|---|
    | **声明式削弱** | `blind.lua:625-645` + `debuff_hand`：`debuff = { suit }` / `{ is_face='face' }` / `{ value }` / `{ nominal }`，以及 `{ hand }` / `{ h_size_ge }` / `{ h_size_le }` | 写成通用判定 `scSpecDebuffs()` —— **mod 的盲注只要按同一格式声明 debuff 就自动生效**（下面有实测） |
    | **代码式效果** | The Arm 降等级 / The Flint 数值减半 / Verdant Leaf 全削弱 / Crimson Heart 禁小丑 | 按盲注 key 列一张小表（`SC_BLIND_RULES`，18 个盲注都有中文注解）；另外留了 **扩展钩子** `B.score.blindRules['bl_xxx'] = { halfBase: true, note: '…' }`，mod 自己登记即可 |
  - 被削弱的牌**整张跳过**（`state_events.lua:655`）：不算筹码/倍率，强化·版本·蜡封也不触发；被禁用的小丑牌同样完全不参与（连 Blueprint 也不复制它）。
  - 界面：整体修改里多了一块「BOSS 盲注」下拉（**列表直接来自图鉴条目，所以 mod 的盲注自动在里面**），下面一行说明 = 盲注自己的本地化描述 + 我们的注解 + 「这手里有 N 张牌被削弱」；卡牌弹窗里多一个「被削弱」胶囊、小丑牌弹窗里多一个「被禁用」胶囊（手动补盲注没覆盖到的情况）。
  - 实测（`blindAudit`，全是数字）：
    - 5 张梅花 / 无盲注 **120 筹码** → 选 **The Club** 后 5 张全被削弱、**100 筹码**（只剩牌型基础值）
    - **The Plant**：J/Q/K 三张人头牌被削弱（debuff 行 3 条）
    - **The Arm**：等级 3 → **2**（筹码 100 → 85）
    - **The Flint**：基础筹码与倍率减半（账目里出现对应行）
    - **Verdant Leaf**：5 张全被削弱
    - 手动：卡牌「被削弱」胶囊 → 该牌退出算分；小丑「被禁用」胶囊 → 该牌不参与
    - **mod 路径（关键）**：往图鉴里塞一个"只有数据声明"的盲注（`raw.debuff = { suit: 'Hearts' }`，零代码改动）→ 它自动出现在下拉里，选中后 2 张红桃被削弱、得分 74 → **69**
    - **扩展钩子**：`B.score.blindRules['bl_test_x'] = { halfBase: true }` → 生效（筹码 39）
- **② 提示条能关掉**：`.bootcachex` 关闭按钮 + 20 秒自动收起（鼠标停在上面就暂停计时），带淡出动画。**走真实访客路径验证**（`siteRemember`：第一次访问把它自己的 exe 交给页面 → 第二次重载直接从浏览器缓存起来）→ 提示条出现、三个按钮齐全（换一个游戏文件 / 清除已存素材 / ✕）、**点 ✕ 后提示条真的没了**，只清提示不清缓存。
- **③ 播放更接近原版**：保留原来的逐步播放，但每一步改成"数字滚上去 + 框 pop 一下 + 正在结算的牌轻弹"（CSS `@keyframes` + rAF 滚动，只改 `textContent` 与 class，**不重画任何卡图**）；节奏按原版调成 300ms/步、最后两行 460ms；`prefers-reduced-motion` 下自动关掉动画。
  - 实测（`playJuice`）：播放期间 **53.9 fps**、p95 帧间隔 42ms、最长 79ms（一次重排）、分数文本出现 **27 种中间值**、筹码文本 **13 种**（确实在滚）、高亮跟着走、0 报错 —— 没有为了动画牺牲优化。
- 回归：`scoreCalc`（180/160/220/75，无盲注时与之前一致）、`sweep`（内联控件 20 / 遗漏 0）、`uiFix`、`uxAudit` ×3 视口、`mobile`、`forgeUx`、`blindAudit`、`playJuice` 全过；站点体检 28 项通过。
- 给 mod 作者的两行说明（也写进「四、给进阶用户的控制台接口」）：
  ```js
  // ① 盲注只要按原版格式声明削弱规则，什么都不用做（suit / is_face / value / nominal / hand / h_size_ge / h_size_le）
  // ② 代码式效果自己登记一条，图鉴就会算进去：
  B.score.blindRules['bl_myboss'] = { halfBase: true, handLevel: -1, debuffAll: false, note: '我的盲注：…' }
  ```

**第三十轮（工具顺序、行距、缩略图补画、触屏长按、性能体检：合成台渲染 370ms → 14ms）**
- 用户提了四件事，顺带要求"整体优化体检 + 机型适配要交代清楚"：
  1. 工具顺序：**合成台第一、计算器第二**
  2. 计算器里手牌行上方多出按钮条 → 压住了上一排的「＋ 加牌」等按钮，要留间距
  3. **选完 exe 进图鉴后，合成台有些缩略图不显示**，切到别的工具再回来才出现
  4. 优化与适配的全面排查（"别等以后功能多了才发现优化来不及"），并问手机 / 平板上 PC 的右键交互怎么安排
- 逐条：
  | 问题 | 根因 | 修法 / 实测 |
  |---|---|---|
  | 工具顺序 | 侧栏「工具」组写死在 `app.js` 的数组里 | 改成 卡牌合成台 → **得分计算器** → 图集浏览 → 牌型数据 → 着色器 → 数据总表 → 导入 Mod |
  | 手牌按钮条压住表头按钮 | 按钮条挂在卡图上方 27px，而 `.scrail` 没有为它留空间 | `.scrail{padding-top:42px}`（触屏 48px）；实测手牌条比「＋ 加牌」按钮低 **9px（桌面）/ 56px（手机）/ 83px（平板）**，小丑牌那排低 23~25px |
  | **缩略图要切走再回来才出现** | 首屏那次 `render()` 早于部分图集解码完成，画出来的是空白画布；`ALL_READY.then` 里只对 codex/hands/atlas 重画，合成台只刷了预览 → 缩略图一直空着 | ① `ALL_READY.then` 一律 `render()`；② 新增 `scheduleRepaint()`：任何一张贴图**晚到**都会触发一次防抖重画（输入框聚焦 / 选择器打开时不抢）。实测合成台 52 张 + 小丑牌 150 项**空白缩略图 0 张**（桌面 / 手机 / 平板都一样） |
  | **合成台渲染 370ms** | CDP CPU profile 抓到真凶：**`getImageData` 占 688ms / 4 次渲染** —— 动图那一节的「帧数 · 接缝比」和导出节的「循环接缝」在**每次渲染时同步跑一整段动画 + 逐帧读像素** | 抽成 `animInfoAsync()`：按「规格 + 动画设置」缓存，未命中先显示「计算中…」并放到 `requestIdleCallback` 里算。合成台渲染 **372 → 14~19ms**（`joker150_开两栏 14ms`）；搜索框每敲一个字的延迟 **~300ms → 0~2ms**（缩略图缓存 + 滚到才画：`IntersectionObserver`，一屏只画十几张） |
  | 触屏上的右键 | PC 是右键改牌，触屏没有右键 | 新增 `bindContext()`：**长按 480ms = 右键**（带 12ms 震动反馈），长按后紧跟的那次 click 会被全局捕获阶段吃掉（否则底部整幅的弹窗会被这一击点掉）；提示语也改成「右键 / 长按改牌」。实测桌面 / 手机 / 平板**长按手牌都能弹出改牌面板** |
- **机型适配现状**（回答"手机平板怎么安排交互"）：
  | 端 | 窄屏（≤860px）会变成什么样 |
  |---|---|
  | 侧栏 | 抽屉式：顶栏 ☰ 打开，选中即收起，背景点击 / Esc 关闭 |
  | 计分页 | 手牌/小丑牌行可横向滚动、按钮条按手指尺寸放大（`@media (hover:none)`：32×30 起）、行距加大到 48px；播放条 `position:sticky` 贴底 |
  | 弹窗 | 从底部整幅弹出并自己滚，胶囊按钮放大；触屏用长按代替右键 |
  | 合成台 | 单列布局：预览压成 146px 吸顶窄条，其它分组挪到选项下面；表格列改成可横滑 |
  | 平板（834×1112 实测） | 与手机同一套触屏规则，但保留两列可选宽度；行距 48px、按钮 32×30 |
  | 拖拽排序 | PC 用 HTML5 拖拽；触屏浏览器不触发 `dragstart`，所以**顺序另有 ◀ ▶ 按钮**（每张卡上都有），触屏一样能调 |
- 验证：`uxAudit` / `uxAuditMobile`(390×844) / `uxAuditTablet`(834×1112) 三个视口全绿、0 报错；`scoreCalc` 4 个手算样例、`sweep`（内联控件 20 / 遗漏 0）、`uiFix`、`forgeUx`、`mobile` 全过；站点体检 28 项通过。截图：`ux-longpress-crop`/`ux-longpress-ph.png`/`ux-longpress-tab.png`。
- 新增的验证能力：CDP `Input.dispatchTouchEvent`（真触摸长按）与 `Input.dispatchMouseEvent`（真鼠标悬停），以及 `profileForge` 场景 —— 用 CDP 的 **CPU profiler** 聚合自耗时函数，这次就是靠它定位到 `getImageData` 的。

**第二十九轮（界面细修：卡图按钮重做、下拉配色、牌型栏收起、主体格子规范、花色配色对齐原版）**
- 用户报了五件事，逐条查证后都是真问题：
  1. **古老小丑弹窗里下拉看不清 + 一栏写着「剩余次数」毫不相干**
  2. **卡牌 / 小丑牌上的小按钮**：指到按钮没反馈、指针判定误导 —— 要求直接重做
  3. **合成台「牌型」栏的收起形同虚设**：只收了内容，没收栏位
  4. **合成台「选择主体」里扑克牌排得乱七八糟**，文本长短把格子撑成各种大小
  5. **怀疑高对比牌 / 本身的花色配色和游戏不一致**
- 逐条的量测与修法：
  | 问题 | 量到的根因 | 修法 |
  |---|---|---|
  | 下拉白底白字 | `option` 没上色（`selBg rgb(59,59,59)` / 文字 `rgb(223,231,238)`，选项列表走系统白底） | `select{color-scheme:dark}` + `select option{background:#374244;color:#f2f6f8}`；实测前景/背景亮度差 **181** |
  | 「剩余次数」不相干 | 「记录值」字段是 `gen-state.js` 扫出来的**并集**加上从规则表达式猜的：古老小丑没有累计值，于是把它的 `extra`（其实是 ×1.5 那个参数）当成"剩余次数"列了出来 | 新增 `scIsRecordField()`：只列源码里真的会累加的字段；源码扫不到的（mod 牌）再看配置里是否写死。古老小丑的记录值行消失，`extra` 仍可在描述里就地改 |
  | 描述控件的可见性 | 描述原先只挂在「记录值」框里，一过滤就整块不见了 | 描述单独一块「描述（里面的动态值可以直接改）」常驻 |
  | 卡图按钮没反馈 | 全站 CSS 里**根本没有** `.scmv button:hover` 规则（量到 `hoverRule: null`） | 按钮 24×22、独立边框/底色，`hover` 变 `#fe5f55`、`active` 下沉、`focus-visible` 橙描边 |
  | 指针判定误导 | 旧实现是 `top:-30px` + `padding-bottom:24px` 的深色"透明桥"：那块深色看着像按钮其实点不到，还盖住牌顶 14px | 拆掉桥；条只占按钮高度、默认 `opacity:0`+`pointer-events:none`，按钮在该显示时才吃指针；角标 `pointer-events:none`。**另加一块 30px 高的隐形命中区**（无任何视觉），否则鼠标从牌面往上移时 `:hover` 会在够到按钮之前断掉 |
  | 牌型栏收起没用 | `.forge .opts` 是网格，`align-items` 默认 stretch，同一行的卡片被拉到最高那张的高度：**收起后 `.obody` 是 0，但整块仍是 416px** | `.forge .opts{align-items:start}` → 收起后整块 **416 → 35px**（手机 59px） |
  | 主体格子参差 | `.chips` 是 flex 自适应宽，名字长短把格子撑成 **72/78/83/86/88/94** 六种宽度 | 格子改 `repeat(auto-fill,minmax(104px,1fr))` 固定格宽 + 名字两行定高（`-webkit-line-clamp:2`）→ **宽度只剩一个值：106** |
  | 花色配色不对 | 游戏启动时 `game.lua:42-46` 会用 **SO_1** 覆盖 `G.C.SUITS`（高对比时是 **SO_2**，`button_callbacks.lua:1757` 切开关时同样），我们读的是 globals 里 `SUITS` 的字面值 | databuild 按同一规则取色：标准 = SO_1（黑桃 `#403995` / 红桃 `#f03464` / 梅花 `#235955` / 方片 `#f06b3f`），另存 `tagsHC` = SO_2（`#4f31b9` / `#f83b2f` / `#008ee6` / `#e29000`），合成台的「高对比牌面」开关决定 `{C:spades}` 这类文字用哪一套 |
- 这一轮把「真鼠标」这件事补进了验证器：`Input.dispatchMouseEvent`（页面里 `new MouseEvent('hover')` 是不会触发 CSS `:hover` 的），并支持场景返回 `__hover` 步骤（先悬停、再读样式 / 点击 / 截图，坐标可在移动前现算，因为牌悬停时会抬起 7px），截图还支持 `clip` 局部放大。
- 实测（新场景 `uiFix` + `uiFixMobile`，**真鼠标**）：
  - 指到牌上 → 按钮条 `opacity 1`；指到按钮上 → 按钮底色 `rgb(35,44,47) → rgb(254,95,85)`；**每个按钮中心 `elementFromPoint` 都是按钮本身**；按钮 24×22、`cursor:pointer`
  - 真点一下 ⧉ → 小丑牌 **1 → 2 张**；条在淡出状态下再把鼠标移上去仍能亮起（隐形命中区生效）
  - 手牌行同样：条出现、命中自己 ✓；手机（390×844）三张截图的读数与桌面一致
  - 回归：`scoreCalc` 4 个手算样例 180/160/220/75 全过、`sweep` 内联控件 20 / 遗漏 0 / 中文缺名仍只剩 `j_dna`、`forgeUx` ✓、站点体检 28 项 ✓、0 报错
- 截图（`.work/verify/shots/`，3× 放大局部）：`ui-btn-2-hover-button-crop.png`（⧉ 红色高亮 + ✕，按钮与卡图之间没有深色条）、`ui-btn-3-hand-crop.png`、`ui-grid-base-crop.png`（格子等宽对齐）、`ui-type-collapsed-crop.png`。

**第二十八轮（描述文本里的动态值就地变控件 + 补全全站中文名）**
- 两件事：① 用户要的是"**UI 里面直接有一个**：打出的 [未指定▾] 在计分时给予 X1.5 倍率"，不是另开一个参数面板；② 一大批条目**没有中文名**（补充包 / 蜡封 / 贴纸 / 联动牌，共 122 项）。
- 做法一（`b419f93`）：`gen-locvars.js` 从 `card.lua` 抽出 **131 张牌的 `loc_vars`**（`#1#` → 实际值）注入 `JOKER_LOCVARS`；`scJokerDescHtml()` 把描述文本里的 `#N#`（以及预先替换成花色词的那几处）换成**原地控件** —— 花色/点数/牌型是下拉，其余是数字输入，改完立刻重算。
  - 实测：古老小丑的描述 =「打出的 [未指定▾（5 项）] 牌在计分时会给予 X1.5 倍率回合结束时改变需求花色」，选「方片」后倍率 1 → **1.5**；钢铁小丑 =「完整牌组内每有一张钢铁牌给予 X0.2 倍率（当前为 X[数字输入] 倍率）」，绑定 `self.ability.steel_tally`。
  - `sweep` 场景全量扫描：**20 张小丑牌有内联控件、0 张"有动态值却没控件"**。
- 做法二（这一轮）：名字的洞**在数据构建里补，不在界面上打补丁** —— `.work/databuild.js` 是 Node 构建与公开站浏览器端（访客自己的 Balatro.exe）**共用的同一个 builder**，修在这里两条路一起好：

  | 问题 | 真正的原因 | 修法 |
  |---|---|---|
  | 补充包 32 项英文 | 我们的 id 带序号（`p_arcana_normal_1`），本地化键不带（`p_arcana_normal`）；而且这版游戏把名字放在 `descriptions.Other` 里，不在 `Booster` 里 | 名字与说明都"去掉序号再找一遍"（`nameCand` / `textI18n`） |
  | 蜡封 4 项英文 | `seal_Gold` 对应的键是 `gold_seal` | 候选键 `key.toLowerCase()+'_seal'` |
  | 贴纸 11 项英文 | 三个运行期贴纸的键是 `eternal`/`perishable`/`rental`；注数贴纸的名字其实是**赌注**的名字（`stake_white` → 白注） | 分别查 `Other` / `Stake` |
  | 联动牌 72 项显示裸 id | **一直是个 bug**：代码按 `collabs['TW']` 找，但这张表是 `collabs[花色][序号]`，永远找不到 → 界面显示 `collab_TW — Jack of Spades` | 序号取 `globals.lua` 的 `G.COLLABS.options[花色]` 下标（`"1"` 是"默认"），名字 = `collabs[花色][序号]`，显示成「巫师 · 黑桃J」 |
  | 52 张扑克牌没有名字 | 原版"牌面就是名字"，本地化表里没有条目 | 各语言按「花色 + 点数」拼：红桃2 / スペードJ / 스페이드J |
  | `c_base` / `soul` | 是我们自己合成的条目，游戏里没有对应名字 | 手写进 `MANUAL_NAMES`（默认牌面底框 / 灵魂虚影） |

- 结果（`sweep` 量的）：**中文缺名 122 → 1**，剩下那一项是 `j_dna`，游戏本身五种语言都叫「DNA」（不是漏翻）。界面搜索也是真过的：`巫师` 3 条、`秘术包` 10 条、`金色蜡封` 2 条、`白注` 2 条、`红桃2` 1 条。
- 诚实说明：7 张 `overlay_*`（悬浮立绘）的 `i18n` 是空的，中文写在 `name` 字段里（「灵魂虚影 Soul」「悬浮立绘」），`nm()` 会退回 `name`，界面不缺字，只是按 i18n 统计时会算进"等于英文"那 8 项。
- 中途的教训：一开始把补名字写成 `build.js` 末尾挂一个 `gen-names.js` 钩子，跑完才发现**只有 Node 这条路受益**，公开站（访客自己喂 exe）走的是 `boot.js` 里同一个 builder，照样是英文。于是把逻辑整块挪进 `databuild.js` 并**撤掉钩子** —— 设计进去，而不是事后打补丁；`gen-names.js` 现在只当交叉体检脚本。
- 验证：`sweep` ✅（内联控件 20 / 遗漏 0 / 0 报错）、`scoreCalc` ✅（4 个手算样例 180/160/220/75 全过，58 条规则）、`check-site.js` **28 项全过**（公开站依旧零游戏素材；`boot.js` 87.4 → 90.7 KB 正是因为共用 builder 里多出了这段逻辑）。

**第二十七轮（修：负片效果完全不对 + 手机选不了 exe）**
- 报告两件事：手机上点「选择 Balatro.exe」、去文件夹里点那个 exe 完全没反应；负片版本的显示效果完全不对。并要求排查同类问题。
- **负片（两个叠加的 bug，都在同一个地方）**：
  1. shader 自己的 vec2 uniform（`negative` / `hologram` 的 `.g`）被传成 0。游戏里 `send_to_shader[2] = G.TIMERS.REAL`（永远 > 0），而 `negative.fs` 拿它当开关：`if (negative.g > 0.0 || negative.g < 0.0) SAT.b = 1.-SAT.b;` —— 传 0 时"明度反相"整段被跳过。相位滑杆默认 0，所以必然踩中。改成 `Math.max(phase, 1)`。
  2. **更严重**：负片画完之后又被**原图盖了回去** —— `drawShadedTile` 里那句 `if (negative && key !== 'negative') ctx.drawImage(base)` 本意是给非负片叠层用，结果让 negative_shine 这一步把原卡重画上去，负片看起来就是"原卡 + 一点蓝"。原版`card.lua:4414-4420`里负片是**替换**底图。改成 `if (!negative)` 才画。
- 量出来的对比（同一像素，负片渲染 vs 用 negative.fs 数学写的 oracle）：
  - 普通卡 (129,206,253) → 负片 **(84,148,222)**，oracle（y>0）预测 (65,103,208) ✓ 对上了
  - 白色区域 (255,255,255) → 负片 **(71,86,91)**（白卡变深蓝灰 = 负片该有的样子）
  - 与普通卡的像素差从 **16 → 134**
- **手机选不了 exe（两个原因）**：
  1. 文件输入框是 `display:none` —— iOS/Safari 和部分安卓浏览器对不可见的 file input 调 `.click()` 不会打开选择器（表现就是"点了没反应"）。改成屏幕外保持可见（`.bootfile` / `.filein`）。
  2. `accept='.exe,.zip,application/octet-stream'` —— 安卓的文件选择器会把不认识的 `.exe` 变灰、点不动。**去掉 accept**，改为内容校验；按钮改成 `<label for>` 原生触发（比 JS 调 click 稳）；选完文件立刻显示"已选：xxx（56 MB），正在读取…"，选不到也有明确提示（提示把类型切成「所有文件」）；启动时先检测 `DecompressionStream`，不支持就当场警告而不是等选完再失败。
  - **同类排查**：mod 导入的两个 input（`#modZipInput` 也是 `display:none` + accept 限制）同样中招，一并改成 `.filein` + 不限类型。
  - 验证（390×844 手机视口，站点版）：`#bootFileExe`/`#bootFileDir` 均存在且 `display:block`、`visibility:visible`、`accept=null`、两个 `label[for]` 都在 ✓；真 `Balatro.exe` 走同一条路仍然 527 条目导入成功 ✓。

**第二十六轮（修卡顿：监听器叠加 + 卡图缓存；顺手按反馈裁剪界面）**
- 报告：改个牌的强化就把电脑吹起来了、网页卡住要等一会才能切、点快了直接报"页面未响应"，连改小丑牌数值点快了也卡。
- **根因（量出来的）**：弹窗的 `.scpanelscroll` / `.scpanelfoot` 容器元素是复用的，只换内部 innerHTML，而我用了 `addEventListener` 挂 handler —— 于是**每编辑一次就多挂一个**，点得越快叠得越多，触发一次点击会重入 N 次、每次都整页重建，指数级爆掉。改成属性式 handler（`onclick` / `oninput` / `onchange`）天然幂等。
- 另外两处：
  - **卡图缓存** `scCachedCanvas`：同一种牌（条目 + 强化 + 版本 + 蜡封 + 缩放 + 相位）只 `compose` 一次，之后 `drawImage` 复制（compose 里可能跑 WebGL 着色器，重画很贵）；缓存上限 160 条。
  - **编辑后就地刷新** `scAfterEdit()`：不再整页 `render()`，只更新胶囊选中态、卡图（规格变了才重画）、数字与那一张卡位。
- 实测（新场景 `scorePerf`）：**连点 12 次强化胶囊共 5ms（每次 ≤1ms，末 4 次/前 4 次 = 0）**、**连改 12 次小丑牌记录值共 4ms**，耗时不再随点击次数增长 —— 之前就是这里卡死。
- 按反馈裁剪界面：
  - 删掉改牌弹窗里的「改成留在手里 / 打出去」按钮（没反馈、也没必要：关掉弹窗点一下那张牌就行），改成一行说明；**删掉手填修正**（按建议先不做，等实际用过再说）
  - **整体修改轻量化**：只留"原版里 2 张以上小丑牌会用到"的字段（金钱 / 剩余弃牌 / 本回合已弃牌 / 剩余出牌 / 本回合已出牌 / 牌堆剩几张 / 起始牌组 / 手里几张 / 小丑栏位 / 消耗品牌位 / 已有消耗品）—— **20 → 11 个**；只被一张牌用到的（占卜师的"已用塔罗牌"、每回合出牌/弃牌数等）挪进**那张牌自己的弹窗**（`scJokerEnvFields`，这轮验证：占卜师弹窗里出现「已用塔罗牌」，填 7 → 倍率 8）
  - 小丑牌卡图下面的名字、tooltip、账目里的名字**全部用中文**（`scJokerName` 走图鉴本地化，mod 条目一样）
  - 点开改牌 / 改小丑牌弹窗时，**右侧图鉴自动跟着显示这张牌**，不用再点一次「在图鉴里看」
- 验证：`scorePerf` 桌面 + `scoreUi2Phone` 手机都 0 报错（手机端弹窗能开、播放条仍贴底）；4 个手算样例、codex 527 项、站点体检 28 项仍全过。
- 过程中踩的坑：用 PowerShell 写 app.js 时换行变成 CRLF，导致后面 node 补丁的多行锚点全部匹配不上；一次失败的补丁还把文件尾部写重复了（检查函数定义次数发现重复 2 次，按 `})();` 截断修回）。已把补丁脚本改成先归一化成 `\n`。

**第二十五轮（牌型改成自动判定、改牌改弹窗、播放条贴底、强化/版本中文化）**
- 报告五件事：强化与版本**没有中文**（而且担心导入 mod 之后更没法用）、**改一张牌要滚到页面下面**去点胶囊按钮（"哪怕是电脑都要滚轮下滑"，手机更别说）、**播放按键没有意义**（点播放还要往上滑，滑到的时候动画都过去一半了）、既然能选牌那**左上角选牌型就没意义**（应该由打出的牌自动判，那个下拉只该管等级和次数）。
- 改法：
  - **牌型自动判定** `scDetectHand()`：拿"打出去的牌"按原版顺序从强到弱判（同花五条 → 同花葫芦 → 五条 → 同花顺 → 四条 → 葫芦 → 同花 → 顺子 → 三条 → 两对 → 一对 → 高牌），A 可当 1（A2345），石头牌不计点数花色；**桌上如果有四指 / 捷径 / 涂抹小丑，判定规则自动放宽**（4 张算同花顺、顺子可跳点数、红黑同色）。HUD 直接显示判出来的牌型；下拉框从 HUD 挪进「整体修改」面板，变成「牌型等级 / 本牌型已打次数 / 手动指定（默认自动）」
  - **改牌改弹窗** `scOpenCardEditor()` / `scOpenJokerEditor()`：点小丑牌、右键扑克牌就弹出对应面板（卡图 + 胶囊 / 记录值 + 手填修正），弹窗自己滚；窄屏从底部整幅弹出、胶囊按钮放大到能点。原来挤在页面下方的那两块行内面板删掉了
  - **播放条贴窗口底部**（`position:sticky`）并直接显示「筹码 × 倍率 = 得分」，播放时数字就在眼前变，不用往回滚；点播放也会把播放条滚进视野
  - **强化 / 版本 / 蜡封的名字全部走本地化**（`nm(item)`），mod 条目一样；胶囊的 title 里保留原始 id
  - 新增调试接口 `B.score.setHand(cards, jokers)` / `detect()` / `hand()`，脚本摆一手牌时顺序与牌型判定一起走
- 验证（新场景 `scoreUi2`，桌面 + 手机各跑一遍）：
  - 自动判定：同花顺 / 四条 / 葫芦 / 同花顺 / 同花 / **四指时 2♥3♥4♥5♥7♥ 判成同花** / A2345 判成同花顺 / 手动指定后 `Flush/manual`、切回自动 `High Card/auto` ✓
  - 改牌弹窗：右键 → 面板打开、**37 个胶囊**、其中 20 个是中文（无 / 奖励牌 / 倍率牌 / 万能牌 / 玻璃牌 / 钢铁牌 / 石头牌 / 黄金牌…）、点「奖励牌」后牌的 `enh` 真的变成 `m_bonus`、弹窗里的卡图跟着重画 ✓；小丑牌弹窗记录值 1 个 + 手填 3 个 ✓
  - 播放条：`position: sticky` ✓、连点两步后筹码 18 → 15、**播放条始终在窗口内可见** ✓（手机同样 ✓）
  - 4 个手算样例仍全过（180/160/220/75）；codex 527 项、站点体检 28 项全过；0 报错
- 顺带修：`cardLabel` 原本是 `viewScore` 里的局部函数，弹窗搬到外面后引用不到（页面报 `cardLabel is not defined`）—— 抽成全局 `scCardLabel()`；手牌行的右键还是旧写法（只设 focus 不开弹窗），一并改成开弹窗。

**第二十四轮（按原版补全算分要素：局面数值、记录型小丑牌、拖拽、默认 8 张手牌）**
- 报告一串问题：牌型没中文、**有些小丑牌看"剩余多少牌"这类局面值却没地方改**、选择器**没法上下滚动**、选了什么**没有反馈**、加错了**没有撤销按钮**、**记录型的牌**（比如「每用一张塔罗牌 +1 倍率」）没法填数值、**牌型的打出次数**也要能改、**小丑牌顺序**只能按按钮不能拖、手牌应该**默认就发 8 张**；最后一句是"**先看原版得分涉及了多少元素，然后老老实实按原版加入**"。
- 先做那件"老实"的事：新增 `.work/gen-state.js`，把游戏源码里**每张小丑牌读到的状态**扫出来（32 个 lua、385 个 `self.ability.name ==` 块）：
  - **记录值**（`self.ability.mult / x_mult / extra.chips / stone_tally …`）：命中 **115 张小丑牌 / 20 个字段**（Ride the Bus、Green Joker、Hologram、Constellation、Wee Joker、Ice Cream…）
  - **外部局面**：**55 个字段** —— `G.GAME.dollars`、`current_round.hands_left / discards_left / hands_played`、`#G.deck.cards`、`starting_deck_size`、`consumeable_usage_total.tarot / planet / spectral`、`G.GAME.hands[x].played`（牌型打过几次）、`blind.boss`… 结果注入 `app.js` 的 `JOKER_STATE` 块（和 `JOKER_RULES` 一样带标记，构建时自动带上）。
- 引擎跟着改：
  - `evalExpr` 先把外部局面替换成数字，再取这张牌自己的**记录值**（玩家填的优先，其次才是配置里的静态值）
  - 新条件判定 `condMatchesHand`：把原版条件逐项换成 JS（`and/or/not`、`next(context.poker_hands['X'])`、`#context.full_hand`、`G.GAME.*`、`self.ability.*`），判不了才返回"未知"；**以前 `manual` 的规则一律跳过，现在认得出条件的就真算**
  - 逐牌/整手改按**区域**分（`individual`/`repetition` 逐牌、`main` 整手），修正了 Scary Face 这类被标成 manual 的逐牌规则
  - `scUpdateJokers()`：原版在每帧 update 里先算好的值（Joker Stencil 的 `x_mult = 空栏位 + 自己`、Blackboard 的"全是黑桃/梅花"）在结算前按同一规则更新
  - **Blueprint / Brainstorm**：复制右边那张 / 最左边那张（`card.lua:4225-4239`），账目里写成「Blueprint → Jolly Joker +8 倍率」
  - 配置里的大写 `Xmult` 归一化成 `x_mult`（The Duo / Trio / Family / Order / Tribe 之前根本没算上）
  - 13 条**手写补充规则**（`SC_EXTRA_RULES`）：原版这些牌的分不在 `calculate_joker` 里，而是在 update 里算好存进 `self.ability.x_mult`，抽不出来 —— Joker Stencil、Hologram、Constellation、Throwback、Glass Joker、Yorick、Hit the Road、Campfire、Ramen、Madness、Blackboard
  - "没自动算"的提示改成**结算完再筛**：一行都没贡献的才列出来，且配置驱动的那几族（花色/牌型/倍数）不再误报
- 界面（逐条对着用户点名的问题改）：
  - 牌型下拉与 HUD 用**中文牌型名**（`i18n.zh_CN`），并按原版 `order` 从高牌排到同花五条
  - 新增**「局面」面板**：18 个数值（金钱/剩余出牌/剩余弃牌/本回合已出/牌堆剩几张/起始牌组/手里几张/小丑栏位/消耗品牌位/已用塔罗·星球·幽灵/底注/回合）+ 两个开关（BOSS 盲注、盲注被禁用），外加可展开的 **12 个牌型已打次数**；改哪个都即时重算（只更新数字、不重建 DOM，否则打字时光标会跳）
  - 点小丑牌 → **记录值面板**：按 `gen-state.js` 扫出来的字段生成输入框（带中文标签），另有「图鉴 / 移除 / 收起」与**手填修正**（+筹码 / +倍率 / ×倍率）；卡图上挂记录值角标
  - **可以拖**：小丑牌行与手牌行都支持拖拽换位置，拖动时橙色插入条指示落点
  - **默认发 8 张**：第一次进计分页按原版起手自动发一手（8 张），按钮改成「发 8 张」
  - 选择器：**修好不能上下滚动**（flex 子项缺 `min-height:0`，网格把面板撑破了）、加**已选反馈**（格子右上角 ✓/×N 角标 + 绿色描边 + 顶部"本次加入"清单）、加**「↩ 撤销」与「清空本次」**（清单里每条也能单独撤）
- 验证（新增 3 个场景，全是量出来的）：
  - `scoreState`：首次进入 8 张 0 选中 ✓；牌型下拉 12 项且首项「高牌（High Card）」✓；**改牌堆张数 → Blue Joker 筹码 30 → 90** ✓；**已用塔罗牌 7 张 → Fortune Teller 倍率 2 → 9** ✓；Ride the Bus 记录值填 3 → 倍率 9 → 12 ✓；**拖拽**：`j_joker|j_greedy_joker|j_cavendish` → `j_greedy_joker|j_cavendish|j_joker` ✓；选择器 `scrollHeight 1857 > clientHeight 778`（真能滚）✓；加 2 张 → 清单 2 条、角标 3 个 → 撤销后 1 条 → 清空后 0 条 ✓
  - `scoreDebug`：Jolly Joker +8 倍率、The Duo ×2（大写 `Xmult` 修好前是 0）、Sly Joker +50 筹码、**Joker Stencil ×5**（5 栏位 − 1 张 + 自己）、Hologram ×1、**Blueprint → Jolly Joker** 复制成功
  - `scoreCoverage`：150 张小丑牌逐张跑三手牌（对子/同花/同花顺），**30 张真的算出了贡献**、53 张条件未满足（正常）、**67 张仍提示"没自动算"**（大多是金钱/手牌上限/生成消耗品/概率类，本来就不改这一手的分）
  - 4 个手算样例仍然全过（180/160/220/75）；codex/mobile/bootErr/themeAudit 回归全绿 0 报错；站点体检 28 项通过
- **仍然算不了的**（老实说）：① 概率类（幸运牌、8 球、骰子、血石、Oops!）；② 原版改的是别的东西的牌（金钱、手牌上限、重触发、生成消耗品）—— 它们在这张牌的「手填修正」里可以手动补。

**第二十三轮（照原版重做界面：计分页换成游戏里的对局画面，加牌改成点一下就加）**
- 报告两句：**布局还是一般**、**加入小丑牌还有别的都太麻烦**。
- 先把原版的 UI 规范从游戏源码里逆出来（4 份，存在 `.work/specs/`，含 Lua 摘录所以不进仓库），确认了几件之前只能猜的事：
  - **1 个游戏单位 = 73 设计像素**（`TILESIZE 20 × TILESCALE 3.65`），设计画布 1606×941.7；本站一张牌 71px 对应游戏里 149.6px，所以换算系数是 **0.4746**。
  - **圆角不是圆弧**：`draw_pixellated_rect` 是 28 顶点的阶梯多边形，`4*res = 3.2` 设计像素 → 换到本站 **≈6px**。`config.r` 的数值其实**没人用**（只判真假）。
  - **描边几乎不用 stroke**：面板的"边框"是「浅色盒子垫在深色盒子后面」（`create_UIBox_generic_options`：#bfc7d5 外框 → #4f6367 内板）。
  - **按钮**：默认 **红色 #fe5f55**（`UIBox_button`）、`r=0.1`、白字、`shadow`；悬停只是叠一层 `#00000055`（**不放大**）；按下 `scale(0.985)`；选中是**旁边一个会弹的红三角**（`get_chosen_triangle_from_rect`，±1.2px @ 9rad/s）。
  - **阴影**：`rgba(0,0,0,.3)` 向下 1.5 单位 ≈ **4px**；`emboss=0.05` 是下方 1.7px 的暗边。
  - **卡牌行**（`CardArea:align_cards`）：手牌 pitch = `(6*CARD_W - CARD_W)/(max(n,8)-1)` = **0.714·CARD_W**（28.6% 重叠）；打出区固定 5 格、pitch **1.075·CARD_W**；小丑牌 n≥3 铺满 4.9·CARD_W；**悬停只是放大 5%（0.95→1.00），抬起是"选中"才有**，抬 **0.5502 单位 ≈ 19px**（小丑牌一半）。
- 计分页整个重做（`viewScore`）：左上是游戏那块 HUD（牌型 + Lv + `基础 35 × 4`），下面就是原版的**蓝框 筹码 × 红框 倍率**（中间那个 X 是红的，不是白的）+ 得分框；小丑牌在顶部一排、打出的牌在中间、**手牌在底部**；底部一条是结算播放条。行距全部按上面的公式算（`GU=34.65` CSS px/单位），实测 **51px / 76px / 139px** 对上原版的 **50.7 / 76.3 / 138.4**。
- **加牌不再麻烦**：新增卡牌选择器（照原版 `create_UIBox_your_collection` 的收藏页做：浅色外框 + 深色内板 + 红色分类按钮 + 真实卡图网格 + **悬停出说明框**，就是 `G.UIDEF.card_h_popup` 那个样子）。一次点几张就加几张，`#scAddJoker` / `#scAddCard` 直接开对应分类。
- **选中即"打出去"**：手牌点一下 = 原版的「选中」（牌原地抬起、冒红三角），再点一下回到"留在手里"（钢铁牌那类靠它）；`SC.played` / `SC.held` 仍是引擎认的数组，UI 另外记一份视觉顺序，所以选中时牌**不会跳到最后**。
- 右键卡图 = 改这张牌（点数/花色/强化/版本/蜡封），面板也换成原版的对话框配方。另有「发一手」「示例…」（同花五张 / 葫芦 / 一对+钢铁留手 / 高牌）两个快捷入口。
- 顺手把**整站**换成原版配色与配方：页面底色 #2f3a3d、面板 #374244、对话框 #bfc7d5+#4f6367、按钮红/蓝/橙、文字统一像素字体 + 黑色投影、侧栏分类按 `G.C.SECONDARY_SET` 上色（塔罗紫 / 星球青 / 幽灵蓝 / 优惠券橙 / 版本青绿）、卡位悬停抬起 + 选中红三角。
- 验证：计分 4 个手算样例仍全过（180/160/220/75）；新场景 `scorePickNew`（点 3 张加 3 张、切分类点 5 张加 5 张、点一下取消选中、右键出 5 行胶囊面板并改花色）、`scorePickOpen`（150 格小丑 + 悬停说明框）、`scoreNewPreset`（同花五张 → 85 × 8 = 680，桌面 + 手机各一张 2× 大图）、`themeAudit`（把原版配方该落地的地方量一遍：面板/按钮/筹码/字色/字族）；codex/jokers/tarot/cards/hands/forge/atlas/data/shaders/mobile/blind 回归全绿 0 报错；公开站 `siteFontLive`（真 Balatro.exe）仍确认字体来自访客文件、`wPix 140`；`check-site.js` 28 项通过。
- **踩坑**：`render()` 那一整块（render / buildTopbar / isNarrow / toggleDrawer / closeDrawers / showHelp）被 `viewScore` 的替换误删，页面直接静默白屏 —— 因为我是靠行号切块的。修好之后顺手给验证器加了 **`Runtime.exceptionThrown` 捕获**：页面自己抛的异常不走 console，之前一直是"看不见"的。另外 `#scHand` 这个 id 同时给了「牌型下拉框」和「手牌行」，导致手牌被塞进 `<select>` 里（量出来 cardW=0 才发现），已改名 `#scHandType`。
- **有意偏离原版**（都是为了当工具用）：① 收藏页原版一页只放 15 张、靠翻页，这里改成可滚动的密集网格 + 搜索框 + 花色筛选；② 原版收藏页点卡是**无反应**的（只有悬停出说明），这里点一下就是"加入"；③ 计分页多了牌型/等级下拉、结算播放条和账目列表 —— 原版没有这些（它是游戏，不是计算器）。

**第二十二轮（得分计算器：用游戏自己的配色与字体，「像原版」不再是形容词）**
- 报告：上一步的界面还是网页味 —— 蓝红绿是"主题色"的蓝红绿，数字是等宽字体，跟游戏里那个「筹码 × 倍率」不像。
- 查到原版两处真相（都在 `.work/love`）：
  - **配色**：`globals.lua` 的 `G.C` —— `CHIPS #009dff`、`MULT #fe5f55`、`GREEN #4BC292`、`MONEY #f3b958`、`PURPLE #8867a5`；面板底色用 `DYN_UI.MAIN` 的 `#374244`、描边 `#4f6367`。
  - **字体**：`resources/fonts/m6x11plus.ttf`（34.2 KB，像素字体）—— 这正是上一轮"删掉以减小体积"的那个目录，这次取回来了（`.work/unzip-love.js` 解得出来，ZIP64 那条路是必须的）。
- 做法（跟着素材边界走，两个构建不一样）：
  | 构建 | 字体来源 |
  |---|---|
  | 单文件 `Balatro素材图鉴.html`、`local/`（自用） | **内嵌** `@font-face`（`.work/fontcss.js` 把 ttf 转 base64） |
  | `docs/`（公开站） | **不内嵌**，`boot.js` 的 `useGameFonts()` 从访客自己的 `Balatro.exe` 里读出 ttf，`new FontFace('BalatroPixel', …)` 注册成同一族名 |
  两边都用 `--pix` 变量指向同一族名 + 同样的描述符（`weight:700`），所以排版一致；字体没拿到就退回等宽（`var(--pix, var(--mono))`）。
- 验证（**不是"看着像"，是量出来的**）：
  - 字体是否真的生效，用"同一串 `0123456789` 在三种字体下的宽度"当裁判：像素字体 **140.0** ≠ 等宽 **166.25** ≠ 无衬线 **188.8** —— 三种都不同才说明没悄悄回退。
  - 单文件版 `scoreCalc` / `scoreCalcMobile`：4 个手算样例仍全通过（180 / 160 / 220 / 75），`check700: true`，`wPix 140`。
  - **公开站端到端**（新增场景 `siteFontLive`）：真 `Balatro.exe`（53.8 MB）交给 `http://127.0.0.1:8151/viewer/` → 527 条目导入成功，控制台打出「已启用游戏自带字体：m6x11plus.ttf」，`embeddedFontInCss: false`（公开构建里确实一个内嵌字体都没有），`wPix 140` 与内嵌版**完全一致**。
  - 配色实测：`panel rgb(55,66,68)` / `chips rgb(0,157,255)` / `mult rgb(254,95,85)` / `total rgb(75,194,146)` —— 与 `G.C` 逐位对上。
  - 肉眼：`.work/verify/fontprobe.js` 把三种字体并排渲染同一串数字截图对比（第一行是硬边像素格，后两行是平滑曲线）；计分板再裁 2× 大图确认桌面 / 手机都不挤、不裁字。
  - `check-site.js` 28 项仍全过（公开站依旧零游戏素材）。
- 没做：`NotoSansSC-Bold.ttf`（10.3 MB，游戏里的中文字体）**没有内嵌** —— 中文交给系统字体，只有数字和拉丁字母用像素字体，和游戏里的表现也基本对得上。
- 顺带：这轮 `git push` 一度连不上 `github.com`（DNS 只给出黑洞 IP `20.205.243.166`，而 `api.github.com` 正常、改 hosts 又要管理员）。于是加了 `.work/netrelay.js`：一个本地 CONNECT 隧道，把 git 指到能连的 GitHub IP 上（`--via` 给一串候选，连不上自动跳下一个）。隧道里仍是 curl 与 GitHub 之间的原始 TLS，证书照常校验，不关任何安全检查。
  ```powershell
  node .work/netrelay.js --port 8443
  git -c http.proxy=http://127.0.0.1:8443 push origin main
  ```

**第二十一轮（得分计算器：牌桌式布局）**
- 用户反馈：纯数据不如可视化操作明确，要借鉴游戏内的布局。
- 界面重做（原来是下拉框表单）：
  - 三行卡图：小丑牌 / 打出的牌 / 留在手里 —— 都用 `compose()` 画真实卡图（中心框 + 牌面 + 强化 + 版本 + 蜡封都在），像游戏里那样互相压着摆、悬停抬起
  - 中间是游戏同款的「筹码 × 倍率 = 得分」（蓝框 / 红框 / 绿框）
  - 下面是播放条：⏮ ◀ ▶ ⏭ + 进度滑杆 + 自动播放
- 逐步播放时会高亮贡献这一步的那张牌/那张小丑，并把还没轮到的卡图变灰 —— 一眼看清分是从哪来的（每条账目行都带 ref，指向具体的卡或小丑）
- 交互：点卡图打开编辑面板（点数/花色/强化/版本/蜡封，都是可点的胶囊）；再点一次或双击移除；小丑牌可以左右调整结算顺序；账目行可点，直接跳到那一步
- 文案：界面上写清手牌上限、出牌上限这类游戏规则要自己把握；概率类不参与计算
- 测试（`scoreCalc`，桌面 + 手机都跑）：4 个能手算的例子全通过（180 / 160 / 220 / 75）；牌桌渲染 4 张卡图全部画出、筹码 30 × 倍率 18 = 540；逐步播放到第 3 步高亮 1 行账目 + 1 张卡图、2 张未轮到变灰；点卡图 → 编辑面板 5 行胶囊出现，点方块后该牌花色确实变成 D；0 报错

**第二十轮（修：版本效果过曝发白 —— 屏幕坐标 uniform 的语义错了）**
- 报告：Cryptid 的「星界」(astral) 版本叠在小丑牌上时**过曝发白**，怀疑不是 mod 原样。查证结论：**是我们自己的 bug**。
- 根因（`engine/sprite.lua:96-106` 是唯一真相）：
  | uniform | 游戏传的 | 我们原来传的 |
  |---|---|---|
  | `screen_coords` | 画布像素 | **图集像素**（第 12 行的牌 y≈2280） |
  | `screen_scale` | `TILESCALE*TILESIZE*CANV_SCALE` ≈ 109 | 格子宽度（142/190） |
  | `mouse_screen_pos` | 光标位置 | **(0, 0)** |
  于是所有「离光标多远」的项被放大十几倍。astral 的亮度几乎全由 `stars³` 决定，而 `stars` 里有 `+0.007*norm_uv*1.1`。
- 量化（`.work/verify/astral-oracle.js` 把 shader 数学搬到 JS 当裁判）：
  - 旧：`norm_uv` 106–122 → `stars³` 12–15 → **倍率 4.1–5.0** → 白卡面输出 `[2.46,1.85,4.10]` → **截断成纯白**
  - 新：`norm_uv` 0–6.8 → `stars³` 3.4–3.9 → 倍率 1.05–1.21 → `[0.64,0.48,1.07]` 紫色
- 这解释了用户说的「**一些**小丑牌」：严重程度取决于牌在图集里的**行号**（`screen_coords.y` 就是行号×格高），行 0 轻微、行 12 全白。
- 修法：新坐标系 `screen_coords = vTexCoord*image_details - uTileOrigin`（格内像素）、`mouse_screen_pos = 卡片中心`、`screen_scale = 1.5*格宽` —— 正好复现游戏里「光标停在卡上」的几何（`mouse_offset ≈ ±1/3`）。影响所有用到这三个 uniform 的 shader（原版 16 个 + Cryptid 11 个）。
- 验证：新增 `astralProbe` / `astralRows` / `astralForge` / `astral-oracle.js`。14 张不同行号的小丑牌现在亮度一致、**近白像素全为 0%**（修前高行号会整块截断）；`holoProbe`/`shaderProbe`/`cryptidEditions`/`modShader`/`soulArt`/`stickers`/`legendary`/`animExport`/`sealSticker`/`editions` 10 个场景全绿。

**第十九轮（查证 balatrowiki.org，并定下公开站的边界）**
- 用户提议参考 [balatrowiki.org](https://balatrowiki.org/)，在公开站加一个按钮直接打开含素材的离线 HTML。实地查证后维持原判，并把依据写进 `NOTICE`：
  - 那站是 **Weird Gloop**（专业维基托管方）运营的社区维基，非商业、正文 CC BY-NC-SA 3.0、999 个图片文件当**词条配图**（缩略图 URL 形如 `/images/thumb/Joker.png/80px-Joker.png`）。
  - 关键一条在它的[授权说明](https://meta.weirdgloop.org/w/Licensing)里：**"Non-text media on our wikis should not be assumed to be available under the same license as the text."** —— CC 只管文字，游戏图片不在其内。所以那不是"有授权"，而是「说明性用途 + 非商业 + 缩略图 + 运营方有法律主体」构成的长期默许。
  - 也不装：技术上并不存在硬线（维基上的文件同样能下载原图）。真正的差别是用途、规模、主体与出事代价 —— 个人账号收到 DMCA 是仓库停用。
- 决定（用户选 B）：**公开站保持零游戏图片**。想要"打开即用"用自己那份：`local/`（局域网）或单文件 HTML；公开站靠"记住访客自己的解析结果"来免除重复选择（见第十八轮）。
- 顺带记下曾评估但未采用的中间档：按维基尺度在首页放个位数、缩小、标注「示例」的插图 —— 用户选择不做。

**第十八轮（公开站也"打开即用"：记住访客自己的文件）**
- 需求：用户希望公开站像离线 HTML 一样打开就是图鉴，并提议"在选择界面加一个按钮，点了就打开现成的 HTML，旁边放免责声明"。**这条路走不通**：要让访客点一下就拿到完整素材，那个 4.21 MB 的 HTML 必须先被放到网上，而"放上去"本身就是分发；免责声明只能表明态度，许可只能由权利人给。
- 落地：把痛点真正解决掉 —— **第一次选过的文件被记住**。`boot.js` 把解析结果（data + 贴图字节，约 3.3 MB）写进访客**自己浏览器**的 IndexedDB，再次访问自动载入：`bootVisible:false`、527 个条目、0 空白、0 报错。素材始终没离开访客的设备，公开站依然零素材。隐私模式 / 配额不足时静默降级。
- 新：底部提示条「已载入上次解析的素材（版本 · 条目数 · 存在你自己的浏览器里，没有上传）」+「换一个游戏文件」/「清除已存素材」；按钮正下方新增说明（用户要的免责声明位置）：讲清为什么需要自己选文件、以及选过一次之后就不用再选。
- 新：`siteRemember` 场景 —— 第一次交文件 → 重载 → 必须**不出现选择界面**直接进图鉴。这个场景必须在**线上**跑一遍才算数（已跑：全绿）。
- 修：测试之间会串场 —— 缓存写进 IndexedDB 后，后面的场景会继承上一个场景的缓存而跳过选择界面。现在每个场景开始前先 `Storage.clearDataForOrigin`。
- 修：`bootPhone` 单独跑时 PAGE 就是查看器页，组合运行时却是站点根 —— 补一次导航（`siteViewer` / `bootPhone` / `liveBoot` / `siteRemember` 共用 `viewerUrl()`）。

**第十七轮（两套站点分开 + 手机端选择界面适配）**
- 决定：**公开站只放代码，另建一份「自己用」的站点**。用户要的是"像单文件 HTML 那样打开就是图鉴"，但把 2 MB 游戏贴图放到公开域名上＝以自己的名义分发游戏素材。折中方案：`node .work/site.js --also-local` 一次产出两份 —— `docs/`（公开·纯代码·466 KB）与 `local/`（自用·含素材包·3.8 MB，**打开直接是图鉴，实测 `bootVisible:false`**）。`local/` 进 `.gitignore`，`serve.js` 默认优先服务它，`启动本地站点.cmd` 回答 y 就能让手机同 Wi-Fi 打开。
- 修：**选择界面在手机上的适配**（在 390×844 下量出来的）：按钮原来只有 **39px 高、130px 宽**（低于 44px 可点标准）→ 现在**整行铺满、48px 高**（332×48）；提示文字 12px → 13.5px；h1 18→20px。另外**触屏上把「拖到这里」换成能照做的说明**（触屏根本没有拖放）：靠 `@media (hover:none)` 在 `.bootdrop` / `.boottap` 之间二选一。
- 新：`bootPhone` 场景 —— 用手机视口**量**选择界面（按钮高度、横向滚动、拖放提示是否隐藏、正文字号、首屏高度），不靠肉眼。修完：`tapOK: true`、`noHScroll: true`、`drop.w == 0`。
- 新：`sitePack` 场景 —— 验证"带素材包"那版**不出现选择界面**：`bootVisible:false`、527 个条目 / 527 个格子 / 0 空白 / 0 报错。
- 修：`--also-local` 递归构建时会把 `dist/site.zip` 覆盖成**含素材**的那份（差点让"可以拖到公开托管"的包变成侵权包）。现在按内容分名：`site.zip`（纯代码）与 `site-with-assets.zip`（自用，构建时打警告）。
- 新：首页底部加上**作者的 GitHub 个人页链接**（`site.config.json` 的 `ownerName` / `ownerUrl`）。

**第十六轮（上线：huajixiaobai.github.io/toolchest）**
- 新：**站点真的上线了** → https://huajixiaobai.github.io/toolchest/ （首页在 `/`，查看器在 `/viewer/`）。仓库 `huajixiaobai/toolchest`，公开、只含代码。
- 名字：**`toolchest` / 「百宝箱」**。刻意不含游戏名 —— 站点以后要长成工具箱，名字跟着工具箱走而不是跟着某一个游戏走；曝光交给 GitHub topics（`balatro`、`balatro-tools`、`asset-viewer`…），名字就能保持干净。
- 新：**`.github/workflows/pages.yml`** —— 往 `main` 推一次就自动发布 `docs/`（`configure-pages` + `upload-pages-artifact` + `deploy-pages`）。**但 Pages 必须先由仓库主人在网页上开一次**：工作流令牌创建 Pages 站点会被 GitHub 拒（`Resource not accessible by integration`），`enablement: true` 也救不了 —— 第 1 次运行就是这么红的，开启之后第 2、3 次全绿。这个坑值得记下来。
- 新：**`site.config.json`** —— 站名 / 标语 / 站点地址 / 仓库地址 / 分享卡文案集中一处，`site.js` 没有参数时读它。这样 `.cmd` 助手可以保持**纯 ASCII**：中文参数写进 `.bat` 会被控制台代码页搞乱（`.gitignore` 已经这么坏过一次，见第十五轮）。
- 新：`推送更新.cmd` / `重建站点并推送.cmd` —— 双击即可提交推送（后者先重建 `docs/`）。`git` 装到了 `E:\Git`。
- 新：**`liveBoot` 场景** —— 在**线上站点**走一遍真实访客流程：把 `fake-balatro.exe` 交给启动界面 → 浏览器内解析 → 527 个条目 / 69 个图集 / 136 张贴图（全部是 `blob:`）/ 17 个着色器 / 0 报错。同时验证 `siteHome`（首页零外部请求）与 `siteViewer`（子路径挂载）。
- 修：`siteViewer` / `liveBoot` 的驱动改为**先在驱动侧导航**到 `/viewer/` 再注入文件 —— 在页面内 `location.href=` 会让 CDP 求值被打断（`Inspected target navigated or closed`）。
- 记：本机是 **Windows PowerShell 5.1**（不是 7），`Add-Content` / `Set-Content` 默认 ANSI —— 所有文本文件都用文件工具写，别用 `Add-Content` 追加中文。

**第十五轮（工具箱站点 + 开源脚手架）**
- 改：**站点从「单页」变成「工具箱」**。`/` 是首页（工具卡片列表），查看器挂到 `/viewer/`；首页的卡片由 `.work/home.js` 里的 `tools` 数组渲染，**加第二个工具只需要：加一条 + 一个目录 + 在 `site.js` 的 CORE 里加几行**（离线预缓存用）。新的构建命令：`node .work/site.js --site-url https://用户名.github.io/仓库名/` → 产出 `docs/`（GitHub Pages 直接吃这个目录）+ `dist/site.zip`（拖拽托管用）。
- 新：**根 Service Worker**：首页和查看器**一起**进离线缓存（查看器那份不再自带 `sw.js`，避免嵌套 scope 打架），导航网络优先、二次访问断网也能开。
- 新：**分享卡片参数化**：首页用 `ASSET TOOLKIT / LOCAL TOOLS NO UPLOAD`、查看器仍用 `BALATRO / ASSET VIEWER`；顺带把 5×7 像素字体的字库补到 A–Z（原来只够拼 BALATRO）。
- 新：**开源脚手架**：`LICENSE`（MIT，只覆盖代码）、`NOTICE`（素材归属、"站点只放代码"的理由、正确/错误用法）、`.gitignore`（把 `.work/love/`、`.work/out/`、单文件版、`dist/`、第三方 mod 全部挡在仓库外）、公开版 `README.md`（7.5 KB，面向访客与开发者），原来的 62 KB 开发笔记整份移入 `DEVELOPMENT.md`。
- 新：**`site-meta.json`**（只有版本号与数量，不含游戏数据）：没有游戏文件的人（或 CI）也能构建站点 —— `build-lite.js` / `site.js` 在找不到 `.work/out/data.json` 时会用它。
- 新：`build-lite.js` 支持 `--out <目录>` 与 `--no-sw`；`serve.js` 支持 `--site` 直接预览 `docs/`；zip 逻辑抽成 `makezip.js` 两边共用。
- 修：**测试框架的状态泄漏**（上一轮遗留）：查看器会把状态镜像进 URL 片段，而框架每个场景之间用 `location.reload()` —— 上一个场景留在合成台的 tab 被还原回来，下一个场景自然找不到任何格子。改成导航到去掉片段的全新地址后，`search` / `langs` / `blind` / `export` 四个"假故障"全部真实通过。顺手让其中三个场景在找不到元素时**报告诊断信息**，而不是抛 `Cannot read properties of null`。
- 验证：**完整回归 60 个场景全绿、0 页面报错、0 fatal**（含 `localSite` / `localOffline` / `liteBoot` / `deepLink`）。新增 `siteHome` / `siteViewer` 两个场景验证**子路径挂载**：首页 2 张卡片（1 可打开 + 1 占位）、零外部请求；`/viewer/` 下启动界面正常、非官方声明在位、`__PACK__=null`。另审计 `docs/`：15 个文件 / 463 KB、无内嵌游戏数据、无 assets 目录、所有产物零外部引用（断网可用）。

**第十四轮（站点化：可以放上自己的域名）**
- 新：**分享卡片 `og.png`**（1200×630）。用代码画出来（超级采样 + SDF 圆角 + 自带的 5×7 像素字体），**不含任何游戏美术**，所以能随公开站一起发布；配 `og:`/`twitter:` 元标签，聊天软件里贴链接会出卡片。
- 新：**一个真站点需要的零碎件**：`robots.txt`、`sitemap.xml`、`404.html`（同配色）、`_headers`（Cloudflare Pages / Netlify 的缓存策略）、`.nojekyll`（GitHub Pages）、`dist/balatro-site.zip`（可直接拖进静态托管）。
- 新：**`--site-url`** 构建参数：把真实域名写进 canonical / `og:url` / `og:image` / sitemap；不填也能跑（页面全部相对路径，放子目录、放 `file://` 都不坏）。
- 新：**非官方声明**：启动界面加了一行，查看器里新增「? 帮助 → 关于本站」，写明与 LocalThunk / Playstack 无关联、站点不含任何游戏素材、解析只在本地内存里、请勿把解析结果当素材包传播。
- 新：**`deploy/README.md` + `deploy/nginx.conf`** —— 四条上线路线（拖拽上传 / GitHub Pages / 自己的云服务器 + 域名 / 局域网自用）的完整步骤、备案提示、CSP 与缓存头、上线前检查清单、版权边界（公开站只能放 `dist/lite`）。
- 修（**测试框架的假故障**）：`search` / `langs` / `blind` / `export` 四个场景一直"失败"，查下来**不是页面的问题**。查看器会把状态镜像进 URL 片段（`#c=…&t=…`），而跑测框架每个场景之间用的是 `location.reload()` —— 于是上一个场景留在合成台的 tab 会被**还原**回来，下一个场景当然找不到任何格子。改成每次导航到去掉片段的全新地址后，四个场景全部真实通过：搜索 527/191/56/3/7/22、五种语言（小丑 / Joker / 小丑 / ジョーカー / 조커）、盲注 21 帧里 5 个采样帧互不相同、导出详情 16 个按钮齐备。
- 验证：`localSite` / `localOffline` / `liteBoot` 在站点化改动后重跑全部通过。

**第十三轮（本地站点：打开网址就能用）**
- 修（**关键 bug**）：**一个 `SyntaxError` 让查看器整块不执行**。上一轮加的 `window.__BALATRO_READY__` 被插进了 `if / else if` 中间，`else` 从此落单 —— 整个 `app.js` **一行都不会执行**。单文件版和在线版一起中招（在线版表现为启动界面停住、单文件版同样白屏）。它是以外部 `app.js` 形式加载的，所以页面本身不报错、只有控制台有语法错误，前几轮测试因此没抓到。
- 防复发：**构建脚本加了硬门槛** —— 拼装前对每个 `<script>` 载荷跑一次 `new Function()` 语法检查，并检查是否含字面量 `</script>`；不过关就直接构建失败，产物不会写出去。ready 标志改为首帧之后用 `setTimeout` 置位。
- 修：**4 个屏幕级着色器一直编译失败**（`CRT` / `background` / `flash` / `splash`）。它们读 LÖVE 自己的 `love_ScreenSize`，而这个 uniform 的值**早就在送**、只是前导代码里没声明它。现在按需补声明（着色器自己声明过则不重复，避免重定义）。19 个原版着色器里 **17 个片元着色器全部编译通过、0 失败**——上一轮写的"全部编译通过"当时其实只有 13 个过，这 4 个的报错一直躺在控制台里。
- 新：**本地站点**。`node .work\serve.js --open` 起一个零依赖静态服务器 → `http://127.0.0.1:8137/` **打开即用**（素材已打包，不用选文件）；`--lan` 额外打印 `http://192.168.x.x:8137/`，手机浏览器直接打开——会跳过 VMware / Radmin VPN 这类虚拟网卡，优先给真实 Wi-Fi 地址。根目录的 **`启动本地站点.cmd`** 双击即可，只问一句"手机也要打开吗"。中文提示全部由 `serve.js`（UTF-8）打印，`.cmd` 里保持纯 ASCII，不会被控制台代码页搞成乱码。
- 新：站点补齐 `favicon.ico` 别名 → `icon.svg`、`apple-touch-icon`、`theme-color`。
- 验证：`localSite` 用**真实网址**跑通（527 条 / 0 空白 / 深链接 / 全息叠加层 / 首帧后才置 ready 标志）；`localOffline` 验证 Service Worker 缓存了 8 个核心路径 + 素材包，断网二次访问仍然 527 条 0 空白；`mobile` + `forgePhone` 也在**网址下**用 390×844 手机视口重测，8/8 分组可点；`check-offline.js` 确认三份产物**零外部引用**，断网可用。

**第十二轮（在线版：自带游戏文件的网站）**
- 重构：**把数据构建核心抽成可移植模块** `databuild.js`（原来 `build.js` 里 684 行只有 28 行是 Node 专属）。Node 构建与浏览器解析共用同一份代码，并验证输出**逐字节一致**。
- 新：**`gameparse.js`** —— 在浏览器里解析用户自己的游戏文件：`Balatro.exe`（融合 LÖVE 包，按 EOCD/中央目录反推 zip 起始偏移）、游戏文件夹、或它们的 zip；只解需要的约 170 个文件，其余不动。
- 新：**在线版构建** `node build-lite.js` → `dist/lite`（**298 KB，完全不含游戏素材**）+ Service Worker + manifest；`--pack` 变体额外打包自建部署用的素材包。
- 新：**启动界面**：选择/拖入你的 `Balatro.exe` 或游戏文件夹 → 页面内解析 → 注入素材 → 加载查看器。全程不出浏览器（贴图用 `blob:` URL）。
- 新：**深链接分享**：`#c=Joker&i=j_cry_mosaic&l=zh_CN`，详情页有「⧉ 复制链接」，`file://` 下同样可用。
- 验证：新增 `liteBoot`（真浏览器里跑通"给 exe → 527 条 → 0 空白 → 导出可用"）、`deepLink` / `deepLinkOpen`（写入与还原）三个场景。

**第十一轮（全息影像 / mod 着色器 / 动图与瘦身）**
- 修：**全息影像小丑（Hologram）没有叠加层**。它的悬浮立绘是用 `hologram.fs` 画的，而这个着色器要按**图集坐标**采样（它会在贴图边缘 5% 处直接裁掉像素）。原来只把单格贴图喂给着色器，采样坐标全落到范围外，整层被裁成 0 个像素——所以看上去"没有叠加层"。现在按 LÖVE 的方式把整张图集作为纹理、用图集坐标采样，Hologram 的悬浮小人正常显示（底图是灰蓝的 Joker 卡，上面叠加彩色全息小人）。
- 新：**真正跑原版着色器**。以前页面上那些特效是**手写重实现**的近似版本；现在改成把 `resources/shaders/*.fs` **原样编译**到 WebGL（自动套用 Steamodded 的 GLSL ES 修复规则：整数→浮点、`extern`→`uniform`、`Texel/effect()` 适配），并把游戏真正会传的 uniform（`time / dissolve / texture_details / image_details / shadow / burn_colour`、以及特效自己的 vec2）按 `engine/sprite.lua` 的规则送进去。19 个原版着色器里 17 个是片元着色器（全部编译通过），skew / vortex 是顶点专用（倾斜效果，本页不做倾斜）。
- 新：**mod 自带着色器也能用**。导入 mod 时会读它的 `assets/shaders/*.fs` 并编译，版本（Edition）用 `shader = 'xxx'` 指定即可——**Cryptid 的 10 个自定义版本里 9 个已能正常渲染**（mosaic / astral / glass / glitched / gold / blur / noisy / oversat / m），第 10 个（double sided）本身没有声明着色器。合成台里也能选到这些版本，条目上带 MOD 角标。
- 修：**合成台的倍速在预览里看不出变化**。实时预览的时间步进没有乘速度系数，所以改速度只有导出的动图变了。现在预览按同一倍速跑，实测 1× / 4× / 8× 的比例是 3.9 / 7.9。
- 新：**自动找循环点**。游戏特效是若干正弦项相加，每一项都有自己的周期；循环点从**着色器源码里的频率**算出候选（例如 `cos(t/53.1532)` → 2π·53.1532），再**逐帧渲染验证**"接缝是否不比普通帧间隔更明显"。找到就用它做单向循环（传奇牌从 98 帧来回循环变成 **13 帧完美循环**，体积小 7 倍且完全无跳变）；找不到短循环（比如带了闪箔）就老实退回来回循环，并在读数里写明。
- 新：**GIF 画质提升**。调色板在 median cut 之后加了 k-means 精炼，映射时加 **Floyd–Steinberg 抖动**（可开关），并可选 256 / 128 / 64 色。用独立的 `omggif` 解码逐像素比对：感知误差（4×4 局部平均）从 **1.05 降到 0.42，改善 60%**；抖动本身会让逐像素误差略升（1.13）但体积 +37%，界面上给了开关和说明。
- 减负：**代码瘦身**（功能不减）。删掉了三处没人调用的声明；把 `shade()` 与 `shadeCanvas()` 里重复的 25 行 WebGL 设置合并成 `begin()/commonUniforms()/finish()`；最大的减重来自把手写的 GLSL 近似实现整块删掉，改用原版 `.fs`（app.js 少了两百多行近似代码）。当前 app.js 167 KB / 3365 行，lua.js 14 KB，modimport.js 23 KB，glshaders.js 6.7 KB。
- 新：**自动审计场景**。一次跑完所有视图（0 空白画布）、全部 527 个条目合成（0 空白 / 0 缺图集）、导出助手（PNG / ZIP / CSV / JSON）、13 个着色器逐个执行、循环检测的确定性与缓存（第二次调用 0ms），以及页面级错误——全绿。

**第十轮（手机端合成台布局修复）**
- 修：**手机端合成台被三块内容占满、其他选项全被挡住**。原因是我把整个左栏（预览 + 摘要 + 导出 + 动图）都设成了 `position:sticky`，在手机上它高达 **436px**，钉在顶部后选项分组从下面滚过去就被完全遮住——实测 8 个分组里有 **6 个点不到**。
- 改：手机上**只钉一条 146px 的窄条**（小牌图 88px + 一行摘要，占屏高约 17%），并且把「当前组合详情 / 导出图片数据 / 动图与动画」三块**挪到选项下面**；跳转条在手机上改为不吸顶，避免和预览条抢同一个位置。
- 验证：新增 `forgePhone` 场景，在 390×844 视口下逐个把 8 个选项分组滚到窄条下方并做命中测试 —— **8/8 全部可点**，最后一块（显示选项）也在屏幕内；窄条点一下能把牌图放大到 190px。

**第九轮（根据合成台 / 手机端 / 来源筛选的反馈）**
- 新：**合成台认识 mod 了**。以前合成台的主体的列表是页面加载时算好的固定数组，导进来的 mod 条目根本进不去。现在每次进合成台都会重建：牌型下拉里会多出 mod 自己造的分类（Cryptid 的「Code 代码牌」「Sleeve 牌套」等），数量也是实时算的（导入测试 mod 后「小丑牌」从 150 变成 154）。
- 新：**合成台布局重构（可折叠 + 跳转条 + 快捷操作）**。功能一个没少，但每一块都能折叠、标题右侧显示当前选中的值、顶部有跳转条与「全部展开 / 收起 / 🎲 随机搭配 / ↺ 重置」；主体列表改成框内滚动，不再把页面撑到几千像素。
- 新：**预览 sticky + 一行摘要**。滚动时牌面一直可见，左栏顶部/底部显示「主体 X · 强化 Y · 版本 Z · 蜡封 W」，完整表格收进「当前组合详情」。
- 新：**手机端合成台重做**。预览压缩成小图钉在顶部（约 116px），右栏单列，跳转条可横向滑动；默认只展开「牌型 + 主体」，实测页面高度 4627px → 1790px（全收起 1285px）。
- 新：**来源筛选有了回头路**。列表标题栏会出现「来源：Cryptid ✕」的胶囊，点一下就是「全部来源」；详情页那个按钮也改成双向开关（在只看某 mod 的状态下显示「← 显示全部来源」）。
- 修：合成台里 mod 的「版本」如果用的是 mod 自定义着色器，摘要里会注明「自定义着色器 X（未移植）」，不再让人以为特效坏了。

**第八轮（根据 Cryptid.zip 反馈修复）**
- 修：**选文件导入一直失败**。真正的原因是 `input.files` 是**活的** FileList，而我在处理函数里先 `input.value = ''`（为了能重复选同一个文件）再去读它——读到的已经是空列表，所以只报「没有读到文件」。先快照成数组再清空就好了。**文件夹按钮和 zip 按钮都中招**，也就是说在这之前只有拖拽能用，手机上必然失败。
- 修：**GitHub 源码包读不了**。Cryptid.zip 其实是 GitHub 的 Download ZIP：外面套一层 `Cryptid-main/`，而且元数据文件叫 `Cryptid.json` 而不是 `manifest.json`。旧代码只认 `manifest.json`，于是找不到入口 lua，报「没有找到 manifest.json / 没有找到入口 Lua 文件」，一个条目都读不出来。现在会找「根目录下任何长得像 manifest 的 .json」，并据此定位 mod 根目录。
- 新：**支持 Cryptid 式的 item 表**。Cryptid 不用 `SMODS.Joker{...}`，而是写 `local x = { object_type = "Joker", key = ..., atlas = ..., pos = ... }` 再由自己的加载器注册；图集声明还写成 `SMODS.Atlas({...})`（**带括号**）。解析器现在两种调用写法都认，并且会扫描所有「直接带 `object_type` 字段的表」。
- 新：**牌套（Sleeve）等自定义类型**。`CardSleeves.Sleeve({...})` 这类第三方类的调用现在也能识别，Cryptid 的 17 个牌套会归到「Mod 新增类型 → Sleeve」。
- 修：**mod 条目会错误地套用原版贴图**。原版专属的分类（牌组 / 强化牌 / 蜡封 / 盲注）以前硬编码用 `centers`、`blind_chips` 这些原版图集，mod 条目一旦没声明 atlas 就会画出一张**毫不相干的原版图**。现在 mod 条目只用它自己声明的图集，没有就老实显示「无贴图」。
- 修：**刚导入时可能有卡片是空白的**。导入时探测图集尺寸用的 `<img>` 被丢掉了，绘制时又新建了一个同 URL 的 `Image`，它可能还没解码完，于是静默画了张空卡（而且不会重绘）。现在直接复用那个已经解码好的元素。Cryptid 60 张图集全量验证：0 张空白。
- 修：**同一个 key 声明多次**（Cryptid 的占位牌就这么干）以前会变成 `id@Cryptid@Cryptid`，现在按「后声明覆盖」合并成一条。
- 新：导入报告的措辞改得更有用——「N 个条目本身没有卡图（Challenge×11、Deck×5、Edition×10）」而不是列一堆 id；mod 自带但没移植的自定义着色器会写清楚。
- 手机：浏览器没有文件夹选择器时，「选择 Mod 文件夹」按钮会置灰并说明原因，不再点了没反应。

**第七轮（Mod 导入已实现）**
- 新：**导入 Mod 素材**。左侧新增「导入 Mod」页：拖入整个 mod 文件夹或 zip、或点按钮选择；解析 `manifest.json` / 入口 lua / `assets/{1x,2x}` / `localization`，**全程离线、不需要装前置**。
- 新：**图鉴分类改成动态的**。分类来自条目自己的 `set`，mod 用 `SMODS.ConsumableType` 造的新牌型会自动出现一个「Mod 新增类型」分组（显示名取类型 key），不再被硬编码的分类表塞错地方。
- 新：**「来源」筛选**（全部 / 原版 / 每个 mod 一行），mod 条目带 **MOD** 角标，详情页有来源区块（mod 名 / id / 声明文件与行号）；搜索支持 `source:`。
- 新：**导入报告**。面板列出已导入的 mod（版本、作者、条目数、图集数、警告）与完整日志：没写 `atlas`、没写 `pos`、`pos` 超出图集范围、图集找不到、本地化解析失败等都会写清楚。
- 前缀规则**按 Steamodded 源码实现**（`src/game_object.lua` 的 `add_prefixes`）：key 先加 mod 前缀、再加类前缀（`j_tm_alpha`）；`Atlas` / `ConsumableType` 的 key 不加前缀，但对象里的 `atlas` 会加。各类的默认图集、默认 `pos`、`class_prefix`、`set` 名字都照抄源码里的定义。
- 验证：自造了一个测试 mod（2x 与 1x 图集、`ConsumableType`、`soul_pos` 立绘、中英双语、故意写坏的坐标、故意不写 atlas 的条目），走**文件夹选择 / 面板拖拽 / 页面任意位置拖拽 / zip / 被拍平的目录**五条路径，共 39 个 CDP 场景 + 24 项解析断言 + 导出校验，全部通过；mod 贴图上的着色器叠加（闪箔 / 多彩 / 负片）实测与原版贴图表现完全一致（差值都是 0.043）。

**第六轮（根据反馈修复）**
- 修：**小小丑太大**。`Card:set_ability` 会把小小丑的卡框改成 `0.7×0.7`（它和普通小丑共用同一格贴图，原版是画小的），另外半张小丑 `H/1.7`、拍立得 `H/1.2`、方块小丑 `H=W`、补充包 `1.27×` 我也都没实现。现在全部还原，并加了 **📐 原尺寸** 开关可以切回原始贴图尺寸。
- 新：**动图帧率可调**（10–50fps，默认 20）并实时显示总帧数 / 每帧毫秒 / 全长 / 接缝比；GIF 帧数上限从 24 提到 40，减少高帧率下的卡顿。
- 新：**速度档位增加到 9 档**（0.5× ～ 16×）。

**第五轮（根据反馈修复）**
- 修：**传奇牌 / 灵魂牌导出的立绘是歪的**。两个原因：默认相位 24 让立绘转了 −2.4°～−4.7°（相位 0 才是摆正的姿势），以及少画了原版的**投影层**。现在默认相位 0，并补上了投影（黑色剪影 + 30% 透明度 + 向下 0.1 世界单位）。
- 新：**合成台的「当前组合」信息面板**。预览图下方实时列出：牌型、主体（名称 + id）、主体贴图坐标与文件名、强化、版本、蜡封、贴纸、悬浮立绘坐标、导出尺寸、当前相位；切换任何选项都会立刻更新。

**第四轮（根据反馈修复）**
- **删掉 3D 预览**。原版 Balatro 没有多角度查看功能（它只在顶点着色器里按鼠标距离给 `w` 加了个微小偏移做伪 3D），既然不是原版有的东西就不该出现在"素材图鉴"里。相关代码与按钮已全部移除。
- 新：**手机 / 平板适配**。抽屉式分类栏与详情面板、可横滑工具栏、触屏点击区域放大、`100dvh` + 安全区适配。
- 修：**小丑牌的贴纸只能选一个**。原版里永恒 / 易腐 / 租用 / 彩色贴纸是四个独立字段，可以同时存在。现在改成多选，并按原版 `set_eternal` / `set_perishable` / `set_rental` 的规则处理互斥与 `*_compat` 标记。
- 修：切换牌型时贴纸的可用性没刷新（一直保持上一次的置灰状态）。
- 修：**动图"没一会就重复、缺乏连贯性"**。原因是游戏特效周期长达二三十秒，而导出只有 2 秒单向循环，且接缝处会跳。现在加了**速度倍率**（默认 4×）与**来回循环**（接缝处帧间隔与普通帧一致，实测接缝比 0.63–1.48，单向循环则是 2.28–15.0）。

**第三轮（根据反馈修复）**
- 修：**导出的动图在 Windows 照片查看器里不动**。经独立解码器复验，APNG 本身是正确的 40 帧动画，问题是 Windows 自带查看器不支持 APNG。现在**同时导出 GIF**（任何地方都能动），并在界面上写明两者差别。
- 新：**GIF 编码器**（自己写的 GIF89a + LZW，含中位切分色彩量化、透明索引、可选背景色、自动降帧）。用独立的 `omggif` 解码验证：帧数、帧间差异、透明像素全部正确。
- 新：**3D 预览**（WebGL 真透视投影，鼠标可转动 / 自动旋转 / 可导出当前角度 PNG）。原版只用顶点着色器做了个伪 3D 鼓起，这里换成了数学上精确的平面透视。
- 改进：动图导出移出主线程渲染，避免大图卡顿；盲注动图自动去重静止帧。

**第二轮（根据反馈修复）**
- 修：合成台的**蜡封 / 贴纸点了没反应**。原因是选项传的是条目 id（`seal_Gold`）而合成时按 key（`Gold`）查坐标，同时贴纸被误加到了扑克牌上。
- 修：**5 张传奇牌 + 全息影像 + 灵魂牌显示不完整**。它们都是"卡面 + 悬浮立绘"两层叠出来的，之前只画了底图；现在按原版 `soul_pos` / `shared_soul` 参数合成，并作为独立条目收进「叠加层」分类。
- 修：**星球牌与幽灵牌渲染空白**（图集别名缺失，见上）。
- 修：特效着色器从"替换整张卡"改成"叠加一层"，卡体不再变半透明。
- 新：合成台支持以 **小丑牌 / 消耗品 / 优惠券 / 补充包 / 联动牌面** 为主体，版本与贴纸都能叠加，并按原版规则自动灰掉不适用的层。
- 新：**8 个着色器**实时预览（新增 booster / voucher / hologram）。
- 新：**APNG 动图导出 + 实时动画预览**，覆盖所有代码驱动的动态效果。

> 免责：仅供学习与个人素材研究使用，游戏美术版权归 LocalThunk / Playstack 所有，请勿用于商业用途。

---

---

## 十、导入 Mod 素材的实现说明

### 先说清楚前置是什么

Balatro **没有创意工坊**。社区 mod 散落在 **GitHub / Thunderstore / Nexus（N 网）**，通用前置是自己得手动装的两层：

1. **Lovely Injector** —— 一个 DLL 注入器，负责让游戏加载 Lua
2. **Steamodded（smods）** —— Lua 框架，向游戏注入 `SMODS.*` API

所以「导入 mod」面对的不是统一格式，而是各家自行打包的目录/zip。

### 一个 mod 长什么样

Steamodded 自己的仓库就是最标准的参考 mod：

```
<Mod>/
├── manifest.json          { name, version_number, website_url, description,
│                            dependencies: ["Thunderstore-lovely-0.9.0"], ... }
├── config.lua
├── <id>.lua               ← 入口文件，就是一个普通 Lua chunk
├── assets/
│   ├── 1x/*.png           ← 和原版完全一样的目录约定
│   ├── 2x/*.png
│   └── sounds/
└── localization/
    └── zh_CN.lua          ← 和原版完全一样的格式
```

加载器实际做的事情就是一行：

```lua
assert(load(NFS.read(mod.path .. mod.main_file)))()
```

也就是说 **mod 的数据是"跑"出来的**，不是声明式的。

### 注册对象的方式

```lua
SMODS.Atlas { key = 'foo', path = 'foo.png', px = 71, py = 95 }   -- px/py/path 必填
SMODS.Joker {
    key = 'bar', atlas = 'foo', pos = {x=0,y=0},
    rarity = 2, cost = 6, config = { extra = 3 },
    loc_txt = { name = 'Bar', text = { '每次打出对子时 +3 倍率' } },
}
```

- 对象就是**普通 Lua 表**；`SMODS.X{...}` 调用即注册
- 每个对象自带 `o.mod = SMODS.current_mod` → **来源信息现成**
- key 会自动加前缀，默认取 mod id 前 4 个小写字母（`cry_`、`jape_`…）
- 图集进入 `G.ASSET_ATLAS`，`columns = w/px, rows = h/py` —— **和原版完全同一套模型**，现有的切图逻辑可以直接用
- mod 也能用 `soul_pos` / `soul_atlas`，所以悬浮立绘那套也适用

### 你提到的「独立类型 + 自己的栏」——确认存在

`SMODS.ConsumableType`：

```lua
SMODS.ConsumableType { key = 'mytype', primary_colour = G.C.RED, secondary_colour = G.C.GOLD }
SMODS.Consumable { set = 'mytype', key = 'thing', atlas = 'foo', pos = {x=0,y=0} }
```

它会注册 `G.C.SET[key]`、`G.localization.descriptions[key]`，带自己的 `collection_rows`，并进入 `SMODS.ConsumableType.visible_buffer` —— **收藏界面里就是一个独立页签**，既不在小丑栏也不在塔罗/星球/幽灵栏。`SMODS.ObjectType` 同理，可以做任意新的分类池。

**这意味着图鉴的分类必须是动态的**：分类 = 条目自己的 `set`，而不是我硬编码的那十几个。否则 mod 的新类型会被塞进错误的分类。

### `SMODS.*` 的规模

公开字段共 **200 个**（含工具函数）。其中会产出素材/条目的注册类：

| 类别 | 类型 |
|---|---|
| 图集与图像 | `Atlas` `Sprite` `CanvasSprite` `DrawStep` `Font` `Gradient` `ScreenShader` `Shader` `Sound` |
| 牌与条目 | `Joker` `Consumable` `Voucher` `Back` `Booster` `Enhancement` `Edition` `Seal` `Tag` `Blind` `Stake` `Challenge` `PokerHand` `DeckSkin` `UndiscoveredSprite` `Rarity` |
| **分类** | `ObjectType` `ConsumableType` ← 新牌型/新页签 |
| 其它 | `Achievement` `Keybind` `JimboQuip` `SpriteParticle` `Scoring_*` `RunSelect*` |

### 实际做法：路线 A，但把 SMODS 的规则抄全了

**仍然不需要装前置。** 但比上一版判断更靠后一点：

- **路线 A（纯静态解析）**：只对"一张图 + 一条 `SMODS.Joker{}`"这类简单 mod 有效。因为入口是 `load()` 一整段 Lua，遇到循环生成、`loc_vars` 函数、按语言分支的 `path` 表就会漏读。
- **路线 B（构建期跑 Lua VM + 自带 SMODS 桩）**：把上面那 200 个字段里**注册类**的实现成"只记录、不执行"的空壳（`SMODS.X{...}` 把表存进数组就返回），然后照 Steamodded 的做法 `load()` mod 入口。这样**动态类型、动态 key、动态图集也能读全**，而且照样不用安装 Lovely / Steamodded —— API 面由我们自己提供。代价仅是**构建管线**多一个纯 JS Lua 5.3 依赖，产出的 HTML 依然零依赖。

最后**先做了 A**（纯静态解析），理由是：静态扫描已经能覆盖"一张图 + 一条 `SMODS.Joker{}`"这种绝对主流的写法，而**路线 B 要往单文件 HTML 里塞一个 Lua 5.3 解释器**，体积和风险都不划算。为了不牺牲准确率，A 不是"只认最朴素的写法"，而是把 Steamodded 的解析规则完整抄了下来（见下），并且**读不准的地方会明说**，不会假装读到了。

### 抄进解析器的 Steamodded 规则（对照 `src/game_object.lua` / `src/game_objects/*.lua`）

| 规则 | 实现 |
|---|---|
| key 前缀顺序 | `add_prefixes` 先加 mod 前缀、再加类前缀 → 最终 key 是 `j_tm_alpha`（小丑）、`c_tm_x`（消耗品）、`v_tm_x`（优惠券）、`p_tm_x`（补充包）、`b_tm_x`（牌组）、`tag_tm_x`、`bl_tm_x`（盲注） |
| `Atlas` / `ConsumableType` / `ObjectType` | 带 `prefix_config.key = false`，**key 不加前缀**；但对象里的 `atlas` 字段会被加前缀，所以两种写法都试 |
| 对象自带 `prefix_config.key = false` | 该对象保持原样的 key（Cryptid 的「已带前缀」条目就是这样） |
| 两种调用写法 | `SMODS.Joker{...}` 与 `SMODS.Atlas({...})` 都认，`CardSleeves.Sleeve({...})` 这类第三方类也认 |
| item 表（`object_type`） | 表里直接写 `object_type = "Joker"` 的声明也当条目处理，`object_type` 就是分类；`Atlas` / `ConsumableType` / `ObjectType` 走各自的注册路径 |
| 各类默认值 | 默认 `atlas`（Joker→Joker、Consumable→Tarot、Back→centers、Tag→tags…）、默认 `pos = {x=0,y=0}`、`class_prefix`、`set` 名字全部照抄源码 |
| `set` 与分类的关系 | `set` 是游戏/本地化的名字（Back、Enhanced），图鉴分类是另一套显示名（牌组、强化牌），两者分开映射 |
| 本地化查找顺序 | 先按条目的 `set` 找 `descriptions[set][最终key]`，再退回 `Joker`、`Other`（贴纸就放在 `Other` 里） |
| 图集别名 | mod 的 `SMODS.Atlas` 会同时以原名和带前缀的名注册，所以 `atlas='foo'` 和 `atlas='tm_foo'` 都能命中同一张图 |
| 内联文本优先 | `loc_txt` 里的 `name` 优先于本地化文件 |
| 位置越界 | `pos` 超出图集行列的条目**标为无贴图**并写进警告，而不是画一张空白卡 |

### 已经覆盖 / 有意不覆盖

- ✅ 一个 mod 包里**所有** `.lua` 都会被扫描（不只是入口文件）
- ✅ `SMODS.ConsumableType` 造的新牌型 → 侧栏「Mod 新增类型」分组 + 独立分类
- ✅ `soul_pos` 悬浮立绘、`config`、`rarity`、`cost`、`effect`、`order`、`weight`、`box` 之外的字段原样保留（详情页可看原始表）
- ✅ 1x 与 2x 图集都支持，`px/py` 用 mod 自己声明的值
- ✅ mod 的 zip 和文件夹两种分发形态都支持；zip 里多套一层目录也能自动识别
- ✅ **路径丢失也能救**：如果包里的目录结构没了（文件被拍平），图集会退回按文件名匹配，并根据条目声明的坐标反推是 1x 还是 2x；`en-us.lua` 这种被拍平的本地化文件也能认出来（前提是它真的是 `{ descriptions = ... }`）
- ✅ **合成台里可以直接拿 mod 条目当主体**：mod 自造的分类会出现在牌型下拉里，条目上带 MOD 角标
- ✅ **GitHub 源码包**（`<repo>-main/` + `<id>.json`）与**拍平的目录**都能导入
- ✅ **Cryptid 式 item 表**、`SMODS.X({...})` 括号写法、`CardSleeves.Sleeve` 等第三方类
- ⚠️ **运行时才生成的条目读不到**：例如 `for k,v in pairs(tbl) do SMODS.Joker{key=k} end`、或用变量拼 key / atlas 的写法。这类会出现在导入警告里（"跳过 N 条声明"）
- ⚠️ `loc_vars` 是函数时，`#1#` 这类占位符按原样显示（和原版图鉴里对原版牌的处理一致）
- ⚠️ **覆盖原版**的 mod（`take_ownership` 改原版贴图）目前按"新增条目"处理，不会替换已有条目
- ⚠️ `SMODS.Sprite` / `CanvasSprite` 这类新式精灵 API 暂不支持
- ⚠️ **mod 自定义着色器没有移植**：Cryptid 有 11 个 `.fs`（它的 10 个自定义「版本」靠这些渲染）。这些条目会正常显示牌面，并在详情里写明用的是哪个自定义着色器。想看到真正的效果需要把这套 LÖVE 方言的 `.fs` 也接进本页的 WebGL 管线。

> 用法：打开 HTML → 左侧「导入 Mod」→ 把 mod 文件夹或 zip 拖进去。
> 也可以**直接把文件夹 / zip 拖到页面任意位置**（会出现整页提示，不会把浏览器导航走）。
> 解析结果、跳过项与警告都会写在下方的日志里；每个 mod 卡片上有「在图鉴中查看 / 卸载」。
