# gap-algs-meta: ALGS competitive statistics dossier

Researched 2026-12-18. 12 WebSearch calls used (budget cap). Data: raw/gap-algs-meta.json (competitive_meta 28 rows, legend_pick_rates 24, legend_compositions 5).

## Findings
- ALGS Year 5 Championship (the Jan 2026 event, labelled "ALGS Championship 2026" by some outlets): Sapporo, 15-18 Jan 2026, 40 teams. Oblivion (orgless, via LCQ; first LCQ team to win an ALGS trophy) won; Team Falcons 2nd, ENTER FORCE.36 3rd; MVP Blinkzr. Score 86 points per one outlet, but the retrieved coverage disagrees on final score. The deciding game was on Storm Point (match 9, Rampart banned).
- ALGS Year 4 Championship: Sapporo, 29 Jan - 2 Feb 2025, won by GoNext Esports (the "Championships 2025").
- Year 5 Championship legend pick rates (apexlegendsstatus Finals page, scope inferred): Bangalore 47.22%, Valkyrie 40.56%, Crypto 38.89%. Only the top three were retrieved.
- Year 4 Championship (Sportskeeda): Gibraltar 99.5% (#1), Rampart 67.33% (#3), Valkyrie 7.83% (#5); #2 and #4 not retrieved. Gibraltar's figure looks implausible.
- Earlier ALGS references: Y4 Split 1 Playoffs Bangalore 88.52%, Bloodhound 86.89%, comp Bangalore+Bloodhound+Caustic 52.87%; Y4 Split 2 Playoffs Bangalore 79.06%, Crypto 71.48%; NA Y4 table Seer 83.03% (vs ~2.3% in general play), Valkyrie 70.69%, Catalyst 48.63%; APAC North Crypto 37.05%; 2023-era comp Bangalore+Catalyst+Horizon 40.97%, Seer 61.42% at 2023 Split 2 Playoffs; scrims Bangalore 95.38%, Crypto 79.09%, Wattson 64.56%.
- Controller-class legends (Bangalore, Crypto-style recon, Caustic, Wattson, Rampart) are consistently over-represented in ALGS relative to public play (qualitative, from esports.gg coverage). No numeric class-representation figures found.
- Weapons, Year 5 Champs (EA figures via Esports Insider), by kills: R-99 1007, G7 Scout 494, Triple Take 266, RE-45 231, Volt 190, Frag Grenade 142 (7th), Bocek 132, Mozambique 85, C.A.R. SMG 74 (10th); 6th place not captured. R-99 led Day 1 with 378 kills. Year 4 Champs: Mastiff 637 kills / 216,335 damage in first three days (pre-event nerf), plus Peacekeeper, EVA-8, G7, Nemesis Burst listed (numbers/order unretrieved).
- Rules and format: Year 5 added legend bans, new LAN structure, expanded map pool (Feb 2025). Year 5 Champs: group stage of 4 groups x 10 teams, three six-match series (18 games); Olympus replaced Broken Moon in the pool (announced ~2025-11-23), with pro pushback. Year 6: started 2026-02-28 (Online Open), US$7M prize pool, bans extended to Challenger Circuit, single transfer window per split. Year 6 Split 1 Playoffs (Paris, ~July 2026) moved to a round-robin group stage. Year 6 Split 2 Playoffs: Las Vegas, 29 Oct - ~1 Nov 2026, Team Liquid won (US$600k, Sikezz MVP; Team Vision 80, Forged Wolves 76, Liquid 11 ahead of Vision). Year 6 Championship: 28-31 Jan 2027, Sapporo, 40 teams, US$2M (not yet played).

## Quantitative data
See JSON. Metrics are pick rate (share of player/team picks as reported by the source), composition presence rate, kills, points, placement. Definitions vary by source and are mostly undeclared.

## Source references
- https://apexlegendsstatus.com/algs/Y5-Split2/ALGS-Championships/Global/Finals/Finals
- https://sportskeeda.com/esports/5-most-picked-legends-algs-year-4-championship-2025
- https://www.sportskeeda.com/esports/who-picked-legend-year-4-algs-split-1-playoffs
- https://www.ginx.tv/en/new-meta-saw-pick-rate-skyrocket-for-one-legend-algs-year-4-split-2-playoffs
- https://esports.gg/news/apex-legends/which-legend-has-the-highest-algs-pick-rate
- https://esportsinsider.com/2026/01/oblivion-win-algs-year-5-championship-2026
- https://dotesports.com/apex-legends/news/algs-2025-champs-year-5-results-winners-oblivion
- https://esportsinsider.com/2026/01/algs-most-popular-weapons-year-5-championship
- https://sportskeeda.com/esports/5-most-picked-weapons-algs-year-4-championship-2025
- https://esportsinsider.com/2025/11/algs-championship-map-pool-change
- https://www.esports.net/news/apex-legends/apex-legends-makes-major-map-pool-change-for-algs-champs-pros-arent-happy
- https://esportsinsider.com/2025/02/apex-legends-global-series-algs-year-5
- https://esports.gg/news/apex-legends/algs-year-6-roadmap/
- https://www.techtimes.com/articles/319830/20260707/apex-legends-algs-split-1-playoffs-live-paris-2m-new-format-vk-gaming-defends.htm
- https://insider-gaming.com/team-liquid-win-algs-split-2-playoffs-final/ ; https://pley.gg/apex-legends/liquid-claim-first-algs-lan-title-in-las-vegas/
- https://theloadout.com/algs-2027-championship ; https://esports.gg/news/apex-legends/the-algs-championship-is-returning-to-sapporo-for-two-more-years
- https://www.sportskeeda.com/esports/most-popular-character-picks-algs-playoffs-scrims ; https://www.gosugamers.net/entertainment/news/68802-the-algs-split-2-playoffs-saw-plenty-of-highs-but-even-more-lows

## Evidence quality
No official EA/ALGS page was retrieved (no OFFICIAL_CONFIRMED rows). Pick-rate rows are tier 6 (apexlegendsstatus) or tier 9 (news) and mostly THIRD_PARTY from search-result summaries, not full-page reads. Pick-rate source/denominator is often not stated. Several URL-to-figure attributions (e.g. Y4 Split 2 Playoffs, Y4 NA table) rely on which retrieved article best matched and are flagged in evidence_note.

## Contradictions
- Year 5 Championship final score: 86 points reported, but retrieved coverage says sources disagree.
- Year 4 Champs Gibraltar 99.5% vs Valkyrie 7.83% at #5; a separate summary cited a Valkyrie ~98% group-stage pick rate at an unidentified Championship. Kept as DISPUTED.
- Dot Esports headline slug calls the winner "Year 6" champion; most coverage says Year 5. Naming confusion: some outlets call the Jan 2026 event "ALGS Championship 2026"/"2025 champs", and apexlegendsstatus labels it "Year 5, Split 2".
- The GosuGamers Seer 61.42% figure was guessed by one search as Year 6 Split 2; evidence points to 2023, recorded as 2023.
- Broken Moon: one headline says it left the 2025 season pool after PLQ; another says it was replaced by Olympus at Champs (Nov 2025).

## Coverage gaps
Full Year 5 Championship pick table; Year 6 Split 2 Playoffs and current-meta pick rates; class representation (numeric); most-picked compositions at Year 5 Champs; map-by-map pick/win data; Year 4 Champs ranks #2 and #4; Y6 Championship (Jan 2027) not yet played. The Season 31 "Cipher" context, Dec 9-10 2026 nerfs (C.A.R., Nemesis, Crypto EMP) and ranked 2-legend ban were not searched or confirmed here (outside this task's searches); only note that C.A.R. ranked 10th in kills at Year 5 Champs, with Nemesis absent from the top 10.

## Limitations
Search summaries only; no direct fetches. Budget of 12 searches exhausted. "Pick rate" definitions differ between trackers.

## Unresolved questions
What are the exact denominators on apexlegendsstatus pick rates? Did Valkyrie have ~98% pick at a Championship group stage, and which one? What was the Year 6 Split 2 meta (Las Vegas) and does it match current patches? Which legends top the Year 6 Championship pool given legend bans?
