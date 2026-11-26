import '@fontsource-variable/bodoni-moda/standard.css';
import '@fontsource-variable/bodoni-moda/standard-italic.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '@fontsource/ibm-plex-mono/400.css';
import '@fontsource/ibm-plex-mono/500.css';
import '../fonts.css';
import '../style.css';
import '../product.css';

import { reduced, desktop, $, $$, setupScroll, bindPointer, boxMaker, footerBox, sceneTimeline, navController, reveals, fontsReady, onResize, gsap, ScrollTrigger, SplitText } from '../common.js';
import { createField } from '../field.js';
import { initChapters } from '../chapters.js';
import { initCursor, initMagnetic, initLeave } from '../ui.js';

const ID = document.body.dataset.product;
const NAME = { pickup: 'Pickup', pickplan: 'PickPlan', pickbank: 'PickBank' }[ID];
const lenis = setupScroll();

const field = createField($('#field'), { reduced, footerText: NAME, vivid: [ID, 'siblings'] });
bindPointer(field);
function boxes(w, h, mobile) {
  const B = boxMaker(w, h);
  const footer = footerBox(h);
  return mobile
    ? { [ID]: B(0.2, 0.12, 0.8, 0.4), siblings: B(0.12, 0.05, 0.88, 0.24), footer }
    : { [ID]: B(0.55, 0.12, 0.93, 0.6), siblings: B(0.62, 0.08, 0.95, 0.4), footer };
}
const timeline = () => sceneTimeline(field, { stickySel: '.chapter', first: ID });
const navScroll = navController({ linkFor: { features: 0, details: 1, film: 2, install: 3 } });

// ---------- signature bands ----------
const rows = $$('[data-marquee]').map((el) => ({ el, dir: +el.dataset.marquee, x: 0, w: 0 }));
function marquee(dt) {
  const v = lenis ? Math.abs(lenis.velocity) : 0;
  for (const r of rows) {
    r.w ||= r.el.firstElementChild.offsetWidth / 2;
    r.x -= r.dir * (40 + v * 9) * dt;
    if (r.x < -r.w) r.x += r.w;
    if (r.x > 0) r.x -= r.w;
    r.el.firstElementChild.style.transform = `translate3d(${r.x.toFixed(1)}px,0,0)`;
  }
}

function bands() {
  if (reduced) return;
  const ipad = $('[data-band-scale]');
  if (ipad) gsap.fromTo(ipad, { scale: 0.84, rotateX: 14, yPercent: 8 }, { scale: 1, rotateX: 0, yPercent: 0, ease: 'none', scrollTrigger: { trigger: ipad, start: 'top bottom', end: 'center 55%', scrub: 0.6 } });
  const pets = $$('[data-pet]');
  if (pets.length) gsap.from(pets, { y: 60, opacity: 0, rotate: () => gsap.utils.random(-12, 12), duration: 1.1, ease: 'back.out(2.2)', stagger: 0.07, scrollTrigger: { trigger: '.pets', start: 'top 85%', once: true } });
  const frame = $('[data-cinema]');
  if (frame) gsap.fromTo(frame, { scale: 0.86, borderRadius: 40 }, { scale: 1, borderRadius: 18, ease: 'none', scrollTrigger: { trigger: frame, start: 'top bottom', end: 'center 60%', scrub: 0.6 } });
  $$('.sib').forEach((s, k) => gsap.from(s, { y: 80, opacity: 0, duration: 1.3, ease: 'expo.out', delay: k * 0.1, scrollTrigger: { trigger: '.sibs', start: 'top 85%', once: true } }));
}

function cinema() {
  const frame = $('[data-cinema]');
  if (!frame) return;
  const video = frame.querySelector('video');
  const btn = frame.querySelector('.cinema__play');
  btn.addEventListener('click', () => {
    frame.classList.add('is-playing');
    video.controls = true;
    video.play().catch(() => {});
  });
  ScrollTrigger.create({ trigger: frame, start: 'top bottom', end: 'bottom top', onLeave: () => video.pause(), onLeaveBack: () => video.pause() });
}

gsap.ticker.add((t, dt) => {
  if (lenis) lenis.raf(t * 1000);
  const scroll = lenis ? lenis.animatedScroll : scrollY;
  const s = Math.min(dt, 64) / 1000;
  field.tick(s, scroll);
  navScroll(scroll);
  if (rows.length && !reduced) marquee(s);
});

function intro() {
  if (reduced) return;
  const title = SplitText.create('.hero__title', { type: 'lines', mask: 'lines' });
  field.intro();
  gsap.timeline({ defaults: { ease: 'expo.out' } })
    .fromTo('.nav .mark', { opacity: 0, scale: 0.4, rotate: -30 }, { opacity: 1, scale: 1, rotate: 0, duration: 1.1 }, 0.1)
    .fromTo('.crumbs__sep, .crumbs__app', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 1, stagger: 0.08 }, 0.35)
    .fromTo('.pname .wm-ch', { opacity: 0, yPercent: 30, filter: 'blur(14px)' }, { opacity: 1, yPercent: 0, filter: 'blur(0px)', duration: 1.6, stagger: 0.06 }, 0.3)
    .from(title.lines, { yPercent: 110, duration: 1.4, stagger: 0.12 }, 0.7)
    .fromTo('[data-intro]', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.2, stagger: 0.07 }, 0.9);
}

fontsReady().then(() => {
  field.setLayout(boxes);
  initChapters({ desktop, reduced });
  reveals();
  bands();
  cinema();
  initCursor();
  initMagnetic();
  initLeave({ reduced });
  intro();
  ScrollTrigger.refresh();
  timeline();
  ScrollTrigger.addEventListener('refresh', timeline);
  document.fonts.ready.then(() => { field.resize(); ScrollTrigger.refresh(); });
});
onResize(() => { field.resize(); timeline(); rows.forEach((r) => (r.w = 0)); });
