# Weapon Intelligence Dossier: weapons-04-nemesis-burst-ar

Scope: Nemesis Burst AR (S16); Akimbo P2020 (S22); Akimbo Mozambique (S22); EPG-1 (S23); RE-45 Burst Elite (S26); Hemlok Breach AR Elite (S28, removed); Akimbo Wingman (S31).

**CRITICAL LIMITATION.** The WebSearch budget (shared limit of 200 calls per turn) was exhausted after only two searches succeeded (Nemesis; Akimbo P2020/Mozambique S22). Six further searches (EPG-1, S31 Cipher notes/Akimbo Wingman, Hemlok Breach Elite, RE-45 Burst Elite) returned "budget used up" and were not retried or worked around. Coverage is therefore partial: Nemesis and the S22 Akimbo weapons have thin third-party data; the other four weapons have only structural rows from the task brief. A follow-up run is needed once budget refills.

## Findings

### Season identity check
The brief says the current season is Season 31 "Cipher" (began 2026-11-03). No retrieved source confirmed or refuted this, so it is **unconfirmed**. The Akimbo Wingman (S31) season assignment rests only on the brief.

### Nemesis Burst AR (S16 Revelry)
- Four-round burst energy AR added in Season 16: Revelry (pcgamesn, charlieintel, gamespot, upcomer results). It reportedly keeps firing bursts while the trigger is held, unlike other burst weapons.
- Third-party stat sheet (upcomer): headshot 27 per bullet (108 per burst), leg 13 per bullet (52 per burst). Body figures were garbled and are stored as UNAVAILABLE. The same source ranks it second for body/head/leg damage behind the Flatline.
- Magazine: 20 / 24 / 28 / 32 (base / white / blue / purple).
- Energy meter: starts dropping 15% per second after 5 s without firing.
- Later nerf (Dexerto, "finally nerfed after months of dominance", Harbingers Collection patch): damage cut from 17 to 16 and ADS recoil increased. The season/date of this patch is **not confirmed**, so season_id and patch_id are null. The assumption that 17/16 is body damage per bullet is an inference.
- Loot: an esports.gg headline says the Nemesis was moved "back to floor loot", implying an earlier non-floor period. Dates and the prior pool were not retrieved.
- Missing for DPS/TTK: rate of fire / burst delay, reloads, ADS time, projectile speed. All recorded as UNAVAILABLE.

### Akimbo P2020 and Akimbo Mozambique (S22 Shockwave)
- Season 22 introduced Akimbo: picking up a second copy of the same P2020 or Mozambique auto-enters Akimbo mode. Weapons fire full auto, attachments are mirrored, there is no true ADS, and mixing two different guns is not allowed (dotesports/gfinity summaries).
- An official EA URL (`ea.com/games/apex-legends/news/shockwave-patch-notes`) appeared in results and its slug is consistent with S22 Shockwave, but its text was not visible; numeric facts therefore carry third-party status, not OFFICIAL_CONFIRMED.
- P2020 damage 21 (was 18) and Hammerpoint damage 23 (was 27): siege.gg and dotesports agree (CORROBORATED). It is unclear whether these apply to the single or Akimbo variant.
- Mozambique Hammerpoint full-blast damage 54 (was 60); a significant rate-of-fire increase was mentioned without figures.
- PCGamesN: surprise post-launch nerf to Akimbo Mozambique: magazine 10 (was 12), reduced rate of fire at base and all bolt rarities, smaller projectile size. Date/patch id not retrieved. The article headline calls the Akimbo Mozambique "Season 22's most overpowered new addition."

### EPG-1, RE-45 Burst Elite, Hemlok Breach Elite, Akimbo Wingman
No data retrieved. Rows exist for identity (season from the brief, RECALL_UNVERIFIED) and null-valued stat placeholders (UNAVAILABLE). Hemlok Breach Elite "since removed" is from the brief only.

## Quantitative data
See `/home/user/Australia-Game-/apex-legends-research/raw/weapons-04-nemesis-burst-ar.json`: 7 weapons rows, 75 weapon_stats rows (most null/UNAVAILABLE), 17 weapon_changes rows, 8 loot_pools rows. Data suitable for DPS/TTK exists for **none** of the seven weapons: no complete set of damage + rate of fire + magazine + reload was retrieved. Nemesis comes closest (damage, burst count, magazine), but rate of fire is missing.

Units: damage in `dmg` per bullet unless noted (per burst rows are CALCULATED as 4 x per-bullet); magazines in rounds; energy decay in %/s.

## Meta eras
Retrieved evidence is limited to headlines and summaries:
- Nemesis: the Dexerto headline implies a period of months of dominance before the Harbingers Collection nerf. A dotesports headline in the results ("One gun tops Apex meta as overwhelming preference for ALGS pros in every situation") and a Sportskeeda "top 5 meta weapons Season 16" result appeared in the list, but their content was not retrieved and the weapon named in the dotesports headline is not verified; ALGS usage cannot be claimed. No ALGS statistics were retrieved.
- Akimbo Mozambique: PCGamesN called it the most overpowered S22 addition, then nerfed it. No pick/usage rates retrieved.
- Other weapons: no era evidence.

## Theoretical vs practical effectiveness
Nothing can be responsibly quantified. Qualitatively (from sources): Nemesis' burst damage plus hold-to-repeat firing made it strong; Akimbo trades ADS for full-auto hip fire and mirrored attachments. Practical-vs-theoretical TTK comparison deferred until rate-of-fire data is retrieved.

## Attachments / hop-up interactions
- Nemesis: energy AR with several attachment slots (magazine tiers in stats). Hop-up details not retrieved.
- Akimbo: attachments on the first gun are mirrored onto the second; Hammerpoint is balanced separately for P2020 (23) and Mozambique (54 full blast).

## Source references
- https://upcomer.com/how-to-use-the-nemesis-in-apex-legends-tips-stats-and-more/
- https://dexerto.com/apex-legends/nemesis-ar-finally-nerfed-in-apex-legends-harbingers-collection-event-2294112
- https://cache.esports.gg/news/apex-legends/apex-legends-nemesis-new-apex-weapon
- https://www.pcgamesn.com/apex-legends/season-16-nemesis-new-weapon
- https://www.ea.com/games/apex-legends/news/shockwave-patch-notes (URL only; text not visible)
- https://www.gfinityesports.com/article/apex-legends-season-22-patch-notes
- https://siege.gg/news/apex-legends-season-22-patch-notes
- https://www.pcgamesn.com/apex-legends/mozambique-nerf-season-22

## Evidence quality
Mostly tier 8-9 third-party summaries. Only P2020 damage/Hammerpoint reach CORROBORATED. No row is OFFICIAL_CONFIRMED. Four of seven weapons are RECALL_UNVERIFIED/UNAVAILABLE for everything but season labels.

## Contradictions
- Sources disagree on some P2020 numbers and Akimbo magazine figures (search summary notes mismatch; not resolved). Not enough numbers retrieved to create DISPUTED rows beyond this note.
- The Nemesis body-damage figure was garbled in the retrieved source; the 17 -> 16 nerf implies a body value of 17 before the nerf.
- Base Mozambique is a shotgun-ammo pistol-slot weapon; the brief classes the Akimbo variant as "Shotgun".

## Historical coverage gaps
Nemesis launch date and patch; Nemesis nerf season/date; any Nemesis rate of fire; all EPG-1, RE-45 Burst Elite, Hemlok Breach Elite and Akimbo Wingman data; Akimbo Mozambique nerf date; current S31 loot pool and stats for every weapon; S31 season confirmation.

## Limitations
Search budget exhausted; no official page text retrievable; no stats-tracker data (so no pick/kill-share rows; not my dataset anyway).

## Unresolved questions
1. Exact Nemesis fire rate and burst delay? 2. In which season did the Harbingers Collection nerf land? 3. What are EPG-1's damage and Rift Relic acquisition rules? 4. What were the RE-45 Burst Elite and Hemlok Breach Elite mechanics, and when was the Hemlok Breach removed? 5. What does the Akimbo Wingman do in S31? 6. Is S31 "Cipher" (2026-11-03) correct per ea.com?
