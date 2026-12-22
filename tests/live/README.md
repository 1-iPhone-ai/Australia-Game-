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
| `k01-save-file` | a save file in the middle of a match: loaded after something else was played, the match ends exactly as if nothing had happened |
| `k02-replay-studio` | the older Replay Studio shows the live cash of every day |
| `k03-optional-rules` | whole matches with every optional rule on: the replay agrees, every move has one ledger line, no move of the rival is refused |
| `r20-actions-*` | "no message disagrees with its result": more than 1,000 random presses in Explorer, Nation, Full and with the Co-Pilot in control. `auditor.mjs` reads the messages as claims, `thousand.mjs` plays |

The matches run on a clock that waits for the game (`tools/live/clock.mjs`), so a busy computer changes nothing. `LIVE_CLOCK=real` uses the computer's own clock.
