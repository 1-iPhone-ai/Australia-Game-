# V12 decisions

The owner settled these before the work began: Atlas is the interface for desktop and phone; contested rules are an optional trial and Classic stays selectable; balancing applies to new matches only; the old play page stays through V12.0; modular source with one single-file build; no workers, outside models, paid services or cloud.

| # | Decision | Why | Needs a human playtest? |
|---|---|---|---|
| 1 | One place names the current game, and every tool reads it. (V11.1: `src/current-game.ts`. Since V11.2 every tool joins `src/` itself, through `tools/current-file.mjs`.) | Five tools pointed at a stale file and nobody noticed for two versions. | No |
| 2 | V11.1 stays one file, edited as a copy named `(V11.1) australia-game-with-ai.tsx`. The split into modules happens in V11.2. | Repairs can be compared line by line with V11.0, and the split can then be proven to change nothing. | No |
| 3 | A repair that changes how a match plays out applies only to matches started on V11.1 or later (rules stamp 1110). Older matches and Classic V10.0 rules keep their behaviour, faults included. | Old saves must finish under their original rules, and replays must stay exact. | No |
| 4 | Test hooks are added while the test bundle is built, never written in the game. | The shipped file must not carry test code. | No |
| 5 | jsdom is a development dependency. The game itself still depends only on React. | Mounted tests need a page; the player never downloads it. | No |
| 6 | The approved move is checked again when it runs. It is never replaced by another one. | The brief asks for exactly this, and the player's word must count. | No |
| 7 | The national readings (row 7) are repaired for new matches only. | The rival multiplies some scores by them, so an old save would play on differently. | No |
| 8 | A region alarm needs the rival to stand in the region and to have the money. It can miss a rival who first earns or travels. | A warning that is wrong nine times in ten teaches players to ignore warnings. V11.4 replaces the rule with the forecast. | No |
| 9 | Each paid decision now pays back something that counts. Paying before day 10 is still a poor deal for a casual player. | The amounts are a first setting. | Yes: do players find the choices interesting? |
| 10 | The mounted tests run on a clock that waits for the game. | On a busy computer the pauses of several actors ended in another order and the same match came out differently. | No |
| 11 | The Atlas components and the picture check were built before the engine work reached them. | They depend on nothing in the game, and later milestones can be compared with the approved look from the start. | No |
| 12 | The modules are joined into one text instead of being bundled. | The brief asks for one readable `.tsx`. Joining keeps every name and comment, and everything is tested in exactly the text that is delivered. The price: top-level names must be unique in the whole game. | No |
| 13 | The self-tests are joined only for development. Developer screens in the delivered game say so. | They were a fifth of the file and no player runs them. | No |
| 14 | Unused code moved to `src/attic` and is not built. It is not deleted. | The retire list is a V12.1 decision. | No |
| 15 | Vite was raised by one patch version and nothing else in the tool chain changed. | A critical weakness of the development server, and this project opens it to the whole network. | No |
