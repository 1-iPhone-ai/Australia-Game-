# gapfill4-casual-vs-competitive: casual vs competitive Legend popularity

Researched 2026-12-18 (current season S31 Cipher). 12 of 12 WebSearch calls used. Data: raw/gapfill4-casual-vs-competitive.json (legend_pick_rates 24 rows, legend_compositions 2, competitive_meta 4). Search tool returned summaries only; no pages were fetched, so every figure is "as stated by a search summary".

## Findings
1. The clearest pro-vs-casual contrast retrievable is the esports.gg Gibraltar analysis: Gibraltar ~100% pick in NA ALGS Playoffs vs 3.6% in casual play (Dbltap: under 4%; Dexerto: 3.7%). Caustic 3.9% casual; Valkyrie+Gibraltar+Caustic 30% of NA comps (existing row). Article is undated in results (Year 2-era meta).
2. Later pattern persists: Gibraltar ALGS Y4 Championship ~99.5% (existing, DISPUTED), S26 casual 0.8% (Sportskeeda), and EA's 28.1 Designer's Notes (official) say Gibraltar sat near the bottom of pick rates across all ranks, ~2% or less from S25-S28 (chart read, ESTIMATE). Y5 S2 APAC South Pro League tiebreak shows Gibraltar (28 picks) and Rampart (21 picks) as most-picked.
3. Controller/support legends (Caustic 0.4% S25, Seer 0.3% S25, Catalyst 0.5% S25 in pubs, existing rows) are among the lowest picked in pubs but top ALGS picks (Y4 NA Seer 83.03%, Valkyrie 70.69%, Catalyst 48.63%; EMEA Valkyrie 81.43%, Seer 77.22%, Bangalore 37.46%, Catalyst 36.27%). Same-period pairing is an INFERENCE from separate sources: Y4 Championship (2025-01-29..02-02) vs Sportskeeda S25 (May 2025) casual figures are close in time but not identical windows.
4. Y5 Championship Global Finals (Apex Legends Status, 2026-01-18): Bangalore 47.22% (85 occurrences), Valkyrie 40.56% (73), Caustic 29.44%, Wattson 19.44%. Implied denominator 180 team-game slots (derived). Bangalore avg placement 10.9 / win rate 3.5%; Valkyrie win rate 6.8% (stated in summary; not stored, legend_performance not owned here).
5. Ranked tiers: only fragments. Upcomer (undated, older season): Bronze Octane 12.4%, Gold Pathfinder 11.6%, Platinum Pathfinder 13.4% (top legend only). Existing rows hold S31 Predator (epiccarry) and S30/S23 high-tier rows. No S31 per-tier table and no 'Predator vs all tiers' comparison could be retrieved.
6. EWC 2024 finals: Bangalore present in 98.85% of matches (esports.net), recorded as team_presence, not pick_rate.

## Quantitative data
See JSON. Metrics: pick_rate (share of picks/squad slots as stated), team_presence for the EWC 2024 row, pick_count for tiebreak logs. ALGS percentages are shares of team slots, not players; casual percentages are shares of tracked players. They are not directly comparable denominators.

| Legend | Pro/ALGS | Casual/pubs | Notes |
|---|---|---|---|
| Gibraltar | ~100% NA Playoffs; ~99.5% Y4 Champ (disputed) | 3.6% / 3.7%; 0.8% (S26); <=~2% (S25-S28 chart) | different eras |
| Caustic | 29.44% Y5 Finals | 3.9% (old), 0.4% (S25), 10.3% (S26, disputed trackers) | S26 anomaly after buff |
| Seer | 83.03% NA / 77.22% EMEA (Seer era) | 0.3% (S25) | different eras |
| Catalyst | 48.63% NA; 77% Y3 Champs | 0.5% (S25) | |
| Valkyrie | 98.05% (2022), 81.43% EMEA, 40.56% Y5 Finals | 10.6% (pley.gg, undated, existing) | |
| Bangalore | 98.85% EWC24; 47.22% Y5 Finals | 6.3-11.7% (S22-S26) | |

## Source references
- https://esports.gg/news/apex-legends/analysis-gibraltar-pick-rate-apex-legends
- https://www.dbltap.com/posts/respawn-wants-to-make-gibraltar-sexier-pick-without-buffing-him-01fatpnr4nyy
- https://dexerto.com/apex-legends/apex-legends-devs-want-gibraltar-rework-shake-up-must-pick-status-1746766
- https://www.ea.com/en/games/apex-legends/apex-legends/news/28-1-designers-notes (official)
- https://www.sportskeeda.com/esports/ash-tops-pick-rate-chart-apex-legends-season-26-despite-caustic-bangalore-buff
- https://esports.gg/news/apex-legends/which-legend-has-the-highest-algs-pick-rate
- https://apexlegendsstatus.com/algs/Y5-Split2/ALGS-Championships/Global/Finals/Finals
- https://www.esports.net/news/apex-legends/apex-legends-pick-rates/
- https://upcomer.com/?p=142736
- https://apexlegendsstatus.com/algs/Y6-Split1/Pro-League/NA/Day3/BvC ; https://apexlegendsstatus.com/algs/Y5-Split2/Pro-League/APAC_S/Finals ; https://apexlegendsstatus.com/algs/Y5-Split1/Pro-League/NA/Day4

## Evidence quality
Mostly THIRD_PARTY via search summaries. Only the Gibraltar casual figure is CORROBORATED (3 outlets). The one official source (EA 28.1 notes) gives a chart, so the number is ESTIMATE. Page attribution for the Y5 S1 NA match-set and S2 APAC tiebreak rows is best-match among URLs returned.

## Contradictions
- Y5 Finals Crypto: existing row 38.89% (gap-algs-meta) vs this session's summary saying Crypto is absent from the Global Finals table (38.75% EMEA Finals, 43.12% LCQ EMEA are regional). Recorded DISPUTED with null value.
- Casual Gibraltar: 3.6% (esports.gg) vs 3.7% (Dexerto); esports.gg summary also says '3%'.
- A GosuGamers recap returned for the Year 6 Split 2 Playoffs query is a Year 3-era article; not used for Y6.
- Existing row gap-pickrates-historical-pr-044 gives Ash 28.1% for S26 Predator (gameriv); the all-tier S26 figures retrieved here are lower (Sportskeeda 18.4%; esports.gg ~20%; Setup.gg 19.6%), consistent with Predator being a different scope, not a contradiction.

## Historical coverage gaps
No ALGS Y6 (2026) legend pick percentages (Split 1 Paris, Split 2 Las Vegas); no S31 per-tier ranked tables; no ranked-vs-pubs-vs-ALGS table for one identical window; no composition shares for pubs/ranked; Y5 Championship day-by-day legend table beyond four Finals legends.

## Limitations
Search summaries only; trackers' populations (Apex Legends Status tracks players using its own overlay/lookup) are not the whole player base; many articles undated.

## Unresolved questions
Exact date of the esports.gg Gibraltar analysis; whether Crypto 38.89% on Y5 Finals is correct; Apex Legends Status per-tier tables for S31 (needs direct page access).
