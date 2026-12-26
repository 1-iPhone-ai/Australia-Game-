# Atlas: concept against component

The concept in `V12.0_UI_CONCEPTS.html` is the approved design. `tools/atlas/compare.cjs` draws the same moment of the same match with
the concept and with the components in `src/atlas`, and measures how much of the picture differs (a pixel counts when a colour channel
is off by more than 40 of 255). Run it with:

```bash
NODE_PATH=$(npm root -g):$PWD/node_modules node tools/atlas/compare.cjs
```

| Size | Largest difference | Why it is not zero |
|---|---|---|
| Desktop 1360 | 0.4% | Tasmania's odds labels no longer cover each other, and the van stands beside the island |
| Tablet 820 | 1.2% | The van stands beside Tasmania instead of on top of its four sites |
| Phone 430 and 390 | 2.8% | Larger map text and markers, see below |
| Phone 390, the result of a site | 50% | The card stands in the middle of the screen instead of 150 px below the top of the page (item 5) |
| Phone 320 | 20% | The summary no longer overlaps itself, which moves everything below by 5 pixels |

## Differences made on purpose

1. **Odds, percentages and labels on a phone.** In the concept they come out at 6 to 7 pixels on a 390 px screen. They now never fall
   below 11 pixels, and the site markers and the ACT callout grow with them.
2. **Odds labels and markers avoid each other.** The concept puts every label to the right of its site, so labels cover each other in
   Tasmania and a visitor's marker hides sites. A label now takes the free place nearest to its site. A marker keeps its usual place
   unless sites or another marker are under it. Tasmania is smaller than a marker: whoever is there stands in the sea west of it. On a
   desktop and at 390 px no odds label covers a site, a name or a marker, wherever the two players are. An arrow into Victoria ends beside
   its letters, not under them.
3. **Summary at 320 px, and with long names or sums of six digits.** The win chance goes under its label and its small bar is left out.
4. **A phone held sideways.** In the concept the action bar covers a third of the map there. The map and the panel now stand side by
   side, and everything needed for a turn is visible at once. Compared with our own approved pictures in `tests/atlas/own`.
5. **The result of a site on a phone** is centred on the screen, not 150 px below the top of the page, so it is seen after scrolling.
6. **The map is fitted into the space beside the panel.** At 1360 px this is the same picture. Between 980 and 1050 px the concept's
   panel covered the ACT.
7. **Keyboard.** The map is one stop for the Tab key and the arrow keys move between places. The focus ring is drawn around the whole
   place in ink and gold; the concept's thin gold line cannot be seen on gold land.
8. **Phone summary figures** are 16 px instead of 17 px, so that the whole interface keeps to seven text sizes.
9. **Victoria can be pressed on the sea at its coast** as Tasmania can: on the small map of the setup its shape alone is a pixel too low
   for a finger.
10. **Large text.** The concept has one text size, the game's settings go up to 150%. The arrangements for little room come as soon as
   the text needs them: the score line stands in two rows, the recommended move in a row of its own, a comparison bar under its label
   (on a phone held sideways always, where it was 13 pixels long beside it), and a message stands on the action bar however tall it is.

## What the real game adds or says differently

The concept plays a small match of its own. The real game has more rules, so some words differ and a few things had to find a place.

| In the game | Why |
|---|---|
| The adviser's title is the move itself: "Explore Daintree Rainforest.", not "Go for Daintree Rainforest." | The game's sites are named as activities. Inside a sentence they get a noun, as in the concept: "Scientist won the rock carving", not "won Make a rock carving". |
| The morning's card tells first what changes today: a warning, a new season, a decision, the last day; then what the rival did (V12.0) | On a phone only its first lines are in view. Beside the map it never covers the filters: a long morning scrolls inside the card. |
| "Win chance" is the concept's place and form; alone, it reads "Likely finish" (V11.4) | Without a rival there is nothing to win against. |
| While the result of a move is shown, the summary keeps the numbers from before it | As in the concept: the change is seen when the card closes. |
| A text field, "Ask in your own words", under the adviser's questions (V11.4) | The plan asks for free questions, and the concept has no place for them. It is one line high and only in the Adviser tab. |
| An answer ends with up to three questions that follow from it | No answer is a dead end. The three take the place of the usual questions, so the panel does not grow. |
| "Play for me" opens a short form with the limits, and the menu has a window with all of them (V12.0) | The concept only names the button. The plan asks for a mandate with limits, a preview and a way to take over. |
| While the Plan tab is open the map shows the planned route, numbered, instead of the rival's arrows (V12.0) | Both at once cross each other. The arrows are back with the other tabs and on the rival's own layer. |
| Four more map layers, chosen in the menu under "What the map shows": odds, goods, fares, events. A line under the filters says what is shown, with a cross that leads back (V12.0) | The plan asks for map layers that recolour the map. The three filters of the concept stay the only permanent ones. |
| The words of a layer stand beside or above the letters of a region where a marker, a site, the coast or a border is in the way, with an edge in the region's colour. On a phone Victoria has no room for them, they stand in the sea below it | They must be readable in every region at every width. |
| A region's letters have the same edge where the planned route, an arrow or the rival's trail runs through them (V12.0) | The dashes of a route went right through "SA" and "NT". Everywhere else the letters stand on the land without an edge, as in the concept. |
| The rival's last trip is a dotted line on its own layer; what it says it is after has a dashed outline (V12.0) | What was seen and what was only claimed are told apart. |
| A quote of the rival in the Adviser tab in contested matches (V12.0) | The new rival announces what it is after. It is one line and only today's. |
| A line with the idea of the day above the panel in the first match (V12.0) | The plan asks for a first match that teaches by playing. It has no button and goes away by itself. |
| Setup, settings, help, saves, contracts, deals, market and the search in the same design (V12.0) | The concept shows the match only. They use its panel, its fields and its colours. |
| "Why am I behind?" on the first morning has no bars | Nobody has moved yet. The only reason is the cash both sides begin with, and one sentence says so. |
| The bars are "Luck on sites", "Sites tried" and "Regions, fares, wages"; on a contested map regions and businesses have a bar of their own, and extra actions have one as soon as somebody bought one | The corrected accounting of the concept. They add up to the lead to the dollar, and the largest cost of a match does not hide among the fares. |
| A menu button beside the map filters | Messages, saving, settings, help and the old page need one way in. It opens a card over the map; nothing is added to the play screen. |
| "More you can do here" in the region tab, closed until it is asked for | Wages, one more action, workshop, goods, stakes and loans exist in the real rules. |
| The stake has three amounts that follow the cash and the match's limit | The concept always bets 45% of the cash. The adviser's bet is still never more than that, only in a Classic match for regions up to half (V12.0): there it decides matches. |
| Percentages on the rival's arrows may stand beside the arrow | They cover no site, name or odds label. |
| Look back: a bar with "Day before", "Day after" and "Back to today" replaces the action bar while an earlier day is shown | The map, all three tabs and the summary show that day. Nothing can be played from there. |
| After the match: "New match", "Play on from day N", "Look back", "Full results" | The map stays and shows who holds what; the old results page is one press away and leads back. The plan asks for a replay from the day on which the match turned: the button names it, and while looking back the action bar offers every other day that was kept. |
| Under the bars of a finished match: the day it turned, and one line on the player's own choices | The plan asks for luck, choices and the turning point. The bars stay exact; what the choices cost is an estimate, so it stands beside them and is called one. |
| Short news above the action bar, for a few seconds | Levels, unlocked skills and refused presses. Everything is also in the message history. |
| In a match for regions or points the sentences, the chart and the "Best value" layer use that unit | The match is decided by it. |
