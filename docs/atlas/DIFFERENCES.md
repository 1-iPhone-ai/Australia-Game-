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

## What the real game adds or says differently

The concept plays a small match of its own. The real game has more rules, so some words differ and a few things had to find a place.

| In the game | Why |
|---|---|
| The adviser's title is the move itself: "Explore Daintree Rainforest.", not "Go for Daintree Rainforest." | The game's sites are named as activities. |
| "Win chance" is the concept's place and form; alone, it reads "Likely finish" (V11.4) | Without a rival there is nothing to win against. |
| While the result of a move is shown, the summary keeps the numbers from before it | As in the concept: the change is seen when the card closes. |
| A text field, "Ask in your own words", under the adviser's questions (V11.4) | The plan asks for free questions, and the concept has no place for them. It is one line high and only in the Adviser tab. |
| An answer ends with up to three questions that follow from it | No answer is a dead end. The three take the place of the usual questions, so the panel does not grow. |
| "Play for me" is missing among the questions; the Co-Pilot is in the menu | Mandates arrive with beta 3. A button that does nothing yet is not shown. |
| "Why am I behind?" on the first morning has no bars | Nobody has moved yet. The only reason is the cash both sides begin with, and one sentence says so. |
| The bars are "Luck on sites", "Sites tried" and "Regions, fares, wages" | The corrected accounting of the concept. They add up to the lead to the dollar. |
| A menu button beside the map filters | Messages, saving, settings, help and the old page need one way in. It opens a card over the map; nothing is added to the play screen. |
| "More you can do here" in the region tab, closed until it is asked for | Wages, one more action, workshop, goods, stakes and loans exist in the real rules. |
| The stake has three amounts that follow the cash and the match's limit | The concept always bets 45% of the cash. The adviser's bet is still never more than that. |
| Percentages on the rival's arrows may stand beside the arrow | They cover no site, name or odds label. |
| Look back: a bar with "Day before", "Day after" and "Back to today" replaces the action bar while an earlier day is shown | The map, all three tabs and the summary show that day. Nothing can be played from there. |
| After the match: "New match", "Look back", "Full results" | The map stays; the old results page is one press away and leads back. |
| Short news above the action bar, for a few seconds | Levels, unlocked skills and refused presses. Everything is also in the message history. |
| In a match for regions or points the sentences, the chart and the "Best value" layer use that unit | The match is decided by it. |
