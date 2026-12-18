# gapfill3-weapons-9 dossier: Akimbo Mozambique / Akimbo P2020 / Akimbo Wingman / Hemlok Breach Elite (S31)

Searches used: 10 of 11 WebSearch. WebFetch of ea.com failed (host not in the session's allowed network domains), so no official page could be read directly.

## Findings
- Akimbo Wingman (new in S31 Cipher, season start 2026-11-03, EA notes dated 2026-11-02): base damage 50 -> 45 (third-party), headshot 56 at 1.25x, Sniper -> Heavy ammo, second Wingman pickup auto-enters akimbo, magazine doubled, slightly higher rate of fire, more recoil, longer reload, two-shot sequential burst per trigger pull, tap-fire queuing added. Patched.gg lists a 2026-11-12 hotfix for an exploit that fired the akimbo Wingman faster than intended; no numbers given.
- Akimbo Mozambique (Care Package in S31): per-pellet damage 17 -> 18, slower reload, tighter spread, Executioner hop-up added; stockpile 80 (40 per gun), 110 in Wildcard.
- Akimbo P2020: no S31 change or S31 stats found in any result. Only older snapshots (S24, S25) retrieved, and they conflict.
- Hemlok Breach Elite: removed from all modes in S31; the Hemlok Burst AR returns (21 body / 29 head, burst and single; MetaBot lists 142 DPS). Elite's last known stats (Aftershock notes): automatic, slow fire rate, body 23, head 32, integrated silencer.
- No release-date rows needed (weapons.json already has release seasons; no results gave exact dates for Mozambique/P2020/Elite). Wingman release date 2026-11-03 already recorded.

## Quantitative data (rows in raw/gapfill3-weapons-9.json)
| Weapon | Metric | Value | Season | Status | Source |
|---|---|---|---|---|---|
| akimbo-wingman | body_damage | 45 dmg | S31 | CORROBORATED | esports.gg, mixed-news, gameleap |
| akimbo-wingman | headshot_damage | 56 dmg | S31 | CORROBORATED | mixed-news, esports.gg |
| akimbo-wingman | headshot_multiplier | 1.25x | S31 | CORROBORATED (upgrades earlier INFERENCE row) | esports.gg |
| akimbo-wingman | burst_count | 2 | S31 | THIRD_PARTY | esports.gg |
| akimbo-wingman | mag_base | 10 rounds (2 x 5, ESTIMATE) | S31 | ESTIMATE | doubling stated, count not |
| akimbo-wingman | rate_of_fire_rps / tactical_reload_s | null | S31 | UNAVAILABLE | qualitative only |
| akimbo-mozambique | body_damage (per pellet) | 18 dmg | S31 | CORROBORATED | esports.gg, gladiatorboost |
| akimbo-mozambique | mag_base | 5 rounds (single gun) | S25 | THIRD_PARTY | Dot Esports |
| akimbo-p2020 | body_damage | 25 (S24) vs 24 (S25) | S24/S25 | DISPUTED | Sportskeeda vs Dot Esports |
| akimbo-p2020 | headshot_damage / leg_damage / mag_base | 30 / 22 / 8 | S25 | DISPUTED / THIRD_PARTY | Dot Esports |
| hemlok-breach-elite | body / headshot damage, fire_mode | 23 / 32 / automatic | Aftershock (S29 assumed), valid to S30 | OFFICIAL_CONFIRMED | EA aftershock-event page |
| hemlok-breach-elite | mag_lvl2 | 22 (from 24) | S29 | INFERENCE | June 2026 notes, URL attribution uncertain |
| hemlok-breach-elite | in_game_status | removed | S31 | CORROBORATED | theclick.gg, esports.gg |

Rate of fire conversion note: single Wingman 156 RPM = 2.6 rps and 168 RPM = 2.8 rps (RPM/60), both pre-S31 and disagreeing; not entered as rows.

## Source references
- https://esports.gg/news/apex-legends/apex-legends-cipher-patch-notes-all-buffs-and-nerfs-in-season-31/
- https://www.gameleap.com/articles/apex-legends-cipher-patch-notes
- https://mixed-news.com/en/apex-legends-season-31-akimbo-wingman-strongholds-lifeline/
- https://gladiatorboost.com/news/apex-legends-season-31-crypto-akimbo-wingman-strongholds/
- https://www.theclick.gg/apex-legends-season-31-weapon-changes/
- https://metabot.gg/en/apex-legends/weapons/hemlok
- https://patched.gg/games/apex-legends/apex-legends-latest-update-11122026
- https://www.ea.com/games/apex-legends/news/aftershock-event
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes (surfaced; snippet showed only legend buffs)
- https://dotesports.com/apex-legends/news/apex-legends-weapon-damage-stats-list (S25 table)
- https://www.sportskeeda.com/esports/new-weapon-changes-make-p2020s-meta-apex-legends-season-24

## Evidence quality
Almost entirely tier 9 secondary summaries of the Cipher notes; the official EA S31 page surfaced but its weapon section was not visible in snippets, so no S31 row is OFFICIAL_CONFIRMED. Search-summary attribution to individual URLs was sometimes ambiguous.

## Contradictions
- Wingman previous damage: Cipher summaries say 50 -> 45; Dot Esports S25 table says 48 body / 72 head. An intermediate change may explain it.
- P2020 body damage: 25 (Sportskeeda S24) vs 24 (Dot Esports S25) vs 21 (existing S22 row). P2020 headshot: table says 30; another summary claims no headshot bonus.
- Wingman single RPM: 156 vs 168 (older sources).
- Mozambique: S31 per-pellet 18 vs S25 table totals (45 body / 54 hammerpoint) implying 15 per pellet at 3 pellets; unresolved, pellet count not retrieved.
- Mozambique reload wording ("reload speed reduced" vs "slower reloads") ambiguous; interpreted as slower.

## Historical coverage gaps
Exact akimbo Wingman RPM, mag, reload; Mozambique pellets, mag, reload, RPM, ADS; all akimbo P2020 S31 numbers; Elite Hemlok mag base/lvl3, RPM; exact Aftershock patch season/date; release dates for Mozambique/P2020/Elite akimbo.

## Limitations
10 searches only; ea.com not fetchable; summaries were model-written and may be wrong.

## Unresolved questions
Does the 45 body damage apply to single Wingman as well? What did the 2026-11-12 hotfix set the akimbo fire rate to? Did the P2020 change in S31 at all?
