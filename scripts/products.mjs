// Generates the three product sites (中文 + English) that live alongside the Picks site.
// Output: products/<id>/{index.html, en/index.html, public/…}; build with PRODUCT=<id> vite build -c vite.product.config.js
import { writeFileSync, mkdirSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { T, SITE, PRODUCT_SITE, PEN, ROMAN, ICON, NAME, markSVG, planDevice, bankDevice, pickupDevice } from './pages.mjs';

const root = new URL('..', import.meta.url).pathname;
const amp = (h) => h.replace(/ & /g, ' &amp; ');
const OLD = new URL('../../', import.meta.url).pathname; // read-only: films are copied, never modified
const FILMS = {
  pickup: `${OLD}pickup-ios-website/site/assets/pickup-ios-intro.mp4`,
  pickplan: `${OLD}pickplan-ios-website/site/assets/pickplan-ios-intro.mp4`,
  pickbank: `${OLD}pickbank-ios-web/public/media/pickbank-ios-intro.mp4`,
};
const IDS = ['pickup', 'pickplan', 'pickbank'];
const COMPANY = { zh: `${SITE}/`, en: `${SITE}/en/` };
const site = (id, L) => `${PRODUCT_SITE(id)}${L === 'en' ? '/en/' : '/'}`;

const UI = {
  zh: {
    nav: ['功能', '细节', '影片', '安装'], home: '回到 Picks', film: '观看影片', how: '如何安装', play: '播放', enter: '进入',
    features: '功能', details: '细节', filmTitle: (n) => `看看 ${n}`, installTitle: '装到你的 iPhone 上', installNote: '不用 App Store，也不用付费开发者账号。',
    steps: [['准备工具', '在手机上装好 SideStore 或 AltStore，或者在电脑上用 Sideloadly。'], ['签名安装', '导入安装包，用免费 Apple ID 签名，装到 iPhone 或 iPad。'], ['保持续签', '打开 Wi-Fi 自动续签（每 7 天一次），再开启自动本地备份。']],
    siblings: 'Picks 的另外两件小事', back: '回到 Picks', apps: 'Picks 的应用', page: '本页', top: '回到顶部 ↑', copy: '拾起生活的浪花', tm: 'iPhone、iPad 与 iOS 是 Apple Inc. 的商标',
    devices: 'iPhone · iPad', skip: '跳到正文', close: '关闭',
  },
  en: {
    nav: ['Features', 'Details', 'Film', 'Install'], home: 'Back to Picks', film: 'Watch the film', how: 'How to install', play: 'Play', enter: 'Visit',
    features: 'Features', details: 'Details', filmTitle: (n) => `${n}, in motion`, installTitle: 'Put it on your iPhone', installNote: 'No App Store, no paid developer account.',
    steps: [['Get a tool', 'Install SideStore or AltStore on your phone, or use Sideloadly on a computer.'], ['Sign & install', 'Import the app and sign it with a free Apple ID — on iPhone or iPad.'], ['Keep it fresh', 'Turn on Wi‑Fi auto-refresh (every 7 days) and automatic local backups.']],
    siblings: 'Two more little things from Picks', back: 'Back to Picks', apps: 'Apps by Picks', page: 'This page', top: 'Back to top ↑', copy: 'Pick up life’s little waves', tm: 'iPhone, iPad and iOS are trademarks of Apple Inc.',
    devices: 'iPhone · iPad', skip: 'Skip to content', close: 'Close',
  },
};

const P = {
  pickup: {
    base: 'paper', detailTheme: 'paper', bandTheme: 'paper', installTheme: 'paper',
    zh: {
      title: 'Pickup — 把日子，拾起来', desc: 'Pickup 是一本为 iPhone 与 iPad 打造的本地日记：随手记、红笔时间线、往年今日与加密备份。来自 Picks。',
      sub: '一本只属于你的本地日记。', h2: '一页纸，装下一天。',
      f: [['随手记', '文字、照片、实况、视频与音乐，草稿每 450ms 自动保存。'], ['红笔时间线', '红笔圈出写过的日子，往年今日会回来找你。'], ['去留', '每天一次，与一篇旧日记偶遇，写下此刻的回应。'], ['数据保险箱', '加密备份、定时自动备份，换手机也能完整带走。'], ['墨黑与素白', '两种安静的外观，配一支红笔。']],
      alts: ['Pickup 日记首页', 'Pickup 红笔时间线', 'Pickup 去留', 'Pickup 数据保险箱', 'Pickup 素白外观'],
      band: { eyebrow: 'iPad', text: '在 iPad 上：侧边栏、双列卡片，和 Apple Pencil 随手涂鸦。' },
      d: [['450', 'ms', '草稿自动保存'], ['AES', '-256', '加密备份'], ['5', '种', '自动备份时机'], ['往年', '今日', '记忆回响'], ['⌘N', '', 'iPad 键盘快捷键'], ['$0', '', '安装费用']],
    },
    en: {
      title: 'Pickup — Keep the little things', desc: 'Pickup is a local-first journal for iPhone and iPad: capture, a red-pen timeline, on-this-day memories and encrypted backups. By Picks.',
      sub: 'A journal that stays yours.', h2: 'A whole day, on one page.',
      f: [['Capture', 'Words, photos, Live Photos, video and music. Drafts save every 450 ms.'], ['Red-pen timeline', 'Days you wrote, circled in red — and past years come back to find you.'], ['Revisit', 'Once a day, meet an old entry and answer it.'], ['Data vault', 'Encrypted, scheduled backups. Take everything with you.'], ['Ink & paper', 'Two quiet looks, one red pen.']],
      alts: ['Pickup journal', 'Pickup red-pen timeline', 'Pickup Revisit', 'Pickup data vault', 'Pickup paper look'],
      band: { eyebrow: 'iPad', text: 'On iPad: a sidebar, two-column cards and Apple Pencil doodles.' },
      d: [['450', 'ms', 'Draft autosave'], ['AES', '-256', 'Encrypted backups'], ['5', '', 'Backup schedules'], ['On this', 'day', 'Memory echoes'], ['⌘N', '', 'iPad shortcuts'], ['$0', '', 'To install']],
    },
  },
  pickplan: {
    base: 'black', detailTheme: 'paper', bandTheme: 'black', installTheme: 'black',
    zh: {
      title: 'PickPlan — 做计划，说大白话', desc: 'PickPlan 是黑白极简的 iOS 计划应用：一句话拆成任务，六个智能分组，提醒、专注与本地备份。来自 Picks。',
      sub: '说一句话，剩下的交给它。', h2: '一句话，变成计划。',
      f: [['说大白话', '“明早九点交周报，周五前订机票”，拆成两条带时间的任务。断网也能解析。'], ['六个智能分组', '已逾期、今天、明天、之后、无时间、已完成。'], ['提醒与专注', '本地通知、截止提醒，和一段安静的专注计时。'], ['本地数据', '定时自动备份，快照一键回滚，Android 旧备份也能导入。']],
      vault: { vault: '本地数据', stats: [['23', '待办'], ['12', '快照'], ['148 KB', '占用']], auto: '定时自动备份', autoMeta: '每 6 小时 · 保留 20 份', snaps: [['今天 09:00', '自动'], ['昨天 21:30', '退到后台'], ['11月23日', '已置顶']], export: '导出备份', import: '导入' },
      band: { eyebrow: 'AI', text: '七家 AI 预设，或者完全离线。' },
      d: [['6', '', '智能分组'], ['7', '', 'AI 厂商预设'], ['离线', '', '大白话解析'], ['SHA', '-256', '校验备份'], ['⌘N', '', 'iPad 快捷键'], ['$0', '', '安装费用']],
    },
    en: {
      title: 'PickPlan — Plan in plain words', desc: 'PickPlan is a black-and-white planner for iOS: one sentence becomes tasks, six smart groups, reminders, focus and local backups. By Picks.',
      sub: 'Say it once. It does the rest.', h2: 'One sentence, one plan.',
      f: [['Plain words', '“Weekly report at 9 tomorrow, flights by Friday” becomes two timed tasks — even offline.'], ['Six smart groups', 'Overdue, Today, Tomorrow, Later, No date, Done.'], ['Reminders & focus', 'Local notifications, deadlines and a quiet focus timer.'], ['Local data', 'Scheduled backups, one-tap snapshot restore, Android backups welcome.']],
      vault: { vault: 'Local data', stats: [['23', 'To-dos'], ['12', 'Snapshots'], ['148 KB', 'Used']], auto: 'Scheduled backup', autoMeta: 'Every 6 h · keep 20', snaps: [['Today 09:00', 'Auto'], ['Yesterday 21:30', 'On background'], ['Nov 23', 'Pinned']], export: 'Export', import: 'Import' },
      band: { eyebrow: 'AI', text: 'Seven AI presets — or none at all.' },
      d: [['6', '', 'Smart groups'], ['7', '', 'AI presets'], ['Off', 'line', 'Plain-word parser'], ['SHA', '-256', 'Verified backups'], ['⌘N', '', 'iPad shortcuts'], ['$0', '', 'To install']],
    },
  },
  pickbank: {
    base: 'royal', detailTheme: 'warm', bandTheme: 'warm', installTheme: 'royal',
    zh: {
      title: 'PickBank 拾念记账 — 一句话，记一笔', desc: 'PickBank 拾念记账：一句话记多笔，预算与热力日历，8 种像素伙伴，加密备份与账单导入。来自 Picks。',
      sub: '拾念记账。还有一只像素小猫陪着你。', h2: '每一笔，都有着落。',
      f: [['一句话记多笔', '中英双语，自动识别 #标签 与钱包，算式键盘随手算。'], ['预算与洞察', '预算环、热力日历、分类限额与超支提醒。本地问账，先于联网。'], ['像素伙伴', '8 种小动物，跟着真实日历长大，陪你把账记下去。'], ['数据主权', '加密备份、Excel 与 CSV 导出，微信、支付宝账单一键导入。']],
      vault: { vault: '数据', auto: '每日备份', formats: [['.pickbank.json', '无损全量 · SHA-256'], ['加密备份', 'AES-256-GCM'], ['Excel 工作簿', '.xlsx'], ['CSV', 'UTF-8 BOM']], importsL: '一键导入', imports: ['微信支付', '支付宝', 'Android 备份'] },
      band: { eyebrow: '像素伙伴', text: '8 位像素伙伴，跟着真实日历慢慢长大。', pets: ['小猫', '小狗', '小羊', '小鱼', '小牛', '小马', '熊猫', '兔子'] },
      d: [['8', '', '像素伙伴'], ['1,813', '', '份像素素材'], ['5', '', '生命阶段'], ['AES', '-256', 'GCM 加密备份'], ['微信', '支付宝', '账单导入'], ['$0', '', '安装费用']],
    },
    en: {
      title: 'PickBank — Every coin, in a sentence', desc: 'PickBank: log many entries in one sentence, budgets and heat calendars, eight pixel companions, encrypted backups and statement import. By Picks.',
      sub: 'A ledger with a pixel cat for company.', h2: 'Every coin, accounted for.',
      f: [['One-line ledger', 'Chinese or English; #tags and wallets detected, with a calculator keypad.'], ['Budgets & insights', 'Budget rings, a heat calendar, category limits and alerts. Local answers first.'], ['Pixel companions', 'Eight little animals that grow up on the real calendar.'], ['Your data', 'Encrypted backups, Excel and CSV export, WeChat & Alipay import.']],
      vault: { vault: 'Data', auto: 'Daily backup', formats: [['.pickbank.json', 'Lossless · SHA-256'], ['Encrypted', 'AES-256-GCM'], ['Excel', '.xlsx'], ['CSV', 'UTF-8 BOM']], importsL: 'Import from', imports: ['WeChat Pay', 'Alipay', 'Android backup'] },
      band: { eyebrow: 'Companions', text: 'Eight pixel friends, growing up on the real calendar.', pets: ['Cat', 'Dog', 'Lamb', 'Fish', 'Calf', 'Horse', 'Panda', 'Rabbit'] },
      d: [['8', '', 'Pixel companions'], ['1,813', '', 'Pixel assets'], ['5', '', 'Life stages'], ['AES', '-256', 'GCM backups'], ['WeChat', 'Alipay', 'Statement import'], ['$0', '', 'To install']],
    },
  },
};
const PETS = ['cat', 'dog', 'lamb', 'fish', 'calf', 'horse', 'panda', 'rabbit'];
const AI = ['DeepSeek', 'Kimi', 'Qwen', 'GLM', 'SiliconFlow', 'OpenAI', 'Custom'];

const isNum = (v) => /^[\d,]+$/.test(v);
const value = ([a, b]) => `${isNum(a) ? `<b data-count="${a}">${a}</b>` : `<b>${a}</b>`}${b ? `<i>${b}</i>` : ''}`;

function band(id, t, theme) {
  const b = t.band;
  if (id === 'pickup') return `<div class="band__ipad" data-band-scale><div class="ipad"><img src="/media/pickup-ipad.webp" alt="Pickup iPad" width="1366" height="1024" loading="lazy" /></div></div><p class="band__text serif-cn" data-reveal>${b.text}</p>`;
  if (id === 'pickplan') return `<div class="marquee" aria-hidden="true">${[0, 1].map((r) => `<div class="marquee__row" data-marquee="${r ? -1 : 1}"><span>${[...AI, ...AI].map((n) => `<em class="display${r ? '-it' : ''}">${n}</em>`).join('<i>·</i>')}</span></div>`).join('')}</div><p class="band__text serif-cn" data-reveal>${b.text}</p><p class="sr-only">${AI.join(', ')}</p>`;
  return `<ul class="pets">${PETS.map((p, k) => `<li class="pet" data-pet><img src="/media/pet-${p}.webp" alt="" width="160" height="160" loading="lazy" /><span>${b.pets[k]}</span></li>`).join('')}</ul><p class="band__text serif-cn" data-reveal>${b.text}</p>`;
}

function device(id, L) {
  const c = T[L], t = P[id][L];
  if (id === 'pickup') return pickupDevice(t.alts, ['journal', 'timeline', 'revisit', 'datavault', 'mono']);
  if (id === 'pickplan') return planDevice(c.pickplan.ui, t.vault);
  return bankDevice(c.pickbank.ui, t.vault);
}

function page(id, L) {
  const c = T[L], u = UI[L], p = P[id], t = p[L], name = NAME[id];
  const others = IDS.filter((x) => x !== id);
  const lang = L === 'en' ? 'en' : 'zh-CN';
  const other = L === 'en' ? { href: '/', label: '中文', hreflang: 'zh-CN' } : { href: '/en/', label: 'English', hreflang: 'en' };
  const bg = '<div class="bg" aria-hidden="true"></div>';
  return `<!doctype html>
<html lang="${lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${t.title}</title>
  <meta name="description" content="${t.desc}" />
  <meta name="theme-color" content="${{ paper: '#F1EEE6', black: '#050505', royal: '#1022E0' }[p.base]}" />
  <link rel="icon" href="/media/icon-${id}.webp" type="image/webp" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  ${L === 'zh' ? '<link rel="preload" href="/fonts/picks-serif-sc.woff2" as="font" type="font/woff2" crossorigin />' : ''}
  <link rel="canonical" href="${site(id, L)}" />
  <link rel="alternate" hreflang="zh-CN" href="${site(id, 'zh')}" />
  <link rel="alternate" hreflang="en" href="${site(id, 'en')}" />
  <link rel="alternate" hreflang="x-default" href="${site(id, 'zh')}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${t.title}" />
  <meta property="og:description" content="${t.desc}" />
  <meta property="og:image" content="${PRODUCT_SITE(id)}/${L === 'en' ? 'og-en.png' : 'og.png'}" />
  <meta property="og:url" content="${site(id, L)}" />
  <meta property="og:site_name" content="Picks" />
  <meta name="twitter:card" content="summary_large_image" />
  <script>document.documentElement.classList.add('js');</script>
</head>
<body class="product product--${id}" data-product="${id}">
  <a class="skip" href="#main">${u.skip}</a>
  <div class="grain" aria-hidden="true"></div>
  <canvas id="field" aria-hidden="true"></canvas>
  <div class="cursor" aria-hidden="true"><span class="cursor__dot"></span><span class="cursor__ring"><span class="cursor__label"></span></span></div>

  <header class="nav" data-nav>
    <div class="crumbs"><a class="brand" href="${COMPANY[L]}" data-leave="picks" aria-label="${u.home}">${markSVG()}<span class="brand__word">Picks</span></a><span class="crumbs__sep" aria-hidden="true">/</span><a class="crumbs__app" href="#top" data-link><img src="${ICON[id]}" alt="" width="22" height="22" />${name}</a></div>
    <nav class="nav__links" aria-label="${name}">${['features', 'details', 'film', 'install'].map((h, k) => `<a href="#${h}" data-link>${u.nav[k]}</a>`).join('')}</nav>
    <a class="lang" href="${other.href}" hreflang="${other.hreflang}" lang="${other.hreflang}" aria-label="${other.label}"><span class="${L === 'zh' ? 'on' : ''}">中</span><i></i><span class="${L === 'en' ? 'on' : ''}">EN</span></a>
  </header>

  <main id="main">
    <section class="hero hero--product" id="top" data-scene="${id}" data-theme="${p.base}">${bg}
      <div class="hero__inner content">
        <div class="hero__top"><p class="hero__hint mono" data-intro>${c[id].cat} · ${u.devices}</p></div>
        <div class="hero__bottom">
          <h1 class="pname display" aria-label="${name}" style="--len:${name.length}"><span aria-hidden="true">${[...name].map((ch) => `<span class="wm-ch">${ch}</span>`).join('')}</span></h1>
          <div class="hero__copy">
            <img class="picon" src="${ICON[id]}" alt="" width="64" height="64" data-intro />
            <p class="hero__title serif-cn" data-split>${c[id].line}</p>
            <p class="hero__sub" data-intro>${t.sub}</p>
            <div class="actions" data-intro><a class="btn btn--solid" href="#film" data-link>${u.film}<span class="btn__arrow">↓</span></a><a class="btn btn--ghost" href="#install" data-link>${u.how}</a></div>
          </div>
        </div>
      </div>
    </section>

    <section class="chapter chapter--${id} chapter--solo" id="features" data-scene="collection" data-theme="${p.base}" data-features="${t.f.length}">${bg}
      <div class="sticky content"><div class="chapter__grid wrap">
        <div class="chapter__text">
          <p class="eyebrow mono">${u.features}</p>
          <h2 class="solo__title serif-cn" data-split>${t.h2}</h2>
          <ol class="features" data-reveal>${t.f.map(([h, d], k) => `<li class="feature${k ? '' : ' is-active'}"><span class="feature__n">${ROMAN[k] || 'v'}</span><div><h3>${h}</h3><p>${d}</p></div><span class="feature__bar"></span></li>`).join('')}</ol>
        </div>
        <div class="chapter__stage">${device(id, L)}</div>
      </div></div>
    </section>

    <section class="band band--${id}" data-scene="collection" data-theme="${p.bandTheme}">${bg}
      <div class="content wrap band__inner"><p class="eyebrow mono">${t.band.eyebrow}</p>${band(id, t, p.bandTheme)}</div>
    </section>

    <section class="details" id="details" data-scene="collection" data-theme="${p.detailTheme}">${bg}
      <div class="content wrap">
        <p class="eyebrow mono">${u.details}</p>
        <ul class="facts">${t.d.map((d) => `<li class="fact" data-reveal><p class="fact__v display">${value(d)}</p><p class="fact__l">${d[2]}</p></li>`).join('')}</ul>
      </div>
    </section>

    <section class="cinema" id="film" data-scene="collection" data-theme="black">${bg}
      <div class="content wrap">
        <div class="cinema__head"><p class="eyebrow mono">${u.nav[2]}</p><h2 class="cinema__title serif-cn" data-split>${u.filmTitle(name)}</h2></div>
        <div class="cinema__frame" data-cinema>
          <video class="cinema__video" preload="none" playsinline poster="/media/poster-${id}.webp" src="/media/film.mp4"></video>
          <button class="cinema__play" type="button" data-cursor="${u.play}" aria-label="${u.play}"><span class="play"></span><b>${u.play}</b></button>
        </div>
      </div>
    </section>

    <section class="install" id="install" data-scene="collection" data-theme="${p.installTheme}">${bg}
      <div class="content wrap">
        <div class="install__head"><h2 class="install__title serif-cn" data-split>${u.installTitle}</h2><p class="install__note">${u.installNote}</p></div>
        <ol class="steps">${u.steps.map(([h, d], k) => `<li class="step" data-reveal><span class="step__n display-it">${k + 1}</span><h3>${h}</h3><p>${d}</p></li>`).join('')}</ol>
      </div>
    </section>

    <section class="siblings" id="siblings" data-scene="siblings" data-theme="night">${bg}
      <div class="content wrap">
        <div class="siblings__head"><h2 class="siblings__title serif-cn" data-split>${u.siblings}</h2><a class="siblings__back" href="${COMPANY[L]}" data-leave="picks" data-cursor="${u.enter}">${markSVG('mark mark--sm')}${u.back}<span>→</span></a></div>
        <div class="sibs">${others.map((o) => `<a class="sib sib--${o}" href="${site(o, L)}" data-leave="${o}" data-cursor="${u.enter}"><span class="sib__top"><img src="${ICON[o]}" alt="" width="56" height="56" /><span class="mono">${c[o].cat}</span></span><span class="sib__name display">${NAME[o]}</span><span class="sib__line serif-cn">${c[o].line}</span><span class="sib__go">↗</span></a>`).join('')}</div>
      </div>
    </section>

    <footer class="footer" data-scene="footer" data-theme="night">${bg}
      <div class="content wrap footer__inner">
        <div class="footer__top">
          <p class="footer__bye serif-cn" data-split>${c[id].line}</p>
          <div class="footer__cols">
            <div><p class="mono footer__label">${u.apps}</p>${IDS.map((o) => o === id ? `<a href="#top" data-link aria-current="page">${NAME[o]}<span>${c[o].cat}</span></a>` : `<a href="${site(o, L)}" data-leave="${o}">${NAME[o]}<span>${c[o].cat}</span></a>`).join('')}<a href="${COMPANY[L]}" data-leave="picks">Picks<span>${L === 'en' ? 'Studio' : '工作室'}</span></a></div>
            <div><p class="mono footer__label">${u.page}</p>${['features', 'details', 'film', 'install'].map((h, k) => `<a href="#${h}" data-link>${u.nav[k]}</a>`).join('')}<a href="${other.href}" hreflang="${other.hreflang}">${other.label}</a></div>
          </div>
        </div>
        <div class="footer__mark" aria-hidden="true"></div>
        <div class="footer__base mono"><span class="footer__brand">${markSVG('mark mark--sm')}© <span data-year>2026</span> Picks · ${u.copy}</span><span>${u.tm}</span></div>
      </div>
    </footer>
  </main>

  <div class="curtain" aria-hidden="true"><div class="curtain__inner"><img class="curtain__icon" alt="" width="72" height="72" /><p class="curtain__name display"></p><p class="curtain__line serif-cn"></p></div></div>
  <script type="module" src="/src/product/main.js"></script>
</body>
</html>
`;
}

const HEADERS = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'sha256-/x7W7R75k8Roq0WaVRQX9blP4OufE5xbAdzklGxsgpw='; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'none'

/media/film.mp4
  Access-Control-Allow-Origin: *
  Cache-Control: public, max-age=604800

/assets/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/media/*
  Cache-Control: public, max-age=604800, stale-while-revalidate=86400
`;

const MEDIA = {
  common: ['icon-pickup.webp', 'icon-pickplan.webp', 'icon-pickbank.webp', 'poster-pickup.webp', 'poster-pickplan.webp', 'poster-pickbank.webp'],
  pickup: ['pickup-journal.webp', 'pickup-timeline.webp', 'pickup-revisit.webp', 'pickup-datavault.webp', 'pickup-mono.webp', 'pickup-ipad.webp'],
  pickplan: [],
  pickbank: ['room-cat-night.webp', ...[0, 1, 2, 3, 4, 5].map((i) => `cat-play-${i}.webp`), ...PETS.map((p) => `pet-${p}.webp`)],
};

for (const id of IDS) {
  const dir = `${root}products/${id}`;
  mkdirSync(`${dir}/en`, { recursive: true });
  writeFileSync(`${dir}/index.html`, amp(page(id, 'zh')));
  writeFileSync(`${dir}/en/index.html`, amp(page(id, 'en')));
  const pub = `${dir}/public`;
  mkdirSync(`${pub}/media`, { recursive: true });
  mkdirSync(`${pub}/fonts`, { recursive: true });
  for (const f of [...MEDIA.common, ...MEDIA[id]]) copyFileSync(`${root}public/media/${f}`, `${pub}/media/${f}`);
  if (!existsSync(`${pub}/media/film.mp4`)) copyFileSync(FILMS[id], `${pub}/media/film.mp4`);
  for (const f of ['mark.svg', 'apple-touch-icon.png', 'robots.txt']) copyFileSync(`${root}public/${f}`, `${pub}/${f}`);
  writeFileSync(`${pub}/_headers`, HEADERS);
  writeFileSync(`${pub}/404.html`, `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 — ${NAME[id]}</title><style>html,body{height:100%;margin:0}body{display:grid;place-items:center;background:#f1eee6;color:#121211;font-family:"PingFang SC","Microsoft YaHei",sans-serif}main{display:grid;justify-items:center;gap:18px;text-align:center}img{width:64px;height:64px;border-radius:16px}h1{margin:0;font:500 30px/1.3 "Songti SC",serif}a{color:inherit;font-size:15px}</style></head><body><main><img src="/media/icon-${id}.webp" alt="${NAME[id]}"><h1>这一页还没被拾起。<br>This page hasn’t been picked up.</h1><p><a href="/">${NAME[id]}</a> · <a href="/en/">English</a> · <a href="${SITE}/">Picks</a></p></main></body></html>`);
}
console.log('products generated:', IDS.join(', '));
