// Turns a game configuration into printable sheets. Text goes in through textContent only.
// Player content carries data-user-content so the translator never touches it.
import { gameById } from '../games.js';
import { buildGame, chunks } from '../game-engine.js';
import { bingo, cleanItems, wordSearch } from '../../core.js';
import { choices, crossword, flashcards, maze, memoryPairs, storyParts, sudoku, sudokuBox, truthDare } from './engines.js';
import { seeded } from './random.js';

export const LOOKS = ['classic', 'illustrated', 'minimal', 'vintage', 'cute', 'seasonal', 'coloring'];
export const PAPERS = ['a4', 'letter'];
const ROOT = new URL('../', import.meta.url).href;
export const friendArt = (friend, variant) => `${ROOT}characters/${friend}/${friend}-${variant}.svg`;
export function el(tag, text, cls) { const e = document.createElement(tag); if (text !== undefined && text !== null) e.textContent = text; if (cls) e.className = cls; return e; }
const user = node => { node.dataset.userContent = 'true'; return node; };
const svg = (tag, attrs, children = []) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...children); return e; };
const sizeClass = (text, limits) => limits.findLast(([n]) => text.length > n)?.[1] ?? '';

export function defaults(game) {
  return { title: game.title, items: game.kind === 'story' ? game.items.join('\n\n') : game.items.join('\n'), count: game.count?.value ?? 1, size: game.size?.value ?? '', level: game.levels?.value ?? 'easy', look: 'classic', paper: 'a4', ink: false, friend: true, answers: true, seed: 1 };
}

export function mazeSvg({ size, open, path }, solved = false) {
  const u = 10, w = size * u; let d = '';
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) * u, y = Math.floor(i / size) * u;
    if (i % size < size - 1 && !open[i].has(i + 1)) d += `M${x + u} ${y}v${u}`;
    if (i < size * (size - 1) && !open[i].has(i + size)) d += `M${x} ${y + u}h${u}`;
  }
  const frame = `M${u} 0H${w}V${w - u}M${w - u} ${w}H0V${u}M0 0V${u}M${w} ${w}V${w - u}`;
  const art = svg('svg', { viewBox: `-4 -4 ${w + 8} ${w + 8}`, class: 'maze-art', role: 'img', 'aria-label': 'Maze' });
  if (solved) art.append(svg('polyline', { points: path.map(i => `${(i % size) * u + 5},${Math.floor(i / size) * u + 5}`).join(' '), class: 'maze-path' }));
  art.append(svg('path', { d: d + frame, class: 'maze-walls' }));
  return art;
}
export function sudokuTable({ size, puzzle, solution }, solved = false) {
  const [br, bc] = sudokuBox(size), table = el('table', undefined, 'sudoku-grid size-' + size); user(table);
  const body = el('tbody');
  for (let r = 0; r < size; r++) {
    const row = el('tr', undefined, r % br === br - 1 && r < size - 1 ? 'edge' : undefined);
    for (let c = 0; c < size; c++) { const i = r * size + c, v = puzzle[i] || (solved ? solution[i] : ''); row.append(el('td', v ? String(v) : '', [(c % bc === bc - 1 && c < size - 1) && 'edge', !puzzle[i] && solved && 'filled'].filter(Boolean).join(' ') || undefined)); }
    body.append(row);
  }
  table.append(body); return table;
}
function letterGrid(puzzle, solved) {
  const n = puzzle.grid.length, grid = user(el('div', undefined, 'letters')); grid.style.setProperty('--n', n);
  const hit = new Set(solved ? puzzle.placements.flatMap(p => p.cells.map(c => c.y * n + c.x)) : []);
  puzzle.grid.flat().forEach((letter, i) => grid.append(el('span', letter, hit.has(i) ? 'hit' : undefined)));
  return grid;
}
function crosswordGrid(cw, solved) {
  const grid = user(el('div', undefined, 'crossword-grid')); grid.style.setProperty('--cols', cw.width); grid.style.setProperty('--rows', cw.height);
  cw.cells.forEach((row, y) => row.forEach((letter, x) => {
    const cell = el('span', undefined, letter ? 'box' : 'void');
    if (letter) { const n = cw.numbers.get(x + ',' + y); if (n) cell.append(el('i', String(n))); if (solved) cell.append(el('b', letter)); }
    grid.append(cell);
  }));
  return grid;
}

/** Returns { pages, game }: every page is a fixed-ratio wrapper holding one .print-sheet. */
export function buildSheets(gameId, config) {
  const game = gameById(gameId); if (!game) throw new Error('Choose a game.');
  const cfg = { ...defaults(game), ...config }, random = seeded(cfg.seed), title = cfg.title.trim() || 'Party printable', pages = [];
  const items = cleanItems(cfg.items);
  const add = (instruction, content, { answer = false, foot = 'Party Paper · Created locally in your browser', friend = true } = {}) => {
    const page = el('div', undefined, `sheet-page paper-${cfg.paper}`), sheet = el('section', undefined, `print-sheet look-${cfg.look} kind-${game.kind}${cfg.ink ? ' ink' : ''}${answer ? ' answer-sheet' : ''}`);
    const heading = el('h2', undefined, 'preview-title'), name = el('span', title); if (cfg.title.trim()) user(name); heading.append(name);
    if (answer) heading.append(document.createTextNode(' — '), el('span', 'Answer key'));
    sheet.append(heading, el('p', instruction, 'small'), ...content, el('p', foot, 'small sheet-foot'));
    if (cfg.friend && friend && !answer && cfg.look !== 'minimal') {
      const line = cfg.ink || cfg.look === 'coloring', img = el('img', undefined, 'sheet-friend'); img.alt = ''; img.width = 400; img.height = 520; img.src = friendArt(game.friend, line ? 'outline' : 'primary'); sheet.append(img);
      if (cfg.look === 'coloring') { const art = img.cloneNode(); art.className = 'coloring-art'; sheet.querySelector('.sheet-foot').before(art); } // Fills whatever space the game leaves.
      if (['illustrated', 'cute', 'coloring', 'seasonal'].includes(cfg.look)) { const stars = el('img', undefined, 'sheet-stars'); stars.alt = ''; stars.width = 160; stars.height = 160; stars.src = `${ROOT}print/corner-stars${line ? '-outline' : ''}.svg`; sheet.append(stars); }
    }
    page.append(sheet); pages.push(page);
  };
  const cards = (list, render, perPage = 6, instruction = 'Cut along the lines, fold, and draw one card at a time.') => chunks(list, perPage).forEach((group, page) => {
    const grid = user(el('div', undefined, 'prompt-cards per-' + perPage)); group.forEach((entry, i) => { const card = el('div', undefined, 'game-entry'); render(card, entry, page * perPage + i + 1); grid.append(card); });
    add(instruction, [grid]);
  });
  const rows = (list, render, instruction, extra = {}) => chunks(list.map((entry, i) => ({ ...entry, number: i + 1 })), extra.perPage ?? 8).forEach(group => {
    const box = user(el('div', undefined, 'game-questions')); group.forEach(entry => { const row = el('div', undefined, 'game-entry'); render(row, entry); box.append(row); });
    add(instruction, [box], extra);
  });
  const answers = list => { if (cfg.answers) rows(list, (row, e) => row.append(el('span', `${e.number}. ${e.answer}`)), 'Host copy · Keep separate from player sheets.', { answer: true, perPage: 16 }); };
  const count = game.count ? Number(cfg.count) : 1;
  if (game.kind !== 'bingo' && (!Number.isInteger(count) || count < 1 || count > (game.count?.max ?? 1))) throw new Error('Choose a number between 1 and 8.');
  const keyGrid = (list, draw) => { if (cfg.answers) chunks(list, 4).forEach((group, page) => { const box = el('div', undefined, 'key-grid'); group.forEach((p, i) => { const f = el('figure'); f.append(draw(p), el('figcaption', `Puzzle ${page * 4 + i + 1}`)); box.append(f); }); add('Host copy · Keep separate from player sheets.', [box], { answer: true }); }); };

  switch (game.kind) {
    case 'bingo': {
      const all = bingo(items, Number(cfg.count), random);
      all.forEach((card, i) => {
        const grid = el('div', undefined, 'grid');
        card.forEach((value, index) => grid.append(el('div', value, (index === 12 ? 'cell free' : 'cell') + sizeClass(value, [[14, ' m'], [26, ' s']]))));
        add(`Card ${i + 1} of ${all.length} · Five in a row wins!`, [grid]);
      }); break;
    }
    case 'search': {
      const puzzle = wordSearch(items, Number(cfg.size), random);
      add('Find every word. Words can run across, down or diagonally.', [letterGrid(puzzle), user(el('p', puzzle.words.join(' · '), 'word-list'))]);
      if (cfg.answers) {
        const list = el('div', undefined, 'coordinates');
        for (const p of puzzle.placements) { const a = p.cells[0], b = p.cells.at(-1); list.append(el('p', `${p.word}: row ${a.y + 1}, col ${a.x + 1} → row ${b.y + 1}, col ${b.x + 1}`)); }
        add('Row and column numbers start at 1.', [letterGrid(puzzle, true), list], { answer: true });
      } break;
    }
    case 'cards': cards(buildGame('cards', items), (card, e, n) => card.append(el('span', `${n}. ${e.prompt}`, sizeClass(e.prompt, [[70, 'm'], [120, 's']])))); break;
    case 'choice': cards(choices(items), (card, e) => { card.classList.add('choice'); const or = el('em', 'or'); or.dataset.translate = 'true'; card.append(el('span', e.a, sizeClass(e.a, [[44, 'm']])), or, el('span', e.b, sizeClass(e.b, [[44, 'm']]))); }); break;
    case 'truthdare': cards(truthDare(items), (card, e) => { card.classList.add(e.type); const tag = el('strong', e.type === 'truth' ? 'Truth' : 'Dare'); tag.dataset.translate = 'true'; card.append(tag, el('span', e.prompt, sizeClass(e.prompt, [[70, 'm'], [120, 's']]))); }); break;
    case 'duo': rows(choices(items), (row, e) => { row.classList.add('duo'); row.append(el('span', e.a), el('span', e.b)); }, 'Circle one in each row, then compare answers.', { perPage: 12 }); break;
    case 'checklist': rows(buildGame('checklist', items), (row, e) => row.append(el('span', `${e.number}. ${e.prompt}`), el('div', '□  __________________________________', 'answer-line')), 'Tick each find and write where you saw it.', { foot: 'Name / team: ____________________' }); break;
    case 'quiz': case 'scramble': {
      const entries = buildGame(game.kind, items, random);
      rows(entries, (row, e) => row.append(el('span', `${e.number}. ${e.prompt}`, game.kind === 'scramble' ? 'jumble' : undefined), el('div', '__________________________________', 'answer-line')), game.kind === 'scramble' ? 'Unscramble every word. Each one uses all of its letters.' : 'Write one answer for each question.', { foot: 'Name / team: ____________________' });
      answers(entries); break;
    }
    case 'crossword': {
      const cw = crossword(items, random), clues = el('div', undefined, 'clue-columns');
      for (const across of [true, false]) { const col = el('div'), list = user(el('ul')); col.append(el('h3', across ? 'Across' : 'Down')); cw.words.filter(w => w.across === across).sort((a, b) => a.number - b.number).forEach(w => list.append(el('li', `${w.number}. ${w.clue}`))); col.append(list); if (list.children.length) clues.append(col); }
      const grid = crosswordGrid(cw); if (cw.words.length > 12 || cw.words.reduce((n, w) => n + w.clue.length + 6, 0) > 320) { clues.classList.add('dense'); grid.classList.add('dense'); }
      add('Use the clues to fill in the grid.', [grid, clues]);
      if (cfg.answers) add('Host copy · Keep separate from player sheets.', [crosswordGrid(cw, true)], { answer: true }); break;
    }
    case 'maze': {
      const all = Array.from({ length: count }, () => maze(Number(cfg.size), random));
      all.forEach(m => { const box = el('div', undefined, 'maze-box'); box.append(el('span', 'Start', 'maze-start'), mazeSvg(m), el('span', 'Finish', 'maze-finish')); add('Find the one path from start to finish.', [box]); });
      keyGrid(all, m => mazeSvg(m, true)); break;
    }
    case 'sudoku': {
      const size = Number(cfg.size), all = Array.from({ length: count }, () => sudoku(size, cfg.level, random));
      all.forEach(s => add(`Use the numbers 1–${size} once in every row, column and box.`, [sudokuTable(s)]));
      keyGrid(all, s => sudokuTable(s, true)); break;
    }
    case 'memory': cards(memoryPairs(items, random), (card, e) => { card.classList.add('memory'); const icon = /^(\p{Extended_Pictographic}\uFE0F?)\s*(.*)$/u.exec(e.text); if (icon) card.append(el('b', icon[1], 'pictogram')); card.append(el('span', icon ? icon[2] : e.text, sizeClass(e.text, [[16, 'm']]))); }, 12, 'Cut out the cards, mix them up and lay them face down.'); break;
    case 'flash': rows(flashcards(items), (row, e) => { row.classList.add('flash'); row.append(el('span', e.front, sizeClass(e.front, [[40, 'm'], [80, 's']])), el('span', e.back, sizeClass(e.back, [[40, 'm'], [80, 's']]))); }, 'Cut along the borders, then fold each card in the middle.', { perPage: 5 }); break;
    case 'story': {
      const { parts, blanks } = storyParts(cfg.items), list = user(el('ol', undefined, 'word-blanks'));
      blanks.forEach((b, i) => { const li = el('li'); li.append(el('span', `${i + 1}. ${b}`), el('i')); list.append(li); });
      add('Collect these words first. No peeking at the story!', [list]);
      const story = user(el('div', undefined, 'story-text' + (cfg.items.length > 1100 ? ' long' : '')));
      let p = el('p'); for (const part of parts) { if (part.blank) { const b = el('u', undefined, 'gap'); b.append(el('sub', String(part.blank))); p.append(b); } else part.text.split(/\n+/).forEach((t, i) => { if (i) { story.append(p); p = el('p'); } p.append(t); }); }
      story.append(p); add('Copy each word onto its numbered line, then read aloud.', [story]); break;
    }
  }
  return { pages, game };
}
export function setPageSize(paper) {
  let style = document.getElementById('page-size'); if (!style) { style = document.createElement('style'); style.id = 'page-size'; document.head.append(style); }
  style.textContent = `@page{size:${paper === 'letter' ? '8.5in 11in' : 'A4'};margin:0}`;
}
/** Opens the print dialog once every illustration on the sheets has loaded. */
export async function printSheets(container, paper) {
  setPageSize(paper);
  await Promise.race([Promise.allSettled([...container.querySelectorAll('img')].map(i => i.decode())), new Promise(r => setTimeout(r, 3000))]);
  window.print();
}
