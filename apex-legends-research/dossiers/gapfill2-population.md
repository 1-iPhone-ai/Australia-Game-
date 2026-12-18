# gapfill2-population — Apex Legends player population (gap fill 2)

Date of research: 2026-12-18. 12 WebSearch calls used (budget 12). Output: raw/gapfill2-population.json (48 rows, dataset `player_population`). Steam, EA, mobile and cheating/layoff context are kept as separate metrics.

## Findings
- **Steam launch (Nov 2020, S07):** about 100,000 concurrent within days (rounded, theFPSReview); an unidentified article gives a launch-month average of ~75,000 and a peak of 117,193. No SteamDB-verified Nov/Dec 2020 peak was retrieved. Earlier rows in this dataset already refute any "2019 Steam peak" (Apex was not on Steam in 2019).
- **Steam trajectory:** S08 Feb 2021 ~196.8k-198.2k; S09 May 2021 241k-331k (disputed, existing rows); S12 Feb 2022 393,116 (single source); S13 May 2022 ~410-412k (three outlets, 410k/411k/412k; the 412,556 figure in the task brief was not found); S14 Aug 2022 511,676 (now corroborated by Game World Observer plus PCGamesN/PC Gamer); S16 Feb 2023 all-time 624,473 (existing rows).
- **Decline 2024-2025:** Feb 2024 monthly peak ~469k and average ~185k; Jun 2024 30-day average 138,926; Sep 2024 average ~120k and a 260,564 peak ("lowest since Feb 2021"); esports.gg 30-day average just over 110k (undated, lowest since Jan 2021); Dec 2024 average ~74k and peak ~174k. Calculated Feb to Dec 2024 change: peak -62.9%, average -60.0%. Media headline figures of "about 70%" (Automaton citing Forbes/SteamDB) and "75%" (Gamereactor) use different baselines.
- **Recovery 2026:** (existing rows) 300k on 2026-04-11, 325,502 on 2026-05-09; new: May 2026 average 128,964 (Icon-Era). PCGamesN says S28 launch (Feb 2026) had the lowest launch numbers since S08, an odd fit with S28 peaks of 287-301k, flagged DISPUTED.
- **EA statements:** Q3 FY22 (to 2021-12-31): Apex MAU up more than 30% YoY (official, ea.com); FY22 Apex net bookings expected to approach $1B (call transcript); Q4 FY21: >100M life-to-date players and S8 >12M weekly average players (summary, page not pinned); a 70M milestone headline (PC Gamer, undated); Q1 FY25 call 2024-07-30: CFO acknowledged a YoY decline (Dexerto, secondary); Q1 FY26: Apex better than expected (official). No absolute MAU/DAU after April 2021 found.
- **Apex Legends Mobile:** announced shut down Feb 2023, closed 1 May 2023. Lifetime revenue estimates disagree ($36.2M mobilegamer, $40M AppMagic-based, ~$55M unnamed); 2022 net revenue ~$29M (Appfigures); installs 36.2M (launch month 15.4M); no MAU/CCU.
- **Cheating and layoffs (context only):** ALGS NA Finals hack and postponement (March 2024); cumulative bans ~500k (Mar 2024), 770k, ~800k (later); Respawn layoffs: 23 (Mar 2024, mostly Apex), ~50 UK QA contractors (Apr 2024), ~100 of 300-400 EA cuts (Apr 2025). No retrieved source quantifies a causal player-count effect.

## Quantitative data
See raw JSON. Metrics: steam_peak_ccu, steam_avg_ccu, steam_peak_ccu_change_vs_feb_2024_pct (CALCULATED), steam_player_decline_pct, steam_daily_trough_ccu, reported_players, weekly_average_players, text-valued EA statements, mobile_* (extension metrics), cheaters_banned, context_event. Status mix: ESTIMATE 14, THIRD_PARTY 12, DISPUTED 9, CORROBORATED 5, UNAVAILABLE 4, OFFICIAL_CONFIRMED 3, CALCULATED 1.

## Source references
- https://www.thefpsreview.com/2020/11/07/apex-legends-gains-100000-concurrent-players-on-steam-in-one-day/
- https://gamerant.com/apex-legends-season-13-launch-new-steam-player-record/
- https://www.gamepressure.com/newsroom/apex-legends-sets-new-activity-record-on-steam/z343e7
- https://mein-mmo.de/en/after-3-years-apex-legends-has-more-players-on-steam-than-ever-before-whats-the-reason-for-this,824307
- https://gameworldobserver.com/2022/08/11/apex-legends-breaks-its-steam-record-511k-peak-concurrent-players
- https://dexerto.com/gaming/apex-legends-player-count-1525295
- https://www.ggrecon.com/articles/apex-legends-player-count-drops-to-lowest-in-three-years/
- https://www.ggrecon.com/articles/apex-legends-player-count-continues-to-nosedive-and-players-reveal-why/
- https://jamtest.dexerto.com/apex-legends/apex-legends-is-losing-players-as-steam-player-count-hits-lowest-in-over-3-years-2894034
- https://esports.gg/news/apex-legends/apex-legends-steam-player-numbers-drops-to-lowest-level-in-years
- https://dexerto.com/apex-legends/apex-legends-hits-lowest-player-count-since-launch-as-fans-beg-for-new-content-3015796
- https://automaton-media.com/articles/newsjp/apex-legends-20250124-326385/
- https://embed.gamereactor.eu/apex-legends-has-lost-75-of-its-players-on-steam-1486713/
- https://icon-era.com/statistics/apex-player-count/
- https://www.pcgamesn.com/apex-legends/steam-player-count-high-april-2026
- https://www.ea.com/news/electronic-arts-reports-q3-fy22-financial-results ; https://www.ea.com/news/electronic-arts-reports-q4-fy21-financial-results ; https://www.ea.com/news/electronic-arts-reports-q1-fy26-results
- https://www.fool.com/earnings/call-transcripts/2022/02/02/electronic-arts-ea-q3-2022-earnings-call-transcrip/
- https://www.pcgamer.com/apex-legends-hits-70-million-players-electronic-arts-is-doubling-down-on-live-games
- https://mobilegamer.biz/apex-legends-mobile-goes-offline-today-after-earning-ea-around-36m/ ; https://appfigures.com/resources/insights/20230203?f=3 ; https://www.axios.com/2023/02/03/ea-apex-legends-mobile-electronic-arts ; https://www.engadget.com/ea-apex-legends-mobile-battlefield-mobile-shutting-down-172943226.html
- https://www.malwarebytes.com/blog/news/2024/03/apex-legends-global-series-plagued-by-hackers ; https://www.pcgamer.com/respawn-has-banned-770k-apex-legends-cheaters-were-attacking-this-from-every-angle/ ; https://www.gamesradar.com/au/respawn-says-apex-legends-anti-cheat-measures-are-working-and-stronger-systems-are-on-the-way
- https://gameworldobserver.com/2024/03/15/respawn-layoffs-apex-legends-ea-restructuring ; https://www.gameinformer.com/2025/04/29/respawn-suffers-layoffs-amid-team-adjustments-cancels-two-early-projects ; https://gamedeveloper.com/business/ea-reportedly-kills-apex-legends-uk-based-qa-team

## Evidence quality
Almost entirely tier 9 (secondary news) built from search-result summaries, not full page reads (direct fetches are blocked). Exact figures often appear only in the summary text; where the page carrying a figure was unidentified, the row says so and the URL is labelled a candidate. EA rows citing ea.com are tier 1 but also from snippets. Rounded media figures are ESTIMATE; no recall values were used for population numbers.

## Contradictions
- S13 peak: 410k (GameRant) vs 411k (Mein-MMO/SteamCharts) vs 412k (Gamepressure); 412,556 unverified.
- S08 peak: 196,799 vs the 198,235 PC Gamer headline (possibly the same record, different reading).
- Decline magnitude: ~60-63% (calculated from Dexerto) vs ~70% (Automaton) vs ~75% (Gamereactor).
- "Lowest since" claims: esports.gg (~110k, lowest since Jan 2021) vs GGRecon (138,926, lowest since Dec 2021) vs Dexerto (~120k, lowest since Feb 2021) are different windows and dates.
- PCGamesN "S28 lowest launch since S08" vs S28 peaks of 287-301k in existing rows.
- Mobile revenue: $29M (2022 only) / $36.2M / $40M / ~$55M.

## Historical coverage gaps
Steam daily peaks for S07, S10-S11, S15, S17-S19, S23-S27, S30-S31 launches; Nov-Dec 2020 SteamDB peak; S25 spike value; Season 31 and Dec 2026 figures; all post-2021 official EA MAU/DAU/registered; console/mobile active players; the "70M" milestone date; 2022 crossplay-specific population effect.

## Limitations
Steam-only metrics exclude console, EA App, and Switch. Monthly averages vs peaks vs 30-day windows come from different trackers (SteamDB, Steam Charts, tracker.gg) and are not interchangeable. Season ids for months were assigned from recalled season start dates and are flagged where inferred. Search budget (12) exhausted; no verification of page text beyond summaries.

## Unresolved questions
Did Apex crossplay (Season 14, Aug 2022 by recall) measurably change Steam CCU? Which article gave 117,193/75k for Nov 2020? Where was the Season 8 ">12M weekly players" statement published? Is the Dexerto "lowest since launch" article (undated) from early 2025? What are Season 31 launch CCU and the December 2026 monthly peak? Did the "670 layoffs" figure refer to EA's Feb 2024 company-wide cut (not retrieved)?
