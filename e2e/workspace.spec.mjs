import { readFileSync } from 'node:fs';
import { test, expect, go, setLanguage, languages, tr } from './helpers.mjs';
import { games } from '../assets/games.js';
const LOADER = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-4289587558749574';

test('all 38 languages translate the workspace, keep typed text and load one ad script', async ({ page }) => {
  await go(page, 'create.html'); await page.locator('#title').fill('A toast');
  for (const { code, dir } of languages) {
    await setLanguage(page, code);
    const s = await page.evaluate(() => ({ dir: document.documentElement.dir, title: document.querySelector('#title').value, label: document.querySelector('#generate').textContent.trim(), ads: [...document.scripts].filter(x => x.src.includes('googlesyndication')).map(x => [x.src, x.async, x.crossOrigin]) }));
    expect(s, code).toEqual({ dir, title: 'A toast', label: tr(code, 'Generate'), ads: [[LOADER, true, 'anonymous']] });
  }
});
test('information pages translate their heading and tab title, keep the canonical and carry the language in links', async ({ page }) => {
  for (const path of ['about.html', 'privacy.html', 'contact.html', 'guide.html', 'games.html']) {
    await go(page, path);
    for (const { code } of languages) {
      await setLanguage(page, code);
      const s = await page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, title: document.title, heading: document.querySelector('h1').textContent.trim(), english: !!document.querySelector('h1').closest('[data-user-content]'), canonical: document.querySelector('link[rel=canonical]').href, langs: [...new Set([...document.querySelectorAll('a[href]')].filter(a => a.origin === location.origin && /(\.html|\/)$/.test(a.pathname)).map(a => new URLSearchParams(a.search).get('lang')))] }));
      expect(s.h1).toBe(1); expect(s.canonical).toBe('https://party-paper.onrender.com/' + path); expect(s.langs, `${path} ${code}`).toEqual([code === 'en' ? null : code]);
      if (code !== 'en' && !s.english) expect(s.title, `${path} ${code}`).toBe(s.heading + ' | Party Paper');
    }
  }
});
test('switching languages never translates user content, even inside cloned previews', async ({ page }) => {
  const items = ['FREE', 'A toast', ...Array.from({ length: 22 }, (_, i) => `Guest ${i + 1}`)];
  await go(page, 'create.html?game=bingo&lang=vi'); await page.locator('#title').fill('FREE'); await page.locator('#items').fill(items.join('\n')); await page.locator('#count').fill('2'); await page.locator('#generate').click(); await page.locator('#next').click();
  await expect(page.locator('#page-number')).toHaveText('2 / 2');
  for (const code of ['vi', 'en', 'ar', 'en']) {
    await setLanguage(page, code); await expect(page.locator('#preview .cell.free')).toHaveText(tr(code, 'FREE'));
    const read = root => page.locator(root).evaluate(s => ({ title: s.querySelector('.preview-title [data-user-content]').textContent, note: s.querySelector(':scope > p.small').textContent, cells: [...s.querySelectorAll('.cell:not(.free)')].map(c => c.textContent).sort() }));
    const want = n => ({ title: 'FREE', note: tr(code, 'Card {number} of {count} · Five in a row wins!', { number: n, count: 2 }), cells: [...items].sort() });
    expect(await read('#preview .print-sheet'), code).toEqual(want(2)); for (const n of [1, 2]) expect(await read(`#sheets .sheet-page:nth-child(${n}) .print-sheet`), code).toEqual(want(n));
  }
});
test('word search keeps the word list, translates the answer key and refuses unsupported letters', async ({ page }) => {
  await go(page, 'create.html?game=search&lang=vi'); await page.locator('#title').fill('FREE'); await page.locator('#items').fill('FREE\nPARTY\nMUSIC'); await page.locator('#size').selectOption('14'); await page.locator('#generate').click();
  for (const code of ['vi', 'en', 'ar', 'en']) {
    await setLanguage(page, code); if (await page.locator('#previous').isEnabled()) await page.locator('#previous').click();
    await expect(page.locator('#preview .print-sheet > p[data-user-content]')).toHaveText('FREE · PARTY · MUSIC'); await expect(page.locator('#preview .print-sheet > p.small').first()).toHaveText(tr(code, 'Find every word. Words can run across, down or diagonally.'));
    await page.locator('#next').click(); const key = page.locator('#preview .preview-title'); await expect(key.locator('[data-user-content]')).toHaveText('FREE'); await expect(key).toContainText(tr(code, 'Answer key'));
  }
  await setLanguage(page, 'ar'); await page.locator('#items').fill('你好'); await page.locator('#generate').click();
  await expect(page.locator('#status')).toHaveText(tr('ar', 'Use English letters only, 2–{size} letters per word. Spaces and hyphens are removed.', { size: 14 })); await expect(page.locator('#print')).toBeDisabled();
});
for (const g of games) test(`${g.id}: page loads, edits show up as text, print is ready`, async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { window.printed = [...document.querySelectorAll('#sheets .print-sheet')].map(s => s.textContent).join('\n'); }; });
  await go(page, g.page); await expect(page.locator('#mode')).toHaveValue(g.id); await expect(page.locator('#print')).toBeEnabled(); expect(await page.locator('#sheets .print-sheet').count()).toBeGreaterThan(0);
  if (g.key) await expect(page.locator('#sheets .answer-sheet').first()).toContainText('Answer key');
  await page.locator('#title').fill('Guest <script> & friends'); await page.locator('#print').click(); // Immediately, before the preview catches up.
  await expect.poll(() => page.evaluate(() => window.printed ?? '')).toContain('Guest <script> & friends'); await expect(page.locator('#preview')).toContainText('Guest <script> & friends');
});
test('trivia keeps answers off player sheets', async ({ page }) => {
  await go(page, 'create.html?game=trivia'); await expect(page.locator('#sheets .print-sheet:not(.answer-sheet)').first()).toContainText('photosynthesis');
  for (const s of await page.locator('#sheets .print-sheet:not(.answer-sheet)').all()) await expect(s).not.toContainText('Carbon dioxide'); await expect(page.locator('#sheets .answer-sheet')).toContainText('Carbon dioxide');
});
test('drafts survive switching games and reloading; malformed lists block printing with a reason', async ({ page }) => {
  await go(page, 'create.html?game=trivia'); await page.locator('#items').fill('Missing answer'); await page.locator('#generate').click();
  await expect(page.locator('#status')).toHaveText('Line 1 needs two parts with | between them.'); await expect(page.locator('#print')).toBeDisabled(); await expect(page.locator('#items')).toHaveAttribute('aria-invalid', 'true');
  await page.locator('#mode').selectOption('conversation'); await expect(page.locator('#print')).toBeEnabled(); await page.locator('#items').fill('My private prompt'); await page.locator('#mode').selectOption('bingo'); await page.locator('#mode').selectOption('conversation'); await expect(page.locator('#items')).toHaveValue('My private prompt');
  await go(page, 'create.html?game=conversation'); await expect(page.locator('#items')).toHaveValue('My private prompt');
});
test('templates load into the workspace and reset brings the page set back', async ({ page }) => {
  await go(page, 'bingo.html'); await expect(page.locator('#template option')).toHaveCount(11); const before = await page.locator('#items').inputValue();
  await page.locator('#template').selectOption({ index: 1 }); await expect(page.locator('#items')).not.toHaveValue(before); await expect(page.locator('#print')).toBeEnabled();
  await go(page, 'templates/bingo/birthday.html'); const own = await page.locator('#items').inputValue(); await page.locator('#items').fill('x'); await page.locator('#sample').click(); await expect(page.locator('#items')).toHaveValue(own);
});
test('share link and QR code rebuild the same game on another device', async ({ page, browser }) => {
  await go(page, 'create.html?game=scramble'); await page.locator('#title').fill('Tiệc của Lan 🎉'); await page.locator('#generate').click(); await page.locator('#share').click(); await expect(page.locator('#share-dialog')).toBeVisible();
  const link = await page.locator('#share-link').inputValue(); expect(new URL(link).search).toBe(''); expect(link).toContain('#c='); await expect(page.locator('#share-qr svg')).toBeVisible(); await expect(page.locator('#share-qr svg')).toHaveAttribute('aria-label', 'QR code for this game');
  const sheets = await page.locator('#sheets').innerText().catch(() => '') || await page.locator('#sheets').evaluate(e => e.textContent); await page.keyboard.press('Escape'); await expect(page.locator('#share')).toBeFocused();
  const other = await (await browser.newContext()).newPage(); await other.route(/googlesyndication/, r => r.abort()); await go(other, link); await expect(other.locator('#mode')).toHaveValue('scramble'); await expect(other.locator('#title')).toHaveValue('Tiệc của Lan 🎉');
  expect(await other.locator('#sheets').evaluate(e => e.textContent)).toBe(await page.locator('#sheets').evaluate(e => e.textContent)); expect(sheets.length).toBeGreaterThan(20); await other.context().close();
});
test('a broken share link shows an example and says so', async ({ page }) => { await go(page, 'create.html#c=d.notreal'); await expect(page.locator('#toast')).toContainText('incomplete'); await expect(page.locator('#print')).toBeEnabled(); });
test('theme follows the system, persists an explicit choice and leaves typed text alone', async ({ page }) => {
  const html = page.locator('html'); await page.emulateMedia({ colorScheme: 'dark' }); await go(page, 'create.html'); await expect(html).toHaveAttribute('data-theme', 'dark'); await expect(page.locator('[data-theme-choice="system"]')).toHaveAttribute('aria-pressed', 'true');
  await page.emulateMedia({ colorScheme: 'light' }); await expect(html).toHaveAttribute('data-theme', 'light'); await page.locator('#title').fill('My untouched draft'); await page.locator('[data-theme-choice="dark"]').click(); await expect(page.locator('#title')).toHaveValue('My untouched draft');
  await page.reload(); await expect(html).toHaveAttribute('data-theme', 'dark'); await go(page, 'guide.html'); await expect(html).toHaveAttribute('data-theme', 'dark'); await page.locator('[data-theme-choice="system"]').click(); await expect(html).toHaveAttribute('data-theme', 'light');
});
test('everything still works when browser storage is denied', async ({ page }) => {
  await page.addInitScript(() => { for (const k of ['localStorage', 'sessionStorage']) Object.defineProperty(window, k, { get() { throw new DOMException('Denied', 'SecurityError'); } }); });
  await go(page, 'bingo.html'); await expect(page.locator('#print')).toBeEnabled(); const dark = page.locator('[data-theme-choice="dark"]'); await dark.focus(); await dark.press('Enter'); await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.locator('.stage [data-favorite]').click(); await expect(page.locator('.stage [data-favorite]')).toHaveAttribute('aria-pressed', 'true'); await go(page, 'daily.html'); await expect(page.locator('#daily-host')).not.toBeEmpty();
});
test('language is remembered, follows navigation and works from the keyboard', async ({ page }) => {
  await go(page, ''); await page.locator('#site-language').selectOption('vi'); await expect(page.locator('html')).toHaveAttribute('lang', 'vi'); await page.locator('header nav a[href*="guides.html"]').click(); await expect(page).toHaveURL(/guides\.html\?lang=vi/); await expect(page.locator('html')).toHaveAttribute('lang', 'vi'); await go(page, ''); await expect(page.locator('html')).toHaveAttribute('lang', 'vi');
});
test('ads blocked: the tool is unaffected', async ({ page }) => { await page.route(/googlesyndication/, r => r.abort()); await go(page, 'bingo.html'); await expect(page.locator('#print')).toBeEnabled(); await page.locator('#generate').click(); await expect(page.locator('#status')).toContainText('Ready'); });
test('the published ad settings stay as reviewed', () => { const c = JSON.parse(readFileSync(new URL('../assets/ads-config.json', import.meta.url))); expect([c.publisherId, c.enabled]).toEqual(['ca-pub-4289587558749574', false]); });
