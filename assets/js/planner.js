// The party planner page.
import { planParty } from './plan.js';
import { el } from './sheets.js';
import { base, react } from './site.js';
const form = document.querySelector('#planner-form');
if (form) form.addEventListener('submit', e => {
  e.preventDefault(); const d = new FormData(form), out = document.querySelector('#planner-result'), friend = document.querySelector('[data-workspace-friend]');
  const result = planParty({ age: +d.get('age'), players: Math.min(200, Math.max(1, Math.round(+d.get('players')) || 1)), minutes: +d.get('minutes'), place: d.get('place'), occasion: d.get('occasion'), materials: d.getAll('materials') });
  const list = document.querySelector('#planner-schedule'), more = document.querySelector('#planner-more ul'), lang = new URL(location.href).searchParams.get('lang'), href = g => { const u = new URL(g.page, base); if (lang) u.searchParams.set('lang', lang); return u.href; };
  list.replaceChildren(...result.schedule.map(({ game, minutes, start }) => { const li = el('li'), img = el('img'), box = el('div'), h = el('h3'), a = el('a', game.name); img.src = `${base}assets/characters/${game.friend}/${game.friend}-avatar.svg`; img.alt = ''; img.width = 64; img.height = 64; a.href = href(game); h.append(a); box.append(el('p', `Minutes ${start}–${start + minutes}`, 'when'), h, el('p', game.desc)); li.append(img, box); return li; }));
  more.replaceChildren(...result.alternatives.map(g => { const li = el('li'), a = el('a', g.name); a.href = href(g); li.append(a); return li; })); document.querySelector('#planner-more').hidden = !result.alternatives.length; document.querySelector('#planner-none').hidden = !!result.schedule.length; document.querySelector('#planner-some').hidden = !result.schedule.length;
  out.hidden = false; out.querySelector('h2').focus(); react(friend, result.schedule.length ? 'celebrate' : 'think');
});
