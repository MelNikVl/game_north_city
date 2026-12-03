// =====================================================================
// buildings registry (selection / following)
// =====================================================================
const BLD = [];
function addB(o) { BLD.push(o); return o; }
function BBOX(b) { return { x0: b.x - b.w / 2, x1: b.x + b.w / 2, y0: b.y - b.h, y1: b.y + 20 }; }
function who(list) { const n = list.filter(Boolean).map(c => c.name); return n.length ? n.join(', ') : 'никого'; }
const RU = R => R === 'S' ? ' (юг)' : R === 'M' ? ' (горы)' : '';
for (const B of SCHOOLS) addB({ x: B.x, y: B.y, w: 430, h: 400, name: '🏫 Школа' + RU(regionOf(B.x)), info: () => `Учитель: ${B.teacher.who ? B.teacher.who.name : 'нет'}\nУченики: ${who(B.slots.map(s => s.who))}${isNight() ? '\nНочью школа закрыта' : ''}`,
  acts: () => [['🎒', 'Отправить учиться', ACT.student], ['📚', 'Кто будет учителем?', ACT.teacher]] });
for (const B of OFFICES) addB({ x: B.x, y: B.y, w: 340, h: 380, name: '🏢 Офис' + RU(regionOf(B.x)), info: () => `Работают: ${who(B.slots.map(s => s.who))}`, acts: () => [['💼', 'Отправить работать', ACT.office]] });
for (const B of CAFES) addB({ x: B.x, y: B.y + 100, w: 520, h: 440, name: '☕ ' + ({ N: 'Кафе «Какао»', S: 'Кафе «Кокос»', M: 'Кафе «Шишка»' })[regionOf(B.x)], info: () => `Сидят: ${who(B.seats.map(s => s.who))}\nРыбы: ${town.fish}`, acts: () => [['☕', 'Кто пойдёт в кафе?', ACT.cafe]] });
for (const R of REGS) {
  const [sx, sy] = PLACES[R].screen, [fx, fy] = PLACES[R].fest, here = () => evRegion() === R && (ev.type || ev.prep);
  const movieOn = () => ev.type === 'movie' && evRegion() === R;
  addB({ x: sx, y: sy, w: 460, h: 320, R, name: '🎬 Кинотеатр' + RU(R), info: () => movieOn() ? `Идёт фильм «${filmAt(Math.max(0, ev.time - 2)).film.title}»\nСмотрят: ${SEATS.filter(s => s.who).length}` : 'Сейчас фильма нет. Нажми «Включить кино» — зрители придут на площадь, и ты посмотришь мультфильм вместе с ними.',
    acts: () => movieOn() ? [['🍿', 'Смотреть кино', 'cinema'], ['✋', 'Выключить кино', 'endmovie']] : [['🎬', 'Включить кино', 'cinema']] });
  addB({ x: fx, y: fy + 60, w: 600, h: 200, name: ({ N: '⛲ Городская площадь', S: '🌴 Площадь летнего города', M: '⛰️ Площадь горного городка' })[R], info: () => here() ? `Сейчас: ${EVENTS[ev.type || ev.prep.type].ru}` : 'Пока тихо. Можно устроить праздник!',
    acts: () => [['🥞', 'Масленица', 'fest:' + R], ['🎄', 'Новый год', 'newyear:' + R], ['🎬', 'Кино', 'movie:' + R], ['🗳️', 'Голосовать', ACT.vote]] });
}
for (const t of TOILETS) addB({ x: t.x, y: t.y, w: 90, h: 120, name: `🚽 Туалет ${t.name}`, info: () => t.state === 'broken' ? 'Сломался! Течёт вода!' : fixInfo(t), acts: () => fixAct(t) });
for (const g of igloos) addB({ x: g.x, y: g.y, w: 220, h: 140, name: '🧊 Снежный дом', hide: () => g.state === 'empty',
  info: () => g.state === 'built' ? 'Готовый снежный дом' : g.state === 'melting' ? 'Тает…' : `Строят: ${who(g.spots)}\nБлоков: ${g.blocks} из ${IG_N}, в запасе ${g.pile}${g.cutter ? '\n' + g.cutter.name + ' пилит блоки' : ''}`,
  acts: () => g.state === 'site' ? [['🧊', 'Позвать строителя', ACT.igloo, g]] : [] });
for (const h of huts) addB({ x: h.x, y: h.y, w: 200, h: 170, name: '🌲 Шалаш', hide: () => h.state === 'empty',
  info: () => h.state === 'built' ? 'Шалаш готов!' : `Строят: ${who(h.spots)}\nПалки: ${h.sticks}/${HUT_N}, ветки: ${h.branches}/${HUT_B}`,
  acts: () => h.state === 'site' ? [['🌲', 'Позвать строителя', ACT.hut, h]] : [] });
for (const h of houses) addHouseB(h);
function addHouseB(h) { return addB({ x: h.x, y: h.y, w: 290, h: h.sp === 'monkey' ? 420 : 270, name: `🏠 Домик: ${h.owner.name}`,
  info: () => `Хозяин: ${h.owner.name} (${h.owner.spec.ru})\n${h.owner.inside === h ? (h.owner.sleeping ? 'Спит 😴' : 'Дома') : 'Сейчас: ' + actLabel(h.owner)}${h.guest ? '\nВ гостях: ' + h.guest.name + ' 🫖' : ''}${h.mail ? '\nВ ящике письмо ✉️' : ''}${h.fix && h.fix.state !== 'ok' ? '\n' + fixInfo(h.fix) : ''}`,
  acts: () => [['🏠', `Позвать ${h.owner.name} домой`, 'callhome', h.owner], ['🫖', 'Кто придёт в гости?', ACT.visit, h.owner], ['🎨', 'Кто перекрасит домик?', ACT.paint, h], ['🎂', 'Устроить день рождения', 'bday', h.owner], ...(h.fix ? fixAct(h.fix) : [])] }); }
addB({ x: LAKE.x, y: LAKE.y + 200, w: 2000, h: 520, name: '⛸️ Озеро: каток и рыбалка', info: () => `Катаются: ${who(chars.filter(c => c.skate))}\nРыбачат: ${who(HOLES.filter(h => !h.pier).map(h => h.who))}\nРыбы в городке: ${town.fish}`,
  acts: () => [['⛸️', 'Кататься на коньках', ACT.skate], ['🎣', 'Рыбачить', ACT.fish]] });
addB({ x: 1500, y: 1250, w: 2200, h: 950, name: '🛷 Горка', info: () => `Катаются: ${who(chars.filter(c => c.act === ACT.sled))}`, acts: () => [['🛷', 'Кататься с горки', ACT.sled]] });
addB({ x: 7900, y: 1130, w: 2200, h: 380, name: '✈️ Аэропорт', info: () => (plane.rider ? `Летит: ${plane.rider.name}` : PLANEFIX.state !== 'ok' ? 'Маленький самолёт сломан!\n' + fixInfo(PLANEFIX) : 'Самолёт ждёт пилота') + `\nБольшой самолёт на юг: ${JET.state === 'stop' && JET.at === 'N' ? 'посадка!' : 'в пути'}`,
  acts: () => [['✈️', 'Полетать', ACT.plane], ['🪂', 'Прыгнуть с парашютом', ACT.para], ['🌴', 'Улететь на юг', ACT.trip], ...fixAct(PLANEFIX)] });
const shopInfo = s => `Продавец: ${s.seller.who ? s.seller.who.name : 'нет'}\nПокупатели: ${who(s.slots.map(q => q.who))}`;
const shopInfo2 = s => s.type === 'post' ? `Писем ждут доставки: ${town.mail}\n${shopInfo(s)}` : s.type === 'autos' ? `Машин в городе: ${cars.filter(k => k.region === s.region).length} из ${s.region === 'N' ? 6 : 5}\n${shopInfo(s)}` : shopInfo(s);
const SHOP_UI = { grocery: ['🛒 Магазин «Продукты»', [['🛒', 'Сходить за покупками', 'shop']]], flowers: ['💐 Цветочный магазин', [['💐', 'Купить цветы', 'shop']]],
  post: ['✉️ Почта', [['✉️', 'Кто разнесёт письма?', 'mail']]], autos: ['🚘 Автосалон', [['🚘', 'Кто купит машину?', 'buycar']]] };
for (const sh of SHOPS) addB({ x: sh.x, y: sh.y, w: sh.w + 20, h: 290, name: SHOP_UI[sh.type][0] + RU(sh.region), info: () => shopInfo2(sh), acts: () => [...SHOP_UI[sh.type][1].map(([i, l, a]) => [i, l, ACT[a]]), ['🧾', 'Кто будет продавцом?', ACT.seller, sh]] });
for (const R of REGS) addB({ x: ({ N: 1120, S: 12030, M: 31280 })[R], y: ({ N: 2600, S: 3680, M: 3160 })[R], w: 1250, h: 200, name: '🅿️ Парковка' + RU(R), info: () => cars.filter(k => k.region === R).map((k, i) => `Машина ${i + 1}: ${k.rider ? 'едет ' + k.rider.name : k.fix.state === 'ok' ? 'стоит' : 'сломана 🔧'}`).join('\n'),
  acts: () => [['🚗', 'Покататься', ACT.car], ...cars.filter(k => k.fix.state === 'broken' && k.region === R).slice(0, 1).flatMap(k => fixAct(k.fix))] });
for (const b of HOTELS) addB({ x: b.x, y: b.y, w: b.w + 40, h: b.h + 100, name: `🏨 ${b.name}`, info: () => `Гости: ${who(b.rooms.map(r => r.who))}\nСвободных номеров: ${b.rooms.filter(r => !r.who).length} из ${b.rooms.length}`, acts: () => [['🏨', 'Кто поселится?', ACT.hotel]] });
const tripActs = R => REGS.filter(r => r !== R).map(r => [REG[r].ic, `Кто поедет ${REG[r].to}?`, ACT.trip, { region: r }]);
for (const st of [STN_N, STN_S, STN_M]) addB({ x: st.x, y: st.y + 40, w: 900, h: 300, name: '🚂 Вокзал ' + ({ N: '«Северный»', S: '«Южный»', M: '«Горный»' })[st.side],
  info: () => `Поезд: ${TRAIN.state === 'stop' ? (TRAIN.at === st.side ? 'стоит здесь — посадка!' : 'на другом вокзале') : 'едет'}\nВ поезде: ${who(TRAIN.pax)}`, acts: () => tripActs(st.side) });
addB({ x: 17300, y: 1130, w: 2600, h: 380, name: '✈️ Аэропорт «Лето»', info: () => `Большой самолёт: ${JET.state === 'stop' && JET.at === 'S' ? 'посадка!' : 'в пути'}\nНа борту: ${who(JET.pax)}`, acts: () => tripActs('S') });
addB({ x: 27450, y: 1130, w: 2500, h: 380, name: '✈️ Аэропорт «Горы»', info: () => `Большой самолёт: ${JET.state === 'stop' && JET.at === 'M' ? 'посадка!' : 'в пути'}\nНа борту: ${who(JET.pax)}`, acts: () => tripActs('M') });
for (const h of HALLS) addB({ x: h.x, y: h.y + 10, w: 440, h: 250, name: (h.kind === 'rail' ? '🚉 Зал ожидания: вокзал' : '✈️ Зал ожидания: аэропорт') + RU(h.R),
  info: () => { const L = h.seats.map(s => s.who).filter(Boolean), sl = L.filter(c => c.sleeping); return `Скамеек: 3, мест: ${h.seats.length}. ${h.kind === 'rail' ? 'Здесь ждут поезд.' : 'Здесь ждут самолёт.'} Ночью можно поспать, если нет свободной комнаты.\nСидят: ${who(L.filter(c => !c.sleeping))}` + (sl.length ? `\nСпят: ${who(sl)}` : ''); },
  acts: () => [['🚉', 'Посмотреть на поезда и самолёты', ACT.waithall], ...tripActs(h.R)] });
for (const R of REGS) addB({ x: DOCKS[R].x - 40, y: DOCKS[R].y + 120, w: 360, h: 260, name: '⛴️ Причал' + RU(R), info: () => `Корабль: ${SHIP.state === 'stop' ? (SHIP.at === R ? 'у причала — посадка!' : 'у другого причала') : 'плывёт'}\nНа борту: ${who(SHIP.pax)}`, acts: () => tripActs(R) });
for (const R in CAMPFIRES) addB({ x: CAMPFIRES[R].x, y: CAMPFIRES[R].y + 80, w: 520, h: 260, name: '🔥 Костровая поляна' + RU(R), info: () => ev.type === 'campfire' && evRegion() === R ? `Горит костёр! У огня: ${ev.fire.sit.length}` : 'Сюда собираются вечером рассказывать истории', acts: () => [['🔥', 'Устроить вечер у костра', 'campfire:' + R]] });
addB({ x: OBS.x, y: OBS.y + 20, w: 260, h: 300, name: '🔭 Обсерватория', info: () => SUN.dark > .3 ? 'Сейчас видно звёзды!' : 'Звёзды видно вечером и ночью', acts: () => [['🔭', 'Смотреть на звёзды', ACT.stars]] });
addB({ x: 29700, y: 1350, w: 1900, h: 1100, name: '🏔️ Гора и тропа', info: () => `Ходили на вершину: ${STATS.summit || 0} раз`, acts: () => [['🥾', 'Пойти в поход', ACT.hike]] });
addB({ x: RIV.x, y: RIV.y1, w: 320, h: RIV.y1 - RIV.y0 + 80, name: '🏞️ Горная речка', info: () => { const s = bridgeSite(), n = BRIDGES.filter(b => b.state === 'built').length;
  return `Пешеходных мостов: ${n} из ${BRIDGES.length}` + (s ? `\nСтроят мост: ${s.planks}/${BRIDGE_N} 🪵\nСтроят: ${who(s.spots)}\nБрёвна в городе: ${STORE.M.wood}` : n < BRIDGES.length ? '\nБез моста соседям приходится ходить в обход' : '\nВсе мосты построены!'); },
  acts: () => bridgeSite() ? [['🔨', 'Кто будет строить мост?', ACT.bridge, bridgeSite()]] : bridgeFree() ? [['🌉', 'Начать строить мост', 'project', 'bridge']] : [] });
addB({ x: 28000, y: 4400, w: 7600, h: 1300, name: '🌲 Горный лес', info: () => `Ягодных кустов с ягодами: ${BERRIES.filter(b => b.on).length}\nГрибов: ${MUSH.filter(m => m.on && m.x > 23000).length}`, acts: () => [['🫐', 'Собирать ягоды', ACT.berries], ['🍄', 'По грибы', ACT.mushroom], ['🌳', 'Сажать деревья', ACT.trees]] });
addB({ x: STAD_S.x, y: STAD_S.y + 200, w: 900, h: 500, name: '⚽ Пляжный футбол', info: () => `Счёт ${STAD_S.score[0]} : ${STAD_S.score[1]}\nИграют: ${who([...STAD_S.team[0], ...STAD_S.team[1]])}`, acts: () => [['⚽', 'Играть в футбол', ACT.football]] });
addB({ x: BASK.x, y: BASK.y + 100, w: 640, h: 400, name: '🏀 Баскетбол', info: () => `Счёт ${BASK.score[0]} : ${BASK.score[1]}\nИграют: ${who([...BASK.sides[0], ...BASK.sides[1]])}`, acts: () => [['🏀', 'Играть в баскетбол', ACT.basket]] });
addB({ x: 14500, y: 4700, w: 3000, h: 800, name: '🏄 Пляжные соревнования', info: () => ev.cont ? `Идёт: ${EVENTS[ev.cont.kind].ru}` : 'Можно устроить соревнования!', acts: () => [['🏄', 'Сёрфинг', 'surfcup:S'], ['🤿', 'Снорклинг', 'snorkel:S'], ['🏐', 'Турнир по волейболу', 'volleycup:S'], ['🎭', 'Карнавал', 'carnival:S']] });
addB({ x: STAD.x, y: STAD.y + 260, w: 1100, h: 700, name: '🏟️ Стадион', info: () => ev.type === 'sports' ? 'Идут соревнования по бегу!' : `Футбол: красные ${STAD.score[0]} : ${STAD.score[1]} синие\nИграют: ${who([...STAD.team[0], ...STAD.team[1]])}`,
  acts: () => [['⚽', 'Играть в футбол', ACT.football], ['🏅', 'Устроить соревнования', 'sports']] });
for (const K of COURTS) addB({ x: K.x, y: K.y + 90, w: K.w + 200, h: 320, name: K.region === 'N' ? '🏐 Волейбольная площадка' : '🏐 Пляжный волейбол', info: () => `Счёт ${K.score[0]} : ${K.score[1]}\nИграют: ${who([...K.sides[0], ...K.sides[1]])}`, acts: () => [['🏐', 'Играть в волейбол', ACT.volley, K]] });
for (const tb of CHESS) addB({ x: tb.x, y: tb.y + 20, w: 220, h: 150, name: '♟️ Шахматы', info: () => `Играют: ${who([tb.a, tb.b])}${tb.game ? '\nИдёт партия!' : ''}`, acts: () => [['♟️', 'Сыграть в шахматы', ACT.chess, tb]] });
for (const L of LOGHOUSES) addB({ x: L.x, y: L.y + 20, w: 320, h: 300, name: '🪵 Деревянный дом', hide: () => L.state === 'empty',
  info: () => L.state === 'built' ? `Новый дом готов!\nЖилец: ${who(L.rooms.map(r => r.who))}${L.fix.state !== 'ok' ? '\n' + fixInfo(L.fix) : ''}` : `Строят: ${who(L.spots)}\nБрёвна: ${L.logs}/${LOG_N}, доски крыши: ${L.boards}/${BOARD_N}`,
  acts: () => L.state === 'site' ? [['🪵', 'Позвать строителя', ACT.logs, L]] : fixAct(L.fix) });
for (const p of POLES) addB({ x: p.x, y: p.y + 10, w: 140, h: 240, name: '⚡ Столб с электричеством', info: () => p.state === 'broken' ? 'Свет погас! Нужен электрик.' : fixInfo(p), acts: () => fixAct(p) });
for (const b of BEDS) addB({ x: b.x, y: b.y + 20, w: b.w + 60, h: 80, name: '🌷 Клумба', info: () => `Цветов: ${b.f.length} из ${b.n}${b.who ? '\nСажает: ' + b.who.name : ''}`, acts: () => b.f.length < b.n ? [['🌷', 'Кто посадит цветы?', ACT.flowers, b]] : [] });
addB({ x: 1100, y: 2300, w: 1800, h: 900, name: '🍄 Лес', info: () => `Грибов в лесу: ${MUSH.filter(m => m.on).length}\nСобрано грибов: ${town.mush}`, acts: () => [['🍄', 'Пойти по грибы', ACT.mushroom], ['🌱', 'Сажать ёлочки', ACT.trees]] });
addB({ x: 6170, y: 2380, w: 500, h: 700, name: '🌲 Питомник', info: () => `Посажено деревьев: ${plantedN('N')}`, acts: () => [['🌱', 'Сажать ёлочки', ACT.trees]] });
addB({ x: 14500, y: 4500, w: 7000, h: 1100, name: '🏖️ Пляж', info: () => `Купаются: ${who(chars.filter(c => c.act === ACT.swim))}\nЗагорают: ${who(SUNBEDS.map(s => s.who))}`,
  acts: () => [['🏊', 'Купаться', ACT.swim], ['😎', 'Загорать', ACT.sunbathe], ['🏰', 'Строить замок', ACT.sandcastle], ['🐚', 'Собирать ракушки', ACT.shells], ['🌴', 'Сажать пальмы', ACT.trees]] });
addB({ x: KIOSK.x, y: KIOSK.y + 20, w: 220, h: 240, name: '🍦 Мороженое', info: () => 'Самое вкусное мороженое на юге!', acts: () => [['🍦', 'Кто хочет мороженое?', ACT.icecream]] });
addB({ x: FIELD.x, y: FIELD.y + 220, w: 1000, h: 520, name: '❄️ Поле для снежков', info: () => `Играют: ${who(chars.filter(c => c.sb))}`, acts: () => [['❄️', 'Играть в снежки', ACT.snowball]] });
for (const P of PIERS) { const hs = HOLES.filter(h => h.pier && Math.abs(h.x - P.x) < 300); addB({ x: P.x, y: P.y + 100, w: 400, h: 260, name: '🎣 Пирс' + RU(regionOf(P.x)), info: () => `Рыбачат: ${who(hs.map(h => h.who))}`, acts: () => [['🎣', 'Рыбачить на пирсе', ACT.fish, hs.find(h => !h.who)]] }); }
addB({ x: 4450, y: 4600, w: 1700, h: 700, name: '☃️ Парк снеговиков', info: () => `Снеговиков: ${snowmen.length}`, acts: () => [['☃️', 'Слепить снеговика', ACT.snowman]] });

// =====================================================================
// tasks
// =====================================================================
function tasks() {
  const L = [];
  for (const f of FIX) if (f.state === 'broken' && !f.who) L.push({ ic: FIXK[f.kind].icon, text: f.kind === 'toilet' ? `Починить туалет ${f.name}` : f.kind === 'power' ? 'Починить свет: погасли фонари' : f.kind === 'car' ? 'Починить машину' : f.kind === 'plane' ? 'Починить самолёт' : `Починить крышу ${f.h.owner ? 'у домика ' + f.h.owner.name : 'нового дома'}`, act: ACT.repair, tg: f, at: f });
  if (ev.prep) L.push({ ic: '🎀', text: `Подготовить праздник «${EVENTS[ev.prep.type].ru}» (${ev.prep.n}/${ev.prep.need})`, act: ACT.prepare, at: FEST });
  const lg = LOGHOUSES.find(g => g.state === 'site');
  if (lg) L.push({ ic: '🪵', text: `Построить деревянный дом (${lg.logs + lg.boards}/${LOG_N + BOARD_N})`, act: ACT.logs, tg: lg, at: lg });
  const bs = bridgeSite();
  if (bs) L.push({ ic: '🌉', text: `Построить мост через речку (${bs.planks}/${BRIDGE_N})`, act: ACT.bridge, tg: bs, at: { x: riverX(bs.y), y: bs.y } });
  if (town.mail >= 3 && !chars.some(c => c.act === ACT.mail)) L.push({ ic: '✉️', text: `Разнести письма (${town.mail})`, act: ACT.mail, at: SHOP.post });
  for (const h of houses) if (h.painter) { L.push({ ic: '🎨', text: h.painter === h.owner ? `${h.painter.name} красит свой домик` : `${h.painter.name} красит домик ${h.owner.name}`, act: ACT.paint, tg: null, at: h }); break; }
  const ns = SHOPS.find(s => !s.seller.who);
  if (ns && !isNight()) L.push({ ic: '🧾', text: `В магазине «${ns.name}» нет продавца`, act: ACT.seller, tg: ns, at: ns });
  const eb = BEDS.find(b => b.region === 'N' && b.f.length === 0 && !b.who);
  if (eb) L.push({ ic: '🌷', text: 'Посадить цветы на пустой клумбе', act: ACT.flowers, tg: eb, at: eb });
  if (MUSH.filter(m => m.on).length >= 18) L.push({ ic: '🍄', text: 'В лесу выросли грибы!', act: ACT.mushroom, at: MUSH.find(m => m.on) });
  const ig = igloos.find(g => g.state === 'site');
  if (ig) L.push({ ic: '🧊', text: `Построить снежный дом (${ig.blocks}/${IG_N})`, act: ACT.igloo, tg: ig, at: ig });
  const hu = huts.find(h => h.state === 'site');
  if (hu) L.push({ ic: '🌲', text: `Построить шалаш в лесу`, act: ACT.hut, tg: hu, at: hu });
  if (town.fish < 5) L.push({ ic: '🐟', text: `Мало рыбы (${town.fish})! Наловить`, act: ACT.fish, at: HOLES[0] });
  for (const o of OBJS) if (o.kind === 'site') L.unshift({ ic: '🏗️', text: `${REG[o.region].ic} Построить новый дом (${o.prog}/${o.need})`, act: ACT.build, tg: o, at: o });
  for (const R of REGS) {
    if (foodIn(R) < 10) { const k = objOf('kitchen', R); L.unshift({ ic: '🍲', text: `${REG[R].ic} Мало еды (${foodIn(R)})! Приготовить обед`, act: ACT.cook, at: k }); }
    if (STORE[R].grain < 4 && objOf('farm', R)) { const o = objOf('farm', R); L.push({ ic: '🌾', text: `${REG[R].ic} Кончается зерно — на огород!`, act: ACT.farm, tg: o, at: o }); }
  }
  for (const B of SCHOOLS) if (!B.teacher.who && !isNight()) L.push({ ic: '📚', text: 'В школе нет учителя' + RU(regionOf(B.x)), act: ACT.teacher, at: B });
  if (snowmen.length < 4) L.push({ ic: '☃️', text: 'Слепить снеговика', act: ACT.snowman, at: { x: 4400, y: 4300 } });
  if (ev.type === 'birthday') L.push({ ic: '🎁', text: `Поздравить ${ev.who.name} с днём рождения`, act: ACT.birthday, at: ev.who.home });
  else if (ev.type) L.push({ ic: EVENTS[ev.type].icon, text: `Позвать на праздник: ${EVENTS[ev.type].ru}`, act: ACT[ev.type], at: FEST });
  if (!plane.res && !weather().bad && PLANEFIX.state === 'ok') L.push({ ic: '✈️', text: 'Самолёт ждёт пилота', act: ACT.plane, at: plane });
  return L.slice(0, 10);
}

// =====================================================================
// input
// =====================================================================
let mode = null; // {type:'goto', c} | {type:'assign', act, tg, text}
const hintEl = document.getElementById('hint'), hintText = document.getElementById('hintText');
function setMode(m) {
  mode = m; cv.classList.toggle('aim', !!m);
  if (!m) { hintEl.style.display = 'none'; return; }
  hintText.textContent = m.type === 'goto' ? `👉 Нажми на карте, куда идти ${m.c.name}` : `${m.text}: нажми на зверька (или на имя в списке 👀)`;
  hintEl.style.display = 'flex';
}
document.getElementById('hintX').onclick = () => setMode(null);
let downChar = null;
const pointers = new Map(); let dragMoved = 0, pinchD = 0, lastX = 0, lastY = 0;
cv.addEventListener('pointerdown', e => {
  if (e.button === 2) return;   // right click opens the helper menu (contextmenu below)
  cv.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  dragMoved = 0; lastX = e.clientX; lastY = e.clientY; cv.classList.add('drag'); hideMenu();
  downChar = pointers.size === 1 ? charAt(cam.x + e.clientX / cam.s, cam.y + e.clientY / cam.s) : null;
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchD = Math.hypot(a.x - b.x, a.y - b.y); }
});
cv.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) return;
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchD > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinchD);
    pinchD = d; dragMoved = 99; return;
  }
  const dx = e.clientX - lastX, dy = e.clientY - lastY; lastX = e.clientX; lastY = e.clientY;
  dragMoved += Math.abs(dx) + Math.abs(dy);
  if (dragMoved > 8) { if (follow) { follow = null; cardFor(null); } closeRing(); cam.x -= dx / cam.s; cam.y -= dy / cam.s; clampCam(); }
});
function endPointer(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId); cv.classList.remove('drag');
  if (pointers.size < 2) pinchD = 0;
  if (dragMoved <= 8 && pointers.size === 0) clickAt(e.clientX, e.clientY);
  if (pointers.size === 1) { const p = [...pointers.values()][0]; lastX = p.x; lastY = p.y; }
}
cv.addEventListener('pointerup', endPointer); cv.addEventListener('pointercancel', endPointer);
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * .0015)); }, { passive: false });
// right click on something broken (or any place with a job): pick who goes, idle ones first
cv.addEventListener('contextmenu', e => {
  e.preventDefault(); if (cinemaView) return;
  const wx = cam.x + e.clientX / cam.s, wy = cam.y + e.clientY / cam.s;
  const br = FIX.filter(f => f.state === 'broken' && !f.who).map(f => [f, Math.min(dist(f.x, f.y, wx, wy), dist(f.x, f.y - 120, wx, wy))]).sort((a, b) => a[1] - b[1])[0];
  if (br && br[1] < 260) {   // something broken: straight to "who will fix it?"
    const f = br[0], fb = { x: f.x, y: f.y + 20, w: 200, h: 200, name: `${FIXK[f.kind].icon} Сломалось`, acts: () => fixAct(f) };
    return openRing({ kind: 'bld', o: fb }, whoItems(ACT.repair, f, regionOf(f.x), `${FIXK[f.kind].icon} Кто починит?`));
  }
  clickAt(e.clientX, e.clientY);   // anything else: the same menu as a left click
});
function helperMenu(e, title, act, tg, R) {
  const L = chars.filter(c => !c.hidden && !c.trip && !c.sleeping && rg(c) === R && !(act.region && typeof act.region === 'string' && act.region !== R))
    .map(c => [c, isFree(c) && canInterrupt(c) ? 0 : 1, dist(c.x, c.y, tg && tg.x != null ? tg.x : c.x, tg && tg.y != null ? tg.y : c.y)])
    .sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, 8);
  menu.innerHTML = `<div class="mt"></div>`; menu.querySelector('.mt').textContent = title;
  if (!L.length) { const d = document.createElement('div'); d.className = 'empty'; d.textContent = 'Никого нет рядом'; menu.appendChild(d); }
  for (const [c, busy] of L) {
    const b = document.createElement('button'); b.className = 'act who';
    b.innerHTML = `<b></b> <small></small>`; b.querySelector('b').textContent = c.name; b.querySelector('small').textContent = busy ? actLabel(c) : '😴 ничего не делает';
    b.onclick = () => { hideMenu(); giveOrder(c, act, tg); select({ kind: 'char', o: c }); };
    menu.appendChild(b);
  }
  menu.style.top = Math.max(12, Math.min(e.clientY, innerHeight - 420)) + 'px'; menu.style.right = Math.max(12, innerWidth - e.clientX - 230) + 'px'; menu.style.display = 'block';
}
document.addEventListener('pointerdown', e => { if (menu.style.display === 'block' && !menu.contains(e.target) && !(e.target.closest && e.target.closest('#tr'))) hideMenu(); });
function charAt(wx, wy) {
  let best = null, bd = Math.max(90, 64 / cam.s);   // generous: a walking animal is easy to catch
  for (const c of chars) {
    const s = c.inside ? .5 : CHAR_K, cy = c.hidden ? c.y - 30 : c.y - c.spec.h * s / 2;
    const d = Math.hypot(c.x - wx, cy - wy); if (d < bd) { bd = d; best = c; }
  }
  return best;
}
function bldAt(wx, wy) {
  let best = null, ba = 1e12;
  for (const b of BLD) { if (b.hide && b.hide()) continue; const bb = BBOX(b); if (wx > bb.x0 && wx < bb.x1 && wy > bb.y0 && wy < bb.y1) { const a = b.w * b.h; if (a < ba) { ba = a; best = b; } } }
  return best;
}
function clickAt(sx, sy) {
  if (cinemaView) return;
  if (helpClick(sx, sy)) return;
  const wx = cam.x + sx / cam.s, wy = cam.y + sy / cam.s;
  if (mode && mode.type === 'goto') {
    const c = mode.c;
    if (inGap(wx) || (regionOf(wx) === 'S' && wy > SEA_S + 40) || (regionOf(wx) === 'M' && wy > SEA_M + 40)) { say(c, inGap(wx) ? 'Туда не дойти — там море! Можно поехать на поезде или корабле.' : 'Там море! Можно только купаться.'); return; }
    giveOrder(c, ACT.goto, { x: wx, y: wy }); setMode(null); select({ kind: 'char', o: c }); return;
  }
  const c = (downChar && !downChar.hidden ? downChar : null) || charAt(wx, wy);   // the animal that was under the finger when it pressed
  if (mode && mode.type === 'assign') { if (c) { giveOrder(c, mode.act, mode.tg); setMode(null); focusOn({ kind: 'char', o: c }); } return; }
  if (c) { openRing({ kind: 'char', o: c }); return; }
  const b = bldAt(wx, wy);
  if (b) openRing({ kind: 'bld', o: b }); else { closeRing(); select(null); }
}
function select(f) {
  follow = f;
  if (f && cam.s < .75) cam.s = .75;
  cardFor(f); updatePanel(true);
}
const zc = f => zoomAt(VW / 2, VH / 2, f);
document.getElementById('zin').onclick = () => zc(1.3);
document.getElementById('zout').onclick = () => zc(1 / 1.3);
const viewRegion = () => regionOf(cam.x + VW / cam.s / 2);
document.getElementById('home').onclick = () => { select(null); const R = viewRegion(); cam.s = minScale(); centerOn(REG[R].cx, H / 2); };
function goTown(R) { select(null); if (cam.s < .35) cam.s = .35; centerOn(REG[R].cx, REG[R].cy); updatePanel(true); }
document.querySelectorAll('[data-town]').forEach(b => b.onclick = () => goTown(b.dataset.town));
document.getElementById('bRegion').onclick = () => { select(null); const N2 = REG[viewRegion()].next; if (cam.s < .35) cam.s = .35; centerOn(REG[N2].cx, REG[N2].cy); };
const store = { get(k, d) { try { const v = localStorage.getItem('npg_' + k); return v == null ? d : v === '1'; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('npg_' + k, v ? '1' : '0'); } catch (e) { } } };
function togglePanel(id, force) {
  const e = document.getElementById(id); const show = force != null ? force : e.classList.contains('hidden');
  e.classList.toggle('hidden', !show); store.set(id === 'mini' ? 'mini2' : id, show);
}
// the map starts closed (a fresh setting, so it is closed for old players too); 🗺️ opens it
for (const id of ['tasksPanel', 'whoPanel', 'feedPanel', 'mini']) togglePanel(id, id === 'mini' ? store.get('mini2', false) : store.get(id, id !== 'whoPanel'));
document.getElementById('miniX').onclick = () => togglePanel('mini', false);
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => togglePanel(b.dataset.close, false));
document.getElementById('bTasks').onclick = () => togglePanel('tasksPanel');
document.getElementById('bWho').onclick = () => togglePanel('whoPanel');
// ---------- feed: everything that happens, and what the animals say to each other ----------
const FEED = []; let feedTab = 'all', feedDirty = true;
// who and where a line is about: animals named in it, and the holiday or contest it belongs to
const NAME_RE = n => new RegExp('(^|[^А-Яа-яЁёA-Za-z])' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=[^А-Яа-яЁёA-Za-z]|$)');
function evSpot(type, R) {
  if (type === 'sports') return [STAD.x, STAD.y];
  if (type === 'volleycup') return [COURTS[1].x, COURTS[1].y];
  if (type === 'surfcup' || type === 'snorkel') return [13300, 4200];
  if (type === 'carnival') return [paradeLead()[0], 2510];
  if (type === 'campfire') { const P = CAMPFIRES[R] || CAMPFIRES.N; return [P.x, P.y]; }
  if (type === 'birthday' && ev.who) return [ev.who.home.x, ev.who.home.y];
  const P = PLACES[R] || PLACES.N; return [P.fest[0], P.fest[1]];
}
function feedLinks(text, who) {
  const cs = [];
  if (who) { const c = chars.find(o => o.name === who); if (c) cs.push(c); }
  for (const c of chars) if (!c.hidden && !cs.includes(c) && text.includes(c.name) && NAME_RE(c.name).test(text)) cs.push(c);
  let spot = null; const type = ev.type || (ev.prep && ev.prep.type);
  if (type && EVENTS[type] && (text.includes(EVENTS[type].icon) || text.includes(EVENTS[type].ru))) { const R = ev.type ? evRegion() : (ev.prep.region || 'N'); spot = { x: evSpot(type, R)[0], y: evSpot(type, R)[1], type }; }
  return { cs: cs.slice(0, 4), spot };
}
function feedAdd(kind, text, R, who) {
  FEED.push({ kind, text, R: R || viewRegion(), who, day: gameDay(), clock: (document.getElementById('clock').textContent || '').replace(/^\S+\s\S+\s/, ''), ...feedLinks(text, who) });
  if (FEED.length > 150) FEED.shift(); feedDirty = true;
}
// jump to what a line is about: the holiday place first, otherwise the first animal
function feedGo(f, ci) {
  const c = ci != null ? f.cs[ci] : (!f.spot && f.cs[0]);
  if (c && !c.hidden) { select({ kind: 'char', o: c }); if (cam.s < .75) cam.s = .75; centerOn(c.x, c.y - 60); return; }
  if (f.spot) { select(null); if (cam.s < .55) cam.s = .55; centerOn(f.spot.x, f.spot.y - 100); updatePanel(true); return; }
  if (f.cs[0]) feedGo(f, 0);
}
function feedHTML(f) {   // translate the whole line first, then turn the names into links
  let h = esc(tl(f.text));
  f.cs.forEach((c, i) => { const n = esc(tl(c.name)); if (n && h.includes(n)) h = h.replace(n, `<a class="fl" data-ci="${i}">${n}</a>`); });
  return h;
}
document.getElementById('bFeed').onclick = () => { togglePanel('feedPanel'); feedDirty = true; };
document.querySelectorAll('[data-ft]').forEach(b => b.onclick = () => { feedTab = b.dataset.ft; document.querySelectorAll('[data-ft]').forEach(x => x.classList.toggle('on', x === b)); feedDirty = true; renderFeed(); });
function renderFeed() {
  const el = document.getElementById('feed'); if (!feedDirty || document.getElementById('feedPanel').classList.contains('hidden')) return; feedDirty = false;
  const VR = viewRegion();
  const L = FEED.filter(f => feedTab === 'all' || (feedTab === 'talk' ? f.kind === 'talk' : f.R === VR)).slice(-60).reverse();
  FEED_SHOWN = L;
  el.innerHTML = L.map((f, k) => { const go = f.spot || f.cs.length ? ' go' : '';
    return f.kind === 'talk'
      ? `<div class="fe talk${go}" data-fk="${k}"><small>${REG[f.R].ic} ${esc(f.clock)}</small><b>${f.cs[0] && f.cs[0].name === f.who ? `<a class="fl" data-ci="0">${esc(tl(f.who))}</a>` : esc(tl(f.who))}:</b> ${esc(tl(f.text))}</div>`
      : `<div class="fe${go}" data-fk="${k}"><small>${REG[f.R].ic} ${esc(f.clock)}</small>${feedHTML(f)}${f.btn ? `<button class="fbtn" data-fb>${esc(tl(f.btn.label))}</button>` : ''}</div>`; }).join('') || '<div class="empty">Пока тихо…</div>';
}
let FEED_SHOWN = [];
document.getElementById('feed').addEventListener('click', e => {
  const row = e.target.closest('[data-fk]'); if (!row) return; const f = FEED_SHOWN[+row.dataset.fk]; if (!f) return;
  if (e.target.closest('[data-fb]') && f.btn) { f.btn.fn(); return; }
  const a = e.target.closest('[data-ci]'); feedGo(f, a ? +a.dataset.ci : null);
});
setInterval(renderFeed, 700);
document.getElementById('bMap').onclick = () => togglePanel('mini');

// menus
const menu = document.getElementById('menu');
function hideMenu() { menu.style.display = 'none'; }
function showMenu(title, items, anchor) {
  menu.innerHTML = `<div class="mt">${title}</div>`;
  for (const [label, fn] of items) { const b = document.createElement('button'); b.className = 'act'; b.textContent = label; b.onclick = () => { hideMenu(); fn(); }; menu.appendChild(b); }
  const r = anchor.getBoundingClientRect(); menu.style.top = Math.max(12, Math.min(r.top, innerHeight - 440)) + 'px'; menu.style.right = Math.max(12, innerWidth - r.left + 10) + 'px'; menu.style.display = 'block';
}
document.getElementById('bParty').onclick = (e) => showMenu('🎉 Устроить праздник', [
  ['🎬 Кино на площади', () => startEvent('movie', null, viewRegion())], ['🥞 Масленица', () => startEvent('fest', null, viewRegion())], ['🎄 Новый год', () => startEvent('newyear', null, viewRegion())],
  ['🎂 День рождения', () => startEvent('birthday')], ['🏅 Забег (север)', () => startEvent('sports', null, 'N')],
  ['🎭 Карнавал (юг)', () => startEvent('carnival', null, 'S')], ['🔥 Вечер у костра', () => startEvent('campfire', null, viewRegion())],
  ['🏄 Сёрфинг (юг)', () => startEvent('surfcup', null, 'S')], ['🤿 Снорклинг (юг)', () => startEvent('snorkel', null, 'S')], ['🏐 Турнир по волейболу (юг)', () => startEvent('volleycup', null, 'S')],
  ['🎀 Сначала подготовиться', () => { if (!startPrep(pick(['newyear', 'fest', 'movie']), viewRegion())) news(ev.type ? 'Сейчас уже идёт праздник!' : 'Сейчас не получится — непогода.'); }],
  ['✋ Закончить праздник', () => { ev.prep = null; endEvent(); }]], e.currentTarget);
document.getElementById('bWeather').onclick = (e) => showMenu('⛅ Погода', Object.entries(WEATHERS).filter(([k]) => WX_BAG[viewRegion()].some(x => x[0] === k)).map(([k, w]) => [`${w.icon} ${w.ru}`, () => setWeather(k, 0, viewRegion())]), e.currentTarget);
document.getElementById('cinX').onclick = () => setCinema(false);
function setCinema(on) { cinemaView = on; document.getElementById('cinX').style.display = on ? 'grid' : 'none'; }

// =====================================================================
// card / panels
// =====================================================================
const card = document.getElementById('card');
// smart objects of the economy: click to see the store and send someone to work
const OBJ_ACT = { farm: 'farm', bakery: 'bake', sawmill: 'lumber', orchard: 'fruit' };
const storeText = R => Object.keys(RES).map(k => `${RES[k].ic} ${STORE[R][k]}`).join('  ');
for (const o of OBJS) if (!o.hidden) addB({ x: o.x, y: o.y, w: o.w + 40, h: 300, name: o.name + RU(o.region),
  info: () => `Работают: ${who(o.users)}\nСклад города: ${storeText(o.region)}`, acts: () => [[ACT[OBJ_ACT[o.kind]].icon, 'Кто пойдёт работать?', ACT[OBJ_ACT[o.kind]], o]] });
const ORDER_GROUPS = [
  ['Хозяйство', ['build', 'farm', 'bake', 'cook', 'lumber', 'fruit']],
  ['Главное', ['goto', 'home', 'sleep', 'trip', 'visit']],
  ['Работа', ['repair', 'igloo', 'hut', 'logs', 'mail', 'seller', 'office', 'teacher', 'prepare']],
  ['Дела', ['paint', 'shop', 'buycar', 'flowers', 'trees', 'mushroom', 'fish', 'cafe', 'student', 'phone', 'vote']],
  ['Игры и спорт', ['football', 'volley', 'basket', 'chess', 'skate', 'sled', 'snowman', 'snowball', 'car', 'plane', 'para']],
  ['На юге 🌴', ['swim', 'sunbathe', 'sandcastle', 'icecream', 'shells', 'hotel']],
  ['В горах ⛰️', ['hike', 'berries', 'stars']],
];
let cardButtons = [];
// the animal's favourite activities it can do in the town it is in: the job first, then by character
function favActs(c) {
  const R = rg(c), skip = new Set(['goto', 'home', 'sleep', 'trip', 'visit', 'hotel', 'vote', 'phone']);
  const L = ORDER_GROUPS.flatMap(g => g[1]).filter(k => !skip.has(k)).map(k => ACT[k]).filter(a => a && (!a.region || (typeof a.region === 'string' ? a.region === R : true)));
  const j = favJob(c);
  return L.map(a => [a, (a === j ? 50 : 0) + traitMul(c, a) + (a.can(c) ? .5 : 0)]).sort((x, y) => y[1] - x[1]).slice(0, 8).map(x => x[0]);
}
function actLabel(c) {
  if (c.morningOrder && !c.sleeping) return '🌙 ложится спать, утром в путь';
  if (c.order) return '⭐ ' + (c.order.act.short || c.order.act.label) + ' (скоро)';
  const pre = c.ordered ? '⭐ ' : '';
  if (c.note) return pre + c.note;
  if (c.trip) return pre + `${c.trip.veh.icon} едет ${REG[c.trip.to].to}` + (c.act && c.act !== ACT.trip && c.act.short ? `, потом: ${c.act.short}` : '');
  if (c.visitTo) return pre + `🫖 в гостях у ${c.visitTo.name}`;
  if (c.goingTo) return pre + `🫖 идёт в гости к ${c.goingTo.name}`;
  if (c.paintH) return pre + (c.paintH.owner === c ? '🎨 красит свой домик' : `🎨 красит домик: ${c.paintH.owner.name}`);
  if (c.fixing) return pre + `${FIXK[c.fixing.kind].icon} чинит ${FIXK[c.fixing.kind].ru}`;
  if (!c.act) return '🚶 гуляет';
  return pre + (c.act.labelFn ? c.act.labelFn(c) : c.act.label);
}
const traitsText = c => c.traits.map(t => TRAITS[t].ic + ' ' + TRAITS[t].ru).join(', ');
const whereText = c => rg(c) === c.homeReg ? ` · ${REG[c.homeReg].ic} живёт ${REG[c.homeReg].at}` : ` · ${REG[rg(c)].ic} гостит ${REG[rg(c)].at}`;
function cardFor(f) {
  cardButtons = [];
  if (!f) { card.style.display = 'none'; return; }
  card.style.display = 'block';
  if (f.kind === 'char') {
    const c = f.o;
    card.innerHTML = `<div class="head"><span class="dot" style="background:${c.scarf}"></span>${c.name} <small>${c.spec.ru}<span class="where"></span></small><button class="x">✕</button></div>
      <div class="status"></div><div class="traits">Характер: ${traitsText(c)}</div><div class="brief"></div>
      <details class="fold" data-fold="more"><summary>Подробнее: настроение, память</summary><div class="life"></div><div class="talk"></div></details>
      <div class="can"><div class="grp">Любимые дела — нажми, чтобы попросить:</div><div class="canb"></div></div>
      <details class="fold" data-fold="acts"><summary>Все задания</summary><div class="acts"></div></details>`;
    card.querySelectorAll('details.fold').forEach(d => { d.open = store.get('fold_' + d.dataset.fold, false); d.ontoggle = () => store.set('fold_' + d.dataset.fold, d.open); });
    setupTalk(card.querySelector('.talk'), c);
    // what this animal likes doing and can do here: always on view
    const canb = card.querySelector('.canb');
    for (const a of favActs(c)) {
      const b = document.createElement('button'); b.className = 'act' + (a === favJob(c) ? ' main' : ''); b.innerHTML = `${a.icon} ${a.short}`;
      b.onclick = () => { giveOrder(c, a); updatePanel(true); }; canb.appendChild(b); cardButtons.push([b, () => a.can(c)]);
    }
    const acts = card.querySelector('.acts');
    for (const [gname, keys] of ORDER_GROUPS) {
      const g = document.createElement('div'); g.className = 'grp'; g.textContent = gname; acts.appendChild(g);
      for (const k of keys) {
        if (k === 'trip') { for (const R of REGS) if (R !== rg(c)) { const b = document.createElement('button'); b.className = 'act'; b.innerHTML = `${REG[R].ic} ${R === c.homeReg ? 'Домой: ' : 'В гости: '}${REG[R].short}`; b.onclick = () => { giveOrder(c, ACT.trip, { region: R }); updatePanel(true); }; acts.appendChild(b); cardButtons.push([b, () => ACT.trip.can(c, { region: R })]); } continue; }
        const a = ACT[k], b = document.createElement('button'); b.className = 'act' + (k === 'goto' ? ' main' : '');
        b.innerHTML = k === 'trip' ? (rg(c) === 'N' ? '🌴 На юг' : '❄️ На север') : `${a.icon} ${a.short}`;
        b.onclick = () => { if (k === 'goto') setMode({ type: 'goto', c }); else giveOrder(c, a); if (k === 'trip') setTimeout(() => cardFor(follow), 50); updatePanel(true); };
        acts.appendChild(b); cardButtons.push([b, () => k === 'goto' || k === 'home' || k === 'sleep' || (k === 'trip' ? ACT.trip.can(c) : (a.region && a.region !== rg(c) && typeof a.region === 'string') ? true : a.can(c))]);
      }
    }
    const bd = document.createElement('button'); bd.className = 'act'; bd.innerHTML = '🎂 День рождения'; bd.onclick = () => startEvent('birthday', c); acts.appendChild(bd);
    const bm = document.createElement('button'); bm.className = 'act main'; bm.innerHTML = '🧮 Помочь с примером'; bm.onclick = () => askMath(c); acts.appendChild(bm);
  } else {
    const b = f.o;
    card.innerHTML = `<div class="head">${b.name}<button class="x">✕</button></div><div class="status"></div><div class="acts"></div>`;
    const acts = card.querySelector('.acts');
    for (const [ic, label, a, tg] of b.acts()) {
      const btn = document.createElement('button'); btn.className = 'act main'; btn.innerHTML = `${ic} ${label}`;
      btn.onclick = () => bldAction(f, ic, label, a, tg);
      acts.appendChild(btn);
    }
  }
  card.querySelector('.x').onclick = () => select(null);
  updateCard();
}
// needs bars, friends and recent memories inside the animal's card
function updateLife(el, c) {
  if (!el || !c.needs) return;
  const [mi, mt] = mood(c);
  const bars = NEEDS.map(([k, ic, ru]) => { const v = c.needs[k]; const col = v > .6 ? '#6bcb77' : v > .3 ? '#ffd93d' : '#ff6b6b';
    return `<div class="need" title="${ru}: ${Math.round(v * 100)}%">${ic}<i><b style="width:${Math.round(v * 100)}%;background:${col}"></b></i></div>`; }).join('');
  const fr = bestFriends(c).map(([o, v]) => `${o.name} ${v > .6 ? '💞' : v > .35 ? '💛' : '🤝'}`).join(', ') || 'пока ищет друзей';
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  const mem = c.mem.slice(-3).reverse().map(m => `<div>${esc(m.ic)} ${esc(m.text)} <small>день ${m.day}</small></div>`).join('') || '<div><small>пока ничего</small></div>';
  const html = `<div class="mood">Настроение: ${mi} ${mt}</div><div class="needs">${bars}</div><div class="mem"><b>Помнит:</b>${mem}</div>`;
  if (el._h !== html) { el.innerHTML = html; el._h = html; }
  const br = el.closest('#card') && el.closest('#card').querySelector('.brief');
  if (br) { const b = `<div class="friends">Друзья: ${fr}</div><div class="plans"><span>Дальше:</span> ${planText(c).map(it => it.map(p => `<span>${esc(p)}</span>`).join(' ')).join(' · ')}</div><div class="routine"><span>Распорядок дня:</span> ${routineHTML(c, esc)}</div>`; if (br._h !== b) { br.innerHTML = b; br._h = b; } }
}
// what the animal is going to do next: the AI plan or a promise, otherwise what it wants most, and bedtime
const WHEN_RU = { morning: 'утром', day: 'днём', evening: 'вечером', night: 'ночью' };
const WANT_RU = { food: '🍎 поесть', energy: '⚡ отдохнуть', social: '💬 поболтать с друзьями', fun: '🎈 поиграть', work: '🛠️ поработать' };
// the day in blocks; the block that is on now is highlighted
function routineHTML(c, esc) {
  const j = favJob(c), now = routineBlock(), bh = (bedHour(c) + .4) % 24;
  const parts = ROUTINE.map(b => {
    const name = b[3] === 'работа' && j ? `${j.icon} ${j.short}` : b[3] === 'тихий вечер' ? `😴 спать ~${Math.floor(bh)}:${String(Math.floor(bh % 1 * 6) * 10).padStart(2, '0')}` : `${b[2]} ${b[3]}`;
    return `<span class="${b === now ? 'now' : ''}">${esc(name)}</span>`;
  });
  return parts.join(' → ');
}
function planText(c) {
  const L = [];   // each item is a few pieces, every piece translated on its own
  if (c.morningOrder) { const o = c.morningOrder, R = o.target && o.target.region; L.push(['утром', R ? `${REG[R].ic} ${REG[R].short}` : `${o.act.icon} ${o.act.short}`, '(ты попросил)']); }
  if (c.order) L.push([`${c.order.act.icon} ${c.order.act.short}`, '(ты попросил)']);
  for (const s of c.plan || []) if (s.state === 'wait' && L.length < 3) L.push([WHEN_RU[s.when] || '', `${s.act.icon} ${s.act.short}`, ...(s.with ? ['—', s.with.name] : [])].filter(Boolean));
  if (c.planNext && c.planNext.with) L.push(['завтра в гости к', c.planNext.with.name]);
  if (L.length < 2 && c.needs) { const k = NEEDS.map(([k]) => k).sort((a, b) => c.needs[a] - c.needs[b])[0]; if (c.needs[k] < .6) L.push(['хочет', WANT_RU[k]]); }
  if (c.sleeping) L.push(['проснётся утром']);
  else if (typeof bedHour === 'function') { const h = (bedHour(c) + .4) % 24; L.push(['спать ляжет около', `${Math.floor(h)}:${String(Math.floor(h % 1 * 6) * 10).padStart(2, '0')}`]); }
  return L;
}
function updateCard() {
  if (!follow) return;
  const st = card.querySelector('.status'); if (!st) return;
  st.textContent = follow.kind === 'char' ? 'Сейчас: ' + actLabel(follow.o) : follow.o.info();
  if (follow.kind === 'char') { const w = card.querySelector('.where'); if (w) w.textContent = whereText(follow.o); updateLife(card.querySelector('.life'), follow.o); }
  for (const [b, ok] of cardButtons) b.disabled = !ok();
}
const rowsEl = document.getElementById('rows');
const rowEls = chars.map(c => mkRow(c));
function addRow(c) { rowEls.push(mkRow(c)); }
function mkRow(c) {
  const r = document.createElement('div'); r.className = 'row';
  r.innerHTML = `<div class="dot" style="background:${c.scarf}"></div><b>${c.name}</b><span class="tr">${c.traits.map(t => TRAITS[t].ic).join('')}</span><span class="st"></span>`;
  r.title = traitsText(c);
  r.onclick = () => { if (mode && mode.type === 'assign') { giveOrder(c, mode.act, mode.tg); setMode(null); select({ kind: 'char', o: c }); return; } select(selObj() === c ? null : { kind: 'char', o: c }); };
  rowsEl.appendChild(r); return r;
}
const tasksEl = document.getElementById('tasks'); let tasksKey = '';
let panelT = 0;
function updatePanel(force) {
  panelT -= DT; if (!force && panelT > 0) return; panelT = .5;
  chars.forEach((c, i) => { rowEls[i].querySelector('.st').textContent = (rg(c) !== c.homeReg ? REG[rg(c)].ic + ' ' : '') + actLabel(c); rowEls[i].classList.toggle('sel', c === selObj()); });
  const L = tasks(), key = L.map(t => t.text).join('|');
  if (key !== tasksKey) {
    tasksKey = key; tasksEl.innerHTML = '';
    if (!L.length) tasksEl.innerHTML = '<div class="empty">Всё хорошо! Можно отдыхать 😊</div>';
    for (const t of L) {
      const d = document.createElement('div'); d.className = 'task'; d.innerHTML = `<span class="ic">${t.ic}</span><span>${t.text}</span><span class="go">Кто?</span>`;
      d.onclick = () => { setMode({ type: 'assign', act: t.act, tg: t.tg, text: `${t.ic} ${t.text}` }); if (t.at) { follow = null; cardFor(null); if (cam.s < .5) cam.s = .5; centerOn(t.at.x, t.at.y - 100); } };
      tasksEl.appendChild(d);
    }
  }
  const hm = t => { const h = Math.floor(t.hour); return `${String(h).padStart(2, '0')}:${String(Math.floor((t.hour - h) * 6) * 10).padStart(2, '0')}`; };
  document.querySelectorAll('[data-tz]').forEach(e => { const t = tod(e.dataset.tz), x = `${TOD_RU[t.name][0]}${hm(t)}`; if (e.textContent !== x) e.textContent = x; });   // each town has its own time
  const tt = tod(viewRegion()), hh = Math.floor(tt.hour), mm = Math.floor((tt.hour - hh) * 6) * 10;
  document.getElementById('clock').textContent = `${TOD_RU[tt.name][0]} ${TOD_RU[tt.name][1]} ${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
  const w = weather(viewRegion()); document.getElementById('wchip').textContent = `${w.icon} ${w.ru}${Math.abs(WIND) > .6 ? ' 💨' : ''}`;
  { const S = STORE[viewRegion()]; document.getElementById('fchip').textContent = `🍲 ${S.meal}  🍞 ${S.bread}  🌾 ${S.grain}  🪵 ${S.wood}  ✉️ ${town.mail}`; document.getElementById('fchip').title = storeText(viewRegion()); }
  document.getElementById('achip').textContent = `🏆 ${ACHS.size}/${ACH.length}`;
  const vr = viewRegion(), nx = REG[vr].next; document.getElementById('bRegion').textContent = REG[nx].ic; document.getElementById('bRegion').title = REG[nx].name;
  document.querySelectorAll('[data-town]').forEach(b => b.classList.toggle('on', b.dataset.town === vr));
  updateCard();
}

// =====================================================================
// minimap
// =====================================================================
const mini = document.getElementById('mini'), mctx = mini.getContext('2d');
// the world map: all three towns at once, one under another, at the same scale
const MINI = { N: [0, 10000], S: [10000, 23000], M: [23000, 32000] }, MROWS = ['N', 'S', 'M'];
const MK = mini.width / 13000, MROW = mini.height / 3, MY0 = 520;   // world y shown from MY0 down
const MSC = () => MK, mOx = R => (mini.width - (MINI[R][1] - MINI[R][0]) * MK) / 2, mOy = R => MROWS.indexOf(R) * MROW;
function mkMini(R) {
  const cv2 = document.createElement('canvas'); cv2.width = Math.ceil((MINI[R][1] - MINI[R][0]) * MK); cv2.height = Math.ceil(H * MK);
  const m = cv2.getContext('2d'); m.fillStyle = '#e8eef4'; m.fillRect(0, 0, cv2.width, cv2.height); m.scale(MSC(R), MSC(R)); m.translate(-MINI[R][0], 0);
  if (R === 'M') {
    m.fillStyle = '#a9d88a'; m.fillRect(23000, 0, 9000, H); m.fillStyle = '#cfe6f2'; m.fillRect(23000, 0, 9000, HOR); m.fillStyle = '#5f9fc8'; m.fillRect(23000, HOR, 1000, H); m.fillRect(24000, SEA_M, 8000, H);
    m.fillStyle = '#b8b2aa'; m.beginPath(); m.moveTo(28500, 1330); for (let x = 28500; x <= W; x += 50) m.lineTo(x, mY(x)); m.lineTo(W, 1330); m.fill();
    m.strokeStyle = '#5f9fc8'; m.lineWidth = 130; m.lineCap = 'round'; m.beginPath(); for (let y = RIV.y0; y <= RIV.y1; y += 60) y === RIV.y0 ? m.moveTo(riverX(y), y) : m.lineTo(riverX(y), y); m.stroke();
    m.fillStyle = '#4f9e5a'; for (const t of TREES) if (t.x > 23000) { m.beginPath(); m.arc(t.x, t.y - 40, 45, 0, 7); m.fill(); }
    m.fillStyle = '#c9d2dc'; m.fillRect(24300, ROAD_M - 50, 7600, 100); m.fillStyle = '#c3ccd6'; m.fillRect(M_AIR.x0, M_AIR.y - 40, M_AIR.x1 - M_AIR.x0, 80);
    for (const sh of SHOPS) if (sh.region === 'M') { m.fillStyle = sh.roof; m.fillRect(sh.x - sh.w / 2, sh.y - 200, sh.w, 200); }
    m.fillStyle = '#f6c98a'; for (const B of [...SCHOOLS, ...OFFICES, ...CAFES]) if (B.x > 23000) m.fillRect(B.x - 200, B.y - 300, 400, 300);
    m.strokeStyle = '#8a5a3c'; m.lineWidth = 40; m.beginPath(); m.moveTo(23000, TRACK_Y); m.lineTo(TRACK_X1, TRACK_Y); m.stroke();
    return cv2;
  }
  if (R === 'N') {
    m.fillStyle = '#f2f8fc'; m.fillRect(0, 0, 10000, H); m.fillStyle = '#bfe0f4'; m.fillRect(0, 0, 10000, HOR);
    m.fillStyle = '#5fa8d8'; m.fillRect(9000, HOR, 1000, H);
    m.fillStyle = '#ffffff'; m.beginPath(); m.moveTo(0, 1270); for (let x = 0; x <= 2800; x += 50) m.lineTo(x, hillY(x)); m.lineTo(2800, 1270); m.fill(); m.strokeStyle = '#a9cbe3'; m.lineWidth = 20; m.stroke();
    m.fillStyle = '#9fd0ee'; m.beginPath(); m.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, 7); m.fill();
    m.fillStyle = '#5fa8d8'; m.beginPath(); m.moveTo(4500, H); m.quadraticCurveTo(4800, 4880, 5400, 4890); m.lineTo(9000, 4890); m.lineTo(9000, H); m.fill();
    m.strokeStyle = '#b9c4d0'; m.lineWidth = 90; m.beginPath(); m.moveTo(300, ROAD1); m.lineTo(8700, ROAD1); m.lineTo(8700, ROAD2); m.lineTo(300, ROAD2); m.closePath(); m.moveTo(6450, ROAD1); m.lineTo(6450, 1150); m.stroke();
    m.fillStyle = '#c3ccd6'; m.fillRect(RUNWAY.x0, RUNWAY.y - 40, RUNWAY.x1 - RUNWAY.x0, 80);
    m.fillStyle = '#dde8f2'; m.beginPath(); m.ellipse(SQUARE.x, SQUARE.y, SQUARE.rx, SQUARE.ry, 0, 0, 7); m.fill();
    m.fillStyle = '#4f9e78'; for (const t of TREES) { m.beginPath(); m.arc(t.x, t.y - 40, 45, 0, 7); m.fill(); }
    m.fillStyle = '#f6c98a'; m.fillRect(SCHOOL.x - 190, SCHOOL.y - 230, 380, 230); m.fillStyle = '#9fc1dd'; m.fillRect(OFFICE.x - 160, OFFICE.y - 310, 320, 310);
    m.fillStyle = '#fbcfb2'; m.fillRect(CAFE.x - 240, CAFE.y - 210, 480, 210); m.fillStyle = '#c8d6e3'; m.fillRect(8560, 860, 280, 180);
    for (const s of SHOPS) { m.fillStyle = s.roof; m.fillRect(s.x - s.w / 2, s.y - 200, s.w, 200); }
    m.fillStyle = '#e88a6a'; m.beginPath(); m.ellipse(STAD.x, STAD.y, STAD.rx + 110, STAD.ry + 80, 0, 0, 7); m.fill(); m.fillStyle = '#eef7fd'; m.fillRect(STAD.x - STAD.rx, STAD.y - STAD.ry, STAD.rx * 2, STAD.ry * 2);
  } else {
    m.fillStyle = '#b6e290'; m.fillRect(10000, 0, 13000, H); m.fillStyle = '#ffe9b8'; m.fillRect(10000, 0, 13000, HOR); m.fillStyle = '#f0dba2'; m.fillRect(19150, 1260, 2900, SAND_Y - 1260);
    m.fillStyle = '#f6e3a8'; m.fillRect(11000, SAND_Y, 11000, SEA_S - SAND_Y); m.fillStyle = '#4fc3e8'; m.fillRect(11000, SEA_S, 11000, H); m.fillRect(10000, HOR, 1000, H); m.fillRect(22000, HOR, 1000, H);
    m.fillStyle = '#c3ccd6'; m.fillRect(S_AIR.x0, S_AIR.y - 40, S_AIR.x1 - S_AIR.x0, 80);
    m.fillStyle = '#f3e6c8'; m.fillRect(11300, 2290, 7400, 420); m.fillStyle = '#d8ccb0'; m.fillRect(11400, ROAD_S - 50, 7250, 100);
    for (const sh of SHOPS) if (sh.region === 'S') { m.fillStyle = sh.roof; m.fillRect(sh.x - sh.w / 2, sh.y - 200, sh.w, 200); }
    m.fillStyle = '#f6c98a'; for (const B of [...SCHOOLS, ...OFFICES, ...CAFES]) if (B.x > 10000) m.fillRect(B.x - 200, B.y - 300, 400, 300);
    for (const b of HOTELS) if (b.region === 'S') { m.fillStyle = b.roof; m.fillRect(b.x - b.w / 2, b.y - b.h, b.w, b.h); }
    m.fillStyle = '#5fb36a'; for (const p of PALMS) { m.beginPath(); m.arc(p.x, p.y - 150, 60, 0, 7); m.fill(); }
  }
  m.strokeStyle = '#8a5a3c'; m.lineWidth = 40; m.beginPath(); m.moveTo(TRACK_X0, TRACK_Y); m.lineTo(TRACK_X1, TRACK_Y); m.stroke();
  return cv2;
}
const miniBg = { N: mkMini('N'), S: mkMini('S'), M: mkMini('M') };
let miniT = 0;
function drawMini() {
  miniT -= DT; if (miniT > 0 || mini.classList.contains('hidden')) return; miniT = .2;
  const VR = viewRegion();
  mctx.fillStyle = '#cfe9f7'; mctx.fillRect(0, 0, mini.width, mini.height);
  for (const R of MROWS) {
    const ox = mOx(R), oy = mOy(R), w = (MINI[R][1] - MINI[R][0]) * MK;
    mctx.save(); mctx.beginPath(); mctx.rect(ox, oy + 2, w, MROW - 4); mctx.clip();
    mctx.drawImage(miniBg[R], ox, oy - MY0 * MK);
    mctx.translate(ox, oy); mctx.scale(MK, MK); mctx.translate(-MINI[R][0], -MY0);
    const inR = x => x >= MINI[R][0] && x < MINI[R][1];
    for (const h of houses) if (inR(h.x)) { mctx.fillStyle = h.owner.scarf; mctx.fillRect(h.x - 110, h.y - 160, 220, 160); }
    mctx.fillStyle = '#eaf6ff'; for (const g of igloos) if (g.state !== 'empty') { mctx.beginPath(); mctx.arc(g.x, g.y - 30, 80, Math.PI, 0); mctx.fill(); }
    mctx.fillStyle = '#b97f52'; for (const L of LOGHOUSES) if (L.state !== 'empty' && inR(L.x)) mctx.fillRect(L.x - 110, L.y - 140, 220, 140);
    for (const f of FIX) if (f.state !== 'ok' && inR(f.x)) { mctx.fillStyle = '#ff3b3b'; mctx.beginPath(); mctx.arc(f.x, f.y - 50, 140 + Math.sin(T * 6) * 40, 0, 7); mctx.fill(); }
    mctx.fillStyle = '#e05a47'; mctx.fillRect(TRAIN.x - 430, TRAIN.y - 90, 860, 90);
    for (const c of chars) {
      if (c.hidden || (c.inside && c.inside.kind === 'house') || !inR(c.x)) continue;
      mctx.fillStyle = c.scarf; mctx.strokeStyle = INK; mctx.lineWidth = 30; mctx.beginPath(); mctx.arc(c.x, c.y - 30, c === selObj() ? 160 : 100, 0, 7); mctx.fill(); mctx.stroke();
    }
    if (plane.air) { mctx.fillStyle = '#ff8a65'; mctx.fillRect(plane.x - 80, plane.y - 60, 160, 50); }
    mctx.fillStyle = '#4d96ff'; mctx.fillRect(JET.x - 150, JET.y - 70, 300, 60); mctx.fillStyle = '#e05a47'; mctx.fillRect(SHIP.x - 200, SHIP.y - 100, 400, 110);
    if (R === VR) { mctx.strokeStyle = '#ff6b3b'; mctx.lineWidth = 60; mctx.strokeRect(cam.x, cam.y, VW / cam.s, VH / cam.s); }
    mctx.restore();
    // the town's label: name, weather, a holiday if there is one now
    const evIc = ev.type && evRegion() === R && EVENTS[ev.type] ? ' ' + (EVENTS[ev.type].icon || '🎉') : '';
    const label = `${REG[R].ic} ${REG[R].short} ${weather(R).icon}${evIc}`;
    mctx.font = '900 19px Nunito, sans-serif'; mctx.textAlign = 'left'; mctx.textBaseline = 'middle';
    const lw = mctx.measureText(label).width + 16;
    mctx.fillStyle = R === VR ? 'rgba(255,138,101,.95)' : 'rgba(255,255,255,.88)'; mctx.beginPath(); mctx.roundRect(ox + 4, oy + 6, lw, 28, 12); mctx.fill();
    mctx.fillStyle = R === VR ? '#fff' : INK; mctx.fillText(label, ox + 12, oy + 21);
    if (R === VR) { mctx.strokeStyle = '#ff8a65'; mctx.lineWidth = 4; mctx.strokeRect(ox + 1, oy + 3, w - 2, MROW - 6); }
  }
}
mini.addEventListener('pointerdown', e => {
  const r = mini.getBoundingClientRect(), px = (e.clientX - r.left) * mini.width / r.width, py = (e.clientY - r.top) * mini.height / r.height;
  const R = MROWS[Math.max(0, Math.min(2, Math.floor(py / MROW)))];
  const x = clamp(MINI[R][0] + (px - mOx(R)) / MK, MINI[R][0] + 200, MINI[R][1] - 200), y = MY0 + (py - mOy(R)) / MK;
  follow = null; cardFor(null); centerOn(x, y);
});

