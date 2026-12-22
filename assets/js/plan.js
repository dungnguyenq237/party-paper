// Scores the registry against the host's answers and packs a schedule into the time given. No DOM, so it is unit tested directly.
import { games } from '../games.js';
const LIVELY = ['active', 'creative'];
/** Pure and deterministic so it can be tested without a page. */
export function planParty({ age, players, minutes, place, occasion, materials }, list = games) {
  const fits = list.map(g => {
    if (g.age > age || players < g.players[0] || g.time[0] > minutes) return null;
    if (g.setting === 'indoor' && place === 'outdoor' && g.type !== 'puzzle') return null;
    if (!materials.includes('paper') && g.online === false) return null;
    if (['drawing'].includes(g.id) && !materials.includes('pens')) return null;
    if (['memory-match', 'flashcards'].includes(g.id) && !materials.includes('scissors') && !materials.includes('phone')) return null;
    if (!materials.includes('paper') && !materials.includes('phone') && !['charades', 'would-you-rather', 'this-or-that', 'truth-or-dare', 'never-have-i-ever', 'conversation'].includes(g.id)) return null;
    let score = occasion && g.occasions.includes(occasion) ? 6 : 0;
    score += players > g.players[1] ? -4 : 2; score += place === 'outdoor' && g.setting === 'any' ? 2 : 0; score += players >= 5 && LIVELY.includes(g.type) ? 3 : 0; score += players <= 2 && g.type === 'puzzle' ? 3 : 0; score += age - g.age <= 4 ? 1 : 0; score -= players > 6 && g.players[0] === 1 && g.type === 'puzzle' ? 2 : 0;
    return { game: g, score };
  }).filter(Boolean).sort((a, b) => b.score - a.score || a.game.id.localeCompare(b.game.id));
  const plan = []; let left = minutes; const kinds = new Map();
  while (left >= 5) {
    const next = fits.filter(f => !plan.some(p => p.game === f.game) && f.game.time[0] <= left).map(f => ({ ...f, value: f.score - (kinds.get(f.game.type) ?? 0) * 4 })).sort((a, b) => b.value - a.value)[0];
    if (!next || plan.length >= 6) break;
    const length = Math.min(left, Math.max(next.game.time[0], Math.min(next.game.time[1], Math.round(minutes / 3 / 5) * 5))); plan.push({ game: next.game, minutes: length }); kinds.set(next.game.type, (kinds.get(next.game.type) ?? 0) + 1); left -= length;
  }
  // Quiet arrival game first, liveliest in the middle, talk or cards last.
  const order = { puzzle: 0, quiz: 1, creative: 2, active: 3, cards: 4 }; plan.sort((a, b) => order[a.game.type] - order[b.game.type]);
  let at = 0; return { schedule: plan.map(p => { const start = at; at += p.minutes; return { ...p, start }; }), alternatives: fits.map(f => f.game).filter(g => !plan.some(p => p.game === g)).slice(0, 4) };
}
