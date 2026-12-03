// =====================================================================
// drawing: places
// =====================================================================
function drawTree(t) {
  ctx.save(); ctx.translate(t.x, t.y); ctx.scale(t.s, t.s);
  shadow(0, 2, 34, 8);
  rr(-6, -24, 12, 26, 3, '#8a5a3c');
  ctx.rotate(WIND * .03 + Math.sin(T * 1.5 + t.ph) * .015 * (1 + Math.abs(WIND) * 3));
  for (const [y, w] of [[-20, 44], [-58, 36], [-92, 26]]) {
    poly([[-w, y], [0, y - 50], [w, y]], '#4f9e78');
    poly([[-w * .45, y - 28], [0, y - 50], [w * .45, y - 28], [w * .15, y - 24], [-w * .1, y - 29]], '#fff', null);
  }
  if (t.decor) drawTreeDecor(t);   // toys on a decorated fir tree (05l-objects.js)
  ctx.restore();
}
function insideDraw(b, slots, furniture) {
  for (const s of slots.slice().sort((p, q) => p.y - q.y)) {
    const c = s.who;
    if (c && c.inside === b) drawChar(c, s.x + ((s === b.teacher) ? Math.sin(T * .6) * 14 : 0), s.y, .6);
    furniture(s);
  }
}
function drawSchool(b) {
  ctx.save(); ctx.translate(b.x, b.y);
  shadow(0, 4, 215, 16);
  rr(-22, -362, 44, 60, 6, '#f6c98a'); el(0, -335, 8, 9, '#ffd93d'); el(0, -326, 2.5, 2.5, INK, null);
  poly([[-30, -358], [0, -394], [30, -358]], '#e06a5a');
  rr(-190, -232, 380, 232, 10, '#f6c98a');
  for (let i = 0; i < 6; i++) line(-188, -20 - i * 36, 188, -20 - i * 36, 'rgba(200,140,80,.25)', 2);
  poly([[-212, -226], [0, -322], [212, -226]], '#e06a5a');
  ctx.beginPath(); ctx.moveTo(-180, -240); ctx.lineTo(0, -322); ctx.lineTo(180, -240); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  rr(-62, -280, 124, 32, 10, '#fff'); text('ШКОЛА', 0, -263, 22, '#e06a5a');
  rr(-176, -202, 292, 172, 10, '#fff3d6');
  rr(-166, -184, 78, 52, 4, '#3f7d5a', INK, 2); text('2+2=4', -127, -164, 14, '#fff', 800); text('А Б В', -127, -145, 11, '#fff', 800);
  rr(70, -190, 36, 30, 3, '#fff', INK, 1.5); el(88, -175, 10, 10, '#bfe3f5', INK, 1); line(88, -175, 88, -182, INK, 1.5); line(88, -175, 93, -175, INK, 1.5);
  line(-174, -34, 114, -34, '#e6c28d', 4);
  insideDraw(b, [b.teacher, ...b.slots], (s) => {
    if (s === b.teacher) return;
    rr(s.x - 33, s.y - 17, 30, 5, 2, '#c98a5a', INK, 1.3); line(s.x - 30, s.y - 12, s.x - 30, s.y, INK, 1.5); line(s.x - 6, s.y - 12, s.x - 6, s.y, INK, 1.5);
  });
  rr(-176, -202, 292, 172, 10, null, INK, 3);
  rr(134, -92, 44, 92, 8, '#a0603f'); el(168, -46, 3, 3, '#ffd93d', null);
  rr(132, -150, 48, 42, 6, '#bfe3f5'); line(156, -150, 156, -108); line(132, -129, 180, -129);
  rr(-205, -60, 20, 60, 3, '#9b6b43'); rr(-215, -64, 40, 8, 3, '#b97f52');
  ctx.restore();
}
function drawOffice(b) {
  ctx.save(); ctx.translate(b.x, b.y);
  shadow(0, 4, 185, 15);
  rr(-162, -312, 324, 312, 8, '#9fc1dd'); rr(-170, -322, 340, 18, 6, '#6d8fb0');
  rr(-60, -352, 120, 32, 10, '#fff'); text('ОФИС', 0, -335, 22, '#4d96ff');
  line(130, -322, 130, -380, INK, 2); line(130, -380, 150 + WIND * 6, -370, '#ff6b6b', 3);
  for (let r = 0; r < 2; r++) for (let k = 0; k < 5; k++) {
    const lit = Math.sin(k * 3.1 + r * 7 + Math.floor(T / 6)) > -.2;
    rr(-145 + k * 60, -292 + r * 52, 46, 38, 5, lit ? '#fff3c4' : '#d7ebf7', INK, 1.5);
  }
  rr(-150, -182, 232, 148, 8, '#eaf6ff'); line(-148, -36, 80, -36, '#b8d4ea', 4);
  insideDraw(b, b.slots, (s) => {
    rr(s.x + 3, s.y - 18, 40, 5, 2, '#8a96a8', INK, 1.3); rr(s.x + 16, s.y - 40, 24, 18, 3, '#2d3550', INK, 1.3);
    rr(s.x + 18, s.y - 38, 20, 13, 2, s.who ? '#7fd3ff' : '#55657d', null);
    line(s.x + 28, s.y - 22, s.x + 28, s.y - 18, INK, 2); line(s.x + 8, s.y - 13, s.x + 8, s.y, INK, 1.5); line(s.x + 38, s.y - 13, s.x + 38, s.y, INK, 1.5);
  });
  rr(-150, -182, 232, 148, 8, null, INK, 3);
  rr(98, -96, 46, 96, 6, '#5a7da0'); rr(104, -90, 34, 50, 4, '#bfe3f5', INK, 1.5); el(134, -40, 3, 3, '#ffd93d', null);
  ctx.restore();
}
function drawCafe(b) {
  ctx.save(); ctx.translate(b.x, b.y);
  shadow(0, 4, 260, 16);
  rr(-240, -210, 480, 210, 10, '#fbe3d2');
  rr(-250, -232, 500, 30, 8, '#8a5a3c');
  for (let i = 0; i < 10; i++) { const x = -240 + i * 48; poly([[x, -204], [x + 48, -204], [x + 48, -168], [x + 24, -158], [x, -168]], i % 2 ? '#fff' : '#ff6b6b', INK, 1.5); }
  rr(-130, -300, 260, 56, 18, '#fff'); text(b.name, 0, -272, 26, '#8a5a3c');
  rr(130, -330, 50, 46, 10, '#ff8a65'); rr(178, -320, 16, 22, 8, null, INK, 3);
  for (let k = 0; k < 3; k++) { const p = (T * .5 + k / 3) % 1; el(145 + k * 10 + WIND * p * 40, -340 - p * 40, 5, 7, `rgba(255,255,255,${.9 * (1 - p)})`, null); }
  for (const x of [-210, 70]) { rr(x, -140, 140, 100, 8, '#fff3c4'); line(x + 70, -140, x + 70, -40); for (let k = 0; k < 3; k++) el(x + 30 + k * 40, -60, 10, 6, '#ffb347', INK, 1); }
  rr(-30, -120, 60, 120, 8, '#8a5a3c'); el(18, -60, 4, 4, '#ffd93d', null);
  ctx.restore();
  for (const dx of [-190, 0, 190]) {
    ctx.save(); ctx.translate(b.x + dx, b.y + 100);
    rr(-4, -110, 8, 110, 3, '#9aa7b5'); poly([[-60, -100], [0, -132], [60, -100]], dx === 0 ? '#ffd93d' : '#ff8fab'); line(-60, -100, 60, -100);
    rr(-30, -30, 60, 8, 3, '#e8c9a5', INK, 1.5); line(0, -22, 0, 0, INK, 2);
    ctx.restore();
  }
}
function drawLift() {
  const n = 9;
  line(LIFT.x0, LIFT.y0 - 150, LIFT.x1, LIFT.y1 - 150, '#6d7a8c', 2.5);
  line(LIFT.x0 + 30, LIFT.y0 - 140, LIFT.x1 + 30, LIFT.y1 - 140, '#6d7a8c', 2.5);
  for (let i = 0; i <= 4; i++) { const [x, y] = liftPos(i / 4); const gy = i === 0 ? LIFT.y0 : i === 4 ? LIFT.y1 : hillY(x) + 12; rr(x - 5, y, 10, gy - y, 3, '#9aa7b5', INK, 1.5); line(x - 10, y, x + 40, y + 10, INK, 3); }
  for (let i = 0; i < n; i++) {
    const u = (T * (1 / 13) + i / n) % 1, [x, y] = liftPos(u);
    line(x, y, x, y + 70, '#7a8799', 2); rr(x - 20, y + 66, 40, 7, 3, '#4d96ff', INK, 1.5);
    const [x2, y2] = liftPos(1 - u); line(x2 + 30, y2 + 10, x2 + 30, y2 + 80, '#7a8799', 2); rr(x2 + 10, y2 + 76, 40, 7, 3, '#ff8a65', INK, 1.5);
  }
  rr(LIFT.x0 - 60, LIFT.y0 - 80, 120, 80, 8, '#ff8a65'); rr(LIFT.x0 - 40, LIFT.y0 - 60, 34, 28, 4, '#bfe3f5', INK, 1.5);
  rr(LIFT.x0 - 70, LIFT.y0 - 110, 140, 26, 8, '#fff'); text('ПОДЪЁМНИК', LIFT.x0, LIFT.y0 - 97, 14, '#ff8a65');
}
function drawToilet(s) {
  ctx.save(); ctx.translate(s.x, s.y);
  if (s.puddle > .02) el(10, 6, 50 * s.puddle + 10, 12 * s.puddle + 3, 'rgba(110,170,230,.55)', null);
  shadow(0, 3, 38, 8);
  rr(-32, -96, 64, 96, 8, '#bfe3f5'); rr(-26, -88, 52, 86, 6, '#eaf6ff', INK, 1.5);
  rr(-40, -104, 80, 14, 6, '#4d96ff'); text('WC', 0, -97, 11, '#fff');
  const lidOpen = s.state === 'fixing' && s.stage >= 1;
  rr(6, -52, 14, 22, 3, '#fff', INK, 1.5);
  if (lidOpen) { ctx.save(); ctx.translate(20, -54); ctx.rotate(-.9); rr(-14, -4, 16, 4, 2, '#fff', INK, 1.2); ctx.restore(); }
  else rr(4, -55, 18, 4, 2, '#fff', INK, 1.2);
  line(13, -30, 13, -24, s.state === 'fixing' && s.stage >= 2 ? '#ffd93d' : '#9aa7b5', 3);
  el(0, -22, 15, 7, '#fff', INK, 1.5); rr(-8, -22, 16, 20, 4, '#fff', INK, 1.5); el(0, -24, 11, 4, '#bfe3f5', INK, 1);
  if (s.state === 'fixing' && s.stage >= 3) { ctx.save(); ctx.translate(0, -24); ctx.rotate(T * 6); for (let k = 0; k < 3; k++) { ctx.rotate(2.1); line(0, 0, 8, 0, '#4d96ff', 2); } ctx.restore(); }
  if (s.state === 'broken') {
    for (let i = 0; i < 7; i++) { const ph = (T * 1.6 + i / 7) % 1, a = -Math.PI / 2 + (i - 3) * .35;
      el(Math.cos(a) * 44 * ph, -26 + Math.sin(a) * 44 * ph + ph * ph * 44, 2.5, 3.5, `rgba(77,150,255,${1 - ph})`, null); }
  }
  if (s.shine > 0) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + T * 2; star5(Math.cos(a) * 30, -45 + Math.sin(a) * 24, 6, '#ffd93d', null); }
  ctx.restore();
}
function drawIgloo(g) {
  if (g.state === 'empty') return;
  const R = 78, Hh = 70;
  ctx.save(); ctx.translate(g.x, g.y);
  if (g.state === 'melting') { ctx.globalAlpha = Math.max(0, g.fade); ctx.scale(1, .4 + g.fade * .6); }
  shadow(0, 3, R + 16, 12);
  const done = g.state !== 'site';
  if (!done) {
    ctx.setLineDash([6, 6]); el(0, 0, R, 13, null, '#9cc3de', 2); ctx.setLineDash([]);
    for (let k = 0; k < g.pile; k++) rr(98 + (k % 2) * 22, -12 - Math.floor(k / 2) * 13, 24, 13, 3, '#f5fbff', '#7fa9c9', 1.5);
    el(185, 50, 46, 14, '#e4f0f9', '#a9cbe3', 1.5); rr(165, 34, 40, 16, 4, '#f5fbff', '#a9cbe3', 1.2);
    if (g.blocks > 13) { line(-92, 0, -70, -70, '#9b6b43', 3); line(-80, 0, -58, -70, '#9b6b43', 3); for (let k = 1; k < 5; k++) line(-90 + k * 4.4, -k * 14, -78 + k * 4.4, -k * 14, '#9b6b43', 2.5); }
  }
  for (let k = 0; k < g.blocks; k++) {
    const b = blockPos(k), age = T - g.pop, popS = (k === g.blocks - 1 && age < .4) ? 1 + Math.sin(age / .4 * Math.PI) * .25 : 1;
    ctx.save(); ctx.translate(b.x + b.w / 2, b.y + 5.75); ctx.scale(popS, popS);
    rr(-b.w / 2 + 1, -5.75, b.w - 2, 11, 3, '#f5fbff', '#8fb6d4', 1.4); ctx.restore();
  }
  if (done) {
    ctx.beginPath(); ctx.ellipse(0, 0, R, Hh, 0, Math.PI, 0); ctx.strokeStyle = '#7fa9c9'; ctx.lineWidth = 2.5; ctx.stroke();
    el(-24, -44, 16, 9, 'rgba(255,255,255,.75)', null, 0, -.5);
    ctx.beginPath(); ctx.ellipse(R * .55, 0, 28, 32, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#eef6fc'; ctx.fill(); ctx.strokeStyle = '#7fa9c9'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(R * .55 + 4, 0, 14, 20, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = SUN.dark > .2 ? '#ffe9a0' : '#5a7da0'; ctx.fill();
    line(0, -Hh, 0, -Hh - 30, INK, 2);
    poly([[0, -Hh - 30], [20 + Math.sin(T * 3 + g.x) * 3 + WIND * 8, -Hh - 24], [0, -Hh - 18]], g.flag, INK, 1.5);
  }
  ctx.restore();
}
// ---------- new animals ----------
function drawPanda(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 4 : 0, a = armA(c, ph), K = '#2d3550';
  el(-9 + leg, -5, 8, 6, K); el(10 - leg, -5, 8, 6, K);
  ctx.save(); ctx.translate(-15, -32); ctx.rotate(a * .6); el(0, 10, 6, 12, K); ctx.restore();
  el(0, -25, 20, 21, '#ffffff'); rr(-19, -40, 38, 12, 6, K, null);
  el(-4, -63, 6, 6, K); el(15, -64, 6, 6, K);
  el(6, -51, 16, 14, '#ffffff'); el(4, -53, 5, 6.5, K, null, 0, .5); el(13, -53, 5, 6.5, K, null, 0, -.5);
  scarf(c, 4, -38, 15); eyes([[5, -53], [13, -53]], c); el(17, -46, 4, 3, K, null); cheek(17, -42);
  ctx.save(); ctx.translate(15, -32); ctx.rotate(-a); el(0, 10, 6, 12, K); ctx.restore();
}
function drawCamel(c, ph) {
  const mv = c.pose === 'walk', sw = mv ? Math.sin(ph) * 5 : 0, col = '#d9a86a', dk = '#b9844a';
  for (const [x, s] of [[-18, sw], [-8, -sw], [10, -sw], [20, sw]]) { line(x, -30, x + s, -2, dk, 5); el(x + s, -1, 4, 2.5, '#7a5532', null); }
  el(-26, -38, 4, 6, dk, INK, 1.5);
  el(0, -36, 26, 14, col); el(-6, -50, 13, 12, col);
  const nod = c.pose === 'work' ? Math.sin(T * 9 + c.seed) * 3 : (c.pose === 'dance' || c.pose === 'wave' ? Math.sin(T * 7) * 3 : 0);
  poly([[14, -42], [20, -68 + nod], [30, -66 + nod], [24, -38]], col, INK, 2);
  ctx.save(); ctx.translate(0, nod);
  el(26, -72, 12, 8, col); el(36, -69, 7, 5.5, '#e8c9a5', INK, 1.5); el(40, -70, 1.6, 1.6, INK, null); el(19, -79, 3, 5, dk, INK, 1.2);
  eyes([[27, -75]], c); cheek(31, -67); ctx.restore();
  scarf(c, 20, -48, 9);
}
function drawSnake(c, ph) {
  const sway = Math.sin(T * 3 + c.seed) * 3 + (c.pose === 'walk' ? Math.sin(ph) * 3 : 0), col = '#7cc26a';
  el(0, -7, 26, 8, col); for (const x of [-16, -4, 8, 18]) el(x, -8, 3, 2.5, '#ffd93d', null);
  el(-1, -15, 21, 7, col); el(2, -22, 16, 6, col);
  ctx.beginPath(); ctx.moveTo(6, -24); ctx.quadraticCurveTo(14 + sway, -34, 12 + sway, -46); ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 11; ctx.stroke();
  el(17 + sway, -51, 12, 9, col); eyes([[15 + sway, -54], [22 + sway, -54]], c); cheek(24 + sway, -48);
  if (Math.sin(T * 4 + c.seed) > .6) { line(28 + sway, -50, 36 + sway, -50, '#ff6b6b', 1.5); line(36 + sway, -50, 39 + sway, -52, '#ff6b6b', 1.2); line(36 + sway, -50, 39 + sway, -48, '#ff6b6b', 1.2); }
  scarf(c, 12 + sway, -38, 8);
}
function drawFox(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 4 : 0, a = armA(c, ph), O = '#f08a3c';
  ctx.save(); ctx.translate(-14, -14); ctx.rotate(-.6 + Math.sin(T * 2 + c.seed) * .15); el(-12, 0, 18, 8, O); el(-26, 0, 6, 5, '#fff', null); ctx.restore();
  el(-7 + leg, -2, 6, 4, '#5a3a2a'); el(7 - leg, -2, 6, 4, '#5a3a2a');
  ctx.save(); ctx.translate(-12, -34); ctx.rotate(a * .6); el(0, 10, 4.5, 12, O); ctx.restore();
  el(0, -25, 15, 20, O); el(3, -22, 9, 14, '#fff', null);
  poly([[-4, -58], [-2, -72], [5, -60]], O, INK, 1.5); poly([[9, -60], [16, -72], [17, -57]], O, INK, 1.5);
  el(6, -50, 14, 12, O); el(14, -46, 9, 6, '#fff', INK, 1.2); el(21, -47, 2.5, 2.2, INK, null);
  scarf(c, 2, -34, 12); eyes([[3, -53], [11, -53]], c); cheek(13, -43);
  ctx.save(); ctx.translate(12, -33); ctx.rotate(-a); el(0, 10, 4.5, 12, O); ctx.restore();
}
function drawHedgehog(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 3 : 0, a = armA(c, ph);
  el(-8 + leg, -2, 5, 3.5, '#7a5532'); el(8 - leg, -2, 5, 3.5, '#7a5532');
  for (let i = 0; i < 11; i++) { const an = Math.PI * (.55 + i * .085), r = 24; const x = -4 + Math.cos(an) * r, y = -22 + Math.sin(an) * -r * .95; poly([[x - 5, y + 3], [x + Math.cos(an) * 12, y - Math.sin(an) * 12], [x + 5, y + 3]], '#7a5a3a', INK, 1); }
  el(-2, -21, 21, 19, '#9b7a55'); el(9, -22, 12, 13, '#f3dcc0', INK, 1.5);
  el(21, -24, 3.5, 3.2, INK, null); eyes([[11, -28]], c); cheek(15, -19);
  ctx.save(); ctx.translate(12, -18); ctx.rotate(-a * .8); el(0, 6, 3.5, 7, '#f3dcc0', INK, 1.2); ctx.restore();
  scarf(c, 6, -12, 10);
}
function drawOwl(c, ph) {
  const a = armA(c, ph), B = '#a0785a', hop = c.pose === 'walk' ? Math.abs(Math.sin(ph)) * 2 : 0;
  el(-6, -1, 5, 3, '#f7a23b'); el(6, -1, 5, 3, '#f7a23b');
  ctx.save(); ctx.translate(-16, -34); ctx.rotate(a * .5); el(0, 10, 6, 15, '#8a6448'); ctx.restore();
  el(0, -30 - hop, 20, 28, B); el(2, -24 - hop, 13, 19, '#e8d2b0', null);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) { const x = -4 + k * 6, y = -30 + r * 7 - hop; line(x - 2, y, x, y + 2, 'rgba(120,80,50,.5)', 1.2); line(x, y + 2, x + 2, y, 'rgba(120,80,50,.5)', 1.2); }
  poly([[-12, -52 - hop], [-14, -64 - hop], [-4, -55 - hop]], B, INK, 1.5); poly([[12, -55 - hop], [16, -66 - hop], [17, -52 - hop]], B, INK, 1.5);
  el(-2, -46 - hop, 8, 8, '#fff', INK, 1.5); el(12, -46 - hop, 8, 8, '#fff', INK, 1.5);
  if (c.sleeping || ((T + c.seed * 3) % 4.5) < .13) { line(-6, -46 - hop, 2, -46 - hop, INK, 2); line(8, -46 - hop, 16, -46 - hop, INK, 2); } else { el(0, -46 - hop, 4, 4.5, INK, null); el(14, -46 - hop, 4, 4.5, INK, null); el(1, -48 - hop, 1.3, 1.3, '#fff', null); el(15, -48 - hop, 1.3, 1.3, '#fff', null); }
  poly([[3, -42 - hop], [9, -42 - hop], [6, -35 - hop]], '#f7a23b', INK, 1.2);
  scarf(c, 2, -33 - hop, 13);
  ctx.save(); ctx.translate(16, -34 - hop); ctx.rotate(-a * .7); el(0, 10, 6, 15, '#8a6448'); ctx.restore();
}
function drawBeaver(c, ph) {
  const leg = c.pose === 'walk' ? Math.sin(ph) * 4 : 0, a = armA(c, ph), B = '#8a5a3c';
  ctx.save(); ctx.translate(-20, -6); ctx.rotate(-.2); el(0, 0, 18, 7, '#5a3a2a'); line(-10, -4, -10, 4, 'rgba(255,255,255,.25)', 1.5); line(0, -6, 0, 6, 'rgba(255,255,255,.25)', 1.5); line(10, -4, 10, 4, 'rgba(255,255,255,.25)', 1.5); ctx.restore();
  el(-7 + leg, -2, 7, 4, '#5a3a2a'); el(8 - leg, -2, 7, 4, '#5a3a2a');
  ctx.save(); ctx.translate(-13, -32); ctx.rotate(a * .6); el(0, 10, 5, 12, B); ctx.restore();
  el(0, -25, 16, 20, B); el(3, -22, 10, 14, '#c9a07a', null);
  el(-3, -58, 4, 4, B); el(14, -59, 4, 4, B);
  el(6, -48, 13, 12, B); el(13, -44, 8, 6, '#c9a07a', INK, 1.2); rr(10, -40, 7, 7, 2, '#fff', INK, 1.2); line(13.5, -40, 13.5, -33, INK, 1);
  el(19, -46, 3, 2.5, INK, null); eyes([[3, -51], [11, -51]], c); cheek(16, -40);
  scarf(c, 3, -35, 13);
  ctx.save(); ctx.translate(13, -32); ctx.rotate(-a); el(0, 10, 5, 12, B); ctx.restore();
}
// ---------- their houses ----------
function drawHouseBody(h, c, drawWin) {
  const R = h.roof;
  if (h.sp === 'panda') {
    rr(-110, -150, 220, 150, 8, R);
    for (let x = -100; x <= 100; x += 20) { line(x, -148, x, -2, 'rgba(60,110,40,.45)', 3); for (let y = -130; y < 0; y += 40) line(x - 4, y, x + 4, y, 'rgba(60,110,40,.6)', 2); }
    poly([[-150, -140], [-120, -150], [0, -215], [120, -150], [150, -140], [110, -160], [0, -228], [-110, -160]], h.cap);
    poly([[-60, -205], [0, -250], [60, -205]], h.cap); el(0, -252, 6, 6, '#ffd93d', INK, 1.5);
    drawWin(); rr(56, -112, 40, 40, 6, '#cfe8f7', INK, 2);
    for (let k = 0; k < 4; k++) { const x = 140 + k * 10; line(x, 0, x + Math.sin(T + k) * 2, -110 - k * 12, '#7cc26a', 5); }
  } else if (h.sp === 'camel') {
    poly([[-140, 0], [-110, -120], [0, -170], [110, -120], [140, 0]], R);
    for (let k = -3; k <= 3; k++) line(k * 40, 0, k * 14, -160, 'rgba(160,60,40,.35)', 6);
    line(0, -170, 0, -215, '#7a5532', 4); poly([[0, -215], [30 + WIND * 6, -205], [0, -195]], h.cap, INK, 1.5);
    drawWin();
    rr(-80, 4, 160, 18, 6, '#e05a47', INK, 1.5); for (let k = -3; k <= 3; k++) el(k * 20, 13, 4, 4, '#ffd93d', null);
    el(160, -14, 30, 10, '#9b6b43', INK, 1.5); for (let k = 0; k < 3; k++) el(150 + k * 10, -22 - k * 2, 5, 5, '#8a5a3c', INK, 1);
  } else if (h.sp === 'snake') {
    ctx.beginPath(); ctx.ellipse(0, 0, 118, 130, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = R; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); for (let a = 0; a < 14; a += .2) { const r = 4 + a * 3.2; ctx.lineTo(50 + Math.cos(a) * r, -70 + Math.sin(a) * r * .8); } ctx.strokeStyle = 'rgba(120,70,30,.45)'; ctx.lineWidth = 3; ctx.stroke();
    for (let k = 0; k < 7; k++) el(-90 + k * 30, -12, 6, 4, 'rgba(255,255,255,.4)', null);
    drawWin(); rr(-12, -150, 24, 26, 4, h.cap, INK, 1.5);
  } else if (h.sp === 'fox') {
    ctx.beginPath(); ctx.ellipse(0, 0, 145, 165, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#b98a5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -8, 145, 162, 0, Math.PI * 1.06, Math.PI * 1.94); ctx.lineTo(0, -100); ctx.closePath(); ctx.fillStyle = R; ctx.fill();
    for (let k = 0; k < 9; k++) { const a = Math.PI * (1.1 + k * .09); line(Math.cos(a) * 140, -8 + Math.sin(a) * 158, Math.cos(a) * 146, -14 + Math.sin(a) * 168, '#5a9a48', 3); }
    drawWin();
    for (const [x, y] of [[-40, -160], [60, -150]]) { rr(x - 3, y - 10, 6, 12, 2, '#fff6e6', INK, 1); ctx.beginPath(); ctx.ellipse(x, y - 10, 11, 8, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#e05a47'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); }
    rr(60, -40, 24, 40, 4, '#9b8b80');
  } else if (h.sp === 'hedgehog') {
    ctx.beginPath(); ctx.ellipse(0, 0, 130, 140, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = R; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < 26; i++) { const a = Math.PI * (1.05 + (i % 13) * .07), r = 100 - Math.floor(i / 13) * 45; el(Math.cos(a) * r, Math.sin(a) * r * 1.08 - 10, 12, 7, ['#ffb347', '#e05a47', '#ffd93d', '#c97a4a'][i % 4], 'rgba(43,58,85,.4)', 1, a); }
    drawWin();
    el(0, -150, 16, 15, '#ff6b6b', INK, 2); line(0, -165, 3, -176, '#7a5532', 3); el(9, -172, 7, 4, '#6bcb77', INK, 1, -.4);
  } else if (h.sp === 'owl') {
    rr(-78, -320, 156, 320, 30, R); for (let k = 0; k < 6; k++) line(-60 + k * 24, -300, -66 + k * 24, -10, 'rgba(70,45,25,.35)', 3);
    for (const [x, y, r] of [[-110, -350, 80], [100, -360, 85], [0, -410, 100], [-60, -440, 70], [70, -450, 70]]) el(x + Math.sin(T * .8 + h.ph + x) * 2, y, r, r * .8, '#5fae5a', INK, 2);
    drawWin();
    line(70, -170, 150, -190, '#7a5532', 10); el(150, -198, 22, 12, '#5fae5a', INK, 1.5);
    el(-110, -14, 40, 12, '#8a6a4a', INK, 1.5);
  } else if (h.sp === 'beaver') {
    el(150, 10, 110, 22, mix('6fb8e0', '2a5f9a', SUN.dark), '#fff', 3);
    ctx.beginPath(); ctx.ellipse(0, 0, 135, 125, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = R; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < 22; i++) { const a = Math.PI * (1.08 + (i % 11) * .078), r = 110 - Math.floor(i / 11) * 45; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r - 6); ctx.rotate(a + Math.PI / 2 + (i % 3 - 1) * .3); rr(-22, -3, 44, 6, 3, i % 2 ? '#8a5a3c' : '#6b4430', null); ctx.restore(); }
    drawWin();
  }
}
// ---------- ship & docks ----------
function drawShip() {
  const S = SHIP; ctx.save(); ctx.translate(S.x, S.y + Math.sin(T * 1.3) * 4); ctx.scale(S.dir, 1); ctx.rotate(Math.sin(T * 1.1) * .02);
  el(0, 22, 200, 14, 'rgba(255,255,255,.45)', null);
  poly([[-180, -30], [195, -30], [150, 22], [-160, 22]], '#e05a47'); rr(-176, -38, 360, 12, 5, '#fff', INK, 2);
  text('СЕВЕР · ЮГ · ГОРЫ', 5, -4, 15, '#fff');
  rr(-120, -102, 220, 66, 10, '#fff');
  for (let i = 0; i < 6; i++) { const wx = -102 + i * 34, p = S.pax[i]; el(wx + 10, -72, 11, 11, p ? (SUN.dark > .25 ? '#ffe9a0' : '#d7f0ff') : '#cfe0ee', INK, 1.5); if (p) { el(wx + 10, -72, 7.5, 7.5, SPCOL[p.sp], null); el(wx + 10, -65, 6, 2.5, p.scarf, null); } }
  rr(-90, -142, 130, 42, 8, '#ffd93d'); rr(-80, -134, 110, 22, 5, '#bfe3f5', INK, 1.5);
  rr(50, -178, 32, 78, 5, '#2d3550'); rr(50, -160, 32, 12, 3, '#e05a47', null);
  line(-150, -38, -150, -110, INK, 2.5); poly([[-150, -110], [-118, -100], [-150, -90]], '#4d96ff', INK, 1.5);
  ctx.restore();
  if (S.state === 'go') for (let k = 0; k < 4; k++) { const p = (T * .6 + k / 4) % 1; el(S.x + S.dir * 66 - S.dir * p * 120 + WIND * p * 60, S.y - 190 - p * 90, 12 + p * 20, 9 + p * 14, `rgba(235,240,248,${.8 * (1 - p)})`, null); }
}
function drawDock(R) {
  const D = DOCKS[R]; ctx.save(); ctx.translate(D.x, D.y);
  for (const x of [-30, 30]) for (let y = 30; y < 150; y += 50) rr(x - 6, y, 12, 40, 3, '#7a5532', INK, 1.2);
  rr(-42, -24, 84, 150, 6, '#c98a5a', INK, 2); for (let y = -16; y < 126; y += 18) line(-40, y, 40, y, 'rgba(43,58,85,.3)', 1.5);
  rr(-150, -56, 120, 34, 10, '#fff', INK, 2); text('⛴ ПРИЧАЛ', -90, -39, 15, '#4d96ff'); line(-90, -22, -90, 0, INK, 3);
  const here = SHIP.state === 'stop' && SHIP.at === R; if (here) text('ПОСАДКА!', -90, -70, 14, '#2f9e5a');
  ctx.restore();
}
// ---------- mountain things ----------
function drawLeafTree(t) {
  ctx.save(); ctx.translate(t.x, t.y); const s = t.s * (t.g == null ? 1 : .25 + .75 * t.g); ctx.scale(s, s);
  shadow(0, 2, 40, 9); rr(-8, -60, 16, 62, 4, '#8a5a3c');
  ctx.rotate(WIND * .02 + Math.sin(T * 1.3 + t.ph) * .02);
  const col = t.col || '#6bbf5a';
  for (const [x, y, r] of [[-26, -80, 34], [26, -82, 34], [0, -110, 40], [-16, -128, 28], [18, -130, 28]]) el(x, y, r, r * .9, col, INK, 2);
  if (t.apples) for (const [x, y] of [[-20, -90], [14, -108], [28, -78]]) el(x, y, 6, 6, '#ff6b6b', INK, 1);
  ctx.restore();
}
function drawBerry(b) {
  ctx.save(); ctx.translate(b.x, b.y); shadow(0, 2, 30, 6);
  for (const [x, y, r] of [[-16, -16, 18], [14, -18, 18], [0, -30, 20]]) el(x, y, r, r * .85, '#4f9e5a', INK, 1.5);
  if (b.on) for (const [x, y] of [[-14, -20], [-4, -34], [8, -24], [16, -12], [-20, -8], [4, -14]]) el(x, y, 4, 4, b.red ? '#e0405a' : '#5a5ac8', INK, .8);
  ctx.restore();
}
// is the fire burning: a campfire evening, friends sitting around it, or just an evening
function fireLit(R) { const h = tod(R).hour; return (ev.type === 'campfire' && evRegion() === R) || (typeof SPOTS !== 'undefined' && SPOTS.some(s => s.type === 'fire' && s.R === R && s.G && !s.G.done)) || (h >= 18.5 && h < 23); }
function flame(x, y, w, h, col, ph) {
  const f = Math.sin(T * 9 + ph) * .12 + Math.sin(T * 13.7 + ph * 2) * .08, tip = x + Math.sin(T * 6 + ph) * w * .35;
  ctx.beginPath(); ctx.moveTo(x - w, y); ctx.bezierCurveTo(x - w * 1.1, y - h * .5, tip - w * .4, y - h * (.75 + f), tip, y - h * (1 + f));
  ctx.bezierCurveTo(tip + w * .4, y - h * (.75 + f), x + w * 1.1, y - h * .5, x + w, y); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
}
function drawCampfire(P) {
  const R = regionOf(P.x), lit = fireLit(R);
  ctx.save(); ctx.translate(P.x, P.y);
  el(0, 8, 130, 34, R === 'S' ? 'rgba(160,120,60,.25)' : 'rgba(120,90,60,.25)', null);
  if (lit) { const g = ctx.createRadialGradient(0, -20, 10, 0, -20, 190); g.addColorStop(0, 'rgba(255,190,90,.45)'); g.addColorStop(1, 'rgba(255,160,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -10, 200, 110, 0, 0, Math.PI * 2); ctx.fill(); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * 6.28; el(Math.cos(a) * 52, 6 + Math.sin(a) * 18, 13, 10, k % 2 ? '#9aa3ad' : '#b4bcc6', INK, 1.2); }
  for (const r of [-.55, .55, 0]) { ctx.save(); ctx.rotate(r); rr(-38, -7, 76, 13, 6, r ? '#8a5a3c' : '#9b6b43', INK, 1.5); el(-38, -1, 5, 6, '#d9a06e', '#8a5a3c', 1); ctx.restore(); }
  if (lit) {
    flame(0, -2, 30, 92, '#ff6a3a', 0); flame(-12, -2, 18, 64, '#ff9a3a', 1.7); flame(14, -2, 18, 70, '#ff9a3a', 3.1); flame(0, -2, 16, 58, '#ffc94a', 4.2); flame(0, -2, 8, 34, '#fff2a8', 5.3);
    for (let k = 0; k < 10; k++) { const p = (T * .7 + k / 10) % 1; el(Math.sin(k * 3 + T * 2) * (14 + p * 30), -60 - p * 150, 2.6 * (1 - p) + .8, 2.6 * (1 - p) + .8, `rgba(255,${180 + k * 6},80,${1 - p})`, null); }
  } else { for (let k = 0; k < 3; k++) { const p = (T * .25 + k / 3) % 1; el(Math.sin(T + k) * 8, -10 - p * 90, 10 + p * 16, 7 + p * 10, `rgba(200,200,210,${.35 * (1 - p)})`, null); } el(0, -4, 16, 6, '#c0504a', null); }
  ctx.restore();
  for (const dx of [-260, 260]) { const x = P.x + dx, y = P.y - 30; line(x, y + 40, x, y - 90, '#8a5a3c', 4); rr(x - 10, y - 104, 20, 24, 5, lit ? '#ffe27a' : '#d9d2b0', INK, 1.5); if (lit) el(x, y - 92, 18, 18, `rgba(255,220,120,${.3 + .1 * Math.sin(T * 3 + dx)})`, null); }
}
function drawObservatory() {
  const x = OBS.x, y = OBS.y; ctx.save(); ctx.translate(x, y); shadow(0, 3, 90, 10);
  rr(-70, -110, 140, 110, 8, '#e8edf3'); ctx.beginPath(); ctx.ellipse(0, -110, 76, 62, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#c8d6e3'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  rr(-12, -170, 24, 62, 4, '#2d3550', null); ctx.save(); ctx.translate(0, -150); ctx.rotate(-.7); rr(-8, -70, 16, 70, 5, '#5a6578', INK, 1.5); ctx.restore();
  rr(-20, -60, 40, 60, 8, '#4d96ff'); rr(-60, -150, 120, 26, 8, '#fff', INK, 1.5); text('ОБСЕРВАТОРИЯ', 0, -137, 12, '#4d96ff');
  if (SUN.dark > .3) for (let k = 0; k < 4; k++) star5(-60 + k * 40, -230 - (k % 2) * 30, 5 + Math.sin(T * 3 + k) * 1.5, '#fff7a0', null);
  ctx.restore();
}

function drawHut(h) {
  if (h.state === 'empty') return;
  ctx.save(); ctx.translate(h.x, h.y);
  shadow(0, 3, 70, 10);
  const st = h.style, stick = st === 'bamboo' ? ['#c9d66b', '#a8bf4a'] : st === 'palm' ? ['#c99a6b', '#b98a5a'] : ['#9b6b43', '#8a5a3c'];
  for (let i = 0; i < h.sticks; i++) { const bx = -52 + i * (104 / (HUT_N - 1)); line(bx, 0, bx * .12, -96, stick[i % 2], 5); if (st === 'bamboo') for (let y = -20; y > -90; y -= 24) el(bx + (bx * .12 - bx) * (-y / 96), y, 3, 1.5, '#7a8a2a', null); }
  for (let i = 0; i < h.branches; i++) { const y = -14 - i * 14, w = 50 - i * 7; if (st === 'palm') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, y - 14); ctx.quadraticCurveTo(sd * w * .7, y - 22, sd * (w + 16), y + 4); ctx.quadraticCurveTo(sd * w * .5, y - 6, 0, y - 10); ctx.fillStyle = i % 2 ? '#5fb36a' : '#4f9e5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); } } else poly([[-w, y], [0, y - 14], [w, y]], st === 'bamboo' ? '#8fcf6a' : '#4f9e78', INK, 1.5); }
  if (h.state === 'built') { poly([[-12, 0], [0, -36], [12, 0]], '#4a3324', null); line(0, -96, 0, -120, INK, 2); poly([[0, -120], [16 + WIND * 6, -115], [0, -110]], '#ffd93d', INK, 1.5); }
  if (h.state === 'site') { for (let k = 0; k < 4; k++) rr(-215 + k * 4, 40 - k * 6, 44, 5, 2, '#9b6b43', INK, 1); }
  ctx.restore();
}
function drawHouse(h) {
  const c = h.owner; ctx.save(); ctx.translate(h.x, h.y);
  shadow(0, 4, 135, 14);
  for (let x = -128; x <= 128; x += 32) rr(x - 3, -14, 6, 24, 2, '#c99a6b', INK, 1);
  line(-128, -4, 128, -4, '#c99a6b', 3);
  const night = SUN.dark > .25, home = c.inside === h, g = h.guest && h.guest.inside === h ? h.guest : null, pw = powerOk(h.x);
  const winCol = (home || g) && !c.sleeping && night ? (pw ? '#ffe9a0' : '#8f88b8') : (home && c.sleeping ? '#6d6aa0' : '#cfe8f7');
  const drawWin = () => {
    const w = h.win; rr(w.x, w.y, w.w, w.h, 8, winCol, INK, 2);
    if (home || g) {
      ctx.save(); ctx.beginPath(); ctx.roundRect(w.x, w.y, w.w, w.h, 8); ctx.clip();
      if (home) { const d = c.dir; c.dir = 1; drawChar(c, w.x + w.w * (g ? .28 : .5), w.y + w.h + (g ? 14 : 18), g ? .42 : .5); c.dir = d; }
      if (g) { const d = g.dir; g.dir = -1; drawChar(g, w.x + w.w * .74, w.y + w.h + 14, .42); g.dir = d; rr(w.x + w.w * .42, w.y + w.h - 9, 9, 8, 3, '#fff', INK, 1); el(w.x + w.w * .5, w.y + w.h - 12, 2, 2, '#ff6b6b', null); }
      ctx.restore();
    }
    line(w.x + w.w / 2, w.y, w.x + w.w / 2, w.y + w.h, 'rgba(43,58,85,.5)', 1.5); line(w.x, w.y + w.h / 2, w.x + w.w, w.y + w.h / 2, 'rgba(43,58,85,.5)', 1.5);
    if (home && c.sleeping) for (let k = 0; k < 3; k++) { const p = (T * .4 + k / 3) % 1; text('z', w.x + w.w + 6 + p * 20, w.y - p * 40, 12 + p * 10, `rgba(80,90,160,${1 - p})`); }
  };
  if (h.sp === 'penguin') {
    rr(-100, -140, 200, 140, 12, '#e3f3fc', '#7fa9c9', 2.5);
    for (let r = 1; r < 4; r++) line(-98, -r * 35, 98, -r * 35, '#b4d3e8', 1.5);
    ctx.beginPath(); ctx.ellipse(0, -138, 110, 70, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = h.roof; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -150, 90, 52, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#fff'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
    ctx.save(); ctx.translate(0, -208); line(0, 0, 0, -26, INK, 2); ctx.translate(0, -30); ctx.rotate(Math.sin(T + h.ph) * .2 + WIND * .4); el(0, 0, 14, 6, '#ffb347', INK, 1.2); poly([[-12, 0], [-20, -6], [-20, 6]], '#ffb347', INK, 1.2); ctx.restore();
    ctx.beginPath(); ctx.moveTo(95, -110); ctx.quadraticCurveTo(140, -60, 175, 0); ctx.lineTo(155, 0); ctx.quadraticCurveTo(125, -55, 95, -85); ctx.closePath(); ctx.fillStyle = '#7fd3ff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    drawWin();
    el(55, -100, 18, 18, '#cfe8f7', INK, 2);
  } else if (h.sp === 'bear') {
    rr(60, -230, 26, 60, 3, '#9b8b80');
    for (let i = 0; i < 4; i++) { const ph = (T * .25 + i / 4) % 1; el(73 + Math.sin(ph * 6 + i) * 8 + WIND * ph * 70, -240 - ph * 90, 10 + ph * 14, 8 + ph * 10, `rgba(240,245,250,${.8 * (1 - ph)})`, null); }
    rr(-118, -135, 236, 135, 6, '#b97f52');
    for (let i = 0; i < 7; i++) { const y = -128 + i * 19; line(-115, y, 115, y, '#8a5a3c', 2); el(-117, y + 9, 7, 9, '#d9a06e', '#8a5a3c', 1.5); el(117, y + 9, 7, 9, '#d9a06e', '#8a5a3c', 1.5); }
    poly([[-145, -128], [0, -225], [145, -128]], h.roof);
    ctx.beginPath(); ctx.moveTo(-133, -138); ctx.lineTo(0, -225); ctx.lineTo(133, -138); ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    drawWin();
    rr(50, -100, 40, 38, 5, winCol, INK, 2);
    el(150, -22, 22, 24, '#d9a06e', INK, 2); rr(132, -46, 36, 8, 3, '#8a5a3c', INK, 1.5); text('МЁД', 150, -18, 11, '#8a5a3c');
    if (h.fix) drawWoodDamage(h.fix, 0, -175, 145);
  } else if (h.sp === 'deer') {
    poly([[-135, 0], [0, -250], [135, 0]], h.roof);
    poly([[-95, 0], [0, -180], [95, 0]], '#c99a6b');
    for (let i = 1; i < 6; i++) line(-95 + i * 15, -i * 29, 95 - i * 15, -i * 29, 'rgba(138,90,60,.35)', 2);
    ctx.beginPath(); ctx.moveTo(-125, -18); ctx.lineTo(0, -250); ctx.lineTo(125, -18); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
    drawWin();
    ctx.strokeStyle = '#7a5532'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-8, -98); ctx.lineTo(-30, -122); ctx.lineTo(-40, -112); ctx.moveTo(-22, -114); ctx.lineTo(-24, -128);
    ctx.moveTo(8, -98); ctx.lineTo(30, -122); ctx.lineTo(40, -112); ctx.moveTo(22, -114); ctx.lineTo(24, -128); ctx.stroke();
    rr(115, -40, 50, 40, 8, '#f2d36b', INK, 2); for (let k = 0; k < 3; k++) line(120, -30 + k * 10, 160, -30 + k * 10, '#c9a13b', 1.5);
    line(-115, 0, -115, -70, INK, 2.5); rr(-124, -84, 18, 18, 4, '#ffd93d', INK, 1.5);
  } else if (['panda', 'camel', 'snake', 'fox', 'hedgehog', 'owl', 'beaver'].includes(h.sp)) {
    drawHouseBody(h, c, drawWin);
    if (h.fix) drawWoodDamage(h.fix, 0, h.sp === 'owl' ? -330 : h.sp === 'panda' ? -200 : -125, 140);
  } else if (h.sp === 'monkey') {
    rr(-26, -172, 52, 172, 10, '#9b6b43'); for (let i = 0; i < 5; i++) line(-20, -24 - i * 30, 18, -34 - i * 30, 'rgba(90,60,40,.4)', 2);
    for (const [x, y, r] of [[-130, -330, 70], [120, -340, 75], [0, -390, 92], [-70, -410, 62], [75, -420, 60]]) el(x + Math.sin(T * .8 + h.ph + x) * 2 * (1 + Math.abs(WIND)), y, r, r * .8, '#5fb36a', INK, 2);
    rr(-135, -180, 270, 16, 6, '#b97f52');
    rr(-110, -304, 220, 126, 10, h.roof);
    for (let i = 0; i < 6; i++) line(-108, -294 + i * 20, 108, -294 + i * 20, 'rgba(138,90,60,.35)', 2);
    poly([[-140, -296], [0, -378], [140, -296]], '#e8c15a'); for (let i = -4; i <= 4; i++) line(i * 30, -300, i * 14, -362, 'rgba(160,120,40,.5)', 2);
    drawWin();
    rr(28, -266, 44, 88, 8, c.scarf, INK, 2); el(62, -222, 3, 3, '#ffd93d', INK, 1);
    for (const x of [72, 98]) line(x, -168, x, 0, '#c9a13b', 3); for (let y = -158; y < 0; y += 20) line(72, y, 98, y, '#c9a13b', 3);
    for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(-150 + k * 9, -246); ctx.rotate(.5 - k * .3); el(0, 0, 4, 12, '#ffd93d', INK, 1.2); ctx.restore(); }
    if (h.fix) drawWoodDamage(h.fix, -50, -345, 140);
  } else if (h.sp === 'turtle') {
    for (const x of [-95, -35, 35, 95]) rr(x - 6, -54, 12, 56, 3, '#9b6b43');
    rr(-125, -64, 250, 14, 5, '#b97f52');
    rr(-112, -186, 224, 124, 10, h.roof);
    for (let x = -100; x <= 100; x += 25) line(x, -184, x, -66, 'rgba(60,120,100,.25)', 2);
    poly([[-152, -176], [0, -280], [152, -176]], '#e8c15a'); for (let x = -140; x < 150; x += 20) poly([[x, -178], [x + 10, -164], [x + 20, -178]], '#e8c15a', INK, 1.2);
    drawWin();
    rr(50, -160, 46, 96, 8, c.scarf, INK, 2); el(86, -112, 3, 3, '#ffd93d', INK, 1);
    for (let k = 0; k < 3; k++) rr(54 - k * 4, -50 + k * 17, 40 + k * 8, 8, 3, '#b97f52', INK, 1.3);
    ctx.save(); ctx.translate(165, -6); ctx.rotate(-.15); el(0, -60, 16, 62, c.scarf, INK, 2); line(0, -116, 0, -4, '#fff', 3); ctx.restore();
    if (h.fix) drawWoodDamage(h.fix, -40, -235, 140);
  } else {
    ctx.beginPath(); ctx.ellipse(0, 0, 115, 150, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = h.roof; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 40, 0); ctx.quadraticCurveTo(k * 30, -110, 0, -150); ctx.strokeStyle = 'rgba(43,58,85,.25)'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.beginPath(); ctx.ellipse(0, -150, 34, 12, 0, 0, Math.PI * 2); ctx.fillStyle = h.cap; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    el(h.win.x + 22, h.win.y + 22, 27, 27, '#c7d0da', INK, 2);
    ctx.save(); ctx.beginPath(); ctx.arc(h.win.x + 22, h.win.y + 22, 22, 0, 7); ctx.clip(); drawWin(); ctx.restore();
    el(60, -80, 20, 20, null, '#ff6b6b', 7); el(60, -80, 27, 27, null, INK, 1); el(60, -80, 13, 13, null, INK, 1);
    ctx.save(); ctx.translate(165, -10); rr(-40, -4, 80, 14, 7, '#e05a47', INK, 2); line(0, -4, 0, -50, INK, 2); poly([[2, -50], [30 + WIND * 6, -14], [2, -14]], '#fff', INK, 1.5); ctx.restore();
  }
  if (h.sp !== 'monkey' && h.sp !== 'turtle') { rr(-22, -76, 44, 76, 8, c.scarf, INK, 2); el(12, -38, 3.5, 3.5, '#ffd93d', INK, 1); }
  houseChimney(h, home);
  ctx.font = '900 15px Nunito, sans-serif'; const nw = ctx.measureText(c.name).width + 18;
  const ny = h.sp === 'turtle' ? -214 : h.sp === 'owl' ? -150 : -106;
  rr(-nw / 2, ny - 12, nw, 24, 8, '#fff', INK, 1.5); text(c.name, 0, ny, 15, INK);
  rr(-140, -44, 6, 44, 2, '#9aa7b5'); rr(-152, -62, 30, 20, 6, '#4d96ff', INK, 1.5);
  if (h.mail) { rr(-150, -70, 18, 11, 2, '#fff', INK, 1); line(-124, -60, -124, -80, '#e05a47', 3); rr(-124, -82, 12, 8, 2, '#e05a47', null); }
  else line(-124, -60, -112, -60, '#e05a47', 3);
  if (h.paintP != null) {
    const lx = 150, top = (h.sp === 'monkey' || h.sp === 'owl') ? -260 : -150;
    line(lx - 12, 0, lx - 2, top, '#9b6b43', 4); line(lx + 12, 0, lx + 22, top, '#9b6b43', 4); for (let k = 1; k < 8; k++) { const u = k / 8; line(lx - 12 + 10 * u, top * u, lx + 12 + 10 * u, top * u, '#9b6b43', 3); }
    rr(186, -24, 28, 24, 4, '#9aa7b5', INK, 1.5); el(200, -24, 13, 4, h.paintTo, INK, 1);
    for (let k = 0; k < 6; k++) { const q = (T * 1.4 + k / 6) % 1; el(lx - 30 + Math.sin(k * 2.1) * 60, top + 20 + q * 120, 3, 4, h.paintTo, null); }
  }
  ctx.restore();
}
function drawWoodDamage(f, x, y, ladderX) {
  if (f.state === 'ok') { if (f.shine > 0) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + T * 2; star5(x + Math.cos(a) * 60, y + 40 + Math.sin(a) * 30, 7, '#ffd93d', null); } return; }
  const fixedRoof = f.state === 'fixing' && f.stage >= 3;
  if (!fixedRoof) { poly([[x - 30, y + 18], [x + 6, y - 6], [x + 26, y + 22], [x - 4, y + 34]], '#4a3324', INK, 1.5); ctx.save(); ctx.translate(x + 30, y + 40); ctx.rotate(.6 + Math.sin(T * 2) * .05); rr(-30, -4, 60, 8, 2, '#d9a06e', INK, 1.2); ctx.restore(); }
  if (f.state === 'fixing' && f.stage >= 1) { const lx = ladderX; line(lx - 12, 0, lx - 2, y + 30, '#9b6b43', 4); line(lx + 12, 0, lx + 22, y + 30, '#9b6b43', 4); for (let k = 1; k < 7; k++) { const u = k / 7; line(lx - 12 + 10 * u, y * u + 30 * u, lx + 12 + 10 * u, y * u + 30 * u, '#9b6b43', 3); } }
  if (f.state === 'broken' || (f.state === 'fixing' && f.stage === 0)) for (let k = 0; k < 4; k++) rr(250 - k * 3 - 20, 50 - k * 8, 60, 7, 2, '#d9a06e', INK, 1);
}
function drawCar(car) {
  ctx.save(); ctx.translate(car.x, car.y); ctx.scale(car.dir, 1);
  shadow(0, 3, 56, 8);
  rr(-28, -60, 56, 34, 14, 'rgba(191,227,245,.9)', INK, 2.5);
  if (car.rider) { const r = car.rider, d = r.dir; r.dir = 1; drawChar(r, -2, -26, .5); r.dir = d; }
  rr(-52, -34, 104, 28, 12, car.color, INK, 2.5);
  rr(40, -26, 12, 7, 3, '#ffd93d', INK, 1.5); rr(-52, -26, 8, 7, 3, '#ff6b6b', INK, 1.5);
  const F = car.fix, off = F && F.state === 'fixing' && F.stage === 1;
  for (const wx of [-30, 30]) { if (off && wx > 0) continue; el(wx, -6, 12, 12, '#3a4560'); el(wx, -6, 5, 5, '#cfd8e3', null); line(wx, -6, wx + Math.cos(car.wheel) * 8, -6 + Math.sin(car.wheel) * 8, '#cfd8e3', 2); }
  if (off) { el(78, -2, 12, 5, '#3a4560'); rr(18, -10, 24, 10, 2, '#9aa7b5', INK, 1); }
  if (F && F.state === 'fixing') { ctx.save(); ctx.translate(28, -34); ctx.rotate(-.9 + (F.stage === 3 ? Math.sin(T * 30) * .05 : 0)); rr(0, -4, 30, 6, 3, car.color, INK, 1.5); ctx.restore(); }
  if (F && F.state === 'broken') for (let k = 0; k < 3; k++) { const p = (T * .5 + k / 3) % 1; el(44 + p * 10, -36 - p * 50, 7 + p * 12, 6 + p * 10, `rgba(120,125,135,${.7 * (1 - p)})`, null); }
  if (F && F.state === 'fixing' && F.stage === 3) for (let k = 0; k < 3; k++) { const p = (T * 1.5 + k / 3) % 1; el(-58 - p * 30, -12 - p * 10, 5 + p * 8, 4 + p * 6, `rgba(210,215,225,${.8 * (1 - p)})`, null); }
  ctx.restore();
}
function drawPlane(p) {
  ctx.save(); ctx.translate(p.x, p.y);
  if (!p.air && p !== dropPlane) shadow(0, 2, 70, 9);
  ctx.scale(p.dir, 1); ctx.rotate(p.ang);
  if (!p.air) { line(-22, -14, -22, -4, INK, 3); line(26, -14, 26, -4, INK, 3); el(-22, -5, 7, 7, '#3a4560'); el(26, -5, 7, 7, '#3a4560'); }
  poly([[-56, -32], [-80, -66], [-64, -66], [-40, -32]], p.color);
  el(-4, -30, 34, 7, '#dfeaf3', INK, 1.5);
  if (p.rider) { const r = p.rider, d = r.dir; r.dir = 1; drawChar(r, 12, -36, .5); r.dir = d; }
  el(0, -28, 64, 17, '#ffffff', INK, 2.5); rr(-50, -30, 100, 5, 2, p.color, null);
  el(14, -44, 19, 12, 'rgba(170,220,255,.55)', INK, 1.5);
  poly([[-14, -24], [24, -24], [6, -2], [-6, -2]], p.color);
  const brk = p === plane && PLANEFIX.state !== 'ok' && !(PLANEFIX.state === 'fixing' && PLANEFIX.stage >= 2);
  el(64, -28, 5, 6, '#ffd93d'); if (!brk) el(68, -28, 3, 20 * Math.abs(Math.sin(p.prop)), '#7a8799', null);
  if (p === plane && PLANEFIX.state === 'broken') for (let k = 0; k < 3; k++) { const q = (T * .5 + k / 3) % 1; el(60 + q * 8, -40 - q * 50, 6 + q * 12, 5 + q * 10, `rgba(120,125,135,${.7 * (1 - q)})`, null); }
  ctx.restore();
}
function drawJet() {
  const J = JET; ctx.save(); ctx.translate(J.x, J.y);
  if (!J.air) shadow(0, 2, 150, 12);
  ctx.scale(J.dir, 1); ctx.rotate(J.ang); ctx.scale(1.5, 1.5);
  if (!J.air) { for (const x of [-40, 50]) { line(x, -16, x, -4, INK, 3); el(x, -5, 7, 7, '#3a4560'); } }
  poly([[-96, -36], [-122, -84], [-102, -84], [-74, -36]], '#4d96ff');
  poly([[-20, -30], [-56, -2], [-36, -2], [14, -30]], '#9fc1dd');
  el(0, -34, 100, 20, '#ffffff', INK, 2.5); rr(-90, -38, 180, 6, 3, '#4d96ff', null);
  el(84, -40, 14, 9, 'rgba(170,220,255,.75)', INK, 1.5);
  for (let i = 0; i < 9; i++) { const wx = -70 + i * 17, p = J.pax[i]; el(wx, -40, 5, 5, p ? (SUN.dark > .25 ? '#ffe9a0' : '#d7f0ff') : '#cfe0ee', INK, 1); if (p) { el(wx, -40, 3.6, 3.6, ({ penguin: '#2d3550', seal: '#9fb3c8', bear: '#f8f6f0', deer: '#b07a4f', monkey: '#9b6b43', turtle: '#a8d672' })[p.sp], null); el(wx, -36.5, 3, 1.4, p.scarf, null); } }
  poly([[-10, -26], [40, -26], [10, 8], [-14, 8]], '#4d96ff'); el(4, -6, 14, 6, '#c8d6e3', INK, 1.5);
  text('СЕВЕР — ЮГ', -10, -20, 8, '#4d96ff');
  ctx.restore();
}
function drawHangar() {
  ctx.save(); ctx.translate(8700, 1040);
  shadow(0, 4, 160, 14);
  ctx.beginPath(); ctx.moveTo(-140, 0); ctx.lineTo(-140, -80); ctx.quadraticCurveTo(0, -210, 140, -80); ctx.lineTo(140, 0); ctx.closePath();
  ctx.fillStyle = '#c8d6e3'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  for (let i = -4; i <= 4; i++) line(i * 30, -2, i * 30, -86 - (4 - Math.abs(i)) * 11, '#a9bccd', 2);
  rr(-60, -78, 120, 78, 4, '#5a7da0');
  rr(-90, -190, 180, 34, 12, '#fff'); text('АЭРОПОРТ', 0, -173, 22, '#ff8a65');
  ctx.restore();
  ctx.save(); ctx.translate(6850, 1000);
  line(0, 0, 0, -80, INK, 3); ctx.translate(0, -78);
  const len = 30 + Math.min(1, Math.abs(WIND)) * 25; ctx.scale(WIND < 0 ? -1 : 1, 1); ctx.rotate(.5 - Math.min(1, Math.abs(WIND)) * .5 + Math.sin(T * 3) * .06);
  poly([[0, -6], [len, -3], [len, 5], [0, 8]], '#ff8a65'); line(len * .35, -5, len * .35, 7, '#fff', 4); line(len * .7, -3, len * .7, 5, '#fff', 4);
  ctx.restore();
  ctx.save(); ctx.translate(7150, 1010); rr(-30, -150, 60, 150, 6, '#e8f1f8'); rr(-46, -190, 92, 46, 10, '#bfe3f5', INK, 2.5); rr(-50, -196, 100, 10, 4, '#ff8a65');
  el(0, -210, 6, 6, Math.sin(T * 4) > 0 ? '#ff6b6b' : '#7a2a2a', INK, 1.5); ctx.restore();
}
function drawScreen(R) {
  const [sx, sy] = PLACES[R].screen, on = evRegion() === R && !ev.prep;
  ctx.save(); ctx.translate(sx, sy);
  ctx.scale(1.35, 1.35);   // a big screen
  line(-215, 0, -215, -260, '#6d4c41', 8); line(215, 0, 215, -260, '#6d4c41', 8);
  rr(-222, -270, 444, 254, 10, '#c0392b', INK, 3); rr(-210, -258, 420, 230, 8, '#fff', INK, 2);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 222, -270); ctx.quadraticCurveTo(s * 190, -150, s * 222, -16); ctx.lineTo(s * 240, -16); ctx.lineTo(s * 240, -270); ctx.closePath(); ctx.fillStyle = '#d6453a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  if (on && ev.type === 'movie' && ev.time > FILM_START) { ctx.save(); ctx.translate(-204, -252); drawFilm(408, 218, ev.time - FILM_START); ctx.restore(); }
  else if (on && ev.type === 'movie') text('Скоро начнётся…', 0, -145, 26, '#c4d4e3');
  else { text('КИНОТЕАТР', 0, -165, 36, '#c4d4e3'); text('👆 Нажми, чтобы включить кино', 0, -112, 17, '#8fa6bd'); }
  rr(-110, -312, 220, 40, 12, '#2d3550', INK, 2); text('🍿 КИНО', 0, -292, 18, '#ffd93d'); for (let k = 0; k < 12; k++) el(-100 + k * 18.2, -318, 4, 4, (Math.floor(T * 3) + k) % 2 ? '#ffd93d' : '#ff8a65', null);
  ctx.restore();
}
// a soft cinema armchair with a cup holder
function drawCinemaChair(s) {
  const red = '#d6453a';
  rr(s.x - 38, s.y - 46, 76, 34, 12, red, INK, 1.8); rr(s.x - 34, s.y - 18, 68, 16, 7, '#e8665a', INK, 1.5);
  rr(s.x - 44, s.y - 26, 10, 24, 4, '#a8322a', INK, 1.3); rr(s.x + 34, s.y - 26, 10, 24, 4, '#a8322a', INK, 1.3);
  rr(s.x + 34, s.y - 33, 10, 8, 3, '#fff', INK, 1); line(s.x - 30, s.y - 2, s.x - 30, s.y + 4, INK, 2); line(s.x + 30, s.y - 2, s.x + 30, s.y + 4, INK, 2);
}
function drawBench(s) { rr(s.x - 40, s.y - 10, 80, 8, 3, '#b97f52', INK, 1.5); line(s.x - 30, s.y - 2, s.x - 30, s.y + 4, INK, 2); line(s.x + 30, s.y - 2, s.x + 30, s.y + 4, INK, 2); }
function drawMaslenitsa(fr = 1) {
  ctx.save(); ctx.translate(FEST.x, FEST.y - 4);
  shadow(0, 4, 26, 7);
  rr(-4, -230, 8, 232, 3, '#9b6b43');
  const cols = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#b983ff', '#ff8fab', '#34c3c9', '#ffb347'];
  for (let i = 0; i < Math.round(cols.length * fr); i++) {
    const a = i / cols.length * Math.PI * 2 + T * .3, ex = Math.cos(a) * (FEST.rx - 30), ey = Math.sin(a) * (FEST.ry - 10) + 4;
    ctx.beginPath(); ctx.moveTo(0, -220); ctx.quadraticCurveTo(ex * .5 + WIND * 20, -130 + ey, ex, ey - 30); ctx.strokeStyle = cols[i]; ctx.lineWidth = 5; ctx.stroke();
  }
  if (fr < .5) { ctx.restore(); return; }
  ctx.save(); ctx.translate(0, -250); ctx.rotate(T * .5);
  for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); poly([[-6, -30], [0, -46], [6, -30]], '#ffb347', INK, 1.2); }
  ctx.restore();
  el(0, -250, 30, 30, '#ffd93d', INK, 2.5); eyes([[-10, -255], [10, -255]], { seed: 1 });
  ctx.beginPath(); ctx.arc(0, -246, 11, .2, Math.PI - .2); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); cheek(-16, -243); cheek(16, -243);
  ctx.restore();
  if (fr < 1) return;
  ctx.save(); ctx.translate(FEST.x + 380, FEST.y - 85);
  rr(-50, -30, 100, 8, 3, '#e8c9a5', INK, 1.5); line(-40, -22, -40, 0); line(40, -22, 40, 0);
  for (let k = 0; k < 3; k++) { el(-30 + k * 30, -32, 14, 4, '#fff', INK, 1.2); for (let j = 0; j < 5; j++) el(-30 + k * 30, -36 - j * 3.2, 10, 2.6, '#f2b84b', '#c98a2a', 1); }
  rr(-50, -70, 100, 22, 8, '#fff'); text('БЛИНЫ', 0, -59, 14, '#e06a5a');
  ctx.restore();
}
// holiday bunting over the square: flags in the holiday's colours, a banner, lights in the evening
const BUNT = { newyear: ['#e63946', '#2a9d8f', '#ffd93d'], fair: ['#ff6b6b', '#fff', '#4d96ff', '#6bcb77'], fest: ['#ffd93d', '#ffb347', '#ff6b6b'],
  movie: ['#4d96ff', '#b983ff', '#fff'], carnival: ['#ff6b6b', '#ffb347', '#ffd93d', '#6bcb77', '#4d96ff', '#b983ff'], campfire: ['#ffb347', '#e76f51', '#ffd93d'],
  sports: ['#ff6b6b', '#fff', '#4d96ff'], surfcup: ['#34c3c9', '#fff', '#ffd93d'], snorkel: ['#34c3c9', '#4d96ff', '#fff'], volleycup: ['#ffd93d', '#ff6b6b', '#fff'] };
function drawBunting() {
  const type = ev.type, cols = BUNT[type] || SCARF, E = EVENTS[type]; if (!E) return;
  ctx.save(); ctx.translate(FEST.x, FEST.y);
  const x0 = -620, x1 = 620, y0 = -330, sag = 80, n = 30, night = SUN.dark > .2;
  for (const X of [x0, x1]) { rr(X - 7, y0, 14, -y0 + 10, 4, '#a8744a', INK, 2); el(X, y0 - 4, 11, 11, cols[0], INK, 1.5); }
  const Y = x => y0 + 10 + sag * (1 - Math.pow(x / x1, 2));
  ctx.beginPath(); for (let x = x0; x <= x1; x += 20) ctx.lineTo(x, Y(x)); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < n; i++) {
    const x = x0 + 22 + i * (x1 - x0 - 44) / (n - 1), y = Y(x), sw = Math.sin(T * 2 + i) * 2.5;
    poly([[x - 15, y], [x + 15, y], [x + sw, y + 32]], cols[i % cols.length], INK, 1.4);
    if (night) el(x, y + 2, 4, 4, (Math.floor(T * 2.5) + i) % 3 ? '#fff3b0' : '#ffd0e0', null);
  }
  const label = `${E.icon} ${E.ru}`; ctx.font = '900 30px Nunito, sans-serif'; const w = ctx.measureText(label).width + 50;
  const bx = x0 + w / 2 - 30; rr(bx - w / 2, y0 - 84, w, 54, 18, '#fffaf0', INK, 2.5); rr(bx - w / 2 + 6, y0 - 78, w - 12, 42, 14, null, cols[0], 3); text(label, bx, y0 - 57, 30);
  ctx.restore();
}
// confetti when a holiday starts
const CONFETTI = [];
function confettiBurst(x, y, cols) {
  for (let i = 0; i < 140; i++) CONFETTI.push({ x: x + rnd(-500, 500), y: y - rnd(200, 600), vx: rnd(-60, 60), vy: rnd(-260, -60), r: rnd(0, 6), vr: rnd(-8, 8), c: pick(cols), t: rnd(3, 5) });
}
function drawConfetti() {
  for (let i = CONFETTI.length - 1; i >= 0; i--) {
    const p = CONFETTI[i]; p.t -= DT; if (p.t <= 0) { CONFETTI.splice(i, 1); continue; }
    p.vy += 280 * DT; p.vy = Math.min(p.vy, 140); p.x += (p.vx + Math.sin(T * 3 + i) * 30) * DT; p.y += p.vy * DT; p.r += p.vr * DT;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = Math.min(1, p.t); ctx.fillStyle = p.c; ctx.fillRect(-6, -3, 12, 6); ctx.restore();
  }
}
// a fair stall: striped awning, a sign, goods on the counter, little lights
function drawFairStall(st) {
  const g = st.g, cols = { ginger: '#ff6b6b', scarf: '#4d96ff', toys: '#6bcb77', cocoa: '#b983ff' }, col = cols[g.k] || '#ff6b6b';
  ctx.save(); ctx.translate(st.x, st.y);
  shadow(0, 4, 120, 16);
  rr(-112, -150, 10, 150, 3, '#a8744a', INK, 2); rr(102, -150, 10, 150, 3, '#a8744a', INK, 2);
  rr(-120, -38, 240, 38, 8, '#c98a5a', INK, 2); rr(-126, -44, 252, 12, 6, '#e8b27a', INK, 2);
  for (let k = 0; k < 4; k++) { const x = k < 2 ? -100 + k * 34 : 66 + (k - 2) * 34; ctx.font = '22px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(g.ic, x, -58); }
  // awning with scallops
  ctx.save(); ctx.beginPath(); ctx.moveTo(-135, -150); ctx.lineTo(-105, -200); ctx.lineTo(105, -200); ctx.lineTo(135, -150); ctx.closePath(); ctx.clip();
  for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fff' : col; ctx.fillRect(-135 + k * 45, -200, 45, 50); }
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-135, -150); ctx.lineTo(-105, -200); ctx.lineTo(105, -200); ctx.lineTo(135, -150); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(-112.5 + k * 45, -150, 22.5, 0, Math.PI); ctx.fillStyle = k % 2 ? '#fff' : col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke(); }
  // sign
  rr(-80, -246, 160, 40, 12, '#fff8e8', INK, 2); text(`${g.ic} ${g.ru}`, 0, -226, g.ru.length > 10 ? 15 : 18);
  // lights along the awning
  for (let k = 0; k < 9; k++) { const on = (Math.floor(T * 3) + k) % 3 !== 0; el(-120 + k * 30, -128 + Math.sin(k) * 3, 4, 4, on ? SCARF[k % SCARF.length] : '#ddd', null); }
  if (st.sold) { rr(-22, -30, 44, 22, 8, '#fff', INK, 1.5); text(String(st.sold), 0, -19, 13); }
  ctx.restore();
}
function drawNewYearTree(fr = 1) {
  ctx.save(); ctx.translate(FEST.x, FEST.y);
  shadow(0, 4, 110, 18);
  rr(-14, -40, 28, 42, 4, '#8a5a3c');
  for (const [y, w] of [[-30, 120], [-110, 100], [-185, 78], [-255, 56], [-318, 36]]) { poly([[-w, y], [0, y - 100], [w, y]], '#3f8f6b'); poly([[-w * .5, y - 50], [0, y - 100], [w * .5, y - 50], [0, y - 44]], 'rgba(255,255,255,.85)', null); }
  const cols = ['#ff6b6b', '#ffd93d', '#4d96ff', '#ff8fab', '#6bcb77'];
  for (let i = 0; i < Math.round(40 * fr); i++) { const t = i / 40, y = -40 - t * 330, w = 110 * (1 - t) + 10, x = Math.sin(i * 2.3) * w * .8; el(x, y, 5, 5, fr < 1 ? cols[i % 5] : cols[(i + Math.floor(T * 3)) % 5], INK, 1); }
  if (fr < 1) { ctx.restore(); return; }
  star5(0, -400, 26, '#ffd93d');
  for (let k = 0; k < 6; k++) { const x = -110 + k * 44, col = cols[k % 5]; rr(x, -26 - (k % 2) * 10, 34, 28 + (k % 2) * 10, 4, col, INK, 1.5); line(x + 17, -26 - (k % 2) * 10, x + 17, 2, '#fff', 3); }
  ctx.restore();
}
function drawBirthday() {
  const h = ev.who.home, [px, py] = partySpot(h);
  ctx.save(); ctx.translate(px, py);
  rr(-70, -40, 140, 10, 4, '#fff', INK, 1.5); line(-60, -30, -60, 0, INK, 2); line(60, -30, 60, 0, INK, 2);
  rr(-30, -76, 60, 36, 6, '#ff8fab', INK, 2); rr(-30, -76, 60, 10, 5, '#fff', INK, 1.5);
  for (let k = 0; k < 5; k++) { const x = -20 + k * 10; rr(x - 2, -92, 4, 16, 1, SCARF[k], INK, 1); if (ev.t > 4) el(x, -97 + Math.sin(T * 12 + k) * 1, 2.5, 4, '#ffb347', null); }
  for (let k = 0; k < Math.min(ev.gifts, 12); k++) { const x = 90 + (k % 4) * 26, y = -(Math.floor(k / 4)) * 22; rr(x - 11, y - 20, 22, 20, 3, SCARF[(k + 3) % 10], INK, 1.3); line(x, y - 20, x, y, '#fff', 2.5); }
  for (let k = 0; k < 5; k++) {
    const bx = -110 + k * 12 + Math.sin(T * 1.5 + k) * 6 + WIND * 20, by = -150 - (k % 2) * 30;
    line(-100, -30, bx, by + 22, 'rgba(43,58,85,.5)', 1); el(bx, by, 16, 20, SCARF[(k * 2) % 10], INK, 1.5);
  }
  ctx.restore();
  ctx.save(); ctx.translate(h.x, h.y);
  const msg = tl('С ДНЁМ РОЖДЕНИЯ, {0}!').replace('{0}', tl(ev.who.name).toUpperCase()); ctx.font = '900 20px Nunito, sans-serif';
  const w = ctx.measureText(msg).width + 40;
  line(-w / 2 - 10, 0, -w / 2 - 10, -300, '#9b6b43', 5); line(w / 2 + 10, 0, w / 2 + 10, -300, '#9b6b43', 5);
  rr(-w / 2, -310, w, 40, 12, '#fff7e6', '#ff8a65', 3); text(msg, 0, -289, 20, '#ff6b6b');
  ctx.restore();
}
function drawSnowman(sm) {
  ctx.save(); ctx.translate(sm.x, sm.y); ctx.scale(1, sm.melt);
  shadow(0, 3, 30, 7);
  const st = sm.stage, r1 = 26 * Math.min(1, st), r2 = 19 * clamp(st - 1, 0, 1), r3 = 13 * clamp(st - 2, 0, 1);
  if (r1 > 1) el(0, -r1, r1, r1 * .9, '#fff', '#9cc3de');
  if (r2 > 1) el(0, -2 * r1 - r2 * .8, r2, r2 * .9, '#fff', '#9cc3de');
  if (r3 > 1) {
    const hy = -2 * r1 - 2 * r2 * .85 - r3 * .7; el(0, hy, r3, r3 * .95, '#fff', '#9cc3de');
    if (st >= 3) {
      eyes([[-4, hy - 3], [5, hy - 3]], { seed: sm.x }); poly([[1, hy + 1], [17, hy + 3], [1, hy + 5]], '#ff8a65', INK, 1);
      rr(-14, hy + 9, 28, 6, 3, sm.scarf, INK, 1.2); rr(-12, hy - r3 - 12, 24, 14, 3, '#2d3550'); rr(-17, hy - r3 - 1, 34, 4, 2, '#2d3550');
      line(-r2, -2 * r1 - r2, -r2 - 22, -2 * r1 - r2 - 18, '#8a5a3c', 2.5); line(r2, -2 * r1 - r2, r2 + 22, -2 * r1 - r2 - 18, '#8a5a3c', 2.5);
      el(0, -2 * r1 - r2 * .5, 2.5, 2.5, INK, null); el(0, -2 * r1 - r2 * 1.1, 2.5, 2.5, INK, null);
    }
  }
  ctx.restore();
}
function drawBigSnowman() { ctx.save(); ctx.translate(PLACES.N.fest[0], PLACES.N.fest[1]); ctx.scale(2, 2); drawSnowman({ x: 0, y: 0, stage: 3, melt: 1, scarf: '#e06a5a' }); ctx.restore(); }
function drawVote(VOTE) {
  const b = VOTE.booth; ctx.save(); ctx.translate(b.x, b.y + 12);
  rr(-30, -96, 60, 96, 6, '#e8f1f8'); rr(-36, -104, 72, 12, 5, '#4d96ff'); text('ВЫБОРЫ', 0, -98, 9, '#fff');
  const sw = Math.sin(T * 2) * 2 + WIND * 4;
  ctx.beginPath(); ctx.moveTo(-26, -90); ctx.lineTo(26, -90); ctx.lineTo(26 + sw, -4); ctx.lineTo(-26 + sw, -4); ctx.closePath();
  ctx.fillStyle = '#ff8fab'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  for (let x = -18; x <= 18; x += 12) line(x, -88, x + sw, -6, 'rgba(43,58,85,.25)', 1.5);
  ctx.restore();
}
function drawBallotBox(VOTE) {
  const b = VOTE.box; ctx.save(); ctx.translate(b.x, b.y);
  shadow(0, 3, 26, 6); line(-14, -26, -14, 0, INK, 2); line(14, -26, 14, 0, INK, 2);
  rr(-22, -62, 44, 38, 5, VOTE.flash > 0 ? '#fff3c4' : '#ffffff', INK, 2); rr(-10, -63, 20, 4, 2, INK, null);
  text(String(VOTE.count), 0, -42, 15, '#4d96ff');
  if (VOTE.flash > 0) text('✓', 0, -78 - (1 - VOTE.flash) * 16, 18, '#6bcb77');
  ctx.restore();
}
function drawBooth(BOOTH) {
  ctx.save(); ctx.translate(BOOTH.x, BOOTH.y);
  shadow(0, 3, 30, 7); rr(-24, -110, 48, 110, 6, '#e05a47');
  for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) rr(-17 + k * 18, -94 + r * 26, 16, 22, 2, '#d7ebf7', INK, 1.2);
  rr(-20, -120, 40, 14, 4, '#e05a47'); text('ТЕЛЕФОН', 0, -114, 7, '#fff');
  if (BOOTH.who && BOOTH.who.prop === 'phone') {
    ctx.beginPath(); ctx.moveTo(22, -60); ctx.bezierCurveTo(40, -40, 30, -30, BOOTH.who.x - BOOTH.x - 4, BOOTH.who.y - BOOTH.y - BOOTH.who.spec.h + 22); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  }
  ctx.restore();
}
function drawLamp(l) {
  ctx.save(); ctx.translate(l.x, l.y);
  shadow(0, 2, 12, 4); rr(-3, -90, 6, 90, 2, '#5a6578'); ctx.beginPath(); ctx.moveTo(0, -88); ctx.quadraticCurveTo(0, -104, 16, -104); ctx.strokeStyle = '#5a6578'; ctx.lineWidth = 4; ctx.stroke();
  rr(8, -104, 16, 14, 4, SUN.dark > .2 ? '#ffe9a0' : '#e8f1f8', INK, 1.5);
  ctx.restore();
}
function drawFort(x, y) { ctx.save(); ctx.translate(x, y); shadow(0, 3, 60, 8); for (let k = 0; k < 4; k++) rr(-56 + k * 28, -24, 28, 24, 6, '#f5fbff', '#9cc3de', 1.5); for (let k = 0; k < 3; k++) rr(-42 + k * 28, -44, 28, 22, 6, '#f5fbff', '#9cc3de', 1.5); ctx.restore(); }
function drawPier(P) {
  ctx.save(); ctx.translate(P.x, P.y);
  for (let k = 0; k < 5; k++) rr(-130 + k * 60, 0, 10, 200, 3, '#8a5a3c', INK, 1.5);
  rr(-150, -10, 300, 26, 4, '#b97f52', INK, 2); for (let k = 0; k < 10; k++) line(-145 + k * 30, -10, -145 + k * 30, 16, 'rgba(43,58,85,.35)', 1.5);
  ctx.restore();
}
function drawBoat() {
  ctx.save(); ctx.translate(boat.x, boat.y + Math.sin(T * 1.5) * 4); ctx.scale(boat.dir, 1); ctx.rotate(Math.sin(T * 1.2) * .04 * (1 + Math.abs(WIND)));
  poly([[-70, -20], [70, -20], [50, 10], [-50, 10]], '#e05a47'); rr(-30, -60, 50, 40, 6, '#fff', INK, 2); el(-14, -42, 7, 7, '#bfe3f5', INK, 1.5); el(6, -42, 7, 7, '#bfe3f5', INK, 1.5);
  rr(20, -80, 12, 30, 3, '#ffd93d', INK, 1.5);
  for (let k = 0; k < 3; k++) { const p = (T * .3 + k / 3) % 1; el(26 - p * 50 + WIND * p * 60 * boat.dir, -86 - p * 50, 6 + p * 10, 5 + p * 8, `rgba(220,225,235,${.8 * (1 - p)})`, null); }
  ctx.restore();
}

// ---------- new places ----------
const night25 = () => SUN.dark > .25;
function zzz(x, y) { for (let k = 0; k < 3; k++) { const p = (T * .4 + k / 3) % 1; text('z', x + 6 + p * 18, y - p * 36, 11 + p * 9, `rgba(80,90,160,${1 - p})`); } }
function drawRoom(b, r, ww = 66, wh = 52) {
  const wx = r.rx - ww / 2, wy = r.ry - wh - 4, g = r.who && r.who.inside === b, lit = powerOk(b.x);
  rr(wx, wy, ww, wh, 8, g ? (r.who.sleeping ? '#6d6aa0' : night25() && lit ? '#ffe9a0' : '#d7f0ff') : (night25() ? '#7d86b8' : '#cfe8f7'), INK, 2);
  if (g) { ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, ww, wh, 8); ctx.clip(); const d = r.who.dir; r.who.dir = 1; drawChar(r.who, r.rx, r.ry + 14, .45); r.who.dir = d; ctx.restore(); if (r.who.sleeping) zzz(wx + ww, wy); }
  line(r.rx, wy, r.rx, wy + wh, 'rgba(43,58,85,.35)', 1.5);
}
function drawStation(st) {
  const S = st.side === 'S', Mt = st.side === 'M'; ctx.save(); ctx.translate(st.x, st.y);
  shadow(0, 2, 230, 12);
  rr(-200, -150, 400, 150, 10, S ? '#ffe3b3' : '#f2d7c4');
  poly([[-225, -146], [0, -235], [225, -146]], S ? '#ff8a65' : '#a0603f');
  ctx.beginPath(); ctx.moveTo(-205, -152); ctx.lineTo(0, -232); ctx.lineTo(205, -152); ctx.strokeStyle = S ? '#ffd93d' : '#fff'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  el(0, -182, 22, 22, '#fff'); const hr = SUN.t.hour;
  ctx.save(); ctx.translate(0, -182); ctx.rotate(hr / 12 * 6.283); line(0, 0, 0, -11, INK, 3); ctx.restore();
  ctx.save(); ctx.translate(0, -182); ctx.rotate((hr % 1) * 6.283); line(0, 0, 0, -16, INK, 2); ctx.restore();
  rr(-150, -134, 300, 30, 10, '#fff'); text(S ? 'ВОКЗАЛ «ЮЖНЫЙ»' : Mt ? 'ВОКЗАЛ «ГОРНЫЙ»' : 'ВОКЗАЛ «СЕВЕРНЫЙ»', 0, -119, 18, S ? '#ff6b3b' : '#a0603f');
  for (const x of [-170, -110, 66, 126]) { rr(x, -92, 44, 50, 6, night25() ? '#ffe9a0' : '#bfe3f5'); line(x + 22, -92, x + 22, -42, INK, 1.5); }
  rr(-28, -90, 56, 90, 8, '#8a5a3c'); el(16, -44, 3, 3, '#ffd93d', null);
  if (S) { for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 250, 0); drawPalmShape(.7, 0); ctx.restore(); } }
  else { ctx.beginPath(); ctx.moveTo(-205, -150); ctx.quadraticCurveTo(0, -165, 205, -150); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); }
  // departure board
  const here = TRAIN.state === 'stop' && TRAIN.at === st.side;
  ctx.translate(290, 40); rr(-6, -100, 12, 100, 3, '#5a6578'); rr(-70, -150, 140, 54, 10, '#2d3550', INK, 2);
  text(here ? 'ПОСАДКА!' : 'ПОЕЗД В ПУТИ', 0, -132, 13, here ? '#7dff9a' : '#ffd93d');
  text('СЕВЕР · ЮГ · ГОРЫ', 0, -112, 11, '#fff', 800);
  ctx.restore();
}
function drawTrain() {
  const V = TRAIN; ctx.save(); ctx.translate(V.x, V.y);
  shadow(0, 2, 420, 10);
  const cols = ['#4d96ff', '#ffd93d', '#6bcb77'], lit = night25(); let k = 0;
  const wheel = (x) => { el(x, -8, 11, 11, '#3a4560'); el(x, -8, 4, 4, '#cfd8e3', null); line(x, -8, x + Math.cos(V.wheel) * 8, -8 + Math.sin(V.wheel) * 8, '#cfd8e3', 2); };
  for (let i = -1; i <= 1; i++) {
    const cx = i * 172; rr(cx - 82, -80, 164, 66, 12, cols[i + 1]); rr(cx - 86, -88, 172, 14, 7, '#fff');
    for (let w = 0; w < 3; w++) {
      const wx = cx - 64 + w * 44, wy = -68; rr(wx, wy, 36, 30, 6, lit ? '#ffe9a0' : '#d7f0ff', INK, 1.5);
      const p = V.pax[k++]; if (p) { ctx.save(); ctx.beginPath(); ctx.roundRect(wx, wy, 36, 30, 6); ctx.clip(); const d = p.dir; p.dir = V.dir || 1; drawChar(p, wx + 18, wy + 44, .42); p.dir = d; ctx.restore(); }
    }
    wheel(cx - 52); wheel(cx + 52); line(cx + 86, -26, cx + 172 - 86, -26, INK, 3);
  }
  for (const s of [-1, 1]) {
    ctx.save(); ctx.translate(s * 345, 0); ctx.scale(s, 1);
    rr(-84, -100, 110, 88, 14, '#e05a47');
    ctx.beginPath(); ctx.moveTo(20, -78); ctx.quadraticCurveTo(84, -74, 88, -14); ctx.lineTo(20, -14); ctx.closePath(); ctx.fillStyle = '#e05a47'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    rr(-70, -88, 56, 38, 8, lit ? '#ffe9a0' : '#bfe3f5', INK, 2); rr(30, -122, 22, 46, 4, '#2d3550'); el(80, -36, 7, 7, lit ? '#fff7c0' : '#ffd93d', INK, 1.5);
    wheel(-52); wheel(0); wheel(52); rr(-84, -104, 110, 8, 4, '#ffd93d', null);
    ctx.restore();
  }
  ctx.restore();
  if (V.state === 'go') for (let k = 0; k < 5; k++) { const p = (T * .7 + k / 5) % 1, x = V.x + V.dir * 386 - V.dir * p * 160 + WIND * p * 60, y = V.y - 128 - p * 90; el(x, y, 12 + p * 22, 10 + p * 16, `rgba(240,244,250,${.85 * (1 - p)})`, null); }
}
function drawShop(s) {
  ctx.save(); ctx.translate(s.x, s.y); const w = s.w, hw = w / 2, lit = night25() && powerOk(s.x);
  shadow(0, 4, hw + 10, 12);
  rr(-hw, -200, w, 200, 8, s.wall);
  rr(-hw - 10, -222, w + 20, 26, 8, s.roof);
  for (let i = 0, n = Math.floor((w + 20) / 40); i < n; i++) { const x = -hw - 10 + i * 40; poly([[x, -196], [x + 40, -196], [x + 40, -172], [x + 20, -162], [x, -172]], i % 2 ? '#fff' : s.roof, INK, 1.2); }
  ctx.font = '900 24px Nunito, sans-serif'; const tw = ctx.measureText(s.sign).width + 36;
  rr(-tw / 2, -270, tw, 42, 14, '#fff', INK, 2.5); text(s.sign, 0, -249, 24, s.roof);
  const wx0 = -hw + 16, wx1 = hw - 112;
  rr(wx0, -152, wx1 - wx0, 124, 8, lit ? '#fff3c4' : '#fffaf0');
  if (s.type === 'grocery') { for (let r = 0; r < 2; r++) { line(wx0 + 6, -116 + r * 34, wx1 - 6, -116 + r * 34, '#c99a6b', 3); for (let k = 0; k < 8; k++) rr(wx0 + 14 + k * 24, -136 + r * 34, 16, 20, 3, SCARF[(k + r * 3) % 10], INK, 1); } }
  else if (s.type === 'flowers') { for (let k = 0; k < 8; k++) { const x = wx0 + 20 + k * 24; rr(x - 8, -62, 16, 14, 3, '#c97a4a', INK, 1); line(x, -62, x, -84, '#3f8f6b', 2); el(x, -88, 7, 7, SCARF[(k * 3) % 10], INK, 1); el(x, -88, 2.5, 2.5, '#fff3b0', null); } }
  else if (s.type === 'post') { for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = wx0 + 14 + k * 30, y = -140 + r * 26; rr(x, y, 24, 16, 2, '#fff', INK, 1); line(x, y, x + 12, y + 8, INK, 1); line(x + 24, y, x + 12, y + 8, INK, 1); } }
  else if (s.type === 'autos') { DISPLAY.forEach((col, i) => { ctx.save(); ctx.translate(wx0 + 170 + i * 150, -40); ctx.scale(.85, .85); rr(-60, -4, 120, 8, 4, '#c8d6e3', INK, 1.5); drawCarShape(col, 0); ctx.restore(); star5(wx0 + 140 + i * 150 + Math.sin(T * 2 + i) * 30, -120, 6, '#ffd93d', null); }); text('НОВИНКА!', wx0 + 245, -140, 15, '#ff6b3b'); }
  for (const q of [s.seller, ...s.slots]) if (q.who && q.who.inside === s) drawChar(q.who, q.x, q.y, .6);
  if (s.type !== 'autos') { rr(s.seller.x - 32, -54, 64, 26, 4, '#c99a6b', INK, 1.5); if (s.type === 'grocery') rr(s.seller.x - 10, -64, 20, 10, 2, '#9aa7b5', INK, 1); }
  rr(wx0, -152, wx1 - wx0, 124, 8, null, INK, 3);
  rr(hw - 92, -112, 64, 112, 8, '#8a5a3c'); rr(hw - 82, -102, 44, 40, 6, '#bfe3f5', INK, 1.5); el(hw - 40, -52, 3.5, 3.5, '#ffd93d', null);
  rr(hw - 100, -132, 80, 18, 6, isNight() ? '#e05a47' : '#6bcb77', INK, 1.5); text(isNight() ? 'ЗАКРЫТО' : 'ОТКРЫТО', hw - 60, -123, 10, '#fff');
  ctx.restore();
}
function drawCarShape(color, wheel) {
  rr(-28, -60, 56, 34, 14, 'rgba(191,227,245,.9)', INK, 2.5); rr(-52, -34, 104, 28, 12, color, INK, 2.5);
  rr(40, -26, 12, 7, 3, '#ffd93d', INK, 1.5); for (const wx of [-30, 30]) { el(wx, -6, 12, 12, '#3a4560'); el(wx, -6, 5, 5, '#cfd8e3', null); }
}
function drawHotel(b) {
  ctx.save(); ctx.translate(b.x, b.y); const w = b.w, h = b.h, S = b.region === 'S';
  shadow(0, 4, w / 2 + 20, 14);
  rr(-w / 2, -h, w, h, 10, b.col);
  if (S) { rr(-w / 2 - 14, -h - 18, w + 28, 24, 8, b.roof); for (let f = 1; f < b.floors; f++) line(-w / 2 + 4, -f * 100 - 6, w / 2 - 4, -f * 100 - 6, 'rgba(43,58,85,.2)', 3); }
  else { ctx.beginPath(); ctx.ellipse(0, -h + 6, w / 2 + 16, 50, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = b.roof; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -h - 4, w / 2 - 10, 34, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = '#fff'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
    for (let k = 0; k < 7; k++) { const x = -w / 2 + 20 + k * (w - 40) / 6; poly([[x - 6, -h + 10], [x + 6, -h + 10], [x, -h + 30 + (k % 2) * 8]], '#e3f4fc', '#9cc3de', 1.2); } }
  ctx.font = '900 20px Nunito, sans-serif'; const tw = ctx.measureText(b.name).width + 30, sy = S ? -h - 52 : -h - 82;
  rr(-tw / 2, sy - 18, tw, 36, 12, '#fff', INK, 2); text(b.name, 0, sy, 20, S ? '#ff6b3b' : '#4d96ff');
  if (S) for (let k = 0; k < 4; k++) star5(-30 + k * 20, sy - 30, 7, '#ffd93d');
  for (const r of b.rooms) { drawRoom(b, r); if (S) rr(r.rx - 40, r.ry - 4, 80, 8, 3, '#fff', INK, 1.5); else rr(r.rx - 36, r.ry - 62, 72, 7, 3, '#fff', null); }
  rr(-36, -88, 72, 88, 10, '#8a5a3c'); rr(-48, -104, 96, 18, 6, b.roof, INK, 1.5); text('ВХОД', 0, -95, 11, '#fff');
  if (S) { rr(-w / 2 + 10, 14, 150, 40, 14, '#7fd8f0', '#fff', 4); for (let k = 0; k < 3; k++) line(-w / 2 + 24 + k * 44 + Math.sin(T * 2 + k) * 6, 34, -w / 2 + 50 + k * 44 + Math.sin(T * 2 + k) * 6, 34, 'rgba(255,255,255,.8)', 2); }
  ctx.restore();
}
function drawLogHouse(L) {
  if (L.state === 'empty') return;
  ctx.save(); ctx.translate(L.x, L.y);
  shadow(0, 4, 140, 12);
  const site = L.state === 'site', rows = site ? L.logs : LOG_N, top = -12 - LOG_N * 13 + 6;
  if (site) { ctx.setLineDash([8, 6]); rr(-118, -8, 236, 14, 4, null, '#b9a48a', 2); ctx.setLineDash([]);
    for (const x of [-128, 128]) { line(x, 0, x, top - 40, '#c99a6b', 4); } line(-128, top - 10, 128, top - 10, '#c99a6b', 3); line(-128, -60, 128, -60, '#c99a6b', 3);
    rr(-60, 20, 120, 26, 8, '#ffd93d', INK, 1.5); text('СТРОЙКА', 0, 33, 13, INK); }
  for (let i = 0; i < rows; i++) {
    const y = -12 - i * 13, pop = (site && i === rows - 1 && T - L.pop < .4) ? 1 + Math.sin((T - L.pop) / .4 * Math.PI) * .12 : 1;
    ctx.save(); ctx.translate(0, y); ctx.scale(pop, pop); rr(-112, -7, 224, 13, 6, i % 2 ? '#b97f52' : '#a86d44', INK, 1.3); el(-112, 0, 6, 6.5, '#d9a06e', '#8a5a3c', 1.2); el(112, 0, 6, 6.5, '#d9a06e', '#8a5a3c', 1.2); ctx.restore();
  }
  if (!site) {
    for (const r of L.rooms) drawRoom(L, r, 56, 44);
    rr(30, -88, 50, 82, 8, '#8a5a3c'); el(70, -46, 3, 3, '#ffd93d', null);
    rr(-90, -10, 60, 12, 3, '#c97a4a', INK, 1); for (let k = 0; k < 4; k++) el(-82 + k * 15, -16, 5, 5, SCARF[k * 2], INK, 1);
  }
  const nb = site ? (L.logs >= LOG_N ? L.boards : 0) : BOARD_N;
  for (let i = 0; i < nb; i++) {
    const y0 = top - i * 15, y1 = top - (i + 1) * 15, w0 = 140 * (1 - i / BOARD_N), w1 = 140 * (1 - (i + 1) / BOARD_N);
    poly([[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]], L.roof, INK, 1.5);
  }
  if (!site) {
    if (L.region === 'N') { ctx.beginPath(); ctx.moveTo(-128, top - 4); ctx.lineTo(0, top - 90); ctx.lineTo(128, top - 4); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(); }
    rr(60, top - 80, 22, 50, 3, '#9b8b80');
    for (let i = 0; i < 3; i++) { const ph = (T * .25 + i / 3) % 1; el(71 + WIND * ph * 60, top - 90 - ph * 70, 9 + ph * 12, 7 + ph * 9, `rgba(240,245,250,${.8 * (1 - ph)})`, null); }
    drawWoodDamage(L.fix, -40, top - 50, 140);
  }
  ctx.restore();
}
function drawLogPile(P) { ctx.save(); ctx.translate(P.x, P.y); shadow(0, 2, 70, 9); for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const x = -45 + k * 30 + r * 15, y = -12 - r * 22; rr(x - 14, y - 10, 28, 20, 9, '#9b6b43', INK, 1.3); el(x + 12, y, 7, 9, '#d9a06e', '#8a5a3c', 1.2); } rr(-50, 10, 100, 22, 8, '#fff', INK, 1.5); text('БРЁВНА', 0, 21, 12, '#8a5a3c'); ctx.restore(); }
function drawPole(p) {
  ctx.save(); ctx.translate(p.x, p.y); shadow(0, 2, 14, 4);
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 34, -190); ctx.quadraticCurveTo(s * 200, -150, s * 360, -185); ctx.strokeStyle = 'rgba(43,58,85,.55)'; ctx.lineWidth = 1.5; ctx.stroke(); }
  rr(-6, -200, 12, 200, 3, '#8a5a3c'); line(-40, -186, 40, -186, '#8a5a3c', 6);
  for (const x of [-34, 0, 34]) el(x, -193, 4, 5, '#cfd8e3', INK, 1);
  for (let y = -40; y > -180; y -= 24) line(-9, y, 9, y, '#6d4c41', 3);
  rr(10, -112, 34, 44, 4, '#9aa7b5'); poly([[28, -104], [20, -88], [27, -88], [24, -76], [34, -94], [27, -94]], '#ffd93d', INK, 1);
  if (p.state !== 'ok' && !(p.state === 'fixing' && p.stage >= 3)) for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.28 + T * 7, r = 8 + ((T * 5 + k) % 1) * 18; line(34, -193, 34 + Math.cos(a) * r, -193 + Math.sin(a) * r, '#ffd93d', 2); }
  if (p.shine > 0) for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + T * 2; star5(Math.cos(a) * 40, -150 + Math.sin(a) * 30, 7, '#ffd93d', null); }
  ctx.restore();
}
function drawFlower(f, x, y) {
  const g = clamp(f.g, 0, 1); if (g <= 0) return; const h = 12 + 16 * g;
  line(x, y, x + Math.sin(T * 1.5 + x) * 1.5, y - h, '#3f8f6b', 2); el(x + 5, y - h * .45, 4 * g, 2 * g, '#6bcb77', null);
  const tx = x + Math.sin(T * 1.5 + x) * 1.5, ty = y - h, r = 3 + 3.5 * g;
  if (f.kind === 0) { for (let k = 0; k < 5; k++) { const a = k / 5 * 6.28; el(tx + Math.cos(a) * r, ty + Math.sin(a) * r, r * .7, r * .7, f.col, INK, 1); } el(tx, ty, r * .6, r * .6, '#ffd93d', INK, 1); }
  else if (f.kind === 1) { poly([[tx - r, ty - r * .3], [tx - r * .5, ty - r * 1.3], [tx, ty - r * .5], [tx + r * .5, ty - r * 1.3], [tx + r, ty - r * .3], [tx + r * .6, ty + r * .6], [tx - r * .6, ty + r * .6]], f.col, INK, 1); }
  else { el(tx, ty, r, r, f.col, INK, 1); el(tx, ty, r * .5, r * .5, 'rgba(255,255,255,.6)', null); }
}
function drawBed(b) {
  ctx.save(); ctx.translate(b.x, b.y);
  el(0, 0, b.w / 2 + 16, 12, b.region === 'N' ? '#c9b8a8' : '#9b7a5a', INK, 1.5);
  for (let k = -b.w / 2; k <= b.w / 2; k += 22) el(k, 0, 3, 2, 'rgba(90,60,40,.4)', null);
  for (const f of b.f.slice().sort((p, q) => p.dx - q.dx)) drawFlower(f, f.dx, 2);
  ctx.restore();
}
function drawMush(m) { ctx.save(); ctx.translate(m.x, m.y); el(0, 1, 10, 3, 'rgba(60,90,130,.18)', null); rr(-3.5, -12, 7, 12, 3, '#fff6e6', INK, 1.2); ctx.beginPath(); ctx.ellipse(0, -12, 11, 8, 0, Math.PI, 0); ctx.closePath(); ctx.fillStyle = m.red ? '#e05a47' : '#b97f52'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.3; ctx.stroke(); if (m.red) { el(-4, -16, 2, 2, '#fff', null); el(4, -15, 2, 2, '#fff', null); el(0, -19, 1.6, 1.6, '#fff', null); } ctx.restore(); }
function drawShell(m) { ctx.save(); ctx.translate(m.x, m.y); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.quadraticCurveTo(0, -18, 9, 0); ctx.closePath(); ctx.fillStyle = m.red ? '#ffb3c1' : '#fff3d6'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke(); for (const a of [-5, 0, 5]) line(0, -1, a, -10, 'rgba(43,58,85,.4)', 1); ctx.restore(); }
function drawPalmShape(s, ph) {
  ctx.save(); ctx.scale(s, s);
  const sw = Math.sin(T * 1.2 + ph) * .04 + WIND * .02;
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.quadraticCurveTo(-4 + 30 * sw * 10, -100, 14, -190); ctx.lineTo(26, -186); ctx.quadraticCurveTo(10 + 30 * sw * 10, -100, 10, 0); ctx.closePath();
  ctx.fillStyle = '#b98a5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  for (let k = 1; k < 7; k++) line(-4 + k * 2.5, -k * 27, 12 + k * 2.2, -k * 27 - 3, 'rgba(90,60,40,.45)', 2);
  ctx.translate(20, -190); ctx.rotate(sw);
  for (let k = 0; k < 6; k++) {
    const a = -Math.PI / 2 + (k - 2.5) * .62; ctx.save(); ctx.rotate(a);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(40, -26, 88, 6); ctx.quadraticCurveTo(42, -4, 0, 0); ctx.fillStyle = k % 2 ? '#4f9e5a' : '#5fb36a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke(); ctx.restore();
  }
  for (const [x, y] of [[-8, 8], [6, 12], [12, 2]]) el(x, y, 7, 7, '#8a5a3c', INK, 1.3);
  ctx.restore();
}
function drawPalm(p) { ctx.save(); ctx.translate(p.x, p.y); shadow(0, 2, 40 * p.s, 9); if (p.shake && T - p.shake < 2) ctx.rotate(Math.sin((T - p.shake) * 22) * .05 * (1 - (T - p.shake) / 2)); drawPalmShape(p.s * (p.g == null ? 1 : .25 + .75 * p.g), p.ph); if (p.coco) drawPalmFx(p); ctx.restore(); }
function drawSunbed(s) {
  ctx.save(); ctx.translate(s.x, s.y); shadow(0, 4, 60, 9);
  rr(-48, -14, 96, 10, 4, '#fff', INK, 1.5); line(-40, -4, -40, 2, INK, 2); line(40, -4, 40, 2, INK, 2); rr(-48, -26, 22, 14, 4, '#fff', INK, 1.5);
  line(70, 6, 70, -150, '#9aa7b5', 4);
  ctx.save(); ctx.translate(70, -150); ctx.rotate(Math.sin(T * 1.3 + s.x) * .03 + WIND * .02);
  for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, -18); const a0 = Math.PI + k / 6 * Math.PI, a1 = Math.PI + (k + 1) / 6 * Math.PI; ctx.lineTo(Math.cos(a0) * 95, 6 + Math.sin(a0) * 30); ctx.lineTo(Math.cos(a1) * 95, 6 + Math.sin(a1) * 30); ctx.closePath(); ctx.fillStyle = k % 2 ? '#fff' : s.col; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); }
  ctx.restore(); ctx.restore();
}
function drawKiosk() {
  const K = KIOSK; ctx.save(); ctx.translate(K.x, K.y); shadow(0, 4, 90, 10);
  rr(-80, -110, 160, 110, 10, '#fff3f6'); rr(-70, -70, 140, 50, 6, '#bfe3f5', INK, 1.5);
  for (let k = 0; k < 5; k++) { el(-50 + k * 25, -46, 9, 8, SCARF[(k * 2) % 10], INK, 1); }
  for (let i = 0; i < 6; i++) { const x = -90 + i * 30; poly([[x, -124], [x + 30, -124], [x + 30, -102], [x + 15, -94], [x, -102]], i % 2 ? '#fff' : '#ff8fab', INK, 1.2); }
  rr(-92, -134, 184, 14, 6, '#ff8fab', INK, 1.5);
  ctx.save(); ctx.translate(0, -170); poly([[-16, -4], [16, -4], [0, 34]], '#e8b878', INK, 1.5); el(0, -10, 16, 13, '#ff8fab', INK, 1.5); el(0, -24, 12, 10, '#fff3d6', INK, 1.5); ctx.restore();
  rr(-60, -16, 120, 16, 5, '#ff8fab', INK, 1.2); text('МОРОЖЕНОЕ', 0, -8, 11, '#fff');
  ctx.restore();
}
function drawFountain() {
  const F = FOUNTAIN; ctx.save(); ctx.translate(F.x, F.y); shadow(0, 6, 110, 16);
  el(0, 0, 100, 26, '#cfe8f7', INK, 2.5); el(0, -2, 84, 18, '#7fd8f0', null); rr(-12, -70, 24, 70, 6, '#e8d8c0', INK, 2); el(0, -72, 34, 9, '#e8d8c0', INK, 2);
  for (let k = 0; k < 12; k++) { const p = (T * .9 + k / 12) % 1, a = k / 12 * 6.28; el(Math.cos(a) * 70 * p, -76 - Math.sin(p * Math.PI) * 60 + p * 70, 3, 4, `rgba(120,200,255,${1 - p * .6})`, null); }
  ctx.restore();
}
function drawCastle(s) {
  ctx.save(); ctx.translate(s.x, s.y); shadow(0, 3, 50, 8);
  const st = s.stage, a = Math.min(1, st), b = clamp(st - 1, 0, 1), c = clamp(st - 2, 0, 1), sand = '#e8c97a';
  if (a > 0) rr(-40 * a, -26 * a, 80 * a, 26 * a, 4, sand, '#b99a4a', 1.5);
  if (b > 0) { rr(-46, -26 - 34 * b, 22, 34 * b, 3, sand, '#b99a4a', 1.5); rr(24, -26 - 34 * b, 22, 34 * b, 3, sand, '#b99a4a', 1.5); }
  if (c > 0) { rr(-12, -26 - 46 * c, 24, 46 * c, 3, sand, '#b99a4a', 1.5); if (st >= 3) { line(0, -72, 0, -96, INK, 1.5); poly([[0, -96], [16 + Math.sin(T * 3) * 2, -91], [0, -86]], s.flag, INK, 1); } }
  if (st >= 3) { rr(-8, -16, 16, 16, 6, '#b99a4a', null); for (const x of [-35, 35]) { for (let k = -1; k <= 1; k++) rr(x + k * 7 - 3, -66, 6, 6, 1, sand, '#b99a4a', 1); } }
  ctx.restore();
}
function drawNet(K) {
  ctx.save(); ctx.translate(K.x, K.y);
  for (const s of [-1, 1]) { line(0, s * K.d * .5, 0, s * K.d * .5 - 120, '#9aa7b5', 5); }
  ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.moveTo(0, -K.d * .5 - 120); ctx.lineTo(0, K.d * .5 - 120); ctx.lineTo(0, K.d * .5 - 80); ctx.lineTo(0, -K.d * .5 - 80); ctx.fill();
  ctx.strokeStyle = 'rgba(43,58,85,.45)'; ctx.lineWidth = 1;
  for (let k = 0; k <= 6; k++) { const y = -K.d * .5 + k * K.d / 6; ctx.beginPath(); ctx.moveTo(0, y - 120); ctx.lineTo(0, y - 80); ctx.stroke(); }
  line(0, -K.d * .5 - 120, 0, K.d * .5 - 120, '#fff', 4); line(0, -K.d * .5 - 80, 0, K.d * .5 - 80, 'rgba(255,255,255,.7)', 2);
  ctx.save(); ctx.transform(1, 0, -.0, 1, 0, 0);
  ctx.beginPath(); for (let k = 0; k <= 6; k++) { const y = -K.d * .5 + k * K.d / 6; ctx.moveTo(-6, y - 120); ctx.lineTo(6, y - 80); } ctx.stroke(); ctx.restore();
  rr(K.w / 2 + 20, -110, 70, 40, 10, '#fff', INK, 2); text(`${K.score[0]} : ${K.score[1]}`, K.w / 2 + 55, -90, 18, '#ff6b3b'); line(K.w / 2 + 55, -70, K.w / 2 + 55, 0, '#9aa7b5', 4);
  ctx.restore();
}
function drawCourtGround(K) {
  ctx.save(); ctx.translate(K.x, K.y);
  rr(-K.w / 2, -K.d / 2, K.w, K.d, 6, K.region === 'N' ? 'rgba(255,255,255,.75)' : 'rgba(255,240,200,.6)', '#fff', 4);
  line(0, -K.d / 2, 0, K.d / 2, '#fff', 3); line(-K.w / 4, -K.d / 2, -K.w / 4, K.d / 2, 'rgba(255,255,255,.7)', 2); line(K.w / 4, -K.d / 2, K.w / 4, K.d / 2, 'rgba(255,255,255,.7)', 2);
  ctx.restore();
}
function drawVBall(K) {
  const b = K.ball; if (!b || !b.to || !b.from) return; const [x, y, gy] = vBallPos(b);
  el(x, gy, 10, 3, 'rgba(60,90,130,.2)', null); el(x, y, 10, 10, '#fff7c0', INK, 1.5); ctx.beginPath(); ctx.arc(x, y, 10, T * 6, T * 6 + 2); ctx.strokeStyle = '#4d96ff'; ctx.lineWidth = 2; ctx.stroke();
}
function drawChess(tb) {
  ctx.save(); ctx.translate(tb.x, tb.y); shadow(0, 3, 50, 8);
  rr(-6, -36, 12, 36, 3, '#9b6b43', INK, 1.5); rr(-44, -44, 88, 10, 4, '#c99a6b', INK, 1.5);
  for (const s of [-1, 1]) { rr(s * 54 - 16, -18, 32, 8, 3, '#b97f52', INK, 1.3); line(s * 54, -10, s * 54, 0, INK, 2); }
  ctx.save(); ctx.translate(0, -54);
  for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) { ctx.fillStyle = (r + k) % 2 ? '#8a5a3c' : '#f2e2c4'; ctx.fillRect(-32 + k * 8, -16 + r * 4, 8, 4); }
  ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.strokeRect(-32, -16, 64, 32);
  if (tb.game) for (const p of tb.pieces) {
    let px = p.x, py = p.y; if (tb.mv && tb.mv.p === p && tb.mvT < 1) { px = lerp(tb.mv.fx, p.x, tb.mvT); py = lerp(tb.mv.fy, p.y, tb.mvT); }
    const x = -28 + px * 8, y = -14 + py * 4, hop = tb.mv && tb.mv.p === p && tb.mvT < 1 ? Math.sin(tb.mvT * Math.PI) * 6 : 0;
    el(x, y - 3 - hop, 2.8, p.k ? 5 : 3.5, p.w ? '#fff' : '#2d3550', INK, .8); if (p.k) line(x, y - 9 - hop, x, y - 12 - hop, '#ffd93d', 1.5);
  }
  ctx.restore();
  if (tb.winner) text('🏆', tb.winner.x - tb.x, tb.winner.y - tb.y - 90, 22);
  ctx.restore();
}
function drawStadiumGround(S = STAD) {
  ctx.save(); ctx.translate(S.x, S.y);
  if (!S.beach) { ctx.beginPath(); ctx.ellipse(0, 0, S.rx + 110, S.ry + 82, 0, 0, 6.28); ctx.fillStyle = '#e88a6a'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.stroke();
  for (let l = 1; l < 6; l++) { ctx.beginPath(); ctx.ellipse(0, 0, S.rx + 28 + l * 13 - 6, S.ry + 20 + l * 9 - 4, 0, 0, 6.28); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1.5; ctx.stroke(); } }
  rr(-S.rx - 20, -S.ry - 14, S.rx * 2 + 40, S.ry * 2 + 28, 14, S.beach ? 'rgba(255,240,200,.6)' : '#eef7fd', '#fff', 3);
  rr(-S.rx, -S.ry, S.rx * 2, S.ry * 2, 6, null, '#9cc3de', 3); line(0, -S.ry, 0, S.ry, '#9cc3de', 3);
  ctx.beginPath(); ctx.ellipse(0, 0, 60, 30, 0, 0, 6.28); ctx.strokeStyle = '#9cc3de'; ctx.lineWidth = 3; ctx.stroke();
  for (const s of [-1, 1]) rr(s > 0 ? S.rx - 70 : -S.rx, -70, 70, 140, 4, null, '#9cc3de', 3);
  if (!S.beach) for (let k = 0; k < 6; k++) { ctx.fillStyle = k % 2 ? '#fff' : INK; ctx.fillRect(-4, S.ry + 20 + k * 12, 8, 12); }
  else { rr(S.rx - 60, -S.ry - 110, 120, 44, 10, '#fff', INK, 2); text(`${S.score[0]} : ${S.score[1]}`, S.rx, -S.ry - 88, 20, '#ff6b3b'); }
  ctx.restore();
}
function drawGoal(s, S = STAD) {
  ctx.save(); ctx.translate(s < 0 ? S.x - S.rx : S.x + S.rx, S.y); ctx.scale(s, 1);
  line(0, -52, 0, -52 - 60, '#fff', 5); line(0, 52, 0, 52 - 60, '#fff', 5); line(0, -112, 0, -8, '#fff', 5);
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.moveTo(0, -52 + k * 20 - 60); ctx.lineTo(26, -40 + k * 16 - 50); ctx.stroke(); }
  line(0, -112, 26, -94, '#fff', 3); line(0, -8, 26, 6, '#fff', 3); line(26, -94, 26, 6, '#fff', 3);
  ctx.restore();
}
function drawFootball(S = STAD) {
  const B = S.ball, STAD_ = S; el(B.x, B.y, 9, 3, 'rgba(60,90,130,.2)', null);
  ctx.save(); ctx.translate(B.x, B.y - 9 - B.z); ctx.rotate(B.x * .05); el(0, 0, 9, 9, '#fff', INK, 1.5); poly([[0, -4], [4, -1], [2.5, 3.5], [-2.5, 3.5], [-4, -1]], INK, null); ctx.restore();
  if (S.goalFx > 0) { const p = 1 - S.goalFx / 2.5; text('ГОЛ!', S.x, S.y - 120 - p * 40, 50 + p * 10, `rgba(255,107,59,${1 - p * .7})`); }
}
function drawBleachers() {
  const S = STAD; ctx.save(); ctx.translate(S.x, S.y - S.ry - 110);
  for (let r = 0; r < 2; r++) rr(-330 + r * 20, r * 34 - 4, 640, 14, 4, ['#4d96ff', '#ff6b6b'][r], INK, 1.5);
  rr(-120, -120, 240, 60, 12, '#2d3550', INK, 2); text('СТАДИОН', 0, -100, 16, '#ffd93d');
  text(ev.type === 'sports' ? '🏅 ЗАБЕГ' : `${S.score[0]} : ${S.score[1]}`, 0, -76, 18, '#fff');
  line(-100, -60, -100, -4, '#5a6578', 5); line(100, -60, 100, -4, '#5a6578', 5);
  for (const [x, c] of [[-320, '#ff6b6b'], [320, '#4d96ff']]) { line(x, 30, x, -70, INK, 2); poly([[x, -70], [x + 34 + WIND * 6, -62], [x, -52]], c, INK, 1.2); }
  ctx.restore();
}
function drawBasketGround() {
  const K = BASK; ctx.save(); ctx.translate(K.x, K.y);
  rr(-K.w / 2, -K.d / 2, K.w, K.d, 8, 'rgba(232,140,80,.55)', '#fff', 4); line(0, -K.d / 2, 0, K.d / 2, '#fff', 3);
  for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s2 * K.w / 2, 0, 70, 50, 0, s2 > 0 ? Math.PI / 2 : -Math.PI / 2, s2 > 0 ? Math.PI * 1.5 : Math.PI / 2); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
  rr(-50, -K.d / 2 - 70, 100, 40, 10, '#fff', INK, 2); text(`${K.score[0]} : ${K.score[1]}`, 0, -K.d / 2 - 50, 18, '#ff6b3b');
  ctx.restore();
}
function drawHoop(sd) {
  const K = BASK, [hx, hy] = hoopPos(K, sd), side = sd ? -1 : 1; ctx.save(); ctx.translate(hx, K.y);
  rr(side * 18 - 4, hy - K.y - 20, 8, K.y - hy + 20, 3, '#9aa7b5', INK, 1.5); rr(side * 10 - 3, hy - K.y - 48, 6, 46, 2, '#fff', INK, 2);
  ctx.beginPath(); ctx.ellipse(0, hy - K.y + 2, 16, 5, 0, 0, 6.28); ctx.strokeStyle = '#ff6b3b'; ctx.lineWidth = 3; ctx.stroke();
  for (let k = -2; k <= 2; k++) line(k * 6, hy - K.y + 4, k * 4, hy - K.y + 22, 'rgba(255,255,255,.8)', 1.5);
  ctx.restore();
}
function drawBBall() {
  const K = BASK, b = K.ball; if (K.fx > 0) text('+2!', K.x, K.y - 220 - (1.5 - K.fx) * 30, 34, `rgba(255,107,59,${K.fx / 1.5})`);
  let x, y; if (b) { const tx = b.kind === 'pass' ? b.to.x : b.tx, ty = b.kind === 'pass' ? b.to.y - b.to.spec.h : b.ty; x = lerp(b.x0, tx, b.t); y = lerp(b.y0, ty, b.t) - Math.sin(b.t * Math.PI) * b.hgt; }
  else if (K.hold && K.sides.some(L => L.includes(K.hold))) { x = K.hold.x + K.hold.dir * 14; y = K.hold.y - K.hold.spec.h * .5 + Math.abs(Math.sin(T * 6)) * -10; } else return;
  el(x, y, 9, 9, '#ff8a3a', INK, 1.5); line(x - 9, y, x + 9, y, INK, 1); line(x, y - 9, x, y + 9, INK, 1);
}
function drawFloat(x, y, dp) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dp, 1); shadow(0, 4, 150, 14);
  rr(-140, -50, 280, 46, 12, '#ffd93d', INK, 2.5); for (const wx of [-100, 100]) { el(wx, -4, 18, 18, '#3a4560'); el(wx, -4, 7, 7, '#cfd8e3', null); }
  for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * .28 + Math.sin(T * 2 + k) * .04; ctx.save(); ctx.translate(0, -60); ctx.rotate(a); el(0, -90, 18, 90, SCARF[(k * 3) % 10], INK, 1.5); ctx.restore(); }
  el(0, -70, 36, 30, '#ff8fab', INK, 2); eyes([[-10, -74], [10, -74]], { seed: 2 }); ctx.beginPath(); ctx.arc(0, -66, 12, .2, Math.PI - .2); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  rr(-90, -40, 180, 26, 8, '#fff', INK, 1.5); text('КАРНАВАЛ', 0, -27, 16, '#e05a47');
  for (let k = 0; k < 3; k++) { const p = (T * .9 + k / 3) % 1; text('♪', 90 + p * 40, -110 - p * 70, 20, `rgba(80,60,160,${1 - p})`); }
  ctx.restore();
}
function drawPodium(px = STAD.x, py = STAD.y + 8) {
  ctx.save(); ctx.translate(px, py); shadow(0, 2, 120, 10);
  for (const [x, h, n, c] of [[-70, 36, 2, '#d7dde4'], [0, 52, 1, '#ffd93d'], [70, 24, 3, '#e0a060']]) { rr(x - 34, -h, 68, h, 4, c, INK, 2); text(String(n), x, -h / 2, 18, INK); }
  ctx.restore();
}
function drawCrate() { ctx.save(); ctx.translate(SUPPLY.x, SUPPLY.y); shadow(0, 2, 50, 8); rr(-44, -50, 88, 50, 6, '#d9a06e', INK, 2); line(-44, -25, 44, -25, '#9b6b43', 3); for (let k = 0; k < 5; k++) el(-30 + k * 15, -54, 6, 6, SCARF[k * 2], INK, 1); text('🎀', 0, -78, 20); ctx.restore(); }
function drawSAirport() {
  ctx.save(); ctx.translate(20750, 1040); shadow(0, 4, 220, 14);
  rr(-200, -120, 400, 120, 12, '#fff3e0'); rr(-190, -100, 380, 46, 8, '#bfe3f5', INK, 1.5); rr(-210, -134, 420, 20, 8, '#34c3c9');
  rr(-130, -176, 260, 36, 12, '#fff'); text('АЭРОПОРТ «ЛЕТО»', 0, -158, 20, '#ff6b3b');
  rr(220, -230, 50, 230, 6, '#e8f1f8'); rr(204, -270, 82, 44, 10, '#bfe3f5', INK, 2.5); el(245, -284, 6, 6, Math.sin(T * 4) > 0 ? '#ff6b6b' : '#7a2a2a', INK, 1.5);
  ctx.restore();
}
function drawTorch(t) {
  ctx.save(); ctx.translate(t.x, t.y); shadow(0, 2, 10, 4); rr(-4, -80, 8, 80, 3, '#9b6b43'); rr(-9, -92, 18, 14, 4, '#c9a13b', INK, 1.5);
  if (night25() && POLES[t.pole].state === 'ok') { const f = Math.sin(T * 9 + t.x) * 2; el(0, -100 + f * .3, 7, 11 + f, '#ffb347', null); el(0, -98, 4, 6, '#fff3b0', null); }
  ctx.restore();
}


// ---------- smart objects of the economy ----------
function objSign(o, y, col) {
  ctx.font = '900 22px Nunito, sans-serif'; const tw = ctx.measureText(o.sign).width + 32;
  rr(-tw / 2, y, tw, 38, 13, '#fff', INK, 2.5); text(o.sign, 0, y + 19, 22, col);
}
function drawObj(o) {
  if (o.hidden) return;
  const R = o.region, S = STORE[R], hw = o.w / 2, glow = o.shine > 0 ? o.shine : 0;
  ctx.save(); ctx.translate(o.x, o.y);
  shadow(0, 4, hw + 10, 12);
  if (o.kind === 'farm') {
    // field rows with crops that grow taller when the store has more grain
    const g = .35 + .65 * Math.min(1, S.grain / RES.grain.target);
    rr(-hw, -120, o.w, 130, 10, '#a8744a', INK, 2);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 9; k++) {
      const x = -hw + 28 + k * (o.w - 56) / 8, y = -96 + r * 30, h = 18 * g + Math.sin(T * 2 + k + r) * 1.5;
      line(x, y + 8, x, y + 8 - h, '#5fa04e', 2.5); el(x, y + 6 - h, 4, 6, '#f0c850', INK, 1);
    }
    if (o.glass) { ctx.globalAlpha = .45; rr(-hw - 8, -230, o.w + 16, 240, 30, '#d8f1ff', '#7fb4d6', 3); ctx.globalAlpha = 1; for (let k = 1; k < 6; k++) line(-hw - 8 + k * (o.w + 16) / 6, -226, -hw - 8 + k * (o.w + 16) / 6, 8, 'rgba(127,180,214,.7)', 2); objSign(o, -282, '#3f8f6b'); }
    else { line(-hw - 10, -128, -hw - 10, 10, '#8a5a3c', 4); line(hw + 10, -128, hw + 10, 10, '#8a5a3c', 4); objSign(o, -176, '#3f8f6b'); }
  } else if (o.kind === 'bakery') {
    const lit = night25() && powerOk(o.x);
    rr(-hw, -190, o.w, 190, 8, o.wall); rr(-hw - 10, -212, o.w + 20, 26, 8, o.roof);
    rr(hw - 70, -250, 34, 50, 4, '#c97a4a', INK, 2);   // chimney with smoke
    for (let k = 0; k < 3; k++) { const p = (T * .35 + k / 3) % 1; ctx.globalAlpha = .5 * (1 - p); el(hw - 53 + Math.sin(T + k) * 8, -258 - p * 90, 10 + p * 14, 9 + p * 12, '#fff', null); ctx.globalAlpha = 1; }
    objSign(o, -262, o.roof);
    rr(-hw + 16, -150, o.w - 120, 120, 8, lit ? '#fff3c4' : '#fffaf0');
    const n = Math.min(10, S.bread); for (let k = 0; k < n; k++) el(-hw + 40 + (k % 5) * 34, -112 + Math.floor(k / 5) * 40, 14, 9, '#d9963b', INK, 1.3);
    rr(-hw + 16, -150, o.w - 120, 120, 8, null, INK, 3);
    rr(hw - 92, -112, 64, 112, 8, '#8a5a3c'); el(hw - 40, -52, 3.5, 3.5, '#ffd93d', null);
  } else if (o.kind === 'sawmill') {
    poly([[-hw - 14, -170], [0, -230], [hw + 14, -170]], '#a8683c'); rr(-hw, -170, o.w, 12, 3, '#8a5a3c');
    for (const x of [-hw + 10, hw - 10]) rr(x - 6, -160, 12, 160, 3, '#8a5a3c');
    // saw table and a log pile that grows with the stock
    rr(-hw + 40, -60, 150, 16, 3, '#c99a6b'); ctx.save(); ctx.translate(-hw + 115, -66); ctx.rotate(T * 6); el(0, 0, 20, 20, '#c8d6e3', INK, 1.5); for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); poly([[18, -3], [25, 0], [18, 3]], '#c8d6e3', INK, 1); } ctx.restore();
    const n = Math.min(15, Math.ceil(S.wood / 3)); let k = 0;
    for (let r = 0; k < n && r < 5; r++) for (let j = 0; j < 5 - r && k < n; j++, k++) { const x = 40 + j * 26 + r * 13, y = -16 - r * 22; rr(x - 13, y - 10, 26, 20, 9, '#b07a4a', INK, 1.5); el(x - 10, y, 7, 9, '#e8c48a', INK, 1); }
    objSign(o, -284, '#8a5a3c');
  } else if (o.kind === 'orchard') {
    for (let k = 0; k < 4; k++) {
      const x = -hw + 60 + k * (o.w - 120) / 3; line(x, 0, x, -90, '#8a5a3c', 7);
      el(x, -120, 52, 40, '#6bcb77', INK, 2); for (let j = 0; j < 4; j++) el(x - 26 + j * 17, -112 + (j % 2) * 16, 7, 9, S.fruit > k * 3 + j ? '#ffd93d' : '#9fd88a', INK, 1);
    }
    rr(-30, -30, 60, 30, 4, '#c99a6b', INK, 2); text(RES.fruit.ic + ' ' + S.fruit, 0, -15, 16);
    objSign(o, -200, '#e8a05a');
  }
  else if (o.kind === 'site') {
    // foundation, then log walls rising with progress, then the roof frame
    const p = o.prog / o.need;
    rr(-hw, -16, o.w, 22, 4, '#b9c2cc', INK, 2);
    const rows = Math.floor(p * 8);
    for (let r = 0; r < rows; r++) rr(-hw + 14, -38 - r * 22, o.w - 28, 22, 10, r % 2 ? '#b07a4a' : '#c08a58', INK, 1.5);
    if (p > .8) { line(-hw + 6, -38 - rows * 22 + 22, 0, -110 - rows * 22, '#8a5a3c', 6); line(hw - 6, -38 - rows * 22 + 22, 0, -110 - rows * 22, '#8a5a3c', 6); }
    for (const x of [-hw - 4, hw + 4]) line(x, 6, x, -230, '#d9b26a', 4);
    line(-hw - 4, -150, hw + 4, -150, '#d9b26a', 3); line(-hw - 4, -60, hw + 4, -60, '#d9b26a', 3);
    rr(hw - 30, -14, 60, 18, 4, '#c08a58', INK, 1.2); text('🪵' + STORE[R].wood, hw, -5, 13);
    o.sign = `СТРОЙКА ${o.prog}/${o.need}`; objSign(o, -290, '#e8904a');
  }
  if (glow) { ctx.globalAlpha = Math.min(1, glow) * .6; text('✨', hw - 20, -150, 30); ctx.globalAlpha = 1; o.shine = Math.max(0, glow - DT); }
  ctx.restore();
}
