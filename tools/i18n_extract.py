#!/usr/bin/env python3
"""Collects every Russian text from src/ into tools/i18n/catalog.json.

String and template literals are cut into pieces at HTML tags; each piece with
Cyrillic becomes one catalog entry. `${...}` parts become {0}, {1}, ... so the
runtime (src/js/00-i18n.js) can match finished text like "Умка ловит рыбу"
against "{0} ловит рыбу". Run after changing texts:  python3 tools/i18n_extract.py
"""
import glob, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CYR = re.compile('[а-яА-ЯёЁ]')
TAG = re.compile(r'<[^>]*>')
SKIP = {'(^|[^А-Яа-яЁёA-Za-z])', '(?=[^А-Яа-яЁёA-Za-z]|$)', 'пешеходный мост через горную речку: соседям с разных берегов ходить друг к другу ближе; строят из брёвен со склада',
        'Речка делит городок на два берега. Пешеходных мостов: {0}. Вчера жители прошли лишних {1} шагов в обход.', 'мост через речку: {0}/{1} 🪵', 'з',
        # sent only to the AI, never shown (05g-brain.js INC_ABOUT)
        'тёплое солнце: урожай зерна вдвое больше', 'гусеницы на огороде: урожай меньше', 'косяк рыбы у берега: улов вдвое',
        'торговый корабль привозит то, чего нет', 'праздник для грустного городка', 'кто-то находит клад для общего склада', 'буря на севере',
        # the AI town host's menu (05g-brain.js pulseMenu), sent only to the AI
        'представление в театре парка (play — спектакль, magic — фокусы, concert — концерт)', 'посиделки с историями у костра или в беседке',
        'урок рисования, первый — учитель', 'общие игры: море волнуется, прятки, догонялки', 'клуб изобретателей: собрать новое из конструктора',
        'пойти вместе кататься в парк развлечений', 'первый идёт в гости ко второму', 'помирить двоих из quarrels: посидеть вместе', 'ярмарка на площади'}                 # a keyboard key (pause on Russian layout), not a word
EXTRA = ['Сохранения']       # shown on its own when a template's parts are empty


def literals(src):
    """Yield (kind, parts) for each string literal. parts: list of str | None (None = ${...})."""
    i, n = 0, len(src)
    prev = ''  # last significant char, to tell a regex from a division
    while i < n:
        ch = src[i]
        if src.startswith('//', i):
            i = src.find('\n', i); i = n if i < 0 else i; continue
        if src.startswith('/*', i):
            i = src.find('*/', i + 2) + 2; continue
        if ch in '\'"':
            j, buf = i + 1, []
            while src[j] != ch:
                if src[j] == '\\': buf.append(src[j:j + 2]); j += 2
                else: buf.append(src[j]); j += 1
            yield [''.join(buf)]; i = j + 1; prev = 'a'; continue
        if ch == '`':
            parts, buf, j = [], [], i + 1
            while src[j] != '`':
                if src[j] == '\\': buf.append(src[j:j + 2]); j += 2
                elif src.startswith('${', j):
                    parts.append(''.join(buf)); buf = []; parts.append(None)
                    depth, j = 1, j + 2
                    inner_start = j
                    while depth:
                        c = src[j]
                        if c in '\'"`':   # skip nested literal
                            sub = src[j:]
                            k = 1
                            while sub[k] != c:
                                if sub[k] == '\\': k += 1
                                elif c == '`' and sub.startswith('${', k):
                                    d2, k = 1, k + 2
                                    while d2:
                                        if sub[k] == '{': d2 += 1
                                        elif sub[k] == '}': d2 -= 1
                                        k += 1
                                    continue
                                k += 1
                            # nested literals are collected too
                            for x in literals(src[j:j + k + 1]): yield x
                            j += k + 1; continue
                        if c == '{': depth += 1
                        elif c == '}': depth -= 1
                        j += 1
                else: buf.append(src[j]); j += 1
            parts.append(''.join(buf)); yield parts; i = j + 1; prev = 'a'; continue
        if ch == '/' and prev in '(,=:[!&|?{};+-*%<>~^' + '\n':
            # regex literal
            j, cls = i + 1, False
            while True:
                c = src[j]
                if c == '\\': j += 2; continue
                if c == '[': cls = True
                elif c == ']': cls = False
                elif c == '/' and not cls: break
                elif c == '\n': break
                j += 1
            i = j + 1; prev = 'a'; continue
        if not ch.isspace(): prev = ch if not (ch.isalnum() or ch in '_$)') else 'a'
        if ch == ')' or ch == ']': prev = 'a'
        i += 1


def pieces(parts):
    """Turn literal parts into catalog patterns, split at HTML tags."""
    s, k = '', 0
    for p in parts:
        if p is None: s += '\x00'
        else: s += p
    out = []
    chunks = TAG.split(s)
    for tag in TAG.findall(s):   # tooltips and input hints inside tags are shown too
        chunks += re.findall(r'(?:title|placeholder)="([^"]*)"', tag)
    for chunk in chunks:
        if not CYR.search(chunk): continue
        k = 0
        def ph(_):
            nonlocal k; k += 1; return '{%d}' % (k - 1)
        pat = re.sub('\x00', ph, chunk.replace('\\n', '\n').replace("\\'", "'").replace('\\"', '"'))
        pat = pat.strip(' ')
        if pat and pat not in SKIP: out.append(pat)
    return out


def main():
    files = sorted(glob.glob(os.path.join(ROOT, 'src', 'js', '*.js')))
    files = [f for f in files if not os.path.basename(f).startswith('00-i18n')]
    seen, where = [], {}
    for fn in files + [os.path.join(ROOT, 'src', 'index.template.html')]:
        src = open(fn, encoding='utf-8').read()
        if fn.endswith('.html'):
            src = re.sub(r'<script>.*?</script>', '', src, flags=re.S)
            items = [[t] for t in re.findall(r'>([^<]+)<', src)] + [[t] for t in re.findall(r'(?:title|placeholder)="([^"]+)"', src)]
        else:
            items = literals(src)
        for parts in items:
            for p in pieces(parts):
                if p not in where:
                    seen.append(p); where[p] = os.path.basename(fn)
    for p in EXTRA:
        if p not in where: seen.append(p); where[p] = '(extra)'
    out = os.path.join(ROOT, 'tools', 'i18n', 'catalog.json')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    json.dump([{'ru': p, 'file': where[p]} for p in seen], open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print(len(seen), 'строк ->', out)



def check():
    """Show what is missing in each src/i18n/<lang>.json and which keys are no longer used."""
    cat = [x['ru'] for x in json.load(open(os.path.join(ROOT, 'tools', 'i18n', 'catalog.json'), encoding='utf-8'))]
    cs = set(cat)
    for fn in sorted(glob.glob(os.path.join(ROOT, 'src', 'i18n', '*.json'))):
        d = json.load(open(fn, encoding='utf-8'))
        miss = [k for k in cat if not d.get(k)]
        stale = [k for k in d if k not in cs]
        print(f'{os.path.basename(fn)}: нет перевода {len(miss)}, лишних {len(stale)}')
        for k in miss[:8]: print('   нет:', repr(k))
        for k in stale[:8]: print('   лишний:', repr(k))


if __name__ == '__main__':
    main()
    check()
