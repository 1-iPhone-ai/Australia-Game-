# gapfill2-ranked-history dossier

Date of research: 2026-12-18. 12 WebSearch calls used (budget cap 12). All retrieval was through search-result summaries; no page body could be fetched. Output: `raw/gapfill2-ranked-history.json` (22 ranked_rules, 11 ranked_distribution, 7 matchmaking_changes).

## Findings
- **S12 Defiance**: max kill/assist RP per match cut 175 -> 125 (Dexerto + second outlet, CORROBORATED). Partial placement table: 1st 125 RP (+15 per K/A), 2nd 95 (+11), 3rd 70 (+8); per-K/A bonus decays to +1 at 10th; base 10 KP per kill/assist. Ranked maps Split 1 Olympus, Split 2 Kings Canyon (single summary).
- **S13 Saviors**: kill RP cap removed; per-kill value decays after ~3 kills; kill gains reduced below 10th (EA page summary).
- **S17 Arsenal**: season-long ranked, no splits, LP replaced RP, provisional matches (SI summary). Tension with existing row rr-009 labelled RP.
- **S19 Ignite**: Promotional Trials: 5 games to complete one of 3 trials after reaching the top of a rank band (12,999 LP cap example); harder at higher ranks; larger LP loss on failure; no trials in provisionals; no mid-season reset. Later easing for Platinum and below on "December 20" (year inferred as 2023).
- **S20 Breakout**: RP replaced LP, everyone reset to 1 RP, provisionals and promo trials removed, splits returned, kill RP 10 (20th-11th) to 26 (1st), level 20 requirement.
- **S26 Showdown**: Drop ship removed from ranked, Drop Zones introduced, placement emphasis, Ranked Auras; Challenger bonus conflict (+15% vs +50%); EA says tuning lowered Diamond/Master populations.
- **S29 Overclocked**: Diamond+ solo-queue-only was a TEST (announced 2026-06-08; live 2026-06-30 to ~2026-07-13), not a permanent rule; corrects existing RECALL rows. EA 2026-09-30 results: ranked play dropped among social players; big changes land S31/S32.
- **S31 Cipher**: legend bans: single-source (pley.gg) count of 2 per match, one request per player, weighted random draw; ban phase and Drop Zone deployment apply to matches containing Diamond+ players. Roadmap: scoring adjustments, UI clarity, S32 Iron/Emerald/Grandmaster.
- **S4-S9**: EA ranked announcement URLs located (ranked-series-3-details, -4-details, season-6/7/8-ranked, legacy-ranked) but bodies not retrieved; recorded as UNAVAILABLE leads.

## Quantitative data
- S12: KP cap 175 -> 125; placement 125/95/70 with K/A bonus 15/11/8.
- S20: kill RP 10 -> 26 by placement band.
- S27 Dec 2025 (Esports Tales): Rookie 1.43, Bronze 8.02, Silver 15.75, Gold 24.12, Platinum 40.29, Diamond 10.12, Master 0.01 (suspect), Predator 0.24 (sum 99.98).
- S26 mid-season Diamond III 0.9% (already in dataset). S25 and S28 distributions UNAVAILABLE.

## Source references
- https://dexerto.com/apex-legends/apex-legends-season-12-rank-changes-placement-points-max-kill-kp-1758052
- https://upcomer.com/what-do-apex-legends-season-12-defiances-changes-mean-for-ranked
- https://www.ea.com/games/apex-legends/apex-legends/news/saviors-ranked-update
- https://www.si.com/esports/apex-legends/ranked-changes-for-apex-legends-season-17-arsenal
- https://gameriv.com/apex-legends-season-19-ignite-ranked-changes/ ; https://videogames.si.com/guides/apex-legends-ignite-ranked-changes
- https://videogames.si.com/news/apex-legends-season-20-breakout-ranked-reset-changes ; https://kotaku.com/apex-legends-ranked-season-20-changes-rp-lp-mmr-trials-1851225999 ; https://gameleap.com/articles/apex-legends-season-20-all-ranked-matchmaking-changes
- https://esports.gg/news/apex-legends/apex-ranked-changes-season-26/ ; https://www.sportskeeda.com/esports/ranked-changes-apex-legends-season-26-new-drop-zones-kp-adjustment-entry-point-changes ; https://www.dtgre.com/2025/08/apex-legends-season-26-ranked-changes-explained.html
- https://allthings.how/apex-legends-diamond-solo-queue-only-ranked-test-explained/ ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-matchmaking-test-results---09302026/13761856
- https://pley.gg/?p=66027 ; https://www.ea.com/games/apex-legends/news/ranked-roadmap-31-32
- https://www.esportstales.com/apex-legends/rank-distribution-and-percentage-of-players-by-tier

## Evidence quality
Mostly tier 9 news summaries relayed through the search tool. EA URLs appeared in results but their text was not readable, so OFFICIAL_CONFIRMED is used only where the result summary clearly reflected an EA page and is noted as summary-level. Treat all numbers as needing a second look at primary text.

## Contradictions
- S26 Challenger bonus: +15% vs +50%.
- S27 Esports Tales table: Master 0.01% < Predator 0.24%.
- S17 LP (Arsenal) vs existing RP-labelled placement table; S17 "no splits" vs S20 "splits returned" is consistent but S12 split-map claim unverified.
- Existing mm-004 ("nothing fundamentally wrong") vs summary of 2026-09-30 results (social ranked play dropped; changes in S31/32).
- Existing mm-007/rr-021 (RECALL: Diamond+ solo-only) corrected: it was a test.
- S31 ban count 2 (pley.gg) not confirmed by EA text.

## Historical coverage gaps
S4-S11 scoring, entry costs and placement tables (URLs only); S12-S16 full tables and split resets; S14-S16, S18, S21-S25, S27-S28, S30 ranked rules; S19 trial exact conditions; S31 level gate beyond existing Level 20 row; per-tier distributions for most seasons; any numbers for S30/S31 Split 2 resets.

## Limitations
Search returns summaries, not page bodies; summaries occasionally mislabel seasons or flag dates incorrectly. Season launch dates for S19 and S20 rest on summaries.

## Unresolved questions
Exact S31 ban count and ban timer; whether Account Level 20 gate still holds; S26 Challenger bonus value; true S27 Master share; entry-cost season for "Bronze IV 15 / Master 75"; S12 split map order.
