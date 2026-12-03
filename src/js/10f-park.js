// =====================================================================
// 🎡 amusement parks: a big park at the east end of every town
//   🎡 a Ferris wheel, 🎠 a carousel, 🎢 a roller coaster,
//   💦 water slides into a pool (south, mountains) / 🧊 ice slides on rubber rings (north),
//   🎭 a theatre stage: plays, magic shows and concerts (a gathering, see 10e-hangouts.js),
//   🍭 fair stalls: candy floss, balloons, ice cream.
// Animals go there in their free time (ACT.park); the player can send anybody to any ride.
// While riding an animal is hidden and the ride draws it (c.riding); c.x / c.y follow the
// seat, so speech bubbles stay above it.
// =====================================================================
const PARK_W = 2700, PARK_H = 2100;
const PARK_PAL = {
  N: { g: '#e4eef8', lane: '#f8fbff', edge: '#b8d4ea', pad: '#d3e3f1', wheel: '#4d96ff', track: '#ff6b6b', can: ['#4d96ff', '#ffffff'], tree: 'fir' },
  S: { g: '#f2ddb0', lane: '#fbefd2', edge: '#e0b870', pad: '#ead0a0', wheel: '#ff6b6b', track: '#4d96ff', can: ['#ff8a65', '#fff3d6'], tree: 'palm' },
  M: { g: '#dbe8cc', lane: '#f2f5e6', edge: '#a6c98a', pad: '#cfdcbc', wheel: '#b983ff', track: '#ffb347', can: ['#6bcb77', '#fff3d6'], tree: 'round' },
};
const PARKS = {};
for (const [R, x0, y0, y1, ice, name] of [['N', 9150, 1450, 4550, true, '🎡 Парк «Снежинка»'], ['S', 25150, 1400, 3500, false, '🎡 Парк «Солнышко»'], ['M', 38200, 1500, 4450, false, '🎡 Парк «Радуга»']]) {
  const oy = y0 + Math.max(0, (y1 - y0 - PARK_H) / 2), A = (dx, dy) => [x0 + dx, oy + dy];
  const P = { R, x0, x1: x0 + PARK_W, y0, y1, oy, ice, name, pal: PARK_PAL[R], rides: {}, splash: [] };
  P.gate = A(20, 1050);
  P.rides.wheel = { k: 'wheel', P, x: x0 + 620, y: oy + 430, r: 330, base: oy + 880, rot: srnd(0, 6), cab: Array.from({ length: 8 }, () => ({ who: null })) };
  P.rides.carousel = { k: 'carousel', P, x: x0 + 1080, y: oy + 1270, rx: 178, ry: 62, rot: 0, seat: Array.from({ length: 8 }, () => ({ who: null })) };
  P.rides.coaster = mkCoaster(P, [[1180, 760], [1500, 760], [1720, 330], [1820, 250], [1930, 330], [2080, 640], [2230, 430], [2350, 330], [2470, 420], [2600, 650], [2620, 800], [2480, 880], [2050, 890], [1600, 885], [1250, 870], [1140, 820]].map(([dx, dy]) => A(dx, dy)), oy + 905);
  P.rides.slide = mkSlide(P, x0 + 2420, oy + 1400, ice);
  P.stalls = [['cotton', 1480], ['balloon', 1700], [R === 'N' ? 'cocoa' : 'icecream', 1920]].map(([g, dx]) => ({ g, x: x0 + dx, y: oy + 1300, who: null }));
  P.lamps = [300, 700, 1100, 1500, 1900, 2300].map(dx => A(dx, 985));
  // trees and flower beds in the free strips above and below (north and mountains are taller than the park)
  P.deco = [];
  for (const [a, b] of [[y0 + 40, oy - 120], [oy + PARK_H + 140, y1 - 20]]) if (b - a > 150) for (let x = x0 + 120; x < x0 + PARK_W - 60; x += 260) P.deco.push({ x: x + srnd(-50, 50), y: srnd(a, b), s: srnd(.8, 1.1), t: srnd() < .7 ? P.pal.tree : 'bed', ph: srnd(0, 6) });
  PARKS[R] = P;
}
function mkCoaster(P, pts, base) {
  // a closed Catmull-Rom loop sampled every few pixels, with the length along the track
  const S = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < 16; k++) { const t = k / 16, t2 = t * t, t3 = t2 * t;
      const f = j => .5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3);
      S.push({ x: f(0), y: f(1), seg: i }); }
  }
  let L = 0; S[0].d = 0; for (let i = 1; i < S.length; i++) { L += Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y); S[i].d = L; }
  L += Math.hypot(S[0].x - S[S.length - 1].x, S[0].y - S[S.length - 1].y);
  const top = Math.min(...S.map(s => s.y));
  return { k: 'coaster', P, S, L, base, top, st: pts[0], cart: { d: 0, v: 0, phase: 'board', t: 6, lap: 0 }, seat: Array.from({ length: 6 }, () => ({ who: null })) };
}
function coastAt(K, d) {
  d = ((d % K.L) + K.L) % K.L; let lo = 0, hi = K.S.length - 1;
  while (lo < hi) { const m = (lo + hi + 1) >> 1; if (K.S[m].d <= d) lo = m; else hi = m - 1; }
  const a = K.S[lo], b = K.S[(lo + 1) % K.S.length], len = (b.d || K.L) - a.d, f = len > 0 ? (d - a.d) / len : 0;
  return { x: lerp(a.x, b.x, f), y: lerp(a.y, b.y, f), ang: Math.atan2(b.y - a.y, b.x - a.x), seg: a.seg };
}
function mkSlide(P, tx, ty, ice) {
  const top = ty - 420;
  if (!ice) {
    const pool = { x: tx - 360, y: ty + 500, rx: 300, ry: 100 };
    return { k: 'slide', P, ice, tx, ty, top, pool, users: new Set(), busy: [null, null],
      tubes: [[[tx - 60, top + 40], [tx - 330, top + 80], [tx + 40, top + 330], [pool.x + 90, pool.y - 50]], [[tx - 60, top + 50], [tx - 60, top + 290], [tx - 480, top + 230], [pool.x - 90, pool.y - 50]]],
      stairs: [[tx + 95, ty + 10], [tx + 95, top + 10]] };
  }
  const pool = { x: tx - 520, y: ty + 470, rx: 320, ry: 105 };
  return { k: 'slide', P, ice, tx, ty, top, pool, users: new Set(), busy: [null, null],
    tubes: [[[tx - 50, top + 40], [tx - 200, top + 200], [tx - 260, ty + 150], [tx - 330, ty + 380]], [[tx + 10, top + 60], [tx - 120, top + 240], [tx - 170, ty + 190], [tx - 240, ty + 410]]],
    stairs: [[tx + 175, ty + 40], [tx + 40, top + 20]] };
}
const bez = (B, u) => { const v = 1 - u; return [v * v * v * B[0][0] + 3 * v * v * u * B[1][0] + 3 * v * u * u * B[2][0] + u * u * u * B[3][0], v * v * v * B[0][1] + 3 * v * v * u * B[1][1] + 3 * v * u * u * B[2][1] + u * u * u * B[3][1]]; };
const parkOf = c => PARKS[rg(c)];
const PARK_RIDES = ['wheel', 'carousel', 'coaster', 'slide'];
const rideName = r => r.k === 'wheel' ? '🎡 Колесо обозрения' : r.k === 'carousel' ? '🎠 Карусель' : r.k === 'coaster' ? '🎢 Американские горки' : r.ice ? '🧊 Ледяные горки' : '💦 Водные горки';
const RIDE_LABEL = { wheel: '🎡 катается на колесе обозрения', carousel: '🎠 катается на карусели', coaster: '🎢 катается на американских горках', water: '💦 катается с водной горки', ice: '🧊 катается с ледяной горки', stall: '🍭 покупает угощение', walk: '🎡 гуляет по парку' };
const RIDE_LINES = {
  wheel: ['Как высоко!', 'Я вижу весь город!', 'Вон мой домик!', 'Облака совсем рядом!', 'Ух, дух захватывает!'],
  carousel: ['Но-о, лошадка!', 'Кружимся!', 'Догоняй!', 'Как весело!', 'Ещё кружок!'],
  coaster: ['А-а-а-а!', 'Уи-и-и!', 'Держитесь!', 'Вот это скорость!', 'Ещё раз!'],
  water: ['Плюх!', 'Уи-и-и!', 'Брызги!', 'Водичка тёплая!'],
  ice: ['Уи-и-и!', 'Как скользко!', 'Быстрее ветра!', 'Ура-а!'],
};

// ---------- going to the park ----------
ACT.park = { key: 'park', icon: '🎡', short: 'Парк', label: '🎡 в парке развлечений', w: 2.2,
  at: c => { const P = parkOf(c); return P ? P.gate : null; },
  can: c => !!parkOf(c) && !isNight() && !weather(rg(c)).bad,
  labelFn: c => c.rideK ? RIDE_LABEL[c.rideK] : '🎡 идёт в парк развлечений',
  *run(c, tg) {
    const P = parkOf(c); if (!P) return;
    try {
      yield* walkTo(c, P.gate[0] + 140, P.gate[1] + rnd(-30, 30));
      if (!c.bubble) say(c, pick(['Ура, парк!', 'Куда сначала?', 'Сколько всего интересного!', 'Пойдём кататься!']));
      const first = tg && tg.k && tg.P === P ? tg : null;
      const L = shuffle(PARK_RIDES.map(k => P.rides[k]).filter(r => r !== first)); if (first) L.unshift(first);
      const n = first ? 1 + (Math.random() < .5 ? 1 : 0) : 2 + (Math.random() < .35 ? 1 : 0);
      for (const r of L.slice(0, n)) {
        if (isNight() || weather(P.R).bad) break;
        c.rideK = r.k === 'slide' ? (r.ice ? 'ice' : 'water') : r.k;
        yield* RIDE_RUN[r.k](c, r); parkFree(c); c.rideK = 'walk'; yield* wait(rnd(.4, 1.2));
      }
      if (Math.random() < .65) { c.rideK = 'stall'; yield* stallVisit(c, P); }
      c.needs.fun = Math.min(1, c.needs.fun + .35); stat('park'); rememberText(c, '🎡', `${P.name}: катались на аттракционах`);
      if (Math.random() < .3) postcard(c, 'park');
      c.rideK = 'walk'; yield* wait(rnd(1, 3));
    } finally { parkFree(c); c.rideK = null; c.prop = null; }
  } };
ACT_KIND.park = 'play'; SAT.park = { fun: 1.5, social: .3, energy: -.2 };
// get off whatever ride this animal was on (also when interrupted halfway)
function parkFree(c) {
  for (const P of Object.values(PARKS)) {
    const W = P.rides.wheel, C = P.rides.carousel, K = P.rides.coaster, Sl = P.rides.slide;
    for (const s of [...W.cab, ...C.seat, ...K.seat]) if (s.who === c) s.who = null;
    Sl.users.delete(c); Sl.busy = Sl.busy.map(b => b === c ? null : b);
    for (const st of P.stalls) if (st.who === c) st.who = null;
  }
  if (c.riding) { c.riding = false; c.hidden = false; if (c.exitAt) { c.x = c.exitAt[0]; c.y = c.exitAt[1]; } }
  c.exitAt = null; c.climb = 0; if (c.pose === 'sit' || c.pose === 'swim') c.pose = 'stand';
}
function* rideWait(c, test, sec) { let t = 0; while (t < sec) { const r = test(); if (r != null && r !== false) return r; t += DT; if (!c.bubble && Math.random() < DT * .05) say(c, pick(['Жду своей очереди', 'Скоро я!', 'Ух, интересно!'])); yield; } return null; }
const angNear = (a, b) => Math.abs(((a - b) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
const RIDE_RUN = {
  *wheel(c, W) {
    yield* walkTo(c, W.x + rnd(-40, 40), W.base + 40); c.dir = 1;
    const i = yield* rideWait(c, () => { const k = W.cab.findIndex((s, j) => !s.who && angNear(W.rot + j * Math.PI / 4, Math.PI / 2) < .3); return k >= 0 ? k : null; }, 25);
    if (i == null) return;
    W.cab[i].who = c; c.riding = true; c.hidden = true; c.pose = 'sit'; c.exitAt = [W.x + rnd(-50, 50), W.base + 50]; const r0 = W.rot;
    while (W.rot - r0 < Math.PI * 2 - .25) { if (!c.bubble && Math.random() < DT * .06) say(c, pick(RIDE_LINES.wheel)); yield; }
  },
  *coaster(c, K) {
    yield* walkTo(c, K.st[0] + rnd(20, 260), K.st[1] + 60); c.dir = 1;
    const i = yield* rideWait(c, () => { if (K.cart.phase !== 'board' || K.cart.t < 1.2) return null; const k = K.seat.findIndex(s => !s.who); return k >= 0 ? k : null; }, 30);
    if (i == null) return;
    K.seat[i].who = c; c.riding = true; c.hidden = true; c.pose = 'sit'; c.exitAt = [c.x, c.y]; const lap = K.cart.lap;
    while (K.cart.lap === lap) { if (K.cart.phase === 'run' && K.cart.v > 420 && !c.bubble && Math.random() < DT * .3) say(c, pick(RIDE_LINES.coaster)); c.pose = K.cart.phase === 'run' && K.cart.v > 380 ? 'wave' : 'sit'; yield; }
  },
  *slide(c, Sl) {
    const [sx, sy] = Sl.stairs[0];
    yield* walkTo(c, sx + 20, sy + 20); c.riding = true; c.hidden = true; Sl.users.add(c); c.exitAt = [sx + 20, sy + 30]; c.pose = 'walk';
    for (let u = 0; u < 1; u += DT / 3.4) { c.x = lerp(sx, Sl.stairs[1][0], u); c.y = lerp(sy, Sl.stairs[1][1], u); c.anim += DT; c.dir = -1; yield; }
    c.pose = 'stand';
    const i = yield* rideWait(c, () => { const k = Sl.busy.findIndex(b => !b); return k >= 0 ? k : null; }, 12);
    const k = i == null ? 0 : i; Sl.busy[k] = c; c.pose = 'sit'; c.ring = Sl.ice ? SCARF[(c.id * 3) % 10] : null;
    if (!c.bubble) say(c, pick(['Поехали!', 'Три, два, один!', 'Держитесь!']));
    for (let u = 0; u < 1; u += DT / 3) { const [x, y] = bez(Sl.tubes[k], Math.pow(u, 1.35)); c.dir = x < c.x ? -1 : 1; c.x = x; c.y = y; yield; }
    Sl.busy[k] = null; const [ex, ey] = Sl.tubes[k][3];
    if (Sl.ice) {   // a long slide out over the ice on the rubber ring, slower and slower
      const tx = ex - rnd(180, 300), ty = ey + rnd(40, 110);
      for (let u = 0; u < 1; u += DT / 1.6) { const f = 1 - (1 - u) * (1 - u); c.x = lerp(ex, tx, f); c.y = lerp(ey, ty, f); yield; }
      Sl.users.delete(c); c.riding = false; c.hidden = false; c.ring = null; c.pose = 'wave'; say(c, pick(RIDE_LINES.ice)); yield* wait(1.2);
    } else {
      P_splash(Sl.P, ex, ey + 30); Sl.users.delete(c); c.riding = false; c.hidden = false; c.x = ex; c.y = ey + 30; c.pose = 'swim'; say(c, pick(RIDE_LINES.water));
      const p = Sl.pool; for (let t = 0, g = null; t < rnd(4, 7); t += DT) {
        if (!g || dist(c.x, c.y, g[0], g[1]) < 10) { const a = rnd(0, 6.28), r = rnd(0, .7); g = [p.x + Math.cos(a) * p.rx * r, p.y + Math.sin(a) * p.ry * r]; }
        const dx = g[0] - c.x, dy = g[1] - c.y, d = Math.hypot(dx, dy) || 1; c.x += dx / d * 55 * DT; c.y += dy / d * 55 * DT; c.dir = dx > 0 ? 1 : -1; yield;
      }
      c.pose = 'stand'; c.x = clamp(c.x, p.x - p.rx + 40, p.x + p.rx - 40); c.y = p.y + p.ry + 30;
    }
  },
};
RIDE_RUN.carousel = function* (c, C) {
  yield* walkTo(c, C.x + rnd(-120, 120), C.y + C.ry + 60); c.dir = 1;
  const i = yield* rideWait(c, () => { const k = C.seat.findIndex(s => !s.who); return k >= 0 ? k : null; }, 15);
  if (i == null) return;
  C.seat[i].who = c; c.riding = true; c.hidden = true; c.pose = 'sit'; c.exitAt = [c.x, c.y];
  for (let t = 0; t < 26; t += DT) { if (!c.bubble && Math.random() < DT * .06) say(c, pick(RIDE_LINES.carousel)); yield; }
};
function P_splash(P, x, y) { P.splash.push({ x, y, t: 1 }); }
function* stallVisit(c, P) {
  const st = P.stalls.slice().sort((a, b) => (a.who ? 1 : 0) - (b.who ? 1 : 0) || Math.random() - .5)[0]; if (!st) return;
  yield* walkTo(c, st.x + rnd(-20, 20), st.y + 60); c.dir = 1; st.who = c;
  say(c, ({ cotton: 'Мне сладкую вату!', balloon: 'Можно шарик?', icecream: 'Мороженое, пожалуйста!', cocoa: 'Чашку какао, пожалуйста!' })[st.g]); yield* wait(2);
  c.prop = ({ cotton: 'cotton', balloon: 'balloon', icecream: 'icecream', cocoa: 'mug' })[st.g]; st.who = null; c.pose = 'wave'; yield* wait(1); c.pose = 'stand';
  if (st.g !== 'balloon') c.needs.food = Math.min(1, c.needs.food + .15);
  yield* walkTo(c, c.x + rnd(-200, 200), P.gate[1] + rnd(-40, 60)); yield* wait(rnd(2, 4));
}

// ---------- the rides move ----------
function parkTick() {
  for (const P of Object.values(PARKS)) {
    const W = P.rides.wheel, C = P.rides.carousel, K = P.rides.coaster, Sl = P.rides.slide;
    W.rot += DT * Math.PI * 2 / 46; C.rot += DT * Math.PI * 2 / 13;
    for (let j = 0; j < 8; j++) { const s = W.cab[j]; if (s.who) { const a = W.rot + j * Math.PI / 4; s.who.x = W.x + Math.cos(a) * W.r; s.who.y = W.y + Math.sin(a) * W.r + 70; } }
    for (let j = 0; j < 8; j++) { const s = C.seat[j]; if (s.who) { const [x, y] = horseAt(C, j); s.who.x = x; s.who.y = y - 40; s.who.dir = Math.sin(C.rot + j * Math.PI / 4) > 0 ? -1 : 1; } }
    const k = K.cart;
    if (k.phase === 'board') { k.v = 0; k.t += DT; if (k.t > 7 && (K.seat.some(s => s.who) || k.t > 16)) { k.phase = 'run'; k.v = 120; } }
    else {
      const p = coastAt(K, k.d), lift = p.seg >= 1 && p.seg <= 2;
      const want = lift ? 130 : 170 + (p.y - K.top) * 1.05; k.v = lerp(k.v, want, Math.min(1, DT * (lift ? 4 : 2.2)));
      k.d += k.v * DT;
      if (k.d >= K.L) { k.d = 0; k.phase = 'board'; k.t = 0; k.lap++; }
    }
    for (let j = 0; j < 6; j++) { const s = K.seat[j]; if (s.who) { const p = coastAt(K, k.d - Math.floor(j / 2) * 72 - (j % 2) * 26); s.who.x = p.x; s.who.y = p.y + 6; } }
    for (let j = P.splash.length - 1; j >= 0; j--) { P.splash[j].t -= DT * .9; if (P.splash[j].t <= 0) P.splash.splice(j, 1); }
  }
}
const horseAt = (C, j) => { const a = C.rot + j * Math.PI / 4; return [C.x + Math.cos(a) * C.rx, C.y - 6 + Math.sin(a) * C.ry - Math.sin(T * 3 + j * 1.7) * 9, a]; };

// ---------- 🎭 the theatre: plays, magic shows and concerts ----------
const PLAYS = [
  { title: 'Репка', lines: [[0, 'Посадил я репку. Расти, репка, большая-пребольшая!'], [0, 'Ого, какая выросла! Тяну-потяну — не вытянуть!'], [1, 'Я помогу! Взялись вместе!'], [0, 'Тянем-потянем…'], [2, 'И я с вами! Раз, два — взяли!'], [1, 'Ура! Вытянули!'], [2, 'Вместе всё получается!']] },
  { title: 'Теремок', lines: [[0, 'Стоит в поле теремок. Кто-кто в теремочке живёт?'], [1, 'Я живу! Заходи, будем жить вместе!'], [2, 'А можно и мне? Я умею печь пироги!'], [1, 'Конечно! Места хватит всем!'], [0, 'Ой, теремок маленький… Давайте построим большой!'], [2, 'Построим вместе — и всем будет тепло!']] },
  { title: 'Потерянная звёздочка', lines: [[0, 'Смотрите, с неба упала звёздочка!'], [1, 'Ей грустно — она хочет домой.'], [2, 'Давайте построим высокую лестницу!'], [0, 'Выше, ещё выше…'], [1, 'Лети, звёздочка! Светись ярко!'], [2, 'Теперь каждую ночь она нам подмигивает!']] },
  { title: 'Пирог для всех', lines: [[0, 'Я испеку самый большой пирог!'], [1, 'А у меня есть ягоды. Возьми!'], [2, 'А я принесу муку!'], [0, 'Мешаем, мешаем… В печку!'], [1, 'Как вкусно пахнет!'], [2, 'Позовём всех соседей на чай!']] },
  { title: 'Снеговик ищет друга', lines: [[0, 'Я снеговик. Стою один, скучаю…'], [1, 'Привет! Давай я слеплю тебе друга!'], [2, 'И я помогу! Вот морковка для носа!'], [0, 'Теперь у меня есть друг! Ура!'], [1, 'Вместе зимой веселее!']] },
];
const TRICKS = [['Абра-кадабра! Из шляпы — кролик!', 'rabbit'], ['Раз, два, три — букет цветов!', 'flowers'], ['А теперь из платка — голуби!', 'doves'], ['Загадай карту… Вот она!', 'cards'], ['Шарики появляются из воздуха!', 'balls'], ['Шляпа — пустая? А теперь — конфеты для всех!', 'candy']];
const SONGS = [['Ля-ля-ля, ля-ля-ля, мы весёлые друзья!', 'Солнце светит в вышине, улыбнись скорее мне!', 'Хлоп-хлоп, топ-топ — все танцуют, вот и всё!'],
  ['Мы шагаем по дорожке, звонко хлопают ладошки!', 'Если друг с тобою рядом — ничего бояться не надо!', 'Ла-ла-ла — споём ещё, всем на свете хорошо!'],
  ['Тук-тук-тук — стучит дождик, а у нас весёлый ёжик!', 'Раз — прыжок, два — прыжок, вот и кончился стишок!']];
const SHOW_NAME = { play: '🎭 спектакль', magic: '🎩 фокусы', concert: '🎤 концерт' };
let SHOW_NEXT = null;   // what the player asked for (the stage menu)
HANG_NAME.show = '🎭 представление';
HANG.show = {
  label: (c, G) => G.cast.includes(c) ? (G.sub === 'magic' ? (c === G.lead ? '🎩 показывает фокусы' : '🪄 помогает фокуснику') : G.sub === 'concert' ? '🎤 поёт на сцене' : '🎭 играет в спектакле') : '👏 смотрит представление',
  start: G => G.sub === 'play' ? `спектакль «${G.play.title}»! Приходите смотреть!` : G.sub === 'magic' ? `${G.lead.name} показывает фокусы! Все в театр!` : 'концерт! Песни и танцы на сцене!',
  init(G) {
    G.sub = SHOW_NEXT || pick(['play', 'play', 'magic', 'concert']); SHOW_NEXT = null; G.open = 0; G.fx = null; G.fxT = 0; G.notes = [];
    G.play = pick(PLAYS); G.song = pick(SONGS); G.cast = [G.lead]; G.max = 14; askShow(G);
  },
  *member(c, G) {
    const S = G.spot;
    if (G.phase === 'gather' && G.cast.length < (G.sub === 'magic' ? 2 : 3) && c !== G.lead && Math.random() < .55) G.cast.push(c);
    if (G.cast.includes(c)) try {
      const k = G.cast.indexOf(c), n = G.sub === 'magic' ? 2 : 3, px = G.sub === 'magic' ? S.x + (k ? -170 : 60) : S.x + (k - (n - 1) / 2) * 150;
      yield* walkTo(c, S.x + 330, S.y - 10); c.riding = true; c.climb = 84; c.x = px; c.y = S.y + 4; c.dir = k % 2 ? -1 : 1;
      if (G.sub === 'play') c.prop = k === 0 ? 'mask' : null; else if (G.sub === 'magic' && k === 0) c.prop = 'pointer'; else if (G.sub === 'concert') c.prop = k === 1 ? 'maracas' : null;
      while (!G.done) {
        if (G.phase === 'show') c.pose = G.sub === 'concert' ? (Math.sin(T * 4 + k) > -.2 ? 'dance' : 'wave') : G.speaker === c ? (Math.sin(T * 5) > .3 ? 'wave' : 'stand') : 'stand';
        else if (G.phase === 'bow') c.pose = Math.sin(T * 3 + k) > 0 ? 'wave' : 'stand';
        else c.pose = 'stand';
        yield;
      }
      return;
    } finally { if (c.climb) { c.x = S.x + 330; c.y = S.y + 20; } c.riding = false; c.climb = 0; }
    yield* hangSit(c, G); if (Math.random() < .4) c.prop = 'popcorn';
    while (!G.done) {
      if (G.phase === 'bow') { c.pose = Math.sin(T * 6 + c.seed * 9) > .1 ? 'wave' : 'sit'; if (!c.bubble && Math.random() < DT * .3) say(c, pick(['Браво!', 'Бис!', 'Ура-а!', 'Здорово!', '👏👏👏'])); }
      else if (G.phase === 'show') { c.pose = 'sit'; if (!c.bubble && Math.random() < DT * .015) say(c, pick(G.sub === 'magic' ? ['Как это?!', 'Ого!', 'Чудеса!'] : G.sub === 'concert' ? ['Красиво поют!', 'Ля-ля-ля!', 'Хлоп-хлоп!'] : ['Смешно!', 'Ой, что будет?', 'Молодцы!'])); }
      yield;
    }
  },
  tick(G) {
    const S = G.spot, aud = seated(G), onStage = G.cast.filter(c => c.climb > 0 && G.who.includes(c));
    G.open = G.phase === 'show' || G.phase === 'bow' ? Math.min(1, G.open + DT * .6) : Math.max(0, G.open - DT * .6);
    for (let i = G.notes.length - 1; i >= 0; i--) { const n = G.notes[i]; n.t -= DT; n.y -= DT * 40; if (n.t <= 0) G.notes.splice(i, 1); }
    if (G.fxT > 0) G.fxT -= DT;
    if (G.phase === 'gather') {
      if ((aud.length >= 3 && onStage.length >= 1 && G.t > 10) || G.t > 75) {
        if (!onStage.length || aud.length < 1) return hangEnd(G, 'зрители не собрались. В другой раз!');
        G.phase = 'show'; G.t = 0; G.k = 0; G.next = 3; news(`${S.name}: ${SHOW_NAME[G.sub]} начинается! Тсс…`, G.R);
        // the AI script, when it came in time: lines by the actors' names
        if (G.ai && G.ai.lines.length) { const by = new Map(onStage.flatMap(o => [[o.name, o], [tl(o.name), o]])); G.script = G.ai.lines.map(x => [by.get(x.who) || onStage[0], x.say]); G.title = G.ai.title; }
        else if (G.sub === 'play') { G.script = G.play.lines.map(([r, t]) => [onStage[r % onStage.length], t]); G.title = G.play.title; }
        else if (G.sub === 'magic') { G.script = shuffle(TRICKS.slice()).slice(0, 4).map(([t, fx]) => [onStage[0], t, fx]); G.title = 'Фокусы'; }
        else { G.script = G.song.map((t, i) => [onStage[i % onStage.length], '🎵 ' + t]); G.title = 'Концерт'; }
      }
      return;
    }
    if (G.phase === 'show') {
      if (G.sub === 'concert' && Math.random() < DT * 3) G.notes.push({ x: S.x + rnd(-220, 220), y: S.y - 200, t: 2.5, ic: pick(['♪', '♫', '♬']), col: pick(SCARF) });
      if (G.t < G.next) return;
      if (G.k < G.script.length) { const [who, t, fx] = G.script[G.k++]; G.speaker = who; lineOf(who, t); if (fx) { G.fx = fx; G.fxT = 3.5; } G.next = G.t + (G.sub === 'concert' ? 4 : 4.8); return; }
      G.phase = 'bow'; G.t = 0; G.speaker = null; return;
    }
    if (G.phase === 'bow') {
      if (G.t < 6) return;
      for (const a of aud) for (const p of onStage) befriend(a, p, .06);
      for (const a of [...aud, ...onStage]) { a.needs.fun = Math.min(1, a.needs.fun + .35); rememberText(a, '🎭', `${SHOW_NAME[G.sub]} «${tl(G.title)}»`); }
      if (G.ai && G.ai.talk.length) { const by = new Map(aud.concat(onStage).flatMap(o => [[o.name, o], [tl(o.name), o]])); talkQueue(G.ai.talk.filter(x => by.get(x.who)).map(x => [by.get(x.who), x.say])); }
      else if (aud.length) talkQueue([[pick(aud), pick(['Это было чудесно!', 'Самое лучшее представление!', 'Я тоже хочу выступать!'])], [onStage[0], pick(['Спасибо, что пришли!', 'Приходите ещё!', 'Мы очень старались!'])]]);
      stat('shows'); postcard(onStage[0], 'show'); chronicle('🎭', `${S.name}: ${SHOW_NAME[G.sub]} «${tl(G.title)}» — ${onStage.map(c => c.name).join(', ')}. Зрителей: ${aud.length}`, G.R);
      G.phase = 'byebye'; G.t = 0; return;
    }
    if (G.phase === 'byebye' && G.t > 6) hangEnd(G);
  },
};
async function askShow(G) {
  if (!BRAIN.on) return;
  const ppl = hangPeople(G.R, 4, G.lead, [G.lead], G.spot);
  try {
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'play', data: {
      lang: LANG, town: REG[G.R].name, sub: G.sub, actors: ppl.slice(0, G.sub === 'magic' ? 2 : 3).map(c => tl(c.name)), audience: ppl.slice(3).map(c => tl(c.name)) } }) });
    const res = r.ok ? await r.json() : null;
    if (res && !res.error && Array.isArray(res.lines) && G.phase === 'gather') G.ai = { title: res.title || '…', lines: res.lines, talk: res.talk || [] };
  } catch (e) { }
}
// the stage and its benches (three rows facing the stage)
for (const P of Object.values(PARKS)) {
  const x = P.x0 + 520, y = P.oy + 1640, seats = [];
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) seats.push({ x: x - 200 + k * 80 + (r % 2 ? 20 : 0), y: y + 120 + r * 80, who: null });
  P.stage = addSpot({ type: 'stage', x, y, name: '🎭 Театр', seats, P, far: 12000 });   // the park is at the edge of town: invite from everywhere
}
SPOT_KINDS.stage = ['show']; SPOT_IC.stage = '🎭';

// ---------- clicking: the park, every ride, the stage ----------
for (const P of Object.values(PARKS)) {
  const W = P.rides.wheel, C = P.rides.carousel, K = P.rides.coaster, Sl = P.rides.slide;
  const riders = r => (r.cab || r.seat || []).map(s => s.who).filter(Boolean).concat(r.users ? [...r.users] : []);
  const rideB = (r, x, y, w, h, extra) => addB({ x, y, w, h, name: rideName(r), info: () => (extra ? extra() + '\n' : '') + `Катаются: ${who(riders(r))}${isNight() ? '\nНочью парк закрыт — аттракционы отдыхают.' : ''}`, acts: () => [['🎟️', 'Покататься — кто?', ACT.park, r], ['🎉', 'Позвать друзей кататься', () => parkInvite(P, r)]] });
  rideB(W, W.x, W.base + 20, 760, 820);
  rideB(C, C.x, C.y + C.ry + 30, 520, 430);
  rideB(K, P.x0 + 1880, K.base + 10, 1560, 720, () => K.cart.phase === 'board' ? 'Вагончик ждёт пассажиров' : 'Вагончик мчится!');
  rideB(Sl, Sl.tx - (Sl.ice ? 200 : 150), Sl.pool.y + Sl.pool.ry, Sl.ice ? 900 : 760, 1000, () => Sl.ice ? 'Катаются на ватрушках!' : 'Горки спускаются прямо в бассейн');
  addB({ x: P.stage.x, y: P.stage.y + 360, w: 620, h: 800, name: '🎭 Театр', spot: P.stage, info: () => P.stage.G ? `${SHOW_NAME[P.stage.G.sub] || HANG_NAME.show}: ${P.stage.G.who.map(c => c.name).join(', ') || '…'}` : `Здесь ставят спектакли, показывают фокусы и устраивают концерты. Было представлений: ${stat0('shows')}`,
    acts: () => P.stage.G ? spotActs(P.stage) : [['🎭', 'Спектакль', () => { SHOW_NEXT = 'play'; hangStart(P.stage, 'show', true); }], ['🎩', 'Фокусы', () => { SHOW_NEXT = 'magic'; hangStart(P.stage, 'show', true); }], ['🎤', 'Концерт', () => { SHOW_NEXT = 'concert'; hangStart(P.stage, 'show', true); }]] });
  addB({ x: P.x0 + 1700, y: P.oy + 1360, w: 760, h: 260, name: '🍭 Ярмарочные ларьки', info: () => P.R === 'N' ? 'Сладкая вата, воздушные шарики и горячее какао' : 'Сладкая вата, воздушные шарики и мороженое', acts: () => [['🎡', 'В парк — кто?', ACT.park]] });
  addB({ x: P.x0 + PARK_W / 2, y: P.oy + PARK_H + 60, w: PARK_W, h: PARK_H + 140, name: P.name, info: () => `Сейчас в парке: ${who(chars.filter(c => c.act === ACT.park && rg(c) === P.R))}\nКатались в парке: ${stat0('park')} раз${isNight() ? '\nНочью парк закрыт.' : ''}`,
    acts: () => [['🎡', 'Отправить в парк — кто?', ACT.park], ['🎉', 'Все в парк!', () => parkInvite(P, null)], ['🎭', 'Представление в театре', () => hangStart(P.stage, 'show', true)]] });
}
function parkInvite(P, r) {
  CUR_R = P.R;
  if (isNight()) { news(`${P.name}: ночью парк закрыт. Приходите утром!`, P.R); CUR_R = viewRegionSafe(); return; }
  if (weather(P.R).bad) { news(`${P.name}: непогода — аттракционы не работают.`, P.R); CUR_R = viewRegionSafe(); return; }
  const L = hangPeople(P.R, r ? 4 : 6, null, [], { x: P.gate[0], y: P.gate[1], far: 12000 });
  for (const c of L) { if (c.task && canInterrupt(c)) interrupt(c); c.invite = { act: ACT.park, target: r }; }
  news(L.length ? `${P.name}: ${L.map(c => c.name).join(', ')} идут кататься!` : `${P.name}: сейчас все заняты.`, P.R);
  if (L.length) { cam.s = Math.max(cam.s, .45); centerOn(r ? (r.x || r.tx || P.x0 + 1500) : P.x0 + 1350, (r ? (r.y || r.ty || P.oy + 900) : P.oy + 1050)); }
  CUR_R = viewRegionSafe();
}
// the north has its ice slides in the park now: the old sledding hill is gone
ACT.sled.region = 'N'; ACT.sled.at = () => PARKS.N.rides.slide.stairs[0]; ACT.sled.label = '🧊 катается с ледяной горки'; ACT.sled.short = 'Ледяные горки';
ACT.sled.run = function* (c) { yield* ACT.park.run(c, PARKS.N.rides.slide); };
ACT.sled.labelFn = c => c.rideK ? RIDE_LABEL[c.rideK] : '🧊 идёт на ледяные горки';

// =====================================================================
// drawing
// =====================================================================
const parkVis = (P, v) => v.x1 > P.x0 - 200 && v.x0 < P.x1 + 200;
EXTRA_GROUND.push(v => { for (const P of Object.values(PARKS)) if (parkVis(P, v)) drawParkGround(P); });
function drawParkGround(P) {
  const { x0, oy, pal } = P, w = PARK_W, h = PARK_H;
  rr(x0 - 26, oy - 86, w + 52, h + 172, 150, pal.edge, null);
  rr(x0, oy - 60, w, h + 120, 130, pal.g, '#fff', 6);
  ctx.save(); ctx.beginPath(); ctx.roundRect(x0, oy - 60, w, h + 120, 130); ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,.22)'; for (let x = x0 + 40; x < x0 + w; x += 120) for (let y = oy - 40 + ((x / 120) % 2) * 60; y < oy + h + 60; y += 120) ctx.fillRect(x, y, 56, 56);   // paving tiles
  ctx.restore();
  ctx.lineCap = 'round';
  const lane = (pts, lw = 96) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) ctx.lineTo(p[0], p[1]); ctx.strokeStyle = pal.edge; ctx.lineWidth = lw + 10; ctx.stroke(); ctx.strokeStyle = pal.lane; ctx.lineWidth = lw; ctx.stroke(); };
  lane([[x0 - 60, oy + 1050], [x0 + 2580, oy + 1050]]); lane([[x0 + 520, oy + 1050], [x0 + 520, oy + 1560]], 80); lane([[x0 + 1700, oy + 1050], [x0 + 1700, oy + 1960], [x0 + 1100, oy + 1960]], 80); lane([[x0 + 620, oy + 880], [x0 + 620, oy + 1050]], 70);
  // a little paved road from the town
  if (P.R === 'N') { lane([[8700, ROAD1 + 300], [8950, oy + 1050], [x0 - 40, oy + 1050]], 90); }
  if (P.R === 'M') { lane([[37800, ROAD_M], [x0 - 40, oy + 1050]], 90); }
  // pads under the rides
  const W = P.rides.wheel, C = P.rides.carousel, Sl = P.rides.slide;
  rr(W.x - 230, W.base - 40, 460, 90, 40, pal.pad, '#fff', 4);
  el(C.x, C.y + 8, C.rx + 80, C.ry + 46, pal.pad, '#fff', 4);
  const p = Sl.pool;
  if (Sl.ice) {
    el(p.x, p.y, p.rx + 24, p.ry + 14, '#ffffff', '#9cc3de', 4); const g = ctx.createLinearGradient(p.x - p.rx, 0, p.x + p.rx, 0); g.addColorStop(0, '#cdeeff'); g.addColorStop(.5, '#eaf8ff'); g.addColorStop(1, '#bfe6fb');
    el(p.x, p.y, p.rx, p.ry, g, null); for (let k = 0; k < 6; k++) line(p.x - p.rx * .7 + k * 70, p.y - 30 + (k % 3) * 22, p.x - p.rx * .7 + k * 70 + 60, p.y - 40 + (k % 3) * 22, 'rgba(255,255,255,.9)', 3);
  } else {
    el(p.x, p.y, p.rx + 26, p.ry + 16, '#f7f2e6', '#d7cbb0', 3);
    const g = ctx.createLinearGradient(0, p.y - p.ry, 0, p.y + p.ry); g.addColorStop(0, mix('7fd8f0', '2a5f9a', SUN.dark)); g.addColorStop(1, mix('2fa9de', '1d3d78', SUN.dark));
    el(p.x, p.y, p.rx, p.ry, g, '#fff', 4);
    for (let k = 0; k < 9; k++) { const a = k * .7 + T * .3, r = .3 + (k % 3) * .2; ctx.beginPath(); ctx.ellipse(p.x + Math.cos(a) * p.rx * .5, p.y + Math.sin(a * 1.3) * p.ry * .5, 26 * r + 10, 6, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.stroke(); }
    rr(p.x + p.rx - 30, p.y - 30, 8, 46, 3, '#c9d2dc', INK, 1.2); rr(p.x + p.rx - 10, p.y - 30, 8, 46, 3, '#c9d2dc', INK, 1.2);
    for (const s of P.splash) for (let k = 0; k < 6; k++) { const a = -Math.PI * (k + .5) / 6, r = (1 - s.t) * 70; el(s.x + Math.cos(a) * r, s.y + Math.sin(a) * r * .8 - (1 - s.t) * 20, 6 * s.t + 2, 6 * s.t + 2, `rgba(255,255,255,${s.t})`, null); }
  }
  // flower beds along the lanes
  for (const [dx, dy] of [[300, 1190], [2580, 1150], [1300, 1880], [250, 1980], [960, 1990], [2590, 1990], [1450, 1560]]) {
    el(x0 + dx, oy + dy, 70, 26, '#7fbf5a', '#5a9a48', 2);
    for (let k = 0; k < 7; k++) el(x0 + dx - 50 + k * 16, oy + dy - 6 + (k % 2) * 10, 5, 5, ['#ff8fab', '#ffd93d', '#fff', '#b983ff'][k % 4], null);
  }
}
EXTRA_DRAW.push(add => {
  for (const P of Object.values(PARKS)) {
    const W = P.rides.wheel, C = P.rides.carousel, K = P.rides.coaster, Sl = P.rides.slide;
    add(W.x, W.base, () => drawWheel(W), 700); add(C.x, C.y + C.ry, () => drawCarousel(C), 500);
    add(K.st[0], K.base, () => drawCoaster(K), 1700); add(Sl.tx, Sl.ty, () => drawSlides(Sl), 900);
    add(P.gate[0], P.gate[1] - 60, () => drawParkGate(P), 400);
    add(P.stage.x, P.stage.y, () => drawStage(P.stage), 500);
    for (let r = 0; r < 3; r++) add(P.stage.x, P.stage.y + 120 + r * 80 - 1, () => drawBench(P.stage.x, P.stage.y + 120 + r * 80, 520, r), 400);
    for (const st of P.stalls) add(st.x, st.y, () => drawStall(st, P), 200);
    P.lamps.forEach((l, i) => add(l[0], l[1], () => drawParkLamp(P, i), 400));
    for (const d of P.deco) add(d.x, d.y, () => drawParkDeco(d), 200);
  }
});
function drawWheel(W) {
  const { x, y, r, base } = W, P = W.P, night = SUN.darkR ? SUN.darkR[P.R] > .25 : false;
  // legs
  for (const s of [-1, 1]) { line(x, y, x + s * 190, base, '#5d6b80', 14); line(x, y, x + s * 190, base, '#8d9bb0', 8); }
  line(x - 120, base - 160, x + 120, base - 160, '#8d9bb0', 6);
  // rim and spokes
  ctx.save(); ctx.translate(x, y); ctx.rotate(W.rot);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; line(0, 0, Math.cos(a) * r, Math.sin(a) * r, '#b8c4d4', 3); }
  ctx.restore();
  el(x, y, r, r, null, W.P.pal.wheel, 10); el(x, y, r - 22, r - 22, null, '#ffffff', 4);
  for (let i = 0; i < 32; i++) { const a = W.rot + i * Math.PI / 16, on = night ? (Math.floor(T * 4 + i) % 3 !== 0) : true; el(x + Math.cos(a) * (r - 11), y + Math.sin(a) * (r - 11), on && night ? 6 : 4, on && night ? 6 : 4, on ? SCARF[i % 10] : '#ddd', null); }
  el(x, y, 34, 34, '#ffd93d', INK, 3); el(x, y, 12, 12, '#ff8a65', INK, 2);
  // cabins (they always hang straight down)
  for (let j = 0; j < 8; j++) {
    const a = W.rot + j * Math.PI / 4, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r, col = SCARF[(j * 3) % 10], s = W.cab[j];
    line(cx, cy, cx, cy + 12, INK, 2.5); el(cx, cy, 6, 6, '#fff', INK, 1.5);
    rr(cx - 38, cy + 10, 76, 74, 16, col, INK, 2.5); rr(cx - 31, cy + 17, 62, 40, 10, '#e9f7ff', INK, 1.5);
    if (s.who) drawChar(s.who, cx, cy + 70, .62);
    rr(cx - 38, cy + 58, 76, 26, 12, col, INK, 2.5); rr(cx - 30, cy + 64, 60, 5, 3, 'rgba(255,255,255,.5)', null);
    poly([[cx - 38, cy + 14], [cx, cy - 2], [cx + 38, cy + 14]], mix(col.slice(1), 'ffffff', .25), INK, 2);
  }
  rr(x - 230, base - 18, 460, 30, 10, '#c9b38a', INK, 2.5);
  rr(x - 110, base + 8, 220, 40, 12, '#fff', W.P.pal.wheel, 3); text('🎡 КОЛЕСО', x, base + 28, 20, W.P.pal.wheel);
}
function drawHorse(x, y, dir, col, sc = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * sc, sc);
  line(-16, -12, -22, 10, '#fff', 6); line(16, -12, 22, 10, '#fff', 6); line(-16, -12, -22, 10, INK, 1.2); line(16, -12, 22, 10, INK, 1.2);
  el(0, -22, 30, 15, '#fff', INK, 2);
  poly([[18, -30], [34, -56], [48, -52], [44, -40], [30, -26]], '#fff', INK, 2); el(44, -46, 2.5, 2.5, INK, null);
  poly([[22, -38], [30, -58], [36, -54]], col, INK, 1.5); poly([[-28, -26], [-44, -14], [-40, -30]], col, INK, 1.5);
  rr(-10, -38, 22, 10, 4, col, INK, 1.5);
  ctx.restore();
}
function drawCarousel(C) {
  const { x, y, rx, ry } = C, can = C.P.pal.can, top = y - 300;
  el(x, y + 16, rx + 64, ry + 30, '#9b6b43', INK, 2.5); el(x, y + 4, rx + 64, ry + 30, '#e8c88a', INK, 2.5);
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + C.rot * .5; el(x + Math.cos(a) * (rx + 44), y + 4 + Math.sin(a) * (ry + 18), 4, 3, SCARF[i % 10], null); }
  const horses = C.seat.map((s, j) => { const [hx, hy, a] = horseAt(C, j); return { j, hx, hy, a, s }; });
  const one = h => { const ty = top + 40 + Math.sin(h.a) * 14; line(h.hx, ty, h.hx, h.hy + 6, '#d9b45a', 4); line(h.hx, ty, h.hx, h.hy + 6, INK, 1); const d = Math.sin(h.a) > 0 ? -1 : 1;
    drawHorse(h.hx, h.hy, d, SCARF[(h.j * 3 + 1) % 10], .95); if (h.s.who) { h.s.who.dir = d; drawChar(h.s.who, h.hx - d * 2, h.hy - 30, .5); } };
  for (const h of horses.filter(h => Math.sin(h.a) < 0).sort((a, b) => a.hy - b.hy)) one(h);
  rr(x - 26, top + 30, 52, y - top - 30, 10, can[1], INK, 2); for (let k = 0; k < 6; k++) rr(x - 26, top + 50 + k * 40, 52, 14, 4, can[0], null);
  rr(x - 40, top + 30 - 6, 80, 20, 6, '#ffd93d', INK, 2);
  for (const h of horses.filter(h => Math.sin(h.a) >= 0).sort((a, b) => a.hy - b.hy)) one(h);
  // the striped canopy
  const n = 12;
  for (let i = 0; i < n; i++) { const a0 = Math.PI * i / n, a1 = Math.PI * (i + 1) / n;
    poly([[x, top - 110], [x - Math.cos(a0) * (rx + 70), top + 30 + Math.sin(a0) * 26], [x - Math.cos(a1) * (rx + 70), top + 30 + Math.sin(a1) * 26]], can[i % 2], INK, 1.5); }
  for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14, bx = x - Math.cos(a) * (rx + 70), by = top + 30 + Math.sin(a) * 26; el(bx, by + 8, 11, 9, can[i % 2 ? 0 : 1], INK, 1.2); el(bx, by + 20, 3.5, 3.5, SCARF[i % 10], null); }
  line(x, top - 110, x, top - 160, INK, 2.5); poly([[x, top - 160], [x + 40, top - 150 + Math.sin(T * 4) * 3], [x, top - 138]], '#ff6b6b', INK, 1.5);
}
function drawCoaster(K) {
  const S = K.S, base = K.base, col = K.P.pal.track;
  for (let i = 0; i < S.length; i += 9) { const s = S[i]; if (s.y < base - 30) { line(s.x, s.y + 8, s.x, base, '#7a8799', 5); line(s.x, s.y + 8, s.x, base, '#aab6c6', 2); } }
  for (let i = 0; i < S.length; i += 18) { const a = S[i], b = S[(i + 9) % S.length]; if (a.y < base - 120 && b.y < base - 120) line(a.x, (a.y + base) / 2, b.x, (b.y + base) / 2 + 20, '#aab6c6', 2); }
  ctx.beginPath(); S.forEach((s, i) => i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y)); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 15; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < S.length; i += 3) { const a = S[i], b = S[(i + 1) % S.length], an = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2; line(a.x - Math.cos(an) * 10, a.y - Math.sin(an) * 10, a.x + Math.cos(an) * 10, a.y + Math.sin(an) * 10, '#8a5a3c', 2); }
  // the station
  const [sx, sy] = K.st; for (const dx of [10, 300]) rr(sx + dx, sy - 150, 12, 160, 4, '#c9d2dc', INK, 1.5);
  rr(sx - 20, sy - 176, 360, 34, 10, '#ffd93d', INK, 2.5); text('🎢 ГОРКИ', sx + 160, sy - 159, 20, '#e05a47');
  // the train: three cars with two seats each
  const k = K.cart;
  for (let j = 2; j >= 0; j--) {
    const p = coastAt(K, k.d - j * 72); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.ang);
    rr(-32, -26, 64, 26, 9, j === 0 ? '#ff6b6b' : SCARF[(j * 4 + 2) % 10], INK, 2); el(-18, 2, 7, 7, '#5d6b80', INK, 1.5); el(18, 2, 7, 7, '#5d6b80', INK, 1.5);
    if (j === 0) poly([[32, -26], [42, -8], [32, 0]], '#ff6b6b', INK, 2);
    ctx.restore();
    for (const q of [0, 1]) { const s = K.seat[j * 2 + q]; if (s.who) { const pp = coastAt(K, k.d - j * 72 - q * 26); drawChar(s.who, pp.x, pp.y - 8, .46); } }
  }
}
function drawSlides(Sl) {
  const { tx, ty, top } = Sl, ice = Sl.ice;
  const drawRider = c => { const sc = .62; if (c.ring) { el(c.x, c.y + 2, 26, 10, c.ring, INK, 2); el(c.x, c.y + 2, 10, 4, 'rgba(0,0,0,.25)', null); } drawChar(c, c.x, c.y, sc); };
  if (ice) {
    const g = ctx.createLinearGradient(0, top, 0, ty + 440); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#cfe6f6');
    poly([[tx - 470, ty + 440], [tx - 250, ty + 140], [tx - 120, top + 90], [tx - 40, top - 10], [tx + 70, top + 15], [tx + 180, ty - 40], [tx + 250, ty + 60], [tx + 120, ty + 320], [tx - 120, ty + 470]], g, '#8fbcd8', 4);
    poly([[tx - 70, top + 10], [tx - 40, top - 10], [tx + 70, top + 15], [tx + 40, top + 40]], '#fff', null);
    for (let k = 0; k < 10; k++) { const u = k / 9, x = lerp(Sl.stairs[0][0], Sl.stairs[1][0], u), y = lerp(Sl.stairs[0][1], Sl.stairs[1][1], u); rr(x - 30, y - 4, 60, 10, 4, '#e3f2fc', '#8fbcd8', 1.5); }
    for (const B of Sl.tubes) { ctx.beginPath(); ctx.moveTo(...B[0]); ctx.bezierCurveTo(...B[1], ...B[2], ...B[3]); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 64; ctx.stroke(); ctx.strokeStyle = '#a9dcf5'; ctx.lineWidth = 48; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 6; ctx.stroke(); }
    rr(tx - 10, top - 120, 10, 110, 3, '#9aa7b5', INK, 1.5); poly([[tx, top - 120], [tx + 70, top - 104 + Math.sin(T * 4) * 3], [tx, top - 86]], '#4d96ff', INK, 1.5);
    rr(tx + 110, ty + 50, 240, 40, 12, '#fff', '#4d96ff', 3); text('🧊 ЛЕДЯНЫЕ ГОРКИ', tx + 230, ty + 70, 18, '#4d96ff');
    for (const s of [[tx - 360, ty + 250], [tx - 180, ty + 360], [tx + 140, ty + 150]]) { el(s[0], s[1], 4, 4, '#fff', null); star5(s[0], s[1], 6 + Math.sin(T * 3 + s[0]) * 2, 'rgba(255,255,255,.9)', null); }
  } else {
    for (const dx of [-70, 70]) { rr(tx + dx - 8, top, 16, ty - top, 5, '#c9d2dc', INK, 2); }
    for (let k = 1; k < 4; k++) line(tx - 70, top + k * 100, tx + 70, top + k * 100 + 60, '#aab6c6', 3);
    // stairs on the right
    ctx.beginPath(); for (let k = 0; k <= 8; k++) { const y = lerp(ty + 10, top + 10, k / 8), x = tx + (k % 2 ? 130 : 90); k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 10; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    rr(tx - 100, top - 12, 220, 26, 8, '#ffd93d', INK, 2.5); for (let x = tx - 96; x < tx + 116; x += 22) line(x, top - 12, x, top - 46, '#ffffff', 3); line(tx - 100, top - 46, tx + 120, top - 46, '#ffffff', 4);
    poly([[tx - 110, top - 70], [tx + 5, top - 150], [tx + 130, top - 70]], '#ff6b6b', INK, 2.5); for (let k = 0; k < 4; k++) poly([[tx - 110 + k * 60, top - 70], [tx - 80 + k * 60, top - 54], [tx - 50 + k * 60, top - 70]], '#fff', INK, 1.2);
    const cols = [['#4d96ff', '#9fd0ff'], ['#ff8a65', '#ffd0bd']];
    Sl.tubes.forEach((B, i) => { ctx.beginPath(); ctx.moveTo(...B[0]); ctx.bezierCurveTo(...B[1], ...B[2], ...B[3]); ctx.lineCap = 'round'; ctx.strokeStyle = INK; ctx.lineWidth = 46; ctx.stroke(); ctx.strokeStyle = cols[i][0]; ctx.lineWidth = 42; ctx.stroke(); ctx.strokeStyle = cols[i][1]; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 4; ctx.stroke();
      for (let u = .1; u < 1; u += .12) { const [a, b] = bez(B, u); el(a, b, 3, 3, 'rgba(255,255,255,.8)', null); } });
    rr(tx + 140, ty - 40, 220, 40, 12, '#fff', '#4d96ff', 3); text('💦 ВОДНЫЕ ГОРКИ', tx + 250, ty - 20, 18, '#4d96ff');
  }
  for (const c of Sl.users) drawRider(c);
}
function drawStage(S) {
  const { x, y } = S, G = S.G && !S.G.done ? S.G : null, open = G ? G.open : 0, P = S.P;
  rr(x - 300, y - 470, 600, 390, 16, '#7a3b4a', INK, 3);                  // back wall
  const g = ctx.createLinearGradient(0, y - 440, 0, y - 90); g.addColorStop(0, '#3a2a55'); g.addColorStop(1, '#6a4a8a'); rr(x - 270, y - 440, 540, 360, 12, g, null);
  for (let k = 0; k < 14; k++) star5(x - 240 + (k * 97) % 480, y - 410 + (k * 53) % 260, 4, `rgba(255,240,180,${.5 + .5 * Math.sin(T * 2 + k)})`, null);
  // scenery for the play / the magic table / the microphone
  if (G && G.sub === 'play') { el(x - 190, y - 160, 60, 70, '#5fae58', INK, 2); rr(x - 196, y - 120, 12, 40, 4, '#8a5a3c', INK, 1.5); el(x + 210, y - 380, 30, 30, '#ffe27a', null); }
  if (G && G.sub === 'magic') { rr(x + 175, y - 150, 90, 12, 4, '#9b2f4a', INK, 2); line(x + 220, y - 138, x + 220, y - 92, INK, 3); rr(x + 195, y - 190, 50, 40, 6, '#222', INK, 2); rr(x + 185, y - 156, 70, 8, 3, '#222', INK, 1.5); drawTrick(G, x + 220, y - 190); }
  if (G && G.sub === 'concert') { line(x - 40, y - 92, x - 40, y - 200, '#9aa7b5', 3); el(x - 40, y - 206, 9, 11, '#555', INK, 1.5); }
  // curtains (they open for the show)
  const cw = 280 * (1 - open * .78);
  for (const s of [-1, 1]) { const x0 = s < 0 ? x - 280 : x + 280 - cw; rr(x0, y - 460, cw, 380, 10, '#d64045', INK, 2.5); for (let k = 1; k < 6; k++) line(x0 + cw * k / 6, y - 450, x0 + cw * k / 6 + s * 4, y - 90, 'rgba(120,20,30,.45)', 3); }
  rr(x - 310, y - 500, 620, 52, 14, '#d64045', INK, 3); for (let k = 0; k < 10; k++) el(x - 280 + k * 62, y - 448, 26, 14, '#d64045', INK, 2);
  rr(x - 120, y - 540, 240, 44, 14, '#ffd93d', INK, 3); text('🎭 ТЕАТР', x, y - 518, 24, '#9b2f4a');
  // the stage floor
  rr(x - 330, y - 92, 660, 96, 10, '#c98b4a', INK, 3); rr(x - 330, y - 92, 660, 22, 8, '#e0a86a', INK, 2);
  for (let k = 0; k < 7; k++) { const lx = x - 300 + k * 100; el(lx, y - 80, 7, 5, G && open > .5 ? '#fff3b0' : '#c9b38a', INK, 1); }
  for (const s of [-1, 1]) { rr(x + s * 360 - 14, y - 300, 28, 300, 6, '#5d6b80', INK, 2); el(x + s * 360, y - 306, 22, 16, '#2b3a55', INK, 2); if (G && open > .3) { ctx.save(); ctx.globalAlpha = .18 * open; poly([[x + s * 360, y - 300], [x + s * 60 - 120, y - 60], [x + s * 60 + 120, y - 60]], '#fff7c0', null); ctx.restore(); } }
  if (G) for (const n of G.notes) text(n.ic, n.x, n.y, 34, n.col, 900);
}
function drawTrick(G, x, y) {
  if (!G.fx || G.fxT <= 0) return; const u = 1 - G.fxT / 3.5, up = Math.min(1, u * 3);
  if (G.fx === 'rabbit') { el(x, y - 20 * up, 18, 16, '#fff', INK, 2); el(x - 7, y - 44 * up, 5, 14, '#fff', INK, 1.5); el(x + 7, y - 44 * up, 5, 14, '#fff', INK, 1.5); el(x - 6, y - 22 * up, 2, 2, INK, null); el(x + 6, y - 22 * up, 2, 2, INK, null); }
  if (G.fx === 'flowers') for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .35; line(x, y, x + Math.cos(a) * 60 * up, y + Math.sin(a) * 60 * up, '#5fae58', 3); el(x + Math.cos(a) * 60 * up, y + Math.sin(a) * 60 * up, 9, 9, SCARF[k * 2], INK, 1.2); }
  if (G.fx === 'doves') for (let k = 0; k < 3; k++) { const bx = x + (k - 1) * 60 * u + Math.sin(T * 6 + k) * 6, by = y - 40 - u * 200 - k * 20; el(bx, by, 12, 7, '#fff', INK, 1.5); line(bx - 12, by - 4 - Math.sin(T * 12 + k) * 8, bx, by, INK, 2); line(bx + 12, by - 4 - Math.sin(T * 12 + k) * 8, bx, by, INK, 2); }
  if (G.fx === 'cards') for (let k = 0; k < 5; k++) { ctx.save(); ctx.translate(x, y - 30); ctx.rotate((k - 2) * .3 * up); rr(-12, -50, 24, 34, 3, k === 2 ? '#fff' : '#ffeff3', INK, 1.5); text(k === 2 ? '♥' : '♠', 0, -33, 14, k === 2 ? '#e05a47' : INK); ctx.restore(); }
  if (G.fx === 'balls') for (let k = 0; k < 4; k++) { const a = T * 4 + k * 1.57; el(x + Math.cos(a) * 40 * up, y - 60 + Math.sin(a) * 24 * up, 9, 9, SCARF[k * 3 % 10], INK, 1.2); }
  if (G.fx === 'candy') for (let k = 0; k < 8; k++) { const a = -Math.PI * (k + .5) / 8, r = u * 220; el(x + Math.cos(a) * r, y - 10 + Math.sin(a) * r * .6 + u * u * 160, 6, 5, SCARF[k % 10], INK, 1); }
}
function drawBench(x, y, w, r) {
  rr(x - w / 2, y - 26, w, 12, 5, '#b9784a', INK, 2); for (const dx of [-w / 2 + 20, 0, w / 2 - 20]) rr(x + dx - 4, y - 16, 8, 18, 3, '#8a5a3c', INK, 1.5);
  rr(x - w / 2, y - 34, w, 8, 4, '#d6935e', INK, 1.5);
}
function drawStall(st, P) {
  const { x, y } = st, c = ({ cotton: ['#ff8fab', '#fff'], balloon: ['#4d96ff', '#fff'], icecream: ['#6bcb77', '#fff'], cocoa: ['#9b6b43', '#fff3d6'] })[st.g];
  rr(x - 80, y - 90, 160, 90, 10, '#fff3d6', INK, 2.5); rr(x - 80, y - 46, 160, 46, 8, mix(c[0].slice(1), 'ffffff', .3), INK, 2);
  for (const dx of [-74, 66]) rr(x + dx, y - 170, 8, 80, 3, '#9b6b43', INK, 1.5);
  for (let k = 0; k < 6; k++) { poly([[x - 92 + k * 31, y - 180], [x - 61 + k * 31, y - 180], [x - 61 + k * 31, y - 150], [x - 76 + k * 31, y - 140], [x - 92 + k * 31, y - 150]], c[k % 2], INK, 1.5); }
  if (st.g === 'cotton') for (let k = 0; k < 3; k++) { line(x - 40 + k * 30, y - 60, x - 40 + k * 30, y - 90, '#e8d5b0', 2); el(x - 40 + k * 30, y - 100, 13, 12, ['#ffb3d1', '#c8b3ff', '#b3e6ff'][k], INK, 1.2); }
  if (st.g === 'balloon') for (let k = 0; k < 5; k++) { const bx = x - 60 + k * 30, by = y - 230 - (k % 2) * 30 + Math.sin(T * 1.5 + k) * 5; line(x - 10 + k * 6, y - 90, bx, by + 18, INK, 1); el(bx, by, 15, 18, SCARF[(k * 2 + 1) % 10], INK, 1.5); }
  if (st.g === 'icecream') for (let k = 0; k < 3; k++) { poly([[x - 46 + k * 30, y - 86], [x - 30 + k * 30, y - 86], [x - 38 + k * 30, y - 62]], '#e8b878', INK, 1.2); el(x - 38 + k * 30, y - 92, 10, 9, ['#ff8fab', '#fff3d6', '#9b6b43'][k], INK, 1.2); }
  if (st.g === 'cocoa') for (let k = 0; k < 3; k++) { rr(x - 50 + k * 34, y - 86, 22, 22, 5, ['#ff6b6b', '#4d96ff', '#ffd93d'][k], INK, 1.2); for (let s = 0; s < 2; s++) el(x - 39 + k * 34 + Math.sin(T * 2 + s + k) * 3, y - 98 - s * 12 - ((T * 10) % 10), 3, 4, 'rgba(255,255,255,.7)', null); }
  text(({ cotton: 'ВАТА', balloon: 'ШАРИКИ', icecream: 'МОРОЖЕНОЕ', cocoa: 'КАКАО' })[st.g], x, y - 24, 16, '#7a3b4a');
}
function drawParkGate(P) {
  const [gx, gy] = P.gate, x0 = gx - 40, x1 = gx + 300, top = gy - 330, can = P.pal.can;
  for (const x of [x0, x1]) { rr(x - 22, top, 44, gy - top, 10, can[0], INK, 3); for (let k = 0; k < 5; k++) rr(x - 22, top + 30 + k * 56, 44, 20, 4, can[1], null); el(x, top - 10, 28, 28, '#ffd93d', INK, 2.5); star5(x, top - 10, 14, '#fff', null); }
  ctx.beginPath(); ctx.moveTo(x0, top + 30); ctx.quadraticCurveTo((x0 + x1) / 2, top - 130, x1, top + 30); ctx.lineWidth = 30; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = 24; ctx.strokeStyle = '#ff8fab'; ctx.stroke();
  for (let k = 0; k <= 10; k++) { const u = k / 10, bx = lerp(x0, x1, u), by = top + 30 - Math.sin(u * Math.PI) * 80; el(bx, by, 6, 6, SCARF[k % 10], null); }
  rr(gx - 70, top - 70, 340, 62, 18, '#fff', INK, 3); text(tl(P.name), gx + 130, top - 39, 24, '#e05a47');
  for (let k = 0; k < 3; k++) { const bx = x1 + 30 + k * 22, by = top - 60 - k * 18 + Math.sin(T * 1.4 + k) * 5; line(x1 + 10, top + 20, bx, by + 16, INK, 1); el(bx, by, 14, 17, SCARF[(k * 3 + 2) % 10], INK, 1.5); }
}
function drawParkLamp(P, i) {
  const [x, y] = P.lamps[i], next = P.lamps[i + 1], night = SUN.darkR && SUN.darkR[P.R] > .2;
  rr(x - 5, y - 150, 10, 150, 4, '#5d6b80', INK, 1.5); el(x, y - 158, 16, 16, night ? '#fff3b0' : '#ffe9a8', INK, 2);
  if (next) { const [nx, ny] = next; ctx.beginPath(); ctx.moveTo(x, y - 140); ctx.quadraticCurveTo((x + nx) / 2, y - 80, nx, ny - 140); ctx.strokeStyle = 'rgba(43,58,85,.6)'; ctx.lineWidth = 1.5; ctx.stroke();
    for (let k = 1; k < 9; k++) { const u = k / 9, bx = lerp(x, nx, u), by = lerp(y - 140, ny - 140, u) + Math.sin(u * Math.PI) * 30; el(bx, by + 4, night ? 5 : 4, night ? 5 : 4, SCARF[(k + i) % 10], null); } }
}
function drawParkDeco(d) {
  ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.s, d.s);
  if (d.t === 'bed') { el(0, 0, 60, 22, '#7fbf5a', '#5a9a48', 2); for (let k = 0; k < 6; k++) el(-40 + k * 16, -4 + (k % 2) * 8, 5, 5, ['#ff8fab', '#ffd93d', '#fff', '#b983ff'][k % 4], null); }
  else if (d.t === 'fir') drawTree({ x: 0, y: 0, s: 1, ph: d.ph });
  else if (d.t === 'palm') drawPalmShape(.8, d.x);
  else drawLeafTree({ x: 0, y: 0, s: 1, ph: d.ph, col: '#6bbf5a', apples: false });
  ctx.restore();
}
// lights in the park at night
EXTRA_GLOW.push((glow, a) => {
  for (const P of Object.values(PARKS)) {
    const dk = SUN.darkR ? SUN.darkR[P.R] : SUN.dark; if (dk < .15) continue; const W = P.rides.wheel, C = P.rides.carousel;
    glow(W.x, W.y, W.r + 140, `rgba(255,190,230,${.35 * a})`); glow(C.x, C.y - 150, 330, `rgba(255,220,150,${.5 * a})`);
    for (const l of P.lamps) glow(l[0], l[1] - 150, 150, `rgba(255,220,140,${.5 * a})`);
    for (const st of P.stalls) glow(st.x, st.y - 80, 160, `rgba(255,210,150,${.4 * a})`);
    if (P.stage.G) glow(P.stage.x, P.stage.y - 200, 380, `rgba(255,235,170,${.55 * a})`);
    glow(P.gate[0] + 130, P.gate[1] - 360, 220, `rgba(255,170,210,${.45 * a})`);
  }
});

// ---------- the town squares: planters and, in the south and the mountains, a fountain ----------
// (the fountain stands in the middle only while there is no holiday on the square)
const SQ_DECO = { N: [[-600, -110], [600, -110], [-600, 190], [600, 190]], S: [[-640, -90], [640, -90], [-640, 160], [640, 160]], M: [[-640, -110], [640, -110], [-640, 170], [640, 170]] };
function squareBusy(R) { const pty = ev.prep ? ev.prep.type : ev.type; return ['movie', 'fest', 'fair', 'newyear'].includes(pty) && (ev.prep ? ev.prep.region : evRegion()) === R; }
function drawPlanter(R, x, y, i) {
  if (R === 'N') { rr(x - 30, y - 34, 60, 34, 8, '#e05a47', INK, 2); rr(x - 34, y - 40, 68, 10, 4, '#ff8a65', INK, 1.5); ctx.save(); ctx.translate(x, y - 34); ctx.scale(.55, .55); drawTree({ x: 0, y: 0, s: 1, ph: i }); ctx.restore();
    const night = SUN.darkR && SUN.darkR.N > .2; for (let k = 0; k < 7; k++) el(x - 26 + (k * 37) % 52, y - 60 - (k * 23) % 80, night ? 4 : 3, night ? 4 : 3, SCARF[(k + i) % 10], null); return; }
  if (R === 'S') { poly([[x - 32, y - 40], [x + 32, y - 40], [x + 24, y], [x - 24, y]], '#e8a05a', INK, 2); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * .45; line(x, y - 40, x + Math.cos(a) * 46, y - 40 + Math.sin(a) * 46, '#5fae58', 5); el(x + Math.cos(a) * 46, y - 40 + Math.sin(a) * 46, 10, 10, ['#ff6b6b', '#ff8fab', '#ffd93d'][k % 3], INK, 1.2); } return; }
  rr(x - 40, y - 30, 80, 30, 6, '#a8794f', INK, 2); for (let k = 0; k < 3; k++) line(x - 40, y - 22 + k * 9, x + 40, y - 22 + k * 9, 'rgba(90,60,30,.4)', 1.5);
  for (let k = 0; k < 6; k++) { const fx = x - 30 + k * 12, fy = y - 40 - (k % 2) * 10; line(fx, y - 30, fx, fy, '#5fae58', 2); el(fx, fy, 6, 6, ['#b983ff', '#fff', '#ffd93d'][k % 3], INK, 1); }
}
function drawFountain2(x, y) {
  el(x, y, 190, 66, '#d5dde6', INK, 3); el(x, y - 6, 172, 56, mix('7fd8f0', '2a5f9a', SUN.dark), '#fff', 4);
  for (let k = 0; k < 8; k++) { const a = k * .8 + T * .4; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * 90, y - 6 + Math.sin(a) * 26, 22, 5, 0, 0, Math.PI); ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 2; ctx.stroke(); }
  rr(x - 18, y - 120, 36, 116, 10, '#e3e8ee', INK, 2.5); el(x, y - 120, 70, 20, '#d5dde6', INK, 2.5); el(x, y - 124, 58, 14, mix('9fe4f6', '2a5f9a', SUN.dark), null);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2 + T * .5, ex = x + Math.cos(a) * 120, ey = y - 10 + Math.sin(a) * 34;
    ctx.beginPath(); ctx.moveTo(x, y - 140); ctx.quadraticCurveTo((x + ex) / 2, y - 230, ex, ey); ctx.strokeStyle = 'rgba(200,240,255,.75)'; ctx.lineWidth = 4; ctx.stroke();
    const u = (T * 1.2 + k * .37) % 1; el(lerp(x, ex, u), (1 - u) * (1 - u) * (y - 140) + 2 * (1 - u) * u * (y - 230) + u * u * ey, 4, 4, 'rgba(255,255,255,.9)', null); }
  for (let k = 0; k < 3; k++) { const p = (T * .9 + k / 3) % 1; el(x, y - 150 - p * 40, 8 + p * 6, 6 + p * 4, `rgba(255,255,255,${.7 * (1 - p)})`, null); }
}
EXTRA_DRAW.push(add => {
  for (const R of REGS) {
    const [fx, fy] = PLACES[R].fest;
    SQ_DECO[R].forEach(([dx, dy], i) => add(fx + dx, fy + dy, () => drawPlanter(R, fx + dx, fy + dy, i), 200));
    if (R !== 'N' && !squareBusy(R)) add(fx, fy + 60, () => drawFountain2(fx, fy + 20), 400);
  }
});
