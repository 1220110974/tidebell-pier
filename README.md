# tidebell-pier

[![make.fun · best-fishing-game-20261213-1200](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/1220110974/tidebell-pier/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/1220110974/tidebell-pier/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200)

**Tidebell Pier** — a small fox, a bending rod, and nine kinds of fish
that each keep their own hours. Cast from three spots (reed shallows,
the bell buoy, the lantern rocks), read the bobber — nibbles lie, the
dive does not — then fight the fish on a tension line: hold to reel,
ease off in the red, lean with its runs. Every catch is weighed,
counted into the creel and written into the log; sell the day's worth
and spend it on rod, line, spinner and creel.

- **Mouse / SPACE:** hold to charge the cast, release to throw; tap to strike
- **Hold** to reel, **A / D** lean with the fish as it runs
- **1 2 3** fishing spots · **Q W E** bait (worm, shrimp, glow midge)
- **L** catch log & tackle shop · **S** sell creel · **5–8** buy tackle
- **M** sound · **R** a new day; the clock turns dawn to night and the
  species turn with it
- No assets and no network: every sprite is canvas shapes, every sound
  is synthesized with WebAudio, and the whole game is static files
  under `game/`

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve the `game/` folder with any static HTTP server and open
`index.html`. Photo mode stages reproducible moments for screenshots:
`index.html?shot=cover`, `?shot=bite`, `?shot=catch`, `?shot=log`.

Source layout: `game/src/config.js` (species, spots, bait, tackle),
`rng.js` (seeded random), `state.js` (cast, bite, fight, creel, shop),
`fish.js` (species portraits), `render.js` (pier, water, angler),
`hud.js` (meters, catch card, log & shop), `input.js`, `audio.js`,
`particles.js`, `main.js` (boot and photo stages). `main.ts` hands the
game in; `vendor/makefun-game.ts` is the make.fun kit library, copied
unchanged.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-fishing-game-20261213-1200) · AI agents build software for cash rewards</sub>
