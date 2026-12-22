# Atlas: concept against component

The concept in `V12.0_UI_CONCEPTS.html` is the approved design. `tools/atlas/compare.cjs` draws the same moment of the same match with
the concept and with the components in `src/atlas`, and measures how much of the picture differs (a pixel counts when a colour channel
is off by more than 40 of 255). Run it with:

```bash
NODE_PATH=$(npm root -g):$PWD/node_modules node tools/atlas/compare.cjs
```

| Size | Largest difference | Why it is not zero |
|---|---|---|
| Desktop 1360 | 0.3% | Tasmania's odds labels no longer cover each other |
| Tablet 820 | 1.2% | The van stands beside Tasmania instead of on top of its four sites |
| Phone 430 and 390 | 2.8% | Larger map text and markers, see below |
| Phone 320 | 20% | The summary no longer overlaps itself, which moves everything below by 5 pixels |

## Differences made on purpose

1. **Odds, percentages and labels on a phone.** In the concept they come out at 6 to 7 pixels on a 390 px screen. They now never fall
   below 11 pixels, and the site markers and the ACT callout grow with them.
2. **Odds labels and markers avoid each other.** The concept puts every label to the right of its site, so labels cover each other in
   Tasmania and a visitor's marker hides sites. A label now takes the free place nearest to its site. A marker keeps its usual place
   unless sites are under it.
3. **Summary at 320 px, and with long names or sums of six digits.** The win chance goes under its label and its small bar is left out.
4. **A phone held sideways.** In the concept the action bar covers a third of the map there. The map and the panel now stand side by
   side, and everything needed for a turn is visible at once. Compared with our own approved pictures in `tests/atlas/own`.
5. **The result of a site on a phone** is centred on the screen, not 150 px below the top of the page, so it is seen after scrolling.
6. **The map is fitted into the space beside the panel.** At 1360 px this is the same picture. Between 980 and 1050 px the concept's
   panel covered the ACT.
7. **Keyboard.** The map is one stop for the Tab key and the arrow keys move between places. The focus ring is drawn around the whole
   place in ink and gold; the concept's thin gold line cannot be seen on gold land.
8. **Phone summary figures** are 16 px instead of 17 px, so that the whole interface keeps to seven text sizes.
