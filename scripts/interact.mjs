import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const logs = [];
p.on('pageerror', (e) => logs.push('pageerror: ' + e.message));
p.on('console', (m) => m.type() === 'error' && logs.push(m.text()));
await p.goto(process.argv[2] || 'http://127.0.0.1:5180/', { waitUntil: 'networkidle' });
await p.waitForTimeout(3000);
// hover a hero chip + click in the field to pick
await p.mouse.move(400, 300); await p.mouse.down(); await p.mouse.up();
await p.waitForTimeout(1200);
await p.screenshot({ path: '/tmp/picks-tools/shots/i-pick.png' });
// open film
await p.evaluate(() => window.__lenis.scrollTo(document.querySelector('#pickup').offsetTop + 300, { immediate: true }));
await p.waitForTimeout(1200);
await p.click('[data-video="pickup"]');
await p.waitForTimeout(2500);
const film = await p.evaluate(() => { const v = document.querySelector('.film video'); return { open: document.querySelector('.film').open, src: v.currentSrc, ready: v.readyState, err: v.error && v.error.code }; });
await p.screenshot({ path: '/tmp/picks-tools/shots/i-film.png' });
await p.keyboard.press('Escape');
await p.waitForTimeout(800);
const closed = await p.evaluate(() => !document.querySelector('.film').open);
// curtain: intercept navigation
await p.route('https://pickplan-ios.pages.dev/**', (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>pickplan stub</title>ok' }));
await p.evaluate(() => window.__lenis.scrollTo(document.querySelector('#collection').offsetTop, { immediate: true }));
await p.waitForTimeout(1500);
const row = p.locator('.row').nth(1);
await row.hover();
await p.waitForTimeout(900);
await p.screenshot({ path: '/tmp/picks-tools/shots/i-row.png' });
await row.click();
await p.waitForTimeout(600);
await p.screenshot({ path: '/tmp/picks-tools/shots/i-curtain.png' });
await p.waitForURL('**pickplan-ios.pages.dev/**', { timeout: 5000 }).catch(() => {});
console.log(JSON.stringify({ film, closed, url: p.url() }));
console.log(logs.join('\n'));
await b.close();
