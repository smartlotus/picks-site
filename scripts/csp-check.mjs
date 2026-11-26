import { chromium } from 'playwright';
const url = process.argv[2] || 'http://127.0.0.1:8790/';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
p.on('console', (m) => ['error', 'warning'].includes(m.type()) && logs.push(`${m.type()}: ${m.text()}`));
p.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
p.on('requestfailed', (r) => logs.push('failed: ' + r.url() + ' ' + r.failure()?.errorText));
const t0 = Date.now();
await p.goto(url, { waitUntil: 'load' });
const lcp = await p.evaluate(() => new Promise((res) => { new PerformanceObserver((l) => { const e = l.getEntries(); res(Math.round(e[e.length - 1].startTime)); }).observe({ type: 'largest-contentful-paint', buffered: true }); setTimeout(() => res(-1), 3000); }));
await p.waitForTimeout(3500);
// frame timing while scrolling through the page
const fps = await p.evaluate(async () => {
  const H = document.documentElement.scrollHeight - innerHeight;
  const times = [];
  let last = performance.now();
  await new Promise((done) => {
    const start = performance.now();
    const step = (now) => {
      times.push(now - last); last = now;
      const t = (now - start) / 9000;
      window.__lenis ? window.__lenis.scrollTo(H * t, { immediate: true }) : scrollTo(0, H * t);
      if (t < 1) requestAnimationFrame(step); else done();
    };
    requestAnimationFrame(step);
  });
  times.sort((a, b) => a - b);
  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  return { frames: times.length, avgMs: +avg.toFixed(2), p95: +times[Math.floor(times.length * 0.95)].toFixed(2), max: +times[times.length - 1].toFixed(1) };
});
const bytes = await p.evaluate(() => performance.getEntriesByType('resource').reduce((a, r) => a + (r.transferSize || 0), 0));
console.log(JSON.stringify({ lcp, fps, transferKB: Math.round(bytes / 1024), loadMs: Date.now() - t0 }));
console.log(logs.slice(0, 30).join('\n') || 'no console errors');
await b.close();
