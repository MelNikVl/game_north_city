"""Accounts for «Северный городок»: who is logged in, and how they log in.

Guests play without an account (saves stay in their browser). An account gives cloud saves and the AI.
An account is created only after a real Telegram user or a real mailbox confirms it, so a script
cannot make accounts in bulk; every way in is also rate limited.

Ways in:
  * Telegram: the game opens t.me/<bot>?start=<code>; the bot asks "is it you logging in?", and the
    button press confirms the code. The page polls and then gets its session.
  * E-mail: a one-time link (30 min) is sent through SMTP (Brevo). The link opens a small page whose
    button finishes the login, so mail scanners that open links do not use it up.
  * Admin: the old password (data/auth.json) on /admin.

Settings: data/login.json (keep it private, chmod 600), for example
  {"public_url": "https://game01.ai-groundtruth.com",
   "telegram": {"token": "123:ABC", "username": "MyGameBot"},
   "email": {"host": "smtp-relay.brevo.com", "port": 587, "user": "login@smtp-brevo.com",
             "password": "xsmtpsib-...", "from": "Северный городок <game@example.com>"}}
A way in without settings is simply switched off.
"""
import hashlib, json, os, re, secrets, smtplib, ssl, threading, time, urllib.parse, urllib.request
from email.message import EmailMessage
from email.utils import formataddr, parseaddr

ROOT = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(ROOT, 'data')
CONF_FILE = os.path.join(DATA, 'login.json')
ACC_FILE = os.path.join(DATA, 'accounts.json')
SESS_FILE = os.path.join(DATA, 'sessions.json')
SESSION_DAYS = 60
LOGIN_TTL = 30 * 60          # e-mail link
TG_TTL = 10 * 60             # telegram code
lock = threading.RLock()


def h(s):
    return hashlib.sha256(s.encode()).hexdigest()


def read_json(path, default):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def write_json(path, obj, private=False):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False)
    if private:
        os.chmod(tmp, 0o600)
    os.replace(tmp, path)


def conf():
    return read_json(CONF_FILE, {})


def public_url():
    return (conf().get('public_url') or 'https://game01.ai-groundtruth.com').rstrip('/')


def tg_conf():
    t = conf().get('telegram') or {}
    return t if t.get('token') and t.get('username') else None


def mail_conf():
    m = conf().get('email') or {}
    return m if all(m.get(k) for k in ('host', 'user', 'password', 'from')) else None


def providers():
    t = tg_conf()
    return {'tg': bool(t), 'email': bool(mail_conf()), 'bot': t['username'] if t else None}


# ---------------------------------------------------------------- limits
class Limiter:
    """At most `n` events per `window` seconds for each key."""

    def __init__(self, n, window):
        self.n, self.window, self.ev = n, window, {}

    def hit(self, key):
        now = time.time()
        with lock:
            if len(self.ev) > 20000:   # forget old keys now and then
                self.ev = {k: v for k, v in self.ev.items() if v and now - v[-1] < self.window}
            q = [t for t in self.ev.get(key, []) if now - t < self.window]
            if len(q) >= self.n:
                self.ev[key] = q
                return False
            q.append(now)
            self.ev[key] = q
            return True


LIM = {
    'mail_ip': Limiter(5, 3600), 'mail_to': Limiter(3, 3600), 'mail_day': Limiter(150, 86400),
    'tg_ip': Limiter(20, 3600), 'new_acc_ip': Limiter(10, 86400), 'ai_acc': Limiter(40, 86400),
    'finish_ip': Limiter(30, 3600),
}

# ---------------------------------------------------------------- accounts & sessions
def accounts():
    return read_json(ACC_FILE, {})


def find_or_create(kind, ident, name, ip):
    """kind: 'tg' | 'email'. Returns account id or None (too many new accounts from this address)."""
    with lock:
        accs = accounts()
        for a in accs.values():
            if a.get(kind) == ident:
                a['seen'] = int(time.time())
                write_json(ACC_FILE, accs, True)
                return a['id']
        if not LIM['new_acc_ip'].hit(ip):
            return None
        aid = 'a' + secrets.token_hex(6)
        accs[aid] = {'id': aid, kind: ident, 'name': name[:40], 'created': int(time.time()), 'seen': int(time.time())}
        write_json(ACC_FILE, accs, True)
        return aid


def ensure_admin():
    with lock:
        accs = accounts()
        if 'admin' not in accs:
            accs['admin'] = {'id': 'admin', 'name': 'admin', 'created': int(time.time())}
            write_json(ACC_FILE, accs, True)


def public_acc(aid):
    a = accounts().get(aid)
    if not a:
        return None
    how = 'telegram' if a.get('tg') else 'email' if a.get('email') else 'admin'
    return {'id': a['id'], 'name': a.get('name') or '', 'how': how}


def new_session(aid):
    tok = secrets.token_urlsafe(32)
    with lock:
        ss = read_json(SESS_FILE, {})
        now = time.time()
        ss = {k: v for k, v in ss.items() if v['exp'] > now}
        ss[h(tok)] = {'acc': aid, 'exp': now + SESSION_DAYS * 86400}
        write_json(SESS_FILE, ss, True)
    return tok


def session_acc(tok):
    if not tok or len(tok) > 100:
        return None
    s = read_json(SESS_FILE, {}).get(h(tok))
    if not s or s['exp'] < time.time():
        return None
    return s['acc'] if s['acc'] in accounts() else None


def end_session(tok):
    with lock:
        ss = read_json(SESS_FILE, {})
        if ss.pop(h(tok or ''), None):
            write_json(SESS_FILE, ss, True)


# ---------------------------------------------------------------- e-mail
EMAIL_RE = re.compile(r'^[A-Za-z0-9._%+\-]{1,64}@[A-Za-z0-9.\-]{1,190}\.[A-Za-z]{2,24}$')
DISPOSABLE = {'mailinator.com', '10minutemail.com', 'guerrillamail.com', 'guerrillamail.net', 'temp-mail.org', 'yopmail.com',
              'trashmail.com', 'getnada.com', 'sharklasers.com', 'dispostable.com', 'maildrop.cc', 'tempmail.com',
              'throwawaymail.com', 'fakeinbox.com', 'mohmal.com', 'emailondeck.com', 'tempmailo.com', '1secmail.com',
              'tempail.com', 'mail.tm', 'moakt.com', 'emailfake.com', 'tmpmail.org', 'minuteinbox.com'}
mail_codes = {}   # hash(token) -> {email, exp, lang}

MAIL_TEXT = {
    'ru': ('Вход в «Северный городок»', 'Здравствуйте!\n\nЧтобы войти в игру «Северный городок», откройте ссылку:\n{link}\n\nСсылка работает 30 минут. Если вы не входили в игру — просто удалите это письмо.'),
    'en': ('Log in to Northern Town', 'Hello!\n\nTo log in to the game Northern Town, open this link:\n{link}\n\nThe link works for 30 minutes. If you did not try to log in, just delete this e-mail.'),
    'kk': ('«Солтүстік қалашыққа» кіру', 'Сәлеметсіз бе!\n\n«Солтүстік қалашық» ойынына кіру үшін сілтемені ашыңыз:\n{link}\n\nСілтеме 30 минут жұмыс істейді. Егер сіз кірмеген болсаңыз — бұл хатты өшіріп тастаңыз.'),
    'es': ('Entrar en Pueblo del Norte', '¡Hola!\n\nPara entrar en el juego Pueblo del Norte, abre este enlace:\n{link}\n\nEl enlace funciona 30 minutos. Si no intentaste entrar, borra este correo.'),
    'zh': ('登录“北方小镇”', '你好！\n\n要登录游戏“北方小镇”，请打开这个链接：\n{link}\n\n链接30分钟内有效。如果不是你在登录，请删除这封邮件。'),
}


def email_start(addr, lang, ip):
    """Returns (ok, error). Does not tell whether the address already has an account."""
    m = mail_conf()
    if not m:
        return False, 'off'
    addr = (addr or '').strip().lower()
    if len(addr) > 254 or not EMAIL_RE.match(addr) or '..' in addr:
        return False, 'bad_email'
    if addr.split('@', 1)[1] in DISPOSABLE:
        return False, 'bad_email'
    if not LIM['mail_ip'].hit(ip) or not LIM['mail_to'].hit(addr):
        return False, 'too_often'
    if not LIM['mail_day'].hit('all'):
        return False, 'busy'
    tok = secrets.token_urlsafe(32)
    now = time.time()
    with lock:
        for k in [k for k, v in mail_codes.items() if v['exp'] < now]:
            mail_codes.pop(k, None)
        mail_codes[h(tok)] = {'email': addr, 'exp': now + LOGIN_TTL}
    subj, body = MAIL_TEXT.get(lang, MAIL_TEXT['ru'])
    link = public_url() + '/login?t=' + tok
    threading.Thread(target=_send, args=(m, addr, subj, body.format(link=link)), daemon=True).start()
    return True, None


def _send(m, to, subj, body):
    msg = EmailMessage()
    name, frm = parseaddr(m['from'])
    msg['From'] = formataddr((name, frm)) if name else frm
    msg['To'] = to
    msg['Subject'] = subj
    msg.set_content(body)
    try:
        with smtplib.SMTP(m['host'], int(m.get('port') or 587), timeout=30) as s:
            s.starttls(context=ssl.create_default_context())
            s.login(m['user'], m['password'])
            s.send_message(msg)
    except Exception as e:   # the player sees "letter sent" anyway; the reason goes to the log
        print('mail error:', type(e).__name__, str(e)[:200], flush=True)


def email_finish(tok, ip):
    """Returns account id, or None if the link is wrong, old or already used."""
    if not tok or not LIM['finish_ip'].hit(ip):
        return None
    with lock:
        c = mail_codes.pop(h(tok), None)
    if not c or c['exp'] < time.time():
        return None
    return find_or_create('email', c['email'], c['email'].split('@')[0], ip)


# ---------------------------------------------------------------- telegram
tg_codes = {}   # code -> {exp, ip, done: {id, name} | None}
BOT_TEXT = {
    'ru': ('Вы входите в игру «Северный городок»?\nЕсли вы только что нажали «Войти через Telegram» в игре — нажмите кнопку ниже.\nЕсли нет — ничего не нажимайте.', '✅ Да, это я', '✅ Готово! Вернитесь в игру.', 'Это бот для входа в игру «Северный городок»: {url}', 'Ссылка устарела. Нажмите «Войти через Telegram» в игре ещё раз.'),
    'en': ('Are you logging in to the game Northern Town?\nIf you just pressed "Log in with Telegram" in the game, press the button below.\nIf not, do not press anything.', '✅ Yes, it is me', '✅ Done! Go back to the game.', 'This bot logs you in to the game Northern Town: {url}', 'This link is too old. Press "Log in with Telegram" in the game again.'),
    'kk': ('Сіз «Солтүстік қалашық» ойынына кіріп жатырсыз ба?\nЕгер ойында «Telegram арқылы кіру» батырмасын жаңа ғана бассаңыз — төмендегі батырманы басыңыз.\nЕгер жоқ болса — ештеңе баспаңыз.', '✅ Иә, бұл мен', '✅ Дайын! Ойынға оралыңыз.', 'Бұл «Солтүстік қалашық» ойынына кіруге арналған бот: {url}', 'Сілтеме ескірген. Ойында «Telegram арқылы кіру» батырмасын қайта басыңыз.'),
    'es': ('¿Estás entrando en el juego Pueblo del Norte?\nSi acabas de pulsar «Entrar con Telegram» en el juego, pulsa el botón de abajo.\nSi no, no pulses nada.', '✅ Sí, soy yo', '✅ ¡Listo! Vuelve al juego.', 'Este bot sirve para entrar en el juego Pueblo del Norte: {url}', 'El enlace ha caducado. Pulsa «Entrar con Telegram» en el juego otra vez.'),
    'zh': ('你在登录游戏“北方小镇”吗？\n如果你刚刚在游戏里点了“用 Telegram 登录”，请点下面的按钮。\n如果不是，请不要点任何东西。', '✅ 是我', '✅ 好了！回到游戏吧。', '这是登录游戏“北方小镇”的机器人：{url}', '链接已过期。请在游戏里再点一次“用 Telegram 登录”。'),
}


def tg_start(ip):
    t = tg_conf()
    if not t:
        return None
    if not LIM['tg_ip'].hit(ip):
        return 'too_often'
    code = secrets.token_urlsafe(18)     # 24 chars; Telegram allows up to 64 in /start
    now = time.time()
    with lock:
        for k in [k for k, v in tg_codes.items() if v['exp'] < now]:
            tg_codes.pop(k, None)
        if len(tg_codes) > 2000:
            return 'busy'
        tg_codes[code] = {'exp': now + TG_TTL, 'ip': ip, 'done': None}
    return {'code': code, 'url': f"https://t.me/{t['username']}?start={code}"}


def tg_poll(code, ip):
    """Returns account id once the code is confirmed in Telegram, 'wait' before that, None if unknown."""
    with lock:
        c = tg_codes.get(code or '')
        if not c or c['exp'] < time.time():
            return None
        if not c['done']:
            return 'wait'
        tg_codes.pop(code, None)
    d = c['done']
    return find_or_create('tg', d['id'], d['name'], ip)


def _api(method, **params):
    t = tg_conf()
    data = urllib.parse.urlencode({k: (json.dumps(v) if isinstance(v, (dict, list)) else v) for k, v in params.items()}).encode()
    with urllib.request.urlopen(f"https://api.telegram.org/bot{t['token']}/{method}", data, timeout=40) as r:
        return json.load(r)


def _lang(u):
    l = (u.get('language_code') or 'ru')[:2]
    return l if l in BOT_TEXT else 'en' if l not in ('ru', 'uk', 'be') else 'ru'


def _handle(upd):
    msg, cq = upd.get('message'), upd.get('callback_query')
    if msg and msg.get('chat', {}).get('type') == 'private':
        u = msg.get('from') or {}
        L = BOT_TEXT[_lang(u)]
        text = (msg.get('text') or '').strip()
        m = re.match(r'^/start\s+([A-Za-z0-9_-]{10,64})$', text)
        if m:
            code = m.group(1)
            with lock:
                ok = code in tg_codes and tg_codes[code]['exp'] > time.time() and not tg_codes[code]['done']
            if ok:
                _api('sendMessage', chat_id=msg['chat']['id'], text=L[0],
                     reply_markup={'inline_keyboard': [[{'text': L[1], 'callback_data': 'ok:' + code}]]})
            else:
                _api('sendMessage', chat_id=msg['chat']['id'], text=L[4])
        else:
            _api('sendMessage', chat_id=msg['chat']['id'], text=L[3].format(url=public_url()))
    elif cq and (cq.get('data') or '').startswith('ok:'):
        u = cq.get('from') or {}
        L = BOT_TEXT[_lang(u)]
        code = cq['data'][3:]
        with lock:
            c = tg_codes.get(code)
            good = c and c['exp'] > time.time() and not c['done']
            if good:
                name = ' '.join(x for x in (u.get('first_name'), u.get('last_name')) if x) or u.get('username') or 'Telegram'
                c['done'] = {'id': int(u['id']), 'name': name}
        _api('answerCallbackQuery', callback_query_id=cq['id'])
        m = cq.get('message') or {}
        if m:
            _api('editMessageText', chat_id=m['chat']['id'], message_id=m['message_id'], text=L[2] if good else L[4])


def _bot_loop():
    offset = 0
    while True:
        if not tg_conf():
            time.sleep(30)
            continue
        try:
            r = _api('getUpdates', offset=offset, timeout=25, allowed_updates=['message', 'callback_query'])
            for upd in r.get('result', []):
                offset = upd['update_id'] + 1
                try:
                    _handle(upd)
                except Exception as e:
                    print('bot update error:', type(e).__name__, str(e)[:200], flush=True)
        except Exception as e:
            print('bot poll error:', type(e).__name__, str(e)[:200], flush=True)
            time.sleep(5)


def start_bot():
    threading.Thread(target=_bot_loop, daemon=True).start()
