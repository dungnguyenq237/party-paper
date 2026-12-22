// On-screen play. One small controller per kind of game; each returns cleanup and reports a result.
import { gameById } from '../games.js';
import { bingo, cleanItems, wordSearch } from '../../core.js';
import { buildGame } from '../game-engine.js';
import { bingoLine, choices, crossword, flashcards, maze, memoryPairs, storyParts, sudoku, sudokuBox, truthDare } from './engines.js';
import { defaults, el, mazeSvg } from './sheets.js';
import { newSeed, seeded, shuffle } from './random.js';

const user = n => { n.dataset.userContent = 'true'; return n; };
const btn = (label, run, cls = 'button quiet') => { const b = el('button', label, cls); b.type = 'button'; if (run) b.addEventListener('click', run); return b; };
const clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** mountGame(host, gameId, config, { onDone, timer }) */
export function mountGame(host, gameId, config, { onDone = () => {}, timer = 0, onRestart } = {}) {
  const game = gameById(gameId), cfg = { ...defaults(game), ...config }, random = seeded(cfg.seed ?? newSeed()), items = cleanItems(cfg.items);
  const abort = new AbortController(), on = (target, type, run) => target.addEventListener(type, run, { signal: abort.signal });
  const stage = el('div', undefined, 'play-stage'), live = el('p', undefined, 'play-status'); live.setAttribute('role', 'status');
  const bar = el('div', undefined, 'play-bar'), actions = el('div', undefined, 'play-actions'); let interval, done = false; const started = Date.now();
  host.replaceChildren(bar, stage, live, actions);
  const say = text => { live.textContent = text; };
  const finish = (result = {}) => { if (done) return; done = true; clearInterval(interval); const seconds = Math.max(1, Math.round((Date.now() - started) / 1000)); onDone({ game: gameId, seconds, ...result }); };
  const keys = map => on(document, 'keydown', e => { if (e.target.closest('input,textarea,select,dialog') || e.metaKey || e.ctrlKey || e.altKey) return; const run = map[e.key]; if (run && !(e.target.closest('button,a') && (e.key === ' ' || e.key === 'Enter'))) { e.preventDefault(); run(); } });

  /* ---- decks: charades, drawing, conversation, choices, truth or dare, quizzes, flashcards ---- */
  function deck(cards, { score, reveal, draw, seconds = 0 }) {
    let at = 0, right = 0, seen = 0, shown = false, left = seconds, paused = false;
    const count = el('span', undefined, 'play-count'), points = el('span', undefined, 'play-score'), time = user(el('span', undefined, 'play-time')), card = el('div', undefined, 'play-card'); card.tabIndex = -1;
    bar.append(count); if (score) bar.append(points); if (seconds) { time.setAttribute('role', 'timer'); bar.append(time); } stage.append(card);
    const tick = () => { if (paused || done) return; left--; time.textContent = clock(Math.max(0, left)); time.classList.toggle('low', left <= 10); if (left <= 0) { clearInterval(interval); say('Time is up'); } };
    const restartClock = () => { if (!seconds) return; clearInterval(interval); left = seconds; paused = false; pause.textContent = 'Pause'; time.classList.remove('low'); time.textContent = clock(left); interval = setInterval(tick, 1000); };
    const pause = btn('Pause', () => { paused = !paused; pause.textContent = paused ? 'Resume' : 'Pause'; });
    const show = () => { shown = !reveal; count.textContent = `${at + 1} of ${cards.length}`; points.textContent = `Score: ${right}`; card.replaceChildren(); draw(card, cards[at], shown); buttons(); say(''); restartClock(); };
    const step = ok => { seen++; if (ok) right++; at++; if (at >= cards.length) return finish(score ? { score: right, total: seen } : { total: seen }); show(); if (document.activeElement === document.body) card.focus({ preventScroll: true }); };
    const flip = () => { shown = true; card.replaceChildren(); draw(card, cards[at], true); buttons(); };
    const buttons = () => actions.replaceChildren(...(reveal && !shown ? [btn('Reveal answer', flip, 'button')] : score ? [btn('Got it', () => step(true), 'button'), btn('Skip', () => step(false))] : [btn('Next', () => step(false), 'button')]), ...(seconds ? [pause] : []));
    const next = () => reveal && !shown ? flip() : step(!!score); keys({ ' ': next, Enter: next, ArrowRight: () => reveal && !shown ? flip() : step(false) });
    if (!cards.length) throw new Error('Use between 1 and 48 entries.'); show();
  }
  const say2 = (card, text, cls) => card.append(user(el('p', text, cls ?? 'play-prompt')));

  switch (game.kind) {
    case 'cards': deck(shuffle(buildGame('cards', items), random), { score: !!game.seconds, seconds: timer || 0, draw: (c, e) => say2(c, e.prompt) }); break;
    case 'choice': case 'duo': deck(shuffle(choices(items), random), { draw: (c, e) => { const pick = side => { const b = btn('', () => { c.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); }, 'play-choice'); user(b).textContent = side; b.setAttribute('aria-pressed', 'false'); return b; }; c.append(pick(e.a), el('em', 'or'), pick(e.b)); } }); break;
    case 'truthdare': {
      const all = shuffle(truthDare(items), random), piles = { truth: all.filter(e => e.type === 'truth'), dare: all.filter(e => e.type === 'dare') }; let used = 0;
      const count = el('span', undefined, 'play-count'), card = el('div', undefined, 'play-card'); bar.append(count); stage.append(card); card.append(el('p', 'Choose truth or dare', 'play-prompt'));
      const draw = type => { const e = piles[type].pop(); if (!e) return; used++; count.textContent = `${used} of ${all.length}`; card.replaceChildren(el('strong', type === 'truth' ? 'Truth' : 'Dare', type)); say2(card, e.prompt); for (const b of actions.querySelectorAll('[data-pile]')) b.disabled = !piles[b.dataset.pile].length; if (used === all.length) actions.replaceChildren(btn('Finish', () => finish({ total: used }), 'button')); };
      for (const t of ['truth', 'dare']) { const b = btn(t === 'truth' ? 'Truth' : 'Dare', () => draw(t), 'button'); b.dataset.pile = t; b.disabled = !piles[t].length; actions.append(b); } actions.append(btn('Finish', () => finish({ total: used }))); break;
    }
    case 'quiz': deck(shuffle(buildGame('quiz', items), random), { score: true, reveal: true, seconds: timer || 0, draw: (c, e, open) => { say2(c, e.prompt); if (open) say2(c, e.answer, 'play-answer'); } }); break;
    case 'flash': deck(shuffle(flashcards(items), random), { score: true, reveal: true, draw: (c, e, open) => { say2(c, open ? e.back : e.front, open ? 'play-prompt back' : 'play-prompt'); } }); break;
    case 'checklist': {
      const list = buildGame('checklist', items), box = user(el('ul', undefined, 'play-checks')), count = el('span', undefined, 'play-count'); bar.append(count);
      const update = () => { const n = box.querySelectorAll(':checked').length; count.textContent = `${n} of ${list.length}`; if (n === list.length) finish({ score: n, total: n }); };
      list.forEach(e => { const li = el('li'), label = el('label'), c = el('input'); c.type = 'checkbox'; c.addEventListener('change', update); label.append(c, el('span', e.prompt)); li.append(label); box.append(li); }); stage.append(box); update(); break;
    }
    case 'bingo': {
      const card = bingo(items, 1, random)[0], marked = card.map((_, i) => i === 12), grid = el('div', undefined, 'play-bingo');
      card.forEach((text, i) => { const b = btn(text, () => { if (i === 12) return; marked[i] = !marked[i]; b.setAttribute('aria-pressed', String(marked[i])); const line = bingoLine(marked); if (line) { line.forEach(k => grid.children[k].classList.add('win')); say('Bingo! Five in a row.'); finish({ total: marked.filter(Boolean).length - 1 }); } }, 'cell'); if (i !== 12) user(b); b.setAttribute('aria-pressed', String(marked[i])); grid.append(b); });
      stage.append(grid); say('Tap a square when it happens.'); break;
    }
    case 'scramble': {
      const words = buildGame('scramble', items, random); let at = 0, right = 0; const count = el('span', undefined, 'play-count'), points = el('span', undefined, 'play-score'), form = el('form', undefined, 'play-form'), jumble = user(el('p', undefined, 'play-jumble')), label = el('label', 'Your answer'), input = el('input'); input.id = 'guess'; input.autocomplete = 'off'; input.maxLength = 20; input.spellcheck = false; input.setAttribute('autocapitalize', 'characters'); label.htmlFor = 'guess';
      const show = () => { if (at >= words.length) return finish({ score: right, total: words.length }); count.textContent = `${at + 1} of ${words.length}`; points.textContent = `Score: ${right}`; jumble.replaceChildren(...[...words[at].prompt].map(l => el('span', l))); jumble.setAttribute('aria-label', [...words[at].prompt].join(' ')); input.value = ''; };
      const check = el('button', 'Check', 'button'); form.append(label, input, check); bar.append(count, points); stage.append(jumble, form);
      on(form, 'submit', e => { e.preventDefault(); if (input.value.toUpperCase().replace(/[\s-]/g, '') === words[at].answer) { right++; at++; show(); if (!done) say('Correct!'); } else { say('Not yet. Try another order.'); input.select(); } input.focus(); });
      actions.append(btn('Reveal answer', () => { const answer = words[at].answer; at++; show(); if (!done) say(`The word was ${answer}.`); })); show(); break;
    }
    case 'sudoku': {
      const size = Number(cfg.size), puzzle = sudoku(size, cfg.level, random), [br, bc] = sudokuBox(size), grid = user(el('div', undefined, 'play-sudoku')); grid.style.setProperty('--n', size); grid.setAttribute('role', 'group'); let current = null;
      const cells = puzzle.puzzle.map((v, i) => { const r = Math.floor(i / size), c = i % size, f = el('input'); f.inputMode = 'numeric'; f.maxLength = 1; f.autocomplete = 'off'; f.setAttribute('aria-label', `${r + 1}, ${c + 1}`); if (v) { f.value = v; f.readOnly = true; } if (c % bc === bc - 1 && c < size - 1) f.classList.add('edge-x'); if (r % br === br - 1 && r < size - 1) f.classList.add('edge-y'); on(f, 'focus', () => { current = f; }); on(f, 'input', () => { f.value = f.value.replace(/\D/g, '').slice(-1); if (f.value === '0' || +f.value > size) f.value = ''; f.removeAttribute('aria-invalid'); if (cells.every((x, k) => +x.value === puzzle.solution[k])) { say('Solved!'); finish({}); } }); on(f, 'keydown', e => { const move = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: size, ArrowUp: -size }[e.key]; if (!move) return; e.preventDefault(); cells[(i + move + size * size) % (size * size)].focus(); }); grid.append(f); return f; });
      const pad = user(el('div', undefined, 'play-pad')); for (let n = 1; n <= size; n++) pad.append(btn(String(n), () => { if (current && !current.readOnly) { current.value = n; current.dispatchEvent(new Event('input')); } }, 'pad-key'));
      stage.append(grid, pad); actions.append(btn('Check', () => { let wrong = 0; cells.forEach((f, i) => { const bad = f.value && +f.value !== puzzle.solution[i]; f.toggleAttribute('aria-invalid', !!bad); if (bad) { f.setAttribute('aria-invalid', 'true'); wrong++; } }); say(wrong ? `Check the marked squares: ${wrong}` : 'No mistakes so far.'); }, 'button'), btn('Hint', () => { const i = cells.findIndex((f, k) => !f.readOnly && +f.value !== puzzle.solution[k]); if (i >= 0) { cells[i].value = puzzle.solution[i]; cells[i].focus(); cells[i].dispatchEvent(new Event('input')); } })); break;
    }
    case 'maze': {
      const m = maze(Number(cfg.size), random), n = m.size, art = mazeSvg(m), NS = 'http://www.w3.org/2000/svg', trail = document.createElementNS(NS, 'polyline'), me = document.createElementNS(NS, 'circle'), goal = document.createElementNS(NS, 'circle'); let at = 0, steps = 0; const path = [0], xy = i => [(i % n) * 10 + 5, Math.floor(i / n) * 10 + 5];
      trail.setAttribute('class', 'maze-path'); me.setAttribute('r', 3.4); me.setAttribute('class', 'maze-me'); goal.setAttribute('r', 3.4); goal.setAttribute('class', 'maze-goal'); const g = xy(n * n - 1); goal.setAttribute('cx', g[0]); goal.setAttribute('cy', g[1]); art.append(trail, goal, me);
      const count = el('span', undefined, 'play-count'); bar.append(count); const draw = () => { const [x, y] = xy(at); me.setAttribute('cx', x); me.setAttribute('cy', y); trail.setAttribute('points', path.map(i => xy(i).join(',')).join(' ')); count.textContent = `Moves: ${steps}`; if (at === n * n - 1) { say('You found the way out!'); finish({ moves: steps }); } };
      const go = d => { if (done) return; const to = at + d; if (!m.open[at].has(to)) return; if (path.at(-2) === to) path.pop(); else path.push(to); at = to; steps++; draw(); };
      const drag = e => { if (!e.buttons) return; const r = art.getBoundingClientRect(), k = (n * 10 + 8) / r.width, c = Math.floor(((e.clientX - r.left) * k - 4) / 10), y = Math.floor(((e.clientY - r.top) * k - 4) / 10); if (c < 0 || y < 0 || c >= n || y >= n) return; const to = y * n + c; if (to !== at && m.open[at].has(to)) go(to - at); };
      on(art, 'pointermove', drag); on(art, 'pointerdown', drag); keys({ ArrowRight: () => go(1), ArrowLeft: () => go(-1), ArrowDown: () => go(n), ArrowUp: () => go(-n) }); stage.append(art);
      const pad = el('div', undefined, 'play-arrows'); for (const [label, sign, d, cls] of [['Up', '↑', -n, 'up'], ['Left', '←', -1, 'left'], ['Right', '→', 1, 'right'], ['Down', '↓', n, 'down']]) { const b = user(btn(sign, () => go(d), 'pad-key ' + cls)); b.setAttribute('aria-label', label); pad.append(b); } stage.append(pad); draw(); break;
    }
    case 'memory': {
      const cards = memoryPairs(items, random), grid = el('div', undefined, 'play-memory'), count = el('span', undefined, 'play-count'); let first = null, busy = false, moves = 0, found = 0; bar.append(count); const update = () => { count.textContent = `Moves: ${moves}`; }; update(); grid.style.setProperty('--n', cards.length > 24 ? 6 : 4);
      cards.forEach((card, i) => { const b = el('button', undefined, 'memory-card'); b.type = 'button'; const face = user(el('span', card.text)); face.hidden = true; const label = () => b.setAttribute('aria-label', face.hidden ? `Card ${i + 1}, face down` : card.text); b.append(face);
        const turn = up => { face.hidden = !up; b.classList.toggle('up', up); up ? b.dataset.userContent = 'true' : delete b.dataset.userContent; label(); }; b.turn = turn; b.pair = card.pair; label();
        on(b, 'click', () => { if (busy || !face.hidden) return; turn(true); if (!first) { first = b; return; } moves++; update(); if (first.pair === b.pair) { first.classList.add('matched'); b.classList.add('matched'); first = null; found++; say('A pair!'); if (found * 2 === cards.length) finish({ moves }); } else { busy = true; const a = first; first = null; setTimeout(() => { a.turn(false); b.turn(false); busy = false; }, 900); } }); grid.append(b); });
      stage.append(grid); break;
    }
    case 'search': {
      const p = wordSearch(items, Number(cfg.size), random), n = p.grid.length, grid = user(el('div', undefined, 'play-letters')); grid.style.setProperty('--n', n); let start = null, focus = 0, found = 0; const list = user(el('ul', undefined, 'play-words')), count = el('span', undefined, 'play-count'); bar.append(count);
      const words = new Map(p.words.map(w => { const li = el('li', w); list.append(li); return [w, li]; })), update = () => { count.textContent = `${found} of ${words.size}`; };
      const between = (a, b) => { const ax = a % n, ay = Math.floor(a / n), bx = b % n, by = Math.floor(b / n), dx = Math.sign(bx - ax), dy = Math.sign(by - ay), len = Math.max(Math.abs(bx - ax), Math.abs(by - ay)); if (ax !== bx && ay !== by && Math.abs(bx - ax) !== Math.abs(by - ay)) return null; return Array.from({ length: len + 1 }, (_, i) => (ay + dy * i) * n + ax + dx * i); };
      const cells = p.grid.flat().map((l, i) => { const b = btn(l, () => pick(i), 'letter'); b.tabIndex = i ? -1 : 0; grid.append(b); return b; });
      const clear = () => cells.forEach(c => c.classList.remove('trying'));
      const attempt = (a, b) => { const line = between(a, b); if (!line) return say('Words run in straight lines.'); const text = line.map(i => cells[i].textContent).join(''), hit = [text, [...text].reverse().join('')].find(w => words.has(w) && !words.get(w).classList.contains('found')); if (hit) { line.forEach(i => cells[i].classList.add('found')); words.get(hit).classList.add('found'); found++; update(); say('Found it!'); if (found === words.size) finish({ score: found, total: found }); } else say('Not a word on the list. Try again.'); };
      const pick = i => { if (start === null) { start = i; cells[i].classList.add('trying'); say('Now choose the last letter.'); } else { const a = start; start = null; clear(); if (a !== i) attempt(a, i); else say(''); } };
      let dragFrom = null; on(grid, 'pointerdown', e => { const i = cells.indexOf(e.target); if (i >= 0) { dragFrom = i; e.target.releasePointerCapture?.(e.pointerId); } });
      on(grid, 'pointermove', e => { if (dragFrom === null || !e.buttons) return; const i = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)); if (i < 0) return; const line = between(dragFrom, i); clear(); line?.forEach(k => cells[k].classList.add('trying')); });
      on(document, 'pointerup', e => { if (dragFrom === null) return; const a = dragFrom; dragFrom = null; const i = cells.indexOf(document.elementFromPoint(e.clientX, e.clientY)); if (i < 0 || i === a) return; clear();
        const line = between(a, i), text = line?.map(k => cells[k].textContent).join('');
        // A finger that slips onto the next letter meant to tap, unless those two letters are a word.
        if (line?.length === 2 && !words.has(text) && !words.has([...text].reverse().join(''))) { if (start !== null) cells[start].classList.add('trying'); pick(a); } else { start = null; attempt(a, i); } });
      on(grid, 'keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: n, ArrowUp: -n }[e.key]; if (!d) return; e.preventDefault(); const to = focus + d; if (to < 0 || to >= n * n) return; cells[focus].tabIndex = -1; focus = to; cells[to].tabIndex = 0; cells[to].focus(); }); on(grid, 'focusin', e => { const i = cells.indexOf(e.target); if (i >= 0) focus = i; });
      stage.append(grid, list); say('Choose the first letter, then the last. You can also drag.'); update(); break;
    }
    case 'crossword': {
      const cw = crossword(items, random, { portrait: true }), grid = user(el('div', undefined, 'play-crossword')); grid.style.setProperty('--cols', cw.width); const inputs = new Map(); let across = true;
      cw.cells.forEach((row, y) => row.forEach((letter, x) => { const cell = el('span', undefined, letter ? 'box' : 'void'); if (letter) { const f = el('input'); f.maxLength = 1; f.autocomplete = 'off'; f.spellcheck = false; f.setAttribute('autocapitalize', 'characters'); const w = cw.words.find(q => q.across ? y === q.y && x >= q.x && x < q.x + q.answer.length : x === q.x && y >= q.y && y < q.y + q.answer.length); f.setAttribute('aria-label', `${w.number}. ${w.clue} (${(w.across ? x - w.x : y - w.y) + 1}/${w.answer.length})`); inputs.set(x + ',' + y, f); const num = cw.numbers.get(x + ',' + y); if (num) cell.append(el('i', String(num)));
        const move = (dx, dy) => inputs.get(`${x + dx},${y + dy}`)?.focus();
        on(f, 'input', () => { f.value = f.value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1); cell.classList.remove('wrong'); if (f.value) { const side = inputs.has(`${x + 1},${y}`), down = inputs.has(`${x},${y + 1}`); if (across && !side && down && !inputs.has(`${x - 1},${y}`)) across = false; if (!across && !down && side && !inputs.has(`${x},${y - 1}`)) across = true; move(across ? 1 : 0, across ? 0 : 1); } if ([...inputs].every(([k, q]) => { const [a, b] = k.split(',').map(Number); return q.value === cw.cells[b][a]; })) { say('Solved!'); finish({}); } });
        on(f, 'keydown', e => { const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key]; if (d) { e.preventDefault(); across = !!d[0]; move(...d); } else if (e.key === 'Backspace' && !f.value) move(across ? -1 : 0, across ? 0 : -1); }); on(f, 'focus', () => f.select()); f.cell = cell; cell.append(f); } grid.append(cell); }));
      const clues = el('div', undefined, 'play-clues'); for (const side of [true, false]) { const col = el('div'), ul = user(el('ul')); col.append(el('h3', side ? 'Across' : 'Down')); cw.words.filter(w => w.across === side).sort((a, b) => a.number - b.number).forEach(w => { const li = el('li'), b = btn(`${w.number}. ${w.clue}`, () => { across = side; inputs.get(w.x + ',' + w.y).focus(); }, 'clue'); li.append(b); ul.append(li); }); col.append(ul); if (ul.children.length) clues.append(col); }
      stage.append(grid, clues); const wrong = () => [...inputs].filter(([k, q]) => { const [a, b] = k.split(',').map(Number); return q.value !== cw.cells[b][a]; });
      actions.append(btn('Check', () => { const bad = wrong().filter(([, q]) => q.value); bad.forEach(([, q]) => q.cell.classList.add('wrong')); say(bad.length ? `Check the marked squares: ${bad.length}` : 'No mistakes so far.'); }, 'button'), btn('Hint', () => { const next = wrong()[0]; if (next) { const [a, b] = next[0].split(',').map(Number); next[1].value = cw.cells[b][a]; next[1].focus(); next[1].dispatchEvent(new Event('input')); } })); break;
    }
    case 'story': {
      const { parts, blanks } = storyParts(cfg.items), form = el('form', undefined, 'play-form story-form'); const fields = blanks.map((b, i) => { const p = el('p'), l = user(el('label', b)), f = el('input'); f.id = 'blank-' + i; l.htmlFor = f.id; f.maxLength = 40; f.autocomplete = 'off'; f.required = true; p.append(l, f); form.append(p); return f; });
      form.append(el('button', 'Read the story', 'button')); stage.append(form); say('Fill in every word before you read the story.');
      on(form, 'submit', e => { e.preventDefault(); const out = user(el('div', undefined, 'play-story')); let p = el('p'); for (const part of parts) { if (part.blank) p.append(el('mark', fields[part.blank - 1].value.trim())); else part.text.split(/\n+/).forEach((t, i) => { if (i) { out.append(p); p = el('p'); } p.append(t); }); } out.append(p); form.replaceWith(out); say(''); out.tabIndex = -1; out.focus(); finish({}); }); break;
    }
  }
  if (onRestart) actions.append(btn('Restart', onRestart));
  return () => { abort.abort(); clearInterval(interval); };
}
