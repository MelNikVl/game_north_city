// =====================================================================
// postcards: when an animal does something nice (catches a fish, builds an
// igloo, wins a race…), a little polaroid with that moment pops up next to it,
// then flies into the 📸 album. Drawn with the game's own art: the same animal,
// its scarf, a prop, and a bit of its town around it.
// One card per animal and kind of moment a day; a pop-up at most every 25 s,
// and only in the town on screen (the album keeps the rest).
// =====================================================================
const PC_KINDS = {
  fish:    { ic: '🐟', text: '{0}: вот это улов!', prop: 'fish', pose: 'wave', deco: 'water' },
  cones:   { ic: '🌰', text: '{0}: полная корзинка шишек!', prop: 'basket', pose: 'wave', deco: 'pines' },
  coconut: { ic: '🥥', text: '{0}: ура, кокос!', prop: 'cup', pose: 'wave', deco: 'palm' },
  igloo:   { ic: '🧊', text: '{0}: новое иглу готово!', pose: 'wave', deco: 'igloo' },
  snowman: { ic: '⛄', text: '{0} и новый снеговик!', pose: 'wave', deco: 'snowman' },
  castle:  { ic: '🏰', text: '{0}: замок из песка готов!', pose: 'wave', deco: 'castle' },
  paint:   { ic: '🎨', text: '{0}: домик как новый!', prop: 'brush', pose: 'wave', deco: 'house' },
  summit:  { ic: '🏔️', text: '{0} на вершине!', pose: 'wave', deco: 'peak' },
  decor:   { ic: '🎄', text: '{0}: ёлочка нарядная!', pose: 'wave', deco: 'xmas' },
  bridge:  { ic: '🌉', text: 'Мост готов! Спасибо, {0}!', hat: 'hardhat', pose: 'wave', deco: 'bridge' },
  win:     { ic: '🏆', text: '{0} — победитель!', prop: 'medal', pose: 'dance', deco: 'podium' },
  fix:     { ic: '🔧', text: '{0}: всё работает!', prop: 'wrench', pose: 'wave', deco: 'sparkle' },
  bday:    { ic: '🎂', text: 'С днём рождения, {0}!', hat: 'party', pose: 'dance', deco: 'cake' },
  hut:     { ic: '🛖', text: '{0}: шалаш готов!', pose: 'wave', deco: 'hut' },
  circle:  { ic: '📖', text: '{0} рассказывает историю', prop: 'book', pose: 'wave', deco: 'sparkle' },
  lesson:  { ic: '🎨', text: '{0} ведёт урок рисования', prop: 'pointer', pose: 'wave', deco: 'sparkle' },
  game:    { ic: '🎲', text: '{0}: вот это игра!', pose: 'dance', deco: 'sparkle' },
  invent:  { ic: '🧱', text: '{0}: новое изобретение!', prop: 'block', pose: 'dance', deco: 'sparkle' },
  gift:    { ic: '🎁', text: '{0}: поделка своими руками!', prop: 'gift', pose: 'wave', deco: 'sparkle' },
  treehouse: { ic: '🌳', text: '{0}: домик на дереве!', prop: 'hammer', pose: 'wave', deco: 'pines' },
  thanks:  { ic: '💛', text: '{0}: спасибо за помощь!', pose: 'wave', deco: 'sparkle' },
};
const ALBUM = { cards: [], fresh: 0, nextT: 0, seen: new Set(), per: {} };
const PC_CAP = { fish: 2, fix: 3 };   // cards a day per town for frequent moments (others: 4)
// called by the game when a moment happens
function postcard(c, kind) {
  try {
    const K = PC_KINDS[kind]; if (!c || !K || !started) return;
    const R = rg(c), key = `${gameDay()}:${kind}:${c.name}`, kk = `${gameDay()}:${kind}:${R}`;
    if (ALBUM.seen.has(key) || (ALBUM.per[kk] || 0) >= (PC_CAP[kind] || 4)) return;   // the album should not fill up with fish
    ALBUM.seen.add(key); ALBUM.per[kk] = (ALBUM.per[kk] || 0) + 1;
    const cnv = drawPostcard(c, kind, R);
    const card = { kind, c, R, day: gameDay(), img: cnv.toDataURL('image/jpeg', .85) };
    ALBUM.cards.unshift(card); if (ALBUM.cards.length > 40) ALBUM.cards.pop();
    ALBUM.fresh++; albumBadge(); if (albumEl.style.display === 'block') albumFill();
    if (R === viewRegion() && T >= ALBUM.nextT && !cinemaView && !c.hidden) { ALBUM.nextT = T + 25; popCard(card, cnv); }
  } catch (e) { reportErr(e); }
}
// ---------- drawing a card (the game's own drawing helpers, onto a small canvas) ----------
const PCW = 360, PCH = 410, PH = 280;   // card and photo size (2× for sharpness)
function drawPostcard(c, kind, R) {
  const K = PC_KINDS[kind], cnv = document.createElement('canvas'); cnv.width = PCW; cnv.height = PCH;
  const keep = ctx; ctx = cnv.getContext('2d');
  try {
    rr(0, 0, PCW, PCH, 18, '#fffdf7', null);
    ctx.save(); ctx.translate(16, 16); ctx.beginPath(); ctx.rect(0, 0, PCW - 32, PH); ctx.clip();
    pcScene(R, PCW - 32, PH, K.deco);
    const who = Object.assign(Object.create(Object.getPrototypeOf(c)), c, { pose: K.pose, prop: K.prop || null, hat: K.hat || c.hat || null, ordered: false, grade: null, climb: 0,
      diving: false, inside: null, hidden: false, sleeping: false, dir: 1, anim: 0, medal: kind === 'win' ? 1 : c.medal });
    const s = Math.min(1.5, 185 / (c.spec.h * CHAR_K)) * .999;
    drawChar(who, 108, PH - 30, s);
    ctx.restore();
    rr(16, 16, PCW - 32, PH, 4, null, 'rgba(60,60,80,.25)', 2);
    text(K.ic, PCW - 46, PH - 10, 34);
    const line = K.text.replace('{0}', c.name);
    ctx.font = '900 25px Nunito, sans-serif';
    const words = I18N.tr ? I18N.tr(line) : line;
    pcText(words, PCW / 2, PH + 52, PCW - 40);
    text(`${REG[R].ic} ${REG[R].short} · ${tod(R).hour < 10 ? '0' : ''}${Math.floor(tod(R).hour)}:${String(Math.floor(tod(R).hour % 1 * 6) * 10).padStart(2, '0')}`, PCW / 2, PCH - 24, 17, '#8a93a6', 700);
  } finally { ctx = keep; }
  return cnv;
}
// the caption on one or two lines
function pcText(t, x, y, maxW) {
  ctx.font = '900 25px Nunito, sans-serif';
  if (ctx.measureText(t).width <= maxW) return text(t, x, y, 25, INK, 900);
  const w = t.split(' '); let a = '';
  for (let i = 0; i < w.length; i++) { const nx = a ? a + ' ' + w[i] : w[i]; if (ctx.measureText(nx).width > maxW && a) { text(a, x, y - 15, 23, INK, 900); return text(w.slice(i).join(' '), x, y + 15, 23, INK, 900); } a = nx; }
  text(a, x, y, 22, INK, 900);
}
// a bit of the town behind the animal
function pcScene(R, w, h, deco) {
  const g0 = h - 70, night = tod(R).name === 'night';
  if (night) { fSky(w, h, '#1d2a5c', '#4a4f8a'); fStars(w, g0, 26); el(w - 54, 44, 20, 20, '#fffbe6', null); el(w - 44, 38, 18, 18, '#1d2a5c', null);
    fGround(w, h, g0, R === 'N' ? '#c9d6ee' : R === 'S' ? '#b9a98a' : '#5f8f6a'); }
  else if (R === 'N') { fSky(w, h, '#8ecdf0', '#e3f4fc'); fGround(w, h, g0, '#f5fbff'); for (let i = 0; i < 18; i++) el((i * 61) % w, (i * 37) % g0, 2.5, 2.5, '#fff', null); }
  else if (R === 'S') { fSky(w, h, '#7fd3ff', '#fff3c4'); el(w - 50, 46, 24, 24, '#ffd93d', null); fSea(w, h, g0 - 18, '#5fd0ea'); fGround(w, h, g0, '#f1e0b0'); }
  else { fSky(w, h, '#8ecdf0', '#dff3fc'); poly([[-20, g0], [70, g0 - 120], [150, g0]], '#9aa8c0', null); poly([[50, g0 - 92], [70, g0 - 120], [92, g0 - 90]], '#fff', null); poly([[120, g0], [230, g0 - 150], [340, g0]], '#8f9cb3', null); poly([[205, g0 - 118], [230, g0 - 150], [258, g0 - 116]], '#fff', null); fGround(w, h, g0, '#8fd16b'); }
  const X = w - 92, Y = g0 + 40;
  switch (deco) {
    case 'water': if (R === 'N') { el(X, Y, 60, 18, '#5fb4e6', '#fff', 4); el(X - 10, Y - 4, 16, 4, 'rgba(255,255,255,.7)', null); } else { for (let k = 0; k < 3; k++) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X - 40 + k * 40, g0 - 22, 10, Math.PI, 0); ctx.stroke(); } } break;
    case 'pines': for (const [dx, sc] of [[-40, .9], [30, 1.15]]) drawTree({ x: X + dx, y: Y, s: sc, ph: dx }); break;
    case 'palm': ctx.save(); ctx.translate(X, Y); drawPalmShape(1, 0); ctx.restore(); break;
    case 'igloo': ctx.save(); ctx.translate(X, Y); ctx.beginPath(); ctx.arc(0, 0, 62, Math.PI, 0); ctx.closePath(); ctx.fillStyle = '#f3faff'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
      for (const yy of [-20, -40]) line(-58 + (yy === -40 ? 14 : 0), yy, 58 - (yy === -40 ? 14 : 0), yy, '#b9d4ea', 2); ctx.beginPath(); ctx.arc(0, 0, 20, Math.PI, 0); ctx.fillStyle = '#4a6f94'; ctx.fill(); ctx.restore(); break;
    case 'snowman': fSnowman(X, Y, 1); break;
    case 'castle': ctx.save(); ctx.translate(X, Y); rr(-50, -50, 100, 50, 4, '#e8c97a', INK, 2); for (const xx of [-50, -10, 30]) rr(xx, -80, 20, 30, 3, '#e8c97a', INK, 2); line(0, -80, 0, -110, INK, 2); poly([[0, -110], [24, -102], [0, -94]], '#ff6b6b', INK, 1.5); ctx.restore(); break;
    case 'house': ctx.save(); ctx.translate(X, Y); rr(-55, -70, 110, 70, 6, '#ffe0b3', INK, 2.5); poly([[-66, -68], [0, -118], [66, -68]], c0(), INK, 2.5); rr(-12, -40, 24, 40, 4, '#8a5a3c', INK, 2); ctx.restore(); break;
    case 'peak': poly([[w - 190, g0 + 10], [w - 80, g0 - 170], [w + 20, g0 + 10]], '#8f9cb3', INK, 2); poly([[w - 108, g0 - 132], [w - 80, g0 - 170], [w - 52, g0 - 130]], '#fff', null); line(w - 80, g0 - 170, w - 80, g0 - 214, INK, 3); poly([[w - 80, g0 - 214], [w - 48, g0 - 204], [w - 80, g0 - 194]], '#ff6b6b', INK, 1.5); break;
    case 'xmas': drawTree({ x: X, y: Y, s: 1.2, ph: 0, decor: { day: 0, n: 9 } }); break;
    case 'bridge': ctx.save(); ctx.translate(X - 10, Y - 10); rr(-110, -16, 220, 32, 5, '#c08a58', INK, 2); for (let x = -100; x <= 100; x += 40) rr(x - 4, -40, 8, 26, 2, '#a8683c', INK, 1.2); rr(-114, -44, 228, 8, 3, '#a8683c', INK, 1.5); ctx.restore(); break;
    case 'podium': ctx.save(); ctx.translate(X, Y); rr(-30, -60, 60, 60, 4, '#ffd93d', INK, 2); text('1', 0, -32, 30, INK); rr(-80, -34, 50, 34, 4, '#cfd8e3', INK, 2); rr(30, -24, 50, 24, 4, '#e8a87c', INK, 2); ctx.restore(); break;
    case 'sparkle': for (let k = 0; k < 6; k++) star5(X - 60 + (k * 47) % 120, g0 - 120 + (k * 31) % 100, 8 + (k % 3) * 3, '#ffd93d'); break;
    case 'cake': ctx.save(); ctx.translate(X, Y); rr(-46, -50, 92, 50, 8, '#ff8fab', INK, 2.5); rr(-46, -50, 92, 14, 6, '#fff', INK, 2); for (const xx of [-20, 0, 20]) { rr(xx - 3, -74, 6, 24, 2, '#4d96ff', INK, 1.2); el(xx, -80, 4, 7, '#ffd93d', null); } ctx.restore();
      for (let k = 0; k < 3; k++) { const bx = 40 + k * 46, by = 60 + (k % 2) * 26; line(bx, by + 30, bx + 4, by + 80, INK, 1.5); el(bx, by, 18, 22, ['#ff6b6b', '#ffd93d', '#6bcb77'][k], INK, 2); } break;
    case 'hut': ctx.save(); ctx.translate(X, Y); poly([[-60, 0], [0, -100], [60, 0]], '#8a5a3c', INK, 2.5); poly([[-18, 0], [0, -40], [18, 0]], '#4a3020', null); ctx.restore(); break;
  }
  function c0() { return ['#ff6b6b', '#4d96ff', '#6bcb77', '#b983ff', '#ffb347'][Math.floor(Math.random() * 5)]; }
}
// ---------- on screen: the card pops up next to the animal, then flies into the album ----------
const albumBtn = document.getElementById('bAlbum'), albumEl = document.getElementById('albumBox');
function albumBadge() { const b = albumBtn.querySelector('.badge'); b.textContent = ALBUM.fresh > 9 ? '9+' : ALBUM.fresh; b.style.display = ALBUM.fresh ? 'block' : 'none'; }
function popCard(card, cnv) {
  const el2 = document.createElement('div'); el2.className = 'pc'; cnv.className = 'pcimg'; el2.appendChild(cnv); document.body.appendChild(el2);
  el2.onclick = () => { openAlbum(); el2.remove(); };
  const c = card.c, t0 = performance.now();
  const place = () => {
    if (!el2.isConnected || el2.classList.contains('fly')) return;
    const x = (c.x - cam.x) * cam.s, y = (c.y - c.spec.h * CHAR_K - cam.y) * cam.s;
    el2.style.left = clamp(x + 30, 10, innerWidth - 200) + 'px'; el2.style.top = clamp(y - 230, 70, innerHeight - 240) + 'px';
    if (performance.now() - t0 < 6000) requestAnimationFrame(place); else fly();
  };
  const fly = () => {
    const r = albumBtn.getBoundingClientRect(); el2.classList.add('fly');
    el2.style.left = r.left + 'px'; el2.style.top = r.top + 'px';
    setTimeout(() => { el2.remove(); albumBtn.classList.add('bump'); setTimeout(() => albumBtn.classList.remove('bump'), 400); }, 700);
  };
  requestAnimationFrame(place);
}
// ---------- the album ----------
function albumFill() {
  const g = albumEl.querySelector('.cards'); g.innerHTML = '';
  if (!ALBUM.cards.length) { g.innerHTML = '<div class="empty">Пока пусто. Когда кто-нибудь поймает рыбку или построит иглу — здесь появится открытка!</div>'; return; }
  for (const card of ALBUM.cards) {
    const d = document.createElement('div'); d.className = 'acard'; d.title = `День ${card.day}`;
    const im = new Image(); im.src = card.img; d.appendChild(im);
    d.onclick = () => { albumEl.style.display = 'none'; if (!card.c.hidden) { if (cam.s < .7) cam.s = .7; centerOn(card.c.x, card.c.y - 100); openRing({ kind: 'char', o: card.c }); } };
    g.appendChild(d);
  }
}
function openAlbum() { ALBUM.fresh = 0; albumBadge(); albumFill(); albumEl.style.display = 'block'; }
albumBtn.onclick = () => { if (albumEl.style.display === 'block') albumEl.style.display = 'none'; else openAlbum(); };
albumEl.querySelector('.x').onclick = () => { albumEl.style.display = 'none'; };
