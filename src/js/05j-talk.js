// =====================================================================
// more talk: short exchanges at holidays and contests, friends greeting
// each other in the street, and birthday wishes and stories about the
// birthday animal (written by the AI when it is on, otherwise from templates).
// Lines are spoken in speech bubbles one after another and go to the feed.
// =====================================================================
const ETALK = { q: [], nextT: 10, bday: null, bdayQ: [], asked: false, stats: { lines: 0, ai: 0 } };
function sayLine(c, text) {
  if (!c || c.hidden || c.sleeping) return;
  say(c, text, Math.min(5, 2.6 + text.length * .03)); ETALK.stats.lines++;
  if (rg(c) === viewRegion()) feedAdd('talk', text, rg(c), c.name);
}
function talkQueue(lines) { let at = T + .3; for (const [c, text] of lines) { if (c && text) { ETALK.q.push({ c, text, at }); at += 2.4 + text.length * .035; } } }
const hasT = (c, t) => c.traits && c.traits.includes(t);
const pickOf = a => a[Math.floor(Math.random() * a.length)];
// who takes part in the holiday that is on in town R
function evPeople(R) {
  return chars.filter(c => !c.hidden && !c.inside && !c.sleeping && rg(c) === R && c.act && (c.act.event === ev.type || c.act === ACT[ev.type]));
}
function pairFrom(L) {
  if (L.length < 2) return null;
  const a = pickOf(L); let b = null, bd = 600;
  for (const o of L) if (o !== a) { const d = dist(a.x, a.y, o.x, o.y); if (d < bd) { bd = d; b = o; } }
  return [a, b || pickOf(L.filter(o => o !== a))];
}
const contestants = () => (ev.race && ev.race.racers && ev.race.racers.length ? ev.race.racers : ev.cont && ev.cont.players && ev.cont.players.length ? ev.cont.players : []).filter(c => c && !c.hidden);
// ---------- holidays ----------
const EV_TALK = {
  newyear: (A, B) => pickOf([
    [[A, `${B.name}, что загадаешь в Новый год?`], [B, pickOf(['Чтобы снега было много-много!', 'Новые санки!', 'Чтобы все-все дружили!', 'Большую коробку конфет!'])]],
    [[A, 'Смотри, какая ёлка!'], [B, 'Самая красивая на свете!']],
    [[A, `С Новым годом, ${B.name}!`], [B, `И тебя, ${A.name}! Ура!`]],
    [[A, 'Слышишь? Скоро часы пробьют двенадцать!'], [B, 'Загадываем желание!']]]),
  fair: (A, B) => pickOf([
    [[A, `${B.name}, что купишь на ярмарке?`], [B, pickOf(['Пряник с глазурью!', 'Тёплый шарф!', 'Игрушку на ёлку!', 'Кружку какао!'])]],
    [[A, 'Какие тут огоньки!'], [B, 'Как в сказке!']],
    [[A, 'Я купил(а) подарок маме!'], [B, 'А я — бабушке!']]]),
  fest: (A, B) => pickOf([
    [[A, `${B.name}, сколько блинов съел(а)?`], [B, pickOf(['Уже пятый!', 'Сбился со счёта!', 'Ещё один — и хватит!'])]],
    [[A, 'Прощай, зима!'], [B, 'Здравствуй, весна!']],
    [[A, 'Блин со сметаной или с вареньем?'], [B, 'С вареньем, конечно!']]]),
  movie: (A, B) => pickOf([
    [[A, 'Тсс, начинается!'], [B, 'У меня есть попкорн!']],
    [[A, `${B.name}, тебе страшно?`], [B, 'Ни капельки! Ну… чуть-чуть.']],
    [[A, 'Какой смешной мультик!'], [B, 'Ха-ха-ха!']]]),
  carnival: (A, B) => pickOf([
    [[A, `${B.name}, какой красивый костюм!`], [B, 'Спасибо! Сам(а) придумал(а)!']],
    [[A, 'Слышишь барабаны?'], [B, 'Пойдём танцевать!']],
    [[A, 'Угадай, кто под маской?'], [B, `Это же ${A.name}!`]]]),
  campfire: (A, B, X) => pickOf([
    [[A, 'Хочешь, расскажу страшилку?'], [B, 'Только не очень страшную!']],
    [[A, `${X.name} говорит, что в лесу живёт добрый великан.`], [B, 'Вот бы его увидеть!']],
    [[A, 'Смотри, искры летят к звёздам!'], [B, 'Как красиво…']]]),
  cheer: (A, B, X) => pickOf([
    [[A, `Давай, ${X.name}! Ты сможешь!`], [B, `${X.name} быстрее всех!`]],
    [[A, 'Кто победит, как думаешь?'], [B, `Конечно, ${X.name}!`]],
    [[A, `${X.name}, вперёд!`], [B, 'Ура-а-а!']]]),
};
for (const k of ['sports', 'volleycup', 'surfcup', 'snorkel']) EV_TALK[k] = EV_TALK.cheer;
function eventTalk(R) {
  if (ev.type === 'birthday') return bdayTalk();
  const f = EV_TALK[ev.type]; if (!f) return false;
  const P = evPeople(R), pr = pairFrom(P); if (!pr) return false;
  const cs = contestants().filter(c => !pr.includes(c)), X = cs.length ? pickOf(cs) : pickOf(chars.filter(c => !c.hidden && rg(c) === R && !pr.includes(c))) || pr[1];
  talkQueue(f(pr[0], pr[1], X)); return true;
}
// ---------- friends meeting in the street ----------
function friendsTalk(R) {
  const L = chars.filter(c => !c.hidden && !c.inside && !c.sleeping && !c.bubble && rg(c) === R && (c.pose === 'walk' || c.pose === 'stand'));
  for (const a of L) for (const b of L) {
    if (a === b || dist(a.x, a.y, b.x, b.y) > 200) continue;
    const r = a.rel[chars.indexOf(b)] || 0; if (r < .25) continue;
    talkQueue(pickOf([
      [[a, `Привет, ${b.name}!`], [b, `Привет, ${a.name}! Куда идёшь?`], [a, pickOf(['По делам! Увидимся!', 'Гуляю! Пойдём вместе?', 'Секрет! Потом расскажу!'])]],
      [[a, `${b.name}, заходи вечером на чай!`], [b, 'Обязательно приду!']],
      [[a, 'Какая сегодня погода!'], [b, pickOf(['Самое время гулять!', 'Мне нравится!'])]],
      [[a, `${b.name}, ты мой лучший друг!`], [b, 'И ты мой!']]]));
    return true;
  }
  return false;
}
// ---------- birthday: wishes and stories ----------
const WISH_BY_TRAIT = { sporty: '{0}, желаю всегда прибегать первым!', smart: '{0}, желаю узнать всё-всё на свете!', cheerful: '{0}, никогда не переставай смеяться!',
  kind: '{0}, ты самый добрый — оставайся таким!', worker: '{0}, пусть всё-всё получается!', lazy: '{0}, желаю мягкую подушку и сладкие сны!',
  naughty: '{0}, желаю весёлых проказ — только добрых!', shy: '{0}, не стесняйся — мы тебя очень любим!', helper: '{0}, спасибо, что всегда помогаешь!',
  sweet: '{0}, желаю гору пирожных!', curious: '{0}, желаю найти настоящий клад!', pretty: '{0}, ты сегодня самый нарядный!' };
const WISHES = ['{0}, желаю тебе самый большой торт на свете!', '{0}, пусть у тебя будет много-много друзей!', '{0}, желаю, чтобы каждый день был как праздник!',
  '{0}, пусть все твои мечты сбудутся!', '{0}, желаю тёплого солнышка и вкусных пирогов!'];
const BDAY_STORIES = ['Говорят, {0} умеет обгонять ветер!', 'А я знаю секрет: {0} разговаривает с птичками!', 'Помните, как {0} всех рассмешил(а) на площади? Ха-ха!',
  '{0} однажды поделился(ась) со мной последним пирожком!', 'Говорят, {0} видел(а) настоящую падающую звезду!', '{0} знает самые интересные сказки!',
  'Однажды {0} помог(ла) мне найти потерянную варежку!'];
const HOST_REPLY = ['Спасибо, друзья!', 'Ой, как приятно!', 'Я вас всех люблю!', 'Ха-ха, это правда было!', 'Это лучший день рождения!'];
const fill = (t, n) => t.replace('{0}', n);
function bdayTalk() {
  const host = ev.who; if (!host) return false;
  const guests = (ev.guests || []).filter(c => c && !c.hidden && c.act === ACT.birthday && dist(c.x, c.y, host.x, host.y) < 700);
  if (ETALK.bday !== ev || ETALK.bdayHost !== ev.who) { ETALK.bday = ev; ETALK.bdayHost = ev.who; ETALK.bdayQ = []; ETALK.asked = false; ETALK.said = new Set(); ETALK.used = new Set(); }
  if (!guests.length) return false;
  if (!ETALK.asked && guests.length >= 2 && BRAIN.on) { ETALK.asked = true; partyAsk(host, guests); }
  if (ETALK.bdayQ.length) { const n = ETALK.bdayQ.splice(0, 2); talkQueue(n); return true; }   // the AI's lines, two at a time
  // templates: a guest who has not spoken yet wishes something or tells a story; the host answers now and then
  const fresh = guests.filter(c => !ETALK.said.has(c)), g = fresh.length ? pickOf(fresh) : pickOf(guests); ETALK.said.add(g);
  const tr = (host.traits || []).filter(t => WISH_BY_TRAIT[t]), story = Math.random() < .4;
  ETALK.used = ETALK.bday === ev && ETALK.used ? ETALK.used : new Set();
  const fresh2 = L => { const f = L.filter(t => !ETALK.used.has(t)); return pickOf(f.length ? f : L); };
  const tmpl = story ? fresh2(BDAY_STORIES) : tr.length && Math.random() < .5 && !ETALK.used.has(WISH_BY_TRAIT[tr[0]]) ? WISH_BY_TRAIT[pickOf(tr)] : fresh2(WISHES);
  ETALK.used.add(tmpl); const line = fill(tmpl, host.name);
  talkQueue(Math.random() < .5 ? [[g, line], [host, pickOf(HOST_REPLY)]] : [[g, line]]);
  return true;
}
async function partyAsk(host, guests) {
  const byName = new Map([host, ...guests].map(c => [c.name, c]));
  try {
    const r = await fetch('api/brain', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'party', data: {
      lang: LANG, town: REG[rg(host)].name, guests: guests.map(c => c.name),
      host: { name: host.name, species: host.spec.ru, traits: host.traits.map(t => TRAITS[t] ? TRAITS[t].ru : t), mem: host.mem.map(m => m.text), friends: bestFriends(host).map(([o]) => o.name) } } }) });
    const res = r.ok ? await r.json() : null;
    if (!res || res.error || ev.type !== 'birthday' || ev.who !== host) return;
    ETALK.bdayQ = res.lines.map(l => [byName.get(l.who), l.say]).filter(x => x[0]); ETALK.stats.ai++;
  } catch (e) { }
}
// ---------- the loop ----------
function etalkTick() {
  while (ETALK.q.length && T >= ETALK.q[0].at) { const x = ETALK.q.shift(); sayLine(x.c, x.text); }
  if (ETALK.q.length || T < ETALK.nextT || !started) return;
  const R = viewRegion();
  if ((ev.type && evRegion() === R)) { ETALK.nextT = T + rnd(4, 7); if (eventTalk(R)) return; }
  ETALK.nextT = T + rnd(7, 12);
  if (!isNight(R) && !friendsTalk(R)) moreTalk(R);
}
