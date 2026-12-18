# gapfill3-weapons-5 dossier: Mastiff, Peacekeeper, EVA-8 Auto, Mozambique (S31 base stats)

Date of research: 2026-12-18. Searches used: 10 of 11. WebFetch of metabot.gg failed (host not in session network allowlist), so every figure comes from search-result summaries only; MetaBot pages were not read directly.

## Key findings
- MetaBot (S31-labelled, game-file data) is the only S31 stat source returned. It gives per-pellet x pellet-count values for all four shotguns.
- No official EA page returned numeric base stats. The official Cipher notes (ea.com, published 2026-11-02, S31 begins 2026-11-03) only say Peacekeeper rate of fire was increased and Shotgun Bolts now improve both rechamber rate and rate of fire. No number is stated, so Peacekeeper S31 rate of fire is UNAVAILABLE.
- Headshot multiplier appears removed (1.0x) for Mastiff and EVA-8 (MetaBot S31 head = body; Dot Esports note).
- Many stats conflict with older wiki values (see Contradictions). All such pairs are DISPUTED with both rows kept (existing rows in weapon_stats.json plus new rows).

## Quantified stats (rows emitted; rps = RPM/60)
| Weapon | Stat | Value | Status | Source |
|---|---|---|---|---|
| Mastiff | rate_of_fire | 1.1 rps (66 RPM) | CORROBORATED | MetaBot S31 + Liquipedia |
| Mastiff | rate_of_fire (Dexerto Apr 2026) | 1.317 rps (79 RPM) | DISPUTED | Dexerto |
| Mastiff | body_damage | 95 (19x5, MetaBot, existing row); 88 (Dexerto 2026-04-20) | DISPUTED | |
| Mastiff | pellets | 5 | THIRD_PARTY | MetaBot |
| Mastiff | headshot_damage / multiplier | 95 / 1.0 (vs old 112) | DISPUTED / CORROBORATED | MetaBot, Dot Esports |
| Mastiff | tactical_reload | 1.7 s (unsplit "reload time") | THIRD_PARTY | Dexerto |
| Mastiff | mag_base | 5 | existing row | |
| Peacekeeper | pellets | 9 (11 dmg each = 99) | CORROBORATED | Liquipedia, wiki.gg, MetaBot |
| Peacekeeper | headshot_damage | 99 (MetaBot) vs 121 (Liquipedia) | DISPUTED | |
| Peacekeeper | mag_base | 5 | CORROBORATED | MetaBot, Liquipedia |
| Peacekeeper | rate_of_fire | not stated (S31 buff, no number) | UNAVAILABLE | EA Cipher notes |
| EVA-8 Auto | body_damage | 56 (7x8) vs 48 (Dotesports S25) | DISPUTED | MetaBot |
| EVA-8 Auto | pellets | 8 | THIRD_PARTY | MetaBot |
| EVA-8 Auto | headshot_damage / multiplier | 56 / 1.0 | CORROBORATED | MetaBot, thespike |
| EVA-8 Auto | rate_of_fire | 2.8 rps (168 RPM) | THIRD_PARTY | MetaBot |
| EVA-8 Auto | reloads | 1.15 s / 2.3 s empty | THIRD_PARTY | MetaBot (ambiguous labelling) |
| EVA-8 Auto | mag_base | 8 | existing row | |
| Mozambique | pellets | 3 | THIRD_PARTY | MetaBot |
| Mozambique | body_damage | 51 (17x3) vs 45 | DISPUTED | MetaBot |
| Mozambique | headshot_damage | 63 (21x3) vs 54/57/60 | DISPUTED | MetaBot |
| Mozambique | rate_of_fire | 2.8 rps (168 RPM, suspect) vs 2.2/2.3 | DISPUTED | MetaBot |
| Mozambique | mag_base | 5 (MetaBot + Dotesports) vs 6 | CORROBORATED | |

Not found for any weapon: mag_lvl1-3, ads_time, projectile_speed, burst/charge/spin_up. Mastiff draw time 0.5 s (MetaBot) has no contract metric and is not emitted.

## weapon_changes (4 rows)
Peacekeeper rate-of-fire buff and Shotgun Bolt interaction (official Cipher notes, no numbers); Akimbo Mozambique pellet damage 17 -> 18 (Gaming Route/Pley, corroborated); EVA-8 Double Tap Trigger removed (Apex Ranked, third party).

## weapons
Peacekeeper release 2019-02-04 (launch, S00) per Liquipedia; fills a null release_date. Mastiff, Mozambique, EVA-8 release dates not stated in any result (existing S00 recall rows unchanged).

## Contradictions
- Mastiff body 95 (MetaBot S31) vs 88 (Dexerto 2026-04-20) vs 90 (Dotesports S25); RPM 66 vs 79.
- EVA-8 body 56 vs 48; Liquipedia summary "54 (9x8)" is internally inconsistent.
- Mozambique: MetaBot row shares 168 RPM/1.07 s TTK with EVA-8 so is probably partly mis-extracted. The Akimbo 17->18 change supports a 17 pellet base.
- Peacekeeper: wiki.gg says 12/pellet (135 total) after 2025-02-11 while MetaBot S31 and Liquipedia say 11/pellet (99). One outlet places the Peacekeeper rate buff on a 2026-12-09 update, others in the Cipher launch notes.

## Gaps
Official numeric S31 values for all four; Peacekeeper S31 RPM; all magazine attachment levels; ADS times; projectile speeds; Mastiff/Mozambique/EVA-8 release dates; direct read of metabot.gg pages (blocked network).

## Sources
- https://metabot.gg/en/apex-legends/weapons/mastiff , /eva-8 , /weapons
- https://www.dexerto.com/wikis/apex-legends/weapons/shotgun/mastiff-shotgun/
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes
- https://liquipedia.net/apexlegends/Peacekeeper ; https://apexlegends.wiki.gg/wiki/Peacekeeper
- https://gamingroute.com/apex-legends-season-31-cipher/ ; https://apexranked.com/apex-legends-season-31-patch-notes ; https://paxjax.com/blog/best-apex-legends-weapons-season-31-tier-list/
