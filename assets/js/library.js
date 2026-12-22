// Game library: filters live in the URL, results update in place.
import { loadIndex, rank } from './site.js';
import { translate } from '../i18n.js';
import { el } from './sheets.js';
const form = document.querySelector('#library-filters'), cards = [...document.querySelectorAll('[data-card]')], $ = id => document.getElementById(id), norm = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase(); let run = 0;
const KEYS = ['q', 'age', 'players', 'time', 'occasion', 'type', 'level', 'format'];
const tests = {
  age: (d, v) => +d.age <= +v, players: (d, v) => +d.min <= +v && +d.max >= +v, time: (d, v) => +d.short <= +v, occasion: (d, v) => d.occasions.split(' ').includes(v), type: (d, v) => d.type === v, level: (d, v) => d.level === v, format: (d, v) => d.format.split(' ').includes(v),
  q: (d, v, card) => { const text = norm(card.textContent + ' ' + d.words); return norm(v).split(/\s+/).filter(Boolean).every(w => text.includes(w)); }
};
async function apply(push) {
  const id = ++run, data = Object.fromEntries(new FormData(form)); let shown = 0;
  for (const card of cards) { const ok = KEYS.every(k => !data[k] || tests[k](card.dataset, data[k], card)); card.hidden = !ok; if (ok) shown++; }
  $('library-count').textContent = `${shown} games`; $('library-empty').hidden = shown > 0; $('clear-filters').hidden = !KEYS.some(k => data[k]);
  if (push) { const url = new URL(location.href); for (const k of KEYS) data[k] ? url.searchParams.set(k, data[k]) : url.searchParams.delete(k); history.replaceState(null, '', url); }
  const box = $('library-more'); if (!data.q?.trim()) { box.hidden = true; return; }
  const found = rank((await loadIndex()).filter(r => r.c !== 'Games'), data.q, 12); if (id !== run) return;
  const root = new URL('../../', import.meta.url); box.hidden = !found.length; box.querySelector('ul').replaceChildren(...found.map(r => { const li = el('li'), a = el('a', r.t); a.href = new URL(r.u, root).href; a.lang = 'en'; a.dataset.userContent = 'true'; li.append(a, el('small', r.c)); return li; }));
}
const params = new URLSearchParams(location.search); for (const k of KEYS) { const f = form.elements[k], v = params.get(k); if (v && f && (f.tagName !== 'SELECT' || [...f.options].some(o => o.value === v))) f.value = v.slice(0, 80); }
if (KEYS.slice(1).some(k => form.elements[k].value)) document.querySelector('#more-filters').open = true;
form.addEventListener('input', () => apply(true)); form.addEventListener('submit', e => { e.preventDefault(); apply(true); });
const reset = () => { form.querySelectorAll('select,input').forEach(f => { f.value = ''; }); apply(true); form.elements.q.focus(); }; $('clear-filters').addEventListener('click', reset); $('empty-clear').addEventListener('click', reset);
document.addEventListener('site-language-change', () => apply(false)); apply(false); void translate;
