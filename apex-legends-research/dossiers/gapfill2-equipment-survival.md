# gapfill2-equipment-survival: Equipment, armor, healing, crafting and loot evolution

Run date 2026-12-18. 12 WebSearch calls used (cap). No direct fetches. Rows: equipment 14, equipment_changes 42, loot_pools 21, gameplay_changes 21 (raw/gapfill2-equipment-survival.json). All evidence is from search-result summaries; no page was read in full.

## Findings
- **Evo Shield origin corrected.** Evo Shields debuted as a limited-time Deja Loot LTE item and Respawn announced in March 2020 (Season 4) that they would stay in Ranked, Play Apex and LTMs. The existing recall row (S05) is wrong. One result claims Evo Shields were "originally added in Season 6"; this is treated as inaccurate (S6 made ALL armor Evo; EA's post says all-Evo stays, HP reverted to pre-S6 values).
- **Armor lineage:** S04 Evo (limited then permanent) -> S06 all-Evo, -25 HP experiment reverted -> S20 Breakout: no floor body shields, Legend Armor with Evo levels, Shield Cores from death boxes, Evo Harvester/Cache -> S24 Takeover: leveling capped at Purple/Level 3 (100), red only via Mythic Armor Upgrade Helmet, white/blue/purple helmets and helmet headshot reduction removed, regen items adjusted -> S28 knockdown shields off the floor/scaled to Legend Level; S28 notes also change backpacks -> S30 Gold Backpack removed from loot pool. The only "armor rework" found in S27-S31 era is S24; none found for S9, S11, S22, S23, S27 or S31 (absence not proven).
- **S20 Evo thresholds (new):** 450 / 1,350 / 2,000 Evo points for Levels 2 / 3 / 4 (GameSpot); Legend Upgrades at Levels 2-3 only; Shield Core upgrade overcharges armor for 30 s.
- **Healing items (older-guide values):** Syringe 25 HP / 5 s; Med Kit 100 HP / 8 s; Phoenix Kit 100 HP + 100 shield / 10 s; Shield Cell 25 / 3 s; Shield Battery 100 / 5 s. S24 sped items up (no numbers); S29 added Chain Healing (existing).
- **Backpacks (S04 System Override):** base inventory 8 -> 10; Common 12, Rare 14, Epic 16, Gold 16 with passive; grenade stack 2 -> 1. Guardian Angel/self-revive moved around in S14 (details conflict). Gold Backpack removed from loot pool in S30 Marked notes (snippet).
- **Mobile Respawn Beacon:** first an LTE item (Lost Treasures vs Armed and Dangerous Evolved - sources differ; Lost Treasures patch 2020-06-23 is S05), added to ranked/casual duos+trios July 2020 (S05).
- **Crafting:** introduced Season 6 (EA "Get Crafty in Season Six"); resolves the previously "unresolved" introduction. S12 weapons returned (Med Kit 20 -> 15 materials, Kinetic Feeder); S14 Wingman and C.A.R. removed, RE-45 and Devotion added, mags 35 materials; S20 complete rework (EA); SI says one use per match and free (not confirmed against EA).
- **Care package / Arsenal:** S24 Arsenals added (random ammo type per match); S24 care-package section mentions Peacekeeper and R-99 returning to floor (ambiguous); S25 Arsenals give two ammo blocks per pickup and ammo respawn 10 -> 20 s pre-reset, 10 s post-reset (EA); S31 adds Stronghold mid-game loot, care package drop timing changes (no detail), Akimbo Wingman in floor loot and Heavy Arsenals. No "Heavy Arsenal" S28/S30 change found.
- **Grenades:** Frag outer radius 320 -> 350, inner 96 -> 125 (S18, EA); Thermite VFX adjusted S18; Thermite damaged doors from ~June 2019; Arc Star could no longer stick to friendly Crypto drones (S8); S25 mid-season change: Arc Star explosion reduces momentum airborne/sliding.

## Quantitative data
| Item | Value | Status |
|---|---|---|
| Syringe | 25 HP, 5 s | CORROBORATED |
| Med Kit | 100 HP, 8 s | CORROBORATED |
| Phoenix Kit | 100 HP + 100 shield, 10 s | THIRD_PARTY |
| Shield Cell / Battery | 25 in 3 s / 100 in 5 s | CORROBORATED |
| Evo Lv2/3/4 (S20) | 450 / 1350 / 2000 EP | THIRD_PARTY |
| Shield Core overcharge | 30 s | THIRD_PARTY |
| Backpack slots (S04) | base 10; 12/14/16 | OFFICIAL (summary) |
| Frag radius S18 | 320->350 outer (+9.4%), 96->125 inner (+30.2%) | OFFICIAL (summary) |
| Knockdown shield Lv1-3 | 200/450/750 HP | DISPUTED vs 100/250/750 absorbed |
| Evo S4 thresholds | 0/100/300/500 dmg | DISPUTED vs 50/125/250/500 (S6) |

## Source references
- https://apexlegends.wiki.gg/wiki/Evo_Shield
- https://dexerto.com/apex-legends/evo-shields-made-permanent-in-apex-legends-following-system-override-event-1342389
- https://upcomer.com/respawn-announces-that-evo-shields-are-remaining-in-apex-legends
- https://ea.com/games/apex-legends/news/season-6-armor-changes
- https://gamespot.com/articles/apex-legends-all-legend-upgrades-and-shield-cores-explained/1100-6521025/
- https://www.ea.com/games/apex-legends/news/breakout-patch-notes
- https://www.ea.com/games/apex-legends/news/takeover-patch-notes ; https://www.ea.com/en-gb/games/apex-legends/news/takeover-game-updates ; https://vip-develop.dotesports.com/?p=1507265
- https://www.ea.com/games/apex-legends/apex-legends/news/prodigy-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/28-0-designers-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884 ; https://gameriv.com/apex-legends-season-31-patch-notes/
- https://rankedboost.com/apex-legends/shield-healing-items/ ; https://dotesports.com/?p=99568 ; https://www.gamepur.com/guides/apex-legends-healing-and-shields-items-list ; https://apexlegends.fandom.com/wiki/Regen
- https://ea.com/games/apex-legends/news/system-override-patch-notes ; https://primagames.com/?p=41363
- https://ea.com/games/apex-legends/news/season-6-crafting ; https://apexlegends.fandom.com/wiki/Crafting ; https://afkgaming.com/esports/guide/how-to-use-replicators-in-apex-legends ; https://videogames.si.com/news/apex-legends-season-20-crafting-points-replicators-changes
- https://comicbook.com/gaming/news/apex-legends-respawn-feature-now-in-every-game-mode ; https://wegotthiscovered.com/?p=919281
- https://apexlegends.wiki.gg/wiki/Knockdown_Shield ; https://dotesports.com/apex-legends/news/apex-self-resurrection-ability-removed-season-14
- https://www.ea.com/en-au/news/resurrection-patch-notes ; https://ea.com/games/apex-legends/news/season-8-patch-notes ; https://esports.gg/news/apex-legends/everything-you-need-to-know-about-ordnances-in-apex-legends

## Evidence quality
Search-summary only. Official EA URLs appear but pages were not read, so "OFFICIAL_CONFIRMED" rows rest on summary text; several note this. Healing/backpack numbers come from older guides; valid-from seasons not established. Per-tier shield HP for S04/S06/S20 white/blue/purple remains unconfirmed (50/75/100 recall only).

## Contradictions
- Evo origin: S04 LTE/permanent (Mar 2020) vs "originally added S06" vs earlier recall S05.
- Evo thresholds: S4 0/100/300/500 vs S6 GamesRadar 50/125/250/500.
- Knockdown shield 200/450/750 HP vs 100/250/750 absorbed (GamePressure).
- Guardian Angel (S14): gold backpack -> gold knockdown shield vs replacing self-revive generally.
- Mobile Respawn Beacon debut event: Lost Treasures vs Armed and Dangerous Evolved.
- S20 crafting rework details: EA (complete rework, more weapon variety) vs SI (one use per match, free, minimal menu).
- Shield Core transfer rules (existing DISPUTED row) remain unresolved. A guide's "S18" Frag figure is consistent with Resurrection (not a real conflict).

## Historical coverage gaps
S9/S11/S22/S23/S27 armor and healing details; item-level healing times after S24; Evo threshold changes after S20 (e.g. S24 Level 3 cap thresholds); S28 knockdown shield and backpack numbers; Gold backpack S30 rationale; care-package content history by season and Heavy Arsenal specifics; S31 Stronghold loot tiers and care-package timing numbers; per-season Replicator costs; Arc Star and Thermite damage by season; heat shield, Evo Cache/Harvester values; ring/bleed-through.

## Limitations
12-search budget; broad queries returned partial snippets; no wiki page bodies. Dates for System Override (2020-03-03), Thermite door damage (June 2019, month-level) and S28/S30 notes (Feb 9, Aug 3) are summary-derived.

## Unresolved questions
Did the S4 Evo shields use 25/50/100/125 HP? What are the Season 24+ use times for each healing item? What exactly changed for Knockdown Shields/Backpacks in S28? What is the S31 care-package drop-timing change? Is the S30 Gold Backpack removal permanent?
