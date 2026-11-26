import { chromium, devices } from 'playwright';
const [url = 'http://127.0.0.1:5180/', out = '/tmp/picks-tools/shots', ...fr] = process.argv.slice(2);
const b = await chromium.launch();
const ctx = await b.newContext({ ...devices['iPhone 14 Pro'], deviceScaleFactor: 2 });
const p = await ctx.newPage();
const logs = [];
p.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
p.on('console', (m) => m.type() === 'error' && logs.push(m.text()));
await p.goto(url, { waitUntil: 'networkidle' });
await p.waitForTimeout(3500);
const total = await p.evaluate(() => document.documentElement.scrollHeight);
const vh = await p.evaluate(() => innerHeight);
const stops = fr.length ? fr.map(Number) : Array.from({ length: Math.ceil(total / vh) }, (_, i) => i * vh);
for (const y of stops) {
  await p.evaluate((y) => { window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, y);
  await p.waitForTimeout(1300);
  await p.screenshot({ path: `${out}/m-${String(y).padStart(6, '0')}.png` });
}
console.log('total', total, 'vh', vh, stops.length, logs.join('\n'));
await b.close();
