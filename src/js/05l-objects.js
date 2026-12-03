// =====================================================================
// small things in town you can click: palms, trees and sunbeds.
// Each has a few things to do with it (the click menu in 10b-ring.js shows them),
// and the animals sometimes do them on their own.
// =====================================================================
const nearFree = (L, c) => L.filter(o => !o.who).sort((a, b) => dist(a.x, a.y, c.x, c.y) - dist(b.x, b.y, c.x, c.y))[0];
const treesOf = R => R === 'S' ? PALMS : TREES.filter(t => regionOf(t.x) === R);
// a palm: shake it and a coconut falls (sometimes right on your head!)
ACT.shake = { key: 'shake', label: '🥥 трясёт пальму', icon: '🥥', short: 'Потрясти пальму', w: .35, region: 'S',
  at: c => { const p = nearFree(PALMS, c); return p && [p.x, p.y]; }, can: c => !isNight() && PALMS.some(p => !p.who && (p.g == null || p.g >= 1)),
  *run(c, tg) {
    const p = tg && PALMS.includes(tg) ? tg : nearFree(PALMS, c); if (!p) return; p.who = c;
    try {
      yield* walkTo(c, p.x - 34, p.y + 12); c.dir = 1; c.pose = 'work'; p.shake = T; say(c, pick(['Тряс-тряс!', 'Ну-ка, пальма!', 'Есть тут кокосы?']));
      yield* wait(1.6); p.coco = T;
      yield* wait(.7); c.pose = 'stand';
      if (Math.random() < .25) { c.pose = 'dance'; say(c, 'Ой! Кокос упал прямо на голову!', 3); yield* wait(2); }
      postcard(c, 'coconut'); c.prop = 'cup'; say(c, pick(['Ура, кокос!', 'Вкусный кокос!', 'Кокосовое молоко!']));
      if (c.needs) c.needs.food = Math.min(1, c.needs.food + .3);
      yield* wait(2.5);
    } finally { p.who = null; c.prop = null; c.pose = 'stand'; }
  } };
// rest in the shade of a palm or a tree
ACT.shade = { key: 'shade', label: '🌳 отдыхает под деревом', icon: '🌳', short: 'Отдохнуть в тени', w: .3,
  at: c => { const t = nearFree(treesOf(rg(c)), c); return t && [t.x, t.y]; }, can: c => !isNight() && rg(c) !== 'N' && treesOf(rg(c)).some(t => !t.who),
  *run(c, tg) {
    const L = treesOf(rg(c)), t = tg && L.includes(tg) ? tg : nearFree(L, c); if (!t) return; t.who = c;
    try {
      yield* walkTo(c, t.x + 30, t.y + 14); c.dir = -1; c.pose = 'sit';
      say(c, pick(['Хорошо в тенёчке!', 'Ах, прохлада…', 'Посижу немножко.']));
      yield* chatter(c, rnd(12, 18), ['Ветерок…', 'Птички поют!', 'Хр-р… ой!', 'Красота!'], .05);
      if (c.needs) c.needs.energy = Math.min(1, c.needs.energy + .25);
    } finally { t.who = null; c.pose = 'stand'; }
  } };
// decorate a fir tree in the north: it keeps its toys for three days
ACT.decor = { key: 'decor', label: '🎄 наряжает ёлку', icon: '🎄', short: 'Нарядить ёлку', w: .25, region: 'N',
  at: c => { const t = nearFree(treesOf('N').filter(t => !t.decor), c); return t && [t.x, t.y]; }, can: () => !isNight() && treesOf('N').some(t => !t.who && !t.decor),
  *run(c, tg) {
    const L = treesOf('N'), t = tg && L.includes(tg) ? tg : nearFree(L.filter(t => !t.decor), c); if (!t) return; t.who = c;
    try {
      c.prop = 'ornament'; yield* walkTo(c, t.x - 46, t.y + 10); c.dir = 1;
      for (let k = 0; k < 3; k++) { c.pose = 'work'; yield* wait(1.2); t.decor = { day: gameDay(), n: (k + 1) * 3 }; c.pose = 'stand'; yield* wait(.3); }
      postcard(c, 'decor'); c.prop = null; c.pose = 'wave'; say(c, pick(['Какая нарядная ёлочка!', 'Красота!', 'Блестит!'])); yield* wait(2);
    } finally { t.who = null; c.prop = null; c.pose = 'stand'; }
  } };
// gather pine cones in the mountains: they burn well in the stove
ACT.cones = { key: 'cones', label: '🌰 собирает шишки', icon: '🌰', short: 'Собрать шишки', w: .3, region: 'M',
  at: c => { const t = nearFree(treesOf('M'), c); return t && [t.x, t.y]; }, can: () => !isNight() && treesOf('M').some(t => !t.who),
  *run(c, tg) {
    const L = treesOf('M'), t = tg && L.includes(tg) ? tg : nearFree(L, c); if (!t) return; t.who = c;
    try {
      c.prop = 'basket'; yield* walkTo(c, t.x - 40, t.y + 16); c.dir = 1;
      for (let k = 0; k < 3; k++) { c.pose = 'work'; yield* wait(1.4); c.pose = 'stand'; yield* wait(.3); }
      addRes('M', 'wood', 1); postcard(c, 'cones'); say(c, pick(['Полная корзинка шишек!', 'Шишки для печки!', 'Одна, две, три!'])); yield* wait(2);
    } finally { t.who = null; c.prop = null; c.pose = 'stand'; }
  } };
// a sunbed: a nap, or a book
const sunbedFor = (c, tg) => tg && SUNBEDS.includes(tg) && !tg.who ? tg : nearFree(SUNBEDS, c);
ACT.nap = { key: 'nap', label: '💤 дремлет на лежаке', icon: '💤', short: 'Вздремнуть', w: .2, region: 'S', at: () => [12800, 3880], can: () => SUNBEDS.some(s => !s.who),
  *run(c, tg) {
    const s = sunbedFor(c, tg); if (!s) return; s.who = c;
    try { yield* walkTo(c, s.x + 44, s.y + 8); c.x = s.x; c.y = s.y; c.pose = 'lie'; c.dir = 1; say(c, 'Ааах… немножко подремлю.'); c.sleeping = true; yield* wait(rnd(14, 20)); c.sleeping = false; say(c, 'Ой, я уснул(а)!'); yield* wait(1.5); }
    finally { s.who = null; c.sleeping = false; c.pose = 'stand'; c.y = s.y + 16; }
  } };
ACT.read = { key: 'read', label: '📖 читает на лежаке', icon: '📖', short: 'Почитать книжку', w: .3, region: 'S', at: () => [12800, 3880], can: () => !isNight() && SUNBEDS.some(s => !s.who),
  *run(c, tg) {
    const s = sunbedFor(c, tg); if (!s) return; s.who = c;
    try { yield* walkTo(c, s.x + 44, s.y + 8); c.x = s.x; c.y = s.y - 4; c.pose = 'sit'; c.prop = 'book'; c.dir = 1; say(c, pick(['Интересная книжка!', 'Сказки!', 'Ещё одну страничку…']));
      yield* chatter(c, rnd(16, 24), ['Ого!', 'Вот это да!', 'Ха-ха!', 'Что же будет дальше?'], .05); }
    finally { s.who = null; c.prop = null; c.pose = 'stand'; c.y = s.y + 16; }
  } };
for (const k of ['shake', 'decor', 'cones']) ACT_KIND[k] = 'chores';
for (const k of ['shade', 'nap', 'read']) ACT_KIND[k] = 'rest';
traitAdd('sweet', 'shake', 3); traitAdd('lazy', 'nap', 4); traitAdd('lazy', 'shade', 3); traitAdd('smart', 'read', 4); traitAdd('pretty', 'decor', 3); traitAdd('worker', 'cones', 2);
// toys stay on a fir tree for three days
function decorTick() { for (const t of TREES) if (t.decor && gameDay() - t.decor.day > 2) t.decor = null; }
// ---------- drawing (called from drawTree / drawPalm) ----------
function drawTreeDecor(t) {
  const d = t.decor; if (!d) return;
  const cols = ['#ff6b6b', '#ffd93d', '#4d96ff', '#b983ff', '#6bcb77'];
  const spots = [[-22, -26], [18, -30], [-4, -48], [-16, -66], [14, -70], [0, -88], [-10, -104], [8, -110], [0, -128]];
  for (let i = 0; i < Math.min(d.n, spots.length); i++) { const [x, y] = spots[i], on = SUN.dark > .2 && (Math.floor(T * 2) + i) % 3; el(x, y, 5, 5, on ? '#fff3b0' : cols[i % cols.length], INK, 1); }
  if (d.n >= 9) star5(0, -146, 9, '#ffd93d');
}
function drawPalmFx(p) {
  if (p.coco && T - p.coco < .8) { const u = (T - p.coco) / .6; el(-30 + 20, -180 + Math.min(1, u) * 175, 8, 8, '#8a5a3c', INK, 1.3); }
}
