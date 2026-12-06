# makefun-point-and-click-game

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/skwanz001/makefun-point-and-click-game/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/skwanz001/makefun-point-and-click-game/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Lamp of Tide Tea House** — a complete original point and click game that plays offline in a desktop browser from static files. Nara, a young courier, shelters from a storm in a floating tea house whose storm lamp has gone out. Feed the sill cat, strike the flint, light the brazier, unlock the lantern cabinet, and relight the lamp before dawn — while Old Bo, the tea master, remembers everything you do.

- One painted room, drawn entirely in code: rain window, cold brazier, lacquered lantern cabinet, and two characters who read by silhouette.
- A three-step story puzzle chain (fish → flint → fire → key → lantern), with a win state and a dawn ending.
- An NPC who remembers: Old Bo's lines change after the cat is fed, after the fire is lit, and after the lamp is won.
- Mouse + keyboard play (Tab hops between hotspots, 1–4 hold an item, H hints, M mutes), a cursor that names what answers back, and synthesized WebAudio sound — no audio or image files shipped.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in desktop Chrome. No build step, no network requests: every file the game loads lives under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
