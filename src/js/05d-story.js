// =====================================================================
// storyteller: watches the towns and throws in events that fit the moment
// =====================================================================
// Like a director: when a town is hungry it may get a good harvest or a trader,
// when everything is calm it may get a small trouble to solve. Everything that
// happens is written into the town chronicle.
const MODS = { N: {}, S: {}, M: {} };          // resource -> { mul, until } (temporary production bonus/penalty)
const STORY = [];                               // chronicle: { day, ic, text }
let storyT = 120, lastInc = null;
function chronicle(ic, text, R) {
  STORY.push({ day: gameDay(), ic, text, R }); if (STORY.length > 60) STORY.shift();
  news(`${ic} ${text}`, R);
}
function prodMul(R, k) { const m = MODS[R] && MODS[R][k]; if (!m) return 1; if (clockT > m.until) { delete MODS[R][k]; return 1; } return m.mul; }
// fractional production is rounded randomly, so ×1.5 really gives 50% more on average
function scaledYield(R, k, n) { const v = n * prodMul(R, k); return Math.floor(v) + (Math.random() < v % 1 ? 1 : 0); }
const homesOf = R => chars.filter(c => c.homeReg === R);
const INCIDENTS = [
  { id: 'harvest', w: R => objOf('farm', R) && !MODS[R].grain ? (STORE[R].grain < 15 ? 3 : .4) : 0, run: R => {
    MODS[R].grain = { mul: 2, until: clockT + DAY_LEN }; chronicle('🌞', `${REG[R].name}: тёплое солнышко — урожай зерна вдвое больше целый день!`, R); } },
  { id: 'pests', w: R => objOf('farm', R) && foodIn(R) > 60 && !MODS[R].grain ? .6 : 0, run: R => {
    MODS[R].grain = { mul: .5, until: clockT + DAY_LEN * .7 }; chronicle('🐛', `${REG[R].name}: на огород напали гусеницы! Урожай пока меньше — надо больше работать.`, R); } },
  { id: 'fishrun', w: R => R !== 'M' && STORE[R].fish < 10 ? 2 : .4, run: R => {
    MODS[R].fish = { mul: 2, until: clockT + DAY_LEN * .6 }; chronicle('🐟', `${REG[R].name}: к берегу подошёл косяк рыбы — клюёт в два раза лучше!`, R); } },
  { id: 'trader', w: R => STORE[R].wood < 8 ? 3 : Object.keys(RES).some(k => STORE[R][k] === 0) ? .8 : 0, run: R => {
    const k = STORE[R].wood < 8 ? 'wood' : pick(Object.keys(RES).filter(q => STORE[R][q] === 0)), n = k === 'wood' ? 15 : 8;
    addRes(R, k, n); chronicle('⛵', `${REG[R].name}: приплыл торговый корабль и привёз ${n} ${RES[k].ic} (${RES[k].ru})!`, R); } },
  { id: 'quarrel', w: R => homesOf(R).some(c => !c.makeUpWith && bestFriends(c, 1)[0] && bestFriends(c, 1)[0][1] > .4) ? .9 : 0, run: R => {
    const L = homesOf(R).filter(c => !c.makeUpWith && bestFriends(c, 1)[0] && bestFriends(c, 1)[0][1] > .4); if (!L.length) return false;
    const a = pick(L), b = bestFriends(a, 1)[0][0];
    a.rel[b.id] = Math.max(0, relOf(a, b) - .25); b.rel[a.id] = Math.max(0, relOf(b, a) - .25); a.makeUpWith = b; b.makeUpWith = a;
    say(a, 'Хмф!'); say(b, 'Ну и ладно!');
    chronicle('😤', `${a.name} и ${b.name} поссорились из-за ${pick(['снежка', 'последней булочки', 'места на скамейке', 'мячика', 'кто первый на горку'])}! Нажми «🤝 Помирить» и выбери, как им помириться.`, R);
    const fe = FEED[FEED.length - 1]; if (fe) fe.btn = { label: '🤝 Помирить', fn: () => { if (a.makeUpWith) { cam.s = Math.max(cam.s, .75); centerOn(a.x, a.y - 60); openRing({ kind: 'char', o: a }, makeUpStage(a)); } } }; } },
  { id: 'party', w: R => townMood(R) < .5 && !ev.type && !ev.prep ? 2.5 : 0, run: R => {
    const type = pick((EVENTS.carnival && R === 'S') ? ['carnival', 'movie'] : ['fest', 'movie', 'campfire'].filter(t => EVENTS[t] && (!EVENTS[t].regions || EVENTS[t].regions.includes(R))));
    if (!type) return false;
    chronicle('🎈', `${REG[R].name}: жители что-то загрустили. Рассказчик устраивает праздник!`, R); startEvent(type, null, R); } },
  { id: 'treasure', w: R => .5, run: R => {
    const c = pick(homesOf(R).filter(o => !o.hidden && !o.sleeping)); if (!c) return false;
    const [ic, what, k, n] = pick([['🧺', 'целая корзинка грибов', 'mush', 6], ['🎁', 'посылка с хлебом', 'bread', 8], ['🪵', 'куча брёвен после бури', 'wood', 6], ['🍯', 'горшочек мёда', 'meal', 5]]);
    addRes(R, k, n); c.needs.fun = 1; say(c, 'Смотрите, какая находка!', 4);
    chronicle(ic, `Вот это находка — ${what}! ${c.name} сразу отдаёт всё в общий склад (+${n} ${RES[k].ic}).`, R); } },
  { id: 'storm', w: R => R === 'N' && !weather().bad && WX.key !== 'blizzard' ? .15 : 0, run: R => {
    setWeather(pick(['blizzard', 'storm']), rnd(30, 45), 'N'); chronicle('🌪️', 'На севере начинается буря! Все прячутся по домам.', R); } },
];
function storyTick() {
  storyT -= DT; if (storyT > 0) return; storyT = rnd(90, 160);
  const opts = [];
  for (const R of REGS) for (const inc of INCIDENTS) { if (inc.id === lastInc) continue; const w = inc.w(R); if (w > 0) opts.push([inc, R, w]); }
  let r = Math.random() * opts.reduce((s, o) => s + o[2], 0);
  for (const [inc, R, w] of opts) { r -= w; if (r <= 0) { if (inc.run(R) !== false) lastInc = inc.id; return; } }
}
// two animals that quarrelled make up after tea together
function makeUp(a, b) {
  if (a.makeUpWith !== b) return;
  a.makeUpWith = null; b.makeUpWith = null; befriend(a, b, .3);
  say(a, 'Прости меня!'); say(b, 'И ты меня! Мир!');
  chronicle('🤗', `${a.name} и ${b.name} помирились за чашкой чая!`, a.homeReg);
}
// milestones are worth remembering too
function storyMilestone(ic, text, R) { chronicle(ic, text, R); }
