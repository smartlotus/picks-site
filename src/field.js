// Particle field: thousands of tiny "moments" that drift, get picked, and
// re-assemble into each product's mark as the page scrolls.
import { WAVE_PATH, WAVE_BOX } from './brand/wave.js';
const TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const SCENE_STYLE = {
  field:      { aS: 0.5, aA: 0.5, sS: 1.1, sA: 1.1, wob: 1 },
  wave:       { aS: 0.92, aA: 0.2, sS: 1.05, sA: 0.9, wob: 0.5 },
  pickup:     { aS: 0.92, aA: 0.18, sS: 1.05, sA: 0.9, wob: 0.35 },
  pickplan:   { aS: 0.95, aA: 0.2, sS: 1.05, sA: 0.9, wob: 0.35 },
  pickbank:   { aS: 0.95, aA: 0.22, sS: 1.05, sA: 0.9, wob: 0.35 },
  siblings:   { aS: 0.85, aA: 0.14, sS: 1.0, sA: 0.85, wob: 0.5 },
  day:        { aS: 0.75, aA: 0.3, sS: 1.0, sA: 0.95, wob: 0.6 },
  principles: { aS: 0.55, aA: 0.16, sS: 1.0, sA: 0.85, wob: 0.4 },
  collection: { aS: 0.2, aA: 0.16, sS: 0.9, sA: 0.9, wob: 1 },
  footer:     { aS: 0.95, aA: 0.14, sS: 1.0, sA: 0.85, wob: 0.3 },
};

export function createField(canvas, { reduced = false, footerText = 'Picks', vivid = [] } = {}) {
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1, N = 0, mobile = false;
  let hx, hy, x, y, rank, phase, curve, delay, base, order;
  let scenes = new Map();
  let timeline = [];
  let blink = { a: 0 };
  const pointer = { x: -9999, y: -9999, active: false };
  let introStart = -1, introDone = reduced;
  let time = 0;
  let cur = { a: 'field', b: 'field', t: 0 };
  let alphaBuf, sizeBuf;
  const BUCKETS = 9;
  let buckets = [];
  let mask = document.createElement('canvas');
  let mctx = mask.getContext('2d', { willReadFrequently: true });
  let boxFn = null;

  function alloc() {
    const rnd = mulberry(1130);
    hx = new Float32Array(N); hy = new Float32Array(N);
    x = new Float32Array(N); y = new Float32Array(N);
    rank = new Int32Array(N); phase = new Float32Array(N); curve = new Float32Array(N); delay = new Float32Array(N); base = new Float32Array(N);
    alphaBuf = new Float32Array(N); sizeBuf = new Float32Array(N);
    // jittered grid home positions
    const aspect = w / h;
    const cols = Math.round(Math.sqrt(N * aspect)), rows = Math.ceil(N / cols);
    const cw = (w * 1.04) / cols, ch = (h * 1.04) / rows;
    const ids = Array.from({ length: N }, (_, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = (rnd() * (i + 1)) | 0; [ids[i], ids[j]] = [ids[j], ids[i]]; }
    for (let i = 0; i < N; i++) {
      const c = i % cols, r = (i / cols) | 0;
      hx[i] = -w * 0.02 + (c + 0.15 + rnd() * 0.7) * cw;
      hy[i] = -h * 0.02 + (r + 0.15 + rnd() * 0.7) * ch;
      rank[ids[i]] = i;
      phase[i] = rnd() * TAU;
      curve[i] = (rnd() - 0.5) * 2;
      delay[i] = rnd() * 0.55 + (hx[i] / w) * 0.45;
      base[i] = 0.75 + Math.pow(rnd(), 2.2) * 1.15;
      x[i] = hx[i]; y[i] = hy[i];
    }
    order = Array.from({ length: N }, (_, i) => i).sort((a, b) => hx[a] - hx[b]);
    buckets = Array.from({ length: BUCKETS }, () => new Int32Array(N));
  }

  // ---------- shape sampling ----------
  function sample(draw, box, spacing, cap) {
    const bw = Math.max(8, Math.round(box.w)), bh = Math.max(8, Math.round(box.h));
    mask.width = bw; mask.height = bh;
    mctx.clearRect(0, 0, bw, bh);
    mctx.fillStyle = '#000'; mctx.strokeStyle = '#000';
    draw(mctx, bw, bh);
    const data = mctx.getImageData(0, 0, bw, bh).data;
    const rnd = mulberry(77);
    let s = spacing, pts = [];
    for (let attempt = 0; attempt < 6; attempt++) {
      pts = [];
      const rowH = s * 0.866;
      for (let r = 0, yy = s * 0.5; yy < bh; r++, yy += rowH) {
        for (let xx = (r % 2) * s * 0.5 + s * 0.25; xx < bw; xx += s) {
          const jx = xx + (rnd() - 0.5) * s * 0.42, jy = yy + (rnd() - 0.5) * s * 0.42;
          const ix = jx | 0, iy = jy | 0;
          if (ix < 0 || iy < 0 || ix >= bw || iy >= bh) continue;
          if (data[(iy * bw + ix) * 4 + 3] > 120) pts.push(box.x + jx, box.y + jy);
        }
      }
      if (pts.length / 2 <= cap) break;
      s *= Math.sqrt(pts.length / 2 / cap) * 1.02;
    }
    return pts;
  }

  function fitText(text, font, weight, style = 'normal') {
    return (c, bw, bh) => {
      const probe = 200;
      c.font = `${style} ${weight} ${probe}px ${font}`;
      const m = c.measureText(text);
      const tw = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
      const th = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
      const k = Math.min(bw / tw, bh / th);
      const size = probe * k;
      c.font = `${style} ${weight} ${size}px ${font}`;
      const m2 = c.measureText(text);
      const w2 = m2.actualBoundingBoxLeft + m2.actualBoundingBoxRight;
      const h2 = m2.actualBoundingBoxAscent + m2.actualBoundingBoxDescent;
      c.textBaseline = 'alphabetic';
      c.fillText(text, (bw - w2) / 2 + m2.actualBoundingBoxLeft, (bh - h2) / 2 + m2.actualBoundingBoxAscent);
    };
  }
  const square = (fn) => (c, bw, bh) => { const s = Math.min(bw, bh); c.save(); c.translate((bw - s) / 2, (bh - s) / 2); fn(c, s); c.restore(); };

  const drawers = {
    siblings: (c, bw, bh) => drawers.wave(c, bw, bh),
    wave: (c, bw, bh) => {
      const k = Math.min(bw / WAVE_BOX.w, bh / WAVE_BOX.h);
      c.save();
      c.translate((bw - WAVE_BOX.w * k) / 2, (bh - WAVE_BOX.h * k) / 2);
      c.scale(k, k); c.translate(-WAVE_BOX.x, -WAVE_BOX.y);
      c.fill(new Path2D(WAVE_PATH));
      c.restore();
    },
    pickup: fitText('/n', '"Hanken Grotesk Variable"', 520),
    pickplan: square((c, s) => {
      c.lineWidth = s * 0.17; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(s * 0.12, s * 0.54); c.lineTo(s * 0.4, s * 0.8); c.lineTo(s * 0.9, s * 0.16); c.stroke();
    }),
    pickbank: square((c, s) => {
      c.beginPath(); c.arc(s * 0.355, s * 0.4, s * 0.062, 0, TAU); c.fill();
      c.beginPath(); c.arc(s * 0.645, s * 0.4, s * 0.062, 0, TAU); c.fill();
      c.lineJoin = 'round'; c.lineWidth = s * 0.06;
      c.beginPath(); c.moveTo(s * 0.17, s * 0.58); c.lineTo(s * 0.74, s * 0.58); c.lineTo(s * 0.69, s * 0.8); c.lineTo(s * 0.17, s * 0.8); c.closePath(); c.fill(); c.stroke();
    }),
    footer: fitText(footerText, '"Bodoni Moda Variable"', 760),
  };

  function buildScene(name, box) {
    let st = SCENE_STYLE[name];
    if (mobile && !['field', 'footer', 'day', 'collection', ...vivid].includes(name)) st = { ...st, aS: st.aS * 0.42, aA: st.aA * 0.8 };
    const pts = new Float32Array(N * 2);
    const inShape = new Uint8Array(N);
    const tag = new Uint8Array(N);
    let raw = [];
    const spacing = mobile ? 5.4 : 6.6;
    const cap = Math.floor(N * (name === 'day' ? 0.4 : name === 'principles' ? 0.5 : 0.86));
    if (drawers[name]) raw = sample(drawers[name], box, spacing, cap);
    else if (name === 'day') raw = arcPoints(box, cap);
    else if (name === 'principles') raw = ensoPoints(box, cap);
    const M = raw.length / 2;
    // order shape points left→right, map onto the M lowest-rank particles ordered by home-x
    const idx = Array.from({ length: M }, (_, k) => k).sort((a, b) => raw[a * 2] - raw[b * 2]);
    let k = 0;
    for (const i of order) {
      if (rank[i] < M) { const p = idx[k++]; pts[i * 2] = raw[p * 2]; pts[i * 2 + 1] = raw[p * 2 + 1]; inShape[i] = 1; }
    }
    let eyes = null;
    if (name === 'pickbank') {
      const s = Math.min(box.w, box.h), ox = box.x + (box.w - s) / 2, oy = box.y + (box.h - s) / 2;
      eyes = { y: oy + s * 0.4, r: s * 0.075, l: ox + s * 0.355, rr: ox + s * 0.645 };
      for (let i = 0; i < N; i++) if (inShape[i] && Math.abs(pts[i * 2 + 1] - eyes.y) < eyes.r && (Math.abs(pts[i * 2] - eyes.l) < eyes.r || Math.abs(pts[i * 2] - eyes.rr) < eyes.r)) tag[i] = 1;
    }
    return { name, pts, inShape, tag, eyes, st };
  }

  function arcPoints(box, cap) {
    const rnd = mulberry(9), out = [];
    const n = cap;
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1);
      const px = box.x + u * box.w;
      const py = box.y + box.h - Math.sin(u * Math.PI) * box.h;
      const g = (rnd() + rnd() + rnd() - 1.5) * 4.5;
      const tick = (Math.abs(((u * 17) % 1) - 0.5) > 0.47) ? (rnd() - 0.5) * 22 : 0;
      out.push(px + g * 0.5, py + g + tick);
    }
    return out;
  }
  function ensoPoints(box, cap) {
    const rnd = mulberry(5), out = [];
    const cx = box.x + box.w / 2, cy = box.y + box.h / 2, R = Math.min(box.w, box.h) / 2;
    const start = -2.2, sweep = TAU * 0.9;
    for (let k = 0; k < cap; k++) {
      const u = rnd();
      const a = start + u * sweep;
      const width = (1 - u) * 26 + 3;
      const wob = Math.sin(u * 9 + 1) * R * 0.025;
      const rr = R + wob + (rnd() - 0.5) * width;
      out.push(cx + Math.cos(a) * rr * 1.04, cy + Math.sin(a) * rr * 0.97);
    }
    return out;
  }

  function rebuild() {
    scenes = new Map();
    const empty = (name) => ({ name, pts: null, inShape: new Uint8Array(N), tag: new Uint8Array(N), st: SCENE_STYLE[name] });
    scenes.set('field', empty('field'));
    scenes.set('collection', empty('collection'));
    if (!boxFn) return;
    const boxes = boxFn(w, h, mobile);
    for (const [name, box] of Object.entries(boxes)) scenes.set(name, buildScene(name, box));
  }

  function resize() {
    const nw = innerWidth, nh = innerHeight;
    const first = !N;
    const widthChanged = nw !== w;
    w = nw; h = nh;
    mobile = w < 960;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (first || widthChanged) {
      N = Math.round(clamp((w * h) / 470, 900, 2900));
      alloc();
      if (!introDone && first) for (let i = 0; i < N; i++) { x[i] = w / 2 + (Math.random() - 0.5) * 30; y[i] = h * 0.45 + (Math.random() - 0.5) * 30; }
    }
    rebuild();
  }

  function setLayout(fn) { boxFn = fn; rebuild(); }
  function setTimeline(tl) { timeline = tl; }

  function resolve(scroll) {
    if (!timeline.length) return { a: 'field', b: 'field', t: 0 };
    if (scroll <= timeline[0].end) return { a: timeline[0].name, b: timeline[0].name, t: 0 };
    for (let i = 0; i < timeline.length; i++) {
      const s = timeline[i];
      if (scroll >= s.start && scroll <= s.end) return { a: s.name, b: s.name, t: 0 };
      const n = timeline[i + 1];
      if (n && scroll > s.end && scroll < n.start) return { a: s.name, b: n.name, t: (scroll - s.end) / (n.start - s.end) };
    }
    const last = timeline[timeline.length - 1];
    return { a: last.name, b: last.name, t: 0 };
  }

  function intro() { introStart = performance.now(); }

  function target(scene, i, out, tt) {
    if (scene.pts && scene.inShape[i]) {
      out[0] = scene.pts[i * 2]; out[1] = scene.pts[i * 2 + 1];
      if (scene.tag[i] && blink.a > 0) out[1] = scene.eyes.y + (out[1] - scene.eyes.y) * (1 - blink.a * 0.9);
      return 1;
    }
    const drift = reduced ? 0 : 14;
    out[0] = hx[i] + Math.sin(tt * 0.16 + phase[i]) * drift;
    out[1] = hy[i] + Math.cos(tt * 0.13 + phase[i] * 1.7) * drift;
    return 0;
  }

  const A = [0, 0], B = [0, 0];
  function tick(dt, scroll) {
    if (!N) return;
    time += dt;
    const tt = time;
    cur = resolve(scroll);
    const sa = scenes.get(cur.a) || scenes.get('field');
    const sb = scenes.get(cur.b) || sa;
    // blink every ~4.2s
    const bp = (tt % 4.2) / 4.2;
    blink.a = bp > 0.955 ? Math.sin(((bp - 0.955) / 0.045) * Math.PI) : 0;
    const k = 1 - Math.pow(1 - (reduced ? 1 : 0.12), dt * 60);
    const R = mobile ? 70 : 130, R2 = R * R;
    const now = performance.now();
    const introT = introDone ? 1 : introStart < 0 ? 0 : clamp((now - introStart) / 2200);
    if (introT >= 1) introDone = true;
    const maxD = Math.hypot(w / 2, h / 2);
    const counts = new Int32Array(BUCKETS);

    for (let i = 0; i < N; i++) {
      const inA = target(sa, i, A, tt), inB = target(sb, i, B, tt);
      const lt = clamp((cur.t - delay[i] * 0.42) / 0.58);
      const e = ease(lt);
      let tx = A[0] + (B[0] - A[0]) * e, ty = A[1] + (B[1] - A[1]) * e;
      if (!reduced && e > 0 && e < 1) {
        const dx = B[0] - A[0], dy = B[1] - A[1], len = Math.hypot(dx, dy) || 1;
        const off = Math.sin(e * Math.PI) * curve[i] * Math.min(len, 420) * 0.32;
        tx += (-dy / len) * off; ty += (dx / len) * off;
      }
      const wob = (inA ? sa.st.wob : 1) * (1 - e) + (inB ? sb.st.wob : 1) * e;
      if (!reduced) { tx += Math.sin(tt * 1.3 + phase[i]) * wob * 1.2; ty += Math.cos(tt * 1.1 + phase[i] * 1.3) * wob * 1.2; }
      let alpha = (inA ? sa.st.aS : sa.st.aA) * (1 - e) + (inB ? sb.st.aS : sb.st.aA) * e;
      let size = (inA ? sa.st.sS : sa.st.sA) * (1 - e) + (inB ? sb.st.sS : sb.st.sA) * e;
      if (!introDone) {
        const d = Math.hypot(hx[i] - w / 2, hy[i] - h * 0.45) / maxD;
        const ap = ease(clamp((introT * 1.5 - d) / 0.5));
        tx = w / 2 + (tx - w / 2) * ap; ty = h * 0.45 + (ty - h * 0.45) * ap;
        alpha *= ap;
      }
      if (pointer.active) {
        const dx = tx - pointer.x, dy = ty - pointer.y, d2 = dx * dx + dy * dy;
        if (d2 < R2 && d2 > 0.01) { const d = Math.sqrt(d2), f = (1 - d / R); const push = f * f * (mobile ? 26 : 46); tx += (dx / d) * push; ty += (dy / d) * push; }
      }
      x[i] += (tx - x[i]) * k; y[i] += (ty - y[i]) * k;
      alphaBuf[i] = alpha; sizeBuf[i] = base[i] * size;
      const bi = Math.min(BUCKETS - 1, Math.max(0, Math.round(alpha * (BUCKETS - 1))));
      if (bi > 0) buckets[bi][counts[bi]++] = i;
    }

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (let b = 1; b < BUCKETS; b++) {
      const n = counts[b]; if (!n) continue;
      ctx.globalAlpha = b / (BUCKETS - 1);
      ctx.beginPath();
      const list = buckets[b];
      for (let j = 0; j < n; j++) {
        const i = list[j], r = sizeBuf[i];
        if (x[i] < -4 || y[i] < -4 || x[i] > w + 4 || y[i] > h + 4) continue;
        ctx.moveTo(x[i] + r, y[i]); ctx.arc(x[i], y[i], r, 0, TAU);
      }
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function pickNearest(px, py, maxDist = 160) {
    let best = -1, bd = maxDist * maxDist;
    for (let i = 0; i < N; i++) {
      if (alphaBuf[i] < 0.3) continue;
      const dx = x[i] - px, dy = y[i] - py, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  const getPos = (i) => [x[i], y[i]];
  const setPointer = (px, py, active = true) => { pointer.x = px; pointer.y = py; pointer.active = active; };

  resize();
  return { resize, tick, setLayout, setTimeline, intro, pickNearest, getPos, setPointer, get current() { return cur; }, get size() { return [w, h]; } };
}
