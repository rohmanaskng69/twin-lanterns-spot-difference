# twin-lanterns-spot-difference

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rohmanaskng69/twin-lanterns-spot-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/rohmanaskng69/twin-lanterns-spot-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Lanterns is a spot-the-difference hunt through three hand-drawn places — a lantern harbour at dusk, a night market, and a glass greenhouse. Each picture has a twin, and some things quietly changed between them: a cat wandered off, a sail was dyed, a scooter turned around. Find every difference across 12 levels, protect your combo, spend tiered hints wisely, and lean on the magnifying loupe and flicker-compare when your eyes start lying. Every scene is painted procedurally on canvas from one source of truth, so the differences are exactly the declared ones — never rendering accidents.

## Run it

```sh
# play: open game/index.html in desktop Chrome (offline, no network)
# hand in: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it plays

- Click a difference in either picture; found rings appear on both twins and the counter of differences left ticks down.
- 12 levels (5 to 10 differences): later visits hide quieter kinds of change — detail, mirror and pattern instead of pop-outs.
- Combo scoring, par-time bonus, 3-star ratings, and a journal that remembers which kinds of change you keep needing hints for.
- Tiered hints: first the kind of change, then the quadrant, then a pulsing ring — each tier costs score.
- Loupe (M) magnifies either twin; hold Space to flicker-compare; arrows + Enter + Tab play the whole game by keyboard.
- Synthesised WebAudio plucks, no assets, no network requests, progress saved locally.

## Layout

- `game/index.html` + `game/src/` — config, seeded RNG, audio synth, the three scene painters with declared mutations, game state, renderer, screenshot staging, input/boot.
- `main.ts` — copies `game/` and `screenshots/` to the output and writes `dossier.json` via `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the shipped game, mid-hunt: harbour with the loupe out, festival market with a quadrant hint, the glass garden, and the keeper's ten-difference round.

Fairness note: each scene is painted from one data source and the twin is the same painter with declared mutations switched on, so the number of differences is exact by construction. Difference spacing keeps every click unambiguous, and colour changes also differ in lightness so they survive a grayscale check.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rohmanaskng69&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
