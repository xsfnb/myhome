/*!
 * 雨天 (yutian.me) 个人主页交互脚本
 * 版权所有 © 2026 雨天 · 保留所有权利
 * 源码: https://github.com/xsfnb/myhome
 * 未经授权，禁止商用、二次修改或移除署名。
 */

/*
 * Liquid Glass & Spring Physics
 */

document.addEventListener("DOMContentLoaded", () => {
    const App = {
        playlist: [
            // 演示曲目：音频文件因体积与版权不入库，把同名文件放到站点根目录即可播放；也可以换成自己的歌单。
            // 可选字段：duration 让时间轴在未加载音频前先显示总时长；meta 可指向预生成的歌词/封面 JSON，省略则读音频内嵌标签。
            { src: '林志炫 - 单身情歌.mp3', title: '单身情歌 - 林志炫', duration: 275.252 },
            { src: '伍佰   China Blue - 突然的自我.mp3', title: '突然的自我 - 伍佰 & China Blue', duration: 215.249 },
            { src: '周传雄 - 黄昏.mp3', title: '黄昏 - 周传雄', duration: 344.242 },
            { src: '张学友 - 一千个伤心的理由.mp3', title: '一千个伤心的理由 - 张学友', duration: 275.879 }
        ],
        currentTrackIndex: 0,
        lastScrollY: window.scrollY,
        STORAGE_KEY: 'xsf_music_player_state_v2',

        init() {
            document.body.classList.add('js'); // 用于 CSS 渐进增强（无 JS 时板块可见）
            this.initPreloader();
            this.initSpatialEngine();
            this.initTheme();
            // 先克隆跑马灯列表，再初始化语言：applyLanguage 会遍历到克隆卡片，四语切换才能同步。
            this.initProjectMarquee();
            this.initLanguage();
            this.initSharing();
            this.initUpdatesLog();
            this.initScrollIndicator();
            this.initCustomMusicPlayer();
            this.initRipples();
            this.initDynamicControls();
            this.initFullscreenMenu();
            this.initTopNav();
            this.initSpectrum();
            this.initScrollProgress();
        },

        // 顶部工具条：滚动高亮当前板块 + 滚动态（变暗/收起）
        initTopNav() {
            const nav = document.getElementById('topNav');
            const bar = document.getElementById('topBar');
            if (!nav) return;
            const links = nav.querySelectorAll('[data-nav]');
            // 按 DOM 文档顺序（profile→social→music→project→contact），scroll-spy 才能正确取当前板块；
            // 邮箱卡片已移到页脚，所以 contact 现在是整页最后一节。
            const sections = ['profile', 'social', 'music', 'project', 'contact']
                .map(id => document.getElementById(id))
                .filter(Boolean);
            let lastY = window.scrollY;

            const onScroll = () => {
                const y = window.scrollY;
                if (bar) {
                    bar.classList.toggle('scrolled', y > 16);
                    // 向下滚动收起顶栏，向上滚动立刻露出；顶部附近始终显示
                    if (y <= 80) bar.classList.remove('hide');
                    else if (y > lastY + 4) bar.classList.add('hide');
                    else if (y < lastY - 4) bar.classList.remove('hide');
                }
                lastY = y;

                let activeId = sections.length ? sections[0].id : null;
                const docH = document.documentElement.scrollHeight;
                // 只有页面确实可滚动时才启用「到底部高亮最后一节」，否则矮视口会误判
                if (docH > window.innerHeight + 40 && y + window.innerHeight >= docH - 10 && sections.length) {
                    activeId = sections[sections.length - 1].id;
                } else {
                    const offset = y + Math.min(120, window.innerHeight * 0.2); // 取视口顶部附近板块
                    sections.forEach(s => {
                        // 用绝对文档位置（offsetTop 可能相对 position:relative 的祖先，不准）
                        const top = s.getBoundingClientRect().top + window.scrollY;
                        if (top <= offset) activeId = s.id;
                    });
                }
                links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + activeId));
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            window.addEventListener('resize', onScroll, { passive: true });
            onScroll();
        },

        // 实时频谱：一条横贯播放器的声纹。
        // 旧版把 48 个频段原样画成方块，高频段本来就接近 0，于是右边半条直接「消失」，
        // 看起来像画坏了。这里：低频多分柱子（1.5 次幂映射）、圆角细柱，暂停时画一条
        // 静态声纹而不是留白，同时把尺寸计算挪出 rAF，避免每帧强制重排。
        initSpectrum() {
            const audio = document.getElementById('bg-music');
            const canvas = document.getElementById('spectrum-canvas');
            if (!audio || !canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            // 柱数随容器宽度走：手机窄屏上 64 根柱子会细到像虚线，按 ~13px 一根算
            let bars = 64;
            let audioCtx = null, analyser = null, data = null, rafId = 0, running = false;

            // 暂停时的静态声纹：固定的正弦叠加，看得出是「可视化底噪」而不是空白
            const buildIdle = (count) => Array.from({ length: count }, (_, i) => {
                const t = i / Math.max(1, count - 1);
                return 0.3
                    + 0.18 * Math.sin(t * Math.PI * 2.6) * Math.sin(t * Math.PI)
                    + 0.08 * Math.sin(t * 13.7)
                    + 0.06 * Math.sin(t * 5.1);
            });
            let idleLevels = buildIdle(bars);

            // DPR 封顶 2：高分屏上不必为一条 30px 的声纹多画像素
            const fit = () => {
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                const cssW = canvas.clientWidth || 300;
                const w = Math.max(1, Math.round(cssW * dpr));
                const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
                if (canvas.width !== w || canvas.height !== h) {
                    canvas.width = w;
                    canvas.height = h;
                }
                const next = Math.max(26, Math.min(64, Math.round(cssW / 13)));
                if (next !== bars) { bars = next; idleLevels = buildIdle(next); }
            };

            // --accent 现在随主题反转（暗色白、浅色黑）：缓存一次避免每帧重算样式，
            // 主题切换时由 applyTheme 派发的 themechange 事件清空缓存并按新颜色重绘。
            let accentCache = '';
            const accentColor = () => {
                if (!accentCache) {
                    accentCache = getComputedStyle(document.documentElement)
                        .getPropertyValue('--accent').trim() || '#fafafa';
                }
                return accentCache;
            };

            const drawBars = (levels, alphaScale) => {
                if (!canvas.width || !canvas.height) fit();
                const W = canvas.width, H = canvas.height;
                ctx.clearRect(0, 0, W, H);
                const color = accentColor();
                const slot = W / bars;
                const barW = Math.max(1, slot * 0.58);
                const radius = barW / 2;
                for (let i = 0; i < bars; i++) {
                    const v = Math.max(0, Math.min(1, levels[i] || 0));
                    const h = Math.max(1.2, v * H);
                    const x = i * slot + (slot - barW) / 2;
                    ctx.globalAlpha = (0.32 + v * 0.68) * alphaScale;
                    ctx.fillStyle = color;
                    ctx.beginPath();
                    if (ctx.roundRect) ctx.roundRect(x, H - h, barW, h, radius);
                    else ctx.rect(x, H - h, barW, h);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            };

            // 128 个频段压成 bars 根柱子：低频占更多格子，高频合并，右边不再一片静音
            const levelsFrom = (bytes) => {
                const out = new Array(bars);
                const n = bytes.length;
                for (let i = 0; i < bars; i++) {
                    const from = Math.floor(Math.pow(i / bars, 1.5) * n);
                    const to = Math.max(from + 1, Math.floor(Math.pow((i + 1) / bars, 1.5) * n));
                    let sum = 0, count = 0;
                    for (let j = from; j < to && j < n; j++) { sum += bytes[j]; count++; }
                    // 高频能量天然比低频低一个量级，按柱位补一点增益，右半段才不会是一条死线
                    const tilt = 1 + 1.6 * Math.pow(i / bars, 1.1);
                    out[i] = Math.min(1, ((sum / Math.max(1, count)) / 255) * tilt);
                }
                return out;
            };

            const setup = () => {
                if (audioCtx) return;
                try {
                    const AC = window.AudioContext || window.webkitAudioContext;
                    audioCtx = new AC();
                    const src = audioCtx.createMediaElementSource(audio);
                    analyser = audioCtx.createAnalyser();
                    analyser.fftSize = 256;
                    analyser.smoothingTimeConstant = 0.82;
                    src.connect(analyser);
                    analyser.connect(audioCtx.destination);
                    data = new Uint8Array(analyser.frequencyBinCount);
                } catch (e) { /* 没有 Web Audio 时只保留静态声纹 */ }
            };

            // 卡片滚出视口就停表：音乐可能还在后台播，但没必要对着看不见的画布
            // 每帧画 64 根柱子；同时把「播放器是否在视口内」记到 App 上，
            // 歌词的 rAF 也复用这个状态。
            let onScreen = true;
            this._musicVisible = true;
            if ('IntersectionObserver' in window) {
                const io = new IntersectionObserver((entries) => {
                    onScreen = entries[0].isIntersecting;
                    this._musicVisible = onScreen;
                    if (onScreen && running && !rafId) rafId = requestAnimationFrame(frame);
                    if (onScreen && !running) drawBars(idleLevels, 0.75);
                }, { threshold: 0 });
                io.observe(canvas);
            }

            // 频谱 30fps 就够看：每两帧画一次，播放时这块画布的重绘量直接减半
            let tick = 0;
            const frame = () => {
                if (!running) return;
                if (!onScreen) { rafId = 0; return; }   // 停表，回到视口时由 observer 重新启动
                rafId = requestAnimationFrame(frame);
                if (tick++ % 2) return;
                if (!analyser || !data) return;
                analyser.getByteFrequencyData(data);
                drawBars(levelsFrom(data), 1);
            };

            const start = () => {
                setup();
                if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
                if (!running) { running = true; fit(); if (onScreen) frame(); }
            };
            const stop = () => {
                running = false;
                cancelAnimationFrame(rafId);
                rafId = 0;
                if (onScreen) drawBars(idleLevels, 0.75);
            };

            fit();
            drawBars(idleLevels, 0.75);
            window.addEventListener('resize', () => {
                fit();
                if (!running) drawBars(idleLevels, 0.75);
            });
            audio.addEventListener('play', start);
            audio.addEventListener('pause', stop);
            audio.addEventListener('ended', stop);
            audio.addEventListener('seeked', () => { if (!running) drawBars(idleLevels, 0.75); });

            // 纯暗 ↔ 纯白切换后，静态声纹要立刻换成新主题的对比色；播放中由下一帧自然带上新颜色
            window.addEventListener('themechange', () => {
                accentCache = '';
                if (!running && onScreen) drawBars(idleLevels, 0.75);
            });
        },

        // 滚动进度条：读到哪里显示到哪里
        initScrollProgress() {
            const bar = document.getElementById('scrollProgress');
            if (!bar) return;
            const update = () => {
                const h = document.documentElement.scrollHeight - window.innerHeight;
                const p = h > 0 ? (window.scrollY / h) * 100 : 0;
                bar.style.width = p + '%';
            };
            window.addEventListener('scroll', update, { passive: true });
            window.addEventListener('resize', update, { passive: true });
            update();
        },

        // ========== 空间交互引擎 ==========
        initSpatialEngine() {
            const isTouch = window.matchMedia('(pointer: coarse)').matches;
            if (!isTouch) {
                this.initTiltSystem();
                this.initMagneticSystem();
                this.initCursorGlow();
            }
        },

        initTiltSystem() {
            const cards = document.querySelectorAll('.grid-item');
            // 贴边多少像素内把倾斜逐渐收小（纯观感，不参与命中判定）
            const EDGE_FADE = 48;

            cards.forEach(card => {
                // 音乐卡里有播放列表浮层和滚动歌词：整卡 3D 倾斜会让浮层的命中区域
                // 跟着平面偏移，导致鼠标点不到列表项。这张卡只保留高光跟随，不做倾斜。
                const tiltable = !card.classList.contains('music-card');
                const parent = card.parentElement;

                // 用「布局盒子」而不是 getBoundingClientRect()：
                // 后者取的是 3D 变换之后的包围盒，拿它算倾斜角会自己追着自己跑。
                const layoutBox = () => {
                    const p = parent.getBoundingClientRect();
                    return {
                        left: p.left + card.offsetLeft,
                        top: p.top + card.offsetTop,
                        w: card.offsetWidth,
                        h: card.offsetHeight
                    };
                };

                card.addEventListener('mousemove', (e) => {
                    const box = layoutBox();
                    if (!box.w || !box.h) return;
                    const x = Math.min(Math.max(e.clientX - box.left, 0), box.w);
                    const y = Math.min(Math.max(e.clientY - box.top, 0), box.h);

                    card.style.setProperty('--mouse-x', `${(x / box.w) * 100}%`);
                    card.style.setProperty('--mouse-y', `${(y / box.h) * 100}%`);
                    if (!tiltable) return;

                    // 关键：把 transform-origin 放在指针位置。
                    // 绕卡片中心旋转时，指针在左半边，左边缘会往屏幕里缩、从指针底下
                    // 滑走 → mouseleave → 卡片复位 → 指针又回来了，hover 就会反复闪，
                    // 表现就是「偶发鼠标悬浮没感应」。绕指针旋转时，指针那个点在
                    // 变换里是不动点，卡面永远压在指针下面，hover 状态就稳了。
                    card.style.transformOrigin = `${x.toFixed(1)}px ${y.toFixed(1)}px`;

                    const k = Math.min(1, Math.min(x, y, box.w - x, box.h - y) / EDGE_FADE);
                    const rx = ((y - box.h / 2) / (box.h / 2)) * -5 * k;
                    const ry = ((x - box.w / 2) / (box.w / 2)) * 5 * k;
                    card.style.transform =
                        `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) ` +
                        `translateZ(${(6 * k).toFixed(2)}px) scale(${(1 + 0.012 * k).toFixed(4)})`;
                }, { passive: true });

                if (!tiltable) return;
                card.addEventListener('mouseleave', () => {
                    card.style.transform = 'none';
                    card.style.transition = 'transform 0.6s cubic-bezier(0.23, 1, 0.32, 1)';
                    setTimeout(() => {
                        card.style.transition = '';
                        card.style.transformOrigin = '';
                    }, 600);
                });
                card.addEventListener('mouseenter', () => {
                    card.style.transition = 'transform 0.1s ease-out';
                });
            });
        },

        initMagneticSystem() {
            const buttons = document.querySelectorAll('.control-btn, .email, .play-pause-btn, .prev-btn, .next-btn, .playlist-btn');
            buttons.forEach(btn => {
                btn.addEventListener('mousemove', (e) => {
                    const rect = btn.getBoundingClientRect();
                    const x = e.clientX - rect.left - rect.width / 2;
                    const y = e.clientY - rect.top - rect.height / 2;
                    btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px) scale(1.1)`;
                }, { passive: true });
                btn.addEventListener('mouseleave', () => {
                    btn.style.transform = '';
                    btn.style.transition = 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
                    setTimeout(() => { btn.style.transition = ''; }, 500);
                });
                btn.addEventListener('mouseenter', () => {
                    btn.style.transition = 'transform 0.1s ease';
                });
            });
        },

        // 自定义光标：小圆点跟手 + 外圈延迟跟随，悬停可交互元素时放大
        // （2026 获奖站点常见的「双元素光标」，只在有精确指针的设备启用）
        initCursorGlow() {
            // 只有「有鼠标」的设备才启用（触屏设备保持系统光标）
            if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

            const dot = document.createElement('div');
            const ring = document.createElement('div');
            dot.className = 'cursor-dot';
            ring.className = 'cursor-ring';
            document.body.append(dot, ring);

            // 先停在屏幕外，等第一次真实移动再显示，
            // 否则刷新瞬间会在视口正中出现一个孤零零的光标圈。
            let mx = -100, my = -100;
            let rx = mx, ry = my;
            let armed = false;
            let rafId = 0;

            const step = () => {
                rafId = 0;
                const dx = mx - rx, dy = my - ry;
                dot.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
                rx += dx * 0.16;
                ry += dy * 0.16;
                ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
                // 外圈还在追指针就继续下一帧；收敛（<0.2px）后停表。
                // 以前是 requestAnimationFrame 无条件自我续订，鼠标不动也 60fps 常驻，
                // 等于让浏览器永远无法进入空闲状态、GPU 也就没法降频。
                if (Math.abs(mx - rx) > 0.2 || Math.abs(my - ry) > 0.2) {
                    rafId = requestAnimationFrame(step);
                }
            };
            const kick = () => { if (!rafId) rafId = requestAnimationFrame(step); };

            document.addEventListener('mousemove', (e) => {
                mx = e.clientX;
                my = e.clientY;
                if (!armed) {
                    armed = true;
                    rx = mx;
                    ry = my;
                    document.documentElement.classList.add('has-cursor');
                }
                kick();
            }, { passive: true });

            const INTERACTIVE = 'a, button, .playlist-item, .project-link, .hobby-icon-container, input, .control-btn';
            document.addEventListener('mouseover', (e) => {
                if (e.target.closest && e.target.closest(INTERACTIVE)) ring.classList.add('is-active');
            }, { passive: true });
            document.addEventListener('mouseout', (e) => {
                if (e.target.closest && e.target.closest(INTERACTIVE)) ring.classList.remove('is-active');
            }, { passive: true });
        },

        // 项目墙：横向无缝跑马灯（每行克隆一份列表用于循环；只在进入视口时播放）
        initProjectMarquee() {
            const marquee = document.querySelector('.project-marquee');
            if (!marquee || marquee.classList.contains('is-ready')) return;

            marquee.querySelectorAll('.project-marquee-track').forEach(track => {
                const list = track.querySelector('.project-marquee-list');
                if (!list) return;
                const clone = list.cloneNode(true);
                clone.classList.add('is-clone');
                clone.setAttribute('aria-hidden', 'true');
                // 克隆卡片会被动画带到可视区中央，必须仍可用鼠标/触摸点击；
                // 只把它移出 Tab 顺序（读屏也会跳过），避免键盘遇到双份链接。
                clone.querySelectorAll('a, button, [tabindex]').forEach(el => el.setAttribute('tabindex', '-1'));
                track.appendChild(clone);
            });

            marquee.classList.add('is-ready');

            // 触屏 / 减少动态效果时没有自动跑马灯，卡片虽然能横向滑动，但滚动条隐藏后新用户未必看得出来。
            // 仅在“手动横滑模式”且任一行确实溢出时显示文字手势提示；桌面自动滚动或项目为空时不占位。
            const manualQuery = window.matchMedia('(hover: none), (pointer: coarse), (prefers-reduced-motion: reduce)');
            const swipeHint = document.querySelector('.project-swipe-hint');
            const syncSwipeHint = () => {
                const rows = [...marquee.querySelectorAll('.project-marquee-row')];
                const scrollable = manualQuery.matches && rows.some(row => row.scrollWidth - row.clientWidth > 2);
                if (swipeHint) swipeHint.classList.toggle('is-visible', scrollable);
                marquee.classList.toggle('is-manual-scroll', scrollable);
            };
            this._syncProjectSwipeHint = syncSwipeHint;
            syncSwipeHint();
            requestAnimationFrame(syncSwipeHint);
            if ('ResizeObserver' in window) {
                this._projectResizeObserver = new ResizeObserver(syncSwipeHint);
                this._projectResizeObserver.observe(marquee);
            }
            // 旋转屏幕 / 分屏改变卡片宽度时也重新判断；没有 ResizeObserver 的旧浏览器同样能收到。
            window.addEventListener('resize', syncSwipeHint, { passive: true });
            if (manualQuery.addEventListener) manualQuery.addEventListener('change', syncSwipeHint);
            else if (manualQuery.addListener) manualQuery.addListener(syncSwipeHint);

            // 离开视口自动暂停（CSS 里动画默认 paused，进入视口才 running）
            if ('IntersectionObserver' in window) {
                const observer = new IntersectionObserver((entries) => {
                    entries.forEach(entry => marquee.classList.toggle('is-in-view', entry.isIntersecting));
                }, { rootMargin: '80px 0px' });
                observer.observe(marquee);
            } else {
                marquee.classList.add('is-in-view');
            }
        },

        initRipples() {
            // iOS 风格点击涟漪反馈
            const targets = document.querySelectorAll('.control-btn, .play-pause-btn, .prev-btn, .next-btn, .playlist-btn, .project-link, .social-link, .email');
            targets.forEach(el => {
                el.addEventListener('pointerdown', (e) => {
                    const rect = el.getBoundingClientRect();
                    const size = Math.max(rect.width, rect.height) * 0.9;
                    const ripple = document.createElement('span');
                    ripple.className = 'ripple';
                    ripple.style.width = ripple.style.height = size + 'px';
                    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
                    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
                    el.appendChild(ripple);
                    setTimeout(() => ripple.remove(), 600);
                }, { passive: true });
            });
        },

        initEntranceSequence() {
            const items = document.querySelectorAll('.grid-item');
            items.forEach((item, i) => {
                item.classList.add('entrance');
                item.style.animationDelay = `${0.1 + i * 0.1}s`;
            });
            const nameEl = document.querySelector('.name');
            if (nameEl && !nameEl.getAttribute('data-text')) {
                nameEl.setAttribute('data-text', nameEl.textContent);
            }
        },

        initPreloader() {
            const pre = document.getElementById('preloader');
            if (!pre) return;
            const fill = document.getElementById('loaderFill');
            const pct = document.getElementById('loaderPct');
            const DURATION = 1500;
            let done = false;
            const finish = () => {
                if (done) return;
                done = true;
                if (fill) fill.style.width = '100%';
                if (pct) pct.textContent = '100%';
                setTimeout(() => {
                    pre.classList.add('done'); // 左右帷幕分割拉开
                    this.initEntranceAnimations(); // 进场后触发板块 reveal / 文字 split
                    setTimeout(() => { pre.style.display = 'none'; }, 1150);
                }, 300);
            };
            const start = performance.now();
            const tick = (now) => {
                const t = Math.min(1, (now - start) / DURATION);
                // easeOutCubic 缓动
                const eased = 1 - Math.pow(1 - t, 3);
                const val = Math.round(eased * 100);
                if (fill) fill.style.width = val + '%';
                if (pct) pct.textContent = val + '%';
                if (t < 1) requestAnimationFrame(tick);
                else finish();
            };
            requestAnimationFrame(tick);
            // 兜底：即使卡住，最多等 DURATION+1.5s 也完成
            setTimeout(finish, DURATION + 1500);
        },

        // 加载完成后的入场动画：板块滚动 reveal + 名字逐字 split
        initEntranceAnimations() {
            this.initScrollReveal();
            this.initSplitText();
        },

        // 板块滚动入场：进入视口才 reveal，多卡交错（stagger）
        initScrollReveal() {
            const cards = document.querySelectorAll('.grid-item');
            if (!('IntersectionObserver' in window)) {
                cards.forEach(c => { c.classList.add('revealed'); c.classList.add('reveal-done'); });
                return;
            }
            let count = 0;
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const card = entry.target;
                        card.classList.add('revealed');
                        card.style.animationDelay = (count++ * 0.1) + 's';
                        card.addEventListener('animationend', () => card.classList.add('reveal-done'), { once: true });
                        observer.unobserve(card);
                    }
                });
            }, { threshold: 0.12 });
            cards.forEach(card => observer.observe(card));
        },

        // 「示例用户」名字逐字浮现（split-text）
        initSplitText() {
            const nameEl = document.querySelector('.name');
            if (!nameEl) return;
            const text = nameEl.textContent.trim();
            if (!text) return;
            nameEl.innerHTML = '';
            nameEl.removeAttribute('data-text'); // 移除 shimmer 用的 ::after data-text，避免叠加干扰
            [...text].forEach((ch, i) => {
                const span = document.createElement('span');
                span.className = 'char';
                span.textContent = ch === ' ' ? '\u00A0' : ch;
                span.style.transitionDelay = (i * 0.07) + 's';
                nameEl.appendChild(span);
            });
            nameEl.classList.add('split');
            requestAnimationFrame(() => requestAnimationFrame(() => nameEl.classList.add('in')));
        },

        // 全屏导航菜单
        initFullscreenMenu() {
            const menuBtn = document.getElementById('menu-btn');
            const menu = document.getElementById('fullscreenMenu');
            const menuClose = document.getElementById('menuClose');
            if (!menuBtn || !menu || !menuClose) return;
            const open = () => {
                menu.classList.add('open');
                menu.setAttribute('aria-hidden', 'false');
                menuBtn.setAttribute('aria-expanded', 'true');
                document.body.style.overflow = 'hidden';
                // 打开时焦点落在关闭按钮（无障碍），等一帧确保菜单已显示
                requestAnimationFrame(() => { try { menuClose.focus(); } catch (e) { /* ignore */ } });
            };
            const close = () => {
                menu.classList.remove('open');
                menu.setAttribute('aria-hidden', 'true');
                menuBtn.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
                menuBtn.focus();
            };
            menuBtn.addEventListener('click', open);
            menuClose.addEventListener('click', close);
            // Esc 键关闭
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && menu.classList.contains('open')) close();
            });
            menu.querySelectorAll('[data-menu-item]').forEach(a => {
                a.addEventListener('click', (e) => {
                    e.preventDefault();
                    const id = (a.getAttribute('href') || '').slice(1);
                    close();
                    const target = document.getElementById(id);
                    if (target) setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 320);
                });
            });
            const bg = menu.querySelector('.menu-bg');
            if (bg) bg.addEventListener('click', close);
        },

        initScrollIndicator() {
            const indicator = document.getElementById('scrollIndicator');
            if (!indicator) return;
            const onScroll = () => {
                indicator.classList.toggle('is-hidden', window.scrollY > 40);
            };
            window.addEventListener('scroll', onScroll, { passive: true });
            onScroll();
        },

        initDynamicControls() {
            // 工具钮已并入顶栏，滚动态统一由 initTopNav 处理，这里不再缩放
        },

        initSharing() {
            const shareBtn = document.getElementById('share-btn');
            if (!shareBtn) return;
            // 分享到 X（Twitter）：只保留 X，点按钮打开分享窗口
            shareBtn.addEventListener('click', () => {
                const url = encodeURIComponent(window.location.href);
                const text = encodeURIComponent(document.title);
                window.open(
                    `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
                    '_blank', 'noopener,width=650,height=520'
                );
            });
        },

        // 更新日志：内容单独放在 updates.json，发版时只改数据文件，不必动页面与脚本。
        initUpdatesLog() {
            const dialog = document.getElementById('updatesDialog');
            const trigger = document.getElementById('updatesBtn');
            const closeBtn = document.getElementById('updatesClose');
            const body = document.getElementById('updatesBody');
            if (!dialog || !trigger || !body) return;
            let loading = false;

            const render = async () => {
                body.innerHTML = '<p class="updates-loading">正在读取更新日志…</p>';
                try {
                    const res = await this.fetchWithTimeout(`updates.json?t=${Date.now()}`, 7000);
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    const data = await res.json();
                    const entries = Array.isArray(data.entries) ? data.entries : [];
                    if (!entries.length) throw new Error('empty changelog');
                    body.innerHTML = entries.map(entry => {
                        const date = this.escapeHtml(String(entry.date || ''));
                        const prettyDate = date.replace(/-/g, '.');
                        const version = entry.version
                            ? `<span class="update-version">${this.escapeHtml(String(entry.version))}</span>` : '';
                        const items = (Array.isArray(entry.items) ? entry.items : [])
                            .map(item => `<li>${this.escapeHtml(String(item))}</li>`).join('');
                        return `<article class="update-entry">` +
                            `<div class="update-meta"><time datetime="${date}">${prettyDate}</time>${version}</div>` +
                            `<h3 class="update-title">${this.escapeHtml(String(entry.title || ''))}</h3>` +
                            `<ul class="update-items">${items}</ul></article>`;
                    }).join('');
                } catch (err) {
                    console.warn('[更新日志] 加载失败:', err);
                    body.innerHTML = '<p class="updates-loading">更新日志暂时无法读取，请稍后再试。</p>';
                }
            };

            const handleClosed = () => {
                document.documentElement.classList.remove('dialog-open');
                try { trigger.focus({ preventScroll: true }); } catch (e) { trigger.focus(); }
            };
            trigger.addEventListener('click', () => {
                if (typeof dialog.showModal === 'function') {
                    if (!dialog.open) dialog.showModal();
                } else {
                    dialog.setAttribute('open', '');
                }
                // 原生 dialog 在 top layer，自定义光标的小圆点仍在普通层会被遮住；
                // 打开期间切回系统原生鼠标指针并隐藏自定义光标层，按钮才方便点。
                document.documentElement.classList.add('dialog-open');
                if (!loading) {
                    loading = true;
                    render().finally(() => { loading = false; });
                }
            });
            if (closeBtn) closeBtn.addEventListener('click', () => {
                if (typeof dialog.close === 'function') dialog.close();
                else { dialog.removeAttribute('open'); handleClosed(); }
            });
            dialog.addEventListener('click', (e) => {
                if (e.target !== dialog) return;
                if (typeof dialog.close === 'function') dialog.close();
                else { dialog.removeAttribute('open'); handleClosed(); }
            });
            dialog.addEventListener('close', handleClosed);
        },

        initTheme() {
            this.themeToggle = document.getElementById('theme-toggle');
            this.themeToggle.addEventListener('click', () => {
                const current = document.documentElement.getAttribute('data-theme');
                this.applyTheme(current === 'light' ? 'dark' : 'light', true);
            });
            let saved = null;
            try { saved = localStorage.getItem('theme'); } catch (e) { /* ignore */ }
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            // 纯暗 / 纯白两套主题在所有视口都可用，并记住用户的选择；不再按屏幕宽度强制暗色
            this.applyTheme(saved === 'light' || saved === 'dark' ? saved : (prefersDark ? 'dark' : 'light'));
        },

        applyTheme(theme, animate = false) {
            const commit = () => {
                document.documentElement.setAttribute('data-theme', theme);
                try { localStorage.setItem('theme', theme); } catch (e) { /* ignore */ }
                this.themeToggle.innerHTML = `<i class="fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'}"></i>`;
                const meta = document.getElementById('theme-color-meta');
                if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#000000');
                // 频谱画布用 JS 缓过主题色，主题变化时通知它清缓存重绘
                window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
            };

            const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            if (!animate || reduce || typeof document.startViewTransition !== 'function') {
                commit();
                return;
            }

            // View Transition：从按钮位置扩散的圆形揭示，替代整页硬切
            const rect = this.themeToggle.getBoundingClientRect();
            const x = rect.left + rect.width / 2;
            const y = rect.top + rect.height / 2;
            const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
            const root = document.documentElement;
            root.style.setProperty('--vt-x', `${x}px`);
            root.style.setProperty('--vt-y', `${y}px`);
            root.style.setProperty('--vt-r', `${radius}px`);
            document.startViewTransition(commit);
        },

        initLanguage() {
            this.translations = {
                zh: { name: "示例用户", contact: "联系方式", email: "example@example.com", socialTitle: "社交联系方式", updates: "更新日志", updatesTitle: "最近更新", footer: "当回忆失去了情感，便成了记忆", morning: "早上好", noon: "中午好", evening: "晚上好", from: "你好, 来自 {country} 的朋友", unknown: "你好, 陌生人", visitorFallback: "你好，朋友", weatherPrefix: "当前天气", weatherError: "天气加载失败", weatherFallback: "天气暂时没取到", apiKeyError: "API密钥配置错误", linkCopied: "链接已复制！", hobbyTitle: "爱好", hobbyMusic: "听音乐", loading: "加载中...", musicLoadError: "音乐加载失败", projectSwipeHint: "左右滑动查看更多", projectTitle: "我的项目",  },
                'zh-TW': { name: "示例用户", contact: "聯絡方式", email: "example@example.com", socialTitle: "社交聯絡方式", updates: "更新日誌", updatesTitle: "最近更新", footer: "當回憶失去了情感，便成了記憶", morning: "早上好", noon: "中午好", evening: "晚上好", from: "你好, 來自 {country} 的朋友", unknown: "你好, 陌生人", visitorFallback: "你好，朋友", weatherPrefix: "當前天氣", weatherError: "天氣載入失敗", weatherFallback: "天氣暫時沒取到", apiKeyError: "API金鑰配置錯誤", linkCopied: "連結已複製！", hobbyTitle: "愛好", hobbyMusic: "聽音樂", loading: "載入中...", musicLoadError: "音樂載入失敗", projectSwipeHint: "左右滑動看更多", projectTitle: "我的專案",  },
                ja: { name: "示例用户", contact: "連絡先", email: "example@example.com", socialTitle: "ソーシャル連絡先", updates: "更新履歴", updatesTitle: "最近の更新", footer: "思い出が感情を失うと、記憶になる", morning: "おはよう", noon: "こんにちは", evening: "こんばんは", from: "{country} からの訪問者様、こんにちは", unknown: "こんにちは、見知らぬ方", visitorFallback: "こんにちは、ようこそ", weatherPrefix: "現在の天気", weatherError: "天気の読み込みに失敗しました", weatherFallback: "天気を取得できません", apiKeyError: "APIキーの設定エラー", linkCopied: "リンクがコピーされました！", hobbyTitle: "趣味", hobbyMusic: "音楽鑑賞", loading: "読み込み中...", musicLoadError: "音楽の読み込みに失敗しました", projectSwipeHint: "左右にスワイプ", projectTitle: "私のプロジェクト",  },
                en: { name: "Example User", contact: "Contact", email: "example@example.com", socialTitle: "Social Links", updates: "Changelog", updatesTitle: "Latest updates", footer: "When memories lose emotion, they become memory", morning: "Good morning", noon: "Good afternoon", evening: "Good evening", from: "Hello, friend from {country}", unknown: "Hello, stranger", visitorFallback: "Hello, friend", weatherPrefix: "Current weather", weatherError: "Failed to load weather", weatherFallback: "Weather unavailable", apiKeyError: "API key configuration error", linkCopied: "Link copied!", hobbyTitle: "Hobby", hobbyMusic: "Listening to Music", loading: "Loading...", musicLoadError: "Music load failed", projectSwipeHint: "Swipe for more", projectTitle: "My Projects",  }
            };
            this.currentLang = "zh";
            this.visitorCountry = null;
            this.weatherData = null;
            this.langBtn = document.getElementById("langBtn");
            this.langMenu = document.getElementById("langMenu");

            const savedLang = localStorage.getItem("selectedLang");
            const browserLang = navigator.language;
            let defaultLang = "zh";
            if (browserLang.startsWith("en")) defaultLang = "en";
            else if (browserLang.startsWith("ja")) defaultLang = "ja";
            else if (browserLang === "zh-TW" || browserLang === "zh-HK") defaultLang = "zh-TW";

            this.applyLanguage(savedLang || defaultLang);
            this.fetchGeoData();
            setInterval(() => this.updateTimeGreeting(), 1000);

            this.langBtn.addEventListener("click", (e) => {
                e.stopPropagation();
                const open = this.langMenu.style.display !== "block";
                this.langMenu.style.display = open ? "block" : "none";
                this.langBtn.setAttribute('aria-expanded', String(open));
            });

            document.querySelectorAll("#langMenu button").forEach(btn => {
                btn.addEventListener("click", () => {
                    this.applyLanguage(btn.dataset.lang);
                    this.langMenu.style.display = "none";
                });
            });

            document.addEventListener("click", (e) => {
                if (!this.langBtn.contains(e.target) && !this.langMenu.contains(e.target)) {
                    this.langMenu.style.display = "none";
                    this.langBtn.setAttribute('aria-expanded', 'false');
                }
            });
        },

        updateTimeGreeting() {
            const timeEl = document.getElementById("timeGreeting");
            if (!timeEl) return;
            const opt = { timeZone: 'Asia/Shanghai', hour: 'numeric', minute: '2-digit', second: '2-digit', hour12: false };
            const str = new Intl.DateTimeFormat('zh-CN', opt).format(new Date());
            const [hh, mm, ss] = str.split(':');
            const h = parseInt(hh, 10);
            let greet;
            if (h >= 5 && h < 12) greet = this.translations[this.currentLang].morning;
            else if (h >= 12 && h < 18) greet = this.translations[this.currentLang].noon;
            else greet = this.translations[this.currentLang].evening;

            // 天气修饰（多语言）：emoji + 天气描述，按当前语言
            let weatherSuffix = '';
            const wd = this.weatherData;
            if (wd && !wd.error && wd.weatherCode != null) {
                weatherSuffix = `${this.weatherEmoji(wd.weatherCode, wd.isDay)} ${this.weatherDesc(wd.weatherCode, this.currentLang)}，`;
            } else {
                weatherSuffix = '🌿 ';
            }

            // 静态部分（图标/问候/天气）不变时，每秒只更新时间数字，避免重建整块 DOM
            const staticKey = `${this.currentLang}|${weatherSuffix}|${greet}`;
            if (this._greetingKey === staticKey) {
                const clockEl = document.getElementById('timeClock');
                if (clockEl) {
                    clockEl.textContent = `${hh.padStart(2, '0')}:${mm}:${ss}`;
                    return;
                }
            }
            this._greetingKey = staticKey;
            timeEl.innerHTML = `<i class="fa-solid fa-clock"></i> ${weatherSuffix}${greet} <span id="timeClock">${hh.padStart(2, '0')}:${mm}:${ss}</span>`;
        },

        applyLanguage(lang) {
            const dict = this.translations[lang];
            if (!dict) return;
            const first = !this._langReady;
            const previous = this.currentLang;
            const changed = lang !== previous;
            this._langReady = true;
            this.currentLang = lang;
            localStorage.setItem("selectedLang", lang);
            document.documentElement.lang = lang;
            // 选中语言后菜单已收起，aria-expanded 要同步复位，读屏才不会仍以为菜单展开。
            if (this.langBtn) this.langBtn.setAttribute("aria-expanded", "false");
            if (this.langMenu) this.langMenu.style.display = "none";

            // 语言菜单里标出当前项，键盘/读屏也能读到 aria-current。
            document.querySelectorAll("#langMenu button").forEach(btn => {
                const active = btn.dataset.lang === lang;
                btn.classList.toggle("is-current", active);
                btn.setAttribute("aria-current", active ? "true" : "false");
            });

            const els = [...document.querySelectorAll("[data-key]")];
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (this._langTimers) this._langTimers.forEach(clearTimeout);
            this._langTimers = [];
            const resetEls = () => els.forEach(el => {
                el.classList.remove("lang-exit", "lang-enter");
                el.style.removeProperty("--lang-i");
            });

            // 首次进入、重复选择当前语言、或系统开启“减少动态效果”时立即切换。
            if (first || !changed || reduce) {
                els.forEach(el => {
                    const key = el.getAttribute("data-key");
                    if (dict[key] !== undefined) this.setTranslatedText(el, dict[key]);
                });
                resetEls();
                if (this.weatherData || this.visitorCountry) {
                    this.updateWeatherInfo();
                    this.updateIpGreeting();
                }
                return;
            }

            // 四语切换动效：按菜单从上到下的顺序决定“翻页”方向。
            // 旧文字先沿反方向淡出、轻微模糊；随后新文字从另一侧错峰滑入。
            const order = ["zh", "zh-TW", "ja", "en"];
            const fromIdx = order.indexOf(previous);
            const toIdx = order.indexOf(lang);
            const dir = toIdx >= fromIdx ? 1 : -1;
            document.documentElement.style.setProperty("--lang-dir", String(dir));

            resetEls();
            void document.documentElement.offsetWidth; // 先落回静止态，再触发退出过渡
            let visibleIndex = 0;
            els.forEach(el => {
                const r = el.getBoundingClientRect();
                const onScreen = r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight;
                if (onScreen) el.style.setProperty("--lang-i", String(Math.min(visibleIndex++, 10)));
                el.classList.add("lang-exit");
            });

            // 顶栏语言图标顺手转一圈，给这次切换一个明确但克制的反馈。
            if (this.langBtn) {
                this.langBtn.classList.remove("is-switching");
                void this.langBtn.offsetWidth;
                this.langBtn.classList.add("is-switching");
                this._langTimers.push(setTimeout(() => this.langBtn.classList.remove("is-switching"), 620));
            }

            this._langTimers.push(setTimeout(() => {
                els.forEach(el => {
                    const key = el.getAttribute("data-key");
                    if (dict[key] !== undefined) this.setTranslatedText(el, dict[key]);
                });
                // 退出过渡已结束：撤掉离场态，让新文字从另一侧错峰入场。
                els.forEach(el => el.classList.remove("lang-exit"));
                void document.documentElement.offsetWidth;
                els.forEach(el => el.classList.add("lang-enter"));
                this._langTimers.push(setTimeout(resetEls, 860));
            }, 200));

            if (this.weatherData || this.visitorCountry) {
                this.updateWeatherInfo();
                this.updateIpGreeting();
            }
        },

        setTranslatedText(el, value) {
            el.textContent = value;
            if (el.classList.contains("name")) el.setAttribute("data-text", value);
        },

        fetchWithTimeout(url, ms = 8000) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), ms);
            return fetch(url, { signal: controller.signal }).finally(() => clearTimeout(timer));
        },

        // WMO 天气代码 → 中文描述（免 key 接口用）
        // WMO 天气码 → 多语言描述（中/繁/日/英）
        weatherDesc(code, lang) {
            const c = code == null ? -1 : code;
            const maps = {
                zh: { sunny: '晴', few: '少云', cloudy: '多云', overcast: '阴', fog: '雾', drizzle: '毛毛雨', rain: '雨', snow: '雪', showers: '阵雨', thunder: '雷雨' },
                'zh-TW': { sunny: '晴', few: '少雲', cloudy: '多雲', overcast: '陰', fog: '霧', drizzle: '毛毛雨', rain: '雨', snow: '雪', showers: '陣雨', thunder: '雷雨' },
                ja: { sunny: '晴れ', few: '晴れ時々曇り', cloudy: '曇り', overcast: '曇り', fog: '霧', drizzle: '霧雨', rain: '雨', snow: '雪', showers: 'にわか雨', thunder: '雷雨' },
                en: { sunny: 'Clear', few: 'Mostly clear', cloudy: 'Partly cloudy', overcast: 'Overcast', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', showers: 'Showers', thunder: 'Thunderstorm' }
            };
            let k;
            if (c === 0) k = 'sunny';
            else if (c === 1) k = 'few';
            else if (c === 2) k = 'cloudy';
            else if (c === 3) k = 'overcast';
            else if (c === 45 || c === 48) k = 'fog';
            else if (c >= 51 && c <= 57) k = 'drizzle';
            else if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) k = 'rain';
            else if ((c >= 71 && c <= 77) || c === 85 || c === 86) k = 'snow';
            else if (c >= 95 && c <= 99) k = 'thunder';
            else k = 'cloudy';
            const m = maps[lang] || maps.zh;
            return m[k];
        },

        // WMO 天气代码 → emoji 图标
        weatherEmoji(code, isDay) {
            const c = code == null ? -1 : code;
            if (c === 0) return isDay ? '☀️' : '🌙';
            if (c <= 2) return '⛅';
            if (c === 3) return '☁️';
            if (c === 45 || c === 48) return '🌫️';
            if (c >= 51 && c <= 57) return '🌦️';
            if (c >= 61 && c <= 67) return '🌧️';
            if (c >= 71 && c <= 77) return '❄️';
            if (c >= 80 && c <= 86) return '🌧️';
            if (c >= 95 && c <= 99) return '⛈️';
            return '🌡️';
        },

        async fetchGeoData() {
            // 方法 B：免 key 方案（防止 API key 泄露）。
            // 先用 ipwho.is 做 IP 定位拿经纬度（免 key），再用 Open-Meteo 拿天气（免 key）。
            let lat = null, lon = null;
            try {
                const geo = await this.fetchWithTimeout('https://ipwho.is/', 5000);
                const d = await geo.json();
                if (d && d.success) {
                    this.visitorCountry = d.country || null;
                    lat = d.latitude;
                    lon = d.longitude;
                }
            } catch (e) { /* 定位失败则降级 */ }

            if (lat !== null && lon !== null) {
                try {
                    const w = await this.fetchWithTimeout(
                        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,is_day&timezone=auto`,
                        6000
                    );
                    const wd = await w.json();
                    const cur = wd && wd.current;
                    this.weatherData = cur
                        ? { temp: cur.temperature_2m, weatherCode: cur.weather_code, isDay: cur.is_day === 1 }
                        : { error: true };
                } catch (e) {
                    this.weatherData = { error: true };
                }
            } else {
                this.weatherData = { error: true };
            }
            this.updateWeatherInfo();
            this.updateIpGreeting();
        },

        updateWeatherInfo() {
            const el = document.getElementById("weatherInfo");
            if (!el) return;
            const dict = this.translations[this.currentLang];
            if (this.weatherData === null) return;
            if (this.weatherData.error) {
                // 取不到天气也保留这一行：整行收起会让 stats 卡塌成一行，
                // 首屏右侧的高度跟着抖。改成一句弱化的静态兜底。
                el.style.display = '';
                el.classList.add('is-fallback');
                el.innerHTML = `<i class="fa-solid fa-cloud"></i> ${dict.weatherFallback}`;
                return;
            }
            el.style.display = '';
            el.classList.remove('is-fallback');
            const w = this.weatherData;
            const icon = this.weatherEmoji(w.weatherCode, w.isDay);
            const desc = this.weatherDesc(w.weatherCode, this.currentLang);
            el.innerHTML = `<span style="margin-right:8px">${icon}</span> ${dict.weatherPrefix}: ${desc}, ${Math.round(w.temp)}°C`;
        },

        updateIpGreeting() {
            const el = document.getElementById("ipGreeting");
            if (!el) return;
            const dict = this.translations[this.currentLang];
            if (this.visitorCountry === null && !this.weatherData?.error && !this.weatherData) return;
            // 定位不到也保留这一行，用一句弱化的招呼兜底，卡片高度才不会跟着变
            if (!this.visitorCountry) {
                el.style.display = '';
                el.classList.add('is-fallback');
                el.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${dict.visitorFallback}`;
                return;
            }
            el.style.display = '';
            el.classList.remove('is-fallback');
            const text = dict.from.replace("{country}", this.visitorCountry);
            el.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${text}`;
        },

        // ========== 音乐播放器核心 ==========
        // ========== FLAC 元数据（内嵌封面 + 歌词） ==========
        // 手写解析器，零依赖。FLAC 容器：'fLaC' 头 + 元数据块链；
        // 块头 = 1 字节(bit7 最后块标记 + 低7位类型) + 3 字节大端长度。
        // 类型 4 = VORBIS_COMMENT（含 LYRICS 字段），类型 6 = PICTURE（封面图）。
        parseFlacMeta(buffer) {
            const view = new DataView(buffer);
            if (view.byteLength < 4 || view.getUint32(0, false) !== 0x664C6143) return null;
            let off = 4;
            const meta = { lyrics: null, picture: null, incomplete: false };
            while (off + 4 <= view.byteLength) {
                const h = view.getUint8(off);
                const isLast = (h & 0x80) !== 0;
                const type = h & 0x7F;
                const len = (view.getUint8(off + 1) << 16) | (view.getUint8(off + 2) << 8) | view.getUint8(off + 3);
                off += 4;
                if (off + len > view.byteLength) { meta.incomplete = true; break; }
                const block = new Uint8Array(buffer, off, len);
                const dv = new DataView(buffer, off, len);
                if (type === 4) { // VORBIS_COMMENT（注意：内部字段为小端序，与块头的大端不同）
                    let p = 0;
                    const vendorLen = dv.getUint32(p, true); p += 4 + vendorLen;
                    if (p + 4 > len) { meta.incomplete = true; break; }
                    const count = dv.getUint32(p, true); p += 4;
                    for (let i = 0; i < count && p + 4 <= len; i++) {
                        const kLen = dv.getUint32(p, true); p += 4;
                        if (p + kLen > len) break;
                        const kv = new TextDecoder('utf-8').decode(block.subarray(p, p + kLen));
                        p += kLen;
                        const eq = kv.indexOf('=');
                        if (eq > 0 && kv.slice(0, eq).toUpperCase() === 'LYRICS') meta.lyrics = kv.slice(eq + 1);
                    }
                } else if (type === 6) { // PICTURE（与 ID3v2 APIC 同格式，字段为大端，与 VORBIS_COMMENT 的小端不同！）
                    let p = 0;
                    p += 4; // picture type
                    const mimeLen = dv.getUint32(p); p += 4;
                    if (p + mimeLen > len) { meta.incomplete = true; break; }
                    const mime = new TextDecoder('utf-8').decode(block.subarray(p, p + mimeLen));
                    p += mimeLen;
                    const descLen = dv.getUint32(p); p += 4;
                    p += descLen + 16; // 描述 + 宽高深(12) + 颜色数(4)
                    const dataLen = dv.getUint32(p); p += 4;
                    if (p + dataLen <= len) {
                        meta.picture = { mime, data: block.slice(p, p + dataLen) };
                    } else { meta.incomplete = true; }
                }
                off += len;
                if (isLast) break;
            }
            return meta;
        },

        // MP3 元数据：ID3v2 标签（USLT 歌词帧 + APIC 封面帧 + TXXX 兜底）。
        // 支持 ID3v2.3 / v2.4（帧大小编码不同）。
        parseId3v2(buffer) {
            const u8 = new Uint8Array(buffer);
            if (u8.length < 10 || u8[0] !== 0x49 || u8[1] !== 0x44 || u8[2] !== 0x33) return null; // 'ID3'
            const ver = u8[3];
            const flags = u8[5];
            const tagSize = ((u8[6] & 0x7F) << 21) | ((u8[7] & 0x7F) << 14) | ((u8[8] & 0x7F) << 7) | (u8[9] & 0x7F);
            const meta = { lyrics: null, picture: null, incomplete: false };
            let off = 10;
            // v2.4 扩展头
            if (ver === 4 && (flags & 0x40)) {
                if (off + 4 > u8.length) { meta.incomplete = true; return meta; }
                const extSize = ((u8[off] & 0x7F) << 21) | ((u8[off + 1] & 0x7F) << 14) | ((u8[off + 2] & 0x7F) << 7) | (u8[off + 3] & 0x7F);
                off += 4 + extSize;
            }
            const end = Math.min(10 + tagSize, u8.length);
            while (off + 10 <= end) {
                const id = String.fromCharCode(u8[off], u8[off + 1], u8[off + 2], u8[off + 3]);
                if (id.charCodeAt(0) === 0) break;
                let frameSize;
                if (ver === 4) {
                    frameSize = ((u8[off + 4] & 0x7F) << 21) | ((u8[off + 5] & 0x7F) << 14) | ((u8[off + 6] & 0x7F) << 7) | (u8[off + 7] & 0x7F);
                } else {
                    frameSize = (u8[off + 4] << 24) | (u8[off + 5] << 16) | (u8[off + 6] << 8) | u8[off + 7];
                }
                off += 10;
                if (frameSize <= 0 || off + frameSize > end) break;
                const frameEnd = off + frameSize;
                if (id === 'USLT') {
                    // 编码(1) + 语言(3) + 内容描述 + 分隔符 + 歌词文本
                    const enc = u8[off];
                    const sep = this.findId3Sep(u8, off + 4, frameEnd, enc);
                    if (sep >= 0) {
                        const text = this.decodeId3Text(u8, sep + this.id3SepLen(enc), frameEnd, enc);
                        if (text && text.trim()) meta.lyrics = text;
                    }
                } else if (id === 'TXXX') {
                    // 编码(1) + 描述 + 分隔符 + 值。
                    // ffmpeg 常把歌词写成 TXXX:USLT 或 TXXX:LYRICS，需兼容
                    const enc = u8[off];
                    const sep = this.findId3Sep(u8, off + 1, frameEnd, enc);
                    if (sep >= 0) {
                        const key = this.decodeId3Text(u8, off + 1, sep, enc) || '';
                        const val = this.decodeId3Text(u8, sep + this.id3SepLen(enc), frameEnd, enc) || '';
                        if (/lyric|uslt|sylt/i.test(key) && val.trim()) meta.lyrics = val;
                    }
                } else if (id === 'APIC') {
                    // 编码(1) + MIME(至\0) + 图片类型(1) + 描述(至分隔符) + 图片数据
                    const enc = u8[off];
                    let p = off + 1;
                    let mimeEnd = p;
                    while (mimeEnd < frameEnd && u8[mimeEnd] !== 0) mimeEnd++;
                    if (mimeEnd >= frameEnd) { off = frameEnd; continue; }
                    const mime = new TextDecoder('latin1').decode(u8.subarray(p, mimeEnd));
                    p = mimeEnd + 2; // \0 + picture type
                    const sep = this.findId3Sep(u8, p, frameEnd, enc);
                    if (sep >= 0) {
                        p = sep + this.id3SepLen(enc);
                        if (p < frameEnd) meta.picture = { mime, data: u8.slice(p, frameEnd) };
                    }
                }
                off = frameEnd;
            }
            return meta;
        },

        // ID3v2 文本字段分隔符长度（UTF-16 为 2 字节 \0\0，其余 1 字节）
        id3SepLen(enc) {
            return (enc === 1 || enc === 2) ? 2 : 1;
        },

        // 查找 ID3v2 字符串字段的分隔符位置（UTF-16 需对齐双字节）
        findId3Sep(u8, start, end, enc) {
            const sepLen = this.id3SepLen(enc);
            // UTF-16 必须按 code unit 对齐查找：ASCII 字符高字节本身是 0，
            // 逐字节扫描会把「T\0」里的 0 误当成结束符，导致 TXXX:USLT 只读到半截。
            const step = sepLen === 2 ? 2 : 1;
            for (let i = start; i + sepLen <= end; i += step) {
                let ok = true;
                for (let j = 0; j < sepLen; j++) if (u8[i + j] !== 0) { ok = false; break; }
                if (ok) return i;
            }
            return -1;
        },

        // ID3v2 文本解码：0=Latin1, 1=UTF-16(BOM), 2=UTF-16BE, 3=UTF-8
        decodeId3Text(u8, start, end, enc) {
            if (start >= end) return '';
            const sub = u8.subarray(start, end);
            try {
                if (enc === 3) return new TextDecoder('utf-8').decode(sub);
                if (enc === 1) {
                    if (sub.length >= 2 && sub[0] === 0xFE && sub[1] === 0xFF) return new TextDecoder('utf-16be').decode(sub.subarray(2));
                    return new TextDecoder('utf-16le').decode(sub.subarray(sub[0] === 0xFF && sub[1] === 0xFE ? 2 : 0));
                }
                if (enc === 2) return new TextDecoder('utf-16be').decode(sub);
                return new TextDecoder('latin1').decode(sub);
            } catch (e) {
                return '';
            }
        },

        // 自动识别音频格式：FLAC('fLaC') 或 MP3('ID3')，返回统一结构 {lyrics, picture, incomplete}
        parseAudioMeta(buffer) {
            const u8 = new Uint8Array(buffer);
            if (u8.length >= 4 && u8[0] === 0x66 && u8[1] === 0x4C && u8[2] === 0x61 && u8[3] === 0x43) return this.parseFlacMeta(buffer);
            if (u8.length >= 3 && u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33) return this.parseId3v2(buffer);
            return null;
        },

        async fetchFlacMeta(src) {
            const read = async (end) => {
                const res = await fetch(src, { headers: { Range: `bytes=0-${end - 1}` } });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                return res.arrayBuffer();
            };
            // 先拉前 2MB（FLAC 元数据块 / MP3 ID3v2 标签都在文件头，通常足够）
            let buf = await read(2 * 1024 * 1024);
            let meta = this.parseAudioMeta(buf);
            // 封面块若超出已拉范围，补拉 8MB 重解析
            if (meta && meta.incomplete) {
                buf = await read(8 * 1024 * 1024);
                meta = this.parseAudioMeta(buf);
            }
            return meta;
        },

        // LRC 歌词解析：[mm:ss.xx] 时间戳行，支持一行多时间戳
        parseLrc(text) {
            const lines = [];
            const re = /\[(\d{1,2}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
            for (const raw of String(text || '').split(/\r?\n/)) {
                const times = [];
                re.lastIndex = 0;
                let m;
                while ((m = re.exec(raw)) !== null) {
                    const min = +m[1], sec = +m[2];
                    const frac = m[3] ? +m[3].padEnd(3, '0') : 0;
                    times.push(min * 60 + sec + frac / 1000);
                }
                if (times.length) {
                    // 有的 ID3 UTF-16 标签结尾带 NUL 终止符，必须先清掉，
                    // 否则会多出一句只有不可见字符的“歌词”。
                    const content = raw.replace(re, '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim();
                    if (content) times.forEach(t => lines.push({ time: t, text: content }));
                }
            }
            lines.sort((a, b) => a.time - b.time);
            return lines;
        },

        // LRC 元数据行判断（作词/作曲/编曲/制作人/歌手-歌名标题等，非歌词正文）
        isMetaLyricLine(text) {
            const t = String(text || '').trim();
            if (/^(作词|作曲|编曲|制作人|制作|监制|混音|录音|母带|后期|和声|配唱|出品|发行|企划|统筹|文案|封面|OP|SP|原曲|原唱|改编|词|曲|编)\s*[:：]/.test(t)) return true;
            // 通用兜底：短前缀 + 冒号（音乐总监：…、贝斯：…、爱尔兰风笛：… 这类制作名单），
            // 中文歌词里几乎不会出现「：」，加上前缀限长可避免误伤。
            if (/^[^\s：:，。！？,.!?]{1,6}\s*[:：]\s*\S/.test(t)) return true;
            // 英文制作名单：乐手 / 编程 / 和声 / 出版等角色后带冒号。
            // 只在冒号前是明确的制作角色时才过滤，避免误伤正文里带冒号的英文歌词。
            if (/^(?:programming|programmer|producer|produced|arranger|arranged|composer|lyricist|lyrics?|words?|music|vocals?|lead vocals?|background vocals?|backing vocals?|guitars?|acoustic guitar|electric guitar|bass|drums?|keyboards?|piano|strings|publisher|publishing|label|copyright|recorded|recording|engineer|engineered|mixed|mixing|mastered|mastering|a&r|management|special thanks|thanks to|op|sp)\b[^:：]{0,60}[:：]\s*\S/i.test(t)) return true;
            // 歌手-歌名 形式的标题行（无冒号、较短、含连字符）
            if (t.length < 40 && /^[\u4e00-\u9fa5A-Za-z0-9]+(\s*[-–—]\s*)[\u4e00-\u9fa5A-Za-z0-9\s()（）、·]+$/.test(t)) return true;
            return false;
        },

        escapeHtml(s) {
            return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        },

        // 单句歌词占位：前奏、歌词加载中、无歌词 / 读取失败时都复用同一个位置，避免布局抖动。
        setNowLyricPlaceholder(text) {
            const box = document.getElementById('now-lyric');
            const line = document.getElementById('now-lyric-line');
            const base = document.getElementById('now-lyric-text');
            const hit = document.getElementById('now-lyric-hit');
            if (!box || !base) return;
            box.classList.add('is-placeholder');
            if (line) line.classList.remove('is-entering');
            base.textContent = text;
            if (hit) {
                hit.textContent = '';
                hit.style.clipPath = 'inset(0 100% 0 0)';
            }
            this._activeHit = null;
            this._lastClip = null;
        },

        // 加载封面 + 歌词（内存缓存 + HTTP 不可变缓存，切歌 / 重访不重复下载）
        loadTrackMeta(index) {
            const track = this.playlist[index];
            const coverEl = document.getElementById('track-cover');
            const box = document.getElementById('now-lyric');
            if (!coverEl || !box) return;

            coverEl.removeAttribute('src');
            coverEl.style.display = '';
            this._coverToken = (this._coverToken || 0) + 1; // 使旧封面的异步加载失效
            this.currentLyrics = [];
            this._lyricIdx = null;
            this._activeHit = null;
            this._lastClip = null;
            this.setNowLyricPlaceholder('歌词加载中...');

            if (this.metaCache && this.metaCache[index]) {
                this.renderTrackMeta(index, this.metaCache[index]);
                return;
            }
            // 优先读预生成的小体积 JSON（歌词 + 256px 封面路径），首屏不再为读标签下载音频字节；
            // 没有 sidecar 或网络异常时，自动回退到原先的手写 FLAC / ID3 内嵌标签解析。
            const metaRequest = track.meta
                ? this.fetchWithTimeout(track.meta, 6000).then(res => {
                    if (!res.ok) throw new Error('HTTP ' + res.status);
                    return res.json();
                }).catch(err => {
                    console.warn('[歌词/封面] sidecar 读取失败，回退内嵌标签:', err);
                    return this.fetchFlacMeta(track.src);
                })
                : this.fetchFlacMeta(track.src);
            metaRequest.then(meta => {
                this.metaCache = this.metaCache || {};
                this.metaCache[index] = meta;
                // 异步返回时用户可能已切到别的歌：只缓存，不拿旧结果覆盖当前界面。
                if (index !== this.currentTrackIndex) return;
                this.renderTrackMeta(index, meta);
            }).catch(err => {
                console.warn('[封面/歌词] 加载失败:', err);
                if (index !== this.currentTrackIndex) return;
                this.setNowLyricPlaceholder(location.protocol === 'file:'
                    ? '封面/歌词加载失败：file:// 预览不支持，请用本地 http 服务打开'
                    : '未读到封面/歌词：音频文件缺失，或文件里没有写入封面与歌词标签');
            });
        },

        renderTrackMeta(index, meta) {
            const coverEl = document.getElementById('track-cover');
            const box = document.getElementById('now-lyric');
            if (!coverEl || !box) return;

            if (meta && meta.cover) {
                // 首选：预生成的 256px 封面（仅十几 KB），无需解包音频里的 1 MB+ 大图
                coverEl.src = meta.cover;
            } else if (meta && meta.picture) {
                // 封面大图（如 1080×1080）用 canvas 缩放到 256px 再显示，省内存
                const token = ++this._coverToken;
                try {
                    const blob = new Blob([meta.picture.data], { type: meta.picture.mime || 'image/jpeg' });
                    const url = URL.createObjectURL(blob);
                    const img = new Image();
                    img.onload = () => {
                        if (token !== this._coverToken) { URL.revokeObjectURL(url); return; }
                        try {
                            const size = 256;
                            const canvas = document.createElement('canvas');
                            canvas.width = size;
                            canvas.height = size;
                            const ctx = canvas.getContext('2d');
                            ctx.drawImage(img, 0, 0, size, size);
                            coverEl.src = canvas.toDataURL('image/jpeg', 0.85);
                        } catch (e) {
                            if (token === this._coverToken) coverEl.src = url;
                        } finally {
                            URL.revokeObjectURL(url);
                        }
                    };
                    img.onerror = () => {
                        if (token === this._coverToken) coverEl.src = url;
                        URL.revokeObjectURL(url);
                    };
                    img.src = url;
                } catch (e) { /* ignore */ }
            }

            // 歌词只留正文：作词 / 作曲 / 编曲等制作名单不算演唱句。
            const parsedLyrics = (meta && meta.lyrics) ? this.parseLrc(meta.lyrics) : [];
            this.currentLyrics = parsedLyrics.filter(l => !this.isMetaLyricLine(l.text));
            this._lyricIdx = null;
            this._activeHit = null;
            this._lastClip = null;
            if (this.currentLyrics.length) {
                // 只有一个播放条歌词位：JS 每次只把当前句写进来，不再渲染整篇歌词 DOM。
                box.classList.remove('is-placeholder');
                const audio = document.getElementById('bg-music');
                this.updateLyrics(audio ? audio.currentTime : 0);
            } else {
                this.setNowLyricPlaceholder('暂无歌词');
            }
        },

        // 按音频时钟找“当前唱到的这一句”，只更新这一句；前奏显示 ♪ 而不是提前剧透第一句。
        updateLyrics(time) {
            if (!this.currentLyrics || !this.currentLyrics.length) return;
            let idx = -1;
            for (let i = 0; i < this.currentLyrics.length; i++) {
                if (this.currentLyrics[i].time <= time) idx = i; else break;
            }
            const box = document.getElementById('now-lyric');
            const lineEl = document.getElementById('now-lyric-line');
            const base = document.getElementById('now-lyric-text');
            const hit = document.getElementById('now-lyric-hit');
            if (!box || !lineEl || !base || !hit) return;

            if (idx !== this._lyricIdx) {
                this._lyricIdx = idx;
                this._lastClip = null;
                if (idx < 0) {
                    box.classList.add('is-placeholder');
                    lineEl.classList.remove('is-entering');
                    base.textContent = '♪ 前奏';
                    hit.textContent = '';
                    hit.style.clipPath = 'inset(0 100% 0 0)';
                    this._activeHit = null;
                    return;
                }
                const cur = this.currentLyrics[idx];
                box.classList.remove('is-placeholder');
                base.textContent = cur.text;
                hit.textContent = cur.text;
                hit.style.clipPath = 'inset(0 100% 0 0)';
                this._activeHit = hit;
                // 换句动画：旧句已被替换，新句从下方轻微上浮。减少动态效果时由 CSS 关闭。
                lineEl.classList.remove('is-entering');
                void lineEl.offsetWidth;
                lineEl.classList.add('is-entering');
            }
            this.updateLyricProgress(time, idx);
        },

        // 当前句 KTV 式扫光：直接写已唱层的 clip-path，每帧最多一处小面积重绘；
        // 量化到 0.5% 后值没变的帧直接跳过 DOM 写，播放整首歌也不拖累主线程。
        updateLyricProgress(time, idx) {
            if (idx < 0) return;
            const cur = this.currentLyrics && this.currentLyrics[idx];
            const hit = this._activeHit;
            if (!cur || !hit) return;
            const next = this.currentLyrics[idx + 1];
            const start = cur.time;
            const end = next ? next.time : start + 4; // 最后一句按 4 秒匀速唱完
            const dur = Math.max(0.35, end - start);
            const p = Math.max(0, Math.min(100, ((time - start) / dur) * 100));
            const q = Math.round(p * 2) / 2;
            if (q === this._lastClip) return;
            this._lastClip = q;
            hit.style.clipPath = `inset(0 ${(100 - q).toFixed(1)}% 0 0)`;
        },

        // 标题与艺术家分开排：曲目名形如「歌名 - 歌手」，拆成两行才有层级
        setTrackTitle(text) {
            const title = document.querySelector('.music-title');
            const parts = String(text || '').split(' - ');
            if (title) title.textContent = parts.length > 1 ? parts[0] : text;
            const artist = document.querySelector('.music-artist');
            if (!artist) return;
            artist.textContent = parts.length > 1 ? parts.slice(1).join(' · ') : '';
        },

        // 右上角的「01 / 04」编号
        updateTrackIndex() {
            const el = document.querySelector('.track-index');
            if (!el) return;
            const pad = (n) => String(n).padStart(2, '0');
            el.textContent = `${pad(this.currentTrackIndex + 1)} / ${pad(this.playlist.length)}`;
        },

        loadTrack(index, activateAudio = false) {
            const audio = document.getElementById('bg-music');

            if (index < 0 || index >= this.playlist.length) index = 0;
            this.currentTrackIndex = index;

            const track = this.playlist[index];

            // 首屏只选歌、不挂载音频源：仅读 metadata/ 的轻量歌词与封面，连浏览器为探测时长
            // 而发的试探性媒体请求都不会有。真正点下播放（activateAudio=true）时才设置 src 并 load()。
            // 曲目时长直接从清单拿，所以未加载音频时时间轴也能立刻显示正确总时长。
            if (activateAudio) {
                audio.preload = 'auto';
                audio.dataset.trackSrc = track.src;
                audio.src = track.src;
                audio.load();
            } else {
                audio.preload = 'none';
                audio.removeAttribute('src');
                delete audio.dataset.trackSrc;
                audio.load();
            }
            this.setTrackTitle(track.title);
            this.updateTrackIndex();

            const estimated = Number(track.duration) || 0;
            const totalEl = document.querySelector('.total-time');
            const nowEl = document.querySelector('.current-time');
            const progressEl = document.querySelector('.progress-bar');
            const sliderEl = document.querySelector('.progress-bar-container');
            if (totalEl && estimated) {
                const m = Math.floor(estimated / 60);
                const s = Math.floor(estimated % 60);
                totalEl.textContent = `${m}:${s.toString().padStart(2, '0')}`;
            }
            if (nowEl) nowEl.textContent = '0:00';
            if (progressEl) progressEl.style.width = '0%';
            if (sliderEl) {
                sliderEl.setAttribute('aria-valuemax', String(Math.round(estimated)));
                sliderEl.setAttribute('aria-valuenow', '0');
                sliderEl.setAttribute('aria-valuetext', `0:00 / ${totalEl ? totalEl.textContent : '0:00'}`);
            }

            this.loadTrackMeta(index);

            audio.onerror = () => {
                console.error('Audio load error:', audio.error, 'Source:', track.src);
                this._loadErrors = (this._loadErrors || 0) + 1;
                let errText = '音乐加载失败';
                if (audio.error) {
                    if (audio.error.code === 4) errText = '音频格式不受支持';
                    else if (audio.error.code === 2) errText = '网络错误';
                    else if (audio.error.code === 3) errText = '音频解码错误';
                }
                const dict = this.translations[this.currentLang];

                // 所有曲目都失败：多半是仓库/演示站里根本没放音频文件，
                // 别再每 3 秒轮着报错，直接给一句人话提示。
                if (this._loadErrors >= this.playlist.length) {
                    this.setTrackTitle('未找到音频文件');
                    this.setNowLyricPlaceholder('演示站未附带音频：把 mp3 / flac 放进根目录即可播放');
                    return;
                }

                this.setTrackTitle((dict && dict.musicLoadError) ? dict.musicLoadError : errText);
                setTimeout(() => {
                    if (audio.error) {
                        const nextIndex = (this.currentTrackIndex + 1) % this.playlist.length;
                        if (nextIndex !== this.currentTrackIndex) this.loadTrack(nextIndex);
                    }
                }, 1500);
            };

            audio.oncanplay = () => {
                this._loadErrors = 0;
                this.setTrackTitle(track.title);
            };

            this.updatePlaylistUI();
            this.saveState();

            if ('mediaSession' in navigator) {
                const parts = track.title.split('-');
                navigator.mediaSession.metadata = new MediaMetadata({
                    title: parts[0] ? parts[0].trim() : track.title,
                    artist: '示例用户',
                    album: '示例用户的音乐集',
                    artwork: [{ src: 'touxiang.PNG', sizes: '1416x1229', type: 'image/png' }]
                });
            }
        },

        saveState() {
            try {
                // 只记「听到第几首」；不记播放进度。音量大小调节已移除，播放器使用默认满音量。
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify({
                    index: this.currentTrackIndex
                }));
            } catch (e) {
                console.warn('localStorage save failed:', e);
            }
        },

        initCustomMusicPlayer() {
            const audio = document.getElementById('bg-music');
            const playPauseBtn = document.querySelector('.play-pause-btn');
            const prevBtn = document.querySelector('.prev-btn');
            const nextBtn = document.querySelector('.next-btn');
            const progressBar = document.querySelector('.progress-bar');
            const progressBarContainer = document.querySelector('.progress-bar-container');
            const currentTimeEl = document.querySelector('.current-time');
            const totalTimeEl = document.querySelector('.total-time');

            const muteBtn = document.querySelector('.mute-btn');

            const musicIconAnim = document.querySelector('.music-icon-anim');
            const playlistBtn = document.getElementById('playlist-btn');
            const playlistPopup = document.getElementById('playlist-popup');
            const playlistList = document.getElementById('playlist-list');

            const closePlaylist = () => {
                playlistPopup.classList.remove('show');
                playlistBtn.setAttribute('aria-expanded', 'false');
            };
            const openPlaylist = () => {
                playlistPopup.classList.add('show');
                playlistBtn.setAttribute('aria-expanded', 'true');
            };

            const formatTime = (s) => {
                if (isNaN(s)) return "0:00";
                const m = Math.floor(s / 60);
                const sec = Math.floor(s % 60);
                return `${m}:${sec.toString().padStart(2, '0')}`;
            };

            const updatePlayState = (isPlaying) => {
                playPauseBtn.innerHTML = isPlaying ? '<i class="fas fa-pause"></i>' : '<i class="fas fa-play"></i>';
                if (musicIconAnim) {
                    musicIconAnim.style.opacity = isPlaying ? '1' : '0.4';
                    musicIconAnim.querySelectorAll('span').forEach(bar => {
                        bar.style.animationPlayState = isPlaying ? 'running' : 'paused';
                    });
                }
                const musicCard = document.querySelector('.music-card');
                if (musicCard) musicCard.classList.toggle('playing', isPlaying);
                document.title = isPlaying ? `▶ ${this.playlist[this.currentTrackIndex].title}` : "示例用户 | 动态交互式个人主页";
            };

            const playTrack = (index) => {
                this.loadTrack(index, true);
                const playPromise = audio.play();
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        console.warn('Playback failed:', e);
                        updatePlayState(false);
                    });
                }
            };
            const playNext = () => playTrack((this.currentTrackIndex + 1) % this.playlist.length);
            const playPrev = () => playTrack((this.currentTrackIndex - 1 + this.playlist.length) % this.playlist.length);

            const ensureAudioSource = () => {
                const track = this.playlist[this.currentTrackIndex];
                if (!track || audio.dataset.trackSrc === track.src) return;
                audio.preload = 'auto';
                audio.dataset.trackSrc = track.src;
                audio.src = track.src;
                audio.load();
            };
            const togglePlayback = () => {
                if (!audio.paused) { audio.pause(); return; }
                ensureAudioSource();
                const playPromise = audio.play();
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        console.warn('Playback failed:', e);
                        updatePlayState(false);
                    });
                }
            };

            if ('mediaSession' in navigator) {
                navigator.mediaSession.setActionHandler('play', () => { ensureAudioSource(); audio.play().catch(() => {}); });
                navigator.mediaSession.setActionHandler('pause', () => audio.pause());
                navigator.mediaSession.setActionHandler('previoustrack', playPrev);
                navigator.mediaSession.setActionHandler('nexttrack', playNext);
            }

            const renderPlaylist = () => {
                playlistList.innerHTML = '';
                const countEl = document.querySelector('.playlist-count');
                if (countEl) countEl.textContent = String(this.playlist.length).padStart(2, '0');
                this.playlist.forEach((track, i) => {
                    const li = document.createElement('li');
                    li.className = 'playlist-item';
                    if (i === this.currentTrackIndex) li.classList.add('active');
                    li.innerHTML = `<span><i class="fas fa-play"></i> ${track.title}</span>`;
                    li.onclick = (e) => {
                        // 切歌会重渲染整个列表，被点的 li 随即脱离 DOM；
                        // 必须阻止冒泡，否则 document 上的「点外部关闭」会因为
                        // target 已脱离文档而误判。
                        e.stopPropagation();
                        // 点歌即播，并立刻收起列表（电脑、手机一致）
                        playTrack(i);
                        closePlaylist();
                    };
                    playlistList.appendChild(li);
                });
            };
            this.updatePlaylistUI = renderPlaylist;

            playPauseBtn.addEventListener('click', () => {
                togglePlayback();
            });
            prevBtn.addEventListener('click', playPrev);
            nextBtn.addEventListener('click', playNext);

            const seekBy = (delta) => {
                if (!audio.duration) return;
                audio.currentTime = Math.min(Math.max(audio.currentTime + delta, 0), audio.duration);
                progressBar.style.width = `${(audio.currentTime / audio.duration) * 100}%`;
                currentTimeEl.textContent = formatTime(audio.currentTime);
                this.saveState();
            };
            document.addEventListener('keydown', (e) => {
                if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
                const onProgress = progressBarContainer.contains(e.target);
                switch(e.code) {
                    case 'Space': e.preventDefault(); togglePlayback(); break;
                    case 'ArrowRight': e.preventDefault(); onProgress ? seekBy(5) : playNext(); break;
                    case 'ArrowLeft': e.preventDefault(); onProgress ? seekBy(-5) : playPrev(); break;
                }
            });

            if (muteBtn) {
                muteBtn.addEventListener('click', () => {
                    audio.muted = !audio.muted;
                });
            }

            playlistBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                playlistPopup.classList.contains('show') ? closePlaylist() : openPlaylist();
            });

            document.addEventListener('click', (e) => {
                // 目标已被重渲染移除时不做判断，避免误关弹窗
                if (!e.target.isConnected) return;
                if (playlistBtn && playlistPopup && !playlistBtn.contains(e.target) && !playlistPopup.contains(e.target)) {
                    closePlaylist();
                }
            });

            // Esc 收起播放列表
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape') closePlaylist();
            });

            audio.addEventListener('play', () => { updatePlayState(true); this.saveState(); });
            audio.addEventListener('pause', () => { updatePlayState(false); this.saveState(); });
            audio.addEventListener('ended', playNext);

            // 歌词跟着音频时钟走 rAF，而不是依赖 timeupdate（后者约 4 次/秒，
            // 高亮最多会晚 250ms，听感就是「歌词比人声慢」）。
            // 播放器滚出视口时只留一个空转的 rAF，不做 DOM 写。
            let lyricRaf = 0;
            const tickLyrics = () => {
                if (this._musicVisible !== false) this.updateLyrics(audio.currentTime);
                lyricRaf = requestAnimationFrame(tickLyrics);
            };
            audio.addEventListener('play', () => {
                if (!lyricRaf) lyricRaf = requestAnimationFrame(tickLyrics);
            });
            const stopLyricRaf = () => {
                if (lyricRaf) { cancelAnimationFrame(lyricRaf); lyricRaf = 0; }
                this.updateLyrics(audio.currentTime);
            };
            audio.addEventListener('pause', stopLyricRaf);
            audio.addEventListener('seeked', () => this.updateLyrics(audio.currentTime));
            audio.addEventListener('ended', stopLyricRaf);

            let isDraggingProgress = false;

            audio.addEventListener('timeupdate', () => {
                const { currentTime, duration } = audio;
                if (audio.paused) this.updateLyrics(currentTime);
                if (duration) {
                    if (!isDraggingProgress) progressBar.style.width = `${(currentTime / duration) * 100}%`;
                    currentTimeEl.textContent = formatTime(currentTime);
                    progressBarContainer.setAttribute('aria-valuenow', String(Math.round(currentTime)));
                    progressBarContainer.setAttribute('aria-valuetext', `${formatTime(currentTime)} / ${formatTime(duration)}`);
                }
            });

            audio.addEventListener('loadedmetadata', () => {
                totalTimeEl.textContent = formatTime(audio.duration);
                progressBarContainer.setAttribute('aria-valuemax', String(Math.round(audio.duration || 0)));
                // 不做进度恢复：每次切歌/刷新都从 0 开始
                currentTimeEl.textContent = formatTime(0);
                progressBar.style.width = '0%';
            });

            const updateProgressFromEvent = (e) => {
                if (audio.readyState < 2 && !audio.src) return;
                const rect = progressBarContainer.getBoundingClientRect();
                let x = e.clientX - rect.left;
                x = Math.max(0, Math.min(x, rect.width));
                if (audio.duration) {
                    const t = (x / rect.width) * audio.duration;
                    audio.currentTime = t;
                    progressBar.style.width = `${(x / rect.width) * 100}%`;
                    currentTimeEl.textContent = formatTime(t);
                }
            };

            progressBarContainer.addEventListener('pointerdown', (e) => {
                isDraggingProgress = true;
                progressBarContainer.setPointerCapture(e.pointerId);
                updateProgressFromEvent(e);
            });
            progressBarContainer.addEventListener('pointermove', (e) => { if (isDraggingProgress) updateProgressFromEvent(e); });
            progressBarContainer.addEventListener('pointerup', (e) => {
                isDraggingProgress = false;
                progressBarContainer.releasePointerCapture(e.pointerId);
                this.saveState();
            });

            // 静音键只有两种状态：正常音量（喇叭）/ 已静音（喇叭打叉）
            const syncMuteUi = () => {
                if (!muteBtn) return;
                const icon = muteBtn.querySelector('i');
                const muted = audio.muted;
                if (icon) icon.className = `fas ${muted ? 'fa-volume-xmark' : 'fa-volume-high'}`;
                muteBtn.setAttribute('aria-pressed', String(muted));
                muteBtn.setAttribute('aria-label', muted ? '取消静音' : '静音');
                muteBtn.title = muted ? '取消静音' : '静音';
            };

            audio.addEventListener('volumechange', syncMuteUi);
            syncMuteUi();

            let saved = null;
            try {
                saved = JSON.parse(localStorage.getItem(this.STORAGE_KEY));
            } catch (e) {
                console.warn('Failed to parse saved player state', e);
                localStorage.removeItem(this.STORAGE_KEY);
            }

            if (saved) {
                // 旧版存档可能带 volume 字段，现在忽略：不再恢复/暴露音量大小，固定默认满音量
                this.loadTrack(saved.index || 0);
            } else {
                this.loadTrack(0);
            }

            updatePlayState(false);
            renderPlaylist();
        }
    };

    App.init();
});
