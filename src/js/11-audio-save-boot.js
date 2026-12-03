// =====================================================================
// news
// =====================================================================
const newsEl = document.getElementById('news'); let newsTimer = null;
let newsItem = null;
newsEl.addEventListener('click', () => { if (newsItem) feedGo(newsItem); });
function news(t, R) { if (typeof feedAdd === 'function') { feedAdd('news', t, R); newsItem = FEED[FEED.length - 1]; newsEl.classList.toggle('lnk', !!(newsItem && (newsItem.spot || newsItem.cs.length))); } newsEl.textContent = t; newsEl.classList.add('show'); clearTimeout(newsTimer); newsTimer = setTimeout(() => newsEl.classList.remove('show'), 6500); }

// =====================================================================
// music
// =====================================================================
let actx = null, master = null, musicOn = false, nextBar = 0, bar = 0, musicTimer = null;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [[60, 64, 67, 71], [57, 60, 64, 69], [53, 57, 60, 64], [55, 59, 62, 67]];
const BEAT = .85;
function note(freq, t, dur, type, vol, dest, attack = .02) {
  const o = actx.createOscillator(), g = actx.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + .05);
}
function initAudio() {
  actx = new (window.AudioContext || window.webkitAudioContext)();
  master = actx.createGain(); master.gain.value = 0;
  const lp = actx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  master.connect(lp); lp.connect(actx.destination);
  const delay = actx.createDelay(); delay.delayTime.value = BEAT * .75;
  const fb = actx.createGain(); fb.gain.value = .32; const wet = actx.createGain(); wet.gain.value = .35;
  delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(master);
  master.bells = actx.createGain(); master.bells.connect(master); master.bells.connect(delay);
  nextBar = actx.currentTime + .2;
}
function scheduleMusic() {
  // after the tab was in the background, skip the missed bars instead of creating them all at once
  if (!isFinite(nextBar) || nextBar < actx.currentTime) nextBar = actx.currentTime + .1;
  let guard = 0;
  while (nextBar < actx.currentTime + 1.5 && guard++ < 4) {
    const ch = CHORDS[bar % CHORDS.length], t = nextBar, beat = BEAT * (isNight() ? 1.25 : 1), len = beat * 8;
    for (const m of ch) note(mtof(m - 12), t, len + 1.5, 'triangle', .035, master, 1.6);
    note(mtof(ch[0] - 24), t, len, 'sine', .09, master, .3);
    const scale = [72, 74, 76, 79, 81, 84], festive = ev.type === 'newyear' || ev.type === 'fest' || ev.type === 'birthday';
    for (let b = 0; b < 8; b++) if (Math.random() < (b % 2 ? .3 : festive ? .85 : .6)) note(mtof(Math.random() < .5 ? pick(ch) + 12 : pick(scale)), t + b * beat, 1.6, 'sine', .07, master.bells, .01);
    nextBar += len; bar++;
  }
}
function setMusic(on) {
  if (!actx) initAudio();
  musicOn = on; document.getElementById('music').classList.toggle('off', !on);
  if (on) {
    actx.resume(); master.gain.cancelScheduledValues(actx.currentTime); master.gain.linearRampToValueAtTime(.8, actx.currentTime + 2);
    if (!musicTimer) musicTimer = setInterval(scheduleMusic, 300);
    nextBar = Math.max(nextBar, actx.currentTime + .1); scheduleMusic();
  } else { master.gain.cancelScheduledValues(actx.currentTime); master.gain.linearRampToValueAtTime(0, actx.currentTime + .8); }
}
document.getElementById('music').onclick = e => musicMenu(e.currentTarget);   // the town's tune or radio by mood (10c-radio.js)
document.getElementById('music').classList.add('off');

// =====================================================================
// loop
// =====================================================================
if (Q.has('debug')) window.addEventListener('error', e => { const d = document.createElement('pre'); d.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#fff;color:red;font-size:14px;max-width:100vw;white-space:pre-wrap'; d.textContent = e.message + '\n' + (e.error && e.error.stack); document.body.appendChild(d); });

// ---------- toast & achievements ----------
const toastEl = document.getElementById('toast'); let toastTimer = null;
function toast(t, sec = 4) { toastEl.textContent = t; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), sec * 1000); }
function chime() { if (!actx || !musicOn) return; const t = actx.currentTime + .05; [76, 79, 84, 88].forEach((m, i) => note(mtof(m), t + i * .12, 1.2, 'sine', .12, master, .01)); }
function showAch(a) { toast(`🏆 Новое достижение: ${a.ic} ${a.ru}!`, 5); chime(); if (achBox.style.display === 'block') renderAch(); }
const achBox = document.getElementById('achBox');
function renderAch() {
  achBox.innerHTML = `<div class="phead" style="font-size:20px">🏆 Достижения: ${ACHS.size} из ${ACH.length}<button class="x" id="achX">✕</button></div>` +
    ACH.map(a => { const v = Math.min(a.n, STATS[a.key] || 0), on = ACHS.has(a.id); return `<div class="ach${on ? ' on' : ''}"><div class="ai">${a.ic}</div><div><b>${a.ru}</b>${on ? ' ✓' : ''}<br>${a.desc}<div class="pb"><i style="width:${v / a.n * 100}%"></i></div></div><div style="margin-left:auto;font-weight:900">${v}/${a.n}</div></div>`; }).join('');
  document.getElementById('achX').onclick = () => { achBox.style.display = 'none'; };
}
// ---------- chronicle: what happened in the towns ----------
const storyBox = document.getElementById('storyBox');
function renderStory() {
  const esc = t => String(t).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[ch]);
  // "N-й день", not "День N": "День 12:40" is the clock (daytime), and both must translate differently
  const rows = STORY.slice().reverse().map(e => `<div class="ach on"><b>${esc(e.ic)}</b><div><small>${e.day}-й день${e.R ? ' · ' + REG[e.R].ic : ''}</small><br>${esc(e.text)}</div></div>`).join('') || '<div class="empty">Пока ничего не случилось. Скоро будет!</div>';
  const pop = REGS.map(R => `${REG[R].ic} ${chars.filter(c => c.homeReg === R).length}`).join(' · ');
  const total = chars.length + SETTLEMENTS.reduce((s, q) => s + q.pop, 0);
  const sets = SETTLEMENTS.map((q, i) => { const B = BIOMES[q.biome]; return `<div class="slot"><div><b>${B.ic} ${esc(q.name)}</b> <small>${B.ru}, с ${q.day}-го дня</small><br>
    <small>👥 ${q.pop} · 🏠 ${q.houses} · еды ${Math.round(q.food)} · делает ${RES[B.makes].ic} · ${q.mood > .6 ? '😊' : q.mood > .3 ? '😐' : '😟'}</small></div>
    <div class="sb"><button class="act" data-aid="${i}" title="Отправить 10 хлеба из ${REG[q.from].short}">🍞 Помочь</button></div></div>`; }).join('')
    || '<div class="empty">Пока только три городка. Когда в городе кончится место для домов, жители сами основают новый посёлок!</div>';
  storyBox.innerHTML = `<div class="head" style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:6px 0">🌍 Наш мир</h2><button class="act" id="storyX">✕</button></div>
    <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap"><canvas id="planet" width="260" height="260" style="width:200px;height:200px"></canvas>
    <div style="flex:1;min-width:200px;font-weight:800"><div>Жителей на планете: ${total}</div><div style="opacity:.75">${pop}${SETTLEMENTS.length ? ' · посёлков: ' + SETTLEMENTS.length : ''}</div><div style="opacity:.75">Сегодня день ${gameDay()}</div></div></div>
    <div class="grp">Посёлки</div>${sets}<div class="grp">📜 Летопись</div>${rows}`;
  document.getElementById('storyX').onclick = () => { storyBox.style.display = 'none'; };
  storyBox.querySelectorAll('[data-aid]').forEach(b => b.onclick = () => { const q = SETTLEMENTS[+b.dataset.aid]; if (q) { sendAid(q); renderStory(); } });
  const pc = document.getElementById('planet'); drawPlanet(pc, planetRot);
  const spin = () => { if (storyBox.style.display !== 'block' || !document.body.contains(pc)) return; planetRot = (planetRot + .25) % 360; drawPlanet(pc, planetRot); requestAnimationFrame(spin); };
  requestAnimationFrame(spin);
}
document.getElementById('bStory').onclick = () => { if (storyBox.style.display === 'block') { storyBox.style.display = 'none'; return; } renderStory(); storyBox.style.display = 'block'; };
document.getElementById('bAch').onclick = document.getElementById('achip').onclick = () => { if (achBox.style.display === 'block') { achBox.style.display = 'none'; return; } renderAch(); achBox.style.display = 'block'; };

// ---------- pause ----------
let paused = false;
const pauseTag = document.getElementById('pauseTag');
function setPause(on) { paused = on; pauseTag.style.display = on ? 'block' : 'none'; document.getElementById('bPause').textContent = on ? '▶' : '⏸'; document.getElementById('bPause').title = on ? 'Продолжить' : 'Пауза'; if (on) saveGame(false); }
document.getElementById('bPause').onclick = () => setPause(!paused);
pauseTag.onclick = () => setPause(false);
window.addEventListener('keydown', e => { if (e.code === 'Space' || e.key === 'p' || e.key === 'з') { e.preventDefault(); setPause(!paused); } });

// ---------- storage: the server for a logged-in account, otherwise this browser ----------
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { } } };
const Store = {
  api: false, acc: null, login: null,   // login: which ways in the server offers ({tg, email}), null without a server
  async init() {
    try { const r = await fetch('api/ping', { cache: 'no-store' }); const j = r.ok ? await r.json() : {}; this.acc = j.acc || null; this.login = j.ok ? (j.login || {}) : null; }
    catch (e) { this.acc = null; this.login = null; }
    this.api = !!this.acc;
    if (this.api) await this.moveGuest();
  },
  // after the first login, what a guest played in this browser moves into the account
  async moveGuest() {
    const local = LS.get('npg3_players', []); if (!local.length) return;
    let moved = 0;
    for (const lp of local) {
      let np; try { np = await this.req('POST', 'players', { name: lp.name, emoji: lp.emoji }); } catch (e) { break; }   // e.g. the account is full
      const pre = `npg3_s_${lp.id}_`, keys = [];
      try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith(pre)) keys.push(k); } } catch (e) { }
      for (const k of keys) { const d = LS.get(k); if (d) await this.req('PUT', `save?player=${np.id}&slot=${k.slice(pre.length)}`, d).catch(() => { }); LS.del(k); }
      LS.set('npg3_players', LS.get('npg3_players', []).filter(p => p.id !== lp.id));
      if (LS.get('npg3_player', null) === lp.id) LS.set('npg3_player', np.id);
      moved++;
    }
    if (moved) setTimeout(() => toast(`☁️ Игры из этого браузера перенесены в облако: ${moved}`, 4), 800);
  },
  async req(method, path, body) {
    const r = await fetch('api/' + path, { method, cache: 'no-store', headers: body ? { 'Content-Type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined });
    if (!r.ok) throw new Error((await r.json().catch(() => ({}))).error || r.status); return r.json();
  },
  async players() { return this.api ? this.req('GET', 'players') : LS.get('npg3_players', []); },
  async addPlayer(name, emoji) {
    if (this.api) return this.req('POST', 'players', { name, emoji });
    const pl = { id: 'p' + Math.random().toString(16).slice(2, 10), name, emoji, created: Date.now() }; LS.set('npg3_players', [...LS.get('npg3_players', []), pl]); return pl;
  },
  async delPlayer(id) {
    if (this.api) return this.req('DELETE', 'players?player=' + id);
    LS.set('npg3_players', LS.get('npg3_players', []).filter(p => p.id !== id));
  },
  async list(pid) {
    if (this.api) return this.req('GET', 'saves?player=' + pid);
    const out = []; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i), pre = `npg3_s_${pid}_`; if (k.startsWith(pre)) { const d = LS.get(k); if (d) out.push({ slot: k.slice(pre.length), ...d.meta }); } } } catch (e) { }
    return out.sort((a, b) => b.time - a.time);
  },
  async get(pid, slot) { return this.api ? this.req('GET', `save?player=${pid}&slot=${slot}`) : LS.get(`npg3_s_${pid}_${slot}`, null); },
  async put(pid, slot, obj) { if (this.api) return this.req('PUT', `save?player=${pid}&slot=${slot}`, obj); if (!LS.set(`npg3_s_${pid}_${slot}`, obj)) throw new Error('места нет'); },
  async del(pid, slot) { if (this.api) return this.req('DELETE', `save?player=${pid}&slot=${slot}`); LS.del(`npg3_s_${pid}_${slot}`); },
};

// ---------- logging in (Telegram or a link sent by e-mail) ----------
// Guests play without it; logging in keeps saves on the server and lets the animals talk (AI).
function accHTML() {
  const a = Store.acc, L = Store.login;
  if (a) return `<div class="acc"><span>👤 <b>${esc(a.name)}</b> <small>${a.how === 'telegram' ? '· Telegram' : a.how === 'email' ? '· почта' : ''}</small></span><button class="act" data-acc="out">Выйти</button></div>`;
  if (!L || !(L.tg || L.email)) return '';
  return `<div class="acc guest"><div class="note">Сейчас ты гость: игра хранится только в этом браузере. Войди — и сохранения будут в облаке, а с жителями можно будет поговорить.</div>
    <div class="acts">${L.tg ? '<button class="act main" data-acc="tg">✈️ Войти через Telegram</button>' : ''}${L.email ? '<button class="act" data-acc="mail">✉️ Войти по почте</button>' : ''}</div>
    <div class="mailf" style="display:none"><input type="email" maxlength="200" placeholder="Адрес почты (лучше взрослого)" autocomplete="email"><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="act main" data-acc="send">Прислать ссылку</button></div>
    <div class="msg"></div></div>`;
}
let tgWait = null;
function wireAcc(root) {
  const box = root.querySelector('.acc'); if (!box) return;
  const msg = t => { const m = box.querySelector('.msg'); if (m) m.textContent = t; };
  box.querySelectorAll('[data-acc]').forEach(b => b.onclick = async () => {
    const k = b.dataset.acc;
    if (k === 'out') {
      if (started) await saveGame(false);
      await fetch('api/logout', { method: 'POST' }).catch(() => { }); LS.del('npg3_player'); location.reload(); return;
    }
    if (k === 'mail') { box.querySelector('.mailf').style.display = 'flex'; box.querySelector('.mailf input').focus(); return; }
    if (k === 'send') {
      const email = box.querySelector('.mailf input[type=email]').value.trim(), website = box.querySelector('.hp').value;
      if (!/^\S+@\S+\.\S+$/.test(email)) { msg('Проверь адрес почты'); return; }
      b.disabled = true;
      const r = await fetch('api/auth/email/start', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, website, lang: LANG }) }).catch(() => null);
      const j = r ? await r.json().catch(() => ({})) : {};
      b.disabled = false;
      if (r && r.ok) msg(`Письмо отправлено на ${email}. Открой его и нажми «Войти».`);
      else msg(j.error === 'bad_email' ? 'Проверь адрес почты' : j.error === 'too_often' || j.error === 'busy' ? 'Слишком часто. Попробуй чуть позже.' : 'Не получилось отправить письмо');
      return;
    }
    if (k === 'tg') {
      const w = window.open('', '_blank');   // opened right on the click, or the browser blocks it
      const r = await fetch('api/auth/tg/start', { method: 'POST' }).catch(() => null);
      const j = r && r.ok ? await r.json() : null;
      if (!j) { if (w) w.close(); msg(r && r.status === 429 ? 'Слишком часто. Попробуй чуть позже.' : 'Telegram сейчас недоступен'); return; }
      if (w) w.location = j.url; else { box.querySelector('.msg').innerHTML = `<a href="${esc(j.url)}" target="_blank" rel="noopener">${esc('Открыть Telegram')}</a>`; }
      if (w) msg('В Telegram нажми «Start», а потом «✅ Да, это я». Мы подождём…');
      clearInterval(tgWait); const t0 = Date.now();
      tgWait = setInterval(async () => {
        if (Date.now() - t0 > 5 * 60000) { clearInterval(tgWait); msg('Время вышло. Попробуй ещё раз.'); return; }
        const p = await fetch('api/auth/tg/poll?code=' + encodeURIComponent(j.code), { cache: 'no-store' }).catch(() => null);
        if (!p) return;
        if (p.status === 410) { clearInterval(tgWait); msg('Время вышло. Попробуй ещё раз.'); return; }
        const pj = await p.json().catch(() => ({}));
        if (pj.ok) { clearInterval(tgWait); if (started) await saveGame(false); location.reload(); }
      }, 2000);
    }
  });
}

// ---------- save / load ----------
const noSave = Q.has('auto') && !Q.has('save');
function snapshot() {
  return {
    v: 3, cast: 2, map: 2, clockT, wx: WX.key, wxT: WX.t, wxS: SWX.key, wxM: MWX.key, town: { fish: town.fish, mush: town.mush, mail: town.mail, fixed: town.fixed, built: town.built }, stats: STATS, ach: [...ACHS],
    chars: chars.map(c => { let x = c.x, y = c.y; if (c.trip) { const g = c.trip.veh.gate(c.hidden ? c.trip.to : c.trip.from); x = g[0]; y = g[1] + 12; } else if (c.inside) { x = c.inside.door.x; y = c.inside.door.y + 14; } if (x > NX1 - 50 && x < SX0 + 50) { const g = TRAIN.gate(c.homeReg); x = g[0]; y = g[1] + 12; } return [Math.round(x), Math.round(y)]; }),
    igloos: igloos.map(g => [g.state === 'melting' ? 'built' : g.state, g.blocks, g.pile]), huts: huts.map(h => [h.state, h.sticks, h.branches]),
    logs: LOGHOUSES.map(l => [l.state, l.logs, l.boards]), bridges: BRIDGES.map(b => [b.state, b.planks]), paths: pathSave(), fix: FIX.map(f => [f.id, f.state === 'fixing' ? 'broken' : f.state, f.stage]), roofs: houses.map(h => h.roof),
    mail: houses.map(h => h.mail ? 1 : 0), cars: cars.slice(7).map(k => [k.color, k.region]), v4: 1, display: DISPLAY,
    snowmen: snowmen.filter(s => !s.builder && s.stage >= 3).map(s => [s.x, s.y, s.scarf, s.by]), castles: castles.filter(s => !s.builder && s.stage >= 3).map(s => [s.x, s.y, s.flag, s.by]),
    beds: BEDS.map(b => b.f.map(f => [f.dx, f.col, f.kind, Math.round(f.life)])),
    trees: TREES.filter(t => t.planted).map(t => [t.x, t.y, t.s, t.g]), palms: PALMS.filter(t => t.planted).map(t => [t.x, t.y, t.s, t.g]),
    mush: MUSH.map(m => m.on ? 1 : 0), shells: SHELLS.map(m => m.on ? 1 : 0), score: STAD.score,
    settle: SETTLEMENTS, story: STORY, hang: hangSave(), mods: MODS, store: STORE, econ: ECON, born: BORN, sites: OBJS.filter(o => o.kind === 'site').map(o => [o.x, o.y, o.prog]),
    life: chars.map(c => ({ n: NEEDS.map(([k]) => Math.round(c.needs[k] * 100) / 100), r: Object.fromEntries(Object.entries(c.rel).filter(([, v]) => v >= .02).map(([id, v]) => [id, Math.round(v * 100) / 100])), m: c.mem })),
  };
}
let started = false, player = null, saving = false;
const clockText = () => document.getElementById('clock').textContent;
async function saveGame(manual, slot = 'auto', name) {
  if (!started || !player || (noSave && !manual) || saving) return false;
  saving = true;
  try {
    const old = slot === 'auto' ? null : (await Store.list(player.id)).find(m => m.slot === slot);
    await Store.put(player.id, slot, { meta: { name: name || (old && old.name) || (slot === 'auto' ? 'Автосохранение' : 'Сохранение'), time: Date.now(), clock: clockText(), ach: ACHS.size }, data: snapshot() });
    if (manual) toast('💾 Игра сохранена!', 2.5); return true;
  } catch (e) { if (manual) toast('Не получилось сохранить 😢 ' + e.message, 3.5); return false; }
  finally { saving = false; }
}
// saves made when every town had a different number of animals: drop the animals who left
// and shift everything that is stored by animal or house number
function castMigrate(s) {
  if (s.cast === 2) return;
  const N = CAST_ALL.length, nw = []; let k = 0;
  for (let i = 0; i < N; i++) nw[i] = RETIRED.has(CAST_ALL[i][1]) ? -1 : k++;
  const idx = i => i < N ? nw[i] : i - (N - CAST.length);
  const drop = a => Array.isArray(a) ? a.filter((_, i) => idx(i) >= 0) : a;
  for (const key of ['chars', 'life', 'roofs', 'mail', 'beds']) s[key] = drop(s[key]);
  for (const L of s.life || []) if (L && L.r) { const r = {}; for (const [id, v] of Object.entries(L.r)) { const j = idx(+id); if (j >= 0) r[j] = v; } L.r = r; }
  s.fix = (s.fix || []).filter(e => !/^wood/.test(e[0]));   // roof numbers moved: start with whole roofs
  s.cast = 2;
}
// saves made before the towns grew (every town got an amusement park at its east end, so
// everything east of the north moved right by 3000, east of the south by 6000)
function mapMigrate(s) {
  if (s.map === 2) return;
  const X = x => !isFinite(x) ? x : x >= 22000 ? x + 6000 : x >= 9000 ? x + 3000 : x;
  for (const p of s.chars || []) if (Array.isArray(p)) p[0] = X(p[0]);
  for (const b of s.born || []) if (Array.isArray(b)) b[3] = X(b[3]);
  for (const key of ['sites', 'snowmen', 'castles', 'trees', 'palms']) for (const e of s[key] || []) if (Array.isArray(e)) e[0] = X(e[0]);
  s.paths = null;   // the trodden paths grid has a new size: start fresh
  s.map = 2;
}
function loadGame(s) {
  if (!s || s.v !== 3) return false;
  try {
    castMigrate(s); mapMigrate(s);
    for (const c of chars) if (c.task) interrupt(c);
    for (const c of chars) { c.order = null; c.invite = null; }
    // newcomers and building sites first, so that per-animal data below lines up by index
    (s.born || []).forEach(([sp, name, tr, x, y], i) => { if (CAST.length + i >= chars.length && SPEC[sp] && typeof name === 'string' && isFinite(x) && isFinite(y)) newResident(regionOf(x), x, y, sp, name.slice(0, 20), String(tr).split(' ').filter(t => TRAITS[t]).join(' ') || 'kind'); });
    for (const [x, y, p] of s.sites || []) if (isFinite(x) && isFinite(y) && !slotUsed(x, y)) startSite(regionOf(x), x, y, clamp(+p || 0, 0, HOUSE_WOOD - 1));
    ev.type = null; ev.prep = null; ev.t = 40;
    clockT = s.clockT; setWeather(WEATHERS[s.wx] ? s.wx : 'clear', s.wxT); if (WEATHERS[s.wxS]) setWeather(s.wxS, 0, 'S'); if (WEATHERS[s.wxM]) setWeather(s.wxM, 0, 'M'); Object.assign(town, s.town);
    Object.assign(STATS, s.stats || {}); for (const id of s.ach || []) ACHS.add(id);
    if (s.v4) for (const [col, R] of s.cars || []) addCar(col, R); else for (const col of s.cars || []) addCar(col, 'N');
    (s.roofs || []).forEach((r, i) => { if (houses[i] && /^#[0-9a-f]{6}$/i.test(r)) houses[i].roof = r; });
    if (s.display) DISPLAY.splice(0, DISPLAY.length, ...s.display);
    (s.chars || []).forEach(([x, y], i) => { const c = chars[i]; if (!c) return; c.x = x; c.y = y; c.awayT = 0; });
    if (s.store) for (const R of REGS) if (s.store[R]) for (const k of Object.keys(RES)) { const v = +s.store[R][k]; if (isFinite(v)) STORE[R][k] = clamp(Math.round(v), 0, RES_CAP); }
    if (Array.isArray(s.settle)) SETTLEMENTS.splice(0, SETTLEMENTS.length, ...s.settle.slice(0, SETTLE_MAX).filter(q => q && typeof q.name === 'string' && BIOMES[q.biome] && REGS.includes(q.from)).map(q => ({ name: q.name.slice(0, 30), biome: q.biome, from: q.from, pop: clamp(+q.pop || 3, 1, 999), food: Math.max(0, +q.food || 0), stock: Math.max(0, +q.stock || 0), houses: +q.houses || 3, mood: clamp(+q.mood || .5, 0, 1), day: +q.day || 1, lat: +q.lat || 0, lon: +q.lon || 0, founders: Array.isArray(q.founders) ? q.founders.map(String).slice(0, 3) : [], done: Array.isArray(q.done) ? q.done.map(Number) : [] })));
    if (Array.isArray(s.story)) STORY.splice(0, STORY.length, ...s.story.slice(-60).filter(e => e && typeof e.text === 'string').map(e => ({ day: +e.day || 1, ic: String(e.ic || '•').slice(0, 4), text: e.text.slice(0, 1600), R: REGS.includes(e.R) ? e.R : null })));
    if (s.mods) for (const R of REGS) if (s.mods[R]) for (const [k, m] of Object.entries(s.mods[R])) if (RES[k] && m && isFinite(m.mul) && isFinite(m.until)) MODS[R][k] = { mul: clamp(+m.mul, .25, 3), until: +m.until };
    if (s.econ && typeof s.econ === 'object') { ECON.eaten = +s.econ.eaten || 0; ECON.hungry = +s.econ.hungry || 0; }
    (s.life || []).forEach((L, i) => { const c = chars[i]; if (!c || !L) return;
      if (Array.isArray(L.n)) NEEDS.forEach(([k], j) => { const v = +L.n[j]; if (isFinite(v)) c.needs[k] = clamp(v, 0, 1); });
      c.rel = {}; for (const [id, v] of Object.entries(L.r || {})) if (chars[id] && isFinite(+v)) c.rel[id] = clamp(+v, 0, 1);
      c.mem = Array.isArray(L.m) ? L.m.slice(-6).filter(m => m && typeof m.text === 'string').map(m => ({ day: +m.day || 1, ic: String(m.ic || '•').slice(0, 4), text: m.text.slice(0, 80) })) : []; });
    (s.igloos || []).forEach(([st, b, p], i) => { const g = igloos[i]; if (g) { g.state = st; g.blocks = b; g.pile = p; } });
    (s.huts || []).forEach(([st, a, b], i) => { const h = huts[i]; if (h) { h.state = st; h.sticks = a; h.branches = b; } });
    (s.logs || []).forEach(([st, a, b], i) => { const l = LOGHOUSES[i]; if (l) { l.state = st; l.logs = a; l.boards = b; } });
    pathLoad(s.paths);
    (s.bridges || []).forEach(([st, n], i) => { const b = BRIDGES[i]; if (b && ['none', 'site', 'built'].includes(st)) { b.state = st; b.planks = clamp(+n || 0, 0, BRIDGE_N); if (st === 'built') bridgeCross(b); } });
    for (const e of s.fix || []) { if (e.length !== 3) continue; const f = FIX.find(q => q.id === e[0]); if (f) { f.state = e[1]; f.stage = e[2]; } }
    (s.mail || []).forEach((m, i) => { if (houses[i]) houses[i].mail = !!m; });
    if (s.snowmen) snowmen.splice(0, snowmen.length, ...s.snowmen.map(([x, y, scarf, by]) => ({ x, y, stage: 3, scarf, melt: 1, by })));
    if (s.castles) castles.splice(0, castles.length, ...s.castles.map(([x, y, flag, by]) => ({ x, y, stage: 3, flag, by })));
    (s.beds || []).forEach((L, i) => { if (BEDS[i]) BEDS[i].f = L.map(([dx, col, kind, life]) => ({ dx, col, kind, life, g: 1 })); });
    for (const [x, y, sc, g] of s.trees || []) if (!inRiver(x, y, 60)) TREES.push({ x, y, s: sc, ph: rnd(0, 6), g, planted: true });
    for (const [x, y, sc, g] of s.palms || []) PALMS.push({ x, y, s: sc, ph: rnd(0, 6), g, planted: true });
    (s.mush || []).forEach((on, i) => { if (MUSH[i]) MUSH[i].on = !!on; }); (s.shells || []).forEach((on, i) => { if (SHELLS[i]) SHELLS[i].on = !!on; });
    if (s.score) STAD.score = s.score;
    hangLoad(s.hang);
    updateSun(); updatePanel(true); return true;
  } catch (e) { console.error(e); return false; }
}
// loading another save mid-game = clean restart of the page, then load
function reboot(action) { try { sessionStorage.setItem('npg3_boot', JSON.stringify(action)); } catch (e) { } location.reload(); }
function setPlayer(p) { player = p; LS.set('npg3_player', p ? p.id : null); }
document.getElementById('bSave').onclick = () => saveGame(true);
setInterval(() => { if (!paused) saveGame(false); }, 30000);
window.addEventListener('pagehide', () => saveGame(false));
document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(false); });

// ---------- menu ----------
const EMOJI = ['🐧', '🦭', '🐻‍❄️', '🦌', '🐒', '🐢', '🦊', '🐰'];
const esc = t => String(t).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
const fmtTime = t => { const d = new Date(t); return d.toLocaleDateString(LANG, { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString(LANG, { hour: '2-digit', minute: '2-digit' }); };
const gm = document.getElementById('gmBox'); let gmWasPaused = false;
function closeMenu() { gm.style.display = 'none'; if (started && !gmWasPaused) setPause(false); }
async function openMenu() { if (started) { gmWasPaused = paused; setPause(true); } gm.style.display = 'block'; await renderMenu(); }
function playerPicker(players, onPick) {
  return `<div class="pls">${players.map(p => `<button class="pl${player && p.id === player.id ? ' on' : ''}" data-pid="${p.id}">${esc(p.emoji || '🐧')} ${esc(p.name)}</button>`).join('')}
    <button class="pl add" data-add="1">➕ Новый игрок</button></div>
    <div class="newp" style="display:none"><input maxlength="30" placeholder="Как тебя зовут?"><div class="emo">${EMOJI.map((e, i) => `<button class="e${i ? '' : ' on'}">${e}</button>`).join('')}</div><button class="act main mk">Создать</button></div>`;
}
function wirePicker(root, players, onPick) {
  root.querySelectorAll('[data-pid]').forEach(b => b.onclick = () => onPick(players.find(p => p.id === b.dataset.pid)));
  const np = root.querySelector('.newp'); let emo = EMOJI[0];
  root.querySelector('[data-add]').onclick = () => { np.style.display = 'block'; np.querySelector('input').focus(); };
  np.querySelectorAll('.e').forEach(b => b.onclick = () => { np.querySelectorAll('.e').forEach(x => x.classList.remove('on')); b.classList.add('on'); emo = b.textContent; });
  const mk = async () => { const name = np.querySelector('input').value.trim(); if (!name) return; try { const p = await Store.addPlayer(name, emo); onPick(p, true); } catch (e) { toast('Не получилось: ' + e.message); } };
  np.querySelector('.mk').onclick = mk; np.querySelector('input').onkeydown = e => { if (e.key === 'Enter') mk(); };
}
async function renderMenu() {
  const players = await Store.players().catch(() => []);
  const saves = player ? await Store.list(player.id).catch(() => []) : [];
  gm.innerHTML = `<div class="phead" style="font-size:20px">☰ Меню<button class="x" id="gmX">✕</button></div>
    <div class="grp">Кто играет</div>${playerPicker(players)}
    <div class="grp">Сохранения ${player ? '— ' + esc(player.emoji || '') + ' ' + esc(player.name) : ''} ${Store.api ? '<span class="cloud">☁️ в облаке</span>' : '<span class="cloud">💻 в этом браузере</span>'}</div>
    ${player ? `<div class="newsave"><input maxlength="30" placeholder="Название, например «Мой город»"><button class="act main" id="gmNew">💾 Сохранить</button></div>
    ${saves.length ? saves.map(m => `<div class="slot"><div><b>${esc(m.name || m.slot)}</b><br><small>${fmtTime(m.time)} · в игре ${esc(m.clock || '')} · 🏆 ${m.ach || 0}</small></div>
      <div class="sb"><button class="act" data-load="${m.slot}">▶ Играть</button>${started ? `<button class="act" data-over="${m.slot}" title="Записать сюда">💾</button>` : ''}<button class="act" data-del="${m.slot}" title="Удалить">🗑</button></div></div>`).join('') : '<div class="empty">Пока нет сохранений</div>'}` : '<div class="empty">Сначала выбери или создай игрока 👆</div>'}
    <div class="grp">🧮 Примеры для ребёнка</div><div class="acts">${[['often', 'Часто'], ['some', 'Иногда'], ['off', 'Выключить']].map(([k, l]) => `<button class="act${mathMode === k ? ' main' : ''}" data-math="${k}">${l}</button>`).join('')}<button class="act" id="gmMathNow">🧮 Решить сейчас</button></div>
    ${accHTML() ? '<div class="grp">👤 Вход</div>' + accHTML() : ''}
    <div class="grp">🌐 Язык · Language</div>${langPicker()}
    <div class="grp">Игра</div><div class="acts">
      ${started ? '<button class="act main" id="gmCont">▶ Продолжить</button>' : ''}<button class="act" id="gmFresh">✨ Новая игра${player ? ' для ' + esc(player.name) : ''}</button>
      ${player && players.length > 0 ? '<button class="act" id="gmDelP">🗑 Удалить игрока</button>' : ''}</div>`;
  document.getElementById('gmX').onclick = closeMenu;
  wireAcc(gm);
  wirePicker(gm, players, async (p, isNew) => {
    if (started && player && p.id !== player.id) { await saveGame(false); setPlayer(p); const L = await Store.list(p.id).catch(() => []); reboot(L.length ? { action: 'load', player: p.id, slot: L[0].slot } : { action: 'new', player: p.id }); return; }
    setPlayer(p); if (isNew) toast(`Привет, ${p.name}! ${p.emoji || ''}`, 2.5); renderMenu();
  });
  const ns = document.getElementById('gmNew');
  if (ns) { const inp = gm.querySelector('.newsave input'); ns.onclick = async () => {
    if (!started) { toast('Сначала начни игру'); return; }
    if (await saveGame(true, 's' + Date.now().toString(36), inp.value.trim() || `Сохранение ${saves.filter(m => m.slot !== 'auto').length + 1}`)) renderMenu(); }; }
  gm.querySelectorAll('[data-load]').forEach(b => b.onclick = async () => {
    if (started) { reboot({ action: 'load', player: player.id, slot: b.dataset.load }); return; }
    const d = await Store.get(player.id, b.dataset.load).catch(() => null); startGame(d && d.data);
  });
  gm.querySelectorAll('[data-over]').forEach(b => b.onclick = async () => { if (confirm('Записать текущую игру в это сохранение?') && await saveGame(true, b.dataset.over)) renderMenu(); });
  gm.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (!confirm('Удалить это сохранение?')) return; await Store.del(player.id, b.dataset.del).catch(() => { }); renderMenu(); });
  const c = document.getElementById('gmCont'); if (c) c.onclick = closeMenu;
  document.getElementById('gmFresh').onclick = () => {
    if (!player) { toast('Сначала выбери игрока 👆'); return; }
    if (started) { if (confirm('Начать новую игру? Текущая сохранится в «Автосохранение».')) saveGame(false).then(() => reboot({ action: 'new', player: player.id })); }
    else startGame(null);
  };
  gm.querySelectorAll('[data-math]').forEach(b => b.onclick = () => { mathMode = b.dataset.math; LS.set('npg3_math', mathMode); mathT = nextMathT(); renderMenu(); });
  const mn = document.getElementById('gmMathNow'); if (mn) mn.onclick = () => { if (!started) { toast('Сначала начни игру'); return; } gm.style.display = 'none'; askMath(); };
  const dp = document.getElementById('gmDelP');
  if (dp) dp.onclick = async () => { if (!confirm(`Удалить игрока ${player.name} и его сохранения?`)) return; for (const m of saves) await Store.del(player.id, m.slot).catch(() => { }); await Store.delPlayer(player.id).catch(() => { }); if (started) { setPlayer(null); reboot({ action: 'menu' }); } else { setPlayer(null); renderMenu(); renderStart(); } };
}
document.getElementById('bMenu').onclick = () => gm.style.display === 'block' ? closeMenu() : openMenu();

// ---------- start screen ----------
function startGame(data) {
  started = true; const st = document.getElementById('start'); if (st) st.remove(); gm.style.display = 'none';
  if (data && loadGame(data)) toast(`С возвращением${player ? ', ' + player.name : ''}! 😊`, 3); else toast(`✨ Новая игра${player ? ' — ' + player.name : ''}!`, 2.5);
  setPause(false); saveGame(false);   // music stays off until the player turns it on
}
async function renderStart() {
  const box = document.querySelector('#start .box'); if (!box) return;
  const players = await Store.players().catch(() => []);
  const saves = player ? await Store.list(player.id).catch(() => []) : [];
  if (!box.querySelector('.langs')) box.insertAdjacentHTML('afterbegin', langPicker());
  box.querySelector('.who').innerHTML = `<div class="grp" style="text-align:center">Кто играет?</div>${playerPicker(players)}`;
  wirePicker(box.querySelector('.who'), players, p => { setPlayer(p); renderStart(); });
  let ab = box.querySelector('.accw'); if (!ab) { box.insertAdjacentHTML('beforeend', '<div class="accw"></div>'); ab = box.querySelector('.accw'); }
  ab.innerHTML = accHTML(); wireAcc(ab);
  const go = document.getElementById('go'), ng = document.getElementById('newg'), ls = document.getElementById('lsave');
  go.style.display = ng.style.display = ls.style.display = player ? 'inline-block' : 'none';
  go.textContent = saves.length ? '▶ Продолжить' : '▶ Начать'; ls.style.display = player && saves.length > 1 ? 'inline-block' : 'none';
  go.onclick = async () => { if (!saves.length) return startGame(null); const d = await Store.get(player.id, saves[0].slot).catch(() => null); startGame(d && d.data); };
  ng.style.display = player && saves.length ? 'inline-block' : 'none'; ng.onclick = () => startGame(null);
  ls.onclick = openMenu;
}
// ---------- helping animals with sums ----------
const SPEMO = { penguin: '🐧', seal: '🦭', bear: '🐻‍❄️', deer: '🦌', monkey: '🐒', turtle: '🐢', panda: '🐼', camel: '🐫', snake: '🐍', fox: '🦊', hedgehog: '🦔', owl: '🦉', beaver: '🦫' };
let mathMode = LS.get('npg3_math', 'some'), mathOpen = false;
const nextMathT = () => mathMode === 'often' ? rnd(170, 190) : rnd(290, 310);   // seconds of play: ~3 min or ~5 min
let mathT = 120;
function mathProblem() {
  if (Math.random() < .55) { const a = 1 + Math.floor(Math.random() * 9), b = 1 + Math.floor(Math.random() * 9); return { q: `${a} + ${b}`, ans: a + b }; }
  const a = 2 + Math.floor(Math.random() * 9), b = 1 + Math.floor(Math.random() * a); return { q: `${a} − ${b}`, ans: a - b };
}
function askMath(c) {
  if (mathOpen || !started) return;
  if (!c) { const R = viewRegion(), L = chars.filter(o => rg(o) === R && !o.hidden && !o.trip), st = L.filter(o => o.act === ACT.student); c = pick(st.length ? st : L.length ? L : chars); }
  mathOpen = true; const wasPaused = paused; setPause(true); pauseTag.style.display = 'none';
  const box = document.getElementById('mathBox'), student = c.act === ACT.student;
  box.style.display = 'block'; follow = { kind: 'char', o: c }; if (cam.s < .7) cam.s = .7; cam.x = c.x - VW / cam.s / 2; cam.y = c.y - 60 - VH / cam.s / 2; clampCam();
  const close = () => { box.style.display = 'none'; mathOpen = false; mathT = nextMathT(); if (!wasPaused) setPause(false); cardFor(follow); };
  // one try per problem: a wrong answer shows the right one and brings the next problem, until one is solved
  const ask = () => {
    const P = mathProblem(), opts = new Set([P.ans]); while (opts.size < 4) { const v = P.ans + Math.floor(Math.random() * 9) - 4; if (v >= 0 && v <= 20) opts.add(v); }
    box.innerHTML = `<div class="mh"><span class="em">${SPEMO[c.sp] || '🐾'}</span><b>${esc(c.name)}</b> ${student ? 'решает задачку в школе.' : 'просит помочь посчитать.'}<br>Сколько будет?</div>
      <div class="mq">${P.q} = ?</div><div class="mo">${shuffle([...opts]).map(v => `<button class="mb" data-v="${v}">${v}</button>`).join('')}</div><div class="mt"></div>`;
    box.querySelectorAll('.mb').forEach(b => b.onclick = () => {
      box.querySelectorAll('.mb').forEach(x => { x.disabled = true; if (+x.dataset.v === P.ans) x.classList.add('ok'); });
      if (+b.dataset.v === P.ans) {
        box.querySelector('.mt').textContent = pick(['Правильно! 🎉', 'Молодец! ⭐', 'Верно! Ура! 🎈']);
        stat('math'); c.grade = { v: 5, t: 4 }; if (student) stat('fives'); say(c, pick(['Ура! Спасибо!', 'Правильно! Ты молодец!', 'Теперь понятно! Спасибо!']), 3); chime(); setTimeout(close, 1300);
      } else {
        b.classList.add('no'); box.querySelector('.mt').textContent = `Не совсем: ${P.q} = ${P.ans}. Следующая задачка!`;
        setTimeout(ask, 2200);
      }
    });
  };
  ask();
}
async function boot() {
  await Store.init();
  let players = await Store.players().catch(() => []);
  const old = LS.get('npg_save_v3', null);
  if (old && !players.length) { const p = await Store.addPlayer('Игрок 1', '🐧').catch(() => null); if (p) { await Store.put(p.id, 'auto', { meta: { name: 'Старая игра', time: Date.now(), clock: '', ach: (old.ach || []).length }, data: old }).catch(() => { }); players = [p]; LS.del('npg_save_v3'); } }
  const pid = LS.get('npg3_player', null); player = players.find(p => p.id === pid) || (players.length === 1 ? players[0] : null);
  let b = null; try { b = JSON.parse(sessionStorage.getItem('npg3_boot')); sessionStorage.removeItem('npg3_boot'); } catch (e) { }
  if (Q.has('auto')) { started = true; document.getElementById('start').remove(); return; }
  if (b && b.player) { player = players.find(p => p.id === b.player) || player; if (player) LS.set('npg3_player', player.id); }
  if (b && b.action === 'load' && player) { const d = await Store.get(player.id, b.slot).catch(() => null); startGame(d && d.data); return; }
  if (b && b.action === 'new' && player) { startGame(null); return; }
  renderStart();
}
boot();
const FF = +(Q.get('ff') || 0);
resize();
cam.s = Math.max(minScale(), +(Q.get('z') || .6)); centerOn(+(Q.get('cx') || 4500), +(Q.get('cy') || 2000));
if (Q.get('t')) clockT = +Q.get('t');
if (EVENTS[Q.get('ev')]) { ev.t = 1; ev.forced = Q.get('ev'); }
if (EVENTS[Q.get('prep')]) setTimeout(() => startPrep(Q.get('prep')), 0);
updateSun();
if (Q.has('brkall')) { for (const f of FIX) if (canBreak(f) && f.kind !== 'toilet') f.state = 'broken'; }
if (Q.get('sel')) setTimeout(() => select({ kind: 'char', o: chars[+Q.get('sel')] }), 50);
if (Q.get('bld')) setTimeout(() => select({ kind: 'bld', o: BLD[+Q.get('bld')] }), 50);
if (WEATHERS[Q.get('w')]) setWeather(Q.get('w'), 999);
if (Q.has('pause')) setTimeout(() => setPause(true), 0);
if (Q.has('ach')) setTimeout(() => document.getElementById('bAch').click(), 0);
if (Q.has('menu')) setTimeout(openMenu, 1200);
if (Q.has('math')) setTimeout(() => askMath(), 1500);
if (Q.get('order')) setTimeout(() => { const [i, k, r] = Q.get('order').split(','); giveOrder(chars[+i], ACT[k], r ? { region: r } : undefined); }, 300);
const SCN = {
  trip: () => { for (const i of [0, 1, 10, 15]) giveOrder(chars[i], ACT.trip); for (const i of [20, 24]) giveOrder(chars[i], ACT.trip); },
  play: () => { giveOrder(chars[2], ACT.chess, CHESS[0]); giveOrder(chars[3], ACT.football); giveOrder(chars[12], ACT.volley, COURTS[0]); giveOrder(chars[21], ACT.volley, COURTS[1]); giveOrder(chars[24], ACT.chess, CHESS[2]); },
  paint: () => { giveOrder(chars[21], ACT.paint, houses[22]); giveOrder(chars[1], ACT.paint); startEvent('newyear', null, 'S'); },
  visit: () => { giveOrder(chars[1], ACT.visit, chars[11]); giveOrder(chars[23], ACT.visit, chars[25]); },
  work: () => { giveOrder(chars[6], ACT.mail); giveOrder(chars[11], ACT.seller, SHOP.grocery); giveOrder(chars[16], ACT.logs); giveOrder(chars[19], ACT.flowers); giveOrder(chars[13], ACT.shop); giveOrder(chars[17], ACT.buycar); giveOrder(chars[10], ACT.repair, POLES[1]); },
};
if (SCN[Q.get('scn')]) setTimeout(SCN[Q.get('scn')], 100);
if (Q.get('ffr')) { const n = +Q.get('ffr'); setTimeout(() => { for (let i = 0; i < n * 20; i++) { DT = .05; T += DT; safeUpdate(); } camFollow(); updatePanel(true); if (Q.has('savenow')) saveGame(true); }, 200); }
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);   // schedule first: an error below can no longer stop the game
  DT = Math.min(.05, (now - last) / 1000); last = now;
  if (!paused) {
    if (FF && T < FF) { for (let i = 0; i < 60 && T < FF; i++) { DT = .05; T += DT; safeUpdate(); } }
    T += DT; safeUpdate();
  }
  try {
    if (started && !paused && !mathOpen && mathMode !== 'off' && !document.getElementById('start')) { mathT -= DT; if (mathT <= 0) askMath(); }
    camFollow(); updatePanel(false);
  } catch (e) { reportErr(e); }
  try { render(); } catch (e) { reportErr(e); try { if (ctx.reset) ctx.reset(); else { for (let i = 0; i < 30; i++) ctx.restore(); } ctx.setTransform(1, 0, 0, 1, 0, 0); } catch (e2) { } }   // drop every save/clip left by a failed frame, or the picture freezes
  try { drawMini(); } catch (e) { reportErr(e); }
}
requestAnimationFrame(frame);
aiInit(); brainInit();
window.__game = { chars, ev, igloos, huts, TOILETS, town, startEvent, setWeather, STATS, ACHS, FIX, TRAIN, JET, snapshot, loadGame, ERRS };
