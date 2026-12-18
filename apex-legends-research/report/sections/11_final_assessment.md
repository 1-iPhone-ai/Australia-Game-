# 11. Final assessment

This chapter answers sixteen questions from the evidence in the preceding chapters and the canonical database (research date 2026-12-18; Season 31 "Cipher" running). Each answer gives a direct sentence, the evidence behind it and a confidence grade. Four rules apply to every answer.

- **Labels.** (official), (corroborated), (3rd-party), (estimate), (calculated), (inference) and (DISPUTED) follow each row's `verification_status`. An (official) label means a search result pointed to an official EA page whose summary stated the fact; the page body was normally not read. Words such as "transformative", "dominant" and "improved" are (inference) unless a row says otherwise.
- **Counts are lower bounds.** Counts of patches, balance rows or events measure what the research run retrieved, not how much changed.
- **No causal claims.** The analysis found zero eligible pre/post pairs (same source, scope, tier and metric on both sides of a dated change), so nothing here says a buff, nerf, event or mode change altered popularity. The zero means "not testable with this data", not "no effect".
- **Confidence grades.** *High* means dated, labelled rows that independent checks mostly confirmed. *Medium* means usable but resting on single sources or snippet-level reading. *Low* means thin, conflicting or inferred. *Not assessable* means the retrieved data cannot answer the question.

## 11.1 How has Apex Legends evolved from its original release to the current season?

**Apex Legends grew from an eight-Legend, single-map launch on 2019-02-04 into a 28-Legend game with six battle-royale maps and 37 registered weapon entities, now in Season 31 "Cipher" (began 2026-11-03), while its core systems (ranked, armor, classes, upgrades, respawn, bans) were rebuilt several times.**

- The launch is dated 2019-02-04 (corroborated, [Game Informer](https://gameinformer.com/2019/02/04/respawn-reveals-and-releases-apex-legends-a-battle-royale-game-set-in-titanfalls)) and Season 31 starts 2026-11-03 (official, [EA seasons page](https://help.ea.com/en/articles/apex-legends/seasons-and-updates/)). The 30 completed seasons S01-S30 average 92.9 days (median 91, range 78-126; calculated), with no detectable difference between the first and second half (p = 0.21).
- Roster: eight launch Legends, then one new Legend per season through S15, then five more in S17, S19, S21, S25 and S29 (calculated from release dates; rows official or corroborated). Maps: Kings Canyon at launch, then World's Edge (S03), Olympus (S07), Storm Point (S11), Broken Moon (S15) and E-District (S22, 2024-08-06); no later new battle-royale map is in the database, 864 days before the as-of date (calculated).
- Systems changed repeatedly: Ranked Leagues at S02 (official), all-Evo armor at S06 (corroborated), Arenas S09 to 2023-02-14 (corroborated), the five-class system at S16 (corroborated), Legend Upgrades at S20 (corroborated), the armor cap at S24 (official), Deathbox Respawns at S29 (official) and Legend Banning for Diamond+ ranked at S31 (official, [EA](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)).
- The weapon registry holds no new standard loot-pool weapon after the Nemesis Burst AR (S16); later additions are Akimbo and Elite variants plus the limited-use EPG-1 Rift Relic weapon (S23, corroborated; sources conflict on where it was available) (inference from the roster).
- This is a history of documented structure. The database holds no retention, revenue, sentiment or play-quality series, so it does not say whether the game became better or more popular.

![Complete timeline of seasons, Legend releases and event starts from the canonical datasets.](../figures/F01_timeline.png)

Confidence: medium - dates and structural facts are mostly official or corroborated, but labels rest on search summaries and 25 of 52 sampled season claims were only partially confirmed (mostly end dates).

## 11.2 Which seasons and gameplay updates were the most transformative?

**No season can be shown to be the most transformative; on a count of structural domains touched (inference) Season 4 "Assimilation" is broadest with four domains, and the broadest single updates are the S16 five-class system and the S20 Legend Upgrades, Legend Armor and ranked reset.**

- The count scores a season one point each for persistent-mode changes, map-set changes, ranked restructuring and core systems for all players. S04 scores 4 (Duos permanent, Kings Canyon back in rotation, two-split ranked with a Master tier, inventory 8 to 10 slots and Evo kept in main modes; mostly official). Two-domain seasons are S03, S07, S11, S16, S17, S20, S22, S26 and S28, with S31 provisional (45 days old).
- Updates ranked by scope and documented afterlife (inference): S16 classes and class perks; S20 Legend Upgrades and ranked reset; S04 Evo, inventory and splits; S06 all-Evo armor and crafting (the 25 HP-per-tier cut was reverted within about a month; [EA](https://ea.com/games/apex-legends/news/season-6-armor-changes)); S02 Ranked Leagues; S03 World's Edge as sole map; S09 Arenas; S22 aim-flinch removal and aim-assist cuts; S24 armor cap, helmet removal and damage increases ([EA](https://www.ea.com/games/apex-legends/news/takeover-patch-notes), official); S29 Deathbox Respawns.
- Persistence is mixed. Drop Zones in Ranked (S26) were replaced by a Dropship start by S28, and Promotional Trials (S19) were removed in S20 (corroborated).
- The database's own `transformative_flag` marks 17 of 31 assessed seasons "yes", which weakens its discriminating power, and it disagrees with the domain count for S01, S04 and S17.
- Reception, retention and engagement were not measured, so "transformative" means structurally broad, not popular or beneficial.

Confidence: low - the ranking is an inference over documented rows, with no outcome measure behind it.

## 11.3 Which Legends had the greatest historical mechanical transformations?

**The best-documented kit transformations are Crypto (S12 drone rework and the S31 battery-model rework), Revenant (S18 kit swap), Pathfinder (S05-S06 grapple cooldown model), Ash (S24), Ballistic (S24), Bloodhound (S30) and Fuse (S28); this is a selection from retrieved rows, not a measured ranking.**

- Crypto: drone and HUD reworked at S12 (corroborated); at S31 the drone moves to a battery model (reported 25 s with recall; corroborated, numbers DISPUTED in one row), and the EA rationale is that he often sat in his drone instead of fighting with the squad (official label, from a snippet, [EA forum](https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884)). Eight of his nine "rework" rows describe the one S31 event.
- Revenant: S18 (2023-08-08) replaced Silence and Death Totem with Shadow Pounce and Forged Shadows and moved him from Assault to Skirmisher (corroborated; the old kit and exact date were only partly confirmed). Pathfinder: grapple cooldown 15 s to 35 s at S05 (3rd-party), then a distance-based 10-35 s model at S06 (official).
- Ash and Ballistic at S24 (corroborated; dash numbers 3rd-party); Bloodhound at S30 (headline corroborated, kit details 3rd-party summaries; whether Beast of the Hunt was removed is not stated); Fuse's ultimate at S28 (official headline, no mechanics retrieved); Mirage's class moves at S16 and S17 (official for S17).
- By retrieved reworks rows the leaders are Crypto 9, Revenant 5, and Mirage, Pathfinder and Bloodhound 4 each. These count row granularity (class-move rows included), not events.
- Eight Legends have "rework history" rows that are UNAVAILABLE placeholders (Rampart, Catalyst, Valkyrie, Seer, Sparrow, Vantage, Horizon and earlier Bloodhound), and 71 of 112 ability rows are recall-only, so launch-era kits cannot be compared with current ones.

Confidence: medium - several headline reworks are corroborated, but numeric before/after values are often 3rd-party and large parts of the kit history were never retrieved.

## 11.4 Which Legends and weapons have been most historically dominant?

**Dominance can only be described as dated snapshots of one metric at a time: Gibraltar, Valkyrie, Bangalore, Seer, Catalyst and Caustic appear at high ALGS team presence at various events (roughly 30% to 100% of team slots, depending on Legend and event), while Ash, Axle, Pathfinder and Octane lead individual public tracker snapshots; no Legend or weapon can be called dominant across the game's history.**

- ALGS team presence (share of team slots; not pick rate, not strength): Valkyrie 98.05% at the Year 2 Championship group stage (corroborated); Gibraltar about 100% in an NA playoff table (3rd-party) and 99.5% at the Year 4 Championship (DISPUTED); Bangalore in 98.85% of EWC 2024 final matches (3rd-party, team presence); at the Year 5 Championship Global Finals Bangalore 47.22% and Valkyrie 40.56% (3rd-party). From Year 5 a rolling ban removes the most-picked Legend each game, so later figures are not like-for-like (inference).
- Public trackers (self-selected populations): Octane 14.5% (S09), Ash 15.4% (S11), Ash 22.7% (S25, [Sportskeeda](https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025)), Ash 18.4-20.0% (S26, DISPUTED or estimate), Axle 25.2% (S30), Pathfinder 13.5% (S31, to 2026-12-10). Numeric rows exist for only 13 of 32 seasons.
- Weapons: all 9 `weapon_usage` rows are UNAVAILABLE. The only usage-like data are ALGS kill counts (R-99 1,007 kills at the Year 5 Championship; Mastiff 637 kills in the first three days of the Year 4 Championship, 3rd-party and unverified), which are not pick rates.
- Developer action is a weak proxy: the C.A.R. has the most documented nerf rows (13), but 10 come from the single 2026-12-09 update. Charge Rifle was called overpowered in S03 (3rd-party commentary).

Confidence: low - no like-for-like series, no official numeric pick table, no weapon usage.

## 11.5 What are the current Legend pick rates across every available Ranked tier?

**Not assessable from the retrieved evidence: no source-backed Season 31 pick rate was retrieved for Rookie, Bronze, Silver, Gold, Platinum, Diamond or Master, so no per-tier table can be given; the only tier-resolved S31 values are three Predator-view figures from one commercial page read on day one of the season.**

| Tier or scope | Retrieved for S31 | Other retrieved observations (not S31, not comparable) |
|---|---|---|
| Rookie, Silver, Master (separate) | none | none |
| Bronze | none | Octane 12.4%, top Legend only, undated (3rd-party) |
| Gold | none | Pathfinder 11.6%, top Legend only, undated (3rd-party); a S28 Designer's Notes row says Bloodhound was lowest-picked from Gold upward, no number (row DISPUTED because the notes' date is disputed; read through a snippet) |
| Platinum | none | Pathfinder 13.4%, top only, undated; Bloodhound 1.3% (S30) (3rd-party) |
| Diamond | none | Bloodhound 0.8% (S30) (3rd-party) |
| Master and Predator pooled | none | Horizon 6.5, Conduit 2.2, Catalyst 0.7, Vantage 0.4 (S23); Bloodhound 0.5 (S30) (3rd-party) |
| Predator top-100 view | Pathfinder 16.4%, Octane 8.2%, Valkyrie 0.9% ([Epic Carry](https://epiccarry.com/blogs/apex-legends-tier-list/), read 2026-11-03; boosting-service site) (3rd-party) | Ash 28.1% (S26); Axle 23.3% (S30) |
| All tiers, all modes | Pathfinder 13.5%, Octane 7.8%, Mad Maggie 7.1%, Loba 6.3% (Apex Legends Status via [timesaver.gg](https://timesaver.gg/blog/apex-legends-tier-list), to 2026-12-10; the other 24 Legends not retrieved) (3rd-party) | none |

- Metabot's "pick rate" (Octane about 33%, Pathfinder 26.9%) is squad presence, a different metric, and its ranked leader is (DISPUTED).
- The one within-source tier gradient is Bloodhound in a single S30 article (9.9% overall, falling to 0.5% for Master and Predator); it says nothing general.
- The tier heatmap figure (F13) was not generated because there were fewer than 5 Legends with a tier observation, or fewer than 20 tier observations in total (15 observed). Nothing is extrapolated to unobserved Legends, tiers or weeks, and no figure is dated after 2026-12-10, so the Split 2 reset (dated 2026-12-15 or 2026-12-16, DISPUTED) is not observed.

Confidence: not assessable - the per-tier S31 table does not exist in the retrieved evidence; the fragments above are 3rd-party and non-comparable.

## 11.6 What are the largest popularity differences between casual and competitive players?

**The only direct contrast is Gibraltar: about 100% presence in an NA ALGS playoff table against 3.6% in casual play (corroborated; a second outlet gives 3.7%) in the same undated analysis; every other pairing is a same-period inference across different sources and denominators.**

- Gibraltar: [esports.gg](https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends) gives the playoff and casual figures together (3rd-party for the ALGS value; corroborated for the casual value). Later rows show the same direction: 99.5% at the Year 4 Championship (DISPUTED) against 0.8% in S26 (3rd-party) and about 2% or less across S25-S28 in an EA designer chart (estimate, an upper-bound reading).
- Inferred pairings (separate sources, different eras): Seer 83.03% (ALGS NA table) against 0.3% (S25 public); Catalyst 48.63% against 0.5% (S25); Bangalore 47.22% (Year 5 Finals) against 6.3-11.7% (S22-S26); Caustic 29.44% (Year 5 Finals) against 0.4% (S25). The ALGS tables are not dated in the rows, so the Seer and Catalyst pairs are not shown to be contemporaneous.
- The denominators differ: public figures are shares of tracked players; ALGS figures are shares of team slots and sum to about 300% across a full table. The 0.3-0.5% S25 values are flagged by the adversarial review as probable filter or denominator artefacts.
- Supported qualitative statement: several Legends that are high in ALGS tables are low in public tables. Not supported: any size, trend, reason, or influence of pro play on public picks. No composition shares exist for public or ranked play, and no ALGS Year 6 per-Legend percentages were retrieved.

Confidence: low - direction only; the Gibraltar pair is a single undated article and all other pairs are inference.

## 11.7 How have weapon lethality and time to kill evolved historically?

**The database cannot supply a measured lethality or time-to-kill series; it supports only a dated list of systemic changes with stated directions (a cut at S06 then reverted, a deliberate shortening at S24, an acknowledged upward drift by S28, and nerfs at S31).**

- S06 (2020-08-18): every armor tier cut by 25 HP when all armor became Evo, reverted within about a month while all-Evo stayed (corroborated; revert official). S20: floor Evo shields replaced by Legend Armor (corroborated; no TTK effect stated). S24 (2025-02-11): armor from leveling capped at Level 3 (100 shield), helmets removed, most weapon damage raised, described in an official row as shortening time-to-kill; the stated intent to return toward earlier-season TTK is 3rd-party. S28: designers' notes, as summarised by a 3rd-party source, acknowledged TTK had drifted up through weapon nerfs and deterministic armor. S31 (2026-12-09): C.A.R. body damage 14 to 13 (corroborated) and Nemesis magazines cut by 4 rounds per tier (corroborated in one row; the magnitude is DISPUTED in others).
- A database row gives a net reading: longer through S23, sharply shorter at S24, partly pulled back from S25 to S31 (inference; its own note says the net change was not quantified).
- Weapon damage chains exist for a few guns (R-301 14 to 13 at S16, 13 to 14 at S24, 14 to 15 at S27; Flatline 18 to 19 to 20) but the size of the S24 across-the-board increase is not in the data.
- S31 theoretical body-shot values exist for 19 of 37 weapons: DPS from 62.5 (Kraber, with an input carried forward 14 seasons) to 224.0 (HAVOC); TTK against 200 HP from 0.804 s (HAVOC) to 2.400 s (Kraber) (calculated). Only HAVOC, L-STAR EMG and Longbow DMR have all inputs source-backed, and only 105 of 1,442 `weapon_ttk` rows do. These ignore recoil, accuracy, burst or charge delays and headshots, and no cross-season TTK trend was computed. Per-tier shield HP by season was never retrieved.

![Season 31 theoretical weapon lethality; amber bars include disputed or unverified inputs.](../figures/F09_weapon_current_lethality.png)

Confidence: low - directions of change are documented, magnitudes and any trend are not.

## 11.8 What has been the impact of map design on combat and competitive strategies?

**Not assessable as an impact question: the database records which maps and POIs changed and what developers said they intended, but holds no map-level pick, win, drop, kill or engagement data, and no link from any map to Legend selection.**

- Stated intents: the S27 Olympus rework aimed to ease chokes from limited traversal and steep elevation, with four new POIs per EA (official, [EA](https://www.ea.com/games/apex-legends/news/amped-game-updates)); the S19 Storm Point rework aimed at a smaller map and more active casual play without hurting competitive balance (corroborated coverage of developer intent); S31 Strongholds were reported as a response to loot inflation (3rd-party, second-hand; the airdrop itself is official) and S31 lighting changes were aimed at readability of dark areas (corroborated).
- Competitive context: the Year 5 Championship pool was World's Edge, Storm Point, E-District and Olympus, with Olympus replacing Broken Moon (announced about 2025-11-23; corroborated, independently confirmed) and pros reported unhappy (anecdotal). The deciding games of the Year 5 Championship and the Year 6 Split 2 Playoffs were on Storm Point (3rd-party; the Year 5 item was only partly confirmed). No Year 6 map pool and no ALGS map-use history were retrieved.
- Release cadence of battle-royale maps: 239, 400, 363, 364 and 644 days between consecutive releases (calculated). Developer rationale for the World's Edge S06 and S30 reworks, the Kings Canyon S08 overhaul and the Broken Moon and E-District designs was not retrieved; "which map suits which Legend" has no sourced answer.

Confidence: not assessable for the question asked (combat and strategy impact); the underlying map facts (roster, release dates) are medium-confidence and the design-effect rows are low.

## 11.9 How have Collection Events, Milestone Events and other event formats evolved?

**As recorded, events moved from a first limited-time event in 2019 through Collection Events with heirlooms, themed events with limited-time modes, universal Mythic heirlooms (2024) and free-reward or Prestige-skin variants (2025-2026); the "Milestone Collection Event" wording appears on only two rows and is unconfirmed.**

- Sequence (descriptive; "evolved" is the database's grouping, an inference): Legendary Hunt, 2019-06-04 to 06-18, the first limited-time event (corroborated); Iron Crown, 2019-08-13 to 08-27, the first Collection Event and first heirloom, Bloodhound (3rd-party; the EA URL slug confirms the Collection Event label and the month, not the exact dates); themed events with map takeovers and modes (2020); heirloom collection events from 2021 (3rd-party, wiki); Space Hunt (2024-09-17 to 10-08) with a universal Mythic melee heirloom (dates official; heirloom corroborated; "first" is not verified) and the Knockout mode (3rd-party; first appearance not verified); a free-to-all Merry Mayhem (2025-12-16 to 2026-01-06, official dates) and Aftershock (2026-03-31 to 04-21), recorded as giving all Legends a new ability (dates official, details 3rd-party).
- "Milestone Collection Event" is carried only by Space Hunt and Galactic Games, and the Space Hunt note says the official wording was not visible; the analysis of the 42 registered events finds 27 distinct verbatim labels, so no comparison by event type is made.
- Durations: 36 events with both dates average 19.6 days (median 21, range 14-49; calculated). In the chapter 6 tabulation of 32 of those windows (two store sales, a recall-only row and a duplicate crossover row set aside), the 2019-2023 windows are mostly 14 days (13 of 15) and the 2024-2026 windows mostly 21 days (12 of 17), which may reflect scheduling, retrieval bias or source quality (inference).
- Reward and price rows are too sparse to give the share of free, paid or craftable items, and event reception is missing for 47 of 51 rows. No event is linked to engagement.

Confidence: medium for the sequence of formats and dates; low for causes, rewards, prices and effects - only 9 of 51 event rows are official and 9 are placeholders.

## 11.10 Why were significant game modes introduced, modified or discontinued?

**The data gives a developer reason for only four modes (Arenas, Team Deathmatch, Mixtape and Control), all second-hand or thin; for every other mode change the reason is not in the retrieved evidence.**

- Arenas ran 2021-05-04 to 2023-02-14 (651 days; corroborated). A design director was reportedly quoted saying it was not achieving its goal of a lower-pressure place to practise the combat loop and that Season 16 refocused on core gameplay (3rd-party; the primary quote was not retrieved). Team Deathmatch and the Mixtape playlist arrived with that sunset (corroborated, 3rd-party). Arenas returned as a limited mode on 2025-05-06 to 05-19 (3rd-party).
- Control (introduced 2022-02-08, official) was disabled once for spawn issues and later restored; no rationale for its 2025-2026 changes was retrieved. Wildcard became a permanent mode on 2025-08-05 (official; sources disagree on permanence).
- All seven `game_mode_changes` rows record the rationale as UNAVAILABLE and none has a source URL. No mode has a popularity or engagement figure (0 of 36).
- The only stated rationale for a recent mode-like system is Legend Banning in Diamond+ ranked: a straight most-voted ban would create a "ban meta", so a weighted random draw is used, and a community manager said bans were meant to break up dominant metas (both official, [roadmap](https://www.ea.com/games/apex-legends/news/ranked-roadmap-31-32)).

Confidence: low - second-hand and sparse; most causes are simply not recorded.

## 11.11 How have Ranked and matchmaking systems influenced gameplay behaviour?

**Not assessable as a measured effect: the database records many ruleset and matchmaking changes and a few developer or outlet statements about behaviour, but no queue-time, retention, pick-rate or behaviour data tied to any ranked change.**

- Ruleset history (ranked systems are not comparable across seasons): launch at S02 with entry costs 0/1/2/3/4/5 RP; Series 2 at S03 raised each paid tier's entry cost twelve-fold (calculated from two official rows) and added assists with a 5-kill cap (official); RP at S11-S13 with kill-point reworks; LP and hidden-MMR matchmaking at S17; RP back at S20; Drop Zones at S26, reversed by S28; at S31 lobby-relative entry costs and Diamond+ Legend Banning (official). An S32 redesign (Iron to Grandmaster, Pro-Am League) is announced, not live (official, announced).
- Behaviour statements as sources give them: EA said S26 tuning lowered Diamond and Master populations (official, independently confirmed); EA's 2026-09-30 test results said premade duo-plus-solo squads win 19% more often than three solos and full trios 17% more, that tier restriction thinned Ranked, and that ranked play dropped among social players (official, as quoted; base and definition not retrieved); outlet headlines said support picks rose under the S17 LP rules (3rd-party, no figures); early ban votes were reported as most often Seer, Crypto and Vantage (3rd-party, anecdotal).
- Rank-distribution rows are tracker snapshots with no official source, several implausible or (DISPUTED), from different seasons and ladders, so no change in distribution can be shown.
- Missing: queue and matchmaking-time data, effects of bans or entry-cost adjustment on pick rates, ranked rule text for S04-S10 (S11 has a single unverified 3rd-party row), S14-S16, S18, S21-S25 and S27-S30, and the S31 placement RP table.

Confidence: not assessable for behavioural effects; the ruleset record itself is low to medium (partly official, many seasons missing).

## 11.12 How have player population and engagement changed throughout the game's history?

**Population can be described only as isolated, scope-labelled observations: retrieved Steam peaks include 117,193 (November 2020), a retrieved high of 624,473 on 2023-02-18 and 263,888 in November 2026, from mixed windows and sources that do not form a continuous series, and Steam is a PC subset and no all-platform concurrency, daily-active or retention series was retrieved.**

- Steam peak concurrent players (Steam only): 117,193 (Nov 2020, corroborated); 511,676 (Aug 2022, corroborated); 624,473 (2023-02-18, corroborated, [SteamDB](https://steamdb.info/app/1172470/charts)); later 326,928 (June 2024 monthly, corroborated), 174,000 (December 2024 monthly, estimate), 325,502 (2026-05-09, corroborated) and 263,888 (November 2026 monthly, 3rd-party). Windows differ (single day, week, month), five readings for the S09 launch window (241,882 to 330,879) are (DISPUTED), and no 2025 monthly peak was retrieved. No trend line or percentage change is computed; the one calculated change (469,000 to 174,000, February to December 2024, -62.9%) uses rounded estimates.
- Cumulative unique players (all platforms, not active players): over 25 million in the first week and 50 million by 2019-03-04 (corroborated); 100 million by April 2021 (official, corroborated). A 2026 range of 20-22 million monthly players is an undisclosed third-party estimate with low confidence.
- EA statements are qualitative or financial: a year-on-year decline acknowledged on the July 2024 call (3rd-party, unquantified) and later Apex net bookings up double digits in FY26 quarters (official; financial, not players). The mobile game (launched 2022-05-17, ended 2023-05-01) is a separate ecosystem.
- Context events (layoffs, anti-cheat incidents) sit beside the series, but no source establishes that any of them, or any season, event or balance change, moved player numbers.

![Population observations by metric and scope; isolated dated points, no connecting lines.](../figures/F14_player_population.png)

Confidence: low - the Steam peaks are sourced but partial; engagement is not assessable.

## 11.13 Has Legend and weapon balance improved over time?

**Not assessable from the retrieved evidence: no balance-quality metric could be computed (no pick-rate concentration set, zero pre/post pairs, no TTK series), so the data supports only descriptive counts of documented changes and one untested developer claim.**

| Era | Legend buff rows | Legend nerf rows | Weapon buff rows | Weapon nerf rows |
|---|---:|---:|---:|---:|
| S00-S10 | 8 | 10 | 2 | 8 |
| S11-S20 | 19 | 27 | 17 | 40 |
| S21-S30 | 63 | 21 | 26 | 28 |
| S31 (running) | 11 | 6 | 9 | 30 |

- These are rows, not distinct changes (for example the S31 C.A.R. damage cut recurs across outlets), retrieval depth differs by season, and a buff row records an action, not an outcome. The shift toward buffs in S21-S30 for Legends and nerfs in S31 weapons does not show a healthier or less healthy game.
- EA said in its 2026-03-23 S28.1 post that must-pick duos or trios had almost disappeared over the previous 12 months ([forum post](https://forums.ea.com/blog/apex-legends-game-info-hub-en/let%E2%80%99s-talk-about-weapons-and-legend-meta-s28-1/13318215), official, read through a snippet). The database holds no data to test it.
- ALGS single-Legend presence values above 95% were retrieved for 2022, 2024 and 2025 events (the 2025 value is DISPUTED), and the highest of the five Legend values retrieved for the Year 5 Global Finals was 47.22% (only five Legends were retrieved, one of them contested); a rolling ban rule began in Year 5, so the tables are not like-for-like (inference). Documented balance problems and responses exist (for example Ash S24-S26, Axle S29-S30) but no row shows that a response worked.

Confidence: not assessable - improvement would need comparable pick, win and usage series, which do not exist here.

## 11.14 How has Respawn's game-balancing philosophy evolved?

**Stated philosophy moved from a 2019 aim of rough parity in power, win rate and pick viability across rig sizes (official) to a 2025-2026 approach that weighs availability-adjusted pick rate, encounter win rate, in-fight effectiveness and how frustrating a Legend is to face, with limited designer capacity, focus-Legend seasons, reworks for playstyle problems and weapons that keep an identity instead of parity; no numeric pick-rate or win-rate target bands were found.**

- 2019: the March live balance post said Legends with different rig sizes, hitboxes and kits should end up roughly equal in power, win rate and pick viability, using pick rate, win rate, Legend-versus-Legend matchup win rate and player feedback (official, [EA](https://ea.com/games/apex-legends/news/live-balance-update-march-2019)). Hitbox changes were held back from that update for vetting, shipped with the Season 1 patch, and the 2019-04-16 patch said Pathfinder was fixed while Caustic and Gibraltar still lagged, a measure-then-iterate loop (official).
- 2025-2026 inputs: the 27.1 Designer's Notes define pick rate as selections divided by times available ([notes](https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes), official); encounter win rate as fights won over total fights (3rd-party, single source). A developer AMA recap says effectiveness in fights and frustration to face also count and that capacity limits how many Legends get meaningful buffs per season (official, [recap](https://forums.ea.com/blog/apex-legends-game-info-hub-en/legend-meta---dev-ama-recap/13008512)). The 27.1 notes say low-pick Legends such as Octane and Crypto need more than number tweaks (official).
- Structure: S27 concentrated work on Valkyrie, Rampart and Horizon (official); S28.1 says the team watches Legend and composition pick rates for must-pick duos or trios and that weapons should keep their own identity, since equal balance is unachievable (official); S31 reworked Crypto rather than nerfing him (official); Legend Banning was added to break up dominant high-tier metas (official).
- TTK: S24 deliberately shortened it by across-the-board weapon buffs and helmet removal (3rd-party, intent as reported; the damage increases are official), and commentary cites the S06 armor revert as the precedent for backing out a badly received change (3rd-party; the revert itself is official).
- Conflicts and gaps: Octane's pick rate is described as below average in the 27.1 notes and as a perennial number one in the 29.0 notes (DISPUTED); the S28 Designer's Notes date is disputed (2026-02-10 used). Not retrieved: any numeric target band, a hotfix cadence or quarterly cycle, the rationale for the x.1 midseason structure, a reply to the complaint that popular Legends are nerfed cautiously, and 2020-2023 balance statements. The S22 split into two battle passes is a monetisation and progression decision, not a balance statement.

Confidence: medium - many stated rows are official, but all were read as search summaries, and the 2020-2023 period is missing.

## 11.15 What is the current state of Apex Legends' gameplay and competitive ecosystem?

**As of 2026-12-18 Apex is in Season 31 "Cipher" (45 days old; calculated) with 28 Legends, three battle-royale maps in the launch rotation, Diamond+ Legend Banning, lobby-relative ranked entry costs and an announced S32 ranked redesign, while the competitive scene has completed ALGS Year 6 Split 2 and awaits a Year 6 Championship scheduled for January 2027.**

- Gameplay: no new Legend (Crypto reworked); Akimbo Wingman added, with Wingman moved to heavy ammo; Strongholds as a new mid-game airdrop; lighting and fog reworked on all maps (official or corroborated, [patch notes](https://www.ea.com/games/apex-legends/news/cipher-patch-notes)). The S31 launch pool was Broken Moon, Storm Point and E-District Night in pubs and ranked (corroborated; cycle times 3rd-party), though E-District Night was reported pulled on 2026-11-06 and reported back on 2026-11-25 (DISPUTED). Kings Canyon, World's Edge and Olympus were out of the standard rotation (World's Edge DISPUTED). Kings Canyon Evolved is announced for S32 and is future-dated.
- Balance: on 2026-12-09 the C.A.R. fell from 14 to 13 body damage and Nemesis magazines were cut by 4 (corroborated; the Nemesis magnitude is DISPUTED). A midseason update announced for 2027-01-05 is future-dated and excluded.
- Ranked: Split 2 began on 2026-12-15 or 2026-12-16 (DISPUTED, EA post dated 12/16). The Legend-ban count (two per match) rests on one third-party source (DISPUTED). The announced S32 ladder (Iron, Emerald, Grandmaster, Pro-Am and Open Leagues) may change (official, announced).
- Competitive: Year 5 Championship champion Oblivion (Sapporo, January 2026; the finals tracker rows are dated 2026-01-18; champion corroborated), Year 6 Split 1 Playoffs UNLIMIT (EWC Paris, July 2026) and Year 6 Split 2 Playoffs Team Liquid (Las Vegas, 2026-10-29 to 11-01) (corroborated). The Year 6 Championship (Sapporo, 28-31 January 2027) is announced only (3rd-party). Legend bans extend to the Challenger Circuit (corroborated). No Year 6 per-Legend presence figures were retrieved.
- Popularity and population: public snapshots lead with Pathfinder 13.5% and Octane 7.8% (3rd-party, tracked players); the November 2026 Steam monthly peak is 263,888 and the monthly average 103,951 (3rd-party, single source). There is no S31 per-tier pick table.

Confidence: medium for structural and competitive facts, low for pick, win and population figures - official labels mostly rest on snippets, and S31 is only 45 days old.

## 11.16 What is the overall historical and statistical research confidence?

**Overall confidence is medium for names, dates and what changed when (season names and start dates are the strongest part and are graded high below), low for every statistic (pick and win rates, weapon numbers, population, rank distribution), and not assessable for causal or quality questions such as balance improvement or the effect of any change on popularity.**

The evidence base: 3,600 canonical rows in 33 datasets, built from 85 agent files (4,049 raw rows). By label: 416 official (11.6%), 390 corroborated (10.8%), 1,212 3rd-party (33.7%), 328 DISPUTED (9.1%), 240 recall-unverified (6.7%), 872 UNAVAILABLE placeholders (24.2%) and 142 estimate, calculated or inference rows. All research used web-search summaries; official pages were seen as snippets. Of 555 independently checked claims, 469 were actually checked: 215 confirmed (45.8%), 154 partially confirmed (32.8%), 85 unverifiable (18.1%) and 15 contradicted (3.2%); 86 were not checked, mostly for budget. The sample is purposive and its rates cannot be generalised. Two adversarial reviews (65 items) led to 44 fixes, 2 medium-confidence fixes, 2 partial fixes, 14 stated limitations, 2 rejected false positives and 1 resolved item; 47 corrections changed 71 raw rows.

| Domain | Confidence | Basis |
|---|---|---|
| Seasons (names, start dates) | High | 32 rows, 26 official and 5 corroborated; start dates independently confirmed where checked |
| Seasons (end dates, durations) | Medium | End = next start minus one day by convention; S01 end is an inference; sources differ by about a day at several boundaries |
| Legends (roster, release, class) | Medium | 28 rows (15 official, 11 corroborated and 2 DISPUTED in the consolidation report); Horizon, Valkyrie and Mirage class history unresolved |
| Legend abilities, stats, upgrades | Low | 71 of 112 ability rows recall-only; 114 of 184 stat rows UNAVAILABLE; 28 of 62 upgrade rows UNAVAILABLE |
| Legend and weapon change history | Low to medium | 380 and 298 rows; lower bounds; 3rd-party-heavy; 17.4% official for weapon changes |
| Weapon stats and lethality | Low | 138 of 775 stat rows DISPUTED, 285 UNAVAILABLE; 3 of 37 weapons fully source-backed at S31 |
| Pick and win rates | Low | No official numeric table; 115 numeric observations in 49 sets; 0 sets usable for concentration; 0 pre/post pairs |
| Ranked rules and matchmaking | Medium (S02-S03, S31 headlines) / Low (S04-S11, distribution) | 17 of 22 sampled ranked-rule claims only partly confirmed; distribution rows are tracker snapshots |
| ALGS results | Medium (champions) / Low (presence, prizes, formats) | 29 of 41 checked competitive claims confirmed; presence figures are 3rd-party and denominators unstated |
| Player population | Low | 18.1% of assessable rows DISPUTED; Steam-only series; no all-platform series |
| Maps | Medium (roster, release dates) / Low (design effects) | 6 battle-royale maps, 13 of 32 map rows corroborated; no map-level statistics; 27 of 61 POI rows recall-only |
| Events | Medium (dates, formats) / Low (rewards, reception) | 9 official, 9 corroborated of 51; reward and price rows sparse |
| Game modes | Low | 3 official of 36; 5 UNAVAILABLE; rationale missing for all 7 change rows |
| Technical (tick rate, platforms, anti-cheat) | Medium | 20 Hz tick documented, no change retrieved; platform and anti-cheat dates mostly official or corroborated; many gaps |
| Balance philosophy | Medium | 15 official developer-statement rows via snippets; no numeric targets |

![Dataset-by-season coverage matrix; grey cells mean no source-backed row was retrieved.](../figures/F10_coverage_matrix.png)

![Evidence composition by dataset, share of rows per verification status.](../figures/F11_evidence_quality.png)

Confidence: medium overall for the historical record, low overall for statistics - see the table; the single largest limit is that no page was read in full.

## 11.17 What would most improve this resource

The eight highest-value evidence gaps, in priority order:

1. **Direct reads of official EA pages and patch notes** (including the 27.0-31.0 Designer's Notes, the S24 notes and the Cipher notes) in place of search snippets, to turn snippet-level "official" labels into read-level ones and replace the 240 recall-only rows, the launch weapon and ability rows and the missing before/after numeric tables.
2. **A dated per-tier Season 31 pick-rate table** (Rookie to Predator, Master and Predator separate) from one tracker, with the filter, population and denominator recorded and repeated across weeks.
3. **Same-source, same-scope, same-tier pick-rate observations on both sides of dated balance changes**, with start and end dates, so the pre/post test (currently 0 eligible pairs) can run.
4. **Same-window public, ranked and ALGS tables with denominators**, plus ALGS Year 5 and Year 6 pick, ban and composition tables and public composition shares.
5. **Weapon usage and win or kill-share data by season and tier** (all 9 usage rows are UNAVAILABLE) and complete, dated S31 weapon damage, rate-of-fire and magazine tables, so lethality can be computed for more than 3 fully source-backed weapons.
6. **A consistent population series**: Steam daily and monthly peaks with fixed windows for every season (including 2025), plus console and all-platform figures, EA-published monthly or daily active players and any retention data.
7. **Ranked history and effects**: rule text for S04-S11 and the unrecorded later seasons, the S31 placement RP table and Split 2 reset, rank distributions from consistent definitions, and queue-time or retention data tied to ranked and matchmaking changes.
8. **Developer rationale and reception** for modes, events and maps (all 7 mode-change rationales and most event pricing and reception fields are empty), plus 2020-2023 balance statements, any numeric target bands, hotfix cadence and the Year 6 map pool.
