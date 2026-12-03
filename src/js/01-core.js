"use strict";
// =====================================================================
// basics
// =====================================================================
const cv = document.getElementById('c');
let ctx = cv.getContext('2d');   // let: postcards (10d-postcards.js) borrow the drawing helpers for a small canvas
const W = 41000, H = 5200, HOR = 700, INK = '#2b3a55';
const NX1 = 12000, SX0 = 14000, SX1 = 28000, MX0 = 30000;   // north 0..12000 (park at the east end) | sea | summer 14000..28000 (park at the east end) | sea | mountains 30000..41000 (park at the east end)
const regionOf = x => x < 13000 ? 'N' : x < 29000 ? 'S' : 'M';
const REGS = ['N', 'S', 'M'];
const REG = {
  N: { x0: 0, x1: 12000, cx: 4500, cy: 2300, ic: '❄️', name: 'Северный городок', short: 'Север', to: 'на север', at: 'на севере', next: 'S' },
  S: { x0: 14000, x1: 28000, cx: 19300, cy: 2600, ic: '🌴', name: 'Летний город', short: 'Юг', to: 'на юг', at: 'на юге', next: 'M' },
  M: { x0: 30000, x1: 41000, cx: 34000, cy: 2600, ic: '⛰️', name: 'Горный городок', short: 'Горы', to: 'в горы', at: 'в горах', next: 'N' } };
const mY = x => 1310 - 980 * Math.exp(-Math.pow((x - 36500) / 720, 2));
const ROAD_M = 2990, SEA_M = 4600;
// the mountain river: from a spring at the foot of the mountain down to the sea (between the house rows)
const RIV = { x: 35000, y0: 1480, y1: SEA_M + 30, w: 62 };
const riverX = y => RIV.x + 70 * Math.sin((y - 1500) / 380);
const inRiver = (x, y, pad = 0) => y > RIV.y0 - pad && y < RIV.y1 && Math.abs(x - riverX(Math.min(y, RIV.y1))) < RIV.w + pad;
// places to cross it: the road bridge always; footbridges once they are built (05h-bridge.js)
const CROSS = [{ y: ROAD_M, road: true }];
const inGap = x => (x > NX1 - 60 && x < SX0 + 60) || (x > SX1 - 60 && x < MX0 + 60);
const rg = c => regionOf(c.x);
let dpr = 1, VW = 0, VH = 0, DT = 0, T = 0;
const Q = new URLSearchParams(location.search);
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
let seedV = 12345; function srnd(a = 0, b = 1) { seedV = (seedV * 16807) % 2147483647; return a + (seedV / 2147483647) * (b - a); }
const SCARF = ['#ff6b6b', '#ffb347', '#ffd93d', '#6bcb77', '#4d96ff', '#b983ff', '#ff8fab', '#34c3c9', '#a0c95a', '#f07acb'];

function el(x, y, rx, ry, fill, stroke = INK, lw = 2, rot = 0) {
  ctx.beginPath(); ctx.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function rr(x, y, w, h, r, fill, stroke = INK, lw = 2) {
  w = Math.max(0, w); h = Math.max(0, h);
  ctx.beginPath(); ctx.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2)));
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}
function poly(pts, fill, stroke = INK, lw = 2) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.stroke(); }
}
function line(x1, y1, x2, y2, col = INK, lw = 2) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.stroke();
}
function text(t, x, y, size, col = INK, weight = 900, align = 'center') {
  ctx.font = `${weight} ${size}px Nunito, "Comic Sans MS", sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(t, x, y);
}
function star5(x, y, r, fill, stroke = INK) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? r * .45 : r; ctx.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 1.5; ctx.stroke(); }
}
function shadow(x, y, rx, ry) { el(x + SUN.sx * rx * .25, y, rx, ry, 'rgba(60,90,130,.2)', null); el(x + SUN.sx * rx * .12, y, rx * .62, ry * .62, 'rgba(50,70,110,.1)', null); }

// =====================================================================
// camera
// =====================================================================
const cam = { x: 0, y: 0, s: .7 };
const minScale = () => Math.max(VW / W, VH / H);
function clampCam() {
  cam.s = clamp(cam.s, minScale(), 2.4);
  cam.x = clamp(cam.x, 0, Math.max(0, W - VW / cam.s));
  cam.y = clamp(cam.y, 0, Math.max(0, H - VH / cam.s));
}
function zoomAt(sx, sy, f) {
  const wx = cam.x + sx / cam.s, wy = cam.y + sy / cam.s;
  cam.s = clamp(cam.s * f, minScale(), 2.4);
  cam.x = wx - sx / cam.s; cam.y = wy - sy / cam.s; clampCam();
}
function centerOn(x, y) { cam.x = x - VW / cam.s / 2; cam.y = y - VH / cam.s / 2; clampCam(); }
function resize() { dpr = Math.min(2, window.devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * dpr; cv.height = VH * dpr; clampCam(); }
window.addEventListener('resize', resize);

// =====================================================================
// time of day & weather
// =====================================================================
const SEG = [['morning', 6, 9, 50], ['day', 9, 18, 230], ['evening', 18, 21, 50], ['night', 21, 30, 130]];
const DAY_LEN = SEG.reduce((s, x) => s + x[3], 0);
const TOD_RU = { morning: ['🌅', 'Утро'], day: ['☀️', 'День'], evening: ['🌇', 'Вечер'], night: ['🌙', 'Ночь'] };
let clockT = 70;
// time zones: every town is 8 hours later than the one before, so together they cover the whole day
// (when it is noon in the north it is evening in the south and early morning in the mountains).
// CUR_R is the town whose time tod() / isNight() answer for: the update loop sets it to each
// animal's town, rendering sets it to the town on screen.
const TZ = { N: 0, S: 8, M: 16 };
let CUR_R = 'N';
function hourN() {
  let t = ((clockT % DAY_LEN) + DAY_LEN) % DAY_LEN;
  for (const [, h0, h1, len] of SEG) { if (t < len) return (h0 + (h1 - h0) * t / len) % 24; t -= len; }
  return 12;
}
function todAt(h) {
  h = ((h % 24) + 24) % 24; const x = h < 6 ? h + 24 : h;
  for (const [n, h0, h1] of SEG) if (x >= h0 && x < h1) return { name: n, f: (x - h0) / (h1 - h0), hour: h };
  return { name: 'day', f: 0, hour: 12 };
}
function tod(R = CUR_R) { return todAt(hourN() + (TZ[R] || 0)); }
const isNight = (R = CUR_R) => tod(R).name === 'night';
const darkOf = t => t.name === 'night' ? .55 : t.name === 'evening' ? .55 * t.f : t.name === 'morning' ? .55 * (1 - t.f) : 0;
// the sun or moon of one town, for the sky
function sunOf(R) {
  const t = tod(R); let h = t.hour; if (h < 6) h += 24; const u = (h - 6) / 15;
  return { t, up: u >= 0 && u <= 1, u: clamp(u, 0, 1), y: 640 - Math.sin(clamp(u, 0, 1) * Math.PI) * 520, dark: darkOf(t) };
}
const SUN = { x: 0, y: 0, up: true, dark: 0, sx: 0, t: { name: 'day', f: 0, hour: 12 } };
function updateSun() {
  const t = tod();
  let h = t.hour; if (h < 6) h += 24;
  const u = (h - 6) / 15;
  SUN.up = u >= 0 && u <= 1;
  SUN.x = 300 + clamp(u, 0, 1) * 8400; SUN.y = 640 - Math.sin(clamp(u, 0, 1) * Math.PI) * 520;
  SUN.sx = SUN.up ? (u - .5) * -2 : 0;
  SUN.dark = darkOf(t);
  SUN.t = t; SUN.darkR = { N: darkOf(tod('N')), S: darkOf(tod('S')), M: darkOf(tod('M')) };
}
const WEATHERS = {
  clear:    { ru: 'Ясно', icon: '☀️', snow: 0, rain: 0, wind: .05, cloud: 0, bad: false },
  hot:      { ru: 'Жарко', icon: '🌞', snow: 0, rain: 0, wind: .05, cloud: 0, bad: false },
  cloudy:   { ru: 'Облачно', icon: '⛅', snow: 0, rain: 0, wind: .15, cloud: .35, bad: false },
  snow:     { ru: 'Снежок', icon: '🌨️', snow: 1, rain: 0, wind: .15, cloud: .25, bad: false },
  wind:     { ru: 'Ветрено', icon: '💨', snow: .4, rain: 0, wind: .9, cloud: .15, bad: false },
  rain:     { ru: 'Дождик', icon: '🌧️', snow: 0, rain: 1, wind: .25, cloud: .45, bad: false },
  blizzard: { ru: 'Метель!', icon: '🌪️', snow: 3.2, rain: 0, wind: 1.7, cloud: .6, bad: true },
  storm:    { ru: 'Гроза!', icon: '⛈️', snow: 0, rain: 3.2, wind: 1.2, cloud: .75, bad: true },
};
// every town has its own weather; rain and storms are rare (a storm about once in a few game days)
const WX_BAG = {
  N: [['clear', 5], ['snow', 5], ['cloudy', 2], ['wind', 1.5], ['rain', .5], ['blizzard', .35], ['storm', .15]],
  S: [['hot', 6], ['clear', 3], ['cloudy', 2], ['wind', 1], ['rain', .6], ['storm', .2]],
  M: [['clear', 5], ['snow', 3], ['cloudy', 2.5], ['wind', 1], ['rain', .5], ['blizzard', .25]],
};
const mkWx = key => ({ key, t: rnd(90, 160), dir: 1, snow: WEATHERS[key].snow, rain: 0, wind: WEATHERS[key].wind, cloud: WEATHERS[key].cloud, flash: 0, wet: 0, nextFlash: 3 });
const WX = mkWx('snow'), SWX = mkWx('hot'), MWX = mkWx('clear');
WX.t = 70;
const TWX = { N: WX, S: SWX, M: MWX };
const weather = (R = 'N') => WEATHERS[TWX[R].key];
let WIND = 0;
function setWeather(key, dur, R = 'N') {
  const X = TWX[R], was = WEATHERS[X.key].bad; X.key = key; X.t = dur || (WEATHERS[key].bad ? rnd(30, 45) : rnd(90, 160));
  if (Math.random() < .5) X.dir *= -1;
  const w = WEATHERS[key];
  if (w.bad) {
    news(`${w.icon} ${key === 'storm' ? 'Началась гроза' : 'Началась метель'}! Все бегут по домам! (${REG[R].name})`, R);
    if (ev.type && evRegion() === R) endEvent('Праздник отменили из-за непогоды.');
    if (ev.prep && ev.prep.region === R) { ev.prep = null; }
    for (const c of chars) if (rg(c) === R && c.task && !c.ordered && c.act && canInterrupt(c) && c.act !== ACT.shelter) interrupt(c);
  } else if (was) {
    news(`${w.icon} Непогода кончилась — можно снова гулять! (${REG[R].name})`, R);
    const wood = FIX.filter(f => f.kind === 'wood' && f.state === 'ok' && regionOf(f.x) === R && canBreak(f));
    for (let i = 0; i < 2 && wood.length; i++) { const f = wood.splice(Math.floor(Math.random() * wood.length), 1)[0]; if (Math.random() < .7) breakIt(f, true); }
  }
}
function pickWeather(R) {
  const bag = WX_BAG[R]; let r = Math.random() * bag.reduce((s, x) => s + x[1], 0);
  for (const [k, w] of bag) { r -= w; if (r <= 0) return k; }
  return bag[0][0];
}
function updateWeather() {
  const a = Math.min(1, DT * .5);
  for (const R of REGS) {
    const X = TWX[R];
    X.t -= DT;
    if (X.t <= 0) { let k = pickWeather(R); if (WEATHERS[X.key].bad && WEATHERS[k].bad) k = WX_BAG[R][0][0]; setWeather(k, 0, R); }
    const w = WEATHERS[X.key];
    for (const k of ['snow', 'rain', 'wind', 'cloud']) X[k] = lerp(X[k], w[k], a);
    X.wet = clamp(X.wet + (X.rain > .3 ? DT * .05 : -DT * .015), 0, 1);
    X.flash = Math.max(0, X.flash - DT * 2.5);
    if (X.key === 'storm') { X.nextFlash -= DT; if (X.nextFlash <= 0) { X.flash = 1; X.nextFlash = rnd(3, 8); if (R === 'N' && Math.random() < .12) { const p = pick(POLES); if (p.state === 'ok') breakIt(p); } } }
  }
  const V = wxView();
  WIND = V.wind * V.dir * (1 + .35 * Math.sin(T * .9) + .2 * Math.sin(T * 2.3));
}
const wxView = () => TWX[regionOf(cam.x + VW / cam.s / 2)];

// =====================================================================
// world layout
// =====================================================================
function hillY(x) { return 1250 - 900 * Math.exp(-Math.pow((x - 1000) / 520, 2)); }
const LIFT = { x0: 2440, y0: 1236, x1: 1130, y1: hillY(1130) + 6 };
const mkSchool = (x, y) => ({ id: 'school', x, y, door: { x: x + 157, y: y + 14 }, teacher: { x: -125, y: -38, who: null },
  slots: [[-25, -84], [45, -84], [-55, -38], [10, -38], [75, -38]].map(([x, y]) => ({ x, y, who: null })) });
const mkOffice = (x, y) => ({ id: 'office', x, y, door: { x: x + 120, y: y + 14 }, slots: [-125, -65, -5, 55].map(x => ({ x, y: -42, who: null })) });
const SCHOOL = mkSchool(3300, 1650), OFFICE = mkOffice(5700, 1650);
const SCHOOLS = [SCHOOL, mkSchool(17900, 1600), mkSchool(30800, 1720)], OFFICES = [OFFICE, mkOffice(19300, 1650), mkOffice(32050, 1720)];
const inR = (list, R) => list.find(o => regionOf(o.x) === R);
const SQUARE = { x: 4500, y: 2050, rx: 540, ry: 235 };
const SCREEN = { x: 4500, y: 1880 };
const SEATS = [];
for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) SEATS.push({ x: 4300 + k * 100 + (r % 2 ? 25 : 0), y: 1965 + r * 52, who: null });
const FEST = { x: 4500, y: 2095, rx: 280, ry: 95 };
// event squares: one per town; FEST/SCREEN/SEATS/SUPPLY are moved to the square where the holiday happens
const PLACES = { N: { fest: [4500, 2095], screen: [4500, 1880] }, S: { fest: [20300, 2500], screen: [20300, 2285] }, M: { fest: [33600, 2150], screen: [33600, 1935] } };
const mkVote = (fx, fy) => ({ x: fx, booth: { x: fx - 440, y: fy - 25 }, box: { x: fx - 350, y: fy + 15 }, who: null, flash: 0, count: 0 });
const VOTES = [mkVote(4500, 2095), mkVote(20300, 2500), mkVote(33600, 2150)], VOTE = VOTES[0];
const BOOTHS = [{ x: 4950, y: 2170, who: null }, { x: 20750, y: 2575, who: null }, { x: 34050, y: 2225, who: null }], BOOTH = BOOTHS[0];
const mkCafe = (x, y, name) => { const b = { id: 'cafe', x, y, name, seats: [] }; for (const dx of [-190, 0, 190]) for (const s of [-1, 1]) b.seats.push({ x: x + dx + s * 46, y: y + 105, dir: -s, who: null }); return b; };
const CAFE = mkCafe(5560, 2440, 'КАФЕ «КАКАО»'), CAFES = [CAFE, mkCafe(21200, 2240, 'КАФЕ «КОКОС»'), mkCafe(35500, 2260, 'КАФЕ «ШИШКА»')];
const TOILETS = [].map(t => ({ ...t, state: 'ok', stage: 0, prog: 0, who: null, puddle: 0, shine: 0 }));
const TSTAGES = [{ t: 'Перекрывает воду', prop: 'wrench', d: 4 }, { t: 'Открывает бачок', prop: null, d: 3.5 }, { t: 'Меняет трубу', prop: 'pipe', d: 5 }, { t: 'Проверяет смыв', prop: null, d: 3.5 }];
const IG_ROWS = [7, 6, 5, 4, 2, 1], IG_N = IG_ROWS.reduce((a, b) => a + b, 0);
const IGLOO_SLOTS = [[6700, 1760], [7000, 1700], [7320, 1770], [7650, 1710], [7980, 1790], [8350, 1740], [6850, 2120], [7200, 2160], [7560, 2110], [7920, 2180], [8300, 2140], [8650, 2200]];
const igloos = IGLOO_SLOTS.map(([x, y], i) => ({ id: 'ig' + i, x, y, state: i < 3 ? 'built' : (i === 3 ? 'site' : 'empty'), blocks: i < 3 ? IG_N : 9, pile: 1, cutter: null,
  spots: [null, null, null, null], builtAt: -100 + i, fade: 1, flag: SCARF[i % SCARF.length], pop: -9 }));
const HUT_N = 12, HUT_B = 6;
const HUT_STYLE = { N: 'spruce', S: 'palm', M: 'spruce' };
const huts = [[700, 1820, 'N'], [1250, 2180, 'N'], [520, 2480, 'N'], [14550, 4040, 'S', 'palm'], [24150, 3950, 'S', 'bamboo'], [24750, 4130, 'S', 'palm'], [37250, 3800, 'M'], [37700, 4330, 'M']].map(([x, y, r, st], i) => ({ id: 'hut' + i, x, y, region: r, style: st || 'spruce', state: (i === 1 || i === 4) ? 'built' : ((i === 0 || i === 3 || i === 6) ? 'site' : 'empty'),
  sticks: (i === 1 || i === 4) ? HUT_N : 4, branches: (i === 1 || i === 4) ? HUT_B : 0, spots: [null, null, null], builtAt: -50 + i }));
const LAKE = { x: 2300, y: 4400, rx: 1000, ry: 330 };
const RINK = { x: 1850, y: 4420, rx: 400, ry: 165 };
const PIERS = [{ x: 8020, y: 4900 }, { x: 16300, y: 4310 }, { x: 35300, y: 4612 }];
const HOLES = [[2760, 4280], [2990, 4430], [2720, 4570], [3120, 4310]].map(([x, y]) => ({ x, y, who: null, jump: 0, splash: 0 }))
  .concat(PIERS.flatMap(P => [[P.x - 60, P.y + 8], [P.x + 90, P.y + 8]]).map(([x, y]) => ({ x, y, who: null, jump: 0, splash: 0, pier: true })));
const FIELD = { x: 7000, y: 3700, rx: 460, ry: 220 };
const SNOWZONE = [3650, 3980, 5300, 4620];
const snowmen = [{ x: 4000, y: 4200, stage: 3, scarf: '#ff6b6b', melt: 1, by: 'Умка' }, { x: 4700, y: 4400, stage: 3, scarf: '#4d96ff', melt: 1, by: 'Пип' }];
const RUNWAY = { x0: 6900, x1: 8900, y: 1080 };
const plane = { x: 7000, y: 1095, dir: 1, ang: 0, prop: 0, rider: null, res: null, air: false, color: '#ff8a65' };
const dropPlane = { x: -999, y: 200, dir: -1, ang: 0, prop: 0, rider: null, on: false, res: false, air: true, color: '#6bcb77' };
const ROAD1 = 2655, ROAD2 = 3492;
const CAR_LOOP = [[8700, ROAD1], [8700, ROAD2], [300, ROAD2], [300, ROAD1]];
const ROAD_S = 3480;
const cars = [];
const boat = { x: 6000, y: 5080, dir: 1 };
const ZONES = [[3700, 1250, 5300, 1480], [2600, 2250, 3950, 2560], [5050, 2280, 5150, 2560], [1300, 3340, 5400, 3420], [1300, 3850, 3200, 3980],
  [3650, 3980, 5300, 4620], [6000, 2800, 7700, 3400], [6300, 2400, 8500, 2560], [6000, 4400, 7600, 4560], [2400, 1400, 2900, 2200]];
const ZONES_S = [[14500, 2280, 21500, 2700], [14600, 3250, 21500, 3450], [14600, 3600, 17600, 3760], [15000, 1250, 18500, 1640], [19000, 1300, 21500, 1700], [22300, 2150, 24900, 2450], [22300, 2900, 24900, 3150], [22300, 3600, 24900, 3760]];
const ZONES_M = [[30300, 1300, 34400, 1600], [30300, 2300, 36600, 2600], [30300, 3060, 36500, 3200], [30300, 3460, 37800, 3620], [30300, 4170, 37800, 4480]];
function randSpot(R = 'N') {
  for (let i = 0; ; i++) { const z = pick(R === 'S' ? ZONES_S : R === 'M' ? ZONES_M : ZONES), p = [rnd(z[0], z[2]), rnd(z[1], z[3])]; if (R !== 'M' || i > 8 || !inRiver(p[0], p[1], 90)) return p; }
}
function spotNear(c) { const R = rg(c); let best = null, bd = 1e9; for (let i = 0; i < 3; i++) { const p = randSpot(R), d = dist(p[0], p[1], c.x, c.y); if (d < bd) { bd = d; best = p; } } return best; }

// ---------- new places ----------
const TRACK_Y = 962, TRACK_X0 = 3700, TRACK_X1 = 32300;
const STN_N = { x: 4500, y: 935, side: 'N' }, STN_S = { x: 15300, y: 935, side: 'S' }, STN_M = { x: 31500, y: 935, side: 'M' };
const SHOPS = [
  { id: 'grocery', name: 'Продукты', sign: 'ПРОДУКТЫ', x: 1760, y: 2990, w: 380, wall: '#c9ecd2', roof: '#4f9e78', item: 'bag', icon: '🛒' },
  { id: 'flowers', name: 'Цветы', sign: 'ЦВЕТЫ', x: 2480, y: 2990, w: 360, wall: '#ffdbe6', roof: '#f07acb', item: 'flowers', icon: '💐' },
  { id: 'post', name: 'Почта', sign: 'ПОЧТА', x: 3220, y: 2990, w: 360, wall: '#dbe8ff', roof: '#4d96ff', item: 'mailbag', icon: '✉️' },
  { id: 'autos', name: 'Автосалон', sign: 'АВТОСАЛОН', x: 4220, y: 2990, w: 600, wall: '#edf2f7', roof: '#ff8a65', item: 'keys', icon: '🚘' },
  { id: 'grocery_s', name: 'Продукты', sign: 'ФРУКТЫ', x: 14800, y: 2240, w: 380, wall: '#fff0c8', roof: '#ff8a65', item: 'bag', icon: '🛒' },
  { id: 'flowers_s', name: 'Цветы', sign: 'ЦВЕТЫ', x: 15750, y: 2240, w: 360, wall: '#ffdbe6', roof: '#f07acb', item: 'flowers', icon: '💐' },
  { id: 'post_s', name: 'Почта', sign: 'ПОЧТА', x: 16900, y: 2240, w: 360, wall: '#dbe8ff', roof: '#34c3c9', item: 'mailbag', icon: '✉️' },
  { id: 'autos_s', name: 'Автосалон', sign: 'АВТОСАЛОН', x: 19000, y: 2240, w: 600, wall: '#fff6e8', roof: '#ffb347', item: 'keys', icon: '🚘' },
];
for (const s of SHOPS) { s.type = s.id.replace('_s', ''); s.region = regionOf(s.x); }
const shopOf = (type, R) => SHOPS.find(s => s.type === type && s.region === R);
for (const s of SHOPS) { s.kind = 'shop'; s.door = { x: s.x + s.w / 2 - 60, y: s.y + 6 }; s.seller = { x: -s.w / 2 + 70, y: -40, who: null }; s.slots = [{ x: -s.w / 2 + 150, y: -38, who: null }, { x: -s.w / 2 + 215, y: -38, who: null }]; }
SHOPS.push(...[
  { id: 'grocery_m', name: 'Продукты', sign: 'ЛЕСНАЯ ЛАВКА', x: 30700, y: 2780, w: 400, wall: '#f3e2c8', roof: '#8a5a3c', item: 'bag', icon: '🛒' },
  { id: 'flowers_m', name: 'Цветы', sign: 'ЦВЕТЫ', x: 31460, y: 2780, w: 360, wall: '#ffdbe6', roof: '#f07acb', item: 'flowers', icon: '💐' },
  { id: 'post_m', name: 'Почта', sign: 'ПОЧТА', x: 32200, y: 2780, w: 360, wall: '#dbe8ff', roof: '#4d96ff', item: 'mailbag', icon: '✉️' },
  { id: 'autos_m', name: 'Автосалон', sign: 'АВТОСАЛОН', x: 33150, y: 2780, w: 600, wall: '#edf2f7', roof: '#6bcb77', item: 'keys', icon: '🚘' }].map(s => {
    s.type = s.id.replace('_m', ''); s.region = 'M'; s.kind = 'shop'; s.door = { x: s.x + s.w / 2 - 60, y: s.y + 6 }; s.seller = { x: -s.w / 2 + 70, y: -40, who: null }; s.slots = [{ x: -s.w / 2 + 150, y: -38, who: null }, { x: -s.w / 2 + 215, y: -38, who: null }]; return s; }));
const CAMPFIRES = { N: { x: 2250, y: 1520 }, S: { x: 22200, y: 3900 }, M: { x: 34450, y: 1660 } };
// later modules add their own things to draw: f(add) is called from render() with its add(x, y, draw, pad)
const EXTRA_DRAW = [], EXTRA_GROUND = [], EXTRA_GLOW = [];   // hooks: objects (y-sorted), ground (under everything), night lights
const OBS = { x: 37400, y: 1118 };
const SHOP = Object.fromEntries(SHOPS.map(s => [s.id, s]));
function mkHotel(id, name, x, y, cols, floors, col, roof, region) {
  const b = { id, kind: 'hotel', name, x, y, cols, floors, col, roof, region, door: { x, y: y + 6 }, rooms: [] };
  b.w = cols * 120 + 60; b.h = floors * 100 + 80;
  for (let f = 0; f < floors; f++) for (let k = 0; k < cols; k++) {
    if (f === 0 && k === Math.floor(cols / 2)) continue;
    b.rooms.push({ b, rx: (k - (cols - 1) / 2) * 120, ry: -36 - f * 100, who: null });
  }
  return b;
}
const HOTELS = [mkHotel('hN', 'Гостиница «Сосулька»', 5960, 3020, 3, 2, '#dcf0fb', '#7fb8e0', 'N'),
  mkHotel('hP', 'Отель «Пальма»', 16300, 2060, 4, 3, '#ffdcc0', '#ff8a65', 'S'), mkHotel('hM', 'Гостиница «Шишка»', 37200, 2380, 3, 2, '#f3e2c8', '#8a5a3c', 'M'), mkHotel('hR', 'Гостиница «Ракушка»', 18300, 2060, 3, 3, '#cdeef7', '#34c3c9', 'S')];
const STAD = { x: 5950, y: 4010, rx: 400, ry: 165, ball: { x: 5950, y: 4010, vx: 0, vy: 0, z: 0, vz: 0, last: null }, score: [0, 0], team: [[], []], idle: 0, goalFx: 0, flag: -1 };
STAD.goals = [STAD.x - STAD.rx + 14, STAD.x + STAD.rx - 14];
const BLEACH = []; for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) BLEACH.push({ x: STAD.x - 300 + k * 80 + r * 40, y: STAD.y - STAD.ry - 110 + r * 34, who: null });
const COURTS = [{ x: 3300, y: 2420, region: 'N' }, { x: 19400, y: 3830, region: 'S' }].map(o => ({ ...o, w: 520, d: 150, sides: [[], []], ball: null, score: [0, 0], serve: 0, wait: 0, idle: 0 }));
const courtOf = R => COURTS.find(k => k.region === R);
const CHESS = [{ x: 2760, y: 2380 }, { x: 2760, y: 2530 }, { x: 16950, y: 2560 }].map(o => ({ ...o, a: null, b: null, game: false, pieces: [], turn: 1, mvT: 1, mv: null, winner: null }));
const LOG_N = 10, BOARD_N = 6;
const LOGPILES = { N: { x: 6900, y: 1470 }, S: { x: 17250, y: 1620 }, M: { x: 37450, y: 1830 } };
const LOGHOUSES = [[7250, 1530, 'N'], [7830, 1530, 'N'], [8410, 1530, 'N'], [16000, 1560, 'S'], [16650, 1560, 'S'], [36000, 1760, 'M'], [36650, 1760, 'M']].map(([x, y, r], i) => {
  const L = { id: 'log' + i, kind: 'log', x, y, region: r, state: (i === 0 || i === 3 || i === 5) ? 'site' : 'empty', logs: i === 0 ? 3 : 0, boards: 0, spots: [null, null, null], pop: -9, builtAt: 0,
    roof: ['#e06a5a', '#4d96ff', '#6bcb77', '#ffb347', '#b983ff', '#e06a5a', '#6bcb77'][i], door: { x: x + 55, y: y + 6 }, pile: LOGPILES[r], rooms: [] };
  L.rooms.push({ b: L, rx: -55, ry: -40, who: null }); return L;
});
const POLES = [{ x: 2000, y: 2588 }, { x: 4850, y: 2588 }, { x: 7700, y: 2588 }, { x: 15900, y: 3412 }, { x: 19800, y: 3412 }, { x: 31650, y: 2925 }, { x: 35650, y: 2925 }].map((p, i) => ({ ...p, i }));
const poleOf = x => x < 3300 ? 0 : x < 6200 ? 1 : x < 13000 ? 2 : x < 18000 ? 3 : x < 29000 ? 4 : x < 34000 ? 5 : 6;
const SUPPLY = { x: 4830, y: 2245 };
// summer town
const SAND_Y = 3560, SEA_S = 4300;
const SUNBEDS = []; for (let i = 0; i < 8; i++) SUNBEDS.push({ x: 14950 + i * 330, y: 3870 + (i % 2) * 70, who: null, col: SCARF[(i * 3) % 10] });
const KIOSK = { x: 17720, y: 2470 }, FOUNTAIN = { x: 17300, y: 2470 };
const SANDZONE = [17900, 3700, 18800, 4150], SWIM = [14600, 4430, 21600, 4950];
const S_AIR = { x0: 18800, x1: 21800, y: 1080 };
const castles = [{ x: 18200, y: 3950, stage: 3, flag: '#ff6b6b', by: 'Бонго' }];
// trains & planes between the towns
const STN = { N: STN_N, S: STN_S, M: STN_M };
const TRAIN = { x: STN_N.x, y: TRACK_Y, v: 0, dir: 1, state: 'stop', at: 'N', t: 8, pax: [], wheel: 0, dest: 0, order: ['N', 'S', 'M'], step: 1,
  gate: r => [STN[r].x, 996], spread: 240, icon: '🚂', ru: 'Поезд' };
const STANDS = { N: 8300, S: 20200, M: 33200 };
const JET = { x: 8300, y: 1095, dir: 1, ang: 0, prop: 0, air: false, state: 'stop', at: 'N', t: 22, pax: [], path: null, pi: 0,
  gate: r => [STANDS[r], 1150], spread: 70, icon: '✈️', ru: 'Самолёт' };
const JET_NEXT = { N: 'S', S: 'M', M: 'N' };
function jetPath(a, b) {
  const x0 = STANDS[a], x1 = STANDS[b], d = Math.sign(x1 - x0);
  return [[x0 + d * 560, 1095, 0, 230], [x0 + d * 1400, 380, 1, 380], [x1 - d * 1700, 380, 1, 480], [x1 - d * 520, 1095, 1, 330], [x1, 1095, 0, 170]];
}
const M_AIR = { x0: 32300, x1: 34600, y: 1080 };
const DOCKS = { N: { x: 8650, y: 4905 }, S: { x: 14700, y: 4312 }, M: { x: 31200, y: 4612 } };
const SHIP = { x: DOCKS.N.x, y: DOCKS.N.y + 150, dir: 1, state: 'stop', at: 'N', t: 12, pax: [], path: null, pi: 0, order: ['N', 'S', 'M'], step: 1,
  gate: r => [DOCKS[r].x - 160, DOCKS[r].y - 28], spread: 50, icon: '⛴️', ru: 'Корабль' };
function shipPath(a, b) {
  const mids = { NS: [[12300, 5040], [13600, 4720]], SM: [[15700, 4600], [19000, 4960], [28200, 4860], [29800, 4860]] };
  let mid = mids[a + b] || (mids[b + a] || []).slice().reverse();
  return [...mid, [DOCKS[b].x, DOCKS[b].y + 150]];
}
const VEHICLES = [TRAIN, JET, SHIP];
const SPCOL = { penguin: '#2d3550', seal: '#9fb3c8', bear: '#f8f6f0', deer: '#b07a4f', monkey: '#9b6b43', turtle: '#a8d672', panda: '#ffffff', camel: '#d9a86a', snake: '#7cc26a', fox: '#f08a3c', hedgehog: '#b98a5a', owl: '#a0785a', beaver: '#8a5a3c' };

