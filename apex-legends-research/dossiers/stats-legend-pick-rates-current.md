# stats-legend-pick-rates-current — Legend pick rates and performance (current)

Date of research: 2026-12-18. Status: **NO DATA RETRIEVED**.

## Findings

- Every WebSearch call returned "web search budget is used up" (the 200-call budget is shared by all agents and had been spent). Zero searches succeeded, so no pick rate, win rate, kills, damage, placement or KD value was retrieved.
- Because pick rates, win rates and rank-tier statistics may never come from memory (data contract section 1), the datasets contain only `UNAVAILABLE` placeholder rows with `value = null`.
- Not confirmed this session: that the current season is Season 31 "Cipher" (started 2026-11-03). Rows carry `season_id = S31` only as the brief's working assumption. It is not verified against ea.com or an official patch-note slug.

## Quantitative data

`raw/stats-legend-pick-rates-current.json` holds:

- `legend_pick_rates`: 11 UNAVAILABLE rows. They cover general BR (pubs), ranked overall, and each tier separately (rookie, bronze, silver, gold, platinum, diamond, master, predator).
- `legend_performance`: 10 UNAVAILABLE rows. They cover win_rate, avg_kills, avg_damage, avg_placement and kd, each for general_br and ranked_overall.
- Per-tier performance rows and per-legend rows were not generated, because no legend list or values were retrieved. Legend-level rows are to be created once data exists.

## Source references

None retrieved. Targets for a re-run:

- apexlegendsstatus.com legend stats
- apex.tracker.gg
- Reddit analytics posts
- EA/Respawn balance posts that cite pick rates
- forums.ea.com and the official season patch notes (to confirm the S31 numbering)

## Evidence quality

No evidence. All rows are `UNAVAILABLE`, `source_tier` is null, and no `source_url` is given.

## Contradictions

None observable. Third-party season renumbering after S26 remains unchecked.

## Historical coverage gaps

All of it. Nothing was gathered on current or past pick rates, per-tier splits, platform/input/region splits, or ALGS usage.

## Limitations and methodology framework

The points below are analytical framing only (`INFERENCE` / structural recall), not findings. They contain no numbers and should be verified when searches are possible.

- **Tracker populations differ.** Community trackers observe only accounts that are looked up, registered or sampled by the tracker. They are not the full player base. Pick rate is the share of observed player-matches or players on a legend. It is not win rate, team presence or usage rate.
- **Selection bias.** Tracked accounts skew towards engaged and higher-skill players, so tracker pick rates probably over-represent ranked and high-tier play versus the casual lobby.
- **Window and denominator.** A tracker's observation window (daily, per-split, per-season) and denominator (players, matches, or team slots) change the meaning. A legend with a mid-season rework shows a mixed window.
- **Splits to request.** Platform (PC/console), input (mnk/controller), region, party size and mode (pubs, ranked, ALGS) differ materially. Casual, ranked and ALGS pick rates measure different things: ALGS is team-composition driven and shaped by map and ring.
- **Popularity versus effectiveness.** High pick rate can reflect ease of use, skins or hype rather than strength. High win rate at low pick rate may reflect specialist players. Class popularity (Assault, Skirmisher, Support, Recon, Controller) should be compared as aggregated shares only with consistent denominators.

## Unresolved questions

- Which tracker, if any, publishes per-tier pick rates for Master and Predator separately, and for what window?
- Is Season 31 "Cipher" (begun 2026-11-03) confirmed by EA's official season list and patch-note slug?
- Do any official EA/Respawn posts cite pick rates for S31?
- Action: re-run this label once the web-search budget refills.
