import { test, expect, go, languages } from './helpers.mjs';
import { games } from '../assets/games.js';
import { packs } from '../src/content/packs.mjs';
const LOOKS = ['classic', 'illustrated', 'minimal', 'vintage', 'cute', 'seasonal', 'coloring'];
/** Lays out sheets at paper size and reports any text or drawing that leaves its sheet or overlaps the footer. */
const audit = page => page.evaluate(async ({ LOOKS }) => {
  const [{ buildSheets, defaults }, { games }] = await Promise.all([import('./assets/js/sheets.js'), import('./assets/games.js')]), host = document.querySelector('#sheets'), bad = []; let sheets = 0;
  const check = async (name, id, config) => {
    host.replaceChildren(...buildSheets(id, config).pages); await Promise.allSettled([...host.querySelectorAll('img')].map(i => i.decode()));
    host.querySelectorAll('.print-sheet').forEach((s, n) => { sheets++; const box = s.getBoundingClientRect(); if (s.scrollHeight > s.clientHeight + 2 || s.scrollWidth > s.clientWidth + 2) bad.push(`${name} sheet ${n + 1}: ${s.scrollWidth}×${s.scrollHeight} in ${s.clientWidth}×${s.clientHeight}`); if (!s.innerText.trim()) bad.push(name + ' blank sheet'); const foot = s.querySelector('.sheet-foot')?.getBoundingClientRect(); if (foot && foot.bottom > box.bottom + 1) bad.push(name + ' footer cut off');
      for (const art of s.querySelectorAll('.sheet-friend,.sheet-stars')) { const a = art.getBoundingClientRect(); for (const c of s.querySelectorAll('.game-entry,.cell,td,.letters,.maze-art,.crossword-grid .box,.clue-columns li,.word-blanks li,.word-list,.preview-title span,.story-text')) { const r = document.createRange(); r.selectNodeContents(c); const t = c.matches('.cell,td,.box,.letters,.maze-art') ? c.getBoundingClientRect() : r.getBoundingClientRect(); if (t.width && a.left < t.right - 3 && t.left < a.right - 3 && a.top < t.bottom - 3 && t.top < a.bottom - 3) { bad.push(`${name} sheet ${n + 1}: ${art.className} covers "${c.textContent.slice(0, 30)}"`); break; } } }
      for (const c of s.querySelectorAll('.game-entry,.cell,.word-blanks li')) if (c.scrollHeight > c.clientHeight + 3 && getComputedStyle(c).display !== 'inline') bad.push(`${name}: "${c.textContent.slice(0, 40)}" is clipped`); });
  };
  for (const g of games) { for (const look of LOOKS) for (const paper of ['a4', 'letter']) await check(`${g.id}/${look}/${paper}`, g.id, { ...defaults(g), look, paper }); await check(g.id + '/ink', g.id, { ...defaults(g), ink: true });
    for (const t of await (await fetch(`data/templates/${g.id}.json`)).json()) for (const paper of ['a4', 'letter']) await check(`${g.id}:${t.id}/${paper}`, g.id, { ...defaults(g), title: t.title, items: t.items, ...t.options, paper }); }
  return { bad, sheets };
}, { LOOKS });
test('every game, design, paper size and template fits its sheet', async ({ page }) => {
  await go(page, 'create.html'); await page.emulateMedia({ media: 'print' }); const { bad, sheets } = await audit(page); expect(sheets).toBeGreaterThan(700); expect(bad).toEqual([]);
});
test('sheets still fit when the system font is a wide one', async ({ page }) => {
  await go(page, 'create.html'); await page.emulateMedia({ media: 'print' }); await page.addStyleTag({ content: '.print-sheet{font-family:Verdana,"DejaVu Sans",sans-serif!important}' }); expect((await audit(page)).bad).toEqual([]);
});
const pdfInfo = body => { const s = body.toString('latin1'); return { pages: (s.match(/\/Type\s*\/Page\b(?!s)/g) ?? []).length, boxes: [...new Set([...s.matchAll(/\/MediaBox\s*\[([^\]]+)\]/g)].map(m => m[1].trim().split(/\s+/).slice(2).map(n => Math.round(+n)).join('×')))] }; };
for (const [lang, paper, box] of [['en', 'a4', '595×842'], ['en', 'letter', '612×792'], ['ar', 'a4', '595×842'], ['ja', 'a4', '595×842'], ['ta', 'letter', '612×792']]) test(`PDF has one page per sheet: ${lang} ${paper}`, async ({ page, browserName }, info) => {
  test.skip(browserName !== 'chromium', 'page.pdf() exists only in Chromium.'); await page.addInitScript(() => { window.print = () => { window.printed = true; }; });
  for (const g of games) {
    await go(page, `create.html?game=${g.id}&lang=${lang}`); await page.locator('#paper').evaluate((s, v) => { s.closest('details').open = true; s.value = v; s.dispatchEvent(new Event('change', { bubbles: true })); }, paper); await page.locator('#print').click(); await expect.poll(() => page.evaluate(() => window.printed)).toBe(true);
    const count = await page.locator('#sheets .sheet-page').count(), pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true }), found = pdfInfo(pdf); expect(found, g.id).toEqual({ pages: count, boxes: [box] }); if (['bingo', 'crossword'].includes(g.id)) await info.attach(`${g.id}-${lang}-${paper}.pdf`, { body: pdf, contentType: 'application/pdf' });
  }
});
test('paper shows only the sheets, on white, in both themes and right-to-left', async ({ page }) => {
  for (const [lang, theme] of [['en', 'dark'], ['ar', 'light']]) {
    await page.addInitScript(t => { try { localStorage.setItem('site-theme', t); } catch { /* */ } }, theme); await go(page, 'bingo.html?lang=' + lang); await page.emulateMedia({ media: 'print' }); await expect(page.locator('#sheets')).toBeVisible(); await expect(page.locator('#sheets .print-sheet')).toHaveCount(4);
    for (const s of ['header', 'footer', 'main', '.toast', '#workspace', '.skip-link']) await expect(page.locator(s).first(), s).toBeHidden(); await expect(page.locator('#sheets .sheet-page').first()).toHaveCSS('background-color', 'rgb(255, 255, 255)'); await page.emulateMedia({ media: 'screen' });
  }
});
for (const p of packs) test(`pack prints as one set: ${p.slug}`, async ({ page, browserName }) => {
  await page.addInitScript(() => { window.print = () => { window.printed = true; }; }); await page.setViewportSize({ width: 390, height: 844 }); await go(page, `packs/${p.slug}.html`); await expect(page.locator('#print')).toBeVisible(); const total = await page.locator('#sheets .sheet-page').count(); expect(total).toBeGreaterThan(p.g.length);
  await page.locator('#print').click(); await expect.poll(() => page.evaluate(() => window.printed)).toBe(true); const last = page.locator('#sheets .sheet-page').last(); if (await page.locator('#sheets .answer-sheet').count()) await expect(last.locator('.answer-sheet')).toHaveCount(1);
  if (browserName === 'chromium') expect(pdfInfo(await page.pdf({ preferCSSPageSize: true, printBackground: true })).pages).toBe(total);
  for (const c of await page.locator('[name=pack-game]').all()) await c.uncheck(); await expect(page.locator('#print')).toBeDisabled(); await expect(page.locator('#status')).toHaveText('Choose at least one activity.');
});
test('sheets translate with the page and stay inside the paper in 38 languages', async ({ page }) => {
  await go(page, 'create.html?game=crossword'); const { setLanguage } = await import('./helpers.mjs');
  for (const { code } of languages) { await setLanguage(page, code); await page.emulateMedia({ media: 'print' }); expect(await page.locator('#sheets .print-sheet').evaluateAll(all => all.filter(s => s.scrollHeight > s.clientHeight + 2 || s.scrollWidth > s.clientWidth + 2).length), code).toBe(0); await page.emulateMedia({ media: 'screen' }); }
});
