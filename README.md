# Северный городок · Northern Town

A calm life-sim game for kids aged 6–9: penguins, seals, bears and deer live their own lives in a northern town, and far to the south there is a summer town with monkeys and turtles. You watch, help and give them tasks. Languages: Russian, English, Kazakh, Spanish, Chinese.

## Run

```bash
python3 build.py --publish   # src/ -> index.html
python3 server.py 45371      # http://localhost:45371
```

- Guests play without logging in; saves stay in the browser.
- Logging in (Telegram or an e-mail link, see `accounts.py`) keeps saves on the server and turns on the AI.
- `/admin` logs in the admin with the password from `python3 server.py --set-password`.
- Secrets and saves live in `data/` (not in git): `data/login.json` (Telegram bot, SMTP), `data/ai.json`.

## Layout

- `src/js/*.js` — the game, glued together in name order by `build.py`
- `src/i18n/<lang>.json` — translations (key = Russian text); `tools/i18n_extract.py` lists missing ones
- `server.py`, `accounts.py`, `ai.py` — server, logins, AI stories and talk
