# Dossier: gameplay-systems-1 (movement, combat, survivability)

STATUS: INCOMPLETE. The WebSearch budget was shared across agents and ran out after one successful search. Nearly all topics in the brief were not researched. This dossier records what was retrieved and lists the gaps. It does not fill them from memory.

## Findings

1. Current season confirmed. EA's patch-notes page ("Apex Legends: Cipher Patch Notes") and Designer's Notes (URL slug `31-0-designers-notes`) show Season 31 "Cipher" launching 2026-11-03. The slug supports the season number. (OFFICIAL_CONFIRMED, via search summary only. Page text was not read.)
2. Cipher gameplay-relevant changes, from the search summary of EA's notes:
   - Lighting, shadows and fog were reworked to improve visibility in dark areas.
   - Ranked now requires Level 20. Entry cost scales for squads two tiers above or below the lobby median. Diamond+ lobbies can ban a Legend.
   - Crypto's drone now runs on a battery. The summary gives 25 s of active time and an 8 s enemy mark. A forum copy of the notes reportedly shows different numbers or an earlier design, so this is DISPUTED.
   - Akimbo Wingman base damage went from 50 to 45 (-10.0%), with a doubled magazine in akimbo mode.
   - Prowler, Nemesis and L-STAR nerfs; Hemlok Burst returns.
3. Structural facts from memory (RECALL_UNVERIFIED, no numbers):
   - Tiered body shields existed at launch.
   - Evo armour arrived around Season 5 (the brief itself says "Season 5-ish").
   - Respawn beacons and banners existed from launch.
   - Slide, mantle and wall-jump existed from launch.
4. Not verified:
   - The brief's hypotheses about Season 9 Legacy, Season 11 "shield rework", Season 22 Shockwave health changes and a Season 25+ "armor rework". They may not have happened as framed.
   - Every other topic in the brief: healing, knockdown shields, revive timers, movement tech history, ring tables, aim assist, TTK.

## Quantitative data

Only the Wingman akimbo change has before/after numbers: 50 to 45 damage, a CALCULATED -10.0%. The row is also in the weapon agents' scope. Everything else is null. See `raw/gameplay-systems-1.json`, dataset `gameplay_changes`. It has 23 rows: 5 retrieved-source rows, 4 recall rows and 14 UNAVAILABLE gap rows.

## Source references

- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/31-0-designers-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884 (forum copy)
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/ (official season list; not read, should be used for season cross-checks)

## Evidence quality

Thin. All retrieved facts come from one search summary pointing at official EA URLs. No page was read in full, and no patch-note text was verified line by line.

## Contradictions

- The Cipher forum copy of the notes reportedly lists different Revenant/Lifeline numbers and an earlier Crypto design than the main EA page. The Crypto row is marked DISPUTED.
- The brief's "Season 25+ Armor rework" and similar hypotheses are unconfirmed.

## Historical coverage gaps

Essentially everything from Season 0 to Season 30. This covers armour and evo history, healing, knockdown shields, revive/respawn rules, movement tech, ring, aim assist and TTK.

## Limitations

- WebSearch could not run (shared 200-call budget exhausted). Direct fetches are blocked.
- No inference about whether Apex became faster, more aggressive, more ability-dependent or more mechanically complex can be made from this data.
- The only weak evidence is the Cipher notes themselves. Crypto's drone rework suggests continued ability-driven design, and the dark-area visibility rework is a minor point. Both are INFERENCE and not sufficient to draw a trend.

## Unresolved questions

Re-run this agent once search budget refills. Priority queries:
1. EA patch notes for Season 5, 9, 11, 22 and 25-30, on armour and evo.
2. Designer's Notes on armour or health.
3. Healing, knockdown shield and banner timer histories.
4. Official statements on superglide, wall-bounce and tap-strafe.
5. Ring tables per season.
6. Aim assist changes.
