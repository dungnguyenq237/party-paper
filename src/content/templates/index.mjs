import { games } from '../../../assets/games.js';
const split = { trivia: '\n', 'music-guessing': '\n', 'would-you-rather': '\n', 'never-have-i-ever': '\n', 'this-or-that': '\n', 'truth-or-dare': '\n', crossword: '\n', 'memory-match': '\n', flashcards: '\n' };
export const templates = {};
for (const g of games) {
  const list = (await import(`./${g.id}.mjs`)).default;
  templates[g.id] = list.map(t => {
    const items = g.kind === 'story' ? t.i : t.i.split(split[g.id] ?? ';').map(s => s.trim()).filter(Boolean).join('\n');
    return { game: g.id, slug: t.s, id: t.s, path: `templates/${g.page.replace('.html', '')}/${t.s}.html`, title: t.t, heading: t.h, desc: t.d, items, options: t.o ?? {}, age: t.a, players: t.p, time: t.m, tags: t.g, intro: t.w, setup: t.u, variations: t.v, faq: t.q ?? [] };
  });
}
export const allTemplates = Object.values(templates).flat();
