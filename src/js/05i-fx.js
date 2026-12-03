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
  if (v.x0 > 9200) return;
  for (const p of PRINTS) {
    if (p.x < v.x0 || p.x > v.x1 || p.y < v.y0 || p.y > v.y1) continue;
    const a = .28 * (1 - (T - p.t) / PRINT_LIFE);
    ctx.fillStyle = `rgba(120,160,200,${a})`;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, 5 * p.s, 3 * p.s, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(p.x + p.d * 6 * p.s, p.y - 1, 2 * p.s, 1.6 * p.s, 0, 0, 7); ctx.fill();
  }
  if (SUN.dark > .5) return;
  // sparkles: fixed spots on a grid, each one twinkles now and then
  const G = 150, x0 = Math.floor(Math.max(0, v.x0) / G), x1 = Math.floor(Math.min(9100, v.x1) / G), y0 = Math.floor(Math.max(HOR + 40, v.y0) / G), y1 = Math.floor(Math.min(H, v.y1) / G);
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
  if (v.x1 < 10000 || a < .35) return;
  for (let i = 0; i < 640; i++) {
    const bx = 10200 + ((i * 2671.3) % 21600), by = 1300 + ((i * 1597.7) % 2900);
    if (bx > 23000 && inRiver(bx, by, 40)) continue;
    const x = bx + Math.sin(T * .37 + i) * 60 + Math.sin(T * .9 + i * 3) * 18, y = by + Math.cos(T * .29 + i * 2) * 40;
    if (x < v.x0 || x > v.x1 || y < v.y0 || y > v.y1) continue;
    const on = Math.max(0, Math.sin(T * 1.7 + i * 5.1)); if (on < .1) continue;
    const g = ctx.createRadialGradient(x, y, 0, x, y, 26); g.addColorStop(0, `rgba(230,255,140,${.75 * on * a})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52); el(x, y, 2.2, 2.2, `rgba(255,255,200,${on})`, null);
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
