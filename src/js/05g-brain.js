// =====================================================================
// the world's brain (AI): morning plans for the animals
// =====================================================================
// The AI only suggests; the game decides. Each morning a few animals of a town get a plan
// of 2–3 steps ("morning: tea with Lyalya, day: build a house"). chooseActivity takes a step
// only when its time of day has come and the activity is possible right now (act.can);
// night, storms and tiredness still come first. With no answer (no login, no key, no network)
// nothing changes: the animals live by the usual rules.
// MVP: northern town, first 5 animals. ?brain=0 turns it off.
const BRAIN = { on: false, town: 'N', size: 5, day: 0, busy: false, tries: 0, retryT: 0,
  stats: { asked: 0, ok: 0, fail: 0, steps: 0, done: 0, skipped: 0 }, last: null };
const brainCast = () => chars.filter(c => c.homeReg === BRAIN.town && !c.newcomer).slice(0, BRAIN.size);
async function brainInit() {
  if (Q.get('brain') === '0') return;
  try { const r = await fetch('api/brain/status', { cache: 'no-store' }); if (r.ok) BRAIN.on = !!(await r.json()).on; } catch (e) { BRAIN.on = false; }
}
function brainState() {
  const R = BRAIN.town, cast = brainCast();
  const acts = Object.values(ACT).filter(a => a.auto !== false && !a.event && a.short && cast.some(c => rg(c) === R && regionOk(a, c)))
    .map(a => ({ k: a.key, n: a.short }));
  const short = Object.keys(RES).filter(k => STORE[R][k] < RES[k].target * .4).map(k => RES[k].ru);
  return {
    town: REG[R].name, day: gameDay(), weather: weather(R).ru, lang: LANG,
    store: Object.fromEntries(Object.keys(RES).map(k => [RES[k].ru, Math.round(STORE[R][k])])), short,
    news: STORY.filter(e => e.R === R || !e.R).slice(-6).map(e => e.text),
    acts, townsfolk: chars.filter(c => c.homeReg === R && !c.hidden).map(c => c.name),
    chars: cast.map(c => ({ id: c.id, name: c.name, species: c.spec.ru, traits: c.traits.map(t => TRAITS[t] ? TRAITS[t].ru : t),
      needs: Object.fromEntries(NEEDS.map(([k]) => [k, Math.round(c.needs[k] * 100) / 100])),
      friends: bestFriends(c, 4).map(([o]) => o.name), mem: c.mem.slice(-5).map(m => m.text) })),
  };
}
async function brainAsk() {
  BRAIN.busy = true; BRAIN.tries++; BRAIN.stats.asked++;
  const day = gameDay(); let res = null;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 40000);
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'plan', data: brainState() }) });
    clearTimeout(to); res = r.ok ? await r.json() : null;
  } catch (e) { res = null; }
  BRAIN.busy = false; BRAIN.last = res;
  if (!res || !res.plans) { BRAIN.stats.fail++; BRAIN.retryT = T + 90; if (res && res.error === 'limit') BRAIN.tries = 9; return; }
  if (gameDay() !== day) return;            // the answer came too late: that day is over
  BRAIN.stats.ok++; BRAIN.day = day;
  brainApply(res);
}
// check every step against the game once more and give it to the animal
function brainApply(res) {
  const byName = new Map(chars.map(c => [c.name, c])), cast = new Set(brainCast());
  for (const p of res.plans) {
    const c = chars[p.id]; if (!c || !cast.has(c)) continue;
    const steps = [];
    for (const s of p.steps) {
      const a = ACT[s.act]; if (!a || a.auto === false || a.event) continue;
      const f = s.with ? byName.get(s.with) : null;
      steps.push({ when: s.when, act: a, with: f && f !== c ? f : null, why: s.why, state: 'wait' });
    }
    const kept = (c.plan || []).filter(s => s.promise && s.state === 'wait');
    c.plan = [...kept, ...steps]; BRAIN.stats.steps += steps.length;
    if (steps.length) chronicle('🧠', `План на день — ${c.name}: ${steps.map(s => `${s.act.icon} ${s.act.short}${s.with ? ' (' + s.with.name + ')' : ''}`).join(', ')}`, BRAIN.town);
  }
  if (res.thought) chronicle('💭', res.thought, BRAIN.town);
}
// called from chooseActivity: the next planned step whose time has come, if it is possible now
function brainPick(c) {
  if (!c.plan || !c.plan.length) return null;
  const now = tod().name, order = ['morning', 'day', 'evening', 'night'], i = order.indexOf(now);
  for (const s of c.plan) {
    if (s.state !== 'wait') continue;
    const si = order.indexOf(s.when);
    if (si < i - 1) { s.state = 'missed'; BRAIN.stats.skipped++; continue; }   // its time is long gone (a morning step may still run by day)
    if (si > i) return null;                                               // later today
    const a = s.act;
    const ok = regionOk(a, c) && (s.with && a === ACT.visit ? a.can(c, s.with) : a.can(c));
    if (!ok) { if (si < i) { s.state = 'missed'; BRAIN.stats.skipped++; continue; } return null; }   // not possible yet: try again a bit later
    s.state = 'done'; BRAIN.stats.done++; if (s.promise) { TALK.stats.kept++; say(c, s.why || 'Я обещал(а) прийти!', 3); }
    if (a === ACT.visit && s.with) c.planTarget = s.with;
    if (s.why && !s.promise && Math.random() < .5) say(c, s.why, 3);
    return a;
  }
  return null;
}
function brainTick() {
  talkTick();
  if (!BRAIN.on || !started || BRAIN.busy) return;
  const d = gameDay();
  if (BRAIN.lastDay !== d) { BRAIN.lastDay = d; BRAIN.tries = 0; BRAIN.retryT = 0; DIRECTOR.tries = 0; DIRECTOR.retryT = 0; brainNewDay(); directorMorning(); }
  directorTick(); if (BRAIN.busy) return;
  if (BRAIN.day === d || BRAIN.tries >= 2 || T < BRAIN.retryT) return;
  if (tod(BRAIN.town).name === 'night') return;      // plans are made for the day ahead, not at night
  brainAsk();
}

// ---------- talks: two animals have tea, the AI writes their talk ----------
// At most one talk per ~45 s of play, only in the town on screen, at most 10 a day.
// The answer brings a few lines (shown as speech bubbles while they sit at the table),
// what each one remembers, a friendship change, maybe a promise to meet tomorrow.
const TALK = { nextT: 30, day: 0, n: 0, busy: false, q: [], stats: { asked: 0, ok: 0, fail: 0, promises: 0, kept: 0 } };
const MEM_MAX = 10;
function rememberText(c, ic, text) { c.mem.push({ day: gameDay(), ic, text }); while (c.mem.length > MEM_MAX) c.mem.shift(); }
async function brainMeet(guest, host) {
  if (!BRAIN.on || TALK.busy || T < TALK.nextT || rg(guest) !== viewRegion()) return;
  const d = gameDay(); if (TALK.day !== d) { TALK.day = d; TALK.n = 0; } if (TALK.n >= 10) return;
  TALK.busy = true; TALK.n++; TALK.nextT = T + 45; TALK.stats.asked++;
  const R = rg(guest), who = [guest, host].map(c => ({ name: c.name, species: c.spec.ru, traits: c.traits.map(t => TRAITS[t] ? TRAITS[t].ru : t),
    mood: mood(c)[1], lacks: NEEDS.filter(([k]) => c.needs[k] < .3).map(([, , ru]) => ru.toLowerCase()).join(', '), mem: c.mem.slice(-5).map(m => m.text) }));
  let res = null;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 30000);
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'meet', data: { town: REG[R].name, rel: relOf(guest, host), lang: LANG,
        news: STORY.filter(e => e.R === R).slice(-4).map(e => e.text), who } }) });
    clearTimeout(to); res = r.ok ? await r.json() : null;
  } catch (e) { res = null; }
  TALK.busy = false;
  if (!res || !res.lines) { TALK.stats.fail++; return; }
  TALK.stats.ok++;
  const byName = { [guest.name]: guest, [host.name]: host };
  let at = T + .3;
  for (const ln of res.lines) { const c = byName[ln.who]; if (c) { TALK.q.push({ c, text: ln.say, at }); at += 3.4; } }
  for (const [n, text] of Object.entries(res.mem || {})) if (byName[n]) rememberText(byName[n], '💬', text);
  if (res.rel > 0) befriend(guest, host, res.rel); else if (res.rel < 0) { guest.rel[host.id] = Math.max(0, relOf(guest, host) + res.rel); host.rel[guest.id] = Math.max(0, relOf(host, guest) + res.rel); }
  if (res.promise && byName[res.promise.who]) {
    const c = byName[res.promise.who], o = c === guest ? host : guest;
    c.planNext = { when: res.promise.when, act: ACT.visit, with: o, why: '', state: 'wait', promise: true }; TALK.stats.promises++;
  }
  if (res.news) chronicle('💬', res.news, R);
}
// bubbles one after another; a line is dropped if the animal is far from the one it talks to
function talkTick() {
  for (let i = TALK.q.length - 1; i >= 0; i--) {
    const x = TALK.q[i]; if (T < x.at) continue;
    TALK.q.splice(i, 1);
    if (T - x.at < 20 && !x.c.sleeping) { say(x.c, x.text, 3.2); feedAdd('talk', x.text, rg(x.c), x.c.name); }
  }
}
// a promise made yesterday becomes the first step of today's plan
function brainNewDay() {
  for (const c of chars) {
    const p = c.planNext; c.planNext = null;
    c.plan = p && p.with && !p.with.hidden ? [p] : null;
  }
}

// ---------- the world director: once a day, in the evening, a smarter model reads the day ----------
// It writes the evening news, starts rumours (they go into animals' memories, so tomorrow's
// plans follow them), picks events from the game's own list for tomorrow morning and asks
// the towns a question to think about. Every id and name is checked again here.
const DIRECTOR = { day: 0, busy: false, tries: 0, retryT: 0, pending: [], last: null, stats: { asked: 0, ok: 0, fail: 0, news: 0, rumors: 0, incidents: 0 } };
const INC_ABOUT = { harvest: 'тёплое солнце: урожай зерна вдвое больше', pests: 'гусеницы на огороде: урожай меньше', fishrun: 'косяк рыбы у берега: улов вдвое',
  trader: 'торговый корабль привозит то, чего нет', party: 'праздник для грустного городка', treasure: 'кто-то находит клад для общего склада', storm: 'буря на севере' };
function directorState() {
  const d = gameDay(), towns = {};
  for (const R of REGS) {
    const home = homesOf(R);
    towns[R] = { name: REG[R].name, mood: Math.round(townMood(R) * 100) / 100,
      store: Object.fromEntries(Object.keys(RES).map(k => [RES[k].ru, Math.round(STORE[R][k])])),
      short: Object.keys(RES).filter(k => STORE[R][k] < RES[k].target * .4).map(k => RES[k].ru),
      events: STORY.filter(e => e.day === d && e.R === R).slice(-10).map(e => e.text),
      sad: home.filter(c => mood(c)[0] === '😟').map(c => c.name),
      quarrels: [...new Set(home.filter(c => c.makeUpWith).map(c => [c.name, c.makeUpWith.name].sort().join(' и ')))],
      names: home.filter(c => !c.hidden).map(c => c.name),
      incidents: INCIDENTS.filter(i => INC_ABOUT[i.id] && i.w(R) > 0).map(i => i.id) };
    Object.assign(towns[R], projectInfo(R));   // big town jobs (05h-bridge.js)
  }
  return { day: d, lang: LANG, towns, catalog: INC_ABOUT, project_catalog: PROJ_ABOUT };
}
async function directorAsk() {
  DIRECTOR.busy = true; DIRECTOR.tries++; DIRECTOR.stats.asked++;
  const day = gameDay(); let res = null;
  try {
    const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 150000);
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', signal: ctl.signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind: 'director', data: directorState() }) });
    clearTimeout(to); res = r.ok ? await r.json() : null;
  } catch (e) { res = null; }
  DIRECTOR.busy = false; DIRECTOR.last = res;
  if (!res || res.error) { DIRECTOR.stats.fail++; DIRECTOR.retryT = T + 60; if (res && res.error === 'limit') DIRECTOR.tries = 9; return; }
  if (gameDay() !== day) return;
  DIRECTOR.day = day; DIRECTOR.stats.ok++;
  for (const n of res.news || []) { chronicle(n.ic, n.text, n.town); DIRECTOR.stats.news++; }
  const byName = new Map(chars.map(c => [c.name, c]));
  for (const r of res.rumors || []) for (const n of r.to) {
    const c = byName.get(n); if (!c || c.homeReg !== r.town) continue;
    rememberText(c, '🗣️', `Слух: ${r.text}`); DIRECTOR.stats.rumors++;
  }
  if (res.question) chronicle('❓', res.question.text, res.question.town);
  if (res.project) projectStart(res.project.id, res.project.why);
  DIRECTOR.pending = (res.incidents || []).slice(0, 2);   // they happen tomorrow morning
}
// morning: the director's events for today (if they still make sense)
function directorMorning() {
  const list = DIRECTOR.pending; DIRECTOR.pending = [];
  for (const x of list) {
    const inc = INCIDENTS.find(i => i.id === x.id);
    if (!inc || !REGS.includes(x.town) || !(inc.w(x.town) > 0)) continue;
    try { if (inc.run(x.town) !== false) { lastInc = inc.id; DIRECTOR.stats.incidents++; storyT = Math.max(storyT, 150); } } catch (e) { reportErr(e); }
  }
}
function directorTick() {
  if (DIRECTOR.busy || DIRECTOR.day === gameDay() || DIRECTOR.tries >= 2 || T < DIRECTOR.retryT) return;
  if (tod().name !== 'evening') return;
  directorAsk();
}
