#!/usr/bin/env python3
"""Северный городок: сервер игры.

Гости играют без входа (сохранения в их браузере). Вход через Telegram или ссылку на почту
(см. accounts.py) даёт облачные сохранения и ИИ; у каждого аккаунта свои игроки и сохранения.
Админ входит паролем на /admin (его прежние игроки и сохранения теперь в аккаунте admin).

Запуск:  python3 server.py [порт]          (по умолчанию 45371)
Сменить пароль админа:  python3 server.py --set-password
"""
import base64, getpass, hashlib, hmac, json, os, re, secrets, shutil, sys, threading, time
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from urllib.parse import urlparse, parse_qs
from http.cookies import SimpleCookie
import ai
import brain
import accounts as A

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'data')
AUTH_FILE = os.path.join(DATA, 'auth.json')
STATIC = {'/': 'index.html', '/index.html': 'index.html'}
ID_RE = re.compile(r'^[a-z0-9_-]{1,40}$')
MAX_BODY = 3 * 1024 * 1024
MAX_PLAYERS, MAX_SLOTS = 8, 30
COOKIE = 'np_s'
lock = threading.Lock()
NOAUTH = '--test-noauth' in sys.argv  # local testing only: binds to 127.0.0.1, everyone is admin
fails = {}  # ip -> [timestamps] of wrong admin passwords

LOGIN_PAGE = '''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Северный городок</title><style>body{font-family:system-ui,sans-serif;background:#cfe9f7;display:grid;place-items:center;height:100vh;margin:0;color:#2b3a55}
.b{background:#fff;border-radius:24px;padding:28px 34px;text-align:center;box-shadow:0 10px 40px rgba(40,80,130,.25)}button{font:inherit;font-size:22px;font-weight:800;border:none;border-radius:18px;padding:12px 30px;background:#ff8a65;color:#fff;cursor:pointer}
p{opacity:.8}</style></head><body><div class="b"><h2>❄️ Северный городок · Northern Town</h2><button id="go">Войти · Log in</button><p id="m"></p></div>
<script>document.getElementById('go').onclick=async()=>{const t=new URLSearchParams(location.search).get('t');
const r=await fetch('api/auth/email/finish',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({t})});
if(r.ok)location.href='./';else document.getElementById('m').textContent='Ссылка устарела или уже использована. Попросите новую в игре. · The link is too old or already used.'};</script></body></html>'''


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


def acc_dir(aid):
    return os.path.join(DATA, 'acc', aid)


def migrate():
    """Players and saves from the single-password days belong to the admin account."""
    A.ensure_admin()
    old_pl, old_sv, d = os.path.join(DATA, 'players.json'), os.path.join(DATA, 'saves'), acc_dir('admin')
    if os.path.exists(old_pl) and not os.path.exists(os.path.join(d, 'players.json')):
        os.makedirs(d, exist_ok=True)
        shutil.move(old_pl, os.path.join(d, 'players.json'))
        if os.path.isdir(old_sv):
            shutil.move(old_sv, os.path.join(d, 'saves'))
        print('moved old players and saves to the admin account', flush=True)


class H(BaseHTTPRequestHandler):
    server_version = 'NorthPole/2'

    def log_message(self, fmt, *a):
        pass

    def client_ip(self):
        return self.headers.get('CF-Connecting-IP') or self.client_address[0]

    def https(self):
        return 'https' in (self.headers.get('CF-Visitor') or '') or self.headers.get('X-Forwarded-Proto') == 'https'

    def send(self, code, body=b'', ctype='application/json; charset=utf-8', extra=None, cookies=()):
        if isinstance(body, (dict, list)):
            body = json.dumps(body, ensure_ascii=False).encode()
        elif isinstance(body, str):
            body = body.encode()
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')   # keeps the e-mail login token out of other sites' logs
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        for c in cookies:
            self.send_header('Set-Cookie', c)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def session_cookie(self, tok):
        sec = '; Secure' if self.https() else ''
        if tok is None:
            return f'{COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax{sec}'
        return f'{COOKIE}={tok}; Path=/; Max-Age={A.SESSION_DAYS * 86400}; HttpOnly; SameSite=Lax{sec}'

    def token(self):
        c = SimpleCookie()
        try:
            c.load(self.headers.get('Cookie') or '')
        except Exception:
            return None
        return c[COOKIE].value if COOKIE in c else None

    def account(self):
        return 'admin' if NOAUTH else A.session_acc(self.token())

    def admin_password_ok(self):
        """True / False, or None when this address has guessed wrong too often."""
        ip, now = self.client_ip(), time.time()
        with lock:
            recent = [t for t in fails.get(ip, []) if now - t < 600]
            fails[ip] = recent
        if len(recent) >= 10:
            return None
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
        return False

    def same_origin(self):
        """Changes may only come from the game's own page (no other site can post on a player's behalf)."""
        o = self.headers.get('Origin')
        return not o or urlparse(o).netloc == (self.headers.get('Host') or '')

    def body(self):
        n = int(self.headers.get('Content-Length') or 0)
        if n > MAX_BODY:
            raise ValueError('too big')
        return json.loads(self.rfile.read(n) or b'null')

    def route(self, method):
        u = urlparse(self.path)
        q = {k: v[0] for k, v in parse_qs(u.query).items()}
        p = u.path
        if p in STATIC and method in ('GET', 'HEAD'):
            with open(os.path.join(ROOT, STATIC[p]), 'rb') as f:
                return self.send(200, f.read(), 'text/html; charset=utf-8')
        if p == '/login' and method in ('GET', 'HEAD'):
            return self.send(200, LOGIN_PAGE, 'text/html; charset=utf-8')
        if p == '/admin' and method in ('GET', 'HEAD'):
            ok = self.admin_password_ok()
            if ok:
                return self.send(302, b'', extra={'Location': './'}, cookies=[self.session_cookie(A.new_session('admin'))])
            if ok is None:
                return self.send(429, {'error': 'Слишком много попыток. Подождите 10 минут.'})
            return self.send(401, {'error': 'Нужен логин и пароль'}, extra={'WWW-Authenticate': 'Basic realm="Severny gorodok admin", charset="UTF-8"'})
        if not p.startswith('/api/'):
            return self.send(404, {'error': 'not found'})
        if method not in ('GET', 'HEAD') and not self.same_origin():
            return self.send(403, {'error': 'bad origin'})
        try:
            return self.api(method, p[5:], q)
        except ValueError as e:
            return self.send(400, {'error': str(e)})

    def api(self, method, p, q):
        ip = self.client_ip()
        aid = self.account()
        if p == 'ping':
            return self.send(200, {'ok': True, 'acc': A.public_acc(aid) if aid else None, 'login': A.providers()})
        # ---- logging in and out
        if p == 'auth/tg/start' and method == 'POST':
            r = A.tg_start(ip)
            if r is None:
                return self.send(404, {'error': 'off'})
            return self.send(429, {'error': r}) if isinstance(r, str) else self.send(200, r)
        if p == 'auth/tg/poll' and method == 'GET':
            r = A.tg_poll(q.get('code'), ip)
            if r == 'wait':
                return self.send(200, {'wait': True})
            if not r:
                return self.send(410, {'error': 'expired'})
            return self.send(200, {'ok': True}, cookies=[self.session_cookie(A.new_session(r))])
        if p == 'auth/email/start' and method == 'POST':
            b = self.body() or {}
            if not isinstance(b, dict) or b.get('website'):   # the hidden field is only filled by bots
                return self.send(200, {'ok': True})
            ok, err = A.email_start(str(b.get('email', '')), str(b.get('lang', 'ru'))[:2], ip)
            return self.send(200, {'ok': True}) if ok else self.send(429 if err in ('too_often', 'busy') else 400, {'error': err})
        if p == 'auth/email/finish' and method == 'POST':
            b = self.body() or {}
            r = A.email_finish(str(b.get('t', ''))[:100], ip) if isinstance(b, dict) else None
            if not r:
                return self.send(410, {'error': 'expired'})
            return self.send(200, {'ok': True}, cookies=[self.session_cookie(A.new_session(r))])
        if p == 'logout' and method == 'POST':
            A.end_session(self.token())
            return self.send(200, {'ok': True}, cookies=[self.session_cookie(None)])
        # ---- AI: only with an account
        if p == 'ai/status' and method == 'GET':
            s = ai.status()
            if not aid:
                return self.send(200, {'on': False, 'why': 'login' if s.get('on') else 'off'})
            return self.send(200, s)
        if p == 'ai' and method == 'POST':
            if not aid:
                return self.send(401, {'error': 'Войдите, чтобы говорить с жителями'})
            b = self.body() or {}
            if not isinstance(b, dict) or b.get('kind') not in ('diary', 'talk') or not isinstance(b.get('data'), dict):
                raise ValueError('bad ai request')
            if aid != 'admin' and not A.LIM['ai_acc'].hit(aid):
                return self.send(200, {'error': 'ИИ на сегодня устал. Завтра поговорим!'})
            text, err = (ai.diary if b['kind'] == 'diary' else ai.talk)(b['data'])
            return self.send(200, {'text': text} if text else {'error': err})
        # ---- the world's brain (AI plans for the animals): only with an account
        if p == 'brain/status' and method == 'GET':
            return self.send(200, {'on': bool(aid) and brain.status()['on']})
        if p == 'brain' and method == 'POST':
            if not aid:
                return self.send(401, {'error': 'login'})
            b = self.body() or {}
            if not isinstance(b, dict) or b.get('kind') not in ('plan', 'meet', 'director', 'party', 'film', 'story', 'play', 'pulse') or not isinstance(b.get('data'), dict):
                raise ValueError('bad brain request')
            lim = A.LIM.setdefault('brain_acc', A.Limiter(int(brain.conf()['daily_calls_per_account']), 86400))
            if aid != 'admin' and not lim.hit(aid):
                return self.send(200, {'error': 'limit'})
            res, err = {'plan': brain.plan, 'meet': brain.meet, 'director': brain.director, 'party': brain.party, 'film': brain.film, 'story': brain.story, 'play': brain.play, 'pulse': brain.pulse}[b['kind']](b['data'])
            return self.send(200, res if res else {'error': err})
        # ---- players and saves: only with an account, each account sees only its own
        if not aid:
            return self.send(401, {'error': 'login'})
        d = acc_dir(aid)
        pfile = os.path.join(d, 'players.json')
        if p == 'players':
            with lock:
                players = A.read_json(pfile, [])
                if method == 'GET':
                    return self.send(200, players)
                if method == 'POST':
                    b = self.body() or {}
                    name = str(b.get('name', '')).strip()[:30]
                    if not name:
                        raise ValueError('Нужно имя')
                    if len(players) >= MAX_PLAYERS:
                        raise ValueError(f'Не больше {MAX_PLAYERS} игроков')
                    pid = 'p' + secrets.token_hex(4)
                    pl = {'id': pid, 'name': name, 'emoji': str(b.get('emoji', '🐧'))[:4], 'created': int(time.time() * 1000)}
                    players.append(pl)
                    A.write_json(pfile, players)
                    return self.send(200, pl)
                if method == 'DELETE':
                    pid = q.get('player', '')
                    if ID_RE.match(pid) and any(x['id'] == pid for x in players):
                        A.write_json(pfile, [x for x in players if x['id'] != pid])
                        shutil.rmtree(os.path.join(d, 'saves', pid), ignore_errors=True)
                    return self.send(200, {'ok': True})
        pid, slot = q.get('player', ''), q.get('slot', '')
        if not ID_RE.match(pid) or (slot and not ID_RE.match(slot)):
            raise ValueError('bad id')
        if not any(x['id'] == pid for x in A.read_json(pfile, [])):
            return self.send(404, {'error': 'нет такого игрока'})
        sdir = os.path.join(d, 'saves', pid)
        if p == 'saves' and method == 'GET':
            out = []
            if os.path.isdir(sdir):
                for fn in os.listdir(sdir):
                    if fn.endswith('.json'):
                        sv = A.read_json(os.path.join(sdir, fn), None)
                        if sv:
                            out.append({'slot': fn[:-5], **sv.get('meta', {})})
            return self.send(200, sorted(out, key=lambda m: -m.get('time', 0)))
        if p == 'save' and slot:
            path = os.path.join(sdir, slot + '.json')
            if method == 'GET':
                sv = A.read_json(path, None)
                return self.send(200, sv) if sv else self.send(404, {'error': 'нет такого сохранения'})
            if method == 'PUT':
                sv = self.body()
                if not isinstance(sv, dict) or 'data' not in sv:
                    raise ValueError('bad save')
                if not os.path.exists(path) and os.path.isdir(sdir) and len(os.listdir(sdir)) >= MAX_SLOTS:
                    raise ValueError(f'Не больше {MAX_SLOTS} сохранений')
                with lock:
                    A.write_json(path, sv)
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
    migrate()
    A.start_bot()
    port = int(next((a for a in sys.argv[1:] if a.isdigit()), 45371))
    ThreadingHTTPServer(('127.0.0.1' if NOAUTH else '0.0.0.0', port), H).serve_forever()
