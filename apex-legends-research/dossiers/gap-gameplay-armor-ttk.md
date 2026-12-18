# gap-gameplay-armor-ttk — Armor / health / TTK evolution (dataset: gameplay_changes)

Run date 2026-12-18. 12 WebSearch calls used (budget cap). No direct fetches. 47 rows in raw/gap-gameplay-armor-ttk.json.

## Findings
- **Season 6 armor cut and revert (2020-08-18, ~1 month later).** S6 made all armor Evo Armor and cut every tier by 25 HP (red 125 -> 100, derived; red Evo gave 200 total HP vs 225). EA reverted values to pre-S6 about a month in; all-Evo structure kept. Intentional experiment, corrected after backlash. (One search summary wrongly dated this 2019; S6 started 2020-08-18.)
- **Season 20 Breakout (2024-02-13): Evo overhaul.** Lootable Evo Shields removed; Legend Armor levels via Evo points; Shield Cores drop from death boxes; crafter armor upgrade removed; new Evo Harvester / Evo Cache sources. Rationale (press): remove "randomness". Core mechanics (progress transfer, charge by colour) DISPUTED between GameSpot and Beebom.
- **Season 22 Shockwave (2024-08-06): aim assist.** Controller aim assist -25% in PC lobbies (one outlet: 0.4 -> 0.3), console crossplay into PC -18% (-22% performance mode), console-only lobbies unchanged; aim flinch removed from all weapons and most abilities (ring damage still flinches). Rationale: Eric Canavese said aim assist "too strong in PC lobbies".
- **Season 24 Takeover (2025-02-11): the actual "armor rework" of the 2025-26 era.** Armor from leveling capped at Level 3 (100 shields), red/125 only via Mythic Armor Upgrade Helmet; white/blue/purple helmets and headshot damage reduction removed; nearly all weapons got damage increases (TTK down); healing faster to use (values not retrieved). Community pushed for revert (not confirmed).
- **Season 28 Breach (2026-02-10):** Designer's Notes (per snippet) admit TTK had drifted up through repeated weapon nerfs plus deterministic armor sources; knockdown shields removed from floor loot and scaled to Legend Level (third-party). Evo-for-revives decay (100, then -25 each) is Pley.gg-only.
- **Ring:** only S18 Resurrection (2023-08-08) numbers found: Ring 2 3 -> 4/tick, Ring 4 20 -> 15/tick. Nothing found for S27-S31.
- **Movement:** tap-strafe removal announced for "patch 10.1" (2021) as intentional (inaccessible, no counterplay/readability, compounds with movement abilities); later delayed; reports of inconsistent rollout and restoration (intent unclear). Final status not retrieved.
- **Healing:** S29 Overclocked adds Chain Healing (queue/auto-repeat); S23 Lifeline heal perk doubling small-med healing; item-level use-time tables not found.
- **Season 31 Cipher state:** C.A.R. damage 14 -> 13 and Nemesis mags -4 rounds (Dec 9 update, corroborated); Dec 10 hotfix: Crypto EMP direct hit now 50 shield damage rather than full shield strip (single summary cluster). No Cipher armor/health/ring system changes found.

## Quantitative data (selected)
| Change | Before | After | Status |
|---|---|---|---|
| S6 red Evo shield | 125 | 100 (calc) | CALCULATED |
| S18 ring 2 dmg/tick | 3 | 4 (+33.3%) | OFFICIAL |
| S18 ring 4 dmg/tick | 20 | 15 (-25.0%) | OFFICIAL |
| S22 aim assist PC | ~100% | -25% | CORROBORATED |
| S22 console xplay aim assist | - | -18% (-22% perf) | OFFICIAL |
| S24 armor leveling cap | 125 | 100 (-20.0%) | OFFICIAL |
| S31 C.A.R. dmg | 14 | 13 (-7.1%) | CORROBORATED |
| S31 Nemesis mag | N | N-4 | CORROBORATED |
| S31 Crypto EMP shield dmg | full shield | 50 | THIRD_PARTY |

## Source references
- https://ea.com/games/apex-legends/news/season-6-armor-changes
- https://www.gamesradar.com/uk/apex-legends-season-6-patch-notes
- https://www.gamespot.com/articles/apex-legends-season-20-removes-evo-shields-adds-legend-upgrades-ranked-changes-and-120-fps-for-console/1100-6520837/
- https://beebom.com/apex-legends-evo-shield-changes
- https://www.ea.com/en-gb/games/apex-legends/news/shockwave-patch-notes
- https://www.pcgamesn.com/apex-legends/aim-assist-nerf-season-22
- https://www.ea.com/games/apex-legends/news/takeover-patch-notes
- https://dexerto.com/apex-legends/apex-legends-makes-huge-changes-to-shield-helmets-and-healing-in-season-24-3057202
- https://sportskeeda.com/esports/the-community-deserves-better-apex-legends-players-want-new-ttk-changes-reverted
- https://www.ea.com/games/apex-legends/apex-legends/news/28-0-designers-notes
- https://pley.gg/apex-legends/season-28-patch-notes/
- https://www.ea.com/games/apex-legends/news/overclocked-patch-notes
- https://www.ea.com/en-au/news/resurrection-patch-notes
- https://www.pcgamer.com/apex-legends-developer-explains-why-a-fan-favourite-movement-trick-has-to-die
- https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/
- https://pley.gg/apex-legends/respawn-cut-c-a-r-damage-and-nemesis-magazines-in-apex-legends/
- https://www.u4n.com/ja/news/apex-legends-patch-notes-c-a-r-nemesis-and-crypto-nerfs.html
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/anti-cheat-and-aim-assist-update---1782026/13651832

## Evidence quality
Only search-engine summaries were available; no official page was read in full. "OFFICIAL_CONFIRMED" rows rest on search summaries pointing at EA URLs. Mixed: 11 official-summary, 6 corroborated, 19 third-party, 7 UNAVAILABLE gap rows, 2 DISPUTED, 1 calculated, 1 inference. Developer rationale is mostly paraphrased press quotes; Designer's Notes were not read directly.

## Contradictions
- S6 date: one summary said 2019; actual S6 start 2020-08-18.
- S6 "damage to crack each tier" 50/125/250/500 (GamesRadar) does not match shield HP; interpretation unresolved (DISPUTED).
- S20 Shield Core transfer/charge rules: GameSpot vs Beebom (DISPUTED).
- A summary labelled the starting 4 cells/4 syringes change "Takeover (Season 7)"; scope (BR vs Takeover mode) uncertain.
- Task premise: no armor rework found in S27-S31; the armor rework is S24 (Feb 2025). Split 2 reset (~Dec 15), midseason 2027-01-05 and the Diamond+ 2-ban figure were not in this scope's results (2-ban is DISPUTED in the S31 file).

## Coverage gaps
Exact per-tier shield HP before/after at S6/S20/S24 for white/blue/purple; Evo damage thresholds; healing item numbers; S22/S23 healing rework (not found, may not exist); S27, S29, S30 armor/TTK notes; ring per-tick tables S19-S31; bunny-hop/superglide/wall-bounce history; final tap-strafe status; bleed-through; S28 aim assist "controller adjustments" contents; S31 armor numbers; Dec 9-10 patch official text.

## Limitations
12 searches, summary-level; some source dates inferred (July 10 anti-cheat/aim-assist change year 2026 inferred, season S29 inferred).

## Unresolved questions
What did the S28 "controller adjustments" change? Did Respawn ever restore tap-strafe officially? What are the S24 healing use-times? Are there ring changes after S18?
