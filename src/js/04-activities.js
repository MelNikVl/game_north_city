// =====================================================================
// activities
// =====================================================================
const ACT = {};
const dayOnly = () => !isNight();
ACT.walk = { label: '🚶 гуляет', icon: '🚶', short: 'Гулять', w: .6, can: () => true, *run(c) {
  yield* walkTo(c, ...spotNear(c));
  if (Math.random() < .45) say(c, Math.random() < .5 ? traitLine(c) : pick(rg(c) === 'S' ? ['Как тепло!', 'Привет!', 'Лето!', 'Красота!', 'Пахнет морем!'] : ['Какой снег!', 'Привет!', 'Хорошо-то как!', 'Ля-ля-ля', 'Красота!']));
  yield* wait(rnd(2, 5));
} };
ACT.goto = { label: '👉 идёт, куда сказали', icon: '👉', short: 'Иди сюда', auto: false, can: () => true, *run(c, p) {
  if (!p) return;
  yield* walkTo(c, p.x, p.y, 1.3);
  say(c, pick(['Я тут!', 'Пришёл!', 'Что дальше?'])); c.pose = 'wave'; yield* wait(1.6); c.pose = 'stand';
  yield* wait(14);
} };
ACT.home = { label: '🏠 отдыхает дома', icon: '🏠', short: 'Домой', w: .5, region: c => c.homeReg, at: c => [c.home.x, c.home.y], can: () => true, *run(c) {
  try {
    yield* walkTo(c, c.home.door.x, c.home.door.y); enterB(c, c.home, ...houseWin(c.home)); say(c, 'Я дома!');
    yield* wait(rnd(12, 20));
  } finally { leaveB(c); }
} };
ACT.sleep = { label: '😴 спит', icon: '😴', short: 'Спать', auto: false, can: () => true, labelFn: c => c.room ? '😴 спит в гостинице' : '😴 спит дома', *run(c) {
  try {
    if (!c.ordered && Math.random() < .5) say(c, pick(['Спокойной ночи!', 'Пора спать…', 'Ааах, зеваю…']));
    const sp = lodgeSpot(c); if (!sp) { yield* sleepOnBench(c); return; }   // no room: a bench in the waiting hall (05k-routine.js)
    yield* goInside(c, sp, isNight() ? 1.6 : 1); c.sleeping = true;
    let t = 0; while (c.ordered && !c.morningOrder ? t < 20 : isNight() || (c.morningOrder && lateHour())) { t += DT; yield; }
    c.sleeping = false; say(c, pick(['Доброе утро!', 'Выспался!', 'Новый день!'])); yield* wait(1.5);
  } finally { c.sleeping = false; leaveLodge(c); }
} };
ACT.shelter = { label: '🏃 прячется от непогоды', icon: '🏃', auto: false, can: () => true, *run(c) {
  try {
    say(c, pick(['Бежим домой!', 'Брр, холодно!', 'Ой, какая погода!', 'Скорее домой!']));
    const sp = lodgeSpot(c) || { b: HOTELS[0], x: HOTELS[0].door.x, y: HOTELS[0].door.y - 30 };
    yield* goInside(c, sp, 1.7);
    while (weather(rg(c)).bad) yield;
    say(c, 'Ура, кончилось!'); yield* wait(1);
  } finally { leaveLodge(c); }
} };

ACT.repair = { label: '🔧 чинит', icon: '🔧', short: 'Чинить', w: 2.5,
  can: (c, f) => f ? (f.state !== 'ok' && !f.who) : FIX.some(f => f.state !== 'ok' && !f.who && regionOf(f.x) === rg(c)),
  at: c => { const f = nearest(FIX.filter(f => f.state !== 'ok' && !f.who && regionOf(f.x) === rg(c)), c); return f && [f.x, f.y]; },
  *run(c, tg) {
    const f = (tg && tg.state !== 'ok' && !tg.who) ? tg : nearest(FIX.filter(f => f.state !== 'ok' && !f.who && regionOf(f.x) === rg(c)), c);
    if (!f) return; f.who = c; c.fixing = f; const K = FIXK[f.kind];
    try {
      let [x, y, d] = f.wpos(); yield* walkTo(c, x, y); c.dir = d; c.hat = K.hat; say(c, K.say); f.state = 'fixing';
      for (let i = f.stage; i < K.stages.length; i++) {
        f.stage = i; const st = K.stages[i]; f.prog = 0;
        if (st.fetch) { yield* walkTo(c, ...f.fetchPos()); c.pose = 'work'; yield* wait(1); [x, y, d] = f.wpos(); c.prop = st.prop; c.pose = 'stand'; yield* walkTo(c, x, y); c.dir = d; }
        c.prop = st.prop; c.pose = 'work'; c.climb = st.climb ? f.climbH : 0;
        if (f.kind === 'toilet' && i === 2) say(c, 'Новая труба!');
        while (f.prog < 1) { f.prog += DT / st.d; yield; }
        c.climb = 0;
      }
      f.state = 'ok'; f.stage = 0; f.prog = 0; f.shine = 3; c.pose = 'wave'; c.prop = null; town.fixed++; stat('fix'); postcard(c, 'fix'); stat(K.stat);
      say(c, K.done); yield* wait(2.2);
    } finally { f.who = null; c.fixing = null; c.climb = 0; if (f.state === 'fixing') f.state = 'broken'; c.prop = null; c.hat = null; c.pose = 'stand'; }
  } };

function iglooSite() {
  const s = igloos.find(g => g.state === 'site' && g.spots.includes(null)); if (s) return s;
  if (igloos.some(g => g.state === 'site' || g.state === 'melting')) return null;
  const e = igloos.find(g => g.state === 'empty'); if (e) { e.state = 'site'; e.blocks = 0; e.pile = 0; return e; }
  const old = igloos.filter(g => g.state === 'built').sort((a, b) => a.builtAt - b.builtAt)[0];
  if (old) { old.state = 'melting'; old.fade = 1; }
  return null;
}
function blockPos(k) {
  let r = 0; while (k >= IG_ROWS[r]) { k -= IG_ROWS[r]; r++; }
  const n = IG_ROWS[r], w = 78 * Math.sqrt(1 - Math.pow((r + .5) / 6.3, 2)), bw = 2 * w / n;
  return { r, x: -w + k * bw, w: bw, y: -(r + 1) * 11.5 };
}
ACT.igloo = { label: '🧊 строит снежный дом', icon: '🧊', short: 'Строить иглу', w: 1.6,
  can: (c, s) => s ? (s.state === 'site' && s.spots.includes(null)) : !!iglooSite(),
  at: () => { const s = igloos.find(g => g.state === 'site'); return s && [s.x, s.y]; },
  *run(c, tg) {
    const s = (tg && tg.state === 'site' && tg.spots.includes(null)) ? tg : iglooSite(); if (!s) return;
    const k = s.spots.indexOf(null); s.spots[k] = c;
    try {
      c.hat = 'hardhat';
      let t = 0; const dur = c.ordered ? 60 : rnd(25, 40);
      while (s.state === 'site' && t < dur) {
        const carriers = s.spots.filter(w => w && w !== s.cutter).length;
        if (s.pile > 0 && (s.cutter !== c || carriers === 0 || s.pile >= 4)) {
          yield* walkTo(c, s.x + 120, s.y + 30); c.pose = 'work'; yield* wait(.5);
          if (s.pile <= 0) continue;
          s.pile--; c.prop = 'block';
          const bp = blockPos(Math.min(s.blocks, IG_N - 1)), side = bp.x + bp.w / 2 < 0 ? -1 : 1;
          yield* walkTo(c, s.x + side * 100, s.y + 14); c.dir = -side; c.pose = 'wave'; yield* wait(.6);
          if (s.blocks < IG_N) { s.blocks++; s.pop = T; }
          c.prop = null; c.pose = 'stand';
          if (!c.bubble && Math.random() < .3) say(c, pick(['Ещё блок!', 'Ровненько!', 'Тяжёлый!', 'Сюда!']));
          if (s.blocks >= IG_N && s.state === 'site') { s.state = 'built'; s.builtAt = T; s.flag = pick(SCARF); town.built++; stat('igloo'); postcard(c, 'igloo'); news('🧊 Новый снежный дом построен! Ура строителям!'); }
          t += 3;
        } else if (!s.cutter || s.cutter === c) {
          s.cutter = c; yield* walkTo(c, s.x + 185, s.y + 55); c.dir = -1; c.prop = 'saw'; c.pose = 'work';
          yield* wait(2.4); s.pile = Math.min(5, s.pile + 1); c.prop = null; t += 2.4;
        } else { c.pose = 'stand'; yield* wait(.7); t += .7; }
        t += DT;
      }
      if (s.state === 'built') { c.pose = 'wave'; say(c, 'Ура! Дом готов!'); yield* wait(2.5); }
    } finally { s.spots[k] = null; if (s.cutter === c) s.cutter = null; c.prop = null; c.hat = null; c.pose = 'stand'; }
  } };

function hutSite(R) {
  const H2 = huts.filter(g => g.region === R); if (!H2.length) return null;
  const s = H2.find(g => g.state === 'site' && g.spots.includes(null)); if (s) return s;
  if (H2.some(g => g.state === 'site')) return null;
  const e = H2.find(g => g.state === 'empty') || H2.slice().sort((a, b) => a.builtAt - b.builtAt)[0];
  e.state = 'site'; e.sticks = 0; e.branches = 0; return e;
}
ACT.hut = { label: '🌲 строит шалаш', icon: '🛖', short: 'Строить хижину', w: 1.1, labelFn: c => rg(c) === 'S' ? '🛖 строит хижину' : '🌲 строит шалаш',
  can: (c, s) => s ? (s.state === 'site' && s.spots && s.spots.includes(null)) : !!hutSite(rg(c)),
  at: c => { const s = huts.find(g => g.state === 'site' && g.region === rg(c)); return s && [s.x, s.y]; },
  *run(c, tg) {
    const s = (tg && tg.state === 'site' && tg.spots && tg.spots.includes(null)) ? tg : hutSite(rg(c)); if (!s) return;
    const k = s.spots.indexOf(null); s.spots[k] = c;
    try {
      let t = 0; const dur = c.ordered ? 60 : rnd(25, 40);
      while (s.state === 'site' && t < dur) {
        const needSticks = s.sticks < HUT_N;
        if (needSticks) { yield* walkTo(c, s.x - 190 + rnd(-20, 20), s.y + 50); c.pose = 'work'; yield* wait(1.2); c.prop = 'stick'; }
        else { yield* walkTo(c, s.x + 200, s.y - 10); c.dir = 1; c.pose = 'work'; c.prop = 'saw'; yield* wait(1.5); c.prop = 'branch'; }
        yield* walkTo(c, s.x + (k === 1 ? 75 : -75), s.y + 10 + k * 8); c.dir = k === 1 ? -1 : 1; c.pose = 'wave'; yield* wait(.5);
        if (needSticks && s.sticks < HUT_N) s.sticks++; else if (!needSticks && s.branches < HUT_B) s.branches++;
        c.prop = null; c.pose = 'stand';
        if (!c.bubble && Math.random() < .3) say(c, pick(s.style === 'spruce' ? ['Палочка сюда!', 'Ещё веточку!', 'Крепко!', 'Красиво!'] : s.style === 'palm' ? ['Пальмовый лист!', 'Будет тенёк!', 'Красота!'] : ['Бамбук!', 'Крепкий бамбук!', 'Ровненько!']));
        if (s.sticks >= HUT_N && s.branches >= HUT_B && s.state === 'site') { s.state = 'built'; s.builtAt = T; stat('hut'); postcard(c, 'hut'); news(s.style === 'spruce' ? '🌲 В лесу построили шалаш!' : s.style === 'palm' ? '🛖 На пляже построили хижину из пальмовых листьев!' : '🎋 Построили бамбуковую хижину!'); }
        t += 4;
      }
      if (s.state === 'built') { c.pose = 'wave'; say(c, 'Шалаш готов!'); yield* wait(2.5); }
    } finally { s.spots[k] = null; c.prop = null; c.pose = 'stand'; }
  } };

function carPath(car) { const hx = car.home.x; if (car.region === 'M') return [[hx, ROAD_M], [30400, ROAD_M], [37800, ROAD_M], [hx, ROAD_M], [hx, car.home.y]]; if (car.region === 'S') return [[hx, ROAD_S], [24800, ROAD_S], [14400, ROAD_S], [hx, ROAD_S], [hx, car.home.y]]; return [[hx, ROAD1], ...CAR_LOOP, [hx, ROAD1], [hx, car.home.y]]; }
function* drive(car, c, tx, ty) {
  let v = 40;
  while (true) {
    const dx = tx - car.x, dy = ty - car.y, d = Math.hypot(dx, dy);
    if (d < 3) break;
    v = Math.min(v + 140 * DT, 300); const sp = Math.min(d, v * DT);
    car.x += dx / d * sp; car.y += dy / d * sp; car.wheel += sp / 11;
    if (Math.abs(dx) > 2) car.dir = Math.sign(dx);
    c.x = car.x; c.y = car.y; yield;
  }
  car.x = tx; car.y = ty;
}
const carsIn = c => cars.filter(k => !k.res && k.fix.state === 'ok' && k.region === rg(c));
ACT.car = { label: '🚗 едет на машине', icon: '🚗', short: 'Машина', w: .9, interruptible: false, at: c => rg(c) === 'N' ? [700, 2575] : rg(c) === 'S' ? [14800, 3640] : [37000, 3115], can: c => carsIn(c).length > 0, *run(c, tg) {
  const car = (tg && !tg.res && tg.fix.state === 'ok') ? tg : nearest(carsIn(c), c); if (!car) return; car.res = c;
  try {
    yield* walkTo(c, car.x - 20, car.y - 6); c.hidden = true; car.rider = c; say(c, 'Би-би!'); yield* wait(.6);
    for (const [x, y] of carPath(car)) { yield* drive(car, c, x, y); if (!c.bubble && Math.random() < .3) say(c, pick(['Вжжж!', 'Поворот!', 'Красота!', 'Би-бип!'])); }
    car.dir = 1; yield* wait(.4);
  } finally { car.rider = null; car.res = null; c.hidden = false; c.x = car.x + 55; c.y = car.y + 12; car.dir = 1; c.pose = 'stand'; }
} };
function* fly(o, c, tx, ty, speed) {
  while (true) {
    const dx = tx - o.x, dy = ty - o.y, d = Math.hypot(dx, dy), sp = speed * DT;
    if (d <= sp) { o.x = tx; o.y = ty; break; }
    o.x += dx / d * sp; o.y += dy / d * sp + (o.air ? Math.sin(T * 2) * WX.wind * .6 : 0);
    o.ang += (Math.atan2(dy, Math.abs(dx)) - o.ang) * Math.min(1, DT * 3); o.prop += DT * 40;
    if (c) { c.x = o.x; c.y = o.y; }
    yield;
  }
}
ACT.plane = { label: '✈️ летит на самолёте', icon: '✈️', short: 'Самолёт', w: .9, interruptible: false, at: () => [7000, 1095], can: () => !plane.res && !weather().bad && PLANEFIX.state === 'ok', *run(c) {
  plane.res = c;
  try {
    yield* walkTo(c, plane.x - 30, plane.y + 14); c.hidden = true; plane.rider = c; say(c, 'Пристегнулся!');
    for (let t = 0; t < 1.5; t += DT) { plane.prop += DT * 30; c.x = plane.x; c.y = plane.y; yield; }
    yield* fly(plane, c, 7700, 1095, 220);
    plane.air = true; say(c, 'Взлетаем!');
    yield* fly(plane, c, 8900, 450, 300);
    plane.dir = -1; plane.ang = 0;
    yield* fly(plane, c, 4500, 230, 340); say(c, pick(['Ух, как высоко!', 'Всех вижу!', 'Ура, летим!']));
    yield* fly(plane, c, 300, 300, 340);
    plane.dir = 1; plane.ang = 0;
    yield* fly(plane, c, 5900, 420, 340);
    yield* fly(plane, c, 6950, 1095, 260);
    plane.air = false; plane.ang = 0;
    yield* fly(plane, c, 7900, 1095, 150);
    plane.dir = -1; yield* fly(plane, c, 7000, 1095, 120); plane.dir = 1; plane.ang = 0;
    say(c, 'Прилетели!');
  } finally {
    plane.rider = null; plane.res = null; plane.air = false; plane.x = 7000; plane.y = 1095; plane.dir = 1; plane.ang = 0;
    c.hidden = false; c.x = 6960; c.y = 1125; c.pose = 'stand';
  }
} };
ACT.para = { label: '🪂 прыгает с парашютом', icon: '🪂', short: 'Парашют', w: .8, interruptible: false, at: c => rg(c) === 'N' ? [8600, 1100] : [20300, 1150], can: c => rg(c) !== 'M' && !dropPlane.res && !weather(rg(c)).bad, *run(c) {   // the mountains have no drop plane
  dropPlane.res = true; const R = rg(c);
  try {
    if (R === 'N') yield* walkTo(c, 8650, 1110); else yield* walkTo(c, 20350, 1150); c.hidden = true; yield* wait(1.5);
    const dx = R === 'N' ? rnd(3900, 5100) : rnd(16600, 19800), ly = R === 'N' ? rnd(1300, 1450) : rnd(2360, 2640);
    dropPlane.on = true; dropPlane.x = R === 'N' ? 12200 : 22200; dropPlane.end = R === 'N' ? -300 : 13600; dropPlane.y = 220;
    while (dropPlane.x > dx) { c.x = dropPlane.x; c.y = dropPlane.y; yield; }
    c.hidden = false; c.pose = 'para'; c.chute = 0; c.x = dx; c.y = dropPlane.y + 40; c.dir = -1; say(c, 'Прыгаю!');
    let ox = 0;
    while (c.y < ly) {
      c.chute = Math.min(1, c.chute + DT * 1.4);
      c.y += (c.chute < 1 ? 160 : 70) * DT; ox += WIND * 30 * DT * c.chute; c.x = dx + ox + Math.sin(T * 1.1) * 24 * c.chute;
      if (c.chute >= 1 && !c.bubble && Math.random() < DT * .1) say(c, pick(['Как красиво!', 'Лечу-у!', 'Вижу школу!', 'Ветер несёт!']));
      yield;
    }
    c.pose = 'wave'; c.chute = 0; say(c, 'Приземлился!'); yield* wait(2.5);
  } finally { dropPlane.res = false; c.hidden = false; c.chute = 0; c.pose = 'stand'; }
} };
ACT.office = { label: '💼 работает в офисе', icon: '💼', short: 'Офис', w: 1, at: c => { const B = inR(OFFICES, rg(c)); return [B.x, B.y]; }, can: c => dayOnly() && freeIdx(inR(OFFICES, rg(c)).slots) >= 0, *run(c) {
  const B = inR(OFFICES, rg(c)), s = B.slots[freeIdx(B.slots)]; s.who = c;
  try {
    yield* walkTo(c, B.door.x, B.door.y); enterB(c, B, B.x + s.x, B.y + s.y); c.slot = s; c.pose = 'sit'; c.dir = 1;
    yield* chatter(c, rnd(20, 32), ['Тук-тук-тук', 'Отчёт готов!', 'Ещё письмо…', 'Совещание!', 'Кофе бы…', 'Считаю рыбу'], .05);
  } finally { s.who = null; leaveB(c); c.pose = 'stand'; }
} };
ACT.student = { label: '🎒 учится в школе', icon: '🎒', short: 'В школу', w: 1.2, at: c => { const B = inR(SCHOOLS, rg(c)); return [B.x, B.y]; }, can: c => dayOnly() && freeIdx(inR(SCHOOLS, rg(c)).slots) >= 0, *run(c) {
  const B = inR(SCHOOLS, rg(c)), s = B.slots[freeIdx(B.slots)]; s.who = c;
  try {
    yield* walkTo(c, B.door.x, B.door.y); enterB(c, B, B.x + s.x, B.y + s.y); c.slot = s; c.pose = 'sit'; c.dir = -1; c.prop = 'book';
    yield* chatter(c, rnd(22, 32), ['Я знаю!', 'Четыре!', 'Можно выйти?', 'Интересно!', 'А почему?'], .05);
    if (B.teacher.who) { const g = Math.random() < (has(c, 'smart') ? .9 : .7) ? 5 : 4; c.grade = { v: g, t: 4 }; say(B.teacher.who, g === 5 ? `${c.name}, молодец! Пятёрка!` : `${c.name}, четвёрка! Хорошо!`, 3); if (g === 5) stat('fives'); yield* wait(2.5); }
  } finally { s.who = null; leaveB(c); c.pose = 'stand'; c.prop = null; }
  if (c.grade && c.grade.v === 5) { c.prop = 'icecream'; say(c, 'За пятёрку дали мороженое! Ура!', 3); yield* walkTo(c, ...spotNear(c)); yield* wait(4); c.prop = null; }
} };
ACT.teacher = { label: '📚 преподаёт в школе', icon: '📚', short: 'Учитель', w: 1.1, at: c => { const B = inR(SCHOOLS, rg(c)); return [B.x, B.y]; }, can: c => dayOnly() && !inR(SCHOOLS, rg(c)).teacher.who, *run(c) {
  const B = inR(SCHOOLS, rg(c)), s = B.teacher; s.who = c;
  try {
    yield* walkTo(c, B.door.x, B.door.y); enterB(c, B, B.x + s.x, B.y + s.y); c.slot = s; c.pose = 'stand'; c.dir = 1; c.prop = 'pointer';
    say(c, 'Здравствуйте, дети!');
    yield* chatter(c, rnd(24, 34), ['2 + 2 = 4', 'Молодцы!', 'Слушаем внимательно', 'Кто знает?', 'Отлично!', 'Пишем букву А'], .07);
  } finally { s.who = null; leaveB(c); c.pose = 'stand'; c.prop = null; }
} };
function liftPos(u) { return [lerp(LIFT.x0, LIFT.x1, u), lerp(LIFT.y0 - 150, LIFT.y1 - 150, u)]; }
ACT.sled = { label: '🛷 катается с горки', icon: '🛷', short: 'Горка', w: 1.3, at: () => [LIFT.x0, LIFT.y0], can: () => true, *run(c) {
  try {
    c.prop = 'sled'; yield* walkTo(c, LIFT.x0 + 30, LIFT.y0 + 10);
    const laps = 1 + Math.floor(rnd(0, 2.2));
    for (let l = 0; l < laps; l++) {
      c.pose = 'ride'; c.dir = -1; let u = 0; say(c, 'На подъёмник!');
      while (u < 1) { u += DT / 13; const [x, y] = liftPos(u); c.x = x; c.y = y + 74; c.liftY = y; yield; }
      c.pose = 'stand'; c.x = LIFT.x1 - 20; c.y = hillY(c.x) + 10; yield* wait(.8);
      c.dir = 1; c.pose = 'sled'; say(c, pick(['Поехали!', 'Уиии!', 'Ура-а!', 'Держитесь!']));
      let v = 40;
      while (c.x < 2700) {
        const slope = (hillY(c.x + 2) - hillY(c.x)) / 2;
        v = Math.min(520, v + slope * 300 * DT - (c.x > 2250 ? 520 * DT : 0));
        if (c.x > 2250 && v < 20) break;
        v = Math.max(v, 20); c.x += v * DT; c.y = hillY(c.x) + 10; yield;
      }
      c.pose = 'stand'; yield* wait(.8);
      if (l < laps - 1) yield* walkTo(c, LIFT.x0 + 30, LIFT.y0 + 10);
    }
  } finally { c.prop = null; c.pose = 'stand'; }
} };
ACT.phone = { label: '📞 звонит по телефону', icon: '📞', short: 'Позвонить', w: .7, can: () => true, *run(c) {
  const BO = inR(BOOTHS, rg(c)), useBooth = !BO.who && dist(c.x, c.y, BO.x, BO.y) < 2500 && Math.random() < .6; if (useBooth) BO.who = c;
  try {
    if (useBooth) { yield* walkTo(c, BO.x + 42, BO.y + 4); c.dir = -1; } else yield* walkTo(c, ...spotNear(c));
    c.prop = 'phone';
    const friend = pick(chars.filter(o => o !== c)).name; c.dir = c.dir || 1;
    for (const l of ['Алло!', pick([`Привет, ${friend}!`, 'Мама, привет!', 'Бабушка, привет!']), 'Ага… ага…', 'Ха-ха!', 'Ну пока!']) { say(c, l, 2.2); yield* wait(rnd(2.8, 4)); }
  } finally { if (useBooth) BO.who = null; c.prop = null; }
} };
ACT.vote = { label: '🗳️ голосует', icon: '🗳️', short: 'Голосовать', w: .7, at: c => { const V = inR(VOTES, rg(c)); return [V.booth.x, V.booth.y]; }, can: c => !inR(VOTES, rg(c)).who && dayOnly(), *run(c) {
  const VOTE = inR(VOTES, rg(c)); VOTE.who = c;
  try {
    yield* walkTo(c, VOTE.booth.x, VOTE.booth.y + 4); c.inBooth = true; yield* wait(3.5); c.inBooth = false;
    c.prop = 'ballot'; yield* walkTo(c, VOTE.box.x - 34, VOTE.box.y + 4); c.dir = 1; yield* wait(.9);
    c.prop = null; VOTE.flash = 1; VOTE.count++; say(c, 'Я проголосовал!'); c.pose = 'wave'; yield* wait(2.2);
  } finally { VOTE.who = null; c.inBooth = false; c.prop = null; c.pose = 'stand'; }
} };
const holesIn = c => HOLES.filter(h => !h.who && regionOf(h.x) === rg(c));
ACT.fish = { label: '🎣 рыбачит', icon: '🎣', short: 'Рыбалка', w: 1.4, at: c => { const h = nearest(holesIn(c), c); return h && [h.x, h.y]; },
  can: (c, h) => h ? !h.who : holesIn(c).length > 0, *run(c, tg) {
  const h = (tg && !tg.who) ? tg : nearest(holesIn(c), c); if (!h) return; h.who = c;
  try {
    if (c.sp === 'seal' && !h.pier) {
      yield* walkTo(c, h.x - 44, h.y + 4); c.dir = 1;
      const n = 2 + Math.floor(rnd(0, 2));
      for (let k = 0; k < n; k++) {
        say(c, 'Ныряю!'); yield* wait(.8); c.hidden = true; h.splash = 1; yield* wait(rnd(2.5, 4));
        c.hidden = false; h.splash = 1; c.prop = 'fish'; town.fish++; addRes(rg(c), 'fish'); stat('fish'); postcard(c, 'fish'); say(c, pick(['Поймал!', 'Рыбка!', 'Вот это да!'])); c.pose = 'wave'; yield* wait(2);
        c.prop = null; c.pose = 'stand';
      }
    } else {
      yield* walkTo(c, h.x - 48, h.y - 2); c.dir = 1; c.pose = 'sit'; c.prop = 'rod'; c.bucket = 1;
      let t = 0, next = rnd(4, 8); const dur = c.ordered ? 30 : rnd(20, 32);
      while (t < dur) {
        t += DT; next -= DT;
        if (next <= 0) { next = rnd(5, 9); h.jump = 1; town.fish++; addRes(rg(c), 'fish'); stat('fish'); postcard(c, 'fish'); c.bucket++; say(c, pick(['Поймал!', 'Ого, какая!', 'Клюёт!', 'Рыбка!', 'Ещё одна!'])); }
        yield;
      }
    }
  } finally { h.who = null; c.prop = null; c.hidden = false; c.pose = 'stand'; c.bucket = 0; }
} };
function rinkP(a) { return [RINK.x + RINK.rx * Math.sin(a), RINK.y + RINK.ry * Math.sin(2 * a) * .95]; }
ACT.skate = { label: '⛸️ катается на коньках', icon: '⛸️', short: 'Коньки', w: 1.2, at: () => [RINK.x, RINK.y], can: () => chars.filter(o => o.skate).length < 7, *run(c) {
  try {
    let a = rnd(0, 6.28); yield* walkTo(c, ...rinkP(a)); c.skate = true; c.pose = 'skate';
    let t = 0; const dur = c.ordered ? 35 : rnd(20, 32), sp = rnd(.22, .32) * (Math.random() < .5 ? 1 : -1);
    while (t < dur) {
      t += DT; const [x0] = rinkP(a); a += sp * DT; const [x1, y1] = rinkP(a); c.x = x1; c.y = y1; c.dir = x1 > x0 ? 1 : -1;
      if (Math.random() < DT * .05) { c.pose = 'spin'; say(c, 'Вжух!'); for (let s = 0; s < 1.3; s += DT) { c.dir = Math.sin(s * 25) > 0 ? 1 : -1; yield; } c.pose = 'skate'; }
      else if (Math.random() < DT * .02) { c.pose = 'fall'; say(c, 'Ой!'); yield* wait(1.4); c.pose = 'skate'; say(c, 'Я в порядке!'); }
      yield;
    }
  } finally { c.skate = false; c.pose = 'stand'; }
} };
ACT.snowman = { label: '☃️ лепит снеговика', icon: '☃️', short: 'Снеговик', w: 1, at: () => [4400, 4300], can: () => WX.rain < .3, *run(c) {
  let sm = null;
  try {
    let x, y, tries = 0;
    do { x = rnd(SNOWZONE[0], SNOWZONE[2]); y = rnd(SNOWZONE[1], SNOWZONE[3]); } while (tries++ < 30 && snowmen.some(s => dist(s.x, s.y, x, y) < 160));
    yield* walkTo(c, x - 60, y + 6);
    if (snowmen.length >= 12) { const i = snowmen.findIndex(s => !s.builder); if (i >= 0) snowmen.splice(i, 1); }
    sm = { x, y, stage: 0, scarf: c.scarf, melt: 1, by: c.name, builder: c }; snowmen.push(sm);
    const lines = ['Катаю ком!', 'Большой ком!', 'Теперь голова!', 'Морковка-нос!'];
    for (let st = 0; st < 3; st++) {
      say(c, lines[st]); let a = 0;
      while (sm.stage < st + 1) {
        sm.stage = Math.min(st + 1, sm.stage + DT / 4); a += DT * 1.6;
        c.x = x + Math.cos(a) * 62; c.y = y + 8 + Math.sin(a) * 18; c.dir = -Math.sin(a) > 0 ? 1 : -1; c.pose = 'walk'; c.anim += DT; yield;
      }
    }
    sm.stage = 3; stat('snowman'); postcard(c, 'snowman'); c.x = x - 62; c.y = y + 8; c.dir = 1; c.pose = 'wave'; say(c, lines[3]); yield* wait(2.5);
  } finally { if (sm) { sm.builder = null; if (sm.stage < 1) { const i = snowmen.indexOf(sm); if (i >= 0) snowmen.splice(i, 1); } } c.pose = 'stand'; }
} };
const snowballs = [];
ACT.snowball = { label: '❄️ играет в снежки', icon: '❄️', short: 'Снежки', w: 1.1, at: () => [FIELD.x, FIELD.y], can: () => true, *run(c) {
  const fp = () => [FIELD.x + rnd(-FIELD.rx, FIELD.rx) * .9, FIELD.y + rnd(-FIELD.ry, FIELD.ry) * .8];
  try {
    c.sb = true; yield* walkTo(c, ...fp());
    let t = 0; const dur = c.ordered ? 30 : rnd(22, 32);
    while (t < dur) {
      const foes = chars.filter(o => o !== c && o.sb && !o.hidden && dist(o.x, o.y, FIELD.x, FIELD.y) < 700);
      if (!foes.length) { if (!c.bubble) say(c, pick(['Кто в снежки?', 'Ау! Поиграем?', 'Леплю снежок…'])); c.pose = 'work'; yield* wait(1.5); t += 1.5; continue; }
      const f = pick(foes); c.dir = f.x > c.x ? 1 : -1; c.pose = 'work'; yield* wait(.8);
      c.pose = 'wave'; snowballs.push({ x0: c.x + c.dir * 20, y0: c.y - 40, x1: f.x, y1: f.y - 30, t: 0, d: .9, target: f });
      if (!c.bubble && Math.random() < .4) say(c, pick(['Лови!', 'Получай!', 'Ха-ха!']));
      yield* wait(.4); c.pose = 'stand';
      yield* walkTo(c, ...fp(), 1.2); t += 3;
    }
  } finally { c.sb = false; c.pose = 'stand'; }
} };
ACT.cafe = { label: '☕ в кафе', icon: '☕', short: 'Кафе', w: 1, at: c => { const B = inR(CAFES, rg(c)); return [B.x, B.y]; }, can: c => inR(CAFES, rg(c)).seats.some(s => !s.who), *run(c) {
  const B = inR(CAFES, rg(c)), s = B.seats[freeIdx(B.seats)]; s.who = c;
  try {
    yield* walkTo(c, s.x, s.y); c.dir = s.dir; c.pose = 'sit';
    if (town.fish > 0 && Math.random() < .55) { town.fish--; c.prop = 'fish'; say(c, pick(['Ням-ням, рыбка!', 'Вкусная рыбка!'])); }
    else if (rg(c) === 'S') { c.prop = 'mug'; say(c, pick(['Кокосовый коктейль!', 'Фруктовый сок!'])); }
    else { c.prop = 'mug'; say(c, pick(['Горячее какао!', 'Ммм, какао!'])); }
    yield* chatter(c, rnd(15, 24), ['Вкусно!', 'Тепло…', 'Ещё чашечку!', 'Как дела?'], .05);
  } finally { s.who = null; c.prop = null; c.pose = 'stand'; }
} };

// ---------- trips & visiting ----------
ACT.trip = { label: '🧳 едет в гости в другой город', icon: '🧳', short: 'Поехать', w: .4, interruptible: false,
  can: (c, tg) => { const to = tg && tg.region; if (to === c.homeReg || (!to && rg(c) !== c.homeReg)) return true; return REGS.some(R => R !== rg(c) && (!to || R === to) && (R === c.homeReg || (lodgeRooms(R).some(r => !r.who) && visitors(R) < 12))); },
  *run(c, tg) {
    let to = tg && tg.region;
    if (!to && rg(c) !== c.homeReg) to = c.homeReg;
    if (to === rg(c)) return;
    let friend = null;
    if (to !== c.homeReg) {
      const cand = chars.filter(o => o !== c && o.homeReg !== rg(c) && (!to || o.homeReg === to) && rg(o) === o.homeReg && !o.trip);
      friend = pick(cand); if (!to) to = friend ? friend.homeReg : pick(REGS.filter(R => R !== rg(c)));
      say(c, friend ? `Поеду в гости к ${friend.name}!` : `Поеду ${REG[to].to}!`, 3);
    } else say(c, 'Пора домой!');
    yield* travel(c, to);
    if (c.makeUpWith && rg(c.makeUpWith) === rg(c) && !c.makeUpWith.trip) { const o = c.makeUpWith; c.dir = o.x > c.x ? 1 : -1; yield* walkTo(c, o.x - 60 * c.dir, o.y + 4); makeUp(c, o); yield* wait(2); }
    if (friend && rg(c) === to && rg(friend) === to && ACT.visit.can(c, friend)) yield* ACT.visit.run(c, friend);
    else if (rg(c) !== c.homeReg) { c.pose = 'wave'; yield* wait(1.5); }
  } };
ACT.hotel = { label: '🏨 отдыхает в гостинице', icon: '🏨', short: 'В гостиницу', w: .5, can: c => rg(c) !== c.homeReg && !!lodgeSpot(c), *run(c) {
  const sp = lodgeSpot(c); if (!sp) return;
  try { yield* goInside(c, sp); say(c, pick(['Какой номер!', 'Отдохну немножко', 'Уютно!', 'Вид из окна — красота!'])); yield* wait(rnd(12, 20)); } finally { leaveLodge(c); }
} };
function friendsFor(c) { const R = rg(c); return chars.filter(o => o !== c && o.homeReg === R && !o.home.guest && !o.ordered && !o.order && !o.trip && rg(o) === R && !o.sleeping); }
ACT.visit = { label: '🫖 идёт в гости', icon: '🫖', short: 'В гости на чай', w: .9, can: (c, f) => f ? (f !== c && !f.home.guest && !f.sleeping) : friendsFor(c).length > 0,
  at: c => { const f = friendsFor(c)[0]; return f && [f.home.x, f.home.y]; },
  *run(c, tg) {
    const L = friendsFor(c), f = (tg && tg !== c && !tg.home.guest) ? tg : pickFriend(c, L); if (!f) return;
    const h = f.home; h.guest = c; c.goingTo = f;
    try {
      if (c.prop !== 'flowers' && (has(c, 'kind') || has(c, 'pretty')) && Math.random() < .5) yield* buyAt(c, shopOf('flowers', rg(c)));
      if (f.inside !== h && isFree(f) && canInterrupt(f)) { interrupt(f); f.invite = { act: ACT.host, target: c }; }
      yield* walkTo(c, h.door.x + 34, h.door.y + 16); c.dir = -1; say(c, 'Тук-тук!'); yield* wait(1.2);
      let t = 0; while (f.inside !== h && t < 25) { t += DT; if (t > 7 && !c.bubble && Math.random() < DT * .3) say(c, 'Ау! Ты дома?'); yield; }
      if (f.inside !== h) { say(c, 'Никого нет дома…'); yield* wait(2); return; }
      say(f, pick(['Заходи!', 'Привет! Проходи!', 'Ура, гости!']));
      if (c.prop === 'flowers') { say(c, 'Это тебе! 💐', 2.2); yield* wait(1.8); say(f, 'Ой, спасибо!'); }
      if (c.giftLabel) { say(c, `Это тебе: ${c.giftLabel}!`, 3); yield* wait(2.4); say(f, pick(['Ой, как здорово! Спасибо!', 'Это как раз то, что мне хотелось!', 'Ура! Какой подарок!'])); befriend(c, f, .15); c.giftLabel = null; }
      const [wx, wy] = houseWin(h); enterB(c, h, wx + 10, wy); c.prop = 'cup'; c.goingTo = null; c.visitTo = f;
      brainMeet(c, f);   // the AI may write their talk (05g-brain.js)
      yield* chatter(c, rnd(18, 26), ['Вкусный чай!', 'С вареньем!', 'Как дела?', 'Ещё чашечку?', 'Расскажи новости!'], .06);
      stat('tea'); befriend(c, f, .12); makeUp(c, f); say(c, 'Спасибо за чай!');
      if (f.inside === h && Math.random() < .75) { leaveB(c); c.prop = null; yield* visitExtra(c, f, h); }
    } finally { if (h.guest === c) h.guest = null; h.out = null; c.visitTo = null; c.goingTo = null; c.climb = 0; if (c.inside === h) leaveB(c); c.prop = null; }
  } };
ACT.host = { label: '🫖 принимает гостей', icon: '🫖', auto: false, can: () => true, *run(c, guest) {
  try {
    say(c, 'Ой, ко мне гости!');
    yield* walkTo(c, c.home.door.x, c.home.door.y, 1.4); enterB(c, c.home, ...houseWin(c.home)); c.prop = 'cup';
    let t = 0; while (c.home.guest === guest && t < 60 + (c.home.out ? 120 : 0)) { t += DT; if (c.home.out) { if (c.inside) leaveB(c); yield; continue; } if (!c.bubble && Math.random() < DT * .05) say(c, pick(['Угощайся!', 'Вот пряники!', 'Хорошо, что зашёл!'])); yield; }
  } finally { c.prop = null; c.climb = 0; c.pose = 'stand'; c.home.out = null; leaveB(c); }
} };
// ---------- shops & post ----------
function* buyAt(c, s) {
  yield* walkTo(c, s.door.x, s.door.y); c.shopAt = s;
  const slot = s.slots.find(q => !q.who);
  try {
    if (slot) { slot.who = c; enterB(c, s, s.x + slot.x, s.y + slot.y); c.dir = -1; }
    say(c, pick(s.type === 'flowers' ? ['Букет, пожалуйста!', 'Какие красивые!', 'Мне тюльпаны!'] : s.type === 'grocery' ? ['Молоко и хлеб, пожалуйста!', 'Рыбку и сыр!', 'Конфеток!', 'Морковку!'] : ['Хочу вот эту!']));
    yield* wait(rnd(3, 4.5));
    if (s.seller.who) say(s.seller.who, pick(['Пожалуйста!', 'Приходите ещё!', 'Спасибо за покупку!']));
    yield* wait(1.4);
  } finally { if (slot && slot.who === c) slot.who = null; c.shopAt = null; leaveB(c); }
  c.prop = s.item; stat('shop');
}
ACT.shop = { label: '🛒 ходит по магазинам', icon: '🛒', short: 'В магазин', w: .9, at: c => { const s = shopOf('grocery', rg(c)); return [s.x, s.y]; }, can: () => dayOnly(),
  labelFn: c => c.shopAt ? `${c.shopAt.icon} в магазине «${c.shopAt.name}»` : '🛒 идёт в магазин',
  *run(c) {
    const s = shopOf((has(c, 'pretty') || has(c, 'kind')) && Math.random() < .6 ? 'flowers' : Math.random() < .7 ? 'grocery' : 'flowers', rg(c));
    yield* buyAt(c, s);
    if (c.prop === 'flowers' && Math.random() < .7 && ACT.visit.can(c)) { yield* ACT.visit.run(c); return; }
    if (c.prop === 'bag' && rg(c) === c.homeReg) {
      say(c, pick(['Несу домой покупки!', 'Всё купил!'])); yield* walkTo(c, c.home.door.x, c.home.door.y);
      try { enterB(c, c.home, ...houseWin(c.home)); c.prop = null; yield* wait(rnd(5, 9)); } finally { leaveB(c); }
    }
    c.prop = null;
  } };
ACT.seller = { label: '🧾 работает продавцом', icon: '🧾', short: 'Продавец', w: .8, at: c => { const s = shopOf('post', rg(c)); return [s.x, s.y]; },
  can: (c, s) => s ? !s.seller.who : (dayOnly() && SHOPS.some(s => !s.seller.who && s.region === rg(c))),
  labelFn: c => c.slotShop ? `🧾 работает: ${c.slotShop.name}` : '🧾 идёт на работу',
  *run(c, tg) {
    const s = (tg && tg.seller && !tg.seller.who) ? tg : pick(SHOPS.filter(s => !s.seller.who && s.region === rg(c))); if (!s) return; s.seller.who = c; c.slotShop = s;
    try {
      yield* walkTo(c, s.door.x, s.door.y); enterB(c, s, s.x + s.seller.x, s.y + s.seller.y); c.dir = 1; if (s.type === 'post') c.hat = 'post';
      yield* chatter(c, rnd(25, 38), s.type === 'post' ? ['Почта работает!', 'Ваша посылка!', 'Марки, конверты!'] : s.type === 'autos' ? ['Новые машины!', 'Жёлтая — самая быстрая!', 'Би-бип!'] : s.type === 'flowers' ? ['Розы, тюльпаны!', 'Свежие букеты!'] : ['Свежий хлеб!', 'Рыбка, молочко!', 'Подходите!'], .05);
    } finally { if (s.seller.who === c) s.seller.who = null; c.slotShop = null; c.hat = null; leaveB(c); }
  } };
const CAR_COLORS = ['#ffd93d', '#b983ff', '#ff8fab', '#34c3c9', '#ffb347', '#a0c95a', '#f07acb'];
const DISPLAY = ['#ffd93d', '#b983ff'];
const carsMax = R => cars.filter(k => k.region === R).length >= (R === 'N' ? 6 : 5);
ACT.buycar = { label: '🚘 покупает машину', icon: '🚘', short: 'Купить машину', w: .3, at: c => { const s = shopOf('autos', rg(c)); return [s.x, s.y]; }, can: c => !carsMax(rg(c)) && dayOnly(), *run(c) {
  const s = shopOf('autos', rg(c)), R = rg(c); yield* walkTo(c, s.door.x, s.door.y);
  const slot = s.slots.find(q => !q.who); c.shopAt = s;
  try {
    if (slot) { slot.who = c; enterB(c, s, s.x + slot.x, s.y + slot.y); c.dir = 1; }
    say(c, 'Хочу вот эту машину!'); yield* wait(3);
    say(s.seller.who || c, s.seller.who ? 'Отличный выбор! Вот ключи!' : 'Беру! Вот денежки!'); yield* wait(2);
  } finally { if (slot && slot.who === c) slot.who = null; c.shopAt = null; leaveB(c); }
  if (carsMax(R)) return;
  const col = DISPLAY.shift(); DISPLAY.push(pick(CAR_COLORS.filter(k => !DISPLAY.includes(k) && k !== col)));
  const car = addCar(col, R); stat('buycar'); stat('shop');
  news(`🚘 У ${c.name} новая машина! Она ждёт на парковке.`); c.prop = 'keys'; say(c, 'Ура! Моя машина!');
  yield* ACT.car.run(c, car);
} };
ACT.mail = { label: '✉️ разносит письма', icon: '✉️', short: 'Почтальон', w: 1.2, at: c => { const s = shopOf('post', rg(c)); return [s.x, s.y]; },
  can: c => town.mail > 0 && !chars.some(o => o.act === ACT.mail && rg(o) === rg(c)),
  *run(c) {
    const P = shopOf('post', rg(c));
    try {
      c.hat = 'post'; yield* walkTo(c, P.door.x, P.door.y); c.pose = 'work'; say(c, 'Беру письма!'); yield* wait(1.5);
      const n = Math.min(4, town.mail); town.mail -= n; c.prop = 'mailbag'; c.letters = n; c.pose = 'stand';
      const targets = shuffle(houses.filter(h => h.region === rg(c) && !h.mail)).slice(0, n);
      let cur = { x: c.x, y: c.y };
      while (targets.length) {
        const h = nearest(targets, cur); targets.splice(targets.indexOf(h), 1);
        yield* walkTo(c, h.x - 140, h.y + 24); c.dir = 1; c.pose = 'work'; yield* wait(.9);
        h.mail = true; c.letters--; stat('mail'); c.pose = 'stand';
        if (!c.bubble) say(c, pick([`Письмо для ${h.owner.name}!`, 'Вам письмо!', 'Почта пришла!']));
        cur = h;
      }
      say(c, 'Все письма доставлены!'); c.pose = 'wave'; yield* wait(1.8);
    } finally { if (c.letters) { town.mail += c.letters; c.letters = 0; } c.prop = null; c.hat = null; c.pose = 'stand'; }
  } };
// ---------- gardening, forest & beach ----------
const bedFree = R => BEDS.filter(b => b.region === R && b.f.length < b.n && !b.who);
ACT.flowers = { label: '🌷 сажает цветы', icon: '🌷', short: 'Сажать цветы', w: .8, can: (c, b) => b ? (b.f.length < b.n && !b.who) : bedFree(rg(c)).length > 0,
  at: c => { const b = nearest(bedFree(rg(c)), c); return b && [b.x, b.y]; },
  *run(c, tg) {
    const b = (tg && tg.f && tg.f.length < tg.n && !tg.who) ? tg : nearest(bedFree(rg(c)), c); if (!b) return; b.who = c;
    try {
      c.prop = 'sapling';
      for (let k = 0; k < 3 && b.f.length < b.n; k++) {
        const slots = []; for (let i = 0; i < b.n; i++) { const dx = -b.w / 2 + i * b.w / (b.n - 1); if (!b.f.some(f => Math.abs(f.dx - dx) < 2)) slots.push(dx); }
        if (!slots.length) break;
        const dx = pick(slots); yield* walkTo(c, b.x + dx - 28, b.y + 18); c.dir = 1;
        c.prop = 'shovel'; c.pose = 'work'; yield* wait(1.4);
        b.f.push({ dx, col: pick(['#ff6b6b', '#ffd93d', '#ff8fab', '#b983ff', '#4d96ff', '#ffb347', '#ffffff']), kind: Math.floor(rnd(0, 3)), g: .1, life: rnd(150, 300) }); stat('flowers');
        c.prop = 'can'; yield* wait(1.4); c.pose = 'stand';
        if (!c.bubble && Math.random() < .5) say(c, pick(['Расти, цветочек!', 'Полью водичкой!', 'Красота!']));
      }
      say(c, 'Какая красивая клумба!'); c.pose = 'wave'; c.prop = null; yield* wait(1.5);
    } finally { b.who = null; c.prop = null; c.pose = 'stand'; }
  } };
const PLANT_Z = { M: [[30300, 1300, 34400, 1600], [30300, 3480, 37800, 3650], [34250, 1900, 34750, 2600]], N: [[5960, 1720, 6380, 2360], [2560, 1300, 2950, 2150], [6600, 2780, 7700, 3380], [150, 2900, 1000, 4100]], S: [[14400, 3600, 21600, 4150], [14400, 1760, 21600, 2200]] };
const plantedN = R => (R === 'S' ? PALMS : TREES).filter(t => t.planted && regionOf(t.x) === R).length;
function plantSpot(R) {
  for (let i = 0; i < 30; i++) {
    const z = pick(PLANT_Z[R]), x = rnd(z[0], z[2]), y = rnd(z[1], z[3]);
    if (R === 'S' ? palmOk(x, y) : ((R === 'N' ? treeOk(x, y) : treeOkM(x, y)) && !TREES.some(t => dist(x, y, t.x, t.y) < 115))) return [x, y];
  }
  return null;
}
ACT.trees = { label: '🌲 сажает деревья', icon: '🌱', short: 'Сажать деревья', w: .6, can: c => plantedN(rg(c)) < 30, at: c => rg(c) === 'N' ? [6150, 2000] : rg(c) === 'S' ? [17000, 3800] : [32000, 1450],
  labelFn: c => rg(c) === 'S' ? '🌴 сажает пальмы' : rg(c) === 'M' ? '🌳 сажает деревья' : '🌲 сажает ёлочки',
  *run(c) {
    const R = rg(c);
    try {
      for (let n = 0; n < 2; n++) {
        const p = plantSpot(R); if (!p) break;
        c.prop = 'sapling'; yield* walkTo(c, p[0] - 44, p[1] + 10); c.dir = 1;
        c.prop = 'shovel'; c.pose = 'work'; yield* wait(2);
        (R === 'S' ? PALMS : TREES).push({ x: p[0], y: p[1], s: rnd(.85, 1.2), ph: rnd(0, 6), g: .15, planted: true, leaf: R === 'M' && Math.random() < .5, col: pick(['#6bbf5a', '#7fcf6a', '#e8a04a']) }); stat('trees');
        c.prop = 'can'; yield* wait(2); c.pose = 'stand';
        say(c, R === 'N' ? pick(['Расти, ёлочка!', 'Будет лес!']) : pick(['Расти, пальмочка!', 'Будут кокосы!']));
      }
    } finally { c.prop = null; c.pose = 'stand'; }
  } };
function* collect(c, L, key, lines, done) {
  const got = []; c.prop = 'basket'; c.basket = 0;
  try {
    for (let k = 0; k < 5; k++) {
      const m = nearest(L.filter(m => m.on && !m.res), c); if (!m || dist(m.x, m.y, c.x, c.y) > 2600) break;
      m.res = c; got.push(m);
      yield* walkTo(c, m.x - 26, m.y + 4); c.dir = 1; c.pose = 'work'; yield* wait(.9);
      if (m.on) { m.on = false; m.t = rnd(70, 140); c.basket++; stat(key); if (key === 'mush') town.mush++; if (GATHER_RES[key]) addRes(rg(c), GATHER_RES[key]); if (!c.bubble && Math.random() < .5) say(c, pick(lines)); }
      m.res = null; c.pose = 'stand';
    }
    if (c.basket) { say(c, done); c.pose = 'wave'; yield* wait(1.8); }
  } finally { for (const m of got) if (m.res === c) m.res = null; c.prop = null; c.basket = 0; c.pose = 'stand'; }
}
const mushIn = c => MUSH.filter(m => regionOf(m.x) === rg(c));
ACT.mushroom = { label: '🍄 собирает грибы', icon: '🍄', short: 'По грибы', w: .9, region: c => rg(c) === 'S' ? 'N' : rg(c), can: c => mushIn(c).filter(m => m.on && !m.res).length >= 2,
  at: c => { const m = nearest(mushIn(c).filter(m => m.on), c); return m && [m.x, m.y]; },
  *run(c) { yield* collect(c, mushIn(c), 'mush', ['Грибочек!', 'Ещё один!', 'Какой большой!', 'Ау-у!'], 'Полная корзинка грибов!'); } };
ACT.berries = { label: '🫐 собирает ягоды', icon: '🫐', short: 'По ягоды', w: 1, region: 'M', can: () => BERRIES.filter(m => m.on && !m.res).length >= 2,
  at: c => { const m = nearest(BERRIES.filter(m => m.on), c); return m && [m.x, m.y]; },
  *run(c) { c.basketKind = 'berry'; try { yield* collect(c, BERRIES, 'berries', ['Ягодка!', 'Малинка!', 'Черничка!', 'Сладкая!'], 'Полная корзинка ягод!'); } finally { c.basketKind = null; } } };
ACT.shells = { label: '🐚 собирает ракушки', icon: '🐚', short: 'Ракушки', w: .8, region: 'S', can: () => SHELLS.filter(m => m.on && !m.res).length >= 2,
  at: c => { const m = nearest(SHELLS.filter(m => m.on), c); return m && [m.x, m.y]; },
  *run(c) { yield* collect(c, SHELLS, 'shells', ['Ракушка!', 'Какая красивая!', 'Розовая!', 'Шумит море!'], 'Целая коллекция!'); } };
// ---------- wooden houses ----------
function logSite(R) {
  const s = LOGHOUSES.find(g => g.region === R && g.state === 'site' && g.spots.includes(null)); if (s) return s;
  if (LOGHOUSES.some(g => g.region === R && g.state === 'site')) return null;
  const e = LOGHOUSES.find(g => g.region === R && g.state === 'empty'); if (e) { e.state = 'site'; e.logs = 0; e.boards = 0; return e; }
  return null;
}
ACT.logs = { label: '🪵 строит деревянный дом', icon: '🪵', short: 'Строить дом', w: 1.3, can: (c, s) => s ? (s.state === 'site' && s.spots.includes(null)) : !!logSite(rg(c)),
  at: c => { const s = LOGHOUSES.find(g => g.region === rg(c) && g.state === 'site'); return s && [s.x, s.y]; },
  *run(c, tg) {
    const s = (tg && tg.state === 'site' && tg.spots && tg.spots.includes(null)) ? tg : logSite(rg(c)); if (!s) return;
    const k = s.spots.indexOf(null); s.spots[k] = c; const P = s.pile;
    try {
      c.hat = 'hardhat'; let t = 0; const dur = c.ordered ? 60 : rnd(28, 40);
      while (s.state === 'site' && t < dur) {
        const needLogs = s.logs < LOG_N;
        yield* walkTo(c, P.x + rnd(-40, 40), P.y + 34); c.dir = 1; c.prop = 'saw'; c.pose = 'work'; yield* wait(needLogs ? 1.6 : 1.2);
        c.prop = needLogs ? 'log' : 'plank'; c.pose = 'stand';
        yield* walkTo(c, s.x + (k - 1) * 80, s.y + 26); c.dir = k === 0 ? 1 : -1; c.pose = 'wave'; yield* wait(.5); c.prop = 'hammer'; c.pose = 'work'; yield* wait(1.1);
        if (s.state === 'site') { if (needLogs && s.logs < LOG_N) { s.logs++; s.pop = T; } else if (!needLogs && s.boards < BOARD_N) { s.boards++; s.pop = T; } }
        c.prop = null; c.pose = 'stand';
        if (!c.bubble && Math.random() < .3) say(c, pick(['Бревно сюда!', 'Тук-тук молотком!', 'Ровненько!', 'Крепкий будет дом!']));
        if (s.logs >= LOG_N && s.boards >= BOARD_N && s.state === 'site') { s.state = 'built'; s.builtAt = T; stat('logbuilt'); news('🪵 Построили новый деревянный дом! Ура строителям!'); }
        t += 5;
      }
      if (s.state === 'built') { c.pose = 'wave'; say(c, 'Ура! Новый дом!'); yield* wait(2.5); }
    } finally { s.spots[k] = null; c.prop = null; c.hat = null; c.pose = 'stand'; }
  } };
// ---------- games ----------
const chessTables = R => CHESS.filter(t => regionOf(t.x) === R);
function chessReset(tb) { tb.pieces = []; for (let x = 0; x < 8; x++) tb.pieces.push({ x, y: 6, w: 1 }, { x, y: 1, w: 0 }); tb.pieces.push({ x: 4, y: 7, w: 1, k: 1 }, { x: 4, y: 0, w: 0, k: 1 }); tb.turn = 1; tb.mvT = 1; tb.mv = null; }
function chessMove(tb) {
  const mine = tb.pieces.filter(p => p.w === tb.turn), dy = tb.turn ? -1 : 1;
  for (let tries = 0; tries < 12 && mine.length; tries++) {
    const p = pick(mine), nx = clamp(p.x + (Math.random() < .3 ? (Math.random() < .5 ? -1 : 1) : 0), 0, 7), ny = p.y + (p.k ? (Math.random() < .5 ? dy : -dy) : dy);
    if (ny < 0 || ny > 7) continue;
    const hit = tb.pieces.find(q => q.x === nx && q.y === ny); if (hit && (hit.w === p.w || hit.k)) continue;
    if (hit) tb.pieces.splice(tb.pieces.indexOf(hit), 1);
    tb.mv = { p, fx: p.x, fy: p.y }; p.x = nx; p.y = ny; tb.mvT = 0; break;
  }
  tb.turn ^= 1;
}
ACT.chess = { label: '♟️ играет в шахматы', icon: '♟️', short: 'Шахматы', w: .8, can: c => chessTables(rg(c)).some(t => !t.a || !t.b),
  at: c => { const t = chessTables(rg(c))[0]; return t && [t.x, t.y]; },
  *run(c, tg) {
    const L = chessTables(rg(c)), tb = (tg && tg.pieces && (!tg.a || !tg.b)) ? tg : (L.find(t => t.a && !t.b) || L.find(t => !t.a && !t.b) || L.find(t => !t.a || !t.b)); if (!tb) return;
    const side = !tb.a ? 'a' : 'b'; tb[side] = c;
    const other = () => tb[side === 'a' ? 'b' : 'a'];
    try {
      yield* walkTo(c, tb.x + (side === 'a' ? -54 : 54), tb.y + 4); c.dir = side === 'a' ? 1 : -1; c.pose = 'sit';
      if (!other()) { say(c, 'Кто сыграет со мной в шахматы?'); invite(ACT.chess, tb, rg(c), [c], 1, ['smart', 'shy']); }
      let t = 0; while (!(other() && other().pose === 'sit' && dist(other().x, other().y, tb.x, tb.y) < 80) && t < 20) { t += DT; yield; }
      if (!other() || other().pose !== 'sit') { say(c, 'Никто не пришёл… Ну ладно.'); yield* wait(2.5); return; }
      if (tb.game) { while (tb.game && other()) yield; yield* wait(1.2); return; }
      tb.game = true; chessReset(tb); say(c, 'Начинаем!');
      const dur = rnd(22, 34); let tt = 0, mv = 1;
      while (tt < dur && other() && other().pose === 'sit') {
        tt += DT; mv -= DT;
        if (mv <= 0) { mv = 1.8; chessMove(tb); const w = tb.turn ? other() : c; if (w && !w.bubble && Math.random() < .25) say(w, pick(['Хожу пешкой!', 'Шах!', 'Хм-м…', 'Ваш ход!', 'Вот так!'])); }
        yield;
      }
      const o = other();
      if (o) {
        const sm = x => has(x, 'smart') ? 2.2 : 1, win = Math.random() < sm(c) / (sm(c) + sm(o)) ? c : o, lose = win === c ? o : c;
        say(win, 'Мат! Я выиграл!', 3); say(lose, pick(['Молодец! Ещё партию?', 'Ничего, в следующий раз!']), 3); tb.winner = win; stat('chess');
        yield* wait(2.8); tb.winner = null;
      }
      tb.game = false;
    } finally { if (tb[side] === c) tb[side] = null; if (!tb.a || !tb.b) tb.game = false; c.pose = 'stand'; }
  } };
ACT.volley = { label: '🏐 играет в волейбол', icon: '🏐', short: 'Волейбол', w: .9, can: c => { const K = courtOf(rg(c)); return !!K && K.sides[0].length + K.sides[1].length < 4; },
  at: c => { const K = courtOf(rg(c)); return K && [K.x, K.y]; },
  *run(c, tg) {
    const K = (tg && tg.sides) ? tg : courtOf(rg(c)); if (!K) return;
    const sd = K.sides[0].length <= K.sides[1].length ? 0 : 1; K.sides[sd].push(c); c.vside = sd;
    try {
      if (K.sides[0].length + K.sides[1].length < 4) invite(ACT.volley, K, rg(c), [c], 4 - K.sides[0].length - K.sides[1].length, ['sporty', 'cheerful']);
      const spot = () => { const k = Math.max(0, K.sides[sd].indexOf(c)); return [K.x + (sd ? 1 : -1) * K.w * (.2 + .2 * k), K.y + (k ? 45 : -30)]; };
      yield* walkTo(c, ...spot(), 1.2);
      if (K.sides[0].length + K.sides[1].length >= 3 && (K.watchers || 0) < 2) invite(ACT.watch, K, rg(c), [...K.sides[0], ...K.sides[1]], 2, ['cheerful', 'kind']);
      let t = 0; const dur = c.ordered ? 45 : rnd(30, 45);
      while (t < dur) {
        t += DT; const [tx, ty] = spot(), b = K.ball;
        const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
        if (d > 3) { const s = Math.min(d, c.speed * DT); c.x += dx / d * s; c.y += dy / d * s; c.pose = 'walk'; }
        else c.pose = (b && b.to === c && b.t > .8 && !b.miss) || (b && b.from === c && b.t < .15) ? 'wave' : 'stand';
        c.dir = sd ? -1 : 1; yield;
      }
    } finally { const L = K.sides[sd], i = L.indexOf(c); if (i >= 0) L.splice(i, 1); c.vside = null; c.pose = 'stand'; if (K.ball && (K.ball.to === c || K.ball.from === c)) { K.ball = null; K.wait = 1.5; } }
  } };
function vLaunch(K, from) {
  const other = K.sides[1 - from.vside], to = other.length ? pick(other) : from, solo = to === from;
  K.ball = { from, to, x0: from.x, y0: from.y - from.spec.h - 8, t: 0, d: solo ? .9 : rnd(1.2, 1.6), miss: !solo && Math.random() < .17, h: solo ? 90 : 220, mx: rnd(-70, 70) };
  if (!from.bubble && Math.random() < .2) say(from, pick(['Пас!', 'Лови!', 'Подача!', 'Оп!']));
}
function vBallPos(b) {
  const p = b.t, tx = b.miss ? b.to.x + b.mx : b.to.x, ty = b.miss ? b.to.y + 10 : b.to.y - b.to.spec.h - 8;
  return [lerp(b.x0, tx, p), lerp(b.y0, ty, p) - Math.sin(p * Math.PI) * b.h, lerp(b.y0 + b.from.spec.h + 8, b.to.y + 6, p)];
}
function updateCourt(K) {
  if (!K.sides[0].length && !K.sides[1].length) { K.ball = null; K.idle += DT; if (K.idle > 15) K.score = [0, 0]; return; }
  K.idle = 0;
  const ready = [...K.sides[0], ...K.sides[1]].every(p => p.pose !== 'walk');
  if (!K.ball) { K.wait -= DT; if (K.wait > 0 || !ready) return; const sd = K.sides[K.serve].length ? K.serve : 1 - K.serve; const f = pick(K.sides[sd]); if (f) vLaunch(K, f); return; }
  const b = K.ball; b.t += DT / b.d;
  if (b.t >= 1) {
    if (b.miss) {
      const sc = b.from.vside; K.ball = null; K.wait = 1.8; if (sc == null) return;
      K.score[sc]++; stat('volley'); K.serve = sc;
      if (!b.to.bubble) say(b.to, pick(['Ой, не поймал!', 'Эх!', 'Упустил!'])); if (!b.from.bubble) say(b.from, pick(['Очко!', 'Есть!', 'Ура!']));
      return;
    }
    vLaunch(K, b.to);
  }
}
// ---------- summer town ----------
function* swimTo(c, x, y) { while (true) { const dx = x - c.x, dy = y - c.y, d = Math.hypot(dx, dy), sp = c.speed * .55 * DT; if (d <= sp) { c.x = x; c.y = y; return; } c.x += dx / d * sp; c.y += dy / d * sp; if (Math.abs(dx) > 1) c.dir = dx > 0 ? 1 : -1; c.pose = 'swim'; yield; } }
ACT.swim = { label: '🏊 купается в море', icon: '🏊', short: 'Купаться', w: 1.4, region: 'S', at: () => [17000, 4500], can: () => !isNight(), *run(c) {
  try {
    const x0 = clamp(c.x + rnd(-600, 600), SWIM[0], SWIM[2]);
    yield* walkTo(c, x0, SEA_S + 50); say(c, pick(['Плюх!', 'Водичка тёплая!', 'Ура, море!']));
    c.pose = 'swim'; stat('swim');
    let t = 0; const dur = c.ordered ? 30 : rnd(18, 28);
    while (t < dur) {
      yield* swimTo(c, clamp(c.x + rnd(-350, 350), SWIM[0], SWIM[2]), rnd(SWIM[1], SWIM[3])); t += 3;
      if (!c.bubble && Math.random() < .35) say(c, pick(['Буль-буль!', 'Я плыву!', 'Смотрите, дельфин!', 'Как здорово!', 'На Севере так не искупаешься!']));
      yield* wait(rnd(.5, 1.5)); t += 1;
    }
    yield* swimTo(c, c.x, SEA_S + 50); c.pose = 'stand'; say(c, 'Хорошо искупался!'); yield* wait(1);
  } finally { c.pose = 'stand'; if (c.y > SEA_S + 30) c.y = SEA_S - 10; }
} };
ACT.sunbathe = { label: '😎 загорает на пляже', icon: '😎', short: 'Загорать', w: 1.1, region: 'S', at: () => [15800, 3880], can: () => SUNBEDS.some(s => !s.who) && !isNight(), *run(c, tg) {
  const s = tg && SUNBEDS.includes(tg) && !tg.who ? tg : pick(SUNBEDS.filter(s => !s.who)); if (!s) return; s.who = c;
  try {
    yield* walkTo(c, s.x + 44, s.y + 8); c.x = s.x; c.y = s.y; c.pose = 'lie'; c.hat = 'shades'; c.dir = 1;
    say(c, pick(['Загораю!', 'Ах, солнышко!', 'Как хорошо…']));
    yield* chatter(c, rnd(18, 28), ['Ммм, тепло…', 'Солнышко!', 'Хр-р… ой, задремал', 'Красота!'], .04);
  } finally { s.who = null; c.pose = 'stand'; c.hat = null; c.y = s.y + 16; }
} };
ACT.sandcastle = { label: '🏰 строит замок из песка', icon: '🏰', short: 'Замок из песка', w: 1, region: 'S', at: () => [18300, 3900], can: () => true, *run(c) {
  let sm = null;
  try {
    let x, y, tries = 0;
    do { x = rnd(SANDZONE[0], SANDZONE[2]); y = rnd(SANDZONE[1], SANDZONE[3]); } while (tries++ < 30 && castles.some(s => dist(s.x, s.y, x, y) < 150));
    c.prop = 'bucketS'; yield* walkTo(c, x - 58, y + 6); c.dir = 1;
    if (castles.length >= 10) { const i = castles.findIndex(s => !s.builder); if (i >= 0) castles.splice(i, 1); }
    sm = { x, y, stage: 0, flag: c.scarf, by: c.name, builder: c }; castles.push(sm); c.pose = 'work';
    for (let st = 0; st < 3; st++) { say(c, ['Насыпаю песок!', 'Строю башенку!', 'Ещё одна башня!'][st]); while (sm.stage < st + 1) { sm.stage = Math.min(st + 1, sm.stage + DT / 4); yield; } }
    sm.stage = 3; c.prop = null; c.pose = 'wave'; say(c, 'Мой замок готов!'); stat('sand'); postcard(c, 'castle'); yield* wait(2.5);
  } finally { if (sm) { sm.builder = null; if (sm.stage < 1) { const i = castles.indexOf(sm); if (i >= 0) castles.splice(i, 1); } } c.prop = null; c.pose = 'stand'; }
} };
ACT.icecream = { label: '🍦 ест мороженое', icon: '🍦', short: 'Мороженое', w: 1, region: 'S', at: () => [KIOSK.x, KIOSK.y], can: () => true, *run(c) {
  try {
    yield* walkTo(c, KIOSK.x + rnd(-50, 50), KIOSK.y + 46); c.dir = 1;
    say(c, pick(['Мне клубничное!', 'Шоколадное, пожалуйста!', 'Два шарика!', 'Фисташковое!'])); yield* wait(2.5);
    c.prop = 'icecream'; say(c, 'Ммм, вкусно!'); yield* walkTo(c, ...spotNear(c));
    yield* chatter(c, rnd(6, 10), ['Ням!', 'Холодненькое!', 'Вкуснятина!'], .1);
  } finally { c.prop = null; }
} };
// ---------- getting ready for a holiday ----------
ACT.prepare = { label: '🎀 готовит праздник', icon: '🎀', short: 'Готовить праздник', w: 2.5, region: () => ev.prep ? ev.prep.region : null, at: () => [SUPPLY.x, SUPPLY.y], can: c => !!ev.prep && ev.prep.n < ev.prep.need && rg(c) === ev.prep.region,
  labelFn: () => ev.prep ? `🎀 готовит праздник: ${EVENTS[ev.prep.type].ru}` : '🎀 готовит праздник',
  *run(c) {
    const P = ev.prep; if (!P) return;
    const item = P.type === 'newyear' ? 'ornament' : P.type === 'fest' ? 'ribbon' : 'bench';
    try {
      for (let k = 0; k < 4 && ev.prep === P && P.n < P.need; k++) {
        yield* walkTo(c, SUPPLY.x + rnd(-30, 30), SUPPLY.y + 34); c.pose = 'work'; yield* wait(1);
        c.prop = item; c.pose = 'stand';
        const a = rnd(0, 6.28); yield* walkTo(c, FEST.x + Math.cos(a) * 150, FEST.y + 40 + Math.sin(a) * 50);
        c.dir = FEST.x > c.x ? 1 : -1; c.pose = 'work'; yield* wait(1.3);
        if (ev.prep === P) { P.n++; c.prop = null; if (!c.bubble && Math.random() < .5) say(c, pick(P.type === 'newyear' ? ['Шарик на ёлку!', 'Гирлянда!', 'Как красиво!'] : P.type === 'fest' ? ['Ленточка!', 'Весело будет!'] : ['Ставлю скамейку!', 'Будет кино!'])); }
        c.pose = 'stand';
      }
    } finally { c.prop = null; c.pose = 'stand'; }
  } };
// ---------- football in two towns (at least 4 players), spectators ----------
const STAD_S = { x: 23250, y: 3940, rx: 360, ry: 140, beach: true, ball: { x: 23250, y: 3940, vx: 0, vy: 0, z: 0, vz: 0, last: null }, score: [0, 0], team: [[], []], idle: 0, goalFx: 0, watchers: 0 };
STAD_S.goals = [STAD_S.x - STAD_S.rx + 14, STAD_S.x + STAD_S.rx - 14];
STAD.watchers = 0;
const STADS = [STAD, STAD_S], stadOf = R => STADS.find(S => regionOf(S.x) === R);
const teamSize = S => S.team[0].length + S.team[1].length;
ACT.football = { label: '⚽ играет в футбол', icon: '⚽', short: 'Футбол', w: 1, region: c => rg(c) === 'M' ? 'N' : rg(c),
  at: c => { const S = stadOf(rg(c)) || STAD; return [S.x, S.y]; },
  can: c => { const S = stadOf(rg(c)); return !!S && !(S === STAD && ev.type === 'sports') && teamSize(S) < 6; },
  *run(c) {
    const S = stadOf(rg(c)); if (!S) return;
    const tm = S.team[0].length <= S.team[1].length ? 0 : 1; S.team[tm].push(c); c.team = tm; c.hat = 'band'; c.jersey = tm ? '#4d96ff' : '#ff6b6b';
    try {
      if (teamSize(S) < 4) invite(ACT.football, S, rg(c), [c], 4 - teamSize(S), ['sporty', 'cheerful', 'naughty']);
      const home = S.x + (tm ? 1 : -1) * S.rx * .45;
      yield* walkTo(c, home, S.y + S.ry + 30, 1.2);
      let w = 0;
      while (teamSize(S) < 4 && w < 25) { w += DT; c.pose = 'stand'; if (!c.bubble && Math.random() < DT * .12) say(c, pick(['Ждём игроков!', 'Кто ещё в футбол?', 'Нужно хотя бы четверо!'])); yield; }
      if (teamSize(S) < 4) { say(c, 'Не набралась команда… В другой раз!'); yield* wait(2); return; }
      if (S.team[0][0] === c && S.watchers < 3) invite(ACT.watch, S, rg(c), [...S.team[0], ...S.team[1]], 3 - S.watchers, ['cheerful', 'kind', 'lazy']);
      yield* walkTo(c, home, S.y + rnd(-60, 60), 1.2);
      say(c, pick(['Играем!', 'Я за ' + (tm ? 'синих' : 'красных') + '!', 'Пас мне!']));
      let t = 0; const dur = c.ordered ? 50 : rnd(40, 55); const B = S.ball;
      while (t < dur && !(S === STAD && ev.type === 'sports') && teamSize(S) >= 2) {
        t += DT;
        const mates = S.team[tm], chaser = nearest(mates, B) === c, k = mates.indexOf(c);
        let tx, ty, mul = 1.1;
        if (chaser) { tx = B.x - (tm ? -1 : 1) * 16; ty = B.y; mul = 1.35; }
        else { tx = lerp(home, B.x, .5) + (tm ? 1 : -1) * 50; ty = S.y + (k - 1) * 70 + (B.y - S.y) * .4; }
        tx = clamp(tx, S.x - S.rx + 10, S.x + S.rx - 10); ty = clamp(ty, S.y - S.ry + 10, S.y + S.ry - 6);
        const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
        if (d > 4) { const sp = Math.min(d, c.speed * mul * DT); c.x += dx / d * sp; c.y += dy / d * sp; c.pose = 'walk'; if (Math.abs(dx) > 2) c.dir = dx > 0 ? 1 : -1; } else c.pose = 'stand';
        if (chaser && dist(B.x, B.y, c.x, c.y) < 26 && Math.hypot(B.vx, B.vy) < 240) {
          const gx = S.goals[tm ? 0 : 1], gy = S.y + rnd(-45, 45), a = Math.atan2(gy - B.y, gx - B.x) + rnd(-.4, .4), pow = rnd(260, 420) * (has(c, 'sporty') ? 1.15 : 1);
          B.vx = Math.cos(a) * pow; B.vy = Math.sin(a) * pow; B.vz = rnd(0, 170); B.last = c; c.dir = gx > c.x ? 1 : -1;
          if (!c.bubble && Math.random() < .25) say(c, pick(['Бью!', 'Пас!', 'Удар!', 'Оп!']));
        }
        yield;
      }
    } finally { const L = S.team[tm], i = L.indexOf(c); if (i >= 0) L.splice(i, 1); c.team = null; c.hat = null; c.jersey = null; c.pose = 'stand'; }
  } };
function updateBall() { for (const S of STADS) updateBallS(S); }
function updateBallS(S) {
  const B = S.ball, n = teamSize(S);
  B.x += B.vx * DT; B.y += B.vy * DT; const f = Math.pow(.42, DT); B.vx *= f; B.vy *= f;
  B.vz -= 700 * DT; B.z = Math.max(0, B.z + B.vz * DT); if (B.z === 0) B.vz = B.vz < -60 ? -B.vz * .4 : 0;
  const inGoal = Math.abs(B.y - S.y) < 48;
  if (B.x < S.x - S.rx + 12) { if (inGoal && n) goal(S, 1); else { B.x = S.x - S.rx + 12; B.vx = Math.abs(B.vx) * .6; } }
  if (B.x > S.x + S.rx - 12) { if (inGoal && n) goal(S, 0); else { B.x = S.x + S.rx - 12; B.vx = -Math.abs(B.vx) * .6; } }
  if (B.y < S.y - S.ry + 8) { B.y = S.y - S.ry + 8; B.vy = Math.abs(B.vy) * .6; }
  if (B.y > S.y + S.ry - 4) { B.y = S.y + S.ry - 4; B.vy = -Math.abs(B.vy) * .6; }
  if (!n) { S.idle += DT; if (S.idle > 15) S.score = [0, 0]; } else S.idle = 0;
  if (S.goalFx > 0) S.goalFx -= DT;
}
function goal(S, tm) {
  const B = S.ball; S.score[tm]++; S.goalFx = 2.5; stat('goals');
  if (B.last) say(B.last, B.last.team === tm ? 'ГОЛ!!! Ура!' : 'Ой, в свои ворота!', 2.5);
  for (const p of S.team[tm]) if (p !== B.last && !p.bubble) say(p, 'Ура-а!');
  B.x = S.x; B.y = S.y; B.vx = B.vy = 0; B.z = 0; B.vz = 300;
}
function sideSpot(S) { return S.rx ? [S.x + rnd(-S.rx, S.rx), S.y + S.ry + 70 + rnd(0, 50)] : [S.x + rnd(-S.w / 2, S.w / 2), S.y + S.d / 2 + 60 + rnd(0, 50)]; }
ACT.watch = { label: '📣 болеет за команду', icon: '📣', auto: false, can: () => true, *run(c, S) {
  if (!S) return; S.watchers = (S.watchers || 0) + 1; let seat = null;
  const active = () => S.team ? teamSize(S) >= 2 : (S.sides[0].length + S.sides[1].length >= 2);
  try {
    if (S === STAD) seat = BLEACH.find(b => !b.who);
    if (seat) { seat.who = c; yield* walkTo(c, seat.x, seat.y, 1.2); } else yield* walkTo(c, ...sideSpot(S), 1.2);
    c.dir = c.x < S.x ? 1 : -1; let t = 0;
    while (t < 55 && (active() || t < 12)) { t += DT; c.pose = Math.sin(T * 2.4 + c.seed * 3) > .5 ? 'wave' : (seat ? 'sit' : 'stand'); if (!c.bubble && Math.random() < DT * .06) say(c, pick(['Давай-давай!', 'Молодцы!', 'Ура!', 'Вперёд!'])); yield; }
  } finally { S.watchers--; if (seat) seat.who = null; c.pose = 'stand'; }
} };
// ---------- basketball (summer town) ----------
const BASK = { x: 21250, y: 3910, w: 440, d: 150, sides: [[], []], ball: null, hold: null, score: [0, 0], wait: 0, idle: 0, watchers: 0, fx: 0, region: 'S' };
const hoopPos = (K, sd) => [K.x + (sd ? -1 : 1) * (K.w / 2 - 14), K.y - 150];
ACT.basket = { label: '🏀 играет в баскетбол', icon: '🏀', short: 'Баскетбол', w: .9, region: 'S', at: () => [BASK.x, BASK.y], can: () => BASK.sides[0].length + BASK.sides[1].length < 4, *run(c) {
  const K = BASK, sd = K.sides[0].length <= K.sides[1].length ? 0 : 1; K.sides[sd].push(c); c.bside = sd; c.hat = 'band'; c.jersey = sd ? '#4d96ff' : '#ffb347';
  const tot = () => K.sides[0].length + K.sides[1].length;
  try {
    if (tot() < 4) invite(ACT.basket, K, 'S', [c], 4 - tot(), ['sporty', 'cheerful']);
    const spot = () => { const k = Math.max(0, K.sides[sd].indexOf(c)), da = sd ? -1 : 1; return [K.x + da * (50 + k * 100), K.y + (k ? 40 : -25)]; };
    yield* walkTo(c, ...spot(), 1.2);
    if (tot() >= 3 && K.watchers < 2) invite(ACT.watch, K, 'S', [...K.sides[0], ...K.sides[1]], 2, ['cheerful']);
    let t = 0; const dur = c.ordered ? 45 : rnd(30, 45);
    while (t < dur) {
      t += DT; const [sx, sy] = spot(), tx = sx + Math.sin(T * 1.3 + c.seed) * 25, dx = tx - c.x, dy = sy - c.y, d = Math.hypot(dx, dy);
      if (d > 3) { const s = Math.min(d, c.speed * DT); c.x += dx / d * s; c.y += dy / d * s; c.pose = 'walk'; } else c.pose = K.ball && K.ball.from === c && K.ball.t < .25 ? 'wave' : 'stand';
      c.dir = sd ? -1 : 1; yield;
    }
  } finally { const L = K.sides[sd], i = L.indexOf(c); if (i >= 0) L.splice(i, 1); c.bside = null; c.hat = null; c.jersey = null; c.pose = 'stand'; if (K.ball && (K.ball.from === c || K.ball.to === c)) K.ball = null; if (K.hold === c) K.hold = null; }
} };
function updateBasket(K) {
  const all = [...K.sides[0], ...K.sides[1]];
  if (K.fx > 0) K.fx -= DT;
  if (!all.length) { K.ball = null; K.hold = null; K.idle += DT; if (K.idle > 15) K.score = [0, 0]; return; }
  K.idle = 0;
  if (!K.ball) {
    if (all.some(p => p.pose === 'walk' && p.act === ACT.basket && dist(p.x, p.y, K.x, K.y) > 300)) return;
    if (!K.hold || !all.includes(K.hold)) K.hold = pick(all);
    K.wait -= DT; if (K.wait > 0) return; K.wait = rnd(.7, 1.4);
    const h = K.hold, mates = K.sides[h.bside] ? K.sides[h.bside].filter(p => p !== h) : [];
    if (mates.length && Math.random() < .45) { const to = pick(mates); K.ball = { kind: 'pass', from: h, to, x0: h.x, y0: h.y - h.spec.h, t: 0, d: .7, hgt: 40 }; }
    else { const [hx, hy] = hoopPos(K, h.bside); K.ball = { kind: 'shot', from: h, x0: h.x, y0: h.y - h.spec.h, tx: hx, ty: hy, t: 0, d: 1, hgt: 120, ok: Math.random() < (has(h, 'sporty') ? .65 : .5) }; if (!h.bubble && Math.random() < .3) say(h, 'Бросаю!'); }
    return;
  }
  const b = K.ball; b.t += DT / b.d;
  if (b.t >= 1) {
    K.ball = null;
    if (b.kind === 'pass') { K.hold = b.to; return; }
    const tm = b.from.bside;
    if (b.ok && tm != null) { K.score[tm]++; stat('basket'); K.fx = 1.5; if (!b.from.bubble) say(b.from, pick(['Попал!', 'Два очка!', 'Есть!'])); const opp = K.sides[1 - tm]; K.hold = opp.length ? pick(opp) : b.from; }
    else { K.hold = pick(all); if (!b.from.bubble && Math.random() < .5) say(b.from, 'Мимо!'); }
  }
}
// ---------- mountains: hiking & stars ----------
ACT.hike = { label: '🥾 идёт в поход на вершину', icon: '🥾', short: 'Поход в горы', w: 1, region: 'M', at: () => [34800, 1300], can: () => dayOnly(), *run(c) {
  try {
    c.prop = 'backpack'; yield* walkTo(c, 34800, mY(34800) + 16); say(c, 'Вперёд, на вершину!');
    for (let x = 34800; x < 36470;) { x += c.speed * .5 * DT; c.x = x; c.y = mY(x) + 16; c.dir = 1; c.pose = 'walk'; if (!c.bubble && Math.random() < DT * .06) say(c, pick(['Уф, высоко!', 'Какой вид!', 'Ещё чуть-чуть!', 'Вижу облака!'])); yield; }
    c.pose = 'wave'; say(c, 'Я на вершине! Ура!', 3); stat('summit'); postcard(c, 'summit'); yield* wait(3.5);
    for (let x = 36470; x > 34800;) { x -= c.speed * .8 * DT; c.x = x; c.y = mY(x) + 16; c.dir = -1; c.pose = 'walk'; yield; }
  } finally { c.prop = null; c.pose = 'stand'; }
} };
ACT.stars = { label: '🔭 смотрит на звёзды', icon: '🔭', short: 'Обсерватория', w: 1.2, region: 'M', at: () => [OBS.x, OBS.y], can: () => darkOf(tod('M')) > .3, *run(c) {
  try {
    yield* walkTo(c, OBS.x - 90, OBS.y + 12); c.dir = 1; say(c, 'Смотрю в телескоп!');
    yield* chatter(c, rnd(14, 22), ['Вижу Сатурн с кольцами!', 'Падающая звезда! Загадываю желание!', 'Вон Большая Медведица!', 'Луна такая большая!', 'Звёзды мигают!'], .08);
    stat('stars');
  } finally { c.pose = 'stand'; }
} };
// ---------- holidays: carnival & campfire ----------
function paradeLead() { const u = (ev.time * .011) % 2, f = u < 1 ? u : 2 - u; return [15300 + f * 5600, u < 1 ? 1 : -1]; }
ACT.carnival = { label: '🎭 на карнавале', icon: '🎭', event: 'carnival', can: c => ev.type === 'carnival' && rg(c) === 'S', *run(c) {
  const C = ev.carn, i = C.n++; c.hat = 'mask'; c.maskCol = pick(SCARF); if (Math.random() < .6) c.prop = 'maracas';
  try {
    while (ev.type === 'carnival') {
      const [lx, dp] = paradeLead(), row = Math.floor(i / 3) + 1, col = i % 3, tx = lx - dp * row * 85, ty = 2420 + col * 95;
      const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
      if (d > 20) { const s = Math.min(d, c.speed * 1.5 * DT); c.x += dx / d * s; c.y += dy / d * s; c.pose = 'walk'; c.dir = dx > 0 ? 1 : -1; }
      else { c.x = tx; c.y = ty; c.pose = 'dance'; c.dir = dp; }
      if (!c.bubble && Math.random() < DT * .03) say(c, pick(['Карнавал!', 'Самба!', 'Ура-а!', 'Танцуем!', 'Бум-бум-бум!', 'Какие перья!']));
      yield;
    }
  } finally { c.hat = null; c.prop = null; c.pose = 'stand'; }
} };
const STORIES = [
  ['Слушайте историю…', 'Жил-был ёжик, который боялся темноты.', 'Друзья подарили ему фонарик.', 'Теперь он светит всем в лесу!', 'Вот и сказке конец!'],
  ['А вот что было однажды…', 'Пингвин хотел полететь на Луну.', 'Он построил ракету из снега!', 'Ракета растаяла, но было весело!', 'Конец!'],
  ['Расскажу вам сказку…', 'Медвежонок нашёл огромную бочку мёда.', 'Он поделился со всеми соседями.', 'И мёда хватило на всю зиму!', 'Вот так!'],
  ['Было это давным-давно…', 'Маленькая звёздочка упала в море.', 'Её нашёл добрый кит.', 'И подбросил обратно на небо!', 'Теперь она нам светит!'],
  ['Слушайте, что я видел…', 'В горах живёт эхо.', 'Скажешь «привет» — и оно отвечает!', 'Привет-привет-привет!', 'Ха-ха-ха!'],
  ['Страшная-престрашная история…', 'Ночью в лесу кто-то шуршал…', 'Все испугались…', 'А это был ёжик с яблоком!', 'Совсем не страшно!'],
];
ACT.campfire = { label: '🔥 сидит у костра', icon: '🔥', event: 'campfire', can: c => ev.type === 'campfire' && rg(c) === evRegion(), *run(c) {
  const P = CAMPFIRES[evRegion()], C = ev.fire, i = C.sit.push(c) - 1, a = (i % 12) / 12 * 6.28 + .3 + (i >= 12 ? .26 : 0), r = i >= 12 ? 250 : 170;
  try {
    yield* walkTo(c, P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * .38 + 6, 1.2); c.pose = 'sit'; c.dir = Math.cos(a) > 0 ? -1 : 1; if (Math.random() < .5) c.prop = 'marsh';
    while (ev.type === 'campfire') { if (C.teller !== c && !c.bubble && Math.random() < DT * .02) say(c, pick(['Ого!', 'А дальше?', 'Как интересно!', 'Ха-ха!', 'Ммм, зефирка!'])); yield; }
  } finally { const k = C.sit.indexOf(c); if (k >= 0) C.sit.splice(k, 1); c.prop = null; c.pose = 'stand'; }
} };
// ---------- beach contests ----------
const CONT_POD = { surfcup: [17700, 3730], snorkel: [17700, 3730], volleycup: [20000, 3700] };
function* contestEnd(c, C) {
  while (C.phase === 'go') yield;
  if (C.phase !== 'done') return;
  const place = C.rank.indexOf(c) + 1, [px, py] = C.pod;
  if (place >= 1 && place <= 3) { yield* walkTo(c, px + [0, -70, 70][place - 1], py + 2, 1.2); c.dir = 1; c.climb = [52, 36, 24][place - 1]; c.prop = 'medal'; c.medal = place; c.pose = 'wave'; }
  else { yield* walkTo(c, px + rnd(-220, 220), py + 70); c.pose = 'wave'; }
  while (ev.type === C.kind) yield;
}
function* spectate(c, x0, x1, y0, y1, lines, kind) {
  yield* walkTo(c, rnd(x0, x1), rnd(y0, y1), 1.2);
  while (ev.type === kind) { c.pose = Math.sin(T * 2.4 + c.seed * 3) > .5 ? 'wave' : 'stand'; if (!c.bubble && Math.random() < DT * .05) say(c, pick(lines)); yield; }
}
const keen = c => has(c, 'sporty') || has(c, 'free') || has(c, 'cheerful') || Math.random() < .4;
ACT.surfcup = { label: '🏄 на соревнованиях по сёрфингу', icon: '🏄', event: 'surfcup', can: c => ev.type === 'surfcup' && rg(c) === 'S', labelFn: c => c.contester ? '🏄 соревнуется в сёрфинге' : '📣 болеет на пляже', *run(c) {
  const C = ev.cont;
  try {
    if (C.phase === 'gather' && C.players.length < 5 && keen(c)) {
      const i = C.players.push(c) - 1; c.contester = true; c.prop = 'board'; c.hat = 'band'; c.jersey = SCARF[(i * 3) % 10];
      yield* walkTo(c, 16500 + i * 170, SEA_S - 30, 1.2); c.atStart = true; say(c, pick(['Я готов к волнам!', 'Поймаю большую волну!']));
      while (C.phase === 'gather') yield; if (C.phase !== 'go') return;
      c.prop = null; const y0 = SEA_S + 220 + i * 45, bx = 16500 + i * 170; yield* swimTo(c, bx, y0);
      let t = 0, falls = 0, tricks = 0; c.pose = 'surf';
      while (t < 20 && C.phase === 'go') {
        t += DT; const ph = t * .5 + i; c.x = bx + Math.sin(ph) * 380; c.y = y0 + Math.sin(t * 2.2 + i) * 14; c.dir = Math.cos(ph) > 0 ? 1 : -1;
        if (Math.random() < DT * .05) { c.pose = 'swim'; falls++; say(c, 'Плюх!'); yield* wait(1.4); c.pose = 'surf'; t += 1.4; }
        else if (Math.random() < DT * .08) { tricks++; say(c, pick(['Вжух!', 'Смотрите!', 'Йе-е!'])); }
        yield;
      }
      C.score.set(c, Math.round(clamp(rnd(6, 8.5) + (has(c, 'sporty') ? 1 : 0) + tricks * .3 - falls * 1.1, 3, 10) * 10) / 10); say(c, `Мои баллы: ${C.score.get(c)}!`, 3);
      yield* swimTo(c, c.x, SEA_S + 40); c.pose = 'stand'; C.done++;
      yield* contestEnd(c, C);
    } else yield* spectate(c, 16300, 18300, SEA_S - 230, SEA_S - 70, ['Давай!', 'Какая волна!', 'Ого!', 'Молодец!'], 'surfcup');
  } finally { c.contester = false; c.atStart = false; c.climb = 0; c.medal = 0; c.hat = null; c.jersey = null; c.prop = null; c.pose = 'stand'; if (c.y > SEA_S + 30) c.y = SEA_S - 10; }
} };
ACT.snorkel = { label: '🤿 на соревнованиях по снорклингу', icon: '🤿', event: 'snorkel', can: c => ev.type === 'snorkel' && rg(c) === 'S', labelFn: c => c.contester ? '🤿 ищет сокровища под водой' : '📣 болеет на пляже', *run(c) {
  const C = ev.cont;
  try {
    if (C.phase === 'gather' && C.players.length < 5 && keen(c)) {
      const i = C.players.push(c) - 1; c.contester = true; c.hat = 'snorkel';
      yield* walkTo(c, 16500 + i * 170, SEA_S - 30, 1.2); c.atStart = true; say(c, 'Найду больше всех ракушек!');
      while (C.phase === 'gather') yield; if (C.phase !== 'go') return;
      let found = 0, t = 0; C.score.set(c, 0);
      while (t < 24 && C.phase === 'go') {
        yield* swimTo(c, clamp(16500 + i * 170 + rnd(-400, 400), SWIM[0], SWIM[2]), rnd(SEA_S + 150, SEA_S + 520)); t += 3;
        c.diving = true; yield* wait(rnd(1.5, 2.5)); c.diving = false; t += 2;
        if (Math.random() < (has(c, 'curious') ? .75 : .55)) { found++; C.score.set(c, found); say(c, pick(['Ракушка!', 'Жемчужина!', 'Морская звезда!', 'Красивый камешек!']) + ` (${found})`); }
      }
      say(c, `Я нашёл ${found}!`, 3); yield* swimTo(c, c.x, SEA_S + 40); c.pose = 'stand'; C.done++;
      yield* contestEnd(c, C);
    } else yield* spectate(c, 16300, 18300, SEA_S - 230, SEA_S - 70, ['Ныряй глубже!', 'Что нашёл?', 'Ура!'], 'snorkel');
  } finally { c.contester = false; c.diving = false; c.atStart = false; c.climb = 0; c.medal = 0; c.hat = null; c.prop = null; c.pose = 'stand'; if (c.y > SEA_S + 30) c.y = SEA_S - 10; }
} };
ACT.volleycup = { label: '🏐 на турнире по волейболу', icon: '🏐', event: 'volleycup', can: c => ev.type === 'volleycup' && rg(c) === 'S', labelFn: c => c.contester ? '🏐 играет в турнире' : '📣 болеет за команду', *run(c) {
  const C = ev.cont, K = COURTS[1];
  try {
    if (C.phase === 'gather' && C.players.length < 4 && keen(c)) {
      const i = C.players.push(c) - 1, sd = i % 2; c.contester = true; c.hat = 'band'; c.jersey = sd ? '#4d96ff' : '#ff6b6b';
      yield* walkTo(c, K.x + (sd ? 1 : -1) * 200, K.y + K.d / 2 + 60, 1.2); c.atStart = true; say(c, 'Наша команда победит!');
      while (C.phase === 'gather') yield; if (C.phase !== 'go') return;
      K.sides[sd].push(c); c.vside = sd;
      try {
        while (C.phase === 'go') {
          const k = Math.max(0, K.sides[sd].indexOf(c)), tx = K.x + (sd ? 1 : -1) * K.w * (.2 + .2 * k), ty = K.y + (k ? 45 : -30), b = K.ball;
          const dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
          if (d > 3) { const s = Math.min(d, c.speed * DT); c.x += dx / d * s; c.y += dy / d * s; c.pose = 'walk'; } else c.pose = (b && b.to === c && b.t > .8 && !b.miss) || (b && b.from === c && b.t < .15) ? 'wave' : 'stand';
          c.dir = sd ? -1 : 1; yield;
        }
      } finally { const L = K.sides[sd], j = L.indexOf(c); if (j >= 0) L.splice(j, 1); c.vside = null; if (K.ball && (K.ball.to === c || K.ball.from === c)) K.ball = null; }
      yield* contestEnd(c, C);
    } else yield* spectate(c, K.x - K.w / 2, K.x + K.w / 2, K.y + K.d / 2 + 50, K.y + K.d / 2 + 150, ['Давай-давай!', 'Отличная подача!', 'Ура!'], 'volleycup');
  } finally { c.contester = false; c.atStart = false; c.climb = 0; c.medal = 0; c.hat = null; c.jersey = null; c.prop = null; c.pose = 'stand'; }
} };

const PAINTS = [['#ff8fab', 'розовый'], ['#4d96ff', 'синий'], ['#6bcb77', 'зелёный'], ['#ffd93d', 'жёлтый'], ['#b983ff', 'фиолетовый'], ['#ffb347', 'оранжевый'],
  ['#e06a5a', 'красный'], ['#34c3c9', 'бирюзовый'], ['#a0c95a', 'салатовый'], ['#f4f4f4', 'белый'], ['#8ecdf0', 'голубой'], ['#e8b878', 'песочный']];
function paintTarget(c) {
  const R = rg(c), mine = c.home.region === R && !c.home.painter ? c.home : null;
  const near = houses.filter(h => h.region === R && h !== c.home && !h.painter).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y)).slice(0, 3);
  const toNeighbour = has(c, 'kind') || has(c, 'helper') ? .6 : .3;
  return (!mine || (near.length && Math.random() < toNeighbour)) ? pick(near) : mine;
}
ACT.paint = { label: '🎨 красит домик', icon: '🎨', short: 'Красить дом', w: .45, can: (c, h) => dayOnly() && (h && h.kind === 'house' ? !h.painter : houses.some(h => h.region === rg(c) && !h.painter)),
  at: c => [c.home.x, c.home.y],
  *run(c, tg) {
    const h = (tg && tg.kind === 'house' && !tg.painter) ? tg : paintTarget(c); if (!h) return;
    const from = h.roof, want = PAINTS.find(p => p[0] === h.wantCol), [to, ru] = want || pick(PAINTS.filter(p => p[0] !== from)); h.wantCol = null; h.painter = c; c.paintH = h;
    try {
      c.prop = 'can'; say(c, h.owner === c ? `Покрашу свой домик в ${ru}!` : `Покрашу домик ${h.owner.name} в ${ru}!`);
      yield* walkTo(c, h.x + 150, h.y + 36); c.dir = -1; h.paintTo = to; h.paintP = 0;
      c.prop = 'brush'; c.pose = 'work'; c.climb = (h.sp === 'monkey' || h.sp === 'owl') ? 150 : 70;
      while (h.paintP < 1) { h.paintP = Math.min(1, h.paintP + DT / 10); h.roof = mix(from, to, h.paintP); if (!c.bubble && Math.random() < DT * .15) say(c, pick(['Вжик-вжик!', 'Ровненько!', 'Красота!', 'Ещё слоечек!'])); yield; }
      c.climb = 0; h.roof = to; stat('paint'); postcard(c, 'paint'); c.pose = 'wave'; say(c, 'Готово! Как красиво!');
      const o = h.owner; if (o !== c && rg(o) === rg(c) && dist(o.x, o.y, h.x, h.y) < 1200 && !o.sleeping) say(o, pick(['Ой, какой красивый домик! Спасибо!', 'Ух ты! Мне нравится!']));
      yield* wait(2);
    } finally { h.painter = null; h.paintP = null; c.paintH = null; c.climb = 0; c.prop = null; c.pose = 'stand'; }
  } };
for (const k of ['igloo', 'hut', 'plane', 'sled', 'skate', 'snowman', 'snowball']) ACT[k].region = 'N';

// ---------- events (holidays) ----------
const EVENTS = {
  movie:    { regions: ['N', 'S', 'M'], ru: 'Кино', icon: '🎬', dur: 120, start: '🎬 На площади начинается кино! Все идут смотреть.', end: '🎬 Кино закончилось.', prep: '🎬 Вечером кино! Надо расставить скамейки — кто поможет?' },
  fest:     { regions: ['N', 'M'], ru: 'Масленица', icon: '🥞', dur: 80, start: '🥞 Масленица на площади! Блины, хоровод и веселье!', end: '🥞 Масленица закончилась.', prep: '🥞 Скоро Масленица! Надо украсить площадь лентами — кто поможет?' },
  fair:     { regions: ['N', 'S', 'M'], ru: 'Новогодняя ярмарка', icon: '🎪', dur: 120, start: '🎪 Новогодняя ярмарка на площади! Пряники, шарфы, игрушки на ёлку и горячее какао!', end: '🎪 Ярмарка закрывается. До новых встреч!' },
  newyear:  { regions: ['N', 'S', 'M'], ru: 'Новый год', icon: '🎄', dur: 90, start: '🎄 Скоро Новый год! Все к ёлке на площадь!', end: '🎄 Праздник закончился. С Новым годом!', prep: '🎄 Скоро Новый год! Надо нарядить ёлку — кто поможет?' },
  birthday: { ru: 'День рождения', icon: '🎂', dur: 75, start: '', end: '' },
  carnival: { ru: 'Карнавал', icon: '🎭', dur: 100, start: '🎭 Карнавал! Маски, перья, барабаны — все на парад!', end: '🎭 Карнавал закончился. Было так весело!', regions: ['S'] },
  campfire: { ru: 'Вечер у костра', icon: '🔥', dur: 95, start: '🔥 Все собираются у костра — рассказывать истории!', end: '🔥 Костёр догорел. Спокойной ночи!', regions: ['N', 'S', 'M'] },
  surfcup:  { ru: 'Сёрфинг', icon: '🏄', dur: 90, start: '🏄 Соревнования по сёрфингу! Кто лучше прокатится на волне?', end: '🏄 Соревнования по сёрфингу закончились!', regions: ['S'] },
  snorkel:  { ru: 'Снорклинг', icon: '🤿', dur: 90, start: '🤿 Соревнования по снорклингу! Кто найдёт больше сокровищ под водой?', end: '🤿 Снорклинг закончился!', regions: ['S'] },
  volleycup:{ ru: 'Турнир по волейболу', icon: '🏐', dur: 120, start: '🏐 Турнир по пляжному волейболу! Команды, на площадку!', end: '🏐 Турнир закончился!', regions: ['S'] },
  sports:   { ru: 'Соревнования', icon: '🏅', dur: 90, start: '🏅 На стадионе соревнования по бегу! Кто самый быстрый?', end: '🏅 Соревнования закончились!', regions: ['N'] },
};
const ev = { type: null, t: 40, time: 0, who: null, gifts: 0, film: 0, guests: [], cd: 0, forced: null, prep: null, race: null, cont: null, fire: null, carn: null };
const evRegion = () => ev.type === 'birthday' && ev.who ? regionOf(ev.who.home.x) : (ev.region || 'N');
function setEventPlace(R) {
  const P = PLACES[R]; FEST.x = P.fest[0]; FEST.y = P.fest[1]; SCREEN.x = P.screen[0]; SCREEN.y = P.screen[1]; SUPPLY.x = FEST.x + 330; SUPPLY.y = FEST.y + 150;
  let i = 0; for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const s = SEATS[i++]; s.x = FEST.x - 200 + k * 100 + (r % 2 ? 25 : 0); s.y = FEST.y - 130 + r * 52; }
}
let bdayQueue = shuffle(chars.slice());
const fireworks = [];
ACT.movie = { label: '🎬 смотрит кино', icon: '🎬', event: 'movie', can: c => ev.type === 'movie' && rg(c) === evRegion() && freeIdx(SEATS) >= 0, *run(c) {
  const s = SEATS[freeIdx(SEATS)]; s.who = c;
  try {
    yield* walkTo(c, s.x, s.y, 1.2); c.pose = 'sit'; c.dir = s.x < FEST.x ? 1 : -1; if (Math.random() < .5) c.prop = 'popcorn';
    while (ev.type === 'movie') { if (!c.bubble && Math.random() < DT * .025) say(c, pick(['Ха-ха!', 'Ого!', 'Вау!', 'Тсс!', 'Смешно!'])); yield; }
    c.pose = 'wave'; say(c, 'Классный фильм!'); yield* wait(2);
  } finally { s.who = null; c.prop = null; c.pose = 'stand'; }
} };
function* circleDance(c, type, lines) {
  const a0 = Math.random() * Math.PI * 2, sp = .3;
  const P = () => [FEST.x + Math.cos(a0 + T * sp) * FEST.rx, FEST.y + Math.sin(a0 + T * sp) * FEST.ry];
  c.pose = 'walk';
  while (ev.type === type) {
    const [tx, ty] = P(), dx = tx - c.x, dy = ty - c.y, d = Math.hypot(dx, dy);
    if (d < 6) break;
    const s = Math.min(d, c.speed * 1.3 * DT); c.x += dx / d * s; c.y += dy / d * s; c.dir = dx > 0 ? 1 : -1; c.anim += DT; yield;
  }
  c.pose = 'dance';
  while (ev.type === type) {
    const [tx, ty] = P(); c.x = tx; c.y = ty; c.dir = -Math.sin(a0 + T * sp) > 0 ? 1 : -1;
    if (!c.bubble && Math.random() < DT * .03) say(c, pick(lines));
    yield;
  }
}
ACT.fest = { label: '🥞 празднует Масленицу', icon: '🥞', event: 'fest', can: c => ev.type === 'fest' && rg(c) === evRegion(), *run(c) {
  try {
    if (Math.random() < .4) c.prop = 'pancake';
    yield* circleDance(c, 'fest', ['Блины!', 'Весна идёт!', 'Ура!', 'Хоровод!', 'Ой, вкусно!']);
    say(c, 'Ура-а-а!'); yield* wait(1.5);
  } finally { c.prop = null; c.pose = 'stand'; }
} };
// ---------- New Year fair: a few animals sell at the stalls, the others walk around and buy ----------
const FAIR_GOODS = [
  { k: 'ginger', ic: '🍪', ru: 'Пряники', one: 'пряник', prop: 'ginger', store: 'bread', call: ['Пряники! Свежие пряники!', 'Медовые, с глазурью!', 'Пряник — к чаю!'] },
  { k: 'scarf', ic: '🧣', ru: 'Шарфы', one: 'шарфик', prop: null, call: ['Тёплые шарфы!', 'Вязаные, полосатые!', 'Шарф — и мороз не страшен!'] },
  { k: 'toys', ic: '🎄', ru: 'Игрушки на ёлку', one: 'шарик на ёлку', prop: 'ornament', call: ['Шарики на ёлку!', 'Звёздочки, сосульки!', 'Самые блестящие!'] },
  { k: 'cocoa', ic: '☕', ru: 'Горячее какао', one: 'какао', prop: 'mug', store: 'meal', call: ['Горячее какао!', 'С зефирками!', 'Согрейтесь!'] },
];
const FAIR_AT = [[-450, 235], [-150, 255], [150, 255], [450, 235]];
function fairStalls() { return ev.fair ? ev.fair.stalls : []; }
ACT.fair = { label: '🎪 на новогодней ярмарке', icon: '🎪', event: 'fair', can: c => ev.type === 'fair' && rg(c) === evRegion(),
  labelFn: c => c.stall ? `🎪 продаёт: ${c.stall.g.ru.toLowerCase()}` : '🎪 гуляет по ярмарке', *run(c) {
  const F = ev.fair; if (!F) return;
  const free = F.stalls.find(s => !s.who);
  try {
    if (free && (has(c, 'helper') || has(c, 'smart') || has(c, 'kind') || Math.random() < .45)) {
      // seller: stands behind the counter and calls out to the buyers
      free.who = c; c.stall = free;
      yield* walkTo(c, free.x, free.y - 48); c.dir = 1; c.hat = 'santa';
      while (ev.type === 'fair' && ev.fair === F) {
        c.x = free.x; c.y = free.y - 48; c.needs.work = Math.min(1, c.needs.work + DT * .01);
        if (!c.bubble && Math.random() < DT * .08) say(c, pick(free.g.call));
        yield;
      }
    } else {
      // buyer: two or three stalls, then a walk round the tree
      c.hat = Math.random() < .5 ? 'santa' : c.hat;
      for (let n = 0, N = 2 + (Math.random() < .5 ? 1 : 0); n < N && ev.type === 'fair'; n++) {
        const open = F.stalls.filter(s => s.who && s.who !== c && s.q < 2); if (!open.length) { yield* wait(2); continue; }
        const st = pick(open); st.q++;
        try {
          yield* walkTo(c, st.x + rnd(-45, 45), st.y + 60); c.dir = st.x > c.x ? 1 : -1;
          if (ev.type !== 'fair' || !st.who) continue;
          const g = st.g, R = evRegion();
          if (g.store && STORE[R][g.store] <= 0) { say(st.who, 'Ой, всё раскупили!'); yield* wait(1.5); continue; }
          say(c, `Мне ${g.one}, пожалуйста!`); yield* wait(1.6);
          say(st.who, pick(['Пожалуйста! С праздником!', 'Держи! С Новым годом!', 'Угощайся!'])); yield* wait(1.2);
          if (g.store) STORE[R][g.store]--;
          F.sold[g.k] = (F.sold[g.k] || 0) + 1; st.sold++; F.buyers.add(c.name);
          if (g.k === 'scarf') { c.scarf = pick(SCARF.filter(x => x !== c.scarf)); say(c, 'Какой красивый шарф!'); }
          else { c.prop = g.prop; if (g.k === 'ginger' || g.k === 'cocoa') c.needs.food = Math.min(1, c.needs.food + .25); }
          c.needs.fun = Math.min(1, c.needs.fun + .2); stat('fair');
          yield* wait(1.5);
        } finally { st.q = Math.max(0, st.q - 1); }
      }
      if (ev.type === 'fair') yield* circleDance(c, 'fair', ['Какая ярмарка!', 'Вкусно!', 'С наступающим!', 'Смотри, что я купил!', 'Ура, праздник!']);
    }
  } finally { if (c.stall) { c.stall.who = null; c.stall = null; } c.prop = null; c.hat = null; c.pose = 'stand'; }
} };
ACT.newyear = { label: '🎄 встречает Новый год', icon: '🎄', event: 'newyear', can: c => ev.type === 'newyear' && rg(c) === evRegion(), *run(c) {
  try {
    c.hat = 'santa'; if (Math.random() < .3) c.prop = 'gift';
    yield* circleDance(c, 'newyear', ['С Новым годом!', 'Ура, салют!', 'Ёлочка, гори!', 'Подарки!', 'Ух ты, красиво!']);
    say(c, 'С Новым годом!'); yield* wait(1.5);
  } finally { c.prop = null; c.hat = null; c.pose = 'stand'; }
} };
function partySpot(h) { return [h.x + 150, h.y + 95]; }
ACT.birthday = { label: '🎂 на дне рождения', icon: '🎂', event: 'birthday', can: c => ev.type === 'birthday' && rg(c) === evRegion(), *run(c) {
  const host = ev.who, h = host.home, [px, py] = partySpot(h);
  try {
    if (c === host) {
      c.hat = 'party'; yield* walkTo(c, px - 10, py - 40, 1.3); c.dir = 1; say(c, 'Ура, мой праздник!');
      while (ev.type === 'birthday') { if (!c.bubble && Math.random() < DT * .03) say(c, pick(['Спасибо!', 'Как здорово!', 'Ура!'])); yield; }
    } else {
      c.prop = 'gift'; c.hat = 'party';
      const i = ev.guests.push(c) - 1, a = Math.PI * (.15 + (i % 7) * .12), r = 150 + Math.floor(i / 7) * 60;
      const gx = px + Math.cos(a) * r - 40, gy = py + Math.sin(a) * r * .45 + 10;
      yield* walkTo(c, gx, gy, 1.4); c.dir = gx > px ? -1 : 1;
      if (ev.type === 'birthday') { say(c, `С днём рождения, ${host.name}!`); yield* wait(1.5); c.prop = null; ev.gifts++; }
      while (ev.type === 'birthday') { c.pose = Math.sin(T * 2 + c.seed) > .3 ? 'dance' : 'stand'; if (!c.bubble && Math.random() < DT * .02) say(c, pick(['Тортик!', 'Ура!', 'Шарики!', 'Ура, праздник!'])); yield; }
    }
  } finally { c.prop = null; c.hat = null; c.pose = 'stand'; }
} };
const raceP = (lane, a) => [STAD.x + (STAD.rx + 28 + lane * 13) * Math.cos(a), STAD.y + (STAD.ry + 20 + lane * 9) * Math.sin(a)];
ACT.sports = { label: '🏅 на соревнованиях', icon: '🏅', event: 'sports', can: c => ev.type === 'sports' && rg(c) === 'N',
  labelFn: c => c.lane != null ? '🏃 бежит наперегонки' : '📣 болеет на трибуне',
  *run(c) {
    const R = ev.race;
    try {
      if (R.phase === 'gather' && R.racers.length < 6 && (has(c, 'sporty') || has(c, 'cheerful') || Math.random() < .5)) {
        const lane = R.racers.push(c) - 1; c.lane = lane; c.hat = 'band'; c.jersey = SCARF[(lane * 3) % 10];
        const a0 = Math.PI / 2; yield* walkTo(c, ...raceP(lane, a0), 1.3); c.dir = -1; c.atStart = true;
        say(c, pick(['Я готов!', 'Побегу быстро!', 'Разминаюсь!']));
        while (R.phase === 'gather' || R.phase === 'count') yield;
        if (R.phase !== 'run') return;
        let a = a0; const sp = c.speed * 1.3 * (has(c, 'sporty') ? 1.3 : 1) * rnd(.85, 1.12); c.pose = 'walk';
        while (a < a0 + Math.PI * 4 && ev.type === 'sports') {
          const [x0] = raceP(lane, a); a += sp * DT / ((STAD.rx + STAD.ry) * .78 + 40); const [x1, y1] = raceP(lane, a);
          c.x = x1; c.y = y1; c.dir = x1 > x0 ? 1 : -1; c.anim += DT * .6; yield;
        }
        if (ev.type !== 'sports') return;
        const place = R.finish.push(c); c.pose = 'stand';
        say(c, place === 1 ? 'Я первый! Ура!' : place <= 3 ? `Финиш! Я ${place}-й!` : 'Финиш! Уф!');
        while (R.phase === 'run') yield;
        if (place <= 3) { yield* walkTo(c, STAD.x + [0, -70, 70][place - 1], STAD.y + 10, 1.2); c.dir = 1; c.climb = [52, 36, 24][place - 1]; c.prop = 'medal'; c.medal = place; c.pose = 'wave'; }
        else { yield* walkTo(c, STAD.x + rnd(-220, 220), STAD.y + 70); c.pose = 'wave'; }
        while (ev.type === 'sports') yield;
      } else {
        const s = BLEACH.find(b => !b.who);
        if (s) { s.who = c; c.seat = s; yield* walkTo(c, s.x, s.y, 1.2); c.dir = 1; } else yield* walkTo(c, STAD.x + rnd(-300, 300), STAD.y + STAD.ry + 120);
        while (ev.type === 'sports') {
          c.pose = Math.sin(T * 2.2 + c.seed * 3) > .55 ? 'wave' : (s ? 'sit' : 'stand');
          if (!c.bubble && Math.random() < DT * .05) say(c, pick(['Давай-давай!', 'Быстрее!', 'Ура!', 'Молодцы!']));
          yield;
        }
      }
    } finally {
      const i = R.racers.indexOf(c); if (i >= 0 && R.phase === 'gather') R.racers.splice(i, 1);
      if (c.seat) { c.seat.who = null; c.seat = null; } c.lane = null; c.atStart = false; c.climb = 0; c.medal = 0; c.hat = null; c.jersey = null; c.prop = null; c.pose = 'stand';
    }
  } };
function viewRegionSafe() { try { return regionOf(cam.x + VW / cam.s / 2); } catch (e) { return 'N'; } }
function startPrep(type, R) {
  R = R || (Math.random() < .5 ? 'N' : 'S'); if (weather(R).bad || ev.type || ev.prep) return false;
  setEventPlace(R); ev.prep = { type, n: 0, need: 8, t: 80, region: R }; if (type === 'movie') filmAsk(R); news((R === 'S' ? '🌴 В летнем городе: ' : '') + EVENTS[type].prep);
  invite(ACT.prepare, SUPPLY, R, [], 3, ['helper', 'kind', 'worker']);
  return true;
}
function startEvent(type, who, R) {
  const RS = EVENTS[type].regions; if (RS && !RS.includes(R)) R = RS.includes(viewRegionSafe()) ? viewRegionSafe() : pick(RS);
  R = R || (ev.prep && ev.prep.region) || (Math.random() < .5 ? 'N' : 'S');
  if (weather(R).bad && type !== 'birthday') { news('Сейчас непогода — праздник потом!'); return; }
  if (ev.type) endEvent();
  ev.prep = null; ev.region = R; if (type !== 'birthday') setEventPlace(R);
  ev.type = type; ev.time = 0; ev.t = EVENTS[type].dur; ev.gifts = 0; ev.guests = []; ev.film = Math.floor(Math.random() * FILMS.length); ev.cd = 0; ev.mfilm = type === 'movie' ? filmFor(R || 'N') : null;
  if (type === 'sports') ev.race = { racers: [], phase: 'gather', t: 0, finish: [], ck: -1 };
  ev.cont = (type === 'surfcup' || type === 'snorkel' || type === 'volleycup') ? { kind: type, players: [], phase: 'gather', t: 0, score: new Map(), done: 0, rank: [], pod: CONT_POD[type] } : null;
  ev.fire = type === 'campfire' ? { sit: [], teller: null, story: null, line: 0, t: 3 } : null;
  ev.carn = type === 'carnival' ? { n: 0 } : null;
  ev.fair = type === 'fair' ? { stalls: FAIR_GOODS.map((g, i) => ({ g, x: FEST.x + FAIR_AT[i][0], y: FEST.y + FAIR_AT[i][1], who: null, q: 0, sold: 0 })), sold: {}, buyers: new Set() } : null;
  if (type === 'volleycup') for (const p of [...COURTS[1].sides[0], ...COURTS[1].sides[1]]) if (canInterrupt(p)) interrupt(p);
  if (type === 'birthday') {
    let host = who;
    while (!host && bdayQueue.length) { const q = bdayQueue.shift(); if (rg(q) === q.homeReg && !q.trip) host = q; }
    if (!bdayQueue.length) bdayQueue = shuffle(chars.slice());
    ev.who = host || pick(chars.filter(o => rg(o) === o.homeReg)) || chars[0];
    news(`🎂 Сегодня день рождения у ${ev.who.name}! Все идут поздравлять!`);
  } else { news((R === 'S' ? '🌴 В летнем городе: ' : '') + EVENTS[type].start); if (type === 'newyear') stat('ny'); }
  if (type !== 'birthday') confettiBurst(FEST.x, FEST.y, BUNT[type] || SCARF);
  R = evRegion();
  for (const c of chars) {
    if (rg(c) !== R) continue;
    if (type === 'birthday' && c === ev.who) { if (!c.ordered && canInterrupt(c)) { interrupt(c); c.wantEvent = true; } continue; }
    const p = type === 'campfire' || type === 'carnival' ? .85 : has(c, 'cheerful') || (type === 'sports' && has(c, 'sporty')) || (type === 'birthday' && has(c, 'kind')) ? .9 : has(c, 'shy') ? .35 : .6;
    if (c.act && !c.act.event && !c.ordered && canInterrupt(c) && Math.random() < p) { interrupt(c); c.wantEvent = true; }
  }
}
function endEvent(msg) {
  if (!ev.type) return;
  if (msg) news(msg);
  else if (ev.type === 'birthday') { news(`🎂 ${ev.who.name} задувает свечи! Спасибо всем за подарки (${ev.gifts})!`); stat('bday'); postcard(ev.who, 'bday'); }
  else if (ev.type === 'fair' && ev.fair) {
    const F = ev.fair, parts = FAIR_GOODS.filter(g => F.sold[g.k]).map(g => `${g.ic} ${F.sold[g.k]}`), best = F.stalls.slice().sort((a, b) => b.sold - a.sold)[0];
    chronicle('🎪', parts.length ? `Ярмарка закрылась! Продали: ${parts.join(', ')}. Покупателей: ${F.buyers.size}.${best && best.sold ? ` Больше всех продали ${best.g.ru.toLowerCase()}!` : ''}` : 'Ярмарка закрылась. В этот раз покупателей было мало.', evRegion());
    ev.fair = null;
  }
  else { news(EVENTS[ev.type].end); if (ev.type === 'movie') stat('movie'); }
  ev.type = null; ev.t = rnd(100, 160);
}
function updateEvent() {
  ev.t -= DT;
  if (ev.prep) {
    const P = ev.prep; P.t -= DT;
    if (P.n >= P.need || P.t <= 0) { ev.prep = null; if (P.n >= P.need) { stat('prep'); news('🎀 Всё готово! Праздник начинается!'); } startEvent(P.type, null, P.region); }
    return;
  }
  if (!ev.type) {
    if (ev.t <= 0) {
      if (ev.forced) { startEvent(ev.forced); ev.forced = null; return; }
      const night = isNight() || tod().name === 'evening', type = night ? pick(['movie', 'newyear', 'campfire', 'campfire', 'carnival', 'fair']) : pick(['movie', 'fest', 'fair', 'fair', 'birthday', 'birthday', 'newyear', 'sports', 'carnival', 'surfcup', 'snorkel', 'volleycup', 'campfire']);
      const RS = (EVENTS[type].regions || REGS).filter(r => !weather(r).bad); if (!RS.length) { ev.t = 20; return; }
      const R = pick(RS);
      if ((type === 'movie' || type === 'fest' || type === 'newyear') && Math.random() < .7) startPrep(type, R); else startEvent(type, null, R);
    }
    return;
  }
  ev.time += DT;
  if (ev.fire) {
    const F = ev.fire; F.t -= DT;
    if (F.t <= 0 && F.sit.length) {
      F.t = 4.8;
      if (!F.teller || !F.sit.includes(F.teller) || !F.story) { F.teller = pick(F.sit.filter(o => has(o, 'smart') || has(o, 'curious') || has(o, 'cheerful'))) || pick(F.sit); F.story = pick(STORIES); F.line = 0; }
      if (F.line < F.story.length) { say(F.teller, F.story[F.line++], 4.6); }
      else { stat('stories'); for (const o of F.sit) if (o !== F.teller && !o.bubble && Math.random() < .6) say(o, pick(['Здорово!', 'Ещё историю!', 'Браво!', 'Ха-ха!'])); F.teller = null; F.story = null; F.t = 3; }
    }
  }
  if (ev.cont) {
    const C = ev.cont; C.t += DT;
    if (C.phase === 'gather') {
      const need = C.kind === 'volleycup' ? 4 : 2;
      if (C.players.length >= need && ((C.t > 12 && C.players.every(p => p.atStart)) || C.t > 30)) { C.phase = 'go'; C.t = 0; if (C.kind === 'volleycup') { const K = COURTS[1]; K.score = [0, 0]; K.ball = null; K.wait = 2; K.serve = 0; } news(`${EVENTS[C.kind].icon} Старт!`); }
      else if (C.t > 36) { endEvent(`${EVENTS[C.kind].icon} Не набралось участников. В другой раз!`); return; }
    } else if (C.phase === 'go') {
      const active = C.players.filter(p => p.act === ACT[C.kind]); let fin = false;
      if (C.kind === 'volleycup') { const K = COURTS[1]; fin = Math.max(...K.score) >= 5 || C.t > 80 || active.length < 2; if (fin) { const w = K.score[0] >= K.score[1] ? 0 : 1; C.rank = [...C.players.filter((p, i) => i % 2 === w), ...C.players.filter((p, i) => i % 2 !== w)]; } }
      else { fin = C.done >= active.length || C.t > 60; if (fin) C.rank = [...C.score.keys()].sort((a, b) => C.score.get(b) - C.score.get(a)); }
      if (fin) {
        C.phase = 'done'; C.t = 0; stat('contests'); const r = C.rank; if (r[0]) postcard(r[0], 'win');
        news(C.kind === 'volleycup' ? `🏐 Победила команда: ${r[0] ? r[0].name : '—'} и ${r[1] ? r[1].name : '—'}! Счёт ${COURTS[1].score[0]}:${COURTS[1].score[1]}` : `${EVENTS[C.kind].icon} Победитель — ${r[0] ? r[0].name : '…'}! 🥈 ${r[1] ? r[1].name : '—'}  🥉 ${r[2] ? r[2].name : '—'}`);
        ev.t = 16;
      }
    }
    if (C.phase !== 'done') ev.t = Math.max(ev.t, 5);
  }
  if (ev.type === 'newyear') {
    if (ev.time > 8 && ev.cd === 0) { ev.cd = 1; for (const c of chars) if (c.act === ACT.newyear) say(c, '3… 2… 1…', 2.5); }
    if (ev.time > 11 && ev.cd === 1) { ev.cd = 2; for (const c of chars) if (c.act === ACT.newyear) say(c, 'С Новым годом!', 3); }
    if (ev.time > 11 && Math.random() < DT * 1.6) launchFirework();
  }
  if (ev.type === 'birthday' && ev.t < 6 && ev.cd === 0) { ev.cd = 1; say(ev.who, 'Загадываю желание… Ффф!', 4); }
  if (ev.type === 'sports') {
    const R = ev.race; R.t += DT;
    if (R.phase === 'gather') {
      if (R.racers.length >= 2 && ((R.t > 12 && R.racers.every(r => r.atStart)) || R.t > 32)) { R.phase = 'count'; R.t = 0; }
      else if (R.t > 34) { endEvent('🏅 Не набралось бегунов. Соревнования в другой раз!'); return; }
    } else if (R.phase === 'count') {
      const k = Math.floor(R.t); if (k !== R.ck) { R.ck = k; const m = ['На старт!', 'Внимание!', 'Марш!'][k]; if (m) for (const r of R.racers) say(r, m, 1); STAD.flag = k; }
      if (R.t > 3) { R.phase = 'run'; R.t = 0; }
    } else if (R.phase === 'run') {
      const active = R.racers.filter(r => r.act === ACT.sports);
      if (R.finish.length >= active.length || R.t > 60) {
        R.phase = 'done'; R.t = 0; stat('races'); const p = R.finish; if (p[0]) postcard(p[0], 'win');
        news(`🏅 Победитель — ${p[0] ? p[0].name : '…'}! 🥈 ${p[1] ? p[1].name : '—'}   🥉 ${p[2] ? p[2].name : '—'}`); ev.t = 16;
      }
    }
    if (R.phase !== 'done') ev.t = Math.max(ev.t, 5);
  }
  if (ev.t <= 0) endEvent();
}
function launchFirework() { fireworks.push({ x: FEST.x + rnd(-500, 500), y: FEST.y - 95, ty: rnd(900, 1400), t: 0, col: pick(SCARF), sparks: null }); }

