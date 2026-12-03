// =====================================================================
// the click menu: click (or right-click) an animal or a thing in town, and
// icons pop up around it with what can be done. Step by step, like a funnel:
//   thing → what to do → who does it.
// The ring follows a walking animal, and the animal waits while you choose.
// =====================================================================
// small things become clickable too: palms, fir trees, sunbeds
for (const p of PALMS) addB({ x: p.x + 10, y: p.y + 10, w: 130, h: 240, small: true, obj: p, name: '🌴 Пальма', hide: () => p.g != null && p.g < 1,
  info: () => p.who ? `Тут ${p.who.name}` : 'Можно потрясти — вдруг упадёт кокос!',
  acts: () => [['🥥', 'Потрясти пальму', ACT.shake, p], ['🌳', 'Отдохнуть в тени', ACT.shade, p]] });
for (const t of TREES) {
  const R = regionOf(t.x); if (R === 'S') continue;
  addB({ x: t.x, y: t.y + 10, w: 110 * t.s, h: 170 * t.s, small: true, obj: t, name: R === 'N' ? '🌲 Ёлочка' : '🌳 Дерево', hide: () => t.g != null && t.g < 1,
    info: () => t.who ? `Тут ${t.who.name}` : R === 'N' ? (t.decor ? 'Наряженная ёлочка!' : 'Её можно нарядить игрушками') : 'Под ним тенёк, а вокруг — шишки',
    acts: () => R === 'N' ? [['🎄', 'Нарядить ёлку', ACT.decor, t]] : [['🌰', 'Собрать шишки', ACT.cones, t], ['🌳', 'Отдохнуть в тени', ACT.shade, t]] });
}
for (const s of SUNBEDS) addB({ x: s.x, y: s.y + 20, w: 150, h: 90, small: true, obj: s, name: '🏖️ Лежак', info: () => s.who ? `Отдыхает ${s.who.name}` : 'Свободен',
  acts: () => [['😎', 'Позагорать', ACT.sunbathe, s], ['📖', 'Почитать книжку', ACT.read, s], ['💤', 'Вздремнуть', ACT.nap, s]] });

// what a building button does (shared with the card)
function bldAction(f, ic, label, a, tg) {
  if (typeof a === 'function') return a();
  if (a === 'cinema') return watchMovie(f.o.R || viewRegion());
  if (a === 'endmovie') { if (ev.type === 'movie') endEvent(); return; }
  if (typeof a === 'string' && EVENTS[a.split(':')[0]]) { const [e, R] = a.split(':'); startEvent(e, null, R); return; }
  if (a === 'bday') return startEvent('birthday', tg);
  if (a === 'project') { projectStart(tg); return select(f); }
  if (a === 'callhome') { giveOrder(tg, ACT.home); return focusOn({ kind: 'char', o: tg }); }
  setMode({ type: 'assign', act: a, tg, text: `${ic} ${label}` });
}
// who could go: idle ones first, then the nearest
function helperList(act, tg, R, n = 8) {
  return chars.filter(c => !c.hidden && !c.trip && !c.sleeping && rg(c) === R && !(act.region && typeof act.region === 'string' && act.region !== R))
    .map(c => [c, isFree(c) && canInterrupt(c) ? 0 : 1, dist(c.x, c.y, tg && tg.x != null ? tg.x : c.x, tg && tg.y != null ? tg.y : c.y)])
    .sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, n);
}
// the cinema: one button — if no film is on, it starts one and you watch it
function watchMovie(R) {
  if (!(ev.type === 'movie' && evRegion() === R)) {
    if (ev.type && ev.type !== 'movie') { news(`Сейчас идёт праздник: ${EVENTS[ev.type].ru}. Кино — потом!`); return; }
    startEvent('movie', null, R); if (ev.type !== 'movie') return;
    news('🎬 Скоро кино! Зрители собираются на площади…');
  }
  setCinema(true);
}

const RING = { f: null, stage: null, items: [], title: '', back: null, t0: 0 };
let HOVER = null, hoverT = 0;
const ringEl = document.createElement('div'); ringEl.id = 'ring'; document.body.appendChild(ringEl);
function focusOn(f) { closeRing(); select(f); card.style.display = 'none'; }   // follow it, without the big card
function showCard(f, allActs) {
  closeRing(); select(f); card.style.display = 'block';
  if (allActs) { const d = card.querySelector('details[data-fold="acts"]'); if (d) d.open = true; }
}
function orderIt(c, act, tg) { giveOrder(c, act, tg); focusOn({ kind: 'char', o: c }); }
function charItems(c) {
  const f = { kind: 'char', o: c }, L = []; CUR_R = rg(c);   // its own town's time
  if (c.ask) L.push({ ic: '🙋', label: 'Помочь', fn: () => { closeRing(); openHelp(c); } });
  if (c.makeUpWith) L.push({ ic: '🤝', label: 'Помирить', sub: () => makeUpStage(c) });
  for (const a of favActs(c).filter(a => a.can(c)).slice(0, 5)) L.push({ ic: a.icon, label: a.short, fn: () => orderIt(c, a) });
  if (rg(c) === c.homeReg) L.push({ ic: '🏠', label: 'Домой', fn: () => orderIt(c, ACT.home) });
  if (isNight() || lateHour()) L.push({ ic: '😴', label: 'Спать', fn: () => orderIt(c, ACT.sleep) });
  L.push({ ic: '🧳', label: 'Поездка', sub: () => ({ title: `${c.name}: куда поехать?`, items: REGS.filter(R => R !== rg(c)).map(R => ({ ic: REG[R].ic, label: R === c.homeReg ? 'Домой: ' + REG[R].short : REG[R].short, fn: () => orderIt(c, ACT.trip, { region: R }) })) }) });
  L.push({ ic: '👉', label: 'Иди сюда', fn: () => { closeRing(); setMode({ type: 'goto', c }); } });
  L.push({ ic: '📋', label: 'Все дела', fn: () => showCard(f, true) });
  L.push({ ic: 'ℹ️', label: 'Подробнее', fn: () => showCard(f) });
  return { title: `${c.name}: что делать?`, items: L, status: () => charStatus(c) };
}
// under the ring: what the animal is doing now and what comes next
function charStatus(c) {
  CUR_R = rg(c);
  let next = (planText(c).find(p => !/^спать ляжет|^проснётся/.test(p[0])) || null);
  if (!next && !c.sleeping) {
    const b = routineBlock(), i = ROUTINE.indexOf(b), nb = ROUTINE[(i + 1) % ROUTINE.length], h = nb[0] % 24, j = favJob(c);
    next = [`${Math.floor(h)}:${h % 1 ? '30' : '00'}`, nb[3] === 'работа' || nb[3] === 'дела' ? `${j.icon} ${j.short}` : nb[3] === 'тихий вечер' ? '🌙 тихий вечер, потом спать' : `${nb[2]} ${nb[3]}`];
  }
  CUR_R = viewRegionSafe();
  return [tl('Сейчас: {0}').replace('{0}', tl(actLabel(c))), next ? tl('Потом: {0}').replace('{0}', next.map(tl).join(' ')) : tl('Утром проснётся')];
}
function whoItems(act, tg, R, title) {
  const L = helperList(act, tg, R).map(([c, busy]) => ({ who: c, ic: c.name[0], label: c.name, busy, fn: () => orderIt(c, act, tg) }));
  return { title, items: L, empty: 'Никого нет рядом' };
}
function bldItems(b) {
  const f = { kind: 'bld', o: b }, R = regionOf(b.x), L = [];
  for (const [ic, label, a, tg] of b.acts()) {
    if (a && typeof a === 'object' && a.run) L.push({ ic, label, sub: () => whoItems(a, tg, R, /\?$/.test(label) ? `${ic} ${label}` : `${ic} ${label} — кто?`) });
    else L.push({ ic, label, fn: () => { closeRing(); bldAction(f, ic, label, a, tg); } });
  }
  L.push({ ic: 'ℹ️', label: 'Подробнее', fn: () => showCard(f) });
  return { title: b.name, items: L };
}
function openRing(f, stage) {
  if (!f) return closeRing();
  select(f); card.style.display = 'none';
  RING.f = f; RING.t0 = T; RING.back = null;
  setRing(stage || (f.kind === 'char' ? charItems(f.o) : bldItems(f.o)));
}
function setRing(st) {
  RING.stage = st; ringEl.innerHTML = '';
  const n = st.items.length, rad = 84 + Math.max(0, n - 6) * 15;
  RING.rad = rad;
  const head = document.createElement('div'); head.className = 'rc'; head.textContent = st.title; head.style.marginTop = -(rad + 64) + 'px'; ringEl.appendChild(head);   // the title above the ring
  const x = document.createElement('button'); x.className = 'rx'; x.textContent = RING.back ? '↩' : '✕'; x.title = RING.back ? 'Назад' : 'Закрыть';
  x.onclick = e => { e.stopPropagation(); if (RING.back) { const b = RING.back; RING.back = null; setRing(b); } else closeRing(); };
  ringEl.appendChild(x);
  if (st.status) { const d = document.createElement('div'); d.className = 'rs'; d.style.marginTop = (rad + 58) + 'px'; ringEl.appendChild(d); RING.st = d; ringStatus(); } else RING.st = null;
  if (!n) { const d = document.createElement('div'); d.className = 'rempty'; d.textContent = st.empty || 'Тут пока нечего делать'; ringEl.appendChild(d); }
  st.items.forEach((it, i) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / Math.max(n, 1), b = document.createElement('button');
    b.className = 'ri' + (it.busy ? ' busy' : '') + (it.who ? ' who' : '');
    b.style.setProperty('--dx', Math.cos(a) * rad + 'px'); b.style.setProperty('--dy', Math.sin(a) * rad + 'px'); b.style.animationDelay = i * 25 + 'ms';
    b.innerHTML = '<i></i><b></b>'; b.querySelector('i').textContent = it.ic; b.querySelector('b').textContent = it.label;
    if (it.who) { b.querySelector('i').style.background = it.who.scarf; b.title = actLabel(it.who); }
    b.onclick = e => { e.stopPropagation(); if (it.sub) { const prev = RING.stage; setRing(it.sub()); RING.back = prev; ringEl.querySelector('.rx').textContent = '↩'; } else it.fn(); };
    ringEl.appendChild(b);
  });
  ringEl.style.display = 'block'; ringPlace();
}
function ringStatus() {
  const st = RING.stage; if (!RING.st || !st || !st.status) return;
  const [a, b] = st.status(); RING.st.innerHTML = '<div>▶ </div><div>⏭ </div>'; RING.st.children[0].append(a); RING.st.children[1].append(b);
}
function closeRing() { RING.f = null; RING.stage = null; ringEl.style.display = 'none'; ringEl.innerHTML = ''; }
// where the ring sits on screen: around the animal (it follows it) or the thing
function ringAnchor() {
  const f = RING.f; if (!f) return null;
  if (f.kind === 'char') { const c = f.o; if (c.hidden) return null; return [(c.x - cam.x) * cam.s, (c.y - c.spec.h * CHAR_K * .55 - cam.y) * cam.s]; }
  const bb = BBOX(f.o); return [((bb.x0 + bb.x1) / 2 - cam.x) * cam.s, ((bb.y0 + bb.y1) / 2 - cam.y) * cam.s];
}
function ringPlace() {
  if (!RING.f) return;
  const p = ringAnchor(); if (!p) return closeRing();
  const m = RING.rad + 56, x = clamp(p[0], m, innerWidth - m - 60), y = clamp(p[1], m + 60, innerHeight - m);
  ringEl.style.left = x + 'px'; ringEl.style.top = y + 'px';
}
(function ringLoop() { try { ringPlace(); if (RING.st && (RING.k = (RING.k || 0) + 1) % 40 === 0) ringStatus(); } catch (e) { } requestAnimationFrame(ringLoop); })();
document.addEventListener('pointerdown', e => { if (RING.f && !ringEl.contains(e.target) && e.target !== cv) closeRing(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeRing(); });
// the animal under the ring (or under the mouse) waits, so it is easy to catch
const holdStill = c => (RING.f && RING.f.kind === 'char' && RING.f.o === c && T - RING.t0 < 25) || (HOVER === c && T - hoverT < 4);
cv.addEventListener('pointermove', e => {
  if (e.buttons) return;
  const c = charAt(cam.x + e.clientX / cam.s, cam.y + e.clientY / cam.s);
  if (c !== HOVER) { HOVER = c; hoverT = T; }
  cv.style.cursor = c || bldAt(cam.x + e.clientX / cam.s, cam.y + e.clientY / cam.s) ? 'pointer' : '';
});
cv.addEventListener('pointerleave', () => { HOVER = null; });
function drawHover() {
  for (const c of [HOVER, RING.f && RING.f.kind === 'char' ? RING.f.o : null]) if (c && !c.hidden && !c.inside) { ctx.setLineDash([8, 6]); el(c.x, c.y + 2, 44 * CHAR_K, 14 * CHAR_K, 'rgba(255,138,101,.18)', '#ff8a65', 3); ctx.setLineDash([]); }
}
