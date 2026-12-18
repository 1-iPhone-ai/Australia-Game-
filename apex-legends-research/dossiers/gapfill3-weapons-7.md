# gapfill3-weapons-7 — S31 base stats: 30-30 Repeater, Bocek, Charge Rifle, Longbow DMR

Searches run: 11 of 11 (4 broad per-weapon, 3 metabot.gg-restricted, 2 patch-note, 2 Liquipedia/EA-restricted). WebFetch of metabot.gg failed (host not in the session's allowed network domains), so every figure comes from search-result summaries only.

## Findings
- The only S31-labelled stat source retrieved was MetaBot's S31 weapons table/pages. It gives: 30-30 43 body / 60 head / mag 6; Bocek 35 body / 53 head; Charge Rifle 75 body / 135 head / mag 6 (3 shots to down); Longbow 60 body / 108 head / 78 DPS / mag 6 (12 max).
- No official S31 patch-note result states a base-stat change for any of the four weapons. The only official S31 item touching them: the Rapid Sniper Stock rate-of-fire multiplier fell from 1.2x to 1.1x on the Longbow (weapon_changes row).
- MetaBot disagrees with older values already in the dataset for Bocek (35 vs 55), Charge Rifle (75/135 vs 90/115, mag 6 vs 8) and 30-30 headshot (60 vs 69). All kept as DISPUTED.
- 30-30 base body 43 is also stated by a search result for EA's Aftershock event/midseason notes (season not stated).
- Longbow rate of fire: Liquipedia 78 RPM and MetaBot 78 DPS (60 dmg) agree: 1.3 rps.

## Quantitative data (new rows only; 23 weapon_stats rows)
| weapon | metric | value | status | source |
|---|---|---|---|---|
| 30-30 | body_damage | 43 dmg (S31) | CORROBORATED | MetaBot + EA Aftershock notes |
| 30-30 | headshot_damage | 60 dmg (S31) | DISPUTED (file has 69) | MetaBot |
| 30-30 | mag_base | 6 | CORROBORATED | MetaBot + Liquipedia |
| 30-30 | rate_of_fire_rps | 2.32 (139 RPM/60) | THIRD_PARTY, old | Liquipedia |
| Bocek | body_damage | 35 (S31) / 60 max draw | DISPUTED (file 55) | MetaBot / Liquipedia |
| Bocek | headshot_damage | 53 (S31) / 105 max draw | DISPUTED (file 88) | MetaBot / Liquipedia |
| Bocek | rate_of_fire_rps | 3.0 upper bound (180 RPM/60; range 1.78-3.0) | ESTIMATE | Liquipedia |
| Bocek | charge_time_s | 0.54 | OFFICIAL_CONFIRMED (S09 notes; not S31-verified) | EA Legacy notes |
| Charge Rifle | body / head | 75 / 135 (S31) | DISPUTED (file 90/115) | MetaBot |
| Charge Rifle | mag_base | 6 (MetaBot S31) vs 4 (Fandom); lvl1 5, lvl2 6, lvl3 8 | DISPUTED | MetaBot, Fandom |
| Charge Rifle | tactical_reload_s | 3.5 (Fandom) vs 4.0 (Gfinity) | DISPUTED | Fandom, Gfinity |
| Longbow | rate_of_fire_rps | 1.3 (78 RPM/60) | CORROBORATED | MetaBot, Liquipedia |
| Longbow | mag_base | 6 | CORROBORATED | MetaBot, Liquipedia |
| Longbow | body / head (older) | 55 / 118 | DISPUTED vs 60/108 | Liquipedia |

Weapon_changes: Longbow Rapid Sniper Stock RoF multiplier 1.2x to 1.1x (-8.3%, nerf), Cipher notes, OFFICIAL_CONFIRMED.
Weapons: one row for 30-30 (ammo_type heavy, resolving the existing sniper-vs-heavy conflict). No release-season changes: results did not give release dates for Bocek, Charge Rifle or Longbow beyond what the file holds.

## Source references
- https://metabot.gg/en/apex-legends/weapons (S31 table: 30-30, Bocek, Charge Rifle)
- https://metabot.gg/en/apex-legends/weapons/longbow
- https://liquipedia.net/apexlegends/30-30_Repeater ; https://liquipedia.net/apexlegends/Bocek_Compound_Bow ; https://liquipedia.net/apexlegends/Portal:Weapons
- https://apexlegends.fandom.com/wiki/Charge_Rifle ; https://www.gfinityesports.com/apex-legends/charge-sniper-rifle-stats-dps-how-to-use-skins/
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes ; https://www.ea.com/ea-play/news/legacy-update-patch-notes ; https://www.ea.com/en/games/apex-legends/apex-legends/news/aftershock-event

## Evidence quality
Search summaries are paraphrased by a tool, not raw pages; numbers are therefore only as reliable as that paraphrase. MetaBot is the only S31-dated stats source. Liquipedia/Fandom/Gfinity snapshots are undated or old.

## Contradictions
- Bocek body: 35 (MetaBot S31) vs 55 (file) vs 60/70 max draw (Liquipedia). Unresolved; likely draw-state definitions differ.
- Charge Rifle body/head: 75/135 vs 90/115; mag 6 vs 4 vs 8.
- 30-30 head: 60 vs 69 (file) vs 74-100 (old Liquipedia).
- Charge Rifle tac reload 3.5 vs 4.0.
- Longbow older 55/118 vs 60/108.

## Historical coverage gaps / Unresolved
- Official S31 patch notes (EA Cipher page) were not readable; only a summary. Whether any of the four weapons got S31 base-stat changes beyond the stock nerf is unconfirmed.
- Unattributed snippets deliberately not recorded: 30-30 tac/full reload 0.33/0.75 s and mag 6/8/10/12, charge time 0.35 s (described as "one guide"); Bocek projectile speed 10,000-28,000 UPS; Bocek headshot 31/43/51/63/123 (guide). Charge Rifle charge time, ADS times, Longbow reload and projectile speed: not found (Longbow mobile-wiki reload 2.5/3.15 s excluded as a different game).
- Charge Rifle and Longbow release dates not found in results (Longbow S00 date null in file).

## Limitations
metabot.gg not fetchable; 11-search budget exhausted.
