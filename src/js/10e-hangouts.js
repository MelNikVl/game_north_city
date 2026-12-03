// =====================================================================
// cozy places to be together, and things to do together:
//   🔥 campfires, 🫖 a gazebo (north), 🏖️ a veranda (south), 🧺 a picnic glade (mountains):
//      friends sit down, one tells a story, then everybody talks about it and makes friends;
//      a drawing lesson; group games (the sea is wavy, hide and seek, tag)
//   🧱 an inventors' club in every town: building something new out of bricks
//   🪚 a wood workshop in the mountains: make a craft and give it to a friend
// Also here: what friends do after tea on a visit, making up after a quarrel,
// animals asking the player for help, and more small talk in the street.
// =====================================================================
const SPOTS = [];
function spotClear(x, y, r) {   // keep the place free of trees and palms
  for (const L of [TREES, PALMS]) for (let i = L.length - 1; i >= 0; i--) if (dist(L[i].x, L[i].y, x, y) < r) {
    const t = L[i]; L.splice(i, 1); for (let k = BLD.length - 1; k >= 0; k--) if (BLD[k].obj === t) BLD.splice(k, 1);
  }
}
function ringSeats(x, y, n, rx, ry, a0 = 0) { const L = []; for (let i = 0; i < n; i++) { const a = a0 + i / n * Math.PI * 2; L.push({ x: x + Math.cos(a) * rx, y: y + Math.sin(a) * ry + 6, who: null, a }); } return L; }
function addSpot(o) {
  o.G = null; o.R = regionOf(o.x); if (o.clear) spotClear(o.x, o.y, o.clear);
  SPOTS.push(o); return o;
}
const SPOT_IC = { fire: '🔥', gazebo: '🫖', veranda: '🏖️', glade: '🧺', club: '🧱', workshop: '🪚' };
for (const R in CAMPFIRES) { const P = CAMPFIRES[R]; addSpot({ type: 'fire', x: P.x, y: P.y, name: '🔥 Костёр', seats: ringSeats(P.x, P.y, 8, 175, 66, .2), clear: R === 'S' ? 280 : 0 }); }
addSpot({ type: 'gazebo', x: 7300, y: 4500, name: '🫖 Тёплая беседка', seats: ringSeats(7300, 4500, 6, 125, 52, .5), clear: 330 });
addSpot({ type: 'veranda', x: 21900, y: 2900, name: '🏖️ Веранда с пуфами', seats: [-150, -50, 50, 150].map(dx => ({ x: 21900 + dx, y: 2930, who: null })).concat([-100, 0, 100].map(dx => ({ x: 21900 + dx, y: 2860, who: null }))), clear: 360 });
addSpot({ type: 'glade', x: 32700, y: 2000, name: '🧺 Полянка с пледами', seats: [[-150, 10], [-70, 30], [-110, -30], [80, 20], [160, 0], [120, -36]].map(([dx, dy]) => ({ x: 32700 + dx, y: 2000 + dy, who: null })), clear: 330 });
for (const [x, y] of [[6700, 3060], [19700, 2000], [31500, 1600]]) addSpot({ type: 'club', x, y, name: '🧱 Клуб изобретателей', seats: [[-60, 30], [60, 30], [-60, 112], [60, 112]].map(([dx, dy]) => ({ x: x + dx, y: y + dy, who: null })), clear: 300 });
const WORKSHOP = addSpot({ type: 'workshop', x: 33800, y: 2600, name: '🪚 Мастерская', seats: [-110, 0, 110].map(dx => ({ x: 33800 + dx, y: 2668, who: null })), clear: 300 });
const spotAt = (R, type) => SPOTS.filter(s => s.R === R && (!type || s.type === type));
const SPOT_KINDS = { fire: ['circle', 'game'], gazebo: ['circle', 'lesson', 'game'], veranda: ['circle', 'lesson', 'game'], glade: ['circle', 'lesson', 'game'], club: ['lego'], workshop: [] };
const INVENT = { N: [], S: [], M: [] }, CRAFTED = [];

// ---------- a gathering ----------
const GS = [];
const HANG_NAME = { circle: '💬 посиделки с историями', lesson: '🎨 урок рисования', game: '🎲 игры', lego: '🧱 собирает конструктор' };
ACT.hang = { key: 'hang', icon: '🫶', short: 'К друзьям', label: '🫶 с друзьями', auto: false,
  labelFn: c => c.hangG ? (HANG[c.hangG.kind].label ? HANG[c.hangG.kind].label(c, c.hangG) : HANG_NAME[c.hangG.kind]) : '🫶 идёт к друзьям',
  can: (c, G) => !!G && !G.done && G.who.length < G.max && rg(c) === G.R && !c.sleeping,
  *run(c, G) {
    G.who.push(c); c.hangG = G;
    try { yield* HANG[G.kind].member(c, G); }
    finally { const i = G.who.indexOf(c); if (i >= 0) G.who.splice(i, 1); standUp(c); c.hangG = null; c.prop = null; c.pose = 'stand'; c.climb = 0; }
  } };
ACT_KIND.hang = 'social';
const seated = G => G.who.filter(c => c.seat && G.spot.seats.includes(c.seat));
function hangPeople(R, n, lead, must = [], at = null) {
  const far = c => at ? dist(c.x, c.y, at.x, at.y) : 0;
  const L = chars.filter(c => rg(c) === R && far(c) < ((at && at.far) || 4200) && !must.includes(c) && !c.hidden && !c.sleeping && !c.trip && !c.ordered && !c.order && !c.hangG && !(c.act && c.act.event) && (isFree(c) || canInterrupt(c)) && !c.ask);
  const sc = c => (lead ? relOf(lead, c) * 1.5 : 0) + (isFree(c) ? 1 : 0) + Math.random() * .5 - far(c) / 900;
  return [...must, ...L.sort((a, b) => sc(b) - sc(a))].slice(0, n);
}
function hangStart(spot, kind, byPlayer, must = []) {
  if (!spot) return null;
  const R = spot.R; CUR_R = R;
  const fail = t => { if (byPlayer) news(t, R); CUR_R = viewRegionSafe(); return null; };
  if (spot.G && !spot.G.done) return fail(`${spot.name}: тут уже собрались!`);
  if (ev.type && evRegion() === R && (ev.type === 'campfire' || spot.type === 'fire')) return fail('Сейчас праздник — давай потом!');
  if (isNight() && kind !== 'circle') return fail('Уже ночь — все спят. Утром!');
  if (weather(R).bad) return fail('На улице непогода — все сидят по домам.');
  const n = { circle: 6, lesson: 5, game: 5, lego: 4, show: 9 }[kind] || 5;
  const ppl = hangPeople(R, n, must[0], must, spot); if (ppl.length < 2) return fail('Сейчас никто не может прийти.');
  const lead = must[0] || ppl.find(c => kind === 'lesson' ? has(c, 'pretty') || has(c, 'smart') : kind === 'circle' ? has(c, 'smart') || has(c, 'curious') || has(c, 'cheerful') : kind === 'lego' ? has(c, 'smart') || has(c, 'curious') || has(c, 'worker') : has(c, 'sporty') || has(c, 'cheerful')) || ppl[0];
  const G = { spot, kind, R, who: [], max: n + 2, lead, phase: 'gather', t: 0, k: 0, done: false, byPlayer };
  spot.G = G; GS.push(G); HANG[kind].init(G);
  for (const c of ppl) { if (c.task && canInterrupt(c)) interrupt(c); c.invite = { act: ACT.hang, target: G }; }
  news(`${spot.name}: ${HANG[kind].start(G)}`, R);
  if (byPlayer) { cam.s = Math.max(cam.s, .6); centerOn(spot.x, spot.y - 120); }
  CUR_R = viewRegionSafe(); return G;
}
function hangEnd(G, line) { if (G.done) return; G.done = true; if (G.spot.G === G) G.spot.G = null; if (line) news(`${G.spot.name}: ${line}`, G.R); }
// sit on a free seat at the spot, facing the middle
function* hangSit(c, G) {
  const s = G.spot.seats.find(q => !q.who); if (!s) { yield* walkTo(c, G.spot.x + rnd(-220, 220), G.spot.y + rnd(80, 130)); c.dir = c.x < G.spot.x ? 1 : -1; return; }
  yield* sitAt(c, null, s); c.dir = s.x < G.spot.x ? 1 : -1;
}
const lineOf = (c, t) => { if (c && !c.hidden) sayLine(c, t); };

// ---------- stories around the fire / in the gazebo ----------
const TALES = [
  { title: 'Ёжик и фонарик', lines: ['Жил-был ёжик, который боялся темноты.', 'Однажды друзья подарили ему фонарик.', 'Ёжик пошёл с ним в лес — и увидел светлячков!', 'Они светили ему в ответ: мигай-мигай!', 'С тех пор ёжик сам светит всем, кто заблудился.'] },
  { title: 'Пингвин на Луне', lines: ['Один пингвин очень хотел на Луну.', 'Он построил ракету из снега.', 'Ракета растаяла на солнышке…', 'Зато друзья сделали ему ракету из коробки!', 'И все вместе полетели — во сне. Но как по-настоящему!'] },
  { title: 'Бочка мёда', lines: ['Медвежонок нашёл огромную бочку мёда.', 'Он мог съесть её один…', 'Но позвал всех соседей на блины.', 'Мёда хватило каждому, и ещё осталось!', 'Потому что когда делишься — всего становится больше.'] },
  { title: 'Звёздочка в море', lines: ['Маленькая звёздочка упала в море.', 'Рыбки не знали, что с ней делать.', 'Тогда добрый кит подставил спину.', 'И пустил такой фонтан, что звёздочка взлетела!', 'Теперь она каждую ночь подмигивает киту.'] },
  { title: 'Эхо в горах', lines: ['В горах живёт эхо.', 'Скажешь «привет» — оно отвечает «привет-привет»!', 'Одна лиса решила его перехитрить и промолчала.', 'И эхо тоже промолчало!', 'Так они и дружат: то болтают, то молчат вместе.'] },
  { title: 'Шорох в лесу', lines: ['Ночью в лесу кто-то шуршал…', 'Шур-шур… Все затаились…', 'Самые смелые пошли посмотреть.', 'А это ёжик тащит большое яблоко!', 'Он нёс его на праздник. Совсем не страшно!'] },
  { title: 'Потерянная варежка', lines: ['Одна варежка потерялась в снегу.', 'В неё забралась мышка погреться.', 'Потом — зайчик, потом — лисичка!', 'Варежка стала большой-пребольшой, как домик.', 'А хозяйка варежки сказала: «Живите! Свяжу себе новую».'] },
  { title: 'Черепаха-бегун', lines: ['Черепаха решила бежать наперегонки с ветром.', 'Ветер умчался далеко-далеко.', 'А черепаха шла и шла, шаг за шагом.', 'По пути она нашла цветы, ракушки и трёх друзей.', 'Ветер прибежал первым, а черепаха — самой счастливой!'] },
  { title: 'Облако-барашек', lines: ['На небе жило облако, похожее на барашка.', 'Оно очень хотело пастись на лугу.', 'Тогда оно спустилось туманом утром.', 'Потрогало травку и ромашки…', 'И улетело обратно, довольное, как настоящий барашек.'] },
  { title: 'Самый сильный', lines: ['Звери спорили, кто сильнее всех.', 'Медведь поднял бревно. Бобёр — два!', 'А маленькая мышка сказала: «Я могу подружить вас всех».', 'И правда — через минуту все уже смеялись вместе.', 'Вот кто самый сильный!'] },
];
const TALE_TALK = [
  ['Мне больше всего понравился конец!', 'И мне! Так тепло стало.'],
  ['А со мной тоже было похожее!', 'Расскажи потом!'],
  ['Давайте завтра снова соберёмся?', 'Обязательно! Я принесу печенье.'],
  ['А можно я в следующий раз расскажу?', 'Конечно! Мы будем слушать.'],
  ['Интересно, это правда было?', 'В сказке всё бывает правдой!'],
  ['Какая добрая история…', 'Как и мы все!'],
];
const HANG = {};
HANG.circle = {
  label: (c, G) => G.teller === c && G.phase === 'story' ? '📖 рассказывает историю' : G.phase === 'talk' ? '💬 обсуждает историю' : '👂 слушает историю',
  start: G => pick(['собираются послушать истории!', 'посиделки! Кто расскажет сказку?']),
  init(G) { G.round = 0; askTale(G); },
  *member(c, G) {
    yield* hangSit(c, G); if (G.spot.type === 'fire' && Math.random() < .5) c.prop = 'marsh'; else if (G.spot.type !== 'fire' && Math.random() < .5) c.prop = 'cup';
    while (!G.done) { if (G.phase === 'story' && G.teller !== c && !c.bubble && Math.random() < DT * .02) say(c, pick(['Ого!', 'А дальше?', 'Как интересно!', 'Ха-ха!', 'Ух ты…'])); if (G.teller === c && G.phase === 'story') c.pose = Math.sin(T * 2) > .6 ? 'wave' : 'sit'; else if (c.seat) c.pose = 'sit'; yield; }
  },
  tick(G) {
    const S = seated(G);
    if (G.phase === 'gather') { if ((S.length >= 3 && G.t > 6) || G.t > 70) { if (S.length < 2) return hangEnd(G, 'никто не пришёл. В другой раз!'); G.phase = 'story'; G.t = 0; G.k = 0; G.teller = S.includes(G.lead) ? G.lead : pick(S); G.tale = (G.ai && G.round === 0) ? { title: G.ai.title, lines: G.ai.story } : pick(TALES); lineOf(G.teller, pick(['Слушайте историю…', 'Расскажу вам сказку…', 'Было это однажды…'])); G.next = 3; } return; }
    if (G.phase === 'story') {
      if (G.t < G.next) return;
      if (G.k < G.tale.lines.length) { lineOf(G.teller, G.tale.lines[G.k++]); G.next = G.t + 4.8; return; }
      for (const o of S) if (o !== G.teller && !o.bubble && Math.random() < .6) say(o, pick(['Здорово!', 'Браво!', 'Ещё!', 'Какая история!']));
      stat('stories'); postcard(G.teller, 'circle'); G.phase = 'talk'; G.t = 0;
      const others = S.filter(o => o !== G.teller), L = [];
      if (G.ai && G.round === 0 && G.ai.talk.length) { const by = new Map(S.flatMap(o => [[o.name, o], [tl(o.name), o]])); for (const x of G.ai.talk) if (by.get(x.who)) L.push([by.get(x.who), x.say]); }
      else for (const [q, a] of shuffle(TALE_TALK.slice()).slice(0, 2)) { const p = pick(others) || G.teller, r = pick(S.filter(o => o !== p)) || G.teller; L.push([p, q], [r, a]); }
      talkQueue(L); return;
    }
    if (G.phase === 'talk') {
      if (ETALK.q.length && G.t < 30) return;
      if (G.round === 0 && S.length >= 4 && Math.random() < .5) { G.round = 1; G.phase = 'gather'; G.t = 7; G.lead = pick(S.filter(o => o !== G.teller)) || G.lead; return; }
      // everybody who sat together gets a little closer; the two who knew each other least become friends
      let best = null, bv = 2;
      for (const a of S) for (const b of S) if (a.id < b.id) { befriend(a, b, .05); makeUp(a, b); const v = relOf(a, b); if (v < bv) { bv = v; best = [a, b]; } }
      if (best) { const [a, b] = best; befriend(a, b, .3); talkQueue([[a, `${b.name}, давай дружить!`], [b, 'Давай! Здорово, что мы вместе посидели.']]); if (bv < .4 && relOf(a, b) >= .4) chronicle('🤝', `${G.spot.name}: ${a.name} и ${b.name} подружились!`, G.R); }
      for (const o of S) { o.needs.fun = Math.min(1, o.needs.fun + .3); rememberText(o, '🔥', `история «${G.tale.title}»`); }
      G.phase = 'bye'; G.t = 0; return;
    }
    if (G.phase === 'bye' && G.t > 8) hangEnd(G);
  },
};
async function askTale(G) {
  if (!BRAIN.on) return;
  const S = hangPeople(G.R, 6, G.lead, [], G.spot).filter(c => c === G.lead || Math.random() < .9);
  try {
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'story', data: {
      lang: LANG, town: REG[G.R].name, place: tl(G.spot.name), teller: tl(G.lead.name), people: [G.lead, ...S.filter(c => c !== G.lead)].map(c => tl(c.name)), mood: tod(G.R).name } }) });
    const res = r.ok ? await r.json() : null;
    if (res && !res.error && Array.isArray(res.story) && G.phase === 'gather') G.ai = { title: res.title || '…', story: res.story, talk: res.talk || [] };
  } catch (e) { }
}

// ---------- a drawing lesson ----------
const LESSONS = [
  { name: 'солнышко', steps: ['Сначала рисуем большой жёлтый круг.', 'Теперь лучики — короткие палочки вокруг.', 'Рисуем глазки — две точки.', 'И улыбку — дугой!', 'Готово! Солнышко улыбается!'],
    draw: (k, w) => { if (k > 0) el(0, 0, 12, 12, '#ffd93d', INK, 1); if (k > 1) for (let i = 0; i < 8; i++) { const a = i * .785; line(Math.cos(a) * 15, Math.sin(a) * 15, Math.cos(a) * 21 + w, Math.sin(a) * 21, '#ffb347', 2); } if (k > 2) { el(-4, -3, 1.6, 1.6, INK, null); el(4, -3, 1.6, 1.6, INK, null); } if (k > 3) { ctx.beginPath(); ctx.arc(0, 2, 5, .3, Math.PI - .3); ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(); } } },
  { name: 'рыбка', steps: ['Рисуем овал — это тело рыбки.', 'Сзади — треугольник, это хвостик.', 'Глазик — кружок с точкой.', 'Чешуйки — маленькие дуги.', 'А вокруг — пузырьки! Готово!'],
    draw: (k, w) => { if (k > 0) el(0, 0, 15, 9, '#4d96ff', INK, 1); if (k > 1) poly([[-13, 0], [-24, -8 + w], [-24, 8 + w]], '#ff8a65', INK, 1); if (k > 2) { el(7, -2, 3, 3, '#fff', INK, .8); el(7.5, -2, 1.2, 1.2, INK, null); } if (k > 3) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-4 + i * 5, 1, 3, -1.2, 1.2); ctx.strokeStyle = '#2b5c9a'; ctx.lineWidth = 1; ctx.stroke(); } if (k > 4) for (let i = 0; i < 3; i++) el(18 + i * 2, -10 - i * 6, 2, 2, null, '#4d96ff', 1); } },
  { name: 'домик', steps: ['Рисуем квадрат — это стены.', 'Сверху — треугольник, это крыша.', 'Окошко — маленький квадратик.', 'Дверь — прямоугольник внизу.', 'И дымок из трубы! Готово!'],
    draw: (k, w) => { if (k > 0) rr(-13, -4, 26, 20, 1, '#ffe9a8', INK, 1); if (k > 1) poly([[-16, -4], [w, -20], [16, -4]], '#e06a5a', INK, 1); if (k > 2) rr(-9, 0, 7, 7, 1, '#bfe3f5', INK, .8); if (k > 3) rr(3, 4, 6, 12, 1, '#9b6b43', INK, .8); if (k > 4) for (let i = 0; i < 3; i++) el(10 + i * 3, -22 - i * 5, 2.5, 2, '#c4cad3', null); } },
  { name: 'ёлочка', steps: ['Внизу рисуем коричневый ствол.', 'Над ним — большой зелёный треугольник.', 'Выше — поменьше, а ещё выше — совсем маленький.', 'Украшаем шариками!', 'А на макушке — звезда! Готово!'],
    draw: (k, w) => { if (k > 0) rr(-2, 10, 4, 7, 1, '#8a5a3c', null); if (k > 1) poly([[-15, 11], [0, -4], [15, 11]], '#4f9e5a', INK, 1); if (k > 2) { poly([[-11, 0], [0, -14], [11, 0]], '#5fae58', INK, 1); poly([[-7, -10], [w * .3, -22], [7, -10]], '#6bbf5a', INK, 1); } if (k > 3) for (const [x, y, c] of [[-6, 6, '#ff6b6b'], [5, 3, '#ffd93d'], [-2, -6, '#4d96ff']]) el(x, y, 1.8, 1.8, c, null); if (k > 4) star5(0, -24, 4, '#ffd93d'); } },
];
HANG.lesson = {
  label: (c, G) => c === G.lead ? '🎨 ведёт урок рисования' : '🖌️ учится рисовать',
  start: G => `урок рисования! Учитель — ${G.lead.name}.`,
  init(G) { G.les = pick(LESSONS); G.stage = 0; },
  *member(c, G) {
    if (c === G.lead) { yield* walkTo(c, G.spot.x, G.spot.y - 40); c.dir = 1; c.prop = 'pointer'; while (!G.done) { c.pose = G.phase === 'teach' && Math.sin(T * 1.5) > .4 ? 'wave' : 'stand'; yield; } return; }
    yield* hangSit(c, G); c.prop = 'brush'; c.dir = c.x < G.spot.x ? 1 : -1;
    while (!G.done) { c.pose = G.phase === 'teach' && Math.sin(T * 3 + c.seed) > 0 ? 'work' : 'sit'; yield; }
  },
  tick(G) {
    const S = seated(G);
    if (G.phase === 'gather') { if ((S.length >= 2 && G.t > 8) || G.t > 70) { if (!S.length) return hangEnd(G, 'на урок никто не пришёл.'); G.phase = 'teach'; G.t = 0; G.k = 0; lineOf(G.lead, `Сегодня рисуем: ${G.les.name}! Берите кисточки.`); G.next = 4; } return; }
    if (G.phase === 'teach') {
      if (G.t < G.next) return;
      if (G.k < G.les.steps.length) {
        lineOf(G.lead, G.les.steps[G.k++]); G.stage = G.k; G.next = G.t + 6.5;
        const s = pick(S); if (s && Math.random() < .7) setTimeout(() => { if (!G.done) lineOf(s, pick(['Получается!', 'Ой, криво… ничего, так тоже красиво!', 'А можно добавить облачко?', 'Смотрите, как у меня!', 'Я стараюсь!', 'Можно ещё раз показать?'])); }, 2500);
        else if (Math.random() < .5) setTimeout(() => { if (!G.done) lineOf(G.lead, pick(['Не торопитесь!', 'Главное — смелее!', 'Ошибок не бывает — бывают идеи!', 'Красиво получается!'])); }, 3000);
        return;
      }
      lineOf(G.lead, 'Покажите рисунки!'); for (const o of S) { o.pose = 'wave'; befriend(G.lead, o, .06); o.needs.fun = Math.min(1, o.needs.fun + .25); rememberText(o, '🎨', `урок рисования: ${G.les.name}`); }
      setTimeout(() => { if (!G.done) lineOf(G.lead, 'Молодцы! Все рисунки — красивые!'); }, 2600);
      stat('lessons'); postcard(G.lead, 'lesson'); G.phase = 'bye'; G.t = 0; return;
    }
    if (G.phase === 'bye' && G.t > 9) hangEnd(G, 'урок окончен, рисунки сохнут на солнышке.');
  },
};

// ---------- group games ----------
const GAMES = { sea: '🌊 «Море волнуется»', hide: '🙈 прятки', tag: '🏃 догонялки' };
HANG.game = {
  label: (c, G) => `🎲 играет: ${GAMES[G.game]}`,
  start: G => `играем в ${GAMES[G.game]}!`,
  init(G) { G.game = pick(Object.keys(GAMES)); G.lead2 = G.lead; G.sub = 'wait'; G.found = []; },
  *member(c, G) {
    const S = G.spot, R0 = S.type === 'fire' ? 300 : 230;
    const ringPos = () => { const i = G.who.indexOf(c), a = i / Math.max(3, G.who.length) * Math.PI * 2; return [S.x + Math.cos(a) * R0, S.y + 160 + Math.sin(a) * R0 * .4]; };
    if (G.game === 'sea') {
      const [x, y] = ringPos(); yield* walkTo(c, x, y);
      while (!G.done) {
        if (c === G.lead2) { if (dist(c.x, c.y, S.x, S.y + 160) > 30 && G.sub === 'chant') yield* walkTo(c, S.x, S.y + 160, 1.3); c.pose = 'wave'; }
        else if (G.sub === 'chant') { c.pose = 'dance'; c.dir = Math.sin(T * 2 + c.seed) > 0 ? 1 : -1; }
        else if (G.sub === 'freeze') { if (c.pose !== 'stand') { c.pose = 'stand'; c.dir = Math.random() < .5 ? 1 : -1; say(c, pick(['🐙', '🦀', '🐬', '⭐', '🦩', '🐢', '🐳']), 4); } }
        else c.pose = 'stand';
        yield;
      }
      return;
    }
    if (G.game === 'hide') {
      if (c === G.lead2) {
        yield* walkTo(c, S.x, S.y + 160); c.dir = -1;
        while (G.sub !== 'seek' && !G.done) yield;
        const order = G.who.filter(o => o !== c && o.hidePt).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y));
        for (const h of order) { if (G.done) return; yield* walkTo(c, h.x + 50, h.y + 10, 1.2); say(c, `Вижу тебя, ${h.name}!`); say(h, pick(['Ой! Нашли!', 'Эх, нашли!', 'Ха-ха, нашли!'])); h.hidePt = null; G.found.push(h); yield* wait(1.5); }
        say(c, 'Все нашлись! Ура!', 3); G.sub = 'end'; return;
      }
      const near = TREES.concat(PALMS).filter(t => regionOf(t.x) === G.R && dist(t.x, t.y, S.x, S.y) < 800 && dist(t.x, t.y, S.x, S.y) > 200);
      const t = pick(near); c.hidePt = t ? [t.x + rnd(-15, 15), t.y - 6] : [S.x + rnd(-500, 500), S.y + rnd(-200, 300)];
      while (G.sub !== 'count' && !G.done) yield;
      yield* walkTo(c, c.hidePt[0], c.hidePt[1], 1.4); c.pose = 'sit';
      while (c.hidePt && !G.done) { if (!c.bubble && Math.random() < DT * .03) say(c, pick(['Тсс…', 'Хи-хи…', 'Не найдёт!'])); yield; }
      c.pose = 'wave'; yield* walkTo(c, S.x + rnd(-120, 120), S.y + rnd(130, 200));
      while (!G.done) yield;
      return;
    }
    // tag: the one who is "it" chases the nearest, the others run about
    while (!G.done) {
      if (G.sub === 'wait') { yield; continue; }
      if (c === G.lead2) {
        const L = G.who.filter(o => o !== c && !o.hidden); const tg = L.sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y))[0]; if (!tg) { yield; continue; }
        const dx = tg.x - c.x, dy = tg.y - c.y, d = Math.hypot(dx, dy);
        if (d < 50) { say(c, `Салю! ${tg.name} водит!`); G.lead2 = tg; c.pose = 'wave'; yield* wait(1.5); continue; }
        const s = Math.min(d, c.speed * 1.25 * DT); c.x += dx / d * s; c.y += dy / d * s; c.pose = 'walk'; c.anim += DT; c.dir = dx > 0 ? 1 : -1; yield;
      } else { yield* walkTo(c, S.x + rnd(-380, 380), S.y + rnd(60, 360), 1.35); if (!c.bubble && Math.random() < .3) say(c, pick(['Не догонишь!', 'Ха-ха!', 'Быстрее!'])); }
    }
  },
  tick(G) {
    if (G.phase === 'gather') { if ((G.who.length >= 3 && G.t > 12) || G.t > 50) { if (G.who.length < 2) return hangEnd(G, 'не набралось игроков.'); G.phase = 'play'; G.t = 0; G.k = 0; G.next = 1; G.round = 0;
      lineOf(G.lead2, G.game === 'sea' ? 'Играем в «Море волнуется»! Я вожу!' : G.game === 'hide' ? 'Прятки! Я считаю, а вы прячьтесь!' : 'Догонялки! Я вожу — разбегайтесь!'); G.sub = G.game === 'tag' ? 'run' : G.game === 'hide' ? 'count' : 'chant'; } return; }
    if (G.phase !== 'play') { if (G.t > 6) hangEnd(G); return; }
    if (G.game === 'sea') {
      if (G.t < G.next) return;
      const chant = ['Море волнуется — раз!', 'Море волнуется — два!', 'Море волнуется — три!', 'Морская фигура — на месте замри!'];
      if (G.sub === 'chant' && G.k < 4) { lineOf(G.lead2, chant[G.k++]); G.next = G.t + 1.8; if (G.k === 4) { G.sub = 'freeze'; G.next = G.t + 5; } return; }
      if (G.sub === 'freeze') { const L = G.who.filter(o => o !== G.lead2); const w = pick(L); if (w) { lineOf(G.lead2, `Самая смешная фигура — у ${w.name}!`); G.lead2 = w; } G.round++; G.sub = 'chant'; G.k = 0; G.next = G.t + 3; if (G.round >= 3) G.done2 = true; }
      if (G.done2 && G.sub === 'chant') { for (const o of G.who) { o.needs.fun = 1; } stat('games'); postcard(G.lead, 'game'); G.phase = 'bye'; G.t = 0; lineOf(G.lead, 'Вот это мы поиграли!'); }
      return;
    }
    if (G.game === 'hide') {
      if (G.sub === 'count' && G.t >= G.next) { const n = ['Раз…', 'Два…', 'Три…', 'Четыре…', 'Пять…', 'Шесть…', 'Семь…', 'Восемь…', 'Девять…', 'Десять! Иду искать!']; lineOf(G.lead2, n[G.k++]); G.next = G.t + 1.1; if (G.k >= n.length) G.sub = 'seek'; }
      if (G.sub === 'end' || G.t > 90) { const last = G.found[G.found.length - 1]; if (last) lineOf(last, 'Меня дольше всех искали!'); for (const o of G.who) o.needs.fun = 1; stat('games'); postcard(G.lead, 'game'); G.phase = 'bye'; G.t = 0; }
      return;
    }
    if (G.t > 40) { lineOf(G.lead2, 'Уф, набегались!'); for (const o of G.who) o.needs.fun = 1; stat('games'); postcard(G.lead, 'game'); G.phase = 'bye'; G.t = 0; }
  },
};

// ---------- the inventors' club ----------
const INVENTIONS = ['робот-помощник', 'летающий велосипед', 'машина для мыльных пузырей', 'ракета для рыбок', 'снеговик-светофор', 'вертолёт-банан', 'поющий холодильник', 'карусель для птичек',
  'подводная лодка для черепах', 'зонтик-вентилятор', 'часы, которые будят песенкой', 'санки с моторчиком', 'кормушка для ёжиков', 'домик для светлячков', 'телескоп для облаков'];
HANG.lego = {
  label: () => '🧱 изобретает в клубе',
  start: G => `${G.lead.name} зовёт всех изобретать!`,
  init(G) { G.bricks = 0; G.cols = []; },
  *member(c, G) {
    yield* hangSit(c, G); c.prop = 'block';
    while (!G.done) { c.pose = G.phase === 'build' && Math.sin(T * 4 + c.seed * 3) > .2 ? 'work' : 'sit'; c.dir = c.x < G.spot.x ? 1 : -1; yield; }
  },
  tick(G) {
    const S = seated(G);
    if (G.phase === 'gather') { if ((S.length >= 2 && G.t > 5) || G.t > 70) { if (!S.length) return hangEnd(G, 'сегодня никто не пришёл изобретать.'); G.phase = 'build'; G.t = 0; G.next = 0; lineOf(G.lead, 'Давайте придумаем что-то новое!'); } return; }
    if (G.phase === 'build') {
      if (G.t < G.next) return; G.next = G.t + 1.1;
      if (G.bricks < 30) { G.bricks++; G.cols.push(pick(['#ff6b6b', '#ffd93d', '#4d96ff', '#6bcb77', '#b983ff', '#ffb347'])); if (G.bricks % 6 === 0) lineOf(pick(S) || G.lead, pick(['Давай приделаем крылья!', 'Нужна красная деталька!', 'А тут будет кнопка!', 'Это колесо или пропеллер?', 'Ещё чуть-чуть!', 'Смотри, как крутится!', 'А если поставить вверх ногами?'])); return; }
      const used = new Set(INVENT[G.R].map(x => x.n)); G.inv = pick(INVENTIONS.filter(n => !used.has(n))) || pick(INVENTIONS);
      lineOf(G.lead, `Готово! Это — ${G.inv}!`); for (const o of S) if (o !== G.lead) say(o, pick(['Ура!', 'Вот это изобретение!', 'Работает!']));
      INVENT[G.R].push({ n: G.inv, cols: G.cols.slice(0, 8) }); if (INVENT[G.R].length > 6) INVENT[G.R].shift();
      chronicle('🧱', `Клуб изобретателей: ${S.map(o => o.name).join(', ')} — новое изобретение: ${G.inv}!`, G.R);
      for (const a of S) { a.needs.fun = Math.min(1, a.needs.fun + .3); rememberText(a, '🧱', `изобретение: ${G.inv}`); for (const b of S) if (a.id < b.id) befriend(a, b, .06); }
      stat('invent'); postcard(G.lead, 'invent'); G.phase = 'bye'; G.t = 0; return;
    }
    if (G.phase === 'bye' && G.t > 8) hangEnd(G);
  },
};

// ---------- the wood workshop (mountains): make a craft, then give it to a friend ----------
const CRAFTS = [['⛵', 'деревянный кораблик'], ['🏠', 'скворечник'], ['🐴', 'лошадку-качалку'], ['🥄', 'ложку'], ['🖼️', 'рамку для рисунка'], ['🎵', 'свистульку'], ['🚗', 'машинку'], ['🧩', 'пазл'], ['🪀', 'юлу']];
ACT.craft = { key: 'craft', label: '🪚 мастерит поделку', icon: '🪚', short: 'Сделать поделку', w: .35, region: 'M',
  at: () => [WORKSHOP.x, WORKSHOP.y], can: c => !isNight() && WORKSHOP.seats.some(s => !s.who),
  labelFn: c => c.craft ? (c.prop === 'gift' ? `🎁 несёт подарок: ${c.craft[1]}` : `🪚 мастерит: ${c.craft[1]}`) : '🪚 идёт в мастерскую',
  *run(c) {
    const s = WORKSHOP.seats.find(q => !q.who); if (!s) return; s.who = c; c.craft = pick(CRAFTS);
    try {
      yield* walkTo(c, s.x, s.y + 4); c.dir = -1;
      say(c, `Сделаю ${c.craft[1]}!`);
      for (const [prop, lines] of [['saw', ['Вжик-вжик!', 'Пилю ровненько…']], ['hammer', ['Тук-тук!', 'Крепко держится!']], ['brush', ['Покрашу!', 'Аккуратно…']]]) { c.prop = prop; c.pose = 'work'; yield* chatter(c, 4.5, lines, .25); c.pose = 'stand'; yield* wait(.4); }
      s.who = null; CRAFTED.push(c.craft[0]); if (CRAFTED.length > 8) CRAFTED.shift(); stat('crafts');
      const f = bestFriends(c, 4).map(x => x[0]).find(o => o && rg(o) === rg(c) && !o.hidden && !o.sleeping && !o.trip);
      if (!f) { say(c, 'Поставлю на полку — пусть все любуются!', 3); postcard(c, 'gift'); yield* wait(2); return; }
      c.prop = 'gift'; say(c, `Подарю это: ${f.name}!`, 3);
      for (let t = 0; t < 40 && dist(c.x, c.y, f.x, f.y) > 70 && !f.hidden; t += .5) yield* walkToward(c, f, .5);
      if (f.hidden || dist(c.x, c.y, f.x, f.y) > 120) { say(c, 'Не догнать… Подарю потом!'); return; }
      c.dir = f.x > c.x ? 1 : -1; f.dir = -c.dir; say(c, `Это тебе: ${c.craft[1]}! Своими руками!`, 3.5); yield* wait(2.5);
      say(f, pick(['Ой, какая красота! Спасибо!', 'Это мне? Ура!', 'Я буду беречь!']), 3); befriend(c, f, .2); rememberText(f, '🎁', `подарок от ${c.name}: ${c.craft[1]}`);
      postcard(c, 'gift'); c.prop = null; c.pose = 'wave'; yield* wait(2);
    } finally { if (s.who === c) s.who = null; c.craft = null; c.prop = null; c.pose = 'stand'; }
  } };
ACT_KIND.craft = 'chores'; traitAdd('worker', 'craft', 3); traitAdd('kind', 'craft', 2.5); traitAdd('helper', 'craft', 2);
// walk a little toward an animal that may be moving
function* walkToward(c, o, sec) { let t = 0; while (t < sec) { t += DT; const dx = o.x - c.x, dy = o.y + 6 - c.y, d = Math.hypot(dx, dy); if (d < 60) return; const s = Math.min(d, c.speed * DT); c.x += dx / d * s; c.y += dy / d * s; c.pose = 'walk'; c.anim += DT; c.dir = dx > 0 ? 1 : -1; yield; } }

// ---------- the director: runs gatherings and starts new ones now and then ----------
let hangT = 30;
function hangTick() {
  for (let i = GS.length - 1; i >= 0; i--) { const G = GS[i]; if (G.done) { GS.splice(i, 1); continue; } G.t += DT; CUR_R = G.R; try { HANG[G.kind].tick(G); } catch (e) { reportErr(e); hangEnd(G); } }
  CUR_R = viewRegionSafe();
  hangT -= DT; if (hangT > 0 || !started) return; hangT = rnd(14, 26);
  for (const R of REGS) {
    CUR_R = R; const b = routineBlock(), h = tod().hour;
    if (weather(R).bad || isNight() || (ev.type && evRegion() === R) || GS.filter(G => G.R === R && G.kind !== 'lego').length >= 2) continue;
    const evening = b[3] === 'друзья и игры' || b[3] === 'тихий вечер', after = b[3] === 'дела', work = b[3] === 'работа', lunch = b[3] === 'обед';
    if (Math.random() > (evening ? .7 : after ? .55 : work ? .3 : lunch ? .25 : 0)) continue;
    const kind = evening ? pick(['circle', 'circle', 'game', 'show', 'show']) : after ? pick(['lesson', 'game', 'lego', 'show']) : work ? pick(['lego', 'lesson']) : pick(['game', 'show']);
    if (kind === 'lego' && GS.some(G => G.R === R && G.kind === 'lego')) continue;
    const L = SPOTS.filter(s => s.R === R && SPOT_KINDS[s.type].includes(kind) && !s.G && !(s.type === 'fire' && h < 17));
    if (L.length) hangStart(pick(L), kind, false);
  }
  CUR_R = viewRegionSafe();
}

// ---------- the spots on the map: click for what to do there ----------
for (const S of SPOTS) {
  if (S.type === 'fire') { const b = BLD.find(q => q.name && q.name.startsWith('🔥') && Math.abs(q.x - S.x) < 5); if (b) { const acts0 = b.acts; b.acts = () => [...acts0(), ...spotActs(S)]; b.info = ((i0) => () => S.G ? spotInfo(S) : i0())(b.info); } continue; }
  addB({ x: S.x, y: S.y + 110, w: S.type === 'club' || S.type === 'workshop' ? 380 : 460, h: 300, name: S.name, spot: S, info: () => spotInfo(S), acts: () => spotActs(S) });
}
function spotInfo(S) {
  if (S.G) return `${HANG_NAME[S.G.kind]}: ${S.G.who.map(c => c.name).join(', ') || '…'}`;
  if (S.type === 'club') return INVENT[S.R].length ? `На полке: ${INVENT[S.R].map(x => x.n).join(', ')}` : 'Здесь собирают конструктор и изобретают новое';
  if (S.type === 'workshop') return `Здесь делают поделки из дерева и дарят друзьям. Сделано: ${stat0('crafts')}`;
  return 'Уютное место: посидеть, послушать истории, поиграть';
}
const stat0 = k => (typeof STATS !== 'undefined' && STATS[k]) || 0;
function spotActs(S) {
  if (S.G) return [['👀', 'Посмотреть', () => { cam.s = Math.max(cam.s, .7); centerOn(S.x, S.y - 100); }]];
  if (S.type === 'workshop') return [['🪚', 'Сделать поделку — кто?', ACT.craft, S]];
  const L = [];
  for (const k of SPOT_KINDS[S.type]) L.push(k === 'circle' ? ['📖', 'Посиделки с историями', () => hangStart(S, 'circle', true)] : k === 'lesson' ? ['🎨', 'Урок рисования', () => hangStart(S, 'lesson', true)] : k === 'game' ? ['🎲', 'Поиграть вместе', () => hangStart(S, 'game', true)] : ['🧱', 'Собрать конструктор', () => hangStart(S, 'lego', true)]);
  return L;
}
// the nearest place for friends to gather
function nearSpot(c, kind = 'circle') { return SPOTS.filter(s => s.R === rg(c) && SPOT_KINDS[s.type].includes(kind) && !s.G).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y))[0]; }

// ---------- quarrels: three ways to make up ----------
function makeUpStage(a) {
  const b = a.makeUpWith; if (!b) return charItems(a);
  return { title: `🤝 ${a.name} и ${b.name}: как помириться?`, items: [
    { ic: '🔥', label: 'Собраться с друзьями', fn: () => { closeRing(); if (rg(a) !== rg(b)) return news(`${b.name} сейчас в другом городе.`); const G = hangStart(nearSpot(a), 'circle', true, [a, b, ...bestFriends(a, 2).map(x => x[0]).filter(o => o && rg(o) === rg(a) && o !== b)]); if (G) news(`🤝 ${a.name} и ${b.name} зовут друзей посидеть вместе — там и помирятся!`, rg(a)); } },
    { ic: '🫖', label: 'В гости друг к другу', fn: () => { if (rg(a) !== rg(b)) { closeRing(); return news(`${b.name} сейчас в другом городе.`); } orderIt(a, ACT.visit, b); } },
    { ic: '🧳', label: 'Путешествие вместе', sub: () => ({ title: '🧳 Куда поедут вместе?', items: REGS.filter(R => R !== rg(a)).map(R => ({ ic: REG[R].ic, label: REG[R].short, fn: () => tripTogether(a, b, R) })) }) },
  ] };
}
function tripTogether(a, b, R) {
  closeRing();
  const fr = [...bestFriends(a, 3), ...bestFriends(b, 3)].map(x => x[0]).filter((o, i, L) => o && o !== a && o !== b && L.indexOf(o) === i && rg(o) === rg(a) && !o.trip && !o.sleeping && !o.hidden).slice(0, 2);
  for (const c of [a, b, ...fr]) giveOrder(c, ACT.trip, { region: R });
  news(`🧳 ${[a, b, ...fr].map(c => c.name).join(', ')} — вместе в путешествие: ${REG[R].name}! В дороге помирятся.`, rg(a));
  focusOn({ kind: 'char', o: a });
}

// ---------- after tea on a visit: something to do together ----------
function* together(...gens) { const L = gens.filter(Boolean); while (L.length) { for (let i = L.length - 1; i >= 0; i--) if (L[i].next().done) L.splice(i, 1); if (L.length) yield; } }
const VISIT_FUN = ['read', 'math', 'collect', 'treehouse', 'game'];
const COLLECT = { N: ['🧊', 'красивые льдинки'], S: ['🐚', 'ракушки'], M: ['🍂', 'красивые листья'] };
function* visitExtra(c, f, h) {
  h.out = true; const R = rg(c), px = h.door.x, py = h.door.y + 40;
  const host = () => f.act === ACT.host && !f.hidden && h.out;   // the host may have been called away
  const mode = pick(VISIT_FUN.filter(m => m !== 'treehouse' || homeTree(h)));
  try {
    yield* wait(.6); if (!host()) return;
    if (mode === 'read' || mode === 'math') {
      yield* together(walkTo(c, px + 55, py), walkTo(f, px - 55, py)); c.dir = -1; f.dir = 1; c.pose = f.pose = 'sit';
      if (mode === 'read') { c.prop = f.prop = 'book'; say(c, 'Посидим на крылечке, почитаем?'); yield* wait(2); say(f, 'Давай! У меня новая книжка.');
        for (let k = 0; k < 4 && host(); k++) { yield* wait(3.5); lineOf(k % 2 ? f : c, pick(['Тут про пиратов!', 'Почитай вслух!', 'Какая картинка!', 'Перелистни!', 'А что дальше?', 'Ха-ха, смешно!'])); } }
      else { say(f, 'Давай решать примеры!'); yield* wait(2.2);
        for (let k = 0; k < 4 && host(); k++) { const [q, a] = [k % 2 ? f : c, k % 2 ? c : f], x = 1 + Math.floor(Math.random() * 9), y = 1 + Math.floor(Math.random() * 9), minus = k === 3 && x !== y, A = Math.max(x, y), B = Math.min(x, y);
          lineOf(q, minus ? `Сколько будет ${A} − ${B}?` : `Сколько будет ${x} + ${y}?`); yield* wait(2.6); lineOf(a, minus ? `${A - B}!` : `${x + y}!`); yield* wait(1.4); if (Math.random() < .5) { lineOf(q, pick(['Правильно!', 'Верно!', 'Молодец!'])); yield* wait(1.4); } }
        lineOf(c, 'Мы молодцы!'); }
      yield* wait(2);
    } else if (mode === 'collect') {
      const [ic, what] = COLLECT[R]; say(c, `Пойдём собирать ${what}?`); yield* wait(1.5); let n = 0;
      for (let k = 0; k < 3 && host(); k++) { const x = h.x + rnd(-320, 320), y = h.y + rnd(80, 280); yield* together(walkTo(c, x + 30, y), walkTo(f, x - 30, y)); c.pose = f.pose = 'work'; yield* wait(1.4); n += 2 + Math.floor(Math.random() * 3); c.pose = f.pose = 'stand'; lineOf(k % 2 ? f : c, k < 2 ? `${ic} У нас уже ${n}!` : 'Ещё одна!'); yield* wait(1); }
      lineOf(f, `Целых ${n}! Положим в коробочку.`); yield* wait(2);
    } else if (mode === 'treehouse') {
      const t = homeTree(h); say(c, t.th >= 3 ? 'Полезли в наш домик на дереве!' : 'А давай построим домик на дереве?'); yield* wait(1.5); say(f, 'Давай!');
      yield* together(walkTo(c, t.x + 40, t.y + 12), walkTo(f, t.x - 40, t.y + 12)); c.dir = -1; f.dir = 1;
      while ((t.th || 0) < 3 && host()) { c.prop = 'hammer'; f.prop = 'plank'; c.pose = f.pose = 'work'; yield* chatter(c, 3.5, ['Тук-тук!', 'Держи доску!', 'Ровнее!'], .3); t.th = (t.th || 0) + 1; c.pose = f.pose = 'stand'; yield* wait(.5); }
      c.prop = f.prop = null;
      if (t.th >= 3 && host()) {
        if (!t.thBy) { t.thBy = [c.name, f.name]; chronicle('🌳', `${c.name} и ${f.name} построили домик на дереве!`, R); postcard(c, 'treehouse'); }
        c.climb = f.climb = 104; c.pose = f.pose = 'sit'; lineOf(c, pick(['Наш домик на дереве!', 'Отсюда всё видно!'])); yield* wait(3); lineOf(f, pick(['Тут можно хранить секреты!', 'Как высоко!', 'Самое уютное место!'])); yield* wait(4);
        c.climb = f.climb = 0;
      }
    } else {
      const name = pick(['Прыг-скок', 'Тише едешь', 'Кочки-кочки', 'Смешные шаги', 'Зеркало']); say(c, `Придумали игру — «${name}»!`, 3); yield* wait(2);
      for (let k = 0; k < 4 && host(); k++) { const x = h.x + rnd(-260, 260), y = h.y + rnd(90, 230); yield* together(walkTo(c, x + 40, y, 1.3), walkTo(f, x - 40, y, 1.3)); c.pose = f.pose = 'dance'; lineOf(k % 2 ? f : c, pick(['Твоя очередь!', 'Ха-ха!', 'Ещё раз!', 'Получилось!'])); yield* wait(2); }
    }
    befriend(c, f, .08); c.needs.fun = Math.min(1, c.needs.fun + .25); f.needs.fun = Math.min(1, f.needs.fun + .25);
  } finally { c.pose = 'stand'; c.prop = null; c.climb = 0; if (host()) { f.pose = 'stand'; f.prop = null; f.climb = 0; } h.out = null; }
}
// the tree next to a house that could carry a tree house
function homeTree(h) {
  const L = (h.region === 'S' ? [] : TREES).filter(t => regionOf(t.x) === h.region && (t.g == null || t.g >= 1) && dist(t.x, t.y, h.x, h.y) < 650 && dist(t.x, t.y, h.x, h.y) > 150);
  return L.find(t => t.th) || L.sort((a, b) => dist(a.x, a.y, h.x, h.y) - dist(b.x, b.y, h.x, h.y))[0] || null;
}

// ---------- the player helps: an animal asks, the player does a small task ----------
const HELP = { c: null, nextT: 90, item: null, t0: 0 };
const LOST = [['🧤', 'варежку'], ['🧸', 'мишку'], ['⚽', 'мячик'], ['🔑', 'ключик'], ['📕', 'книжку'], ['🎈', 'шарик']];
const GIFTS = [['🧣', 'шарфик'], ['📚', 'книжку'], ['🥧', 'пирожок'], ['💐', 'букет'], ['⛵', 'кораблик'], ['⭐', 'звёздочку'], ['🍪', 'печенье'], ['🎨', 'краски']];
const COUNT_IC = { N: '🐟', S: '🥥', M: '🍎' };
function helpTick() {
  const c = HELP.c;
  if (c) { if (T - HELP.t0 > 150 || c.hidden || c.trip) { c.ask = null; HELP.c = null; HELP.item = null; helpBox.style.display = 'none'; if (!c.hidden) say(c, 'Ладно, потом попробую ещё раз!'); HELP.nextT = T + 60; } return; }
  if (!started || T < HELP.nextT) return; HELP.nextT = T + rnd(150, 240);
  const R = viewRegion(); CUR_R = R;
  if (isNight()) { CUR_R = viewRegionSafe(); return; }
  const L = chars.filter(o => rg(o) === R && !o.hidden && !o.sleeping && !o.trip && !o.inside && !o.hangG && !(o.act && o.act.event) && !o.ordered);
  const a = pick(L); if (!a) return;
  const kinds = ['count', 'find'];
  if (bestFriends(a, 3).some(([o]) => o && rg(o) === R)) kinds.push('gift');
  if (rg(a) === a.homeReg && !a.home.painter) kinds.push('colour');
  a.ask = { kind: pick(kinds) }; HELP.c = a; HELP.t0 = T;
  say(a, '🙋 Помогите, пожалуйста!', 4); news(`🙋 ${a.name} просит тебя помочь! Нажми на ${a.name}.`, R);
  CUR_R = viewRegionSafe();
}
const helpBox = document.createElement('div'); helpBox.id = 'helpBox'; document.body.appendChild(helpBox);
function openHelp(c) {
  const A = c.ask; if (!A) return;
  const R = rg(c);
  helpBox.innerHTML = `<div class="hb"><div class="hh"><span></span><button class="x">✕</button></div><div class="hq"></div><div class="hv"></div><div class="ha"></div><div class="hn"></div></div>`;
  const q = helpBox.querySelector('.hq'), v = helpBox.querySelector('.hv'), ans = helpBox.querySelector('.ha'), hint = helpBox.querySelector('.hn');
  helpBox.querySelector('.hh span').textContent = `🙋 ${tl(c.name)}`;
  helpBox.querySelector('.x').onclick = () => { helpBox.style.display = 'none'; };
  const btn = (label, fn, cls = '') => { const b = document.createElement('button'); b.className = 'hbtn ' + cls; b.textContent = label; b.onclick = () => fn(b); ans.appendChild(b); return b; };
  if (A.kind === 'count') {
    const ic = COUNT_IC[R], x = A.x || (A.x = 1 + Math.floor(Math.random() * 5)), y = A.y || (A.y = 1 + Math.floor(Math.random() * 5)), s = x + y;
    q.textContent = tl('Помоги посчитать! У меня {0}, и ещё {1}. Сколько всего?').replace('{0}', x).replace('{1}', y);
    v.textContent = ic.repeat(x) + '  ➕  ' + ic.repeat(y);
    const opts = shuffle([s, ...shuffle([s - 2, s - 1, s + 1, s + 2].filter(n => n > 0 && n !== s)).slice(0, 2)]);
    for (const n of opts) btn(String(n), b => { if (n === s) helpDone(c, 'Правильно! Спасибо!'); else { b.classList.add('no'); hint.textContent = tl('Давай посчитаем ещё раз — по одному!'); } }, 'big');
  } else if (A.kind === 'find') {
    const [ic, what] = A.it || (A.it = pick(LOST));
    q.textContent = tl('Помоги найти: {0}! Где-то рядом…').replace('{0}', `${ic} ${tl(what)}`); v.textContent = ic + ' ✨';
    btn(tl('Искать!'), () => { helpBox.style.display = 'none'; helpHide(c, ic); });
  } else if (A.kind === 'gift') {
    const f = A.f || (A.f = bestFriends(c, 3).map(x => x[0]).find(o => o && rg(o) === R)); if (!f) { c.ask = null; HELP.c = null; return; }
    q.textContent = tl('Что подарить другу? Это для {0}.').replace('{0}', tl(f.name)); v.textContent = '🎁';
    for (const [gi, gn] of (A.opts || (A.opts = shuffle(GIFTS.slice()).slice(0, 3)))) btn(`${gi} ${tl(gn)}`, () => { c.giftLabel = `${gi} ${gn}`; helpDone(c, 'Отличная идея! Бегу дарить!'); giveOrder(c, ACT.visit, f); });
  } else {
    q.textContent = tl('Каким цветом покрасить мой домик?'); v.textContent = '🏠🎨';
    for (const [col, nm] of PAINTS) { const b = btn(tl(nm), () => { c.home.wantCol = col; helpDone(c, 'Красиво будет! Иду красить!'); giveOrder(c, ACT.paint, c.home); }, 'col'); b.style.background = col; }
  }
  helpBox.style.display = 'grid';
}
function helpHide(c, ic) {
  const R = rg(c); let x = c.x, y = c.y;
  for (let k = 0; k < 40; k++) { const a = Math.random() * 6.28, d = rnd(260, 620), X = c.x + Math.cos(a) * d, Y = c.y + Math.sin(a) * d * .6; if (regionOf(X) === R && Y > HOR + 500 && !(typeof inRiver === 'function' && inRiver(X, Y, 80)) && !houses.some(h => dist(h.x, h.y - 60, X, Y) < 160)) { x = X; y = Y; break; } }
  HELP.item = { x, y, ic, c }; news(tl('Ищи на карте — там, где блестит ✨'), R);
}
function helpClick(sx, sy) {
  const it = HELP.item; if (!it) return false;
  const wx = cam.x + sx / cam.s, wy = cam.y + sy / cam.s;
  if (dist(wx, wy, it.x, it.y - 20) > Math.max(70, 40 / cam.s)) return false;
  HELP.item = null; const c = it.c; if (c && c.ask) helpDone(c, 'Ура! Нашлось! Спасибо!'); return true;
}
function helpDone(c, line) {
  c.ask = null; HELP.c = null; HELP.item = null; helpBox.style.display = 'none';
  say(c, line, 3.5); c.needs.fun = 1; c.helped = (c.helped || 0) + 1; stat('helped'); postcard(c, 'thanks');
  news(`💛 ${c.name}: спасибо за помощь!`, rg(c));
}

// ---------- more small talk in the street ----------
const RIDDLES = [['Зимой и летом одним цветом. Что это?', 'Ёлка!'], ['Не лает, не кусает, а в дом не пускает. Что это?', 'Замок!'], ['Сидит дед, во сто шуб одет. Кто это?', 'Лук!'],
  ['Без окон, без дверей, полна горница людей. Что это?', 'Огурец!'], ['Что можно увидеть с закрытыми глазами?', 'Сон!'], ['Летом гуляет, зимой отдыхает. Кто это?', 'Медведь!']];
function moreTalk(R) {
  const L = chars.filter(c => !c.hidden && !c.inside && !c.sleeping && !c.bubble && rg(c) === R && !c.hangG && (c.pose === 'walk' || c.pose === 'stand'));
  for (const a of shuffle(L)) for (const b of L) {
    if (a === b || dist(a.x, a.y, b.x, b.y) > 260) continue;
    const r = relOf(a, b);
    if (r < .12) { befriend(a, b, .05); talkQueue([[a, 'Привет! Давай знакомиться!'], [b, `Давай! Я — ${b.name}.`], [a, `А я — ${a.name}. Пойдём гулять?`]]); return true; }
    const wx = (R === 'N' ? WX : R === 'S' ? SWX : MWX).key, riddle = pick(RIDDLES);
    const topics = [
      [[a, riddle[0]], [b, 'Хм… сейчас…'], [b, riddle[1]], [a, 'Правильно!']],
      [[a, `${b.name}, что будешь делать вечером?`], [b, pick(['Пойду к костру слушать истории!', 'В клуб изобретателей!', 'Рисовать!', 'Играть в прятки!'])]],
      [[a, `${b.name}, у тебя красивый шарф!`], [b, 'Спасибо! Это мой любимый!']],
      [[a, 'Знаешь, что мне сегодня снилось?'], [b, 'Что?'], [a, pick(['Что я умею летать!', 'Огромный торт!', 'Что мы все поехали на море!'])]],
      R === 'N' ? [[a, 'Пойдём на каток?'], [b, 'Давай! Только шарф поправлю.']] : R === 'S' ? [[a, 'Пойдём купаться?'], [b, 'Вода сегодня тёплая-тёплая!']] : [[a, 'Слышишь, речка шумит?'], [b, 'Пойдём к мосту, посмотрим на рыбок!']],
      wx === 'snow' || wx === 'blizzard' ? [[a, 'Смотри, снежинки!'], [b, 'Каждая — как маленькая звёздочка!']] : [[a, 'Какое сегодня небо!'], [b, pick(['Облака как барашки!', 'Голубое-голубое!'])]],
      INVENT[R].length ? [[a, `Знаешь новое изобретение — ${INVENT[R][INVENT[R].length - 1].n}?`], [b, 'Да! Хочу тоже что-нибудь придумать!']] : [[a, 'Давай что-нибудь изобретём?'], [b, 'Давай! Пойдём в клуб!']],
      [[a, 'Мне грустно чуть-чуть…'], [b, 'Давай обнимемся! 🤗'], [a, 'Уже лучше!']],
    ];
    talkQueue(pick(topics)); befriend(a, b, .02); return true;
  }
  return false;
}

// ---------- drawing ----------
function drawSeat(s, type) {
  const x = s.x, y = s.y;
  if (type === 'fire') { rr(x - 34, y - 10, 68, 16, 7, '#9b6b43', INK, 1.5); el(x - 34, y - 2, 6, 8, '#d9a06e', '#8a5a3c', 1); el(x + 34, y - 2, 6, 8, '#d9a06e', '#8a5a3c', 1); rr(x - 20, y - 15, 40, 8, 4, ['#ff8fab', '#4d96ff', '#ffd93d', '#6bcb77'][Math.round(x) % 4], null); }
  else if (type === 'gazebo') { rr(x - 30, y - 46, 60, 34, 12, '#8a5ac8', INK, 1.5); rr(x - 34, y - 16, 68, 18, 8, '#a77ddc', INK, 1.5); rr(x - 22, y - 40, 22, 16, 4, '#ffd93d', null); }
  else if (type === 'veranda') { ctx.beginPath(); ctx.ellipse(x, y - 8, 34, 20, 0, 0, Math.PI * 2); ctx.fillStyle = ['#ff8fab', '#34c3c9', '#ffd93d', '#b983ff', '#ffb347', '#6bcb77', '#4d96ff'][Math.round(x / 10) % 7]; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke(); el(x - 8, y - 16, 8, 4, 'rgba(255,255,255,.45)', null); }
  else if (type === 'club' || type === 'workshop') { rr(x - 16, y - 18, 32, 8, 3, '#c08a58', INK, 1.3); line(x - 12, y - 10, x - 12, y + 2, INK, 2); line(x + 12, y - 10, x + 12, y + 2, INK, 2); }
}
function drawSpotBase(S) {
  const x = S.x, y = S.y; ctx.save();
  if (S.type === 'gazebo') {
    ctx.beginPath(); ctx.ellipse(x, y + 10, 210, 92, 0, 0, Math.PI * 2); ctx.fillStyle = '#c99a6b'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + 4, 196, 82, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(120,80,50,.35)'; ctx.lineWidth = 2; ctx.stroke();
    for (const dx of [-185, 185]) rr(x + dx - 7, y - 220, 14, 220, 4, '#f5efe6', INK, 1.5);
    ctx.beginPath(); ctx.moveTo(x - 225, y - 215); ctx.quadraticCurveTo(x, y - 300, x + 225, y - 215); ctx.lineTo(x + 225, y - 200); ctx.quadraticCurveTo(x, y - 280, x - 225, y - 200); ctx.closePath(); ctx.fillStyle = '#e06a5a'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    garland(x - 185, y - 200, x + 185, y - 200, 60, 14);
    rr(x - 30, y - 18, 60, 30, 8, '#fff', INK, 1.5); rr(x - 10, y - 40, 20, 22, 6, '#ff8a65', INK, 1.3); el(x, y - 44, 5, 3, '#ffd93d', null);
  } else if (S.type === 'veranda') {
    rr(x - 230, y - 140, 460, 230, 10, '#d9a06e', INK, 2.5); for (let k = 1; k < 8; k++) line(x - 230, y - 140 + k * 29, x + 230, y - 140 + k * 29, 'rgba(120,80,50,.3)', 2);
    for (const dx of [-215, 215]) { rr(x + dx - 6, y - 330, 12, 200, 4, '#9b6b43', INK, 1.5); }
    ctx.beginPath(); ctx.moveTo(x - 209, y - 220); ctx.quadraticCurveTo(x, y - 150, x + 209, y - 220); ctx.strokeStyle = '#ffb347'; ctx.lineWidth = 9; ctx.stroke(); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
    garland(x - 209, y - 320, x + 209, y - 320, 40, 12);
    rr(x - 22, y - 86, 44, 26, 6, '#fff', INK, 1.5); rr(x - 14, y - 110, 10, 24, 3, '#ffe27a', INK, 1); rr(x + 4, y - 108, 10, 22, 3, '#ff8fab', INK, 1);
  } else if (S.type === 'glade') {
    for (const [dx, dy, c1, c2] of [[-110, 10, '#e06a5a', '#fff'], [120, 0, '#4d96ff', '#ffd93d']]) { ctx.save(); ctx.translate(x + dx, y + dy); ctx.beginPath(); ctx.ellipse(0, 0, 110, 52, 0, 0, Math.PI * 2); ctx.fillStyle = c1; ctx.fill(); ctx.clip(); ctx.fillStyle = c2; ctx.globalAlpha = .45; for (let k = -6; k <= 6; k++) { ctx.fillRect(k * 18, -60, 7, 120); ctx.fillRect(-120, k * 18, 240, 7); } ctx.restore(); ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 110, 52, 0, 0, Math.PI * 2); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
    for (const dx of [-250, 250]) { line(x + dx, y + 10, x + dx, y - 120, '#8a5a3c', 4); lantern(x + dx, y - 120); }
    rr(x - 18, y - 30, 36, 24, 6, '#c08a58', INK, 1.5); for (let k = 0; k < 3; k++) el(x - 9 + k * 9, y - 32, 5, 5, '#ff6b6b', INK, .8);
  } else if (S.type === 'club') {
    rr(x - 150, y - 210, 300, 210, 8, '#fff7e8', INK, 2.5); poly([[x - 168, y - 206], [x, y - 290], [x + 168, y - 206]], '#4d96ff', INK, 2.5);
    gear(x, y - 250, 16); rr(x - 120, y - 190, 240, 34, 8, '#fff', INK, 1.5); text('КЛУБ ИЗОБРЕТАТЕЛЕЙ', x, y - 172, 17, '#2b5c9a');
    rr(x - 120, y - 140, 240, 70, 6, '#cfe8ff', INK, 1.5); line(x - 120, y - 105, x + 120, y - 105, INK, 1.5);   // the shelf with inventions
    INVENT[S.R].slice(-6).forEach((iv, i) => { const sx = x - 100 + i * 40; iv.cols.slice(0, 4).forEach((c, k) => rr(sx - 9 + (k % 2) * 6, y - 112 - k * 7, 14, 7, 2, c, INK, .8)); });
    rr(x - 35, y - 60, 70, 60, 6, '#9b6b43', INK, 1.5);
  } else if (S.type === 'workshop') {
    rr(x - 170, y - 200, 340, 200, 6, '#b97a48', INK, 2.5); for (let k = 1; k < 8; k++) line(x - 170, y - 200 + k * 25, x + 170, y - 200 + k * 25, 'rgba(90,50,20,.3)', 2);
    poly([[x - 190, y - 196], [x, y - 270], [x + 190, y - 196]], '#8a5a3c', INK, 2.5); rr(x - 90, y - 250, 180, 34, 8, '#fff', INK, 1.5); text('🪚 МАСТЕРСКАЯ', x, y - 232, 17, '#8a5a3c');
    rr(x - 140, y - 170, 280, 120, 6, '#5a3a22', null);   // open front
    rr(x - 120, y - 150, 240, 12, 3, '#d9a06e', INK, 1.3); CRAFTED.slice(-6).forEach((ic, i) => text(ic, x - 100 + i * 40, y - 158, 22));
    for (const [tx, ic] of [[-100, '🪚'], [-50, '🔨'], [100, '📐']]) text(ic, x + tx, y - 96, 24);
    rr(x - 170, y + 28, 340, 24, 6, '#d9a06e', INK, 1.8); for (const dx of [-150, 150]) line(x + dx, y + 52, x + dx, y + 76, INK, 3);
    for (let k = 0; k < 9; k++) el(x - 160 + k * 40, y + 90, 6, 2, 'rgba(230,190,120,.8)', null);
  }
  ctx.restore();
}
function drawClubTable(S) {
  const x = S.x, y = S.y; rr(x - 110, y + 46, 220, 22, 6, '#c08a58', INK, 1.8); for (const dx of [-95, 95]) line(x + dx, y + 68, x + dx, y + 90, INK, 3);
  const G = S.G && S.G.kind === 'lego' ? S.G : null, n = G ? G.bricks : 6, cols = G ? G.cols : ['#ff6b6b', '#ffd93d', '#4d96ff', '#6bcb77', '#b983ff', '#ffb347'];
  for (let i = 0; i < n; i++) { const row = Math.floor(i / 6), k = i % 6; rr(x - 45 + k * 15 - row * 2, y + 36 - row * 9, 14, 9, 2, cols[i % cols.length], INK, .8); el(x - 41 + k * 15 - row * 2, y + 35 - row * 9, 2, 1.5, 'rgba(255,255,255,.6)', null); }
}
function garland(x0, y0, x1, y1, sag, n) {
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, y0 + sag, x1, y1); ctx.strokeStyle = INK; ctx.lineWidth = 1.5; ctx.stroke();
  for (let i = 1; i < n; i++) { const u = i / n, x = x0 + (x1 - x0) * u, y = y0 + (y1 - y0) * u + sag * 2 * u * (1 - u) * 1 + 6; const on = (Math.floor(T * 2) + i) % 3; el(x, y, 5, 6, ['#ffd93d', '#ff6b6b', '#6bcb77', '#4d96ff', '#b983ff'][i % 5], INK, 1); if (on) el(x, y, 9, 10, 'rgba(255,240,170,.35)', null); }
}
function lantern(x, y) { rr(x - 9, y - 14, 18, 22, 5, '#ffe27a', INK, 1.5); el(x, y - 3, 14, 14, `rgba(255,220,120,${.25 + .1 * Math.sin(T * 3 + x)})`, null); line(x - 9, y - 14, x + 9, y - 14, INK, 2); }
function gear(x, y, r) { ctx.save(); ctx.translate(x, y); ctx.rotate(T * .5); for (let k = 0; k < 8; k++) { ctx.rotate(Math.PI / 4); rr(-4, -r - 6, 8, 10, 2, '#ffd93d', INK, 1); } el(0, 0, r, r, '#ffd93d', INK, 1.5); el(0, 0, r * .4, r * .4, '#fff', INK, 1); ctx.restore(); }
// the drawing on an easel during a lesson
function drawEasel(x, y, G, wob) {
  ctx.save(); ctx.translate(x, y); line(-14, 0, -4, -54, '#8a5a3c', 3); line(14, 0, 4, -54, '#8a5a3c', 3); rr(-22, -60, 44, 36, 3, '#fff', INK, 1.5);
  ctx.translate(0, -42); ctx.scale(.75, .75); G.les.draw(G.stage, wob); ctx.restore();
}
function drawTreeHouse(t) {
  if (!t.th) return;
  const x = t.x, y = t.y - 110 * (t.s || 1);
  ctx.save();
  rr(x - 50, y, 100, 10, 3, '#9b6b43', INK, 1.5);
  if (t.th >= 2) { rr(x - 40, y - 46, 80, 46, 4, '#d9a06e', INK, 1.5); rr(x - 12, y - 32, 24, 20, 3, '#ffe9a8', INK, 1); }
  if (t.th >= 3) { poly([[x - 50, y - 44], [x, y - 80], [x + 50, y - 44]], '#e06a5a', INK, 1.5); line(x + 34, y + 10, x + 34, y + 100, '#c9a26b', 2); for (let k = 1; k < 6; k++) line(x + 28, y + 10 + k * 16, x + 40, y + 10 + k * 16, '#c9a26b', 2); text('🚩', x + 46, y - 74, 14); }
  ctx.restore();
}
EXTRA_DRAW.push(add => {
  for (const S of SPOTS) {
    if (S.type !== 'fire') add(S.x, S.y - 200, () => drawSpotBase(S), 500);
    if (S.type === 'club') add(S.x, S.y + 68, () => drawClubTable(S), 400);
    for (const s of S.seats) if (s.who || S.type !== 'club' && S.type !== 'workshop') add(s.x, s.y - 2, () => drawSeat(s, S.type), 200);
    const G = S.G; if (G && G.kind === 'lesson' && !G.done) { add(S.x + 30, S.y - 38, () => { ctx.save(); ctx.translate(S.x + 70, S.y - 40); ctx.scale(1.8, 1.8); drawEasel(0, 0, G, 0); ctx.restore(); }, 300); for (const c of seated(G)) add(c.x + 34 * c.dir, c.y + 1, () => drawEasel(c.x + 34 * c.dir, c.y, G, Math.sin(c.seed * 9) * 3), 200); }
  }
  for (const t of TREES) if (t.th) add(t.x, t.y + 1, () => drawTreeHouse(t), 300);
  const it = HELP.item; if (it) add(it.x, it.y, () => { const b = Math.sin(T * 4) * 4; text(it.ic, it.x, it.y - 18 + b, 30); for (let k = 0; k < 4; k++) { const a = T * 2 + k * 1.57; star5(it.x + Math.cos(a) * 30, it.y - 20 + Math.sin(a) * 22, 4 + Math.sin(T * 6 + k) * 2, '#ffd93d'); } }, 200);
  for (const c of chars) if (c.ask && !c.hidden) add(c.x, c.y + 3, () => { const y = c.y - c.spec.h * CHAR_K - 60 + Math.sin(T * 4) * 5; el(c.x, y, 22, 22, '#fff', '#ff8a65', 3); text('🙋', c.x, y + 1, 24); }, 200);
});

// ---------- save / load ----------
function hangSave() { return { inv: INVENT, craft: CRAFTED, th: TREES.map((t, i) => t.th ? [i, t.th, t.thBy || null] : null).filter(Boolean) }; }
function hangLoad(h) {
  if (!h || typeof h !== 'object') return;
  for (const R of REGS) if (Array.isArray(h.inv && h.inv[R])) INVENT[R] = h.inv[R].filter(x => x && typeof x.n === 'string').slice(-6).map(x => ({ n: x.n.slice(0, 60), cols: (x.cols || []).filter(c => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8) }));
  if (Array.isArray(h.craft)) CRAFTED.splice(0, CRAFTED.length, ...h.craft.map(String).map(s => s.slice(0, 4)).slice(-8));
  for (const e of h.th || []) { const t = TREES[e[0]]; if (t) { t.th = clamp(+e[1] || 0, 0, 3); t.thBy = Array.isArray(e[2]) ? e[2].map(String) : null; } }
}
