// =====================================================================
// projects: big jobs a whole town takes on together.
// The first one: a footbridge over the mountain river (01-core.js RIV).
// Without bridges the residents walk round by the road bridge or the spring.
// The AI director may propose a project (brain.py validates it), otherwise
// the town sometimes starts one by itself. Builders carry logs from the town
// store; when the deck is done, the new crossing changes everyone's walks.
// =====================================================================
const BRIDGE_N = 14;   // logs for one footbridge
const BRIDGES = [{ id: 'north', y: 2200 }, { id: 'south', y: 3790 }].map(b => ({ ...b, state: 'none', planks: 0, spots: [null, null, null], pop: -9 }));
const PROJ_ABOUT = { bridge: 'пешеходный мост через горную речку: соседям с разных берегов ходить друг к другу ближе; строят из брёвен со склада' };
const PROJ = { day: 0 };
const bridgeSite = () => BRIDGES.find(b => b.state === 'site');
const bridgeFree = () => BRIDGES.find(b => b.state === 'none');
const bridgePile = b => [riverX(b.y) - 270, b.y - 55];
function bridgeCross(b) { if (!CROSS.some(k => k.b === b)) CROSS.push({ y: b.y, b }); }

function projectStart(id, why) {
  if (id !== 'bridge' || bridgeSite()) return false;
  const b = bridgeFree(); if (!b) return false;
  b.state = 'site'; b.planks = 0; b.pop = T; stat('projects');
  if (why) chronicle('💡', why, 'M');
  chronicle('🌉', `${REG.M.name}: жители решили построить мост через речку! Нужно ${BRIDGE_N} 🪵`, 'M');
  return true;
}
function bridgeDone(b) {
  b.state = 'built'; b.pop = T; bridgeCross(b); stat('bridge');
  chronicle('🌉', `${REG.M.name}: мост через речку готов! Теперь к соседям на том берегу ходить совсем близко.`, 'M');
  if (viewRegion() === 'M') confettiBurst(riverX(b.y), b.y, ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#c08a58']);
}
// what the director is told about the town's projects
function projectInfo(R) {
  if (R !== 'M') return {};
  const o = {}, s = bridgeSite(), built = BRIDGES.filter(b => b.state === 'built').length;
  o.note = `Речка делит городок на два берега. Пешеходных мостов: ${built}. Вчера жители прошли лишних ${Math.round((RIVSTAT.prev || 0) / 50)} шагов в обход.`;
  if (s) o.building = `мост через речку: ${s.planks}/${BRIDGE_N} 🪵`;
  else if (bridgeFree()) o.projects = ['bridge'];
  return o;
}
// once a day: count the detours; without the AI the town sometimes starts the bridge by itself
function projectTick() {
  const d = gameDay(); if (PROJ.day === d) return;
  if (PROJ.day) { RIVSTAT.prev = RIVSTAT.detour; RIVSTAT.detour = 0; }
  PROJ.day = d;
  if (d < 2 || bridgeSite() || !bridgeFree()) return;
  if (Math.random() < (BRAIN.on ? .15 : .4)) projectStart('bridge');
}

ACT.bridge = { key: 'bridge', label: '🌉 строит мост через речку', icon: '🌉', short: 'Строить мост', w: 2.2, region: 'M',
  can: (c, tg) => { const b = tg && tg.spots && tg.state === 'site' ? tg : bridgeSite(); return !!b && b.spots.includes(null) && !isNight() && hasRes('M', 'wood'); },
  at: () => { const b = bridgeSite(); return b && bridgePile(b); },
  *run(c, tg) {
    const b = (tg && tg.spots && tg.state === 'site') ? tg : bridgeSite(); if (!b || !b.spots.includes(null)) return;
    const k = b.spots.indexOf(null); b.spots[k] = c; const rx = riverX(b.y), [px, py] = bridgePile(b);
    try {
      c.hat = 'hardhat'; let t = 0; const dur = c.ordered ? 70 : rnd(32, 46);
      while (b.state === 'site' && t < dur) {
        yield* walkTo(c, px + rnd(-50, 30), py + 34); c.dir = 1; c.pose = 'work'; c.prop = 'saw'; yield* wait(1.4);
        if (!hasRes('M', 'wood')) { c.prop = null; c.pose = 'stand'; say(c, 'Брёвен нет! Нужны брёвна.'); yield* wait(2); break; }
        addRes('M', 'wood', -1); c.prop = 'plank'; c.pose = 'stand';
        yield* walkTo(c, rx - 190, b.y + (k - 1) * 12);
        const end = rx - 150 + 300 * b.planks / BRIDGE_N;   // the deck so far, from the west bank
        yield* walkRaw(c, Math.max(rx - 170, end - 24), b.y + (k - 1) * 12);
        c.dir = 1; c.prop = 'hammer'; c.pose = 'work'; yield* wait(1.2);
        if (b.state === 'site') { b.planks++; b.pop = T; }
        c.prop = null; c.pose = 'stand';
        if (!c.bubble && Math.random() < .35) say(c, pick(['Ещё досочка!', 'Тук-тук молотком!', 'Не урони в речку!', 'Крепкий будет мост!']));
        if (b.planks >= BRIDGE_N && b.state === 'site') { bridgeDone(b); postcard(c, 'bridge'); }
        if (b.state === 'site') yield* walkRaw(c, rx - 190, b.y + 30);
        t += 6;
      }
      if (b.state === 'built') { c.pose = 'wave'; say(c, 'Ура! Мост готов!'); yield* wait(2.5); }
    } finally {
      b.spots[k] = null; c.prop = null; c.hat = null; c.pose = 'stand';
      if (b.state === 'site' && inRiver(c.x, c.y)) { c.x = rx - 190; c.y = b.y + 30; }   // never left standing on half a bridge
    }
  } };

// ---------- drawing ----------
const riverW = y => RIV.w * Math.min(1, .3 + (y - RIV.y0) / 450) + Math.max(0, y - (SEA_M - 260)) * .45;
function drawRiver() {
  const L = [], Rt = [];
  for (let y = RIV.y0; y <= RIV.y1; y += 20) { const x = riverX(y), w = riverW(y); L.push([x - w, y]); Rt.push([x + w, y]); }
  const path = () => { ctx.beginPath(); L.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); for (let i = Rt.length - 1; i >= 0; i--) ctx.lineTo(Rt[i][0], Rt[i][1]); ctx.closePath(); };
  path(); ctx.strokeStyle = '#8a7a52'; ctx.lineWidth = 16; ctx.stroke(); ctx.fillStyle = '#5fb4e6'; ctx.fill();
  ctx.save(); path(); ctx.clip();
  ctx.strokeStyle = 'rgba(160,220,250,.9)'; ctx.lineWidth = 14; ctx.beginPath(); L.forEach(([x, y], i) => i ? ctx.lineTo(riverX(y) - 6, y) : ctx.moveTo(riverX(y) - 6, y)); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 3;
  for (let k = 0; k < 40; k++) { const y = RIV.y0 + ((k * 83 + T * 70) % (RIV.y1 - RIV.y0)), x = riverX(y) + Math.sin(k * 2.3) * riverW(y) * .5; ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.quadraticCurveTo(x, y + 6, x + 10, y); ctx.stroke(); }
  for (let k = 0; k < 18; k++) {   // sun glints on the water
    const y = RIV.y0 + ((k * 211 + T * 40) % (RIV.y1 - RIV.y0)), x = riverX(y) + Math.sin(k * 1.7) * riverW(y) * .6, tw = Math.sin(T * 4 + k * 2.3);
    if (tw < .45 || SUN.dark > .6) continue; const z = (tw - .45) * 14;
    ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - z, y); ctx.lineTo(x + z, y); ctx.moveTo(x, y - z * .7); ctx.lineTo(x, y + z * .7); ctx.stroke();
  }
  ctx.restore();
  // the spring: a small pond with stones
  const sx = riverX(RIV.y0);
  el(sx, RIV.y0 + 4, 46, 22, '#6cc0ea', '#8a7a52', 4);
  for (const [dx, dy, r] of [[-52, -4, 13], [-34, -18, 10], [40, -14, 12], [56, 4, 10], [-8, -24, 9]]) el(sx + dx, RIV.y0 + dy, r, r * .75, '#b8b2aa', INK, 1.5);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 2; i++) { const r = ((T * 14 + i * 12) % 24); ctx.beginPath(); ctx.ellipse(sx, RIV.y0 + 4, r * 1.6, r * .7, 0, 0, 7); ctx.stroke(); }
}
// stone parapets where the road crosses the river (drawn over the road)
function drawRoadBridge() {
  const rx = riverX(ROAD_M);
  for (const dy of [-60, 46]) { rr(rx - 120, ROAD_M + dy, 240, 14, 6, '#d9cbb3', INK, 2); for (let x = rx - 110; x <= rx + 110; x += 55) rr(x - 7, ROAD_M + dy - 12, 14, 16, 3, '#cbbba0', INK, 1.5); }
}
function drawBridges() {
  for (const b of BRIDGES) {
    if (b.state === 'none') continue;
    const rx = riverX(b.y), y = b.y, built = b.state === 'built', n = built ? BRIDGE_N : b.planks;
    const pop = T - b.pop < .35 ? 1 + Math.sin((T - b.pop) / .35 * Math.PI) * .06 : 1;
    ctx.save(); ctx.translate(rx, y); ctx.scale(pop, pop);
    for (const px of [-120, -40, 40, 120]) rr(px - 7, -10, 14, 52, 3, '#7a5236', INK, 1.5);   // posts in the water
    const len = 320 * n / BRIDGE_N;
    if (len > 0) { rr(-160, -30, len, 60, 6, '#c08a58', INK, 2); ctx.strokeStyle = 'rgba(90,60,30,.55)'; ctx.lineWidth = 2; for (let x = -160 + 23; x < -160 + len - 4; x += 23) { ctx.beginPath(); ctx.moveTo(x, -28); ctx.lineTo(x, 28); ctx.stroke(); } }
    if (built) {
      for (const ry of [-30, 26]) { rr(-164, ry - 26, 328, 8, 3, '#a8683c', INK, 1.5); for (let x = -160; x <= 160; x += 40) rr(x - 4, ry - 24, 8, 26, 2, '#a8683c', INK, 1.2); }
      for (const fx of [-164, 164]) { line(fx, -56, fx, -96, INK, 2.5); poly([[fx, -96], [fx + (fx < 0 ? 30 : -30), -88], [fx, -80]], fx < 0 ? '#ff6b6b' : '#4d96ff', INK, 1.2); }
    }
    ctx.restore();
    if (!built) {   // the log pile and a sign
      const [px, py] = bridgePile(b), w = Math.min(6, STORE.M.wood);
      for (let i = 0; i < w; i++) { const row = i < 3 ? 0 : i < 5 ? 1 : 2, col = i < 3 ? i : i < 5 ? i - 3 : 0; const lx = px - 40 + col * 34 + row * 17, ly = py - row * 22; rr(lx - 22, ly - 11, 44, 22, 10, '#b07a4a', INK, 1.5); el(lx + 20, ly, 7, 10, '#e0b07a', INK, 1.2); }
      rr(px - 90, py - 120, 180, 44, 10, '#fff', INK, 2); text(`🌉 МОСТ ${b.planks}/${BRIDGE_N}`, px, py - 98, 17, '#8a5a3c');
    }
  }
}
