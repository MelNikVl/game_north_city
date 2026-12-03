// =====================================================================
// inner life: needs, friendships, memories
// =====================================================================
// needs go from 0 (very low) to 1 (fully satisfied) and slowly drop over the day
const NEEDS = [['food', '🍎', 'Сытость'], ['energy', '⚡', 'Бодрость'], ['social', '💬', 'Общение'], ['fun', '🎈', 'Веселье'], ['work', '🛠️', 'Дело']];
const NEED_DECAY = .0026;   // per game second: a full need halves in about half a day
const NEED_GAIN = .015;     // per game second at satisfaction 1
// how much each activity satisfies each need, per second (negative = tiring)
const SAT = {
  cafe: { food: 1.6, social: .5 }, shop: { food: 1.1 }, icecream: { food: 1.2, fun: .5 }, fish: { food: .7, fun: .3, work: .3 },
  mushroom: { food: .7, fun: .4 }, berries: { food: .7, fun: .4 }, shells: { fun: .8 }, visit: { food: .6, social: 1.6 }, host: { food: .5, social: 1.6 },
  home: { energy: 1.4, food: .9 }, hotel: { energy: 1.4, food: .6 }, sunbathe: { energy: .9, fun: .4 }, phone: { social: 1.1 },
  chess: { social: .7, fun: .7 }, volley: { fun: 1.3, social: .5, energy: -.4 }, football: { fun: 1.3, social: .5, energy: -.5 }, basket: { fun: 1.3, social: .4, energy: -.4 },
  snowball: { fun: 1.4, social: .4, energy: -.3 }, sled: { fun: 1.4, energy: -.2 }, skate: { fun: 1.3, energy: -.3 }, swim: { fun: 1.2, energy: -.3 },
  para: { fun: 1.6 }, plane: { fun: 1.4 }, car: { fun: 1.1 }, buycar: { fun: .9 }, hike: { fun: 1.1, energy: -.5 }, stars: { fun: 1.1 },
  snowman: { fun: 1.1 }, sandcastle: { fun: 1.1 }, walk: { fun: .3 }, trip: { fun: .7, social: .3 }, watch: { fun: .7, social: .7 },
  office: { work: 1.4, energy: -.3 }, teacher: { work: 1.4, social: .4, energy: -.3 }, student: { work: .9, social: .5 }, seller: { work: 1.3, social: .3 },
  mail: { work: 1.4, energy: -.2 }, repair: { work: 1.6, energy: -.3 }, igloo: { work: 1.3, energy: -.3 }, hut: { work: 1.3, energy: -.3 },
  logs: { work: 1.4, energy: -.4 }, trees: { work: 1.1 }, flowers: { work: 1, fun: .3 }, paint: { work: 1.2 }, prepare: { work: 1.3, social: .5 }, vote: { work: .5 },
};
const EVENT_SAT = { social: 1.3, fun: 1.3 };   // any town holiday
const satOf = a => a ? (a.event ? EVENT_SAT : SAT[a.key]) : null;
// character traits change how fast needs drop
const NEED_BASE = { energy: .6 };   // energy drains slower: it is mostly restored at night
const DECAY_MUL = { sweet: { food: 1.4 }, lazy: { energy: 1.4, work: .6 }, kind: { social: 1.3 }, cheerful: { social: 1.2, fun: 1.3 }, shy: { social: .7 },
  naughty: { fun: 1.3, work: .7 }, sporty: { fun: 1.2, energy: .8 }, worker: { work: 1.5 }, helper: { work: 1.3, social: 1.1 }, free: { fun: 1.2 } };
const NEED_LINES = { food: ['Хочу кушать!', 'Животик урчит…', 'Чего бы съесть?'], energy: ['Ох, устал…', 'Отдохнуть бы…', 'Глазки закрываются…'],
  social: ['Скучно одному…', 'С кем бы поболтать?', 'Где мои друзья?'], fun: ['Ску-учно!', 'Хочу поиграть!', 'Чем бы заняться?'], work: ['Хочу сделать что-то полезное!', 'Руки чешутся поработать!'] };
const gameDay = () => Math.floor(clockT / DAY_LEN) + 1;
function initLife(c) {
  c.needs = {}; for (const [k] of NEEDS) c.needs[k] = rnd(.55, .95);
  c.rel = {};    // other char id -> friendship 0..1
  c.mem = [];    // recent memories, newest last
}
for (const c of chars) initLife(c);
const relOf = (c, o) => c.rel[o.id] || 0;
function befriend(a, b, amt) {
  if (!a || !b || a === b) return;
  // the closer the friends, the slower it grows further
  a.rel[b.id] = Math.min(1, relOf(a, b) + amt * (1 - relOf(a, b) * .8)); b.rel[a.id] = Math.min(1, relOf(b, a) + amt * (1 - relOf(b, a) * .8));
}
function bestFriends(c, n = 3) { return Object.entries(c.rel).filter(([, v]) => v >= .15).sort((x, y) => y[1] - x[1]).slice(0, n).map(([id, v]) => [chars[id], v]); }
function remember(c, a) {
  if (!a || !a.key || ['walk', 'goto', 'shelter', 'sleep', 'home', 'phone', 'watch'].includes(a.key)) return;
  const near = chars.filter(o => o !== c && !o.hidden && o.act === a && dist(o.x, o.y, c.x, c.y) < 400).sort((x, y) => relOf(c, y) - relOf(c, x))[0];
  const base = (a.labelFn ? a.labelFn(c) : a.label).replace(/^\S+\s/, '');
  const text = near ? `${base} (с ${near.name})` : base;
  const last = c.mem[c.mem.length - 1];
  if (last && last.text === text) return;
  rememberText(c, a.icon || '•', text);
}
function mood(c) { let s = 0; for (const [k] of NEEDS) s += c.needs[k]; s /= NEEDS.length; return s > .7 ? ['😊', 'Отлично'] : s > .5 ? ['🙂', 'Хорошо'] : s > .3 ? ['😐', 'Так себе'] : ['😟', 'Грустно']; }
function lowestNeed(c) { let b = null; for (const [k] of NEEDS) if (!b || c.needs[k] < c.needs[b]) b = k; return b; }
// called every update for each animal
function lifeTick(c) {
  const sat = satOf(c.act), asleep = c.sleeping;
  for (const [k] of NEEDS) {
    let d = NEED_DECAY * (NEED_BASE[k] || 1); for (const t of c.traits) d *= (DECAY_MUL[t] && DECAY_MUL[t][k]) || 1;
    if (asleep) d *= k === 'food' ? .3 : 0;
    let v = c.needs[k] - d * DT;
    if (sat && sat[k]) { let g = sat[k] * NEED_GAIN * DT; if (k === 'food' && g > 0) g *= eatFactor(c, g); v += g; }
    if (asleep && k === 'energy') v += 2.2 * NEED_GAIN * DT;
    c.needs[k] = clamp(v, 0, 1);
  }
  if (!asleep && !c.bubble && !c.hidden && Math.random() < DT * .015) { const k = lowestNeed(c); if (c.needs[k] < .22) say(c, pick(NEED_LINES[k])); }
}
// friendship grows when animals spend time close together
let socialT = 0;
function socialTick() {
  socialT -= DT; if (socialT > 0) return; socialT = 1;
  // friendships slowly fade if animals never meet
  for (const c of chars) for (const id in c.rel) { c.rel[id] -= .00012; if (c.rel[id] <= 0) delete c.rel[id]; }
  const L = chars.filter(c => !c.hidden && !c.sleeping);
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j];
    if (a.inside !== b.inside || Math.abs(a.x - b.x) > 170 || dist(a.x, a.y, b.x, b.y) > 170) continue;
    const together = a.act && a.act === b.act;
    befriend(a, b, together ? .0035 : .0007);
    if (together) { a.needs.social = Math.min(1, a.needs.social + .006); b.needs.social = Math.min(1, b.needs.social + .006); }
  }
}
// pick whom to visit: friends first, but sometimes someone new
function pickFriend(c, L) {
  if (!L.length) return null;
  const ws = L.map(o => .15 + relOf(c, o) * 3 + (o.inside === o.home ? .5 : 0) + (c.makeUpWith === o ? 8 : 0));
  let r = Math.random() * ws.reduce((s, w) => s + w, 0);
  for (let i = 0; i < L.length; i++) { r -= ws[i]; if (r <= 0) return L[i]; }
  return L[0];
}
// activities that answer low needs get a much bigger chance
function needMul(c, a) {
  const sat = satOf(a); if (!sat) return 1;
  let m = 1;
  if (a.key === 'visit' && c.makeUpWith) m *= 3;   // wants to make up with a friend
  for (const [k] of NEEDS) { const s = sat[k]; if (!s) continue; const def = 1 - c.needs[k]; if (s > 0) m += 6 * s * def * def; else if (c.needs.energy < .3) m *= .3; }
  return m;
}

// ---------- choosing ----------
const regionOk = (a, c) => { const r = typeof a.region === 'function' ? a.region(c) : a.region; return !r || r === rg(c); };
// ---------- bedtime: everyone has their own, between 22:00 and midnight ----------
function bedHour(c) {
  if (c.bedH == null) { const r = (Math.sin(c.seed * 91.7) * 43758.5) % 1, u = Math.abs(r); c.bedH = has(c, 'lazy') ? 21.5 + u * .6 : has(c, 'naughty') ? 22.6 + u * .8 : 21.6 + u * 1.6; }   // when they set off home: the walk takes a while, so they are in bed by 22–24
  return c.bedH;
}
const nightHour = () => { const h = tod().hour; return h < 12 ? h + 24 : h; };   // 21…30
const pastBedtime = c => isNight() && nightHour() >= bedHour(c);
const nightOwl = c => has(c, 'worker') && (c.seed * 13.7) % 1 < .5;
// jobs that go on at night (and trips, holidays): they are not sent to bed
const NIGHT_OK = () => [ACT.sleep, ACT.bake, ACT.prepare, ACT.stars, ACT.trip, ACT.shelter, ACT.hotel].filter(Boolean);
let bedT = 0;
function bedTick() {
  bedT -= DT; if (bedT > 0) return; bedT = 1;
  const ok = NIGHT_OK();
  for (const c of chars) {
    CUR_R = rg(c); if (!isNight()) { c.bedDone = false; continue; }
    if (c.bedDone || c.sleeping || c.hidden || c.ordered || c.order || c.trip || !pastBedtime(c)) continue;
    if (ok.includes(c.act)) continue;
    if ((ev.type && evRegion() === rg(c)) || (ev.prep && (ev.prep.region || 'N') === rg(c) && c.act === ACT.prepare)) continue;   // a holiday: stay up!
    if (!canInterrupt(c)) continue;
    c.bedDone = true; interrupt(c);
    if (!c.bubble && Math.random() < .5) say(c, pick(['Ой, уже поздно!', 'Пора в кроватку!', 'Ааах… спать хочется']));
  }
  CUR_R = viewRegionSafe();
}
function chooseActivity(c) {
  const R = rg(c);
  if (weather(R).bad) return ACT.shelter;
  if (ev.type && evRegion() === R) {
    const keen = c.wantEvent || (ev.type === 'birthday' && c === ev.who) || Math.random() < (has(c, 'cheerful') ? .7 : has(c, 'shy') ? .15 : .35);
    if (keen) { c.wantEvent = false; const a = ACT[ev.type]; if (a.can(c)) return a; }
  }
  c.wantEvent = false;
  if (c.morningOrder && lateHour()) return ACT.sleep;   // a late order waits for the morning (giveOrder)
  if (isNight()) {
    if (pastBedtime(c)) {
      if (nightOwl(c) && Math.random() < .5 && ACT.bake.can(c)) return ACT.bake;   // somebody bakes bread for the morning
      if (has(c, 'naughty') && Math.random() < .15) { if (!c.bubble) say(c, 'Не хочу спать!'); } else return ACT.sleep;
    } else if (Math.random() < (has(c, 'lazy') ? .25 : .06)) return ACT.sleep;   // a few sleepy ones go to bed early
  }
  if (R !== c.homeReg && c.awayT > 150 && Math.random() < .55 && ACT.trip.can(c)) return ACT.trip;
  // exhausted: go rest (home, or a hotel when away)
  if (c.needs.energy < .12 && Math.random() < .8) { const a = R === c.homeReg ? ACT.home : ACT.hotel; if (a.can(c)) return a; }
  const lunch = lunchAct(c); if (lunch) return lunch;   // the lunch break (05k-routine.js)
  const planned = brainPick(c); if (planned) return planned;   // a step of the AI's plan for today (05g-brain.js)
  const list = Object.values(ACT).filter(a => a.auto !== false && !a.event && a !== c.lastAct && regionOk(a, c) && a.can(c));
  const ws = list.map(a => { const p = a.at && a.at(c); const d = p ? dist(p[0], p[1], c.x, c.y) : 0; return a.w * traitMul(c, a) * needMul(c, a) * econMul(c, a) * routineMul(c, a) / (1 + d / 2600); });
  let r = Math.random() * ws.reduce((s, w) => s + w, 0);
  for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
  return ACT.walk;
}
function giveOrder(c, act, target) {
  stat('orders');
  const o = { act, target }, busy = c.task && !canInterrupt(c);
  if (has(c, 'willful') && Math.random() < .35) o.sulk = rnd(3, 5);
  else if (has(c, 'naughty') && Math.random() < .3) o.prank = true;
  // late in the evening a trip to another town waits till the morning: sleep first
  const far = act === ACT.trip ? (target && target.region) || (rg(c) !== c.homeReg ? c.homeReg : null) : actRegion(act, target, c);
  if (lateHour() && far && far !== rg(c) && !c.trip) {
    c.morningOrder = { act, target }; c.order = null;
    if (!busy) interrupt(c);
    say(c, `Уже поздно! Сейчас посплю, а утром — в путь: ${REG[far].name}!`, 4); return;
  }
  c.morningOrder = null; c.order = o;
  if (!busy) {
    interrupt(c);
    say(c, o.sulk ? pick(['Я сам решу!', 'Хм-м… не хочу!', 'Ну-у…']) : o.prank ? 'Хи-хи! Сейчас, только пошалю!' : has(c, 'helper') ? pick(['С радостью!', 'Уже бегу помогать!']) : has(c, 'lazy') ? pick(['Ну ла-адно…', 'Иду-иду…']) : pick(['Хорошо!', 'Иду!', 'Сейчас!', 'Есть!']));
  } else say(c, 'Сейчас, только доеду!');
}
for (const [k, a] of Object.entries(ACT)) a.key = k;

