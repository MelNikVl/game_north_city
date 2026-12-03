// =====================================================================
// drawing: animals
// =====================================================================
function armA(c, ph) {
  if (c.pose === 'work') return .7 + Math.sin(T * 10 + c.seed) * .6;
  if (c.pose === 'wave' || c.pose === 'dance') return 2.3 + Math.sin(T * 8 + c.seed) * .4;
  if (c.pose === 'para') return 2.6;
  if (c.pose === 'swim') return 1.6 + Math.sin(T * 6 + c.seed) * 1.1;
  if (c.pose === 'skate' || c.pose === 'spin') return 1.2;
  if (c.pose === 'walk') return .3 + Math.sin(ph) * .3;
  if (c.prop === 'phone') return 0;
  return .15;
}
function eyes(pts, c) {
  const blink = c.sleeping || ((T + c.seed * 3) % 4.5) < .13;
  for (const [x, y] of pts) {
    if (blink) { line(x - 3, y, x + 3, y, INK, 2); continue; }
    el(x, y, 3.4, 3.8, '#fff', INK, 1.5); el(x + 1, y + .3, 1.9, 2.2, INK, null); el(x + 1.6, y - .8, .7, .7, '#fff', null);
  }
}
function scarf(c, x, y, w) {
  if (regionOf(c.x) === 'S' && !c.inside) { for (let i = 0; i <= 6; i++) { const a = i / 6; el(x - w + a * w * 2, y + Math.sin(a * Math.PI) * 4, 3.6, 3.6, i % 2 ? '#fff' : c.scarf, INK, 1); } return; }
  rr(x - w, y - 3.5, w * 2, 7, 3.5, c.scarf, INK, 1.5);
  const sw = Math.sin(T * 3 + c.seed) * 2 - WIND * 6 * c.dir;
  ctx.save(); ctx.translate(x - w + 5, y); ctx.rotate(clamp(sw * .08, -.9, .9)); rr(-3, 0, 6, 13, 3, c.scarf, INK, 1.5); ctx.restore();
}
function cheek(x, y) { el(x, y, 3.2, 2, 'rgba(255,120,140,.45)', null); }
function drawPenguin(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 4 : 0, a = armA(c, ph);
  el(-7 + leg, -2, 8, 4, '#f7a23b'); el(7 - leg, -2, 8, 4, '#f7a23b');
  ctx.save(); ctx.translate(-13, -34); ctx.rotate(a * .6); el(0, 11, 5, 13, '#2d3550'); ctx.restore();
  el(0, -27, 18, 26, '#2d3550'); el(4, -24, 12, 19, '#ffffff', null);
  scarf(c, 1, -34, 16); eyes([[3, -44], [11, -44]], c); cheek(14, -38);
  poly([[14, -41], [25, -38.5], [14, -35.5]], '#f7a23b', INK, 1.5);
  ctx.save(); ctx.translate(13, -33); ctx.rotate(-a); el(0, 11, 5, 13, '#2d3550'); ctx.restore();
}
function drawSeal(c, ph) {
  const a = armA(c, ph);
  ctx.save(); ctx.translate(-30, -8); ctx.rotate(Math.sin(T * 3 + c.seed) * .15);
  el(-6, -4, 8, 4, '#8ca2b8', INK, 1.5, -.5); el(-6, 4, 8, 4, '#8ca2b8', INK, 1.5, .5); ctx.restore();
  el(-4, -15, 28, 15, '#9fb3c8'); el(2, -11, 19, 8, '#c9d6e3', null);
  ctx.save(); ctx.translate(-6, -6); ctx.rotate(.5); el(0, 4, 4, 8, '#8ca2b8', INK, 1.5); ctx.restore();
  el(16, -30, 13, 12, '#9fb3c8'); scarf(c, 12, -20, 11);
  eyes([[14, -33], [22, -33]], c); cheek(24, -27); el(28, -28, 3.5, 2.6, INK, null);
  ctx.strokeStyle = INK; ctx.lineWidth = 1;
  for (const k of [-1, 0, 1]) { ctx.beginPath(); ctx.moveTo(27, -26); ctx.lineTo(37, -26 + k * 3); ctx.stroke(); }
  ctx.save(); ctx.translate(10, -10); ctx.rotate(-a * .8 + .2); el(4, 6, 4, 9, '#8ca2b8', INK, 1.5); ctx.restore();
}
function drawBear(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 4 : 0, a = armA(c, ph);
  el(-9 + leg, -5, 8, 6, '#f8f6f0'); el(10 - leg, -5, 8, 6, '#f8f6f0');
  ctx.save(); ctx.translate(-15, -32); ctx.rotate(a * .6); el(0, 10, 6, 12, '#f8f6f0'); ctx.restore();
  el(0, -25, 20, 21, '#f8f6f0'); el(3, -22, 12, 13, '#efe9dc', null);
  el(-4, -63, 5.5, 5.5, '#f8f6f0'); el(-4, -63, 2.5, 2.5, '#ffb3c1', null);
  el(14, -64, 5.5, 5.5, '#f8f6f0'); el(14, -64, 2.5, 2.5, '#ffb3c1', null);
  el(6, -51, 16, 14, '#f8f6f0'); scarf(c, 4, -38, 15);
  el(17, -47, 7.5, 5.5, '#efe9dc', INK, 1.5); el(21, -49, 3.4, 2.5, INK, null);
  eyes([[5, -54], [13, -54]], c); cheek(16, -42);
  ctx.save(); ctx.translate(15, -32); ctx.rotate(-a); el(0, 10, 6, 12, '#f8f6f0'); ctx.restore();
}
function drawDeer(c, ph) {
  const mv = c.pose === 'walk', sw = mv ? Math.sin(ph) * 5 : 0;
  for (const [x, s] of [[-16, sw], [-8, -sw], [10, -sw], [18, sw]]) { line(x, -28, x + s, -2, '#8a5a3c', 5); el(x + s, -1, 3.5, 2.5, '#4a3324', null); }
  el(-22, -40, 4, 5, '#f3e3cf', INK, 1.5); el(0, -34, 24, 13, '#b07a4f'); el(2, -29, 16, 6, '#e8c9a5', null);
  const nod = c.pose === 'work' ? Math.sin(T * 9 + c.seed) * 3 : (c.pose === 'dance' || c.pose === 'wave' ? Math.sin(T * 7) * 3 : 0);
  poly([[10, -42], [18, -60 + nod], [28, -58 + nod], [22, -38]], '#b07a4f', INK, 2);
  ctx.save(); ctx.translate(0, nod);
  ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath();
  ctx.moveTo(19, -67); ctx.lineTo(13, -84); ctx.moveTo(15, -78); ctx.lineTo(7, -82); ctx.moveTo(14, -81); ctx.lineTo(18, -90);
  ctx.moveTo(26, -68); ctx.lineTo(30, -86); ctx.moveTo(29, -79); ctx.lineTo(37, -83); ctx.moveTo(30, -84); ctx.lineTo(27, -92); ctx.stroke();
  el(14, -64, 6, 3, '#b07a4f', INK, 1.5, -.5); el(24, -60, 11, 9, '#b07a4f'); el(32, -56, 7, 5.5, '#e8c9a5', INK, 1.5); el(37, -58, 3.2, 2.6, '#4a3324', null);
  eyes([[25, -63]], c); cheek(28, -55); ctx.restore();
  scarf(c, 17, -46, 10);
}
function drawMonkey(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 4 : 0, a = armA(c, ph);
  ctx.beginPath(); ctx.moveTo(-12, -14); ctx.bezierCurveTo(-34, -10, -40, -40, -26, -46); ctx.bezierCurveTo(-18, -50, -16, -40, -22, -38);
  ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
  el(-7 + leg, -3, 7, 4, '#7a5532'); el(8 - leg, -3, 7, 4, '#7a5532');
  ctx.save(); ctx.translate(-13, -34); ctx.rotate(a * .6); el(0, 11, 4.5, 13, '#9b6b43'); ctx.restore();
  el(0, -24, 15, 19, '#9b6b43'); el(3, -21, 9, 13, '#e8c9a5', null);
  el(-8, -52, 7, 7, '#9b6b43'); el(-8, -52, 3.5, 3.5, '#e8c9a5', null); el(20, -52, 7, 7, '#9b6b43'); el(20, -52, 3.5, 3.5, '#e8c9a5', null);
  el(6, -48, 14, 13, '#9b6b43'); el(9, -44, 10, 8.5, '#e8c9a5', INK, 1.2);
  scarf(c, 3, -33, 12); eyes([[4, -50], [12, -50]], c); cheek(15, -41);
  ctx.beginPath(); ctx.arc(10, -42, 4, .2, Math.PI - .2); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.save(); ctx.translate(13, -33); ctx.rotate(-a); el(0, 11, 4.5, 13, '#9b6b43'); ctx.restore();
}
function drawTurtle(c, ph) {
  const mv = c.pose === 'walk', sw = mv ? Math.sin(ph) * 3 : 0, a = armA(c, ph);
  for (const [x, s] of [[-18, sw], [-6, -sw], [8, -sw], [18, sw]]) el(x + s, -3, 6, 5, '#8fcf6a');
  el(-26, -10, 5, 3, '#8fcf6a');
  ctx.beginPath(); ctx.moveTo(14, -14); ctx.quadraticCurveTo(24, -30, 26, -30); ctx.lineTo(30, -24); ctx.quadraticCurveTo(24, -14, 20, -10); ctx.closePath(); ctx.fillStyle = '#a8d672'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  el(28, -33, 11, 10, '#a8d672'); eyes([[27, -36], [33, -36]], c); cheek(34, -30);
  ctx.beginPath(); ctx.arc(31, -31, 3.5, .3, Math.PI - .3); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke();
  scarf(c, 22, -22, 7);
  ctx.beginPath(); ctx.ellipse(-2, -10, 26, 25, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#5fae58'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  for (const [x, y] of [[-12, -22], [2, -27], [10, -16], [-6, -13], [-18, -12]]) el(x, y, 6, 4.5, '#8fcf6a', 'rgba(43,58,85,.35)', 1);
  rr(-28, -12, 56, 6, 3, '#e8d27a', INK, 1.5);
  ctx.save(); ctx.translate(16, -12); ctx.rotate(-a * .7); el(3, 5, 4, 7, '#8fcf6a', INK, 1.5); ctx.restore();
}
function drawSled(x, y) {
  ctx.beginPath(); ctx.moveTo(x - 26, y - 1); ctx.lineTo(x + 22, y - 1); ctx.quadraticCurveTo(x + 32, y - 1, x + 30, y - 10);
  ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 2.5; ctx.stroke();
  rr(x - 24, y - 11, 46, 6, 3, '#e05a47', INK, 1.5);
  line(x - 14, y - 5, x - 14, y - 1, '#7a5532', 2); line(x + 10, y - 5, x + 10, y - 1, '#7a5532', 2);
}
function drawHat(c) {
  const [tx, ty] = c.spec.head;
  switch (c.hat) {
    case 'hardhat': ctx.beginPath(); ctx.arc(tx, ty + 2, 11, Math.PI, 0); ctx.fillStyle = '#ffd93d'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); rr(tx - 14, ty, 28, 4, 2, '#ffd93d', INK, 1.5); break;
    case 'cap': ctx.beginPath(); ctx.arc(tx, ty + 2, 10, Math.PI, 0); ctx.fillStyle = '#4d96ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); rr(tx, ty, 18, 4, 2, '#4d96ff', INK, 1.5); break;
    case 'party': poly([[tx - 9, ty + 2], [tx + 2, ty - 24], [tx + 11, ty + 2]], '#ff8fab', INK, 1.5); line(tx - 4, ty - 6, tx + 7, ty - 8, '#ffd93d', 2.5); el(tx + 2, ty - 25, 3.5, 3.5, '#ffd93d', INK, 1); break;
    case 'post': ctx.beginPath(); ctx.arc(tx, ty + 2, 10, Math.PI, 0); ctx.fillStyle = '#2d5fb0'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); rr(tx - 2, ty, 18, 4, 2, '#2d5fb0', INK, 1.2); el(tx, ty - 4, 3, 3, '#ffd93d', null); break;
    case 'mask': rr(tx - 6, ty + 4, 24, 9, 4, c.maskCol || '#ff8fab', INK, 1.2); el(tx + 1, ty + 8, 3, 2.5, '#fff', null); el(tx + 11, ty + 8, 3, 2.5, '#fff', null); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(tx + 2 + k * 5, ty + 2); ctx.rotate(-.5 + k * .4); el(0, -12, 3.5, 12, SCARF[(k * 3 + 1) % 10], INK, 1); ctx.restore(); } break;
    case 'snorkel': rr(tx - 6, ty + 3, 24, 11, 5, '#bfe3f5', INK, 1.5); rr(tx - 10, ty - 16, 5, 24, 2, '#ffd93d', INK, 1); break;
    case 'chef': rr(tx - 11, ty - 2, 22, 7, 3, '#fff', INK, 1.4); el(tx - 6, ty - 8, 7, 7, '#fff', INK, 1.4); el(tx + 6, ty - 8, 7, 7, '#fff', INK, 1.4); el(tx, ty - 12, 8, 8, '#fff', INK, 1.4); break;
    case 'straw': el(tx, ty + 1, 17, 4, '#f0d080', INK, 1.3); ctx.beginPath(); ctx.arc(tx, ty, 9, Math.PI, 0); ctx.fillStyle = '#f0d080'; ctx.fill(); ctx.stroke(); rr(tx - 9, ty - 3, 18, 3, 1, '#e05a47', null); break;
    case 'band': rr(tx - 12, ty - 2, 24, 5, 2, c.jersey || '#ff6b6b', INK, 1.2); break;
    case 'shades': rr(tx - 4, ty + 6, 9, 5, 2, '#2d3550', null); rr(tx + 6, ty + 6, 9, 5, 2, '#2d3550', null); line(tx + 4, ty + 8, tx + 7, ty + 8, '#2d3550', 1.5); break;
    case 'santa': ctx.beginPath(); ctx.moveTo(tx - 12, ty + 2); ctx.quadraticCurveTo(tx - 2, ty - 26, tx - 18, ty - 18); ctx.lineTo(tx + 12, ty + 2); ctx.closePath();
      ctx.fillStyle = '#e05a47'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); rr(tx - 14, ty - 1, 28, 6, 3, '#fff', INK, 1.2); el(tx - 18, ty - 18, 4, 4, '#fff', INK, 1); break;
  }
}
function drawHand(c) {
  const [hx, hy] = c.spec.hand, [tx, ty] = c.spec.head;
  switch (c.prop) {
    case 'wrench': ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(T * 9) * .6 - .3); rr(-2, -18, 4, 18, 2, '#9aa7b5', INK, 1.2); el(0, -20, 5, 4, '#9aa7b5', INK, 1.2); ctx.restore(); break;
    case 'pipe': ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(T * 5) * .3); rr(-3, -20, 6, 22, 2, '#c0c8d2', INK, 1.2); rr(-6, -22, 12, 5, 2, '#9aa7b5', INK, 1); ctx.restore(); break;
    case 'saw': ctx.save(); ctx.translate(hx, hy); ctx.rotate(.3 + Math.sin(T * 12) * .25); rr(-2, -4, 26, 8, 2, '#c7d0da', INK, 1.2); rr(-12, -5, 12, 10, 3, '#e05a47', INK, 1.2); ctx.restore(); break;
    case 'block': rr(hx - 8, hy - 18, 26, 16, 3, '#f5fbff', '#7fa9c9', 1.8); break;
    case 'phone': rr(tx + 5, ty + 9, 6, 12, 2, '#ff6b6b', INK, 1.2); break;
    case 'book': rr(hx - 3, hy - 9, 14, 11, 2, '#4d96ff', INK, 1.2); line(hx + 4, hy - 9, hx + 4, hy + 2, '#fff', 1); break;
    case 'pointer': line(hx, hy, hx + 22, hy - 22 + Math.sin(T * 2) * 4, '#9b6b43', 3); break;
    case 'ballot': rr(hx, hy - 12, 12, 15, 1, '#fff', INK, 1.2); line(hx + 3, hy - 4, hx + 6, hy - 1, '#4d96ff', 1.5); line(hx + 6, hy - 1, hx + 10, hy - 8, '#4d96ff', 1.5); break;
    case 'popcorn': for (let k = 0; k < 4; k++) el(hx + 1 + k * 3, hy - 13 - (k % 2) * 2, 3, 3, '#fff3b0', INK, 1);
      poly([[hx - 4, hy - 12], [hx + 14, hy - 12], [hx + 11, hy + 2], [hx - 1, hy + 2]], '#ff6b6b', INK, 1.2); break;
    case 'pancake': el(hx + 6, hy, 12, 4, '#fff', INK, 1.2); for (let k = 0; k < 3; k++) el(hx + 6, hy - 3 - k * 3, 9, 2.6, '#f2b84b', '#c98a2a', 1); break;
    case 'stick': ctx.save(); ctx.translate(hx, hy); ctx.rotate(-.25 + Math.sin(T * 6 + c.seed) * .15); rr(-22, -3, 44, 6, 3, '#9b6b43', INK, 1.2); ctx.restore(); break;
    case 'branch': ctx.save(); ctx.translate(hx, hy - 6); ctx.rotate(-.3); poly([[-20, 0], [0, -9], [20, 0], [0, 9]], '#4f9e78', INK, 1.2); ctx.restore(); break;
    case 'gift': rr(hx - 4, hy - 18, 20, 18, 3, '#b983ff', INK, 1.3); line(hx + 6, hy - 18, hx + 6, hy, '#ffd93d', 3); el(hx + 3, hy - 20, 4, 3, '#ffd93d', null); el(hx + 9, hy - 20, 4, 3, '#ffd93d', null); break;
    case 'mug': rr(hx - 2, hy - 14, 12, 14, 3, '#ff8a65', INK, 1.2); for (let k = 0; k < 2; k++) { const p = (T * .8 + k * .5) % 1; el(hx + 4 + Math.sin(p * 6) * 2, hy - 18 - p * 14, 2.5, 3, `rgba(255,255,255,${1 - p})`, null); } break;
    case 'fish': ctx.save(); ctx.translate(hx + 6, hy - 6); ctx.rotate(Math.sin(T * 8) * .3); el(0, 0, 11, 5, '#ffb347', INK, 1.2); poly([[-9, 0], [-16, -5], [-16, 5]], '#ffb347', INK, 1.2); el(5, -1, 1.3, 1.3, INK, null); ctx.restore(); break;
    case 'wire': el(hx + 4, hy - 6, 7, 7, null, '#ffb347', 3); line(hx + 10, hy - 6, hx + 20, hy - 14, '#ffb347', 2); break;
    case 'can': rr(hx - 4, hy - 14, 16, 12, 3, '#6bcb77', INK, 1.2); line(hx + 12, hy - 10, hx + 22, hy - 16, '#6bcb77', 3);
      if (c.pose === 'work') for (let k = 0; k < 3; k++) { const p = (T * 2 + k / 3) % 1; el(hx + 23 + p * 6, hy - 14 + p * 22, 1.8, 2.6, '#4d96ff', null); } break;
    case 'plank': ctx.save(); ctx.translate(hx, hy - 6); ctx.rotate(-.15); rr(-26, -4, 52, 8, 2, '#d9a06e', INK, 1.2); ctx.restore(); break;
    case 'hammer': ctx.save(); ctx.translate(hx, hy); ctx.rotate(c.pose === 'work' ? Math.sin(T * 12) * .7 - .4 : -.3); rr(-2, -18, 4, 18, 2, '#9b6b43', INK, 1); rr(-7, -22, 14, 6, 2, '#9aa7b5', INK, 1); ctx.restore(); break;
    case 'brush': ctx.save(); ctx.translate(hx, hy); ctx.rotate(Math.sin(T * 6) * .5); rr(-2, -16, 4, 14, 2, '#9b6b43', INK, 1); rr(-4, -22, 8, 7, 2, c.scarf, INK, 1); ctx.restore(); break;
    case 'log': ctx.save(); ctx.translate(hx - 4, hy - 14); rr(-30, -6, 60, 12, 6, '#9b6b43', INK, 1.3); el(30, 0, 5, 6, '#d9a06e', '#8a5a3c', 1.2); ctx.restore(); break;
    case 'sapling': rr(hx - 4, hy - 10, 14, 10, 2, '#c97a4a', INK, 1); line(hx + 3, hy - 10, hx + 3, hy - 22, '#3f8f6b', 2); el(hx + 3, hy - 24, 5, 4, '#6bcb77', INK, 1); break;
    case 'shovel': ctx.save(); ctx.translate(hx, hy); ctx.rotate(c.pose === 'work' ? Math.sin(T * 7) * .4 + .6 : .4); line(0, 0, 0, 26, '#9b6b43', 3); poly([[-6, 26], [6, 26], [4, 36], [-4, 36]], '#9aa7b5', INK, 1); ctx.restore(); break;
    case 'basket': {
      rr(hx - 4, hy - 12, 24, 14, 5, '#c9a13b', INK, 1.3); ctx.beginPath(); ctx.arc(hx + 8, hy - 12, 10, Math.PI, 0); ctx.strokeStyle = '#9b7a2a'; ctx.lineWidth = 2; ctx.stroke();
      for (let k = 0; k < Math.min(5, c.basket); k++) { const bx = hx + k * 4.5 - 1, by = hy - 14 - (k % 2) * 2; if (c.basketKind === 'berry') el(bx, by, 3.5, 3.5, k % 2 ? '#e0405a' : '#5a5ac8', INK, .8); else if (regionOf(c.x) !== 'S') { el(bx, by, 4, 3, k % 2 ? '#e05a47' : '#b97f52', INK, .8); } else el(bx, by, 3.5, 3, k % 2 ? '#ffb3c1' : '#fff3d6', INK, .8); }
      break;
    }
    case 'mailbag': rr(hx - 10, hy - 14, 20, 18, 5, '#9b6b43', INK, 1.3); rr(hx - 6, hy - 18, 12, 8, 1, '#fff', INK, 1); line(hx - 6, hy - 18, hx, hy - 13, INK, 1); line(hx + 6, hy - 18, hx, hy - 13, INK, 1); break;
    case 'bag': rr(hx - 6, hy - 16, 20, 18, 4, '#f2d7a8', INK, 1.3); line(hx + 2, hy - 16, hx + 6, hy - 30, '#e0a040', 4); el(hx + 10, hy - 17, 4, 4, '#ff6b6b', INK, 1); break;
    case 'flowers': for (let k = 0; k < 3; k++) { line(hx + 2, hy, hx - 4 + k * 6, hy - 18, '#3f8f6b', 1.5); el(hx - 4 + k * 6, hy - 20, 4.5, 4.5, ['#ff6b6b', '#ffd93d', '#ff8fab'][k], INK, 1); } poly([[hx - 4, hy - 6], [hx + 8, hy - 6], [hx + 4, hy + 4], [hx, hy + 4]], '#b983ff', INK, 1); break;
    case 'keys': el(hx + 4, hy - 6, 4, 4, null, '#ffd93d', 2); line(hx + 7, hy - 4, hx + 14, hy + 2, '#ffd93d', 2.5); break;
    case 'cup': rr(hx - 2, hy - 10, 12, 10, 3, '#fff', INK, 1.2); el(hx + 12, hy - 6, 3, 3, null, INK, 1.2); { const p = (T * .8) % 1; el(hx + 4, hy - 14 - p * 10, 2.5, 3, `rgba(255,255,255,${1 - p})`, null); } break;
    case 'balloon': { const bx = hx + 6 + Math.sin(T * 1.6 + c.seed) * 4, by = hy - 92; ctx.beginPath(); ctx.moveTo(hx + 2, hy - 2); ctx.quadraticCurveTo(hx + 12, hy - 40, bx, by + 22); ctx.strokeStyle = INK; ctx.lineWidth = 1; ctx.stroke(); el(bx, by, 15, 19, c.scarf, INK, 1.5); el(bx - 5, by - 7, 4, 6, 'rgba(255,255,255,.55)', null); poly([[bx - 3, by + 19], [bx + 3, by + 19], [bx, by + 24]], c.scarf, INK, 1); break; }
    case 'cotton': line(hx + 3, hy + 2, hx + 3, hy - 16, '#e8d5b0', 2); el(hx + 3, hy - 24, 11, 10, '#ffb3d1', INK, 1.2); el(hx - 1, hy - 27, 5, 4, '#ffd1e4', null); break;
    case 'icecream': poly([[hx - 2, hy - 14], [hx + 10, hy - 14], [hx + 4, hy + 2]], '#e8b878', INK, 1.2); el(hx + 4, hy - 17, 6, 5, '#ff8fab', INK, 1.2); el(hx + 4, hy - 23, 5, 4, '#fff3d6', INK, 1.2); break;
    case 'medal': line(tx - 6, ty + 14, tx + 2, ty + 26, '#4d96ff', 2.5); line(tx + 10, ty + 14, tx + 2, ty + 26, '#ff6b6b', 2.5); el(tx + 2, ty + 30, 6, 6, ['#ffd93d', '#d7dde4', '#e0a060'][(c.medal || 1) - 1], INK, 1.3); break;
    case 'ginger': ctx.save(); ctx.translate(hx + 5, hy - 10); el(0, -7, 5, 5, '#c98a4b', INK, 1.1); rr(-5, -3, 10, 11, 4, '#c98a4b', INK, 1.1); line(-8, 0, 8, 0, '#c98a4b', 3.5); line(-3, 2, 3, 2, '#fff', 1.2); el(-1.8, -8, .9, .9, '#fff', null); el(1.8, -8, .9, .9, '#fff', null); ctx.restore(); break;
    case 'ornament': el(hx + 4, hy - 8, 7, 7, '#ff6b6b', INK, 1.2); rr(hx + 1, hy - 17, 6, 3, 1, '#ffd93d', null); el(hx + 2, hy - 10, 2, 2, '#fff', null); break;
    case 'ribbon': ctx.beginPath(); ctx.moveTo(hx, hy - 10); for (let k = 1; k < 6; k++) ctx.lineTo(hx + k * 6, hy - 10 + Math.sin(T * 6 + k) * 5); ctx.strokeStyle = SCARF[Math.floor(c.seed * 3) % 10]; ctx.lineWidth = 4; ctx.stroke(); break;
    case 'bench': rr(hx - 18, hy - 12, 40, 7, 3, '#b97f52', INK, 1.2); line(hx - 12, hy - 5, hx - 12, hy + 2, INK, 1.5); line(hx + 16, hy - 5, hx + 16, hy + 2, INK, 1.5); break;
    case 'board': ctx.save(); ctx.translate(hx - 4, hy - 20); ctx.rotate(.15); el(0, 0, 9, 34, c.jersey || '#ff8a65', INK, 1.5); line(0, -30, 0, 30, '#fff', 2); ctx.restore(); break;
    case 'maracas': for (const k of [0, 1]) { ctx.save(); ctx.translate(hx + k * 10, hy - 6); ctx.rotate(Math.sin(T * 14 + k * 2) * .6); line(0, 0, 0, -12, '#8a5a3c', 2.5); el(0, -16, 6, 7, k ? '#ff6b6b' : '#ffd93d', INK, 1); ctx.restore(); } break;
    case 'marsh': line(hx, hy, hx + 26, hy - 26, '#8a5a3c', 2); el(hx + 28, hy - 28, 5, 4, '#fff6e6', INK, 1); break;
    case 'backpack': rr(-c.dir * 0 - 26, hy - 18, 16, 24, 5, '#e05a47', INK, 1.5); break;
    case 'bucketS': poly([[hx - 4, hy - 14], [hx + 12, hy - 14], [hx + 10, hy], [hx - 2, hy]], '#4d96ff', INK, 1.2); rr(hx - 5, hy - 16, 18, 4, 2, '#ffd93d', INK, 1); break;
    case 'rod': {
      const tipx = hx + 40, tipy = hy - 34 + Math.sin(T * 2) * 2;
      line(hx, hy, tipx, tipy, '#7a5532', 2.5);
      ctx.beginPath(); ctx.moveTo(tipx, tipy); ctx.lineTo(48, 4); ctx.strokeStyle = 'rgba(43,58,85,.6)'; ctx.lineWidth = 1; ctx.stroke();
      el(48, 3 + Math.sin(T * 4 + c.seed) * 1.5, 3, 3, '#ff6b6b', INK, 1); break;
    }
  }
}
function drawChar(c, x = c.x, y = c.y, s = 1) {
  const ph = c.anim * 9;
  let bob = 0;
  if (c.pose === 'walk') bob = Math.abs(Math.sin(ph)) * 3;
  else if (c.pose === 'dance') bob = Math.abs(Math.sin(T * 6 + c.seed)) * 9;
  else if (c.pose === 'wave') bob = Math.abs(Math.sin(T * 7)) * 4;
  ctx.save(); ctx.translate(x, y);
  if (c.diving && s === 1) { el(0, 0, 22, 7, null, 'rgba(255,255,255,.8)', 2); rr(-2, -26, 5, 24, 2, '#ffd93d', INK, 1); for (let k = 0; k < 3; k++) { const p = (T * 1.5 + k / 3) % 1; el(Math.sin(k * 2 + T) * 8, -30 - p * 30, 3 + p * 3, 3 + p * 3, null, `rgba(255,255,255,${1 - p})`, 1.5); } ctx.restore(); return; }
  if (c.pose === 'surf' && s === 1) { el(0, 4, 40, 9, 'rgba(255,255,255,.3)', 'rgba(255,255,255,.9)', 2); ctx.save(); ctx.rotate(Math.sin(T * 2 + c.seed) * .08); el(0, 0, 44, 7, c.jersey || '#ff8a65', INK, 2); line(-36, 0, 36, 0, '#fff', 2); ctx.restore(); ctx.translate(0, -6); }
  const swim = c.pose === 'swim' && s === 1;
  if (swim) { const r = 26 + Math.sin(T * 4 + c.seed) * 3; el(0, 2, r, 8, 'rgba(255,255,255,.25)', 'rgba(255,255,255,.85)', 2); el(0, 2, r + 14, 11, null, 'rgba(255,255,255,.4)', 1.5); }
  else if (!c.riding && c.pose !== 'para' && c.pose !== 'ride' && c.pose !== 'lie') shadow(0, 0, 24 * s * (s === 1 ? CHAR_K : 1), 6 * s);
  if (c === selObj()) el(0, 0, 32 * s, 10 * s, null, '#ff8a65', 3.5);
  if (c.climb) ctx.translate(0, -c.climb * s);
  if (c.ordered) star5(0, -c.spec.h * s - 8, 7, '#ffd93d');
  if (c.grade && s === 1) { const gy = -c.spec.h - 34 - Math.sin(Math.min(1, (4 - c.grade.t)) * Math.PI) * 6; el(0, gy, 15, 15, '#fff', '#e05a47', 3); text(String(c.grade.v), 0, gy + 1, 20, '#e05a47'); }
  if (has(c, 'pretty') && c.pose === 'stand' && s === 1 && Math.sin(T * 1.3 + c.seed * 5) > .85) star5(c.spec.head[0] * c.dir + 16, c.spec.head[1] - 14, 4, '#fff7a0', null);
  { const k = s === 1 ? CHAR_K : 1, st = c.pose === 'walk' ? Math.abs(Math.cos(ph)) * .05 : c.pose === 'stand' || c.pose === 'sit' ? Math.sin(T * 2.2 + c.seed * 7) * .018 : 0;
    ctx.scale(s * k * (1 - st * .6), s * k * (1 + st)); }
  if (swim) { ctx.beginPath(); ctx.rect(-80, -200, 160, 200); ctx.clip(); ctx.translate(0, c.spec.h * .55 + Math.sin(T * 3 + c.seed) * 2); }
  if (c.pose === 'lie') { ctx.translate(0, -18); ctx.rotate(-Math.PI / 2 * .94); ctx.translate(0, c.spec.h * .5); }
  if (c.pose === 'ride') {
    const top = -c.spec.h - 4;
    line(0, -74, 0, top, '#7a8799', 2.5); line(-24, top, 24, top, '#7a8799', 2.5); line(-24, top, -24, -2, '#7a8799', 2); line(24, top, 24, -2, '#7a8799', 2);
    rr(-28, -4, 56, 7, 3, '#4d96ff', INK, 1.5);
  }
  if (c.pose === 'para' && c.chute > 0) {
    const cw = 50 * c.chute, top = -c.spec.h - 70 * c.chute;
    ctx.strokeStyle = 'rgba(43,58,85,.6)'; ctx.lineWidth = 1.2;
    for (const k of [-1, -.4, .4, 1]) { ctx.beginPath(); ctx.moveTo(k * cw, top + 6); ctx.lineTo(k * 6, -c.spec.h * .55); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-cw, top + 8); ctx.quadraticCurveTo(0, top - 50 * c.chute, cw, top + 8); ctx.quadraticCurveTo(0, top - 4, -cw, top + 8); ctx.closePath();
    const g = ctx.createLinearGradient(-cw, 0, cw, 0); SCARF.forEach((col, i) => g.addColorStop(i / (SCARF.length - 1), col));
    ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  if (c.bucket) { rr(-40, -20, 18, 20, 3, '#9aa7b5', INK, 1.5); for (let k = 0; k < Math.min(4, c.bucket - 1); k++) el(-31 + (k % 2) * 4, -21 - k * 3, 5, 2.5, '#ffb347', INK, 1); }
  ctx.translate(0, -bob);
  if (c.pose === 'dance') ctx.rotate(Math.sin(T * 6 + c.seed) * .1);
  if (c.pose === 'skate') ctx.rotate(.12 * c.dir);
  if (c.pose === 'fall') ctx.rotate(-1.3 * c.dir);
  ctx.scale(c.dir, 1);
  if (c.prop === 'sled') { if (c.pose === 'sled') drawSled(0, 6); else if (c.pose !== 'ride') drawSled(-40, 0); }
  if (c.skate) { line(-16, 3, 14, 3, '#c7d0da', 3); line(-6, 3, 18, 3, '#9aa7b5', 2); }
  if (c.pose === 'sit' || c.pose === 'ride') ctx.scale(1, .88);
  c.spec.draw(c, ph);
  drawHat(c); drawHand(c);
  ctx.restore();
}

