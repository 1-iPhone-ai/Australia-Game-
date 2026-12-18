# gapfill3-weapons-4: S31 base stats for Prowler Burst PDW, L-STAR EMG, M600 Spitfire, Sentinel

Date: 2026-12-18 (Season 31 "Cipher", began 2026-11-03). Searches used: 11 of 11. WebFetch of metabot.gg failed (host not allowed in session network: getaddrinfo ENOTFOUND), so every number comes from search-result summaries only. Output: `raw/gapfill3-weapons-4.json` (45 weapon_stats, 9 weapon_changes, 0 weapons rows).

## Key findings
1. **L-STAR EMG got an official S31 nerf** (Cipher patch notes, ea.com/.../cipher-patch-notes, as summarised in a search result): base damage 21 -> 19; shots before overheat 28 -> 22; ammo stockpile 168 -> 88; stockpile recharge 22 s -> 18 s; Redline hop-up removed; returned to floor loot. This conflicts with the existing S25 row (20) and a Dexerto (Apr 2026) value of 17: 19 is the S31 value; 21 implies the S30 value, so the S25 and Dexerto figures are stale or mislabelled. Flagged DISPUTED.
2. **Prowler Burst PDW**: MetaBot (Season-31-labelled) gives 16 body / 20 head (x1.25) / 13 leg, 171 DPS, mags 20/25/30/35. Dotesports S25 gives the same damage and a 5-round burst, reload 2.0/2.6 s. Existing rows (14/21/11 from Dexerto/Liquipedia/spreadsheet) look stale. Cipher notes: recoil increased, Selectfire hop-up removed (no magnitude), tap-fire queuing added. No S31 rate of fire found (Liquipedia 697 RPM = 11.62 rps, spreadsheet 810 RPM = 13.5, Gfinity S17-18 627 RPM = 10.45 rps all disputed).
3. **M600 Spitfire**: no S31 change found. wiki.gg (season unstated) 21/26/18, 540 RPM (= 9.0 rps), 189 DPS, mags 35/40/45/50; agrees with Dotesports S25. Reload 3.4 / 4.2 s now confirmed tactical/full by Gfinity S18.
4. **Sentinel**: no S31 value found. Fandom: mags 4/5/6/7; tactical reload 2.5/2.42/2.33/2.25 s; full 3.6/3.48/3.36/3.24 s; 31-38 RPM (0.52-0.63 rps); DPS 36-45. Headshot damage unresolved: Dotesports S25 summaries conflict (126/158 vs 140/176); EA forum S9 post has 140/175 (multiplier 2.0).

## Quantified table (best current value; rps = RPM/60)
| Weapon | Metric | Value | Source (tier) | Status |
|---|---|---|---|---|
| Prowler | body/head/leg | 16 / 20 / 13 dmg | MetaBot S31 (6), Dotesports S25 | DISPUTED vs old 14/21/11 (16 likely current) |
| Prowler | headshot mult | 1.25 | MetaBot | THIRD_PARTY |
| Prowler | mag base/1/2/3 | 20/25/30/35 | MetaBot | CORROBORATED (base) |
| Prowler | burst count | 5 | Dotesports S25 | CORROBORATED |
| Prowler | reload tac/empty | 2.0 / 2.6 s | Dotesports S25 | THIRD_PARTY |
| Prowler | RoF | none for S31 (697/810/627 RPM older) | - | DISPUTED/gap |
| L-STAR | body dmg | 19 (S31) | Cipher notes (2) | OFFICIAL_CONFIRMED |
| L-STAR | shots before overheat | 22 | Cipher notes | OFFICIAL_CONFIRMED |
| L-STAR | stockpile / recharge | 88 rounds / 18 s | Cipher notes | OFFICIAL_CONFIRMED |
| L-STAR | head/leg | 25 / 14-17 | Dexerto Apr 2026, Dotesports S25 | DISPUTED, pre-S31 |
| Spitfire | body/head/leg | 21 / 26 / 18 | wiki.gg, Dotesports S25 | CORROBORATED (body) |
| Spitfire | RoF | 540 RPM = 9.0 rps | wiki.gg, Gfinity, Liquipedia | CORROBORATED |
| Spitfire | mags | 35/40/45/50 | wiki.gg | THIRD_PARTY |
| Spitfire | reload | 3.4 / 4.2 s | Gfinity S18, Dotesports S25 | CORROBORATED |
| Sentinel | mags | 4/5/6/7 | Fandom, Dotesports S25 | CORROBORATED (base) |
| Sentinel | reload tac / empty | 2.5 / 3.6 s base | Fandom, Dotesports S25 | CORROBORATED |
| Sentinel | RoF | 31-38 RPM (0.52-0.63 rps) | Fandom | ESTIMATE |
| Sentinel | damage | 70 body, head 126 vs 140, charged 88 | Dotesports/EA forum | head DISPUTED |

## Sources (all returned by searches)
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes (official; weapon text seen only through a search summary that also cited GameRiv https://gameriv.com/apex-legends-season-31-patch-notes/)
- https://metabot.gg/en/apex-legends/weapons/prowler
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list
- https://www.dexerto.com/wikis/apex-legends/weapons/lmg/l-star-emg/
- https://apexlegends.wiki.gg/wiki/M600_Spitfire
- https://www.gfinityesports.com/article/apex-legends-m600-spitfire-weapon-guide-gameplay-nerf-damage-skins-buff-gold-dps
- https://www.gfinityesports.com/article/apex-legends-prowler-pdw-weapon-guide-gameplay-select-fire-damage-smg-legendary-gold-dps-skins
- https://apexlegends.fandom.com/wiki/Sentinel
- https://forums.ea.com/discussions/apex-legends-feedback-en/apex-legends-sentinel-stats-season-9-damage-handling-and-more/8498528

## Contradictions
- Prowler damage 14/21/11 (Dexerto/Liquipedia/spreadsheet, undated) vs 16/20/13 (MetaBot S31, Dotesports S25).
- L-STAR body 21 (pre-S31 per notes) / 20 (Dotesports S25) / 17 (Dexerto Apr 2026) / 19 (S31 official). Cipher notes imply S30 value 21, which none of the other sources show.
- Sentinel head 126 vs 140 (and charged 158 vs 175/176).
- The Prowler RoF spans 627/697/810 RPM.
- The Cipher L-STAR figures come from a summary; some EA pages are edited after publication.

## Gaps
- No S31 rate of fire for Prowler; no S31 ADS times, projectile speed, charge time or spin-up for any of the four (none retrieved; Sentinel charge time, L-STAR charge/ADS UNAVAILABLE).
- No explicit S31 values for Spitfire or Sentinel; Cipher notes surfaced no changes for them (absence in snippets, not proof).
- No release-date information in results: no `weapons` rows emitted (existing: L-STAR S02 2019-07-02, Sentinel S04 2020-02-04; Prowler and Spitfire S00 with null dates remain gaps).
- Emergence-era "burst delay 0.2 -> 0.24" mention not attributable to a weapon; not emitted.
- MetaBot per-weapon pages for L-STAR, Spitfire, Sentinel not returned; metabot.gg needs allowing in network settings for direct fetch.
