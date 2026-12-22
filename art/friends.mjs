// The Party Paper Friends: species, palette, signature outfit and prop.
import { ell, poly, rect, star, dark, light, mix } from './kit.mjs';
const CREAM = '#fff4de', CORAL = '#e2644a', YELLOW = '#f4c653', INK = '#3b2448', WHITE = '#fffdf6';
const both = f => { f(-1); f(1); };
const mx = (s, x) => 200 + s * x;

/* ---------- props, drawn around 0,0 ---------- */
const sheet = (p, x, y, w, h, fill = WHITE, turn = 0, inner) => p.group(`translate(${x} ${y}) rotate(${turn})`, () => { p.cut(rect(-w / 2, -h / 2, w, h, 6), fill, { w: 4.5, shadow: 4, shade: 4 }); inner?.(); });
export const props = {
  bingo(p) {
    sheet(p, 0, 0, 96, 108, WHITE, 6, () => {
      p.mark(rect(-40, -46, 80, 16, 4), '#a987c9');
      for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) p.mark(rect(-40 + c * 21, -24 + r * 18, 17, 14, 3), (r === c) ? CORAL : '#eadcf3', 2);
    });
    p.group('translate(-64 6) rotate(24)', () => { p.cut(rect(-9, -34, 18, 52, 6), CORAL, { w: 4.5, shade: 4 }); p.cut(rect(-6, 16, 12, 13, 3), CREAM, { w: 4, shade: 0 }); });
  },
  magnifier(p) {
    sheet(p, 20, 26, 84, 84, WHITE, -8, () => { for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) p.mark(ell(-27 + c * 18, -27 + r * 18, 4.4), (r + c) % 3 ? '#d9b9a1' : CORAL, 2); });
    p.group('translate(-16 -8) rotate(-28)', () => { p.limb('M0 34V66', 11, '#b46a3f'); p.cut(ell(0, 0, 33), '#cfe8f2', { w: 9, shade: 5 }); p.stroke('M-16 -8Q-10 -20 4 -19', 5, WHITE); });
  },
  masks(p) {
    const mask = (x, y, t, c, sad) => p.group(`translate(${x} ${y}) rotate(${t})`, () => {
      p.cut('M-34 -30Q0 -18 34 -30Q40 24 0 42Q-40 24 -34 -30z', c, { w: 4.5, shadow: 4, shade: 5 });
      p.solid(ell(-13, -4, 5, 7)); p.solid(ell(13, -4, 5, 7)); p.stroke(sad ? 'M-14 22Q0 8 14 22' : 'M-15 12Q0 30 15 12', 5);
    });
    mask(24, 22, 16, '#8fc4dd', true); mask(-14, -4, -12, YELLOW, false);
  },
  art(p) {
    sheet(p, 12, 6, 100, 90, WHITE, 8, () => { p.mark(ell(20, -18, 13), YELLOW); p.mark('M-42 34L-14 -4L6 20L20 6L42 34z', '#8fc9a4'); });
    p.group('translate(-54 -4) rotate(-20)', () => { p.limb('M0 40V-10', 7, '#c98a4b'); p.cut('M-9 -12Q-12 -34 0 -46Q12 -34 9 -12z', CORAL, { w: 4.5, shade: 4 }); });
  },
  map(p) {
    p.cut(poly([[-62, -34], [-20, -44], [20, -32], [62, -42], [62, 36], [20, 46], [-20, 34], [-62, 44]], 5), '#fbe9bd', { w: 4.5, shadow: 4, shade: 4 });
    p.stroke('M-20 -44V34M20 -32V46', 3, '#c9a869'); p.stroke('M-46 22Q-30 -6 -8 8T34 -8', 4.5, CORAL); p.stroke('M38 -18l14 14m0 -14l-14 14', 5.5, CORAL);
    p.group('translate(-58 44)', () => { p.cut(ell(0, 0, 21), YELLOW, { w: 4.5, shade: 4 }); p.mark(ell(0, 0, 13), WHITE); p.solid(poly([[0, -11], [5, 0], [0, 11], [-5, 0]], 1), CORAL); });
  },
  mic(p) {
    sheet(p, 28, 18, 66, 86, WHITE, 14, () => { p.mark(rect(-22, -28, 44, 8, 4), '#7fb6d8'); p.mark(rect(-22, -12, 32, 8, 4), '#cfe3ee'); p.mark(rect(-22, 4, 40, 8, 4), '#cfe3ee'); });
    sheet(p, 6, 14, 66, 86, '#ffe3a3', 2, () => { p.stroke('M-10 -14a10 10 0 1 1 10 12v10', 6, CORAL); p.solid(ell(0, 21, 4.5), CORAL); });
    p.group('translate(-42 -14) rotate(-24)', () => { p.limb('M0 20V58', 13, '#5e4a70'); p.cut(ell(0, 0, 20, 23), '#d7dbe6', { w: 4.5, shade: 5 }); p.stroke('M-18 4H18M-15 -9H15', 3, '#8d8ba3'); });
  },
  book(p) {
    p.cut('M-64 -32Q-30 -46 0 -28Q30 -46 64 -32V34Q30 22 0 40Q-30 22 -64 34z', CORAL, { w: 4.5, shadow: 4, shade: 4 });
    p.cut('M-55 -38Q-28 -50 0 -32V32Q-28 16 -55 26z', WHITE, { w: 4, shade: 0 }); p.cut('M55 -38Q28 -50 0 -32V32Q28 16 55 26z', WHITE, { w: 4, shade: 5 });
    p.stroke('M-43 -24Q-28 -29 -13 -20M-43 -8Q-28 -13 -13 -4M43 -24Q28 -29 13 -20M43 -8Q28 -13 13 -4', 4, '#d9a441');
  },
  tiles(p) {
    const tile = (x, y, t, c, glyph) => p.group(`translate(${x} ${y}) rotate(${t})`, () => { p.cut(rect(-24, -24, 48, 48, 9), c, { w: 4.5, shadow: 3, shade: 5 }); p.stroke(glyph, 6.5); });
    tile(-34, 20, -12, '#ffe3a3', 'M-9 11L0 -11L9 11M-6 4H6'); tile(26, 26, 10, '#f3b7a6', 'M8 -7A11 11 0 1 0 8 7'); tile(-4, -36, 6, '#cfe8d6', 'M-7 -11V11M-7 -11H3a5 5 0 0 1 0 11H-7H4a5.5 5.5 0 0 1 0 11H-7');
  },
  signpost(p) {
    p.limb('M0 96V-52', 10, '#c98a4b');
    p.cut(poly([[-60, -44], [30, -44], [30, -14], [-60, -14], [-78, -29]], 4), '#f3a9a0', { w: 4.5, shadow: 4, shade: 4 });
    p.cut(poly([[-28, -4], [60, -4], [78, 11], [60, 26], [-28, 26]], 4), '#9ed3c0', { w: 4.5, shadow: 4, shade: 4 });
    p.mark(star(-20, -29, 9), WHITE); p.mark(ell(18, 11, 7.5), WHITE);
  },
  paddle(p) {
    p.limb('M0 22V70', 11, '#c98a4b'); p.cut(ell(0, -14, 42), '#ffe3a3', { w: 5, shadow: 4, shade: 6 }); p.stroke('M-18 -14L-4 2L20 -28', 9, '#4c9a6a');
  },
  twocards(p) {
    sheet(p, -34, 8, 62, 82, '#ffe3a3', -12, () => { p.mark(ell(0, -4, 17), CORAL); p.stroke('M0 -21q3 -8 9 -8', 4, '#4c9a6a'); });
    sheet(p, 34, 2, 62, 82, '#cfe3f4', 12, () => { p.mark('M-18 12Q-4 -26 20 -18Q14 14 -18 12z', YELLOW); });
  },
  spinner(p) {
    p.cut(ell(0, 0, 54), WHITE, { w: 5, shadow: 4, shade: 0 });
    const c = [CORAL, YELLOW, '#8fc9a4', '#8fc4dd', '#b79ad3', '#f3b7a6'];
    c.forEach((f, i) => { const a = i * Math.PI / 3, b = a + Math.PI / 3; p.mark(`M0 0L${(Math.cos(a) * 47).toFixed(1)} ${(Math.sin(a) * 47).toFixed(1)}A47 47 0 0 1 ${(Math.cos(b) * 47).toFixed(1)} ${(Math.sin(b) * 47).toFixed(1)}z`, f); });
    p.cut(poly([[-9, 8], [0, -38], [9, 8]], 3), INK, { w: 3, shade: 0 }); p.cut(ell(0, 0, 9), CREAM, { w: 4, shade: 0 });
  },
  crossword(p) {
    sheet(p, 8, 4, 104, 104, WHITE, 5, () => {
      const on = ['01000', '11111', '01001', '01001', '00001'];
      on.forEach((row, r) => [...row].forEach((v, c) => p.mark(rect(-44 + c * 18, -44 + r * 18, 16, 16, 2), +v ? '#bcd9e4' : mix(INK, '#ffffff', .12), 2)));
    });
    p.group('translate(-56 0) rotate(-24)', () => { p.cut(poly([[-8, -46], [8, -46], [8, 20], [0, 36], [-8, 20]], 3), YELLOW, { w: 4.5, shade: 4 }); p.mark(rect(-8, -46, 16, 11, 3), CORAL); p.solid(poly([[-3, 28], [3, 28], [0, 36]], 1)); });
  },
  maze(p) {
    sheet(p, 14, 6, 104, 104, WHITE, 5, () => p.stroke('M-40 -40H40V40H-20M-40 -40V40M-20 -20H20V20H-20V-2M0 0v0M-20 40V38', 5.5, '#5d8f79'));
    p.group('translate(-58 36)', () => { p.cut(ell(0, 0, 25), CORAL, { w: 4.5, shadow: 3, shade: 5 }); p.stroke('M-18 -8Q0 -22 18 -8M-21 4Q0 -10 21 4M-14 16Q0 2 14 16', 3.5, dark(CORAL, .3)); p.stroke('M22 12Q44 28 52 4T76 -6', 4.5, CORAL); });
  },
  sudoku(p) {
    sheet(p, 4, 2, 106, 106, WHITE, 4, () => {
      const fill = { 0: '#cfe3f4', 4: '#ffe3a3', 8: '#f3c4b7' };
      for (let i = 0; i < 9; i++) p.mark(rect(-47 + (i % 3) * 32, -47 + Math.floor(i / 3) * 32, 29, 29, 4), fill[i] || '#f1e9df', 2);
      p.stroke('M-36 -38l5 -4v18', 5); p.stroke('M-5 -4q2 -6 6 -5q7 2 0 9l-6 6h12', 4.5); p.stroke('M26 23h11l-6 7q9 1 5 8q-5 5 -11 0', 4.5);
    });
  },
  memory(p) {
    sheet(p, -32, 8, 62, 78, '#a7c9e8', -14, () => p.cut(star(0, 0, 21), YELLOW, { w: 4, shade: 3 }));
    sheet(p, 32, 2, 62, 78, '#a7c9e8', 12, () => p.cut(star(0, 0, 21), YELLOW, { w: 4, shade: 3 }));
  },
  storybook(p) {
    p.cut(rect(-50, -56, 100, 112, 8), '#7a5aa0', { w: 5, shadow: 4, shade: 6 }); p.mark(rect(-50, -56, 15, 112, 5), dark('#7a5aa0', .3));
    p.cut(rect(-24, -38, 62, 44, 6), CREAM, { w: 4, shade: 0 }); p.stroke('M-14 -23H4M14 -23H28M-14 -8H28', 5, CORAL); p.mark(star(8, 30, 13), YELLOW);
  },
  maracas(p) {
    const m = (x, t, c) => p.group(`translate(${x} 0) rotate(${t})`, () => { p.limb('M0 26V62', 10, '#c98a4b'); p.cut(ell(0, -4, 26, 31), c, { w: 4.5, shadow: 3, shade: 6 }); p.stroke('M-23 -8Q0 4 23 -8M-22 4Q0 16 22 4', 4.5, CREAM); });
    m(-26, -18, CORAL); m(30, 18, '#5fa88c');
    p.stroke('M66 -34v-26l18 -5v24', 5); p.solid(ell(60, -33, 8, 6)); p.solid(ell(78, -40, 8, 6));
  },
  flashcards(p) {
    sheet(p, 24, 18, 82, 62, '#cfe3f4', 18); sheet(p, 12, 10, 82, 62, '#ffe3a3', 8);
    sheet(p, -4, 0, 82, 62, WHITE, -4, () => { p.cut('M-24 8a11 11 0 0 1 3 -20a15 15 0 0 1 28 -2a12 12 0 0 1 8 22z', '#a7c9e8', { w: 4, shade: 3 }); p.mark(rect(-18, 18, 36, 6, 3), '#d9cdbd'); });
  }
};

/* ---------- shared anatomy ---------- */
const egg = (w = 74, top = 236, bot = 440) => `M200 ${top}C${200 + w * .95} ${top} ${200 + w * 1.12} ${bot - 90} ${200 + w} ${bot - 42}C${200 + w * .8} ${bot + 4} ${200 - w * .8} ${bot + 4} ${200 - w} ${bot - 42}C${200 - w * 1.12} ${bot - 90} ${200 - w * .95} ${top} 200 ${top}z`;
/** Skull with adjustable crown, cheeks and chin. */
const skull = (w = 92, h = 78, cy = 168, chin = .82) => `M200 ${cy - h}C${200 + w * .8} ${cy - h} ${200 + w * 1.04} ${cy - h * .3} ${200 + w} ${cy + h * .22}C${200 + w * chin} ${cy + h * 1.04} ${200 - w * chin} ${cy + h * 1.04} ${200 - w} ${cy + h * .22}C${200 - w * 1.04} ${cy - h * .3} ${200 - w * .8} ${cy - h} 200 ${cy - h}z`;
const round = (p, fill, x, y, r, inner) => both(s => { p.cut(ell(mx(s, x), y, r), fill, { shade: 6 }); p.mark(ell(mx(s, x), y + 3, r * .55), inner); });
const nose = (p, y, w = 13, c = INK) => { p.cut(`M${200 - w} ${y - w * .55}Q200 ${y - w} ${200 + w} ${y - w * .55}Q${200 + w * .6} ${y + w * .7} 200 ${y + w * .75}Q${200 - w * .6} ${y + w * .7} ${200 - w} ${y - w * .55}z`, c, { w: 3, shade: 0 }); if (!p.line) p.mark(ell(200 - w * .35, y - w * .3, w * .3, w * .18), '#ffffff'); };
const scarf = (p, c) => { p.cut('M142 246Q200 280 258 246Q268 258 262 270Q200 304 138 270Q132 258 142 246z', c, { w: 5, shade: 5, shadow: 3 }); };
const bow = (p, c, y = 258) => { p.cut(poly([[200, y], [166, y - 18], [166, y + 20]], 7), c, { w: 4.5, shade: 4 }); p.cut(poly([[200, y], [234, y - 18], [234, y + 20]], 7), c, { w: 4.5, shade: 4 }); p.cut(ell(200, y + 1, 9), c, { w: 4.5, shade: 0 }); };
const glasses = (p, y, x = 36, r = 25, c) => { both(s => p.raw(`<circle cx="${mx(s, x)}" cy="${y}" r="${r}" fill="${p.line ? 'none' : '#ffffff'}" fill-opacity=".28" stroke="${p.line ? p.edge : c}" stroke-width="5.5"/>`)); p.stroke(`M${200 - x + r - 1} ${y - 3}Q200 ${y - 11} ${200 + x - r + 1} ${y - 3}`, 5.5, c); };

/* Each friend: colours plus layer functions called in order by rig.mjs */
export const friends = [
  { id: 'benny-bear', name: 'Benny Bear', game: 'bingo', role: 'Bingo host', trait: 'Warm, welcoming and organized', main: '#c79a72', accent: '#b79ad3', prop: 'bingo',
    ears: p => round(p, '#c79a72', 74, 100, 31, '#ecc9a6'), head: () => skull(97, 82), belly: '#f0d3b2',
    face: p => { p.mark(ell(200, 204, 38, 29), '#f0d3b2'); nose(p, 193, 14); }, mouth: 210, over: p => glasses(p, 160, 37, 26, '#6b4d8f'), wear: p => scarf(p, '#b79ad3') },
  { id: 'felix-fox', name: 'Felix Fox', game: 'word-search', role: 'Word detective', trait: 'Clever and observant', main: '#ee8f5a', accent: '#f6b691', prop: 'magnifier', paw: '#5a3450', foot: '#5a3450',
    tail: p => { p.cut('M256 408C330 430 372 372 346 292C340 276 326 280 322 294C312 344 286 348 252 372z', '#ee8f5a', { shadow: 5 }); p.cut('M346 292C340 276 326 280 322 294C318 312 313 324 306 333Q330 326 354 338Q356 316 346 292z', WHITE, { shade: 4 }); },
    ears: p => both(s => { p.cut(poly([[mx(s, 90), 142], [mx(s, 84), 46], [mx(s, 22), 104]], 13), '#ee8f5a', { shade: 6 }); p.mark(poly([[mx(s, 78), 118], [mx(s, 75), 70], [mx(s, 44), 102]], 8), '#5a3450'); }),
    head: () => 'M200 92C264 88 300 126 304 172C296 192 262 208 238 226Q200 256 162 226C138 208 104 192 96 172C100 126 136 88 200 92z', belly: CREAM,
    face: p => { p.mark('M100 176C132 168 160 184 200 204C240 184 268 168 300 176C290 194 260 208 238 224Q200 252 162 224C140 208 110 194 100 176z', CREAM); nose(p, 206, 12); }, mouth: 220, eyeY: 158,
    hat: p => { p.cut('M128 98Q132 44 200 44Q268 44 272 98Q200 78 128 98z', '#8d6a54', { shade: 6 }); p.cut('M102 104Q200 66 298 104Q306 112 290 114Q200 90 110 114Q94 112 102 104z', '#a17c62', { shade: 4 }); p.stroke('M200 46V80M164 53L170 84M236 53L230 84', 3, '#6d4d3d'); }, wear: p => bow(p, '#5a7f8f') },
  { id: 'milo-monkey', name: 'Milo Monkey', game: 'charades', role: 'Star performer', trait: 'Energetic and funny', main: '#9a6a50', accent: YELLOW, prop: 'masks',
    tail: p => p.limb('M262 400C330 420 366 380 344 342C330 318 300 334 312 354', 15, '#9a6a50'),
    ears: p => round(p, '#9a6a50', 98, 166, 30, '#f2cba4'), head: () => skull(88, 80), belly: '#f2cba4',
    face: p => { p.mark('M200 124C222 104 262 118 260 158C258 178 262 192 254 208C238 244 162 244 146 208C138 192 142 178 140 158C138 118 178 104 200 124z', '#f2cba4'); p.solid(ell(193, 189, 4, 3)); p.solid(ell(207, 189, 4, 3)); }, mouth: 203, tuft: p => p.cut('M184 94Q180 62 206 58Q200 74 216 70Q214 84 218 94z', '#9a6a50', { shade: 3 }),
    wear: p => { p.cut('M142 250Q200 292 258 250L268 300Q200 330 132 300z', YELLOW, { shade: 6, shadow: 3 }); [[164, 284], [200, 296], [236, 284]].forEach(q => p.mark(ell(q[0], q[1], 6), CORAL)); } },
  { id: 'rosie-rabbit', name: 'Rosie Rabbit', game: 'drawing', role: 'Resident artist', trait: 'Imaginative and enthusiastic', main: '#f3e6e4', accent: '#ef9db0', prop: 'art',
    tail: p => p.cut(ell(276, 398, 23), WHITE, { shade: 6 }),
    ears: p => { p.cut('M150 118C112 60 118 -6 142 -8C170 -8 186 60 184 108z', '#f3e6e4', { shade: 7 }); p.mark('M153 98C134 56 134 16 144 14C158 16 168 62 170 94z', '#ef9db0'); p.cut('M218 108C224 50 254 12 284 30C306 46 296 74 268 72C262 90 256 104 250 116z', '#f3e6e4', { shade: 7 }); p.mark('M232 100C238 62 258 38 276 44C262 52 256 74 246 102z', '#ef9db0'); },
    head: () => skull(90, 76, 170, .86), belly: WHITE,
    face: p => { nose(p, 192, 9, '#d9617c'); }, mouth: 200, teeth: true, cheeks: '#f3a4b2',
    hat: p => { p.cut('M138 106C128 74 188 58 236 72C276 82 276 110 254 112C210 98 178 100 138 106z', '#d9617c', { shade: 7, shadow: 3 }); p.stroke('M206 66q2 -10 10 -12', 6); }, wear: p => scarf(p, '#ef9db0') },
  { id: 'scout-dog', name: 'Scout Dog', game: 'scavenger', role: 'Trail leader', trait: 'Curious and courageous', main: '#e9c08a', accent: '#8fcbab', prop: 'map',
    tail: p => p.limb('M258 392Q312 384 318 338', 20, '#e9c08a'),
    back: p => { p.cut(rect(112, 262, 176, 128, 24), '#c0654a', { shade: 8, shadow: 5 }); },
    ears: () => {}, head: () => skull(88, 80), belly: CREAM,
    face: p => { p.mark('M214 100C262 96 290 134 284 176C270 196 236 196 222 172C212 150 208 124 214 100z', '#a4693f'); p.mark(ell(200, 204, 36, 27), CREAM); nose(p, 191, 14); }, mouth: 208, tongue: true,
    front: p => both(s => p.cut(s < 0 ? 'M128 106C92 100 70 142 76 196C80 222 108 222 114 198C118 168 130 150 138 124z' : 'M272 106C308 100 330 142 324 196C320 222 292 222 286 198C282 168 270 150 262 124z', '#a4693f', { shade: 6 })),
    hat: p => { p.cut('M136 104Q136 52 200 50Q264 52 264 104z', '#6fb08e', { shade: 6 }); p.cut('M110 102Q200 82 290 102Q298 116 284 116Q200 96 116 116Q102 116 110 102z', '#8fcbab', { shade: 4 }); }, wear: p => { scarf(p, '#8fcbab'); p.cut(poly([[180, 284], [220, 284], [200, 316]], 5), '#8fcbab', { shade: 4 }); } },
  { id: 'pip-penguin', name: 'Pip Penguin', game: 'conversation', role: 'Friendly interviewer', trait: 'Social, expressive and approachable', main: '#5b6f9b', accent: '#8fc4dd', prop: 'mic', bird: true, foot: '#f2a24a',
    head: () => 'M200 92C262 92 296 130 294 178C292 226 252 246 200 246C148 246 108 226 106 178C104 130 138 92 200 92z', belly: WHITE, bellyW: 60,
    face: p => { p.mark('M200 142C222 112 270 122 270 168C270 212 238 232 200 232C162 232 130 212 130 168C130 122 178 112 200 142z', WHITE); p.cut('M180 190Q200 176 220 190Q212 208 200 210Q188 208 180 190z', '#f2a24a', { w: 4.5, shade: 4 }); }, mouth: 0, cheeks: '#f6b7a7', eyeY: 168,
    tuft: p => p.cut('M186 96Q178 66 204 62Q198 78 218 74Q212 86 216 96z', '#5b6f9b', { shade: 3 }), wear: p => bow(p, '#e2644a', 262) },
  { id: 'oliver-owl', name: 'Oliver Owl', game: 'trivia', role: 'Quizmaster', trait: 'Wise, never stuffy', main: '#c58b4e', accent: '#f0b34c', prop: 'book', bird: true, foot: '#f0b34c', wing: '#a36c3b',
    ears: p => both(s => p.cut(poly([[mx(s, 88), 140], [mx(s, 92), 66], [mx(s, 30), 100]], 10), '#a36c3b', { shade: 5 })),
    head: () => 'M200 100C264 94 304 122 302 172C300 224 258 246 200 246C142 246 100 224 98 172C96 122 136 94 200 100z', belly: '#f6dcae', bellyW: 56, feathers: true,
    face: p => { both(s => p.mark(ell(mx(s, 42), 168, 46, 48), '#f6dcae')); p.cut('M186 184Q200 174 214 184Q208 208 200 212Q192 208 186 184z', '#e8873a', { w: 4.5, shade: 4 }); }, mouth: 0, eyeY: 166, eyeX: 42, eyeR: 1.25, over: p => glasses(p, 166, 42, 34, '#6b3f2a'), wear: p => bow(p, '#e2644a', 260) },
  { id: 'remy-raccoon', name: 'Remy Raccoon', game: 'scramble', role: 'Letter juggler', trait: 'Mischievous and quick', main: '#a9a3b8', accent: '#a6abe6', prop: 'tiles', paw: '#4c4260', foot: '#4c4260',
    tail: p => { p.limb('M258 398C330 414 352 352 330 306', 38, '#a9a3b8'); p.stroke('M291 386L309 424M320 354L356 366M314 318L350 312', 15, '#4c4260'); },
    ears: p => both(s => { p.cut(poly([[mx(s, 92), 128], [mx(s, 82), 62], [mx(s, 32), 98]], 18), '#a9a3b8', { shade: 5 }); p.mark(ell(mx(s, 70), 98, 13), '#4c4260'); }),
    head: () => 'M200 92C258 90 296 126 302 172C292 206 250 244 200 244C150 244 108 206 98 172C104 126 142 90 200 92z', belly: '#e6e1ec',
    face: p => { p.mark('M102 172C120 132 168 136 190 162Q200 170 210 162C232 136 280 132 298 172C280 206 236 206 214 182Q200 176 186 182C164 206 120 206 102 172z', '#4c4260'); p.mark(ell(200, 206, 30, 24), WHITE); nose(p, 194, 12); both(s => p.mark(`M${mx(s, 20)} 146Q${mx(s, 50)} 120 ${mx(s, 82)} 144Q${mx(s, 52)} 130 ${mx(s, 20)} 146z`, WHITE)); }, mouth: 210, eyeWhite: true, wear: p => scarf(p, '#a6abe6') },
  { id: 'cora-cat', name: 'Cora Cat', game: 'would-you-rather', role: 'Keeper of the crossroads', trait: 'Decisive, except when she is not', main: '#6f6a80', accent: '#f3a9a0', prop: 'signpost',
    tail: p => p.limb('M258 402C340 410 344 330 316 300C300 286 316 268 330 276', 17, '#6f6a80'),
    ears: p => both(s => { p.cut(poly([[mx(s, 88), 138], [mx(s, 80), 54], [mx(s, 24), 100]], 9), '#6f6a80', { shade: 6 }); p.mark(poly([[mx(s, 74), 116], [mx(s, 70), 78], [mx(s, 44), 100]], 6), '#f3a9a0'); }),
    head: () => skull(96, 74, 170, .9), belly: '#f4ece6',
    face: p => { p.mark('M200 150Q246 188 236 222Q200 246 164 222Q154 188 200 150z', '#f4ece6'); nose(p, 194, 9, '#e2644a'); both(s => p.stroke(`M${mx(s, 58)} 200L${mx(s, 98)} 194M${mx(s, 58)} 212L${mx(s, 96)} 217`, 3.5)); }, mouth: 202, eyeColor: '#7fae6b', wear: p => { scarf(p, '#f3a9a0'); p.cut(ell(200, 294, 11), YELLOW, { w: 4.5, shade: 3 }); } },
  { id: 'hugo-hedgehog', name: 'Hugo Hedgehog', game: 'never-have-i-ever', role: 'Keeper of harmless secrets', trait: 'Bashful, then very chatty', main: '#efcfa6', accent: '#7fb68d', prop: 'paddle',
    back: p => p.cut(star(200, 316, 134, .8, 19, -90, 5), '#8a5f4d', { shade: 8, shadow: 5 }),
    ears: p => { p.cut(star(200, 158, 136, .8, 21, -90, 5), '#8a5f4d', { shade: 8 }); both(s => { p.cut(ell(mx(s, 74), 116, 21), '#efcfa6', { shade: 4 }); p.mark(ell(mx(s, 74), 118, 11), '#e6a58d'); }); },
    head: () => 'M200 116Q236 98 268 134C292 180 268 218 234 230Q200 244 166 230C132 218 108 180 132 134Q164 98 200 116z', belly: '#fbe8cd',
    face: p => nose(p, 194, 14), mouth: 207, cheeks: '#eea78e', wear: p => scarf(p, '#7fb68d') },
  { id: 'tilly-turtle', name: 'Tilly Turtle', game: 'this-or-that', role: 'Quick-pick champion', trait: 'Slow walker, fast chooser', main: '#a5cf8f', accent: '#5fa88c', prop: 'twocards',
    back: p => { p.cut(ell(200, 334, 116, 104), '#4f8a78', { shade: 9, shadow: 5 }); both(s => p.stroke(`M${mx(s, 84)} 296L${mx(s, 110)} 284M${mx(s, 88)} 356L${mx(s, 114)} 362`, 5, '#376a5b')); },
    head: () => skull(86, 78, 170, .88), belly: '#f3e6b0', plates: true,
    face: p => { p.solid(ell(193, 190, 3.5, 2.5)); p.solid(ell(207, 190, 3.5, 2.5)); [[156, 116, 10], [178, 104, 7], [238, 110, 11]].forEach(q => p.mark(ell(q[0], q[1], q[2], q[2] * .7), '#7fb26d')); }, mouth: 200, cheeks: '#f0b0a0',
    hat: p => { p.cut(poly([[242, 98], [288, 74], [284, 122]], 8), CORAL, { w: 4.5, shade: 4 }); p.cut(poly([[242, 98], [204, 66], [198, 112]], 8), CORAL, { w: 4.5, shade: 4 }); p.cut(ell(242, 97, 10), CORAL, { w: 4.5, shade: 0 }); } },
  { id: 'dash-duck', name: 'Dash Duck', game: 'truth-or-dare', role: 'Spinner of the wheel', trait: 'Bold, bouncy and kind', main: '#fbd866', accent: '#e2644a', prop: 'spinner', bird: true, foot: '#ee8a3c',
    tail: p => p.cut('M256 400Q300 402 318 360Q292 366 262 356z', '#fbd866', { shade: 5 }),
    head: () => skull(86, 80, 166, .86), belly: '#fdeeb4', bellyW: 52,
    face: p => { p.cut('M150 190Q200 166 250 190Q262 202 246 212Q200 236 154 212Q138 202 150 190z', '#ee8a3c', { w: 5, shade: 5 }); p.stroke('M154 201Q200 218 246 201', 4.5); }, mouth: 0, eyeY: 150, eyeX: 32, cheeks: null,
    tuft: p => p.cut('M182 92Q166 60 194 56Q192 70 212 52Q222 68 212 92z', '#fbd866', { shade: 3 }), wear: p => { p.cut('M144 252Q200 288 256 252L278 330Q250 316 236 338Q200 312 164 338Q150 316 122 330z', CORAL, { shade: 6, shadow: 3 }); } },
  { id: 'walter-walrus', name: 'Walter Walrus', game: 'crossword', role: 'Clue captain', trait: 'Patient and full of puns', main: '#a88679', accent: '#8fb9c9', prop: 'crossword', bodyW: 88,
    head: () => skull(98, 80, 166, .92), belly: '#cfae9f',
    face: p => { both(s => p.cut(s < 0 ? 'M170 210Q166 254 178 262Q190 252 190 210z' : 'M230 210Q234 254 222 262Q210 252 210 210z', CREAM, { w: 4.5, shade: 4 })); p.cut('M200 188C222 168 264 178 264 204C264 230 222 236 200 216C178 236 136 230 136 204C136 178 178 168 200 188z', '#e3cbbd', { w: 4.5, shade: 6 }); nose(p, 186, 14); [[160, 200], [176, 208], [158, 214], [240, 200], [224, 208], [242, 214]].forEach(q => p.solid(ell(q[0], q[1], 2.6))); }, mouth: 0, eyeY: 148, brows: '#6d4d44', cheeks: null,
    hat: p => { p.cut('M132 104Q140 60 200 58Q260 60 268 104Q200 84 132 104z', '#41668a', { shade: 6 }); p.cut('M126 104Q200 78 274 104Q276 118 262 118Q200 96 138 118Q124 118 126 104z', INK, { shade: 0 }); p.mark(star(200, 78, 11), YELLOW); }, wear: p => bow(p, '#8fb9c9', 270) },
  { id: 'mabel-mouse', name: 'Mabel Mouse', game: 'maze', role: 'Pathfinder', trait: 'Small, steady and never lost', main: '#c9b7c4', accent: '#6fae93', prop: 'maze', bodyW: 64,
    tail: p => p.limb('M254 410C320 430 356 396 330 360C314 340 336 322 350 334', 8, '#e6a7a7'),
    ears: p => round(p, '#c9b7c4', 82, 92, 46, '#f0b5b8'), head: () => 'M200 98C258 98 288 134 286 172C278 206 240 240 200 242C160 240 122 206 114 172C112 134 142 98 200 98z', belly: '#f4ebef',
    face: p => { nose(p, 200, 10, '#d9617c'); both(s => p.stroke(`M${mx(s, 46)} 204L${mx(s, 84)} 200M${mx(s, 44)} 214L${mx(s, 80)} 220`, 3)); }, mouth: 208, teeth: true, cheeks: '#f0b5b8', wear: p => { p.cut('M146 250Q200 284 254 250L262 372Q200 396 138 372z', '#6fae93', { shade: 7, shadow: 3 }); p.cut(rect(176, 318, 48, 38, 8), '#8fcbab', { w: 4.5, shade: 3 }); } },
  { id: 'kiko-koala', name: 'Kiko Koala', game: 'sudoku', role: 'Number napper', trait: 'Calm, careful and logical', main: '#a3aebc', accent: '#8fc4dd', prop: 'sudoku',
    ears: p => both(s => { p.cut(star(mx(s, 90), 122, 45, .84, 9), '#a3aebc', { shade: 6 }); p.mark(ell(mx(s, 88), 126, 23), '#f1dfe2'); }),
    head: () => skull(90, 78, 168, .92), belly: '#e9edf1',
    face: p => { p.cut('M200 154Q220 154 220 184Q218 210 200 210Q182 210 180 184Q180 154 200 154z', INK, { w: 3, shade: 0 }); if (!p.line) p.mark(ell(193, 170, 4, 7), '#8b7d99'); }, mouth: 214, eyeX: 46, wear: p => { p.cut('M140 250Q200 286 260 250L270 326Q200 350 130 326z', '#8fc4dd', { shade: 6, shadow: 3 }); p.stroke('M134 296Q200 322 266 296', 6, WHITE); } },
  { id: 'ellie-elephant', name: 'Ellie Elephant', game: 'memory-match', role: 'Never forgets a pair', trait: 'Gentle, with a famous memory', main: '#9fb2d6', accent: '#f4c653', prop: 'memory', bodyW: 84,
    ears: p => both(s => { p.cut(s < 0 ? 'M136 108C80 70 36 108 42 164C46 214 96 238 134 206z' : 'M264 108C320 70 364 108 358 164C354 214 304 238 266 206z', '#9fb2d6', { shade: 8 }); p.mark(s < 0 ? 'M124 124C88 100 58 124 62 164C66 198 100 212 124 192z' : 'M276 124C312 100 342 124 338 164C334 198 300 212 276 192z', '#f0c0c8'); }),
    head: () => skull(82, 80, 164, .84), belly: '#c9d5ea',
    face: p => { p.limb('M200 184C200 230 206 252 236 250C252 248 254 232 246 226', 27, '#9fb2d6'); p.stroke('M188 204Q200 210 212 204M190 220Q202 226 214 219', 3.5, dark('#9fb2d6', .4)); }, mouth: 0, eyeY: 156, eyeX: 42, cheeks: '#f0b5b8', smileSide: true,
    hat: p => { p.cut(poly([[166, 94], [234, 94], [204, 26]], 7), YELLOW, { shade: 5 }); p.mark(ell(196, 76, 5), CORAL); p.mark(ell(208, 58, 5), CORAL); p.cut(ell(204, 26, 11), CORAL, { w: 4.5, shade: 3 }); }, wear: p => {} },
  { id: 'fern-frog', name: 'Fern Frog', game: 'story-blanks', role: 'Teller of silly tales', trait: 'Dramatic and delightful', main: '#8cc27a', accent: '#7a5aa0', prop: 'storybook', bulge: true,
    head: () => 'M200 116C274 112 314 146 312 184C308 226 258 244 200 244C142 244 92 226 88 184C86 146 126 112 200 116z', belly: '#e4f0c0',
    ears: p => both(s => p.cut(ell(mx(s, 52), 118, 36), '#8cc27a', { shade: 6 })),
    face: p => { p.solid(ell(192, 172, 3.5, 2.5)); p.solid(ell(208, 172, 3.5, 2.5)); }, mouth: 188, wide: true, eyeY: 114, eyeX: 52, eyeR: 1.15, cheeks: '#eeb0a0', wear: p => { p.cut('M146 246Q200 282 254 246L280 384Q262 372 246 392Q232 374 216 394Q200 376 184 394Q168 374 154 392Q138 372 120 384z', '#7a5aa0', { shade: 7, shadow: 3 }); p.cut(ell(200, 270, 11), YELLOW, { w: 4.5, shade: 3 }); } },
  { id: 'lola-lion', name: 'Lola Lion', game: 'music-guessing', role: 'Bandleader', trait: 'Loud heart, good ears', main: '#f3bd62', accent: '#5fa88c', prop: 'maracas',
    tail: p => { p.limb('M258 402C320 414 346 370 332 330', 12, '#f3bd62'); p.cut('M332 344Q306 316 330 288Q358 312 332 344z', '#c56a35', { shade: 4 }); },
    ears: p => { p.cut(star(200, 164, 134, .86, 13), '#c56a35', { shade: 9 }); round(p, '#f3bd62', 74, 98, 23, '#fbe3b2'); },
    head: () => skull(84, 74, 168, .9), belly: '#fbe3b2',
    face: p => { p.mark(ell(200, 204, 34, 25), '#fdf0d2'); nose(p, 191, 13, '#a14b32'); }, mouth: 207,
    hat: p => { p.stroke('M104 166Q96 62 200 58Q304 62 296 166', 13, INK); if (!p.line) p.stroke('M104 166Q96 62 200 58Q304 62 296 166', 5, '#5fa88c'); both(s => p.cut(rect(mx(s, 98) - 16, 140, 32, 58, 13), '#5fa88c', { shade: 5 })); }, wear: p => { p.cut('M148 252Q200 284 252 252L262 372Q242 392 214 384L200 300L186 384Q158 392 138 372z', '#5fa88c', { shade: 6, shadow: 3 }); } },
  { id: 'theo-tiger', name: 'Theo Tiger', game: 'flashcards', role: 'Study buddy', trait: 'Focused and encouraging', main: '#f2a457', accent: '#5a8fc0', prop: 'flashcards',
    tail: p => { p.limb('M258 402C332 412 350 350 322 306', 19, '#f2a457'); p.stroke('M300 384L312 410M326 358L350 366M322 324L344 316', 8, INK); },
    ears: p => { round(p, '#f2a457', 72, 100, 27, '#fbe3c4'); }, head: () => skull(94, 78, 168, .92), belly: CREAM,
    face: p => { p.mark(ell(170, 206, 30, 24), CREAM); p.mark(ell(230, 206, 30, 24), CREAM); nose(p, 192, 12, '#c7564a'); p.solid(poly([[192, 92], [208, 92], [200, 124]], 3)); p.solid(poly([[166, 97], [180, 93], [178, 118]], 3)); p.solid(poly([[234, 97], [220, 93], [222, 118]], 3)); both(s => { p.solid(poly([[mx(s, 97), 164], [mx(s, 96), 178], [mx(s, 70), 176]], 3)); p.solid(poly([[mx(s, 95), 188], [mx(s, 91), 201], [mx(s, 68), 194]], 3)); }); }, mouth: 206, wear: p => { scarf(p, '#5a8fc0'); } }
];
export const byGame = Object.fromEntries(friends.map(f => [f.game, f]));
export { both, mx, egg, light };
