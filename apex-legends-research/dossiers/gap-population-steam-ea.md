# Dossier: gap-population-steam-ea (Apex Legends player population, Steam + EA statements)
Date of research: 2026-12-18. WebSearch calls used: 12 of 12. Data: `raw/gap-population-steam-ea.json` (36 rows, dataset `player_population`).

## Findings
1. **All-time Steam peak = 624,473 concurrent, 2023-02-18 (Season 16 "Revelry")**, per SteamDB/tracker.gg figures relayed in search summaries and later articles. The task premise of a ~624k peak in "Mar 2019" is wrong: Apex was not on Steam in 2019 (Steam launch Nov 2020, from a PC Gamer item and recall). The 2019 concurrency figures (>2M first weekend) are cross-platform.
2. Steam record progression (third-party, SteamDB-attributed): S9 Legacy (May 2021) about 242k-331k depending on snapshot (DISPUTED rows); S14 Hunted (Aug 2022) about 511,676; S16 (Feb 2023) 610,433 on 15 Feb then 624,473 on 18 Feb.
3. Decline and 2026 recovery: June 2024 monthly peak 326,928; S22 launch (2024-08-07) implied >=300k; then no 300k until 2026-04-11 (PCGamesN, "first in 20 months"); 325,502 on 2026-05-09 (highest since June 2024); monthly avg May 2026 ~128,964, June 2026 ~104,455 (peak 254,117).
4. **Season 31 "Cipher" (started 2026-11-03 per timesaver.gg citing EA patch notes)**: November 2026 Steam monthly average 103,951 (+6.98% vs October, implied October ~97,169), monthly peak 263,888 (Steam Charts, pulled 2026-12-14). Single source. Season 30 reportedly produced a +30.95% monthly average jump (same source).
5. Cross-platform milestones: >25M players in week 1 and well over 2M concurrent first weekend (Feb 2019); 50M in one month (2019-03-04); 100M unique players (April 2021). A "70M" milestone was not found.
6. EA financials: no MAU/DAU/player counts disclosed in retrieved EA releases. Qualitative only: Q3 FY26 Apex net bookings up double digits YoY; Q4 FY26 (to 2026-03-31) Apex had its strongest bookings quarter of the fiscal year, FY26 Apex bookings up double digits. FY26 company net bookings $8.026B.
7. Third-party aggregators estimate 20-22M monthly players across all platforms in 2026 (unattributed, low confidence).

## Quantitative data
Steam CCU (Steam only; keep separate from cross-platform):
| Period | Metric | Value | Source tier / status |
|---|---|---|---|
| 2023-02-18 | all-time peak | 624,473 | SteamDB via summaries, CORROBORATED |
| 2023-02-15 | S16 record (superseded) | 610,433 | PC Gamer, THIRD_PARTY |
| 2022-08 (day after S14) | peak | ~511,676 | PCGamesN/PC Gamer, THIRD_PARTY |
| 2021-05 (S9) | peak | 241,882 / ~291k / 277,417 / 313,839 / 330,879 | DISPUTED (timing) |
| 2024-06 | monthly peak | 326,928 | GameRiv/Steam Charts |
| 2024-08-07 (S22) | peak | >=300k (threshold only) | ESTIMATE |
| 2026-03 | monthly peak | 287,202 (S28) | DISPUTED vs 301,520 24h peak |
| 2026-04-11 | peak | >=300,000 | PCGamesN, ESTIMATE threshold |
| 2026-05-09 | peak | 325,502 (monthly peak 324,964 per Steam Charts) | CORROBORATED / DISPUTED minor |
| 2026-05 | monthly avg | 128,964 | unidentified aggregator |
| 2026-06 | monthly avg / peak | 104,455 / 254,117 | unidentified aggregator |
| 2026-10 | monthly avg (derived) | ~97,169 | CALCULATED |
| 2026-11 (S31) | monthly avg / peak | 103,951 / 263,888 | timesaver.gg, THIRD_PARTY |

Cross-platform: 25M (2019-02-11), >2M concurrent first weekend (2019), 50M (2019-03-04), 100M (2021-04).

## Source references
- https://steamdb.info/app/1172470/charts ; https://tracker.gg/population/steam/1172470
- https://timesaver.gg/blog/apex-legends-player-count (Nov 2026 data)
- https://www.pcgamesn.com/apex-legends/steam-player-count-high-april-2026
- https://gameriv.com/apex-legends-hits-325502-concurrent-players-on-steam-highest-peak-since-june-2024/ ; https://www.gfinityesports.com/article/apex-legends-reaches-over-325k-concurrent-players-on-steam-for-the-first-time-in-2-years
- https://www.pcgamer.com/apex-legends-hits-all-time-player-count-peak-on-pc-following-team-deathmatch-update-free-hero-giveaway ; https://www.pcgamesn.com/apex-legends/season-14-player-count-steam ; https://dexerto.com/apex-legends/apex-legends-just-hit-a-new-player-count-record-on-steam-with-season-9-launch-1568012
- https://www.engadget.com/2019-02-11-apex-legends-25-million-players.html ; https://www.techspot.com/news/79023-apex-legends-surpasses-50-million-players-first-month.html ; https://www.engadget.com/apex-legends-100-million-players-193445914.html
- EA: https://news.ea.com/press-releases/press-releases-details/2026/Electronic-Arts-Reports-Q3-FY26-Results ; https://s204.q4cdn.com/701424631/files/doc_financials/2026/q4/Q4-FY26-Earnings-Release_FINAL.pdf ; https://www.businesswire.com/news/home/20260505787990/en/

## Evidence quality
No source was fetched directly (blocked); all values come from search-result summaries, which are LLM-paraphrased and sometimes hedged. Steam figures are tier 6-9. EA earnings URLs are official but only the summary text was seen. Rows with unidentified aggregator pages carry `source_url: null` and ESTIMATE/THIRD_PARTY status. Season ids for 2024-2026 months are inferred from dates.

## Contradictions
- Task premise "~624k in Mar 2019": false (Feb 2023; no Steam in 2019).
- Season 9 launch peaks range 241,882-330,879 (different snapshots).
- 624,473 (SteamDB daily, 2023-02-18) vs PC Gamer 610,433 (2023-02-15): superseded record, not a true conflict.
- May 2026: 325,502 (SteamDB-style) vs 324,964 (Steam Charts monthly).
- March 2026 S28: 287,202 monthly peak vs 301,520 24h peak; and the 2026-04-11 "first 300k in 20 months" claim sits awkwardly with the 301,520 S28 reading and Gfinity's ">300k the day after S29 launch".
- 465,266 on "3/2/2024" (one tracker snippet) looks inconsistent with other 2024 values; low confidence.
- 100M announcement coverage disagrees on revenue ($500M expected vs >$1B lifetime); not population data.
- GameSpot's Season 16 headline ("highest since Season 14") vs reports of a new all-time record; probably earlier-in-week framing.

## Historical coverage gaps
Launch-day Steam peaks for S10-13, 15, 17-20, 23-27, 30, 31 not retrieved; daily SteamDB values around S31 launch, Dec 9-10 patch and Split 2 reset not retrieved; Dec 2026 month incomplete; no EA MAU/DAU after 2021; no EA statement on registered players beyond 100M; no Statista numbers retrieved; "70M" claim unverified; Q1 FY27 EA results not found.

## Limitations
12-search budget; no direct fetch of SteamDB/Steam Charts; summaries only. Steam CCU is PC/Steam only and excludes EA App/Origin, consoles and mobile, so it is not total population.

## Unresolved questions
Exact S31 launch-day Steam peak; true S22 and S30 peaks; which tracker page produced the 287,202, 128,964, 104,455 and 465,266 figures; whether EA ever published Apex MAU post-2021; exact date of the 100M announcement.
