// =====================================================================
// update
// =====================================================================
const clouds = Array.from({ length: 30 }, () => ({ x: rnd(0, W), y: rnd(40, 420), s: rnd(.8, 1.8), v: rnd(6, 14) }));
const birds = Array.from({ length: 12 }, () => ({ x: rnd(0, W), y: rnd(150, 500), v: rnd(50, 80), ph: rnd(0, 6) }));
const stars = Array.from({ length: 440 }, () => ({ x: rnd(0, W), y: rnd(0, HOR - 80), r: rnd(1, 3), ph: rnd(0, 6) }));
const flakes = Array.from({ length: 420 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1.2, 3.4), v: rnd(.6, 1.4), ph: rnd(0, 6) }));
const drops = Array.from({ length: 360 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(.8, 1.3), l: rnd(10, 22) }));
let seaFish = 4, breakT = 45, mailT = 30, readT = 1, dolphin = 6;
const yacht = { x: 16000, y: 4700, dir: 1 };

// ---------- achievements ----------
const STATS = {};
const ACH = [
  ['fix5', '🔧', 'Мастер на все руки', 'Починить 5 любых вещей', 'fix', 5], ['paint5', '🎨', 'Маляры', 'Перекрасить 5 домиков', 'paint', 5],
  ['power3', '⚡', 'Электрик', 'Починить свет 3 раза', 'power', 3], ['car3', '🚗', 'Автомеханик', 'Починить 3 машины', 'cars', 3],
  ['plane2', '🛩️', 'Авиамеханик', 'Починить самолёт 2 раза', 'planes', 2], ['bridge1', '🌉', 'Мостостроители', 'Построить мост через речку', 'bridge', 1], ['wood3', '🪚', 'Плотник', 'Починить 3 деревянных дома', 'wood', 3],
  ['igloo3', '🧊', 'Строитель иглу', 'Построить 3 снежных дома', 'igloo', 3], ['log1', '🪵', 'Новоселье', 'Построить деревянный дом', 'logbuilt', 1],
  ['hut1', '🌲', 'Лесной домик', 'Построить шалаш', 'hut', 1], ['flow10', '🌷', 'Садовник', 'Посадить 10 цветов', 'flowers', 10],
  ['tree5', '🎄', 'Лесничий', 'Посадить 5 деревьев', 'trees', 5], ['mush20', '🍄', 'Грибник', 'Собрать 20 грибов', 'mush', 20],
  ['fish30', '🐟', 'Рыбаки', 'Поймать 30 рыбок', 'fish', 30], ['shell15', '🐚', 'Коллекционер', 'Собрать 15 ракушек', 'shells', 15],
  ['mail10', '✉️', 'Почтальон', 'Доставить 10 писем', 'mail', 10], ['tea5', '🫖', 'Гостеприимство', '5 чаепитий в гостях', 'tea', 5], ['help5', '💛', 'Добрый друг', 'Помочь жителям 5 раз', 'helped', 5], ['invent3', '🧱', 'Изобретатели', '3 изобретения в клубе', 'invent', 3],
  ['goal10', '⚽', 'Гол!', 'Забить 10 голов', 'goals', 10], ['chess5', '♟️', 'Гроссмейстер', 'Сыграть 5 партий в шахматы', 'chess', 5],
  ['volley10', '🏐', 'Волейболисты', '10 очков в волейболе', 'volley', 10], ['race1', '🏅', 'Чемпион', 'Провести соревнования по бегу', 'races', 1],
  ['bday5', '🎂', 'Именинники', 'Отметить 5 дней рождения', 'bday', 5], ['ny1', '🎆', 'С Новым годом!', 'Встретить Новый год', 'ny', 1],
  ['prep3', '🎀', 'Мастера праздников', 'Подготовить 3 праздника', 'prep', 3], ['trip10', '🚂', 'Путешественники', '10 поездок между городами', 'trips', 10],
  ['swim10', '🏊', 'Купальщики', 'Искупаться в море 10 раз', 'swim', 10], ['sand5', '🏰', 'Песочные замки', 'Построить 5 замков из песка', 'sand', 5],
  ['shop10', '🛒', 'Покупатели', 'Сделать 10 покупок', 'shop', 10], ['buycar1', '🔑', 'Новая машина', 'Купить машину в автосалоне', 'buycar', 1],
  ['snowman5', '☃️', 'Снеговики', 'Слепить 5 снеговиков', 'snowman', 5], ['movie3', '🍿', 'Киноманы', 'Посмотреть 3 фильма', 'movie', 3],
  ['order10', '👆', 'Командир', 'Дать 10 заданий', 'orders', 10],
  ['math10', '🧮', 'Помощник учителя', 'Решить 10 примеров', 'math', 10], ['fives10', '⭐', 'Отличники', 'Получить 10 пятёрок', 'fives', 10],
  ['summit5', '🏔️', 'Альпинисты', 'Подняться на вершину 5 раз', 'summit', 5], ['stars3', '🔭', 'Звездочёты', 'Посмотреть на звёзды 3 раза', 'stars', 3],
  ['story3', '🔥', 'Сказочники', 'Рассказать 3 истории у костра', 'stories', 3], ['cont3', '🏄', 'Пляжные игры', 'Провести 3 пляжных соревнования', 'contests', 3],
  ['basket10', '🏀', 'Баскетболисты', 'Забросить 10 мячей', 'basket', 10], ['berry20', '🫐', 'Ягодки', 'Собрать 20 ягод', 'berries', 20],
].map(([id, ic, ru, desc, key, n]) => ({ id, ic, ru, desc, key, n }));
const ACHS = new Set();
const achQueue = [];
function stat(k, n = 1) {
  STATS[k] = (STATS[k] || 0) + n;
  for (const a of ACH) if (a.key === k && !ACHS.has(a.id) && STATS[k] >= a.n) { ACHS.add(a.id); achQueue.push(a); }
}

// ---------- trains & planes ----------
function nextOf(V) { const o = V.order; let i = o.indexOf(V.at) + V.step; if (i < 0 || i >= o.length) { V.step *= -1; i = o.indexOf(V.at) + V.step; } return o[i]; }
function arrive(V, at) {
  V.state = 'stop'; V.at = at; V.t = V === JET ? 20 : 15;
  if (V.pax.length) news(`${V.icon} ${V.ru} прибыл: ${REG[at].name}! Приехали: ${V.pax.map(p => p.name).join(', ')}`);
  if (at === 'N' && Math.random() < .5) town.mail = Math.min(12, town.mail + 1);
}
function updateTrain() {
  const V = TRAIN;
  if (V.state === 'stop') { V.t -= DT; if (V.t <= 0) { V.next = nextOf(V); V.state = 'go'; V.dest = STN[V.next].x; V.dir = Math.sign(V.dest - V.x); V.at = null; } return; }
  const d = V.dest - V.x, ad = Math.abs(d);
  V.v = Math.min(620, V.v + 220 * DT, Math.max(45, Math.sqrt(2 * 240 * ad)));
  const step = Math.min(ad, V.v * DT); V.x += Math.sign(d) * step; V.wheel += step / 16;
  if (ad - step < .5) { V.x = V.dest; V.v = 0; arrive(V, V.next); }
}
function updateJet() {
  const J = JET;
  if (J.state === 'stop') { J.t -= DT; if (J.t < 3) J.prop += DT * 40; if (J.t <= 0) { J.next = JET_NEXT[J.at]; J.state = 'go'; J.path = jetPath(J.at, J.next); J.pi = 0; J.dir = Math.sign(STANDS[J.next] - STANDS[J.at]); J.at = null; } return; }
  const [tx, ty, , sp] = J.path[J.pi], dx = tx - J.x, dy = ty - J.y, d = Math.hypot(dx, dy), s = sp * DT;
  J.prop += DT * 40; J.air = J.y < 1088;
  if (d <= s) { J.x = tx; J.y = ty; J.pi++; if (J.pi >= J.path.length) { J.ang = 0; J.air = false; arrive(J, J.next); } return; }
  J.x += dx / d * s; J.y += dy / d * s;
  const ta = Math.atan2(dy, Math.abs(dx)); J.ang += (ta - J.ang) * Math.min(1, DT * 2);
}
function updateShip() {
  const S = SHIP;
  if (S.state === 'stop') { S.t -= DT; if (S.t <= 0) { S.next = nextOf(S); S.state = 'go'; S.path = shipPath(S.at, S.next); S.pi = 0; S.at = null; } return; }
  const [tx, ty] = S.path[S.pi], dx = tx - S.x, dy = ty - S.y, d = Math.hypot(dx, dy), s = 260 * DT;
  if (Math.abs(dx) > 2) S.dir = dx > 0 ? 1 : -1;
  if (d <= s) { S.x = tx; S.y = ty; S.pi++; if (S.pi >= S.path.length) arrive(S, S.next); return; }
  S.x += dx / d * s; S.y += dy / d * s;
}
const INTRO = { label: '🚶 гуляет', run: function* () { yield* wait(rnd(0, 3)); } };
// ---------- safety net: one broken task must never stop the whole town ----------
const ERRS = [];
function reportErr(e, c) {
  const msg = (c ? `${c.name} [${c.act && c.act.key}]: ` : '') + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' | ') : String(e));
  if (ERRS.length < 50) ERRS.push({ t: Math.round(T), msg });
  console.error('[town]', msg);
}
// stuck if position became NaN, or one task has run longer than a whole game day
function needsRescue(c) { return !isFinite(c.x) || !isFinite(c.y) || c.taskT > DAY_LEN; }
function rescue(c) {
  reportErr(new Error(`rescue: x=${c.x} y=${c.y} taskT=${Math.round(c.taskT)}`), c);
  try { interrupt(c); } catch (e) { reportErr(e, c); c.task = null; }
  try { leaveLodge(c); } catch (e) { }
  c.inside = null; c.room = null; c.hidden = false; c.sleeping = false; c.trip = null;
  for (const V of [TRAIN, JET, SHIP]) { const i = V.pax ? V.pax.indexOf(c) : -1; if (i >= 0) V.pax.splice(i, 1); }
  c.x = c.home.door.x + rnd(-20, 20); c.y = c.home.door.y + 14;
}
function safeUpdate() { try { update(); } catch (e) { reportErr(e); } }
function update() {
  clockT += DT; CUR_R = viewRegionSafe(); updateSun(); CUR_R = ev.region || CUR_R; updateWeather(); updateEvent();
  for (const c of chars) {
    let r; CUR_R = rg(c);
    try {
      if (!c.task) {
        c.pose = 'stand'; c.prop = null; c.hat = null; c.ordered = false; c.note = null; c.climb = 0; c.taskT = 0;
        if (c.morningOrder && !lateHour()) { c.order = { act: c.morningOrder.act, target: c.morningOrder.target }; c.morningOrder = null; say(c, pick(['Доброе утро! В путь!', 'Выспался! Теперь поехали!'])); }
        if (c.order) { const o = c.order; c.order = null; c.act = o.act; c.ordered = true; c.task = orderRun(c, o.act, o.target, o); }
        else if (c.invite) { const o = c.invite; c.invite = null; if (o.act.can(c, o.target)) { c.act = o.act; c.task = o.act.run(c, o.target); } else { c.act = ACT.walk; c.task = ACT.walk.run(c); } }
        else { c.act = T < 1.5 ? INTRO : chooseActivity(c); const tg = c.planTarget; c.planTarget = null; c.task = tg ? c.act.run(c, tg) : c.act.run(c); }
      }
      r = c.task.next(); c.taskT += DT; lifeTick(c);
      if (!r.done && needsRescue(c)) { rescue(c); r = { done: true }; }
    } catch (e) { reportErr(e, c); try { if (c.task) c.task.return(); } catch (e2) { } r = { done: true }; }
    if (r.done) { try { remember(c, c.act); } catch (e) { reportErr(e, c); } c.task = null; c.lastAct = c.act; c.act = null; c.ordered = false; }
    if (c.pose === 'walk') c.anim += DT;
    if (c.bubble) { c.bubbleT -= DT; if (c.bubbleT <= 0) c.bubble = null; }
    if (c.grade) { c.grade.t -= DT; if (c.grade.t <= 0) c.grade = null; }
    if (!c.trip) { if (rg(c) !== c.homeReg) c.awayT += DT; else c.awayT = 0; }
  }
  CUR_R = viewRegionSafe();
  socialTick(); growthTick(); storyTick(); tradeTick(); settleTick(); aiTick(); brainTick(); projectTick(); fxTick(); bedTick(); etalkTick(); routineTick(); decorTick(); hangTick(); helpTick(); parkTick();
  for (const g of igloos) if (g.state === 'melting') { g.fade -= DT / 6; if (g.fade <= 0) { g.state = 'site'; g.blocks = 0; g.pile = 0; g.fade = 1; } }
  breakT -= DT;
  if (breakT <= 0) {
    breakT = rnd(40, 75);
    if (FIX.filter(f => f.state !== 'ok').length < 3) {
      const cand = FIX.filter(f => f.state === 'ok' && canBreak(f)), wt = f => f.kind === 'toilet' ? 3 : f.kind === 'car' ? 1 : f.kind === 'wood' ? .6 : 1.2;
      let r = Math.random() * cand.reduce((s, f) => s + wt(f), 0);
      for (const f of cand) { r -= wt(f); if (r <= 0) { breakIt(f); break; } }
    }
  }
  for (const f of FIX) if (f.shine > 0) f.shine -= DT;
  for (const t of TOILETS) t.puddle = clamp(t.puddle + (t.state === 'broken' ? DT * .05 : -DT * .1), 0, 1);
  for (const h of HOLES) { h.jump = Math.max(0, h.jump - DT / 1.2); h.splash = Math.max(0, h.splash - DT); }
  for (const s of snowmen) if (WX.rain > .3) s.melt -= DT * .012 * WX.rain;
  for (let i = snowmen.length - 1; i >= 0; i--) if (snowmen[i].melt < .35 && !snowmen[i].builder) snowmen.splice(i, 1);
  for (let i = snowballs.length - 1; i >= 0; i--) {
    const b = snowballs[i]; b.t += DT / b.d;
    if (b.t >= 1) { snowballs.splice(i, 1); if (b.target && Math.random() < .6 && !b.target.bubble) say(b.target, pick(b.water ? ['Ой, мокро!', 'Брызги!', 'Ха-ха!'] : ['Ай!', 'Попал!', 'Ха-ха!', 'Ну, держись!']), 1.6); }
  }
  for (let i = fireworks.length - 1; i >= 0; i--) {
    const f = fireworks[i]; f.t += DT;
    if (!f.sparks) { f.y -= 700 * DT; if (f.y <= f.ty) { f.sparks = Array.from({ length: 36 }, (_, k) => ({ a: k / 36 * 6.28, v: rnd(120, 220) })); f.t = 0; } }
    else if (f.t > 2.2) fireworks.splice(i, 1);
  }
  updateTrain(); updateJet(); updateShip(); for (const L of [BERRIES]) for (const m of L) if (!m.on) { m.t -= DT; if (m.t <= 0) m.on = true; }
  updateBall(); for (const K of COURTS) updateCourt(K); updateBasket(BASK);
  for (const tb of CHESS) if (tb.mvT < 1) tb.mvT = Math.min(1, tb.mvT + DT * 2);
  for (const t of TREES) if (t.g != null && t.g < 1) t.g = Math.min(1, t.g + DT / 110);
  for (const t of PALMS) if (t.g < 1) t.g = Math.min(1, t.g + DT / 110);
  for (const b of BEDS) for (let i = b.f.length - 1; i >= 0; i--) { const f = b.f[i]; if (f.g < 1) f.g = Math.min(1, f.g + DT / 20); f.life -= DT; if (f.life < 0) { f.g -= DT / 6; if (f.g <= 0) b.f.splice(i, 1); } }
  for (const L of [MUSH, SHELLS]) for (const m of L) if (!m.on) { m.t -= DT; if (m.t <= 0) m.on = true; }
  mailT -= DT; if (mailT <= 0) { mailT = 45; town.mail = Math.min(12, town.mail + 1); }
  readT -= DT;
  if (readT <= 0) {
    readT = 1;
    for (const h of houses) if (h.mail && h.owner.inside === h && !h.owner.sleeping) { h.mail = false; say(h.owner, pick(['Ура! Письмо!', 'Открытка от друга!', 'Письмо от бабушки!', 'Мне письмо!'])); }
    if (achQueue.length) showAch(achQueue.shift());
  }
  if (dropPlane.on) { dropPlane.x -= 380 * DT; dropPlane.prop += DT * 40; if (dropPlane.x < (dropPlane.end == null ? -300 : dropPlane.end)) dropPlane.on = false; }
  for (const V of VOTES) if (V.flash > 0) V.flash -= DT;
  for (const k of clouds) { k.x += (k.v + WIND * 60) * DT; if (k.x > W + 300) k.x = -300; if (k.x < -300) k.x = W + 300; }
  for (const b of birds) { b.x += (b.v + WIND * 30) * DT; if (b.x > W + 200) { b.x = -200; b.y = rnd(150, 500); } if (b.x < -300) b.x = W + 100; }
  boat.x += boat.dir * 40 * DT; if (boat.x > 8700) boat.dir = -1; if (boat.x < 5200) boat.dir = 1;
  yacht.x += yacht.dir * 35 * DT; if (yacht.x > 21200) yacht.dir = -1; if (yacht.x < 14800) yacht.dir = 1;
  seaFish -= DT; if (seaFish < -1.4) seaFish = rnd(5, 10);
  dolphin -= DT; if (dolphin < -2) dolphin = rnd(5, 12);
}
function camFollow() {
  if (!follow) return;
  const [fx, fy] = follow.kind === 'char' ? [follow.o.x, follow.o.y - 40] : [follow.o.x, follow.o.y - 120];
  const tx = fx - VW / cam.s / 2, ty = fy - VH / cam.s / 2, k = Math.min(1, DT * 3);
  if (Math.abs(tx - cam.x) > 4000) { cam.x = tx; cam.y = ty; } else { cam.x += (tx - cam.x) * k; cam.y += (ty - cam.y) * k; }
  clampCam();
}

