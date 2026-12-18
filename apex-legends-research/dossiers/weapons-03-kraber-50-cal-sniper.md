# Weapons-03 dossier: Kraber, L-STAR EMG, Charge Rifle, Sentinel, Sheila, Volt, 30-30 Repeater, Bocek, Rampage, C.A.R.

**STATUS: SEVERELY INCOMPLETE.** The WebSearch tool has a shared budget (200 calls per turn across all agents). It was exhausted after the first search (Kraber stats). Nine of the ten weapons were never searched. Nothing was fabricated; gaps are recorded as `null` + `UNAVAILABLE`. This label should be re-run when search budget is available.

## Findings
- Season check: the current-season claim (Season 31 "Cipher", 2026-11-03) was NOT confirmed this session (no search reached it). A MetaBot page was described as reflecting Season 31, which is consistent but not official.
- Kraber (current, third-party): body 150, headshot 210 (unhelmeted, x1.4), legs 120, 4-round magazine (no extension), ~25 RPM (Liquipedia/Gfinity, S17 guide).
- Reload conflict (DISPUTED): MetaBot lists 1.95 s tactical / 3.2 s empty; Dotesports (May 2025) and Gfinity (S17) list 3.2 s tactical / 4.3 s full. Both kept.
- Historical damage conflict: Liquipedia 140 body (280 head); Dexerto 145 body / 435 head / 116 legs (3.0x). Current 150/210. Direction suggests body-damage increase and a large headshot-multiplier reduction, but no patch, season or rationale was retrieved. Recorded as INFERENCE rows in `weapon_changes` (not confirmed patch changes).
- Introduction seasons and approximate season-start dates for all ten weapons come from the task brief/memory (RECALL_UNVERIFIED, structural).

## Quantitative data
See `/home/user/Australia-Game-/apex-legends-research/raw/weapons-03-kraber-50-cal-sniper.json`: weapons 10, weapon_stats 69 (about 15 Kraber rows with values; 54 UNAVAILABLE placeholders for core metrics of the other nine weapons), weapon_changes 2 (inferred), loot_pools 10 (Kraber launch care package from memory; others UNAVAILABLE).
Kraber DPS/TTK inputs available: damage per shot (150 body), fire interval (~2.4 s from 25 RPM), mag 4, reload (disputed). Pellets/burst: single shot, no burst (structural, not recorded).

## Source references
- https://metabot.gg/en/apex-legends/weapons/kraber
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- https://liquipedia.net/apexlegends/Weapons
- https://www.dexerto.com/wikis/apex-legends/weapons/sniper-rifle/kraber-50-cal-sniper/
- https://www.gfinityesports.com/guides/apex-legends-kraber-weapon-guide-damage-replica-bullet-drop-ammo-skins-location-scope-onse-shot
- https://apexlegends.fandom.com/wiki/Kraber_.50-Cal_Sniper ; https://apexlegends.wiki.gg/wiki/Kraber (returned by search, content not summarised)

## Evidence quality
Tier 8-9 only (wikis/guides). No official EA patch notes retrieved for any weapon. Only the first search returned summaries; no snippet text of the wikis themselves was read.

## Contradictions
Kraber tactical/empty reload (1.95/3.2 vs 3.2/4.3); historical body damage 140 vs 145 vs 150; headshot values 280 / 435 / 210.

## Historical coverage gaps
All patch-by-patch buffs/nerfs for all ten weapons; all loot pool moves (floor, care package, crafting, vaulting); Sheila's ability-weapon status; meta eras (public, ranked, ALGS); attachment/hop-up interactions (e.g. Kraber takes no mag; L-STAR, Volt, Charge Rifle energy-ammo interactions; Sentinel shield-cell charge; Bocek Shatter Caps / Deadeye's Tempo, 30-30 Deadeye's Tempo, C.A.R. dual ammo) - none retrieved so not asserted. No meta-era narrative is written, because none is evidenced.

## Limitations
Search budget exhaustion; third-party sources undated; Season 31 state not tied to EA's official page.

## Unresolved questions
Official current S31 stats for all ten weapons; the patch where Kraber's headshot multiplier changed; whether the Kraber reload was ever buffed to 1.95 s; loot pool history; ALGS/pro usage (needs retrieved stats; not from memory).
