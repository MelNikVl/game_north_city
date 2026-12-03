# Северный городок · Northern Town

A calm life-sim game for kids aged 6–9. There are three towns:

- a snowy **northern town**;
- a **summer town** by the sea;
- a **mountain village** with a river.

The animals live their own lives. They work, visit friends, hold holidays, build bridges and travel between the towns by train, plane and ship. You watch, help and give them tasks.

Languages: Russian, English, Kazakh, Spanish, Chinese. Live at https://game01.ai-groundtruth.com.

## How to play

- **Click an animal or a thing in town.** Icons pop up around it with what can be done. Then pick who does it, step by step: *thing → what to do → who goes*.
  - An animal you are choosing for waits, so walking animals are easy to catch.
  - Right-click does the same. On something broken it goes straight to *who will fix it?*
- **Palms, fir trees and sunbeds** can be clicked too:
  - shake a palm for a coconut, or rest in its shade;
  - decorate a fir tree;
  - gather pine cones in the mountains;
  - sunbathe, read or nap on a sunbed.
- **The cinema:** click the screen and choose «Включить кино». The audience comes to the square and the cartoon opens full screen.
- **Top left:** the three towns, each with its own clock. The towns are 8 hours apart, so it is always day somewhere and night somewhere else.
- **🎵 Music** is off at the start. The menu has the town's own tune or internet radio by mood (kids, calm, piano, classical, cartoons, game music, Christmas, jazz, lullaby). The radio comes from the free [Radio Browser](https://www.radio-browser.info) catalogue; only the mood tag is sent there.
- **🗺️ Map** is closed at the start; the button opens it and ✕ closes it.
- **📸 Postcards:** when an animal does something special (catches a fish, gathers cones, gets a coconut, builds an igloo or a sandcastle, wins a race, has a birthday…), a drawn postcard pops up next to it and then flies into the 📸 album. The cards are drawn by the game itself, in its own style; no AI and no internet are needed. Click a card in the album to go to that animal. Each town gives a few cards a day, so the album does not fill up with fish.

## What the animals do on their own

- **A daily routine:** breakfast, work at their favourite job, lunch, errands, friends and games in the evening, then bed. Each town keeps to its own clock.
- **Late orders:** a trip ordered late in the evening waits till the morning; the animal sleeps first.
- **Waiting halls** at every station and airport: travellers wait on benches, and anyone without a free room sleeps there.
- **Life and talk:** needs, friendships, memories, birthdays with wishes and stories, holidays, contests and a town economy.
- **AI (optional):** when a player is logged in, an AI director plans the days, writes talks and proposes projects (see `docs/AI_WORLD.md`).

## Run

```bash
python3 build.py             # src/ -> test.html (for checking)
python3 build.py --publish   # src/ -> index.html (live)
python3 server.py 45371      # http://localhost:45371
```

- Guests play without logging in; saves stay in the browser.
- Logging in (Telegram or an e-mail link, see `accounts.py`) keeps saves on the server and turns on the AI.
- `/admin` logs in the admin with the password from `python3 server.py --set-password`.
- Secrets and saves live in `data/` (not in git): `data/login.json` (Telegram bot, SMTP), `data/ai.json`, `data/brain.json`.

## Layout

- `src/js/*.js`: the game, glued together in name order by `build.py`.
  - `01-core` world, time zones, weather
  - `04-activities` what animals can do
  - `05-life`, `05k-routine` needs, bedtime, the daily routine and waiting halls
  - `05l-objects` palms, trees, sunbeds
  - `09-render` drawing
  - `10-ui` panels and cards
  - `10b-ring` the click menu
  - `10c-radio` music and radio
  - `10d-postcards` postcards and the album
- `src/i18n/<lang>.json`: translations (key = Russian text). `tools/i18n_extract.py` lists the missing ones.
- `server.py`, `accounts.py`, `ai.py`, `brain.py`: the server, logins, AI stories, talk and the AI director.
- `docs/AI_WORLD.md`: how the AI part of the world works.
