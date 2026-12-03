// =====================================================================
// the planet: trade between towns and new settlements simulated as a summary
// =====================================================================
// Level of detail: the three towns on screen are simulated in full (every
// animal, every step). New settlements that the animals found later are
// simulated as a summary — population, food, goods — a few times a minute.
// That keeps the game fast however big the world grows.

// ---------- trade: the train carries surplus to the town that lacks it ----------
let tradeT = 50;
function tradeTick() {
  tradeT -= DT; if (tradeT > 0) return; tradeT = rnd(45, 70);
  for (const k of shuffle(Object.keys(RES))) {
    const tgt = RES[k].target;
    const from = REGS.filter(R => STORE[R][k] > tgt * 1.6 && STORE[R][k] >= 15).sort((a, b) => STORE[b][k] - STORE[a][k])[0];
    const to = REGS.filter(R => R !== from && STORE[R][k] < tgt * .5).sort((a, b) => STORE[a][k] - STORE[b][k])[0];
    if (!from || !to) continue;
    const n = Math.min(10, Math.floor(STORE[from][k] - tgt));
    STORE[from][k] -= n; STORE[to][k] = Math.min(RES_CAP, STORE[to][k] + n);
    stat('trade'); news(`🚂 Поезд привёз ${n} ${RES[k].ic} (${RES[k].ru}): ${REG[from].short} → ${REG[to].short}`);
    return;   // one delivery at a time
  }
}

// ---------- settlements ----------
const BIOMES = {
  forest: { ic: '🌲', ru: 'лесной посёлок', makes: 'wood' }, island: { ic: '🏝️', ru: 'посёлок на острове', makes: 'fish' },
  meadow: { ic: '🌻', ru: 'посёлок на лугу', makes: 'grain' }, tundra: { ic: '🧊', ru: 'посёлок в тундре', makes: 'fish' },
  oasis: { ic: '🌴', ru: 'посёлок в оазисе', makes: 'fruit' }, hills: { ic: '🫐', ru: 'посёлок на холмах', makes: 'berry' },
};
const SETTLE_NAMES = { forest: ['Сосновка', 'Шишкино', 'Еловый Бор'], island: ['Ракушкино', 'Тихая Бухта', 'Чаячий'], meadow: ['Подсолнухово', 'Ромашково', 'Медовка'],
  tundra: ['Ледянка', 'Снежинкино', 'Звёздный'], oasis: ['Финиковка', 'Радужное', 'Солнечный'], hills: ['Черничное', 'Камушки', 'Ветряки'] };
const SETTLE_MAX = 10;
const TOWN_GEO = { N: [62, 20], S: [-8, 95], M: [35, 170] };   // [latitude, longitude] of the big towns on the globe
const SETTLEMENTS = [];
let settleT = 200, settleTickT = 20;
const MILESTONES = [[8, '🏫', 'построили свою школу'], [12, '☕', 'открыли кафе'], [16, '🎡', 'поставили карусель'], [20, '🏙️', 'вырос в настоящий город']];
function canFound() {
  // a settlement is founded when a big town is full (no free house slots) and doing well
  return REGS.filter(R => !HOUSE_SLOTS[R].some(([x, y]) => !slotUsed(x, y)) && foodIn(R) >= 30 && townMood(R) > .5);
}
function foundSettlement(R) {
  const used = new Set(SETTLEMENTS.map(s => s.name)), biome = pick(Object.keys(BIOMES).filter(b => SETTLE_NAMES[b].some(n => !used.has(n))));
  if (!biome) return null;
  const name = pick(SETTLE_NAMES[biome].filter(n => !used.has(n)));
  const founders = shuffle(chars.filter(c => c.homeReg === R && (has(c, 'free') || has(c, 'curious') || has(c, 'helper')))).slice(0, 2);
  const [lat0, lon0] = TOWN_GEO[R];
  const s = { name, biome, from: R, pop: 4, food: 12, stock: 0, houses: 4, mood: .8, day: gameDay(), lat: clamp(lat0 + rnd(-45, 45), -70, 75), lon: (lon0 + rnd(30, 140)) % 360,
    founders: founders.map(c => c.name), done: [] };
  SETTLEMENTS.push(s);
  addRes(R, 'wood', -10); addRes(R, 'bread', -8);
  for (const c of founders) { c.mem.push({ day: gameDay(), ic: BIOMES[biome].ic, text: `основание посёлка «${name}»` }); if (c.mem.length > 6) c.mem.shift(); c.needs.work = 1; c.needs.fun = 1; }
  const B = BIOMES[biome];
  chronicle(B.ic, founders.length
    ? `${REG[R].name} стал тесным! ${founders.map(c => c.name).join(' и ')} помогают переселенцам основать ${B.ru} «${name}». Город дал им 10 🪵 и 8 🍞 в дорогу.`
    : `${REG[R].name} стал тесным! Переселенцы основали ${B.ru} «${name}». Город дал им 10 🪵 и 8 🍞 в дорогу.`, R);
  return s;
}
function settleTick() {
  settleT -= DT;
  if (settleT <= 0) { settleT = rnd(500, 800); if (SETTLEMENTS.length < SETTLE_MAX) { const L = canFound(); if (L.length && Math.random() < .6) foundSettlement(pick(L)); } }
  settleTickT -= DT; if (settleTickT > 0) return; settleTickT = 20;
  for (const s of SETTLEMENTS) {
    const B = BIOMES[s.biome], food = !!RES[B.makes].food;
    // production: workers make the local specialty; food specialties also feed the settlement
    const made = s.pop * .25 * (.6 + s.mood * .6);
    if (food) s.food += made * .6; s.stock += food ? made * .4 : made;
    s.food = Math.min(s.food - s.pop * .14, s.pop * 15);   // storage is limited
    // trade with the big towns: send the specialty, get bread back
    s.stock = Math.min(s.stock, 30);
    const R = REGS.slice().sort((a, b) => shortage(b, B.makes) - shortage(a, B.makes))[0];
    // send goods only where they are needed (or extra bread is wanted)
    if (s.stock >= 8 && (shortage(R, B.makes) > 0 || s.food < s.pop)) {
      const n = Math.floor(s.stock); s.stock -= n; addRes(R, B.makes, n);
      const bread = Math.min(STORE[R].bread, Math.ceil(n / 2)); if (bread > 0) { STORE[R].bread -= bread; s.food += bread * 1.5; }
      if (Math.random() < .25) news(`${B.ic} «${s.name}» прислал ${n} ${RES[B.makes].ic} в ${REG[R].short}${bread ? ` и получил ${bread} 🍞` : ''}`);
    }
    if (s.food < 0) { s.food = 0; s.mood = Math.max(0, s.mood - .15); } else s.mood = Math.min(1, s.mood + (s.food > s.pop ? .05 : -.02));
    // growth: plenty of food and a good mood bring new settlers
    if (s.food > s.pop * 3 && s.mood > .6 && Math.random() < .1) { s.pop++; s.food -= 3; if (s.pop > s.houses) s.houses++; }
    if (s.mood < .25 && s.pop > 3 && Math.random() < .3) { s.pop--; news(`😟 В «${s.name}» не хватает еды — один житель уехал. Пришлите хлеба!`); }
    for (const [n, ic, text] of MILESTONES) if (s.pop >= n && !s.done.includes(n)) { s.done.push(n); chronicle(ic, `«${s.name}»: жителей уже ${s.pop} — ${text}!`, s.from); }
  }
}
// the player can send bread to a settlement from its home town
function sendAid(s) {
  const R = s.from, n = Math.min(10, STORE[R].bread); if (n <= 0) { toast('На складе нет хлеба 😢'); return; }
  STORE[R].bread -= n; s.food += n * 1.5; s.mood = Math.min(1, s.mood + .15);
  chronicle('🎁', `${REG[R].short} отправил ${n} 🍞 в посёлок «${s.name}». Спасибо!`, R);
}

// ---------- drawing the planet ----------
let planetRot = 0;
function drawPlanet(cv, t) {
  const g = cv.getContext('2d'), W2 = cv.width, R0 = W2 * .42, cx = W2 / 2, cy = W2 / 2;
  g.clearRect(0, 0, W2, W2);
  const grad = g.createRadialGradient(cx - R0 * .3, cy - R0 * .3, R0 * .1, cx, cy, R0); grad.addColorStop(0, '#8fd3ff'); grad.addColorStop(1, '#2f7fc1');
  g.fillStyle = grad; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.fill();
  // project lat/lon onto the visible half of a slowly turning globe
  const proj = (lat, lon) => { const la = lat * Math.PI / 180, lo = (lon + t) * Math.PI / 180; const z = Math.cos(la) * Math.cos(lo); return { x: cx + R0 * Math.cos(la) * Math.sin(lo), y: cy - R0 * Math.sin(la), front: z > 0, z }; };
  g.save(); g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.clip();
  for (const [lat, lon, r, col] of [[55, 10, 34, '#e8f4ff'], [30, 120, 42, '#7ccf72'], [-10, 80, 40, '#e8d08a'], [10, 200, 46, '#6bbf5f'], [-40, 300, 36, '#9bd67f'], [70, 250, 30, '#e8f4ff'], [-65, 150, 50, '#f2f8ff']]) {
    const p = proj(lat, lon); if (!p.front) continue; g.globalAlpha = .9; g.fillStyle = col; g.beginPath(); g.ellipse(p.x, p.y, r * p.z * W2 / 300, r * W2 / 300 * .8, 0, 0, 7); g.fill(); }
  g.restore(); g.globalAlpha = 1;
  g.strokeStyle = '#2b3a55'; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R0, 0, 7); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const mark = (lat, lon, ic, label, big) => { const p = proj(lat, lon); if (!p.front) return; g.font = `${big ? 26 : 20}px sans-serif`; g.fillText(ic, p.x, p.y); g.font = `900 ${big ? 12 : 11}px Nunito, sans-serif`; g.fillStyle = '#fff'; g.strokeStyle = '#2b3a55'; g.lineWidth = 3; g.strokeText(label, p.x, p.y + 19); g.fillText(label, p.x, p.y + 19); };
  for (const R of REGS) mark(...TOWN_GEO[R], REG[R].ic, REG[R].short, true);
  for (const s of SETTLEMENTS) mark(s.lat, s.lon, BIOMES[s.biome].ic, s.name, false);
}
