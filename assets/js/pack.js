// Party packs: several finished games in one print run, with host instructions and answers at the end.
import { cloneLocalized } from '../i18n.js';
import { buildSheets, el, friendArt, printSheets } from './sheets.js';
import { newSeed } from './random.js';
import { addRecent } from './store.js';
import { confetti, react } from './site.js';
const data = JSON.parse(document.querySelector('#pack-data').textContent), $ = id => document.getElementById(id); let seed = 7, pages = [], at = 0;
function hostSheet(look, paper, ink) {
  const page = el('div', undefined, `sheet-page paper-${paper}`), s = el('section', undefined, `print-sheet host-sheet look-${look}${ink ? ' ink' : ''}`), h = el('h2', undefined, 'preview-title'), name = el('span', data.title); name.dataset.userContent = 'true'; h.append(name); s.append(h, el('p', 'Host notes', 'small')); if (look !== 'minimal') { const img = el('img', undefined, 'sheet-friend'); img.alt = ''; img.src = friendArt(data.friend, ink || look === 'coloring' ? 'outline' : 'primary'); s.append(img); }
  const list = el('ol', undefined, 'host-list'); list.dataset.userContent = 'true'; list.lang = 'en'; list.dir = 'ltr'; for (const g of data.games) { const li = el('li'), b = el('b', g.title); li.append(b, el('span', g.how)); list.append(li); } s.append(list, el('p', 'Party Paper · Created locally in your browser', 'small sheet-foot')); page.append(s); return page;
}
function build() {
  const look = $('look').value, paper = $('paper').value, ink = $('ink').checked, want = new Set([...document.querySelectorAll('[name=pack-game]:checked')].map(c => c.value)), play = [], keys = [];
  data.games.forEach((g, i) => { if (!want.has(String(i))) return; for (const p of buildSheets(g.game, { title: g.title, items: g.items, ...g.options, look, paper, ink, seed: seed + i }).pages) (p.querySelector('.answer-sheet') ? keys : play).push(p); });
  pages = play.length ? [hostSheet(look, paper, ink), ...play, ...keys] : []; at = Math.min(at, Math.max(0, pages.length - 1)); $('sheets').replaceChildren(...pages); show(); $('print').disabled = !pages.length; $('status').textContent = pages.length ? `Ready: ${pages.length} printable sheets. Review before printing.` : 'Choose at least one activity.'; $('status').className = 'status ' + (pages.length ? 'success' : 'error');
}
function show() { $('page-number').textContent = pages.length ? `${at + 1} / ${pages.length}` : '— / —'; $('previous').disabled = at === 0; $('next').disabled = at >= pages.length - 1; $('preview').replaceChildren(...(pages[at] ? [cloneLocalized(pages[at])] : [])); }
$('previous').addEventListener('click', () => { at--; show(); }); $('next').addEventListener('click', () => { at++; show(); }); $('zoom').addEventListener('click', () => $('zoom').setAttribute('aria-pressed', String($('preview').classList.toggle('zoomed'))));
$('pack-form').addEventListener('change', build); $('generate').addEventListener('click', () => { seed = newSeed() % 1e6; at = 0; build(); confetti($('celebration')); react(document.querySelector('[data-workspace-friend]'), 'celebrate'); });
$('print').addEventListener('click', () => { addRecent({ path: data.path, title: data.title, friend: data.friend }); printSheets($('sheets'), $('paper').value); });
build(); document.querySelector('#workspace').dataset.ready = 'true';
