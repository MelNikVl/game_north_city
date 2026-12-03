// =====================================================================
// cartoons for the cinema: a film is a list of scenes put together from
// pieces the game can draw (a background, up to three animals doing
// something, a few props) and one subtitle line per scene.
// The AI writes a new film when it is on (kind 'film' in brain.py): it may only
// use the pieces listed here, the game draws them. Without the AI the game
// makes a film from one of its own story plans, starring animals from town.
// =====================================================================
const FILM_START = 8;   // seconds of "lights down…" before the film begins
const F_BG = {
  snow: (w, h) => { fSky(w, h, '#8ecdf0', '#e2f4fc'); fGround(w, h, h * .74); for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(w * (.08 + k * .42), h * .76); ctx.scale(.5, .5); drawTree({ x: 0, y: 0, s: 1, ph: k }); ctx.restore(); } for (let i = 0; i < 18; i++) el(wrapX(i * 71 + Math.sin(T + i) * 8, w), wrapX(i * 37 + T * 25, h), 1.8, 1.8, '#fff', null); },
  beach: (w, h) => { fSky(w, h, '#7fd3ff', '#fff3c4'); fSea(w, h, h * .56); fGround(w, h, h * .74, '#f3dc9a'); ctx.save(); ctx.translate(w * .1, h * .8); ctx.scale(.45, .45); drawPalmShape(1, 1); ctx.restore(); },
  forest: (w, h) => { fSky(w, h, '#9fd8f5', '#e8f8e0'); fGround(w, h, h * .72, '#8fd16b'); for (let k = 0; k < 4; k++) { ctx.save(); ctx.translate(w * (.05 + k * .3), h * .74); ctx.scale(.45, .45); drawLeafTree({ x: 0, y: 0, s: 1, ph: k, col: ['#6bbf5a', '#7fcf6a', '#e8a04a', '#5fae58'][k] }); ctx.restore(); } },
  mountains: (w, h) => { fSky(w, h, '#8ecdf0', '#dff3fc'); poly([[-20, h * .72], [w * .22, h * .2], [w * .48, h * .72]], '#9aa8c0', null); poly([[w * .16, h * .32], [w * .22, h * .2], [w * .29, h * .33]], '#fff', null); poly([[w * .35, h * .72], [w * .68, h * .12], [w + 20, h * .72]], '#8f9cb3', null); poly([[w * .6, h * .26], [w * .68, h * .12], [w * .76, h * .27]], '#fff', null); fGround(w, h, h * .72, '#8fd16b'); },
  night: (w, h) => { fSky(w, h, '#1d2a5c', '#3d4f8f'); fStars(w, h, 40); el(w * .82, h * .18, 18, 18, '#fffbe6', null); el(w * .85, h * .15, 15, 15, '#1d2a5c', null); fGround(w, h, h * .76, '#4a5a8a'); },
  space: (w, h) => { fSky(w, h, '#0e1638', '#24305e'); for (let i = 0; i < 40; i++) el(wrapX(i * 97 - T * 30 * (1 + i % 3), w), (i * 53) % h, 1.5, 1.5, '#fff', null); el(w * .85, h * .2, 26, 26, '#e8e8e0'); el(w * .1, h * .85, 40, 40, '#4d96ff'); el(w * .06, h * .82, 16, 10, '#6bcb77', null); },
  underwater: (w, h) => { fSky(w, h, '#3fa9e0', '#16508f'); for (let k = 0; k < 7; k++) { const x = w * (.05 + k * .15); ctx.beginPath(); ctx.moveTo(x, h); ctx.quadraticCurveTo(x + Math.sin(T * 2 + k) * 10, h * .8, x + 4, h * .68); ctx.strokeStyle = '#3fae6a'; ctx.lineWidth = 5; ctx.stroke(); } for (let i = 0; i < 10; i++) el(wrapX(i * 47, w), h - ((T * 30 + i * 41) % h), 3, 3, 'rgba(255,255,255,.6)', null); fGround(w, h, h * .9, '#e8d39a'); },
  town: (w, h) => { fSky(w, h, '#8ecdf0', '#dff3fc'); fGround(w, h, h * .74, '#c9e6a0'); for (let k = 0; k < 4; k++) { const x = w * (.08 + k * .25), col = ROOFS[k % 5]; rr(x, h * .5, 56, 50, 4, '#fff7e8', INK, 1.5); poly([[x - 6, h * .5], [x + 28, h * .38], [x + 62, h * .5]], col, INK, 1.5); rr(x + 20, h * .62, 14, 24, 3, '#9b6b43', null); } },
  meadow: (w, h) => { fSky(w, h, '#9fd8f5', '#fdf6d8'); fGround(w, h, h * .7, '#9ad86f'); for (let k = 0; k < 14; k++) { const x = 15 + k * w / 14, y = h * (.78 + (k % 3) * .05); line(x, y, x, y - 10, '#3f8f6b', 2); el(x, y - 11, 4, 4, SCARF[k % 10], null); } },
};
const F_PROP = {
  sun: (w, h) => { el(w * .82, h * .18, 18, 18, '#ffd93d', null); eyes([[w * .82 - 5, h * .17], [w * .82 + 5, h * .17]], { seed: 0 }); },
  moon: (w, h) => { el(w * .8, h * .18, 16, 16, '#fffbe6', null); },
  star: (w, h, t) => star5(w * .25, h * (.18 + Math.sin(t * 2) * .02), 12 + Math.sin(t * 4) * 2, '#ffd93d'),
  rainbow: (w, h, t) => { const u = Math.min(1, t / 2); ['#ff6b6b', '#ffb347', '#ffd93d', '#6bcb77', '#4d96ff', '#b983ff'].forEach((c, i) => { ctx.beginPath(); ctx.arc(w * .5, h * .78, w * .38 - i * 7, Math.PI, Math.PI + Math.PI * u); ctx.strokeStyle = c; ctx.lineWidth = 7; ctx.stroke(); }); },
  balloon: (w, h, t) => { const x = w * .72, y = h * (.3 - Math.min(.15, t * .02)) + Math.sin(t * 2) * 4; line(x, y + 16, x - 4, y + 60, INK, 1.2); el(x, y, 13, 16, '#ff6b6b', INK, 1.5); el(x - 4, y - 5, 3, 5, 'rgba(255,255,255,.7)', null); },
  kite: (w, h, t) => { const x = w * .3 + Math.sin(t) * 10, y = h * .22; poly([[x, y - 16], [x + 12, y], [x, y + 16], [x - 12, y]], '#4d96ff', INK, 1.5); line(x, y + 16, w * .45, h * .7, INK, 1); },
  rocket: (w, h, t) => fRocket(w * .78, h * .66 - Math.max(0, t - 3) * Math.max(0, t - 3) * 12, 1, t > 2.5),
  whale: (w, h, t) => fWhale(w * (.2 + t * .04), h * .66, .8, t),
  fish: (w, h, t) => { for (let k = 0; k < 3; k++) { const x = wrapX(k * 120 + t * 40, w), y = h * (.45 + k * .1); el(x, y, 10, 6, ['#ffb347', '#ff6b6b', '#ffd93d'][k], INK, 1); poly([[x - 9, y], [x - 17, y - 6], [x - 17, y + 6]], ['#ffb347', '#ff6b6b', '#ffd93d'][k], INK, 1); } },
  boat: (w, h, t) => { const x = w * (.6 + Math.sin(t * .5) * .05), y = h * .57 + Math.sin(t * 2) * 2; poly([[x - 28, y], [x + 28, y], [x + 18, y + 12], [x - 18, y + 12]], '#c08a58', INK, 1.5); line(x, y, x, y - 38, INK, 2); poly([[x + 2, y - 36], [x + 26, y - 6], [x + 2, y - 6]], '#fff', INK, 1.2); },
  snowman: (w, h) => fSnowman(w * .84, h * .86, .7),
  tree: (w, h) => { ctx.save(); ctx.translate(w * .86, h * .8); ctx.scale(.6, .6); drawTree({ x: 0, y: 0, s: 1, ph: 2 }); ctx.restore(); },
  palm: (w, h) => { ctx.save(); ctx.translate(w * .88, h * .82); ctx.scale(.5, .5); drawPalmShape(1, 2); ctx.restore(); },
  house: (w, h) => { const x = w * .78, y = h * .78; rr(x, y - 50, 62, 50, 4, '#fff7e8', INK, 1.5); poly([[x - 6, y - 50], [x + 31, y - 76], [x + 68, y - 50]], '#e06a5a', INK, 1.5); rr(x + 24, y - 26, 14, 26, 3, '#9b6b43', null); rr(x + 6, y - 40, 12, 10, 2, '#ffe9a8', INK, 1); },
  cake: (w, h) => { const x = w * .5, y = h * .86; rr(x - 26, y - 26, 52, 26, 5, '#ff8fab', INK, 1.5); rr(x - 26, y - 30, 52, 8, 4, '#fff', null); for (let k = 0; k < 3; k++) { line(x - 12 + k * 12, y - 30, x - 12 + k * 12, y - 42, '#4d96ff', 3); el(x - 12 + k * 12, y - 46, 2.5, 4, '#ffd93d', null); } },
  gift: (w, h) => { const x = w * .62, y = h * .86; rr(x - 16, y - 28, 32, 28, 3, '#b983ff', INK, 1.5); line(x, y - 28, x, y, '#ffd93d', 4); el(x - 6, y - 32, 6, 4, '#ffd93d', null); el(x + 6, y - 32, 6, 4, '#ffd93d', null); },
  flowers: (w, h) => { for (let k = 0; k < 5; k++) { const x = w * (.2 + k * .14), y = h * .9; line(x, y, x, y - 16, '#3f8f6b', 2); for (let p = 0; p < 5; p++) el(x + Math.cos(p * 1.26) * 5, y - 18 + Math.sin(p * 1.26) * 5, 3.5, 3.5, SCARF[(k * 2) % 10], null); el(x, y - 18, 2.5, 2.5, '#ffd93d', null); } },
  treasure: (w, h, t) => { const x = w * .8, y = h * .86; rr(x - 24, y - 22, 48, 22, 4, '#a0663a', INK, 1.5); ctx.save(); ctx.translate(x - 24, y - 22); ctx.rotate(-Math.min(.6, t * .3)); rr(0, -12, 48, 12, 5, '#b97a48', INK, 1.5); ctx.restore(); for (let k = 0; k < 4; k++) el(x - 12 + k * 8, y - 26 - Math.sin(T * 4 + k) * 3, 3, 3, '#ffd93d', null); },
  cloud: (w, h, t) => { const x = wrapX(w * .3 + t * 12, w + 80) - 40; for (const [dx, dy, r] of [[0, 0, 20], [-18, 6, 14], [18, 6, 15]]) el(x + dx, h * .2 + dy, r, r * .7, '#fff', null); },
  igloo: (w, h) => { ctx.save(); ctx.translate(w * .8, h * .8); ctx.scale(.45, .45); drawIgloo({ x: 0, y: 0, state: 'built', blocks: 25, pile: 0 }); ctx.restore(); },
  sled: (w, h, t) => { const x = w * (.2 + t * .06); rr(x - 22, h * .84, 44, 6, 3, '#e05a47', INK, 1.5); line(x - 24, h * .87, x + 26, h * .87, INK, 2); },
};
const F_ACTS = ['walk', 'run', 'dance', 'wave', 'jump', 'sit', 'sleep', 'swim', 'fly'];
const F_SKY = { sun: 1, moon: 1, star: 1, rainbow: 1, balloon: 1, kite: 1, cloud: 1 };
function filmActor(sp, i) { return { spec: SPEC[sp] || SPEC.penguin, sp, dir: i % 2 ? -1 : 1, pose: 'stand', anim: 0, seed: i + 1, scarf: SCARF[(i * 3 + 1) % SCARF.length], traits: [] }; }
// one scene of a made-up film
function filmScene(sc) {
  const actors = sc.cast.map((c, i) => filmActor(c.sp, i));
  return { sub: sc.sub, d: (w, h, t) => {
    (F_BG[sc.bg] || F_BG.meadow)(w, h, t);
    for (const p of sc.props) if (F_SKY[p] && F_PROP[p]) F_PROP[p](w, h, t);
    for (const p of sc.props) if (!F_SKY[p] && F_PROP[p]) F_PROP[p](w, h, t);
    const n = actors.length, gy = sc.bg === 'underwater' ? h * .7 : sc.bg === 'space' ? h * .62 : h * .86;
    actors.forEach((A, i) => {
      const act = sc.cast[i].act; let x = w * (n === 1 ? .45 : n === 2 ? .3 + i * .32 : .22 + i * .27), y = gy;
      A.anim = t; A.pose = 'stand';
      if (act === 'walk') { A.pose = 'walk'; x += (t - 3) * 6 * A.dir; }
      else if (act === 'run') { A.pose = 'walk'; A.anim = t * 2; x += (t - 3) * 14 * A.dir; }
      else if (act === 'dance') A.pose = 'dance';
      else if (act === 'wave') A.pose = 'wave';
      else if (act === 'jump') { A.pose = 'wave'; y -= Math.abs(Math.sin(t * 3 + i)) * 26; }
      else if (act === 'sit') A.pose = 'sit';
      else if (act === 'sleep') { A.pose = 'sit'; text('Z z z', x + 22, y - 70 - (t * 8 % 12), 13, '#8fa6bd'); }
      else if (act === 'swim') { A.pose = 'walk'; y = h * (sc.bg === 'underwater' ? .55 : .62) + Math.sin(t * 2 + i) * 4; x += (t - 3) * 5 * A.dir; }
      else if (act === 'fly') { A.pose = 'wave'; y = h * .52 + Math.sin(t * 2 + i) * 8; }
      drawChar(A, x, y, .72);
    });
  } };
}
function filmBuild(f) { return { title: f.title, ai: !!f.ai, scenes: f.scenes.map(filmScene) }; }
// ---------- the game's own film plans: {0} and {1} are the two stars ----------
const FILM_PLANS = [
  { title: '{0} ищет радугу', scenes: [
    ['meadow', ['walk'], ['sun', 'cloud'], 'Однажды {0} видит на картинке радугу.'],
    ['meadow', ['wave', 'wave'], ['flowers'], '«Давай её найдём!» — говорит {1}.'],
    ['forest', ['walk', 'walk'], ['cloud'], 'Друзья пошли через лес.'],
    ['mountains', ['jump', 'walk'], ['cloud'], 'Потом — через горы. Вот это высота!'],
    ['night', ['sit', 'sleep'], ['moon', 'star'], 'Ночью они спали под звёздами.'],
    ['meadow', ['walk', 'walk'], ['cloud'], 'Утром пошёл дождик…'],
    ['meadow', ['jump', 'dance'], ['rainbow', 'sun'], '…а потом засияла радуга!'],
    ['town', ['dance', 'wave'], ['rainbow', 'balloon'], 'Радуга была над их родным городом. Конец!'],
  ] },
  { title: 'Воздушный шарик', scenes: [
    ['town', ['wave'], ['balloon', 'sun'], 'У {0} был красный воздушный шарик.'],
    ['town', ['run'], ['balloon', 'cloud'], 'Подул ветер — и шарик улетел!'],
    ['meadow', ['run', 'run'], ['balloon', 'cloud'], '{1} бежит помогать.'],
    ['forest', ['walk', 'walk'], ['balloon'], 'Шарик застрял на высоком дереве.'],
    ['forest', ['jump', 'jump'], ['balloon'], 'Прыг! Ещё прыг! Не достать…'],
    ['forest', ['wave', 'sit'], ['balloon', 'kite'], 'Тогда {1} приносит воздушного змея.'],
    ['meadow', ['dance', 'dance'], ['balloon', 'kite', 'sun'], 'Змей зацепил ниточку — шарик спасён!'],
    ['town', ['wave', 'wave'], ['balloon', 'cake'], 'А вечером был праздник с чаем. Конец!'],
  ] },
  { title: 'Кит, который хотел торт', scenes: [
    ['beach', ['walk'], ['sun', 'whale'], '{0} гуляет по пляжу и видит кита.'],
    ['beach', ['wave'], ['whale'], '«У меня сегодня день рождения», — сказал кит.'],
    ['beach', ['sit', 'wave'], ['whale', 'cloud'], '«А торта у меня нет…»'],
    ['town', ['run', 'run'], ['sun'], '{0} и {1} побежали в пекарню.'],
    ['town', ['dance', 'jump'], ['cake'], 'Они испекли самый большой торт!'],
    ['beach', ['walk', 'walk'], ['cake', 'boat'], 'И повезли его на лодке.'],
    ['beach', ['dance', 'dance'], ['whale', 'cake', 'balloon'], 'Кит был так рад, что пускал фонтаны!'],
    ['night', ['wave', 'wave'], ['whale', 'star'], 'С днём рождения, кит! Конец!'],
  ] },
  { title: 'Ракета из коробки', scenes: [
    ['town', ['sit'], ['gift'], '{0} находит большую коробку.'],
    ['town', ['dance', 'wave'], ['gift'], '«Сделаем ракету!» — придумывает {1}.'],
    ['meadow', ['jump', 'sit'], ['rocket'], 'Клей, краски, звёздочки — готово!'],
    ['meadow', ['wave', 'wave'], ['rocket', 'sun'], 'Три… два… один… Пуск!'],
    ['space', ['fly', 'fly'], ['star'], 'Друзья полетели к звёздам.'],
    ['space', ['wave', 'dance'], ['moon', 'star'], 'Луна помахала им в ответ.'],
    ['night', ['sleep', 'sit'], ['moon', 'rocket'], 'Конечно, это был сон в коробке…'],
    ['town', ['dance', 'jump'], ['rocket', 'sun'], '…но завтра они полетят снова! Конец!'],
  ] },
  { title: 'Клад на острове', scenes: [
    ['beach', ['walk'], ['sun', 'boat'], '{0} находит в бутылке старую карту.'],
    ['beach', ['wave', 'wave'], ['boat'], '«Там клад!» — ахает {1}.'],
    ['underwater', ['swim', 'swim'], ['fish'], 'Друзья плыли мимо рыбок.'],
    ['beach', ['walk', 'walk'], ['palm', 'cloud'], 'И доплыли до острова с пальмой.'],
    ['beach', ['jump', 'sit'], ['palm'], 'Копали, копали, копали…'],
    ['beach', ['dance', 'dance'], ['treasure', 'palm'], 'Сундук! А в нём…'],
    ['beach', ['wave', 'wave'], ['treasure', 'star'], '…ракушки и записка: «Дружба — лучший клад».'],
    ['night', ['sit', 'sit'], ['moon', 'star'], 'И это была правда. Конец!'],
  ] },
  { title: 'Снеговик в гостях', scenes: [
    ['snow', ['wave'], ['snowman'], '{0} лепит весёлого снеговика.'],
    ['snow', ['dance', 'wave'], ['snowman', 'sled'], 'Снеговик захотел посмотреть мир.'],
    ['snow', ['run', 'run'], ['sled'], 'Друзья повезли его на санках.'],
    ['mountains', ['walk', 'walk'], ['cloud'], 'Через горы — туда, где снег не тает.'],
    ['forest', ['sit', 'wave'], ['snowman'], 'Снеговик увидел лес и ахнул.'],
    ['night', ['sit', 'sleep'], ['snowman', 'star'], 'Ночью он считал звёзды.'],
    ['snow', ['dance', 'dance'], ['snowman', 'igloo'], 'А утром — домой, к иглу и друзьям!'],
    ['snow', ['wave', 'wave'], ['snowman', 'sun'], 'Лучше всего дома! Конец!'],
  ] },
];
function genFilm(R) {
  const L = shuffle(chars.filter(c => c.homeReg === R && !c.newcomer)), A = L[0] || chars[0], B = L[1] || chars[1];
  const P = pick(FILM_PLANS), nm = s => s.replace('{0}', A.name).replace('{1}', B.name);
  return filmBuild({ title: nm(P.title), scenes: P.scenes.map(([bg, acts, props, sub]) => ({ bg, props, sub: nm(sub), cast: acts.map((a, i) => ({ sp: [A, B][i].sp, act: a })) })) });
}
// ---------- the AI's film ----------
const FILM_Q = {};   // town -> a film the AI has written, waiting for the next show
function filmFor(R) {
  const q = FILM_Q[R]; delete FILM_Q[R];
  if (q) return q;
  filmAsk(R, true); return genFilm(R);
}
async function filmAsk(R, now) {
  if (!BRAIN.on || FILM_Q[R] === 'wait') return; FILM_Q[R] = 'wait';
  const heroes = shuffle(chars.filter(c => c.homeReg === R && !c.newcomer)).slice(0, 5);
  try {
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'film', data: {
      lang: LANG, town: REG[R].name, heroes: heroes.map(c => ({ name: tl(c.name), species: tl(c.spec.ru) })), bgs: Object.keys(F_BG), props: Object.keys(F_PROP), acts: F_ACTS } }) });
    const res = r.ok ? await r.json() : null;
    if (FILM_Q[R] === 'wait') delete FILM_Q[R];
    if (!res || res.error || !Array.isArray(res.scenes)) return;
    const byName = new Map(heroes.map(c => [tl(c.name), c]));
    const scenes = res.scenes.map(s => ({ bg: F_BG[s.bg] ? s.bg : 'meadow', props: (s.props || []).filter(p => F_PROP[p]).slice(0, 3), sub: String(s.sub || '').slice(0, 90),
      cast: (s.cast || []).map(x => ({ c: byName.get(x.who), act: F_ACTS.includes(x.act) ? x.act : 'wave' })).filter(x => x.c).slice(0, 3).map(x => ({ sp: x.c.sp, act: x.act })) })).filter(s => s.sub);
    if (scenes.length < 5) return;
    const film = filmBuild({ title: String(res.title || '').slice(0, 40) || '…', ai: true, scenes });
    if (now && ev.type === 'movie' && evRegion() === R && ev.time < FILM_START - .5) ev.mfilm = film;   // just in time for this show
    else FILM_Q[R] = film;
  } catch (e) { if (FILM_Q[R] === 'wait') delete FILM_Q[R]; }
}
