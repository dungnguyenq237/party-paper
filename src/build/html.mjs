// Tiny, dependency-free helpers: escaping, front matter and the Markdown subset the content uses.
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Marks English editorial copy so the interface translator leaves it alone. */
export const EN = 'lang="en" dir="ltr" data-user-content';
export function frontMatter(text) {
  const at = text.indexOf('\n---\n'); if (at < 0) throw new Error('Missing front matter'); const meta = {}, lines = text.slice(0, at).split('\n'); let list = null;
  for (const line of lines) { const m = /^([a-z0-9]+):\s*(.*)$/.exec(line); if (m && !(list && line.includes('|'))) { if (m[2]) { meta[m[1]] = m[2]; list = null; } else list = meta[m[1]] = []; } else if (list && line.trim()) list.push(line.trim()); }
  return { meta, body: text.slice(at + 5).trim() };
}
export function inline(text, root = './') {
  return esc(text)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => /^https?:/.test(href) ? `<a href="${href}" rel="noopener">${label}</a>` : `<a href="${root}${href}">${label}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
}
export function markdown(source, root = './', { level = 2 } = {}) {
  const out = [], toc = [], lines = source.split('\n'); let i = 0;
  const take = test => { const got = []; while (i < lines.length && test(lines[i])) got.push(lines[i++]); return got; };
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    const h = /^(#{2,3})\s+(.*)$/.exec(line);
    if (h) { const depth = h[1].length - 2 + level, id = slugify(h[2]); if (h[1].length === 2) toc.push({ id, text: h[2] }); out.push(`<h${depth} id="${id}">${inline(h[2], root)}</h${depth}>`); i++; continue; }
    if (line.startsWith('|')) {
      const rows = take(l => l.startsWith('|')).map(l => l.trim().replace(/^\||\|$/g, '').split('|').map(c => c.trim())); const [head, ...body] = rows;
      out.push(`<div class="table-wrap" tabindex="0" role="region" aria-label="${esc(head.join(', '))}"><table><thead><tr>${head.map(c => `<th scope="col">${inline(c, root)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c, root)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`); continue;
    }
    if (/^- /.test(line)) { out.push(`<ul>${take(l => /^- /.test(l)).map(l => `<li>${inline(l.slice(2), root)}</li>`).join('')}</ul>`); continue; }
    if (/^\d+\. /.test(line)) { const items = take(l => /^\d+\. /.test(l)), start = parseInt(items[0]); out.push(`<ol${start > 1 ? ` start="${start}"` : ''}>${items.map(l => `<li>${inline(l.replace(/^\d+\.\s+/, ''), root)}</li>`).join('')}</ol>`); continue; }
    if (line.startsWith('> ')) { out.push(`<blockquote><p>${inline(take(l => l.startsWith('>')).map(l => l.replace(/^>\s?/, '')).join(' '), root)}</p></blockquote>`); continue; }
    out.push(`<p>${inline(take(l => l.trim() && !/^(#|- |> |\||\d+\. )/.test(l)).join(' '), root)}</p>`);
  }
  return { html: out.join('\n'), toc };
}
/** Splits "## FAQ / ### Question / answer" out of a body. */
export function splitFaq(body) {
  const at = body.indexOf('## FAQ'); if (at < 0) return { body, faq: [] };
  return { body: body.slice(0, at).trim(), faq: body.slice(at + 6).split(/^### /m).slice(1).map(q => { const n = q.indexOf('\n'); return [q.slice(0, n).trim(), q.slice(n).trim()]; }) };
}
export const plain = s => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*+/g, '');
