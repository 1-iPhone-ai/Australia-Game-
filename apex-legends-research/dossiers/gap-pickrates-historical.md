# gap-pickrates-historical (researched 2026-12-18)

Searches used: 12 of 12 (no refusals). Output: raw/gap-pickrates-historical.json (69 legend_pick_rates rows, 8 legend_performance rows). All data is from WebSearch summaries; no page was fetched, so full tables were never seen.

## Findings
- Nearly all outlet pick-rate pages (Dot Esports, Destructoid, Sportskeeda, The Spike, esports.gg, GameRiv, Dexerto, AFK Gaming) cite Apex Legends Status (ALS). Their numbers are snapshots of ALS's tracked population, not the whole player base.
- Dated snapshots retrieved:
  - Dot Esports S20 (as of 2024-02-20): Octane 8.5, Seer 7.4, Pathfinder 7.3, Wraith 7.2, Bangalore 7.1.
  - Destructoid ranked, June 2024: Pathfinder 10.0, Lifeline 9.2, Octane 8.5, Bloodhound 7.3; Seer least picked.
  - Dot Esports S22 (as of 2024-10-14): Pathfinder 14.3, Lifeline 8.0, Bangalore 6.3, Octane 6.0, Wraith 5.1.
  - Sportskeeda May 2025: Ash 22.7, Sparrow 12.6, Pathfinder 9.6; bottom Seer 0.3, Caustic 0.4, Catalyst 0.5.
  - Sportskeeda S24 split 2: Ash 19.6.
  - Sportskeeda S26 (~Aug 2025): Ash 18.4, Bangalore 11.7, Caustic 10.3, Horizon 1.4, Vantage 1.6, Conduit 1.3, Catalyst 0.4.
  - esports.gg S30 tier list (data "August 24", year inferred 2026): Axle 25.2 pick / 49.0 win; Loba 22.8 / 50.3; Seer 11.0 / 49.5; Pathfinder 9.3 / 50.0.
- Rank matters a lot. Master+Predator (EsportsTales, Feb 2025, S23): Horizon 6.5, Conduit 2.2, Vantage 0.4, Catalyst 0.7. Those are much higher than the all-rank figures for the same legends (Horizon ~1.5%, Conduit ~1.4%, Vantage ~1.5% in S26). Ash was 28.1% in Predator lobbies (GameRiv S26) against about 18-20% overall.
- Event-linked observations:
  - Ash: became most picked after S24 buffs (new Predator's Pursuit passive). Stayed top through S26 at roughly 18-23%. Patch 26.1 nerfed her after ~20% pick rate; no post-nerf pick rate was found.
  - Revenant: pick rate surge to 16.4% (ALS, all ranks) after a Skirmisher to Assault class change. The date is DISPUTED (see Contradictions).
  - Wraith: a nerf (S8 per summary) dropped her from highest to fourth highest, per designer Daniel Klein. She later recovered to 11.7% after the Escape update. In S16 she was 11.6 against Octane 11.2 and Pathfinder 10.8.
  - Crypto: the S12 rework did not lift pick rate. He sat at the bottom at ~1.9% (Rampart 1.4%).
  - Bloodhound: S28 buffs failed to lift mid/high-tier use (EA designer's notes, qualitative). After the S30 rework, overall 9.9% but ~1.3% Plat, 0.8% Diamond, 0.5% Master/Pred. S30 nerf came <1 month into the season; no post-nerf pick rate found.
  - Caustic and Bangalore were buffed in S26. Sportskeeda shows them at 10.3 and 11.7 post-buff, but Setup.gg shows 7.9 and 6.5 (conflict).
  - Vantage: S24 "highest win rate" of 62.7% at only ~0.4% pick rate (tiny-sample artefact).
  - Horizon, Conduit and Catalyst: no buff/nerf-linked before/after pairs found.

## Quantitative data
See JSON. Dataset legend_pick_rates holds every snapshot above, with scope, rank tier, window end, tracker and population notes. Dataset legend_performance holds win rates (S30 esports.gg x4, Vantage S24, Bangalore S26, thespike undated x2).

## Source references
- https://dotesports.com/apex-legends/news/all-apex-legends-character-pick-rates
- https://destructoid.com/apex-legends-pick-rates-ranks-continue-to-dominate-by-pathfinder-lifeline-octane
- https://www.sportskeeda.com/esports/apex-legends-pick-rates-all-legends-tierlist-may-2025
- https://www.sportskeeda.com/esports/apex-legends-season-24-split-2-5-legends-highest-pick-rate
- https://www.sportskeeda.com/esports/apex-legends-season-24-5-legends-highest-win-rate
- https://www.sportskeeda.com/esports/ash-tops-pick-rate-chart-apex-legends-season-26-despite-caustic-bangalore-buff
- https://www.sportskeeda.com/esports/revenant-s-pick-rate-surges-latest-apex-legends-update
- https://www.setup.gg/news/apex-legends-season-26-meta-picks-and-top-picks/
- https://gameriv.com/top-10-meta-characters-in-apex-legends/
- https://gameriv.com/apex-legends-character-pick-rate/
- https://esports.gg/news/apex-legends/apex-legends-ash-nerf-season-26-patch-26-1/
- https://esports.gg/news/apex-legends/ash-becomes-most-picked-legend-after-apex-season-24-buffs
- https://esports.gg/guides/apex-legends/apex-legends-pick-rates/
- https://esports.gg/guides/apex-legends/apex-legends-tier-list/
- https://www.thespike.gg/apex-legends/legends/apex-legends-pick-rates
- https://esportstales.com/apex-legends/most-played-characters-and-tier-list
- https://allthings.how/?p=101655
- https://www.ea.com/games/apex-legends/news/30-0-designers-notes (and .../28-0-designers-notes)
- https://dotesports.com/apex-legends/news/apex-legends-nerf-axle-bloodhound-seer-abilities-season-30
- https://dexerto.com/apex-legends/apex-legends-dev-confirms-wraith-is-no-longer-the-most-popular-legend-1518597
- https://www.dexerto.com/gaming/wraith-most-popular-apex-legends-pick-again-1719557/
- https://dexerto.com/apex-legends/cryptos-rock-bottom-apex-legends-pick-rate-could-force-respawn-into-another-buff-1787324
- https://afkgaming.com/esports/guide/apex-legends-season-16-pick-rates-wraith-overtakes-octane-for-number-one-spot
- Found but not mined for numbers (candidates for a follow-up agent): si.com top-10 most picked, gfinityesports pick-rate pages, dexerto S23 pick rates, ggrecon S20/S21, afkgaming S15/S19 and maggie/newcastle, esports.net pick-rates-by-rank, sportskeeda S21/S12 pages, gameriv "2025 meta" page, destructoid Revenant best-win-rate page.

## Evidence quality
All rows are THIRD_PARTY (tier 9) except where marked DISPUTED, ESTIMATE, UNAVAILABLE, or one OFFICIAL_CONFIRMED qualitative row (EA designer's notes, tier 1). Every number was relayed by a search summary rather than read from the page. Observation windows are mostly unknown (only "accurate as of" end dates for Dot Esports and the S30 table). Sample sizes are never stated, so sample_size is null throughout. Season labels follow the outlets and were not cross-checked against EA's official season list.

## Contradictions
- Sportskeeda S26 (Ash 18.4, Bangalore 11.7, Caustic 10.3) vs Setup.gg S26 (Ash 19.6, Caustic 7.9, Bangalore 6.5): DISPUTED rows kept for both.
- Horizon, Vantage and Conduit S26 small differences between Sportskeeda and GameRiv (1.4 vs 1.5, 1.6 vs 1.4, 1.3 vs 1.4).
- The Spike S21: Lifeline 10.2% in text against 6.8 in the table. The undated The Spike page gives Revenant and Alter an identical 21.5% pick rate.
- Revenant 16.4%: summary dates the update to July 2025, but sources point to the Season 18/early-2024 rework era (Game Informer 2024-01-30; "since the start of Season 18"). Unresolved.
- The Ash 19.6% figure appears for both S24 split 2 (Sportskeeda) and S26 (Setup.gg), so one may be a mix-up.
- The search summary said Pathfinder led S21 at 9.2%, but Destructoid's June 2024 ranked snapshot has Lifeline at 9.2%. No S21 source URL was retrieved, so no row was written.

## Historical coverage gaps
- No before/after pick-rate pairs for Horizon, Catalyst, Vantage, Conduit, Crypto (S12 only qualitative) or Bloodhound nerfs.
- No post-nerf Ash (26.1) figure.
- The S30 Bloodhound and Axle nerf outcomes and the S31 patches (Dec 2026 C.A.R./Nemesis/Crypto EMP) are not covered. Those belong to current-season agents.
- Thespike all-time table (2021 onward) contents not retrieved.
- Early seasons (S1-S10) and S12-S19 numeric tables were not mined.
- Win-rate / team-presence data are thin (8 rows).

## Limitations
Search summaries only, no page fetches; the summarizer sometimes merges snippets from different articles (e.g. the S21 mismatch above). Trackers (mostly ALS) cover a self-selected, mostly PC, API-linked population. Pick rate is not team presence or win rate. ALS's filter (rank, platform, mode) was rarely stated.

## Unresolved questions
- What are the exact windows and filters behind each outlet snapshot?
- When did the Revenant class change happen (July 2025, or the Season 18-20 era)?
- Which Season 21 source gave Pathfinder 9.2%?
- Did the 26.1 Ash nerf reduce her pick rate, and what do ALS rates look like for S30-S31 legends? Pull ALS history or archived snapshots to settle this.
