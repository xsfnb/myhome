# 雨天 · 动态交互式个人主页

> 一个**纯前端、零依赖**的个人主页：Bento Grid 布局 + Canvas UI 风格纯暗 / 纯白双主题 + 两行反向横向项目墙，外加一个能直接读 FLAC / ID3 标签（内嵌封面 + LRC 歌词）的在线音乐播放器。

<p>
  <a href="https://www.yutian.me"><img alt="在线预览" src="https://img.shields.io/badge/DEMO-yutian.me-0071e3?style=flat-square"></a>
  <img alt="无框架" src="https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-无框架、无构建-111111?style=flat-square">
  <img alt="主题" src="https://img.shields.io/badge/主题-纯暗%20%2F%20纯白-262626?style=flat-square">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-3da639?style=flat-square"></a>
  <a href="https://github.com/xsfnb/myhome/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/xsfnb/myhome?style=flat-square&color=0071e3&cacheBust=20261216"></a>
</p>

![主页截图](screenshots/screenshot-1.webp)

## ✨ 为什么值得一看

大多数「个人主页模板」是几段 CSS 动画拼起来的。这个项目里真正花时间的是**播放器**：它不引任何音频库，自己解析 FLAC 的元数据块和 MP3 的 ID3v2 标签，把内嵌的专辑封面和 LRC 歌词读出来——封面用 canvas 缩到 256px 再显示，歌词按时间轴滚动、逐字点亮。整套逻辑 1000 多行原生 JS，打开就是能用的静态页面。

外观也重新做了一版：去掉壁纸、毛玻璃和彩色光晕，改成参考 canvasui.dev 的中性灰阶材质与纯黑 / 纯白两套主题；项目区是两行反向、无缝循环的横向卡片墙。

## 🎯 功能

**音乐播放器**

- 🎼 **手写 FLAC / ID3v2 解析** — 读内嵌封面（`PICTURE` / `APIC`）与歌词（`LYRICS` / `USLT` / `TXXX`），零依赖
- 📝 **歌词面板** — 按时间滚动居中、当前行高亮、逐字「卡拉 OK」点亮；自动过滤作词/作曲/编曲等制作名单
- 📊 **实时频谱** — Web Audio `AnalyserNode` + canvas，播放时才跳动；切换纯暗 / 纯白主题时自动换成新的对比色
- 🎚️ **完整的播放与静音控制** — 播放/暂停、上下曲、拖动进度、静音键、播放列表；点歌即播并收起列表。页面不再提供音量大小滑杆，音量交给系统 / 设备控制
- 🎧 **系统媒体控制** — MediaSession 元数据，锁屏 / 蓝牙耳机可显示曲名封面
- 💾 **克制的记忆** — 只记「上次听到第几首」，**不记播放进度、也不再记音量**（避免恢复时跳时间、卡住）

**界面**

- ⬛ **Canvas UI 风格纯黑白主题** — 纯暗 `#000` / 纯白 `#fff` 底色，炭灰 / 雾白实色面板，发丝描边，18px 圆角，黑白反转主按钮；无壁纸、无毛玻璃、无渐变光晕
- 🎞️ **横向项目墙** — 两行反向无缝跑马灯，7 个项目 + 1 张「更多项目 · GitHub」引导卡；悬停 / 聚焦 / 离屏时暂停，触屏改为手动横滑 + 吸附，四语言文案同步
- 🌗 **纯暗 / 纯白双主题** — 首帧前应用避免 FOUC；跟随系统偏好并记住手动选择；手机端不再强制暗色，主题开关全端可用
- 🌍 **四语言** — 简体中文 / 繁體中文 / 日本語 / English，切换后记住
- 🕒 **本地化信息条** — 时间问候 + 免密钥天气（ipwho.is + Open-Meteo）
- 📱 **响应式** — 桌面四列、平板两列、手机单列；手机上导航收进全屏菜单，静音键仍然可见
- ♿ **尊重减弱动态效果** — 开启 `prefers-reduced-motion` 时停止项目墙滚动与多余动效，可手动横滑
- ⌨️ **键盘友好** — `空格` 播放/暂停、`←/→` 切歌、`Esc` 关闭浮层；静音键带 `aria-pressed` 与状态标签

**工程**

- 🔍 **SEO** — canonical、OG 卡片、JSON-LD（ProfilePage + Person）、`robots.txt`、`sitemap.xml`
- ⚡ **无构建、零依赖** — 三个文件 + 几张图，扔到任何静态托管就能跑
- 🛡️ **渐进增强** — 无 JS 时用 `<noscript>` 兜底，不会白屏

## 📷 截图

| 纯暗 · 桌面主页 | 纯白 · 音乐播放器（播放列表展开） |
|---|---|
| ![纯暗桌面主页](screenshots/screenshot-1.webp) | ![纯白音乐播放器](screenshots/screenshot-2.webp) |

| 纯白 · 移动端 | 纯暗 · 横向项目墙 |
|---|---|
| ![纯白移动端](screenshots/screenshot-3.webp) | ![纯暗项目墙](screenshots/screenshot-4.webp) |

## 🛠️ 技术说明

| 部分 | 实现 |
|---|---|
| 布局 | CSS Grid（4 列 bento）+ 媒体查询降级 |
| 材质 | 纯色 `--canvas-*` tokens：炭灰 / 雾白面板、更深的 `frame-inset` 项目卡、发丝描边与轻阴影；不使用 `backdrop-filter`、背景图或彩色渐变 |
| 主题 | 首帧内联脚本读 `localStorage` / `prefers-color-scheme`；`[data-theme="light"]` 与 `[data-theme="dark"]` 两套 token，切换时用 View Transition 圆形揭示并由 `themechange` 让频谱画布重取主题色 |
| 项目墙 | JS 为每行克隆一份列表 + 纯 `transform` 跑马灯；IntersectionObserver 离屏暂停、悬停 / 聚焦暂停；触屏与 `prefers-reduced-motion` 下停动画并改为 `scroll-snap` 手动横滑 |
| 标签解析 | `DataView` 手写 FLAC 元数据块链 / ID3v2.3–2.4 帧解析，`fetch` + `Range` 只取文件头 |
| 封面 | `createImageBitmap` → canvas 缩放到 256×256 → JPEG data URL |
| 歌词 | 自写 LRC 解析（支持一行多时间戳），`requestAnimationFrame` 内做逐字插值 |
| 频谱 | `createMediaElementSource` + `AnalyserNode`，仅在 `play` 时启动 rAF；暂停时画静态声纹 |
| 静音 | 单一 `mute-btn` 切换 `audio.muted`；`volumechange` 同步喇叭 / 打叉图标、`aria-pressed` 与提示文字，`audio.volume` 固定 100% |

## 📂 目录结构

```
├── index.html            # 页面结构 + 元信息 + 关键内联样式
├── style.css             # 样式（Canvas UI 纯暗/纯白 tokens / Bento / 响应式）
├── script.js             # 交互（播放器、解析、主题、i18n、项目墙、滚动）
├── touxiang.PNG          # 头像
├── favicon.png           # 站点图标
├── robots.txt            # 爬虫协议
├── sitemap.xml           # 站点地图
├── screenshots/          # README 截图（4 张）
├── .github/              # 社交预览图
└── .gitignore
```

> 音乐（`.mp3` / `.flac`）与视频（`.mp4`）**不入库**：一首无损动辄 20–30MB，且涉及版权。仓库里只保留代码，想听歌请自己放文件（见下一节）。

## 🚀 本地运行

必须用 **HTTP 服务**打开，不能双击 `index.html`——`fetch` 读音频元数据在 `file://` 下会被浏览器拦截。

```bash
python -m http.server 8000
# 或 npx serve .
# 然后访问 http://localhost:8000
```

把音频放进根目录，并在 `script.js` 顶部的 `playlist` 里登记：

```js
playlist: [
  { src: '你的歌.mp3', title: '曲名 - 歌手' },
]
```

封面和歌词不需要额外配置：写进音频文件的标签（FLAC 的 VORBIS_COMMENT / PICTURE，MP3 的 ID3v2 USLT / APIC）就会自动读出来。

## ☁️ 部署

**Cloudflare Pages**（本站用的方案）：仓库连到 Pages，构建命令留空，输出目录填 `/`，推送到 `main` 即自动发布，自带全球 CDN 和免费 HTTPS。

**GitHub Pages**：Settings → Pages → Source 选 `main` / root，一分钟就能得到一个 `https://<用户名>.github.io/myhome/` 的预览地址。

**任意静态托管**：Vercel、Netlify、对象存储都行，没有服务端依赖。

## 🎨 改成你自己的

| 想改什么 | 改哪里 |
|---|---|
| 名字 / 邮箱 / 项目链接 | `index.html` 里对应文本，和 `script.js` 里 `initLanguage()` 的 `translations` |
| 主题与材质 | `style.css` 顶部 `[data-theme="light"]` / `[data-theme="dark"]` 里的 `--canvas-*` tokens（底色、面板、内框、描边、主按钮、图标底） |
| 头像 / 图标 | `touxiang.PNG`、`favicon.png` |
| 歌单 | `script.js` 顶部 `playlist` 数组，音频文件放根目录 |
| 站点域名 | `index.html` 里所有 `https://www.yutian.me` 与 `sitemap.xml`、`robots.txt` |

## ❓ 常见问题

**Q：为什么播放器显示「未找到音频文件」？**
仓库里没有音频文件（GitHub Pages 演示站就是这样）。把 `.mp3` / `.flac` 放进根目录，并在 `playlist` 里登记文件名即可。

**Q：为什么封面 / 歌词是空的？**
两种情况：音频本身没写标签（可以用 Mp3tag、foobar2000 补），或者你是用 `file://` 直接打开的（见「本地运行」）。

**Q：为什么页面没有音量滑杆？**
现在音乐只保留**静音 / 取消静音**开关，音量大小交给系统或设备音量键控制。`audio.volume` 固定为 100%，静音只切换 `audio.muted`；旧版本存档里的 `volume` 字段会被忽略。

**Q：为什么刷新后歌曲不是从刚才的位置继续？**
这是刻意的。播放进度记忆恢复时容易跳时间、卡在缓冲，所以只记「第几首」，不记进度和音量。

**Q：能直接拿去当自己的主页吗？**
可以。代码是 MIT，随便改、随便用；但头像、截图这些内容素材版权归作者，请换成你自己的再发布。

**Q：为什么页面上显示「示例用户」？**
仓库里的姓名与邮箱是脱敏后的占位值：`示例用户` / `Example User`、`example@example.com`；JSON-LD 里的私人别名、搜索引擎平台验证码、头像图片的 EXIF/ICC 元数据也已移除。换成自己的名字时，改 `index.html` 与 `script.js` 里 `translations` 的对应字段即可。

## 📝 更新日志

**2026-12-16 · v2026.12.16**

- 视觉重构：移除 Liquid Glass、壁纸、氛围光斑与噪点，换成参考 canvasui.dev 的纯暗 `#000` / 纯白 `#fff` 双主题；中性灰实色面板、发丝描边、18px 圆角、黑白反转主按钮
- 壁纸功能整体移除：删除壁纸层、切换按钮、视差 / 换图动画与 4 张壁纸资源；手机端不再强制暗色，主题开关全端可用
- 项目区改为两行反向无缝横向滚动卡片墙：新增「柔光分贝」项目与「更多项目 · GitHub」引导卡（四语言同步）；桌面悬停 / 聚焦 / 离屏暂停，触屏手动横滑吸附，减弱动态时停动画
- 播放器：移除音量滑杆、百分比与音量记忆，只保留静音键（喇叭 ↔ 打叉、`aria-pressed`），触屏也显示；播放中可随时静音 / 恢复，频谱随主题取色重绘
- 文档、截图与社交预览图同步刷新

**2026-12-10 · v2026.12.10b**

- 播放器重做：封面 / 标题歌手 / 频纹 / 时间轴 / 传送带五层结构，播放列表改为卡内折叠面板（不再盖住播放器）
- 频谱修正：原来高频段接近 0，右半边像画坏；改为 128 段压缩成粗细随屏的柱子 + 高频补增益，暂停时画静态声纹，滚出视口自动停画
- 歌词改为 KTV / QQ 音乐式推进：双层文字 + `clip-path` 跟随音频时钟连续揭开，按距离做远近层次，点击某句可跳转
- 首屏：三张卡等行高对齐；天气 / 定位取不到时保留兜底行，卡片高度不再抖动；头像放大到 176px
- 修复项目卡偶发 hover 失灵：3D 倾斜改为绕指针旋转（指针为不动点），行悬停位移改用内边距，不再把盒子推出指针
- 性能：移除 60px 全屏模糊层与噪点混色通道、毛玻璃半径 40px→16px、光标 rAF 空闲停表、频谱 / 歌词按需绘制
- 截图刷新

**2026-12-10 · v2026.12.10**

- 项目列表新增三个：光鸭磁力油猴脚本、123 云盘磁力转存、DSH 对话回收站插件（四语言文案同步）
- 演示数据脱敏：姓名/邮箱统一为占位值，移除 JSON-LD 私人别名与 `msvalidate.01` 验证码，清除头像 EXIF/ICC 元数据

**2026-11-15**

- 歌词同步：改用 rAF 跟随音频时钟，高亮延迟 0.19s → 0.04s；高亮过渡 0.35s → 0.18s

**2026-11**

- 动效升级：双元素自定义光标、主题切换 View Transition 圆形揭示、卡片聚焦、名字失焦入场、壁纸视差
- 播放器：点歌即播并收起列表；去掉播放进度记忆（只保留曲目与音量）
- 歌单更新；截图刷新

**2026-10（v2）**

- 代码改为 MIT 许可（内容素材仍为作者所有）

- 动态视频壁纸 → 静态双图壁纸（横/竖各两张，按朝向切换）
- 顶栏重做：字标 + 发丝下划线导航 + 圆形工具钮，滚动收起
- 播放器修复：卡片 3D 倾斜导致播放列表点不中、点歌不关闭列表、封面悬浮抖动
- 去掉播放进度记忆，只保留曲目与音量
- 首屏体积约 250KB（壁纸 150KB + 代码 45KB + 图标字体）

**更早**：Bento Grid + Liquid Glass 初版、四语言、歌词逐字点亮、MediaSession。

## 📄 许可

| 范围 | 许可 |
|---|---|
| **代码**（HTML / CSS / JavaScript） | [MIT](LICENSE) — 可以自由使用、修改、商用，保留版权声明即可 |
| **内容**（头像、截图、文案、视觉设计） | © 2026 雨天，保留所有权利；转载或引用请保留署名与出处 |

项目名「雨天 / yutian.me」与头像不在代码授权范围内，二次使用时请替换成你自己的。

如果这个项目帮到了你，欢迎在 [Issues](https://github.com/xsfnb/myhome/issues) 留言，或者直接点个 Star。

## ⭐ Star History

如果这个项目对你有帮助，点个 Star 是对作者最大的鼓励。

[![Star History Chart](https://api.star-history.com/svg?repos=xsfnb/myhome&type=Date)](https://star-history.com/#xsfnb/myhome&Date)

---

<details>
<summary>English</summary>

A dependency-free personal homepage: CSS Grid bento layout, a Canvas UI-inspired pure black / pure white monochrome theme with matte neutral surfaces, a two-row infinite horizontal project wall, four languages, and a hand-written music player that parses FLAC metadata blocks and MP3 ID3v2 tags (embedded cover art + LRC lyrics) without any library. No wallpaper, no glass effects, no build step — three files and a few images.

The player keeps only a mute toggle (no on-page volume slider); volume is controlled by the system / device.

Demo: <https://www.yutian.me> · License: MIT for code, All Rights Reserved for content (see above).

</details>
