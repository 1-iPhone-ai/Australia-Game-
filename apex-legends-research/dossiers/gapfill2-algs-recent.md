# gapfill2-algs-recent: ALGS 2023-2026 (Years 3-6) gap fill

Researched 2026-12-18. 12 WebSearch calls used (cap reached). Data: raw/gapfill2-algs-recent.json (competitive_meta 44, legend_compositions 2, legend_pick_rates 4). Builds on gap-algs-meta, which was read first; this file adds new events, corrections and ban-system detail.

## Findings
- Correction: the Year 3 Championship was in Birmingham, UK (Sept 2023), not Sapporo. TSM won (83 pts, US$600k per TalkEsport), OpTic Gaming 2nd (89 pts), BLVKHVND 3rd (68), The Dojo 4th, LG Chivas 5th, FaZe Clan 6th, DreamFire 7th. TSM won with fewer points than the runner-up (plausible under match point; unverified). Existing "ALGS Championship 2023 (Sapporo)" label is flagged DISPUTED.
- Year 4 Championship (Sapporo, ending 2 Feb 2025): GoNext Esports (ranked 29th beforehand) 1st, Alliance 2nd, Team Falcons 3rd; prizes US$600k/320k/210k. A Dotesports mirror gives points 68/95/75, which does not follow placement order, so the points rows are DISPUTED. Alliance topped the Group Stage. Mastiff was nerfed in the Season 23 mid-season patch just before the event yet stayed the top shotgun (637 kills in first three days).
- Year 4 Split 1 Playoffs: REJECT WINNITY. Year 4 Split 2 Playoffs (Aug 2024): Spacestation Gaming (venue disputed in results: Mannheim mentioned by one JP source).
- Year 5 Midseason Playoffs at EWC 2025 (apexlegendsstatus: "Year 5, Split 1"): VK Gaming beat Wolves Esports in a match-point finale.
- Year 5 Championship (Sapporo, 15-18 Jan 2026): Oblivion 86 points confirmed by a second source (TalkEsport); roster Blinkzr, Monsoon, FunFPS. The wireless ZD Ultimate controller of ImperialHal was banned just before the event. Day 1 group stage: Caustic banned in 3 of 4 sets; Wattson, Rampart, Caustic emerging picks; Valkyrie and Alter expected bans; Horizon 2, Ash 4, Pathfinder 7 selections (ambiguous mapping). Finals: Rampart banned in games 5 and 9; Caustic reinstated in game 7 after Wattson's ban in game 6 via class safeguard.
- Legend ban system (Year 5 rule): after each game the most-picked legend is removed for the rest of the series; if a whole class would be removed, the longest-banned legend returns; applies to Pro League, PLQ, LCQ and all LAN events. Extended to Challenger Circuit in Year 6 (existing row).
- Year 6 Split 1 Playoffs (EWC 2026, Paris, ~July 2026, US$2M pool): UNLIMIT (APAC North) won a 10-game match-point final, taking three of the last four games; defending champions were VK Gaming.
- Year 6 Split 2 Playoffs (Las Vegas, 29 Oct-1 Nov 2026): Team Liquid won; margins of 11 over Vision and 15 over Forged Wolves imply Liquid on 91 points (CALCULATED from Vision 80 and Wolves 76 in existing rows; both agree). Sikezz MVP; deciding game on Storm Point; last event awarding Championship Points.

## Quantitative data
Placement, points and count rows are in the JSON. No percent pick rates, composition presence rates or ban rates for 2024-2026 events were retrieved in this session; those rows are UNAVAILABLE (value null). Day-1 selection counts for Horizon/Ash/Pathfinder are counts (ESTIMATE), not percentages.

## Source references
- https://www.talkesport.com/wiki/apex-legends/algs-championship/2023/ , /2025/ , /2026/
- https://esports.gg/news/apex-legends/tsm-crowned-winners-of-algs-year-3-champs
- https://esports.gg/news/apex-legends/gonext-take-shock-algs-year-4-championship-win-in-japan
- https://dexerto.com/apex-legends/how-to-watch-algs-championship-year-4-stream-schedule-and-results-3039736
- https://dotesports.com/?p=1501783
- https://esportsinsider.com/2025/01/alliance-algs-year-4-championship-group-stage-win
- https://www.sportskeeda.com/esports/mastiff-spearheads-algs-year-4-weapon-meta-use
- https://esports.gg/news/apex-legends/spacestation-gaming-take-algs-split-2-playoff-title
- https://dotesports.com/apex-legends/news/who-won-the-2024-algs-split-2-playoffs-final-scores-and-standings
- https://www.ggrecon.com/articles/reject-winnity-win-apex-legends-year-4-algs-split-1-playoffs/
- https://esportsworldcup.com/en/news/algs-midseason-playoffs-at-ewc25-vk-gaming-champions
- https://esports-news.co.uk/?p=175288
- https://esportsinsider.com/2026/01/imperialhal-controller-banned-for-algs-year-5-championship
- https://www.ginx.tv/en/apex-legends/algs-how-does-the-legend-ban-system-work
- https://esportsworldcup.com/en/press-releases/unlimit-stage-last-minute-comeback
- https://dotesports.com/apex-legends/news/algs-split-1-playoffs-ewc-win-unlimit-champions
- https://rg.org/news/esports/team-liquid-win-algs-split-2-playoffs-las-vegas-zer0-100-match-wins-600k
- https://insider-gaming.com/team-liquid-win-algs-split-2-playoffs-final/

## Evidence quality
No official EA/ALGS page was retrieved; all rows are tier 9 (or CALCULATED). Content comes from WebSearch result summaries, not full-page reads. Winners are mostly corroborated by two outlets; points tables and bans rely on single summaries.

## Contradictions
- Year 3 Championship location (Birmingham vs prior Sapporo label).
- Year 4 Champs points table does not follow placement order (DISPUTED).
- Year 4 Split 2 Playoffs venue (Mannheim vs unspecified) and Mannheim also appears in unrelated esports.gg slugs.
- Naming: Oblivion's win is labelled Year 5 Championship, "ALGS 2026 Championship" or "Year 6 Championship" by different outlets; the Year 5 Midseason is "Split 1" on apexlegendsstatus.
- Prize wording for Year 3 ("TSM took home $2 million") conflicts with US$600k first prize; $2M is probably the pool.

## Coverage gaps
Full pick/ban tables for Y5 Champs, Y6 Split 1 and Split 2 Playoffs; any composition data 2024-2026; Y4 Champs legend ranks 2 and 4; Year 4 Split 1 Playoffs date/venue; Y5 Split 2 Playoffs equivalent; official balance-patch/hotfix response policy for ALGS; Y6 Pro League and Championship (Jan 2027) results.

## Limitations
12-search budget; search summaries only, generated text sometimes unreliable; direct fetches blocked.

## Unresolved questions
What are exact points tables for Y3 and Y4 Championships? Which legends dominated Year 6 playoffs under bans? Did any specific Season 28-31 patch (e.g., Dec 2026 nerfs) change ALGS meta? When is the Y4 Split 2 Playoffs final date?
