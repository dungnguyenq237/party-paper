// Renders page one of every template to a JPEG, using the real sheet code. Run: npm run art:previews
import { chromium } from '@playwright/test';
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { allTemplates } from '../src/content/templates/index.mjs';
const root = fileURLToPath(new URL('../', import.meta.url)), types = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff': 'font/woff' };
const server = createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!doctype html><html lang="en"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/assets/sheet.css"><body style="margin:0"><div id="x" style="width:600px"></div>'); } try { const b = readFileSync(join(root, q.url.split('?')[0])); r.setHeader('content-type', types[extname(q.url)] ?? 'text/plain'); r.end(b); } catch { r.writeHead(404).end(); } });
await new Promise(d => server.listen(0, '127.0.0.1', d)); const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 600, height: 900 }, deviceScaleFactor: .5 });
await page.goto(`http://127.0.0.1:${server.address().port}/`); mkdirSync(join(root, 'assets/previews'), { recursive: true });
const looks = ['illustrated', 'classic', 'cute', 'vintage', 'seasonal']; let i = 0;
for (const t of allTemplates) {
  const look = t.tags.some(x => ['christmas', 'halloween', 'thanksgiving'].includes(x)) ? 'seasonal' : t.tags.includes('kids') ? 'illustrated' : t.tags.includes('wedding') || t.tags.includes('baby-shower') ? 'cute' : looks[i++ % 4];
  await page.evaluate(async ({ game, title, items, options, look }) => { const { buildSheets } = await import('/assets/js/sheets.js'); const { pages } = buildSheets(game, { title, items, ...options, look, seed: 11 }); const x = document.querySelector('#x'); x.replaceChildren(game === 'story-blanks' ? pages[1] : pages[0]); await Promise.all([document.fonts.load('700 20px Party'), ...[...x.querySelectorAll('img')].map(m => m.decode())]); }, { game: t.game, title: t.title, items: t.items, options: t.options, look });
  writeFileSync(join(root, `assets/previews/${t.game}-${t.slug}.jpg`), await page.locator('#x .sheet-page').screenshot({ type: 'jpeg', quality: 82 }));
}
await browser.close(); server.close(); console.log(allTemplates.length, 'previews');
