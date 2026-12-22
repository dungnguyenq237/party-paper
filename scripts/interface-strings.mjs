// Finds every interface string that must exist in assets/i18n/en.json.
// Static: text nodes and attributes of generated pages outside [data-user-content]. Runtime: strings set by browser code.
import { readFileSync } from 'node:fs';
import { buildSite } from '../src/build/site.mjs';
import { games } from '../assets/games.js';
import { compilePattern } from '../assets/i18n.js';
const VOID = new Set(['meta', 'link', 'img', 'input', 'br', 'hr', 'base']), decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
export function textOf(html) {
  const found = [], stack = []; const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-z0-9]+)((?:"[^"]*"|[^>"])*)>|([^<]+)/gi; let m;
  const hidden = () => stack.some(s => s.skip && !stack.slice(stack.indexOf(s) + 1).some(x => x.back));
  while ((m = re.exec(html))) {
    if (m[4] !== undefined) { const t = decode(m[4]).trim(); if (t && !hidden() && stack.length) found.push([t, stack.at(-1).tag]); continue; }
    if (!m[2]) continue; const tag = m[2].toLowerCase(), attrs = m[3];
    if (m[1]) { while (stack.length && stack.pop().tag !== tag); continue; }
    const skip = /data-user-content/.test(attrs) || ['script', 'style', 'svg'].includes(tag) || /id="site-language"/.test(attrs);
    if (!hidden() && (!skip || /id="site-language"/.test(attrs))) for (const a of attrs.matchAll(/\s(aria-label|placeholder)="([^"]*)"/g)) found.push([decode(a[2]).trim(), a[1]]);
    if (VOID.has(tag) || attrs.endsWith('/')) continue; stack.push({ tag, skip, back: /data-translate/.test(attrs) });
    if (tag === 'script' || tag === 'style') { const end = html.indexOf(`</${tag}>`, re.lastIndex); re.lastIndex = end; }
  }
  return found;
}
/** Strings written by scripts, with {placeholders} where values are inserted. Checked against the source below. */
export const runtime = JSON.parse(readFileSync(new URL('../src/content/runtime-strings.json', import.meta.url)));
export const isNeutral = t => !/\p{L}{2}/u.test(t) || /^(A4|GitHub|Party Paper)$/.test(t) || /^[\d\s×–·+/—←→]+$/.test(t);
export function interfaceStrings() {
  const all = new Map(), patterns = runtime.filter(t => t.includes('{')).map(t => compilePattern(t).regex);
  const put = (t, where) => { if (!isNeutral(t) && !all.has(t) && (where === 'runtime' || !patterns.some(p => p.test(t)))) all.set(t, where); };
  for (const [path, html] of buildSite()) if (path.endsWith('.html')) for (const [t, kind] of textOf(html)) if (kind !== 'title') put(t, path);
  for (const g of games) for (const t of [g.name, g.desc, g.label, g.format, g.count?.label, g.size?.label, g.levels?.label, ...(g.size?.choices ?? []).map(c => c[1]), ...(g.levels?.choices ?? []).map(c => c[1])]) if (t) put(t, 'games.js');
  for (const t of runtime) put(t, 'runtime'); return all;
}
