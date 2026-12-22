// Dev helper: node art/shot.mjs <outDir> <width> <theme|light> <lang|en> path...
import { chromium } from '@playwright/test';
const [out, width, theme, lang, ...paths] = process.argv.slice(2), b = await chromium.launch(), w = +width;
const c = await b.newContext({ viewport: { width: w, height: w < 700 ? 800 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' }); await c.route(/googlesyndication|doubleclick/, r => r.abort());
await c.addInitScript(t => { try { localStorage.setItem('site-theme', t); } catch {} }, theme);
const p = await c.newPage(); p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => m.type() === 'error' && !/ERR_FAILED/.test(m.text()) && console.log('CON', m.text()));
for (const path of paths) { await p.goto(`http://127.0.0.1:8790/${path}${lang === 'en' ? '' : (path.includes('?') ? '&' : '?') + 'lang=' + lang}`); await p.waitForFunction(() => document.documentElement.dataset.i18nReady); await p.waitForTimeout(500);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } scrollTo(0, 0); }); await p.waitForTimeout(200);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); const f = `${out}/${(path.replace(/[^a-z0-9]+/gi, '_') || 'home')}-${w}-${theme}-${lang}.png`; await p.screenshot({ path: f, fullPage: true }); console.log(f, 'overflow', over, 'h', await p.evaluate(() => document.body.scrollHeight)); }
await b.close();
