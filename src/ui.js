import { gsap } from 'gsap';

const EN = document.documentElement.lang.startsWith('en');
export const PRODUCTS = {
  picks: { name: 'Picks', line: EN ? 'Pick up life’s little waves.' : '拾起，生活的浪花。', icon: '/mark.svg', bg: '#f1eee6', fg: '#121211' },
  pickup: { name: 'Pickup', line: EN ? 'Keep the little things.' : '把日子，拾起来。', icon: '/media/icon-pickup.webp', bg: '#f4f3ef', fg: '#111111', video: 'https://picks-pickup.pages.dev/media/film.mp4', poster: '/media/poster-pickup.webp' },
  pickplan: { name: 'PickPlan', line: EN ? 'Plan in plain words.' : '做计划，说大白话。', icon: '/media/icon-pickplan.webp', bg: '#000000', fg: '#f4f4f4', video: 'https://picks-pickplan.pages.dev/media/film.mp4', poster: '/media/poster-pickplan.webp' },
  pickbank: { name: 'PickBank', line: EN ? 'Every coin, in a sentence.' : '一句话，记一笔。', icon: '/media/icon-pickbank.webp', bg: '#1022e0', fg: '#ffffff', video: 'https://picks-pickbank.pages.dev/media/film.mp4', poster: '/media/poster-pickbank.webp' },
};

// ---------- custom cursor ----------
export function initCursor() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = document.querySelector('.cursor');
  const label = el.querySelector('.cursor__label');
  const dot = el.querySelector('.cursor__dot');
  const ring = el.querySelector('.cursor__ring');
  document.documentElement.classList.add('has-cursor');
  const dx = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'none' }), dy = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'none' });
  const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' }), ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' });
  gsap.set([dot, ring], { x: innerWidth / 2, y: innerHeight / 2 });
  let shown = false;
  addEventListener('pointermove', (e) => {
    if (!shown) { shown = true; gsap.set([dot, ring], { x: e.clientX, y: e.clientY }); gsap.to(el, { opacity: 1, duration: 0.4 }); }
    dx(e.clientX); dy(e.clientY); rx(e.clientX); ry(e.clientY);
  }, { passive: true });
  addEventListener('pointerdown', () => el.classList.add('is-down'));
  addEventListener('pointerup', () => el.classList.remove('is-down'));
  document.addEventListener('pointerover', (e) => {
    const t = e.target.closest('[data-cursor]');
    const link = e.target.closest('a, button, .feature');
    el.classList.toggle('is-label', !!t);
    el.classList.toggle('is-link', !t && !!link);
    if (t) label.textContent = t.dataset.cursor;
  });
  document.addEventListener('pointerleave', () => gsap.to(el, { opacity: 0, duration: 0.3 }));
  document.addEventListener('pointerenter', () => shown && gsap.to(el, { opacity: 1, duration: 0.3 }));
}

// ---------- magnetic buttons ----------
export function initMagnetic() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  document.querySelectorAll('.btn, .chip, .row__url b').forEach((b) => {
    const qx = gsap.quickTo(b, 'x', { duration: 0.6, ease: 'power3' }), qy = gsap.quickTo(b, 'y', { duration: 0.6, ease: 'power3' });
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); qx((e.clientX - r.left - r.width / 2) * 0.22); qy((e.clientY - r.top - r.height / 2) * 0.3); });
    b.addEventListener('pointerleave', () => { qx(0); qy(0); });
  });
}

// ---------- leaving for a product: ink curtain in that product's colour ----------
export function initLeave({ reduced }) {
  const curtain = document.querySelector('.curtain');
  const icon = curtain.querySelector('.curtain__icon');
  const name = curtain.querySelector('.curtain__name');
  const line = curtain.querySelector('.curtain__line');
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-leave]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const p = PRODUCTS[a.dataset.leave];
    if (!p) return;
    e.preventDefault();
    const href = a.href;
    if (reduced) { location.href = href; return; }
    const x = e.clientX || innerWidth / 2, y = e.clientY || innerHeight / 2;
    curtain.style.setProperty('--c', p.bg);
    curtain.style.setProperty('--cf', p.fg);
    icon.src = p.icon; name.textContent = p.name; line.textContent = p.line;
    curtain.classList.add('is-on');
    const tl = gsap.timeline({ onComplete: () => { location.href = href; } });
    tl.fromTo(curtain, { clipPath: `circle(0% at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)`, duration: 1.0, ease: 'expo.inOut' })
      .fromTo([icon, name, line], { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, stagger: 0.07, ease: 'expo.out' }, 0.45)
      .to({}, { duration: 0.25 });
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted || curtain.classList.contains('is-on')) { curtain.classList.remove('is-on'); gsap.set(curtain, { clipPath: 'circle(0% at 50% 50%)' }); }
  });
}

// ---------- films ----------
export function initFilm({ lenis }) {
  const dlg = document.querySelector('.film');
  const video = dlg.querySelector('video');
  const frame = dlg.querySelector('.film__frame');
  const close = () => {
    gsap.to(frame, { scale: 0.94, opacity: 0, duration: 0.35, ease: 'power2.in', onComplete: () => { dlg.close(); } });
  };
  dlg.addEventListener('close', () => { video.pause(); video.removeAttribute('src'); video.load(); lenis && lenis.start(); });
  dlg.addEventListener('cancel', (e) => { e.preventDefault(); close(); });
  dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
  dlg.querySelector('.film__close').addEventListener('click', close);
  document.querySelectorAll('[data-video]').forEach((b) => b.addEventListener('click', () => {
    const p = PRODUCTS[b.dataset.video];
    video.poster = p.poster;
    video.src = p.video;
    dlg.showModal();
    lenis && lenis.stop();
    gsap.fromTo(frame, { scale: 0.92, opacity: 0, y: 30 }, { scale: 1, opacity: 1, y: 0, duration: 0.8, ease: 'expo.out' });
    video.play().catch(() => {});
  }));
}

// ---------- collection: a preview that follows the hand ----------
export function initPreview() {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const pv = document.querySelector('.preview');
  const inner = pv.querySelector('.preview__inner');
  const img = pv.querySelector('img');
  const qx = gsap.quickTo(pv, 'x', { duration: 0.7, ease: 'power3' }), qy = gsap.quickTo(pv, 'y', { duration: 0.7, ease: 'power3' });
  const qr = gsap.quickTo(pv, 'rotation', { duration: 0.9, ease: 'power3' });
  let lastX = 0;
  const rows = document.querySelectorAll('.row');
  rows.forEach((r) => {
    r.addEventListener('pointerenter', () => {
      img.src = r.dataset.preview;
      gsap.to(pv, { opacity: 1, duration: 0.3 });
      gsap.to(inner, { clipPath: 'inset(0% 0% 0% 0% round 14px)', duration: 0.8, ease: 'expo.out' });
    });
    r.addEventListener('pointerleave', () => {
      gsap.to(inner, { clipPath: 'inset(50% 0% 50% 0% round 14px)', duration: 0.5, ease: 'expo.in' });
      gsap.to(pv, { opacity: 0, duration: 0.3, delay: 0.25 });
    });
    r.addEventListener('pointermove', (e) => {
      const w = pv.offsetWidth, h = pv.offsetHeight;
      qx(e.clientX - w * 0.5 + w * 0.35); qy(e.clientY - h * 0.5);
      qr(gsap.utils.clamp(-8, 8, (e.clientX - lastX) * 0.6)); lastX = e.clientX;
    });
  });
}
