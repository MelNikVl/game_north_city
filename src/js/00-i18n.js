"use strict";
// =====================================================================
// languages: the game is written in Russian; other languages are applied on output
// =====================================================================
// All game state, saves and logic stay in Russian. Text is translated at the moment it is shown:
//  - DOM text (panels, news, toasts, menus) through a MutationObserver,
//  - canvas text (signs, names, speech bubbles) through fillText/measureText,
//  - confirm()/alert() dialogs.
// Dictionaries live in src/i18n/<lang>.json (key = Russian text, {0} {1} = inserted parts)
// and are put into the page by build.py as I18N_DATA. The list of texts is made by
// tools/i18n_extract.py. A text with no translation is simply shown in Russian.
const LANGS = [['ru', 'Русский'], ['en', 'English'], ['kk', 'Қазақша'], ['es', 'Español'], ['zh', '中文']];
let LANG = (() => {
  const ok = l => LANGS.some(x => x[0] === l);
  const q = new URLSearchParams(location.search).get('lang'); if (ok(q)) return q;
  try { const s = localStorage.getItem('np_lang'); if (ok(s)) return s; } catch (e) { }
  const n = (navigator.language || 'en').slice(0, 2).toLowerCase();
  return ok(n) ? n : 'en';
})();
const I18N = (() => {
  const CYR = /[а-яё]/i, LET = /\p{L}/u, ICON = /^([^\p{L}\d\s«({]+\s+)(\p{L}[\s\S]*)$/u;
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  let dict = null, pats = [], byFirst = new Map(), outs = new Set(), cache = new Map();
  function load() {
    dict = LANG === 'ru' ? null : ((typeof I18N_DATA !== 'undefined' && I18N_DATA[LANG]) || {});
    pats = []; byFirst = new Map(); outs = new Set(); cache.clear();
    if (!dict) return;
    // labels like "📣 болеет за команду" are also shown without their icon or with another one:
    // learn the text after the icon too, when the translation starts with the same icon
    const extra = {};
    for (const k in dict) {
      const m = ICON.exec(k), v = dict[k];
      if (m && v.startsWith(m[1]) && !(m[2] in dict)) extra[m[2]] = v.slice(m[1].length);
    }
    dict = Object.assign({}, extra, dict);
    for (const k in dict) {
      outs.add(dict[k]);
      if (/\{\d+\}/.test(k)) {
        const lits = k.split(/\{\d+\}/);
        if (!CYR.test(lits.join(''))) continue;       // "{0} {1}" says nothing about the language
        pats.push({ k, re: new RegExp('^' + lits.map(esc).join('([\\s\\S]*?)') + '$'), out: dict[k], w: lits.join('').length });
      } else {
        const c = k[0]; if (!byFirst.has(c)) byFirst.set(c, []); byFirst.get(c).push(k);
      }
    }
    pats.sort((a, b) => b.w - a.w);
    for (const l of byFirst.values()) l.sort((a, b) => b.length - a.length);
  }
  // known pieces glued together in code ("Сейчас: " + label): replace each known piece in place
  function seg(s) {
    let out = '', i = 0;
    while (i < s.length) {
      let hit = null;
      if (i === 0 || !LET.test(s[i - 1])) {
        const list = byFirst.get(s[i]);
        if (list) for (const k of list) {
          if (!s.startsWith(k, i)) continue;
          const after = s[i + k.length];
          if (after === undefined || !LET.test(after) || !LET.test(k[k.length - 1])) { hit = k; break; }
        }
      }
      if (hit) { out += dict[hit]; i += hit.length; } else { out += s[i]; i++; }
    }
    return out;
  }
  function tr1(s) {
    if (dict[s] !== undefined) return dict[s];
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    if (m[1] || m[3]) return m[1] + tr(m[2]) + m[3];
    for (const p of pats) {
      const mm = p.re.exec(s);
      if (mm) return p.out.replace(/\{(\d+)\}/g, (_, i) => tr(mm[+i + 1] || ''));
    }
    const ic = ICON.exec(s);                 // "🌴 " + a known text: keep the icon, translate the rest
    if (ic) { const r = tr(ic[2]); if (r !== ic[2]) return ic[1] + r; }
    const ic2 = /^([^\p{L}\d\s«({]+\s+)([^\p{L}\d\s«({]+\s+\p{L}[\s\S]*)$/u.exec(s);   // two icons in front
    if (ic2) { const r = tr(ic2[2]); if (r !== ic2[2]) return ic2[1] + r; }
    if (s.includes('\n')) return s.split('\n').map(tr).join('\n');
    return seg(s);
  }
  function tr(s) {
    if (!dict || typeof s !== 'string' || !CYR.test(s) || outs.has(s)) return s;
    let r = cache.get(s);
    if (r === undefined) { r = tr1(s); if (cache.size > 6000) cache.clear(); cache.set(s, r); }
    return r;
  }
  // ---- DOM ----
  const src = new WeakMap();   // text node / element -> what it showed in Russian and what we put instead
  const SKIP = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  function doText(n) {
    if (n.parentNode && SKIP[n.parentNode.nodeName]) return;   // a script's own text is code, not words
    const v = n.data, o = src.get(n);
    if (o && o[1] === v) return;
    const out = tr(v); src.set(n, [v, out]); if (out !== v) n.data = out;
  }
  const ATTRS = ['title', 'placeholder'];
  function doAttr(e, a) {
    const v = e.getAttribute(a); if (v == null) return;
    let o = src.get(e); if (!o) src.set(e, o = {});
    if (o[a] && o[a][1] === v) return;
    const out = tr(v); o[a] = [v, out]; if (out !== v) e.setAttribute(a, out);
  }
  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    for (const a of ATTRS) if (root.hasAttribute(a)) doAttr(root, a);
    for (let c = root.firstChild; c; c = c.nextSibling) walk(c);
  }
  // after a language change: put the Russian back everywhere, then translate again
  function rewalk(root) {
    if (root.nodeType === 3) { const o = src.get(root); if (o && o[1] === root.data) { src.delete(root); root.data = o[0]; } return doText(root); }
    if (root.nodeType !== 1 || root.tagName === 'SCRIPT' || root.tagName === 'STYLE') return;
    const o = src.get(root);
    if (o) for (const a of ATTRS) if (o[a] && o[a][1] === root.getAttribute(a)) { root.setAttribute(a, o[a][0]); delete o[a]; }
    for (const a of ATTRS) if (root.hasAttribute(a)) doAttr(root, a);
    for (let c = root.firstChild; c; c = c.nextSibling) rewalk(c);
  }
  const mo = new MutationObserver(recs => {
    for (const r of recs) {
      if (r.type === 'characterData') doText(r.target);
      else if (r.type === 'attributes') doAttr(r.target, r.attributeName);
      else for (const n of r.addedNodes) walk(n);
    }
  });
  // ---- canvas & dialogs ----
  const P = CanvasRenderingContext2D.prototype, fill = P.fillText, stroke = P.strokeText, meas = P.measureText;
  P.fillText = function (t, ...a) { return fill.call(this, tr(t), ...a); };
  P.strokeText = function (t, ...a) { return stroke.call(this, tr(t), ...a); };
  P.measureText = function (t) { return meas.call(this, tr(t)); };
  const conf = window.confirm.bind(window), al = window.alert.bind(window);
  window.confirm = m => conf(tr(m)); window.alert = m => al(tr(m));

  function apply() {
    document.documentElement.lang = LANG;
    document.title = LANG === 'ru' ? 'Северный городок' : tr('Северный городок');
    document.querySelectorAll('[data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === LANG));
  }
  function start() {
    load(); walk(document.body); apply();
    mo.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-lang]'); if (b) set(b.dataset.lang); });
  }
  function set(l) {
    if (l === LANG || !LANGS.some(x => x[0] === l)) return;
    LANG = l; try { localStorage.setItem('np_lang', l); } catch (e) { }
    load(); rewalk(document.body); apply();
  }
  // for checking translations from the console: which dictionary entry a text matches
  const why = s => dict && (dict[s] !== undefined ? 'exact' : (pats.find(p => p.re.test(s)) || {}).k || 'pieces');
  return { tr, set, start, why };
})();
const tl = s => I18N.tr(s);
// buttons for choosing a language (their labels are never translated: each is in its own language)
const langPicker = () => `<div class="langs">${LANGS.map(([k, n]) => `<button class="lang${k === LANG ? ' on' : ''}" data-lang="${k}">${n}</button>`).join('')}</div>`;
I18N.start();
