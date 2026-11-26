// Visual QA: node scripts/shot.mjs <url> <outdir> [w h] [stops...]
import { chromium } from 'playwright';
const [url = 'http://127.0.0.1:5180/', out = '/tmp/picks-tools/shots', W = '1440', H = '900', ...stops] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 });
const logs = [];
p.on('console', (m) => (m.type() === 'error' || m.type() === 'warning') && logs.push(`${m.type()}: ${m.text()}`));
p.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(3600);
const total = await p.evaluate(() => document.documentElement.scrollHeight);
const list = stops.length ? stops.map(Number) : [0];
for (const s of list) {
  const y = s <= 1 && s > 0 ? Math.round(s * (total - +H)) : s;
  await p.evaluate((y) => { window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, y);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `${out}/${W}-${String(y).padStart(6, '0')}.png` });
}
console.log('height', total, 'shots', list.length);
console.log(logs.slice(0, 20).join('\n'));
await b.close();
