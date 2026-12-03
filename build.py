#!/usr/bin/env python3
"""Собирает index.html из src/: шаблон + все src/js/*.js по порядку имён.

Игра раздаётся одним файлом (server.py отдаёт только index.html), а код удобно
держать по модулям. Правьте файлы в src/, потом:
  python3 build.py            -> test.html (проверить локально, игроки не видят)
  python3 build.py --publish  -> index.html (сразу у игроков: server.py читает его на каждый запрос)
"""
import glob, json, os, sys
ROOT = os.path.dirname(os.path.abspath(__file__))
tpl = open(os.path.join(ROOT, 'src', 'index.template.html'), encoding='utf-8').read()
# translations: src/i18n/<lang>.json -> I18N_DATA (see src/js/00-i18n.js); empty strings = not translated yet
i18n = {}
for fn in sorted(glob.glob(os.path.join(ROOT, 'src', 'i18n', '*.json'))):
    d = json.load(open(fn, encoding='utf-8'))
    i18n[os.path.basename(fn)[:-5]] = {k: v for k, v in d.items() if v}
parts = ['"use strict";\nconst I18N_DATA = ' + json.dumps(i18n, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';']
for fn in sorted(glob.glob(os.path.join(ROOT, 'src', 'js', '*.js'))):
    t = open(fn, encoding='utf-8').read()
    parts.append(t[:-1] if t.endswith('\n') else t)  # one trailing newline per file
assert tpl.count('<!--SCRIPTS-->') == 1
out = tpl.replace('<!--SCRIPTS-->', '\n'.join(parts))
name = 'index.html' if '--publish' in sys.argv else 'test.html'
tmp = os.path.join(ROOT, name + '.tmp')
open(tmp, 'w', encoding='utf-8').write(out)
os.replace(tmp, os.path.join(ROOT, name))
print(name + ':', len(out.splitlines()), 'строк из', len(parts), 'модулей')
