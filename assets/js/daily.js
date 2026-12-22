// One shared puzzle per calendar day, built from the date alone. No server, no account.
import { read, write } from './store.js';
import { translate } from '../i18n.js';
import { gameById } from '../games.js';
import { hashSeed } from './random.js';
export const BANK = ['SUNSHINE,PICNIC,BREEZE,GARDEN,LADYBUG,MEADOW,CLOUD,POLLEN', 'COOKIE,MUFFIN,WAFFLE,PRETZEL,PANCAKE,BISCUIT,DONUT,SCONE', 'PLANET,COMET,ROCKET,ORBIT,GALAXY,CRATER,ECLIPSE,METEOR', 'WHALE,CORAL,DOLPHIN,ANCHOR,LOBSTER,SEAWEED,PEARL,TURTLE', 'GUITAR,TRUMPET,VIOLIN,DRUM,PIANO,FLUTE,CELLO,BANJO', 'PENCIL,ERASER,NOTEBOOK,CRAYON,RULER,MARKER,FOLDER,STAPLER', 'TIGER,GIRAFFE,PANDA,ZEBRA,WALRUS,BEAVER,OTTER,FALCON', 'BICYCLE,TRACTOR,SCOOTER,FERRY,BALLOON,TRAIN,CANOE,TRUCK', 'BLANKET,PILLOW,LANTERN,TEAPOT,CURTAIN,CUSHION,MIRROR,DRAWER', 'FOREST,RIVER,CANYON,GLACIER,VOLCANO,DESERT,ISLAND,VALLEY'];
const PAIRS = ['🍎 Apple\n🍌 Banana\n🍇 Grapes\n🍓 Strawberry\n🥕 Carrot\n🧀 Cheese', '🐶 Dog\n🐱 Cat\n🐸 Frog\n🐧 Penguin\n🦊 Fox\n🐢 Turtle', '🚀 Rocket\n🌍 Earth\n🌙 Moon\n⭐ Star\n🪐 Saturn\n☀️ Sun', '⚽ Football\n🎈 Balloon\n🎲 Dice\n🎨 Paint\n🪁 Kite\n🧩 Puzzle'];
const ORDER = ['sudoku', 'search', 'maze', 'scramble', 'memory-match', 'sudoku', 'search'];
export const dayNumber = date => Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
/** Same date, same puzzle, on every device. */
export function dailyPuzzle(day) {
  const seed = hashSeed('party-paper-daily-' + day), game = ORDER[(day % 7 + 7) % 7], words = BANK[seed % BANK.length].split(',').join('\n');
  const config = { search: { items: words, size: '12' }, scramble: { items: words }, sudoku: { size: day % 2 ? '6' : '9', level: day % 2 ? 'medium' : 'easy' }, maze: { size: '16' }, 'memory-match': { items: PAIRS[seed % PAIRS.length] } }[game];
  return { day, game, config: { ...config, seed } };
}
export function streakAfter(state, day) {
  if (state?.last === day) return state; return { last: day, streak: state?.last === day - 1 ? (state.streak ?? 0) + 1 : 1, best: Math.max(state?.best ?? 0, state?.last === day - 1 ? (state.streak ?? 0) + 1 : 1), seconds: null };
}
if (typeof document !== 'undefined' && document.querySelector('#daily-host')) {
  const [{ mountGame }, { confetti, react, toast }] = await Promise.all([import('./play.js'), import('./site.js')]);
  const $ = id => document.getElementById(id), friend = document.querySelector('[data-workspace-friend]'), now = new Date(), day = dayNumber(now), puzzle = dailyPuzzle(day), game = gameById(puzzle.game); let stop;
  const locale = () => { try { return new Intl.DateTimeFormat(document.documentElement.lang, { dateStyle: 'long' }).format(now); } catch { return new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(now); } };
  const date = () => { $('daily-date').textContent = locale(); }; date(); document.addEventListener('site-language-change', date);
  $('daily-game').textContent = game.name; friend.dataset.friend = game.friend; friend.src = friend.src.replace(/characters\/.*$/, `characters/${game.friend}/${game.friend}-welcome.svg`);
  const paint = () => { const s = read('daily', {}), done = s.last === day; $('daily-done').hidden = !done; $('daily-streak').textContent = `Current streak: ${s.last >= day - 1 ? s.streak ?? 0 : 0}`; $('daily-best').textContent = `Best streak: ${s.best ?? 0}`; };
  const start = () => { stop?.(); stop = mountGame($('daily-host'), puzzle.game, puzzle.config, { onRestart: start, onDone(r) { const before = read('daily', {}), next = { ...streakAfter(before, day) }; next.seconds ??= r.seconds; write('daily', next); paint(); $('daily-done-title').focus(); confetti($('celebration')); react(friend, 'celebrate', 'welcome', 3000); } }); };
  $('daily-share').addEventListener('click', async () => { const s = read('daily', {}), text = `Party Paper · ${locale()}\n${translate(game.name)} ✓ ${s.seconds ? Math.floor(s.seconds / 60) + ':' + String(s.seconds % 60).padStart(2, '0') : ''}\n${translate(`Current streak: ${s.streak ?? 1}`)}\n${location.origin}${location.pathname}`; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast('Result copied. It does not reveal the answer.'); } } catch (e) { if (e.name !== 'AbortError') toast('Copying is blocked in this browser.'); } });
  start(); paint(); document.documentElement.dataset.playReady = 'true';
}
