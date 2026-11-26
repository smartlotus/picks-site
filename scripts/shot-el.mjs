// node scripts/shot-el.mjs <url> <out-prefix> <selector...>  — scroll each selector to top and capture
import { chromium } from 'playwright';
const [url, prefix, ...sels] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +(process.env.W || 1440), height: +(process.env.H || 900) } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message));
await p.goto(url, { waitUntil: 'load' });
await p.waitForTimeout(3400);
let k = 0;
for (const s of sels) {
  const [sel, off = '0'] = s.split('@');
  await p.evaluate(([sel, off]) => { const el = document.querySelector(sel); const y = el.getBoundingClientRect().top + scrollY + innerHeight * +off; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, [sel, off]);
  await p.waitForTimeout(1800);
  await p.screenshot({ path: `${prefix}-${k++}.png` });
}
console.log(errs.join('\n') || 'ok');
await b.close();
