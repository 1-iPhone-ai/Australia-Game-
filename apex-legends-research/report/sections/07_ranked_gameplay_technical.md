# 7. Ranked, Matchmaking, Core Gameplay and Technical Evolution

This chapter covers the ranked ruleset history, rank-distribution observations, matchmaking changes, core gameplay and movement systems, and the technical record (tick rate, netcode, crossplay, platforms, anti-cheat). It draws on five datasets (`ranked_rules`, `ranked_distribution`, `matchmaking_changes`, `gameplay_changes`, `technical_changes`) and on the ranked-type rows of the `patches` registry. Armor, healing and TTK are treated in full in Chapter 5 (5.6 and 5.7), and are summarised here only so that the system-by-system view is complete. Appendices E (coverage) and F (evidence quality) hold the coverage and evidence tables.

Five limits apply throughout:

- **Ranked systems are not comparable across seasons.** The data shows RP, then LP, then RP again, plus an announced S32 redesign, with different tiers, entry costs and reset rules. Any number from one season says nothing about another.
- **Rank-distribution rows are tracker snapshots, not the player base.** No row that holds a retrieved value has an official source (the two EA-sourced rows are UNAVAILABLE, 7.3). Several are DISPUTED or implausible (7.3).
- **No effect claims.** The analysis found zero eligible pre/post pairs for balance changes and popularity. Where this chapter reports an effect of a ranked or matchmaking change, it is only because a source states it, and it is labelled as that source's statement.
- **"Official" means a search result pointed to an official EA page whose summary stated the fact.** Page bodies were usually not read (Chapter 1). Most Season 31 ranked detail is therefore snippet-level.
- **Rows with no source are not used.** Six `technical_changes`, six `ranked_distribution`, six `gameplay_changes`, three `ranked_rules` and one `matchmaking_changes` row are RECALL_UNVERIFIED. Their values are not used as evidence. A few are mentioned below only to show that a recalled claim was contradicted by a later row, or to mark a conflict.

## 7.1 Evidence base

| Dataset | Rows | Official | Corroborated | 3rd-party | DISPUTED | Other |
|---|---:|---:|---:|---:|---:|---|
| `ranked_rules` | 52 | 14 | 6 | 12 | 4 | 3 recall-unverified, 13 UNAVAILABLE |
| `ranked_distribution` | 36 | 0 | 0 | 15 | 6 | 1 calculated, 6 recall-unverified, 8 UNAVAILABLE |
| `matchmaking_changes` | 20 | 8 | 3 | 2 | 1 | 1 recall-unverified, 5 UNAVAILABLE |
| `gameplay_changes` | 145 | 41 | 14 | 37 | 10 | 2 inference, 1 calculated, 6 recall-unverified, 34 UNAVAILABLE |
| `technical_changes` | 63 | 11 | 10 | 14 | 4 | 1 estimate, 1 calculated, 6 recall-unverified, 16 UNAVAILABLE |

UNAVAILABLE rows are kept as visible gaps. They are not evidence that nothing happened. Most of them record that the shared search budget ran out before a topic was reached (Chapter 1).

## 7.2 Ranked rulesets by season

### 7.2.1 History, S02 to S20

Where a ranked row carries no date (S12, S13 and S17), the date shown is the season start from the seasons dataset, not a date stated for the rule change.

| Season / date | Documented rule or change | Evidence |
|---|---|---|
| S02, 2019-07-02 | Ranked Leagues Series 1 launched with six tiers (Bronze, Silver, Gold, Platinum, Diamond, Apex Predator), entry costs 0/1/2/3/4/5 RP, level 10+ required; a squad was matched to its highest-ranked member and each member paid their own cost (patch registry, which warns that one source example mislabels a Platinum or Diamond cost, so per-tier figures are cautious). Whether a Rookie tier existed is not confirmed. Scoring is unresolved: `ranked_rules` has none, and the registry summary gives a 5-kill/assist cap with placement multiplier that `ranked_rules` attributes to Series 2 | official ([EA](https://www.ea.com/en-au/news/ranked-leagues-mode-details)) |
| S03, 2019-10-01 | Series 2: entry costs 0/12/24/36/48/60 RP (each paid tier 12 times its Series 1 cost, arithmetic from the two rows); assists added (damage within 5 s before a knockdown); kills plus assists capped at 5 per match with a placement multiplier; point values scaled up. EA's stated reason, per a summary, was flexibility between 1 RP and 2 RP steps. The registry notes community criticism of the RP economy | official ([EA](https://www.ea.com/en-au/games/apex-legends/news/ranked-league-series-2)); the "all points multiplied by ten" detail is unresolved against the cost figures |
| S04 to S05 | Split 2 moved to Kings Canyon from 2020-03-24 (S04) and to World's Edge from 2020-06-23 (S05), each with a soft reset. Rules pages for Series 3 and 4 exist only as URL leads | 3rd-party (dates); rules UNAVAILABLE |
| S06 to S08 | S06: "series" wording retired for "season", split 1 World's Edge, split 2 Kings Canyon; EA targeted matchmaking disparity (a Platinum-lobby example is named, the figure is not recorded). S07: split 1 Olympus, split 2 World's Edge. S08: placement RP starts at 13 teams left (was 10) and the kill/assist count for RP rose to 6; split 1 Kings Canyon until 23 March, then Olympus | official (patch registry; page text not seen) |
| S09 to S10 | S09 "Legacy ranked" is a URL lead only; there is no S10 ranked row | UNAVAILABLE |
| S11, 2021-11-02 | Escape overhaul: kill RP depends on the rank gap between killer and victim; kill points reworked and uncapped; no extra penalty for dying to a lower rank; placement points unchanged; no demotion added; Ranked Arenas also split in two (pre-launch coverage; exact RP numbers not retrieved). A forum recollection claims a 175 RP kill cap in S11, and the S12 row calls 175 the "previous" cap, which conflicts with "uncapped" | corroborated (patch registry); the 175 claim is 3rd-party and unverified |
| S12, 2022-02-08 | Max kill/assist RP per match cut from 175 to 125 (a verifier correction replaced "roughly halved" for the mid-game per-kill bonus, which went about 12 to 11). Placement RP raised for top squads: 1st 125 (was 100), 2nd 95 (was 60) confirmed; 3rd 70 and per-kill/assist bonuses (+15 for 1st down to +1 for 10th) not verified. Split 1 on Olympus, split 2 on Kings Canyon | corroborated; map split confirmed |
| S13, 2022-05-10 | Kill RP cap removed; per-kill value decays (about 100% for the first three, 80% for the next three, 20% after, per the verifier); less kill RP when finishing worse than 10th. EA's page lists a 30% to 200% modifier list whose basis (placement or tier) is unclear. A division-based entry cost (Bronze IV 15 RP, Master 75 RP) appears in one row with its season unresolved (S12 to S16 suspected, unconfirmed) | official (cap removal, decaying kill value and reduced kill RP outside the top 10 confirmed by the verifier; the backlash remark is unverified); entry cost 3rd-party |
| S17, 2023-05-09 | One season-long ladder: LP replaced RP, no splits, ranks reset each season, hidden-MMR matchmaking (confirmed). Reset to Rookie, provisional matches and a roughly 90-day length were not verified. A separate row gives a flat entry cost at all tiers and a partial placement table (10th +20, 9th +25, 8th +40, 7th +60, 6th +80, 5th +100) in "RP", with its season taken from recall, so it fits the LP description poorly | 3rd-party (LP system); official-labelled placement row, season uncertain ([EA](https://www.ea.com/tr/games/apex-legends/apex-legends/news/arsenal-ranked-update)) |
| S19, 2023-10-31 | Promotional Trials: at the top of a rank band a player has 5 games to complete one of 3 trials (5-game window confirmed; the count of 3 trials, the 12,999 LP cap and LP-loss rules not verified); no mid-season reset not verified. The secondary condition was later eased for Platinum and below (one article, date inferred) | corroborated; easing 3rd-party |
| S20, 2024-02-13 | RP replaced LP; provisional matches and trials removed; everyone reset to 1 RP; splits returned. The split-reset size is reported as about 6 tiers by one source and 6 divisions by another. Ranked unlock level 20 confirmed. One table gives RP per kill by placement from 10 (20th to 11th) to 26 (1st), with 2nd at 22 | corroborated; the per-kill table is 3rd-party |

### 7.2.2 Modern era, S26 to S32

| Season / date | Documented rule or change | Evidence |
|---|---|---|
| S26, 2025-08-05 | Drop ship removed from Ranked; squads start in assigned Drop Zones; ranked auras added (confirmed). "RP tweaked for placement" was not explicitly found. A Challenger Bonus (extra KP for beating higher tiers) is described as +15% for one tier up to +50% for 4+ tiers, from a leak article; only the concept is official. The row is dated 08-06, one day after the season start, likely off by one | corroborated; percentages 3rd-party |
| S26 | An EA post says S26 tuning raised the effort needed for higher tiers, giving lower Diamond and Master populations (Masters about one third of S25, per the verifier). No figures retrieved | official ([EA forum](https://forums.ea.com/blog/apex-legends-game-info-hub-en/ranked-matchmaking-test---season-26/12817823)) |
| S29, 2026-06-30 | Diamond, Master and Predator could not form premades from 2026-06-30 to about 2026-07-13, or until enough data was gathered (announced 2026-06-08; originally planned for 9 to 23 June; test only). A separate 1-Tier Premade Restriction test also ran. An earlier recalled row calling this permanent is contradicted | corroborated ([allthings.how](https://allthings.how/apex-legends-diamond-solo-queue-only-ranked-test-explained/)) |
| S31, 2026-11-03 | Cipher launched; its notes include a Ranked section (see below). Patch number 3.23 / 1.000.138 and the "scoring adjustments" wording were not verified | official ([EA](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)) |
| S32, announced 2026-10-20 | **Announced only, and EA says the roadmap "may change".** Tiers Iron, Bronze, Silver, Gold, Platinum, Emerald, Diamond, Master, Grandmaster; Apex Predator becomes a season-end badge for the top 750 Grandmasters; Diamond+ move to a Pro-Am League (placement weighted above kills) and Iron to Emerald to an Open League; weekly Ladders removed; matches begin from the Dropship (which would reverse the S26 removal if implemented; the verifier did not check this item, and the comparison is inference); team kill RP planned. The verifier confirmed the new tiers and the two leagues. It reported that the Pro-Am threshold (Emerald vs Diamond) is read differently by sources, and that the top-750 and ladder removal were not verified. Exact RP values unconfirmed | official, status announced ([EA roadmap](https://www.ea.com/games/apex-legends/news/ranked-roadmap-31-32)) |

### 7.2.3 Entry costs

| Era | Entry cost (RP) | Evidence |
|---|---|---|
| S02 Series 1 | Bronze 0, Silver 1, Gold 2, Platinum 3, Diamond 4, Predator 5 | official |
| S03 Series 2 | 0, 12, 24, 36, 48, 60 | official |
| Undated division era | Bronze IV 15, Master 75 | 3rd-party, season unresolved |
| S17 | Flat, the same at all tiers | official-labelled, season uncertain |
| Current base table (EA Help page, undated; S31 assumed) | Rookie 0, Bronze 10, Silver 20, Gold 38, Platinum 48, Diamond 65, Master/Predator 90; a second site lists the same values | official ([EA Help](https://help.ea.com/en/articles/apex-legends/ranked/)) |
| S31 adjustment | Cost varies when a squad's tier is far from the lobby median, shown before the match. A squad 2+ tiers above the lobby plays a "Goliath match" at higher cost (example 9 RP); a squad 2+ tiers below plays a "Challenger" match at lower cost (example 7 RP) | official concept; the examples come from the verifier's reading of EA's roadmap and the Gold-to-Diamond range is unverified; no formula retrieved |

One early-era row pairs two EA series posts with different costs (Silver 1 RP versus Silver 12 RP). It is marked DISPUTED, but the notes say they are probably different series, which matches the S02/S03 rows above.

### 7.2.4 Season 31 ranked rules

| Item | What the rows say | Evidence |
|---|---|---|
| Legend bans | A pre-match Banning Phase in Diamond+ Ranked; each player picks one Legend; EA says it wants to avoid a "ban meta". The ban and Drop Zone deployment apply to any match containing a Diamond+ player, so lower-tier members of mixed lobbies are affected | official ([EA](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)); mixed-lobby scope 3rd-party |
| Ban selection | Sources conflicted (roadmap coverage: random to prevent a ban meta; GameRiv: vote-weighted). The verifier reports votes feed a random draw weighted by vote share. EA's exact wording was not seen | DISPUTED |
| Ban count | Two per match, one request per player, at least 4 candidates; seen only in pley.gg. EA's text does not state it in the retrieved material, and a `gameplay_changes` row on the same count is marked DISPUTED | 3rd-party, single source; DISPUTED in `gameplay_changes` |
| Kill/assist RP | Value scales with final placement; after more than 8 kills each kill, assist or participation is halved (a soft cap; no hard cap value retrieved) | official ([EA Help](https://help.ea.com/en/articles/apex-legends/ranked/)), undated page |
| Placement RP table | Searched twice, not retrieved | UNAVAILABLE |
| Demotion | From Silver upward, falling below a rank's RP floor can demote; Rookie and Bronze cannot demote | 3rd-party (metabot) |
| Tiers | Eight: Rookie, Bronze, Silver, Gold, Platinum, Diamond, Master, Apex Predator, inferred from a distribution table; EA's roadmap places Iron, Emerald and Grandmaster in S32 | 3rd-party (inferred) |
| Access | Level 20 required; "Road to Ranked" challenges removed. The level figure is a single-source claim, though a gameplay row labelled official also lists it, and S20 level-20 unlock was independently confirmed | 3rd-party / conflicting labels |
| Split 2 | Reset table not retrieved. The reset date is DISPUTED: a ranked-rules row and a tracker say 2026-12-15; an EA Game Info Hub post dated 12/16/2026 says Split 2 and a new Battle Pass started 16 December and that ranked matchmaking was briefly unavailable around the update, fixed (the verifier noted the 12/16 may be the post's title date). A third-party blog dates the update 12/15 | DISPUTED; the EA post is official |
| Ranked maps (Split 2) | No source-backed value; the one row is RECALL_UNVERIFIED | UNAVAILABLE |

The reasons EA gave for the S31 design appear in 7.5 (developer rationale).

### 7.2.5 Behavioural effects, as sources state them

| Statement | Evidence |
|---|---|
| EA says S26 tuning lowered Diamond and Master populations (7.2, S26) | official; verifier confirmed |
| EA's 2026-09-30 test results say ranked play dropped among players who play ranked socially and called that the part it could not accept | official, summary only |
| The registry notes that Series 1 was followed by community criticism of the RP economy and by the Series 2 cost increase; no causal link is stated | official-labelled registry row |
| One outlet described S13 as punishing for teams that undervalued placement, with backlash. The verifier found the remark in S12 context, so its attribution to S13 is unverified | 3rd-party, unverified |

No source-backed measurement of how legend bans, entry-cost adjustment or Promotional Trials changed queue times, retention or pick rates was retrieved.

### 7.2.6 Not retrieved

Series 3 and 4 and S06 to S09 rule text; the S10 ranked record; S14 to S16, S18, S21 to S25 and S27 to S30 ranked rule changes (apart from the tests above); the S31 placement table; the Split 2 reset table; every per-split entry cost, KP cap and demotion rule for S12 to S30 beyond the rows above.

## 7.3 Rank-distribution observations

No distribution row has an official source. The only official rows (an EA mid-season S26 percentage chart and per-day S25 charts) are UNAVAILABLE because only one line (Diamond III 0.9%) was visible and no chart data was retrieved.

| Tier | S31 Split 1, Apex Legends Status via timesaver.gg, 2026-12-09 (~760,000 ranked players) | S27, Esports Tales, December 2025 (population not stated) |
|---|---:|---:|
| Rookie | 1.62% | 1.43% |
| Bronze | 10.33% | 8.02% |
| Silver | 13.38% | 15.75% |
| Gold | 20.84% | 24.12% |
| Platinum | 27.21% | 40.29% (DISPUTED) |
| Diamond | 24.78% (DISPUTED) | 10.12% (DISPUTED) |
| Master | 1.43% | 0.01% (DISPUTED) |
| Predator | 0.42% | 0.24% |
| Sum | 100.01% | 99.98% |

Both columns are 3rd-party, single-tracker snapshots ([timesaver.gg](https://timesaver.gg/blog/apex-rank-distribution), [Esports Tales](https://www.esportstales.com/apex-legends/rank-distribution-and-percentage-of-players-by-tier)). The columns come from different trackers, populations, seasons and ladder rules, so they must not be read as a trend.

**S31 detail.** Diamond plus Master plus Predator is 26.63% (calculated, and equal to a figure the page states). The same page says the previous split ended with 42.70% at Diamond or above (3rd-party; which split is unstated, probably S30). The row calls the gap "late-split inflation", which is an interpretation (inference) and not a measurement. The Diamond row is DISPUTED because the row notes a 2026-11-27 snapshot of the same tracker with Diamond at 14.7% (~719,500 players). That snapshot has no source URL (RECALL_UNVERIFIED), so it is a conflict marker and not a usable data point. A Predator threshold of 24,342 RP on PC is recorded from one search summary and was not re-shown on a later search (3rd-party).

**Plausibility doubts raised by verification.**
- The S27 Esports Tales Platinum (40.29%) and Diamond (10.12%) values were flagged (corrections C073 and C074) as implausible against the S26 data that showed Diamond III and above under 2%. Master at 0.01% sits below Predator at 0.24%, which cannot hold if Predator is the top slice of Master (DISPUTED, "likely error"). The page's population and method are unknown.
- The benchmark used for that doubt is itself contested. For S26, pley.gg lists Diamond III 0.9%, Diamond II 0.3%, Diamond I 0.2% and Master 0.4% (2025-10-22; most players Gold IV to Platinum III), while GameRiv lists Diamond III at 13.7% and Predator under 1%. Both rows are DISPUTED, and whether the figures are per-division or tier-wide is unclear.
- A Predator RP cutoff of 17,163 on PC (consoles about 16,000 to 16,300) is recorded for S26 (pley.gg, 2025-09-28, 3rd-party) against 24,342 for S31. The data row labels the difference "RP inflation or threshold shift" (inference). With two observations and different rules between seasons, it is not a trend.
- Esports Tales pages for S23 (January 2025) and S29 (June 2026) exist but no numbers were retrieved. The S25 (EA charts) and S28 distributions are UNAVAILABLE, Seasons 1 to 11 have only an UNAVAILABLE row with no figures, and the post-reset (Split 2) distribution is UNAVAILABLE.

**Comparability.** Tier structures changed between seasons (the early Bronze-to-Predator ladder, then Master/Predator, then the announced S32 ladder), and trackers differ in population and in how they define "active". These rows describe players who appear on the tracker, which is not the player base.

## 7.4 Matchmaking changes

| Date / season | Change | Evidence |
|---|---|---|
| 2019-07-02, S02 | Ranked playlist introduced with tier-based entry costs; no sourced behavioural data | official |
| 2019-10-01, S03 | Series 2 scoring update (see 7.2) | official |
| S01 to S11 | No documentation of skill-based matchmaking rules for S01 to S11 was retrieved | UNAVAILABLE |
| January 2023 (straddles S15/S16) | EA announced a new matchmaking system replacing the old SBMM, grouping players more accurately and making games fairer for friends of different skill. One report says teams are grouped into buckets and sorted into 60-player lobbies | official; bucket detail single report |
| S17, 2023-05-09 | Hidden-MMR-based matchmaking introduced with the LP ladder | 3rd-party; confirmed by the verifier |
| S20, 2024-02-13 | Ranked matching described as based on visible RP instead of hidden MMR. The verifier confirmed the RP return and the provisional removal, not the matching basis | 3rd-party |
| S26 | A ranked matchmaking test existed; parameters not retrieved | UNAVAILABLE |
| 2025-11-26, S27 (reported as S26) | "Ranked matchmaking test 26.1", a second attempt to keep Master/Predator squads from matching with Platinum and below; the URL attribution is uncertain; results not in the snippet | official |
| S27 | A pley.gg page on S27 ranked matchmaking changes returned as a URL only | UNAVAILABLE |
| 2026-05-07, S29 | Test results rolled out worldwide in standard matchmaking for ranked and unranked trios. The change itself is not stated in the snippet; EA said results were positive and it was "not satisfied with that alone". Source is a German EA post dated 2026-06-08 | official |
| April 2026 (date unverified) | Ranked matches account for a squad's collective skill rather than individual skill | 3rd-party |
| S29 | Solo queuers (ranked and pubs) matched against opponents of slightly lower skill tier to offset three-stacks. Single outlet, no official EA wording found; magnitude and previous rule unverified | labelled corroborated, but the verifier found one outlet |
| 2026-06-30 to about 2026-07-13, S29 | Diamond+ solo-only test and a 1-tier premade restriction test (the latter's results not retrieved) | corroborated; confirmed by the verifier |
| 2026-09-30 (S30) | EA published the test results: premade duo-plus-solo squads win 19% more often than three solos, and a full premade trio 17% more (EA figures as quoted; base and definition not retrieved); tier restriction thinned Ranked ("bad trade"); Diamond+ solo-only not adopted as-is | official; row marked DISPUTED on emphasis |
| 2026-11-03, S31 | Entry cost adjusted by squad rank against the lobby median, shown before the match (Goliath and Challenger, 7.2) | official (concept); the Goliath detail comes from third parties, and no formula was retrieved |
| 2025 to 2026 | Public (unranked) SBMM statements: none retrieved | UNAVAILABLE |

**On the 2026-09-30 results.** The two retrieved summaries differ. One says EA concluded nothing was fundamentally wrong with Ranked matchmaking. The other says the biggest changes would land in Ranked in S31 and S32. The verifier confirmed the post exists and that it rejects solo-only as a permanent rule, but found no result tying the findings to legend bans, entry-cost adjustment or the new tiers. Any such link in the data is therefore not established. One forum summary says top-ladder three-stacks vanished during the test without any change in win distribution (unverified). Input-based matchmaking (separating controller and mouse-and-keyboard queues) was not found as an official change; forum threads and a petition keep requesting it (7.6).

## 7.5 Core gameplay and movement, by system

This section uses `gameplay_changes` grouped by its `system` field. Of the 145 rows, 34 are UNAVAILABLE placeholders, mostly "not searched" markers (31 have no season). Armor, healing and TTK are condensed. Their detailed tables are in Chapter 5.

### 7.5.1 Movement

| Item | What the rows say | Evidence |
|---|---|---|
| Tap-strafing removal | Respawn announced it would remove tap-strafing "in patch 10.1" (2021 per the row's note; season mapping not verified). Stated reasons: inaccessible, lacking readability and counterplay, and worsened by movement abilities | corroborated ([PC Gamer](https://www.pcgamer.com/apex-legends-developer-explains-why-a-fan-favourite-movement-trick-has-to-die)) |
| Design view | A designer called it a design problem and not a balance lever (as reported) | 3rd-party |
| Delay and rollout | Respawn delayed the change after unexpected side effects but kept the intent; the rollout was reported as inconsistent across players and later restored. Whether the restoration was intentional is not stated | 3rd-party |
| Punch boosting | Described as an exploit "likely" to be removed with tap-strafe; speculative | 3rd-party |
| Final status | Whether tap-strafe finally stayed removed, and the patch history of bunny-hop, superglide, wall-bounce and movement speed | UNAVAILABLE |

A recalled row on launch-era sliding, mantling and discovered tech (superglide, wall bounce) is RECALL_UNVERIFIED and is not used. The movement record therefore consists of one announced removal and its reported rollout problems.

### 7.5.2 Aim assist and input

| Date | Change | Evidence |
|---|---|---|
| S22, 2024-08-06 | Controller aim-assist strength cut by about 25% for controller players in PC lobbies (PC and console-crossplay lobbies), with a designer quote saying it was too strong there. Console players in PC lobbies: -18% (-22% in performance mode). Console-only lobbies unchanged. One outlet reports the coefficient 0.4 to 0.3 | corroborated ([PCGamesN](https://www.pcgamesn.com/apex-legends/aim-assist-nerf-season-22), confirmed); console figures official ([EA](https://www.ea.com/en-gb/games/apex-legends/news/shockwave-patch-notes)); coefficient 3rd-party |
| S22 | Aim flinch (view kick on taking damage) removed from all weapons and most abilities; ring damage still flinches | official |
| S28, 2026-02-10 | Headline mentions "controller adjustments"; contents not retrieved | UNAVAILABLE |
| S29, 9 to 10 July 2026 | Midseason notes declared "jitter aim" and RC filters cheating, with new detections (official); EA's later data reportedly shows controller accuracy down about 2 to 4% (as reported, partly attributed to blocking exploit users), and EA reportedly said it may adjust further (the statistic was published about 17 to 18 August, later than the patch) | official (rule); accuracy figure 3rd-party |
| S30 | Players suspected a "secret" aim-assist nerf; patch notes held no aim-assist change and the article found no evidence | 3rd-party, unproven |

The overall aim-assist strength history and controller-versus-mouse balancing record is UNAVAILABLE.

### 7.5.3 Ring

| Season | Change | Evidence |
|---|---|---|
| S18, 2023-08-08 | Ring 2 damage per tick 3 to 4 (+33.3%); Ring 4 damage per tick 20 to 15 (-25.0%); stated aim: faster, shorter matches | official ([EA](https://www.ea.com/en-au/news/resurrection-patch-notes)); the Ring 2 change was confirmed by the verifier |
| S18 | Ring closes faster and round 1 timings changed; shorter maximum match length | 3rd-party |

No ring change after S18, and no ring damage or timing table for any other season, was retrieved.

### 7.5.4 Armor, Evo and knockdown shields

Condensed from Chapter 5.7. Per-tier shield hit points are not source-backed for any season; only red-tier figures appear in the rows (125, 100 at the S24 Level 3 cap, and a derived S06 125 to 100).

| Season | Change | Evidence |
|---|---|---|
| S04 | Evo Shield first appeared as a limited-time item and was kept in main modes (a recall row saying S05 was contradicted) | corroborated |
| S06, 2020-08-18 | All body armor became Evo; launch notes reported every tier cut by 25 HP; EA then stated HP would revert to pre-S6 values and all-Evo would stay. The patch registry marks whether the cut ever reached live DISPUTED | corroborated; revert official |
| S20, 2024-02-13 | Lootable Evo Shields replaced by Legend Armor leveling with Evo points, plus Shield Cores. The core mechanics (transfer, 75 HP blue example) are DISPUTED between sources | corroborated; mechanics DISPUTED |
| S24, 2025-02-11 | Armor from leveling capped at Level 3 (125 to 100, one source conflict on what the 100 refers to); red only via a rare Mythic helmet; ordinary helmets and helmet headshot reduction removed | official |
| S28, 2026-02-10 | Knockdown shields removed from floor loot and scaled with Legend Level; designers' notes (as summarised) cited more deterministic armor progression. Separately, a row with no season reports knockdown shield HP of 200/450/750 versus 100/250/750 from another source (DISPUTED; not tied to S28) | 3rd-party |
| S31, 2026-12-10 | A hotfix reportedly cut Crypto's EMP to 50 shield damage instead of stripping the full shield; official hotfix notes not retrieved | 3rd-party |

### 7.5.5 Healing, inventory and progression

| Season | Change | Evidence |
|---|---|---|
| S04, 2020-03-03 | Base inventory 8 to 10 slots; backpacks 12/14/16; grenade stack 2 to 1 | official |
| S23 | Lifeline perk doubles small-med healing (legend-specific) | 3rd-party |
| S24 | Healing faster to use (values not retrieved; reported as offsetting reduced TTK); starting kit 2 to 4 Cells and Syringes (scope uncertain); Arsenals added at every POI | 3rd-party; Arsenals official |
| S29, 2026-05-05 | Chain Healing: a second item queues automatically (Single by default, optional Auto) | official |
| S30 | Gold Backpacks removed from the loot pool (the verifier could not confirm it) | official, unverified |
| S31 | Akimbo Wingman moves to the heavy ammo category | official |
| S22 | Seasons split in two with a battle pass per split (about 60 levels versus about 100); the stated reason was that many players did not finish season-long passes. Respawn later reversed the real-money-only part of the plan | corroborated; reversal 3rd-party |

Item-level healing values and use times by season, backpack sizes after S04 and ammo-type history are UNAVAILABLE.

### 7.5.6 Revive, respawn and classes

| Item | What the rows say | Evidence |
|---|---|---|
| Mobile Respawn Beacon (S05) | First seen in a limited-time event (which one is DISPUTED), then added to all standard duos and trios in July 2020 | corroborated |
| S14 | Gold knockdown-shield self-revive removed and a Guardian Angel ability introduced; which item carries it is DISPUTED | DISPUTED |
| Banner timers, respawn tokens | No history retrieved | UNAVAILABLE |
| S16, 2023-02-14 | The four labels (Offensive, Defensive, Support, Recon) replaced by five classes (Assault, Skirmisher, Recon, Controller, Support), each with a class perk, to give roles clearer identity. Perk values by season are not retrieved | corroborated ([esports.gg](https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/)) |

### 7.5.7 TTK-related changes

TTK is summarised in Chapter 5.6. In `gameplay_changes`, S24 (2025-02-11) holds an official row for broad weapon damage increases and a 3rd-party row for a reported intent to shorten TTK toward earlier-season levels (as reported). Community and streamers called for a revert, but none is evidenced. At S28 designer notes acknowledged that TTK had drifted up through weapon nerfs and deterministic armor sources (3rd-party). At S31 the C.A.R. fell from 14 to 13 damage and Nemesis lost 4 rounds per magazine tier on 2026-12-09 (corroborated). An INFERENCE row reads the net direction as: longer through S23, sharply shorter at S24, partly pulled back from S25 to S31. It is a reading of rows and not a measurement, and theoretical TTK ignores recoil, accuracy, delays and headshots.

### 7.5.8 Season 31 other changes

| Change | Evidence |
|---|---|
| Lighting, shadows and fog reworked, mainly to improve visibility in dark areas | official |
| Strongholds: a new air drop, one per match alongside Care Packages, with high-tier loot; described as a response to the previous season's loot rework | official / corroborated |
| Airdrop timing: two Care Packages in Round 1 closing | 3rd-party |
| Crypto drone rework (reported 25 s battery, 8 s marking), with numbers unconfirmed because the EA page and a forum copy differ; Lifeline and Revenant upgrade changes differ between the two copies | DISPUTED |
| Wingman's base damage reduced (50 to 45 per one row) and magazine doubled in Akimbo mode | official |

### 7.5.9 Developer-stated rationale

| Topic | Statement | Evidence |
|---|---|---|
| Legend bans | Always banning the most-voted legends would create a "ban meta", so bans use a weighted draw; a community manager said bans had been discussed for a long time and were added to break up dominant metas in high-tier play | official |
| S31 ranked design | A Respawn design director said the S31-S32 changes were driven by player feedback and data on the "Diamond wall" (title attribution varies between sources) | 3rd-party |
| Early ban votes | Seer, Crypto and Vantage were reported as most-voted; vote figures not retrieved | 3rd-party, anecdotal |
| Precedent | S06 armor cut and quick reversal is cited by commentary as a model for how Respawn reacts to a badly received systemic change (the link is inference) | 3rd-party |

Other balance-philosophy rows (the pick-rate definition, encounter win rate, designer-capacity limits) are covered in Chapters 3 and 4.

## 7.6 Technical evolution

| Category | Documented fact | Evidence |
|---|---|---|
| Tick rate | Server tick is 20 Hz, as explained in Respawn's "What makes Apex tick" servers and netcode deep dive (April 2021, before S09 per one row). A lead engineer is reported to have argued that 60 Hz would save about 2 frames of best-case latency for roughly triple bandwidth and CPU cost, so Respawn did not move at that time (the engineer's attribution is unverified, the triple-cost figure appears only in forum posts, and frame figures differ between sources) | corroborated; reasoning 3rd-party, partially confirmed |
| Tick rate, absent change | No retrieved source shows a 20 to 60 Hz server tick change at any season. The tested premise "tick rate went 20 to 60 (e.g. S02)" is unsupported. A forum claim of a client update rate rising from 20 to over 60 per second is a different quantity, unattributed and unchecked | UNAVAILABLE / 3rd-party |
| Current tick | A 2026 forum thread asks whether tick rate improved; it does not prove the 2026 rate | 3rd-party, player thread |
| Netcode and servers | The deep dive announced a unique Server ID and in-game performance metrics menu planned for S09 (began 2021-05-04), plus real-time alerting and weekly server reports. Whether they shipped is UNAVAILABLE. Respawn said some serious code:net bugs may relate more to supporting services than core netcode (single summary, unverifiable) | corroborated (announcement); service claim 3rd-party |
| Hit registration | Independent measurement (Battle(non)sense, cited in coverage) characterises hit detection as shooter-favouring regardless of ping. `technical_changes` holds no official overhaul and its fix-level history is UNAVAILABLE. The patch registry records hit-registration fixes on 2019-05-20 (DISPUTED), 2020-05-14 (a server hotfix that did not fully resolve the problem, ESTIMATE) and 2020-05-20 (patch 1.39 aimed at the root cause, CORROBORATED) | 3rd-party (measurement); registry rows as labelled |
| Server infrastructure | `technical_changes` has no row in a server category (the registry's server-side patch rows are outside this chapter) | gap |
| Crossplay | Crossplay entered beta with the S06 "Aftermarket" event on 2020-10-06 (Origin, Xbox One, PS4; Steam not yet live). A recalled "S14 (2022)" row is CONTRADICTED. Console players can disable crossplay; PC players historically could not. Whether crossplay ever left beta is not stated | official ([EA](https://ea.com/games/apex-legends/news/season-6-aftermarket-event)); opt-out 3rd-party |
| Crossplay matchmaking test | In S30 (about October 2026, date ambiguous) EA ran a crossplay matchmaking test to shorten queues and tighten skill bands, running to 3 November, with a console opt-out | official |
| Cross-progression | Announced 2023-10-26. The primary platform (highest level) keeps its stats and other platforms' stats become inaccessible; PC, Xbox and PlayStation coins merge, Switch coins stay separate; no refunds for duplicate content | official ([EA](https://www.ea.com/games/apex-legends/apex-legends/news/cross-progression)) |
| Platforms | Switch launched March 2021 (3rd-party, exact day not retrieved). Native PS5 and Xbox Series versions launched 2022-03-29 at 4K/60 HDR (Series S 60 HDR) with no 120 Hz mode. Mobile launched 2022-05-17, shutdown announced 2023-01-31, ended 2023-05-01 (about 349 days, calculated), with the stated reason that the content pipeline fell short; PC and console unaffected. Switch 1 end of service was announced 2026-01-30 for 2026-08-04, with S29 its last update and Switch 2 continuing (announcement-level evidence; one headline implies an earlier season, and the S29 reading is better supported). A Switch 2 version in August 2025 is single-source and the month unverified | corroborated / official / 3rd-party as noted |
| Performance | 120 fps/120 Hz on PS5 and Xbox Series arrived with S20 (2024-02-13), single outlet | 3rd-party |
| Anti-cheat, PC | PC anti-cheat moved from Easy Anti-Cheat to EA Javelin on 2026-09-29 (announced 2026-09-24). EA self-reported 265,550 cheating attempts "prevented" in the first week (method not retrieved; post date about 8 October inferred). "Kernel-level" and "in place since launch" for EAC are unverified | official ([EA](https://www.ea.com/games/apex-legends/news/javelin-anticheat-announcement)); count self-reported |
| Anti-cheat, platform and policy | Linux, including Steam Deck, blocked 2024-10-31 over exploit risk; Windows on Steam Deck still works. A roughly "six million accounts banned, 100,000+ per month" figure is a single-source paraphrase counting accounts, not cheaters, and the verifier found no corroborating result. A report cites 2,000+ "dashboarding" bans (headline only). S29 midseason rules on jitter aim and RC filters are in 7.5 | Linux corroborated; ban figures ESTIMATE / 3rd-party |
| ALGS hacking | Cheats were activated on two pros' clients mid-match at an ALGS Year 3 NA event in March 2024, and Respawn postponed it. Epic said it was confident no EAC remote-code-execution flaw was exploited, and Respawn published no root cause (DISPUTED); the statement lag of about 48 hours is unconfirmed | corroborated (incident); cause DISPUTED |
| Anti-cheat gaps | A Rookie-rank exploit fix and an XIM/Titan ban wave each have dates that conflict (April vs about November 2026, and March vs about September 2026; the later dates are inferred from post slugs and thread order); ban counts not retrieved. Per-season anti-cheat updates for S22, S26 and S28 are URL leads only | DISPUTED / UNAVAILABLE |
| Input | No official input-based matchmaking found; threads and a petition keep asking for it | UNAVAILABLE |
| S31 client | One `gameplay_changes` row (single mention, not on official snippets) reports about 99 targeted QoL fixes and an install about 30 GB smaller on most platforms | 3rd-party, unverified |
| Audio, graphics | Directional audio and rendering API (DX12/Vulkan) history was never searched | UNAVAILABLE |

Thirteen `technical_changes` rows carry a `corrects_row_id`, because gap-fill research replaced earlier recalled rows. Two recalls were contradicted (crossplay in S14 and native next-gen consoles in 2021). The recalled March 2021 Switch launch and 2023-05-01 Mobile shutdown were matched by retrieved rows.

## 7.7 Coverage gaps by era

Cells are rows / source-backed rows / UNAVAILABLE rows from `data_coverage.csv`, counting only rows with a season id (a further 5 `ranked_rules` rows with no season, plus 1 S32 row outside the S00-S31 grid, 2 `ranked_distribution`, 7 `matchmaking_changes`, 43 `gameplay_changes` and 31 `technical_changes` rows have no season). "Source-backed" is that file's measure of retrieval, not of correctness.

| Era | `ranked_rules` | `matchmaking_changes` | `ranked_distribution` | `gameplay_changes` | `technical_changes` |
|---|---|---|---|---|---|
| S00 to S01 | none | none | none | 5 / 3 / 0 | none |
| S02 to S05 | 6 / 2 / 4 | 3 / 2 / 1 | none | 5 / 3 / 0 | 2 / 0 / 2 |
| S06 to S11 | 5 / 1 / 4 | none | none | 7 / 6 / 0 | 4 / 4 / 0 |
| S12 to S16 | 5 / 5 / 0 | none | none | 4 / 3 / 0 | 6 / 4 / 0 |
| S17 to S21 | 6 / 6 / 0 | 1 / 1 / 0 | none | 9 / 8 / 0 | 6 / 5 / 0 |
| S22 to S26 | 3 / 3 / 0 | 1 / 0 / 1 | 6 / 1 / 3 | 22 / 21 / 0 | 3 / 2 / 0 |
| S27 to S31 | 21 / 13 / 4 | 8 / 5 / 1 | 28 / 15 / 3 | 50 / 41 / 3 | 11 / 10 / 1 |

![Dataset-by-season coverage matrix from data_coverage.csv; sparse cells are retrieval gaps, not evidence that nothing happened.](../figures/F10_coverage_matrix.png)

- **S00 to S01:** ranked does not exist in the data before S02. Gameplay rows are mostly 2019 balance-philosophy statements (the March 2019 live balance update and the 2019 hitbox approach, covered in earlier chapters); launch-era armor, revive and movement baselines are RECALL_UNVERIFIED.
- **S02 to S11:** thinnest era for ranked. Rule text exists for S02 and S03, plus partial S06 to S08 and S11 notes via the patch registry. S04 to S09 are URL leads. No matchmaking documentation, no distribution and no technical rows with substance for S02 to S05 (the tick-rate "change" rows are UNAVAILABLE).
- **S12 to S16:** ranked rules for S12 and S13 only; nothing for S14 to S16, and no matchmaking row for the January 2023 system with a season id.
- **S17 to S21:** the LP era and the RP return are documented at summary level; S18 and S21 have no ranked row; no distribution.
- **S22 to S26:** gameplay is relatively dense (S22 aim assist, S24 armor and TTK), but ranked rules exist only for S26, and every distribution row is a tracker, disputed or unavailable.
- **S27 to S31:** most of the ranked, matchmaking and distribution rows sit here (S31 alone has 19 `ranked_rules` rows), which makes the record recent-heavy. Six of the 28 distribution rows are RECALL_UNVERIFIED.

## 7.8 What this chapter supports, and what it does not

**Supported.** Ranked launched in S02 with cost-per-tier entry (0/1/2/3/4/5 RP), and Series 2 raised each paid tier's cost twelve-fold while adding assists and a 5-kill cap (official). The ladder moved through RP, an S17 LP system with hidden-MMR matchmaking, and an S20 return to RP (3rd-party/corroborated). S31 added Diamond+ legend bans and lobby-relative entry costs (official), and an S32 redesign with Iron, Emerald and Grandmaster was announced, not live (official, announced). EA's September 2026 test results say the tier-restriction tests thinned Ranked and that ranked play fell among social players (official summary). Server tick is documented at 20 Hz with no retrieved change (corroborated), crossplay began as a beta in S06, cross-progression was announced in October 2023, the PC anti-cheat changed to EA Javelin on 2026-09-29, and Switch 1 service was announced to end on 2026-08-04 (announcement-level evidence).

**Not supported.** Any claim that a ranked or matchmaking change caused a change in population, tier shares, queue times or retention. Any time series of rank distribution (the observations come from different trackers and ladder rules). Any statement of S31 placement RP, the Split 2 reset table or the legend-ban count beyond the single-source value. Any current tick-rate claim beyond the documented 20 Hz. Any ring, aim-assist or movement history beyond the rows above. Whether any ranked change was a success or failure; the data holds no outcome measures.
