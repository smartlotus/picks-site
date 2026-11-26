// Live journey: company → product (curtain) → sibling → back to Picks; plus film on company site.
import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
const go = async (sel) => { await p.evaluate((s) => { const el = document.querySelector(s); window.__lenis.scrollTo(el.getBoundingClientRect().top + scrollY - 200, { immediate: true }); }, sel); await p.waitForTimeout(1200); const from = p.url(); await p.click(sel); await p.waitForURL((u) => u.href !== from, { timeout: 10000 }); await p.waitForLoadState('load'); await p.waitForTimeout(3000); return p.url(); };
await p.goto('https://picks-studio.pages.dev/en/', { waitUntil: 'load' }); await p.waitForTimeout(3000);
await p.evaluate(() => window.__lenis.scrollTo(document.querySelector('#pickup').offsetTop + 300, { immediate: true })); await p.waitForTimeout(1000);
await p.click('[data-video="pickup"]'); await p.waitForTimeout(3500);
const film = await p.evaluate(() => { const v = document.querySelector('.film video'); return { src: v.currentSrc, t: v.currentTime.toFixed(1), err: v.error && v.error.code }; });
await p.keyboard.press('Escape'); await p.waitForTimeout(800);
const steps = [];
steps.push(await go('.chapter--pickplan a[data-leave]'));
steps.push(await go('.sib--pickbank'));
steps.push(await go('.siblings__back'));
console.log(JSON.stringify({ film, steps }, null, 1));
console.log(errs.join('\n') || 'no errors');
await b.close();
