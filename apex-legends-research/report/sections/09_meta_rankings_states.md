# 9. Historical Meta, Balance Analysis, Rankings and Game-State Reconstruction

This chapter reports which Legends, weapons and compositions the rows record as most picked in each period (a retrieval-limited reading, not a claim of dominance), the documented balance problems and corrections, what the data can say about whether balance "improved", and how per-season game states are reconstructed and compared. The recurring finding: the database is strong on *what Respawn changed and when* and weak on *what players used*. Usage evidence covers only some seasons, comes from self-selected trackers, and never links to a balance change.

## 9.1 Ground rules for reading the meta evidence

* **Four different "pick" quantities are never merged:** tracker player pick share (share of players that a tracker follows), squad presence (share of recorded squads containing a Legend), ALGS team-game presence (share of professional team slots), and Predator-lobby share. Pick rate is not win rate, and neither is a strength ranking.
* **Developer metrics differ from tracker metrics.** EA's Designer's Notes define pick rate as selections divided by times the Legend was *available* to be selected, and encounter win rate as fights won divided by total fights ([27.1 notes](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes), pick-rate definition official; encounter-win-rate definition 3rd-party, single source; both were read through a search summary and the exact EA page is not pinned). Tracker figures in this chapter use other, often unstated, denominators.
* **Evidence grade (this chapter's own descriptive scheme, an inference, not a database field):** G1 = numeric tracker or event-table rows exist for the period (still 3rd-party and population-limited); G2 = outlet commentary or tier lists only (opinion); G3 = only developer action or patch-note direction; G4 = nothing retrieved.
* A season row's status (mostly official) vouches for dates and names, not for the commentary in its `meta_summary`; I treat that commentary as outlet opinion unless it cites a figure.
* The analysis found **zero** eligible pre/post pairs (same source, scope and tier observing a Legend before and after a dated change). No statement here says a buff or nerf changed popularity; where an observation follows a change, only the order in time is reported.

## 9.2 Meta by period

### 9.2.1 What usage evidence exists

| Dataset | Rows | Usable content | Evidence |
|---|---:|---|---|
| `legend_pick_rates` | 213 | 63 are UNAVAILABLE placeholders; 114 3rd-party, 23 DISPUTED, 8 estimate, 3 corroborated, 1 official (a developer statement with no number), 1 inference | 115 numeric source-backed (3rd-party or corroborated) observations in 49 observation sets; the numeric DISPUTED and estimate rows are not in that 115; **0 sets** have the 8+ Legends needed for a concentration index |
| `legend_performance` (win rate etc.) | 62 | 42 UNAVAILABLE; 20 assessable rows (11 3rd-party, 5 estimate, 4 DISPUTED); source-backed rows only for S24, S26, S30, S31 | No official or corroborated win rate |
| `legend_compositions` | 17 | 9 UNAVAILABLE; 8 rows, all ALGS (2022-2024 events) | 3rd-party, one estimate, one DISPUTED pair |
| `weapon_usage` | 9 | All 9 UNAVAILABLE | No source-backed weapon pick or usage rates were retrieved |
| `competitive_meta` | 129 | Placements, rule changes, a few Legend and weapon rows; 14 UNAVAILABLE | 2 official, 29 corroborated, 55 3rd-party, 15 DISPUTED (plus 14 estimate, inference or calculated rows) |

Numeric tracker pick-rate rows exist for 13 of 32 seasons (S09, S11, S16, S20-S26, S28, S30, S31; S28 is a single estimate and S26 is mostly DISPUTED). ALGS event tables add rows, placed by event date, for S13, S18, S21, S23 and S27. Seasons S00-S08, S10, S12, S14, S15, S17, S19 and S29 have no numeric pick-rate row.

![Best-covered single pick-rate set: Sportskeeda, S25 (May 2025), general BR, all tiers. A self-selected tracker subset, not the whole player base.](../figures/F12_pick_rates_best_set.png)

### 9.2.2 Most-picked Legends and weapons per period, as retrieved (no dominance claim)

Percentages are quoted as retrieved. Tracker populations are not the whole player base, windows are often unstated, and two outlets can disagree for the same season. Row-level evidence notes are in `legend_pick_rates` and `competitive_meta`.

| Period | What the rows support | Grade / evidence |
|---|---|---|
| S00 (from 2019-02-04) | One pro's early tier list rated Wingman, Mastiff and Kraber S-tier. The first balance update (March 2019) cut Wingman rate of fire 3.1 to 2.6 rps (figure taken from press summaries) and slowed Peacekeeper's rechamber rate ([EA](https://ea.com/games/apex-legends/news/live-balance-update-march-2019), official). Gibraltar and Caustic were buffed on 2019-04-16, a date that falls in S01 (the April patch row is DISPUTED on its version label only). | G2/G3; season row corroborated |
| S01-S05 | Commentary only, no rates. S01 meta called stale: Pathfinder, Wraith, R-301, Wingman (Dot Esports). S03: Charge Rifle widely called overpowered. S04: PC Gamer judged Revenant unable to displace the Wraith/Pathfinder core. S05: outlets expected Loba to displace Pathfinder; GamesRadar called Wraith the best Legend. | G2 (3rd-party) |
| S06-S10 | S07: tier lists conflict (DBLTAP S-tier Wraith, Gibraltar, Bloodhound; EssentiallySports Lifeline A, Bangalore B, Octane C, Rampart D). S08: lists disagree; Dexerto reported a developer confirming Wraith was no longer the most popular Legend (no figure). S09: Octane 14.5% in one tracked-player article ([GameRevolution](https://www.gamerevolution.com/?p=687454)); loot pool described as shotgun-heavy. S06 and S10: dominant picks not established. | G2; one G1 row (3rd-party) |
| S11 | Ash 15.4%, Octane 10.9%, Wraith 10.1%, Bloodhound 8.8% ([Dot Esports](https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates)); [esports.gg](https://esports.gg/guides/apex-legends/apex-legends-pick-rates/) gives the same top three. Window and tracker not stated. The independent check could not find the Dot Esports Ash 15.4% or the esports.gg Wraith 10.1% figure (UNVERIFIABLE). A Dexerto row (season not assigned) says Wraith regained the most-popular spot at 11.7% after the Escape update, which conflicts with Ash leading. The S11 season row's own text says no rate data was retrieved, so the season row and these pick-rate rows disagree. | G1 (3rd-party, conflicting) |
| S12-S15 | S12, S14: direction of change only. S13: launch tier lists favour Gibraltar, Valkyrie, Bloodhound (opinion). **ALGS Year 2 Championship (Raleigh, 2022-07-10):** Valkyrie 98.05% of group-stage picks ([GameNGuide](https://www.gamenguide.com/articles/103267/20220708/apex-legends-pros-picking-valkyrie-algs-98-percent-time.htm), corroborated; stage and denominator not defined), Gibraltar 72.39%, Caustic 50.03% (3rd-party, one outlet). S15: Octane the top overall pick per AFK Gaming (season-row narrative). | G2 + ALGS G1 |
| S16 | Two outlets disagree on the leader: AFK Gaming has Wraith 11.6, Octane 11.2, Pathfinder 10.8; Attack of the Fanboy has Pathfinder 13.1, Octane 10.1, Wraith 9.5 (both 3rd-party; windows unstated; the independent check found Octane at 10.1% in one May 2023 snapshot but reported the article as listing 10.8%, so that value's attribution is uncertain). Season row (corroborated): Seer and Bloodhound took the heaviest nerfs to curb the scan meta; Wraith, Pathfinder and Mirage were buffed. | G1, conflicting |
| S17-S19 | S17: support Legends gained pick share under the new ranked rules (outlet headlines, no figure; the link to the ranked changes is the outlets' attribution, not tested here). S18-S19: patch-note direction only. **ALGS Year 3 Championship (Birmingham, 2023-09-10, final-day date inferred from a 2023-09-11 article):** Bangalore+Catalyst+Horizon was the top composition at 42.06% ([Dexerto](https://dexerto.com/apex-legends/these-3-legends-are-absolutely-dominating-apex-legends-algs-championship-2284249)), 43.24% (Charlie Intel) or 40.97% (esports.gg, after group matches) (DISPUTED); separate esports.gg rows give Catalyst 77% and Bangalore 75% (rounded; event and stage are not identified in the rows, so the Year 3 placement is by article context only). | G2/G3; ALGS G1 |
| S20-S22 | S20 (2024-02-20): Octane 8.5, Seer 7.4, Pathfinder 7.3, Wraith 7.2, Bangalore 7.1. S21 ranked-players snapshot ([Destructoid](https://destructoid.com/apex-legends-pick-rates-ranks-continue-to-dominate-by-pathfinder-lifeline-octane)): Pathfinder 10.0, Lifeline 9.2, Octane 8.5, Bloodhound 7.3 (exact window and ranked-tier filter not retrieved; its Octane 8.5 equals the S20 Dot Esports value, which the row notes flag as possible conflation); a second site gives two different S21 Lifeline values, 10.2 and 6.8 (DISPUTED). EWC 2024 finals: Bangalore present in 98.85% of matches (team presence, not pick rate). S22 (2024-10-14): Pathfinder 14.3, Lifeline 8.0, Bangalore 6.3, Octane 6.0, Wraith 5.1. | G1 (3rd-party) |
| S23-S25 | S23 Master+Predator ranked, four Legends only: Horizon 6.5 (independent check UNVERIFIABLE), Conduit 2.2, Catalyst 0.7, Vantage 0.4. **ALGS Year 4 Championship (Sapporo, 2025-02):** Gibraltar 99.5% (DISPUTED; the independent check could not confirm the value), Rampart 67.33% ([Sportskeeda](https://sportskeeda.com/esports/5-most-picked-legends-algs-year-4-championship-2025); neither tracker nor denominator stated); Sportskeeda calls Mastiff the most-used shotgun at 637 kills in the first three days (a kill count, not a pick rate; independent check UNVERIFIABLE). S24: Ash became the most-picked Legend after launch (esports.gg, about 4.5% to 26.2%, tracker and window unstated, so not stored as a row); S24 split 2: Ash 19.6% (the row notes flag possible conflation with Setup.gg's S26 Ash 19.6%). S25 ([Sportskeeda, May 2025](https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025)): Ash 22.7, Sparrow 12.6, Pathfinder 9.6; Seer 0.3, Caustic 0.4, Catalyst 0.5. | G1 (3rd-party) |
| S26-S27 | S26: Ash tops charts at 18.4% (Sportskeeda, DISPUTED) and 19.6% (Setup.gg, DISPUTED), about 20% vs 10.8% for the runner-up (esports.gg, estimate, rounded); Predator lobbies 28.1% (GameRiv, 3rd-party). Outlets disagree on Bangalore (11.7 vs 6.5) and Caustic (10.3 vs 7.9) (DISPUTED). **ALGS Year 5 Championship Global Finals (2026-01-18, [tracker](https://apexlegendsstatus.com/algs/Y5-Split2/ALGS-Championships/Global/Finals/Finals)):** Bangalore 47.22%, Valkyrie 40.56%, Caustic 29.44%, Wattson 19.44% (3rd-party; share of team slots). A Crypto figure of 38.89% from the same tracker is still stored as a 3rd-party row, but a later row reports Crypto absent from the Global Finals table (that row is DISPUTED with no value, so treat the 38.89% as unreliable). Under the rolling ban rule Caustic was removed in 3 of 4 Day-1 group-stage sets, implying it was most picked (inference, no figure). | G1 (3rd-party; S26 tracker rows mostly DISPUTED or estimate) |
| S28-S29 | S28: EA Designer's Notes attributed to S28 (page identity inferred from a search summary) say Bloodhound had the lowest pick rate from Gold upward and Rampart sat near the bottom at every skill level (the Rampart row is DISPUTED on date; no number retrieved); Catalyst's S28 buff did not stick, since EA's S29 notes say her pick rate rose only slightly (via a search summary). Gibraltar at or below about 2% across S25-S28 (EA 28.1 chart read, estimate). S29: Conduit "spiked to the top of pick rates" and was nerfed at midseason; Ballistic sat near the bottom and was buffed (3rd-party). EA's 29.0 notes are summarised as calling Octane a perennial number-one pick, which conflicts with 27.1 calling him below average (DISPUTED). | G3 (some G2) |
| S30 | esports.gg table dated 24 August (year inferred as 2026 from S30 timing; [source](https://esports.gg/guides/apex-legends/apex-legends-tier-list/)): Axle 25.2%, Loba 22.8% (corroborated), Seer 11.0, Pathfinder 9.3, with win rates 49.0, 50.3, 49.5, 50.0 (definition unstated). Predator top-100 snapshot 2026-08-31: Axle 23.3% pick, 50.4% win over 156,099 games (3rd-party, unverified). Bloodhound: 9.9% all tiers vs 1.3 / 0.8 / 0.5 in Platinum / Diamond / Master+Predator on one site; definitions unstated and one row independent-check UNVERIFIABLE. ALGS Y6 Split 2 Playoffs (2026-11-01): legend picks UNAVAILABLE. | G1 (3rd-party) |
| S31 (running) | Players tracked by Apex Legends Status, as cited by [timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list), 2026-12-10: Pathfinder 13.5, Octane 7.8, Mad Maggie 7.1 (independent check UNVERIFIABLE), Loba 6.3. [Metabot](https://metabot.gg/en/apex-legends/tier-list) squad presence (not pick rate): Octane about 33%, Pathfinder 26.9% (its ranked page: Octane 32.1, DISPUTED). Predator top-100 on 2026-11-03 ([Epic Carry](https://epiccarry.com/blogs/apex-legends-tier-list/)): Pathfinder 16.4, Octane 8.2, Valkyrie 0.9, with Predator win rates of 52.9, 50.5 (independent check UNVERIFIABLE) and 56.3 against a stated 49.7 mean (a boosting-service page; the Predator scope was not explicit in the snippet the independent check saw). Weapon signal is developer action only (9.3). Third-party tier lists are opinion. | G1 + G3 |

**Reading the S31 Predator figures:** of the three Legends, Valkyrie has the lowest pick (0.9%) and highest win rate (56.3%), while Pathfinder has the highest pick (16.4%) and a middle win rate (52.9%; Octane, at 8.2% pick, has the lowest, 50.5%). A 0.9% pick share also implies a small sample, so the 56.3% may be noisy. This illustrates that pick and win rate are different quantities; it is not evidence about strength.

### 9.2.3 Compositions

All composition evidence is ALGS-only. No public or ranked composition rows exist (`legend_compositions`: 9 of 17 rows UNAVAILABLE, including the Year 5 and Year 6 composition rows).

| Event | Composition | Presence | Evidence |
|---|---|---:|---|
| ALGS Year 2 Championship (Raleigh 2022) | Caustic+Gibraltar+Valkyrie | 46.89% (AFK Gaming); 30% for NA playoffs only (esports.gg) | 3rd-party; NA figure estimate; denominators differ |
| ALGS Year 2 Championship | Gibraltar+Seer+Valkyrie | 13.85% | 3rd-party |
| ALGS Year 3 Championship (Birmingham 2023) | Bangalore+Catalyst+Horizon | 42.06 / 43.24 / 40.97% | DISPUTED across three outlets |
| ALGS Year 4 Split 1 Playoffs (2024) | Bangalore+Bloodhound+Caustic | 52.87% | 3rd-party; URL attribution "best match" |

### 9.2.4 Weapons

No source-backed weapon pick or usage rate was retrieved (`weapon_usage`, 9 of 9 UNAVAILABLE). The only usage figures are event kill counts, which measure kills, not pick rate: at the ALGS Year 5 Championship, R-99 1,007, G7 Scout 494, Triple Take 266, RE-45 231, Volt 190, frag grenade 142, Bocek 132, Mozambique 85, C.A.R. 74 ([Esports Insider](https://esportsinsider.com/2026/01/algs-most-popular-weapons-year-5-championship), 3rd-party; the sixth-ranked weapon was not captured). At Year 4, Sportskeeda reports Mastiff with 637 kills in the first three days despite a nerf shortly before the event (3rd-party, patch not identified; the independent check found no result mentioning the figure or the nerf, UNVERIFIABLE). Weapon dominance on public servers is not established for any season. The weapon rows that exist are balance actions (9.3).

### 9.2.5 Classes and "meta" labels

The database makes no class-level usage claim. Only qualitative statements exist: S17, support Legends gained pick share (outlet headline); S23, the support class benefited from the launch patch; S24, assault Legends Ash and Ballistic dominated public play (3rd-party). The current roster (Skirmisher 8, Support 6, Recon 5, Assault 5, Controller 4) shows who exists, not who is played, and Valkyrie's and Horizon's pre-S16 classes remain DISPUTED (Appendix I, AF-31).

### 9.2.6 Public vs ranked vs professional

Where one Legend has both professional and public figures, the numbers differ sharply, but **windows, trackers and denominators differ, so no ratio is computed**. ALGS shares are over team slots; public shares are over tracked players.

| Legend | ALGS / pro figure | Public / tracker figure | Evidence |
|---|---|---|---|
| Gibraltar | about 100% NA playoffs (undated; Year 2 era inferred from a related headline); 99.5% Year 4 Championship (DISPUTED) | 3.6% casual (corroborated, [esports.gg](https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends)); 0.8% in S26; at or below about 2% across S25-S28 (estimate) | different eras |
| Seer | 83.03% (ALGS NA, event unspecified; the row note places the same coverage in a Seer-era split) | 0.3% (S25) | 3rd-party; the ALGS event is not dated in the rows, so the two figures are not shown to be contemporaneous |
| Catalyst | 48.63% (ALGS NA, event unspecified) | 0.5% (S25) | 3rd-party; ALGS event not dated, so not shown to be contemporaneous |
| Bangalore | 47.22% (Y5 Finals) | 6.3% (S22) and 11.7% (S26, DISPUTED vs 6.5%) | 3rd-party; different events and seasons |

Ranked-tier resolution is almost absent: 15 tier-level pick observations cover bronze, gold, platinum, diamond, a combined Master+Predator bucket and Predator, each a partial list of only a few Legends from individual sites. No S31 per-tier table was retrieved, and the planned tier heatmap (F13) was not generated because there were fewer than 5 Legends with a tier observation, or fewer than 20 tier observations in total (15 observed). S26 Ash at 28.1% in Predator lobbies against 18.4-20% across all tiers is a scope difference, not a contradiction. ALGS pick figures from Year 5 onward are also likely shaped by the rolling legend-ban rule introduced in Year 5 (rule row corroborated), so they may not be like-for-like with earlier events (inference).

## 9.3 Documented balance problems and corrections

Each row records a problem the sources describe and the response on record. No row claims the response worked: popularity data around these dates is too sparse (zero eligible pairs).

| When | Documented problem | Response on record | Evidence |
|---|---|---|---|
| 2019-03 / 04 | Developers judged large-rig Legends (Caustic, Gibraltar, Pathfinder) underpowered (official, via search summary); no developer rationale is recorded for the Wingman and Peacekeeper nerfs | Wingman and Peacekeeper nerfs; hitbox changes held back, then 10% damage-reduction passives for Caustic and Gibraltar after the April patch notes said they were still behind | March: official; April patch row DISPUTED on version label only |
| S03, S06, S08 | Charge Rifle overpowered in its first weeks (S03); Devotion nerfed within 2 days of reaching floor loot (S06); Wraith win rate (S08) | Two rapid Charge Rifle nerfs (narrative only; the weapon-change table holds just the "added" row); Devotion hotfix (2020-08-20, patch row official); Wraith hitbox enlarged, no numbers, season attribution ambiguous (may be the same change as an S09 row) | mostly 3rd-party commentary |
| S12 | SMG "secret" nerfs | Four reverts recorded (Volt, Alternator, R-99, Prowler); the Prowler row is corroborated | 3rd-party / corroborated |
| S13 | Weapon pass: 21 weapon rows (10 nerfs) | Kraber body damage 145 to 140, headshot multiplier 3.0 to 2.0 | Kraber rows corroborated; of the 21 S13 weapon rows, 6 are official, 3 corroborated and 12 3rd-party |
| S16 | Scan-heavy meta | Seer and Bloodhound heaviest nerfs; the class-system overhaul is recorded as about 19 per-Legend class rows (Horizon and Valkyrie rows DISPUTED) | season row corroborated; class rows mostly corroborated; the Seer and Bloodhound nerf rows are 3rd-party with values not retrieved |
| S24 to S26 | Ash rose from low-pick to most-picked; two sequential nerfs reported in S24 | S26 (2025-09-16): dash cooldown 8 to 12 s; esports.gg ties it to about 20% pick rate (an outlet's framing, rounded figure) | 3rd-party; independent check CONFIRMED |
| S27 | Launch tuning appeared to weaken staple weapons (inference from the reversal) | 27.1 (2026-01-06): Prowler burst-delay increase reversed (a related burst-delay row is DISPUTED); R-301 14 to 15, Flatline 19 to 20 | patch row official; R-301 and Flatline rows corroborated; revert row 3rd-party |
| S28-S29 | Catalyst, Bloodhound, Fuse low-pick; then a Conduit spike | S28 buffs; Conduit nerfed 2026-06-22; Ballistic buffed; Axle nerfed within two months of release | 3rd-party; Catalyst non-effect via EA S29 notes |
| S30 | Axle (and Seer) | Nerfed at launch and again at 30.1 (2026-09-15); a further Axle change is dated 2026-10-01 (row labelled official, but the cited page is the S31 Cipher notes thread, so the pairing is unconfirmed). That Axle stayed dominant is an inference from repeated nerfs. | 3rd-party / inference |
| S31 | C.A.R. "dominating close range" per games.gg and pley.gg; GameRiv reports that designers tied Prowler and Nemesis nerfs to rising usage and win rate (3rd-party summary; the official notes were not retrieved) | 2026-12-09: C.A.R. body damage 14 to 13 plus slower reload, wider hipfire, longer first draw; Nemesis magazine 20 to 16 (rows conflict on magnitude, DISPUTED); 2026-12-10: Crypto EMP shield damage capped at 50 | corroborated / 3rd-party; official EA notes for the 12-09 update not retrieved, date 12-09 vs 12-10 differs by source ([games.gg](https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/)) |

C.A.R. has the most documented nerf rows of any weapon (13 source-backed, plus one non-balance row); one of its S19 damage rows is DISPUTED. These are rows, not distinct changes: 10 of C.A.R.'s 13 nerf rows are dated 2026-12-09 and several of them record the same 14 to 13 body-damage change.

**Corrections that touch balance rows** (full list in Appendix H):

* C011-C015: five class-change rows (for Bloodhound, Gibraltar, Lifeline, Pathfinder and Wraith, held in the Bloodhound file) were re-dated from 2021-11-02 to S16 (2023-02-14), medium confidence, so they sit with the other S16 class-system rows.
* C042: a Newcastle row whose source text contradicted itself ("reduced from 25% to 75%") was reclassified "other" with no numbers.
* C060: an Ignite mid-season Legend row whose recorded buff direction appeared reversed was set to "other" and DISPUTED.
* C061: Wattson's passive shield regen row was relabelled (regen doubled, a buff).
* C080-C082: transformative flags for S24 and S29 were set true on inference, and S31 left unassessed.
* AF-06 and AF-07 were checked and left unchanged: Mad Maggie fire damage taken 100 to 50 and Charge Rifle selectfire penalty 40 to 25 are buffs as recorded.
* The independent ledger covers `legend_changes` (72 claims: 27 confirmed, 12 partly, 18 unverifiable, 12 not checked, 3 contradicted) and `weapon_changes` (60 claims: 22 confirmed, 20 partly, 11 unverifiable, 6 not checked, 1 contradicted).

## 9.4 Has balance improved over time?

**The data cannot quantify this.** No balance-quality metric could be computed: pick-rate concentration needs a set of 8 or more Legends and none exists, cross-tier correlation is insufficient, pre/post effects have zero pairs, and TTK trend was deliberately not computed because the weapon set differs by season. What exists is counts of documented changes, which measure retrieval as well as activity.

| Era | Legend buffs | Legend nerfs | Weapon buffs | Weapon nerfs | Legend rows / weapon rows |
|---|---:|---:|---:|---:|---:|
| S00-S10 | 8 | 10 | 2 | 8 | 25 / 21 |
| S11-S20 | 19 | 27 | 17 | 40 | 108 / 102 |
| S21-S30 | 63 | 21 | 26 | 28 | 125 / 85 |
| S31 (running) | 11 | 6 | 9 | 30 | 28 / 58 |

Counts are rows after excluding UNAVAILABLE placeholders and group rows (310 Legend rows, of which 282 are source-backed; 288 weapon rows, of which 259 are source-backed). 24 Legend and 22 weapon rows have no season and are excluded from the table. Other classifications (rework, new, bugfix, mixed, removal, revert, other) make up the remainder of each era's row total. The counts are rows, not distinct changes: one patch change can appear in several rows (for example the S31 C.A.R. damage cut), which inflates the S31 weapon figures in particular. The Legend rows include DISPUTED, estimate and RECALL_UNVERIFIED rows (the per-Legend and per-weapon rankings in 9.5 use the source-backed subset).

What the counts can and cannot support:

* **Supported:** the documented direction of changes differs by era. Legend changes lean toward nerfs in S00-S20 and toward buffs in S21-S30, and among S31's weapon buff and nerf rows nerfs outnumber buffs 30 to 9. These are descriptive counts of retrieved rows.
* **Not supported:** that a more buff-heavy era was healthier or less healthy, or that fewer nerfs mean a better-balanced game. A buff row records a developer action, not an outcome. Rows are unweighted by magnitude, and retrieval depth differs by season (the analysis notes S12-S31 profiles had fewer sources per season than S00-S11). S10 and S11 show only 1-2 documented patches (S10 has 3 Legend and 3 weapon rows, S11 none); the data cannot say whether that is a retrieval gap or a quiet period.
* **Evidence quality of the change rows (shares of assessable rows, placeholders excluded):** `legend_changes` is 11.8% official and 14.8% corroborated (6.1% DISPUTED); `weapon_changes` is 17.4% official and 17.4% corroborated (5.2% DISPUTED); about 96% and 95% cite some source.
* **Developer claim, untested here:** EA said in the S28.1 post that must-pick duos or trios had nearly disappeared over the prior 12 months ([forum post](https://forums.ea.com/blog/apex-legends-game-info-hub-en/let%E2%80%99s-talk-about-weapons-and-legend-meta-s28-1/13318215), official statement, read through a search summary rather than the full page). The database holds no data to test it. Designers also say capacity limits how many Legends get meaningful buffs per season ([AMA recap](https://forums.ea.com/blog/apex-legends-game-info-hub-en/legend-meta---dev-ama-recap/13008512), official; season not stated). Appendix B has per-Legend buff, nerf and rework counts.

Cadence context (not balance): 112 distinct dated live patches, mean gap 25.9 days (bootstrap 95% CI 21.6-30.5; median 17), an upper bound because the registry is a retrieved subset. Season length averaged 92.9 days (S01-S30), with no significant difference between halves (Mann-Whitney p = 0.214).

![Patches documented and balance adjustments per season. Counts reflect retrieval depth, not true change volume.](../figures/F02_patches_and_balance_per_season.png)

![Retrieved Legend buff, nerf and rework rows by Legend. Sparsely retrieved Legends are under-counted.](../figures/F03_legend_balance_by_legend.png)

## 9.5 Rankings (summary of Appendix D)

Appendix D contains the full lists. Every ranking states its metric, population and filter, and no subjective strength ranking is made.

| Ranking | Population and filter | Top entries | Caveat |
|---|---|---|---|
| Most documented Legend buffs | Source-backed `legend_changes` (official, corroborated, 3rd-party), non-group | Newcastle 14, Revenant 10, Vantage 10, Mad Maggie 7, Crypto 7 | Counts documented rows, a lower bound; not weakness |
| Most documented Legend nerfs | same | Conduit 7, Axle 6, Valkyrie 5, Seer 5, Crypto 4, Revenant 4 | not strength |
| Most reworks | same | Crypto 9, Revenant 5, Mirage 4, Pathfinder 4, Bloodhound 4 | includes class reassignments (S16) as well as kit reworks |
| Most documented changes (any type) | same | Crypto 20, Newcastle 20, Revenant 19, Bloodhound 12, Ash 11 | retrieval effort varies by Legend |
| Weapons most adjusted | Source-backed `weapon_changes` | C.A.R. 13, Wingman 10, Nemesis 9, Peacekeeper 9, R-99 9 | retrieval-dependent |
| Weapons most nerfed / buffed | same | Nerfs: C.A.R. 13, Nemesis 9, Wingman 8, 30-30 8. Buffs: Mastiff 6, Havoc 5, Prowler 4, Charge Rifle 4, Peacekeeper 4 | not power |
| Seasons with most Legend adjustments | buff + nerf + rework + mixed rows, a narrower count than the era table | S16 26, S31 25, S29 20, S30 17, S23 16 | **documentation density**; S31 is incomplete |
| Seasons with most weapon adjustments | buff + nerf + rework + mixed rows | S31 41, S13 14, S30 13, S29 11, S18 10 | same |
| Pick rates | Only **inside one source set**, never merged | Sportskeeda S25: Ash 22.7, Sparrow 12.6, Pathfinder 9.6 (6 Legends listed) | partial list; population is a tracker subset |
| Popularity change | Same source domain, scope, tier and metric | **None computable** | no Legend has two comparable windows |

Seventeen seasons carry a "transformative" flag. That flag is a research inference and not a published classification. The season rankings are counts of retrieved rows, so they cannot show which season changed the game most.

## 9.6 Game-state reconstruction

### 9.6.1 What a snapshot is

`data/game_state_snapshots.json` holds one reconstructed state per season (S00-S31, 32 snapshots), built by `scripts/consolidate.py`. Each snapshot has: the season profile (name, dates, meta summary, headline changes); `reconstruction_level` and `component_availability`; lists of available Legends, weapons, maps and game modes; ability, stat, upgrade and weapon-stat rows; ranked-rule, event and patch rows for that season; and the loot pool. The human-readable table is `report/encyclopedia/game_states.md`.

### 9.6.2 Reconstruction levels

Six components are tested: abilities, weapon stats, ranked rules, events, patches and season profile. Per `consolidation_report.json`: **full 15, partial 17, minimal 0** (the "minimal" level is defined as no component present and never occurs).

* Full: S02-S09, S11-S13, S19, S20, S26, S31.
* Partial: S00, S01, S10, S14-S18, S21-S25, S27-S30. The missing component is ranked rules (S01, S10, S14-S16, S18, S22-S25, S27, S28, S30), events (S17, S29) or both (S00, S21).

**Qualifier.** The code marks a component available if it has *any* row, including UNAVAILABLE placeholders, RECALL_UNVERIFIED rows and DISPUTED rows. The encyclopedia wording ("source-backed") is stricter than the test. My recount requires at least one official, corroborated, 3rd-party or calculated row per component. By that test only **7 of 32** seasons are fully covered (S02, S03, S13, S19, S20, S26, S31). Ranked rules are placeholder-only or absent in 21 seasons and events in 12. For example, S11 is "full", but its only event row is an UNAVAILABLE placeholder ("Holo-Day Bash candidate", from model memory) and its only ranked-rule row is a 3rd-party forum claim of a 175 RP kill cap, which conflicts with the S11 season text saying kill points were uncapped. Row quality is also thin: ability rows source-backed in S00 are 2 of 26, in S11 4 of 57 and in S31 27 of 84 (most are RECALL_UNVERIFIED); weapon-stat rows source-backed are about a quarter in S06-S11 (28 of 112 in S11) and 211 of 417 in S31.

![Coverage matrix: rows per dataset and season. Grey cells mean no source-backed row.](../figures/F10_coverage_matrix.png)

### 9.6.3 The carry-forward rule

For structural values (abilities, Legend stats, upgrades, weapon stats, loot-pool entries) the snapshot takes, per key, the row with the latest `valid_from_season_id` that is at or before the season and whose `valid_to_season_id` has not passed, with ties broken by better verification status (`state_at`). Availability lists include a Legend, weapon or map once its release season has been reached. Events, patches and ranked rules are matched by `season_id` and are not carried. **Pick rates, win rates, population, ALGS statistics and rank distributions are never carried forward**: each is a dated observation in its own dataset, and a snapshot only carries the season's narrative `meta_summary`.

### 9.6.4 How to compare two seasons

1. Check both `reconstruction_level` values and the strict component counts above.
2. Diff availability lists. Additions are meaningful; **removals never appear** (see limits).
3. Diff stat values only where both rows are source-backed and not DISPUTED. "Unchanged" can mean "no change row was retrieved".
4. Date changes from `legend_changes`, `weapon_changes` and `patches`; a snapshot diff is a net, undated difference.
5. Never diff pick rates across seasons unless the same source set, scope, tier and metric exist on both sides, and never treat ranked rule sets as like-for-like.

### 9.6.5 Worked comparison: S11 "Escape" vs S31 "Cipher"

S11 ran 2021-11-02 to 2022-02-07 (98 days) and is a "full" snapshot; S31 started 2026-11-03 and is running as of 2026-12-18 (full). The S11 season row (official for dates) lists Ash, the C.A.R. SMG and Storm Point as its new content; S31 adds no Legend and no map and lists Akimbo Wingman as its new weapon.

| Component | S11 | S31 | Change and evidence |
|---|---|---|---|
| Legends available | 19 | 28 | +9: Mad Maggie S12 (corroborated), Newcastle S13, Vantage S14 (official), Catalyst S15 (corroborated), Ballistic S17, Conduit S19, Alter S21, Sparrow S25, Axle S29 (all official) |
| Weapons available | 29 | 37 | +8: Throwing Knife S14 (status "removed"), Nemesis S16, Akimbo Mozambique and Akimbo P2020 S22 (2024-08-06), EPG-1 S23, RE-45 Burst Elite S26, Hemlok Breach Elite S28 (official, status "removed"), Akimbo Wingman S31 (official). Several are variants or special weapons (Throwing Knife, the Elite variants, the three Akimbo entries). All except Hemlok Breach Elite and Akimbo Wingman are corroborated. |
| Battle Royale maps | 4 | 6 | +Broken Moon S15 (2022-11-01), +E-District S22 (2024-08-06), both corroborated. Variants listed in S31: Olympus post-S27 update (corroborated), Worlds Edge night (S30, DISPUTED), E-District night (3rd-party; one 3rd-party row says it was pulled 2026-11-06). |
| All "maps" in list | 16 | 24 | S11 = 4 BR, 11 Arenas, training area; S31 = 6 BR, 3 variants, 12 Arenas (+Habitat 4, RECALL_UNVERIFIED), 2 Control maps (3rd-party), training area. Not a measure of playable maps. |
| Game modes in list | 28 | 36 | 8 dated additions: Control S12 (official), Mixtape S16, Team Deathmatch S16 (corroborated), Straight Shot S20 (corroborated), Knockout S22 (removed 2024-10-08), Launch Royale S23, Arenas Duels S25, Wildcard S26 (official). The other 19 entries have no intro season and appear in both. |
| Events (season-matched) | 1 placeholder (UNAVAILABLE) | Winter Express 2026 (2026-12-08 to 2027-01-05, corroborated) | not comparable |
| Patch ids | 2 (launch official; ranked corroborated) | 9, of which one (2027-01-05 midseason) is announced, not live | density, not change volume |
| Ranked rules | 1 row (3rd-party claim) | 19 rows | S31: entry costs Rookie 0, Bronze 10, Silver 20, Gold 38, Platinum 48, Diamond 65, Master/Predator 90 (official help page, undated); Diamond+ Legend bans (official patch notes); a Level 20 entry gate (3rd-party row citing the EA roadmap). **Not like-for-like with S11.** Number of bans per match (2) is pley.gg only; placement RP table and the Split 2 reset are UNAVAILABLE. |
| Structural stat rows | 112 weapon, 89 Legend; 56 and 65 are UNAVAILABLE | 417 weapon, 160 Legend; 134 and 108 are UNAVAILABLE | Of 18 weapon and 18 Legend stat keys source-backed on both sides, 14 and 13 are identical and 4 and 5 differ |

Net differences where both values are source-backed (not dated changes):

| Item | S11 | S31 | Note |
|---|---|---|---|
| Kraber body damage | 140 | 150 | An S13 row has 145 to 140 (corroborated), so the S11 value is probably mis-dated (inference); treat it with caution |
| RE-45 body damage | 12 | 14 | 3rd-party both sides |
| Triple Take level-2 magazine | 8 (calc) | 9 (3rd-party) | |
| Sentinel headshot multiplier | 2.0 (calc) | 1.8 (calc) | derived values |
| Lifeline tactical cooldown | 25 s | 15 s | S23 row records a 10 s cut (3rd-party) |
| Loba tactical / ultimate cooldown | 25 / 120 s | 30 / 150 s | tactical 25 to 30 matches an official S31 nerf row |
| Revenant tactical / ultimate cooldown | 20 / 180 s | 15 / 150 s | S31 notes are summarised as shorter timings; numbers not retrieved |

**What is missing or unreliable in this comparison:**

* **Removals are invisible.** Availability lists only add entities. S31 still lists Throwing Knife and Hemlok Breach Elite (status removed), Knockout, and Arenas (discontinued 2023-02-14), so "removed: none" is an artefact.
* **Mode counts are not comparable across seasons.** 19 of 36 mode entries have no intro season and appear in every snapshot including S00. They include two record rows (an Arenas 2026 status row and a Mixtape removal rationale row) and a duplicate pair (Deja Loot and Dejaloot).
* Seven map rows with no release season are excluded from every snapshot.
* **Undated stat rows leak backwards.** The S11 snapshot contains a Nemesis weapon-stat row (Nemesis arrived in S16) and 10 Legend-stat rows for 7 Legends not yet released (Catalyst, Ballistic, Conduit, Newcastle, Vantage, Sparrow, Axle). Five S11 ability descriptions (Crypto, Ash, Fuse) mention later-season changes.
* Ability text is mostly RECALL_UNVERIFIED (52 of 57 rows in S11, 55 of 84 in S31). The 21 S11 upgrade rows carry almost no content (upgrade history "not retrieved").
* No pick-rate row is carried between the two. S11 and S31 each have their own dated tracker rows (9.2.2), from different trackers and windows, so no popularity change between them is computed.
* Population and Steam concurrent players, ALGS results and anything after 2026-12-18 are outside the snapshot comparison.

## 9.7 What is not retrievable

* Public tracker pick rates for S00-S08 (apart from a developer remark about Wraith in S08), S10, S12-S15, S17-S19, S27 and S29 (S27 has ALGS event rows only); win rates for any season except S24, S26, S30 and S31.
* Public weapon usage for any season; public or ranked composition shares; a like-for-like public / ranked / ALGS comparison for one window.
* S31 per-tier pick rates; ALGS Year 6 legend picks.
* Any estimate of how a buff or nerf changed popularity (zero eligible pairs), and a quantified answer to "has balance improved".
* A removal-aware, mode-clean game-state diff. That needs a fix to snapshot construction, not more research.
