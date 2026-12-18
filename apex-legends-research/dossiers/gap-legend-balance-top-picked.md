# gap-legend-balance-top-picked — Legend balance history (Wraith, Pathfinder, Octane, Horizon, Loba, Mad Maggie, Bangalore, Caustic, Mirage, Lifeline, Gibraltar, Wattson)

Researched 2026-12-18. 12 of 12 WebSearch calls used. Datasets: `legend_changes` (54 rows), `legend_stats` (27 rows). Data file: raw/gap-legend-balance-top-picked.json.

## Findings
- Search snippets rarely contain numbers; most hits are patch-note index pages with the legend sections cut off. Yield was low, so many rows are `UNAVAILABLE` placeholders that record gaps.
- **Pathfinder**: S5 (Fortune's Favor, 2020-05-12) grapple cooldown 15 -> 35s (nerf; rationale: multi-grapple fights too powerful/illegible). Oct 2020 Aftermarket made the cooldown distance-based (min 10s, max 35s). A later esports.gg article says S25 restored a variable 15-30s cooldown (DISPUTED against 10-35s). Chaos Theory (2021-03-09) gave Pathfinder a low profile buff.
- **Octane**: S9 Legacy Stim health cost 12 -> 20 HP and cooldown between stims 4 -> 1s (summary-level, mixed change). S27 Split 2 (announced 2026-01-05) rework: Swift Mend 1.5 -> 3.0 HP/s, Stim cooldown 1.8 -> 0.7s, new Stim Surge (6s, 0 HP, 20s cooldown, does not trigger Stim cooldown), Triple Jump, Thick Skin -10 HP stim cost. S28 (Breach) removed Fortified from Stim Surge and reduced the speed boost (no numbers).
- **Wraith**: S8 hitbox enlarged to cut win rate (no numbers); S9 Low Profile removed from Wraith, Lifeline, Wattson; a patch fixed using weapons while knocked. No tactical/ultimate numeric changes retrieved.
- **Horizon**: Emergence (S10, 2021-08-03) reduced Black Hole post-pull slow and raised Gravity Lift up-speed to a midpoint between 9.1 and Legacy values (official, no numbers). S9 nerfs and S27 "vertical dominance" rework recorded without numbers.
- **Loba**: S9 Black Market Boutique cooldown increased (no value); S31 Cipher nerf with new cooldowns (values not retrieved); Astral Anomaly event 99% starting ult charge vs 50%; Lost Treasures BMB range display fix.
- **Mad Maggie**: Wild Iron (S26): Riot Drill firing animation +10% speed, Wrecking Ball throw +25%; S26 midseason damage fix (up to 33% shortfall); Breakout (S20) upgrades Big Drill +50% depth/width and Drillslinger -25% active duration; Ignite midseason (S19) friendly Wrecking Ball no longer destroys Amped Walls.
- **Caustic/Gibraltar**: March 2019 trap cooldown 30 -> 25s; April 2019 (Patch 1.1.1) 10% damage reduction passives for both; Chaos Theory (S8) Nox Gas Grenade cooldown 2.5 -> 3.5 min, Nox damage flat 5/tick instead of 6->12 ramp, Gibraltar dome 15% faster item use removed. Wattson got an unspecified Chaos Theory buff and a S19 Ignite midseason Pylon/smoke fix.
- **Lifeline**: S9 nerf (no numbers), S31 buff (shield returns; no numbers).
- **Bangalore, Mirage**: nothing numeric retrieved.
- S31 context confirmed: Cipher launched 2026-11-03 as patch 3.23 (mp1st), with Crypto rework, Lifeline/Revenant buffs, Loba/Axle nerfs. The Dec 9-10 nerfs to C.A.R./Nemesis/Crypto EMP and the Dec 15 Split 2 ranked reset were NOT checked (outside this task's budget).

## Quantitative data
See legend_changes/legend_stats in the JSON. Verification mix: THIRD_PARTY 36 (approx.), OFFICIAL_CONFIRMED 20, UNAVAILABLE ~23, DISPUTED 3, ESTIMATE 1. Converted: Caustic Nox Gas Grenade 2.5/3.5 min -> 150/210 s.

## Source references
- https://gamespot.com/articles/apex-legends-patch-notes-cross-play-update-changes-wraith-and-pathfinder-again/1100-6482944
- https://www.gamesradar.com/apex-legends-patch-notes
- https://ea.com/games/apex-legends/news/aftermarket-patch-notes
- https://esports.gg/news/apex-legends/justice-pathfinder-is-getting-a-buff-in-apex-season-25
- https://www.dexerto.com/apex-legends/apex-legends-buffs-nerfs-season-9-1528418/
- https://www.ginx.tv/en/?p=15811
- https://www.ea.com/ea-play/news/emergence-patch-notes
- https://allthings.how/apex-legends-season-27-split-2-legend-tuning-reshapes-octane-newcastle-and-crypto/
- https://twistedvoxel.com/apex-legends-season-28-patch-adjusts-octane-stim-and-removes-fortified/
- https://www.ea.com/games/apex-legends/news/wild-iron-event
- https://www.gfinityesports.com/article/apex-legends-season-26-mid-season-patch-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends™-breakout-patch-notes/9467127
- https://www.ea.com/ea-play/news/ignite-mid-season-patch-notes
- https://ea.com/games/apex-legends/news/live-balance-update-march-2019 and https://www.ea.com/news/live-balance-update-april-2019
- https://www.dexerto.com/apex-legends/apex-legends-chaos-theory-update-patch-notes-legend-buffs-and-nerfs-1526803/ ; https://gamespot.com/articles/apex-legends-chaos-theory-patch-notes-released-lots-of-quality-of-life-updates/1100-6488423/
- https://ea.com/games/apex-legends/news/lost-treasures-patch-notes
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes ; https://esports.gg/news/apex-legends/apex-legends-cipher-patch-notes-all-buffs-and-nerfs-in-season-31/ ; https://dotesports.com/apex-legends/news/apex-legends-season-31-crypto-lifeline-revenant-buff ; https://www.theclick.gg/?p=97611 ; https://mp1st.com/title-updates-and-patches/apex-legends-cipher-update-now-live-via-patch-3-23-1-000-138

## Evidence quality
All facts come from WebSearch summaries, not fetched page text, so snippet-to-URL mapping is sometimes ambiguous; ambiguous ones are THIRD_PARTY even when an ea.com URL is cited. OFFICIAL_CONFIRMED rows are those where the summary explicitly attributed a quoted fact to the named EA page. Patch ids for P-20260105-amped-midseason is constructed from an announced date, not read from an official slug.

## Contradictions
- Pathfinder cooldown range: 10-35s (Aftermarket, Oct 2020) vs 15-30s (esports.gg, S25): DISPUTED; undocumented intermediate changes possible.
- Octane stim cooldown: S9 new value 1s vs S27 "previous" value 1.8s: an unretrieved change in between. Octane regen: Evolution-era 1.5 -> 1 vs S27 base 1.5: implies another unretrieved change.
- Wraith hitbox: S8 "larger hitbox" vs S9 "Low Profile removed" may be the same change attributed to different seasons.
- S31 Axle: GameRiv frames Axle changes as part of Cipher; TheClick treats them as earlier context (the repo has an Axle hotfix on 2026-10-01).

## Coverage gaps
Almost all numeric values: Wraith (all abilities), Horizon numbers, Loba S9 and S31 cooldowns, Mad Maggie cooldown history, Bangalore, Mirage, Gibraltar after 2021, Lifeline numbers, Wattson numbers, current S31 ability values for all 12 legends. Search budget exhausted at 12; no fetch tools to read official pages. Dec 2026 patch effects on these legends unchecked.

## Limitations
Search summaries are model-generated and can misattribute; no page text read. Season ids for undated items left null rather than guessed.

## Unresolved questions
1. Official numeric tables for S31 Loba/Lifeline changes (ea.com Cipher notes).
2. Octane stim cooldown/regen timeline S9-S27.
3. Pathfinder grapple cooldown 2020-2026 timeline and S25 live values.
4. Wraith's cross-play (Oct 2020) changes and any S5-S30 ability changes.
5. Which patch added Wraith's hitbox enlargement (S8 vs S9).
