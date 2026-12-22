// Dev helper: node art/contact.mjs <outdir>  → contact sheets of scenes for review.
import { chromium } from '@playwright/test'; import { readdirSync, writeFileSync } from 'node:fs'; import { pathToFileURL } from 'node:url';
const dir = process.argv[2], base = pathToFileURL(process.cwd() + '/assets/illustrations/').href;
const files = readdirSync('assets/illustrations').filter(f => !/^(hero|empty|not|all)/.test(f));
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1560, height: 900 } });
writeFileSync(dir + '/c.html', files.map(f => `<img src="${base}${f}" width=380 title="${f}" style="margin:2px">`).join('')); await p.goto(pathToFileURL(dir + '/c.html').href); await p.screenshot({ path: dir + '/c.png', fullPage: true });
writeFileSync(dir + '/h.html', ['hero', 'empty-favorites', 'empty-search', 'not-found', 'all-done'].map(f => `<img src="${base}${f}.svg" height=${f === 'hero' ? 760 : 300}>`).join('')); await p.goto(pathToFileURL(dir + '/h.html').href); await p.screenshot({ path: dir + '/h.png', fullPage: true }); await b.close();
