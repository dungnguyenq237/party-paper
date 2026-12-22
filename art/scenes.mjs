// Paper-diorama scenes, 1200x630. Layers go back to front; cast members reuse the character rig.
import { Paper, ell, poly, rect, star, dark, light, mix, PLUM } from './kit.mjs';
import { friends } from './friends.mjs';
import { body } from './rig.mjs';
const find = id => friends.find(f => f.id.startsWith(id));
const CORAL = '#e2644a', YELLOW = '#f4c653', WHITE = '#fffdf6', GREEN = '#8fc9a4', BLUE = '#8fc4dd', LILAC = '#b79ad3';
const flat = (p, d, c) => p.raw(`<path d="${d}" fill="${c}"/>`);
const hill = (p, d, c, shadow = 7) => p.raw(`<path d="${d}" transform="translate(0 ${-shadow})" fill="${PLUM}" opacity=".12"/><path d="${d}" fill="${c}"/>`);
const at = (p, x, y, s, draw, r = 0) => p.group(`translate(${x} ${y}) scale(${s})${r ? ` rotate(${r})` : ''}`, draw);

/* set dressing, each drawn standing on y = 0 */
export const things = {
  bunting(p) { p.stroke('M-20 30Q300 130 600 50T1220 40', 5); const c = [CORAL, YELLOW, GREEN, BLUE, LILAC]; for (let i = 0; i < 13; i++) { const x = 30 + i * 95, t = (x + 20) / 1240, y = 30 + Math.sin(t * Math.PI * 2) * 38 + 24 * Math.sin(t * Math.PI); p.cut(poly([[x - 28, y + 4], [x + 28, y + 6], [x + 1, y + 62]], 5), c[i % 5], { w: 4.5, shade: 5, shadow: 4 }); } },
  balloons(p) { [[-34, -210, CORAL], [30, -240, YELLOW], [4, -160, BLUE]].forEach(([x, y, c]) => { p.stroke(`M${x} ${y + 40}Q${x * .3} -60 0 0`, 3.5); p.cut(ell(x, y, 36, 43), c, { shade: 8 }); p.mark(ell(x - 13, y - 16, 6, 10), light(c, .7)); }); },
  cake(p) { p.cut(rect(-80, -14, 160, 14, 6), WHITE, { w: 4.5, shade: 3 }); p.cut(rect(-66, -78, 132, 66, 10), '#f7c3bd', { shade: 7 }); p.cut('M-66 -68Q-66 -84 -50 -84H50Q66 -84 66 -68V-54Q50 -36 36 -54Q18 -34 0 -54Q-18 -34 -36 -54Q-50 -36 -66 -54z', WHITE, { w: 4.5, shade: 4 }); [-32, 0, 32].forEach((x, i) => { p.cut(rect(x - 5, -118, 10, 36, 3), [BLUE, YELLOW, GREEN][i], { w: 4, shade: 0 }); p.cut(`M${x} -142q10 12 0 22q-10 -10 0 -22z`, CORAL, { w: 3.5, shade: 0 }); }); },
  gift(p, c = LILAC) { p.cut(rect(-44, -66, 88, 66, 7), c, { shade: 7, shadow: 4 }); p.cut(rect(-52, -84, 104, 24, 6), light(c, .25), { shade: 4 }); p.mark(rect(-9, -84, 18, 84, 2), YELLOW); p.cut('M0 -84Q-40 -128 -46 -98Q-44 -84 0 -84Q44 -84 46 -98Q40 -128 0 -84z', YELLOW, { w: 4.5, shade: 4 }); },
  pine(p, c = '#5f9b7c') { p.cut(rect(-11, -30, 22, 32, 3), '#a1704d', { shade: 4 }); [[78, -26, -120], [62, -84, -166], [44, -134, -206]].forEach(([w, b, t]) => p.cut(poly([[-w, b], [0, t], [w, b]], 12), c, { shade: 9 })); },
  xmasTree(p) { things.pine(p); [[-34, -44, CORAL], [22, -60, YELLOW], [-14, -98, BLUE], [26, -108, CORAL], [2, -150, YELLOW]].forEach(([x, y, c]) => p.cut(ell(x, y, 8), c, { w: 3.5, shade: 2 })); p.cut(star(0, -212, 23), YELLOW, { shade: 4 }); },
  pumpkin(p) { p.cut('M-4 -84q-4 -22 14 -28l6 8q-10 6 -6 20z', '#5f9b7c', { w: 4.5, shade: 0 }); p.cut('M0 -84C40 -100 82 -76 76 -36C72 0 36 6 0 0C-36 6 -72 0 -76 -36C-82 -76 -40 -100 0 -84z', '#ee8a3c', { shade: 9, shadow: 4 }); p.stroke('M-30 -82Q-46 -40 -28 -4M30 -82Q46 -40 28 -4', 3.5, dark('#ee8a3c', .35)); p.solid(poly([[-38, -44], [-24, -62], [-12, -42]], 3)); p.solid(poly([[12, -42], [24, -62], [38, -44]], 3)); p.solid('M-34 -28Q0 -2 34 -28Q26 -10 10 -9L6 -16L-4 -8Q-26 -10 -34 -28z'); },
  egg(p, c = LILAC) { p.cut('M0 -72C26 -72 38 -34 34 -18C28 4 -28 4 -34 -18C-38 -34 -26 -72 0 -72z', c, { shade: 6, shadow: 3 }); p.stroke('M-32 -32L-20 -42L-8 -32L4 -42L16 -32L30 -42', 5, WHITE); p.mark(ell(-10, -14, 4), YELLOW); p.mark(ell(10, -14, 4), YELLOW); },
  tent(p) { p.cut(poly([[-150, 0], [0, -190], [150, 0]], 9), '#f0a868', { shade: 10, shadow: 6 }); p.cut(poly([[-46, 0], [0, -150], [46, 0]], 6), '#5a3450', { w: 5, shade: 0 }); p.cut(poly([[0, -150], [46, 0], [84, 0]], 5), '#f7cf9d', { w: 4.5, shade: 5 }); p.stroke('M0 -190V-214', 6); },
  fire(p) { p.limb('M-40 -6L40 -20', 14, '#a1704d'); p.limb('M40 -6L-40 -20', 14, '#8d5f40'); p.cut('M0 -104C34 -70 44 -44 26 -24Q0 -10 -26 -24C-44 -46 -14 -60 0 -104z', CORAL, { shade: 5 }); p.mark('M2 -66C18 -48 20 -34 12 -26Q0 -20 -11 -27C-20 -38 -2 -46 2 -66z', YELLOW); },
  car(p) { p.cut('M-150 -34Q-154 -78 -110 -84L-66 -136Q-58 -146 -44 -146H40Q54 -146 62 -136L96 -88L136 -78Q154 -72 150 -34Q150 -22 138 -22H-138Q-150 -22 -150 -34z', CORAL, { shade: 11, shadow: 5 }); p.cut(poly([[-84, -88], [-50, -128], [-8, -128], [-8, -88]], 7), '#cfe8f2', { w: 4.5, shade: 5 }); p.cut(poly([[8, -88], [8, -128], [40, -128], [70, -88]], 7), '#cfe8f2', { w: 4.5, shade: 5 }); [-82, 84].forEach(x => { p.cut(ell(x, -22, 31), '#4c4260', { shade: 5 }); p.cut(ell(x, -22, 13), WHITE, { w: 4, shade: 0 }); }); p.cut(rect(-60, -186, 82, 38, 6), '#a1704d', { shade: 5 }); p.cut(rect(-6, -178, 50, 30, 6), GREEN, { shade: 4 }); p.mark(ell(140, -60, 9), YELLOW); },
  board(p) { p.cut(rect(-190, -290, 380, 226, 10), '#b98050', { shade: 6, shadow: 6 }); p.cut(rect(-174, -274, 348, 194, 6), '#3f6b5c', { w: 4, shade: 0 }); p.stroke('M-140 -230H-60M-140 -200H-86M-140 -170H-72', 6, '#cfe8d6'); p.stroke('M20 -140l34 -76l34 76zM120 -150a28 28 0 1 1 .1 0z', 5.5, '#f7e3a3'); },
  desk(p) { p.cut(rect(-170, -92, 340, 26, 8), '#d9a26a', { shade: 6, shadow: 4 }); p.cut(rect(-150, -68, 20, 68, 4), '#b98050', { shade: 4 }); p.cut(rect(130, -68, 20, 68, 4), '#b98050', { shade: 4 }); },
  laptop(p) { p.cut(rect(-60, -86, 120, 78, 8), '#d7dbe6', { shade: 5 }); p.mark(rect(-49, -76, 98, 58, 4), '#7fb6d8'); p.cut(rect(-78, -12, 156, 13, 5), '#b9c0d0', { w: 4.5, shade: 3 }); },
  mug(p) { p.stroke('M24 -40q28 0 22 22q-4 12 -22 10', 8); p.cut(rect(-26, -54, 52, 54, 9), CORAL, { shade: 6 }); p.stroke('M-8 -70q-8 -10 0 -18t0 -18M10 -70q-8 -10 0 -18t0 -18', 4, '#c9b6c9'); },
  window(p, rain) { p.cut(rect(-130, -330, 260, 230, 10), WHITE, { shade: 5, shadow: 6 }); p.cut(rect(-112, -312, 224, 194, 5), rain ? '#9db9cd' : '#cfe8f2', { w: 4, shade: 0 }); if (rain) for (let i = 0; i < 16; i++) p.stroke(`M${-96 + (i % 8) * 27} ${-298 + (i % 3) * 22 + (i > 7 ? 84 : 0)}l-7 24`, 4, '#f3fafc'); p.stroke('M0 -312V-118M-112 -215H112', 9, WHITE); p.stroke('M-5 -312V-118M5 -312V-118M-112 -220H112M-112 -210H112', 2.5); p.cut(rect(-146, -106, 292, 20, 6), '#d9a26a', { shade: 4 }); },
  lamp(p) { p.stroke('M0 0V-250', 9); p.cut(ell(0, -2, 38, 9), '#7a5aa0', { shade: 3 }); p.cut(poly([[-34, -330], [34, -330], [62, -246], [-62, -246]], 9), YELLOW, { shade: 7, shadow: 4 }); },
  sofa(p) { p.cut('M-230 -30V-150Q-230 -200 -180 -200H180Q230 -200 230 -150V-30z', '#7fa7a0', { shade: 11, shadow: 6 }); p.cut(rect(-196, -104, 392, 72, 16), '#a3c7bf', { shade: 8 }); p.stroke('M0 -104V-34', 4.5); p.cut(rect(-262, -134, 62, 124, 20), '#7fa7a0', { shade: 7 }); p.cut(rect(200, -134, 62, 124, 20), '#7fa7a0', { shade: 7 }); },
  arch(p) { p.limb('M-170 0V-220Q-170 -390 0 -390Q170 -390 170 -220V0', 16, '#d9a26a'); [[-170, -90], [-172, -180], [-158, -270], [-106, -346], [-40, -384], [40, -384], [106, -346], [158, -270], [172, -180], [170, -90]].forEach(([x, y], i) => { p.cut(ell(x + 16, y + 10, 15, 9), GREEN, { w: 4, shade: 3 }); p.cut(star(x, y, 25, .72, 6), ['#f7c3bd', WHITE, CORAL][i % 3], { w: 4.5, shade: 4 }); p.mark(ell(x, y, 7), YELLOW); }); },
  heart(p, c = CORAL) { p.cut('M0 24C-52 -14 -34 -54 0 -28C34 -54 52 -14 0 24z', c, { shade: 6, shadow: 4 }); },
  mobile(p) { p.stroke('M0 -40V30M-120 30H120', 6); [[-120, CORAL], [-40, YELLOW], [40, BLUE], [120, LILAC]].forEach(([x, c], i) => { p.stroke(`M${x} 30V${76 + (i % 2) * 34}`, 3.5); const y = 104 + (i % 2) * 34; i % 2 ? p.cut(star(x, y, 30), c, { shade: 5 }) : p.cut(`M${x + 14} ${y - 26}A28 28 0 1 0 ${x + 14} ${y + 26}A34 34 0 0 1 ${x + 14} ${y - 26}z`, c, { shade: 4 }); }); },
  blocks(p) { [[-46, 0, GREEN], [14, 0, YELLOW], [-16, -56, '#f7c3bd']].forEach(([x, y, c], i) => { p.cut(rect(x - 27, y - 54, 54, 54, 7), c, { shade: 6, shadow: 3 }); i === 0 ? p.stroke(`M${x - 9} ${y - 16}L${x} ${y - 40}L${x + 9} ${y - 16}M${x - 6} ${y - 24}h12`, 5) : i === 1 ? p.cut(star(x, y - 27, 15), WHITE, { w: 4, shade: 0 }) : p.cut(ell(x, y - 27, 12), CORAL, { w: 4, shade: 0 }); }); },
  flower(p, c = CORAL) { p.stroke('M0 0Q-5 -34 0 -62', 6, '#5f9b7c'); p.cut('M0 -18Q22 -40 34 -24Q22 -8 0 -12z', GREEN, { w: 4, shade: 3 }); p.cut(star(0, -76, 27, .68, 7), c, { w: 4.5, shade: 4 }); p.mark(ell(0, -76, 8), YELLOW); },
  leaf(p, c = CORAL) { p.cut('M0 34Q-40 6 -26 -30Q-10 -24 0 -44Q10 -24 26 -30Q40 6 0 34z', c, { w: 4.5, shade: 5, shadow: 3 }); p.stroke('M0 48V-18', 3.5); },
  pie(p) { p.cut('M-74 -34H74L56 0H-56z', '#d9dbe6', { shade: 5 }); p.cut('M-80 -36Q-60 -86 0 -86Q60 -86 80 -36z', '#dc9a55', { shade: 8 }); p.stroke('M-34 -58L-18 -46M0 -70V-50M34 -58L18 -46', 5, dark('#dc9a55', .4)); },
  globe(p) { p.stroke('M-64 -30A84 84 0 0 0 58 -28M0 0V-14M-40 0H40', 8); p.cut(ell(0, -86, 62), BLUE, { shade: 9, shadow: 4 }); p.mark('M-44 -112Q-20 -142 4 -124Q8 -104 -14 -98Q-22 -78 -44 -84z', GREEN); p.mark('M12 -84Q42 -98 54 -74Q42 -42 22 -40Q8 -58 12 -84z', GREEN); },
  bubble(p, c = WHITE, turn = 1) { p.cut(`M-60 -96H60Q78 -96 78 -78V-34Q78 -16 60 -16H${turn > 0 ? 4 : 30}L${turn > 0 ? -26 : 34} 12L${turn > 0 ? -26 : 0} -16H-60Q-78 -16 -78 -34V-78Q-78 -96 -60 -96z`, c, { shade: 5, shadow: 4 }); p.solid(ell(-32, -56, 7)); p.solid(ell(0, -56, 7)); p.solid(ell(32, -56, 7)); },
  parasol(p) { p.stroke('M0 0L26 -240', 9); p.cut('M-104 -196Q-50 -304 30 -290Q120 -268 146 -164Q20 -230 -104 -196z', CORAL, { shade: 8, shadow: 4 }); p.mark('M-26 -214Q-6 -270 30 -288Q34 -240 32 -206Q0 -218 -26 -214z', WHITE); p.mark('M88 -190Q76 -250 32 -288Q112 -268 142 -168z', WHITE); },
  ball(p) { p.cut(ell(0, -42, 42), WHITE, { shade: 7, shadow: 4 }); p.mark('M0 -84Q-34 -62 -30 -13Q-12 0 0 0Q-16 -42 0 -84z', CORAL); p.mark('M0 -84Q34 -62 30 -13Q12 0 0 0Q16 -42 0 -84z', BLUE); },
  shelf(p) { p.cut(rect(-130, -14, 260, 18, 5), '#b98050', { shade: 4, shadow: 4 }); [[-108, 26, 84, CORAL], [-78, 22, 96, BLUE], [-52, 30, 76, YELLOW], [-18, 24, 92, LILAC], [60, 26, 88, GREEN]].forEach(([x, w, h, c]) => p.cut(rect(x, -14 - h, w, h, 4), c, { w: 4.5, shade: 5 })); p.cut(ell(34, -30, 16), '#f7c3bd', { w: 4.5, shade: 4 }); },
  cards(p) { [[-26, -16, '#cfe3f4'], [0, 0, WHITE], [26, 15, '#ffe3a3']].forEach(([x, r, c]) => p.group(`translate(${x} -52) rotate(${r})`, () => { p.cut(rect(-30, -44, 60, 88, 7), c, { w: 4.5, shade: 5, shadow: 3 }); p.cut(star(0, 0, 15), CORAL, { w: 3.5, shade: 0 }); })); }
};
const floor = (p, c, y = 520) => hill(p, `M0 ${y}Q300 ${y - 16} 620 ${y}T1200 ${y - 4}V630H0z`, c);
const sun = (p, x, y, c = YELLOW) => { p.cut(star(x, y, 74, .8, 14), c, { w: 5, shade: 6 }); p.mark(ell(x, y, 45), light(c, .4)); };
const cloud = (p, x, y, s = 1) => at(p, x, y, s, () => p.cut('M-70 20Q-96 -20 -52 -30Q-40 -66 0 -54Q36 -76 56 -36Q98 -34 82 6Q80 20 66 20z', WHITE, { w: 4.5, shade: 6, shadow: 3 }));
const dots = (p, c, n = 24) => { for (let i = 0; i < n; i++) flat(p, ell((i * 197 + 40) % 1200, (i * 83 + 30) % 460, 3 + i % 4), c); };
export const sets = {
  party(p) { flat(p, 'M0 0H1200V630H0z', '#f7d3c4'); dots(p, '#fbe6dc'); floor(p, '#e9a58f'); things.bunting(p); at(p, 120, 540, 1.15, () => things.balloons(p)); at(p, 1080, 560, 1.1, () => things.gift(p, BLUE)); at(p, 985, 590, .8, () => things.gift(p, LILAC)); },
  cake(p) { flat(p, 'M0 0H1200V630H0z', '#fbe3a8'); dots(p, '#fff1cb'); floor(p, '#eebf74'); things.bunting(p); at(p, 1070, 545, 1.35, () => things.cake(p)); at(p, 110, 550, 1.1, () => things.balloons(p)); at(p, 200, 590, .8, () => things.gift(p, CORAL)); },
  xmas(p) { flat(p, 'M0 0H1200V630H0z', '#a9c9dc'); dots(p, '#ffffff', 40); hill(p, 'M0 430Q260 340 560 420T1200 380V630H0z', '#d3e6ee'); at(p, 90, 480, 1.2, () => things.pine(p, '#4f8a78')); at(p, 1000, 470, 1, () => things.pine(p, '#6ea58f')); floor(p, '#f7fbfb', 500); at(p, 1095, 545, 1.65, () => things.xmasTree(p)); at(p, 150, 590, .95, () => things.gift(p, CORAL)); at(p, 960, 600, .7, () => things.gift(p, GREEN)); },
  halloween(p) { flat(p, 'M0 0H1200V630H0z', '#6b4d8f'); p.raw(`<circle cx="960" cy="130" r="82" fill="#f7e3a3"/><circle cx="930" cy="112" r="82" fill="#f7e3a3" opacity=".25"/>`); dots(p, '#a98cc6', 26); hill(p, 'M0 440Q300 350 640 440T1200 400V630H0z', '#533a72'); [[220, 120], [330, 170], [760, 100]].forEach(([x, y]) => p.solid(`M${x} ${y}q-16 -20 -40 -8q10 4 8 18q14 -8 24 6q4 6 8 6t8 -6q10 -14 24 -6q-2 -14 8 -18q-24 -12 -40 8z`, PLUM)); floor(p, '#432e60'); at(p, 130, 570, 1.25, () => things.pumpkin(p)); at(p, 1070, 580, 1.4, () => things.pumpkin(p)); at(p, 950, 600, .8, () => things.pumpkin(p)); },
  easter(p) { flat(p, 'M0 0H1200V630H0z', '#cfe8f2'); sun(p, 1050, 110); cloud(p, 210, 130, 1.1); cloud(p, 760, 90, .8); hill(p, 'M0 430Q280 330 620 430T1200 390V630H0z', '#b5dcb4'); floor(p, '#8fc98f'); [[90, 560, CORAL], [1130, 550, LILAC], [1010, 590, YELLOW]].forEach(([x, y, c]) => at(p, x, y, 1.1, () => things.flower(p, c))); [[180, 595, LILAC], [250, 605, CORAL], [1070, 605, BLUE]].forEach(([x, y, c]) => at(p, x, y, 1.05, () => things.egg(p, c))); },
  thanks(p) { flat(p, 'M0 0H1200V630H0z', '#f7d9a4'); hill(p, 'M0 420Q300 330 640 420T1200 380V630H0z', '#eab56e'); floor(p, '#cd8449'); [[100, 110, CORAL, 20], [260, 190, YELLOW, -24], [900, 90, '#dc9a55', 40], [1100, 180, CORAL, -12], [620, 70, YELLOW, 12]].forEach(([x, y, c, r]) => at(p, x, y, 1.1, () => things.leaf(p, c), r)); at(p, 1070, 570, 1.35, () => things.pie(p)); at(p, 130, 575, 1.1, () => { things.pumpkin(p); }); },
  camp(p) { flat(p, 'M0 0H1200V630H0z', '#4c6a8c'); dots(p, '#a9c3da', 34); p.cut('M190 60A64 64 0 1 0 230 176A78 78 0 0 1 190 60z', '#f7e3a3', { shade: 6 }); hill(p, 'M0 420Q300 330 640 420T1200 380V630H0z', '#3f7565'); [[60, 1], [330, .85], [820, .9], [1160, 1.15]].forEach(([x, s]) => at(p, x, 480, s, () => things.pine(p, '#4f8a78'))); floor(p, '#6fae83'); at(p, 1010, 555, 1.15, () => things.tent(p)); at(p, 130, 590, 1.05, () => things.fire(p)); },
  road(p) { flat(p, 'M0 0H1200V630H0z', '#cfe8f2'); sun(p, 150, 110); cloud(p, 520, 90, .9); cloud(p, 980, 130, 1.1); hill(p, 'M0 400Q240 280 560 400T1200 350V630H0z', '#b5dcb4'); hill(p, 'M0 470Q340 400 700 470T1200 450V630H0z', '#8fc98f'); flat(p, 'M0 540H1200V630H0z', '#6d6480'); p.stroke('M30 588H150M250 588H370M470 588H590M690 588H810M910 588H1030M1130 588H1200', 8, '#f7e3a3'); at(p, 985, 580, 1.2, () => things.car(p)); },
  class(p) { flat(p, 'M0 0H1200V630H0z', '#fbe9bd'); at(p, 600, 385, 1.2, () => things.board(p)); floor(p, '#e2b985'); at(p, 150, 235, .85, () => things.shelf(p)); at(p, 1080, 590, 1.25, () => things.desk(p)); at(p, 1120, 475, .75, () => things.globe(p)); at(p, 990, 475, .7, () => things.blocks(p)); },
  office(p) { flat(p, 'M0 0H1200V630H0z', '#d9e3ec'); at(p, 220, 440, 1.05, () => things.window(p)); at(p, 960, 230, 1, () => things.shelf(p)); floor(p, '#b3c3d3'); at(p, 1040, 595, 1.35, () => things.desk(p)); at(p, 1010, 471, .95, () => things.laptop(p)); at(p, 1140, 471, .8, () => things.mug(p)); },
  rain(p) { flat(p, 'M0 0H1200V630H0z', '#e7d5e6'); at(p, 230, 460, 1.2, () => things.window(p, true)); at(p, 860, 220, .95, () => things.shelf(p)); floor(p, '#c39fc4'); at(p, 1100, 560, 1.3, () => things.lamp(p)); at(p, 110, 600, .95, () => things.blocks(p)); },
  home(p) { flat(p, 'M0 0H1200V630H0z', '#f8e2cf'); at(p, 930, 210, 1.05, () => things.shelf(p)); at(p, 250, 420, .95, () => things.window(p)); floor(p, '#e0a98a'); at(p, 600, 535, 1.2, () => things.sofa(p)); at(p, 1110, 565, 1.25, () => things.lamp(p)); },
  wedding(p) { flat(p, 'M0 0H1200V630H0z', '#fbe3e0'); dots(p, '#ffffff', 30); hill(p, 'M0 440Q300 380 640 440T1200 420V630H0z', '#cfe3c4'); floor(p, '#a9cf9f'); at(p, 600, 560, 1.28, () => things.arch(p)); [[120, 130, 20], [1070, 110, -16], [220, 250, -8]].forEach(([x, y, r]) => at(p, x, y, 1.05, () => things.heart(p), r)); [[80, 580, CORAL], [1120, 580, '#f7c3bd'], [1030, 600, LILAC]].forEach(([x, y, c]) => at(p, x, y, 1.1, () => things.flower(p, c))); },
  baby(p) { flat(p, 'M0 0H1200V630H0z', '#d5e6f2'); dots(p, '#eef6fa', 30); at(p, 600, 40, 1.15, () => things.mobile(p)); floor(p, '#a9c9dc'); at(p, 130, 595, 1.35, () => things.blocks(p)); at(p, 1080, 585, 1.15, () => things.gift(p, '#f7c3bd')); at(p, 1000, 600, .8, () => things.gift(p, YELLOW)); cloud(p, 130, 150); cloud(p, 1060, 170, 1.1); },
  summer(p) { flat(p, 'M0 0H1200V630H0z', '#bfe3ee'); sun(p, 170, 120); cloud(p, 860, 110); flat(p, 'M0 380H1200V630H0z', '#6fb3cf'); p.stroke('M60 420q20 -14 40 0t40 0M500 410q20 -14 40 0t40 0M840 432q20 -14 40 0t40 0', 5, '#cfe8f2'); hill(p, 'M0 500Q300 440 640 490T1200 460V630H0z', '#f7dc9f'); at(p, 1010, 570, 1.3, () => things.parasol(p)); at(p, 120, 595, 1.1, () => things.ball(p)); },
  world(p) { flat(p, 'M0 0H1200V630H0z', '#cfe8d6'); dots(p, '#e4f3e8', 28); floor(p, '#8fc9a4'); at(p, 1080, 590, 1.45, () => things.globe(p)); at(p, 230, 190, 1.15, () => things.bubble(p, WHITE, 1)); at(p, 960, 170, 1, () => things.bubble(p, '#ffe3a3', -1)); at(p, 110, 600, 1, () => things.cards(p)); },
  garden(p) { flat(p, 'M0 0H1200V630H0z', '#d5ecf0'); sun(p, 1040, 110); cloud(p, 260, 120); hill(p, 'M0 430Q280 340 620 430T1200 390V630H0z', '#b5dcb4'); at(p, 90, 490, 1.05, () => things.pine(p)); at(p, 1150, 480, .95, () => things.pine(p)); floor(p, '#8fc98f'); [[70, 595, CORAL], [180, 610, YELLOW], [1100, 600, LILAC], [1010, 612, CORAL]].forEach(([x, y, c]) => at(p, x, y, 1, () => things.flower(p, c))); },
  table(p) { flat(p, 'M0 0H1200V630H0z', '#e6d8f0'); dots(p, '#f2eaf7', 26); things.bunting(p); floor(p, '#b79ad3'); at(p, 120, 595, 1.3, () => things.cards(p)); at(p, 1090, 585, 1.15, () => things.gift(p, YELLOW)); },
  quiet(p) { flat(p, 'M0 0H1200V630H0z', '#f6ead6'); dots(p, '#fffaf0', 22); floor(p, '#e6cda4'); at(p, 1060, 240, .95, () => things.shelf(p)); at(p, 120, 595, 1.1, () => things.cards(p)); }
};
/** cast: "id:pose" strings, spread from centre; first entries stand in front. */
export function drawScene(set, cast, prefix) {
  const p = new Paper(prefix); sets[set](p);
  const n = cast.length, size = n > 3 ? .84 : n === 3 ? .94 : 1.02, gap = n > 3 ? 205 : n === 3 ? 265 : 300;
  cast.map((c, i) => ({ c, x: 600 + (i - (n - 1) / 2) * gap, z: i % 2 })).sort((a, b) => b.z - a.z).forEach(({ c, x, z }, i) => {
    const [id, pose = 'primary'] = c.split(':'), sub = Object.assign(new Paper(prefix + i + '_'), {});
    body(sub, find(id), pose); p.raw(`<g transform="translate(${x - 200 * size} ${(z ? 592 : 610) - 456 * size}) scale(${size})">${sub.out.join('')}</g>`);
  });
  return p.svg(1200, 630);
}
export function drawHero() {
  // The friends around a shared table of printables. Taller than a card so it can lead the page.
  const p = new Paper('h'); const W = 1200, H = 860;
  p.raw(`<path d="M70 470C40 210 270 40 600 46C940 40 1170 220 1132 480C1120 720 960 800 600 800C240 800 90 720 70 470z" fill="#f7d3c4"/><path d="M150 480C140 270 330 130 600 134C880 130 1070 280 1050 490z" fill="#fbe3da"/>`);
  p.group('translate(60 70) scale(.9)', () => things.bunting(p));
  const put = (id, pose, x, y, s) => { const q = new Paper('h' + id.slice(0, 3)); body(q, find(id), pose, { extras: false }); p.raw(`<g transform="translate(${x} ${y}) scale(${s})">${q.out.join('')}</g>`); };
  put('oliver', 'welcome', 208, 168, .74); put('pip', 'celebrate', 452, 176, .76); put('remy', 'welcome', 716, 168, .74);
  put('milo', 'celebrate', 24, 322, .86); put('scout', 'welcome', 846, 316, .86);
  put('felix', 'welcome', 222, 322, .88); put('rosie', 'primary', 640, 318, .88); put('benny', 'primary', 420, 312, .93);
  // Table front with real printables on it
  p.raw(`<path d="M96 712Q600 640 1104 712L1150 846Q600 880 50 846z" fill="${PLUM}" opacity=".16" transform="translate(6 10)"/>`);
  p.cut('M96 706Q600 636 1104 706L1150 836Q600 876 50 836z', '#fffaf0', { shade: 10 });
  p.stroke('M74 806Q600 846 1126 806', 5, CORAL);
  const on = (x, y, r, s, d) => p.group(`translate(${x} ${y}) rotate(${r}) scale(${s})`, d);
  on(250, 752, -9, 1, () => { p.cut(rect(-86, -52, 172, 104, 6), WHITE, { w: 4.5, shadow: 4, shade: 4 }); for (let r = 0; r < 4; r++) for (let c = 0; c < 7; c++) p.mark(rect(-74 + c * 21.5, -42 + r * 21.5, 18, 18, 3), (r + c * 2) % 5 === 0 ? YELLOW : '#efe3f5', 2); });
  on(478, 762, 5, 1, () => { p.cut(rect(-80, -50, 160, 100, 6), WHITE, { w: 4.5, shadow: 4, shade: 4 }); p.stroke('M-64 -36H64V36H-30M-64 -36V36M-40 -14H40V14H-40V2', 5.5, '#5d8f79'); });
  on(712, 764, -5, 1, () => { p.cut(rect(-80, -50, 160, 100, 6), '#ffe3a3', { w: 4.5, shadow: 4, shade: 4 }); p.stroke('M-54 -22H50M-54 0H34M-54 22H44', 7, '#c98a4b'); });
  on(950, 750, 9, 1, () => { p.cut(rect(-84, -52, 168, 104, 6), WHITE, { w: 4.5, shadow: 4, shade: 4 }); const on2 = ['0011000', '1111110', '0010100', '0010111']; on2.forEach((row, r) => [...row].forEach((v, c) => +v && p.cut(rect(-74 + c * 21.5, -42 + r * 21.5, 20, 20, 2), r === 1 ? '#bfe0d0' : WHITE, { w: 3, shade: 0 }))); });
  return p.svg(W, H);
}
export function drawEmpty(id, kind) {
  const p = new Paper('e' + kind[0]);
  p.raw(`<path d="M30 330C20 130 170 40 320 46C480 40 600 150 580 330C560 440 440 470 310 468C160 470 40 440 30 330z" fill="${{ favorites: '#fbe3da', search: '#dcebf3', lost: '#e4efe0', done: '#fbeccb' }[kind]}"/>`);
  p.group('translate(130 -4) scale(.98)', () => body(p, find(id), { favorites: 'welcome', search: 'think', lost: 'think', done: 'celebrate' }[kind]));
  if (kind === 'favorites') at(p, 110, 250, 1.5, () => things.heart(p, CORAL), -14);
  if (kind === 'search') { at(p, 100, 420, 1, () => things.cards(p)); }
  if (kind === 'lost') { p.stroke('M60 440Q130 380 96 320T170 240', 6, CORAL); p.cut(ell(60, 440, 12), CORAL, { shade: 3 }); }
  if (kind === 'done') at(p, 520, 440, 1, () => things.gift(p, YELLOW));
  return p.svg(610, 540, '0 -58 610 540');
}
export { mix };
