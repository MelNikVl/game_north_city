// =====================================================================
// music: the town's own tune, or internet radio by mood (Radio Browser, a free
// open catalogue of radio stations: https://www.radio-browser.info).
// Music is off until the player turns it on with 🎵.
// Only https streams the browser can play (no HLS) are used; stations in the
// player's language come first. Nothing about the player is sent: only the mood tag.
// =====================================================================
const RADIO = { audio: null, mood: null, list: [], i: 0, name: '', busy: false };
const MOODS = [
  ['kids', '🧸 Детская', ['children', 'kids']],
  ['calm', '😌 Спокойная', ['relaxing', 'ambient', 'nature']],
  ['piano', '🎹 Пианино', ['piano']],
  ['classic', '🎻 Классика', ['classical']],
  ['movie', '🎬 Мультики и кино', ['disney', 'soundtrack']],
  ['game', '🎮 Как в играх', ['video game music']],
  ['xmas', '🎄 Новогодняя', ['christmas']],
  ['jazz', '🎷 Джаз', ['jazz']],
  ['sleep', '🌙 Колыбельная', ['lullaby', 'sleep']],
];
const RB_HOSTS = ['de1.api.radio-browser.info', 'de2.api.radio-browser.info', 'fi1.api.radio-browser.info'];
const RB_LANG = { ru: 'russian', en: 'english', kk: 'kazakh', es: 'spanish', zh: 'chinese' };
async function rbGet(path) {
  for (const h of RB_HOSTS.slice().sort(() => Math.random() - .5)) {
    try { const r = await fetch(`https://${h}/json/${path}`, { cache: 'no-store' }); if (r.ok) return await r.json(); } catch (e) { }
  }
  return null;
}
async function radioPlay(mood) {
  const M = MOODS.find(m => m[0] === mood); if (!M || RADIO.busy) return;
  RADIO.busy = true; RADIO.mood = mood; toast(`📻 Ищу радио: ${M[1]}…`, 2);
  try {
    const seen = new Set(), all = [];
    for (const tag of M[2]) {
      const d = await rbGet(`stations/search?tag=${encodeURIComponent(tag)}&tagExact=true&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=60`);
      for (const s of d || []) if (!seen.has(s.stationuuid) && !s.hls && /^https:/.test(s.url_resolved || '') && /^(MP3|AAC|AAC\+|OGG)$/.test(s.codec)) { seen.add(s.stationuuid); all.push(s); }
    }
    const lang = RB_LANG[LANG] || 'english';
    const score = s => ((s.language || '').toLowerCase().includes(lang) ? 1000 : 0) + Math.log(1 + (s.clickcount || 0)) * 10 + Math.random() * 15;
    RADIO.list = all.sort((a, b) => score(b) - score(a)).slice(0, 25); RADIO.i = 0;
    if (!RADIO.list.length) { toast('Не нашлось радио — попробуй другое настроение', 3); return; }
    radioTry();
  } finally { RADIO.busy = false; }
}
function radioTry() {
  if (RADIO.i >= RADIO.list.length) { toast('Не получилось включить радио 😢', 3); radioStop(); return; }
  const s = RADIO.list[RADIO.i];
  if (!RADIO.audio) { RADIO.audio = new Audio(); RADIO.audio.volume = .55; RADIO.audio.onerror = () => { if (RADIO.mood) { RADIO.i++; radioTry(); } }; }
  if (musicOn) setMusic(false);
  RADIO.audio.src = s.url_resolved;
  RADIO.audio.play().then(() => { RADIO.name = s.name.trim(); toast(`📻 ${RADIO.name}`, 3); musicBtn(); })
    .catch(() => { if (RADIO.mood) { RADIO.i++; radioTry(); } });
}
function radioStop() { RADIO.mood = null; RADIO.name = ''; if (RADIO.audio) { RADIO.audio.pause(); RADIO.audio.removeAttribute('src'); RADIO.audio.load(); } musicBtn(); }
function musicBtn() { const b = document.getElementById('music'); b.classList.toggle('off', !musicOn && !RADIO.mood); b.textContent = RADIO.mood ? '📻' : '🎵'; b.title = RADIO.name || 'Музыка'; }
function musicMenu(anchor) {
  const now = RADIO.mood ? `📻 ${RADIO.name || '…'}` : musicOn ? '🎵 Мелодия городка' : '🔇 Музыка выключена';
  showMenu(`🎵 Музыка — ${now}`, [
    ['🎵 Мелодия городка', () => { radioStop(); setMusic(true); musicBtn(); }],
    ...MOODS.map(([k, label]) => [`📻 ${label}`, () => radioPlay(k)]),
    ...(RADIO.mood ? [['⏭ Другая станция', () => { RADIO.i++; radioTry(); }]] : []),
    ['🔇 Выключить', () => { radioStop(); setMusic(false); musicBtn(); }],
  ], anchor);
}
