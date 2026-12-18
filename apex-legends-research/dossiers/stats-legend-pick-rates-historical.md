# Dossier: stats-legend-pick-rates-historical

Status: PARTIAL. The shared WebSearch budget (200 calls across all agents) ran out after the first query. Everything below comes from that one search summary. Seasons and numbers were not cross-checked against EA pages. Season 31 "Cipher" (2026-11-03) was NOT confirmed this session.

## Findings

- Only scattered third-party snapshots were retrievable. They credit Apex Legends Status (apexlegendsstatus.com) tracker data. No official Respawn post quoting pick rates was retrieved, and no win-rate or performance figure was retrieved.
- Snapshots (general BR, all tiers, share of tracked players; exact windows unknown):
  - S9: Octane 14.5% (top).
  - S10: Seer topped the charts (headline only, no number).
  - S11: Ash 15.4%, Octane 10.9%, Wraith 10.1%, Bloodhound 8.8%.
  - S16 (as of May 2023): Pathfinder 13.1%, Octane 10.1%, Wraith 9.5%, Bangalore 7.5%.
  - S20 (as of Feb 2024): Octane 8.5%, Pathfinder 7.3%, Wraith 7.2%.
  - S22 (as of Oct 2024): Pathfinder 14.3%, Wraith 5.1% (fifth).
  - S23: a summary says Newcastle dethroned Pathfinder at season start (no number).
  - May 2025 (season not verified): Ash 22.7%, Sparrow 12.6%, Pathfinder 9.6%.
- Documented reaction to a rework: the Sports Illustrated headline says the Revenant pick rate rose by over 98% after the Season 18 rework. Only the relative claim was seen. The absolute pre and post rates and the windows were not retrieved, so this is not a usable pre/post pair.

## Quantitative data

See `raw/stats-legend-pick-rates-historical.json`: 44 `legend_pick_rates` rows (17 with numeric values, 3 qualitative rows with null values, 24 per-season UNAVAILABLE rows) and 32 `legend_performance` rows, all UNAVAILABLE (win_rate, S00 to S31).

## Pick-rate response to buffs, nerfs and reworks

No documented example with matched pre and post windows could be built. Candidates to pursue when search access is restored:
- Revenant rework in S18 (>98% relative rise claimed).
- Newcastle's S23 launch (displaced Pathfinder).
- Ash's rise between S11 and 2025.
- Seer in S10.
- Bloodhound and Wraith trends, with S11 as the only anchor points seen.

## Peaks, minima, ranked tiers, confounders

- The highest observed share was Ash at 22.7% (May 2025 snapshot). The lowest top-of-chart share was Octane at 8.5% (S20, Feb 2024).
- The leader's share varies widely across snapshots (8.5% to 22.7%). Different snapshot dates, tracker populations and tiers can account for part of this. Direct comparison across snapshots is NOT supported.
- No ranked-tier breakdown was retrieved. All rows use `ranked_tier = all_tiers` and `mode_scope = general_br`. The sources do not make clear whether a figure is public or ranked, so that is unverified.
- Confounders (not analysable from the data retrieved): simultaneous buffs and nerfs to other legends, weapon meta shifts, map rotations, new-legend launch spikes, event modes, tracker population changes, and the account-lookup bias of the tracker.

## Coverage by season

- Numeric snapshot data: S09, S11, S16, S20, S22, plus one May 2025 snapshot with an unverified season.
- Qualitative only: S10, S18, S23.
- UNAVAILABLE rows: S00 to S08, S12 to S15, S17, S19, S21, S24 to S31. This reflects search exhaustion, not proof that no data exists.
- Win rate and other performance metrics: UNAVAILABLE for all seasons.

## Source references

- https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates
- https://www.gamerevolution.com/?p=687454
- https://attackofthefanboy.com/guides/apex-legends-pick-rates-who-is-the-most-popular-legend-in-season-16/
- https://twinfinite.net/2023/03/all-legend-pick-rates-in-apex-legends/
- https://www.esports.net/news/apex-legends/apex-legends-pick-rates/
- https://www.gfinityesports.com/guides/apex-legends-pick-rates
- https://dexerto.com/apex-legends/apex-legends-pick-rates-most-popular-legends-1587860/
- https://www.dexerto.com/apex-legends/seer-tops-the-charts-in-apex-legends-season-10-pick-rates-1628135/
- https://www.si.com/esports/apex-legends/revenant-pick-rate-increase-season-18
- https://opera.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025

## Evidence quality

All numeric rows are THIRD_PARTY, source tier 9. Figures came from a search-engine summary. The mapping from each figure to a specific article URL is a best guess and is flagged in each row's `evidence_note`. No page was opened.

## Contradictions

- The S22 label (Oct 2024) sits next to an article titled for Season 23 (2024). The two refer to overlapping 2024 periods and the season labelling may be inconsistent. Third-party numbering was not checked against EA's official list, so treat S20 and S22 to S23 labels as unverified.
- The season for the May 2025 snapshot is unknown.

## Historical coverage gaps

Most seasons, all win-rate data, ranked-tier splits, and official Respawn statements.

## Limitations

Search budget exhausted after one query. No snapshot window, sample size or denominator was visible. Trackers cover only a subset of players.

## Unresolved questions

- Which exact article and date each figure comes from.
- Whether Apex Legends Status figures are public or ranked.
- Absolute Revenant pre and post rates around S18.
- Newcastle's S23 figure.
- Confirmation of Season 31 "Cipher" and its start date.
