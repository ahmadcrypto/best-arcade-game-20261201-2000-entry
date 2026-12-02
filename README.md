# Penjaga Mercusuar — Lighthouse Keeper

[![Make the best arcade game](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/ahmadcrypto/best-arcade-game-20261201-2000-entry/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/ahmadcrypto/best-arcade-game-20261201-2000-entry/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

An original arcade game set on an Indonesian coast at night. You are the keeper of a lighthouse: creatures of the dark sea — rolling dark waves, shadow jellyfish, mist sharks and ghost ships — swim in from the left, and only your light can banish them. Let them reach the shore and the lighthouse takes a hit; three hits and the light goes out.

An entry for the make.fun bounty "Make the best arcade game" ($100, top 50 share), which closes Wednesday 3 December 2026 at 03:00 WIB.

## How to play

Serve `game/` with any static server, then open `index.html` in a desktop browser:

```sh
node serve.ts
```

Then open http://localhost:8080 in a browser.

- **Mouse** — aim the lamp. **Click (hold)** — fire the beam of light.
- **Space** — Sapuan Cahaya: a burst of light around the lighthouse (2 charges, +1 when a wave is cleared).
- **P** — pause. **Enter / click** — start, and restart after game over.

## The rules, in ten seconds

Shoot the creatures before they reach the shore. A kill close to the lighthouse scores more than a far one — risk pays. Each wave sends more creatures, faster, and new kinds appear: mist sharks from wave 3, ghost ships from wave 5. The HUD shows your score at the top, the lighthouse's lives in the top-left corner, and the wave number at top-right. Game over shows your final score, your best, the wave you reached and how many creatures you banished.

## How it is built

Plain static files under `game/` — no library, no network request, no build step. The game is a 2D canvas game split into files with one job each:

- `game/src/config.js` — every tunable number (speeds, waves, scoring).
- `game/src/random.js` — the seeded generator behind `?seed=N`.
- `game/src/input.js` — mouse aim, clicks, and keyboard actions.
- `game/src/enemies.js` — the four creature kinds and how they swim.
- `game/src/world.js` — waves, scoring, beam, sweep, and lighthouse integrity.
- `game/src/render.js` — night sea, lighthouse, creatures, HUD, and all four screens.
- `game/src/audio.js` — small synthesized sounds (WebAudio, no files).
- `game/src/shots.js` — staging for the screenshots (`?shot=start|play|end`).
- `game/src/main.js` — boot and the fixed-step game loop.

`main.ts` copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
