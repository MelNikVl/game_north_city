// =====================================================================
// AI (optional): an evening story for each game day and talking to the animals
// =====================================================================
// Works only when the game runs from server.py with AI turned on (see ai.py).
// Otherwise nothing here shows up and the game is exactly the same.
const AI = { on: false, busy: false, lastDay: 0, why: '' };
async function aiInit() {
  try { const r = await fetch('api/ai/status', { cache: 'no-store' }); if (r.ok) { const s = await r.json(); AI.on = !!s.on; AI.why = s.why || ''; } } catch (e) { AI.on = false; }
  AI.lastDay = gameDay();
}
async function aiAsk(kind, data) {
  if (!AI.on || AI.busy) return { error: AI.busy ? 'Подожди, ИИ ещё думает…' : 'ИИ выключен' };
  AI.busy = true;
  try {
    const r = await fetch('api/ai', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, data: { ...data, lang: LANG } }) });
    return r.ok ? await r.json() : { error: 'Ошибка ' + r.status };
  } catch (e) { return { error: 'Нет связи' }; }
  finally { AI.busy = false; }
}
// at the start of each new game day, ask for a short story about the day that ended
let aiT = 5;
function aiTick() {
  if (!AI.on) return;
  aiT -= DT; if (aiT > 0) return; aiT = 5;
  const d = gameDay(); if (d <= AI.lastDay) return;
  const day = AI.lastDay; AI.lastDay = d;
  if (d - day > 1) return;   // jumped several days (a save was loaded): no story for those
  if (!started || paused) return;
  const events = STORY.filter(e => e.day === day && e.ic !== '📖').map(e => e.text);
  const busy = chars.filter(c => c.mem.some(m => m.day === day));
  const pickA = shuffle(busy.length >= 3 ? busy : chars.slice()).slice(0, 3);
  const animals = pickA.map(c => ({ name: c.name, species: c.spec.ru, traits: traitsText(c), mem: c.mem.filter(m => m.day === day).map(m => m.text) }));
  aiAsk('diary', { day, events, animals }).then(r => {
    if (!r.text) return;
    STORY.push({ day, ic: '📖', text: `Сказка дня ${day}: ${r.text}`, R: null }); if (STORY.length > 60) STORY.shift();
    toast('📖 Готова вечерняя сказка! Открой 🌍', 4);
  });
}
// "ask the animal" box inside its card
function setupTalk(box, c) {
  if (!box) return;
  if (!AI.on && AI.why === 'login') {   // a guest: AI is there, but only for players who logged in
    box.style.display = ''; box.innerHTML = `<div class="empty" style="margin:6px 0">💬 Чтобы поговорить с жителями, войди в меню ☰</div>`; return;
  }
  if (!AI.on) { box.style.display = 'none'; return; }
  box.innerHTML = `<div style="display:flex;gap:6px;margin:6px 0"><input maxlength="200" placeholder="Спроси у ${c.name}…" style="flex:1;font:inherit;padding:6px 10px;border-radius:12px;border:2px solid #cfe0ee">
    <button class="act main">💬</button></div><div class="ans" style="font-weight:700;white-space:pre-line"></div>`;
  const inp = box.querySelector('input'), ans = box.querySelector('.ans'), btn = box.querySelector('button');
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') btn.click(); });
  btn.onclick = async () => {
    const q = inp.value.trim(); if (!q) return;
    ans.textContent = `${c.name} думает… 🤔`; btn.disabled = true;
    const lacks = NEEDS.filter(([k]) => c.needs[k] < .3).map(([, , ru]) => ru.toLowerCase()).join(', ');
    const r = await aiAsk('talk', { question: q, name: c.name, species: c.spec.ru, town: REG[c.homeReg].name, traits: traitsText(c), doing: actLabel(c),
      mood: mood(c)[1], lacks, friends: bestFriends(c).map(([o]) => o.name).join(', '), memories: c.mem.map(m => m.text).join('; ') });
    btn.disabled = false;
    if (r.text) { ans.textContent = `${c.name}: ${r.text}`; say(c, r.text.length > 60 ? r.text.slice(0, 57) + '…' : r.text, 6); inp.value = ''; c.needs.social = Math.min(1, c.needs.social + .2); }
    else ans.textContent = '😶 ' + (r.error || 'Не получилось');
  };
}
