import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await p.goto(process.argv[2] || 'http://127.0.0.1:5180/', { waitUntil: 'networkidle' });
await p.addStyleTag({ content: '.cursor,.hero__hint,.nav__links,.lang{display:none!important}' });
await p.waitForTimeout(5200);
await p.screenshot({ path: process.argv[3] || 'public/og.png' });
await b.close();
console.log('og.png written');
