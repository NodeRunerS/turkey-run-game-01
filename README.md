# Gobble Dash — Tommy's Thanksgiving Escape

A complete, original 2D turkey escape game that plays offline in a desktop
browser from its own files. Tommy the turkey is running for his life: the
farmer is right behind him, and the road to freedom is full of fences,
rolling pumpkins, hay bales, swinging carving knives and ovens with open
flames. Reach the Thanksgiving table 1500 m away and Tommy escapes.

## How to play

Serve `game/` with any static HTTP server (e.g. `python3 -m http.server`
inside `game/`) and open `index.html` in desktop Chrome. No network is
needed; all art is hand-drawn on canvas and all sound is synthesized.

- **Space / ↑ / click** — jump (press again mid-air for a double jump)
- **↓** — slide under low hazards
- **P** — pause, **R** — restart, **M** — mute
- On touch screens the JUMP and SLIDE buttons appear.

## The run

- **HUD:** hearts (3 lives), score, distance in metres, current stage.
- **Pickups:** corn (+10 points), golden feather (restores one heart).
- **The farmer:** every hit knocks Tommy back toward him; three hits — or
  the farmer closing the gap — and Tommy is caught.
- **Stages:** 1. Farmyard (day, fences and pumpkins) → 2. The Barn (dusk,
  hay bales and swinging knives) → 3. The Kitchen (night, ovens and falling
  carving knives). Speed and hazard density rise with distance.

## Source layout

- `game/index.html` — page, canvas, touch buttons
- `game/src/main.js` — boot, game loop, state machine (title / playing /
  paused / caught / escaped)
- `game/src/config.js` — tuning constants
- `game/src/input.js` — keyboard, mouse and touch
- `game/src/world.js` — stages, spawning, hazards, pickups, collision
- `game/src/entities.js` — turkey and farmer physics
- `game/src/render.js` — all hand-drawn canvas art
- `game/src/audio.js` — synthesized WebAudio SFX and music loop
- `main.ts` — copies `game/` and `screenshots/` to the output dir and
  writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`

## License

MIT — see `LICENSE`.
