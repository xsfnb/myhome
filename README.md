# 雨天 · 动态交互式个人主页

> 一个**纯前端、零依赖**的个人主页模板：Bento Grid + Canvas UI 纯暗 / 纯白双主题 + 可自行填充的横向项目墙 + 社交联系方式板块 + 只显示当前句的紧凑播放条，外加一个能读 FLAC / ID3 标签（内嵌封面 + LRC 歌词）的在线音乐播放器。四语言切换自带错峰动效，更新日志由独立 JSON 驱动。

<p>
  <a href="https://www.yutian.me"><img alt="在线预览" src="https://img.shields.io/badge/DEMO-yutian.me-0071e3?style=flat-square"></a>
  <img alt="无框架" src="https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-无框架、无构建-111111?style=flat-square">
  <img alt="主题" src="https://img.shields.io/badge/主题-纯暗%20%2F%20纯白-262626?style=flat-square">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-3da639?style=flat-square"></a>
  <a href="https://github.com/xsfnb/myhome/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/xsfnb/myhome?style=flat-square&color=0071e3&cacheBust=20261228"></a>
</p>

![示例用户主页截图](screenshots/screenshot-1.webp)

> 仓库页面中的姓名、邮箱、社交账号全部是**脱敏占位值**：`示例用户` / `Example User`、`example@example.com`、`@example`。它们是给你替换的，不是真人资料。

## ✨ 为什么值得一看

大多数「个人主页模板」是几段 CSS 动画拼起来的。这个项目真正花时间的是**播放器**：它不引任何音频库，自己解析 FLAC 的元数据块和 MP3 的 ID3v2 标签，把内嵌专辑封面和 LRC 歌词读出来——也可以读预生成的轻量歌词 / 封面 sidecar。播放时进度条下方只留当前演唱的那一句，已唱部分随音频时钟连续扫亮；整张播放条桌面端只有约 185px 高。

外观参考 canvasui.dev 的中性灰阶材质：纯黑 / 纯白双主题、炭灰 / 雾白实色面板、发丝描边与细阴影，不使用毛玻璃、壁纸或彩色光晕。交互上还有四语言切换动效、社交卡片、原生 `<dialog>` 更新日志与系统媒体控制。

## 🎯 功能

**音乐播放器**
- 🎼 **手写 FLAC / ID3v2 解析** — 读内嵌封面（`PICTURE` / `APIC`）与歌词（`LYRICS` / `USLT` / `TXXX`），零依赖；修复了 UTF-16 TXXX 分隔符错位与 NUL 终止符问题
- 🪶 **可选 metadata sidecar** — 每首歌可预生成一个歌词 JSON + 256×256 JPEG，首屏只读十几 KB；没有 sidecar 时自动回退到读取音频内嵌标签
- 💤 **真正的按需加载** — 首屏甚至不给 `audio` 设置 `src`，不请求任何音频字节；点播放时才挂载音频源。曲目时长由清单预填，时间轴无需预载即可显示
- 🎤 **播放条单句歌词** — 不再堆叠整篇歌词，只显示当前唱到的一句；已唱部分用 `clip-path` 逐字扫亮，换句轻微上浮，前奏显示 `♪ 前奏`；自动过滤中英文制作名单
- 📊 **实时频谱** — Web Audio `AnalyserNode` + canvas，播放时才跳动；暂停时是静态声纹，切换纯暗 / 纯白主题时重取对比色
- 🎚️ **完整播放控制** — 播放 / 暂停、上下曲、拖动进度、静音键、播放列表；点歌即播并收起列表。没有页内音量滑杆，音量交给系统 / 设备
- 🎧 **MediaSession** — 系统媒体控制可显示曲目并响应播放 / 暂停 / 上一首 / 下一首
- 💾 **克制的记忆** — 只记上次听到第几首，不记播放进度与音量

**界面与交互**
- ⬛ **Canvas UI 纯黑白主题** — 纯暗 `#000` / 纯白 `#fff` 底色、炭灰 / 雾白面板、18px 圆角、黑白反转主按钮；首帧前应用主题避免闪烁，切换用 View Transition 圆形揭示
- 🎞️ **横向项目墙（模板默认留空）** — 公开模板不包含任何真实项目，只显示中性空位；按 README 的结构加入自己的卡片后即启用两行反向无缝跑马灯，悬停 / 聚焦 / 离屏暂停，触屏改为手动横滑吸附。触屏或开启减少动态效果、且项目行确实有溢出时，标题旁会显示四语手势提示（左右滑动查看更多 / Swipe for more），不再只有隐藏的横滑操作
- 🔗 **社交联系方式** — 四个等宽平台入口（X / YouTube / Discord / GitHub），整卡可点、新窗口安全打开，支持悬停微抬升、聚焦描边与点击涟漪；窄屏自动 2×2
- 🌍 **四语言** — 简中 / 繁中 / 日语 / English。切换时旧文案沿反方向淡出模糊，新文案按屏幕可见顺序错峰滑入，顶栏语言图标轻转一圈；快速连点不串字，尊重 `prefers-reduced-motion`
- 📧 **页脚整合** — 联系方式位于页面最底部的页脚，与版权、更新日志同栏；桌面左右排开，手机居中堆叠
- 📜 **更新日志** — 页脚触发原生 `<dialog>`，内容在独立 `updates.json`，发版只改数据；支持 Esc / 点遮罩关闭与焦点归还。弹窗打开时切回系统鼠标指针，避免自定义光标层被 top layer 遮住
- 🕒 **本地化信息条** — 时间问候 + 免密钥天气（ipwho.is + Open-Meteo），四语言兜底
- 📱 **响应式细节** — 桌面 / 平板 / 手机断点；320px 极窄屏下日语问候、天气兜底、歌词与曲名均保持单行可读；手机上导航收进全屏菜单
- ♿ **可访问性与键盘** — 空格播放 / 暂停、左右切歌、Esc 关闭浮层；滑块 `aria-valuetext`、静音 `aria-pressed`、菜单 `aria-expanded` / `aria-current` 同步；减弱动态效果时停用项目墙滚动与多余动画

**工程**
- 🔍 **SEO** — canonical、OG 卡片、JSON-LD（ProfilePage + Person + `sameAs` 占位）、`robots.txt`、`sitemap.xml`
- ⚡ **无构建** — 纯 HTML + CSS + JS，零运行时依赖；CSS / JS 查询参数做缓存版本
- 🚀 **可部署缓存策略** — `_headers` 为 Cloudflare Pages / Workers Static Assets 配置样式、脚本长期 `immutable` 缓存，音频与元数据分级缓存
- 🛡️ **渐进增强** — 无 JS 时 `<noscript>` 兜底；系统减少动态效果时保留内容和操作

## 📷 截图

| 纯暗 · 桌面主页 | 纯白 · 紧凑播放器与展开的播放列表 |
|---|---|
| ![纯暗桌面主页](screenshots/screenshot-1.webp) | ![纯白紧凑播放器](screenshots/screenshot-2.webp) |

| 纯白 · 移动端 | 纯暗 · 项目墙与页脚 |
|---|---|
| ![纯白移动端](screenshots/screenshot-3.webp) | ![纯暗项目墙与页脚](screenshots/screenshot-4.webp) |

> README 截图直接取自 **yutian.me 线上实拍**，用于展示最终视觉与动效；音乐文件不随仓库分发。仓库里的可运行页面仍保持脱敏（示例身份、占位社交账号），且项目墙默认留空、不含任何真实项目。

## 🛠️ 技术说明

| 部分 | 实现 |
|---|---|
| 布局 | CSS Grid（4 列 bento）+ 媒体查询降级；首排资料卡与状态条等高，社交 / 音乐 / 项目 / 页脚全宽 |
| 材质 | 纯色 `--canvas-*` tokens：纯黑 / 纯白底、炭灰 / 雾白面板、嵌套 frame、发丝描边与轻阴影 |
| 主题 | 首帧内联脚本读 `localStorage` / `prefers-color-scheme`；两套 token；`themechange` 通知频谱画布重取颜色 |
| 项目墙 | 模板默认空位 `.project-marquee-empty`；放入 `.project-marquee-item` 后 JS 克隆列表 + 纯 `transform` 跑马灯，IntersectionObserver 离屏暂停，触屏与减弱动态改手动横滑。`initProjectMarquee` 用媒体查询 + `ResizeObserver` 判断溢出，仅按需显示 `.project-swipe-hint`（`pointer-events: none`，不拦截触摸），四语与 320px 单行适配，减少动态时箭头静止 |
| 播放器布局 | 桌面三栏横向：104px 封面 / 信息与进度 / 播放控制；≤700px 控制组退到底部一行；≤360px 再收紧封面与按钮 |
| 单句歌词 | `updateLyrics(time)` 用二分查找外的顺序扫描定位当前句；每帧只更新一个 `.now-lyric-hit` 的 `clip-path`，进度量化到 0.5% 跳过重复写 |
| 标签解析 | `DataView` 手写 FLAC 元数据块 / ID3v2.3–2.4 帧解析；sidecar 优先，失败回退内嵌标签 |
| 封面 | sidecar 256×256 JPEG；或从内嵌封面解码后 canvas 缩放到 256px JPEG data URL |
| 频谱 | `createMediaElementSource` + `AnalyserNode`，播放才启动 rAF，滚出视口自动停画；切主题即时重绘静态声纹 |
| 语言动效 | CSS `--lang-dir` / `--lang-i` 驱动 CSS keyframes；JS 统一管理 timers，支持中途打断 |
| 静音 | `mute-btn` 只切 `audio.muted`，`volumechange` 同步图标 / `aria-pressed` / 标题；`audio.volume` 固定 100% |
| 更新日志 | 原生 `<dialog>` + `fetch('updates.json')`；标题与按钮走 i18n，条目内容由数据提供 |

## 📂 目录结构

```
├── index.html            # 页面结构 + 元信息 + 关键内联样式
├── style.css             # 样式：Canvas UI tokens / Bento / 紧凑播放条 / 响应式
├── script.js             # 交互：播放器、标签解析、四语言动效、主题、项目墙、更新日志
├── updates.json          # 页脚更新日志数据（发版时在顶部追加一条）
├── _headers              # Cloudflare 响应头 / 缓存策略
├── touxiang.PNG          # 头像
├── favicon.png           # 站点图标
├── robots.txt            # 爬虫协议
├── sitemap.xml           # 站点地图
├── screenshots/          # README 截图（4 张）
└── .github/              # 社交预览图
```

> 音乐（`.mp3` / `.flac`）与视频不入库：一首无损动辄 20–50MB，且涉及版权。仓库里只保留代码；`masters/` 母带、`metadata/` 歌词与封面 sidecar 也不随公开模板分发。想听歌请自己放音频文件（见下一节）。

## 🚀 本地运行

必须用 **HTTP 服务**打开，不能双击 `index.html`——`fetch` 读取音频 / 元数据在 `file://` 下会被浏览器拦截。

```bash
python -m http.server 8000
# 或 npx serve .
# 然后访问 http://localhost:8000
```

把音频放进根目录，并在 `script.js` 顶部 `playlist` 登记：

```js
playlist: [
  // 最简单：只写路径和曲名；封面与歌词从音频内嵌标签读取
  { src: '我的歌.mp3', title: '曲名 - 歌手' },
  // 可选：duration 让首屏未加载音频也先显示总时长
  { src: '另一首.flac', title: '另一首 - 歌手', duration: 215.2 },
  // 可选：meta 指向预生成的歌词 / 封面 JSON，首屏无需读取音频字节
  { src: '第三首.mp3', title: '第三首 - 歌手', duration: 275.9, meta: 'metadata/song.json' },
]
```

`metadata/song.json` 的最小结构：`{ "lyrics": "[00:12.00] 第一句歌词…", "cover": "metadata/song.jpg" }`。不生成 sidecar 也完全可用：手写解析器会读音频内嵌的 FLAC `VORBIS_COMMENT` / `PICTURE` 或 MP3 ID3v2 标签。公开仓库默认的四首演示歌曲只是占位清单，不含音频。

## ☁️ 部署

**Cloudflare Pages**：仓库连到 Pages，构建命令留空，输出目录填 `/`，推送到 `main` 即自动发布，自带全球 CDN 和免费 HTTPS。`_headers` 会被自动应用。

**Cloudflare Workers Static Assets**：也可用 `npx wrangler deploy` 的 Git 构建部署纯静态资源；`_headers` 同样生效。注意部分 Workers 静态资源请求不返回 Range，若希望首屏完全不读音频标签，可使用可选 sidecar；需要完整拖动进度时建议 Pages 或为音频配置支持 Range 的对象存储。

**GitHub Pages / Vercel / Netlify / 对象存储**：纯静态，无服务端依赖，均可直接托管。

## 🎨 改成你自己的

| 想改什么 | 改哪里 |
|---|---|
| 名字 / 邮箱 | `index.html` 的标题、meta、JSON-LD、品牌字标、页脚；`script.js` 的 `translations`、MediaSession、document.title |
| 社交账号 | `index.html` 的 `.social-grid` 四个 `href` 与 `.social-handle`，以及 JSON-LD `sameAs`；当前为 `@example` 占位 |
| 主题与材质 | `style.css` 顶部 `[data-theme="light"]` / `[data-theme="dark"]` 的 `--canvas-*` tokens |
| 头像 / 图标 | `touxiang.PNG`、`favicon.png`（请用你自己的图片） |
| 项目墙 | `index.html` 的 `#project .project-marquee`；公开模板只留空位，按注释结构放入自己的 `.project-marquee-row / .project-marquee-list / .project-marquee-item`，文字同步到 `script.js` 的 `projectTitle` 或按需扩展四语字段 |
| 歌单 | `script.js` 顶部 `playlist`，音频放根目录，可选 `duration` / `meta` |
| 更新日志 | 编辑 `updates.json`，在 `entries` 最前面追加 `{ date, version, title, items }` |
| 缓存策略 | `_headers`；改样式 / 脚本后同步递增 `index.html` 里的 `?v=` |
| 站点域名 | `index.html` 中 `https://www.yutian.me`、`sitemap.xml`、`robots.txt` |

## ❓ 常见问题

**Q：为什么播放器显示「未找到音频文件 / 未读到封面」？**  
仓库不附带音频，GitHub Pages 演示站默认如此。把 `.mp3` / `.flac` 放进根目录，并让 `playlist` 的 `src` 与实际文件名一致即可；文件名含空格或中文没有关系。

**Q：为什么首屏只读 metadata sidecar，不是直接读音频？**  
读取内嵌封面通常要下载 1–2MB，部分静态托管还会忽略 Range 直接返回整首音频。sidecar 把首屏开销降到十几 KB；没有 sidecar 时仍会自动回退到手写标签解析，功能不受影响。

**Q：歌词为什么只有一句？**  
这是这一版的设计：像播放器底栏歌词一样，只显示当前演唱句并逐字扫亮，减少占屏。想改成整篇滚动歌词，可以在 `renderTrackMeta` / `updateLyrics` 基础上扩展。

**Q：为什么没有音量滑杆？**  
只保留静音 / 取消静音开关，音量交给系统或设备。`audio.volume` 固定 100%，静音只切 `audio.muted`。

**Q：打开更新日志后鼠标怎么了？**  
原生 `<dialog>` 位于浏览器 top layer，自定义光标层在普通层会被遮住。现在弹窗打开时 `html` 会加 `dialog-open`，自动切回系统原生指针并隐藏自定义圆点 / 圆环，关闭后恢复。

**Q：能直接拿去当自己的主页吗？**  
代码是 MIT，可以自由改、商用，保留版权声明；但头像、截图、文案等内容素材版权归作者，请换成你自己的再发布。

**Q：为什么页面显示「示例用户」而不是真人名字？**  
这是公开模板的脱敏约定：姓名 `示例用户` / `Example User`，邮箱 `example@example.com`，社交链接与 `sameAs` 都是 `example` 占位。头像使用去掉隐私元数据的版本，HTML 不含任何私人账号或站点验证码；项目墙默认留空，不含站主的真实项目。README 截图按要求直接取自 yutian.me 线上实拍，因此图内显示的是线上实际公开的站名、联系方式与项目，运行仓库模板时不会出现这些资料。

## 📝 更新日志

**2026-12-28 · v2026.12.28**

- 移除访问加载动画：首页不再播放头像、进度条、百分比与左右帷幕，打开页面直接显示内容
- 保留卡片进入视口渐显、名字逐字浮现、主题圆形揭示等轻量动效，不影响直接阅读和操作
- 清理已废弃的 `preloader` 样式与脚本，`style.css` / `script.js` 缓存版本递增为 `20261228c`
- 公开脱敏模板同步同一行为：示例身份、占位社交账号与空项目墙保持不变，不包含站主的真实项目或私人数据

**2026-12-24 · v2026.12.24b**

- 触屏项目墙保留手动横滑、惯性滚动与吸附，并在标题旁新增手势提示：中文「左右滑动查看更多」、繁中「左右滑動看更多」、日语「左右にスワイプ」、English「Swipe for more」；箭头用 1.9s 的轻微往返动画示意左右方向
- 提示只在设备处于手动横滑模式（`hover: none`、`pointer: coarse` 或 `prefers-reduced-motion: reduce`）且任一行确实有横向溢出时显示；桌面精细指针自动跑马灯、减少动态时的桌面手动退化、卡片放得下、空项目模板均有对应逻辑
- 手势提示 `aria-hidden` 且 `pointer-events: none`，不会抢焦点、拦截手势或挡住项目点击；用 `ResizeObserver` + `resize` 监听在横竖屏切换后重新判断；`prefers-reduced-motion` 下文字仍显示但箭头不再晃动
- 320px 极窄屏下收紧字号与内边距，日语 / 英语较长标题也能与提示保持同一行；四语言切换时提示同步更新
- 缓存版本递增为 `20261224e`；公开脱敏版本同步该交互，但项目墙默认为空，所以提示在公开模板中保持隐藏，添加自己的项目并产生横向溢出后才出现

**2026-12-24 · v2026.12.24**

- 播放器重做为紧凑播放条：桌面三栏横排、整体高度约 185px；手机端控制组移到底部；封面显示 sidecar 256px 图片或内嵌封面缩放
- 歌词改为只显示当前演唱句：KTV 式逐字扫亮、换句上浮、前奏占位、过滤中英文制作名单；修复 ID3v2 UTF-16 `TXXX:USLT` 分隔符与 NUL 终止符解析
- 四语言切换动效：方向感知退出 / 错峰进入、图标旋转、`aria-current` 当前项、支持中途打断与减弱动态
- 新增社交联系方式板块（四个平台入口，响应式 2×2），演示账号全部脱敏为 `@example`
- 联系方式移到页脚底部与版权 / 更新日志同栏；新增由 `updates.json` 驱动的原生弹窗更新日志，修复弹窗内鼠标指针消失
- 播放器真正零预载：首屏不设置 `audio.src`，点播才请求；可选 `metadata/` 歌词封面 sidecar
- 新增 `_headers` 长期缓存策略；320px 极窄屏细节修复；README、四张截图与社交预览同步刷新

**2026-12-16 · v2026.12.16**

- 视觉重构：移除 Liquid Glass、壁纸、氛围光斑与噪点，换成参考 canvasui.dev 的纯暗 / 纯白双主题；中性灰实色面板、发丝描边、18px 圆角、黑白反转主按钮
- 壁纸功能整体移除；手机端不再强制暗色，主题开关全端可用
- 项目区改为可无限循环的横向卡片墙；公开模板只保留样式与结构说明，不附带真实项目
- 播放器移除音量滑杆，只保留静音键（喇叭 ↔ 打叉、`aria-pressed`），频谱随主题取色

**2026-12-10 · v2026.12.10b**

- 播放器五层结构重做，播放列表改成卡内折叠面板；频谱修正为自适应圆角柱与静态声纹
- 歌词改为逐字点亮；首屏三张卡对齐，兜底天气不抖高
- 修复项目卡 hover 失灵与性能问题

**2026-12-10 · v2026.12.10**

- 项目列表支持通过静态 HTML 扩充，四语言文字同步；公开仓库按脱敏要求不搬运站主的具体项目
- 演示数据脱敏：姓名 / 邮箱统一为占位值，移除 JSON-LD 私人别名与站点验证码，清除头像元数据

**2026-11-15 · v2026.11.15**

- 歌词改用 rAF 跟随音频时钟，高亮延迟 0.19s → 0.04s；项目墙暂停、主题揭示、卡片聚焦及柔和名字入场

**更早**

- 2026-11：双元素自定义光标、主题 View Transition、播放器点歌即播并收起列表
- 2026-10：代码改 MIT、静态壁纸与顶栏重做、Bento Grid + 四语言初版

## 📄 许可

| 范围 | 许可 |
|---|---|
| **代码**（HTML / CSS / JavaScript） | [MIT](LICENSE) — 可以自由使用、修改、商用，保留版权声明即可 |
| **内容**（头像、截图、文案、视觉设计） | © 2026 雨天，保留所有权利；转载或引用请保留署名与出处 |

项目名「雨天 / yutian.me」与头像不在代码授权范围内，二次使用时请替换成你自己的。

如果这个项目帮到了你，欢迎在 [Issues](https://github.com/xsfnb/myhome/issues) 留言，或者直接点个 Star。

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=xsfnb/myhome&type=Date)](https://star-history.com/#xsfnb/myhome&Date)

---

<details>
<summary>English</summary>

A dependency-free personal homepage template: CSS Grid bento layout, a Canvas UI-inspired pure black / pure white monochrome theme, a two-row infinite horizontal project wall, social contact tiles, four languages with a staggered switch animation, and a hand-written music player that parses FLAC metadata blocks and MP3 ID3v2 tags without any library.

The player is a compact bar: cover, track info, spectrum, progress and controls fit in roughly 185px on desktop. Only the currently sung lyric line is shown and swept with a karaoke highlight. Audio is not preloaded at all — the source is attached only when playback starts. Optional lightweight metadata sidecars are supported; otherwise embedded cover art and lyrics are read directly. A JSON-driven changelog dialog and safe custom-cursor handling are included.

All names, emails and social links in this public edition are placeholders: `示例用户` / `Example User`, `example@example.com`, `@example`. Demo: <https://www.yutian.me> · License: MIT for code, All Rights Reserved for content.

</details>
