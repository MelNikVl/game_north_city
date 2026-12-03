// =====================================================================
// films
// =====================================================================
const ACTORS = { pip: { spec: SPEC.penguin, dir: 1, pose: 'walk', anim: 0, seed: 1, scarf: '#4d96ff' }, bear: { spec: SPEC.bear, dir: -1, pose: 'dance', anim: 0, seed: 2, scarf: '#ff6b6b' } };
function fSky(w, h, top, bot) { const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }
function fSea(w, h, y0, col = '#4d96ff') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, y0); for (let x = 0; x <= w; x += 8) ctx.lineTo(x, y0 + Math.sin(x * .05 + T * 2) * 4); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill(); }
function fStars(w, h, n = 30) { for (let i = 0; i < n; i++) el((i * 97) % w, (i * 53) % (h * .6), 1.5, 1.5, `rgba(255,255,240,${.5 + .5 * Math.sin(T * 3 + i)})`, null); }
function fWhale(x, y, s, t) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); el(0, 0, 40, 22, '#5f7fa8'); el(6, 8, 26, 10, '#cfe0f0', null); el(22, -5, 3, 3, INK, null); poly([[-36, 0], [-56, -16], [-52, 0], [-56, 16]], '#5f7fa8');
  if (t % 2 < 1) for (let k = 0; k < 4; k++) el(10 + (k - 1.5) * 8, -30 - (t % 1) * 30 - Math.abs(k - 1.5) * 4, 4, 6, 'rgba(255,255,255,.95)', null); ctx.restore(); }
function fGround(w, h, y0, col = '#f5fbff') { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, y0); ctx.quadraticCurveTo(w / 2, y0 - 20, w, y0); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.fill(); }
function fRocket(x, y, s, flame) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (flame) { for (let k = 0; k < 3; k++) el(0, 30 + k * 10 + Math.random() * 6, 10 - k * 2, 14 - k * 2, ['#ffd93d', '#ffb347', '#ff6b6b'][k], null); }
  poly([[-14, 20], [-26, 34], [-14, 30]], '#e05a47'); poly([[14, 20], [26, 34], [14, 30]], '#e05a47');
  ctx.beginPath(); ctx.moveTo(-14, 30); ctx.lineTo(-14, -10); ctx.quadraticCurveTo(0, -46, 14, -10); ctx.lineTo(14, 30); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  el(0, -4, 6, 6, '#bfe3f5', INK, 1.5); ctx.restore(); }
function fSnowman(x, y, s, melt = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s * melt); drawSnowman({ x: 0, y: 0, stage: 3, melt: 1, scarf: '#ff6b6b' }); ctx.restore(); }
function wrapX(v, w) { return ((v % w) + w) % w; }
const FILMS = [
  { title: 'Кит и звёздочка', scenes: [
    { sub: 'Жил-был в море добрый кит.', d: (w, h, t) => { fSky(w, h, '#8ecdf0', '#d8f0fb'); el(w * .8, h * .2, 18, 18, '#ffd93d', null); fSea(w, h, h * .55); fWhale(w * (.15 + t * .1), h * .7, 1, t); } },
    { sub: 'Однажды ночью с неба упала звёздочка.', d: (w, h, t) => { fSky(w, h, '#1d2a5c', '#3d4f8f'); fStars(w, h); fSea(w, h, h * .6, '#2b4f8f'); const u = Math.min(1, t / 4); if (u < 1) line(w * .2, h * .1, w * (.2 + u * .5), h * (.1 + u * .55), 'rgba(255,230,120,.6)', 3); star5(w * (.2 + u * .5), h * (.1 + u * .55), 12, '#ffd93d'); } },
    { sub: 'Кит нашёл её и подбросил фонтаном!', d: (w, h, t) => { fSky(w, h, '#1d2a5c', '#3d4f8f'); fStars(w, h); fSea(w, h, h * .6, '#2b4f8f'); fWhale(w * .5, h * .72, 1, 0); const u = Math.min(1, t / 5); for (let k = 0; k < 5; k++) el(w * .5 + (k - 2) * 6, h * .55 - (t * 40 % 40) - k * 6, 4, 6, 'rgba(255,255,255,.9)', null); star5(w * .5, h * (.5 - u * .42), 12, '#ffd93d'); } },
    { sub: 'Звёздочка вернулась домой. Конец!', d: (w, h, t) => { fSky(w, h, '#1d2a5c', '#3d4f8f'); fStars(w, h, 40); star5(w * .5, h * .25, 22 + Math.sin(t * 4) * 2, '#ffd93d'); eyes([[w * .5 - 5, h * .245], [w * .5 + 5, h * .245]], { seed: 0 }); fSea(w, h, h * .62, '#2b4f8f'); text('КОНЕЦ', w / 2, h * .8, 22, '#fff'); } },
  ] },
  { title: 'Пингвин-космонавт', scenes: [
    { sub: 'Пингвин Пип мечтал о космосе.', d: (w, h, t) => { fSky(w, h, '#8ecdf0', '#d8f0fb'); fGround(w, h, h * .78); fRocket(w * .72, h * .62, 1.2, false); ACTORS.pip.anim = t; ACTORS.pip.pose = t < 4 ? 'walk' : 'wave'; drawChar(ACTORS.pip, w * Math.min(.5, .1 + t * .1), h * .82, .9); } },
    { sub: '3… 2… 1… Пуск!', d: (w, h, t) => { fSky(w, h, '#8ecdf0', '#d8f0fb'); fGround(w, h, h * .78); const y = h * .62 - Math.max(0, t - 1.5) * Math.max(0, t - 1.5) * 25; for (let k = 0; k < 6; k++) el(w * .72 + (k - 3) * 14, h * .8, 16 + t * 3, 10 + t * 2, 'rgba(230,235,240,.9)', null); fRocket(w * .72 + (t < 1.5 ? Math.sin(t * 60) * 2 : 0), y, 1.2, t > .5); if (t < 1.5) text(String(3 - Math.floor(t * 2)), w * .3, h * .3, 50, '#e05a47'); } },
    { sub: 'Ракета летит к Луне!', d: (w, h, t) => { fSky(w, h, '#0e1638', '#24305e'); for (let i = 0; i < 40; i++) el(wrapX(i * 97 - t * 60 * (1 + i % 3), w), (i * 53) % h, 1.5, 1.5, '#fff', null); el(w * .15, h * .8, 30, 30, '#4d96ff'); el(w * .1, h * .78, 12, 8, '#6bcb77', null); el(w * .85, h * .2, 26, 26, '#e8e8e0'); ctx.save(); ctx.translate(w * (.2 + t * .1), h * (.7 - t * .07)); ctx.rotate(.9); fRocket(0, 0, .9, true); ctx.restore(); } },
    { sub: 'Здравствуй, Луна! Конец!', d: (w, h, t) => { fSky(w, h, '#0e1638', '#24305e'); fStars(w, h, 40); el(w * .8, h * .2, 24, 24, '#4d96ff'); fGround(w, h, h * .7, '#d9d9d0'); el(w * .2, h * .85, 20, 6, '#bdbdb2', null); el(w * .6, h * .9, 26, 7, '#bdbdb2', null); line(w * .65, h * .72, w * .65, h * .45, INK, 2); poly([[w * .65, h * .45], [w * .65 + 30, h * .5], [w * .65, h * .55]], '#ff6b6b', INK, 1.5); ACTORS.pip.pose = 'wave'; drawChar(ACTORS.pip, w * .4, h * .76 - Math.abs(Math.sin(t * 1.5)) * 40, .9); } },
  ] },
  { title: 'Снеговик ищет лето', scenes: [
    { sub: 'Снеговик решил найти лето.', d: (w, h, t) => { fSky(w, h, '#8ecdf0', '#d8f0fb'); fGround(w, h, h * .75); for (let k = 0; k < 4; k++) { const x = wrapX(k * 140 - t * 40, w + 100) - 50; ctx.save(); ctx.translate(x, h * .78); ctx.scale(.6, .6); drawTree({ x: 0, y: 0, s: 1, ph: k }); ctx.restore(); } fSnowman(w * .45, h * .85 - Math.abs(Math.sin(t * 4)) * 6, 1); } },
    { sub: 'Ой-ой! Тут слишком жарко!', d: (w, h, t) => { fSky(w, h, '#7fd3ff', '#fff3c4'); el(w * .8, h * .2, 30, 30, '#ffd93d', null); fGround(w, h, h * .72, '#8fd16b'); for (let k = 0; k < 9; k++) { const x = 20 + k * w / 9; line(x, h * .85, x, h * .78, '#3f8f6b', 2); el(x, h * .77, 5, 5, SCARF[k % 10], null); } fSnowman(w * .45, h * .88, 1, Math.max(.5, 1 - t * .08)); for (let k = 0; k < 3; k++) el(w * .45 + 25, h * .5 + ((t * 30 + k * 15) % 40), 2.5, 4, '#4d96ff', null); } },
    { sub: 'Дома, со снегом и друзьями — лучше всего!', d: (w, h, t) => { fSky(w, h, '#8ecdf0', '#d8f0fb'); fGround(w, h, h * .75); fSnowman(w * .5, h * .88, 1); ACTORS.pip.pose = 'dance'; drawChar(ACTORS.pip, w * .3, h * .88, .9); drawChar(ACTORS.bear, w * .72, h * .88, .9); for (let i = 0; i < 25; i++) el(wrapX(i * 73 + Math.sin(T + i) * 10, w), wrapX(i * 41 + t * 30, h), 2, 2, '#fff', null); text('КОНЕЦ', w / 2, h * .15, 22, '#4d96ff'); } },
  ] },
];
const SCENE_LEN = 7, TITLE_LEN = 3.5;
function filmAt(time) {
  if (ev.mfilm) { const len = TITLE_LEN + ev.mfilm.scenes.length * SCENE_LEN; if (time < len) return { film: ev.mfilm, t: time }; time -= len; }
  let f = ev.film % FILMS.length, t = time;
  for (let guard = 0; guard < 20; guard++) {
    const film = FILMS[f], len = TITLE_LEN + film.scenes.length * SCENE_LEN;
    if (t < len) return { film, t };
    t -= len; f = (f + 1) % FILMS.length;
  }
  return { film: FILMS[0], t: 0 };
}
function drawFilm(w, h, time) {
  const { film, t } = filmAt(time);
  ctx.save(); try { drawFilm1(w, h, film, t); } catch (e) { reportErr(e); } finally { ctx.restore(); }
}
function drawFilm1(w, h, film, t) {
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, w, h); ctx.clip();
  const sc = w / 408; ctx.scale(sc, sc); const ww = w / sc, hh = h / sc;
  if (t < TITLE_LEN) { fSky(ww, hh, '#2d3550', '#4a5680'); star5(ww / 2, hh * .28, 22, '#ffd93d'); text(film.ai ? film.title : tl(film.title), ww / 2, hh * .55, film.title.length > 22 ? 20 : 28, '#ffd93d'); if (film.ai) text('✨ придумал ИИ', ww / 2, hh * .86, 11, '#c9d3ff', 700); text('мультфильм', ww / 2, hh * .72, 14, '#fff', 700); }
  else {
    const k = Math.min(film.scenes.length - 1, Math.floor((t - TITLE_LEN) / SCENE_LEN)), st = (t - TITLE_LEN) - k * SCENE_LEN, sc2 = film.scenes[k];
    sc2.d(ww, hh, st);
    ctx.font = '800 15px Nunito, sans-serif'; const sub = film.ai ? sc2.sub : tl(sc2.sub), tw = Math.min(ww - 8, ctx.measureText(sub).width + 20);
    rr(ww / 2 - tw / 2, hh - 32, tw, 24, 8, 'rgba(0,0,0,.55)', null); text(sub, ww / 2, hh - 20, ctx.measureText(sub).width + 20 > ww - 8 ? 12 : 15, '#fff', 800);
    if (st < .4) { ctx.fillStyle = `rgba(0,0,0,${1 - st / .4})`; ctx.fillRect(0, 0, ww, hh); }
  }
  ctx.restore();
}

// =====================================================================
// background & ground
// =====================================================================
function mix(a, b, t) {
  const pa = a.match(/\w\w/g).map(h => parseInt(h, 16)), pb = b.match(/\w\w/g).map(h => parseInt(h, 16));
  return '#' + pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(t, 0, 1)).toString(16).padStart(2, '0')).join('');
}
function skyCols(cloud = WX.cloud, R) {
  const t = R ? tod(R) : SUN.t; let top = '8ecdf0', bot = 'dff3fc';
  if (t.name === 'night') { top = '1d2a5c'; bot = '4a4f8a'; }
  else if (t.name === 'morning') { top = mix('1d2a5c', '8ecdf0', t.f).slice(1); bot = mix('ffb38a', 'dff3fc', t.f).slice(1); }
  else if (t.name === 'evening') { top = mix('8ecdf0', '2c3e78', t.f).slice(1); bot = mix('ffc48a', 'b06a9a', t.f).slice(1); }
  return [mix(top, '9aa5b5', cloud * .8), mix(bot, 'c4cad3', cloud * .8)];
}
function drawSun(x, y, cloud) {
  const sc = SUN.t.name === 'day' ? '#ffe27a' : '#ffb35a';
  el(x, y, 110, 110, `rgba(255,220,140,${.25 * (1 - cloud)})`, null); el(x, y, 70, 70, sc, null);
  ctx.save(); ctx.translate(x, y); ctx.rotate(T * .1); for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); line(84, 0, 104, 0, sc, 6); } ctx.restore();
  eyes([[x - 20, y - 10], [x + 20, y - 10]], { seed: 3 }); ctx.beginPath(); ctx.arc(x, y + 6, 20, .3, Math.PI - .3); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
}
const wxOf = R => R === 'N' ? WX : R === 'S' ? SWX : MWX;
const SKY_SPAN = { N: [0, 10000], S: [10000, 23000], M: [23000, W] };
function drawSky(v) {
  const x0 = Math.max(0, v.x0), x1 = Math.min(W, v.x1);
  const paint = (a, b, cloud, al, R) => { a = Math.max(a, x0); b = Math.min(b, x1); if (b <= a) return; const [top, bot] = skyCols(cloud, R), g = ctx.createLinearGradient(0, 0, 0, HOR); g.addColorStop(0, top); g.addColorStop(1, bot); ctx.globalAlpha = al; ctx.fillStyle = g; ctx.fillRect(a, 0, b - a, HOR + 5); ctx.globalAlpha = 1; };
  paint(0, 10500, WX.cloud, 1, 'N');
  for (let i = 0; i < 10; i++) paint(9500 + i * 100, 9600 + i * 100, SWX.cloud, (i + .5) / 10, 'S');
  paint(10500, 23500, SWX.cloud, 1, 'S');
  for (let i = 0; i < 10; i++) paint(22500 + i * 100, 22600 + i * 100, MWX.cloud, (i + .5) / 10, 'M');
  paint(23500, W, MWX.cloud, 1, 'M');
  const DK = SUN.darkR || { N: SUN.dark, S: SUN.dark, M: SUN.dark };
  for (const s of stars) if (s.x > x0 - 10 && s.x < x1 + 10) { const R = regionOf(s.x), dk = DK[R]; if (dk <= .25) continue; const cl = wxOf(R).cloud; el(s.x, s.y, s.r, s.r, `rgba(255,255,240,${(dk - .25) * 2 * (1 - cl) * (.6 + .4 * Math.sin(T * 2 + s.ph))})`, null); }
  if (tod('N').name === 'night' && x0 < 10000) {
    for (let b = 0; b < 3; b++) {
      ctx.beginPath();
      for (let x = 0; x <= 10000; x += 60) { const y = 120 + b * 60 + Math.sin(x * .0012 + T * .25 + b) * 60; x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.strokeStyle = b === 1 ? `rgba(180,140,255,${.2 * (1 - WX.cloud)})` : `rgba(120,255,190,${.25 * (1 - WX.cloud)})`; ctx.lineWidth = 60 - b * 10; ctx.lineCap = 'round'; ctx.stroke();
    }
  }
  for (const R of REGS) {
    const a = R === 'N' ? 0 : REG[R].x0 - 500, span = R === 'N' ? 9000 : REG[R].x1 - REG[R].x0 + 1000, cl = wxOf(R).cloud, Su = sunOf(R), u = Su.u;
    if (a + span < x0 - 300 || a > x1 + 300) continue;
    if (Su.up) drawSun(a + 300 + u * (span - 600), Su.y, cl);
    else { const mu = Su.t.f, mx = a + 300 + mu * (span - 600), my = 600 - Math.sin(mu * Math.PI) * 480; el(mx, my, 80, 80, 'rgba(255,255,230,.12)', null); el(mx, my, 50, 50, '#fffbe6', null); el(mx + 20, my - 12, 44, 44, skyCols(cl, R)[0], null); }
  }
  for (const k of clouds) {
    if (k.x < x0 - 300 || k.x > x1 + 300) continue;
    const cl = wxOf(regionOf(k.x)).cloud;
    ctx.save(); ctx.translate(k.x, k.y); ctx.scale(k.s * (1 + cl), k.s * (1 + cl * .6));
    const cc = cl > .5 ? 'rgba(150,160,180,.9)' : DK[regionOf(k.x)] > .3 ? 'rgba(200,205,235,.75)' : 'rgba(255,255,255,.92)';
    el(0, 0, 60, 26, cc, null); el(-45, 9, 38, 19, cc, null); el(45, 9, 40, 20, cc, null); el(10, -19, 38, 24, cc, null);
    ctx.restore();
  }
  for (const b of birds) { if (b.x < x0 - 30 || b.x > x1 + 30) continue; const f = Math.sin(T * 8 + b.ph) * 8; ctx.beginPath(); ctx.moveTo(b.x - 14, b.y - f); ctx.quadraticCurveTo(b.x - 6, b.y - 8, b.x, b.y); ctx.quadraticCurveTo(b.x + 6, b.y - 8, b.x + 14, b.y - f); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke(); }
  if (x0 < 9900) {
    ctx.beginPath(); ctx.moveTo(0, HOR + 5);
    for (let x = 0; x <= 9300; x += 300) ctx.lineTo(x, HOR - 80 - Math.abs(Math.sin(x * .0031)) * 160 - (x % 600 ? 0 : 40));
    ctx.lineTo(9900, HOR + 5); ctx.closePath(); ctx.fillStyle = mix('c9e4f4', '6d78a8', DK.N * 1.5); ctx.fill();
  }
  if (x1 > 10100 && x0 < 22600) {
    ctx.beginPath(); ctx.moveTo(10100, HOR + 5);
    for (let x = 10600; x <= 22000; x += 200) ctx.lineTo(x, HOR - 50 - Math.abs(Math.sin(x * .0023)) * 110);
    ctx.lineTo(22600, HOR + 5); ctx.closePath(); ctx.fillStyle = mix('8fcf8a', '4d6a78', DK.S * 1.5); ctx.fill();
    poly([[16300, HOR + 5], [16700, HOR - 260], [16800, HOR - 260], [17250, HOR + 5]], mix('a98a7a', '5a4e60', DK.S * 1.5), null);
    for (let k = 0; k < 3; k++) { const p = (T * .08 + k / 3) % 1; el(16750 + p * 60, HOR - 280 - p * 120, 30 + p * 40, 20 + p * 26, `rgba(240,240,245,${.6 * (1 - p)})`, null); }
  }
  if (x1 > 23400) {
    const rock = mix('8f9cb3', '4a5070', DK.M * 1.5), snow = mix('ffffff', 'b8bedc', DK.M * 1.5);
    for (const [px, ph, pw] of PEAKS) {
      if (px + pw < x0 || px - pw > x1) continue;
      poly([[px - pw, HOR + 5], [px - pw * .25, HOR - ph * .7], [px, HOR - ph], [px + pw * .3, HOR - ph * .75], [px + pw, HOR + 5]], rock, null);
      poly([[px - pw * .32, HOR - ph * .66], [px, HOR - ph], [px + pw * .36, HOR - ph * .7], [px + pw * .12, HOR - ph * .62], [px - pw * .08, HOR - ph * .7]], snow, null);
    }
    ctx.beginPath(); ctx.moveTo(23400, HOR + 5); for (let x = 23400; x <= W; x += 250) ctx.lineTo(x, HOR - 40 - Math.abs(Math.sin(x * .002)) * 70); ctx.lineTo(W, HOR + 5); ctx.closePath(); ctx.fillStyle = mix('5f9a6a', '33504a', SUN.dark * 1.5); ctx.fill();
  }
}
const PEAKS = [[23900, 300, 600], [24900, 420, 700], [25900, 350, 600], [27000, 480, 800], [28300, 390, 700], [29600, 520, 850], [31000, 430, 700], [31900, 360, 600]];
const MOUNDS = Array.from({ length: 70 }, () => ({ x: srnd(0, 8800), y: srnd(HOR + 200, H - 300), r: srnd(50, 140) }));
const GRASS = Array.from({ length: 220 }, () => ({ x: srnd(11100, 21900), y: srnd(HOR + 80, SAND_Y - 20), c: srnd() < .25 }));
const MGRASS = Array.from({ length: 200 }, () => ({ x: srnd(24100, 31900), y: srnd(HOR + 400, 4550), c: srnd() < .3, k: Math.floor(srnd(0, 4)) }));
const DUNES = Array.from({ length: 18 }, () => ({ x: srnd(19300, 21900), y: srnd(1300, 3300), r: srnd(80, 180) }));
const CACTI = [[19400, 2300], [21800, 2350], [19450, 3080], [21850, 3050], [20100, 1650], [21250, 1700], [19800, 2450]];
const GAPS = [
  { a: NX1, b: SX0, l: '5fa8d8', r: '4fc3e8', bergs: [[9250, 1700, 1], [9520, 3100, .8], [9300, 4400, 1.2], [9700, 2300, .6]], isles: [[10580, 2100, 1], [10450, 3900, .8], [10750, 4700, .7]], whale: [9900, 3010] },
  { a: SX1, b: MX0, l: '4fc3e8', r: '5f9fc8', bergs: [], isles: [[22350, 1900, .9], [22500, 3600, .7]], rocks: [[23600, 2000, 1], [23500, 3400, 1.2], [23700, 4400, .8]], whale: [23000, 2800] },
];
function drawGap(v) {
  for (const G of GAPS) {
    if (v.x1 < G.a - 150 || v.x0 > G.b + 150) continue;
    const g = ctx.createLinearGradient(G.a - 100, 0, G.b + 100, 0); g.addColorStop(0, mix(G.l, '2c4f8a', SUN.dark)); g.addColorStop(1, mix(G.r, '2a5f9a', SUN.dark));
    ctx.beginPath(); ctx.moveTo(G.a, HOR);
    for (let y = HOR; y <= H; y += 100) ctx.lineTo(G.a + Math.sin(y * .004 + G.a) * 40, y);
    for (let y = H; y >= HOR; y -= 100) ctx.lineTo(G.b + Math.sin(y * .003 + 1 + G.b) * 50, y);
    ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.stroke();
    for (let i = 0; i < 40; i++) { const x = G.a + 100 + (i * 173) % 1800, y = HOR + 60 + (i * 311) % (H - HOR - 80); line(x + Math.sin(T + i) * 14, y, x + 34 + Math.sin(T + i) * 14, y, 'rgba(255,255,255,.45)', 3); }
    for (const [x, y, s] of G.bergs) poly([[x - 70 * s, y], [x - 30 * s, y - 80 * s], [x + 10 * s, y - 60 * s], [x + 40 * s, y - 100 * s], [x + 80 * s, y]], '#f5fbff', '#8fc3e0', 2);
    for (const [x, y, s] of G.isles) { el(x, y, 110 * s, 30 * s, '#f6e3a8', '#d9b96a', 2); ctx.save(); ctx.translate(x - 10, y - 6); drawPalmShape(.6 * s, x); ctx.restore(); }
    for (const [x, y, s] of G.rocks || []) { poly([[x - 90 * s, y], [x - 40 * s, y - 70 * s], [x + 20 * s, y - 50 * s], [x + 80 * s, y]], '#9aa3ad', INK, 2); ctx.save(); ctx.translate(x, y - 50 * s); ctx.scale(.55 * s, .55 * s); drawTree({ x: 0, y: 0, s: 1, ph: x }); ctx.restore(); }
    const [wx, wy] = G.whale;
    if (seaFish < 0) { const ph = -seaFish / 1.4; for (let k = 0; k < 4; k++) el(wx + ph * 120 + (k - 1.5) * 8, wy - 40 - ph * 30, 4, 7, 'rgba(255,255,255,.9)', null); }
    el(wx, wy, 70, 22, mix('5f7fa8', '3a4f78', SUN.dark), INK, 2); el(wx + 35, wy - 10, 4, 4, INK, null);
  }
}
function drawSouthGround(v) {
  if (v.x1 < 10900 || v.x0 > 22200) return;
  const x0 = Math.max(10900, v.x0), x1 = Math.min(22150, v.x1);
  const g = ctx.createLinearGradient(0, HOR, 0, SAND_Y); g.addColorStop(0, '#a8dc84'); g.addColorStop(1, '#c6ea9c');
  ctx.fillStyle = g; ctx.fillRect(x0, HOR, x1 - x0, SAND_Y - HOR + 60);
  if (x1 > 19100) {
    const dx0 = Math.max(x0, 19150);
    ctx.fillStyle = '#f0dba2'; ctx.beginPath(); ctx.moveTo(dx0, SAND_Y + 40); ctx.lineTo(dx0, 1260); for (let x = 19150; x <= 22150; x += 100) ctx.lineTo(Math.max(dx0, x), 1260 + Math.sin(x * .01) * 20); ctx.lineTo(x1, SAND_Y + 40); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(214,180,110,.35)'; for (const d of DUNES) if (d.x > x0 - 300 && d.x < x1 + 300) { ctx.beginPath(); ctx.ellipse(d.x, d.y, d.r * 2, d.r * .35, 0, Math.PI, 0); ctx.fill(); }
    el(20600, 1450, 300, 90, mix('6fd3ea', '2a5f9a', SUN.dark), '#fff', 5); el(20600, 1450, 220, 60, null, 'rgba(255,255,255,.4)', 2);
    for (let k = 0; k < 7; k++) { const x = 20350 + k * 80; line(x, 1530, x + 4, 1490, '#6bbf6a', 3); el(x + 4, 1488, 3, 7, '#9b6b43', null); }
    for (const [x, y] of CACTI) { rr(x - 10, y - 70, 20, 70, 10, '#5fae58', INK, 2); rr(x - 34, y - 52, 14, 28, 7, '#5fae58', INK, 1.5); rr(x + 20, y - 60, 14, 30, 7, '#5fae58', INK, 1.5); line(x - 20, y - 40, x - 10, y - 40, '#5fae58', 8); line(x + 10, y - 44, x + 20, y - 44, '#5fae58', 8); el(x, y - 74, 5, 5, '#ff8fab', null); }
  }
  for (const t of GRASS) if (t.x > x0 - 20 && t.x < x1 + 20 && t.x < 19150) { if (t.c) { el(t.x, t.y - 6, 4, 4, '#ff8fab', null); el(t.x + 8, t.y - 4, 3.5, 3.5, '#fff3b0', null); } else for (const k of [-6, 0, 6]) line(t.x + k * .6, t.y, t.x + k, t.y - 10, '#7cc26a', 2); }
  ctx.beginPath(); ctx.moveTo(x0, H); ctx.lineTo(x0, SAND_Y + 30);
  for (let x = Math.floor(x0 / 80) * 80; x <= x1 + 80; x += 80) ctx.lineTo(x, SAND_Y + Math.sin(x * .004) * 25);
  ctx.lineTo(x1 + 80, H); ctx.closePath(); ctx.fillStyle = '#f6e3a8'; ctx.fill();
  for (let i = 0; i < 90; i++) { const x = 11100 + (i * 131) % 10800, y = SAND_Y + 60 + (i * 47) % 600; if (x > x0 && x < x1) el(x, y, 2, 1.5, 'rgba(200,160,90,.5)', null); }
  const sg = ctx.createLinearGradient(0, SEA_S, 0, H); sg.addColorStop(0, mix('5fd0ea', '2a5f9a', SUN.dark)); sg.addColorStop(1, mix('2a8fc8', '1d3d78', SUN.dark));
  ctx.beginPath(); ctx.moveTo(x0, H); ctx.lineTo(x0, SEA_S);
  for (let x = Math.floor(x0 / 60) * 60; x <= x1 + 60; x += 60) ctx.lineTo(x, SEA_S + Math.sin(x * .01 + T) * 8);
  ctx.lineTo(x1 + 60, H); ctx.closePath(); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.stroke();
  for (let i = 0; i < 70; i++) { const x = 11100 + (i * 157) % 10800, y = SEA_S + 60 + (i * 83) % 780; if (x > x0 - 60 && x < x1) line(x + Math.sin(T + i) * 12, y, x + 34 + Math.sin(T + i) * 12, y, 'rgba(255,255,255,.5)', 3); }
  if (dolphin < 0) { const ph = -dolphin / 2, fx = 16500 - ph * 260, fy = 4720 - Math.sin(ph * Math.PI) * 120; ctx.save(); ctx.translate(fx, fy); ctx.rotate((ph - .5) * -2.4); el(0, 0, 34, 12, '#6d9fd0', INK, 2); poly([[30, 0], [46, -10], [46, 10]], '#6d9fd0', INK, 1.5); poly([[-4, -10], [6, -24], [10, -10]], '#6d9fd0', INK, 1.5); el(-22, -3, 2.5, 2.5, INK, null); ctx.restore(); }
  ctx.save(); ctx.translate(yacht.x, yacht.y + Math.sin(T * 1.4) * 4); ctx.scale(yacht.dir, 1);
  poly([[-80, -10], [80, -10], [60, 16], [-60, 16]], '#fff'); line(0, -10, 0, -170, INK, 3); poly([[4, -165], [70, -20], [4, -20]], '#ff8a65'); poly([[-4, -150], [-60, -20], [-4, -20]], '#ffd93d'); ctx.restore();
  rr(11300, 2290, 7400, 420, 40, 'rgba(243,230,200,.85)', null);
  rr(12250, 1010, 100, 1290, 30, 'rgba(243,230,200,.85)', null);
  ctx.lineCap = 'round'; ctx.strokeStyle = '#b9a98a'; ctx.lineWidth = 104; ctx.beginPath(); ctx.moveTo(11400, ROAD_S); ctx.lineTo(21900, ROAD_S); ctx.stroke(); ctx.strokeStyle = '#d8ccb0'; ctx.lineWidth = 96; ctx.stroke(); ctx.setLineDash([40, 40]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
  rr(11440, 3580, 1180, 110, 12, '#e8dcc0', '#fff', 3); text('P', 11400, 3640, 40, '#ff8a65');
  rr(S_AIR.x0, S_AIR.y - 30, S_AIR.x1 - S_AIR.x0, 64, 12, '#c3ccd6', INK, 2);
  for (let x = S_AIR.x0 + 40; x < S_AIR.x1 - 40; x += 80) rr(x, S_AIR.y - 2, 40, 7, 3, '#fff', null);
}
function drawMountainGround(v) {
  if (v.x1 < 23900) return;
  const x0 = Math.max(23900, v.x0), x1 = Math.min(W, v.x1);
  const g = ctx.createLinearGradient(0, HOR, 0, SEA_M); g.addColorStop(0, '#8fc777'); g.addColorStop(1, '#a9d88a');
  ctx.fillStyle = g; ctx.fillRect(x0, HOR, x1 - x0, H - HOR);
  for (const t of MGRASS) if (t.x > x0 - 20 && t.x < x1 + 20) { if (t.c) el(t.x, t.y - 6, 4, 4, ['#ff8fab', '#fff3b0', '#b983ff', '#ffffff'][t.k], null); else for (const k of [-6, 0, 6]) line(t.x + k * .6, t.y, t.x + k, t.y - 11, '#6aae58', 2); }
  if (x1 > 28500) {
    ctx.beginPath(); ctx.moveTo(28500, 1330); for (let x = 28500; x <= W; x += 25) ctx.lineTo(x, mY(x) + 18); ctx.lineTo(W, 1330); ctx.closePath();
    const hg = ctx.createLinearGradient(0, 300, 0, 1330); hg.addColorStop(0, '#b8b2aa'); hg.addColorStop(1, '#8fae7a'); ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = '#6d7a6a'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#f7fbff'; ctx.beginPath(); ctx.moveTo(29600, 0); for (let x = 29600; x <= 31400; x += 40) ctx.lineTo(x, 640 + Math.sin(x * .03) * 14); ctx.lineTo(31400, 0); ctx.fill(); ctx.restore();
    for (const [x, s] of [[29000, .7], [29200, .8], [31700, .8], [31900, .7]]) { ctx.save(); ctx.translate(x, mY(x) + 20); ctx.scale(s, s); drawTree({ x: 0, y: 0, s: 1, ph: x }); ctx.restore(); }
    ctx.beginPath(); for (let x = 28800; x <= 30500; x += 20) { const y = mY(x) + 14; x === 28800 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = 'rgba(150,110,70,.7)'; ctx.lineWidth = 4; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
    const sy = mY(30500) + 14; line(30500, sy, 30500, sy - 90, INK, 3); poly([[30500, sy - 90], [30560 + WIND * 8 + Math.sin(T * 3) * 4, sy - 78], [30500, sy - 66]], '#ff6b6b', INK, 1.5);
    rr(28690, 1250, 150, 40, 10, '#fff', INK, 2); text('ТРОПА ⛰', 28765, 1270, 15, '#8a5a3c');
  }
  const [fx, fy] = PLACES.M.fest;
  ctx.beginPath(); ctx.ellipse(fx, fy, 540, 235, 0, 0, Math.PI * 2); ctx.fillStyle = '#e7e0cf'; ctx.fill(); ctx.strokeStyle = '#c9bea4'; ctx.lineWidth = 5; ctx.stroke();
  for (let r = .3; r < 1; r += .2) { ctx.beginPath(); ctx.ellipse(fx, fy, 540 * r, 235 * r, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(201,190,164,.6)'; ctx.lineWidth = 2; ctx.stroke(); }
  if (x0 < RIV.x + 400 && x1 > RIV.x - 400) drawRiver();   // 05h-bridge.js
  rr(25450, 1010, 100, 1990, 30, 'rgba(230,220,195,.85)', null);
  ctx.lineCap = 'round'; ctx.strokeStyle = '#9aa8b8'; ctx.lineWidth = 104; ctx.beginPath(); ctx.moveTo(24300, ROAD_M); ctx.lineTo(31900, ROAD_M); ctx.stroke(); ctx.strokeStyle = '#c9d2dc'; ctx.lineWidth = 96; ctx.stroke(); ctx.setLineDash([40, 40]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
  if (x0 < RIV.x + 400 && x1 > RIV.x - 400) { drawRoadBridge(); drawBridges(); }
  rr(30660, 3060, 1240, 110, 12, '#d5dde6', '#fff', 3); text('P', 30620, 3115, 40, '#4d96ff');
  rr(M_AIR.x0, M_AIR.y - 30, M_AIR.x1 - M_AIR.x0, 64, 12, '#c3ccd6', INK, 2);
  for (let x = M_AIR.x0 + 40; x < M_AIR.x1 - 40; x += 80) rr(x, M_AIR.y - 2, 40, 7, 3, '#fff', null);
  const sg = ctx.createLinearGradient(0, SEA_M, 0, H); sg.addColorStop(0, mix('5f9fc8', '2a4f8a', SUN.dark)); sg.addColorStop(1, mix('3a78b0', '1d3d78', SUN.dark));
  ctx.beginPath(); ctx.moveTo(x0, H); ctx.lineTo(x0, SEA_M);
  for (let x = Math.floor(x0 / 60) * 60; x <= x1 + 60; x += 60) ctx.lineTo(x, SEA_M + Math.sin(x * .008 + T) * 8);
  ctx.lineTo(x1 + 60, H); ctx.closePath(); ctx.fillStyle = sg; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 40; i++) { const x = 24100 + (i * 157) % 7800, y = SEA_M + 60 + (i * 83) % 480; if (x > x0 - 60 && x < x1) line(x + Math.sin(T + i) * 12, y, x + 34 + Math.sin(T + i) * 12, y, 'rgba(255,255,255,.45)', 3); }
}
function drawRail(v) {
  const x0 = Math.max(TRACK_X0, v.x0), x1 = Math.min(TRACK_X1, v.x1); if (x1 <= x0) return;
  for (const [a, b, sign] of [[NX1, SX0, 'ЮГ  ☀ →'], [SX1, MX0, 'ГОРЫ ⛰ →']]) {
    if (v.x1 < a - 100 || v.x0 > b + 100) continue;
    for (let x = a + 20; x < b; x += 240) { rr(x - 14, TRACK_Y + 10, 28, 240, 6, '#9aa7b5', INK, 2); el(x, TRACK_Y + 250, 24, 7, 'rgba(255,255,255,.5)', null); }
    ctx.beginPath(); for (let x = a + 20; x < b; x += 240) { ctx.moveTo(x, TRACK_Y + 14); ctx.quadraticCurveTo(x + 120, TRACK_Y + 90, x + 240, TRACK_Y + 14); } ctx.strokeStyle = '#9aa7b5'; ctx.lineWidth = 5; ctx.stroke();
    rr(a - 40, TRACK_Y - 8, b - a + 100, 26, 6, '#c8d6e3', INK, 2);
    const mx = (a + b) / 2; rr(mx - 70, TRACK_Y - 110, 140, 44, 10, '#fff', INK, 2); text(sign, mx, TRACK_Y - 88, 16, '#ff6b3b'); line(mx, TRACK_Y - 66, mx, TRACK_Y - 8, INK, 3);
  }
  ctx.fillStyle = '#8a5a3c'; for (let x = Math.floor(x0 / 40) * 40; x < x1; x += 40) ctx.fillRect(x, TRACK_Y - 8, 14, 20);
  line(x0, TRACK_Y - 3, x1, TRACK_Y - 3, '#6d7a8c', 4); line(x0, TRACK_Y + 8, x1, TRACK_Y + 8, '#6d7a8c', 4);
  for (const st of [STN_N, STN_S, STN_M]) if (st.x + 420 > v.x0 && st.x - 420 < v.x1) { rr(st.x - 400, TRACK_Y + 18, 800, 34, 6, '#d5dde6', INK, 2); rr(st.x - 400, TRACK_Y + 18, 800, 7, 3, '#ffd93d', null); }
}
function drawGround(v) {
  const g = ctx.createLinearGradient(0, HOR, 0, H); g.addColorStop(0, '#eaf4fb'); g.addColorStop(1, '#f8fbfe');
  ctx.fillStyle = g; ctx.fillRect(Math.max(0, v.x0), HOR, Math.min(9150, v.x1) - Math.max(0, v.x0), H - HOR);
  for (const m of MOUNDS) if (m.x > v.x0 - 300 && m.x < v.x1 + 300 && m.y > v.y0 - 100 && m.y < v.y1 + 100) {
    ctx.fillStyle = 'rgba(160,195,228,.42)'; ctx.beginPath(); ctx.ellipse(m.x, m.y + m.r * .08, m.r * 2, m.r * .42, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.ellipse(m.x - m.r * .25, m.y - m.r * .06, m.r * 1.55, m.r * .26, 0, 0, Math.PI * 2); ctx.fill();
  }
  // hill
  ctx.beginPath(); ctx.moveTo(-10, 1270);
  for (let x = -10; x <= 2800; x += 20) ctx.lineTo(x, hillY(x) + 18);
  ctx.lineTo(2800, 1270); ctx.closePath();
  const hg = ctx.createLinearGradient(0, 300, 0, 1270); hg.addColorStop(0, '#ffffff'); hg.addColorStop(1, '#e4f0f9'); ctx.fillStyle = hg; ctx.fill();
  ctx.beginPath(); for (let x = -10; x <= 2800; x += 20) { const y = hillY(x) + 18; x === -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = '#a9cbe3'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); for (let x = 1150; x <= 2700; x += 20) { const y = hillY(x) + 16; x === 1150 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = 'rgba(150,190,220,.6)'; ctx.lineWidth = 3; ctx.setLineDash([14, 12]); ctx.stroke(); ctx.setLineDash([]);
  ctx.save(); ctx.translate(1000, hillY(1000) + 14); line(0, 0, 0, -60, INK, 3); poly([[0, -60], [36 + WIND * 8, -50], [0, -40]], '#ff6b6b', INK, 1.5); ctx.restore();
  // runway
  rr(RUNWAY.x0, RUNWAY.y - 30, RUNWAY.x1 - RUNWAY.x0, 64, 12, '#c3ccd6', INK, 2);
  for (let x = RUNWAY.x0 + 40; x < RUNWAY.x1 - 40; x += 80) rr(x, RUNWAY.y - 2, 40, 7, 3, '#fff', null);
  // roads
  const road = (x0, y0, x1, y1) => { ctx.lineCap = 'round'; ctx.strokeStyle = '#9aa8b8'; ctx.lineWidth = 104; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.strokeStyle = '#c9d2dc'; ctx.lineWidth = 96; ctx.stroke(); ctx.setLineDash([40, 40]); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]); };
  road(300, ROAD1, 8700, ROAD1); road(300, ROAD2, 8700, ROAD2); road(300, ROAD1, 300, ROAD2); road(8700, ROAD1, 8700, ROAD2); road(6450, ROAD1, 6450, 1150);
  rr(520, 2520, 1200, 110, 12, '#d5dde6', '#fff', 3); text('P', 470, 2575, 40, '#4d96ff');
  // square
  ctx.beginPath(); ctx.ellipse(SQUARE.x, SQUARE.y, SQUARE.rx, SQUARE.ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#dde8f2'; ctx.fill(); ctx.strokeStyle = '#b5c9dc'; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = 'rgba(181,201,220,.6)'; ctx.lineWidth = 2;
  for (let r = .3; r < 1; r += .2) { ctx.beginPath(); ctx.ellipse(SQUARE.x, SQUARE.y, SQUARE.rx * r, SQUARE.ry * r, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(181,201,220,.55)'; ctx.lineWidth = 30; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[3980, 2000, SCHOOL.door.x, SCHOOL.door.y + 10], [5020, 2000, OFFICE.door.x, OFFICE.door.y + 10], [4500, 2285, 4500, ROAD1], [5100, 2150, CAFE.x, CAFE.y + 60]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 20, x2, y2); ctx.stroke();
  }
  // lake
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); ctx.fillStyle = '#bfe3f5'; ctx.fill(); ctx.strokeStyle = '#8fc3e0'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(RINK.x, RINK.y, RINK.rx + 60, RINK.ry + 50, 0, 0, Math.PI * 2); ctx.fillStyle = '#e3f4fc'; ctx.fill(); ctx.strokeStyle = '#ff8fab'; ctx.lineWidth = 6; ctx.setLineDash([20, 14]); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = 'rgba(150,200,230,.6)'; ctx.lineWidth = 1.5; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.ellipse(RINK.x + (k - 2.5) * 40, RINK.y, RINK.rx * .5, RINK.ry * .6, k * .4, 0, 6.28); ctx.stroke(); }
  rr(RINK.x - 80, RINK.y - RINK.ry - 120, 160, 34, 10, '#fff', '#ff8fab', 2); text('КАТОК', RINK.x, RINK.y - RINK.ry - 103, 20, '#ff6b6b');
  for (const [x1, y1, x2, y2] of [[2400, 4200, 2560, 4180], [2500, 4620, 2650, 4600], [3150, 4500, 3250, 4470]]) line(x1, y1, x2, y2, '#fff', 4);
  for (const h of HOLES) if (!h.pier) {
    el(h.x, h.y, 36, 13, '#3d7fb0', '#fff', 4);
    if (h.splash > 0) for (let k = 0; k < 2; k++) el(h.x, h.y, 36 + (1 - h.splash) * 30 + k * 12, 13 + (1 - h.splash) * 10 + k * 5, null, `rgba(255,255,255,${h.splash})`, 2);
    if (h.jump > 0) { const p = 1 - h.jump, fx = h.x - p * 40, fy = h.y - Math.sin(p * Math.PI) * 60; ctx.save(); ctx.translate(fx, fy); ctx.rotate((p - .5) * -2.5); el(0, 0, 11, 5, '#ffb347', INK, 1.2); poly([[9, 0], [16, -5], [16, 5]], '#ffb347', INK, 1.2); ctx.restore(); }
  }
  // sea
  ctx.beginPath(); ctx.moveTo(4500, H); ctx.quadraticCurveTo(4800, 4880, 5400, 4890);
  for (let x = 5400; x <= 9200; x += 60) ctx.lineTo(x, 4890 + Math.sin(x * .01 + T) * 6);
  ctx.lineTo(9200, H); ctx.closePath(); ctx.fillStyle = mix('5fa8d8', '2c4f8a', SUN.dark); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.stroke();
  for (let i = 0; i < 30; i++) { const x = 5000 + (i * 137) % 4000, y = 4960 + (i * 71) % 220; line(x + Math.sin(T + i) * 10, y, x + 30 + Math.sin(T + i) * 10, y, 'rgba(255,255,255,.5)', 3); }
  for (const [x, y, s] of [[6400, 5100, 1], [8600, 5000, .7]]) poly([[x - 60 * s, y], [x - 20 * s, y - 70 * s], [x + 30 * s, y - 50 * s], [x + 60 * s, y]], '#f5fbff', '#8fc3e0', 2);
  if (seaFish < 0) { const ph = -seaFish / 1.4, fx = 5600 + ph * 60, fy = 5050 - Math.sin(ph * Math.PI) * 70; ctx.save(); ctx.translate(fx, fy); ctx.rotate((ph - .5) * 2.2); el(0, 0, 14, 7, '#ffb347'); poly([[-12, 0], [-22, -7], [-22, 7]], '#ffb347', INK, 1.5); ctx.restore(); }
  // snowball field
  ctx.beginPath(); ctx.ellipse(FIELD.x, FIELD.y, FIELD.rx + 60, FIELD.ry + 40, 0, 0, 6.28); ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.fill(); ctx.strokeStyle = '#a9cbe3'; ctx.lineWidth = 3; ctx.setLineDash([16, 12]); ctx.stroke(); ctx.setLineDash([]);
  rr(FIELD.x - 110, FIELD.y - FIELD.ry - 100, 220, 34, 10, '#fff', '#4d96ff', 2); text('ПОЛЕ ДЛЯ СНЕЖКОВ', FIELD.x, FIELD.y - FIELD.ry - 83, 16, '#4d96ff');
  // puddles
  if (WX.wet > .05) { ctx.fillStyle = `rgba(110,160,210,${WX.wet * .4})`; for (const m of MOUNDS) if (m.x > v.x0 && m.x < v.x1) { ctx.beginPath(); ctx.ellipse(m.x + 80, m.y + 40, m.r * .7, m.r * .15, 0, 0, 6.28); ctx.fill(); } }
  for (const S2 of STADS) if (v.x0 < S2.x + 600 && v.x1 > S2.x - 600) drawStadiumGround(S2);
  if (v.x0 < BASK.x + 400 && v.x1 > BASK.x - 400) drawBasketGround();
  drawSouthGround(v); drawMountainGround(v); drawGap(v); drawRail(v);
  for (const K of COURTS) if (K.x + 400 > v.x0 && K.x - 400 < v.x1) drawCourtGround(K);
}

// =====================================================================
// render
// =====================================================================
let follow = null;   // {kind:'char'|'bld', o}
function selObj() { return follow && follow.kind === 'char' ? follow.o : null; }
let cinemaView = false;
function render() {
  CUR_R = viewRegion();   // the town on screen: its time of day decides lamps, signs and the sky
  if (ctx.reset) ctx.reset();   // a clean state every frame: a drawing error can never leave a clip behind
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#cfe9f7'; ctx.fillRect(0, 0, cv.width, cv.height);
  const k = dpr * cam.s; ctx.setTransform(k, 0, 0, k, -cam.x * k, -cam.y * k);
  const v = { x0: cam.x - 200, y0: cam.y - 60, x1: cam.x + VW / cam.s + 200, y1: cam.y + VH / cam.s + 460 };
  const vis = (x, y, wpad = 250) => x > v.x0 - wpad && x < v.x1 + wpad && y > v.y0 && y < v.y1;
  if (cam.y < HOR + 10) drawSky(v);
  drawGround(v); drawSnowFx(v); drawPaths(v);
  const objs = []; const add = (x, y, f, pad) => { if (vis(x, y, pad)) objs.push({ y, f }); };
  for (const b of SCHOOLS) add(b.x, b.y, () => drawSchool(b), 300); for (const b of OFFICES) add(b.x, b.y, () => drawOffice(b), 300); for (const b of CAFES) add(b.x, b.y, () => drawCafe(b), 400);
  add(LIFT.x0, LIFT.y0 + 1, drawLift, 1600);
  for (const t of TOILETS) add(t.x, t.y, () => drawToilet(t));
  for (const g of igloos) add(g.x, g.y, () => drawIgloo(g));
  for (const h of huts) add(h.x, h.y, () => drawHut(h));
  for (const h of houses) add(h.x, h.y, () => drawHouse(h), 300);
  for (const t of TREES) add(t.x, t.y, t.leaf ? () => drawLeafTree(t) : () => drawTree(t));
  add(SHIP.x, SHIP.y + 30, drawShip, 450); for (const R of REGS) add(DOCKS[R].x, DOCKS[R].y + 100, () => drawDock(R), 300);
  add(STN_M.x, STN_M.y, () => drawStation(STN_M), 450);
  for (const R in CAMPFIRES) add(CAMPFIRES[R].x, CAMPFIRES[R].y, () => drawCampfire(CAMPFIRES[R]), 300);
  add(OBS.x, OBS.y, drawObservatory, 300);
  for (const b of BERRIES) add(b.x, b.y, () => drawBerry(b));
  for (const o of OBJS) if (!o.hidden) add(o.x, o.y, () => drawObj(o), 400);
  for (const l of LAMPS) add(l.x, l.y, () => drawLamp(l));
  for (const car of cars) add(car.x, car.y, () => drawCar(car));
  for (const s of snowmen) add(s.x, s.y, () => drawSnowman(s));
  for (const [x, y] of [[6750, 3650], [7250, 3780], [7000, 3540]]) add(x, y, () => drawFort(x, y));
  add(8700, 1040, drawHangar, 2000);
  if (!plane.air) add(plane.x, plane.y, () => drawPlane(plane));
  for (const R of REGS) add(PLACES[R].screen[0], PLACES[R].screen[1], () => drawScreen(R), 300);
  for (const V of VOTES) { add(V.booth.x, V.booth.y + 12, () => drawVote(V)); add(V.box.x, V.box.y, () => drawBallotBox(V)); }
  for (const B of BOOTHS) add(B.x, B.y, () => drawBooth(B));
  for (const P of PIERS) add(P.x, P.y, () => drawPier(P), 300); add(boat.x, boat.y, drawBoat, 300);
  for (const f of EXTRA_DRAW) f(add);
  const pf = ev.prep ? ev.prep.n / ev.prep.need : 1, pty = ev.prep ? ev.prep.type : ev.type;
  if (pty === 'movie') for (const s of SEATS.slice(0, Math.round(SEATS.length * pf))) add(s.x, s.y + 6, () => drawCinemaChair(s));
  if (pty === 'fest') add(FEST.x, FEST.y - 4, () => drawMaslenitsa(pf), 500);
  else if (pty === 'newyear' || pty === 'fair') add(FEST.x, FEST.y, () => drawNewYearTree(pf), 300);
  if (ev.type && ev.type !== 'birthday' && BUNT[ev.type]) add(FEST.x, FEST.y - 330, drawBunting, 700);
  if (CONFETTI.length) add(FEST.x, FEST.y + 2000, drawConfetti, 3000);
  if (ev.type === 'fair' && ev.fair) for (const st of ev.fair.stalls) add(st.x, st.y, () => drawFairStall(st), 300);
  if (!pty || evRegion() !== 'N' || (ev.prep && ev.prep.region !== 'N')) add(PLACES.N.fest[0], PLACES.N.fest[1], drawBigSnowman);
  if (ev.prep) add(SUPPLY.x, SUPPLY.y, drawCrate);
  for (const s of SHOPS) add(s.x, s.y, () => drawShop(s), 400);
  for (const b of HOTELS) add(b.x, b.y, () => drawHotel(b), 400);
  for (const h of HALLS) add(h.x, h.y - 40, () => drawHall(h), 460);
  add(STN_N.x, STN_N.y, () => drawStation(STN_N), 450); add(STN_S.x, STN_S.y, () => drawStation(STN_S), 450);
  add(TRAIN.x, TRAIN.y, drawTrain, 600);
  if (!JET.air) add(JET.x, JET.y, drawJet, 350);
  add(17750, 1040, drawSAirport, 500);
  for (const L of LOGHOUSES) add(L.x, L.y, () => drawLogHouse(L), 300);
  for (const k in LOGPILES) { const P = LOGPILES[k]; add(P.x, P.y, () => drawLogPile(P)); }
  for (const p of POLES) add(p.x, p.y, () => drawPole(p), 450);
  for (const b of BEDS) add(b.x, b.y, () => drawBed(b));
  for (const m of MUSH) if (m.on) add(m.x, m.y, () => drawMush(m));
  for (const m of SHELLS) if (m.on) add(m.x, m.y, () => drawShell(m));
  for (const p of PALMS) add(p.x, p.y, () => drawPalm(p), 300);
  for (const s of SUNBEDS) add(s.x, s.y - 1, () => drawSunbed(s), 200);
  add(KIOSK.x, KIOSK.y, drawKiosk); add(FOUNTAIN.x, FOUNTAIN.y, drawFountain);
  for (const s of castles) add(s.x, s.y, () => drawCastle(s));
  for (const K of COURTS) add(K.x, K.y, () => drawNet(K), 400);
  for (const tb of CHESS) add(tb.x, tb.y, () => drawChess(tb));
  for (const t of TORCHES) add(t.x, t.y, () => drawTorch(t));
  add(STAD.x, STAD.y - STAD.ry - 110, drawBleachers, 500); add(STAD.x - STAD.rx, STAD.y, () => drawGoal(-1)); add(STAD.x + STAD.rx, STAD.y, () => drawGoal(1));
  add(STAD.ball.x, STAD.ball.y, () => drawFootball(STAD));
  add(STAD_S.x - STAD_S.rx, STAD_S.y, () => drawGoal(-1, STAD_S)); add(STAD_S.x + STAD_S.rx, STAD_S.y, () => drawGoal(1, STAD_S)); add(STAD_S.ball.x, STAD_S.ball.y, () => drawFootball(STAD_S));
  for (const sd of [0, 1]) { const [hx] = hoopPos(BASK, sd); add(hx, BASK.y, () => drawHoop(sd), 300); }
  if (ev.cont && ev.cont.phase === 'done') add(ev.cont.pod[0], ev.cont.pod[1] + 8, () => drawPodium(ev.cont.pod[0], ev.cont.pod[1] + 8));
  if (ev.type === 'carnival') { const [lx, dp] = paradeLead(); add(lx + dp * 260, 2510, () => drawFloat(lx + dp * 260, 2510, dp), 600); }
  if (ev.type === 'sports' && ev.race && ev.race.phase === 'done') add(STAD.x, STAD.y + 8, drawPodium);
  if (ev.type === 'birthday') { const h = ev.who.home; add(h.x, h.y + 95, drawBirthday, 500); }
  const air = [];
  for (const c of chars) { if (c.hidden || c.inside) continue; if (c.pose === 'para') air.push(c); else add(c.x, c.y, () => drawChar(c)); }
  objs.sort((a, b) => a.y - b.y);
  for (const o of objs) o.f();
  drawEventDecor(v); drawPuffs(v);
  for (const b of snowballs) { const x = lerp(b.x0, b.x1, b.t), y = lerp(b.y0, b.y1, b.t) - Math.sin(b.t * Math.PI) * 80; el(x, y, 6, 6, '#fff', '#9cc3de', 1.5); }
  for (const K of COURTS) drawVBall(K);
  drawBBall();
  if (ev.type === 'carnival') { const [lx] = paradeLead(); for (let i = 0; i < 70; i++) { const x = lx - 900 + ((i * 97 + T * 60) % 1500), y = 2150 + ((i * 53 + T * (40 + i % 5 * 12)) % 520); ctx.save(); ctx.translate(x, y); ctx.rotate(T * 3 + i); ctx.fillStyle = SCARF[i % 10]; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); } }
  if (plane.air) drawPlane(plane);
  if (JET.air) drawJet();
  if (dropPlane.on) drawPlane(dropPlane);
  for (const c of air) drawChar(c);

  // tint & darkness
  const t = SUN.t, VR = [v.x0, v.y0, v.x1 - v.x0, v.y1 - v.y0];
  if (t.name === 'morning') { ctx.fillStyle = `rgba(255,170,140,${.16 * (1 - t.f)})`; ctx.fillRect(...VR); }
  if (t.name === 'evening') { ctx.fillStyle = `rgba(255,140,60,${.18 * Math.sin(t.f * Math.PI)})`; ctx.fillRect(...VR); }
  drawGrade(v);
  const WV = wxView(), dark = SUN.dark * .75 + WV.cloud * .18;
  if (dark > 0) { ctx.fillStyle = `rgba(25,35,95,${dark})`; ctx.fillRect(...VR); }
  // lights
  if (SUN.dark > .12 || WV.cloud > .5) {
    const a = Math.max(SUN.dark, WV.cloud * .5);
    ctx.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, col) => { if (!vis(x, y, r)) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const l of LAMPS) if (POLES[l.pole].state === 'ok') glow(l.x + 16, l.y - 96, 130, `rgba(255,220,140,${.55 * a})`);
    for (const t of TORCHES) if (POLES[t.pole].state === 'ok') glow(t.x, t.y - 100, 120, `rgba(255,190,110,${.55 * a})`);
    for (const h of houses) if ((h.owner.inside === h && !h.owner.sleeping || (h.guest && h.guest.inside === h)) && powerOk(h.x)) glow(h.x + h.win.x + h.win.w / 2, h.y + h.win.y + h.win.h / 2, 90, `rgba(255,210,120,${.6 * a})`);
    for (const b of [...HOTELS, ...LOGHOUSES]) for (const r of b.rooms) if (r.who && r.who.inside === b && !r.who.sleeping && powerOk(b.x)) glow(b.x + r.rx, b.y + r.ry - 30, 80, `rgba(255,210,120,${.55 * a})`);
    for (const s of SHOPS) if (powerOk(s.x) && !isNight()) glow(s.x - 40, s.y - 90, 170, `rgba(255,220,140,${.3 * a})`);
    for (const st of [STN_N, STN_S, STN_M]) glow(st.x, st.y - 70, 220, `rgba(255,220,140,${.3 * a})`);
    for (const R in CAMPFIRES) if (fireLit(R)) { const P = CAMPFIRES[R]; glow(P.x, P.y - 40, 460, `rgba(255,170,80,${.7 * a + .15})`); }
    glow(OBS.x, OBS.y - 60, 160, `rgba(180,200,255,${.4 * a})`);
    glow(TRAIN.x, TRAIN.y - 50, 300, `rgba(255,220,140,${.25 * a})`);
    for (const B of SCHOOLS) glow(B.x - 30, B.y - 110, 200, `rgba(255,220,140,${.35 * a})`); for (const B of OFFICES) glow(B.x, B.y - 200, 220, `rgba(255,220,140,${.3 * a})`); for (const CAFE of CAFES) glow(CAFE.x, CAFE.y - 90, 260, `rgba(255,200,120,${.45 * a})`);
    if (ev.type === 'newyear') glow(FEST.x, FEST.y - 200, 380, `rgba(255,230,160,${.5 * a})`);
    if (ev.type === 'fair' && ev.fair) { glow(FEST.x, FEST.y - 200, 380, `rgba(255,230,160,${.45 * a})`); for (const st of ev.fair.stalls) glow(st.x, st.y - 130, 170, `rgba(255,210,140,${.4 * a})`); }
    if (ev.type === 'movie') glow(SCREEN.x, SCREEN.y - 140, 340, `rgba(180,220,255,${.4 * a})`);
    for (const g of igloos) if (g.state === 'built') glow(g.x + 46, g.y - 10, 70, `rgba(255,210,120,${.4 * a})`);
    drawFireflies(v, a);
    ctx.globalCompositeOperation = 'source-over';
  }
  // fireworks
  if (fireworks.length) {
    ctx.globalCompositeOperation = 'lighter';
    for (const f of fireworks) {
      if (!f.sparks) { el(f.x, f.y, 4, 8, '#fff7c0', null); continue; }
      const al = Math.round(Math.max(0, 1 - f.t / 2.2) * 255).toString(16).padStart(2, '0');
      for (const s of f.sparks) { const x = f.x + Math.cos(s.a) * s.v * f.t, y = f.y + Math.sin(s.a) * s.v * f.t + 60 * f.t * f.t; el(x, y, 4, 4, f.col + al, null); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  // progress bars & labels
  const fs = clamp(13 / cam.s, 11, 40);
  const bar = (x, y, frac, label, col = '#6bcb77') => {
    if (!vis(x, y + 100)) return;
    const w = Math.max(130, fs * 9), hh = fs * 1.1;
    ctx.font = `800 ${fs}px Nunito, sans-serif`; const lw = Math.max(w, ctx.measureText(label).width + fs);
    rr(x - lw / 2, y - hh * 2.4, lw, hh * 2.6, hh * .6, 'rgba(255,255,255,.92)', INK, 2);
    text(label, x, y - hh * 1.65, fs, INK, 800);
    rr(x - w / 2 + 6, y - hh * .8, w - 12, hh * .7, hh * .35, '#e3ecf4', null); rr(x - w / 2 + 6, y - hh * .8, (w - 12) * clamp(frac, 0, 1), hh * .7, hh * .35, col, null);
  };
  for (const g of igloos) if (g.state === 'site' && (g.blocks > 0 || g.spots.some(Boolean))) bar(g.x, g.y - 110, g.blocks / IG_N, `Снежный дом: ${g.blocks}/${IG_N} блоков`, '#4d96ff');
  for (const h of huts) if (h.state === 'site') bar(h.x, h.y - 150, (h.sticks + h.branches) / (HUT_N + HUT_B), h.sticks < HUT_N ? `Шалаш: палки ${h.sticks}/${HUT_N}` : `Шалаш: ветки ${h.branches}/${HUT_B}`, '#6bcb77');
  for (const f of FIX) {
    const K = FIXK[f.kind], by = f.y - K.badge;
    if (f.state === 'fixing') bar(f.x, by + 20, (f.stage + f.prog) / K.stages.length, `${f.who ? f.who.name : ''}: ${K.stages[f.stage].t}`, '#ffb347');
    else if (f.state === 'broken' && vis(f.x, f.y)) { const s = 1 + Math.sin(T * 5) * .08; ctx.save(); ctx.translate(f.x, by); ctx.scale(s, s); rr(-fs * 4.2, -fs, fs * 8.4, fs * 2, fs, '#ff6b6b', INK, 2); text(`${K.icon} Сломалось!`, 0, 0, fs, '#fff'); ctx.restore(); }
  }
  for (const L of LOGHOUSES) if (L.state === 'site' && (L.logs > 0 || L.spots.some(Boolean))) bar(L.x, L.y - 260, (L.logs + L.boards) / (LOG_N + BOARD_N), L.logs < LOG_N ? `Деревянный дом: брёвна ${L.logs}/${LOG_N}` : `Деревянный дом: крыша ${L.boards}/${BOARD_N}`, '#c98a5a');
  if (ev.prep) bar(FEST.x, FEST.y - 440, ev.prep.n / ev.prep.need, `Готовим праздник «${EVENTS[ev.prep.type].ru}»: ${ev.prep.n}/${ev.prep.need}`, '#ff8fab');
  for (const s of castles) if (s.builder && s.stage < 3) bar(s.x, s.y - 110, s.stage / 3, 'Замок из песка', '#e8c97a');
  if (ev.type === 'sports' && ev.race && vis(STAD.x, STAD.y)) { const R = ev.race, msg = R.phase === 'gather' ? `🏅 Бегуны собираются: ${R.racers.length}` : R.phase === 'count' ? ['На старт!', 'Внимание!', 'Марш!'][Math.min(2, R.ck)] : R.phase === 'run' ? `🏃 Бегут! Финишировали: ${R.finish.length}` : '🏆 Награждение!'; ctx.font = `900 ${fs * 1.4}px Nunito`; const w = ctx.measureText(msg).width + fs * 2; rr(STAD.x - w / 2, STAD.y - STAD.ry - 300, w, fs * 2.4, fs, '#fff7e6', '#ff8a65', 3); text(msg, STAD.x, STAD.y - STAD.ry - 300 + fs * 1.2, fs * 1.4, '#ff6b3b'); }
  for (const s of snowmen) if (s.builder && s.stage < 3) bar(s.x, s.y - 110, s.stage / 3, 'Снеговик', '#9cc3de');
  for (const c of chars) {
    const s = c.inside ? .5 : 1;
    let top = c.y - c.spec.h * s * (c.inside ? 1 : CHAR_K) - 12;
    if (c.hidden) top = c.y - 80;
    if (!vis(c.x, c.y)) continue;
    if ((cam.s > .55 || c === selObj()) && !c.inside && !c.hidden) {
      ctx.font = `800 ${fs}px Nunito, sans-serif`; const w = ctx.measureText(c.name).width + fs * .9;
      rr(c.x - w / 2, top - fs * .7, w, fs * 1.4, fs * .7, c === selObj() ? '#ffe9df' : 'rgba(255,255,255,.85)', c.scarf, 2);
      text(c.name, c.x, top, fs, INK, 800); top -= fs * 1.1;
    }
    if (c.bubble && !c.inBooth && (cam.s > .3 || c === selObj())) {
      const bf = fs * 1.1; ctx.font = `800 ${bf}px Nunito, sans-serif`;
      const w = ctx.measureText(c.bubble).width + bf * 1.2, h = bf * 1.7, by = top - h - 8;
      ctx.beginPath(); ctx.moveTo(c.x - 6, by + h - 1); ctx.lineTo(c.x, by + h + 9); ctx.lineTo(c.x + 7, by + h - 1);
      ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
      rr(c.x - w / 2, by, w, h, h / 2, '#fff', INK, 2); ctx.fillStyle = '#fff'; ctx.fillRect(c.x - 5, by + h - 3, 11, 4);
      text(c.bubble, c.x, by + h / 2 + 1, bf, INK, 800);
    }
  }
  drawHover();
  if (follow && follow.kind === 'bld' && !follow.o.small) { const bb = BBOX(follow.o); ctx.setLineDash([12, 8]); rr(bb.x0, bb.y0, bb.x1 - bb.x0, bb.y1 - bb.y0, 18, null, '#ff8a65', 4); ctx.setLineDash([]); }

  // weather (screen space)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const nSnow = Math.floor(Math.min(flakes.length, WV.snow * 110)), slant = WIND * 140;
  ctx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < nSnow; i++) {
    const f = flakes[i]; f.y += f.v * 34 * DT / VH * (1 + WV.snow * .3); f.x += (slant * f.v + Math.sin(T + f.ph) * 10) * DT / VW;
    if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } f.x = (f.x % 1 + 1) % 1;
    ctx.beginPath(); ctx.arc(f.x * VW, f.y * VH, f.r, 0, Math.PI * 2); ctx.fill();
  }
  const nRain = Math.floor(Math.min(drops.length, WV.rain * 110));
  if (nRain) {
    ctx.strokeStyle = 'rgba(180,210,255,.75)'; ctx.lineWidth = 1.6; ctx.beginPath();
    for (let i = 0; i < nRain; i++) {
      const d = drops[i]; d.y += d.v * 900 * DT / VH; d.x += slant * 2 * DT / VW;
      if (d.y > 1.02) { d.y = -.03; d.x = Math.random(); } d.x = (d.x % 1 + 1) % 1;
      const x = d.x * VW, y = d.y * VH; ctx.moveTo(x, y); ctx.lineTo(x + WIND * 6, y + d.l);
    }
    ctx.stroke();
  }
  drawStoryOverlay();
  if (WV.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${WV.flash * .55})`; ctx.fillRect(0, 0, VW, VH); }
  if (cinemaView) drawCinemaView();
}
function drawCinemaView() {
  ctx.fillStyle = 'rgba(10,14,30,.88)'; ctx.fillRect(0, 0, VW, VH);
  const w = Math.min(VW * .96, (VH - 96) / .54), h = w * .54, x = (VW - w) / 2, y = (VH - h) / 2 + 8;
  rr(x - 10, y - 10, w + 20, h + 20, 14, '#2d3550', '#ffd93d', 4);
  if (ev.type === 'movie' && ev.time > FILM_START) { ctx.save(); ctx.translate(x, y); drawFilm(w, h, ev.time - FILM_START); ctx.restore(); }
  else { rr(x, y, w, h, 8, '#1d2a5c', null); text(ev.type === 'movie' ? (ev.mfilm && ev.mfilm.ai ? '✨ ИИ придумал новый мультик!' : 'Скоро начнётся…') : 'Сейчас кино не идёт. Нажми на экран кинотеатра → «Включить кино»', VW / 2, VH / 2 - 10, 26, '#fff'); if (ev.type === 'movie') text(String(Math.max(1, Math.ceil(FILM_START - ev.time))), VW / 2, VH / 2 + 50, 48, '#ffd93d'); }
  text(ev.type === 'movie' ? `🍿 Кино на площади · Зрителей: ${SEATS.filter(s => s.who).length}` : '🍿 Кино на площади', VW / 2, y - 22, 20, '#ffd93d');
}

