# gapfill4-weapon-release dossier

Data file: /home/user/Australia-Game-/apex-legends-research/raw/gapfill4-weapon-release.json (37 weapons rows, 16 weapon_changes rows). 12 of 12 WebSearch calls used.

## Findings
- hemlok-burst-ar is a launch weapon (S00, 2019-02-04), not S31. Liquipedia's Weapons Portal lists it under "Game launch". S31 (2026-11-03) is when it came back to floor loot after the S28 Hemlok Breach Elite (patched.gg Cipher summary). Whether the Burst AR stayed in the pool during S28-S30 is unclear: one summary says the original "remains", EA's Aftershock page only mentions a new Elite Hemlok.
- Game launched 2019-02-04 (gamepressure); a Polish guide and another source say 19 weapons at launch. No search returned a per-weapon launch list, so launch membership of Prowler, Spitfire, Triple Take, Longbow, G7 Scout, Wingman, P2020, RE-45, Mozambique, Peacekeeper, EVA-8, Mastiff, Kraber, R-99, Alternator stays RECALL_UNVERIFIED (S00, date 2019-02-04). R-301, Flatline, Hemlok are THIRD_PARTY via Liquipedia.
- Havoc: S00 but NOT launch; live 2019-02-20, the first new weapon (Dexerto + gamepressure; CORROBORATED). EA help lists HAVOC in the 2019-02-04 to 2019-03-19 pre-Season-1 period.
- Devotion: introduction date not found. S00 recorded as INFERENCE (date null); S01 not excluded. Pool history: care package first, floor by S6 (Dotesports), care package return in S21 (esports.gg), crafting S14 (existing row).
- Sheila: S06, 2020-08-18 (Windows Central, Dotesports). It is Rampart's ultimate weapon, not loot, so loot_source and in_pool status are null.
- Volt SMG S06 (2020-08-18; Dotesports + Gfinity). Charge Rifle S03 (2019-10-01), Sentinel S04 (2020-02-04), L-STAR S02 (2019-07-02): all OFFICIAL_CONFIRMED via EA help seasons page (date = season start).
- 30-30 Repeater S08 (2021-02-02): EA S8 patch notes list it as new, so the previous DISPUTED release is resolved to OFFICIAL_CONFIRMED. Its current care_package_only status was not re-verified. Bocek S09 (2021-05-04) CORROBORATED. Rampage S10 (2021-08-03) OFFICIAL_CONFIRMED.
- Akimbo P2020 / Mozambique: S22, 2024-08-06 (season start; Gfinity, siege.gg, Charlie Intel). Akimbo Mozambique moved to Care Package in S31 (patched.gg + existing official row). Akimbo Wingman S31 (EA Cipher patch notes).
- Hemlok Breach Elite: S28.1 mid-season, 2026-03-23 per EA Designer's Notes; removed S31 (status "removed", not vaulted). Mag nerf in Overclocked 2026-06-22.

## Quantitative data
Weapons rows by status: OFFICIAL_CONFIRMED 7, CORROBORATED 10, THIRD_PARTY 3, INFERENCE 1, RECALL_UNVERIFIED 15, plus carried-forward rows (car-smg, nemesis, epg-1, re-45-burst-elite, throwing-knife, existing statuses). Release season/date table is in the JSON.

## Source references
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/
- https://www.gamepressure.com/newsroom/apex-legends-released/z3793
- https://www.gamepressure.com/newsroom/apex-legends-gets-its-first-new-weapon-today/zc83a
- https://www.dexerto.com/apex-legends/first-new-apex-legends-weapon-officially-live-all-platforms-381010/
- https://liquipedia.net/apexlegends/Weapons
- https://www.ppe.pl/poradniki/207710/bronie.html
- https://patched.gg/games/apex-legends/apex-legends-cipher-patch-notes
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/28-1-designers-notes
- https://ea.com/games/apex-legends/news/season-8-patch-notes
- https://www.ea.com/ea-play/news/emergence-patch-notes
- https://www.windowscentral.com/apex-legends-announces-new-hero-crafting-system-season-6
- https://dotesports.com/apex-legends/news/the-volt-smg-will-finally-make-its-way-to-apex-legends-in-season-6-boosted
- https://www.gfinityesports.com/article/apex-legends-season-22-patch-notes
- https://apexlegends.wiki.gg/wiki/Bow
- https://dotesports.com/?p=290238
- https://www.esports.gg/guides/apex-legends/apex-care-package-weapons/

## Evidence quality
Official EA pages were returned for S2/S3/S4/S8/S10/S28.1/S31 introductions. Search snippets rarely included table contents, so per-weapon launch membership is recall-only. Cipher weapon pool moves rely on patched.gg because the EA page snippet was cut off before the weapon section.

## Contradictions
- Hemlok Burst AR availability S28-S30 (see Findings).
- Devotion care package/crate timing: Dotesports (crate in S4, floor in S6) vs esports.gg (last care package rotation S5, return S21).
- Aftershock event page vs S28.1 Designer's Notes for the Elite Hemlok date; Aftershock start date not returned.
- Search summary of Liquipedia sometimes said the Burst AR "remains in the game" after the Elite was added.

## Historical coverage gaps
- Per-weapon launch evidence for 15 launch weapons; Devotion introduction; exact dates of loot-pool moves for Devotion; Sheila's later status; Charge Rifle, Sentinel, Bocek, Volt, Rampage current status/loot source; vaulting/removal events for Kraber/Peacekeeper etc.; car-smg (S11), Nemesis (S16), EPG-1, RE-45 Burst Elite carried forward without new evidence; Sheila not floor loot.

## Limitations
12-search cap; direct fetches blocked. Season-start dates are used as release dates where only the season was stated.

## Unresolved questions
Was Devotion in the launch build or added in S01? Did the Hemlok Burst AR stay in loot during S28-S30? Exact Aftershock date for the Elite Hemlok?
