// Game settings travel inside the URL fragment, which browsers never send to a server.
import { gameById } from '../games.js';
import { LOOKS, PAPERS, defaults } from './sheets.js';
const MAX_HASH = 16000, MAX_JSON = 14000;
const toUrl = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, ''); };
const fromUrl = text => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), c => c.charCodeAt(0));
async function pump(bytes, stream, limit) {
  const reader = new Blob([bytes]).stream().pipeThrough(stream).getReader(), chunks = []; let total = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; total += value.length; if (total > limit) { await reader.cancel(); throw new Error('too large'); } chunks.push(value); }
  const out = new Uint8Array(total); let at = 0; for (const c of chunks) { out.set(c, at); at += c.length; } return out;
}
/** Accepts only known keys with bounded values. Returns null for anything else. */
export function validateConfig(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  const game = gameById(data.g); if (!game) return null;
  const base = defaults(game), text = (v, max, d) => typeof v === 'string' && v.length <= max ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, '') : d;
  const pick = (v, options, d) => options.includes(v) ? v : d;
  const count = Number(data.c);
  return { game: game.id, config: {
    title: text(data.t, 70, base.title), items: text(data.i, 10000, base.items),
    count: Number.isInteger(count) && count >= 1 && count <= (game.count?.max ?? 1) ? count : base.count,
    size: pick(String(data.z ?? ''), game.size?.choices.map(c => c[0]) ?? [''], base.size), level: pick(data.d, ['easy', 'medium', 'tricky'], base.level),
    look: pick(data.l, LOOKS, 'classic'), paper: pick(data.p, PAPERS, 'a4'), ink: data.k === 1, friend: data.f !== 0, answers: data.a !== 0,
    seed: Number.isInteger(data.s) && data.s >= 0 && data.s <= 0xffffffff ? data.s : 1
  } };
}
export async function encodeConfig(game, c) {
  const json = new TextEncoder().encode(JSON.stringify({ g: game, t: c.title, i: c.items, c: Number(c.count), z: c.size, d: c.level, l: c.look, p: c.paper, k: c.ink ? 1 : 0, f: c.friend ? 1 : 0, a: c.answers ? 1 : 0, s: c.seed }));
  if (typeof CompressionStream === 'function') try { return 'd.' + toUrl(await pump(json, new CompressionStream('deflate-raw'), MAX_JSON)); } catch { /* Fall back to plain text. */ }
  return 'p.' + toUrl(json);
}
export async function decodeConfig(hash) {
  const m = /^#?c=([dp])\.([A-Za-z0-9_-]+)$/.exec(hash); if (!m || hash.length > MAX_HASH) return null;
  try {
    let bytes = fromUrl(m[2]);
    if (m[1] === 'd') bytes = await pump(bytes, new DecompressionStream('deflate-raw'), MAX_JSON * 3);
    return validateConfig(JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)));
  } catch { return null; }
}
