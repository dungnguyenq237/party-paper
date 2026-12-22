// Poses and assembly. The same parts are reused in every pose; only joints, weight and face change.
import { Paper, ell, star, rect, dark, light, PLUM } from './kit.mjs';
import { props, both, mx, egg } from './friends.mjs';

const POSES = {
  primary: { lean: 0, lift: 0, tilt: -3, armL: 'M140 288Q104 312 118 346', armR: 'M260 288Q292 312 276 340', eyes: 'open', mouth: 'smile', prop: [226, 344, .98] },
  welcome: { lean: 4, lift: 0, tilt: 6, armL: 'M140 290Q96 322 112 362', armR: 'M260 286Q322 262 326 196', eyes: 'open', mouth: 'open', wave: true },
  celebrate: { lean: -5, lift: 30, tilt: -6, armL: 'M140 284Q78 246 74 176', armR: 'M260 284Q322 246 326 176', eyes: 'happy', mouth: 'open', confetti: true, kick: true },
  think: { lean: 3, lift: 0, tilt: 9, armL: 'M140 292Q132 352 210 338', armR: 'M260 294Q300 300 244 246', eyes: 'up', mouth: 'small', idea: true }
};
function eyes(p, f, mode) {
  const y = f.eyeY ?? 164, x = f.eyeX ?? 36, k = f.eyeR ?? 1;
  both(s => {
    const cx = mx(s, x);
    if (f.eyeWhite || f.bulge) p.mark(ell(cx, y, 17 * k, 18 * k), '#fffdf6');
    if (mode === 'happy') return p.stroke(`M${cx - 13 * k} ${y + 5}Q${cx} ${y - 15 * k} ${cx + 13 * k} ${y + 5}`, 6);
    const dx = mode === 'up' ? 4 : 0, dy = mode === 'up' ? -4 : 0;
    p.solid(ell(cx + dx, y + dy, 10.5 * k, 13 * k));
    p.raw(`<ellipse cx="${cx + dx - 3.5}" cy="${y + dy - 5}" rx="${3.8 * k}" ry="${4.6 * k}" fill="#fff"/><circle cx="${cx + dx + 4}" cy="${y + dy + 5}" r="1.9" fill="#fff"/>`);
    if (mode === 'up' || f.brows) p.stroke(`M${cx - 12} ${y - (mode === 'up' && s > 0 ? 30 : 24) * k}Q${cx} ${y - (mode === 'up' && s > 0 ? 38 : 30) * k} ${cx + 12} ${y - (mode === 'up' && s > 0 ? 32 : 24) * k}`, f.brows ? 7 : 4.5, f.brows ?? PLUM);
  });
}
function mouth(p, f, mode) {
  if (f.smileSide) return p.stroke('M160 206Q170 218 182 214', 5);
  const y = f.mouth; if (!y) return;
  const w = f.wide ? 46 : 17;
  if (mode === 'open') {
    const h = f.wide ? 34 : 24;
    p.raw(`<path d="M${200 - w} ${y}Q200 ${y + 8} ${200 + w} ${y}Q${200 + w * .8} ${y + h} 200 ${y + h}Q${200 - w * .8} ${y + h} ${200 - w} ${y}z" fill="${p.line ? '#fff' : '#7c2b3f'}" stroke="${p.edge}" stroke-width="4.5" stroke-linejoin="round"/>`);
    p.mark(ell(200, y + h - 6, w * .5, 5), '#ef8a8a', 2);
  } else if (mode === 'small') p.stroke(`M${200 - w * .5} ${y + 7}Q200 ${y + 2} ${200 + w * .6} ${y + 6}`, 5);
  else {
    p.stroke(f.wide ? `M${200 - w} ${y}Q200 ${y + 30} ${200 + w} ${y}` : `M${200 - w} ${y}Q${200 - w * .5} ${y + 12} 200 ${y + 1}Q${200 + w * .5} ${y + 12} ${200 + w} ${y}`, 5);
    if (f.tongue) p.cut(`M192 ${y + 6}h16v10a8 8 0 0 1 -16 0z`, '#ef8a8a', { w: 4, shade: 0 });
  }
  if (f.teeth) p.cut(rect(192, y + 4, 16, 13, 4), '#ffffff', { w: 3.5, shade: 0 });
}
export function head(p, f, eyesMode = 'open', mouthMode = 'smile') {
  f.ears?.(p); f.tuft?.(p);
  p.cut(f.head(), f.main, { shade: 9 });
  f.face(p);
  if (f.cheeks !== null) both(s => p.line || p.raw(`<ellipse cx="${mx(s, 62)}" cy="${(f.eyeY ?? 164) + 32}" rx="12" ry="8" fill="${f.cheeks ?? '#ef8f7a'}" opacity=".6"/>`));
  mouth(p, f, mouthMode); eyes(p, f, eyesMode);
  f.over?.(p); f.front?.(p); f.hat?.(p);
}
function hand(p, f, d, wing) {
  const [x, y] = d.match(/-?[\d.]+/g).slice(-2).map(Number), c = f.paw ?? (f.bird ? f.wing ?? f.main : f.main);
  p.limb(d, f.bird ? 30 : 25, f.bird ? f.wing ?? f.main : f.main);
  if (!f.bird) p.cut(ell(x, y, 19), c, { shade: 4 });
  return wing;
}
export function body(p, f, poseName, { extras = true } = {}) {
  const pose = POSES[poseName], w = f.bodyW ?? 74;
  if (!p.line && extras) p.raw(`<ellipse cx="200" cy="456" rx="${pose.lift ? 70 : 104}" ry="${pose.lift ? 8 : 13}" fill="${PLUM}" opacity="${pose.lift ? .12 : .18}"/>`);
  p.group(`translate(0 ${-pose.lift}) rotate(${pose.lean} 200 440)`, () => {
    f.back?.(p); f.tail?.(p);
    const foot = f.foot ?? f.main;
    both(s => { const y = pose.kick && s > 0 ? 428 : 442; p.cut(f.bird ? `M${mx(s, 14)} ${y - 6}Q${mx(s, 40)} ${y - 26} ${mx(s, 66)} ${y - 4}Q${mx(s, 72)} ${y + 12} ${mx(s, 56)} ${y + 10}L${mx(s, 40)} ${y + 6}L${mx(s, 24)} ${y + 11}Q${mx(s, 8)} ${y + 10} ${mx(s, 14)} ${y - 6}z` : ell(mx(s, 40), y - 4, 34, 19), foot, { shade: 5 }); });
    p.cut(egg(w), f.main, { shade: 9, shadow: 5 });
    p.mark(ell(200, 362, f.bellyW ?? w * .62, 62), f.belly);
    if (f.plates) p.stroke('M158 336H242M156 372H244M200 306V420', 4, '#cdb878');
    if (f.feathers) p.stroke('M172 336q8 10 16 0m24 0q8 10 16 0M160 362q8 10 16 0m16 0q8 10 16 0m16 0q8 10 16 0M176 388q8 10 16 0m16 0q8 10 16 0', 4, '#c58b4e');
    if (poseName !== 'think') hand(p, f, pose.armL);
    f.wear?.(p);
    if (poseName === 'primary') hand(p, f, pose.armR);
    p.group(`rotate(${pose.tilt} 200 236)`, () => p.group('translate(0 9)', () => head(p, f, pose.eyes, pose.mouth)));
    if (poseName === 'think') { hand(p, f, pose.armL); hand(p, f, pose.armR); }
    else if (poseName !== 'primary') hand(p, f, pose.armR);
    if (pose.prop) {
      p.group(`translate(${pose.prop[0] - 26} ${pose.prop[1] + 6}) scale(${pose.prop[2]})`, () => props[f.prop](p));
      // Fingers overlap the prop so it reads as held.
      if (f.bird) { p.limb('M128 372Q134 378 142 378', 20, f.wing ?? f.main); p.limb('M276 376Q268 382 260 380', 20, f.wing ?? f.main); }
      else { p.cut(ell(126, 372, 17), f.paw ?? f.main, { shade: 4 }); p.cut(ell(272, 376, 17), f.paw ?? f.main, { shade: 4 }); }
    }
  });
  if (!extras) return;
  if (pose.wave) p.stroke('M356 158q14 10 14 28M340 140q8 -4 14 -2', 5, f.accent);
  if (pose.confetti) [[24, 96, '#e2644a', 20], [62, 22, '#f4c653', -30], [330, 8, '#8fc4dd', 14], [378, 74, '#8fc9a4', 40], [30, 200, '#b79ad3', 60], [372, 214, '#f4c653', 12]].forEach(([x, y, c, t], i) => p.group(`translate(${x} ${y}) rotate(${t})`, () => p.cut(i % 3 === 1 ? star(0, 0, 14) : i % 3 ? ell(0, 0, 8) : rect(-8, -11, 16, 22, 3), c, { w: 3.5, shade: 2 })));
  if (pose.idea) { p.cut(ell(338, 74, 6), '#fffdf6', { w: 4, shade: 0 }); p.cut(ell(350, 50, 9), '#fffdf6', { w: 4, shade: 0 }); p.cut(star(360, 4, 27), '#f4c653', { shade: 5, shadow: 3 }); }
}
export const poses = Object.keys(POSES);
export function drawFriend(f, pose = 'primary', { mode, prefix = f.id.slice(0, 5) + pose[0] } = {}) { const p = new Paper(prefix, mode); body(p, f, pose); return p; }
export function drawAvatar(f, { mode } = {}) { const p = new Paper(f.id.slice(0, 5) + 'a', mode); head(p, f); return p; }
export { dark, light };
