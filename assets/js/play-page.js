// play.html: choose a game and set, optional timer, then a clear summary.
import { gameById } from '../games.js';
import { addRecent } from './store.js';
import { decodeConfig } from './share.js';
import { defaults, el } from './sheets.js';
import { newSeed } from './random.js';
import { mountGame } from './play.js';
import { base, confetti, react, toast } from './site.js';
const $ = id => document.getElementById(id); let stop, shared = null, sets = [];
const friend = document.querySelector('[data-workspace-friend]');
async function pickGame(id, set = '') {
  const game = gameById(id); $('play-game').value = id; friend.dataset.friend = game.friend; friend.src = `${base}assets/characters/${game.friend}/${game.friend}-welcome.svg`; $('timer-wrap').hidden = !(game.seconds || game.kind === 'quiz');
  $('play-set').replaceChildren(new Option('Example set', '')); if (shared) $('play-set').add(new Option('Your set', 'shared'));
  try { const r = await fetch(`${base}data/templates/${id}.json`); sets = r.ok ? await r.json() : []; } catch { sets = []; }
  if ($('play-game').value !== id) return; for (const t of sets) { const o = new Option(t.title, t.id); o.dataset.userContent = 'true'; $('play-set').add(o); }
  $('play-set').value = shared ? 'shared' : sets.some(t => t.id === set) ? set : '';
}
function start() {
  stop?.(); const game = gameById($('play-game').value), id = $('play-set').value, t = sets.find(x => x.id === id);
  const config = { ...defaults(game), ...(id === 'shared' ? shared.config : t ? { title: t.title, items: t.items, ...t.options } : {}), seed: newSeed() }; if (game.kind === 'maze' && !t && id !== 'shared') config.size = '10'; if (game.kind === 'search') config.size = '12';
  $('play-summary').hidden = true; $('play-area').hidden = false; $('play-title').textContent = config.title;
  try {
    stop = mountGame($('play-host'), game.id, config, { timer: Number($('play-timer').value), onRestart: start, onDone(r) {
      const facts = []; if (r.score !== undefined) facts.push(`Score: ${r.score} of ${r.total}`); else if (r.total) facts.push(`Cards played: ${r.total}`); if (r.moves) facts.push(`Moves: ${r.moves}`);
      facts.push(`Time: ${Math.floor(r.seconds / 60)}:${String(r.seconds % 60).padStart(2, '0')}`); $('summary-facts').replaceChildren(...facts.map(f => el('li', f)));
      $('play-summary').hidden = false; $('summary-title').focus(); confetti($('celebration')); react(friend, 'celebrate', 'welcome', 3200); } });
    addRecent({ path: game.page, title: game.name, friend: game.friend }); $('play-area').scrollIntoView({ block: 'nearest' });
  } catch (error) { $('play-host').replaceChildren(el('p', error.message, 'status error')); }
}
$('play-form').addEventListener('submit', e => { e.preventDefault(); start(); }); $('play-again').addEventListener('click', start);
$('play-game').addEventListener('change', () => { shared = null; stop?.(); $('play-area').hidden = true; pickGame($('play-game').value); });
const q = new URLSearchParams(location.search);
if (location.hash.startsWith('#c=')) { shared = await decodeConfig(location.hash); if (shared && ![...$('play-game').options].some(o => o.value === shared.game)) shared = null; if (!shared) toast('This shared link is incomplete. Showing an example instead.'); }
const ask = shared?.game ?? q.get('game'); await pickGame([...$('play-game').options].some(o => o.value === ask) ? ask : 'trivia', q.get('set') ?? ''); if (shared || q.get('game')) start();
document.documentElement.dataset.playReady = 'true';
