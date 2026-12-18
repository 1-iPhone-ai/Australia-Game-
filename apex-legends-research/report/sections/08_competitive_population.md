# 8. Competitive (ALGS) Intelligence and Player Population

This chapter covers two thin evidence areas: the Apex Legends Global Series (ALGS) as recorded in `competitive_meta` (129 rows) and `legend_compositions` (17 rows), and the player-count observations in `player_population` (88 rows). Both evidence areas are dominated by tier-9 news coverage read through search-result summaries (106 of 129 `competitive_meta` rows and 63 of 88 `player_population` rows are tier 9; the ALGS dossiers say official ALGS pages and Liquipedia-type results pages were not fetched). Evidence labels follow the database: (official), (corroborated), (3rd-party), (estimate), (calculated), (inference), (DISPUTED). Appendices E to G give coverage, evidence quality and the verification ledger.

## 8.1 What the data holds and what it cannot say

| Dataset | Rows | By status | Independent re-check outcomes |
|---|---:|---|---|
| `competitive_meta` | 129 | 55 3rd-party, 29 corroborated, 15 DISPUTED, 14 unavailable, 10 estimate, 3 inference, 2 official, 1 calculated | 29 confirmed, 7 partially confirmed, 5 unverifiable, 5 not checked; 83 rows not sampled |
| `legend_compositions` | 17 | 9 unavailable, 5 3rd-party, 2 DISPUTED, 1 estimate | none sampled |
| `player_population` | 88 | 20 estimate, 18 3rd-party, 16 unavailable, 14 corroborated, 13 DISPUTED, 5 official, 2 calculated | 14 confirmed, 13 partially confirmed, 4 unverifiable, 1 contradicted (the original dating of the 770,000 cheater-ban figure, since corrected), 9 not checked; 47 not sampled |

Ground rules for the rest of the chapter:

- Only two `competitive_meta` rows are (official). One only establishes that an official EA page exists (ALGS Year 3 Championship); the other (Year 2 Pro League structure) takes its content from a search summary of the EA announcement, whose page text was not read. Nearly all results, placements and prize figures are (3rd-party) or (corroborated) press coverage.
- ALGS presence figures describe elite teams (40 at the events where a team count is held; one unverified listing gives 60) in fixed squads under tournament rules. They are not pick rates in pubs or ranked play, and no ALGS-to-pubs translation is made here (adversarial review item M13; see also Chapter 4).
- Steam concurrent players are a PC-Steam subset. They are not the cross-platform player base, and no total-population figure is derived from them.
- The analysis found zero eligible pre/post pairs for balance changes and popularity (`analysis_results.json`, `pre_post_balance_effect`: "insufficient_data"). Nothing in this chapter says a patch, event or legend change caused an ALGS or population movement.

## 8.2 ALGS chronology as recorded

Years are the ALGS "Year" labels used by the sources. Dates are those in the rows; several are inferred from article dates and say so.

| ALGS stage | Date / place as recorded | What the data holds | Evidence |
|---|---|---|---|
| Year 1 Winter Circuit | 2021-01-15 to 2021-03-28, online, five regions | US$750,000 total pool; qualification via Winter Circuit Playoffs, cumulative ALGS points and last-chance online tournaments. The independent check confirmed the pool and the 2021-03-28 end, but says the start was delayed to 2021-01-29 and that the five-region claim was not verified. [EA page](https://ea.com/games/apex-legends/news/algs-winter-circuit) | (DISPUTED); the original official label was withdrawn by correction C069 |
| Year 1 Championship (row assigned to S09; the June 2021 close of Year 1 is a structural recall in the row) | 2021, no single global event | Five regional championships (NA, South America, APAC North, APAC South, EMEA); no global champion. [Fragster](https://www.fragster.com/every-team-that-has-won-the-algs-championship/) | (corroborated) |
| Year 2 | 2022 | Pro League introduced, all five regions with 40 teams, plus a parallel Challenger Circuit feeding Split 2 ([EA Year 2 announcement](https://ea.com/games/apex-legends/news/algs-year-2-announcement), page text not read). | (official) |
| Year 2 Championship, Raleigh (S13) | 2022-07-10 (end of a 7-10 July range), PNC Arena | First single international LAN title. [TalkEsport](https://www.talkesport.com/wiki/apex-legends/algs-championship/2022/) | (corroborated) for the DarkZero win row; (3rd-party) for the format row ("unified LAN" claim unchecked); the independent check confirmed the placings but did not find the pool or team count |
| Year 3 Split 1 Playoffs | London, 2-5 Feb 2023 per the independent check | TSM won (headline-based). | (inference); the independent check confirmed the winner (a Dotesports result headline) |
| Year 3 Split 2 Playoffs | 2023 | DarkZero won its "second international LAN" (headline-based). | (inference); the independent check recorded the winner as confirmed, but its note says the URL it cites is the recorded source itself, so it is not independent |
| Year 3 Championship, Birmingham UK (S18) | 2023-09-10 (final day inferred from a 2023-09-11 article) | TSM won. A correction row records that the Year 3 Championship was held in Birmingham, not Sapporo, as an earlier placeholder row said. [esports.gg](https://esports.gg/news/apex-legends/tsm-crowned-winners-of-algs-year-3-champs) | (corroborated); location correction is (DISPUTED) in its own row but independently confirmed |
| Year 4 Split 1 Playoffs | 2024; the independent check gives Los Angeles, 2-5 May 2024 | REJECT WINNITY (APAC North) won. [GGRecon](https://www.ggrecon.com/articles/reject-winnity-win-apex-legends-year-4-algs-split-1-playoffs/) | (corroborated) in one row; (DISPUTED) in another because one outlet snippet named a different first-place team |
| Year 4 Split 2 Playoffs, Mannheim (S22) | 29 Aug to 1 Sep 2024 per the independent check | Spacestation Gaming won, closing match point in game ten. [esports.gg](https://esports.gg/news/apex-legends/spacestation-gaming-take-algs-split-2-playoff-title) | (corroborated) in one row (venue flagged unconfirmed there); (3rd-party) in the Mannheim row, which the independent check confirmed |
| Year 4 Championship, Sapporo (S23) | 2025-01-29 to 2025-02-02, Daiwa House PREMIST DOME | GoNext Esports won. [Sportskeeda](https://sportskeeda.com/esports/news-gonext-esports-win-algs-year-4-championship-2025) | (corroborated) |
| Year 5 (announced) | Feb 2025 | New LAN structure, expanded map pool, legend bans, adjusted points system, regional format and prize distribution; ALGS Open as first LAN with a double-elimination bracket and US$1m pool. [Esports Insider](https://esportsinsider.com/2025/02/apex-legends-global-series-algs-year-5) | (3rd-party) |
| Year 5 Midseason Playoffs at Esports World Cup 2025 (S25) | July 2025 (month is an estimate) | VK Gaming won a match-point finale over Wolves Esports in a winner-takes-all ninth match. [EWC](https://esportsworldcup.com/en/news/algs-midseason-playoffs-at-ewc25-vk-gaming-champions) | (corroborated) |
| Year 5 Championship, Sapporo (S27) | 15-18 Jan 2026 | Oblivion won (section 8.5). Outlets differ on the event name ("Year 5 Championship" vs "2026 ALGS Championship"). | (corroborated) |
| Year 6 (announced) | 2026-02-28 start with Online Open | Total pool US$7M (EA added US$1M); legend bans extended to the Challenger Circuit; POI draft unchanged; one roster transfer window per Pro League split. [esports.gg](https://esports.gg/news/apex-legends/algs-year-6-roadmap/) | (corroborated) |
| Year 6 Split 1 Playoffs at EWC 2026, Paris (S29) | July 2026 (press release 2026-07-11) | UNLIMIT (APAC North) won a 10-game match-point Grand Final; US$2,000,000 pool. [EWC](https://esportsworldcup.com/en/press-releases/unlimit-stage-last-minute-comeback) | (corroborated) |
| Year 6 Split 2 Playoffs, Las Vegas (S30) | 29 Oct to 1 Nov 2026 | Team Liquid won (section 8.5). [Insider Gaming](https://insider-gaming.com/team-liquid-win-algs-split-2-playoffs-final/) | (corroborated) |
| Year 6 Championship (not yet played at the as-of date) | Scheduled 28-31 Jan 2027, Sapporo, 40 teams, US$2,000,000 | Announced schedule only; excluded from history. [The Loadout](https://theloadout.com/algs-2027-championship) | (3rd-party) |

Dates of Year 1 and Year 2 events other than those above, and winners of the Preseason Invitational and every other 2020-2022 event, are unavailable: the row for "winners, all events 2020-2022" is a placeholder with no value. Three early rows name the NA, EMEA and South America Year 1 regional winners without an event; they were stored as DISPUTED because the event was unspecified, and are superseded by the Year 1 Championship rows in 8.5.

## 8.3 Formats, rules and scoring

| Item | What the rows say | Evidence |
|---|---|---|
| Year 1 format | Online regional format; no single global champion. | (3rd-party) for the online regional wording (attribution uncertain, not checked); (corroborated) for five regional championships and no global champion |
| Match point (playoffs and finals) | A team must reach 50 points and then win a game; the champion is only crowned after that. A winner can therefore finish with fewer total points than the runner-up. [SI explainer](https://www.si.com/esports/apex-legends/apex-legends-global-series-match-point-explained) | (3rd-party) |
| Placement points, Year 2 era | One source gives 12 for 1st and 9 for 2nd, plus 1 per kill. The independent check could confirm only the kill point; another site lists 20/15/12 without naming a season. Official rulebook PDFs exist but their text was not retrieved. | (DISPUTED); independent check unverifiable |
| Scoring criticism | A pro criticised the system: 17th place with 9 kills scores the same as 2nd with 0 kills. Date not retrieved. | (3rd-party) |
| Legend bans (Year 5) | Rolling ban: after each game the legend picked by the most teams is removed for the rest of the series; if a whole class would be banned, the longest-banned legend is reinstated; applies to Pro League, PLQ, LCQ and all LAN events. Tie-break details are region-specific and unconfirmed. [Ginx](https://www.ginx.tv/en/apex-legends/algs-how-does-the-legend-ban-system-work) | (corroborated) |
| Legend bans (Year 6) | Extended to the Challenger Circuit. | (corroborated) |
| Year 5 Championship group stage | 15-16 Jan 2026: four groups of ten teams, round-robin, each group playing three six-match series (18 games); 40 teams. | (3rd-party) |
| Year 5 Championship map pool | Olympus replaced Broken Moon, announced about 2025-11-23; one coach reportedly said an in-server vote saw 80% or more of players against the map without more polish (anecdotal). [Esports Insider](https://esportsinsider.com/2025/11/algs-championship-map-pool-change) | (corroborated); independent check confirmed the swap |
| Year 6 Split 1 Playoffs | Restructured Group Stage: full round-robin replacing Pool Play. No official ALGS page was retrieved. [TechTimes](https://www.techtimes.com/articles/319830/20260707/apex-legends-algs-split-1-playoffs-live-paris-2m-new-format-vk-gaming-defends.htm) | (3rd-party); independent check confirmed |
| Hardware rule | ALGS banned a pro's ZD Ultimate controller hours before the Year 5 Championship, citing its wireless capabilities (about 2026-01-14). Not a balance item. | (corroborated) |
| Patch and hotfix policy for ALGS events | No source describing patch-lock or competitive hotfix policy was retrieved; the balance-patch-response row is unavailable. | unavailable |
| Format, scoring and map-rotation changes 2020-2022, and 2023-2026 map pools in general | Placeholders with no value (search budget exhausted). Only the Year 5 Championship Olympus swap above is held. Two rows give World's Edge and Storm Point for Day 2 of the Mannheim playoffs with identical text; the correction layer judged this a probable copy-paste error and neither map is verified, so neither is used here. | unavailable; (DISPUTED) |

## 8.4 Prize pools

| Event | Figure | Notes | Evidence |
|---|---|---|---|
| Year 1 Winter Circuit | US$750,000 | Independent check confirmed. | (DISPUTED) (start-date conflict, see 8.2) |
| Year 1 Championship | Initially planned US$1,000,000; final US$2,580,590 after crowdfunding | The EA page figure of US$1,000,000 is the base pool, so quoting it as the Championship pool is misleading (correction C067). TalkEsport lists about US$2.58M and 60 teams; 60 teams was not verified. [TalkEsport](https://www.talkesport.com/wiki/apex-legends/algs-championship/2021/) | 1,000,000 row (DISPUTED); 2,580,590 row (3rd-party), independently confirmed |
| Year 2 Championship (Raleigh) | US$2,000,000, 40 teams | The independent check found the placings but not the pool or team count. | (3rd-party) |
| Year 3 Championship (Birmingham) | First place US$600,000; 2nd US$320,000; 3rd US$210,000 (search-summary figures) | Prize figures not independently checked (the independent checks covered placings). These first-to-third amounts are identical to the Year 4 amounts below; each comes from separate rows. | (3rd-party) |
| Year 4 Championship (Sapporo) | First US$600,000; 2nd US$320,000; 3rd US$210,000 per a Dexerto prize table | [Dexerto](https://dexerto.com/apex-legends/how-to-watch-algs-championship-year-4-stream-schedule-and-results-3039736) | (3rd-party) |
| Year 5 ALGS Open | US$1m (first LAN with double-elimination bracket) | | (3rd-party) |
| Year 6 (all events) | US$7M total; EA added US$1M | | (corroborated) |
| Year 6 Split 1 Playoffs (Paris) | US$2,000,000 | | (corroborated) |
| Year 6 Split 2 Playoffs (Las Vegas) | US$600k first prize; US$2M pool | The US$600k is in the Team Liquid winner row; the US$2M pool appears only in a row note. | US$600k (corroborated, winner row); US$2M pool (note in a (calculated) points row) |
| Year 6 Championship (scheduled) | US$2,000,000 | Future-dated. | (3rd-party) |

The Year 5 Championship prize pool is not held as a value; the only trace is an outlet URL slug naming "$2 million" (not used as a figure). Pools across events are not comparable: some are announced pools, one is a final pool after crowdfunding, and scope (single event vs year total) differs.

## 8.5 Champions and placements

### 8.5.1 Year 1 regional champions (2021 Championship)

| Region | Champion | Evidence |
|---|---|---|
| North America | Kungarna | (corroborated) |
| EMEA | SCARZ | (corroborated); independently confirmed |
| South America | Paradox Esports | (corroborated) |
| APAC North (Korea) | FENNEL | (corroborated); independently confirmed |
| APAC South | Wolfpack Arctic | (3rd-party); the region assignment for this team and its order in the source list is an inference |

### 8.5.2 Global LAN and playoff champions

| Event | 1st | 2nd | 3rd and below | Notes | Evidence |
|---|---|---|---|---|---|
| Year 2 Championship, 2022 | DarkZero Esports | FURIA | 100 Thieves 3rd, Fnatic 4th | FURIA posted the highest single-series points (85) yet finished 2nd under the match point rule. | 1st and 3rd-4th (corroborated); 2nd (3rd-party) |
| Year 3 Championship, 2023 | TSM | OpTic Gaming | BLVKHVND 3rd, The Dojo 4th, LG Chivas 5th, FaZe Clan 6th, Dreamfire 7th | Points per TalkEsport via search summary: OpTic 89, TSM 83, BLVKHVND 68, The Dojo 65, LG Chivas 65, FaZe 59, Dreamfire 55. The winner having fewer points than the runner-up is consistent with match point, and sources disagreed on the OpTic/TSM totals in the independent check. TSM came back after trailing early (LG Chivas won match 5, then TSM won three straight). [TalkEsport](https://www.talkesport.com/wiki/apex-legends/algs-championship/2023/) | placements 1-3 (corroborated); 4-7 (3rd-party); points (estimate); FaZe and Dreamfire only partially confirmed |
| Year 4 Split 1 Playoffs, 2024 | REJECT WINNITY | DarkZero (3rd-party) | | Independent check: 86 points, US$300k (the note does not say what the US$300k refers to), Los Angeles. | (corroborated) / (DISPUTED) in the second row |
| Year 4 Split 2 Playoffs, 2024 | Spacestation Gaming | (not recorded; a note says the win came ahead of Gaimin Gladiators and Alliance) | | Match point closed in game ten. | (corroborated) |
| Year 4 Championship, 2025 | GoNext Esports | Alliance | Team Falcons 3rd | Points in the stored rows: GoNext 68, Alliance 95, Falcons 75, which are Finals totals under match point (the independent check confirmed the GoNext and Falcons totals, noting the DISPUTED label looks unwarranted; the Alliance 95 row had no check of its own). Alliance led the group stage (162 points; single source, the independent check found only the recorded source). GoNext were ranked 29th in ALGS Global Rankings before the event (an underdog). | placements (corroborated for 1st, 3rd-party for 2nd-3rd); points (DISPUTED) |
| Year 5 Midseason Playoffs at EWC 2025 | VK Gaming | Wolves Esports | | Winner-takes-all ninth match. | (corroborated) |
| Year 5 Championship, 2026 | Oblivion | Team Falcons | ENTER FORCE.36 3rd | 86 points per several outlets but sources were noted to disagree on the final score, so the total is treated as unconfirmed; decided over nine matches on match point. Roster: Blinkzr (Miguel Quiles), Monsoon (Bowen Fuller), FunFPS (Brandon Groombridge) (corroborated, independently confirmed). Oblivion were an unsigned team that came through the Americas Last Chance Qualifier and are reported as the first LCQ team to win an ALGS trophy (corroborated, independently confirmed). Blinkzr was named tournament MVP (3rd-party). Match 9 was on Storm Point and won by Oblivion (partially confirmed, against the same article as the recorded source, so not independent); a Rampart ban in that match was not verified. [Dot Esports](https://dotesports.com/apex-legends/news/algs-2025-champs-year-5-results-winners-oblivion) | 1st (corroborated); 2nd, 3rd, MVP (3rd-party); points (3rd-party/DISPUTED) |
| Year 6 Split 1 Playoffs, Paris, 2026 | UNLIMIT | | Zeta Division 6th (ambiguous: may refer to an intermediate standing) | 10-game match-point Grand Final; UNLIMIT were not match-point eligible after six games and then won three of the last four. | 1st (corroborated); 6th (3rd-party) |
| Year 6 Split 2 Playoffs, Las Vegas, 2026 | Team Liquid | Team Vision (80 points; 2nd inferred) | Forged Wolves (76 points; 3rd inferred) | Liquid 91 points (calculated: Vision 80 + 11 margin, and Forged Wolves 76 + 15 margin, both give 91); nine-game final clinched on Storm Point; Sikezz MVP; first Liquid ALGS LAN title; last Year 6 event awarding Championship Points. Venue named as Orleans Arena. | 1st (corroborated); points (3rd-party/calculated) |

Ordering of Vision and Forged Wolves as 2nd and 3rd is read from the point totals; the placement rows only record the winner and the two totals. Three headline-only items are held but not relied on: a 2022 playoffs win by Reignite (a May 2022 headline; the row cannot say whether it was the Year 2 Split 1 or Split 2 playoffs; inference, and the independent check could not confirm it), TSM at Year 3 Split 1 and DarkZero at Year 3 Split 2 (inference rows that the independent check marked as confirmed; for the DarkZero row its note cites the recorded source itself). Placement and win totals per organisation across events were not computed because the winners of most Year 1 and Year 2 events are unavailable.

## 8.6 Legend and weapon presence in ALGS, where retrieved

### 8.6.1 Team compositions (`legend_compositions`)

Presence is the share of teams (or team-games, stage not always stated) using a three-legend composition. The figures below come from different outlets, stages and regions and are not comparable between rows.

| Event | Composition | Presence | Notes | Evidence |
|---|---|---:|---|---|
| Year 2 Championship (Raleigh 2022) | Caustic + Gibraltar + Valkyrie | 46.89% | Single source; stage not stated (probably group stage). [AFK Gaming](https://afkgaming.com/esports/news/one-team-comp-was-the-key-to-success-at-algs-2022-with-over-46-pick-rate) | (3rd-party) |
| Year 2 Championship | Gibraltar + Seer + Valkyrie | 13.85% | Runner-up composition by presence. | (3rd-party) |
| Year 2 playoffs, NA only | Caustic + Gibraltar + Valkyrie | about 30% | Regional, rounded; not comparable with the global figure. | (estimate) |
| ALGS Championship, 2023 era (event year inferred) | Bangalore + Catalyst + Horizon | 40.97% | After group matches; year inferred from an "ALGS Championship 2023" article. | (3rd-party) |
| Year 3 Championship (Birmingham 2023) | Bangalore + Catalyst + Horizon | 42.06% (Dexerto); 43.24% (Charlie Intel) | Two outlets in these rows, about 42% in a third (DOT Esports, per row notes); differences likely reflect stage and timing. One search summary instead lists TSM's players as Catalyst, Horizon and Fuse, so whether the winners used this composition is not resolved. | (DISPUTED) |
| Year 3 Championship | second most common composition (legends not retrieved) | 8.82% | | (3rd-party) |
| Year 4 Split 1 Playoffs | Bangalore + Bloodhound + Caustic | 52.87% | Most-picked composition; URL attribution among retrieved pieces is best match. | (3rd-party) |

No composition presence table was retrieved for the Year 4 Championship (only per-legend figures, with Gibraltar at 99.5% and Valkyrie at 7.83% flagged DISPUTED and unreconciled, and Rampart at 67.33% (3rd-party)), the Year 5 Championship (a Bangalore + Rampart + Valkyrie trio appeared on a Falcons finals page but its rate was not retrieved), or any 2026 event. All of these rows are unavailable. Per-legend ALGS pick rates sit in `legend_pick_rates` and are treated, with their denominators and tracker caveats, in Chapter 4.

### 8.6.2 Counts at the Year 5 Championship (Sapporo, Day 1 group stage, four sets)

| Legend | Count | Metric | Evidence |
|---|---:|---|---|
| Caustic | 3 | Banned in three of four sets (the most-banned legend on Day 1) | (3rd-party) |
| Horizon | 2 | Picks over the four sets | (estimate) |
| Ash | 4 | Picks; mapping to Ash is read from sentence order in a summary | (estimate); not checked |
| Pathfinder | 7 | Picks; same ambiguity | (estimate); not checked |

These are counts in a small sample (counts of selections, not percentages). The source wording is also internally inconsistent: Horizon's 2 is lower than the counts for Ash and Pathfinder, who are described as the least picked. Full-event ban counts and the legend pick table were not retrieved (rows unavailable). A pre- or early-event commentary row names Caustic, Wattson and Rampart as emerging key picks and Valkyrie as a likely ban alongside Alter (qualitative, 3rd-party). A finals write-up shows Rampart banned in matches 5 and 9, with Caustic banned more than once and reinstated in match 7 by the class safeguard (from a search summary; the match-9 Rampart ban was not verified).

### 8.6.3 Pick counts in Pro League tiebreak logs (denominator not stated)

| Event | Legend | Picks so far in split | Evidence |
|---|---|---:|---|
| Year 6 Split 1 Pro League, NA, Day 3 | Newcastle | 39 | (3rd-party) |
| Year 6 Split 1 Pro League, NA, Day 3 | Valkyrie | 35 | (3rd-party) |
| Year 5 Split 2 Pro League, APAC South Finals (S26) | Gibraltar | 28 | (3rd-party) |
| Year 5 Split 2 Pro League, APAC South Finals | Rampart | 21 | (3rd-party) |

These come from a tracker's tiebreak text, are counts rather than rates, and cover different regions and splits.

### 8.6.4 Weapon kills (ALGS Year 4 and Year 5 Championships)

Kills are not pick rates and are not normalised for weapon availability, loot, rounds or ammo class.

| Event | Weapon | Kills | Evidence |
|---|---|---:|---|
| Year 5 Championship (to 2026-01-18) | R-99 | 1,007 | (3rd-party), EA figures relayed by [Esports Insider](https://esportsinsider.com/2026/01/algs-most-popular-weapons-year-5-championship) |
| | G7 Scout | 494 | (3rd-party) |
| | Triple Take | 266 | (3rd-party); re-checked against the same article only, which lists it 4th (not an independent confirmation) |
| | RE-45 | 231 | (3rd-party) |
| | Volt | 190 | (3rd-party) |
| | Frag grenade | 142 | (3rd-party) |
| | Bocek compound bow | 132 | (3rd-party), same-article re-check |
| | Mozambique | 85 | (3rd-party), same-article re-check |
| | C.A.R. SMG | 74 | (3rd-party) |
| Year 5 Championship, Day 1 only (2026-01-15) | R-99 | 378 | (3rd-party); a day-1 meta report leader |
| Year 4 Championship (first three days, early Feb 2025) | Mastiff | 637 (with 216,335 damage) | (3rd-party); the independent check could not find the 637 figure. Described as the most-used shotgun; the row also says it was nerfed in a Season 23 mid-season patch shortly before the event, but the independent check found no support for that and the patch is not identified. [Sportskeeda](https://www.sportskeeda.com/esports/mastiff-spearheads-algs-year-4-weapon-meta-use) |

The stored rank numbers for the Year 5 list are internally inconsistent (the sixth-place weapon was not captured, and the same-article re-check reads Triple Take as 4th rather than 3rd), so the table gives counts without ranks. These are one or two events; no kill-share, pick-rate or usage data for pubs or ranked was retrieved (`weapon_usage` holds 9 rows, all unavailable).

## 8.7 Why ALGS presence is not pub strength

- **Different populations.** ALGS rows describe elite teams (40 where a count is held) in tournament formats; the adversarial review (M13) lists fixed squads, a POI draft, pre-agreed compositions and different scoring and map pools as further differences, and the rows record legend bans from Year 5. Per-legend presence is team-level with three legends per team, so shares sum to about 300% (adversarial review M05), whereas a per-player pick share sums to 100%.
- **Bans change the denominator.** From Year 5 the most-picked legend is removed each game, so a high ban count would signal pick pressure inside the ruleset, not a ranking of strength (inference).
- **Different metrics.** Compositions here are shares of teams; the weapon figures are kill counts; the tiebreak figures are pick counts. None can be set beside a tracker pick rate.
- **Small and unequal samples.** Counts come from four group-stage sets, single match sets or "so far in the split".
- **No pre/post analysis.** The database holds zero eligible pre/post pairs, so no ALGS shift can be tied to a balance patch. The one dated link in the rows is a reported (unverified) Mastiff nerf before the Year 4 Championship, and the same row records that Mastiff remained the most-used shotgun; this is an observation of timing, not of effect.

## 8.8 ALGS gaps stated plainly

| Gap | Status |
|---|---|
| Winners of every Year 1 and Year 2 event other than the Year 1 regional champions and the Year 2 Championship | unavailable |
| Format, scoring, map rotation and patch rules, 2020-2022 | unavailable |
| Legend presence 2020-2022 beyond three Year 2 composition figures | unavailable |
| ALGS Year 5 regular splits and playoffs other than the Midseason Playoffs and Championship, and Year 6 splits other than the two playoffs and the announced championship (only the tiebreak pick counts in 8.6 are held for Pro League stages) | unavailable |
| Pick and ban tables for the Year 5 Championship (beyond the Day 1 counts and the five-Legend Global Finals presence set in `legend_pick_rates`, whose event identity is inferred from the page label), Year 6 Split 1 (Paris) and Split 2 (Las Vegas) | unavailable |
| Composition tables for the Year 4 and Year 5 Championships and all 2026 events | unavailable |
| Competitive balance-patch response and hotfix policy | unavailable |
| Official scoreboards, official ALGS results pages, Liquipedia event pages | not retrieved |
| Pubs or ranked composition presence for comparison with ALGS | none retrieved (the pubs/ranked comparison row is unavailable; the row note says public trackers do not track casual-play compositions) |

## 8.9 Player population: what is measured and in what scope

Metrics are never combined. Each is a different quantity.

| Metric | Scope | Observations | What it is |
|---|---|---:|---|
| `steam_peak_ccu` | Steam app 1172470 only | 30 numeric (8 more rows unavailable or qualitative) | Peak concurrent Steam players; window varies (single day, launch week, calendar month, "record at the time") |
| `steam_avg_ccu` | Steam only | 10 | Average concurrent Steam players, mostly monthly or 30-day windows |
| `steam_peak_ccu_change_vs_feb_2024_pct`, `steam_player_decline_pct`, `steam_daily_trough_ccu`, `steam_launch_peak_rank_text` | Steam only | 5 | Derived or media-reported decline figures and qualitative text |
| `reported_players` | All platforms, cumulative unique accounts | 5 numeric | Life-to-date counts of players who launched the game, not active players |
| `concurrent_all_platforms` | All platforms | 1 numeric (launch weekend) | A floor for one weekend in 2019 |
| `weekly_average_players` | All platforms | 1 | Season 8 average |
| `mau` | All platforms | 2 numeric, both third-party estimates | 2026 range; no EA figure exists in the data |
| EA statements (`ea_reported_apex_*`) | All platforms, qualitative | 6 | MAU trend, net-bookings and performance statements (financial, not counts) |
| Mobile (`mobile_*`) | Apex Legends Mobile, a separate game, EA-published | 6 numeric or dated | Installs, revenue and service end date; NOT part of the PC/console population |
| `cheaters_banned` | Cumulative account bans | 2 | Enforcement counts; not a population |
| `context_event` | Not a metric | 4 | Dated company or esports events |

Steam excludes PlayStation, Xbox, Switch, mobile, and PC players on the EA app or Origin. The row for the all-time peak says so explicitly. One row records that no Steam series exists for 2019 because the game was not on Steam then, so there is no pre-Nov-2020 Steam CCU. The Steam launch date itself is held only as an observation window starting 2020-11-04, which an independent check supported. No all-platform concurrency figure after 2019 and no EA-published MAU was found in any retrieved source; the only all-platform MAU figure is the unattributed third-party 2026 range. Console platforms were not retrievable.

## 8.10 Steam peak concurrent players, observation by observation

All 30 value-bearing `steam_peak_ccu` rows are covered (27 distinct readings after merging three readings that are held in two rows each; they include two lower-confidence values, 198,235 and 465,266, which appear in the notes column rather than as table rows). Windows are mixed (a single day, a launch week, a calendar month), so the series is not a like-for-like time series, and the dataset is record-biased: many peaks were reported because they were records or round milestones.

| Observation window | Peak (Steam) | Evidence | Note |
|---|---:|---|---|
| 2020-11-04 to 11-07 | 100,000 | (estimate) | Rounded "gained 100,000 in one day" headline, a few days after Steam launch ([FPS Review](https://www.thefpsreview.com/2020/11/07/apex-legends-gains-100000-concurrent-players-on-steam-in-one-day/)). |
| Nov 2020 (launch month) | 117,193 | (corroborated), independently confirmed | Launch-month peak; average about 75,000 (section 8.11). |
| 2021-02-27 (S08) | 196,799 | (DISPUTED) | Record at the time. A PC Gamer headline gives 198,235 with no date (3rd-party); they may be the same record read at different times (inference). |
| 2021-05-04 to 05-06 (S09 launch) | 241,882 (launch day); 277,417; about 291,000; 313,839; 330,879 (05-06) | (DISPUTED), all five | Five different outlet snapshots, rolling records at different times; they cannot be reconciled without the tracker history. 330,879 is the highest S09 reading ([Dexerto](https://dexerto.com/apex-legends/apex-legends-just-hit-a-new-player-count-record-on-steam-with-season-9-launch-1568012)). |
| Feb 2022 | 393,116 | (3rd-party), partially confirmed | "Record before Season 13"; day and season assignment imprecise (S12 began 2022-02-08), another source gives 392,998. |
| 2022-05-10 to 05-11 (S13) | over 412,000 | (estimate), partially confirmed | Lower bound; the independent check reads the actual figure as 412,556 and the date as 11 or 12 May depending on outlet. |
| 2022-08-09 to 08-11 (S14) | 511,676 | (corroborated) | All-time record at the time; the independent check gives the peak date as 2022-08-10 and a tracker variant of 510,286 ([Game World Observer](https://gameworldobserver.com/2022/08/11/apex-legends-breaks-its-steam-record-511k-peak-concurrent-players)). |
| 2023-02-15 (S16 launch week) | 610,433 | (3rd-party) | Intermediate record, about 06:00 PT; superseded three days later. |
| 2023-02-18 (S16) | 624,473 | (corroborated), independently confirmed | All-time Steam peak per SteamDB and tracker.gg ([SteamDB](https://steamdb.info/app/1172470/charts)); the search summary was a snapshot of 2025-08-07, so later changes were not checked. |
| Feb 2024 (monthly) | 469,000 | (estimate), unverifiable | Rounded. A tracker.gg "previous peak" of 465,266 (3rd-party, date ambiguous: 2 Mar or 3 Feb 2024) is about 0.8% lower and treated as low-confidence. |
| June 2024 (monthly) | 326,928 | (corroborated), independently confirmed | Steam Charts monthly peak ([GameRiv](https://gameriv.com/apex-legends-hits-325502-concurrent-players-on-steam-highest-peak-since-june-2024/)). |
| 2024-08-07 onward (S22 launch) | at least 300,000 | (estimate) | A threshold implied by a later article, not a measurement. |
| Sept 2024 | 260,564 | (3rd-party) | Window (daily or monthly) not retrieved; "lowest since Feb 2021". |
| Dec 2024 (monthly) | 174,000 | (estimate), confirmed | Rounded; the re-check only re-surfaced the same Dexerto source, so it is not independent corroboration. |
| Mar 2026 (monthly) | 287,202 | (DISPUTED) | Source page not identified. |
| S28 period, undated | 301,520 (24-hour peak) | (DISPUTED) | Exact day not retrieved; not located by the independent check. |
| 2026-04-11 | at least 300,000 | (estimate) | Reported as the first 300,000 day in 20 months, since S22 launch; another outlet implies a similar level the day after S29 launched, and a third calls 325,502 the highest since June 2024, which does not match a 20-month gap. |
| May 2026 (monthly) | 324,964 | (DISPUTED) | Steam Charts; 538 lower than the daily reading below, likely tracker sampling. |
| 2026-05-09 (S29) | 325,502 | (corroborated) | Highest reading since June 2024. |
| Nov 2026 (monthly, S31 launch month) | 263,888 | (3rd-party) | Steam Charts, pulled 2026-12-14; single source. |
| Undated | over 500,000 | (estimate) | A "one of eight games over half a million" headline; a lower bound that probably refers to the Feb 2023 run (unconfirmed). |

**Observation-to-observation reading.** The documented Steam peaks rise from 117,193 (Nov 2020) through the Season 8 and Season 9 readings, 393,116 (Feb 2022), 511,676 (Aug 2022) and 624,473 (18 Feb 2023). Later observations are lower: 469,000 (Feb 2024), 326,928 (June 2024), 260,564 (Sept 2024) and 174,000 (Dec 2024). The next retrieved readings are from 2026: 287,202 (March), at least 300,000 (11 April), 325,502 (9 May) and 263,888 (November). There are no retrieved peaks for the 2025 months (the Season 25 launch is called a "spike" in one headline, with no figure), and no daily peak for the Season 30 or Season 31 launch windows (only the Nov 2026 monthly peak and the 2026 values above). Calculated change from the rounded Feb 2024 monthly peak (469,000) to the Dec 2024 monthly peak (174,000) is -62.9% (calculated; rounded inputs; the arithmetic and the 174,000 were confirmed, the 469,000 baseline was unverifiable). Media headlines give "about 70%" (Steam players down during 2024, windows unspecified) and "75%" (baseline and window unknown; possibly the Feb 2023 peak, which is an inference); neither has a retrievable baseline, and neither is combined with the calculated figure. An April 2026 article headline reports a roughly 20-month Steam high; the headline row holds no value (the at-least-300,000 threshold above comes from the same PCGamesN article).

Several reported peaks fall in season-launch windows (for example S09, S14, S16, S22 and S29) and in record-seeking coverage; the database holds no measurement that separates the effect of a launch, free-hero giveaway, event, mode or balance change from the others, and no cause is claimed. The Steam values are a PC subset and say nothing about total players.

![Player population observations from the project figure F14: isolated dated observations by metric and scope, no connecting lines, Steam CCU and EA-reported counts never combined.](../figures/F14_player_population.png)

## 8.11 Steam average concurrent players

| Window | Average (Steam) | Evidence | Note |
|---|---:|---|---|
| Nov 2020 (launch month) | about 75,000 | (estimate), independently confirmed | Rounded. |
| Feb 2024 | 185,000 | (estimate), unverifiable | Rounded; the S19 label on the row is wrong (S20 began 2024-02-13). |
| May to June 2024 (30-day) | 138,926 | (3rd-party), confirmed (only the recorded GGRecon article was found) | "Lowest since Dec 2021" per GGRecon; a Steam Charts variant gives 144,105. |
| Sept 2024 | about 120,000 | (estimate) | "A little above 120k"; "lowest since Feb 2021". |
| Oct to Dec 2024 (30-day, date uncertain) | just over 110,000 | (estimate), partially confirmed | Window is a guess; the independent check says a ~110,000 30-day average predates Q4 2024. |
| Dec 2024 | 74,000 | (estimate) | Rounded. |
| Undated trough | below 40,000 | (estimate) | Metric `steam_daily_trough_ccu`, not an average: a daily "troughs below 40k" upper bound from an undated article (likely early 2025, not verified). |
| Oct 2025 | about 73,654 | (estimate) | Approximate trough, source page unidentified. |
| May 2026 | 128,964 | (3rd-party), unverifiable | The independent check found no source; another page shows about 104,000 undated. |
| Oct 2026 | 97,169 | (calculated) | Back-calculated from the Nov figure and a "+6.98%" statement; about plus or minus 10 players from rounding. |
| Nov 2026 (S31 launch month) | 103,951 | (3rd-party) | Steam Charts via timesaver.gg; the same page reports a +30.95% monthly jump in average CCU in Season 30 (a statement in a row note, not a standalone observation). [timesaver.gg](https://timesaver.gg/blog/apex-legends-player-count) |

Observations are separated by months to years with different windows; no trend line or total is computed from them.

## 8.12 EA-reported and cross-platform figures

| Date or window | Figure | Scope | Evidence |
|---|---|---|---|
| 2019-02-09 to 02-10 | well over 2,000,000 concurrent (a floor) | All platforms, first weekend | (corroborated) ([ComicBook](https://comicbook.com/2019/02/12/apex-legends-hits-over-25-million-players-in-first-week)) |
| 2019-02-04 to 02-11 | more than 25,000,000 players | Unique accounts, first week | (corroborated), confirmed ([Engadget](https://www.engadget.com/2019-02-11-apex-legends-25-million-players.html)) |
| 2019-02-04 to 03-04 | 50,000,000 players | Anyone who launched the free game at least once | (corroborated) ([TechSpot](https://www.techspot.com/news/79023-apex-legends-surpasses-50-million-players-first-month.html)) |
| Date not retrieved | "70 million players" | Life-to-date; a PC Gamer headline only (date unverified) | (3rd-party) |
| FY21 (to 2021-03-31) | more than 100,000,000 players life-to-date on console/PC | All platforms | (official); the re-check used the same release, so it is not independent ([EA Q4 FY21](https://www.ea.com/news/electronic-arts-reports-q4-fy21-financial-results)) |
| April 2021 | 100,000,000 unique players | Cumulative, month-level date | (corroborated) |
| Season 8 (2021-02-09 to 03-31) | more than 12,000,000 weekly average players | All platforms, a floor | (estimate) (the independent check says the figure is in the same official release) |
| Quarter to 2021-12-31 | Apex monthly active players up more than 30% year over year (no absolute number) | All platforms | (official) |
| 2026 (to 2026-12-14) | 20,000,000 to 22,000,000 monthly players | All platforms, third-party range; source and method undisclosed | (estimate), low confidence; not an EA figure |

Cumulative unique accounts (25M, 50M, 100M) are life-to-date counts at different horizons; they are not active players and not comparable with Steam concurrency or with each other as a growth rate. EA does not publish an absolute Apex MAU or DAU in any retrieved release, and no absolute official player count after the April 2021 100M milestone was found. The EA statements below are qualitative:

| Window | Statement | Evidence |
|---|---|---|
| Q1 FY25 call (2024-07-30) | CFO acknowledged a year-on-year decline for Apex; not quantified | (3rd-party) |
| Q1 FY26 (to 2025-06-30) | Apex among areas performing better than expected; early momentum continues; no figures | (official); re-check used the same release |
| Q3 FY26 (to 2025-12-31) | Apex net bookings up double digits year over year; no dollar figure (financial, not a player count) | (official) |
| Q4 FY26 (to 2026-03-31) | Apex's strongest net-bookings quarter of FY26; full-year Apex bookings up double digits (financial) | (official) |
| FY22 guidance | Management expected Apex net bookings to approach US$1 billion; guidance, not an outturn | (3rd-party) |

## 8.13 Apex Legends Mobile (separate ecosystem)

Mobile was a separate title (Respawn with Tencent studios, EA-published) and is not part of the PC/console population.

| Metric | Value | Evidence |
|---|---|---|
| Service end | 2023-05-01; shutdown announced Feb 2023 (the independent check says the decision was announced 2023-01-31) ([Engadget](https://www.engadget.com/ea-apex-legends-mobile-battlefield-mobile-shutting-down-172943226.html?src=rss)) | (corroborated), confirmed |
| Launch-month installs (about 2022-05-17 to 06-16) | 15,400,000 installs | (3rd-party), unverifiable |
| Lifetime installs | 36,200,000 installs; other accounts give 34.4M and 47M | (DISPUTED); the independent check found 36.2M only in the recorded source. The same 36.2M value appears in the lifetime-revenue row from the same article URL, whose slug refers to earnings, so this installs row looks low-confidence (reading of the slug, an inference) |
| Lifetime revenue | US$36.2M (Mobilegamer.biz, an AppMagic-type estimate); US$40M (AppMagic-based, as of early Feb 2023); another account (outlet not identified) about US$55M | both (DISPUTED) |
| Net revenue, calendar 2022 | about US$29M (Appfigures); reported as the sixth highest-grossing mobile game of 2022 | (3rd-party) |
| Active players, DAU/MAU, concurrency | not retrieved | unavailable |

Installs are not unique or active players, and mobile figures are never added to Steam or EA counts.

## 8.14 Enforcement counts and context events

| Item | Figure or fact | Evidence |
|---|---|---|
| Cumulative cheater-account bans, early May 2019 | 770,000 (PC Gamer headline, dated by the independent check to Engadget 2019-05-03; correction C062 moved the row from 2024 to 2019) | (3rd-party); the original dating was CONTRADICTED, so treat the figure as uncertain |
| Cumulative bans by the 2024-03-19 update (S20) | almost half a million (approximate; start of the count unstated) | (estimate) |
| ALGS Year 3 NA Finals, March 2024 | Postponed after pros' PCs were hijacked mid-match; cause unconfirmed (remote code execution alleged); Respawn said the incident was unrelated to its anti-cheat. The row labels it a Year 3 event, which does not fit the Year 3 Championship date in 8.5, so the year label is unverified; the independent check puts the incident about 17 March. The row notes media blame cheating for the later Steam decline, but no retrieved source establishes causality | (corroborated), partially confirmed |
| 2024-03-15 | Respawn laid off 23 employees, mostly on the Apex team, within an EA restructuring | (corroborated), confirmed |
| April 2024 | About 50 UK-based contract QA workers for Apex reportedly let go | (3rd-party), partially confirmed |
| 2025-04-29 | EA cut about 300-400 staff including about 100 at Respawn; two early-stage projects cancelled; Respawn said Apex remains supported | (corroborated), confirmed |

The cumulative ban counts (not comparable with each other because the 2019 and 2024 figures have different, unstated starting points) are enforcement totals, not player counts. The context events are listed because they sit in the population dataset; none comes with a player-count effect, and no effect is inferred.

## 8.15 Population gaps, stated plainly

| Gap | Status |
|---|---|
| Daily Steam launch-window peaks for Season 25, Season 30 and Season 31, and for Seasons 10-13, 15, 17-20 and 23-27 (per the gap rows; some of these seasons have monthly or record readings in 8.10); December 2026 (month incomplete at the as-of date) | unavailable |
| Steam CCU before Nov 2020 | none exists (not on Steam) |
| Console (PlayStation, Xbox, Switch) concurrency or active players | unavailable; not publicly published |
| All-platform concurrency or MAU/DAU after 2019 (apart from the third-party 2026 range) | unavailable |
| EA-reported players Feb to Apr 2019 beyond the 25M, 50M and 2M figures | one placeholder row unavailable |
| Apex Legends Mobile active-player counts | unavailable |
| Headline-only Steam record rows for Season 14, Season 16 and April 2026 hold no value (values for S14 and S16 come from other rows in 8.10) | unavailable |

## 8.16 What this chapter does not conclude

- It does not state a total player count for any date. Steam values are a subset, cumulative accounts are life-to-date, and the 2026 20M-22M range is an undisclosed third-party estimate.
- It does not say a season, event, mode, legend rework or balance patch raised or lowered concurrent players. The analysis found zero eligible pre/post pairs, and launches bundle many simultaneous changes.
- It does not interpret ALGS winners, compositions or weapon kills as evidence of general strength, and it does not extrapolate from the retrieved ALGS events to other events.
- The unexplained spread among the Season 9 launch readings (241,882 to 330,879) is, per the row notes, probably rolling records read at different times (not reconcilable without tracker history); the data cannot resolve it and it is not a population fact.
- Steam daily peaks, monthly peaks, 30-day averages and rounded media figures are different aggregations, so the "rise" and "fall" in section 8.10 are sequences of dated observations, not a measured curve.
