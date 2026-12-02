# Dewdrop Allotment

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/bin45042-lgtm/dewdrop-allotment/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/bin45042-lgtm/dewdrop-allotment/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

An original gardening game for the browser. Twenty-four beds, three ten-day seasons and one
Harvest Fair: till, sow, water and pick seven crops that each pay on their own schedule, ship your
basket every night, and earn the most coins by day 30.

![Dewdrop Allotment in summer](screenshots/1-summer.jpg)

## Run it

```sh
node serve.ts    # then open http://localhost:8080 in desktop Chrome
```

## How it plays

- **Move**: arrows / WASD, or click a bed. **Use the tool in hand**: Space or click.
- **Tools**: 1 hoe, 2 watering can (refill at the well), 3 seed pouch (Q / R or click a packet), 4 basket.
- **B** or right-click a packet buys seeds. **Enter** sleeps: the basket ships and the night runs.
- Water carries between days and dries faster in a heatwave; rain soaks every bed; two dry nights
  wither a crop. Each harvest takes a point of soil, and a bed left empty for a night earns it back.
- Crops grow only in their seasons and wither when the season turns, so late plantings are a gamble:
  quick radishes, regrowing peas, peppers and kale, or the big-money corn, melons and pumpkins.

Everything is drawn in code and every sound is synthesised with Web Audio: `game/` is plain static
files with no network requests. `?shot=summer|spring|autumn|fair&seed=N` renders the screenshot
scenes, played forward by the same rules with `game/src/autoplayer.js`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
