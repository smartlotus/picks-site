// The red-pen "pick": a hand-drawn circle that catches one moment out of many.
import { gsap } from 'gsap';

const NOTES_ZH = [
  { app: 'pickup', text: '晚风很舒服，慢慢走回家。', meta: '21:40 · Pickup' },
  { app: 'pickplan', text: '明早 9:00 交周报', meta: '提醒 · PickPlan' },
  { app: 'pickbank', text: '早安拿铁 −¥28.00', meta: '08:40 · PickBank' },
  { app: 'pickup', text: '去年今日，在海边吹风。', meta: '往年今日 · Pickup' },
  { app: 'pickplan', text: '周五前订好机票', meta: '截止 周五 · PickPlan' },
  { app: 'pickbank', text: '小黑吃饱了，在追毛线球。', meta: '像素伙伴 · PickBank' },
  { app: 'pickup', text: '耳机里刚好放到副歌。', meta: '实况照片 · Pickup' },
  { app: 'pickplan', text: '晚上给妈妈打个电话', meta: '19:30 · PickPlan' },
  { app: 'pickbank', text: '这个月还剩 ¥3,386', meta: '预算 · PickBank' },
];
const NOTES_EN = [
  { app: 'pickup', text: 'A cool breeze on the walk home.', meta: '21:40 · Pickup' },
  { app: 'pickplan', text: 'Weekly report, 9:00 tomorrow', meta: 'Reminder · PickPlan' },
  { app: 'pickbank', text: 'Morning latte −¥28.00', meta: '08:40 · PickBank' },
  { app: 'pickup', text: 'A year ago: wind by the sea.', meta: 'On this day · Pickup' },
  { app: 'pickplan', text: 'Book flights by Friday', meta: 'Due Friday · PickPlan' },
  { app: 'pickbank', text: 'Inky is full, chasing yarn.', meta: 'Companion · PickBank' },
  { app: 'pickup', text: 'The chorus came on right on cue.', meta: 'Live Photo · Pickup' },
  { app: 'pickplan', text: 'Call Mom tonight', meta: '19:30 · PickPlan' },
  { app: 'pickbank', text: '¥3,386 left this month', meta: 'Budget · PickBank' },
];

// Catmull-Rom → cubic bezier through jittered points around an ellipse.
export function ringPath(r, seed = Math.random()) {
  let s = seed * 1e4;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const start = rnd() * Math.PI * 2;
  const sweep = Math.PI * 2 + 0.45 + rnd() * 0.35;
  const steps = 22;
  const rot = (rnd() - 0.5) * 0.6, sx = 1.06 + rnd() * 0.1, sy = 0.9 + rnd() * 0.06;
  const pts = [];
  for (let i = 0; i <= steps; i++) {
    const u = i / steps, a = start + u * sweep;
    const rr = r * (1 + Math.sin(u * 5.3 + seed * 7) * 0.05 + (rnd() - 0.5) * 0.04 + u * 0.08);
    const px = Math.cos(a) * rr * sx, py = Math.sin(a) * rr * sy;
    pts.push([px * Math.cos(rot) - py * Math.sin(rot), px * Math.sin(rot) + py * Math.cos(rot)]);
  }
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

export function drawRing(svg, r, { width = 1.7, duration = 0.9, delay = 0 } = {}) {
  const ns = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '';
  const seed = Math.random();
  const paths = [[width, 1, seed], [width * 0.55, 0.55, seed + 0.137]].map(([sw, op, sd]) => {
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', ringPath(r, sd));
    p.setAttribute('stroke-width', sw);
    p.style.opacity = op;
    svg.appendChild(p);
    const len = p.getTotalLength();
    p.style.strokeDasharray = `${len}`;
    p.style.strokeDashoffset = `${len}`;
    return p;
  });
  return gsap.to(paths, { strokeDashoffset: 0, duration, delay, ease: 'power2.inOut', stagger: 0.08 });
}

export function createPicks(layer, field, lang = 'zh') {
  const NOTES = lang === 'en' ? NOTES_EN : NOTES_ZH;
  const list = [];
  let n = Math.floor(Math.random() * 3);
  let enabled = true;

  function add(i) {
    if (i < 0 || !enabled) return;
    if (list.length >= 3) remove(list[0]);
    const note = NOTES[n++ % NOTES.length];
    const el = document.createElement('div');
    el.className = 'pick';
    el.innerHTML = `<svg viewBox="-46 -46 92 92"></svg><div class="note"><img src="/media/icon-${note.app}.webp" alt="" width="28" height="28"><b>${note.text}</b><small>${note.meta}</small></div>`;
    layer.appendChild(el);
    const item = { el, i, t: performance.now() };
    list.push(item);
    position(item);
    place(el.querySelector('.note'), field.getPos(i));
    drawRing(el.querySelector('svg'), 17, { width: 1.6, duration: 0.8 });
    gsap.fromTo(el.querySelector('.note'), { opacity: 0, y: 10, scale: 0.96 }, { opacity: 1, y: 0, scale: 1, duration: 0.7, delay: 0.35, ease: 'expo.out' });
    item.timer = setTimeout(() => remove(item), 6800);
  }
  // keep the note on screen: right of the ring, else left, else centred below it
  function place(noteEl, [px, py]) {
    const w = innerWidth, nw = noteEl.offsetWidth, m = 10, gap = w < 600 ? 28 : 34;
    if (w < 600) noteEl.style.top = '-26px';
    if (px + gap + nw <= w - m) return;
    if (px - gap - nw >= m) { noteEl.classList.add('left'); return; }
    const left = Math.min(Math.max(px - nw / 2, m), w - m - nw) - px;
    noteEl.style.left = `${left}px`;
    noteEl.style.top = py > innerHeight * 0.5 ? '-112px' : '30px';
  }
  function remove(item) {
    const k = list.indexOf(item);
    if (k < 0) return;
    list.splice(k, 1);
    clearTimeout(item.timer);
    gsap.to(item.el, { opacity: 0, duration: 0.6, ease: 'power2.out', onComplete: () => item.el.remove() });
  }
  function position(item) {
    const [px, py] = field.getPos(item.i);
    item.el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
  }
  function tick() { for (const it of list) position(it); }
  function clear() { [...list].forEach(remove); }
  function setEnabled(v) { if (enabled === v) return; enabled = v; if (!v) clear(); }
  return { add, tick, clear, setEnabled, get count() { return list.length; } };
}
