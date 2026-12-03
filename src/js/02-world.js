// =====================================================================
// characters & houses
// =====================================================================
const SPEC = {
  penguin: { ru: 'пингвин', speed: 125, h: 58, head: [6, -52], hand: [17, -24], draw: drawPenguin },
  seal:    { ru: 'морской котик', speed: 105, h: 46, head: [17, -41], hand: [15, -8], draw: drawSeal },
  bear:    { ru: 'белый мишка', speed: 140, h: 70, head: [6, -64], hand: [21, -24], draw: drawBear },
  deer:    { ru: 'олень', speed: 165, h: 78, head: [24, -69], hand: [33, -52], draw: drawDeer },
  monkey:  { ru: 'обезьянка', speed: 150, h: 64, head: [6, -56], hand: [18, -26], draw: drawMonkey },
  turtle:  { ru: 'черепаха', speed: 85, h: 46, head: [27, -34], hand: [20, -12], draw: drawTurtle },
  panda:   { ru: 'панда', speed: 115, h: 70, head: [6, -64], hand: [21, -24], draw: drawPanda },
  camel:   { ru: 'верблюд', speed: 150, h: 82, head: [26, -80], hand: [34, -56], draw: drawCamel },
  snake:   { ru: 'змейка', speed: 110, h: 60, head: [17, -60], hand: [26, -30], draw: drawSnake },
  fox:     { ru: 'лисёнок', speed: 160, h: 66, head: [6, -60], hand: [18, -24], draw: drawFox },
  hedgehog:{ ru: 'ёжик', speed: 110, h: 46, head: [10, -36], hand: [16, -14], draw: drawHedgehog },
  owl:     { ru: 'совёнок', speed: 120, h: 66, head: [4, -60], hand: [18, -26], draw: drawOwl },
  beaver:  { ru: 'бобрёнок', speed: 125, h: 62, head: [6, -56], hand: [17, -24], draw: drawBeaver },
};
const TRAITS = {
  smart:    { ic: '🧠', ru: 'умный', w: { teacher: 3, student: 2, chess: 4, office: 1.5 }, lines: ['Я всё посчитал!', 'Интересный факт!', 'Хм, подумаю…', 'Я прочитал книжку!'] },
  pretty:   { ic: '🌸', ru: 'красивый', w: { shop: 3, flowers: 3, visit: 1.5, swim: 1.5, sunbathe: 2, paint: 3 }, lines: ['Какой я красивый!', 'Новый шарфик — красота!', 'Причешусь…', 'Я сегодня нарядный!'] },
  kind:     { ic: '💖', ru: 'добрый', w: { visit: 4, prepare: 2, repair: 1.5, flowers: 2, paint: 2 }, lines: ['Всем привет!', 'Давай дружить!', 'Обнимашки!', 'Ты мой друг!'] },
  helper:   { ic: '🤝', ru: 'помогающий', w: { repair: 3.5, igloo: 2.5, hut: 2, logs: 3, prepare: 3.5, mail: 2.5, trees: 1.5 }, lines: ['Я помогу!', 'Чем помочь?', 'Вместе быстрее!'] },
  willful:  { ic: '😤', ru: 'своенравный', w: { car: 2, plane: 1.6, buycar: 2, walk: 1.5 }, lines: ['Я сам решу!', 'Хочу — и всё!', 'Сделаю по-своему!'] },
  naughty:  { ic: '😜', ru: 'непослушный', w: { snowball: 3.5, sled: 2, football: 1.5, office: .3, student: .4 }, lines: ['Хи-хи!', 'А вот и не поймаешь!', 'Бе-бе-бе!'] },
  free:     { ic: '🕊️', ru: 'свободолюбивый', w: { trip: 4, plane: 3, para: 3, car: 1.5, walk: 1.5, office: .3, student: .4, seller: .3 }, lines: ['Хочу путешествовать!', 'Свобода!', 'Куда бы поехать?'] },
  cheerful: { ic: '😄', ru: 'весёлый', w: { sled: 2, skate: 2, snowball: 1.5, volley: 1.5, football: 1.5 }, lines: ['Ха-ха!', 'Как весело!', 'Ура-а!', 'Тра-ля-ля!'] },
  lazy:     { ic: '😴', ru: 'соня', w: { home: 3, cafe: 2, sunbathe: 3, hotel: 2, office: .5 }, lines: ['Ааах… зеваю', 'Полежать бы…', 'Ещё пять минуточек…'] },
  sporty:   { ic: '💪', ru: 'спортивный', w: { football: 4, volley: 4, skate: 2, sled: 1.5, swim: 2 }, lines: ['Физкульт-привет!', 'Побежали!', 'Зарядка!'] },
  curious:  { ic: '🔍', ru: 'любопытный', w: { trip: 2, mushroom: 2.5, shells: 2.5, walk: 2, phone: 1.5 }, lines: ['А что это?', 'Интересно!', 'А почему?'] },
  worker:   { ic: '🛠️', ru: 'трудолюбивый', w: { office: 3, seller: 3, logs: 2, igloo: 1.5, repair: 1.5 }, lines: ['Работа не ждёт!', 'Сделаю на отлично!'] },
  shy:      { ic: '🙈', ru: 'стеснительный', w: { phone: 2.5, home: 2, fish: 2, chess: 1.5 }, lines: ['Ой…', 'Привет… (тихо)', 'Я немножко стесняюсь'] },
  sweet:    { ic: '🍰', ru: 'сладкоежка', w: { cafe: 3, icecream: 4, shop: 2 }, lines: ['Хочу пирожное!', 'Мороженка!', 'Ням-ням!'] },
};
const CAST_ALL = [['penguin', 'Пип', 'cheerful curious'], ['penguin', 'Ляля', 'pretty kind'], ['penguin', 'Тоша', 'smart shy'], ['penguin', 'Кузя', 'naughty sporty'], ['penguin', 'Пуговка', 'sweet kind'],
  ['seal', 'Тюля', 'lazy sweet'], ['seal', 'Буля', 'helper worker'], ['seal', 'Ластик', 'naughty free'], ['seal', 'Мира', 'pretty smart'], ['seal', 'Шлёп', 'cheerful lazy'],
  ['bear', 'Умка', 'helper kind'], ['bear', 'Потап', 'worker willful'], ['bear', 'Снежка', 'pretty sporty'], ['bear', 'Бублик', 'sweet cheerful'], ['bear', 'Мишутка', 'willful naughty'],
  ['deer', 'Олли', 'free curious'], ['deer', 'Веточка', 'helper smart'], ['deer', 'Рогалик', 'sporty free'], ['deer', 'Звёздочка', 'pretty cheerful'], ['deer', 'Копытце', 'worker shy'],
  ['monkey', 'Чипа', 'naughty cheerful'], ['monkey', 'Бонго', 'sporty free'], ['monkey', 'Кокос', 'curious sweet'], ['monkey', 'Манго', 'kind pretty'],
  ['turtle', 'Шуша', 'smart lazy'], ['turtle', 'Лагуна', 'kind helper'], ['turtle', 'Галька', 'willful worker'], ['turtle', 'Тихоня', 'shy smart'],
  ['monkey', 'Бананчик', 'cheerful sweet'], ['turtle', 'Кругляш', 'kind lazy'],
  ['panda', 'Бамбук', 'lazy kind'], ['panda', 'Пухляш', 'sweet cheerful'], ['panda', 'Мэй', 'pretty smart'], ['panda', 'Тофу', 'shy worker'],
  ['camel', 'Горбик', 'worker willful'], ['camel', 'Сахара', 'free curious'], ['camel', 'Финик', 'sweet helper'],
  ['snake', 'Шнурок', 'naughty sporty'], ['snake', 'Зигзаг', 'cheerful free'], ['snake', 'Ленточка', 'pretty kind'],
  ['fox', 'Рыжик', 'naughty curious'], ['fox', 'Лисичка', 'pretty smart'], ['fox', 'Хвостик', 'sporty cheerful'], ['fox', 'Огонёк', 'free willful'],
  ['hedgehog', 'Колючка', 'helper kind'], ['hedgehog', 'Ёжка', 'shy sweet'], ['hedgehog', 'Пых', 'lazy cheerful'], ['hedgehog', 'Иголочка', 'worker pretty'],
  ['owl', 'Ухти', 'smart shy'], ['owl', 'Совушка', 'smart kind'], ['owl', 'Филя', 'curious lazy'], ['owl', 'Луняша', 'pretty free'],
  ['beaver', 'Бобрик', 'worker helper'], ['beaver', 'Зубастик', 'sporty naughty'], ['beaver', 'Чурбачок', 'helper cheerful'], ['beaver', 'Брёвнышко', 'worker sweet']];
// 15 animals in every town. These ones left (older saves are converted on load: see castMigrate)
const RETIRED = new Set(['Пуговка', 'Ластик', 'Шлёп', 'Мишутка', 'Копытце', 'Бананчик', 'Кругляш', 'Тофу', 'Финик', 'Шнурок', 'Брёвнышко']);
const CAST = CAST_ALL.filter(r => !RETIRED.has(r[1]));
const ROOFS = ['#e06a5a', '#4d96ff', '#6bcb77', '#b983ff', '#ffb347'];
const WINS = { panda: { x: -85, y: -115, w: 46, h: 42 }, camel: { x: -72, y: -96, w: 40, h: 34 }, snake: { x: -82, y: -106, w: 42, h: 38 }, fox: { x: -84, y: -118, w: 44, h: 40 }, hedgehog: { x: -84, y: -102, w: 44, h: 40 }, owl: { x: -28, y: -238, w: 56, h: 50 }, beaver: { x: -84, y: -96, w: 44, h: 38 }, penguin: { x: -80, y: -110, w: 50, h: 46 }, bear: { x: -92, y: -100, w: 46, h: 40 }, deer: { x: -24, y: -150, w: 48, h: 40 }, seal: { x: -78, y: -98, w: 44, h: 44 },
  monkey: { x: -82, y: -270, w: 50, h: 44 }, turtle: { x: -92, y: -150, w: 46, h: 42 } };
const houses = [], SPI = {};
const chars = CAST.map(([sp, name, tr], i) => {
  const k = SPI[sp] = (SPI[sp] == null ? 0 : SPI[sp] + 1);
  let hx, hy;
  if (sp === 'penguin') { hx = 1300 + k * 440; hy = 3300; }
  else if (sp === 'bear') { hx = 3600 + k * 440; hy = 3300; }
  else if (sp === 'deer') { hx = 1300 + k * 440; hy = 3810; }
  else if (sp === 'seal') { hx = 5700 + k * 440; hy = 4720; }
  else if (sp === 'monkey') { hx = 14800 + k * 700; hy = 3050; }
  else if (sp === 'turtle') { hx = 18350 + k * 700; hy = 3050; }
  else if (sp === 'panda') { hx = 22600 + k * 650; hy = 1950; }
  else if (sp === 'camel') { hx = 22750 + k * 780; hy = 2720; }
  else if (sp === 'snake') { hx = 22750 + k * 780; hy = 3320; }
  else if (sp === 'fox') { hx = 30600 + k * 800; hy = 3400; }
  else if (sp === 'hedgehog') { hx = 33800 + k * 800; hy = 3400; }
  else if (sp === 'owl') { hx = 30600 + k * 800; hy = 4100; }
  else { hx = 33800 + k * 800; hy = 4100; }
  return mkChar(sp, name, tr, hx, hy, i);
});
// one animal with its own house (also used for newcomers who move in later)
function mkChar(sp, name, tr, hx, hy, i) {
  const c = { id: i, sp, name, spec: SPEC[sp], dir: 1, pose: 'stand', prop: null, hat: null, anim: 0,
    speed: SPEC[sp].speed * rnd(.92, 1.08), seed: Math.random() * 10, scarf: SCARF[i % SCARF.length],
    hidden: false, inside: null, task: null, act: null, lastAct: null, bubble: null, bubbleT: 0, chute: 0, inBooth: false,
    wantEvent: false, order: null, ordered: false, sleeping: false, skate: false, bucket: 0, sb: false, liftY: 0,
    traits: tr.split(' '), homeReg: regionOf(hx), awayT: 0, climb: 0, note: null, invite: null, trip: null, room: null, basket: 0, team: null, jersey: null };
  const door = sp === 'monkey' ? { x: hx + 85, y: hy + 6 } : sp === 'turtle' ? { x: hx + 72, y: hy + 6 } : { x: hx, y: hy + 6 };
  const hs = { id: 'house' + i, kind: 'house', sp, owner: c, x: hx, y: hy, roof: ({ seal: '#9fd8e0', monkey: '#e8b878', turtle: '#9fe0c8', panda: '#c9e6a0', camel: '#e8a05a', snake: '#e8b47a', fox: '#7cbf5a', hedgehog: '#e8904a', owl: '#9b7a55', beaver: '#a8794f' })[sp] || ROOFS[(i * 3) % 5], cap: ROOFS[(i * 3) % 5], door, painter: null, paintP: null, win: WINS[sp], ph: Math.random() * 6, region: regionOf(hx), mail: false, guest: null };
  houses.push(hs); c.home = hs;
  c.x = hx + rnd(-60, 60); c.y = hy + rnd(30, 90);
  return c;
}
function traitLine(c) { return pick(TRAITS[pick(c.traits)].lines); }
function traitMul(c, a) { let m = 1; for (const t of c.traits) m *= (TRAITS[t].w[a.key] || 1); return m; }
const has = (c, t) => !!c.traits && c.traits.includes(t);
function say(c, t, sec = 2.6) { c.bubble = t; c.bubbleT = sec; }
const town = { fish: 6, fixed: 0, built: 0, mush: 0, mail: 3 };

// trees & lamps
const TREES = [];
const BLOCKS = [[1500, 2700, 6250, 3080], [5450, 3690, 6450, 4260], [2650, 2250, 3620, 2600], [6880, 1260, 8650, 1640], [3900, 780, 5100, 1030], [5700, 2650, 6250, 3080]];
function treeOk(x, y) {
  if (x > 8900) return false;
  if (Math.abs(y - ROAD1) < 120 || Math.abs(y - ROAD2) < 120) return false;
  if ((Math.abs(x - 300) < 120 || Math.abs(x - 8700) < 120) && y > ROAD1 - 60 && y < ROAD2 + 60) return false;
  if (houses.some(h => dist(x, y, h.x, h.y - 40) < 240)) return false;
  if (x > 450 && x < 1800 && y > 2470 && y < 2680) return false;
  if (BLOCKS.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])) return false;
  return true;
}
function addTrees(n, x0, y0, x1, y1, avoid = []) {
  let tries = 0;
  while (n > 0 && tries++ < 3000) {
    const x = srnd(x0, x1), y = srnd(y0, y1);
    if (!treeOk(x, y) || avoid.some(([ax, ay, r]) => dist(x, y, ax, ay) < r)) continue;
    if (TREES.some(t => dist(x, y, t.x, t.y) < 110)) continue;
    TREES.push({ x, y, s: srnd(.85, 1.35), ph: srnd(0, 6) }); n--;
  }
}
addTrees(60, 150, 1380, 1950, 2780, huts.map(h => [h.x, h.y, 280]));
addTrees(14, 100, 2900, 1000, 4100);
addTrees(10, 2550, 1300, 2950, 2150);
addTrees(16, 7800, 2850, 8900, 4500, [[FIELD.x, FIELD.y, 600]]);
addTrees(6, 3550, 3950, 3620, 4700);
addTrees(10, 5300, 2800, 5900, 4300, [[STAD.x, STAD.y, 650]]);
addTrees(6, 100, 4500, 1200, 5100);
TREES.push(...[[2050, 1450], [6000, 1300], [6300, 2000], [3950, 1350], [5100, 1350]].map(([x, y]) => ({ x, y, s: 1.1, ph: 1 })));
const treeOkM = (x, y) => {
  if (x < 30200 || x > 37900 || y > SEA_M - 60) return false;
  if (x > 34500 && y < mY(x) + 120) return false;
  if (inRiver(x, y, 130) || (y < RIV.y0 && Math.abs(x - RIV.x) < 140)) return false;   // keep the river banks clear
  if ([2200, 3790].some(by => Math.abs(y - by) < 170) && Math.abs(x - RIV.x) < 430) return false;   // and the footbridge places (05h-bridge.js)
  const BL = [[30400, 1250, 32400, 1760], [31350, 1000, 31650, 3000], [32950, 1850, 34250, 2420], [32300, 1000, 34700, 1180], [30400, 2480, 33500, 2830], [35150, 1950, 35850, 2400], [34100, 1450, 34800, 1800],
    [36700, 2050, 37700, 2420], [35800, 1500, 37600, 1880], [30300, ROAD_M - 90, 37900, ROAD_M + 90], [36600, 3020, 37950, 3200]];
  if (BL.some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])) return false;
  if (houses.some(h => h.region === 'M' && dist(x, y, h.x, h.y - 40) < 250)) return false;
  return true;
};
for (let tries = 0, n = 0; n < 75 && tries < 5000; tries++) { const x = srnd(30200, 37900), y = srnd(1250, 4500); if (treeOkM(x, y) && !TREES.some(t => dist(x, y, t.x, t.y) < 130)) { TREES.push({ x, y, s: srnd(.9, 1.35), ph: srnd(0, 6), leaf: srnd() < .45, col: ['#6bbf5a', '#7fcf6a', '#e8a04a', '#5fae58'][Math.floor(srnd(0, 4))], apples: srnd() < .2 }); n++; } }
const LAMPS = [];
for (let x = 500; x < 8700; x += 700) LAMPS.push({ x, y: 2598 }, { x: x + 350, y: 2725 });
for (let x = 700; x < 8500; x += 800) LAMPS.push({ x, y: 3436 });
for (const [x, y] of [[4000, 1860], [5000, 1860], [4000, 2260], [5000, 2260], [1700, 4120], [2900, 4120], [6600, 1500], [8000, 2420]]) LAMPS.push({ x, y });
for (const l of LAMPS) l.pole = poleOf(l.x);
const TORCHES = []; for (let x = 14700; x < 21600; x += 650) TORCHES.push({ x, y: 2740 }, { x: x + 320, y: 3345 });
for (const t of TORCHES) t.pole = poleOf(t.x);
// palms in the summer town
const PALMS = [];
function palmOk(x, y) {
  if (x < 14300 || x > 24900 || y > SEA_S - 40) return false;
  if (dist(x, y, 23600, 1450) < 340 || (x > 22150 && y > 3380 && y < 3600) || (x > 22500 && x < 24000 && y > 3700 && y < 4150) || (x > 20700 && x < 21700 && y > 3700 && y < 4100)) return false;
  if (houses.some(h => h.region === 'S' && dist(x, y, h.x, h.y - 40) < 260)) return false;
  if (HOTELS.some(b => b.region === 'S' && Math.abs(x - b.x) < b.w / 2 + 60 && y > b.y - 120 && y < b.y + 120)) return false;
  if (LOGHOUSES.some(l => l.region === 'S' && dist(x, y, l.x, l.y) < 260)) return false;
  if (SUNBEDS.some(s => dist(x, y, s.x, s.y) < 120)) return false;
  if (Math.abs(y - SEA_S + 300) < 330 && x > SANDZONE[0] - 100 && x < SANDZONE[2] + 100) return false;
  const K = COURTS[1]; if (Math.abs(x - K.x) < K.w / 2 + 120 && Math.abs(y - K.y) < 200) return false;
  if (y < 1720 && y > 820) return false;
  if ([[14550, 1880, 15050, 2300], [15500, 1880, 16000, 2300], [16650, 1880, 17150, 2300], [18650, 1880, 19350, 2300], [20850, 1950, 21550, 2450], [19650, 2080, 20950, 2780], [14300, 3380, 21800, 3700]].some(b => x > b[0] && x < b[2] && y > b[1] && y < b[3])) return false;
  if (y > 2200 && y < 2760 && x > 16700 && x < 18000) return false;
  return !PALMS.some(p => dist(x, y, p.x, p.y) < 150);
}
for (let tries = 0, n = 0; n < 60 && tries < 5000; tries++) { const x = srnd(14300, 24900), y = srnd(1750, SEA_S - 60); if (palmOk(x, y)) { PALMS.push({ x, y, s: srnd(.85, 1.25), ph: srnd(0, 6), g: 1 }); n++; } }
// mushrooms (north forest) & shells (beach)
const MUSH = [];
for (const t of TREES) if (MUSH.length < 60 && ((t.x < 2000 && t.y > 1400) || (t.x > 7800 && t.x < 12000 && t.y > 2850) || (t.x > 30000 && srnd() < .5)) && srnd() < .6) MUSH.push({ x: t.x + srnd(-70, 70), y: t.y + srnd(14, 46), on: srnd() < .7, t: srnd(10, 80), res: null, red: srnd() < .5 });
const BERRIES = [];
for (let tries = 0; BERRIES.length < 22 && tries < 3000; tries++) { const x = srnd(30300, 37800), y = srnd(1300, 4450); if (treeOkM(x, y) && !TREES.some(t => dist(x, y, t.x, t.y) < 70)) BERRIES.push({ x, y, on: srnd() < .75, t: srnd(10, 80), res: null, red: srnd() < .6 }); }
const SHELLS = [];
for (let i = 0; i < 36; i++) SHELLS.push({ x: srnd(14600, 24800), y: srnd(SEA_S - 150, SEA_S - 30), on: srnd() < .7, t: srnd(10, 80), res: null, red: srnd() < .5 });
// flower beds
const BEDS = houses.map(h => ({ x: h.x + 70, y: h.y + 46, w: 110, n: 5, f: [], who: null, region: h.region }));
BEDS.push(...[[4250, 2330], [4750, 2330], [17050, 2620], [17550, 2620]].map(([x, y]) => ({ x, y, w: 160, n: 7, f: [], who: null, region: regionOf(x) })));
for (const b of BEDS) if (srnd() < .45) { const n = 2 + Math.floor(srnd(0, 3)); for (let k = 0; k < n; k++) b.f.push({ dx: -b.w / 2 + k * b.w / (b.n - 1), col: SCARF[Math.floor(srnd(0, 10))], kind: Math.floor(srnd(0, 3)), g: 1, life: srnd(60, 240) }); }

// ---------- things that can break ----------
const FIXK = {
  toilet: { ru: 'туалет', icon: '🚽', stages: null, hat: 'cap', say: 'Сейчас починю!', done: 'Починил! Работает!', stat: 'toilets', badge: 140 },
  power:  { ru: 'свет', icon: '⚡', hat: 'hardhat', say: 'Чиню электричество!', done: 'Да будет свет!', stat: 'power', badge: 250,
    stages: [{ t: 'Выключает рубильник', prop: 'wrench', d: 3 }, { t: 'Лезет на столб', prop: null, d: 2.5, climb: 1 }, { t: 'Меняет провод', prop: 'wire', d: 5, climb: 1 }, { t: 'Включает свет', prop: null, d: 2.5 }] },
  car:    { ru: 'машину', icon: '🚗', hat: 'cap', say: 'Посмотрим мотор…', done: 'Машина как новая!', stat: 'cars', badge: 110,
    stages: [{ t: 'Открывает капот', prop: null, d: 2.5 }, { t: 'Меняет колесо', prop: 'wrench', d: 5 }, { t: 'Чинит мотор', prop: 'wrench', d: 5 }, { t: 'Заводит: Вррум!', prop: null, d: 2.5 }] },
  plane:  { ru: 'самолёт', icon: '✈️', hat: 'cap', say: 'Починю самолёт!', done: 'Можно летать!', stat: 'planes', badge: 120,
    stages: [{ t: 'Осматривает крыло', prop: null, d: 3 }, { t: 'Меняет пропеллер', prop: 'wrench', d: 5 }, { t: 'Заливает бензин', prop: 'can', d: 4 }, { t: 'Проверяет мотор', prop: null, d: 3 }] },
  wood:   { ru: 'деревянный дом', icon: '🪚', hat: 'hardhat', say: 'Починю домик!', done: 'Домик как новый!', stat: 'wood', badge: 300,
    stages: [{ t: 'Приносит доски', prop: 'plank', d: 3, fetch: 1 }, { t: 'Забивает гвозди', prop: 'hammer', d: 5 }, { t: 'Чинит крышу', prop: 'hammer', d: 4, climb: 1 }, { t: 'Красит', prop: 'brush', d: 4 }] },
};
FIXK.toilet.stages = TSTAGES;
const FIX = [];
const fixCount = {};
function addFix(o) { fixCount[o.kind] = (fixCount[o.kind] || 0) + 1; o.id = o.kind + fixCount[o.kind]; o.state = o.state || 'ok'; o.stage = 0; o.prog = 0; o.who = null; o.shine = 0; FIX.push(o); return o; }
for (const t of TOILETS) { t.kind = 'toilet'; addFix(t); t.wpos = () => [t.x - 46, t.y + 6, 1]; }
for (const p of POLES) { p.kind = 'power'; addFix(p); p.wpos = () => [p.x - 34, p.y + 8, 1]; p.climbH = 118; }
const PLANEFIX = addFix({ kind: 'plane', get x() { return plane.x; }, get y() { return plane.y; }, wpos: () => [plane.x - 92, plane.y + 26, 1] });
for (const h of houses.filter(h => ['bear', 'monkey', 'turtle', 'panda', 'owl', 'beaver'].includes(h.sp))) h.fix = addFix({ kind: 'wood', h, x: h.x, y: h.y, wpos: () => [h.x + 160, h.y + 40, -1], fetchPos: () => [h.x + 255, h.y + 75], climbH: (h.sp === 'monkey' || h.sp === 'owl') ? 150 : 70 });
for (const L of LOGHOUSES) L.fix = addFix({ kind: 'wood', h: L, lh: L, x: L.x, y: L.y, wpos: () => [L.x + 150, L.y + 40, -1], fetchPos: () => [L.x + 240, L.y + 70], climbH: 80 });
function addCar(color, region = 'N') {
  const i = cars.filter(k => k.region === region).length, hx = region === 'N' ? 620 + i * 200 : region === 'S' ? 14550 + i * 220 : 36780 + i * 220, hy = region === 'N' ? 2575 : region === 'S' ? 3640 : 3115;
  const car = { x: hx, y: hy, home: { x: hx, y: hy }, region, dir: 1, color, rider: null, res: null, wheel: 0 };
  cars.push(car); car.fix = addFix({ kind: 'car', car, get x() { return car.x; }, get y() { return car.y; }, wpos: () => [car.x + 78, car.y + 8, -1] }); return car;
}
['#ff6b6b', '#4d96ff', '#6bcb77'].forEach(c => addCar(c, 'N')); ['#ffd93d', '#34c3c9'].forEach(c => addCar(c, 'S')); ['#ff8a65', '#b983ff'].forEach(c => addCar(c, 'M'));
const powerOk = x => POLES[poleOf(x)].state === 'ok';
function canBreak(f) {
  if (f.kind === 'car') return !f.car.res && dist(f.car.x, f.car.y, f.car.home.x, f.car.home.y) < 5;
  if (f.kind === 'plane') return !plane.res;
  if (f.kind === 'wood') return !f.lh || f.lh.state === 'built';
  return true;
}
function breakIt(f, storm) {
  if (f.state !== 'ok') return;
  f.state = 'broken'; f.stage = 0; f.prog = 0;
  const who = f.h && f.h.owner ? `у домика ${f.h.owner.name}` : 'у нового дома';
  const M = { toilet: () => `🚽 Сломался туалет ${f.name}! Кто починит?`, power: () => '⚡ Погас свет на улице! Нужен электрик!', car: () => '🚗 Сломалась машина! Нужен механик.',
    plane: () => '✈️ Самолёт сломался! Надо починить.', wood: () => storm ? `🪵 Буря сломала крышу ${who}! Нужен плотник.` : `🪵 Прохудилась крыша ${who}! Нужен плотник.` };
  news(M[f.kind]());
}

