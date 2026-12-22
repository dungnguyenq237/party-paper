import AxeBuilder from '@axe-core/playwright';
import { test, expect, go, overflow, headerIssues, setLanguage, languages, KINDS } from './helpers.mjs';
const WIDTHS = [320, 360, 375, 390, 414, 430, 480, 600, 768, 820, 1024, 1280, 1440, 1920];
for (const path of KINDS) test(`contained at 14 widths: /${path}`, async ({ page }) => {
  await go(page, path);
  for (const width of WIDTHS) { await page.setViewportSize({ width, height: 900 }); expect(await overflow(page), String(width)).toEqual([]); expect(await headerIssues(page), String(width)).toEqual([]); }
});
for (const path of ['', 'create.html', 'games.html', 'planner.html', 'privacy.html']) test(`all 38 languages fit on /${path}`, async ({ page }) => {
  await go(page, path);
  for (const { code, dir } of languages) {
    await setLanguage(page, code); await expect(page.locator('html')).toHaveAttribute('dir', dir);
    for (const width of [320, 390, 768, 1024, 1280]) { await page.setViewportSize({ width, height: 900 }); expect(await overflow(page), `${code} ${width}`).toEqual([]); expect(await headerIssues(page), `${code} ${width}`).toEqual([]); }
  }
});
for (const code of ['vi', 'de', 'fr', 'es', 'ja', 'zh', 'ko', 'ar', 'hi', 'ta']) test(`deep language check on every kind of page: ${code}`, async ({ page }) => {
  for (const path of KINDS) {
    await go(page, path + (path.includes('?') ? '&' : '?') + 'lang=' + code); await expect(page.locator('html')).toHaveAttribute('lang', code);
    for (const width of [320, 390, 820]) { await page.setViewportSize({ width, height: 900 }); expect(await overflow(page), `${path} ${width}`).toEqual([]); }
  }
});
test('phone menu opens, keeps controls apart, closes with Escape and returns focus', async ({ page }) => {
  for (const lang of ['en', 'vi', 'ar', 'ta', 'de']) {
    await page.setViewportSize({ width: 320, height: 800 }); await go(page, '?lang=' + lang); const menu = page.locator('.menu-button'); await menu.click(); await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#site-menu nav a').first()).toBeVisible(); expect(await headerIssues(page), lang).toEqual([]); expect(await overflow(page), lang).toEqual([]);
    for (const b of await page.locator('[data-theme-choice],#site-menu nav a,.menu-button').all()) { const box = await b.boundingBox(); expect(box.height).toBeGreaterThanOrEqual(44); expect(box.width).toBeGreaterThanOrEqual(44); }
    await page.keyboard.press('Escape'); await expect(menu).toHaveAttribute('aria-expanded', 'false'); await expect(menu).toBeFocused();
  }
});
for (const theme of ['light', 'dark']) for (const width of [390, 1280]) test(`axe finds no WCAG A/AA violations: ${theme} ${width}`, async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Rules are engine independent; one browser is enough.');
  await page.setViewportSize({ width, height: 900 }); await page.emulateMedia({ reducedMotion: 'reduce' }); await page.addInitScript(t => localStorage.setItem('site-theme', t), theme);
  for (const path of KINDS) {
    await go(page, path); const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    expect.soft(violations.map(v => `${v.id}: ${v.nodes.slice(0, 3).map(n => n.target + ' ' + (n.any[0]?.message ?? '')).join(' | ')}`), path).toEqual([]);
  }
});
