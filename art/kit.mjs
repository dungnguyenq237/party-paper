// Paper-cutout drawing kit. One light (upper left), three tones per sheet of paper,
// a plum edge and a hard offset shadow. Every Party Paper Friend is built from these parts.
export const PLUM = '#3b2448';
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, t) => '#' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const dark = (c, t = .2) => mix(c, '#4a2350', t);
export const light = (c, t = .35) => mix(c, '#fffaf0', t);
const n = v => +v.toFixed(1);

export const ell = (x, y, rx, ry = rx) => `M${n(x - rx)} ${n(y)}a${n(rx)} ${n(ry)} 0 1 1 ${n(rx * 2)} 0a${n(rx)} ${n(ry)} 0 1 1 ${n(-rx * 2)} 0z`;
/** Rounded polygon: every corner is softened by radius r. */
export function poly(points, r = 8) {
  const m = points.length; let d = '';
  for (let i = 0; i < m; i++) {
    const p = points[i], a = points[(i + m - 1) % m], b = points[(i + 1) % m];
    const cut = q => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), k = Math.min(r, l / 2) / l; return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k]; };
    const s = cut(a), e = cut(b);
    d += `${i ? 'L' : 'M'}${n(s[0])} ${n(s[1])}Q${n(p[0])} ${n(p[1])} ${n(e[0])} ${n(e[1])}`;
  }
  return d + 'z';
}
export const rect = (x, y, w, h, r = 6) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
export function star(x, y, r, k = .5, m = 5, turn = -90, soft = r * .16) {
  return poly(Array.from({ length: m * 2 }, (_, i) => { const a = (turn + i * 180 / m) * Math.PI / 180, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), soft);
}

/** A drawing surface. mode "line" produces the print-friendly colouring version. */
export class Paper {
  constructor(prefix, mode = 'colour') { this.prefix = prefix; this.line = mode === 'line'; this.count = 0; this.out = []; this.edge = this.line ? '#1f1f1f' : PLUM; }
  raw(s) { this.out.push(s); return this; }
  group(transform, draw) { this.raw(`<g transform="${transform}">`); draw(); return this.raw('</g>'); }
  /** One cut sheet: shadow, shaded base, lit face, outline. */
  cut(d, fill, { w = 5, shadow = 0, shade = 7, edge = this.edge } = {}) {
    if (this.line) return this.raw(`<path d="${d}" fill="#fff" stroke="${this.edge}" stroke-width="${w}" stroke-linejoin="round"/>`);
    if (shadow) this.raw(`<path d="${d}" transform="translate(${shadow} ${shadow * 1.3})" fill="${PLUM}" opacity=".16"/>`);
    if (shade) {
      const id = `${this.prefix}${++this.count}`;
      this.raw(`<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${dark(fill)}"/><g clip-path="url(#${id})"><path d="${d}" fill="${fill}" transform="translate(${-shade} ${-shade * 1.1})"/></g>`);
    } else this.raw(`<path d="${d}" fill="${fill}"/>`);
    return this.raw(`<path d="${d}" fill="none" stroke="${edge}" stroke-width="${w}" stroke-linejoin="round"/>`);
  }
  /** Flat marking without an outline. In line art it becomes a thin contour. */
  mark(d, fill, w = 2.5) { return this.raw(this.line ? `<path d="${d}" fill="#fff" stroke="${this.edge}" stroke-width="${w}"/>` : `<path d="${d}" fill="${fill}"/>`); }
  solid(d, fill = this.edge) { return this.raw(`<path d="${d}" fill="${this.line ? this.edge : fill}"/>`); }
  stroke(d, w = 5, colour = this.edge) { return this.raw(`<path d="${d}" fill="none" stroke="${this.line ? this.edge : colour}" stroke-width="${this.line ? Math.min(w, 5) : w}" stroke-linecap="round" stroke-linejoin="round"/>`); }
  /** A jointed limb: outline stroke, body stroke, lit stroke. */
  limb(d, w, fill) {
    const s = (c, k, t = '') => this.raw(`<path d="${d}" fill="none" stroke="${c}" stroke-width="${k}" stroke-linecap="round" stroke-linejoin="round"${t}/>`);
    s(this.edge, w + 10);
    if (this.line) return s('#fff', w);
    s(dark(fill), w); return s(fill, w * .72, ' transform="translate(-2.5 -3)"');
  }
  svg(w, h, view = `0 0 ${w} ${h}`) { return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${view}">${this.out.join('')}</svg>\n`; }
}
