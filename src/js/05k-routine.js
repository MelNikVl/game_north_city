// =====================================================================
// how the animals spend their day: a daily routine
// The day is cut into blocks (breakfast, work, lunch, work, friends & games,
// bedtime). Each block makes some kinds of activity more likely; every animal
// also has a favourite job (from its character and what its town has), which
// it does most during work hours. Needs, the AI plan and holidays still win:
// the routine only shifts the odds in chooseActivity().
// =====================================================================
const ACT_KIND = {};
for (const k of ['build', 'farm', 'bake', 'cook', 'lumber', 'fruit', 'repair', 'igloo', 'hut', 'logs', 'mail', 'seller', 'office', 'teacher', 'prepare', 'bridge', 'fish']) ACT_KIND[k] = 'work';
for (const k of ['paint', 'shop', 'buycar', 'flowers', 'trees', 'mushroom', 'berries', 'student', 'vote', 'shells']) ACT_KIND[k] = 'chores';
for (const k of ['visit', 'phone', 'chess']) ACT_KIND[k] = 'social';
for (const k of ['cafe', 'icecream']) ACT_KIND[k] = 'food';
for (const k of ['football', 'volley', 'basket', 'skate', 'sled', 'snowman', 'snowball', 'car', 'plane', 'para', 'swim', 'sunbathe', 'sandcastle', 'hike', 'stars', 'waithall', 'walk']) ACT_KIND[k] = 'play';
for (const k of ['home', 'hotel']) ACT_KIND[k] = 'rest';
// [from hour, to hour, icon, name, multipliers by kind]
const ROUTINE = [
  [6, 9, '🌅', 'завтрак', { food: 2.5, rest: 1.6, work: .8, play: .6, social: .7 }],
  [9, 13, '🛠️', 'работа', { work: 2.4, chores: 1.2, play: .5, social: .6, food: .6 }],
  [13, 14.5, '🍲', 'обед', { food: 3, social: 1.3, work: .7 }],
  [14.5, 18, '🛠️', 'дела', { work: 1.8, chores: 1.5, play: .8 }],
  [18, 21, '🫖', 'друзья и игры', { social: 2.3, play: 2, food: 1.3, work: .4, chores: .7 }],
  [21, 30, '🌙', 'тихий вечер', { social: 1.3, rest: 2, play: .7, work: .3, chores: .4 }],
];
const lateHour = () => { const h = tod().hour; return h >= 20 || h < 6; };
function routineBlock(h = tod().hour) { const x = h < 6 ? h + 24 : h; return ROUTINE.find(b => x >= b[0] && x < b[1]) || ROUTINE[1]; }
// the favourite job: the work this animal likes most among what its town offers
function favJob(c) {
  if (c.job && ACT[c.job]) return ACT[c.job];
  let best = null, bw = 0;
  const taken = {}; for (const o of chars) if (o !== c && o.job && o.homeReg === c.homeReg) taken[o.job] = (taken[o.job] || 0) + 1;
  for (const [k, kind] of Object.entries(ACT_KIND)) {
    if (kind !== 'work' || k === 'prepare' || k === 'bridge') continue; const a = ACT[k]; if (!a || a.auto === false || a.event) continue;
    const r = typeof a.region === 'function' ? null : a.region; if (r && r !== c.homeReg) continue;
    if (a.spec && a.spec.obj && !OBJS.some(o => o.kind === a.spec.obj && o.region === c.homeReg)) continue;
    const w = traitMul(c, a) * (1 + ((c.seed * 7.7 + k.length * 3.1) % 1) * .6) / (1 + (taken[k] || 0) * (k === 'teacher' ? 3 : .7)); if (w > bw) { bw = w; best = k; }
  }
  c.job = best || 'repair'; return ACT[c.job];
}
function routineMul(c, a) {
  const kind = ACT_KIND[a.key]; if (!kind) return 1;
  const b = routineBlock(); let m = b[4][kind] || 1;
  if (kind === 'work') { if (has(c, 'lazy')) m *= .6; if (has(c, 'worker')) m *= 1.4; if (b[4].work > 1.5 && a === favJob(c)) m *= 3; }
  if (kind === 'play' && has(c, 'sporty') && b[4].play >= 1) m *= 1.3;
  return m;
}
// when a block begins: lunch break at 13, the working day ends at 18
const RT = { blk: null };
function routineTick() { for (const R of REGS) { CUR_R = R; routineTick1(R); } CUR_R = viewRegionSafe(); }
function routineTick1(R) {
  const b = routineBlock(); if (RT[R] === b) return; const prev = RT[R]; RT[R] = b; if (!prev || !started) return;
  if (b[3] !== 'обед' && b[3] !== 'друзья и игры') return;
  for (const c of chars) {
    if (rg(c) !== R) continue;
    if (c.hidden || c.sleeping || c.ordered || c.order || c.trip || !c.act || ACT_KIND[c.act.key] !== 'work' || !canInterrupt(c)) continue;
    if (Math.random() < (has(c, 'worker') ? .45 : .8)) {
      interrupt(c); if (b[3] === 'обед') c.lunch = true;
      if (!c.bubble && Math.random() < .5) say(c, b[3] === 'обед' ? pick(['Обед! Пора подкрепиться!', 'Перерыв на обед!', 'Ням, пора кушать!']) : pick(['Рабочий день окончен!', 'Всё, на сегодня хватит!', 'Пойду к друзьям!']));
    }
  }
}
// lunch: the cafe if there is a seat, otherwise home
function lunchAct(c) {
  if (!c.lunch) return null; c.lunch = false;
  if (routineBlock()[3] !== 'обед') return null;
  if (ACT.cafe.can(c)) return ACT.cafe; return rg(c) === c.homeReg ? ACT.home : null;
}

// =====================================================================
// waiting halls at the railway stations and airports: benches under a roof.
// Travellers sit there while they wait, curious ones come to watch the trains
// and planes, and whoever is stuck in a strange town at night sleeps there.
// =====================================================================
const HALLS = [];
for (const R of REGS) {
  HALLS.push({ kind: 'rail', R, x: STN[R].x - 450, y: 1250, veh: TRAIN });
  HALLS.push({ kind: 'air', R, x: { N: 8000, S: 19900, M: 32950 }[R], y: 1360, veh: JET });
}
for (const h of HALLS) {
  h.seats = []; for (let b = 0; b < 3; b++) for (let s = 0; s < 2; s++) h.seats.push({ x: h.x - 120 + b * 120 + (s ? 22 : -22), y: h.y - 6, who: null });
  for (let i = TREES.length - 1; i >= 0; i--) if (Math.abs(TREES[i].x - h.x) < 260 && Math.abs(TREES[i].y - h.y) < 200) TREES.splice(i, 1);   // keep the hall clear
}
const hallFor = (R, kind) => HALLS.find(h => h.R === R && (!kind || h.kind === kind));
const freeSeat = h => h && h.seats.find(s => !s.who);
function* sitAt(c, h, s) { s.who = c; c.seat = s; yield* walkTo(c, s.x, s.y + 4); c.x = s.x; c.y = s.y; c.dir = 1; c.pose = 'sit'; }
function standUp(c) { if (c.seat) { if (c.seat.who === c) c.seat.who = null; c.seat = null; } if (c.pose === 'sit' || c.pose === 'lie') c.pose = 'stand'; }
ACT.waithall = { key: 'waithall', label: '🚉 смотрит на поезда и самолёты', icon: '🚉', short: 'На вокзал', w: .35,
  at: c => { const h = hallFor(rg(c)); return h && [h.x, h.y]; },
  can: c => !isNight() && HALLS.some(h => h.R === rg(c) && freeSeat(h)),
  *run(c) {
    const L = HALLS.filter(h => h.R === rg(c) && freeSeat(h)); if (!L.length) return; const h = pick(L), s = freeSeat(h);
    try {
      yield* sitAt(c, h, s);
      yield* chatter(c, rnd(16, 26), h.kind === 'rail' ? ['Ту-ту!', 'Вот бы прокатиться!', 'Какой длинный поезд!', 'Раз вагон, два вагон…'] : ['Самолёт взлетает!', 'Вот бы полетать!', 'Ж-ж-ж-ж!', 'Высоко летит!'], .07);
    } finally { standUp(c); }
  } };
traitAdd('curious', 'waithall', 3); traitAdd('free', 'waithall', 2);
function traitAdd(t, k, w) { if (TRAITS[t]) TRAITS[t].w[k] = w; }
// a bench to sleep on, when there is no room anywhere
function* sleepOnBench(c) {
  const h = HALLS.filter(q => q.R === rg(c) && freeSeat(q)).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y))[0];
  if (!h) { say(c, 'Нет свободных комнат… Погуляю.'); yield* wait(4); return; }
  const s = freeSeat(h);
  try {
    say(c, 'Посплю на вокзале, на скамейке!', 3); yield* sitAt(c, h, s); c.pose = 'lie'; c.sleeping = true;
    while (isNight()) yield;
    c.sleeping = false; say(c, pick(['Доброе утро!', 'Ох, жёсткая скамейка!'])); yield* wait(1.5);
  } finally { c.sleeping = false; standUp(c); }
}
function drawHall(h) {
  ctx.save(); ctx.translate(h.x, h.y);
  shadow(0, 4, 220, 14);
  for (const x of [-190, 190]) rr(x - 6, -150, 12, 150, 4, '#8a9bb0', INK, 1.5);   // posts
  ctx.beginPath(); ctx.moveTo(-215, -150); ctx.quadraticCurveTo(0, -205, 215, -150); ctx.lineTo(215, -138); ctx.quadraticCurveTo(0, -190, -215, -138); ctx.closePath();
  ctx.fillStyle = h.kind === 'rail' ? '#4d96ff' : '#34c3c9'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  rr(-110, -228, 220, 34, 10, '#fff', INK, 2); text(h.kind === 'rail' ? '🚉 ЗАЛ ОЖИДАНИЯ' : '✈️ ЗАЛ ОЖИДАНИЯ', 0, -211, 16, '#2b5c9a');
  // departures board: when the next train / plane comes
  const V = h.veh, here = V.state === 'stop' && V.at === h.R;
  rr(130, -128, 64, 40, 6, '#2b3a55', INK, 1.5); text(here ? '✔' : '…', 162, -108, 18, here ? '#6bcb77' : '#ffd93d');
  for (let b = 0; b < 3; b++) { const x = -120 + b * 120; rr(x - 50, -28, 100, 10, 4, '#c08a58', INK, 1.5); rr(x - 50, -54, 100, 10, 4, '#d9a06e', INK, 1.5); line(x - 42, -18, x - 42, 0, INK, 2); line(x + 42, -18, x + 42, 0, INK, 2); }
  ctx.restore();
}
