# gapfill3-weapons-1 dossier: R-301, Flatline, Havoc, Hemlok (Season 31 base stats)

Searches used: 11 of 11 (WebSearch). No weapon fetches beyond search summaries. Data file: raw/gapfill3-weapons-1.json (22 weapon_stats rows; 0 weapon_changes; 0 weapons).

## Findings
- Only MetaBot (metabot.gg, game-file data for the 2026-11-18 build, S31-labelled) gave S31-dated numbers, and only for R-301 and Hemlok. No S31 stat page was returned for Flatline or Havoc.
- No official patch-note text with weapon numbers was retrievable. The EA Cipher patch notes URLs were returned (https://www.ea.com/games/apex-legends/news/cipher-patch-notes, forums.ea.com blog 13845884) but the snippets cut off before the weapon section; third-party roundups say S31 changes touched Prowler, Nemesis, Hemlok (returning), not R-301/Flatline/Havoc. So no OFFICIAL_CONFIRMED rows.
- R-301 (S31, MetaBot): 15 body / 20 head, 203 DPS, mag 21/23/28/31. New rows: lvl1 23, lvl2 28, DPS 203.
- Hemlok (S31, MetaBot): 21/29, 142 DPS, 406 RPM (6.77 rps), tactical 1.54 s, empty 2.4 s. These conflict with older 441 RPM / 2.4 s / 2.85 s figures; recorded as DISPUTED with MetaBot judged more current.
- Flatline: Dotesports (S25 table, May 2025) 19 body / 25 head / 14 leg, 19 mag, 2.4 s tactical, 3.1 s empty; Digital Trends corroborates 2.4 s tactical. Conflicts with Liquipedia 18/32/20.
- Havoc: base full reload 3.2 s (wiki.gg + Gfinity agree), charge/spin-up 0.42 s (wiki.gg), removed by Turbocharger.
- Release dates: nothing new; Havoc 2019-02-20 already in weapons.json (EA preseason update Feb 20 2019 URL returned again). No weapons rows emitted.

## Quantitative data (new rows)
| Weapon | Metric | Value | Basis | Status |
|---|---|---|---|---|
| R-301 | mag_lvl1 / lvl2 | 23 / 28 | MetaBot S31 | THIRD_PARTY |
| R-301 | dps_body | 203 | MetaBot S31 | THIRD_PARTY |
| R-301 | rate_of_fire_rps | 11.2 (672 RPM/60, Gfinity undated); 13.6 (816 RPM/60, EA forum S9) | older | DISPUTED |
| R-301 | tactical / empty reload | 2.4 / 3.2 s (Gfinity, undated) | doubtful | DISPUTED |
| Flatline | body / head / leg | 19 / 25 / 14 | Dotesports S25 | DISPUTED / DISPUTED / THIRD_PARTY |
| Flatline | mag_base | 19 | Dotesports S25 | DISPUTED |
| Flatline | tactical / empty reload | 2.4 s / 3.1 s | Dotesports + Digital Trends | CORROBORATED / THIRD_PARTY |
| Havoc | empty_reload_s | 3.2 | wiki.gg + Gfinity | CORROBORATED (undated) |
| Havoc | charge_time_s / spin_up_s | 0.42 | wiki.gg | THIRD_PARTY |
| Hemlok | rate_of_fire_rps | 6.77 (406 RPM/60) | MetaBot S31 | DISPUTED |
| Hemlok | tactical / empty reload | 1.54 s / 2.4 s | MetaBot S31 | DISPUTED |
| Hemlok | dps_body | 142 | MetaBot S31 | THIRD_PARTY |
| Hemlok | burst_delay_s, ads_time_s | null | none found | UNAVAILABLE |

RPM to rps conversions are value/60.

## Source references
- https://metabot.gg/en/apex-legends/weapons/r-301
- https://metabot.gg/en/apex-legends/weapons/hemlok
- https://www.gfinityesports.com/apex-legends/apex-legends-r-301-weapon-guide-legendary-skins-nerf/
- https://www.gfinityesports.com/apex-legends/apex-legends-havoc-weapon-guide-gameplay-damage-stats-attachments-dps/
- https://forums.ea.com/discussions/apex-legends-feedback-en/apex-legends-r-301-carbine-stats-season-9-damage-handling-and-more/8498396
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- https://www.digitaltrends.com/gaming/apex-legends-best-guns/
- https://apexlegends.wiki.gg/wiki/HAVOC_Rifle
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes (returned, numbers not visible)
- https://gameriv.com/apex-legends-season-31-weapon-tier-list/ , https://timesaver.gg/blog/apex-weapon-tier-list (context only)

## Evidence quality
Mostly tier 8-9, search-summary derived. Summaries are paraphrases and may mis-parse tables (notably Hemlok reloads and the R-301 Gfinity figures, which are identical to Havoc's).

## Contradictions
- R-301 RPM: 672 (Gfinity) vs 810 (Liquipedia) vs 816 (EA forum S9) vs ~813 implied by MetaBot 203 DPS / 15 dmg.
- Flatline: 16/18/19 body; 25 vs 32 head; 19 vs 20 mag.
- Hemlok: 406 vs 441 RPM; reload 1.54/2.4 vs 2.4/2.85 vs 2.16/2.57.
- Havoc reload: 3.2 s (wiki, Gfinity, thespike) vs 1.8 s (Digital Trends, old); DPS 224 vs 198.
- Havoc ROF 672 (wiki) is the same number Gfinity's R-301 page shows; one may be mis-attributed.

## Historical coverage gaps / Limitations
- No S31 Flatline or Havoc stat page found (body, ROF, mag, reloads for S31 remain UNAVAILABLE in earlier rows).
- No ADS times, burst delay, projectile speed for any of the four weapons.
- No weapon_changes before/after pairs with numbers were stated in any result.

## Unresolved questions
- Does the current in-game Flatline deal 18 or 19 body? Does R-301 run at ~810 RPM? A direct MetaBot Flatline/Havoc page or the full Cipher patch notes would settle both.
