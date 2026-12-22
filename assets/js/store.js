// Small, failure-tolerant wrapper around localStorage. Nothing here leaves the device.
const PREFIX = 'party-paper:'; const memory = new Map();
export function read(key, fallback) {
  try { const raw = localStorage.getItem(PREFIX + key); return raw === null ? memory.get(key) ?? fallback : JSON.parse(raw); } catch { return memory.get(key) ?? fallback; }
}
export function write(key, value) {
  memory.set(key, value);
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
}
const SAFE = /^[a-z0-9][a-z0-9/_-]{0,120}\.html$/;
const list = key => { const v = read(key, []); return Array.isArray(v) ? v.filter(x => x && typeof x.path === 'string' && SAFE.test(x.path) && typeof x.title === 'string').map(x => ({ path: x.path, title: x.title.slice(0, 120), friend: /^[a-z-]{3,30}$/.test(x.friend) ? x.friend : 'benny-bear' })) : []; };
export const favorites = () => list('favorites');
export const isFavorite = path => favorites().some(f => f.path === path);
export function toggleFavorite(entry) {
  const now = favorites(), has = now.some(f => f.path === entry.path);
  write('favorites', has ? now.filter(f => f.path !== entry.path) : [entry, ...now].slice(0, 200)); return !has;
}
export const recents = () => list('recent');
export const addRecent = entry => write('recent', [entry, ...recents().filter(r => r.path !== entry.path)].slice(0, 12));
export const clearRecents = () => write('recent', []);
