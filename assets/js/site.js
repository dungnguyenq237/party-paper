// Page chrome shared by every route: menu, favorites, toast, search suggestions, small reactions.
import { isFavorite, toggleFavorite } from './store.js';
import { translate } from '../i18n.js';
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const base = new URL('../../', import.meta.url).href;

/* menu */
const button = document.querySelector('.menu-button'), menu = document.querySelector('#site-menu');
if (button && menu) {
  const set = open => { button.setAttribute('aria-expanded', String(open)); menu.classList.toggle('open', open); };
  button.addEventListener('click', () => set(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') { set(false); button.focus(); } });
  document.addEventListener('click', e => { if (!e.target.closest('.site-header')) set(false); });
}
/* toast: one polite region, always present */
const region = document.querySelector('#toast'); let timer;
export function toast(message) { if (!region) return; clearTimeout(timer); region.textContent = message; region.classList.add('show'); timer = setTimeout(() => region.classList.remove('show'), 4200); }

/* favorites */
export function syncFavorites(root = document) {
  root.querySelectorAll('[data-favorite]').forEach(b => { const on = isFavorite(b.dataset.favorite); b.setAttribute('aria-pressed', String(on)); });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-favorite]'); if (!b) return;
  const on = toggleFavorite({ path: b.dataset.favorite, title: b.dataset.title, friend: b.dataset.friend });
  syncFavorites(); toast(on ? 'Saved to favorites' : 'Removed from favorites');
  if (on && !calm()) b.querySelector('svg')?.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.25)' }, { transform: 'scale(1)' }], { duration: 280, easing: 'cubic-bezier(.23,1,.32,1)' });
  document.dispatchEvent(new CustomEvent('favorites-change'));
});
syncFavorites();

/** A friend swaps pose for a moment, then settles. Decorative only. */
export function react(img, pose, back = 'primary', ms = 2200) {
  if (!img) return; const from = img.dataset.friend; if (!from) return;
  clearTimeout(img.timer); img.src = `${base}assets/characters/${from}/${from}-${pose}.svg`;
  if (!calm()) img.animate([{ transform: 'translateY(8px) scale(.96)' }, { transform: 'translateY(-10px) scale(1.02)' }, { transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.23,1,.32,1)' });
  if (back) img.timer = setTimeout(() => { img.src = `${base}assets/characters/${from}/${from}-${back}.svg`; }, ms);
}
export function confetti(host) {
  if (calm() || !host) return; host.replaceChildren();
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('i'); p.style.background = ['#e2644a', '#f4c653', '#8fc9a4', '#8fc4dd', '#b79ad3'][i % 5]; host.append(p);
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${(i % 6 - 2.5) * 52}px,${-90 - i % 5 * 26}px) rotate(${i * 43}deg)`, opacity: 1, offset: .55 }, { transform: `translate(${(i % 6 - 2.5) * 64}px,${40 + i % 4 * 20}px) rotate(${i * 80}deg)`, opacity: 0 }], { duration: 1100, easing: 'cubic-bezier(.23,1,.32,1)' }).finished.finally(() => p.remove());
  }
}

/* search with suggestions (combobox pattern) */
let indexPromise; const loadIndex = () => indexPromise ??= fetch(base + 'data/search.json').then(r => r.ok ? r.json() : []).catch(() => []);
const norm = s => s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
export function rank(index, query, limit = 8) {
  const words = norm(query).split(/\s+/).filter(Boolean); if (!words.length) return [];
  return index.map(item => { const title = norm(item.t), localized = norm(translate(item.t)), extra = norm(item.k ?? ''); let score = 0; for (const w of words) { const s = title.startsWith(w) || localized.startsWith(w) ? 6 : (' ' + title).includes(' ' + w) || localized.includes(w) ? 4 : title.includes(w) ? 2 : extra.includes(w) ? 1 : -99; score += s; } return { item, score: score + (item.c === 'Games' ? 2 : 0) }; }).filter(r => r.score > 0).sort((a, b) => b.score - a.score).slice(0, limit).map(r => r.item);
}
export { loadIndex };
document.querySelectorAll('[data-search]').forEach(form => {
  const input = form.querySelector('input[type=search]'), list = form.querySelector('[role=listbox]'), status = form.querySelector('[role=status]'); let active = -1, run = 0;
  const close = () => { list.hidden = true; active = -1; input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); };
  const show = async () => {
    const id = ++run, found = rank(await loadIndex(), input.value, 7); if (id !== run) return;
    list.replaceChildren(...found.map((r, i) => { const li = document.createElement('li'); li.id = list.id + '-' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false'); const a = document.createElement('span'), c = document.createElement('small'); a.textContent = r.t; if (r.c !== 'Games') a.dataset.userContent = 'true'; c.textContent = r.c; li.append(a, c); li.dataset.url = r.u; return li; }));
    active = -1; const open = found.length > 0; list.hidden = !open; input.setAttribute('aria-expanded', String(open)); input.removeAttribute('aria-activedescendant'); status.textContent = input.value.trim() ? open ? `${found.length} suggestions` : 'No matches. Try another word.' : '';
  };
  const go = li => { const url = new URL(li.dataset.url, base); const lang = new URL(location.href).searchParams.get('lang'); if (lang) url.searchParams.set('lang', lang); location.href = url.href; };
  input.addEventListener('input', () => input.value.trim() ? show() : (run++, close(), status.textContent = ''));
  input.addEventListener('keydown', e => {
    const options = [...list.children];
    if (e.key === 'Escape') return close();
    if (e.key === 'Enter' && active >= 0) { e.preventDefault(); return go(options[active]); }
    if (!['ArrowDown', 'ArrowUp'].includes(e.key) || list.hidden) return;
    e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : options.length - (active < 0 ? 0 : 1))) % options.length;
    options.forEach((o, i) => o.setAttribute('aria-selected', String(i === active))); input.setAttribute('aria-activedescendant', options[active].id);
  });
  list.addEventListener('pointerdown', e => e.preventDefault());
  list.addEventListener('click', e => { const li = e.target.closest('li'); if (li) go(li); });
  input.addEventListener('blur', () => setTimeout(close, 120));
});
/* home: recently used and the next season first */
const recentHost = document.querySelector('[data-recent]');
if (recentHost) import('./shelf.js').then(m => m.mountRecents(recentHost)); // Not awaited: shelf.js imports this module.
const seasons = document.querySelector('[data-seasons]');
if (seasons) { const month = new Date().getMonth(); [...seasons.children].sort((a, b) => (Number(a.dataset.month) - month + 12) % 12 - (Number(b.dataset.month) - month + 12) % 12).forEach(c => seasons.append(c)); seasons.scrollLeft = 0; // Snapping would otherwise follow the card that used to be first.
  /* An endless wheel: cards drift past and the one that leaves goes to the back of the line. Arrows and dragging turn it too. */
  const section = seasons.closest('section'), nav = section.querySelector('.slider-nav'), dir = () => document.documentElement.dir === 'rtl' ? -1 : 1;
  const step = () => seasons.firstElementChild.offsetWidth + parseFloat(getComputedStyle(seasons).columnGap);
  let offset = 0, queued = 0, speed = 0, last = 0, frame = 0, loops = false, visible = false, hover = false, focus = false, drag = null, dragged = false;
  const render = () => {
    const size = step();
    while (offset >= size) { seasons.append(seasons.firstElementChild); offset -= size; }
    while (offset < 0) { seasons.prepend(seasons.lastElementChild); offset += size; }
    seasons.style.setProperty('--shift', `${-offset * dir()}px`);
  };
  const tick = now => {
    const dt = Math.min((now - last) / 1000, .05); last = now; frame = requestAnimationFrame(tick); if (!loops) return;
    const target = hover || focus || drag || calm() ? 0 : 36; // Pixels a second.
    speed += (target - speed) * (1 - Math.exp(-dt * 4)); // Ease in and out instead of stopping dead.
    const turn = queued * (calm() ? 1 : 1 - Math.exp(-dt * 7)); queued -= turn; offset += speed * dt + turn; render();
  };
  const run = () => { cancelAnimationFrame(frame); if (visible) { last = performance.now(); frame = requestAnimationFrame(tick); } };
  nav.addEventListener('click', e => { const b = e.target.closest('[data-slide]'); if (b) queued += step() * Number(b.dataset.slide); });
  section.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  section.addEventListener('pointerleave', () => { hover = false; });
  section.addEventListener('focusin', e => {
    focus = e.target.matches(':focus-visible'); const card = e.target.closest('li'); if (!focus || !card || !loops) return;
    const box = seasons.getBoundingClientRect(), own = card.getBoundingClientRect(); if (own.left >= box.left && own.right <= box.right) return;
    while (seasons.firstElementChild !== card) seasons.append(seasons.firstElementChild); // Never moves the focused card itself.
    offset = queued = speed = 0; render();
  });
  section.addEventListener('focusout', () => { focus = false; });
  seasons.addEventListener('pointerdown', e => { dragged = false; if (loops && e.button === 0) { drag = { x: e.clientX, at: e.clientX }; queued = speed = 0; } });
  seasons.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!dragged && Math.abs(e.clientX - drag.x) < 6) return;
    if (!dragged) { dragged = true; seasons.setPointerCapture(e.pointerId); }
    offset -= (e.clientX - drag.at) * dir(); drag.at = e.clientX; render();
  });
  for (const type of ['pointerup', 'pointercancel']) seasons.addEventListener(type, () => { drag = null; });
  seasons.addEventListener('click', e => { if (dragged) { e.preventDefault(); dragged = false; } }, true); // A drag is not a tap on the card.
  seasons.addEventListener('dragstart', e => e.preventDefault());
  seasons.classList.add('slider'); seasons.scrollLeft = 0;
  new ResizeObserver(() => { loops = seasons.children.length * step() > seasons.clientWidth + step(); nav.hidden = !loops; if (!loops) { offset = queued = 0; } render(); }).observe(seasons);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; run(); }).observe(seasons);
}
