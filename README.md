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
- **Under the click menu** you see what the animal is doing now (▶) and what it will do next (⏭).
- **🙋 Help requests:** now and then an animal raises its hand. Click it and press 🙋: count fish or coconuts, find a lost mitten on the map (it sparkles ✨), pick a present for a friend, or choose a colour for its house.
- **Quarrels:** the news has a «🤝 Make up» button (it is also in the animal's click menu). Choose how: gather friends around a campfire, visit each other, or travel to another town together with a couple of friends.
- **🎡 An amusement park in every town** (at its east end, the towns are bigger now): a Ferris wheel, a carousel, a roller coaster, water slides into a pool (south, mountains) or ice slides on rubber rings (north; the old sledding hill is gone), fair stalls with candy floss, balloons and ice cream or cocoa. Animals go there in their free time; click a ride to send somebody, or the park gate for «Everyone to the park!». At night the park is closed and lit up.
- **🎭 A theatre in every park:** plays, magic shows and concerts. Actors go up on the stage, the audience sits on the benches, claps and makes friends with the actors. With the AI on, the AI writes the script.
- **Squares:** planters around every square; a fountain in the south and the mountains (when there is no holiday on the square), the big snowman in the north. Butterflies over the summer and mountain meadows, sparkles on the snow.
- **Fairs** can now happen in all three towns.
- **Cozy places:** click a campfire, the gazebo (north), the veranda (south) or the picnic glade (mountains) to start story time, a drawing lesson or a group game. Click an inventors' club to build with bricks, or the mountain workshop to make a wooden craft.
- **📸 Postcards:** when an animal does something special (catches a fish, gathers cones, gets a coconut, builds an igloo or a sandcastle, wins a race, has a birthday…), a drawn postcard pops up next to it and then flies into the 📸 album. The cards are drawn by the game itself, in its own style; no AI and no internet are needed. Click a card in the album to go to that animal. Each town gives a few cards a day, so the album does not fill up with fish.

## What the animals do on their own

- **A daily routine:** breakfast, work at their favourite job, lunch, errands, friends and games in the evening, then bed. Each town keeps to its own clock.
- **Late orders:** a trip ordered late in the evening waits till the morning; the animal sleeps first.
- **Story time:** friends sit around a campfire or in a cozy place. One tells a story (the AI writes a new one when it is on), then everybody talks about it, and two of them become friends.
- **Lessons and games:** a teacher shows step by step how to draw a sun, a fish, a house or a fir tree, and the pupils copy it on their easels. Group games: «The sea is wavy», hide and seek, tag.
- **Inventors' club** (one per town): animals build something out of bricks and invent a new thing, which goes on the club shelf.
- **Wood workshop** (mountains): an animal makes a boat, a birdhouse or a whistle and carries it to a friend as a present.
- **Visits:** after tea, friends read on the porch, do sums, collect shells or leaves, build a tree house, or make up their own game.
- **More talk:** getting to know each other, riddles, plans for the evening, the weather, dreams.
- **15 animals in every town.** Older saves are converted when loaded.
- **Waiting halls** at every station and airport: travellers wait on benches, and anyone without a free room sleeps there.
- **Life and talk:** needs, friendships, memories, birthdays with wishes and stories, holidays, contests and a town economy.
- **AI (optional):** when a player is logged in, the AI plans the day in every town, writes talks, proposes projects, writes cartoons for the cinema, campfire stories and theatre scripts. During the day an AI host starts things by itself in the town on screen: a show, stories, a lesson, games, a park outing, a visit, making up after a quarrel, a fair (marked ✨ in the chronicle). See `docs/AI_WORLD.md`.
- **Cinema:** a big screen with curtains and soft red armchairs, and a near-full-screen view. A cartoon is 8–10 scenes. The AI picks the scenes, the animals and the subtitles; the game draws them (the AI model cannot draw pictures).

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
  - `09b-films` cartoons for the cinema
  - `10c-radio` music and radio
  - `10d-postcards` postcards and the album
  - `10e-hangouts` cozy places, story time, lessons, games, the club, the workshop, help requests
  - `10f-park` amusement parks, the theatre, square décor
- `src/i18n/<lang>.json`: translations (key = Russian text). `tools/i18n_extract.py` lists the missing ones.
- `server.py`, `accounts.py`, `ai.py`, `brain.py`: the server, logins, AI stories, talk and the AI director.
- `docs/AI_WORLD.md`: how the AI part of the world works.
