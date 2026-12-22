// Logic for the newer games. Pure functions: no DOM, bounded loops, errors that say what to change.
import { shuffle } from './random.js';

const clean = input => [...new Set(input.map(s => s.trim()).filter(Boolean))];

/* ---------- Sudoku ---------- */
export const sudokuBox = size => ({ 4: [2, 2], 6: [2, 3], 9: [3, 3] })[size];
function sudokuPeers(size) {
  const [br, bc] = sudokuBox(size);
  return Array.from({ length: size * size }, (_, i) => {
    const r = Math.floor(i / size), c = i % size, set = new Set();
    for (let k = 0; k < size; k++) { set.add(r * size + k); set.add(k * size + c); }
    const r0 = r - r % br, c0 = c - c % bc;
    for (let y = 0; y < br; y++) for (let x = 0; x < bc; x++) set.add((r0 + y) * size + c0 + x);
    set.delete(i); return [...set];
  });
}
/** Counts solutions up to `limit`, always branching on the most constrained cell. */
export function solveSudoku(grid, size = 9, limit = 2, random) {
  const peers = sudokuPeers(size), cells = [...grid]; let first = null, count = 0;
  for (let i = 0; i < cells.length; i++) if (cells[i] && peers[i].some(p => cells[p] === cells[i])) return { count: 0, solution: null };
  (function step() {
    let best = -1, options = null;
    for (let i = 0; i < cells.length; i++) if (!cells[i]) {
      const used = new Set(peers[i].map(p => cells[p])), free = [];
      for (let v = 1; v <= size; v++) if (!used.has(v)) free.push(v);
      if (!options || free.length < options.length) { best = i; options = free; if (free.length < 2) break; }
    }
    if (best < 0) { count++; first ??= [...cells]; return; }
    for (const v of random ? shuffle(options, random) : options) { cells[best] = v; step(); cells[best] = 0; if (count >= limit) return; }
  })();
  return { count, solution: first };
}
const CLUES = { 4: { easy: 9, medium: 7, tricky: 5 }, 6: { easy: 22, medium: 17, tricky: 13 }, 9: { easy: 42, medium: 34, tricky: 28 } };
export function sudoku(size = 9, level = 'easy', random = Math.random) {
  if (!CLUES[size]) throw new Error('Choose a 4 × 4, 6 × 6 or 9 × 9 grid.');
  const solution = solveSudoku(Array(size * size).fill(0), size, 1, random).solution;
  const puzzle = [...solution]; let clues = puzzle.length;
  for (const i of shuffle(puzzle.map((_, i) => i), random)) {
    if (clues <= CLUES[size][level]) break;
    const keep = puzzle[i]; puzzle[i] = 0;
    if (solveSudoku(puzzle, size, 2).count === 1) clues--; else puzzle[i] = keep;
  }
  return { size, puzzle, solution, clues };
}

/* ---------- Maze ---------- */
/** Perfect maze: every cell is reachable and exactly one path joins entrance and exit. */
export function maze(size = 15, random = Math.random) {
  if (!Number.isInteger(size) || size < 6 || size > 40) throw new Error('Choose a number between 6 and 40.');
  const n = size * size, open = Array.from({ length: n }, () => new Set()), seen = new Uint8Array(n), stack = [0]; seen[0] = 1;
  const around = i => { const r = Math.floor(i / size), c = i % size, out = []; if (r) out.push(i - size); if (c < size - 1) out.push(i + 1); if (r < size - 1) out.push(i + size); if (c) out.push(i - 1); return out; };
  while (stack.length) {
    const i = stack.at(-1), next = around(i).filter(j => !seen[j]);
    if (!next.length) { stack.pop(); continue; }
    const j = next[Math.floor(random() * next.length)]; open[i].add(j); open[j].add(i); seen[j] = 1; stack.push(j);
  }
  const from = new Int32Array(n).fill(-1), queue = [0]; from[0] = 0;
  for (let q = 0; q < queue.length; q++) for (const j of open[queue[q]]) if (from[j] < 0) { from[j] = queue[q]; queue.push(j); }
  const path = [n - 1]; while (path[0] !== 0) path.unshift(from[path[0]]);
  return { size, open, path };
}

/* ---------- Crossword ---------- */
export function crosswordEntries(input) {
  const lines = clean(input);
  if (lines.length < 3 || lines.length > 18) throw new Error('Use between 3 and 18 entries.');
  const entries = lines.map((line, i) => {
    const at = line.indexOf('|'), answer = line.slice(0, at < 0 ? 0 : at).toUpperCase().replace(/[\s-]/g, ''), clue = line.slice(at + 1).trim();
    if (at < 0 || !clue) throw new Error(`Line ${i + 1} needs two parts with | between them.`);
    if (!/^[A-Z]{2,14}$/.test(answer)) throw new Error(`Line ${i + 1}: use one word of 2–14 English letters.`);
    if (clue.length > 120) throw new Error('Keep each entry within 120 characters.');
    return { answer, clue };
  });
  if (new Set(entries.map(e => e.answer)).size !== entries.length) throw new Error('Use each crossword word only once.');
  return entries;
}
/** `portrait` turns a wide layout on its side (across becomes down) so squares stay large on phones. */
export function crossword(input, random = Math.random, { portrait = false } = {}) {
  const entries = crosswordEntries(input); let best = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const order = attempt === 0 ? [...entries].sort((a, b) => b.answer.length - a.answer.length) : shuffle(entries, random).sort((a, b) => b.answer.length - a.answer.length + (random() - .5) * 4);
    const grid = new Map(), placed = [], at = (x, y) => grid.get(x + ',' + y);
    const fits = (word, x, y, dx, dy) => {
      if (at(x - dx, y - dy) || at(x + dx * word.length, y + dy * word.length)) return 0;
      let crossings = 0;
      for (let i = 0; i < word.length; i++) {
        const cx = x + dx * i, cy = y + dy * i, here = at(cx, cy);
        if (here) { if (here !== word[i]) return 0; crossings++; }
        else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return 0;
      }
      return crossings;
    };
    const put = (entry, x, y, dx) => { const dy = 1 - dx; [...entry.answer].forEach((l, i) => grid.set(`${x + dx * i},${y + dy * i}`, l)); placed.push({ ...entry, x, y, across: !!dx }); };
    put(order[0], 0, 0, 1);
    let waiting = order.slice(1);
    for (let pass = 0; pass < 4 && waiting.length; pass++) waiting = waiting.filter(entry => {
      const spots = [];
      for (const [key, letter] of grid) for (let i = 0; i < entry.answer.length; i++) if (entry.answer[i] === letter) {
        const [gx, gy] = key.split(',').map(Number);
        for (const dx of [1, 0]) { const x = gx - dx * i, y = gy - (1 - dx) * i, n = fits(entry.answer, x, y, dx, 1 - dx); if (n) spots.push({ x, y, dx, score: n * 10 - Math.abs(x) - Math.abs(y) + random() }); }
      }
      if (!spots.length) return true;
      const s = spots.reduce((a, b) => b.score > a.score ? b : a); put(entry, s.x, s.y, s.dx); return false;
    });
    const xs = [], ys = []; for (const key of grid.keys()) { const [x, y] = key.split(',').map(Number); xs.push(x); ys.push(y); }
    const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 + 1, h = Math.max(...ys) - y0 + 1;
    const score = waiting.length * 1000 + Math.max(w, h) * 3 + w * h / 40;
    if (!best || score < best.score) best = { score, grid, placed, waiting, x0, y0, w, h };
    if (!waiting.length && Math.max(w, h) <= 15 && attempt > 8) break;
  }
  if (best.waiting.length) throw new Error(`No shared letters found for: ${best.waiting.map(e => e.answer).join(', ')}. Change or remove those words.`);
  if (Math.max(best.w, best.h) > 24) throw new Error('This crossword is too wide to print. Use fewer or shorter words.');
  if (portrait && best.w > best.h) best = { ...best, w: best.h, h: best.w, x0: best.y0, y0: best.x0, grid: new Map([...best.grid].map(([key, letter]) => [key.split(',').reverse().join(','), letter])), placed: best.placed.map(p => ({ ...p, x: p.y, y: p.x, across: !p.across })) };
  const cells = Array.from({ length: best.h }, (_, y) => Array.from({ length: best.w }, (_, x) => best.grid.get(`${x + best.x0},${y + best.y0}`) ?? null));
  const words = best.placed.map(p => ({ ...p, x: p.x - best.x0, y: p.y - best.y0 })).sort((a, b) => a.y - b.y || a.x - b.x);
  const numbers = new Map(); for (const w of words) { const key = w.x + ',' + w.y; if (!numbers.has(key)) numbers.set(key, numbers.size + 1); w.number = numbers.get(key); }
  return { width: best.w, height: best.h, cells, words, numbers };
}

/* ---------- Pairs, choices, prompts, stories ---------- */
export function memoryPairs(input, random = Math.random) {
  const lines = clean(input);
  if (lines.length < 3 || lines.length > 24) throw new Error('Use between 3 and 24 entries.');
  const cards = lines.flatMap((line, pair) => {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length > 2 || parts.some(s => !s)) throw new Error(`Line ${pair + 1}: use one word, or word | match.`);
    if (parts.some(s => s.length > 40)) throw new Error('Keep each entry within 40 characters.');
    return [{ pair, text: parts[0] }, { pair, text: parts[1] ?? parts[0] }];
  });
  return shuffle(cards, random);
}
export function choices(input) {
  const lines = clean(input);
  if (!lines.length || lines.length > 48) throw new Error('Use between 1 and 48 entries.');
  return lines.map((line, i) => {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length !== 2 || parts.some(s => !s)) throw new Error(`Line ${i + 1} needs two parts with | between them.`);
    if (parts.some(s => s.length > 90)) throw new Error('Keep each entry within 90 characters.');
    return { a: parts[0], b: parts[1] };
  });
}
export function truthDare(input) {
  const lines = clean(input);
  if (!lines.length || lines.length > 48) throw new Error('Use between 1 and 48 entries.');
  return lines.map((line, i) => {
    const m = /^(truth|dare)\s*\|\s*(.+)$/i.exec(line);
    if (!m) throw new Error(`Line ${i + 1}: start with truth | or dare |.`);
    if (m[2].length > 180) throw new Error('Keep each entry within 180 characters.');
    return { type: m[1].toLowerCase(), prompt: m[2] };
  });
}
export function flashcards(input) {
  const lines = clean(input);
  if (!lines.length || lines.length > 60) throw new Error('Use between 1 and 60 entries.');
  return lines.map((line, i) => {
    const parts = line.split('|').map(s => s.trim());
    if (parts.length !== 2 || parts.some(s => !s)) throw new Error(`Line ${i + 1} needs two parts with | between them.`);
    if (parts.some(s => s.length > 120)) throw new Error('Keep each entry within 120 characters.');
    return { front: parts[0], back: parts[1] };
  });
}
/** Splits "The [adjective] cat" into text and numbered blanks. */
export function storyParts(text) {
  const story = text.trim();
  if (story.length > 2400) throw new Error('Keep the story within 2,400 characters.');
  const parts = [], blanks = []; let last = 0;
  for (const m of story.matchAll(/\[([^[\]\n]{1,40})\]/g)) {
    if (m.index > last) parts.push({ text: story.slice(last, m.index) });
    blanks.push(m[1].trim()); parts.push({ blank: blanks.length, label: m[1].trim() }); last = m.index + m[0].length;
  }
  if (last < story.length) parts.push({ text: story.slice(last) });
  if (blanks.length < 3 || blanks.length > 24) throw new Error('Put between 3 and 24 blanks in square brackets, such as [animal].');
  return { parts, blanks };
}
/** Five in a row on a marked 5 × 5 card. */
export function bingoLine(marked) {
  const on = i => marked[i], five = [0, 1, 2, 3, 4], lines = [];
  for (const r of five) { lines.push(five.map(c => r * 5 + c)); lines.push(five.map(c => c * 5 + r)); }
  lines.push(five.map(i => i * 6), five.map(i => i * 4 + 4));
  return lines.find(line => line.every(on)) ?? null;
}
