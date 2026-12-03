#!/usr/bin/env python3
"""Северный городок: небольшой сервер с паролем и хранением сохранений.

Запуск:  python3 server.py [порт]          (по умолчанию 45371)
Сменить пароль:  python3 server.py --set-password
"""
import base64, getpass, hashlib, hmac, json, os, re, secrets, sys, threading, time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
import ai

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'data')
AUTH_FILE = os.path.join(DATA, 'auth.json')
PLAYERS_FILE = os.path.join(DATA, 'players.json')
STATIC = {'/': 'index.html', '/index.html': 'index.html'}
ID_RE = re.compile(r'^[a-z0-9_-]{1,40}$')
MAX_BODY = 3 * 1024 * 1024
lock = threading.Lock()
NOAUTH = '--test-noauth' in sys.argv  # local testing only, binds to 127.0.0.1
fails = {}  # ip -> [timestamps]


def hash_pw(pw, salt=None):
    salt = salt or secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac('sha256', pw.encode(), bytes.fromhex(salt), 200_000).hex()
    return {'salt': salt, 'hash': h}


def set_password(user='admin', pw=None):
    os.makedirs(DATA, exist_ok=True)
    pw = pw or secrets.token_urlsafe(15)
    with open(AUTH_FILE, 'w') as f:
        json.dump({'user': user, **hash_pw(pw)}, f)
    os.chmod(AUTH_FILE, 0o600)
    return pw


def load_auth():
    with open(AUTH_FILE) as f:
        return json.load(f)


def read_json(path, default):
    try:
        with open(path) as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def write_json(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w') as f:
        json.dump(obj, f, ensure_ascii=False)
    os.replace(tmp, path)


class H(BaseHTTPRequestHandler):
    server_version = 'NorthPole/1'

    def log_message(self, fmt, *a):
        pass

    def client_ip(self):
        return self.headers.get('CF-Connecting-IP') or self.client_address[0]

    def send(self, code, body=b'', ctype='application/json; charset=utf-8', extra=None):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def authed(self):
        if NOAUTH:
            return True
        ip, now = self.client_ip(), time.time()
        with lock:
            recent = [t for t in fails.get(ip, []) if now - t < 600]
            fails[ip] = recent
        if len(recent) >= 10:
            self.send(429, {'error': 'Слишком много попыток. Подождите 10 минут.'})
            return False
        h = self.headers.get('Authorization', '')
        if h.startswith('Basic '):
            try:
                user, _, pw = base64.b64decode(h[6:]).decode().partition(':')
                a = load_auth()
                if hmac.compare_digest(user, a['user']) and hmac.compare_digest(hash_pw(pw, a['salt'])['hash'], a['hash']):
                    return True
            except Exception:
                pass
            with lock:
                fails[ip].append(now)
        self.send(401, {'error': 'Нужен логин и пароль'}, extra={'WWW-Authenticate': 'Basic realm="Severny gorodok", charset="UTF-8"'})
        return False

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_BODY:
            raise ValueError('too big')
        return json.loads(self.rfile.read(n) or b'null')

    def route(self, method):
        if not self.authed():
            return
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        p = u.path
        if p in STATIC and method in ('GET', 'HEAD'):
            with open(os.path.join(ROOT, STATIC[p]), 'rb') as f:
                return self.send(200, f.read(), 'text/html; charset=utf-8')
        if not p.startswith('/api/'):
            return self.send(404, {'error': 'not found'})
        try:
            return self.api(method, p[5:], q)
        except ValueError as e:
            return self.send(400, {'error': str(e)})

    def api(self, method, p, q):
        if p == 'ping':
            return self.send(200, {'ok': True})
        if p == 'ai/status' and method == 'GET':
            return self.send(200, ai.status())
        if p == 'ai' and method == 'POST':
            b = self.body() or {}
            if not isinstance(b, dict) or b.get('kind') not in ('diary', 'talk') or not isinstance(b.get('data'), dict):
                raise ValueError('bad ai request')
            text, err = (ai.diary if b['kind'] == 'diary' else ai.talk)(b['data'])
            return self.send(200, {'text': text} if text else {'error': err})
        if p == 'players':
            with lock:
                players = read_json(PLAYERS_FILE, [])
                if method == 'GET':
                    return self.send(200, players)
                if method == 'POST':
                    b = self.body() or {}
                    name = str(b.get('name', '')).strip()[:30]
                    if not name:
                        raise ValueError('Нужно имя')
                    pid = 'p' + secrets.token_hex(4)
                    pl = {'id': pid, 'name': name, 'emoji': str(b.get('emoji', '🐧'))[:4], 'created': int(time.time() * 1000)}
                    players.append(pl)
                    write_json(PLAYERS_FILE, players)
                    return self.send(200, pl)
                if method == 'DELETE':
                    pid = q.get('player', '')
                    players = [x for x in players if x['id'] != pid]
                    write_json(PLAYERS_FILE, players)
                    return self.send(200, {'ok': True})
        pid, slot = q.get('player', ''), q.get('slot', '')
        if not ID_RE.match(pid) or (slot and not ID_RE.match(slot)):
            raise ValueError('bad id')
        sdir = os.path.join(DATA, 'saves', pid)
        if p == 'saves' and method == 'GET':
            out = []
            if os.path.isdir(sdir):
                for fn in os.listdir(sdir):
                    if fn.endswith('.json'):
                        d = read_json(os.path.join(sdir, fn), None)
                        if d:
                            out.append({'slot': fn[:-5], **d.get('meta', {})})
            return self.send(200, sorted(out, key=lambda m: -m.get('time', 0)))
        if p == 'save' and slot:
            path = os.path.join(sdir, slot + '.json')
            if method == 'GET':
                d = read_json(path, None)
                return self.send(200, d) if d else self.send(404, {'error': 'нет такого сохранения'})
            if method == 'PUT':
                d = self.body()
                if not isinstance(d, dict) or 'data' not in d:
                    raise ValueError('bad save')
                with lock:
                    write_json(path, d)
                return self.send(200, {'ok': True})
            if method == 'DELETE':
                if os.path.exists(path):
                    os.remove(path)
                return self.send(200, {'ok': True})
        return self.send(404, {'error': 'not found'})

    def do_GET(self): self.route('GET')
    def do_HEAD(self): self.route('HEAD')
    def do_POST(self): self.route('POST')
    def do_PUT(self): self.route('PUT')
    def do_DELETE(self): self.route('DELETE')


if __name__ == '__main__':
    if '--set-password' in sys.argv:
        pw = getpass.getpass('Новый пароль для admin (пусто = сгенерировать): ') or None
        print('Пароль admin:', set_password(pw=pw))
        sys.exit()
    if not os.path.exists(AUTH_FILE):
        print('Создан пароль admin:', set_password(), flush=True)
    port = int(next((a for a in sys.argv[1:] if a.isdigit()), 45371))
    ThreadingHTTPServer(('127.0.0.1' if NOAUTH else '0.0.0.0', port), H).serve_forever()
