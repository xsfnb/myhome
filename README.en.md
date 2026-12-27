# Yutian · A Dynamic, Interactive Personal Homepage

**English** | [简体中文](README.md)

> A **pure front-end, zero-dependency** personal homepage template: Bento Grid + a Canvas UI pure-dark / pure-white dual theme + a horizontal project wall you can fill with your own work + social contact tiles + a compact music player that shows only the line currently being sung, plus an in-browser player that reads FLAC / ID3 tags (embedded cover art and LRC lyrics). Switching among four languages comes with a staggered animation, and the changelog is driven by a standalone JSON file.

<p>
  <a href="https://www.yutian.me"><img alt="Live demo" src="https://img.shields.io/badge/DEMO-yutian.me-0071e3?style=flat-square"></a>
  <img alt="No frameworks" src="https://img.shields.io/badge/HTML%20%2B%20CSS%20%2B%20JS-No%20frameworks%2C%20no%20build-111111?style=flat-square">
  <img alt="Themes" src="https://img.shields.io/badge/Theme-Pure%20dark%20%2F%20pure%20white-262626?style=flat-square">
  <a href="LICENSE"><img alt="License" src="https://img.shields.io/badge/License-MIT-3da639?style=flat-square"></a>
  <a href="https://github.com/xsfnb/myhome/releases/latest"><img alt="Release" src="https://img.shields.io/github/v/release/xsfnb/myhome?style=flat-square&color=0071e3&cacheBust=20261228"></a>
</p>

![Example user homepage screenshot](screenshots/screenshot-1.webp)

> Every name, email address and social account found in this repository is a **sanitized placeholder**: `示例用户` / `Example User`, `example@example.com`, `@example`. They are meant to be replaced by you, not real personal data.

## ✨ Why It’s Worth a Look

Most “personal homepage templates” are a handful of CSS animations strung together. The part this project really spent time on is the **music player**: it uses no audio library and parses FLAC metadata blocks and MP3 ID3v2 tags itself to read embedded album art and LRC lyrics — or it can read pre-generated lightweight lyric and cover sidecars. While a track plays, only the line currently being sung appears beneath the progress bar, with the sung portion sweeping smoothly in time with the audio clock. The entire player bar is only about 185px high on desktop.

The look is inspired by the neutral grayscale materials of canvasui.dev: pure black / pure white themes, solid charcoal / mist-white panels, hairline borders and subtle shadows — no glassmorphism, wallpapers or colorful glows. Interactions also include staggered language switching, social cards, a native `<dialog>` changelog and system media controls.

## 🎯 Features

**Music player**
- 🎼 **Hand-written FLAC / ID3v2 parsing** — reads embedded cover art (`PICTURE` / `APIC`) and lyrics (`LYRICS` / `USLT` / `TXXX`) with zero dependencies; fixes misaligned UTF-16 TXXX separators and NUL terminators
- 🪶 **Optional metadata sidecars** — each track can have a pre-generated lyrics JSON and a 256×256 JPEG, so the first load reads only about 10–20 KB; when no sidecar exists it automatically falls back to the audio’s embedded tags
- 💤 **Truly lazy loading** — the first load does not even set `src` on the `audio` element or request a single audio byte; the source is attached only when Play is pressed. Track durations are pre-filled from the playlist, so the timeline appears without preloading audio
- 🎤 **Single-line karaoke lyrics** — instead of a wall of lyrics, only the line currently being sung is shown; the sung portion sweeps character by character with `clip-path`, each new line rises in gently, and instrumentals show `♪ Intro`; Chinese and English credits are filtered out automatically
- 📊 **Live spectrum** — Web Audio `AnalyserNode` + canvas, moving only during playback; a static waveform is shown while paused, and colors are resampled when switching between pure dark and pure white
- 🎚️ **Complete playback controls** — play / pause, previous / next, progress scrubbing, mute and playlist; clicking a track plays it and collapses the list. There is no in-page volume slider — volume is left to the system or device
- 🎧 **MediaSession** — system media controls show the current track and respond to play / pause / previous / next
- 💾 **Restrained state** — remembers only the index of the last track, not playback progress or volume

**Interface and interaction**
- ⬛ **Canvas UI monochrome themes** — pure dark `#000` / pure white `#fff` backgrounds, charcoal / mist-white panels, 18px radii and inverted black-and-white primary buttons; the theme is applied before first paint to avoid flashing, and switching uses a View Transition circular reveal
- 🎞️ **Horizontal project wall (empty by default in the template)** — the public template contains no real projects and shows only a neutral empty state; once you add your own cards following the structure in this README, it enables a seamless two-row marquee that scrolls in opposite directions, pauses on hover / focus / off-screen, and switches to manual swipe with snapping on touch devices. On touch devices or with reduced motion enabled, when a project row actually overflows, a four-language swipe hint appears beside the section title (`左右滑动查看更多` / `Swipe for more`), so horizontal scrolling is no longer hidden
- 🔗 **Social contact tiles** — four equal-width platform entries (X / YouTube / Discord / GitHub); the whole card is clickable, links open safely in a new window, and tiles support hover lift, focus outlines and click ripples; on narrow screens they become a 2×2 grid
- 🌍 **Four languages** — Simplified Chinese / Traditional Chinese / Japanese / English. On switching, outgoing copy fades and blurs in the opposite direction while incoming copy slides in with a stagger based on its on-screen order; the language icon in the top bar rotates once. Rapid clicks do not mix up content, and `prefers-reduced-motion` is respected
- 📧 **Integrated footer** — contact links sit at the very bottom of the page in the footer, alongside copyright and the changelog; side by side on desktop and centered / stacked on mobile
- 📜 **Changelog** — opened from the footer in a native `<dialog>`; its content lives in a standalone `updates.json`, so a release only needs a data change. It closes with Esc or a click on the backdrop and returns focus. Opening the dialog switches back to the system pointer so the custom cursor layer is not hidden behind the top layer
- 🕒 **Localized info strip** — time-based greeting and keyless weather (ipwho.is + Open-Meteo), with fallbacks in all four languages
- 📱 **Responsive details** — desktop / tablet / mobile breakpoints; even at 320px the Japanese greeting, weather fallback, lyrics and track title remain readable on one line; on mobile the navigation collapses into a full-screen menu
- ♿ **Accessibility and keyboard support** — Space to play / pause, Left / Right to change tracks, Esc to close overlays; slider `aria-valuetext`, mute `aria-pressed`, and menu `aria-expanded` / `aria-current` stay in sync; with reduced motion enabled, the project wall stops scrolling and extra animation is disabled

**Engineering**
- 🔍 **SEO** — canonical URL, OG card, JSON-LD (ProfilePage + Person + `sameAs` placeholders), `robots.txt` and `sitemap.xml`
- ⚡ **No build step** — plain HTML + CSS + JS with zero runtime dependencies; query-string versions on CSS / JS provide cache busting
- 🚀 **Deployment-ready caching** — `_headers` configures long-lived `immutable` caching for styles and scripts on Cloudflare Pages / Workers Static Assets, with tiered caching for audio and metadata
- 🛡️ **Progressive enhancement** — a `<noscript>` fallback, and content and controls remain available when the system requests reduced motion

## 📷 Screenshots

| Pure dark · desktop homepage | Pure white · compact player with the playlist expanded |
|---|---|
| ![Pure dark desktop homepage](screenshots/screenshot-1.webp) | ![Pure white compact player](screenshots/screenshot-2.webp) |

| Pure white · mobile | Pure dark · project wall and footer |
|---|---|
| ![Pure white mobile](screenshots/screenshot-3.webp) | ![Pure dark project wall and footer](screenshots/screenshot-4.webp) |

> The README screenshots are captured directly from the live **yutian.me** site to show the finished visual design and motion; audio files are not distributed with the repository. The runnable page in this repository remains sanitized (example identity and placeholder social accounts), and its project wall is empty by default, with no real projects.

## 🛠️ Technical Notes

| Area | Implementation |
|---|---|
| Layout | CSS Grid (4-column bento) with media-query fallbacks; the profile card and status strip share the same height in the first row; social / music / project / footer sections span the full width |
| Materials | Solid `--canvas-*` tokens: pure black / pure white backgrounds, charcoal / mist-white panels, nested frames, hairline borders and light shadows |
| Theme | An inline first-frame script reads `localStorage` / `prefers-color-scheme`; two token sets; a `themechange` event tells the spectrum canvas to resample its colors |
| Project wall | The template ships an empty `.project-marquee-empty` placeholder; once `.project-marquee-item` cards are added, JavaScript clones the lists and runs a pure `transform` marquee, with `IntersectionObserver` pausing it off-screen and touch / reduced-motion devices falling back to manual swipe. `initProjectMarquee` uses media queries + `ResizeObserver` to detect overflow and shows `.project-swipe-hint` only when needed (`pointer-events: none`, never intercepting touch), with four-language copy and a single-line fit at 320px; the arrows stay still under reduced motion |
| Player layout | Three horizontal columns on desktop: 104px cover / info and progress / playback controls; at ≤700px the controls move to a bottom row; at ≤360px the cover and buttons tighten further |
| Single-line lyrics | `updateLyrics(time)` finds the current line with a sequential scan instead of a binary search; each frame updates only one `.now-lyric-hit` `clip-path`, and progress is quantized to 0.5% to skip duplicate writes |
| Tag parsing | `DataView` hand-written FLAC metadata block / ID3v2.3–2.4 frame parsing; sidecars take priority, with a fallback to embedded tags when they fail |
| Cover art | A 256×256 JPEG sidecar, or the embedded cover decoded and resized on a canvas to a 256px JPEG data URL |
| Spectrum | `createMediaElementSource` + `AnalyserNode`; the rAF loop starts only during playback and stops when the player leaves the viewport; switching themes immediately redraws the static waveform |
| Language animation | CSS `--lang-dir` / `--lang-i` drive CSS keyframes; JavaScript manages timers centrally and supports interruption mid-animation |
| Mute | `mute-btn` only toggles `audio.muted`; `volumechange` syncs the icon / `aria-pressed` / title; `audio.volume` stays fixed at 100% |
| Changelog | Native `<dialog>` + `fetch('updates.json')`; titles and buttons use i18n while entries come from the data file |

## 📂 Project Structure

```
├── README.md             # Chinese documentation
├── README.en.md          # English documentation (this file)
├── index.html            # Page structure + metadata + critical inline styles
├── style.css             # Styles: Canvas UI tokens / Bento / compact player / responsive
├── script.js             # Interactions: player, tag parsing, language animation, theme, project wall, changelog
├── updates.json          # Footer changelog data (prepend a new entry on release)
├── _headers              # Cloudflare response headers / caching policy
├── touxiang.PNG          # Avatar
├── favicon.png           # Site icon
├── robots.txt            # Crawler policy
├── sitemap.xml           # Sitemap
├── screenshots/          # README screenshots (4)
└── .github/              # Social preview image
```

> Music (`.mp3` / `.flac`) and video are not committed: a single lossless track can easily be 20–50 MB, and copyrights apply. The repository keeps only code and template assets; `masters/` masters and `metadata/` lyric and cover sidecars are not distributed with the public template either. To listen to music, add your own audio files (see the next section).

## 🚀 Run Locally

You must serve the page over **HTTP**; double-clicking `index.html` will not work, because browsers block `fetch` requests for audio and metadata on `file://`.

```bash
python -m http.server 8000
# or: npx serve .
# then visit http://localhost:8000
```

Put audio files in the site root and register them in the `playlist` at the top of `script.js`:

```js
playlist: [
  // Simplest: path and track title only; cover art and lyrics come from embedded tags
  { src: 'my-song.mp3', title: 'Song Title - Artist' },
  // Optional: duration lets the timeline show total length before audio is loaded
  { src: 'another-track.flac', title: 'Another Track - Artist', duration: 215.2 },
  // Optional: meta points to a pre-generated lyrics / cover JSON, so no audio bytes are read on first load
  { src: 'third-track.mp3', title: 'Third Track - Artist', duration: 275.9, meta: 'metadata/song.json' },
]
```

The minimal structure of `metadata/song.json` is `{ "lyrics": "[00:12.00] First lyric line…", "cover": "metadata/song.jpg" }`. Sidecars are entirely optional: the hand-written parser reads embedded FLAC `VORBIS_COMMENT` / `PICTURE` or MP3 ID3v2 tags. The four default demo tracks in the public repository are placeholder entries only and ship without audio.

## ☁️ Deployment

**Cloudflare Pages**: connect the repository to Pages, leave the build command empty, and set the output directory to `/`. Pushing to `main` publishes automatically, with a global CDN and free HTTPS. `_headers` is applied automatically.

**Cloudflare Workers Static Assets**: you can also deploy the static assets through a Git build using `npx wrangler deploy`; `_headers` works there too. Note that some Workers static asset requests do not return `Range`. If you want the first load to read no audio tags at all, use the optional sidecars; if you need full progress scrubbing, Pages or object storage that supports `Range` is recommended for audio.

**GitHub Pages / Vercel / Netlify / object storage**: the site is purely static and has no server-side dependencies, so any of these can host it directly.

## 🎨 Make It Your Own

| What to change | Where |
|---|---|
| Name / email | Title, meta, JSON-LD, brand wordmark and footer in `index.html`; `translations`, MediaSession and `document.title` in `script.js` |
| Social accounts | The four `href`s and `.social-handle` labels in `index.html`’s `.social-grid`, plus `sameAs` in JSON-LD; currently `@example` placeholders |
| Theme and materials | The `--canvas-*` tokens under `[data-theme="light"]` / `[data-theme="dark"]` at the top of `style.css` |
| Avatar / icons | `touxiang.PNG`, `favicon.png` (use your own images) |
| Project wall | `#project .project-marquee` in `index.html`; the public template leaves only an empty slot — add your own `.project-marquee-row / .project-marquee-list / .project-marquee-item` following the comment structure, and sync the text to `projectTitle` in `script.js` or extend the four-language fields as needed |
| Playlist | The `playlist` at the top of `script.js`; put audio in the site root and optionally add `duration` / `meta` |
| Changelog | Edit `updates.json` and prepend `{ date, version, title, items }` to the start of `entries` |
| Caching | `_headers`; after changing styles or scripts, bump the matching `?v=` in `index.html` |
| Site domain | `https://www.yutian.me` in `index.html`, plus `sitemap.xml` and `robots.txt` |

## ❓ FAQ

**Q: Why does the player say “Audio file not found / Couldn’t read cover”?**  
The repository does not ship audio, and neither does the GitHub Pages demo. Put your `.mp3` / `.flac` files in the site root and make each `playlist` entry’s `src` match the real file name. Spaces or Chinese characters in file names are fine.

**Q: Why does the first load read only metadata sidecars instead of the audio itself?**  
Reading an embedded cover usually means downloading 1–2 MB, and some static hosts ignore `Range` and return the entire track. Sidecars cut the first-load cost to roughly 10–20 KB. Without a sidecar, the player still falls back to the hand-written tag parser, so nothing is lost.

**Q: Why is only one lyric line shown?**  
That is the design of this version: like a lyric line in a player’s bottom bar, it shows only what is being sung right now and sweeps through it character by character to save screen space. For full scrolling lyrics, you can extend `renderTrackMeta` / `updateLyrics`.

**Q: Why is there no volume slider?**  
Only a mute / unmute toggle is kept; volume is left to the system or device. `audio.volume` stays fixed at 100%, and mute only toggles `audio.muted`.

**Q: What happens to the mouse when the changelog opens?**  
A native `<dialog>` lives in the browser’s top layer, which would hide a custom cursor layer in the normal layer. While the dialog is open, `html` receives a `dialog-open` class and automatically switches back to the native system pointer, hiding the custom dot and ring; the custom cursor returns when the dialog closes.

**Q: Can I use this directly as my own homepage?**  
The code is MIT-licensed, so you are free to modify it and use it commercially as long as you keep the copyright notice. However, content assets such as the avatar, screenshots, copy and visual design remain the author’s copyright — replace them with your own before publishing.

**Q: Why does the page show “示例用户” instead of a real person’s name?**  
That is the public template’s sanitization convention: the name is `示例用户` / `Example User`, the email is `example@example.com`, and social links and `sameAs` all use `example` placeholders. The avatar is a version with privacy metadata stripped, and the HTML contains no private accounts or site verification codes; the project wall is empty by default and contains none of the site owner’s real projects. The README screenshots are, as requested, captured directly from the live yutian.me site, so the images show the real public site name, contact details and projects; none of that data appears when running the repository’s template.

## 📝 Changelog

**2026-12-28 · v2026.12.28**

- Removed the page-load animation: the homepage no longer plays the avatar, progress bar, percentage or split curtains; content appears immediately when the page opens
- Kept lightweight motion such as cards fading in as they enter the viewport, the name appearing character by character and the circular theme reveal, without getting in the way of reading or using the page
- Removed obsolete `preloader` styles and scripts, and bumped the `style.css` / `script.js` cache version to `20261228c`
- The sanitized public template syncs the same behavior: example identity, placeholder social accounts and the empty project wall stay unchanged, with no real projects or private data from the site owner

**2026-12-24 · v2026.12.24b**

- Touch project walls keep manual swipe, inertial scrolling and snapping, and add a swipe hint beside the section title in four languages: `左右滑动查看更多`, `左右滑動看更多`, `左右にスワイプ` and `Swipe for more`; a subtle 1.9s back-and-forth arrow animation indicates the horizontal direction
- The hint appears only when the device is in manual-swipe mode (`hover: none`, `pointer: coarse` or `prefers-reduced-motion: reduce`) and a project row actually overflows; desktop fine-pointer auto-marquee, the manual fallback for reduced motion, content that already fits, and the empty template are all handled
- The hint is `aria-hidden` and `pointer-events: none`, so it never takes focus, intercepts gestures or blocks project clicks; `ResizeObserver` + `resize` re-evaluate it after orientation changes; under `prefers-reduced-motion` the text stays but the arrows stop moving
- Tighter typography and padding at 320px keep longer Japanese / English titles on the same line as the hint; the hint updates with the four-language switch
- Cache version bumped to `20261224e`; the sanitized public version syncs the interaction, but because its project wall is empty by default the hint stays hidden until you add projects that overflow

**2026-12-24 · v2026.12.24**

- The player was redesigned as a compact bar: three horizontal columns on desktop, about 185px tall overall; on mobile the control group moves to the bottom; cover art shows a 256px sidecar image or a scaled embedded cover
- Lyrics now show only the currently sung line: karaoke-style character sweep, incoming lines rising, an intro placeholder and filtering of Chinese and English credits; fixed ID3v2 UTF-16 `TXXX:USLT` separator and NUL terminator parsing
- Four-language switch animation: direction-aware exit / staggered entry, rotating icon, `aria-current` on the active item, support for interruption and reduced motion
- Added a social contact section (four platform entries, responsive 2×2) with all demo accounts sanitized to `@example`
- Moved contact links to the bottom footer alongside copyright / changelog; added a native changelog dialog driven by `updates.json` and fixed the disappearing pointer inside it
- The player is truly zero-preload: no `audio.src` on first load, requested only on play; optional `metadata/` lyric and cover sidecars
- Added `_headers` long-lived caching, 320px narrow-screen fixes, and refreshed the README, four screenshots and social preview

**2026-12-16 · v2026.12.16**

- Visual redesign: removed Liquid Glass, wallpapers, ambient glows and noise, and replaced them with Canvas UI-inspired pure dark / pure white themes; neutral solid gray panels, hairline borders, 18px radii and inverted black-and-white primary buttons
- The wallpaper feature was removed entirely; mobile is no longer forced into dark mode, and the theme switch is available on every device
- The project area became an infinitely looping horizontal card wall; the public template keeps only styles and structure notes, with no real projects attached
- The player lost its volume slider and keeps only a mute button (speaker ↔ crossed-out speaker, `aria-pressed`); the spectrum resamples its colors with the theme

**2026-12-10 · v2026.12.10b**

- The player’s five-layer structure was redesigned, the playlist became a collapsible panel inside the card, and the spectrum was fixed to adaptive rounded bars with a static waveform
- Lyrics light up character by character; the three first-screen cards align, and fallback weather no longer causes height jitter
- Fixed project-card hover failure and performance issues

**2026-12-10 · v2026.12.10**

- The project list can be extended with static HTML, keeping four-language copy in sync; the public repository does not carry the site owner’s specific projects, in line with its sanitization rules
- Demo data sanitized: names / email addresses unified as placeholders, private JSON-LD aliases and site verification codes removed, and avatar metadata stripped

**2026-11-15 · v2026.11.15**

- Lyrics switched to rAF following the audio clock, cutting highlight latency from 0.19s to 0.04s; added project-wall pause, theme reveal, card focus and a gentler name entrance

**Earlier**

- 2026-11: dual-element custom cursor, theme View Transition, click a track to play it and collapse the list
- 2026-10: code moved to MIT, static wallpaper and top bar redesign, first Bento Grid + four-language release

## 📄 License

| Scope | License |
|---|---|
| **Code** (HTML / CSS / JavaScript) | [MIT](LICENSE) — free to use, modify and use commercially, provided the copyright notice is retained |
| **Content** (avatar, screenshots, copy, visual design) | © 2026 Yutian. All rights reserved. Keep the attribution and source when reposting or quoting |

The project name “雨天 / yutian.me” and the avatar are not covered by the code license; replace them with your own when reusing the project.

If this project helps you, feel free to leave a note in [Issues](https://github.com/xsfnb/myhome/issues) or simply give it a Star.

## ⭐ Star History

[![Star History Chart](https://api.star-history.com/svg?repos=xsfnb/myhome&type=Date)](https://star-history.com/#xsfnb/myhome&Date)
