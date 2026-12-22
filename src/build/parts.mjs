// Reusable page parts: cards, facts, the workspace, FAQ.
import { games, gameById } from '../../assets/games.js';
import { EN, esc, inline, plain } from './html.mjs';
import { icon } from './layout.mjs';
const range = ([a, b]) => a === b ? String(a) : `${a}–${b}`;
export const LEVEL = { easy: 'Easy', medium: 'Medium', tricky: 'Tricky' };
export const TYPES = { cards: 'Card games', puzzle: 'Puzzles', active: 'Active games', creative: 'Creative games', quiz: 'Quizzes' };
export const avatar = (friend, size = 56) => `<img src="{root}assets/characters/${friend}/${friend}-avatar.svg" alt="" width="${size}" height="${size}" loading="lazy">`;
export const friendImg = (friend, pose, { attrs = '', w = 240, eager = false } = {}) => `<img src="{root}assets/characters/${friend}/${friend}-${pose}.svg" alt="" width="${w}" height="${Math.round(w * 1.3)}"${eager ? '' : ' loading="lazy"'} ${attrs}>`;
export const favorite = (path, title, friend, cls = '') => `<button class="favorite ${cls}" type="button" data-favorite="${path}" data-title="${esc(title)}" data-friend="${friend}" aria-pressed="false" aria-label="Favorite">${icon.heart}</button>`;
export const facts = ({ age, players, time }) => `<ul class="facts"><li>Ages ${age}+</li><li>${players[1] === 1 ? '1 player' : `${range(players)} players`}</li><li>${range(time)} minutes</li></ul>`;

export function gameCard(g, { tag = 'h3' } = {}) {
  const online = g.online !== false;
  return `<li class="game-card" data-card data-age="${g.age}" data-min="${g.players[0]}" data-max="${g.players[1]}" data-short="${g.time[0]}" data-occasions="${g.occasions.join(' ')}" data-type="${g.type}" data-level="${g.level}" data-format="${g.printable === false ? '' : 'print '}${online ? 'online' : ''}" data-words="${esc(`${g.name} ${g.desc} ${g.words ?? ''}`)}">
<div class="card-art tint-${g.friend}">${friendImg(g.friend, 'primary', { w: 150 })}</div>${favorite(g.page, g.name, g.friend)}
<${tag}><a href="{root}${g.page}">${g.name}</a></${tag}><p>${g.desc}</p>${facts(g)}<p class="tags"><span>${LEVEL[g.level]}</span>${g.printable === false ? '' : '<span>Printable</span>'}${online ? '<span>Online</span>' : ''}</p></li>`;
}
export function templateCard(t, { note = '', tag = 'h3' } = {}) {
  const g = gameById(t.game);
  return `<li class="template-card"><a class="template-sheet" href="{root}${t.path}" tabindex="-1" aria-hidden="true"><img src="{root}assets/previews/${t.game}-${t.slug}.jpg" alt="" width="300" height="424" loading="lazy"></a><div><p class="kicker">${g.name}</p><${tag} ${EN}><a href="{root}${t.path}">${esc(t.title)}</a></${tag}>${note ? `<p ${EN}>${inline(note, '{root}')}</p>` : facts(t)}</div></li>`;
}
export const guideCard = (g, { big = false } = {}) => `<li class="guide-card${big ? ' big' : ''}"><img src="{root}assets/illustrations/${g.slug}.svg" alt="" width="1200" height="630" loading="lazy"><h3 ${EN}><a href="{root}guides/${g.slug}.html">${esc(g.h1)}</a></h3>${big ? `<p ${EN}>${inline(g.intro, '{root}')}</p>` : ''}</li>`;
export const packCard = (p, tag = 'h3') => `<li class="pack-card"><img src="{root}assets/illustrations/pack-${p.slug}.svg" alt="" width="1200" height="630" loading="lazy"><${tag} ${EN}><a href="{root}packs/${p.slug}.html">${esc(p.title)}</a></${tag}><p>${p.g.length} activities</p></li>`;
export const faqHtml = (faq, { english = true } = {}) => faq.length ? `<section class="faq" aria-labelledby="faq"><h2 id="faq">Common questions</h2>${faq.map(([q, a]) => `<details${english ? ' ' + EN : ''}><summary>${esc(q)}</summary><div>${a.split(/\n\n/).map(p => `<p>${inline(p, '{root}')}</p>`).join('')}</div></details>`).join('')}</section>` : '';
export const faqSchema = faq => ({ '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain(a) } })) });
export const searchBox = id => `<form class="search" data-search role="search" action="{root}games.html"><label class="visually-hidden" for="${id}">Search games and templates</label>${icon.search}<input id="${id}" name="q" type="search" placeholder="Search games and templates" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="${id}-list" aria-autocomplete="list" maxlength="80"><button class="button" type="submit">Search</button><ul id="${id}-list" role="listbox" aria-label="Suggestions" hidden></ul><span class="visually-hidden" role="status"></span></form>`;
export const notice = '<p class="english-note">This article is available in English only.</p>';

const LOOKS = [['classic', 'Classic'], ['illustrated', 'Illustrated'], ['minimal', 'Minimal'], ['vintage', 'Vintage'], ['cute', 'Cute'], ['seasonal', 'Seasonal'], ['coloring', 'Coloring page']];
const check = (id, label, on) => `<label class="check"><input id="${id}" type="checkbox"${on ? ' checked' : ''}><span>${label}</span></label>`;
const select = (id, label, options = '', labelId = '') => `<div id="${id}-wrap" class="field"><label for="${id}"${labelId ? ` id="${labelId}"` : ''}>${label}</label><select id="${id}">${options}</select></div>`;
export const previewPane = ({ share = true, favorite: fav = '' } = {}) => `<section class="stage" aria-label="Preview"><div class="stage-bar"><h2 id="preview-label">Preview</h2><button id="zoom" class="icon-button" type="button" aria-pressed="false">Zoom</button><div class="pager"><button id="previous" type="button" aria-label="Previous printable" disabled>←</button><span id="page-number">— / —</span><button id="next" type="button" aria-label="Next printable" disabled>→</button></div></div>
<div class="sheet-frame"><div id="celebration" aria-hidden="true"></div><div id="preview" tabindex="0" role="region" aria-label="Printable preview"></div></div>
<div class="stage-actions"><button id="print" class="button" type="button" disabled>Print / Save PDF</button>${share ? '<button id="share" class="button quiet" type="button" disabled>Share</button><a id="play-online" class="button quiet" href="{root}play.html">Play online</a>' : ''}${fav}</div><p class="print-tip">In the print window, choose a printer or “Save as PDF”.</p></section>`;

export function workspace(game, { template = null, path = '', title = game.name } = {}) {
  const fixed = path !== 'create.html', count = game.count ?? { label: 'How many puzzles?', value: 1, max: 8 };
  return `<section id="workspace" class="workspace" data-game="${fixed ? game.id : ''}" data-view="edit" aria-label="Workspace">
${template ? `<script type="application/json" id="workspace-data">${JSON.stringify({ game: template.game, template: template.id, title: template.title, items: template.items, options: template.options }).replaceAll('<', '\\u003c')}</script>` : ''}
<div class="view-switch" role="group" aria-label="View"><button type="button" data-view-button="edit" aria-pressed="true">Edit</button><button type="button" data-view-button="preview" aria-pressed="false">Preview</button></div>
<div class="editor"><div class="editor-head">${friendImg(game.friend, 'primary', { w: 92, eager: true, attrs: `data-workspace-friend data-friend="${game.friend}"` })}<div class="field"><label for="mode">Game</label><select id="mode">${games.map(g => `<option value="${g.id}"${g.id === game.id ? ' selected' : ''}>${g.name}</option>`).join('')}</select></div></div>
${select('template', 'Template', '<option value="">Example set</option>')}
<div class="field"><label for="title">Title</label><input id="title" type="text" maxlength="70" autocomplete="off"></div>
<div id="items-wrap" class="field"><label for="items" id="items-label">${game.label || 'Your words'}</label><textarea id="items" rows="9" spellcheck="true" aria-describedby="hint status"></textarea></div><p id="hint" class="hint">${game.format}</p>
<div class="field-row"><div id="count-wrap" class="field"><label for="count" id="count-label">${count.label}</label><input id="count" type="number" inputmode="numeric" min="1" max="${count.max}" value="${count.value}"></div>${select('size', 'Size', '', 'size-label')}${select('level', 'Difficulty')}</div>
<details class="print-options"><summary>Design and paper</summary><div class="field-row">${select('look', 'Design', LOOKS.map(([v, l]) => `<option value="${v}">${l}</option>`).join(''))}${select('paper', 'Paper', '<option value="a4">A4</option><option value="letter">US Letter</option>')}</div>${check('ink', 'Save ink')}${check('friend', 'Show the character', true)}<div id="answers-wrap">${check('answers', 'Include answer key', true)}</div></details>
<p id="status" class="status" role="status"></p><div class="editor-actions"><button id="generate" class="button" type="button">Generate</button><button id="sample" class="text-button" type="button">Reset</button></div><noscript><p class="status error">Enable JavaScript to use this tool. Your input is processed on your device.</p></noscript></div>
${previewPane({ favorite: favorite(path || game.page, title, game.friend, 'labelled') })}
<dialog id="share-dialog" aria-labelledby="share-title"><h2 id="share-title">Share this game</h2><p>The link contains your whole game. Anyone with it can see your words.</p><div class="field"><label for="share-link">Link</label><input id="share-link" type="text" readonly></div><div id="share-qr" class="qr"></div><p id="share-long" hidden>This game is too long for a QR code. Use the link.</p><p id="share-status" role="status"></p><div class="dialog-actions"><button id="share-copy" class="button" type="button">Copy link</button><button id="share-native" class="button quiet" type="button" hidden>Send</button><button class="text-button" type="button" data-close>Close</button></div></dialog>
</section>`;
}
