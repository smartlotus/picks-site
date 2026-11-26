// Generates index.html (中文) and en/index.html (English) from one template.
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { WAVE_PATH } from '../src/brand/wave.js';

const root = new URL('..', import.meta.url).pathname;
const amp = (h) => h.replace(/ & /g, ' &amp; ');
export const SITE = 'https://picks-studio.pages.dev';
export const PRODUCT_SITE = (id) => `https://picks-${id}.pages.dev`;
export const URLS = {
  zh: { pickup: PRODUCT_SITE('pickup') + '/', pickplan: PRODUCT_SITE('pickplan') + '/', pickbank: PRODUCT_SITE('pickbank') + '/' },
  en: { pickup: PRODUCT_SITE('pickup') + '/en/', pickplan: PRODUCT_SITE('pickplan') + '/en/', pickbank: PRODUCT_SITE('pickbank') + '/en/' },
};

export const T = {
  zh: {
    lang: 'zh-CN', path: '/', other: { href: '/en/', label: 'EN', name: 'English', hreflang: 'en' },
    title: 'Picks — 拾起生活的浪花',
    desc: 'Picks 做三款安静的 iOS 应用：Pickup 记住日子，PickPlan 安排计划，PickBank 记下每一笔。本地优先，原生打造。',
    ogImage: '/og.png', skip: '跳到正文', home: 'Picks 首页',
    nav: ['产品', '一天', '理念', '应用'],
    hint: '轻点，拾起一朵浪花',
    slogan: '拾起，<br />生活的浪花。', sub: '三款安静的 iOS 应用。',
    chips: ['日子', '计划', '账本'],
    manifesto: '生活一浪接一浪。我们做安静的小工具，帮你把值得的那几朵拾起来，留在自己的手机里。',
    visit: (n) => `走进 ${n}`, film: '观看影片', enter: '进入', play: '播放',
    pickup: {
      cat: '日记', line: '把日子，拾起来。',
      f: [['随手记', '文字、照片、实况与音乐，随时记下。'], ['红笔时间线', '红笔圈出你记录过的每一天。'], ['去留', '每天，与一篇旧日记重逢。'], ['数据保险箱', '加密备份，随时完整带走。']],
      alts: ['Pickup 日记首页', 'Pickup 红笔时间线', 'Pickup 去留', 'Pickup 数据保险箱'],
    },
    pickplan: {
      cat: '计划', line: '做计划，说大白话。',
      f: [['说大白话', '一句话，自动拆成带时间的任务。'], ['智能分组', '逾期、今天、明天，一眼看清。'], ['提醒与专注', '到点提醒，做完划掉。']],
      ui: { ai: 'AI 帮做', offline: '离线解析', msg: '明早九点交周报，周五前订机票', hint: '整理成草稿了，确认后加入计划。', d1: ['交周报', '提醒 · 明天 09:00'], d2: ['订机票', '截止 · 周五'], add: '加入', tabs: ['自己做', 'AI 帮做', '本地数据'],
        groups: [['已逾期', '1'], ['今天 · 周三', '2 / 3'], ['明天 · 周四', '1']], tasks: [['回复房东的消息', '截止 · 昨天'], ['早上买咖啡豆', '提醒 08:00'], ['交周报', '提醒 09:00'], ['给妈妈打电话', '提醒 19:30'], ['订周五的机票', '截止 · 周五']], new: '+ 新任务',
        focus: '专注', focusTask: '交周报', chips: ['提醒 09:00', '截止 今天'], toast: '🔔 本地通知已开启' },
    },
    pickbank: {
      cat: '记账', line: '一句话，记一笔。',
      f: [['一句话记账', '“拿铁 28，地铁 6”，自动拆成两笔。'], ['预算与洞察', '预算环、热力日历、分类限额。'], ['像素伙伴', '8 只小动物，陪你慢慢长大。']],
      ui: { name: '拾念记账', month: '2026年11月', avail: '本月可用', left: '本月剩余', spent: '支出 ¥1,614', income: '收入 ¥12,000', today: '今日流水', e1: ['餐饮 · 早安拿铁', '分句 #1 · 微信零钱'], e2: ['交通 · 地铁通勤', '分句 #2 · Apple Pay'], input: '早安拿铁 28，地铁 6', parse: '解析',
        insight: '洞察', monthShort: '11 月', limits: '分类月度限额', cats: ['餐饮美食', '城市出行', '居家生活', '数码订阅'], askL: '本地问账', ask: '“上个月咖啡花了多少？”', askA: '¥412 · 共 15 笔',
        pet: '小黑', petMeta: '第 30 天 · 好感 40', bubble: '今天也记账了，好耶。', petAlt: '像素小猫在玩毛线球' },
    },
    day: {
      title: '一天，<br />三件小事。',
      m: [
        ['07:30', 'pickplan', 'PickPlan', `<div class="card card--plan"><p class="card__quote">“下午三点前交方案，晚上给妈妈打电话。”</p><div class="mini-task"><span class="box"></span>交方案<small>截止 15:00</small></div><div class="mini-task"><span class="box"></span>给妈妈打电话<small>提醒 19:30</small></div></div>`],
        ['08:40', 'pickbank', 'PickBank', `<div class="card card--bank"><p class="card__quote">“早安拿铁 28，地铁 6”</p><div class="mini-entry"><span>餐饮 · 拿铁</span><b class="mono">−28.00</b></div><div class="mini-entry"><span>交通 · 地铁</span><b class="mono">−6.00</b></div></div>`],
        ['12:20', 'pickbank', 'PickBank', `<div class="card card--pet"><img src="/media/pet-cat.webp" alt="" width="160" height="160" loading="lazy" /><p>午饭 <b class="mono">−32.00</b><br /><small>小黑吃饱了，在追毛线球。</small></p></div>`],
        ['14:48', 'pickplan', 'PickPlan', `<div class="card card--plan card--done"><div class="mini-task done"><span class="box"></span>交方案<small>早了 12 分钟</small></div><p class="card__note">做完就划掉。</p></div>`],
        ['19:30', 'pickbank', 'PickBank', `<div class="card card--bank card--budget"><div class="ring ring--sm" style="--p:67.7"><span>67.7%</span></div><p><small>本月剩余</small><b class="mono">¥3,386.00</b><small>还在计划之内。</small></p></div>`],
        ['21:40', 'pickup', 'Pickup', `<div class="card card--up"><p class="card__meta mono">今天 · 晚风微凉</p><p class="card__journal">穿过梧桐树影慢慢走回家，耳机里刚好放到副歌。</p></div>`],
        ['23:10', 'pickup', 'Pickup', `<div class="card card--up card--memory"><p class="card__meta mono">往年今日</p><p class="card__journal">去年今日在海边吹风，写下“希望明年还能这么松弛”。</p>${'PEN'}</div>`],
      ],
      end: '晚安。',
    },
    principles: { title: '安静，可靠，<br />只属于你。', t: [['本地优先', '数据只在你的设备里，随时完整导出。'], ['说人话', '不用填表，一句话就够了。'], ['克制的 AI', '先离线，再联网；只在你同意时出现。']] },
    collection: '全部应用',
    footer: { bye: '晚安，<br />明天见。', products: '产品', page: '本页', links: [['一天', '#day'], ['理念', '#principles'], ['回到清晨 ↑', '#top']], copy: '拾起生活的浪花', tm: 'iPhone、iPad 与 iOS 是 Apple Inc. 的商标' },
    close: '关闭', filmLabel: '产品影片',
  },
  en: {
    lang: 'en', path: '/en/', other: { href: '/', label: '中文', name: '中文', hreflang: 'zh-CN' },
    title: 'Picks — Pick up life’s little waves',
    desc: 'Picks makes three quiet iOS apps: Pickup for your days, PickPlan for your plans, PickBank for your money. Local-first and native.',
    ogImage: '/og-en.png', skip: 'Skip to content', home: 'Picks home',
    nav: ['Products', 'A day', 'Principles', 'Apps'],
    hint: 'Tap to pick a wave',
    slogan: 'Pick up<br />life’s little waves.', sub: 'Three quiet apps for iPhone & iPad.',
    chips: ['Days', 'Plans', 'Money'],
    manifesto: 'Life comes in waves. We make quiet little tools that help you keep the ones worth keeping — on your own phone.',
    visit: (n) => `Visit ${n}`, film: 'Watch the film', enter: 'Visit', play: 'Play',
    pickup: {
      cat: 'Journal', line: 'Keep the little things.',
      f: [['Capture', 'Words, photos, Live Photos and music.'], ['Red-pen timeline', 'Every day you wrote, circled in red.'], ['Revisit', 'Meet one old entry, every day.'], ['Data vault', 'Encrypted backups you can take anywhere.']],
      alts: ['Pickup journal home', 'Pickup red-pen timeline', 'Pickup Revisit', 'Pickup data vault'],
    },
    pickplan: {
      cat: 'Planner', line: 'Plan in plain words.',
      f: [['Plain words', 'One sentence becomes timed tasks.'], ['Smart groups', 'Overdue, today, tomorrow — at a glance.'], ['Focus', 'Reminded on time. Ticked off when done.']],
      ui: { ai: 'AI Assist', offline: 'Offline', msg: 'Weekly report at 9 tomorrow, flights by Friday', hint: 'Drafts ready — confirm to add them.', d1: ['Send weekly report', 'Reminder · Tomorrow 09:00'], d2: ['Book flights', 'Due · Friday'], add: 'Add', tabs: ['Mine', 'AI Assist', 'Data'],
        groups: [['Overdue', '1'], ['Today · Wed', '2 / 3'], ['Tomorrow · Thu', '1']], tasks: [['Reply to the landlord', 'Due · Yesterday'], ['Buy coffee beans', 'Reminder 08:00'], ['Send weekly report', 'Reminder 09:00'], ['Call Mom', 'Reminder 19:30'], ['Book Friday flights', 'Due · Friday']], new: '+ New task',
        focus: 'Focus', focusTask: 'Weekly report', chips: ['Reminder 09:00', 'Due today'], toast: '🔔 Notifications on' },
    },
    pickbank: {
      cat: 'Ledger', line: 'Every coin, in a sentence.',
      f: [['One-line ledger', '“Latte 28, metro 6” becomes two entries.'], ['Budgets & insights', 'Rings, heatmaps and category limits.'], ['Pixel companions', 'Eight little pets that grow with you.']],
      ui: { name: 'PickBank', month: 'Nov 2026', avail: 'Available', left: 'Left this month', spent: 'Spent ¥1,614', income: 'Income ¥12,000', today: 'Today', e1: ['Food · Morning latte', 'Clause #1 · Wallet'], e2: ['Transit · Metro', 'Clause #2 · Apple Pay'], input: 'Latte 28, metro 6', parse: 'Parse',
        insight: 'Insights', monthShort: 'Nov', limits: 'Monthly limits', cats: ['Dining', 'Transit', 'Home', 'Subscriptions'], askL: 'Local query', ask: '“How much on coffee last month?”', askA: '¥412 · 15 entries',
        pet: 'Inky', petMeta: 'Day 30 · Affection 40', bubble: 'Logged today. Yay!', petAlt: 'A pixel cat playing with yarn' },
    },
    day: {
      title: 'One day,<br />three little things.',
      m: [
        ['07:30', 'pickplan', 'PickPlan', `<div class="card card--plan"><p class="card__quote">“Proposal by 3pm, call Mom tonight.”</p><div class="mini-task"><span class="box"></span>Send proposal<small>Due 15:00</small></div><div class="mini-task"><span class="box"></span>Call Mom<small>19:30</small></div></div>`],
        ['08:40', 'pickbank', 'PickBank', `<div class="card card--bank"><p class="card__quote">“Latte 28, metro 6”</p><div class="mini-entry"><span>Food · Latte</span><b class="mono">−28.00</b></div><div class="mini-entry"><span>Transit · Metro</span><b class="mono">−6.00</b></div></div>`],
        ['12:20', 'pickbank', 'PickBank', `<div class="card card--pet"><img src="/media/pet-cat.webp" alt="" width="160" height="160" loading="lazy" /><p>Lunch <b class="mono">−32.00</b><br /><small>Inky is full and chasing yarn.</small></p></div>`],
        ['14:48', 'pickplan', 'PickPlan', `<div class="card card--plan card--done"><div class="mini-task done"><span class="box"></span>Send proposal<small>12 min early</small></div><p class="card__note">Done is done.</p></div>`],
        ['19:30', 'pickbank', 'PickBank', `<div class="card card--bank card--budget"><div class="ring ring--sm" style="--p:67.7"><span>67.7%</span></div><p><small>Left this month</small><b class="mono">¥3,386.00</b><small>Still on plan.</small></p></div>`],
        ['21:40', 'pickup', 'Pickup', `<div class="card card--up"><p class="card__meta mono">Today · a cool breeze</p><p class="card__journal">Walked home under the plane trees. The chorus came on right on cue.</p></div>`],
        ['23:10', 'pickup', 'Pickup', `<div class="card card--up card--memory"><p class="card__meta mono">On this day</p><p class="card__journal">A year ago, by the sea: “I hope I stay this relaxed.”</p>${'PEN'}</div>`],
      ],
      end: 'Good night.',
    },
    principles: { title: 'Quiet. Reliable.<br />Yours.', t: [['Local-first', 'Your data stays on your device. Export it whole, anytime.'], ['Plain words', 'No forms. One sentence is enough.'], ['AI, with consent', 'Offline first. Online only when you say so.']] },
    collection: 'All apps',
    footer: { bye: 'Good night.<br />See you tomorrow.', products: 'Products', page: 'This page', links: [['A day', '#day'], ['Principles', '#principles'], ['Back to morning ↑', '#top']], copy: 'Pick up life’s little waves', tm: 'iPhone, iPad and iOS are trademarks of Apple Inc.' },
    close: 'Close', filmLabel: 'Product film',
  },
};

export const PEN = `<svg class="pen-circle" viewBox="0 0 220 80" aria-hidden="true"><path d="M30 46 C 24 18, 120 6, 186 20 C 222 30, 204 66, 120 70 C 52 74, 14 60, 26 36 C 32 24, 70 14, 98 12"/></svg>`;
export const ROMAN = ['i', 'ii', 'iii', 'iv'];
export const ICON = { pickup: '/media/icon-pickup.webp', pickplan: '/media/icon-pickplan.webp', pickbank: '/media/icon-pickbank.webp' };
export const NAME = { pickup: 'Pickup', pickplan: 'PickPlan', pickbank: 'PickBank' };
export const markSVG = (cls = 'mark') => `<span class="${cls}" aria-hidden="true"><svg viewBox="0 0 156 156"><path d="${WAVE_PATH}"/></svg></span>`;

export const features = (list) => `<ol class="features" data-reveal>${list.map(([h, p], k) => `<li class="feature${k ? '' : ' is-active'}"><span class="feature__n">${ROMAN[k]}</span><div><h3>${h}</h3><p>${p}</p></div><span class="feature__bar"></span></li>`).join('')}</ol>`;
const actions = (t, key, url) => `<div class="actions" data-reveal><a class="btn btn--solid" href="${url}" data-leave="${key}" data-cursor="${t.enter}">${t.visit(NAME[key])}<span class="btn__arrow">↗</span></a><button class="btn btn--ghost" type="button" data-video="${key}" data-cursor="${t.play}"><span class="play"></span>${t.film}</button></div>`;
const chapterHead = (n, key, t) => `<p class="chapter__index mono"><span>0${n}</span><span>${t[key].cat}</span></p><h2 class="chapter__name display" data-split-chars>${NAME[key]}</h2><p class="chapter__tagline serif-cn" data-reveal>${t[key].line}</p>`;


export const pickupDevice = (alts, shots = ['journal', 'timeline', 'revisit', 'datavault']) => `<div class="device" data-tilt><div class="device__screen">
          ${shots.map((s, k) => `<img class="screen${k ? '' : ' is-active'}" src="/media/pickup-${s}.webp" alt="${alts[k]}" width="588" height="1278"${k ? ' loading="lazy"' : ''} />`).join('')}
          <span class="island"></span></div></div>`;

export const planDevice = (p, v) => `<div class="device device--plan" data-tilt><div class="device__screen plan">
          <div class="screen is-active plan-ai" data-state="0">
            <div class="plan__bar"><b>${p.ai}</b><span class="plan__pill mono">${p.offline}</span></div>
            <div class="plan-ai__msg"><span class="plan-ai__typed" data-type="${p.msg}">${p.msg}</span><i class="caret"></i></div>
            <p class="plan-ai__hint">${p.hint}</p>
            <div class="draft"><span class="box"></span><div><b>${p.d1[0]}</b><small>${p.d1[1]}</small></div><span class="draft__add">${p.add}</span></div>
            <div class="draft"><span class="box"></span><div><b>${p.d2[0]}</b><small class="due">${p.d2[1]}</small></div><span class="draft__add">${p.add}</span></div>
            <div class="plan__tabs"><span>${p.tabs[0]}</span><span class="on">${p.tabs[1]}</span><span>${p.tabs[2]}</span></div>
          </div>
          <div class="screen plan-list" data-state="1">
            <div class="plan__bar"><b>Pickplan</b><span class="plan__icons"><i></i><i></i><i></i></span></div>
            <p class="group due">${p.groups[0][0]} <span>${p.groups[0][1]}</span></p>
            <div class="task"><span class="box"></span><div><b>${p.tasks[0][0]}</b><small class="due">${p.tasks[0][1]}</small></div></div>
            <p class="group">${p.groups[1][0]} <span>${p.groups[1][1]}</span></p>
            <div class="task done"><span class="box"></span><div><b>${p.tasks[1][0]}</b><small>${p.tasks[1][1]}</small></div></div>
            <div class="task done"><span class="box"></span><div><b>${p.tasks[2][0]}</b><small>${p.tasks[2][1]}</small></div></div>
            <div class="task" data-tick><span class="box"></span><div><b>${p.tasks[3][0]}</b><small>${p.tasks[3][1]}</small></div></div>
            <p class="group">${p.groups[2][0]} <span>${p.groups[2][1]}</span></p>
            <div class="task"><span class="box"></span><div><b>${p.tasks[4][0]}</b><small class="due">${p.tasks[4][1]}</small></div></div>
            <span class="plan__new">${p.new}</span>
            <div class="plan__tabs"><span class="on">${p.tabs[0]}</span><span>${p.tabs[1]}</span><span>${p.tabs[2]}</span></div>
          </div>
          <div class="screen plan-focus" data-state="2">
            <div class="plan__bar"><b>${p.focus}</b><span class="plan__pill mono">⌘F</span></div>
            <div class="focus"><svg class="focus__ring" viewBox="0 0 120 120"><circle cx="60" cy="60" r="52" class="track"/><circle cx="60" cy="60" r="52" class="prog" pathLength="100"/></svg><div class="focus__time"><b class="mono" data-focus-time>24:59</b><small>${p.focusTask}</small></div></div>
            <div class="focus__chips"><span>${p.chips[0]}</span><span class="due">${p.chips[1]}</span></div>
            <div class="toast">${p.toast}</div>
            <div class="plan__tabs"><span class="on">${p.tabs[0]}</span><span>${p.tabs[1]}</span><span>${p.tabs[2]}</span></div>
          </div>
${v ? `          <div class="screen plan-vault" data-state="3">
            <div class="plan__bar"><b>${v.vault}</b><span class="plan__pill mono">.pickplan.json</span></div>
            <div class="vstats">${v.stats.map(([n, l]) => `<div><b>${n}</b><small>${l}</small></div>`).join('')}</div>
            <div class="vtoggle" data-row><div><b>${v.auto}</b><small>${v.autoMeta}</small></div><span class="switch on"></span></div>
            ${v.snaps.map(([a, b2], k) => `<div class="vrow" data-row><span class="vdot${k === 2 ? ' pin' : ''}"></span><div><b>${a}</b><small>${b2}</small></div><span class="vgo">↺</span></div>`).join('')}
            <div class="vbtns" data-row><span class="on">${v.export}</span><span>${v.import}</span></div>
            <div class="plan__tabs"><span>${p.tabs[0]}</span><span>${p.tabs[1]}</span><span class="on">${p.tabs[2]}</span></div>
          </div>
` : ''}          <span class="island"></span></div></div>`;

export const bankDevice = (b, v) => `<div class="device device--bank" data-tilt><div class="device__screen bank">
          <div class="screen is-active bank-ledger" data-state="0">
            <div class="bank__head"><small class="mono">CLASSIC WARM DARK</small><b>${b.name}</b><span class="bank__month">${b.month}</span></div>
            <div class="bank__card"><div class="ring" style="--p:67.7"><span><small>${b.avail}</small>67.7%</span></div><div><small>${b.left}</small><b class="mono">¥3,386.00</b><p><span class="neg">${b.spent}</span><span class="pos">${b.income}</span></p></div></div>
            <p class="bank__label">${b.today}</p>
            <div class="entry"><span class="entry__ic">☕</span><div><b>${b.e1[0]}</b><small>${b.e1[1]}</small></div><span class="amt">−¥28.00</span></div>
            <div class="entry"><span class="entry__ic">🚇</span><div><b>${b.e2[0]}</b><small>${b.e2[1]}</small></div><span class="amt">−¥6.00</span></div>
            <div class="bank__input"><span class="plus">+</span><span class="bank__typed" data-type="${b.input}">${b.input}</span><span class="send">${b.parse}</span></div>
          </div>
          <div class="screen bank-insight" data-state="1">
            <div class="bank__head"><small class="mono">HERMES ROYAL BLUE</small><b>${b.insight}</b><span class="bank__month">${b.monthShort}</span></div>
            <div class="heat" aria-hidden="true"></div>
            <p class="bank__label">${b.limits}</p>
            ${[['42%', '¥840 / 2000'], ['18%', '¥144 / 800'], ['64%', '¥448 / 700'], ['29%', '¥182 / 620']].map(([w, v], k) => `<div class="limit"><span>${b.cats[k]}</span><i style="--w:${w}"></i><b class="mono">${v}</b></div>`).join('')}
            <div class="ask"><small class="mono">${b.askL}</small>${b.ask}<b>${b.askA}</b></div>
          </div>
          <div class="screen bank-pet" data-state="2">
            <img class="pet-room" src="/media/room-cat-night.webp" alt="" width="540" height="960" loading="lazy" />
            <div class="pet-hud"><b>${b.pet}</b><small class="mono">${b.petMeta}</small></div>
            <img class="pet-sprite" src="/media/cat-play-0.webp" alt="${b.petAlt}" width="256" height="256" loading="lazy" data-sprite="/media/cat-play-{i}.webp" data-frames="6" />
            <p class="pet-bubble">${b.bubble}</p>
          </div>
${v ? `          <div class="screen bank-vault" data-state="3">
            <div class="bank__head"><small class="mono">DATA SOVEREIGNTY</small><b>${v.vault}</b><span class="bank__month">${v.auto}</span></div>
            ${v.formats.map(([a, b2], k) => `<div class="entry vfmt" data-row><span class="entry__ic">${['⬡', '🔒', '▦', '≡'][k]}</span><div><b>${a}</b><small>${b2}</small></div><span class="vgo">↗</span></div>`).join('')}
            <p class="bank__label">${v.importsL}</p>
            <div class="vchips" data-row>${v.imports.map((x) => `<span>${x}</span>`).join('')}</div>
          </div>
` : ''}          <span class="island"></span></div></div>`;

function page(L) {
  const t = T[L], u = URLS[L], p = t.pickplan.ui, b = t.pickbank.ui;
  return `<!doctype html>
<html lang="${t.lang}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
  <title>${t.title}</title>
  <meta name="description" content="${t.desc}" />
  <meta name="theme-color" content="#F1EEE6" />
  <meta name="color-scheme" content="light" />
  <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
  <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
  ${L === 'zh' ? '<link rel="preload" href="/fonts/picks-serif-sc.woff2" as="font" type="font/woff2" crossorigin />' : ''}
  <link rel="canonical" href="${SITE}${t.path}" />
  <link rel="alternate" hreflang="${T.zh.lang}" href="${SITE}/" />
  <link rel="alternate" hreflang="en" href="${SITE}/en/" />
  <link rel="alternate" hreflang="x-default" href="${SITE}/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${t.title}" />
  <meta property="og:description" content="${t.desc}" />
  <meta property="og:image" content="${SITE}${t.ogImage}" />
  <meta property="og:url" content="${SITE}${t.path}" />
  <meta property="og:site_name" content="Picks" />
  <meta name="twitter:card" content="summary_large_image" />
  <script>document.documentElement.classList.add('js');</script>
</head>
<body>
  <a class="skip" href="#main">${t.skip}</a>
  <div class="grain" aria-hidden="true"></div>
  <canvas id="field" aria-hidden="true"></canvas>
  <div id="picks-layer" aria-hidden="true"></div>
  <div class="cursor" aria-hidden="true"><span class="cursor__dot"></span><span class="cursor__ring"><span class="cursor__label"></span></span></div>

  <header class="nav" data-nav>
    <a class="brand" href="#top" data-link aria-label="${t.home}">${markSVG()}<span class="brand__word">Picks</span></a>
    <nav class="nav__links" aria-label="${L === 'zh' ? '主导航' : 'Main'}">
      <a href="#pickup" data-link>${t.nav[0]}</a><a href="#day" data-link>${t.nav[1]}</a><a href="#principles" data-link>${t.nav[2]}</a><a href="#collection" data-link>${t.nav[3]}</a>
    </nav>
    <a class="lang" href="${t.other.href}" hreflang="${t.other.hreflang}" lang="${t.other.hreflang}" aria-label="${t.other.name}"><span class="${L === 'zh' ? 'on' : ''}">中</span><i></i><span class="${L === 'en' ? 'on' : ''}">EN</span></a>
  </header>

  <main id="main">
    <section class="hero" id="top" data-scene="field" data-theme="paper">
      <div class="hero__inner content">
        <div class="hero__top"><p class="hero__hint mono" data-intro><span class="hint-dot"></span>${t.hint}</p></div>
        <div class="hero__bottom">
          <h1 class="wordmark" aria-label="Picks"><span class="wordmark__row" aria-hidden="true"><span class="wm-ch">P</span><span class="wm-ch wm-i">ı<span class="tittle"><svg class="tittle__ring" viewBox="-60 -60 120 120"></svg></span></span><span class="wm-ch">c</span><span class="wm-ch">k</span><span class="wm-ch">s</span></span></h1>
          <div class="hero__copy">
            <p class="hero__title serif-cn" data-split>${t.slogan}</p>
            <p class="hero__sub" data-intro>${t.sub}</p>
            <ul class="chips" data-intro>${['pickup', 'pickplan', 'pickbank'].map((k, i) => `<li><a href="#${k}" data-link class="chip"><img src="${ICON[k]}" alt="" width="28" height="28" />${NAME[k]}<span>${t.chips[i]}</span></a></li>`).join('')}</ul>
          </div>
        </div>
      </div>
    </section>

    <section class="shi" id="shi" data-scene="wave" data-theme="paper">
      <div class="sticky content"><div class="shi__grid wrap"><div class="shi__entry">
        ${markSVG('mark mark--lg')}
        <p class="manifesto serif-cn" data-lit>${t.manifesto}</p>
      </div></div></div>
    </section>

    <section class="chapter chapter--pickup" id="pickup" data-scene="pickup" data-theme="paper" data-features="4">
      <div class="sticky content"><div class="chapter__grid wrap">
        <div class="chapter__text">${chapterHead(1, 'pickup', t)}${features(t.pickup.f)}${actions(t, 'pickup', u.pickup)}</div>
        <div class="chapter__stage">${pickupDevice(t.pickup.alts)}</div>
      </div></div>
    </section>

    <section class="chapter chapter--pickplan" id="pickplan" data-scene="pickplan" data-theme="black" data-features="3">
      <div class="bg" aria-hidden="true"></div>
      <div class="sticky content"><div class="chapter__grid wrap">
        <div class="chapter__text">${chapterHead(2, 'pickplan', t)}${features(t.pickplan.f)}${actions(t, 'pickplan', u.pickplan)}</div>
        <div class="chapter__stage">${planDevice(p)}</div>
      </div></div>
    </section>

    <section class="chapter chapter--pickbank" id="pickbank" data-scene="pickbank" data-theme="royal" data-features="3">
      <div class="bg" aria-hidden="true"></div>
      <div class="sticky content"><div class="chapter__grid wrap">
        <div class="chapter__text">${chapterHead(3, 'pickbank', t)}${features(t.pickbank.f)}${actions(t, 'pickbank', u.pickbank)}</div>
        <div class="chapter__stage">${bankDevice(b)}</div>
      </div></div>
    </section>

    <section class="day" id="day" data-scene="day" data-theme="dawn">
      <div class="bg" aria-hidden="true"></div>
      <div class="sticky content">
        <div class="day__head wrap"><h2 class="day__title serif-cn" data-split>${t.day.title}</h2><div class="day__clock mono" aria-hidden="true"><span data-day-clock>07:30</span><i class="day__sun"></i></div></div>
        <div class="day__rail" aria-hidden="true"><span class="day__rail-fill"></span></div>
        <ol class="day__track">
          ${t.day.m.map(([time, key, name, card]) => `<li class="moment"><time class="moment__time display">${time}</time><p class="moment__app mono"><img src="${ICON[key]}" alt="" width="20" height="20" />${name}</p>${card.replace('PEN', PEN)}</li>`).join('\n          ')}
          <li class="moment moment--end"><p class="day__end serif-cn">${t.day.end}</p></li>
        </ol>
      </div>
    </section>

    <section class="principles" id="principles" data-scene="principles" data-theme="night">
      <div class="bg" aria-hidden="true"></div>
      <div class="content wrap">
        <div class="principles__head"><h2 class="principles__title serif-cn" data-split>${t.principles.title}</h2></div>
        <ol class="tenets">${t.principles.t.map(([h, p], k) => `<li class="tenet" data-reveal><span class="tenet__n display-it">${ROMAN[k]}.</span><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
      </div>
    </section>

    <section class="collection" id="collection" data-scene="collection" data-theme="night">
      <div class="bg" aria-hidden="true"></div>
      <div class="content wrap">
        <p class="eyebrow mono collection__head">${t.collection}</p>
        <ul class="rows">${['pickup', 'pickplan', 'pickbank'].map((k, i) => `<li><a class="row" href="${u[k]}" data-leave="${k}" data-preview="/media/poster-${k}.webp" data-cursor="${t.enter}"><span class="row__n mono">0${i + 1}</span><span class="row__name display">${NAME[k]}</span><span class="row__cat">${t[k].cat}</span><span class="row__line serif-cn">${t[k].line}</span><span class="row__url"><b>↗</b></span></a></li>`).join('')}</ul>
      </div>
      <div class="preview" aria-hidden="true"><div class="preview__inner"><img alt="" /></div></div>
    </section>

    <footer class="footer" data-scene="footer" data-theme="night">
      <div class="bg" aria-hidden="true"></div>
      <div class="content wrap footer__inner">
        <div class="footer__top">
          <p class="footer__bye serif-cn" data-split>${t.footer.bye}</p>
          <div class="footer__cols">
            <div><p class="mono footer__label">${t.footer.products}</p>${['pickup', 'pickplan', 'pickbank'].map((k) => `<a href="${u[k]}" data-leave="${k}">${NAME[k]}<span>${t[k].cat}</span></a>`).join('')}</div>
            <div><p class="mono footer__label">${t.footer.page}</p>${t.footer.links.map(([l, h]) => `<a href="${h}" data-link>${l}</a>`).join('')}<a href="${t.other.href}" hreflang="${t.other.hreflang}">${t.other.name}</a></div>
          </div>
        </div>
        <div class="footer__mark" aria-hidden="true"></div>
        <div class="footer__base mono"><span class="footer__brand">${markSVG('mark mark--sm')}© <span data-year>2026</span> Picks · ${t.footer.copy}</span><span>${t.footer.tm}</span></div>
      </div>
    </footer>
  </main>

  <div class="curtain" aria-hidden="true"><div class="curtain__inner"><img class="curtain__icon" alt="" width="72" height="72" /><p class="curtain__name display"></p><p class="curtain__line serif-cn"></p></div></div>
  <dialog class="film" aria-label="${t.filmLabel}"><div class="film__frame"><video class="film__video" controls playsinline preload="none"></video><button class="film__close mono" type="button">${t.close} ✕</button></div></dialog>
  <script type="module" src="/src/main.js"></script>
</body>
</html>
`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync(`${root}index.html`, amp(page('zh')));
  mkdirSync(`${root}en`, { recursive: true });
  writeFileSync(`${root}en/index.html`, amp(page('en')));
  console.log('pages: index.html, en/index.html');
}
