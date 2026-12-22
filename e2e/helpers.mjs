import { readFileSync } from 'node:fs';
import { test as base, expect } from '@playwright/test';
import { languages } from '../assets/languages.js';
export { expect, languages };
export const catalogs = Object.fromEntries(languages.map(l => [l.code, JSON.parse(readFileSync(new URL(`../assets/i18n/${l.code}.json`, import.meta.url)))]));
const ids = new Map(Object.entries(catalogs.en).map(([k, v]) => [v, k]));
/** Translation of an English interface string, with values filled in. */
export const tr = (code, english, values = {}) => { if (!ids.has(english)) throw new Error('Not in the catalog: ' + english); return catalogs[code][ids.get(english)].replace(/\{(\w+)\}/g, (_, k) => String(values[k])); };
/** Every test runs without live ad traffic and fails on any uncaught page error. */
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.route(/googlesyndication|doubleclick|googleadservices/, r => r.fulfill({ contentType: 'application/javascript', body: '' }));
    await use(page); expect(errors, 'uncaught page errors').toEqual([]);
  }
});
export const go = async (page, path) => { await page.goto(path, { waitUntil: 'load' }); await expect(page.locator('html')).toHaveAttribute('data-i18n-ready', 'true'); if (await page.locator('#workspace').count()) await expect(page.locator('#workspace')).toHaveAttribute('data-ready', 'true'); };
export const setLanguage = async (page, code) => { await page.evaluate(c => { const s = document.querySelector('#site-language'); s.value = c; s.dispatchEvent(new Event('change', { bubbles: true })); }, code); await expect(page.locator('html')).toHaveAttribute('lang', code); };
/** Elements that stick out of the viewport, ignoring scroll containers and decorative clipping. */
export const overflow = page => page.evaluate(() => {
  const wide = document.documentElement.scrollWidth - innerWidth; if (wide <= 1) return [];
  return [`page is ${wide}px too wide`, ...[...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1); }).slice(0, 5).map(e => `${e.tagName}.${e.className} "${e.textContent.trim().slice(0, 40)}"`)];
});
/** Controls in the header must be inside the viewport and must not overlap. */
export const headerIssues = page => page.locator('header').evaluate(header => {
  const items = [...header.querySelectorAll('a,select,button')].map(el => [el, el.getBoundingClientRect()]).filter(([, r]) => r.width && r.height), out = [];
  items.forEach(([a, x], i) => { if (x.left < -1 || x.right > innerWidth + 1) out.push('outside: ' + a.textContent.trim()); for (const [b, y] of items.slice(i + 1)) if (x.left < y.right - 1 && y.left < x.right - 1 && x.top < y.bottom - 1 && y.top < x.bottom - 1) out.push(`overlap: ${a.textContent.trim()} / ${b.textContent.trim()}`); }); return out;
});
export const KINDS = ['', 'games.html', 'create.html', 'word-search.html', 'sudoku.html', 'templates.html', 'templates/bingo/birthday.html', 'guides.html', 'guides/sudoku-for-beginners.html', 'occasions.html', 'occasions/christmas.html', 'packs.html', 'packs/christmas.html', 'play.html?game=trivia', 'daily.html', 'favorites.html', 'planner.html', 'about.html', 'privacy.html', 'contact.html', 'guide.html', '404.html'];
