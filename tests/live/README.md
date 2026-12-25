# Mounted-game tests

Each test starts the real game (React, all windows, all rules), presses real buttons and reads the real player state.

```bash
npm run test:live
```

`GAME_FILE="$PWD/(V11.0) australia-game-with-ai.tsx"` (a full path) runs the same tests against another version. The repairs of V11.1 fail there and pass on the current file.

| Files | What they prove |
|---|---|
| `r01` to `r15` | the fifteen repairs of plan section P1, row by row |
| `r16-action-types` | every action type that is sent is handled, and an unknown one does not compile |
| `r17-extra-action` | paying for one more action never leaves the player without the cash for the move itself |
| `a01` to `a07` | the Atlas: looking changes nothing, every button keeps its promise, the end of a match, looking back, a closed tab, where it is offered, matches for regions and points |
| `a08`, `a09`, `a10` | one adviser and one forecast: a question typed anywhere, the older page, the Co-Pilot's windows and the Atlas say the same, and pressing the recommended move does exactly that |
| `a11`, `a12` | contested matches: chosen at the setup, played to the last day, saved in the middle; what the rival says, what you can tell it, and that a loaded match goes on with both |
| `a13` | the Grand Tour and the scenarios from the first morning to the result, the final and the decisions of a region included |
| `a14`, `a15`, `a16` | the optional systems on the Atlas; the map's layers, the planned route and the market; how many messages come unasked |
| `a17`, `a18` | the search with the keyboard; past matches dealt again exactly, and the campaign from chapter to chapter |
| `a19` | every setting that is offered changes something: set with its own control, then read from the screen, the clock or the sound |
| `a20`, `a21` | the very first launch, with one idea a day, closed and opened again; every kind of match started with the answers given at the setup |
| `a22` | the safety check: one question before a risky move, by button and by key, with a safer move; the same reason is not asked about twice; the setting; the line in the morning; the sentence that says why the plan changed over night |
| `a23`, `a24` | the Co-Pilot: days, a region, the money and today's steps are handed over with limits, it stops where it was told to, and the player takes over at any moment; what it knows about the player is learned, shown and erased; a tab closed while it plays |
| `a25` | one authority on the map: the older rescue, automation rules and Auto Mode rest there, a running older Co-Pilot gives the match back when the map opens, and its limits are where the first hand-over begins |
| `a26` | a save holds facts only: what was left out is there again after loading, and two days later the match is the one that was never closed |
| `a27` | the calm screen: a move is drawn once and thought through once, and what only the older page shows rests until that page is opened |
| `a28` | the end of a match: every morning was kept, the turning day and the dearest choices are named, and a match is played on from an earlier morning: with the same moves it is the same match again, with others a new one that counts in no record |
| `k01-save-file` | a save file in the middle of a match: loaded after something else was played, the match ends exactly as if nothing had happened |
| `k02-replay-studio` | the older Replay Studio shows the live cash of every day |
| `k03-optional-rules` | whole matches with every optional rule on: the replay agrees, every move has one ledger line, no move of the rival is refused |
| `r20-actions-*` | "no message disagrees with its result": more than 1,000 random presses in Explorer, Nation, Full and with the Co-Pilot in control. `auditor.mjs` reads the messages as claims, `thousand.mjs` plays |

The matches run on a clock that waits for the game (`tools/live/clock.mjs`), so a busy computer changes nothing. `LIVE_CLOCK=real` uses the computer's own clock.
