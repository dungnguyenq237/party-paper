import test from 'node:test';
import assert from 'node:assert/strict';
import { sudoku, solveSudoku, sudokuBox, maze, crossword, memoryPairs, choices, truthDare, flashcards, storyParts, bingoLine } from '../assets/js/engines.js';
import { seeded } from '../assets/js/random.js';
import { buildGame } from '../assets/game-engine.js';
import { bingo, cleanItems, wordSearch } from '../core.js';
import { games } from '../assets/games.js';
import { allTemplates } from '../src/content/templates/index.mjs';
import { BANK, dailyPuzzle, dayNumber, streakAfter } from '../assets/js/daily.js';
import { planParty } from '../assets/js/plan.js';

const lines = text => text.split('\n').filter(Boolean);
/** Runs the same engine the sheet builder uses and returns how many things it made. */
function generate(game, { items, size, level }, random) {
  const list = lines(items);
  switch (game.kind) {
    case 'bingo': return bingo(cleanItems(items), 4, random).length;
    case 'search': return wordSearch(cleanItems(items), Number(size || game.size.value), random).words?.length ?? 1;
    case 'crossword': return crossword(list, random).words.length;
    case 'maze': return maze(Number(size), random).path.length;
    case 'sudoku': return sudoku(Number(size), level, random).clues;
    case 'memory': return memoryPairs(list, random).length;
    case 'choice': return choices(list).length;
    case 'truthdare': return truthDare(list).length;
    case 'flash': case 'duo': return (game.kind === 'flash' ? flashcards(list) : choices(list)).length;
    case 'story': return storyParts(items).blanks.length;
    default: return buildGame(game.kind, list, random).length;
  }
}
test('sudoku: one solution, valid boxes, solution matches the clues, every size and level', () => {
  for (const size of [4, 6, 9]) for (const level of ['easy', 'medium', 'tricky']) for (let s = 0; s < 4; s++) {
    const { puzzle, solution, clues } = sudoku(size, level, seeded(s * 31 + size)), [bh, bw] = sudokuBox(size), want = Array.from({ length: size }, (_, i) => i + 1).join();
    assert.equal(solveSudoku(puzzle, size, 2).count, 1); assert.equal(puzzle.filter(Boolean).length, clues);
    puzzle.forEach((v, i) => v && assert.equal(v, solution[i]));
    const group = pick => Array.from({ length: size }, (_, k) => solution.filter((_, i) => pick(Math.floor(i / size), i % size) === k).sort((a, b) => a - b).join());
    for (const g of [group(r => r), group((_, c) => c), group((r, c) => Math.floor(r / bh) * (size / bw) + Math.floor(c / bw))]) assert.ok(g.every(x => x === want));
  }
});
test('maze: every cell reachable, exactly one route, path is walkable', () => {
  for (const size of [6, 10, 16, 24]) {
    const { open, path } = maze(size, seeded(size)); let edges = 0;
    open.forEach((set, i) => set.forEach(j => { assert.ok(open[j].has(i)); edges++; }));
    assert.equal(edges / 2, size * size - 1); // connected with n-1 edges is a tree, so the route is unique
    assert.equal(path[0], 0); assert.equal(path.at(-1), size * size - 1); path.slice(1).forEach((c, i) => assert.ok(open[path[i]].has(c)));
  }
  assert.throws(() => maze(5)); assert.throws(() => maze(1e6));
});
test('crossword: every word is readable in the grid and no accidental words appear', () => {
  for (const source of [games.find(g => g.kind === 'crossword').items, ...allTemplates.filter(t => t.game === 'crossword').map(t => lines(t.items))]) for (let s = 0; s < 5; s++) {
    const { cells, words, width, height } = crossword(source, seeded(s)); assert.equal(words.length, source.length);
    for (const w of words) assert.equal([...w.answer].map((_, i) => cells[w.y + (w.across ? 0 : i)][w.x + (w.across ? i : 0)]).join(''), w.answer);
    const runs = []; for (let y = 0; y < height; y++) runs.push(...cells[y].map(c => c ?? ' ').join('').split(/ +/)); for (let x = 0; x < width; x++) runs.push(...cells.map(r => r[x] ?? ' ').join('').split(/ +/));
    assert.deepEqual(runs.filter(r => r.length > 1).sort(), words.map(w => w.answer).sort());
  }
  assert.throws(() => crossword(['AB | one', 'CD | two', 'EF | three']), /No shared letters/);
  assert.throws(() => crossword(['CAT | a', 'CAT | b', 'TAR | c']), /only once/);
});
test('parsers keep user text and reject malformed lines with the line number', () => {
  const pairs = memoryPairs(['a', 'b | c', '<i>x</i>'], seeded(1)); assert.equal(pairs.length, 6); assert.ok(pairs.some(p => p.text === '<i>x</i>'));
  assert.deepEqual(choices(['tea | coffee']), [{ a: 'tea', b: 'coffee' }]); assert.throws(() => choices(['ok | fine', 'nope']), /Line 2/);
  assert.equal(truthDare(['DARE | Hop'])[0].type, 'dare'); assert.throws(() => truthDare(['Hop']), /truth \| or dare/);
  assert.throws(() => flashcards(['a | b | c'])); assert.throws(() => storyParts('no blanks')); assert.throws(() => storyParts('x'.repeat(2401)));
  assert.deepEqual(storyParts('A [x] b [y] c [z].').blanks, ['x', 'y', 'z']);
});
test('bingo line covers rows, columns and both diagonals only', () => {
  const on = cells => Array.from({ length: 25 }, (_, i) => cells.includes(i));
  for (const line of [[0, 1, 2, 3, 4], [2, 7, 12, 17, 22], [0, 6, 12, 18, 24], [4, 8, 12, 16, 20]]) assert.ok(bingoLine(on(line)));
  assert.equal(bingoLine(on([0, 1, 2, 3, 5, 10])), null);
});
test('same seed, same game: shared links rebuild identical sheets', () => {
  assert.deepEqual(sudoku(9, 'easy', seeded(7)), sudoku(9, 'easy', seeded(7))); assert.notDeepEqual(sudoku(9, 'easy', seeded(7)).puzzle, sudoku(9, 'easy', seeded(8)).puzzle);
});
test('every game example and every template generates', () => {
  for (const g of games) assert.ok(generate(g, { items: g.items.join(g.kind === 'story' ? '\n\n' : '\n'), size: g.size?.value, level: g.levels?.value }, seeded(3)) >= 3, g.id);
  for (const t of allTemplates) { const g = games.find(x => x.id === t.game); assert.ok(generate(g, { items: t.items, size: t.options?.size ?? g.size?.value, level: t.options?.level ?? g.levels?.value }, seeded(5)) >= 3, t.id); }
});
test('daily: stable per date, valid for a full year, streaks count consecutive days', () => {
  const start = dayNumber(new Date(2026, 0, 1)); assert.equal(dayNumber(new Date(2026, 0, 1, 23, 59)), start);
  const byId = id => games.find(g => g.id === id), seen = new Set();
  for (let d = start; d < start + 366; d++) { const p = dailyPuzzle(d); assert.deepEqual(p, dailyPuzzle(d)); seen.add(p.game); assert.ok(generate(byId(p.game), { items: '', level: 'easy', ...p.config }, seeded(p.config.seed)) > 0, String(d)); }
  assert.equal(seen.size, 5); assert.ok(BANK.length >= 10);
  let s = streakAfter({}, 10); s = streakAfter(s, 11); assert.equal(s.streak, 2); assert.equal(streakAfter(s, 11).streak, 2); s = streakAfter(s, 14); assert.equal(s.streak, 1); assert.equal(s.best, 2);
});
test('planner respects age, group, time and materials', () => {
  const all = ['paper', 'pens', 'scissors', 'phone'];
  for (const age of [3, 5, 8, 12, 16]) for (const players of [1, 2, 8, 40]) for (const minutes of [15, 30, 60, 120]) for (const place of ['indoor', 'outdoor']) {
    const { schedule } = planParty({ age, players, minutes, place, occasion: 'birthday', materials: all }); let at = 0;
    for (const p of schedule) { assert.equal(p.start, at); at += p.minutes; assert.ok(p.game.age <= age); assert.ok(players >= p.game.players[0]); }
    assert.ok(at <= minutes); assert.equal(new Set(schedule.map(p => p.game.id)).size, schedule.length);
  }
  assert.ok(planParty({ age: 8, players: 6, minutes: 60, place: 'indoor', occasion: '', materials: all }).schedule.length >= 3);
  for (const p of planParty({ age: 12, players: 6, minutes: 60, place: 'indoor', occasion: '', materials: [] }).schedule) assert.notEqual(p.game.kind, 'maze');
});

test('portrait crosswords are never wider than tall and keep every word readable', () => {
  for (const t of allTemplates.filter(t => t.game === 'crossword')) for (let seed = 1; seed <= 15; seed++) {
    const cw = crossword(lines(t.items), seeded(seed), { portrait: true }); assert.ok(cw.width <= cw.height);
    for (const w of cw.words) assert.equal([...w.answer].map((_, i) => cw.cells[w.y + (w.across ? 0 : i)][w.x + (w.across ? i : 0)]).join(''), w.answer);
  }
});
