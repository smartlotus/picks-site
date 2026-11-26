import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
p.on('pageerror', (e) => errs.push(e.message));
await p.goto('https://picks-studio.pages.dev/', { waitUntil: 'networkidle' });
await p.waitForTimeout(2500);
const links = await p.$$eval('a[href^="http"]', (as) => [...new Set(as.map((a) => a.href))]);
const results = [];
for (const l of links) { const r = await p.request.get(l); results.push(`${r.status()} ${l}`); }
// real curtain navigation to PickBank
await p.evaluate(() => window.__lenis.scrollTo(document.querySelector('#pickbank').offsetTop + 200, { immediate: true }));
await p.waitForTimeout(1500);
await p.click('.chapter--pickbank a[data-leave]');
await p.waitForURL('**workers.dev/**', { timeout: 10000 });
await p.waitForTimeout(1500);
const title = await p.title();
await p.goBack({ waitUntil: 'load' });
await p.waitForTimeout(1200);
const curtainOn = await p.evaluate(() => document.querySelector('.curtain').classList.contains('is-on'));
console.log(results.join('\n'));
console.log(JSON.stringify({ landedTitle: title, backUrl: p.url(), curtainStillOn: curtainOn, errs }));
await b.close();
