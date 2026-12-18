# gapfill2-legend-perks-current — S31 legend kits and perk system

Researched 2026-12-18. 12 of 12 WebSearch calls used; no direct fetches. All facts come from search-result summaries, not full-page reads. Data: `raw/gapfill2-legend-perks-current.json` (legends 3, legend_abilities 12, legend_stats 47, legend_upgrades 14).

## Findings
1. **Season 31 Cipher (launched 2026-11-03) has no new legend.** Legend changes: Crypto full rework; Lifeline and Revenant buffs (Revenant also gets three new upgrades); Loba and Axle nerfs (Axle's changes first shipped in a 2026-10-01 hotfix). Source: esports.gg, Dot Esports, Bloxodes. EA's own pages (ea.com cipher-patch-notes, forums.ea.com thread 13845884) were returned but their text was not displayed, so nothing is marked OFFICIAL_CONFIRMED from them.
2. **Crypto rework (S31):** the Surveillance Drone runs on a 25 s battery with no cooldown after recall, auto-marks enemies, and no longer scans doors or loot bins. Drone EMP can be fired without piloting the drone. A 2026-12-10 hotfix cut EMP damage to full shields to 50. Charged Up extends the battery by 10 s (35 s). Two upgrades were replaced in the rework (Hackathon is one, per existing data).
3. **Legend Upgrade system: introduced in S20 Breakout (2024-02-13).** Each legend has 4 upgrades (choose 1 of 2 at evo Level 2 and Level 3). No retrieved source supports S14. The system is still current: S25 and S26 guides exist, and S29 and S31 changed upgrades.
4. **Class system (S16 Revelry, 2023-02-14):** Assault, Controller, Recon, Skirmisher, Support. Launch-era perks were retrieved, but current S31 perks were not (see Contradictions).
5. **S31 numeric changes (Bloxodes table, single source):**

| Legend | Slot | Before | After |
|---|---|---|---|
| Revenant | tactical cooldown | 20 s | 15 s |
| Revenant | ultimate cooldown | 180 s | 150 s |
| Lifeline | tactical cooldown | 25 s | 15 s |
| Loba | tactical cooldown | 25 s | 30 s |
| Loba | ultimate cooldown | 120 s | 150 s |
| Axle | ultimate drone chase time | 10 s | 8 s |

6. **Newer-legend kits (see raw file):** Axle (Drift / Nitro Gate / Kickstart), Sparrow (Double Jump passive; other names not retrieved), Ballistic (Whistler tactical, reworked in June 2026 to silence and slow instead of overheat, longer cooldown), Catalyst tactical Piercing Spikes, Bloodhound S30 Allfather's Cloak (8 s in area, 12 s after leaving, +20% speed). Lifeline's revive shield was restored in S31.
7. **Roster size:** EA help pages disagree (26, 27, 28 legends). 28 matches the existing legends table.

## Quantitative data
See the table above and the legend_stats rows. Axle: max active Nitro Gates 3 (restored by the midseason upgrade; base 2). Rampart Amped Cover cooldown 25 s (fandom snippet, undated). The Dexerto 2021 row (Mirage, Pathfinder, Wraith, Gibraltar lowest tactical cooldown 15 s) is stale and recorded only as historical.

## Source references
- https://bloxodes.com/articles/apex-legends-season-31-cipher-whats-new
- https://esports.gg/news/apex-legends/apex-legends-cipher-patch-notes-all-buffs-and-nerfs-in-season-31/
- https://dotesports.com/apex-legends/news/apex-legends-season-31-crypto-lifeline-revenant-buff
- https://games.gg/apex-legends/guides/apex-legends-crypto-rework-guide-drone-emp-upgrades/
- https://www.theclick.gg/?p=97576
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes and https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%e2%84%a2-cipher-patch-notes/13845884 (returned, text not shown)
- https://www.ea.com/news/apex-legends-s29-meet-axle
- https://www.ea.com/games/apex-legends/news/introducing-sparrow
- https://esports.gg/news/apex-legends/apex-legends-sparrow-abilities-and-more
- https://gamespot.com/articles/apex-legends-ballistic-abilities-lore-and-everything-we-know/1100-6513514/
- https://dotesports.com/apex-legends/news/apex-legends-season-30-bloodhound-rework-loba-rampart-changes
- https://www.si.com/esports/apex-legends/every-apex-legend-upgrade-perk-in-season-20 (and Ginx, GameLeap, AFK Gaming, Dot Esports S20 lists)
- https://esports.gg/guides/apex-legends/all-legend-perks-in-apex (S26 list, partial)
- https://upcomer.com/all-class-perks-in-apex-legends-reverly-explained, https://www.shacknews.com/article/134135/apex-legends-season-16-revelry-patch-notes
- https://help.ea.com/articles/apex-legends/abilities, https://apexlegends.fandom.com/wiki/Ability (tables truncated)

## Evidence quality
Mostly tier 9, THIRD_PARTY. Axle rows are OFFICIAL_CONFIRMED because every returned result was an ea.com page, but this was read via summary. The S31 cooldown numbers rest on one outlet (Bloxodes), and no search returned its full table with a second confirmation.

## Contradictions
- Crypto mark duration: 8 s (theclick.gg, pley.gg) vs an upgrade called "12-second marks" (another guide). Recorded DISPUTED.
- Class perks: the supply-bin compartment perk is attributed to Assault by one source and to Support by another. Recorded DISPUTED for both.
- Revenant Shadow Pounce base cooldown: existing S18 row says 25 s, Bloxodes says 20 s before S31. Intermediate changes (S19-S30) were not retrieved.
- A search summary mentioned a Dot Esports Death Totem buff, but Death Totem was removed in S18. It was not tied to S31 and is ignored.
- Cards Realm's Sparrow ultimate ("Skyline Recon", female) contradicts EA and other outlets and was discarded.
- Roster count on EA help pages: 26 vs 27 vs 28.

## Coverage gaps
- No S31 numbers or perk names for: Bangalore, Caustic, Octane, Wattson, Horizon, Fuse, Valkyrie, Seer, Ash, Mad Maggie, Newcastle, Vantage, Catalyst, Conduit, Alter, Sparrow, Ballistic (numbers), Gibraltar, Mirage, Pathfinder, Wraith, Bloodhound (tactical and passive numbers). Recorded as UNAVAILABLE legend_stats rows.
- Revenant's three new S31 upgrade names and the replacement upgrades for Axle and Crypto are unavailable.
- Current (S31) class perks are unverified; per-legend upgrade lists beyond S20 were not retrieved.
- Revenant, Lifeline and Loba health or hitbox values were not retrieved.

## Limitations
Search summaries only. Cipher patch notes were not read in full. The 12-search cap prevented per-legend queries.

## Unresolved questions
- What are the exact S31 upgrade names (Revenant x3, Crypto x2)?
- Has the Recon, Skirmisher, Assault, Support or Controller perk changed since S16?
- What is Crypto's real base mark duration?
