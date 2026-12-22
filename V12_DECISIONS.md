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
| 16 | New one-player matches (rules stamp 1130) use one rulebook for both sides, `src/kernel`. Where the two sides' rules differed, both now follow the player's: mastery and streak pay, the second find, the price of one more action, stakes only where one stands. | The rival played by other rules than the player and nobody could see it. How strong the rival is under the new rules is measured together with the new rival (beta 1). | Yes: difficulty is tuned again with the new rival (beta 1) |
| 17 | Efficiency Expert saves an action on every kind of move, for both sides. A free try is used up by any try. Work is open to both. Cash never falls below zero. | One rule each instead of two that contradicted each other. | No |
| 18 | The hidden daily event that changed cash without a word is gone from new matches. | Nobody could plan for it or see it. V11.5 brings events that are announced. | No |
| 19 | Team matches keep the rules of V11.1 (stamp 1110) through V12.0. | Four actors, treasury and negotiations are not part of the rulebook yet. | No |
| 20 | The first Atlas is a switch on the play page, for matches against the rival and alone. Scenarios, the Grand Tour and team matches keep the old page until beta 2. | It becomes the usual screen when every feature has its place there. | Yes: does the Atlas replace the old page? |
| 21 | Autosave is on for everybody who never touched its switch. A match that is waiting comes before the guided first match. | Closing the tab must cost at most the current turn. | No |
| 22 | The adviser plays for the goal of the match. In a match for points one point is worth $2,000 to it; in a match for regions a region is worth a share of the cash that grows towards the end. The numbers come from matches against itself. | It used to think of money only and lost a match for regions on day 15 while its cash was ahead. | Yes: does the advice feel right? |
| 23 | The adviser does not suggest crafting. | Measured over 60 matches per character: crafting alone earns less than half of what sites earn, and mixing the two gains nothing. | No |
| 24 | One move is one message. Personal records are kept but no longer announced during a match. | Five messages for one win pushed the result off the screen. | Yes: is anything missed? |
| 25 | The journal is the replay. A match for one player is played again from its seed and its moves; the old Replay Studio stays, repaired. | The journal of a whole match is 20 KB and exact; the studio's file was 430 KB per checkpoint and showed another match's cash. | No |
| 26 | The same seed is the same match, also the second time in one visit. Rare events of earlier matches are no longer avoided. | Found while testing: the second match with a seed had other events than the first. | No |
| 27 | Older saves are stored as test files made by the versions that wrote them, together with the days those versions played from there. | Only the old version itself knows what its rules are. | No |
| 28 | Remarks of the older assistants ("Background AI: …") go to the message history on the Atlas, not on top of the map. | The map and the adviser say the same. | No |
| 29 | The Balance Lab keeps its own simplified world. Release measurements use `tools/lab`. | It answers another question, and its report is replaced when the rival is (beta 1). | No |
