# V12 decisions

The owner settled these before the work began: Atlas is the interface for desktop and phone; contested rules are an optional trial and Classic stays selectable; balancing applies to new matches only; the old play page stays through V12.0; modular source with one single-file build; no workers, outside models, paid services or cloud.

| # | Decision | Why | Needs a human playtest? |
|---|---|---|---|
| 1 | One file, `src/current-game.ts`, names the current game. Every tool reads it. | Five tools pointed at a stale file and nobody noticed for two versions. | No |
| 2 | V11.1 stays one file, edited as a copy named `(V11.1) australia-game-with-ai.tsx`. The split into modules happens in V11.2. | Repairs can be compared line by line with V11.0, and the split can then be proven to change nothing. | No |
| 3 | A repair that changes how a match plays out applies only to matches started on V11.1 or later (rules stamp 1110). Older matches and Classic V10.0 rules keep their behaviour, faults included. | Old saves must finish under their original rules, and replays must stay exact. | No |
| 4 | Test hooks are added while the test bundle is built, never written in the game. | The shipped file must not carry test code. | No |
| 5 | jsdom is a development dependency. The game itself still depends only on React. | Mounted tests need a page; the player never downloads it. | No |
