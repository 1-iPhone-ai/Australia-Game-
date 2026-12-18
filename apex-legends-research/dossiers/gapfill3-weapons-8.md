# gapfill3-weapons-8 dossier: Kraber, Triple Take, EPG-1, Sheila (S31 base stats)

Date: 2026-12-18. WebSearch used: 11 of 11. No official patch-note numbers were retrievable; EA Cipher patch-note URLs were returned but their weapon tables were not shown in snippets.

## Findings
- Kraber: MetaBot S31 (game files) re-confirms existing rows (150 body / 210 head / x1.4 / 120 legs / 1.95s tactical / 3.2s empty / 4-round mag, 4 with best mag). New: draw time 1.2s. A Dotesports S20-era table (140/280/112, reload 3.2/4.3) corroborates the older 140 body value and shows the 2.0x headshot era; current values are higher body, lower head (see weapon_changes, season of change not found).
- Triple Take: no S31 numbers found. Gfinity (2022) 78 RPM = 1.3 rps; magazine list 18/21/24/27 is pellet count, i.e. 6/7/8/9 shots, which resolves the earlier 12-vs-6 dispute in favour of 6 (S30 Split 2 raised blue 8->9, consistent with lvl2 = 8 before). Upcomer states 3 pellets. Launch-era 138 head / mag 5 recorded as DISPUTED historical. Rapid Sniper Stock multiplier 1.2x->1.1x in Cipher reported by an unidentified third-party write-up.
- EPG-1: no firing numbers found. Single-fire, infinite ammo (no mag/reload), direct hit >100 damage (lower bound), splash exists, mythic special weapon from Rift Relics; Sportskeeda places introduction in S23 Split 2, existing weapons.json says S23 / 2024-11-05 (no weapons row emitted; split nuance only).
- Sheila: wiki.gg ability page states 20 rps; S11 TTK sheet gives 14 body / 22 head (not confirmed for S31). Thespike lists "28, 14, 14, 150" with unlabelled columns (not used). Mag described as one high-capacity magazine, no number. Ramped Up upgrade improves spin-up 20% (existing row).

## Quantitative data (rows emitted)
| Weapon | Metric | Value | Status | Note |
|---|---|---|---|---|
| kraber | draw_time_s | 1.2 | THIRD_PARTY | MetaBot S31 |
| kraber | body_damage | 140 (S13-era) | CORROBORATED | Dotesports + Liquipedia; superseded by 150 |
| kraber | headshot_damage / leg_damage | 280 / 112 (hist.) | DISPUTED | vs 210 / 120 current |
| kraber | headshot_multiplier | 2.0 (hist.) | CALCULATED | 280/140 |
| triple-take | rate_of_fire_rps | 1.3 | THIRD_PARTY | 78 RPM / 60 |
| triple-take | mag_base / lvl1 / lvl2 / lvl3 | 6 / 7 / 8 / 9 | CORROBORATED / CALCULATED | pellet list /3 |
| triple-take | headshot_damage | 138 (launch-era) | DISPUTED | vs 111 |
| triple-take | mag_base | 5 (launch-era) | DISPUTED | |
| triple-take | pellets | 3 | THIRD_PARTY | |
| epg-1 | fire_mode | single-fire | THIRD_PARTY | |
| epg-1 | body_damage | >100 (lower bound 100) | ESTIMATE | direct hit |
| sheila | rate_of_fire_rps | 20 | THIRD_PARTY | |
| sheila | body / head damage | 14 / 22 (S11) | THIRD_PARTY | mult 1.571 calc |
weapon_changes: 4 Kraber (head 280->210, body 140->150, legs 112->120, mult 2.0->1.4; season undated) and 1 Triple Take (Rapid Sniper Stock 1.2x->1.1x, S31, low confidence).

## Source references
- https://metabot.gg/en/apex-legends/weapons/kraber
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- https://www.gfinityesports.com/article/triple-take-stats-dps-how-to-use-skins
- https://upcomer.com/triple-take-apex-legends-gun-guides/
- https://www.gameskinny.com/tips/apex-legends-gun-and-weapon-stats-guide/
- https://www.sportskeeda.com/esports/apex-legends-season-23-patch-notes-launch-royale-lifeline-revived-new-support-class-perks
- https://www.sportskeeda.com/esports/epg-1-apex-legends-how-get-use
- https://apexlegends.wiki.gg/wiki/Rampart/Mobile_Minigun_%22Sheila%22
- https://esports.gg/guides/apex-legends/apex-ttk-spreadsheet-for-season-11/
- https://esports.gg/news/apex-legends/apex-legends-cipher-patch-notes-all-buffs-and-nerfs-in-season-31/
- EA Cipher notes (returned, numbers not visible): https://www.ea.com/games/apex-legends/news/cipher-patch-notes

## Evidence quality
All third-party (tiers 6-9); search summaries only, pages not opened. No OFFICIAL_CONFIRMED rows.

## Contradictions
- Kraber 140/280/112 (S20-era) vs 150/210/120 (S31): treated as a historical change; MetaBot newer.
- Triple Take mag: 12 / 6 / 5 / pellet-list 18-27 (6-9 shots) / Mobile 21-33; headshot 111 vs 138; body 69 vs 63.
- EPG-1 introduction: S23 launch (catalog) vs S23 Split 2 (Sportskeeda).
- Sheila rate: wiki.gg page possibly Mobile variant.

## Historical coverage gaps / Limitations
No S31 Triple Take damage, reloads; no EPG-1 rps, splash, projectile speed; no Sheila mag, reload, S31 damage; Kraber ADS time, projectile speed, season of the 150/210 change. Search snippets only.

## Unresolved questions
Did Cipher (S31) change any of these four weapons beyond the Rapid Sniper Stock note? Check EA Cipher notes page and wiki.gg weapon pages directly.
