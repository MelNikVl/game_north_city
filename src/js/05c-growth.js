// =====================================================================
// town growth: when a town is doing well, it builds a new house and someone moves in
// =====================================================================
// free places for new houses in each town
const HOUSE_SLOTS = {
  N: [[3700, 3810], [4150, 3810], [4600, 3810], [5050, 3810]],
  S: [[14950, 1650], [17200, 1600], [21900, 1650]],
  M: [[36950, 3580], [36950, 4150], [37650, 4150]],
};
const NEWCOMER_SP = { N: ['penguin', 'bear', 'deer', 'seal'], S: ['monkey', 'turtle', 'panda', 'camel', 'snake'], M: ['fox', 'hedgehog', 'owl', 'beaver'] };
const NEW_NAMES = ['Искорка', 'Пушок', 'Кнопка', 'Тучка', 'Персик', 'Сухарик', 'Ириска', 'Плюшка', 'Шустрик', 'Капелька', 'Пончик', 'Ветерок', 'Маковка',
  'Кексик', 'Ромашка', 'Лучик', 'Карамелька', 'Орешек', 'Пряник', 'Облачко', 'Василёк', 'Клубничка', 'Бусинка', 'Тимоша', 'Зефирка', 'Кубик', 'Фантик', 'Черничка'];
const HOUSE_WOOD = 12;   // logs needed for one new house
const BORN = [];         // newcomers: [sp, name, traits, hx, hy] (saved, recreated on load)
let growT = 30;
const slotUsed = (x, y) => houses.some(h => Math.abs(h.x - x) < 50 && Math.abs(h.y - y) < 50) || OBJS.some(o => o.kind === 'site' && o.x === x && o.y === y);
function townMood(R) { const L = chars.filter(c => c.homeReg === R); return L.reduce((s, c) => s + NEEDS.reduce((t, [k]) => t + c.needs[k], 0) / NEEDS.length, 0) / Math.max(1, L.length); }
function startSite(R, x, y, prog = 0) {
  const o = mkObj({ kind: 'site', x, y, name: '🏗️ Стройка нового дома', sign: 'СТРОЙКА', w: 300, cap: 3, prog, need: HOUSE_WOOD });
  if (typeof addB === 'function') addB({ x, y, w: 320, h: 260, name: o.name, info: () => `Построено: ${o.prog}/${o.need} 🪵\nСтроят: ${who(o.users)}\nБрёвна в городе: ${STORE[R].wood}`, acts: () => [['🔨', 'Кто будет строить?', ACT.build, o]], site: o });
  return o;
}
function growthTick() {
  growT -= DT; if (growT > 0) return; growT = 40;
  for (const R of REGS) {
    if (OBJS.some(o => o.kind === 'site' && o.region === R)) continue;
    const slot = HOUSE_SLOTS[R].find(([x, y]) => !slotUsed(x, y)); if (!slot) continue;
    if (STORE[R].wood < 10 || foodIn(R) < 20 || townMood(R) < .5) continue;
    startSite(R, slot[0], slot[1]);
    chronicle('🏗️', `${REG[R].name}: жителям хорошо живётся — начали строить новый дом! Нужно ${HOUSE_WOOD} 🪵`, R);
  }
}
function newResident(R, x, y, sp, name, tr) {
  sp = sp || pick(NEWCOMER_SP[R]);
  const used = new Set(chars.map(c => c.name));
  name = name || pick(NEW_NAMES.filter(n => !used.has(n))) || 'Новичок';
  tr = tr || shuffle(Object.keys(TRAITS)).slice(0, 2).join(' ');
  const c = mkChar(sp, name, tr, x, y, chars.length);
  chars.push(c); initLife(c);
  BEDS.push({ x: c.home.x + 70, y: c.home.y + 46, w: 110, n: 5, f: [], who: null, region: c.home.region });
  if (typeof addHouseB === 'function') { addHouseB(c.home); addRow(c); }
  BORN.push([sp, name, tr, x, y]);
  return c;
}
function finishSite(o) {
  o.done = true;
  const i = OBJS.indexOf(o); if (i >= 0) OBJS.splice(i, 1);
  const bi = BLD.findIndex(b => b.site === o); if (bi >= 0) BLD.splice(bi, 1);
  const c = newResident(o.region, o.x, o.y);
  // the newcomer arrives by train and walks to the new home
  const g = TRAIN.gate(o.region); c.x = g[0] + rnd(-100, 100); c.y = g[1] + 20;
  for (const b of o.users) befriend(b, c, .2);
  stat('newhome'); town.built++;
  chronicle('🎉', `${REG[o.region].name}: дом построен! Новый житель — ${c.spec.ru} ${c.name}. Добро пожаловать!`, o.region);
  say(c, 'Здравствуйте! Я новенький!', 4);
}
defineAct('build', { obj: 'site', label: '🔨 строит новый дом', icon: '🔨', short: 'Стройка', w: 1.6, dur: [22, 34], every: 4, uses: { wood: 1 }, dayOnly: true,
  sat: { work: 1.6, social: .4, energy: -.4 }, traits: { helper: 3, worker: 2.5, kind: 1.5, lazy: .4 }, hat: 'hardhat', prop: 'hammer',
  onStep: o => { o.prog++; if (o.prog >= o.need) finishSite(o); },
  start: ['Построим дом для новых соседей!'], lines: ['Тук-тук молотком!', 'Ещё бревно!', 'Растут стены!', 'Скоро новоселье!'], done: () => 'Хорошо поработали!', empty: 'Брёвна кончились!' });
