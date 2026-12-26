# A whole match in pictures

The delivered page, `release/australia-game.html`, played in headless Chromium by somebody who presses the recommended move until there is none and then ends the day: Contested Australia, for money, Tourist against Scientist, Medium, match number 4242. Once on a desktop (1360 × 780), once on an emulated phone (390 × 844). The same number gives the same match, so both end with $154,500 against $66,031.

```bash
NODE_PATH=$(npm root -g) node tools/atlas/match.cjs release/australia-game.html docs/atlas/match desktop --deal 4242
```

| Pictures | What they show |
|---|---|
| 01 to 04 | the setup, day one, a region that was selected, the Adviser tab |
| 05 to 07 | the result of a site, the rival's turn, the next morning |
| 08 to 11 | day 12: "Why am I ahead?", the plan with its route, the filter "Best value", a question in one's own words |
| 12 and 13 | the finished match; on the phone also what stands below the map |
