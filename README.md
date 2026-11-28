# PRISM · ONE PIECE Holo Pack Simulator

**Language:** [English](#english) | [简体中文](#简体中文) | [繁體中文](#繁體中文)

---

## English

A native web experiment for tactile booster-pack opening, built without a frontend framework or backend service. It uses `HTML`, `CSS 3D`, `SVG`, `Canvas 2D`, and the `Web Audio API` to deliver draggable foil tearing, procedural sound effects, holographic card presentation, and a local collection binder.

> This project is a frontend-only technical demo. It has no account system, database, or server-side gacha settlement. Draw results, collection progress, and preferences are stored locally in the browser.

### Contents

- [Features](#features)
- [Quick Start](#quick-start)
- [Controls](#controls)
- [Project Structure](#project-structure)
- [Implementation Notes](#implementation-notes)
- [Image Gallery and Sources](#image-gallery-and-sources)
- [Card Pool and Assets](#card-pool-and-assets)
- [Compatibility and Performance](#compatibility-and-performance)
- [Local Server Notes](#local-server-notes)
- [License and Notice](#license-and-notice)

### Features

- **Zero dependencies**: no `npm install` and no third-party runtime library.
- **Physical pack tearing**: drag across the seal to tear it open, with elastic rebound, foil sparks, and rainbow jets.
- **Procedural audio**: tearing, shaking, flipping, and impact sounds are synthesized with the `Web Audio API`; BGM uses a local MP3 file.
- **Dual lighting stages**: switch between spotlight and daylight modes, with 12 backgrounds and a pixel-snow layer.
- **Holographic cards**: SVG star-chart card backs and layered holographic masks with matte nameplates.
- **Local collection binder**: 567 cards with filtering, paginated rendering, local progress saving, and 3D card inspection.
- **Mobile support**: touch tearing, swipe-to-flip, landscape layout, and safe-area handling.

### Quick Start

#### Requirements

- Node.js `>= 18.0.0`
- A current version of Chrome, Edge, Safari, or Firefox

#### Start the local server

```bash
npm start
```

Or run it directly:

```bash
node server.mjs
```

The server listens only on the loopback address by default:

```text
http://127.0.0.1:4180
```

To use a different port:

```bash
PORT=4200 npm start
```

In Windows PowerShell:

```powershell
$env:PORT = "4200"
npm start
```

#### Without Node.js

The project uses native ES modules, so opening `index.html` through `file://` will not work. Any static file server is sufficient:

```bash
python3 -m http.server 4180
```

Then open `http://127.0.0.1:4180/`.

### Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Switch pack | Click the bottom **Pack** button | Tap the bottom **Pack** button |
| Shake pack | Move the mouse quickly left and right, or click **Shake Pack** | Tap **Shake Pack** |
| Tear pack | Drag across the seal, or click the pack | Swipe across the seal, or tap the pack |
| Flip a card | Click the card back, or sweep across cards | Tap the card back, or sweep across cards |
| Inspect a card | Click a revealed card | Tap a revealed card |
| Open binder | Click **Collection** | Tap **Collection** |
| Change lighting | Click the background button in the top-right | Tap the background button in the top-right |
| Mute | Click the mute button in the top-right | Tap the mute button in the top-right |

Keyboard users can focus the pack and press `Enter` or Space to open it. Cards also support `Enter` and Space when focused.

### Project Structure

```text
.
├── index.html                  # Page structure
├── server.mjs                  # Zero-dependency local static server
├── package.json                # Metadata and scripts
├── LICENSE                     # License and asset notice
├── opc_cardlist.html           # Auxiliary placeholder page
├── scripts/
│   ├── build-onepiece-pool.mjs # Card pool and packaging generator
│   └── generate-assets.mjs     # Procedural character asset generator
├── src/
│   ├── backgrounds-config.js   # Background and transition config
│   ├── cards-config.js         # Card mapping, rarity, and draw rules
│   ├── main.js                 # Pack state machine, physics, and UI
│   ├── onepiece-cards.js       # Generated card data
│   ├── onepiece-packs.js       # Generated pack data
│   ├── pixel-snow.js           # Pixel snow canvas
│   ├── sound.js                # Web Audio sound synthesizer
│   └── styles.css              # Stage, pack, card, and responsive styles
└── assets/
    ├── audio/                  # BGM audio
    ├── backgrounds/            # Stage backgrounds
    ├── brand/                  # Brand marks and icons
    ├── card-back/              # Card-back texture
    ├── characters/             # Procedurally generated characters
    ├── onepiece/               # Card images
    └── packaging/              # Pack artwork
```

### Implementation Notes

#### Pack state machine

The page starts in the `enter` animation and returns to `idle`. Dragging or clicking the pack moves it through `tear` and `open`, then into `spread` after the cards finish their spiral entrance. The state machine is driven by `requestAnimationFrame`.

#### Physics and animation

- A spring solver updates pack posture, tearing progress, card flips, and particles at a fixed substep rate.
- Tear geometry consists of 96 jagged vertices and 12 curled foil segments.
- Card entrance uses 3D transforms, fan layout, and rarity-based automatic flipping.

#### Holographic cards

Card fronts combine an art window, beveled metal frame, nameplate, rainbow layer, and highlight layer. Holographic effects rely on CSS masks, blend modes, container queries, and 3D transforms.

#### Local persistence

The following keys are stored in `localStorage`:

| Key | Purpose |
| --- | --- |
| `smkt-pack-binder-v2` | Collection progress, unlocked cards, and pity state |
| `smkt-pack-background` | Current background |
| `smkt-pack-background-auto` | Background auto-rotation flag |
| `smkt-pack-pixel-snow` | Pixel-snow toggle |
| `smkt-pack-muted` | Mute state |
| `smkt-pack-bgm-playing` | BGM playback intent |
| `smkt-pack-bgm-volume` | BGM volume |

### Image Gallery and Sources

Most ONE PIECE-related images in this document are based on materials retrieved from the Japanese official ONE PIECE CARD GAME website. The official entry links are preserved below. Per-file CDN URLs were not retained in the repository, so each image records the official retrieval page and method rather than inventing a direct file URL.

Two images are explicitly identified as the project author's secondary creations (derivative works): the brand icon and the universal pack bag. Other images are either official image copies or local demo assets. To keep the boundary clear, every image uses the same four-part source format: **Source**, **Derivation**, **Retrieval**, and **Rights**.

#### Brand logo

![ONE PIECE red brand logo](assets/brand/onepiece-logo-red.png)

**Caption:** Author-created derivative icon used at the top center of the page. The red ONE PIECE wordmark is the visual base, with character cutouts and small sailor-themed props embedded across the letters. Thick red gradients, dark outlines, and scattered blue/gold accents give the mark depth and connect it to the stage.

> **Source:** ONE PIECE CARD GAME Japanese official site — [Homepage](https://www.onepiece-cardgame.com/)
>
> **Derivation:** Secondary creation by the project author, not an official original icon. The underlying wordmark and character artwork come from official materials; the author's original contribution lies in the character placement, decorative props, color treatment, and final composition.
>
> **Retrieval:** Official wordmark and character elements were located by browsing the Japanese site, then recomposed locally and stored as `assets/brand/onepiece-logo-red.png`. The exact per-file URL was not retained.
>
> **Rights:** The derivative composition and local edits are created by the project author. Underlying ONE PIECE marks and characters remain the property of their respective rights holders. Non-commercial technical demo only.

#### Universal pack artwork

![Chopper universal pack artwork](assets/packaging/ALL-01.png)

**Caption:** Author-created derivative pack bag for the default universal pack. The Chopper illustration and official card-game marks form the focal center, surrounded by pink and white sakura-like energy, a cyan foil sweep, a gold serrated edge, and the custom Chinese title “乔巴通用包” with locally designed pack code and specification text.

> **Source:** ONE PIECE CARD GAME Japanese official site — [Products](https://www.onepiece-cardgame.com/products/) and [News](https://www.onepiece-cardgame.com/news/)
>
> **Derivation:** Secondary creation by the project author, not an official package. The Chopper artwork, ONE PIECE / ONE PIECE CARD GAME marks, and BANDAI mark come from official or copyrighted materials; the author's original contribution lies in the Chinese title, custom pack code, layout, color grading, visual effects, and composite packaging design.
>
> **Retrieval:** Chopper artwork and official packaging references were located through the official product/news listings, then recomposed locally and stored as `assets/packaging/ALL-01.png`. The exact per-file URL was not retained.
>
> **Rights:** The derivative composition and local edits are created by the project author. Underlying characters, trademarks, and official packaging elements remain the property of their respective rights holders. Non-commercial technical demo only.

#### Stage background

![Stage background example](assets/backgrounds/bg-01.jpg)

**Caption:** One of the architectural glass stage backgrounds. The page cross-fades between two buffered layers when switching scenes.

> **Source:** Local demo asset supplied with the project; no external official URL was retained.
>
> **Derivation:** Local demo asset only; it is not presented as a derivative work of official ONE PIECE materials.
>
> **Retrieval:** Included in `assets/backgrounds/` as a project demo asset and loaded by `src/backgrounds-config.js`.
>
> **Rights:** Provided for this demo. Replace with your own assets before commercial deployment.

#### Card-back texture

![Collection card-back texture](assets/card-back/compass-hd.png)

**Caption:** Star-chart compass texture used on unrevealed card backs and in the collection grid, combined with CSS masks and metal borders.

> **Source:** Local asset supplied with the project; no external official URL was retained.
>
> **Derivation:** Local design supplied with the project; it is not presented as a derivative work of official ONE PIECE materials.
>
> **Retrieval:** Included in `assets/card-back/` and referenced by the card-back renderer in `src/main.js`.
>
> **Rights:** Provided for this demo. Replace with your own assets before commercial deployment.

#### Card example

![EB-05 rare card example](assets/onepiece/EB-05/R/EB05-043_p1.png)

**Caption:** An R card image from EB-05, used as a sample of card art, art window layout, and rarity display. The running page adds holographic layers, nameplates, and 3D flip effects on top.

> **Source:** ONE PIECE CARD GAME Japanese official site — [Card List](https://www.onepiece-cardgame.com/cardlist/)
>
> **Derivation:** Official card image copied locally for demonstration; it is not a derivative work created by the project author.
>
> **Retrieval:** Found through the official card search by set and card number, then downloaded and stored locally as `assets/onepiece/EB-05/R/EB05-043_p1.png`. The exact CDN URL was not retained.
>
> **Rights:** © Eiichiro Oda / Shueisha; related artwork belongs to the respective rights holders. Non-commercial technical demo only.

### Card Pool and Assets

The pool contains 567 cards across five packs:

| Pack | Description |
| --- | --- |
| EB-05 | Heroines Edition Vol. 2 |
| EB-04 | Egghead Crisis |
| EB-02 | Anime 25th Anniversary |
| PRB-01 | Premium Collection |
| PRB-02 | Premium Collection Vol. 2 |
| ALL | Universal pack drawing from all cards |

Generation scripts live in `scripts/`. To regenerate the pool after confirming the external data source paths:

```bash
npm run generate-pool
```

To regenerate procedural character assets:

```bash
npm run generate-assets
```

> These scripts overwrite generated card data and image assets. Back up your work before running them.

### Compatibility and Performance

- Desktop: current versions of Chrome, Edge, Firefox, and Safari are recommended.
- Mobile: common phone portrait and landscape sizes are supported; short landscape viewports reduce the pack size and simplify the control dock.
- The page uses newer CSS features such as `CSS 3D`, `mask`, container queries, and `color-mix()`; older browsers may show visual degradation.
- First load fetches backgrounds, pack artwork, and brand assets, so slow networks may delay the initial view.
- The collection grid renders 48 cards initially and loads more when scrolling reaches the bottom.

### Local Server Notes

`server.mjs` is a zero-dependency static preview server:

- Defaults to `127.0.0.1` to avoid unintentional LAN exposure.
- Allows only `GET` and `HEAD`.
- Rejects path traversal, dotfiles, and old bundle `app.js` access.
- Sends baseline security headers, including `Content-Security-Policy`.
- If LAN access is required, set `HOST=0.0.0.0` explicitly; Host headers are still restricted to IP literals or local addresses.

```powershell
$env:HOST = "0.0.0.0"
npm start
```

### License and Notice

- Source code follows the MIT License in `LICENSE`.
- Card and packaging images in `assets/onepiece/` and `assets/packaging/` remain the property of their respective rights holders.
- This page is a non-commercial frontend learning demo. It is unofficial and not for sale or profit.
- Replace brand marks, backgrounds, and copyrighted images before forking for your own product or commercial deployment.

---

## 简体中文

**语言：** [English](#english) | [简体中文](#简体中文) | [繁體中文](#繁體中文)

一个不依赖前端框架、不依赖后端服务的原生 Web 拆包抽卡实验。项目使用 `HTML`、`CSS 3D`、`SVG`、`Canvas 2D` 与 `Web Audio API` 实现可拖拽撕开的卡包、程序化声效、全息卡牌展示和本地典藏图鉴。

> 本项目是纯前端技术演示，不包含账号系统、数据库或服务端抽卡结算。所有抽卡结果、图鉴进度与偏好设置均保存在浏览器本地。

### 目录

- [项目特性](#项目特性)
- [快速开始](#快速开始)
- [操作方式](#操作方式)
- [项目结构](#项目结构)
- [核心实现](#核心实现)
- [界面配图与来源](#界面配图与来源)
- [卡池与资源](#卡池与资源)
- [兼容性与性能](#兼容性与性能)
- [本地服务说明](#本地服务说明)
- [许可与声明](#许可与声明)

### 项目特性

- **原生零依赖**：无需 `npm install`，不引入第三方运行时库。
- **物理撕包**：支持控向拖拽撕开封口、松手回弹、撕口火花与彩虹喷流。
- **程序化音效**：撕包、摇包、翻牌、冲击波等音效由 `Web Audio API` 实时合成，音乐播放器使用本地 MP3。
- **双舞台光效**：可在暗房聚光与白昼展台之间切换，并提供 12 张背景图与像素雪花层。
- **全息卡牌展示**：卡背采用 SVG 星盘纹理，卡面使用分层全息遮罩与分区铭牌。
- **本地典藏图鉴**：567 张卡牌，支持筛选、分页加载、本地进度保存与 3D 放大检视。
- **移动端适配**：支持触摸拆包、横扫翻牌、横屏布局与安全区适配。

### 快速开始

#### 环境要求

- Node.js `>= 18.0.0`
- 现代浏览器：Chrome、Edge、Safari 或 Firefox 的当前版本

#### 启动本地服务

```bash
npm start
```

也可以直接运行：

```bash
node server.mjs
```

服务默认只监听本地回环地址：

```text
http://127.0.0.1:4180
```

如需指定端口：

```bash
PORT=4200 npm start
```

在 Windows PowerShell 中：

```powershell
$env:PORT = "4200"
npm start
```

#### 不使用 Node 服务

项目使用原生 ES Module，不能通过 `file://` 直接打开。任意静态文件服务器均可：

```bash
python3 -m http.server 4180
```

然后访问 `http://127.0.0.1:4180/`。

### 操作方式

| 操作 | 桌面端 | 移动端 |
| --- | --- | --- |
| 切换卡包 | 点击底部“卡包”按钮 | 轻触底部“卡包”按钮 |
| 摇包验包 | 快速左右移动鼠标，或点击“摇包验包” | 点击“摇包验包” |
| 撕开卡包 | 按住封口横向拖动，或直接点击卡包 | 按住封口横向滑动，或轻触卡包 |
| 翻牌 | 点击卡背，或按住横扫 | 轻触卡背，或按住横扫 |
| 放大检视 | 点击已翻开卡牌 | 轻触已翻开卡牌 |
| 打开图鉴 | 点击“典藏册” | 轻触“典藏册” |
| 切换光效 | 点击右上角背景按钮 | 轻触右上角背景按钮 |
| 静音 | 点击右上角静音按钮 | 轻触右上角静音按钮 |

键盘用户可聚焦卡包后按 `Enter` 或空格拆包；卡牌聚焦后同样支持 `Enter` 与空格翻牌。

### 项目结构

```text
.
├── index.html                  # 页面结构
├── server.mjs                  # 零依赖本地静态服务
├── package.json                # 项目元信息与脚本
├── LICENSE                     # 许可与素材声明
├── opc_cardlist.html           # 辅助占位页面
├── scripts/
│   ├── build-onepiece-pool.mjs # 卡池与包装资源生成脚本
│   └── generate-assets.mjs     # 程序化角色素材生成脚本
├── src/
│   ├── backgrounds-config.js   # 背景与过渡配置
│   ├── cards-config.js         # 卡池映射、品阶与抽卡规则
│   ├── main.js                 # 拆包状态机、物理动画与 UI 联动
│   ├── onepiece-cards.js       # 生成的卡牌数据
│   ├── onepiece-packs.js       # 生成的卡包数据
│   ├── pixel-snow.js           # 像素雪花画布
│   ├── sound.js                # Web Audio 声效合成器
│   └── styles.css              # 舞台、卡包、卡牌与响应式样式
└── assets/
    ├── audio/                  # BGM 音频
    ├── backgrounds/            # 舞台背景图
    ├── brand/                  # 品牌字标与图标
    ├── card-back/              # 卡背纹理
    ├── characters/             # 程序化角色素材
    ├── onepiece/               # 卡牌图片
    └── packaging/              # 卡包包装图
```

### 核心实现

#### 拆包状态机

页面启动后进入 `enter` 动画，随后回到 `idle`。拖拽或点击卡包后进入 `tear` 与 `open` 阶段，卡牌完成螺旋出场后进入 `spread` 阶段。状态变化由 `requestAnimationFrame` 主循环驱动。

#### 物理与动画

- 弹簧求解器以固定子步进更新卡包姿态、撕裂进度、卡牌翻转与粒子运动。
- 撕裂几何由 96 段锯齿顶点与 12 段卷曲封条组成。
- 卡牌出场使用 3D 变换、扇形布局与分品阶自动翻转逻辑。

#### 全息卡牌

卡牌正面由画窗、金属内框、铭牌、虹彩层与高光层组合而成。全息效果依赖 CSS 遮罩、混合模式、容器查询与 3D 变换实现。

#### 本地持久化

| 键名 | 用途 |
| --- | --- |
| `smkt-pack-binder-v2` | 图鉴进度、已解锁卡牌与保底状态 |
| `smkt-pack-background` | 当前背景 |
| `smkt-pack-background-auto` | 背景自动轮播开关 |
| `smkt-pack-pixel-snow` | 像素雪花开关 |
| `smkt-pack-muted` | 静音状态 |
| `smkt-pack-bgm-playing` | BGM 播放意图 |
| `smkt-pack-bgm-volume` | BGM 音量 |

### 界面配图与来源

本文档中的 ONE PIECE 相关图片大多基于从日本 ONE PIECE CARD GAME 官方网站检索与抓取的素材。以下保留官方入口链接；项目仓库未保存逐图 CDN 地址，因此不以猜测的直链替代，而是注明检索页面与获取方式。

其中，品牌图标与卡包袋明确标注为本人二次创作（二创）内容；其余图片为官方图片副本或本地演示素材。为明确区分二创元素与原有素材，所有图片统一使用 **来源**、**二创属性**、**获取方式**、**权利说明** 四段式标注。

#### 品牌字标

![ONE PIECE 红色品牌字标](assets/brand/onepiece-logo-red.png)

**配图说明**：本人二次创作的品牌图标，用于页面顶部居中展示。以红色 ONE PIECE 字标为视觉基底，在字母间嵌入角色剪影与航海主题小道具；厚重的红色渐变、深色描边和散落的蓝金色点缀共同构成立体层次，并与深色舞台形成呼应。

> **来源**：ONE PIECE CARD GAME 日本官方网站 — [首页](https://www.onepiece-cardgame.com/)
>
> **二创属性**：本人基于官方素材完成的二次创作（二创）内容，非官方原始图标。字标与角色原始素材来自官方资料；本人的原创部分体现在角色摆放、装饰道具、色彩处理与最终构图。
>
> **获取方式**：通过浏览日本官方网站检索字标与角色元素，随后在本地重新合成，保存为 `assets/brand/onepiece-logo-red.png`。逐文件原始 URL 未随项目保留。
>
> **权利说明**：二创构图与本地加工由本人创作；ONE PIECE 字标、角色等底层素材权利归原权利方所有。仅用于非商业技术演示。

#### 通用卡包包装

![乔巴通用包包装图](assets/packaging/ALL-01.png)

**配图说明**：本人二次创作的“乔巴通用包”卡包袋。乔巴角色与官方卡牌标识构成视觉中心，外层叠加粉白色樱花能量、青色镭射扫光、金色锯齿边，以及自定的中文标题“乔巴通用包”和本地设计的包号、规格文案。

> **来源**：ONE PIECE CARD GAME 日本官方网站 — [商品页面](https://www.onepiece-cardgame.com/products/) 与 [资讯页面](https://www.onepiece-cardgame.com/news/)
>
> **二创属性**：本人基于官方素材完成的二次创作（二创）卡包袋，非官方包装。乔巴插画、ONE PIECE / ONE PIECE CARD GAME 标识与 BANDAI 标识来自官方或版权素材；本人的原创部分体现在中文标题、自定义包号、版式、调色、视觉效果与整体包装合成。
>
> **获取方式**：通过官方网站商品/资讯列表检索乔巴插画与包装参考图，随后在本地重新设计合成，保存为 `assets/packaging/ALL-01.png`。逐文件原始 URL 未随项目保留。
>
> **权利说明**：二创构图与本地加工由本人创作；底层角色、商标与官方包装元素权利归原权利方所有。仅用于非商业技术演示。

#### 舞台背景

![舞台背景示例](assets/backgrounds/bg-01.jpg)

**配图说明**：建筑光学玻璃舞台背景之一，页面通过双缓冲层在背景之间过渡。

> **来源**：项目随附的本地演示素材，未保留外部官方链接。
>
> **二创属性**：本地演示素材，未声明为基于官方 ONE PIECE 素材的二次创作。
>
> **获取方式**：作为 `assets/backgrounds/` 中的项目资源提供，由 `src/backgrounds-config.js` 加载。
>
> **权利说明**：仅用于本演示。商业部署前请替换为自有素材。

#### 卡背纹理

![典藏卡背纹理](assets/card-back/compass-hd.png)

**配图说明**：星盘罗盘卡背纹理，用于未翻开卡牌与图鉴展示，并与 CSS 遮罩和金属描边叠加。

> **来源**：项目随附的本地素材，未保留外部官方链接。
>
> **二创属性**：本地设计素材，未声明为基于官方 ONE PIECE 素材的二次创作。
>
> **获取方式**：作为 `assets/card-back/` 中的项目资源提供，由 `src/main.js` 中的卡背渲染逻辑引用。
>
> **权利说明**：仅用于本演示。商业部署前请替换为自有素材。

#### 卡牌示例

![EB-05 稀有卡牌示例](assets/onepiece/EB-05/R/EB05-043_p1.png)

**配图说明**：EB-05 中的 R 卡素材，用于展示卡图、画窗布局与稀有度来源。实际卡牌会叠加全息层、铭牌与 3D 翻牌效果。

> **来源**：ONE PIECE CARD GAME 日本官方网站 — [卡牌列表](https://www.onepiece-cardgame.com/cardlist/)
>
> **二创属性**：官方卡牌图片的本地副本，仅用于演示，并非本人二次创作。
>
> **获取方式**：通过官方卡牌检索按系列与卡号查找后下载，保存为 `assets/onepiece/EB-05/R/EB05-043_p1.png`。逐文件 CDN 地址未随项目保留。
>
> **权利说明**：©尾田栄一郎／集英社；相关图像归原权利方所有。仅用于非商业技术演示。

### 卡池与资源

当前卡池包含 567 张卡牌，分为 5 个卡包：

| 卡包 | 说明 |
| --- | --- |
| EB-05 | 女角色合集第 2 弹 |
| EB-04 | 蛋头岛危机 |
| EB-02 | 动画 25 周年合集 |
| PRB-01 | 历代典藏合集 |
| PRB-02 | 历代典藏合集 Vol.2 |
| ALL | 乔巴通用包，从全部卡牌中抽取 |

生成脚本位于 `scripts/`。确认外部数据源路径后可运行：

```bash
npm run generate-pool
```

重新生成程序化角色素材：

```bash
npm run generate-assets
```

> 生成脚本会覆盖生成的卡牌数据与图片资源，运行前请备份。

### 兼容性与性能

- 桌面端推荐 Chrome、Edge、Firefox 或 Safari 最新版。
- 移动端支持常见手机竖屏与横屏；横屏低高度场景会压缩卡包并简化控制台。
- 页面使用 `CSS 3D`、`mask`、容器查询与 `color-mix()` 等较新 CSS 能力，旧版浏览器可能出现视觉降级。
- 首屏会加载背景、包装图与品牌素材，弱网环境下首次加载可能较慢。
- 图鉴初始渲染 48 项，滚动到底后继续加载。

### 本地服务说明

`server.mjs` 是零依赖静态预览服务：

- 默认监听 `127.0.0.1`，避免局域网设备无意识访问。
- 仅允许 `GET` 与 `HEAD` 请求。
- 拒绝路径遍历、点文件和旧 bundle `app.js` 的访问。
- 返回基础安全响应头，包括 `Content-Security-Policy`。
- 如需局域网访问，可显式设置 `HOST=0.0.0.0`；Host 头仍限制为 IP 字面量或本地地址。

```powershell
$env:HOST = "0.0.0.0"
npm start
```

### 许可与声明

- 项目源码遵循 `LICENSE` 文件中的 MIT 许可。
- `assets/onepiece/`、`assets/packaging/` 中的卡牌与包装图片版权归原版权方所有。
- 本页面仅用于前端技术学习演示，非官方、不商用、不售卖、不盈利。
- 如用于自有产品或商业部署，请替换品牌字标、背景素材与相关版权图片。

---

## 繁體中文

**語言：** [English](#english) | [简体中文](#简体中文) | [繁體中文](#繁體中文)

一個不依賴前端框架、不依賴後端服務的原生 Web 拆包抽卡實驗。專案使用 `HTML`、`CSS 3D`、`SVG`、`Canvas 2D` 與 `Web Audio API` 實現可拖曳撕開的卡包、程序化音效、全像卡牌展示與本機典藏圖鑑。

> 本專案是純前端技術演示，不包含帳號系統、資料庫或服務端抽卡結算。所有抽卡結果、圖鑑進度與偏好設定均儲存在瀏覽器本機。

### 目錄

- [專案特色](#專案特色)
- [快速開始](#快速開始)
- [操作方式](#操作方式)
- [專案結構](#專案結構)
- [核心實作](#核心實作)
- [介面配圖與來源](#介面配圖與來源)
- [卡池與資源](#卡池與資源)
- [相容性與效能](#相容性與效能)
- [本機服務說明](#本機服務說明)
- [授權與聲明](#授權與聲明)

### 專案特色

- **原生零依賴**：無需 `npm install`，不引入第三方執行時函式庫。
- **物理撕包**：支援導向拖曳撕開封口、鬆手回彈、撕口火花與彩虹噴流。
- **程序化音效**：撕包、搖包、翻牌、衝擊波等音效由 `Web Audio API` 即時合成，音樂播放器使用本機 MP3。
- **雙舞台光效**：可在暗房聚光與白晝展台之間切換，並提供 12 張背景圖與像素雪花層。
- **全像卡牌展示**：卡背採用 SVG 星盤紋理，卡面使用分層全像遮罩與分區銘牌。
- **本機典藏圖鑑**：567 張卡牌，支援篩選、分頁載入、本機進度保存與 3D 放大檢視。
- **行動端支援**：支援觸控拆包、滑動翻牌、橫向版面與安全區適配。

### 快速開始

#### 環境需求

- Node.js `>= 18.0.0`
- 現代瀏覽器：Chrome、Edge、Safari 或 Firefox 目前版本

#### 啟動本機服務

```bash
npm start
```

也可以直接執行：

```bash
node server.mjs
```

服務預設只監聽本機回環位址：

```text
http://127.0.0.1:4180
```

如需指定連接埠：

```bash
PORT=4200 npm start
```

在 Windows PowerShell 中：

```powershell
$env:PORT = "4200"
npm start
```

#### 不使用 Node 服務

專案使用原生 ES Module，無法透過 `file://` 直接開啟。任意靜態檔案伺服器皆可：

```bash
python3 -m http.server 4180
```

然後開啟 `http://127.0.0.1:4180/`。

### 操作方式

| 操作 | 桌面端 | 行動端 |
| --- | --- | --- |
| 切換卡包 | 點擊底部「卡包」按鈕 | 輕觸底部「卡包」按鈕 |
| 搖包驗包 | 快速左右移動滑鼠，或點擊「搖包驗包」 | 點擊「搖包驗包」 |
| 撕開卡包 | 按住封口橫向拖曳，或直接點擊卡包 | 按住封口橫向滑動，或輕觸卡包 |
| 翻牌 | 點擊卡背，或按住滑動 | 輕觸卡背，或按住滑動 |
| 放大檢視 | 點擊已翻開卡牌 | 輕觸已翻開卡牌 |
| 開啟圖鑑 | 點擊「典藏冊」 | 輕觸「典藏冊」 |
| 切換光效 | 點擊右上角背景按鈕 | 輕觸右上角背景按鈕 |
| 靜音 | 點擊右上角靜音按鈕 | 輕觸右上角靜音按鈕 |

鍵盤使用者可聚焦卡包後按 `Enter` 或空白鍵拆包；卡牌聚焦後同樣支援 `Enter` 與空白鍵翻牌。

### 專案結構

```text
.
├── index.html                  # 頁面結構
├── server.mjs                  # 零依賴本機靜態服務
├── package.json                # 專案資訊與腳本
├── LICENSE                     # 授權與素材聲明
├── opc_cardlist.html           # 輔助佔位頁面
├── scripts/
│   ├── build-onepiece-pool.mjs # 卡池與包裝資源生成腳本
│   └── generate-assets.mjs     # 程序化角色素材生成腳本
├── src/
│   ├── backgrounds-config.js   # 背景與過渡設定
│   ├── cards-config.js         # 卡池映射、稀有度與抽卡規則
│   ├── main.js                 # 拆包狀態機、物理動畫與 UI 連動
│   ├── onepiece-cards.js       # 生成的卡牌資料
│   ├── onepiece-packs.js       # 生成的卡包資料
│   ├── pixel-snow.js           # 像素雪花畫布
│   ├── sound.js                # Web Audio 音效合成器
│   └── styles.css              # 舞台、卡包、卡牌與響應式樣式
└── assets/
    ├── audio/                  # BGM 音訊
    ├── backgrounds/            # 舞台背景圖
    ├── brand/                  # 品牌字標與圖示
    ├── card-back/              # 卡背紋理
    ├── characters/             # 程序化角色素材
    ├── onepiece/               # 卡牌圖片
    └── packaging/              # 卡包包裝圖
```

### 核心實作

#### 拆包狀態機

頁面啟動後進入 `enter` 動畫，隨後回到 `idle`。拖曳或點擊卡包後進入 `tear` 與 `open` 階段，卡牌完成螺旋出場後進入 `spread` 階段。狀態變化由 `requestAnimationFrame` 主迴圈驅動。

#### 物理與動畫

- 彈簧求解器以固定子步進更新卡包姿態、撕裂進度、卡牌翻轉與粒子運動。
- 撕裂幾何由 96 段鋸齒頂點與 12 段捲曲封條組成。
- 卡牌出場使用 3D 變換、扇形佈局與分稀有度自動翻牌邏輯。

#### 全像卡牌

卡牌正面由畫窗、金屬內框、銘牌、虹彩層與高光層組合而成。全像效果依賴 CSS 遮罩、混合模式、容器查詢與 3D 變換。

#### 本機持久化

| 鍵名 | 用途 |
| --- | --- |
| `smkt-pack-binder-v2` | 圖鑑進度、已解鎖卡牌與保底狀態 |
| `smkt-pack-background` | 目前背景 |
| `smkt-pack-background-auto` | 背景自動輪播開關 |
| `smkt-pack-pixel-snow` | 像素雪花開關 |
| `smkt-pack-muted` | 靜音狀態 |
| `smkt-pack-bgm-playing` | BGM 播放意圖 |
| `smkt-pack-bgm-volume` | BGM 音量 |

### 介面配圖與來源

本文件中的 ONE PIECE 相關圖片大多基於從日本 ONE PIECE CARD GAME 官方網站檢索與抓取的素材。以下保留官方入口連結；專案 repository 未保存逐圖 CDN 位址，因此不以猜測的直連結替代，而是註明檢索頁面與取得方式。

其中，品牌圖標與卡包袋明確標註為本人二次創作（二創）內容；其餘圖片為官方圖片副本或本機演示素材。為明確區分二創元素與原有素材，所有圖片統一使用 **來源**、**二創屬性**、**取得方式**、**權利說明** 四段式標註。

#### 品牌字標

![ONE PIECE 紅色品牌字標](assets/brand/onepiece-logo-red.png)

**配圖說明**：本人二次創作的品牌圖標，用於頁面頂部居中展示。以紅色 ONE PIECE 字標為視覺基底，在字母間嵌入角色剪影與航海主題小道具；厚重的紅色漸層、深色描邊和散落的藍金色點綴共同構成立體層次，並與深色舞台形成呼應。

> **來源**：ONE PIECE CARD GAME 日本官方網站 — [首頁](https://www.onepiece-cardgame.com/)
>
> **二創屬性**：本人基於官方素材完成的二次創作（二創）內容，非官方原始圖標。字標與角色原始素材來自官方資料；本人的原創部分體現在角色擺放、裝飾道具、色彩處理與最終構圖。
>
> **取得方式**：透過瀏覽日本官方網站檢索字標與角色元素，隨後在本機重新合成，儲存為 `assets/brand/onepiece-logo-red.png`。逐檔案原始 URL 未隨專案保留。
>
> **權利說明**：二創構圖與本機加工由本人創作；ONE PIECE 字標、角色等底層素材權利歸原權利方所有。僅用於非商業技術演示。

#### 通用卡包包裝

![喬巴通用包包裝圖](assets/packaging/ALL-01.png)

**配圖說明**：本人二次創作的「喬巴通用包」卡包袋。喬巴角色與官方卡牌標識構成視覺中心，外層疊加粉白色櫻花能量、青色鐳射掃光、金色鋸齒邊，以及自定的中文標題「喬巴通用包」和本機設計的包號、規格文案。

> **來源**：ONE PIECE CARD GAME 日本官方網站 — [商品頁面](https://www.onepiece-cardgame.com/products/) 與 [資訊頁面](https://www.onepiece-cardgame.com/news/)
>
> **二創屬性**：本人基於官方素材完成的二次創作（二創）卡包袋，非官方包裝。喬巴插畫、ONE PIECE / ONE PIECE CARD GAME 標識與 BANDAI 標識來自官方或版權素材；本人的原創部分體現在中文標題、自訂包號、版式、調色、視覺效果與整體包裝合成。
>
> **取得方式**：透過官方商品／資訊列表檢索喬巴插畫與包裝參考圖，隨後在本機重新設計合成，儲存為 `assets/packaging/ALL-01.png`。逐檔案原始 URL 未隨專案保留。
>
> **權利說明**：二創構圖與本機加工由本人創作；底層角色、商標與官方包裝元素權利歸原權利方所有。僅用於非商業技術演示。

#### 舞台背景

![舞台背景範例](assets/backgrounds/bg-01.jpg)

**配圖說明**：建築光學玻璃舞台背景之一，頁面透過雙緩衝層在背景之間過渡。

> **來源**：專案隨附的本機演示素材，未保留外部官方連結。
>
> **二創屬性**：本機演示素材，未聲明為基於官方 ONE PIECE 素材的二次創作。
>
> **取得方式**：作為 `assets/backgrounds/` 中的專案資源提供，由 `src/backgrounds-config.js` 載入。
>
> **權利說明**：僅用於本演示。商業部署前請替換為自有素材。

#### 卡背紋理

![典藏卡背紋理](assets/card-back/compass-hd.png)

**配圖說明**：星盤羅盤卡背紋理，用於未翻開卡牌與圖鑑展示，並與 CSS 遮罩和金屬描邊疊加。

> **來源**：專案隨附的本機素材，未保留外部官方連結。
>
> **二創屬性**：本機設計素材，未聲明為基於官方 ONE PIECE 素材的二次創作。
>
> **取得方式**：作為 `assets/card-back/` 中的專案資源提供，由 `src/main.js` 中的卡背渲染邏輯引用。
>
> **權利說明**：僅用於本演示。商業部署前請替換為自有素材。

#### 卡牌範例

![EB-05 稀有卡牌範例](assets/onepiece/EB-05/R/EB05-043_p1.png)

**配圖說明**：EB-05 中的 R 卡素材，用於展示卡圖、畫窗佈局與稀有度來源。實際卡牌會疊加全像層、銘牌與 3D 翻牌效果。

> **來源**：ONE PIECE CARD GAME 日本官方網站 — [卡牌列表](https://www.onepiece-cardgame.com/cardlist/)
>
> **二創屬性**：官方卡牌圖片的本機副本，僅用於演示，並非本人二次創作。
>
> **取得方式**：透過官方卡牌檢索按系列與卡號查找後下載，儲存為 `assets/onepiece/EB-05/R/EB05-043_p1.png`。逐檔案 CDN 位址未隨專案保留。
>
> **權利說明**：©尾田栄一郎／集英社；相關圖像歸原權利方所有。僅用於非商業技術演示。

### 卡池與資源

目前卡池包含 567 張卡牌，分為 5 個卡包：

| 卡包 | 說明 |
| --- | --- |
| EB-05 | 女角色合集第 2 彈 |
| EB-04 | 蛋頭島危機 |
| EB-02 | 動畫 25 週年合集 |
| PRB-01 | 歷代典藏合集 |
| PRB-02 | 歷代典藏合集 Vol.2 |
| ALL | 喬巴通用包，從全部卡牌中抽取 |

生成腳本位於 `scripts/`。確認外部資料來源路徑後可執行：

```bash
npm run generate-pool
```

重新生成程序化角色素材：

```bash
npm run generate-assets
```

> 生成腳本會覆蓋生成的卡牌資料與圖片資源，執行前請備份。

### 相容性與效能

- 桌面端建議使用 Chrome、Edge、Firefox 或 Safari 最新版。
- 行動端支援常見手機直向與橫向；橫向低高度場景會壓縮卡包並簡化控制台。
- 頁面使用 `CSS 3D`、`mask`、容器查詢與 `color-mix()` 等較新 CSS 能力，舊版瀏覽器可能出現視覺降級。
- 首屏會載入背景、包裝圖與品牌素材，弱網環境下首次載入可能較慢。
- 圖鑑初始渲染 48 項，捲動到底後繼續載入。

### 本機服務說明

`server.mjs` 是零依賴靜態預覽服務：

- 預設監聽 `127.0.0.1`，避免區域網路裝置無意識存取。
- 僅允許 `GET` 與 `HEAD` 請求。
- 拒絕路徑遍歷、點檔案與舊 bundle `app.js` 的存取。
- 回傳基礎安全標頭，包括 `Content-Security-Policy`。
- 如需區域網路存取，可明確設定 `HOST=0.0.0.0`；Host 標頭仍限制為 IP 字面值或本機位址。

```powershell
$env:HOST = "0.0.0.0"
npm start
```

### 授權與聲明

- 專案原始碼遵循 `LICENSE` 文件中的 MIT 授權。
- `assets/onepiece/`、`assets/packaging/` 中的卡牌與包裝圖片版權歸原權利方所有。
- 本頁面僅用於前端技術學習演示，非官方、不商用、不售賣、不盈利。
- 如用於自有產品或商業部署，請替換品牌字標、背景素材與相關版權圖片。
