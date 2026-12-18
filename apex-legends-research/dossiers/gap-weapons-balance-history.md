# Dossier: gap-weapons-balance-history

Scope: weapon balance history for R-301, Flatline, Havoc, Prowler, Peacekeeper, Wingman, Kraber, Volt, R-99, Alternator, Spitfire, Mastiff, Sentinel, Triple Take. Datasets: weapon_changes (62 rows), patches (10 rows). 12 WebSearch calls used (budget cap). Data: raw/gap-weapons-balance-history.json

## Findings
- R-301 body damage: 14 -> 13 (S16 Revelry, with wider AR hip-fire spread); 13 -> 14 (S24 Takeover, official); 14 -> 15 (S27.1 Amped midseason, 6 Jan 2026).
- Flatline: 18 -> 19 (Takeover, official); 19 -> 20 (S27.1). EA Designer's Notes rationale: R-301 and Flatline lagged specialised weapons in Encounter Win Rate; aim to lower TTK across shield breakpoints.
- Havoc: Takeover care-package Havoc 18 -> 21 body, beam 53 -> 70 (official). Turbocharger removal reported for S4 (GameSpot) and for S22 midseason/Split 2 (Dot Esports, Sportskeeda) - timeline unresolved. S25 nerf: more recoil, smaller projectile, back to floor.
- Prowler: burst 15 -> 14 per bullet in patch 1.78 (S10); later restored to 15 (undated); S27.1 Selectfire 16 -> 17 reported, burst delay direction disputed.
- Wingman (2019-03-06 first balance patch): RoF 3.1 -> 2.6, Skullpiercer 2.5 -> 2.25, availability cut; baseline headshot multiplier 2.15 -> 2.1 in an undated patch; April 16 2019 (v1.1.1) nerf with no numbers; S19 buff.
- Peacekeeper: nerfed in the March 2019 patch, Dec 2019 server patch (bolt size, spread); EA S28.1 developer post says it was out of the game 2 seasons, super-buffed one split, then triple-nerfed.
- Kraber S13 (Saviors): headshot multiplier 3.0 -> 2.0, damage 145 -> 140; S27.1 enabled care-package attachment compatibility (infinite ammo route).
- R-99: 11 baseline; 12 (S16); back to 11 with C.A.R. at S19 midseason; S22 Split 2 buff (values not retrieved).
- S12 "secret" nerfs to Volt, R-99, Prowler, Alternator reverted within hours.
- S13: Spitfire 19 -> 18, purple/gold mag 55 -> 50, barrel slot removed; Mastiff per-pellet 11 -> 14, ammo 6 -> 4, moved to crate; Triple Take/Sentinel reductions (metric unclear).
- S31 Cipher: Dec 9 2026 C.A.R. 14 -> 13 (third-party only); Nemesis mag/recoil nerf; Dec 10 hotfix Crypto EMP full-shield damage 50 (not a weapon row). Official Cipher notes URL exists (dated 2 Nov 2026) but weapon contents not seen.

## Quantitative data
See weapon_changes rows; each is atomic with season_id, patch_id (null where date unknown), pct_change computed where both numeric.

## Source references
- https://www.ea.com/games/apex-legends/news/takeover-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/amped-midseason-designer%e2%80%99s-notes/13100020
- https://ea.com/games/apex-legends/news/live-balance-update-march-2019
- https://www.ea.com/en-gb/news/saviors-patch-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/let%e2%80%99s-talk-about-weapons-and-legend-meta-s28-1/13318215
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes
- Third party: sportskeeda (S16 R-301, S22 split 2, S25), si.com (S16 notes, Ignite midseason), dexerto (S12 secret nerfs, S13 Kraber, S14, v1.1.1), charlieintel, comicbook, gamespot (S4 Havoc, S13, Peacekeeper), pley.gg, allthings.how, dotesports, games.gg, liquipedia, ginx.tv, upcomer.

## Evidence quality
Search tool returns summaries, not full pages; official ea.com URLs were returned but quoted text came via summaries. OFFICIAL_CONFIRMED is therefore applied only where the summary quoted patch-note phrasing tied to an EA URL (Takeover, March 2019, Saviors, Amped/27.1 designer notes). Many season launch dates (S13 2022-05-10, S16 2023-02-14, S24 2025-02-11) and the Ignite midseason date are recalled/estimated and flagged in evidence_note.

## Contradictions
- Havoc Turbocharger removal: S4 (GameSpot) vs S22 (Dot Esports / Sportskeeda); also 22.1 vs 22 Split 2 labels. Marked DISPUTED.
- Prowler 27.1 burst delay: Dot Esports (reduced) vs Pley (reverted). DISPUTED.
- R-301/Volt crafter swap: attributed to S19 midseason in one summary, undated in another. DISPUTED.
- Nemesis Dec 2026 nerf: magazine -4 vs recoil change. DISPUTED.
- C.A.R. 11 (S19) vs 14 (S31): intermediate buffs not retrieved, so not a conflict but an unexplained gap.
- Triple Take 600->500 and Sentinel 400->350 labelled "damage" in the summary but too large for per-shot damage; metric label uncertain.

## Coverage gaps
Seasons 2-3, 5-9, 11, 14-15, 17-18, 20-23, 26, 28-30 largely uncovered; Volt, Alternator, Sentinel, Triple Take, Spitfire have few numeric rows; Havoc/Kraber/Peacekeeper S4-S12 changes missing; official Cipher (S31) weapon numbers not retrieved; no developer rationale beyond S27.1 and S28.1; no wiki "Balance changes" page content retrieved.

## Limitations
Search budget (12) prevented per-weapon per-season sweeps. Wiki and tracker pages are not fetchable. Numbers from third-party summaries may be misreported.

## Unresolved questions
- Exact date/season of the Prowler restore to 15, Wingman 2.15->2.1, Kraber "Old Ways" buff.
- Whether Havoc Turbocharger was reintroduced between S4 and S22.
- Official Dec 9-10 2026 wording for C.A.R./Nemesis/Crypto EMP.
- Whether the S12 secret nerf values were ever published.
