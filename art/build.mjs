// Regenerates every public illustration. Run: npm run art
// SVG masters come from code in this folder. Social JPEGs and avatar crops need Playwright's Chromium.
import { mkdirSync, writeFileSync } from 'node:fs';
import { chromium } from '@playwright/test';
import { friends } from './friends.mjs';
import { drawFriend, drawAvatar } from './rig.mjs';
import { Paper, rect, star, ell } from './kit.mjs';
import { drawScene, drawHero, drawEmpty, things } from './scenes.mjs';
import { sceneList } from './scene-list.mjs';
const out = (path, data) => { const url = new URL('../assets/' + path, import.meta.url); mkdirSync(new URL('./', url), { recursive: true }); writeFileSync(url, data); };
const browser = await chromium.launch(); const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const f of friends) {
  const base = `characters/${f.id}/${f.id}-`;
  for (const pose of ['primary', 'welcome', 'celebrate', 'think']) out(`${base}${pose}.svg`, drawFriend(f, pose).svg(400, 520, '0 -46 400 520'));
  out(`${base}outline.svg`, drawFriend(f, 'primary', { mode: 'line' }).svg(400, 520, '0 -46 400 520'));
  const avatar = drawAvatar(f);
  await page.setContent(avatar.svg(400, 480));
  const b = await page.evaluate(() => { const r = document.querySelector('svg').getBBox(); return [r.x, r.y, r.width, r.height]; });
  const side = Math.max(b[2], b[3]) + 12;
  out(`${base}avatar.svg`, avatar.svg(120, 120, [b[0] + b[2] / 2 - side / 2, b[1] + b[3] / 2 - side / 2, side, side].map(Math.round).join(' ')));
}
out('illustrations/hero.svg', drawHero());
out('illustrations/empty-favorites.svg', drawEmpty('rosie', 'favorites')); out('illustrations/empty-search.svg', drawEmpty('felix', 'search'));
out('illustrations/not-found.svg', drawEmpty('mabel', 'lost')); out('illustrations/all-done.svg', drawEmpty('dash', 'done'));
const single = (w, h, view, draw, mode) => { const p = new Paper('d', mode); draw(p); return p.svg(w, h, view); };
out('decorations/bunting.svg', single(1200, 160, '0 0 1200 160', p => things.bunting(p)));
out('decorations/star.svg', single(64, 64, '0 0 64 64', p => p.cut(star(31, 32, 25), '#f4c653', { w: 4, shade: 4 })));
out('decorations/confetti.svg', single(220, 80, '0 0 220 80', p => { [[20, 30, '#e2644a'], [66, 56, '#8fc4dd'], [112, 24, '#8fc9a4'], [158, 52, '#f4c653'], [200, 26, '#b79ad3']].forEach(([x, y, c], i) => p.cut(i % 2 ? ell(x, y, 9) : rect(x - 8, y - 11, 16, 22, 3), c, { w: 3.5, shade: 2 })); }));
for (const mode of ['colour', 'line']) out(`print/corner-stars${mode === 'line' ? '-outline' : ''}.svg`, single(160, 160, '0 0 160 160', p => { p.cut(star(50, 52, 34), '#f4c653', { shade: 5 }); p.cut(star(112, 34, 18), '#e2644a', { shade: 3 }); p.cut(star(34, 116, 16), '#8fc4dd', { shade: 3 }); }, mode));
// Brand mark: the original eight-point paper flower, redrawn as one folded sheet with a readable P-less silhouette.
const mark = '<path d="M32 3l8 13 15-7-5 15 13 8-13 8 5 15-15-7-8 13-8-13-15 7 5-15L1 32l13-8-5-15 15 7z" fill="currentColor"/><circle cx="32" cy="32" r="8.5" fill="var(--mark-hole,#fff9ef)"/>';
out('favicon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><style>svg{color:#5d326b;--mark-hole:#f4c653}@media(prefers-color-scheme:dark){svg{color:#d7b3f2;--mark-hole:#35213e}}</style>${mark}</svg>\n`);
let n = 0;
for (const [name, [set, ...cast]] of Object.entries(sceneList)) {
  const svg = drawScene(set, cast, 's' + (n++).toString(36));
  out(`illustrations/${name}.svg`, svg);
  await page.setContent(`<body style="margin:0">${svg}`);
  out(`social/${name}.jpg`, await page.screenshot({ type: 'jpeg', quality: 78 }));
}
for (const f of friends) {
  const svg = drawScene('table', [f.id + ':welcome', f.id + ':primary'], 'g');
  await page.setContent(`<body style="margin:0">${svg}`); out(`social/game-${f.game}.jpg`, await page.screenshot({ type: 'jpeg', quality: 78 }));
}
await browser.close();
console.log(`[art] ${friends.length} friends, ${n} scenes`);
