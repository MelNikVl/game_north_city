// =====================================================================
// coroutine helpers
// =====================================================================
function* wait(sec) { let t = 0; while (t < sec) { t += DT; yield; } }
// the river in the mountain town can only be crossed on a bridge or walked around above the spring
const riverSide = (x, y) => y < RIV.y0 - 30 ? 0 : Math.sign(x - riverX(Math.min(y, RIV.y1)));
function riverHit(x0, y0, x1, y1) {   // does a straight walk get wet?
  const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 40);
  for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (inRiver(x, y, 10) && !CROSS.some(k => Math.abs(y - k.y) < (k.road ? 44 : 30))) return true; }
  return false;
}
function riverVia(x0, y0, x1, y1) {
  if (Math.max(x0, x1) < RIV.x - 200 || Math.min(x0, x1) > RIV.x + 200) return null;   // both on one side, far from the water
  if (x0 < 30000 || x1 < 30000 || !riverHit(x0, y0, x1, y1)) return null;
  let s0 = riverSide(x0, y0), s1 = riverSide(x1, y1); if (!s0) s0 = -s1; if (!s1) s1 = -s0; if (!s0) return null;
  let best = null, bd = 1e12;
  for (const k of CROSS) {
    const rx = riverX(k.y), a = [rx + s0 * 115, k.y], b = [rx - s0 * 115, k.y];
    const d = dist(x0, y0, a[0], a[1]) + 230 + dist(b[0], b[1], x1, y1); if (d < bd) { bd = d; best = [a, b]; }
  }
  const top = RIV.y0 - 90, a = [RIV.x + s0 * 160, top], b = [RIV.x - s0 * 160, top];   // around the spring
  const d = dist(x0, y0, a[0], a[1]) + 320 + dist(b[0], b[1], x1, y1); if (d < bd) { bd = d; best = [a, b]; }
  RIVSTAT.detour += bd - dist(x0, y0, x1, y1);
  return best;
}
const RIVSTAT = { detour: 0 };
function* walkTo(c, x, y, mul = 1) {
  // towns are separated by the sea: nobody walks to another town (they take the train)
  if (!c.hidden && !c.inside && regionOf(x) !== regionOf(c.x)) { RIVSTAT.blocked = (RIVSTAT.blocked || 0) + 1; return; }
  if (c.x > 30000 && x > 30000 && !c.inside) { const via = riverVia(c.x, c.y, x, y); if (via) for (const p of via) yield* walkRaw(c, p[0], p[1], mul); }
  yield* walkRaw(c, x, y, mul);
}
function* walkRaw(c, x, y, mul = 1) {
  c.pose = 'walk';
  while (true) {
    if (holdStill(c)) { c.pose = 'stand'; yield; c.pose = 'walk'; continue; }   // waits while the player is choosing for it (10b-ring.js)
    const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy), sp = c.speed * mul * DT;
    if (d <= sp) { c.x = x; c.y = y; break; }
    c.x += dx / d * sp; c.y += dy / d * sp;
    if (Math.abs(dx) > 1) c.dir = dx > 0 ? 1 : -1;
    yield;
  }
  c.pose = 'stand';
}
function* chatter(c, sec, lines, rate = .06) {
  let t = 0;
  while (t < sec) {
    t += DT;
    if (lines && !c.bubble && Math.random() < DT * rate) {
      const ln = pick(lines); say(c, ln);
      if (c.visitTo && !TALK.q.length && rg(c) === viewRegion()) feedAdd('talk', ln, rg(c), c.name);   // tea talk goes to the feed too
    }
    yield;
  }
}
function freeIdx(arr) { const f = []; arr.forEach((s, i) => { if (!s.who) f.push(i); }); return f.length ? pick(f) : -1; }
function nearest(list, c) { let b = null, bd = 1e12; for (const o of list) { const d = dist(o.x, o.y, c.x, c.y); if (d < bd) { bd = d; b = o; } } return b; }
function enterB(c, b, x, y) { c.inside = b; c.x = x; c.y = y; }
function leaveB(c) { if (c.inside) { const b = c.inside; c.inside = null; c.slot = null; c.x = b.door.x + rnd(-10, 10); c.y = b.door.y + 12; } }
function houseWin(h) { return [h.x + h.win.x + h.win.w / 2, h.y + h.win.y + h.win.h]; }
function interrupt(c) { if (c.task) c.task.return(); c.task = null; c.act = null; c.pose = 'stand'; c.prop = null; c.hat = null; c.ordered = false; c.note = null; c.climb = 0; }
function canInterrupt(c) { return !c.trip && (!c.act || c.act.interruptible !== false); }
function isFree(o) { return !o.ordered && !o.order && !o.invite && !o.trip && !o.sleeping && !o.hidden && (!o.act || o.act === ACT.walk || o.act === ACT.home || o.act === ACT.phone || o.act === ACT.cafe || o.act === ACT.hotel); }
function invite(act, target, R, except, n = 1, prefer = []) {
  const tx = target && typeof target.x === 'number' ? target.x : except[0] ? except[0].x : 4500, ty = target && typeof target.y === 'number' ? target.y : except[0] ? except[0].y : 2000;
  const cand = chars.filter(o => !except.includes(o) && rg(o) === R && isFree(o) && canInterrupt(o) && !(act.region && act.region !== R));
  const sc = o => (o.traits.some(t => prefer.includes(t)) ? 4000 : 0) - dist(o.x, o.y, tx, ty);
  cand.sort((a, b) => sc(b) - sc(a));
  const got = cand.slice(0, n); for (const o of got) { interrupt(o); o.invite = { act, target }; } return got.length;
}
// ---------- lodging (own house, or a hotel room when away from home) ----------
function lodgeRooms(R) { const L = []; for (const h of HOTELS) if (h.region === R) L.push(...h.rooms); for (const l of LOGHOUSES) if (l.region === R && l.state === 'built') L.push(...l.rooms); return L; }
function lodgeSpot(c) {
  if (rg(c) === c.homeReg) { const [x, y] = houseWin(c.home); return { b: c.home, x, y }; }
  const rooms = lodgeRooms(rg(c)).filter(r => !r.who || r.who === c); if (!rooms.length) return null;
  let r = rooms.find(q => q.who === c); if (!r) { let bd = 1e12; for (const q of rooms) { const d = dist(q.b.x, q.b.y, c.x, c.y) + Math.random() * 300; if (d < bd) { bd = d; r = q; } } }
  return { b: r.b, x: r.b.x + r.rx, y: r.b.y + r.ry, room: r };
}
function* goInside(c, sp, mul = 1) { if (sp.room) sp.room.who = c; yield* walkTo(c, sp.b.door.x, sp.b.door.y, mul); enterB(c, sp.b, sp.x, sp.y); c.room = sp.room || null; }
function leaveLodge(c) { if (c.room) { if (c.room.who === c) c.room.who = null; c.room = null; } leaveB(c); }
function visitors(R) { return chars.filter(o => o.homeReg !== R && (rg(o) === R || (o.trip && o.trip.to === R))).length; }
// ---------- travelling between the towns ----------
function* travel(c, to) {
  const from = rg(c); if (from === to) return;
  const rv = Math.random(), V = rv < .4 ? TRAIN : rv < .7 ? JET : SHIP;
  c.trip = { to, veh: V, from };
  try {
    const g = V.gate(from), hall = V === SHIP ? null : hallFor(from, V === TRAIN ? 'rail' : 'air'), seat = freeSeat(hall);   // benches in the waiting hall (05k-routine.js)
    if (seat) yield* sitAt(c, hall, seat); else yield* walkTo(c, g[0] + rnd(-V.spread, V.spread), g[1] + rnd(0, 24), 1.1);
    say(c, V === TRAIN ? 'Жду поезд!' : V === JET ? 'Жду самолёт!' : 'Жду корабль!');
    while (!(V.state === 'stop' && V.at === from && V.t > 1.2)) { if (!c.bubble && Math.random() < DT * .03) say(c, pick(['Скоро поедем!', 'Ура, путешествие!', 'Где же он?', 'Я взял чемодан!'])); yield; }
    standUp(c);
    if (V === SHIP) yield* walkTo(c, DOCKS[from].x, DOCKS[from].y + 90, 1.4); else yield* walkTo(c, V === TRAIN ? clamp(c.x, V.x - 330, V.x + 330) : V.x - 40, V === TRAIN ? TRACK_Y + 26 : V.y + 30, 1.4);
    c.hidden = true; V.pax.push(c); say(c, 'Поехали!');
    while (!(V.state === 'stop' && V.at === to)) { c.x = V.x; c.y = V.y; yield; }
    V.pax.splice(V.pax.indexOf(c), 1); c.hidden = false;
    const g2 = V.gate(to); c.x = g2[0] + rnd(-V.spread, V.spread); c.y = g2[1] + rnd(0, 20);
    stat('trips'); c.awayT = 0;
    say(c, to === c.homeReg ? pick(['Дома хорошо!', 'Я вернулся!', 'Привет, родной город!']) : to === 'S' ? pick(['Ура, юг!', 'Как тепло!', 'Здравствуй, лето!']) : to === 'M' ? pick(['Ура, горы!', 'Какой лес!', 'Свежий воздух!']) : pick(['Брр, снег!', 'Привет, Север!', 'Какая зима!']));
    yield* wait(1.2);
  } finally {
    standUp(c);
    const i = V.pax.indexOf(c); if (i >= 0) { V.pax.splice(i, 1); c.hidden = false; const g2 = V.gate(regionOf(V.x)); c.x = g2[0]; c.y = g2[1] + 10; }
    c.trip = null;
  }
}
function actRegion(act, tg, c) {
  if (act === ACT.visit && tg && tg.home) return regionOf(tg.home.x);
  if (tg && typeof tg.x === 'number') return regionOf(tg.x);
  const r = act.region; return typeof r === 'function' ? r(c) : (r || null);
}
function* prank(c) {
  const o = nearest(chars.filter(o => o !== c && rg(o) === rg(c) && !o.hidden && !o.inside), c);
  if (o && dist(o.x, o.y, c.x, c.y) < 900) {
    yield* walkTo(c, o.x + (c.x < o.x ? -170 : 170), o.y, 1.3); c.dir = o.x > c.x ? 1 : -1; c.pose = 'work'; yield* wait(.6); c.pose = 'wave';
    snowballs.push({ x0: c.x + c.dir * 20, y0: c.y - 40, x1: o.x, y1: o.y - 30, t: 0, d: .8, target: o, water: rg(c) === 'S' });
    say(c, 'Хи-хи!'); yield* wait(1.3);
  } else { c.pose = 'dance'; say(c, 'Тра-ля-ля! Хи-хи!'); yield* wait(2.5); }
  c.pose = 'stand';
}
function* orderRun(c, act, target, o) {
  try {
    if (o.sulk) { c.note = '😤 упрямится…'; c.pose = 'stand'; yield* wait(o.sulk); c.note = null; say(c, pick(['Ладно уж, иду!', 'Ну хорошо, сделаю!'])); yield* wait(.8); }
    if (o.prank) { c.note = '😜 шалит…'; yield* prank(c); c.note = null; say(c, 'Всё-всё, иду!'); }
    const need = actRegion(act, target, c);
    if (need && need !== rg(c) && act !== ACT.trip) yield* travel(c, need);
    if (act === ACT.goto || act.can(c, target)) yield* act.run(c, target);
    else { say(c, 'Не получается… занято!'); yield* wait(2); }
  } finally { c.note = null; }
}

