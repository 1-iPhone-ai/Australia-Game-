# gap-weapons-ar-smg-lmg — S31 stats for AR / SMG / LMG (R-301, Flatline, Havoc, Hemlok, Nemesis, Prowler, Alternator, R-99, C.A.R., Volt, Spitfire, L-STAR, Devotion, Rampage)

Data file: `raw/gap-weapons-ar-smg-lmg.json` (14 `weapons`, 136 `weapon_stats`, 8 `weapon_changes`). 12 WebSearch calls used (budget cap); none refused. Weapon ids follow the catalog file (`r-301-carbine`, `nemesis-burst-ar`, `car-smg`, `havoc`, `devotion`, ...); note other agents used `havoc-rifle`, `devotion-lmg`, `nemesis`, so the consolidation step must alias them.

## Findings
- Only five guns have genuinely S31-labelled stat pages in retrieved summaries (MetaBot, game-file data; R-301 page dated 2026-11-18): R-301, Hemlok, Nemesis, C.A.R., and (via the S31 index) Havoc DPS. All other weapons rest on undated or older (S25, May 2025) wiki/table figures.
- R-301 (MetaBot S31): 15 body / 20 head / 11 leg, mag 21 (31 at lvl3). Liquipedia (undated, older) shows 14 / 25 head / 18 mag / 810 RPM -> DISPUTED rows.
- Hemlok (MetaBot S31, matched by an S31 tier list): 21 / 29 (x1.38) / 16, mags 21/24/27/30, burst + single fire. May 2025 table had 20/28/15, mag 18 -> small buff at an unidentified patch.
- Nemesis (MetaBot S31): 17 / 22 (x1.29) / 13, 4-round burst, ~554 RPM, DPS 157, mags 20/24/28/32, reload 1.76 s / 2.7 s empty, draw 0.6 s; ranks #2 of 27 by kill share (10.7%). Dec 9 2026 patch (games.gg, pley.gg, patched.gg) cut mag by 4 at every tier and raised recoil randomness; MetaBot snapshot date vs the patch is unknown, so both pre (20/24/28/32) and inferred post (16/20/24/28) rows exist.
- C.A.R. (MetaBot S31): 14 / 18 / 11, 930 RPM, DPS 217, mags 20/23/26/30. Dec 9 patch reportedly 14 -> 13 body, slower reloads, wider hipfire, longer first draw (games.gg). MetaBot topped S31 kill share at 22%; Nemesis and Prowler complete the top 3.
- Havoc: 20 / 26 / 15, 672 RPM, mags 18/21/25/29 (wiki.gg); MetaBot S31 index says highest DPS (224 = 20 x 672/60, consistent) and fastest purple-shield down (0.8 s).
- Prowler: 14 / 21 / 11 (Dexerto + spreadsheet), RPM disputed (Liquipedia 697 vs spreadsheet ~810 burst). S31 tier list (GameRiv) says Prowler and Nemesis got recoil nerfs.
- Flatline: 32 head, 600 RPM, mag 20 corroborated (Liquipedia, GamesRadar, Giga.de); body damage disputed 16 vs 18. No S31 source.
- SMGs/LMGs without S31 sources: R-99 11/17, 1080 RPM; Volt 15/23/12 (disputed vs Dotesports); Alternator RPM 600 only; Spitfire 21/26/18 mag 35 540 RPM; L-STAR 20/25/17 600 RPM; Rampage 30/38/26 mag 28 300 RPM; Devotion 16/20/14 mag 36 300-900 RPM.
- EA Jan 2026 designer's notes (S27.1 URL, ea.com) adjusted Amps, R-301, Flatline, Prowler to lower TTK across shield breakpoints; numbers not retrieved. A S31 tier list says the Dec 9 patch did not touch R-301/Flatline.
- MetaBot S31: Devotion kills had the best win-rate of any weapon, 16.7% of games (usage metric, not a weapon stat; not recorded in weapon_usage here).

## Quantitative data
See JSON. Key tuples (body/head/leg; mag base; RPM): R-301 15/20/11; 21; n/a. Hemlok 21/29/16; 21; n/a. Nemesis 17/22/13; 20 (pre) -> 16 (inferred post); 554. C.A.R. 14 (13 post-Dec 9)/18/11; 20; 930. Havoc 20/26/15; 18; 672.

## Source references
- https://metabot.gg/en/apex-legends/weapons/r-301 ; /hemlok ; /nemesis ; /car-smg ; https://metabot.gg/en/apex-legends/weapons (S31 index)
- https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/ ; https://pley.gg/apex-legends/respawn-cut-c-a-r-damage-and-nemesis-magazines-in-apex-legends/ ; https://patched.gg/games/apex-legends/apex-legends-latest-update-12092026
- https://liquipedia.net/apexlegends/Weapons ; https://liquipedia.net/apexlegends/R-99
- https://apexlegends.wiki.gg/wiki/HAVOC_Rifle ; https://apexlegends.wiki.gg/wiki/C.A.R._SMG ; https://apexlegends.wiki.gg/wiki/Devotion
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list (May 2025 table)
- https://www.dexerto.com/wikis/apex-legends/weapons/smg/prowler-burst-pdw/ ; .../volt-smg/
- https://www.gfinityesports.com/ (Hemlok, Devotion guides); https://www.gamesradar.com/best-apex-legends-weapons
- https://www.ea.com/games/apex-legends/apex-legends/news/27-1-designers-notes
- Tier lists: gameriv.com, epiccarry.com, timesaver.gg (S31 meta context)

## Evidence quality
No tier 1-2 retrieved stat source for any number: EA patch notes for S31/Dec 9 were not found; everything numeric is tier 8-9 third party. MetaBot pages are best (explicitly S31, game files) but a single source, so mostly THIRD_PARTY. Search summaries are lossy (garbled numbers acknowledged for Nemesis RPM and C.A.R. reload). Unit conversions (RPM/60) are ESTIMATE/derived.

## Contradictions
R-301 body 15 vs 14, head 20 vs 25, mag 21 vs 18; Hemlok mag 21 vs 18; Flatline body 16 vs 18; Prowler RPM 697 vs ~810; C.A.R. mag lvl2 26 vs 25, lvl3 30 vs 28, tac reload 1.7 vs 0.82; C.A.R. body 14 (MetaBot) vs 13 (post Dec 9); Nemesis mags pre/post Dec 9; Volt dmg (Dexerto vs Dotesports); Devotion damage tables inconsistent; games.gg dates C.A.R./Nemesis changes Dec 9-10 while pley/patched say Dec 9.

## Coverage gaps
ADS time: UNAVAILABLE for all 14. Reload times for most guns, Flatline/R-301 RPM at S31, Alternator damage, Devotion spin-up/damage, L-STAR overheat threshold, Spitfire/Rampage S31 values, post-patch C.A.R. head/reload magnitudes, mag tiers for Prowler/R-99/Volt, pellets (n/a for these classes), loot_source for every weapon.

## Limitations
12-search cap; dotesports/liquipedia figures are from search summaries, not page reads. valid_from_season_id null where the snapshot age is unknown. weapons.loot_source left null (unverified). Ammo and release seasons carried from the catalog (largely recall).

## Unresolved questions
Was MetaBot's C.A.R./Nemesis snapshot before or after Dec 9? What exactly did Jan 2026 (S27.1) notes change for R-301/Flatline/Prowler? Is the Flatline still 18 or 16 body? Current Devotion damage and Prowler fire mode/RPM? Did the Dec 10 hotfix touch weapons beyond Crypto EMP (hotfix Crypto EMP 50 cap reported only by games.gg)?
