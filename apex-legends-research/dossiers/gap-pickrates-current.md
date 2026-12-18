# gap-pickrates-current: current legend pick rates (as of 2026-12-18)

Searches used: 12 of 12 (all standard mode). Data file: raw/gap-pickrates-current.json (27 legend_pick_rates rows, 12 legend_performance rows).

## Findings
- No source retrieved gives a full per-legend, per-tier (Rookie to Predator) pick-rate table for Season 31. Only top-of-chart legends and a few Predator-tier figures were visible in search summaries.
- Different trackers measure different things and give very different headline numbers:
  - Apex Legends Status (via timesaver.gg, 10 Dec 2026, all modes, share of tracked players): Pathfinder 13.5%, Octane 7.8%, Mad Maggie 7.1%, Loba 6.3%.
  - Metabot (desktop-app recorded matches, updated 3 Dec 2026, squad presence): Octane about 33% (32.7% in the tier table, 32.1% on the ranked page), Pathfinder 26.9%.
  - These are stored with separate metric names (pick_rate vs squad_presence_rate) and not merged.
- Ranked leader is unresolved: Metabot summaries conflict (Octane/Pathfinder/Alter vs Pathfinder/Octane/Revenant). Timesaver's best Ranked picks after the 9 Dec patch are Pathfinder, Mad Maggie, Loba, Revenant, Alter (a quality ranking, not pick rate).
- Predator top-100 (Epic Carry, read 2026-11-03, day one of S31): Pathfinder 16.4% pick / 52.9% win; Octane 8.2% / 50.5%; Valkyrie 0.9% / 56.3%; mean win rate 49.7%.
- Timesaver weekly pick-rate changes (relative, assumed): Bloodhound -34.6%, Wraith -21.9%, Lifeline -13.7%. Loba players have the highest average rank among popular legends (Platinum 1). Sparrow and Vantage flagged as rising.
- Stale baselines kept for context only: Axle 23.3% Predator pick / 50.4% win (LFCarry, 31 Aug 2026, S30, 156,099 games); Switchblade Gaming 12 Sep 2026 Predator top-100 had only Loba and Axle above 15%; Pley.gg Dec 2025: Valkyrie 10.6%, Revenant 8.9%, Bangalore 8.7%; Sportskeeda S26 Ash 18.4% (not stored as a row, too old).

## Quantitative data
See raw JSON. Key rows: legend_pick_rates rows 001-004 (ALS all modes), 005-008 (Metabot squad presence, ranked disputed), 009-011 (Epic Carry Predator), 012 (LFCarry stale), 013-014 (Switchblade, value null), 015-017 (Pley, Dec 2025), 018-026 (UNAVAILABLE per tier rows Rookie..Predator, Master and Predator separately), 027 (ALGS UNAVAILABLE).

## Source references
- https://timesaver.gg/blog/apex-legends-tier-list
- https://metabot.gg/en/apex-legends/legends
- https://metabot.gg/en/apex-legends/tier-list
- https://metabot.gg/en/apex-legends/ranked
- https://epiccarry.com/blogs/apex-legends-tier-list/
- https://lfcarry.com/guides/apex-legends-tier-list
- https://www.switchbladegaming.com/apex-legends/legend-tier-list-2026/
- https://pley.gg/apex-legends/apex-legends-pick-rates/
- Checked but without usable S31 numbers: https://www.esports.net/news/apex-legends/apex-legends-pick-rates/ , https://www.thespike.gg/apex-legends/legends/apex-legends-pick-rates (labelled Season 21), https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025 , https://skycoach.gg/blog/apex-legends/articles/legends-tier-list-season-31 , https://gameriv.com/apex-legends-season-31-legend-tier-list/ (predictions, 4 Nov).

## Evidence quality
All rows are tier 9 (third-party), taken from search-engine summaries of pages, not from the pages themselves (fetching blocked). Numbers may be misquoted by the summarizer. Several sources are boosting-service sites with commercial incentive. Season 31, patch dates and the 9 Dec patch nerfs (C.A.R., Nemesis) were partially corroborated by the timesaver summary (Dec 9 patch changed weapons, C.A.R. SMG and Nemesis nerfed; Diamond+ 2-ban system mentioned); Crypto EMP damage change, Split 2 reset ~Dec 15 and the 2027-01-05 midseason date were not confirmed here.

## Contradictions
- Octane 7.8% (ALS pick rate) vs about 33% (Metabot squad presence): different metrics and populations, reconciled as non-comparable.
- Ranked leader: Metabot Octane-first vs Pathfinder-first across summaries (DISPUTED rows).
- Metabot summary claimed Octane leads top-5 rate but table shows Pathfinder 40% vs Octane 34.9% (DISPUTED).
- Metabot win rates of 8.3% (Octane) and 8.0% (Pathfinder) are not comparable to 50% style win rates; interpretation uncertain.
- Gameriv says Respawn considered legend balance healthy with no dominant pick rate; Metabot shows 33% squad presence for Octane.

## Historical coverage gaps
Not applicable beyond current; Dec 2025 and Aug-Sep 2026 baselines are sparse single points.

## Coverage gaps / Limitations
- No per-tier (Rookie..Platinum, Diamond, Master vs Predator) legend pick rates retrieved; recorded as UNAVAILABLE rows.
- Only top 4 legends visible for ALS all modes; remaining ~24 legends missing. Timesaver's full table, esports.net per-rank table and thespike tables not retrievable.
- Observation_start unknown for all trackers; sample sizes unknown except LFCarry.
- Post-9-Dec-patch (C.A.R./Nemesis/Crypto nerfs) and post-Split-2-reset (about 15 Dec) data not distinguished; no figures dated after 10 Dec.
- Search budget (12) exhausted.

## Unresolved questions
- Exact Apex Legends Status pick-rate table by rank for the current week.
- Whether timesaver's weekly changes are relative or percentage points.
- Metabot's definition of win rate and the true ranked top three.
- Effect of Split 2 reset and the 2-legend ban system on Diamond+ pick rates.
