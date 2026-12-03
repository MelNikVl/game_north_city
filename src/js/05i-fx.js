// =====================================================================
// little things that make the world feel alive (visual only, no game logic):
// footprints in the snow, snow sparkles, breath puffs in the cold,
// fireflies on warm nights, a soft vignette and paper grain over the picture.
// =====================================================================
const CHAR_K = 1.18;                 // animals are drawn a bit bigger than their "body" in the world
const PRINTS = [], PRINT_MAX = 500, PRINT_LIFE = 40;
const PUFFS = [];
const snowyAt = x => regionOf(x) === 'N';
function fxTick() {
  pathTick();
  for (const c of chars) {
    if (c.hidden || c.inside || c.pose === 'para' || c.pose === 'swim' || c.pose === 'ride') continue;
    // footprints: two little paws every few steps while walking in the north
    if (c.pose === 'walk' && snowyAt(c.x)) {
      c.fxStep = (c.fxStep || 0) + DT;
      if (c.fxStep > .32) { c.fxStep = 0; c.fxSide = !c.fxSide; PRINTS.push({ x: c.x - c.dir * 6, y: c.y + (c.fxSide ? -4 : 4), d: c.dir, t: T, s: c.spec.h > 90 ? 1.3 : 1 }); if (PRINTS.length > PRINT_MAX) PRINTS.shift(); }
    }
    // breath puffs in the cold, from the muzzle
    if (snowyAt(c.x) && !c.sleeping && Math.random() < DT * .35) PUFFS.push({ x: c.x + c.dir * (c.spec.head[0] + 14) * CHAR_K, y: c.y + (c.spec.head[1] + 6) * CHAR_K, vx: c.dir * 14 + WIND * 30, t: 0 });
  }
  for (let i = PUFFS.length - 1; i >= 0; i--) { const p = PUFFS[i]; p.t += DT; p.x += p.vx * DT; p.y -= 9 * DT; if (p.t > 1.4) PUFFS.splice(i, 1); }
  while (PRINTS.length && T - PRINTS[0].t > PRINT_LIFE) PRINTS.shift();
}
// ground pass: footprints and sparkles on the snow
function drawSnowFx(v) {
  if (v.x0 > 12200) return;
  for (const p of PRINTS) {
    if (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
    const a = .28 * (1 - (T - p.t) / PRINT_LIFE);
    ctx.fillStyle = `rgba(120,160,200,${a})`;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 5 * p.s, 3 * p.s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x + p.d * 6 * p.s, p.y - 1, 2 * p.s, 1.6 * p.s, 0, 0, 7); ctx.fill();
  }
  if (SUN.dark > .5) return;
  // sparkles: fixed spots on a grid, each one twinkles now and then
  const G = 150, x0 = Math.floor(Math.max(0, v.x0) / G), x1 = Math.floor(Math.min(12100, v.x1) / G), y0 = Math.floor(Math.max(HOR + 40, v.y0) / G), y1 = Math.floor(Math.min(H, v.y1) / G);
  for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) {
    const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, r = h - Math.floor(h);
    const tw = Math.sin(T * (1.5 + r * 2) + r * 40); if (tw < .7) continue;
    const x = i * G + r * G, y = j * G + ((r * 7.3) % 1) * G, s = (tw - .7) / .3 * 7 + 1.5;
    if (y < HOR + 40 || (y > ROAD1 - 60 && y < ROAD1 + 60) || (y > ROAD2 - 60 && y < ROAD2 + 60)) continue;
    ctx.strokeStyle = `rgba(255,255,255,${.95 * (1 - SUN.dark * 2)})`; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.moveTo(x, y - s); ctx.lineTo(x, y + s); ctx.stroke();
    el(x, y, 1.6, 1.6, '#e8f6ff', null);
  }
}
function drawPuffs(v) {
  for (const p of PUFFS) {
    if (p.x < v.x0 || p.x > v.x1) continue;
    const k = p.t / 1.4; el(p.x, p.y, 4 + k * 9, 3 + k * 6, `rgba(255,255,255,${.75 * (1 - k)})`, null);
  }
}
// lights pass ('lighter'): fireflies over the grass and palms on warm nights
function drawFireflies(v, a) {
  if (v.x1 < 13000 || a < .35) return;
  for (let i = 0; i < 640; i++) {
    const bx = 13200 + ((i * 2671.3) % 24600), by = 1300 + ((i * 1597.7) % 2900);
    if (bx > 29000 && inRiver(bx, by, 40)) continue;
    const x = bx + Math.sin(T * .37 + i) * 60 + Math.sin(T * .9 + i * 3) * 18, y = by + Math.cos(T * .29 + i * 2) * 40;
    if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
    const on = Math.max(0, Math.sin(T * 1.7 + i * 5.1)); if (on < .1) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, `rgba(230,255,140,${.75 * on * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52); el(x, y, 2.2, 2.2, `rgba(255,255,200,${on})`, null);
  }
}
// daytime life: butterflies over the summer and mountain meadows, glints on the snow in the north
function drawDayLife(v) {
  const DK = SUN.darkR || { N: SUN.dark, S: SUN.dark, M: SUN.dark };
  if (v.x0 < 12200 && DK.N < .3) for (let i = 0; i < 420; i++) {
    const x = 150 + ((i * 3571.7) % 11900), y = 900 + ((i * 1733.3) % 3900); if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
    const tw = Math.sin(T * 2.3 + i * 7.7); if (tw < .82) continue; star5(x, y, 2 + (tw - .82) * 30, `rgba(255,255,255,${(tw - .82) * 5.5})`, null);
  }
  for (const [R, x0, w, y0, h, n] of [['S', 13300, 14600, 1300, 2200, 70], ['M', 30300, 10600, 1500, 3000, 70]]) {
    if (v.x1 < x0 || v.x0 > x0 + w || DK[R] > .3 || weather(R).rain || weather(R).bad) continue;
    for (let i = 0; i < n; i++) {
      const bx = x0 + ((i * 2389.3) % w), by = y0 + ((i * 977.1) % h), x = bx + Math.sin(T * .31 + i) * 140 + Math.sin(T * 1.3 + i * 2) * 20, y = by + Math.cos(T * .23 + i * 3) * 70 - Math.abs(Math.sin(T * 2 + i)) * 12;
      if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1 || (R === 'M' && inRiver(x, y, 20))) continue;
      const f = Math.abs(Math.sin(T * 11 + i * 1.3)), col = SCARF[(i * 7) % 10];
      ctx.save(); ctx.translate(x, y); ctx.scale(f * .9 + .15, 1);
      el(-6, -4, 7, 5, col, INK, 1); el(6, -4, 7, 5, col, INK, 1); el(-5, 3, 5, 4, col, INK, 1); el(5, 3, 5, 4, col, INK, 1); ctx.restore();
      line(x, y - 6, x, y + 5, INK, 1.6);
    }
  }
}
// screen pass: soft vignette and a whisper of paper grain (storybook feel)
let GRAIN = null;
function drawStoryOverlay() {
  if (!GRAIN) {
    const g = document.createElement('canvas'); g.width = g.height = 160; const q = g.getContext('2d'), im = q.createImageData(160, 160);
    for (let i = 0; i < im.data.length; i += 4) { const n = 110 + Math.random() * 145; im.data[i] = n; im.data[i + 1] = n * .97; im.data[i + 2] = n * .9; im.data[i + 3] = 255; }
    q.putImageData(im, 0, 0); GRAIN = ctx.createPattern(g, 'repeat');
  }
  ctx.save(); ctx.globalAlpha = .05; ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = GRAIN; ctx.fillRect(0, 0, VW, VH); ctx.restore();
  const r = Math.hypot(VW, VH) / 2, g = ctx.createRadialGradient(VW / 2, VH / 2, r * .55, VW / 2, VH / 2, r);
  g.addColorStop(0, 'rgba(40,50,90,0)'); g.addColorStop(1, `rgba(40,50,90,${.16 + SUN.dark * .14})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, VW, VH);
}

// ---------- colour mood: every town has its own light (soft-light grade over its part of the world) ----------
const GRADE = {
  N: { morning: [255, 170, 200, .16], day: [150, 195, 255, .12], evening: [255, 150, 185, .17], night: [110, 200, 255, .16] },
  S: { morning: [255, 190, 140, .16], day: [255, 205, 100, .14], evening: [255, 120, 50, .22], night: [170, 110, 255, .16] },
  M: { morning: [255, 200, 150, .14], day: [140, 230, 170, .10], evening: [255, 165, 80, .18], night: [80, 200, 190, .14] },
};
const REG_X = { N: [0, 13000], S: [13000, 29000], M: [29000, 41000] };
function drawGrade(v) {
  const tn = SUN.t.name;
  ctx.globalCompositeOperation = 'soft-light';
  for (const R of REGS) {
    const x0 = Math.max(REG_X[R][0], v.x0), x1 = Math.min(REG_X[R][1], v.x1); if (x1 <= x0) continue;
    const [r, g, b, a] = GRADE[R][tn] || GRADE[R].day; ctx.fillStyle = `rgba(${r},${g},${b},${a * 2.2})`; ctx.fillRect(x0, v.y0, x1 - x0, v.y1 - v.y0);
  }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- chimney smoke for the cold towns (bear houses have their own) ----------
const HOUSE_SMOKE = { penguin: [60, -197, 1], deer: [60, -139, 1], fox: [60, -150, 1], hedgehog: [60, -124, 1], beaver: [0, -126, 0], seal: [0, -160, 0] };
function chimneySmoke(x, y, ph) {
  for (let i = 0; i < 4; i++) { const p = (T * .25 + i / 4 + ph) % 1; el(x + Math.sin(p * 6 + i) * 8 + WIND * p * 70, y - p * 90, 9 + p * 14, 7 + p * 10, `rgba(240,245,250,${.75 * (1 - p)})`, `rgba(150,165,190,${.35 * (1 - p)})`, 1); }
}
function houseChimney(h, home) {
  const S = HOUSE_SMOKE[h.sp]; if (!S) return;
  const [x, y, pipe] = S;
  if (pipe) { rr(x - 9, y - 34, 18, 40, 3, '#9b8b80', INK, 1.5); rr(x - 12, y - 40, 24, 8, 3, '#b0a296', INK, 1.5); }
  if (home || SUN.t.name === 'morning') chimneySmoke(x, y - (pipe ? 42 : 4), h.ph || 0);
}

// ---------- holiday decorations along the streets (they appear bit by bit while the town gets ready) ----------
const DECOR_COLS = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff8fab', '#b983ff'];
const anchorsOf = R => R === 'N' ? LAMPS.map(l => [l.x + 16, l.y - 96]) : R === 'S' ? TORCHES.map(t => [t.x, t.y - 96])
  : Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return [PLACES.M.fest[0] + Math.cos(a) * 600, PLACES.M.fest[1] + Math.sin(a) * 280 - 110, true]; });
function decorLinks(R) {   // pairs of neighbouring posts on one row
  const A = anchorsOf(R), L = [];
  if (R === 'M') { for (let i = 0; i < A.length; i++) L.push([A[i], A[(i + 1) % A.length]]); return L; }
  for (const a of A) { let best = null, bd = 950; for (const b of A) if (b !== a && b[0] > a[0] && Math.abs(b[1] - a[1]) < 30 && b[0] - a[0] < bd) { bd = b[0] - a[0]; best = b; } if (best) L.push([a, best]); }
  return L;
}
const DECOR_LINKS = {};
function drawEventDecor(v) {
  const type = ev.prep ? ev.prep.type : ev.type; if (!type) return;
  const R = ev.prep ? (ev.prep.region || 'N') : evRegion(), f = ev.prep ? ev.prep.n / ev.prep.need : 1;
  const kind = type === 'newyear' || type === 'fair' ? 'lights' : type === 'fest' ? 'ribbons' : type === 'sports' || type === 'volleycup' ? 'flags'
    : ['carnival', 'surfcup', 'snorkel'].includes(type) ? 'lanterns' : null;
  if (!kind) return;
  const links = DECOR_LINKS[R] || (DECOR_LINKS[R] = decorLinks(R)), n = Math.ceil(links.length * f);
  const night = SUN.dark > .2;
  for (let i = 0; i < n; i++) {
    const [a, b] = links[i];
    if (Math.max(a[0], b[0]) < v.x0 - 100 || Math.min(a[0], b[0]) > v.x1 + 100 || a[1] < v.y0 - 300 || a[1] > v.y1) continue;
    if (a[2]) { line(a[0], a[1] + 4, a[0], a[1] + 110, '#8a5a3c', 4); el(a[0], a[1] + 112, 10, 4, 'rgba(60,90,130,.2)', null); }   // little posts round the square
    const sag = 40 + Math.abs(b[0] - a[0]) * .05, pt = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(t * Math.PI) * sag + Math.sin(T * 1.5 + i) * WIND * 6 * Math.sin(t * Math.PI)];
    if (kind !== 'ribbons') { ctx.beginPath(); for (let k = 0; k <= 12; k++) { const [x, y] = pt(k / 12); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = 'rgba(43,58,85,.7)'; ctx.lineWidth = 1.6; ctx.stroke(); }
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (kind === 'lights') {
      const m = Math.max(4, Math.floor(len / 34));
      for (let k = 1; k < m; k++) { const [x, y] = pt(k / m), col = DECOR_COLS[(k + i) % DECOR_COLS.length], on = .55 + .45 * Math.sin(T * 3 + k * 1.7 + i);
        if (night) el(x, y + 6, 13, 13, col + '33', null); el(x, y + 5, 4.5, 6, night ? col : col, INK, 1); if (night && on > .7) el(x, y + 4, 2, 2.5, '#fff', null); }
    } else if (kind === 'flags') {
      const m = Math.max(4, Math.floor(len / 46));
      for (let k = 1; k < m; k++) { const [x, y] = pt(k / m), sw = Math.sin(T * 4 + k) * 3 * (1 + Math.abs(WIND)); poly([[x - 11, y], [x + 11, y], [x + sw, y + 24]], DECOR_COLS[(k + i) % DECOR_COLS.length], INK, 1); }
    } else if (kind === 'lanterns') {
      const m = Math.max(3, Math.floor(len / 80));
      for (let k = 1; k < m; k++) { const [x, y] = pt(k / m), col = DECOR_COLS[(k * 2 + i) % DECOR_COLS.length], sw = Math.sin(T * 1.8 + k + i) * .12;
        ctx.save(); ctx.translate(x, y); ctx.rotate(sw); line(0, 0, 0, 10, INK, 1.2); if (night) el(0, 26, 26, 26, col + '40', null); el(0, 26, 13, 16, col, INK, 1.5); rr(-7, 9, 14, 4, 2, '#ffd93d', INK, 1); rr(-6, 40, 12, 4, 2, '#ffd93d', INK, 1); line(-8, 26, 8, 26, 'rgba(43,58,85,.35)', 1); ctx.restore(); }
    }
    if (kind === 'ribbons') for (const [px, py] of [a, b]) for (let k = 0; k < 3; k++) {   // ribbons tied to the posts, fluttering in the wind
      const col = DECOR_COLS[(k * 2 + i) % DECOR_COLS.length]; ctx.beginPath(); ctx.moveTo(px, py + 8);
      for (let s = 1; s <= 6; s++) ctx.lineTo(px + (WIND * 14 + 6 + k * 4) * s * .9 * (k % 2 ? 1 : -1) * .6 + Math.sin(T * 5 + s + k) * 4, py + 8 + s * 11);
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
}

// ---------- worn paths: where animals walk a lot, the grass gets trodden into a path ----------
const PATH_G = 100, PATH_W = Math.ceil(W / PATH_G), PATH = new Float32Array(PATH_W * Math.ceil(H / PATH_G));
let pathDecay = 0;
function pathTick() {
  for (const c of chars) if (c.pose === 'walk' && !c.inside && !c.hidden && c.x > 13000) { const i = Math.floor(c.y / PATH_G) * PATH_W + Math.floor(c.x / PATH_G); if (i >= 0 && i < PATH.length) PATH[i] = Math.min(240, PATH[i] + DT); }
  pathDecay += DT; if (pathDecay > 5) { pathDecay = 0; for (let i = 0; i < PATH.length; i++) if (PATH[i]) PATH[i] *= .995; }
}
function drawPaths(v) {
  if (v.x1 < 13000) return;
  const i0 = Math.max(100, Math.floor(v.x0 / PATH_G)), i1 = Math.min(PATH_W - 1, Math.floor(v.x1 / PATH_G)), j0 = Math.max(0, Math.floor(v.y0 / PATH_G)), j1 = Math.min(Math.floor(H / PATH_G) - 1, Math.floor(v.y1 / PATH_G));
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
    const p = PATH[j * PATH_W + i]; if (p < 4) continue;
    const x = i * PATH_G + 50, y = j * PATH_G + 50;
    if (Math.abs(y - ROAD_M) < 80 && x > 29000 || Math.abs(y - ROAD_S) < 80 && x < 29000 || (x > 29000 && inRiver(x, y, 30))) continue;
    const a = Math.min(.28, (p - 4) / 50);
    ctx.fillStyle = x > 29000 ? `rgba(170,140,95,${a})` : `rgba(190,150,100,${a * .8})`;
    ctx.beginPath(); ctx.ellipse(x + Math.sin(i * 3.1 + j) * 12, y + Math.cos(i + j * 2.3) * 10, 62, 34, 0, 0, 7); ctx.fill();
  }
}
const pathSave = () => { const o = []; for (let i = 0; i < PATH.length; i++) if (PATH[i] >= 4) o.push(i, Math.round(PATH[i])); return o; };
const pathLoad = a => { if (!Array.isArray(a)) return; for (let k = 0; k + 1 < a.length; k += 2) { const i = a[k] | 0; if (i >= 0 && i < PATH.length) PATH[i] = clamp(+a[k + 1] || 0, 0, 240); } };
