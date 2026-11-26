import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
await p.goto(process.argv[2] || 'http://127.0.0.1:5180/', { waitUntil: 'networkidle' });
await p.waitForTimeout(3000);
const out = [];
for (const id of ['#shi', '#pickup', '#pickplan', '#pickbank', '#day', '#principles', '#collection']) {
  await p.evaluate((id) => window.__lenis.scrollTo(document.querySelector(id).offsetTop + 300, { immediate: true }), id);
  await p.waitForTimeout(500);
  await p.evaluate(() => window.__lenis.scrollTo(window.scrollY - 60, { immediate: true }));
  await p.waitForTimeout(700);
  out.push(await p.evaluate((id) => { const n = document.querySelector('[data-nav]'); return `${id} theme=${n.dataset.theme} hidden=${n.classList.contains('is-hidden')} color=${getComputedStyle(n).color} current=${document.querySelector('.nav__links a.is-current')?.textContent || '-'}`; }, id));
}
console.log(out.join('\n'));
await b.close();
