// Lists of saved pages: favorites and recently played. Titles are stored text, shown with textContent.
import { clearRecents, favorites, recents } from './store.js';
import { base, syncFavorites, toast } from './site.js';
function row(entry, removable) {
  const li = document.createElement('li'), img = document.createElement('img'), a = document.createElement('a');
  img.src = `${base}assets/characters/${entry.friend}/${entry.friend}-avatar.svg`; img.alt = ''; img.width = 56; img.height = 56;
  a.href = new URL(entry.path, base).href; a.textContent = entry.title; li.append(img, a);
  if (removable) { const b = document.createElement('button'); b.type = 'button'; b.className = 'text-button'; b.dataset.favorite = entry.path; b.dataset.title = entry.title; b.dataset.friend = entry.friend; b.textContent = 'Remove'; b.setAttribute('aria-pressed', 'true'); li.append(b); }
  return li;
}
export function mountRecents(host) {
  const draw = () => { const list = recents(); host.hidden = !list.length && !host.dataset.keep; host.querySelector('ul').replaceChildren(...list.map(r => row(r))); const empty = host.querySelector('.empty-note'); if (empty) empty.hidden = !!list.length; host.querySelector('[data-clear]').hidden = !list.length; };
  host.querySelector('[data-clear]').addEventListener('click', () => { clearRecents(); draw(); toast('Recent games cleared'); }); draw();
}
const host = document.querySelector('[data-favorites]');
if (host) {
  const draw = () => { const list = favorites(); host.querySelector('ul').replaceChildren(...list.map(f => row(f, true))); host.querySelector('.empty-state').hidden = !!list.length; syncFavorites(host); };
  document.addEventListener('favorites-change', draw); draw();
}
