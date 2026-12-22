// Local QR Code encoder (ISO/IEC 18004): byte mode, error correction L, versions 1–40.
// Returns a square matrix of booleans, or null when the text is too long to scan comfortably.
const ECC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30];
const BLOCKS = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25];
const EXP = [], LOG = []; for (let i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x = x << 1 ^ (x > 127 ? 0x11d : 0); }
const mul = (a, b) => a && b ? EXP[(LOG[a] + LOG[b]) % 255] : 0;
const modules = v => { let r = (16 * v + 128) * v + 64; if (v > 1) { const n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v > 6) r -= 36; } return r; };
const capacity = v => Math.floor(modules(v) / 8) - ECC[v] * BLOCKS[v];
const aligns = v => { if (v === 1) return []; const n = Math.floor(v / 7) + 2, step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2, out = [6]; for (let p = v * 4 + 10; out.length < n; p -= step) out.splice(1, 0, p); return out; };
function remainder(data, degree) {
  let gen = [1]; for (let i = 0; i < degree; i++) { const next = Array(gen.length + 1).fill(0); gen.forEach((c, j) => { next[j] ^= c; next[j + 1] ^= mul(c, EXP[i]); }); gen = next; }
  const rem = Array(degree).fill(0);
  for (const b of data) { const f = b ^ rem.shift(); rem.push(0); for (let i = 0; i < degree; i++) rem[i] ^= mul(gen[i + 1], f); }
  return rem;
}
export function qrMatrix(text, maxVersion = 25) {
  const data = new TextEncoder().encode(text); let v = 1;
  while (v <= maxVersion && capacity(v) * 8 < 4 + (v < 10 ? 8 : 16) + data.length * 8) v++;
  if (v > maxVersion) return null;
  const bits = [], push = (value, n) => { for (let i = n - 1; i >= 0; i--) bits.push(value >>> i & 1); };
  push(4, 4); push(data.length, v < 10 ? 8 : 16); for (const b of data) push(b, 8);
  const cap = capacity(v) * 8; push(0, Math.min(4, cap - bits.length)); push(0, (8 - bits.length % 8) % 8);
  for (let pad = 0xec; bits.length < cap; pad ^= 0xec ^ 0x11) push(pad, 8);
  const words = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(''), 2));
  const n = BLOCKS[v], e = ECC[v], raw = Math.floor(modules(v) / 8), short = n - raw % n, len = Math.floor(raw / n), blocks = [];
  for (let i = 0, k = 0; i < n; i++) { const d = words.slice(k, k + len - e + (i < short ? 0 : 1)); k += d.length; blocks.push([d, remainder(d, e)]); }
  const out = []; for (let i = 0; i <= len - e; i++) for (const [d] of blocks) if (i < d.length) out.push(d[i]); for (let i = 0; i < e; i++) for (const [, c] of blocks) out.push(c[i]);
  const size = v * 4 + 17, m = Array.from({ length: size }, () => Array(size).fill(false)), fixed = m.map(r => r.map(() => false));
  const set = (x, y, on) => { if (x < 0 || y < 0 || x >= size || y >= size) return; m[y][x] = on; fixed[y][x] = true; };
  for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); }
  const al = aligns(v), last = al.length - 1; al.forEach((x, i) => al.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
  const format = mask => {
    const d = 1 << 3 | mask; let r = d; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >>> 9) * 0x537; const f = (d << 10 | r) ^ 0x5412, b = i => (f >>> i & 1) === 1;
    for (let i = 0; i <= 5; i++) set(8, i, b(i)); set(8, 7, b(6)); set(8, 8, b(7)); set(7, 8, b(8)); for (let i = 9; i < 15; i++) set(14 - i, 8, b(i));
    for (let i = 0; i < 8; i++) set(size - 1 - i, 8, b(i)); for (let i = 8; i < 15; i++) set(8, size - 15 + i, b(i)); set(8, size - 8, true);
  };
  format(0);
  if (v > 6) { let r = v; for (let i = 0; i < 12; i++) r = r << 1 ^ (r >>> 11) * 0x1f25; const f = v << 12 | r; for (let i = 0; i < 18; i++) { const on = (f >>> i & 1) === 1, a = size - 11 + i % 3, b = Math.floor(i / 3); set(a, b, on); set(b, a, on); } }
  let i = 0; for (let right = size - 1; right >= 1; right -= 2) { if (right === 6) right = 5; for (let k = 0; k < size; k++) for (let j = 0; j < 2; j++) { const x = right - j, y = (right + 1 & 2) === 0 ? size - 1 - k : k; if (!fixed[y][x] && i < out.length * 8) { m[y][x] = (out[i >>> 3] >>> 7 - (i & 7) & 1) === 1; i++; } } }
  const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = k => { for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!fixed[y][x] && MASKS[k](x, y) === 0) m[y][x] = !m[y][x]; };
  const penalty = () => {
    let p = 0, black = 0; const line = get => { let run = 1, s = ''; for (let k = 0; k < size; k++) { s += get(k) ? 1 : 0; if (k && get(k) === get(k - 1)) { run++; if (run === 5) p += 3; else if (run > 5) p++; } else run = 1; } for (const q of ['10111010000', '00001011101']) for (let at = s.indexOf(q); at >= 0; at = s.indexOf(q, at + 1)) p += 40; };
    for (let k = 0; k < size; k++) { line(x => m[k][x]); line(y => m[y][k]); }
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { black += m[y][x]; if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) p += 3; }
    return p + Math.floor(Math.abs(black * 20 - size * size * 10) / (size * size)) * 10;
  };
  let best = 0, low = Infinity; for (let k = 0; k < 8; k++) { flip(k); format(k); const p = penalty(); if (p < low) { low = p; best = k; } flip(k); }
  flip(best); format(best); return m;
}
export function qrSvg(matrix, label) {
  const n = matrix.length + 8, NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', `0 0 ${n} ${n}`); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', label); svg.setAttribute('shape-rendering', 'crispEdges');
  const bg = document.createElementNS(NS, 'path'); bg.setAttribute('fill', '#fff'); bg.setAttribute('d', `M0 0h${n}v${n}H0z`);
  const fg = document.createElementNS(NS, 'path'); fg.setAttribute('fill', '#24152e'); fg.setAttribute('d', matrix.flatMap((row, y) => row.map((on, x) => on ? `M${x + 4} ${y + 4}h1v1h-1z` : '')).join('')); svg.append(bg, fg); return svg;
}
