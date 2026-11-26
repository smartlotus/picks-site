// Shared motion plumbing for the Picks company site and the three product sites.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

export const LANG = document.documentElement.lang.startsWith('en') ? 'en' : 'zh';
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const desktop = matchMedia('(min-width: 960px)').matches;
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export function setupScroll() {
  $$('[data-year]').forEach((n) => (n.textContent = new Date().getFullYear()));
  let lenis = null;
  if (!reduced) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, touchMultiplier: 1.2 });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.lagSmoothing(0);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]');
    if (!a) return;
    const target = $(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { duration: 1.8, easing: (t) => 1 - Math.pow(1 - t, 4) });
    else target.scrollIntoView();
  });
  return lenis;
}

export function bindPointer(field) {
  addEventListener('pointermove', (e) => field.setPointer(e.clientX, e.clientY, true), { passive: true });
  addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') field.setPointer(-9999, -9999, false); });
  document.documentElement.addEventListener('pointerleave', () => field.setPointer(-9999, -9999, false));
}

export const boxMaker = (w, h) => (x0, y0, x1, y1) => ({ x: x0 * w, y: y0 * h, w: (x1 - x0) * w, h: (y1 - y0) * h });

export function footerBox(h) {
  const r = $('.footer__mark').getBoundingClientRect();
  const maxScroll = document.documentElement.scrollHeight - h;
  return { x: r.left, y: r.top + scrollY - maxScroll, w: r.width, h: r.height };
}

// Scroll ranges in which each [data-scene] holds its shape; the field morphs in between.
export function sceneTimeline(field, { stickySel, first = 'field' }) {
  const vh = innerHeight;
  const maxScroll = document.documentElement.scrollHeight - vh;
  const items = [{ name: first, start: 0, end: vh * 0.12 }];
  $$('[data-scene]').forEach((el, k) => {
    const name = el.dataset.scene;
    if (k === 0 || name === 'footer') return;
    const top = el.getBoundingClientRect().top + scrollY, H = el.offsetHeight;
    const sticky = desktop && el.matches(stickySel);
    items.push({ name, start: sticky ? top - vh * 0.06 : top - vh * 0.35, end: sticky ? top + H - vh * 1.25 : top + H - vh * 0.9 });
  });
  items.push({ name: 'footer', start: maxScroll - vh * 0.04, end: maxScroll + 10 });
  for (let i = 1; i < items.length; i++) {
    items[i].start = Math.max(items[i].start, items[i - 1].end + 1);
    items[i].end = Math.max(items[i].end, items[i].start);
  }
  field.setTimeline(items);
}

// Nav colour follows the section under it; hides while reading downwards.
export function navController({ linkFor = {}, override } = {}) {
  const nav = $('[data-nav]');
  const navLinks = $$('.nav__links a');
  const themed = $$('main > section, main > footer');
  let last = 0;
  return (scroll) => {
    let theme = 'paper', current = null;
    for (const s of themed) {
      const r = s.getBoundingClientRect();
      if (r.top <= 36 && r.bottom > 36) { theme = (override && override(s)) || s.dataset.theme; current = s.id || s.dataset.scene; break; }
    }
    if (nav.dataset.theme !== theme) nav.dataset.theme = theme;
    const li = linkFor[current];
    navLinks.forEach((a, k) => a.classList.toggle('is-current', k === li));
    const d = scroll - last;
    if (scroll > innerHeight * 0.9 && d > 3) nav.classList.add('is-hidden');
    else if (d < -3 || scroll < innerHeight * 0.5) nav.classList.remove('is-hidden');
    last = scroll;
  };
}

export function reveals({ litTrigger } = {}) {
  if (reduced) { gsap.set('[data-intro], .wm-ch, .nav .mark', { opacity: 1 }); gsap.set('.tittle', { scale: 1 }); return; }
  $$('[data-reveal]').forEach((el) => {
    gsap.from(el, { y: 28, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });
  $$('[data-split]').forEach((el) => {
    if (el.closest('.hero')) return;
    const s = SplitText.create(el, { type: 'lines', mask: 'lines' });
    gsap.from(s.lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 86%', once: true } });
  });
  $$('[data-split-chars]').forEach((el) => {
    if (el.closest('.hero')) return;
    const s = SplitText.create(el, { type: 'chars' });
    gsap.from(s.chars, { yPercent: 55, opacity: 0, rotate: 7, transformOrigin: '0% 100%', duration: 1.3, stagger: 0.045, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
  const lit = $('[data-lit]');
  if (lit) {
    const parts = LANG === 'en' ? lit.textContent.split(/(\s+)/) : [...lit.textContent];
    const chars = [];
    lit.replaceChildren(...parts.map((c) => { if (/^\s+$/.test(c)) return document.createTextNode(c); const n = document.createElement('span'); n.className = 'ch'; n.textContent = c; chars.push(n); return n; }));
    gsap.to(chars, {
      opacity: 1, stagger: 0.05, ease: 'none',
      scrollTrigger: desktop && litTrigger ? { trigger: litTrigger, start: 'top 35%', end: 'bottom 125%', scrub: 0.5 } : { trigger: lit, start: 'top 85%', end: 'bottom 45%', scrub: 0.5 },
    });
  }
  $$('.tenet').forEach((t) => {
    gsap.fromTo(t, { '--line-p': 0 }, { '--line-p': 1, ease: 'none', scrollTrigger: { trigger: t, start: 'top 92%', end: 'top 55%', scrub: true } });
  });
  // numbers count up the first time they are seen
  $$('[data-count]').forEach((el) => {
    const target = parseFloat(el.dataset.count.replace(/,/g, ''));
    const fmt = (v) => (el.dataset.count.includes(',') ? Math.round(v).toLocaleString('en-US') : String(Math.round(v)));
    const o = { v: 0 };
    el.textContent = fmt(0);
    gsap.to(o, { v: target, duration: 1.8, ease: 'expo.out', onUpdate: () => (el.textContent = fmt(o.v)), scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
  });
}

export function fontsReady() {
  return Promise.race([
    Promise.all([
      LANG === 'zh' ? document.fonts.load('500 100px "Picks Serif SC"', '拾') : Promise.resolve(),
      document.fonts.load('520 100px "Hanken Grotesk Variable"', '/n'),
      document.fonts.load('400 100px "Bodoni Moda Variable"', 'Pıcks'),
      document.fonts.load('italic 400 100px "Bodoni Moda Variable"', 'Quiet'),
      document.fonts.load('400 16px "IBM Plex Mono"', 'A'),
    ]),
    new Promise((r) => setTimeout(r, 2600)),
  ]);
}

export function onResize(fn) {
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(fn, 180); });
  addEventListener('load', () => ScrollTrigger.refresh());
}

export { gsap, ScrollTrigger, SplitText };
