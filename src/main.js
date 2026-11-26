import '@fontsource-variable/bodoni-moda/standard.css';
import '@fontsource-variable/bodoni-moda/standard-italic.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import './fonts.css';
import './style.css';

import { LANG, reduced, desktop, $, setupScroll, bindPointer, boxMaker, footerBox, sceneTimeline, navController, reveals, fontsReady, onResize, gsap, ScrollTrigger, SplitText } from './common.js';
import { createField } from './field.js';
import { createPicks, drawRing } from './picks.js';
import { initChapters } from './chapters.js';
import { initDay } from './day.js';
import { initCursor, initMagnetic, initLeave, initFilm, initPreview } from './ui.js';

try { localStorage.setItem('picks-lang', LANG); } catch {}
const lenis = setupScroll();

// ---------- the field ----------
const field = createField($('#field'), { reduced });
const picks = createPicks($('#picks-layer'), field, LANG);
bindPointer(field);

function boxes(w, h, mobile) {
  const B = boxMaker(w, h);
  const footer = footerBox(h);
  if (!mobile) {
    return {
      wave: B(0.5, 0.24, 0.95, 0.8),
      pickup: B(0.43, 0.24, 0.75, 0.76),
      pickplan: B(0.45, 0.17, 0.84, 0.83),
      pickbank: B(0.44, 0.14, 0.85, 0.86),
      day: B(0.03, 0.24, 0.97, 0.98),
      principles: B(0.02, 0.14, 0.44, 0.9),
      footer,
    };
  }
  return {
    wave: B(0.08, 0.1, 0.92, 0.36),
    pickup: B(0.12, 0.08, 0.88, 0.36),
    pickplan: B(0.14, 0.08, 0.86, 0.36),
    pickbank: B(0.12, 0.06, 0.88, 0.38),
    day: B(0.02, 0.12, 0.98, 0.5),
    principles: B(0.08, 0.1, 0.92, 0.5),
    footer,
  };
}
const timeline = () => sceneTimeline(field, { stickySel: '.shi, .chapter, .day' });

// ---------- nav ----------
let dayTheme = 'paper';
const navScroll = navController({
  linkFor: { pickup: 0, pickplan: 0, pickbank: 0, day: 1, principles: 2, collection: 3 },
  override: (s) => (s.classList.contains('day') && desktop ? dayTheme : null),
});
function onScroll(scroll) {
  navScroll(scroll);
  // picks belong to the morning only
  const o = Math.max(0, 1 - scroll / (innerHeight * 0.45));
  $('#picks-layer').style.opacity = o;
  picks.setEnabled(o > 0.05);
}

gsap.ticker.add((t, dt) => {
  if (lenis) lenis.raf(t * 1000);
  const scroll = lenis ? lenis.animatedScroll : scrollY;
  field.tick(Math.min(dt, 64) / 1000, scroll);
  picks.tick();
  onScroll(scroll);
});

// pick a moment
let lastUserPick = -1e9;
$('.hero').addEventListener('pointerdown', (e) => {
  if (e.target.closest('a, button')) return;
  lastUserPick = performance.now();
  picks.add(field.pickNearest(e.clientX, e.clientY, 200));
});
function autoPick() {
  const [w, h] = field.size;
  if (performance.now() - lastUserPick < 9000 || picks.count >= (w < 600 ? 1 : 2) || document.hidden) return;
  const art = $('.hero__top').getBoundingClientRect().bottom + (w < 600 ? 40 : 70);
  const floor = $('.wordmark').getBoundingClientRect().top - (w < 600 ? 26 : 40);
  if (floor - art < (w < 600 ? 30 : 60)) return;
  picks.add(field.pickNearest(w * (w < 600 ? 0.07 + Math.random() * 0.22 : 0.15 + Math.random() * 0.6), art + Math.random() * (floor - art), w < 600 ? 60 : 220));
}

// ---------- intro ----------
function intro() {
  if (reduced) { picks.add(field.pickNearest(innerWidth * 0.6, innerHeight * 0.35, 400)); return; }
  const title = SplitText.create('.hero__title', { type: 'lines', mask: 'lines' });
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  field.intro();
  tl.fromTo('.nav .mark', { opacity: 0, scale: 0.4, rotate: -30 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.1, ease: 'expo.out' }, 0.15)
    .fromTo('.nav .mark path', { xPercent: -60, yPercent: 40 }, { xPercent: 0, yPercent: 0, duration: 1.4, ease: 'expo.out' }, 0.2)
    .fromTo('.wm-ch', { opacity: 0, yPercent: 30, filter: 'blur(14px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.6, stagger: 0.07 }, 0.3)
    .fromTo('.tittle', { scale: 0 }, { scale: 1, duration: 0.9, ease: 'back.out(3)' }, 1.15)
    .add(() => drawRing($('.tittle__ring'), 40, { width: 1.5, duration: 1.1 }), 1.45)
    .from(title.lines, { yPercent: 110, duration: 1.4, stagger: 0.12 }, 0.7)
    .fromTo('[data-intro]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.07 }, 1.0)
    .add(() => { autoPick(); setInterval(autoPick, 5200); }, 2.6);
  // touch the wordmark and the pen circles the dot again
  let redraw = 0;
  $('.wordmark').addEventListener('pointerenter', () => {
    if (performance.now() - redraw < 1400) return;
    redraw = performance.now();
    gsap.fromTo('.tittle', { scale: 0.6 }, { scale: 1, duration: 0.8, ease: 'back.out(3)' });
    drawRing($('.tittle__ring'), 40, { width: 1.5, duration: 0.9 });
  });
}

fontsReady().then(() => {
  document.documentElement.classList.add('is-ready');
  field.setLayout(boxes);
  initChapters({ desktop, reduced });
  initDay({ desktop, reduced, onTheme: (t) => (dayTheme = t) });
  reveals({ litTrigger: '.shi' });
  initCursor();
  initMagnetic();
  initLeave({ reduced });
  initFilm({ lenis });
  initPreview();
  intro();
  ScrollTrigger.refresh();
  timeline();
  ScrollTrigger.addEventListener('refresh', timeline);
  document.fonts.ready.then(() => { field.resize(); ScrollTrigger.refresh(); });
});

onResize(() => { field.resize(); timeline(); });
