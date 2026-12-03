// =====================================================================
// economy: town stores, smart objects, data-driven activities
// =====================================================================
// Every town has its own store. Animals produce goods (fish, grain, wood…),
// turn them into food (meals, bread) and eat it. Activities that make what the
// town is short of become more attractive, so the economy balances itself.
const RES = {
  meal: { ic: '🍲', ru: 'обеды', food: 3, target: 25 }, bread: { ic: '🍞', ru: 'хлеб', food: 2, target: 20 },
  fruit: { ic: '🍌', ru: 'фрукты', food: 1, target: 12 }, berry: { ic: '🫐', ru: 'ягоды', food: 1, target: 10 },
  fish: { ic: '🐟', ru: 'рыба', food: 1, target: 15 }, mush: { ic: '🍄', ru: 'грибы', food: 1, target: 10 },
  grain: { ic: '🌾', ru: 'зерно', target: 20 }, wood: { ic: '🪵', ru: 'брёвна', target: 30 },
};
const RES_CAP = 80;
const FOOD_ORDER = Object.keys(RES).filter(k => RES[k].food).sort((a, b) => RES[b].food - RES[a].food);   // best food first
const RAW_FOOD = ['fish', 'mush', 'berry', 'fruit'];
const STORE = {
  N: { meal: 15, bread: 10, fish: 6, mush: 0, berry: 0, fruit: 0, grain: 10, wood: 10 },
  S: { meal: 15, bread: 8, fish: 0, mush: 0, berry: 0, fruit: 12, grain: 8, wood: 4 },
  M: { meal: 15, bread: 8, fish: 0, mush: 0, berry: 6, fruit: 0, grain: 8, wood: 10 },
};
const ECON = { made: {}, eaten: 0, hungry: 0 };   // running totals for stats/news
function addRes(R, k, n = 1) {
  const S = STORE[R]; if (!S || !(k in S)) return 0;
  if (n > 0 && typeof scaledYield === 'function') n = scaledYield(R, k, n);
  const v = clamp(S[k] + n, 0, RES_CAP), d = v - S[k]; S[k] = v;
  if (d > 0) ECON.made[k] = (ECON.made[k] || 0) + d;
  return d;
}
const hasRes = (R, k, n = 1) => STORE[R] && STORE[R][k] >= n;
const foodIn = R => FOOD_ORDER.reduce((s, k) => s + STORE[R][k], 0);
const shortage = (R, k) => STORE[R] ? Math.max(0, 1 - STORE[R][k] / RES[k].target) : 0;

// ---------- eating: food needs are only satisfied when the town has food ----------
const EAT_UNIT = .3;   // one food item restores this much "food" need
// returns a multiplier for the food gain of this tick, consuming items from the store
function eatFactor(c, gain) {
  const R = rg(c), S = STORE[R]; if (!S) return 1;
  c.eatAcc = (c.eatAcc || 0) + gain;
  if (c.eatAcc < EAT_UNIT) return foodIn(R) > 0 ? 1 : .2;
  c.eatAcc -= EAT_UNIT;
  const k = FOOD_ORDER.find(q => S[q] > 0);
  if (k) { S[k]--; ECON.eaten++; return 1; }
  ECON.hungry++;
  if (!c.bubble && Math.random() < .3) say(c, pick(['Еды нет…', 'Пустые полки!', 'Кто-нибудь, приготовьте обед!']));
  return .2;
}

// ---------- smart objects: places that advertise what can be done there ----------
const OBJS = [];
function mkObj(o) { o.region = regionOf(o.x); o.users = []; o.w = o.w || 300; OBJS.push(o); return o; }
// farms (greenhouse in the north), bakeries, sawmills, the orchard and cafe kitchens
mkObj({ kind: 'farm', x: 7300, y: 2300, name: '🌾 Теплица', sign: 'ТЕПЛИЦА', w: 420, cap: 3, glass: true });
mkObj({ kind: 'farm', x: 18600, y: 1550, name: '🌾 Рисовое поле', sign: 'ПОЛЕ', w: 460, cap: 3 });
mkObj({ kind: 'farm', x: 36300, y: 2800, name: '🌾 Огород', sign: 'ОГОРОД', w: 420, cap: 3 });
mkObj({ kind: 'bakery', x: 5250, y: 2990, name: '🍞 Пекарня «Булочка»', sign: 'ПЕКАРНЯ', w: 340, cap: 2, wall: '#ffe9c8', roof: '#d9823b' });
mkObj({ kind: 'bakery', x: 17600, y: 2240, name: '🍞 Пекарня «Лепёшка»', sign: 'ПЕКАРНЯ', w: 340, cap: 2, wall: '#fff3d6', roof: '#e8a05a' });
mkObj({ kind: 'bakery', x: 34400, y: 2780, name: '🍞 Пекарня «Каравай»', sign: 'ПЕКАРНЯ', w: 340, cap: 2, wall: '#f3e2c8', roof: '#a8683c' });
mkObj({ kind: 'sawmill', x: 3300, y: 2050, name: '🪓 Лесопилка', sign: 'ЛЕСОПИЛКА', w: 380, cap: 2 });
mkObj({ kind: 'sawmill', x: 31300, y: 2300, name: '🪓 Лесопилка', sign: 'ЛЕСОПИЛКА', w: 380, cap: 2 });
mkObj({ kind: 'orchard', x: 20600, y: 1750, name: '🍌 Фруктовый сад', sign: 'САД', w: 460, cap: 3 });
for (const B of CAFES) mkObj({ kind: 'kitchen', x: B.x + 150, y: B.y + 20, name: '🍲 Кухня кафе', w: 200, cap: 2, hidden: true });
const objOf = (kind, R) => OBJS.find(o => o.kind === kind && o.region === R);
const objFree = o => o && o.users.length < o.cap;

// ---------- data-driven activities ----------
// A new mechanic is one defineAct call: where it happens (a smart object kind),
// what it uses and makes, how it feels (needs) and what the animal says.
function canPay(R, spec) {
  if (spec.uses) for (const [k, n] of Object.entries(spec.uses)) if (!hasRes(R, k, n)) return false;
  if (spec.usesAny && !spec.usesAny.some(k => hasRes(R, k))) return false;
  return true;
}
function pay(R, spec) {
  if (!canPay(R, spec)) return false;
  if (spec.uses) for (const [k, n] of Object.entries(spec.uses)) addRes(R, k, -n);
  if (spec.usesAny) { const k = spec.usesAny.slice().sort((a, b) => STORE[R][b] - STORE[R][a])[0]; addRes(R, k, -1); }
  return true;
}
const storeFull = (R, spec) => spec.makes && Object.keys(spec.makes).every(k => STORE[R][k] >= RES_CAP);
function defineAct(key, spec) {
  const a = {
    key, label: spec.label, icon: spec.icon, short: spec.short, w: spec.w || 1, makes: spec.makes, spec,
    region: spec.region, at: c => { const o = objOf(spec.obj, rg(c)); return o && [o.x, o.y]; },
    can: (c, tg) => { const o = tg && tg.kind === spec.obj ? tg : objOf(spec.obj, rg(c)); return !!o && objFree(o) && canPay(o.region, spec) && !storeFull(o.region, spec) && !(spec.dayOnly && isNight()); },
    *run(c, tg) {
      const o = tg && tg.kind === spec.obj ? tg : objOf(spec.obj, rg(c)); if (!o || !objFree(o)) return;
      o.users.push(c);
      try {
        if (spec.hat) c.hat = spec.hat;
        const slot = o.users.indexOf(c), n = o.cap;
        yield* walkTo(c, o.x - o.w / 2 + 60 + (o.w - 120) * (n > 1 ? slot / (n - 1) : .5), o.y + 30);
        c.dir = 1; c.pose = spec.pose || 'work'; if (spec.prop) c.prop = spec.prop;
        if (spec.start) say(c, pick(spec.start));
        const dur = rnd(...(spec.dur || [20, 32])); let t = 0, next = spec.every || 4, made = 0;
        while (t < dur) {
          t += DT; next -= DT;
          if (next <= 0) {
            next = spec.every || 4;
            if (!pay(o.region, spec)) { say(c, spec.empty || 'Закончилось сырьё!'); break; }
            for (const [k, n2] of Object.entries(spec.makes || {})) made += addRes(o.region, k, n2);
            if (spec.onStep) spec.onStep(o, c);
            o.shine = 1;
            if (!c.bubble && Math.random() < .35) say(c, pick(spec.lines));
          }
          if (o.done) break;
          yield;
        }
        if ((made || spec.onStep) && spec.done) { c.pose = 'wave'; say(c, spec.done(made)); yield* wait(1.6); }
        stat(key);
      } finally { const i = o.users.indexOf(c); if (i >= 0) o.users.splice(i, 1); c.pose = 'stand'; c.hat = null; c.prop = null; }
    },
  };
  ACT[key] = a;
  if (spec.sat) SAT[key] = spec.sat;
  if (spec.traits) for (const [t, m] of Object.entries(spec.traits)) TRAITS[t].w[key] = m;
  return a;
}

defineAct('farm', { obj: 'farm', label: '🌾 работает на огороде', icon: '🌾', short: 'Огород', w: 1.1, dur: [22, 36], every: 6, makes: { grain: 1 }, dayOnly: true,
  sat: { work: 1.3, energy: -.3 }, traits: { worker: 2.5, helper: 1.8, lazy: .5, kind: 1.3 }, hat: 'straw',
  start: ['Пора полоть грядки!', 'Полью урожай!'], lines: ['Колосок к колоску!', 'Хороший урожай!', 'Растите, растите!'], done: n => `Собрал ${n} 🌾!`, empty: 'Всё собрано!' });
defineAct('bake', { obj: 'bakery', label: '🍞 печёт хлеб', icon: '🍞', short: 'Печь хлеб', w: 1, dur: [18, 28], every: 5, uses: { grain: 1 }, makes: { bread: 2 },
  sat: { work: 1.3, food: .3 }, traits: { sweet: 2.5, worker: 1.8, kind: 1.4 }, hat: 'chef',
  start: ['Замешиваю тесто!'], lines: ['Пахнет хлебушком!', 'Румяная корочка!', 'Горячие булочки!'], done: n => `Испёк ${n} 🍞!`, empty: 'Мука закончилась!' });
defineAct('cook', { obj: 'kitchen', label: '🍲 готовит обед в кафе', icon: '🍲', short: 'Готовить', w: 1.1, dur: [18, 28], every: 5, usesAny: RAW_FOOD, makes: { meal: 2 },
  sat: { work: 1.3, social: .3 }, traits: { kind: 2, sweet: 1.8, helper: 1.6, worker: 1.4 }, hat: 'chef',
  start: ['Что сегодня на обед?'], lines: ['Вкусный суп!', 'Помешиваю…', 'Обед почти готов!', 'Добавлю специй!'], done: n => `Приготовил ${n} 🍲!`, empty: 'Продукты закончились!' });
defineAct('lumber', { obj: 'sawmill', label: '🪓 работает на лесопилке', icon: '🪓', short: 'Лесопилка', w: .9, dur: [20, 32], every: 5, makes: { wood: 1 }, dayOnly: true,
  sat: { work: 1.5, energy: -.5 }, traits: { worker: 2.5, sporty: 1.6, helper: 1.5, lazy: .4, shy: 1.2 }, hat: 'hardhat',
  start: ['За работу!'], lines: ['Вжик-вжик!', 'Ровное бревно!', 'Тук-тук топориком!'], done: n => `Напилил ${n} 🪵!`, empty: 'Склад полон!' });
defineAct('fruit', { obj: 'orchard', label: '🍌 собирает фрукты', icon: '🍌', short: 'Фрукты', w: 1, dur: [18, 28], every: 4, makes: { fruit: 1 }, dayOnly: true,
  sat: { work: .9, fun: .4, food: .2 }, traits: { curious: 1.8, sweet: 2, cheerful: 1.3 },
  start: ['Пойду за бананами!'], lines: ['Какой спелый!', 'Ням!', 'Полная корзинка!'], done: n => `Собрал ${n} 🍌!`, empty: 'Корзинки полны!' });

// existing activities that already produce something: tell the economy about it
ACT.fish.makes = { fish: 1 }; ACT.mushroom.makes = { mush: 1 }; ACT.berries.makes = { berry: 1 };
const GATHER_RES = { mush: 'mush', berries: 'berry' };   // stat keys used by the gather activity

// activities that make what the town lacks get a bonus; eating places are skipped when there is no food
function econMul(c, a) {
  const R = rg(c);
  let m = 1;
  if (a.makes && STORE[R]) {
    let s = 0, over = true;
    for (const k of Object.keys(a.makes)) { s = Math.max(s, shortage(R, k)); if (STORE[R][k] < RES[k].target * 1.5) over = false; }
    m *= over ? .25 : 1 + 4 * s;   // plenty in store: little reason to make more
  }
  const sat = satOf(a);
  if (sat && sat.food > .5 && STORE[R] && foodIn(R) === 0) m *= .3;
  return m;
}
