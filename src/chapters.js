// Product chapters: scroll steps through features; each device is a living specimen.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const EN = document.documentElement.lang.startsWith('en');
const ADDED = EN ? '✓ Added' : '✓ 已加入计划';
const timers = new WeakMap();
const later = (el, fn, ms) => { const list = timers.get(el) || []; list.push(setTimeout(fn, ms)); timers.set(el, list); };
const cancel = (el) => { (timers.get(el) || []).forEach(clearTimeout); timers.set(el, []); (el._raf || []).forEach(cancelAnimationFrame); el._raf = []; };

function typeInto(node, text, speed = 55, done) {
  node.textContent = '';
  let i = 0;
  const host = node.closest('.screen');
  const step = () => {
    node.textContent = text.slice(0, ++i);
    if (i < text.length) later(host, step, speed + Math.random() * 40);
    else done && later(host, done, 260);
  };
  later(host, step, 380);
}

function rows(s) {
  const r = [...s.querySelectorAll('[data-row]')];
  r.forEach((e) => e.classList.remove('in'));
  r.forEach((e, k) => later(s, () => e.classList.add('in'), 250 + k * 160));
}

const behaviors = {
  'plan-ai'(s) {
    const typed = s.querySelector('[data-type]');
    const drafts = [...s.querySelectorAll('.draft')];
    const addLabel = drafts[0].querySelector('.draft__add').dataset.label ||= drafts[0].querySelector('.draft__add').textContent;
    drafts.forEach((d) => { d.classList.remove('in', 'added'); d.querySelector('.draft__add').textContent = addLabel; });
    typeInto(typed, typed.dataset.type, 60, () => {
      drafts.forEach((d, k) => later(s, () => d.classList.add('in'), 200 + k * 220));
      drafts.forEach((d, k) => later(s, () => { d.classList.add('added'); d.querySelector('.draft__add').textContent = ADDED; }, 1500 + k * 600));
    });
  },
  'plan-list'(s) {
    const t = s.querySelector('[data-tick]');
    t.classList.remove('is-ticked');
    later(s, () => t.classList.add('is-ticked'), 1100);
  },
  'plan-focus'(s) {
    const prog = s.querySelector('.prog');
    const label = s.querySelector('[data-focus-time]');
    const start = performance.now();
    const total = 25 * 60;
    s._raf = s._raf || [];
    const loop = (now) => {
      const el = (now - start) / 1000;
      const left = Math.max(0, total - 1 - Math.floor(el * 9));
      label.textContent = `${String(Math.floor(left / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
      prog.style.strokeDashoffset = String(100 - Math.min(100, ((total - left) / total) * 100));
      s._raf.push(requestAnimationFrame(loop));
    };
    s._raf.push(requestAnimationFrame(loop));
  },
  'bank-ledger'(s) {
    const typed = s.querySelector('[data-type]');
    const entries = [...s.querySelectorAll('.entry')];
    entries.forEach((e) => e.classList.remove('in'));
    typeInto(typed, typed.dataset.type, 70, () => entries.forEach((e, k) => later(s, () => e.classList.add('in'), 120 + k * 260)));
  },
  'bank-insight'() {},
  'plan-vault'(s) { rows(s); },
  'bank-vault'(s) { rows(s); },
  'bank-pet'(s) {
    const img = s.querySelector('[data-sprite]');
    const frames = Array.from({ length: +img.dataset.frames }, (_, i) => img.dataset.sprite.replace('{i}', i));
    frames.forEach((f) => { const im = new Image(); im.src = f; });
    let f = 0;
    const step = () => { img.src = frames[(f = (f + 1) % frames.length)]; later(s, step, 140); };
    later(s, step, 140);
  },
};

function heat(container) {
  if (!container || container.childElementCount) return;
  let seed = 11;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 35; i++) {
    const c = document.createElement('i');
    const v = i > 26 ? 0.06 : 0.12 + Math.pow(rnd(), 1.6) * 0.88;
    c.style.setProperty('--o', v.toFixed(2));
    c.style.transitionDelay = `${(i % 7) * 30 + Math.floor(i / 7) * 40}ms`;
    container.appendChild(c);
  }
}

function activate(chapter, idx) {
  if (chapter._idx === idx) return;
  chapter._idx = idx;
  chapter.querySelectorAll('.feature').forEach((f, k) => f.classList.toggle('is-active', k === idx));
  const screens = [...chapter.querySelectorAll('.device__screen > .screen')];
  screens.forEach((s, k) => {
    const on = k === Math.min(idx, screens.length - 1);
    if (s.classList.contains('is-active') && on) return;
    s.classList.toggle('is-active', on);
    cancel(s);
    if (on) { const key = [...s.classList].find((c) => behaviors[c]); key && behaviors[key](s); }
  });
}

export function initChapters({ desktop, reduced }) {
  const chapters = [...document.querySelectorAll('.chapter')];
  heat(document.querySelector('.heat'));

  chapters.forEach((ch) => {
    const n = ch.querySelectorAll('.feature').length;
    const bars = [...ch.querySelectorAll('.feature__bar')];
    const device = ch.querySelector('.device');
    ch._idx = -1;

    if (desktop) {
      ScrollTrigger.create({
        trigger: ch, start: 'top top', end: 'bottom bottom',
        onUpdate(self) {
          const p = self.progress * n;
          const idx = Math.min(n - 1, Math.floor(p));
          activate(ch, idx);
          bars.forEach((b, k) => { b.style.transform = `scaleX(${k < idx ? 0 : k === idx ? Math.min(1, p - idx) : 0})`; });
        },
      });
      ScrollTrigger.create({ trigger: ch, start: 'top 75%', once: true, onEnter: () => activate(ch, Math.max(0, ch._idx)) });
      // features are clickable: jump to that step
      ch.querySelectorAll('.feature').forEach((f, k) => {
        f.style.cursor = 'pointer';
        f.tabIndex = 0;
        f.setAttribute('role', 'button');
        const go = () => {
          const top = ch.offsetTop + ((ch.offsetHeight - innerHeight) * (k + 0.35)) / n;
          window.__lenis ? window.__lenis.scrollTo(top, { duration: 1.2 }) : scrollTo({ top, behavior: 'smooth' });
        };
        f.addEventListener('click', go);
        f.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      if (!reduced && device) {
        gsap.fromTo(ch.querySelector('.chapter__stage'), { yPercent: 22, scale: 0.9, opacity: 0 }, {
          yPercent: 0, scale: 1, opacity: 1, ease: 'none',
          scrollTrigger: { trigger: ch, start: 'top bottom', end: 'top top', scrub: 0.6 },
        });
        gsap.to(ch.querySelector('.chapter__grid'), {
          yPercent: -6, opacity: 0.25, ease: 'none',
          scrollTrigger: { trigger: ch, start: 'bottom 110%', end: 'bottom top', scrub: true },
        });
      }
    } else {
      // mobile: features read as a list, the device cycles on its own
      let k = 0, iv;
      const screensN = ch.querySelectorAll('.device__screen > .screen').length;
      ScrollTrigger.create({
        trigger: device || ch, start: 'top 85%', end: 'bottom 15%',
        onToggle(self) {
          clearInterval(iv);
          if (self.isActive) { activate(ch, k); iv = setInterval(() => { k = (k + 1) % screensN; ch._idx = -1; activate(ch, k); }, 4200); }
        },
      });
    }
  });

  // dark worlds rise in with a soft curved edge that flattens as they arrive
  if (!reduced) {
    document.querySelectorAll('.chapter--pickplan:not(.chapter--solo) .bg, .chapter--pickbank:not(.chapter--solo) .bg').forEach((bg) => {
      gsap.fromTo(bg, { borderTopLeftRadius: '50% 16vh', borderTopRightRadius: '50% 16vh' }, {
        borderTopLeftRadius: '50% 0vh', borderTopRightRadius: '50% 0vh', ease: 'none',
        scrollTrigger: { trigger: bg.parentElement, start: 'top bottom', end: 'top 15%', scrub: true },
      });
    });
  }

  // pointer tilt on devices
  if (!reduced && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('[data-tilt]').forEach((d) => {
      const stage = d.closest('.chapter__stage');
      const rx = gsap.quickTo(d, 'rotationX', { duration: 0.8, ease: 'power3' });
      const ry = gsap.quickTo(d, 'rotationY', { duration: 0.8, ease: 'power3' });
      stage.addEventListener('pointermove', (e) => {
        const r = stage.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 9);
      });
      stage.addEventListener('pointerleave', () => { rx(0); ry(0); });
    });
  }
}
