// The game workspace: edit on one side, real printable sheets on the other.
import { gameById } from './assets/games.js';
import { cloneLocalized, translate } from './assets/i18n.js';
import { buildSheets, defaults, printSheets } from './assets/js/sheets.js';
import { newSeed } from './assets/js/random.js';
import { decodeConfig, encodeConfig } from './assets/js/share.js';
import { addRecent } from './assets/js/store.js';
import { base, calm, confetti, react, toast } from './assets/js/site.js';
import { qrMatrix, qrSvg } from './assets/js/qr.js';

const $ = id => document.getElementById(id), host = $('workspace'), fixed = host.dataset.game ?? '';
const boot = JSON.parse($('workspace-data')?.textContent ?? 'null'); // the page's own template, if any
const FIELDS = ['title', 'items', 'count', 'size', 'level', 'look', 'paper'], CHECKS = ['ink', 'friend', 'answers'];
const drafts = new Map(); let game, state, template = boot?.template ?? '', pages = [], page = 0, valid = false, timer;
const saved = () => { try { return JSON.parse(sessionStorage.getItem('party-paper:drafts') ?? '{}'); } catch { return {}; } };
const persist = () => { drafts.set(game.id, { ...state, template }); try { sessionStorage.setItem('party-paper:drafts', JSON.stringify(Object.fromEntries(drafts))); } catch { /* Drafts still live in memory. */ } };

function fill() {
  $('mode').value = game.id;
  const options = (select, choices) => select.replaceChildren(...choices.map(([v, label]) => new Option(label, v)));
  const text = game.kind !== 'maze' && game.kind !== 'sudoku';
  $('items-wrap').hidden = !text; $('items-label').textContent = game.label; $('hint').textContent = game.format;
  $('count-wrap').hidden = !game.count; if (game.count) { $('count-label').textContent = game.count.label; $('count').max = game.count.max; }
  $('size-wrap').hidden = !game.size; if (game.size) { $('size-label').textContent = game.size.label; options($('size'), game.size.choices); }
  $('level-wrap').hidden = !game.levels; if (game.levels) options($('level'), game.levels.choices);
  $('answers-wrap').hidden = !game.key;
  for (const k of FIELDS) $(k).value = state[k]; for (const k of CHECKS) $(k).checked = state[k];
  document.querySelectorAll('[data-workspace-friend]').forEach(img => { img.dataset.friend = game.friend; img.src = `${base}assets/characters/${game.friend}/${game.friend}-primary.svg`; });
  loadTemplates();
}
async function loadTemplates() {
  const select = $('template'), id = game.id; select.replaceChildren(new Option('Example set', '')); $('template-wrap').hidden = false;
  try {
    const response = await fetch(`${base}data/templates/${id}.json`); if (!response.ok) throw new Error('missing');
    const list = await response.json(); if (id !== game.id) return;
    select.templates = list; for (const t of list) { const o = new Option(t.title, t.id); o.dataset.userContent = 'true'; o.lang = 'en'; select.add(o); }
    select.value = template;
  } catch { $('template-wrap').hidden = true; }
}
const read = () => { for (const k of FIELDS) state[k] = k === 'count' ? Number($(k).value) : $(k).value; for (const k of CHECKS) state[k] = $(k).checked; };
function show(animate) {
  const current = pages[page]; if (!current) return;
  $('preview').replaceChildren(cloneLocalized(current)); $('page-number').textContent = `${page + 1} / ${pages.length}`;
  $('previous').disabled = page === 0; $('next').disabled = page === pages.length - 1;
  if (animate && !calm()) $('preview').firstElementChild.animate([{ transform: 'translateY(10px) rotate(-.6deg)', opacity: .4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
}
function render({ announce = true, keepPage = false } = {}) {
  read();
  try {
    const built = buildSheets(game.id, state); pages = built.pages; page = keepPage ? Math.min(page, pages.length - 1) : 0; valid = true;
    $('sheets').replaceChildren(...pages); show(!keepPage);
    $('items').removeAttribute('aria-invalid'); $('preview-label').textContent = 'Preview'; host.classList.remove('stale');
    $('status').className = 'status success'; $('status').textContent = announce ? `Ready: ${pages.length} printable sheets. Review before printing.` : '';
  } catch (error) {
    valid = false; $('sheets').replaceChildren(); $('items').setAttribute('aria-invalid', String(!$('items-wrap').hidden)); host.classList.add('stale');
    $('preview-label').textContent = 'Preview paused until the list is fixed'; $('status').className = 'status error'; $('status').textContent = error.message;
  }
  for (const id of ['print', 'share']) $(id).disabled = !valid;
  persist(); return valid;
}
function open(id, config, templateId = '') { game = gameById(id); state = { ...defaults(game), ...config }; template = templateId; fill(); render({ announce: false }); }
const live = () => { clearTimeout(timer); timer = setTimeout(flush, 350); };
// Printing, sharing or playing right after typing must use the text on screen, not the previous render.
function flush() { if (!timer) return; clearTimeout(timer); timer = 0; render({ keepPage: true }); }
for (const id of [...FIELDS, ...CHECKS]) $(id).addEventListener($(id).matches('input:not([type=checkbox]),textarea') ? 'input' : 'change', live);
$('mode').addEventListener('change', () => {
  clearTimeout(timer); timer = 0; read(); persist(); const next = $('mode').value;
  if (fixed) { const url = new URL(gameById(next).page, base); const lang = new URL(location.href).searchParams.get('lang'); if (lang) url.searchParams.set('lang', lang); url.hash = 'workspace'; location.href = url.href; return; }
  const draft = drafts.get(next); open(next, draft, draft?.template);
});
$('template').addEventListener('change', () => {
  const t = $('template').templates?.find(x => x.id === $('template').value); template = t?.id ?? '';
  const keep = Object.fromEntries(['look', 'paper', 'ink', 'friend', 'answers'].map(k => [k, state[k]]));
  state = { ...defaults(game), ...(t ? { title: t.title, items: t.items, ...t.options } : {}), ...keep, seed: newSeed() }; fill(); render();
});
$('generate').addEventListener('click', () => { clearTimeout(timer); timer = 0; state.seed = newSeed(); if (render()) { confetti($('celebration')); react(document.querySelector('[data-workspace-friend]'), 'celebrate'); view('preview'); addRecent({ path: location.pathname.slice(new URL(base).pathname.length) || game.page, title: document.querySelector('h1').dataset.title ?? game.name, friend: game.friend }); } else { react(document.querySelector('[data-workspace-friend]'), 'think'); $('items').focus(); } });
$('sample').addEventListener('click', () => { const t = $('template').templates?.find(x => x.id === template), own = boot && boot.template === template && boot.game === game.id ? boot : null; const src = own ?? t; state = { ...defaults(game), ...(src ? { title: src.title, items: src.items, ...src.options } : {}) }; fill(); render(); toast('Reset to the example'); });
$('previous').addEventListener('click', () => { if (page > 0) { page--; show(true); } }); $('next').addEventListener('click', () => { if (page < pages.length - 1) { page++; show(true); } });
$('zoom').addEventListener('click', () => { const on = $('preview').classList.toggle('zoomed'); $('zoom').setAttribute('aria-pressed', String(on)); });
$('print').addEventListener('click', () => { flush(); if (valid) printSheets($('sheets'), state.paper); });
const view = name => { host.dataset.view = name; document.querySelectorAll('[data-view-button]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.viewButton === name))); };
document.querySelectorAll('[data-view-button]').forEach(b => b.addEventListener('click', () => view(b.dataset.viewButton)));
/* share */
const dialog = $('share-dialog'); let link = '';
$('share').addEventListener('click', async () => {
  flush();
  if (!valid) return; const url = new URL('create.html', base); url.hash = 'c=' + await encodeConfig(game.id, state); link = url.href; $('share-link').value = link;
  const matrix = link.length <= 1100 ? qrMatrix(link) : null; $('share-qr').replaceChildren(...(matrix ? [qrSvg(matrix, translate('QR code for this game'))] : [])); $('share-long').hidden = !!matrix; $('share-qr').hidden = !matrix;
  $('share-native').hidden = !navigator.share; dialog.showModal();
});
$('share-copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(link); $('share-status').textContent = 'Link copied'; } catch { $('share-link').focus(); $('share-link').select(); $('share-status').textContent = 'Select the link and copy it.'; } });
$('share-native').addEventListener('click', () => navigator.share({ title: state.title, url: link }).catch(() => {}));
dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('[data-close]')) dialog.close(); }); dialog.addEventListener('close', () => { $('share-status').textContent = ''; $('share').focus(); });
$('play-online')?.addEventListener('click', async e => { flush(); if (!valid || game.online === false) return; e.preventDefault(); const url = new URL('play.html', base); const lang = new URL(location.href).searchParams.get('lang'); if (lang) url.searchParams.set('lang', lang); url.hash = 'c=' + await encodeConfig(game.id, state); location.href = url.href; });

/* start: shared link, then this page's template, then a saved draft, then the example */
const stored = saved(); for (const [id, draft] of Object.entries(stored)) if (gameById(id) && draft && typeof draft.items === 'string' && typeof draft.title === 'string') drafts.set(id, { ...defaults(gameById(id)), ...draft });
const query = new URLSearchParams(location.search), wanted = fixed || (gameById(query.get('game')) ? query.get('game') : 'bingo');
async function begin() {
  if (location.hash.startsWith('#c=')) { const shared = await decodeConfig(location.hash); if (shared && (!fixed || shared.game === fixed)) return open(shared.game, shared.config); toast('This shared link is incomplete. Showing an example instead.'); }
  if (boot) { const d = drafts.get(boot.game); return open(boot.game, d?.template === boot.template ? d : { title: boot.title, items: boot.items, ...boot.options }, boot.template); }
  const draft = drafts.get(wanted); open(wanted, draft, draft?.template);
}
addEventListener('hashchange', () => { if (location.hash.startsWith('#c=')) begin(); });
await begin(); host.dataset.ready = 'true';
