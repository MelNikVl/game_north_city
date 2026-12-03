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
    town: REG[R].name, day: gameDay(), weather: weather().ru, lang: LANG,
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
    c.plan = steps; BRAIN.stats.steps += steps.length;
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
    s.state = 'done'; BRAIN.stats.done++;
    if (a === ACT.visit && s.with) c.planTarget = s.with;
    if (s.why && Math.random() < .5) say(c, s.why, 3);
    return a;
  }
  return null;
}
function brainTick() {
  if (!BRAIN.on || !started || BRAIN.busy) return;
  const d = gameDay();
  if (d !== BRAIN.day && BRAIN.lastDay !== d) { BRAIN.lastDay = d; BRAIN.tries = 0; BRAIN.retryT = 0; for (const c of brainCast()) c.plan = null; }
  if (BRAIN.day === d || BRAIN.tries >= 2 || T < BRAIN.retryT) return;
  if (tod().name === 'night') return;      // plans are made for the day ahead, not at night
  brainAsk();
}
