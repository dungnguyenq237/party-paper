import test from 'node:test';
import assert from 'node:assert/strict';
import jsQR from 'jsqr';
import { decodeConfig, encodeConfig, validateConfig } from '../assets/js/share.js';
import { defaults } from '../assets/js/sheets.js';
import { qrMatrix } from '../assets/js/qr.js';
import { games } from '../assets/games.js';
import { addRecent, clearRecents, favorites, isFavorite, recents, toggleFavorite, write } from '../assets/js/store.js';

test('every game survives a share link, including non-Latin text', async () => {
  for (const g of games) {
    const config = { ...defaults(g), title: 'Tiệc 🎉 حفلة <b>&', seed: 123456, look: 'vintage', paper: 'letter', ink: true, friend: false };
    assert.deepEqual(await decodeConfig('#c=' + await encodeConfig(g.id, config)), { game: g.id, config: { ...config, count: Number(config.count) } }, g.id);
  }
});
test('hostile or damaged links are rejected or bounded', async () => {
  for (const bad of ['', '#c=', '#c=x.abc', '#c=d.AAAA', '#c=p.e30', '#c=p.' + 'A'.repeat(20000), '#c=p.<script>']) assert.equal(await decodeConfig(bad), null, bad.slice(0, 20));
  const hash = o => '#c=p.' + Buffer.from(JSON.stringify(o)).toString('base64url');
  assert.equal(await decodeConfig(hash({ g: '__proto__' })), null); assert.equal(await decodeConfig(hash([1])), null);
  const { config } = await decodeConfig(hash({ g: 'bingo', t: 'x'.repeat(500), i: 'y'.repeat(10500), c: 9999, l: 'evil', p: '../', z: '1e9', s: -1 })), d = defaults(games.find(g => g.id === 'bingo'));
  assert.deepEqual([config.title, config.items, config.count, config.look, config.paper, config.size], [d.title, d.items, d.count, 'classic', 'a4', d.size]);
  assert.equal(validateConfig({ g: 'bingo', t: 'a\u0000b' }).config.title, 'ab');
  const { deflateRawSync } = await import('node:zlib'); assert.equal(await decodeConfig('#c=d.' + deflateRawSync(Buffer.alloc(5e6, 32)).toString('base64url')), null, 'decompression bomb');
});
test('QR codes scan back to the exact link at every size we allow', () => {
  for (const length of [20, 60, 120, 250, 400, 700, 1000, 1100]) {
    const text = 'https://party-paper.onrender.com/create.html#c=d.'.padEnd(length, 'aZ09-_').slice(0, length), m = qrMatrix(text), scale = 4, n = (m.length + 8) * scale, px = new Uint8ClampedArray(n * n * 4).fill(255);
    m.forEach((row, y) => row.forEach((on, x) => { if (on) for (let dy = 0; dy < scale; dy++) for (let dx = 0; dx < scale; dx++) { const i = (((y + 4) * scale + dy) * n + (x + 4) * scale + dx) * 4; px[i] = px[i + 1] = px[i + 2] = 0; } }));
    assert.equal(jsQR(px, n, n)?.data, text, 'length ' + length);
  }
  assert.equal(qrMatrix('x'.repeat(5000)), null);
});
test('favorites and recents work without localStorage, stay bounded and drop unsafe entries', () => {
  const entry = { path: 'bingo.html', title: 'Bingo', friend: 'benny-bear' };
  assert.equal(toggleFavorite(entry), true); assert.ok(isFavorite('bingo.html')); assert.equal(toggleFavorite(entry), false); assert.equal(favorites().length, 0);
  for (let i = 0; i < 20; i++) addRecent({ ...entry, path: `g${i}.html` }); assert.equal(recents().length, 12); assert.equal(recents()[0].path, 'g19.html'); clearRecents(); assert.equal(recents().length, 0);
  write('favorites', [{ path: 'javascript:alert(1)', title: 'x' }, { path: '//evil.example/a.html', title: 'x' }, { path: '../x.html', title: 'x' }, null, entry]); assert.deepEqual(favorites(), [entry]);
});
