# legends-06-alter: Alter (S21), Sparrow (S25), Axle (S29)

**Status: severely incomplete.** The shared WebSearch budget (200 calls across all agents) was exhausted after my first query. Only one search returned results (Alter, Season 21). No searches ran for Sparrow, Axle, the Season 31 confirmation or any balance-change history. Nothing was fabricated. Gaps are recorded as `UNAVAILABLE` rows with null values. Re-running this label once search budget refills is strongly recommended.

## Findings

### Alter (Season 21 "Upheaval")
- Described as Apex's 26th Legend, added in Season 21 "Upheaval". EA's patch-note URL slug is `upheaval-patch-notes`, and the search result lists Alter as the new Legend. I did not read the EA page text itself.
- **Release date is DISPUTED.** EA's localized patch-note pages are dated 2024-05-06, while coverage describes a Tuesday 2024-05-07 seasonal update. I used 2024-05-07 as the working date and flagged it.
- Kit at launch (third-party summaries only):
  - Passive "Gift from the Rift": remotely interact with a Death Box to claim one item. Armour cannot be claimed.
  - Tactical "Void Passage": opens a portal through a solid surface up to about 20 m deep. It works horizontally and vertically, and any player can use it, enemies included.
  - Ultimate "Void Nexus": a placed regroup device. Teammates look at it from a large radius to open a Nexus Relay back to it, once per teammate per placement. **Disputed:** Dexerto calls this a one-way portal, while other outlets describe a return tunnel.
- Upgrade options listed in the summary:
  - Void Nexus cooldown reduced by 30 s.
  - Void Vision: highlights extended and enemy health bars shown after exiting Void Passage.
  - Eternal Nexus: Void Nexus never times out.
  - Void Passage cooldown reduced by 10 s.
  - The level placement in the summary is garbled, so levels are uncertain. Whether this upgrade system persisted to Season 31 is unverified.
- Class: Controller is from model recall (`RECALL_UNVERIFIED`) and was not retrieved.

### Sparrow (S25) and Axle (S29)
- Nothing retrieved. Release seasons come from the task brief only and are unverified against EA's season list. Class, kit, release dates and status are all null.

## Quantitative data
| Legend | Metric | Value | Status |
|---|---|---|---|
| Alter | Max Void Passage depth | about 20 m | ESTIMATE (source says "up to 20 meters") |
| Alter | Void Nexus uses per teammate per placement | 1 | THIRD_PARTY |
| Alter | Base cooldowns, durations, activation times, health, speed | null | UNAVAILABLE |
| Sparrow / Axle | all stats | null | UNAVAILABLE |

I deliberately did not enter recalled cooldown numbers. Any such figures would need a retrieved source.

## Balance history (`legend_changes`)
Only one real row exists: Alter added in S21 (`new`, source EA patch-note URL). Each Legend also has an `UNAVAILABLE` placeholder row. No buffs, nerfs, hitbox changes, reworks, reversals or upgrade removals were retrieved. The planned sections on class history, hitboxes, interactions, counterplay, synergies, popularity and competitive relevance are **not covered** because no sources were retrieved. Popularity and competitive data may not come from memory.

## Source references
- https://www.ea.com/games/apex-legends/news/upheaval-patch-notes (official; also localized variants)
- https://beebom.com/alter-abilities-apex-legends
- https://dexerto.com/apex-legends/alter-apex-legends-season-21-abilities-2615849/
- https://www.sportskeeda.com/esports/apex-legends-alter-all-abilities-explained
- Also surfaced, not read: videogames.si.com, dotesports.com, gamespot.com, esports.gg and gfinityesports.com Alter pieces.

## Evidence quality
Alter ability rows are `THIRD_PARTY` (tier 9), taken from one search summary. The launch row is `DISPUTED`. The EA patch-note change row is `OFFICIAL_CONFIRMED` only on the strength of the URL and slug in the search result. Everything for Sparrow and Axle is `UNAVAILABLE`.

## Contradictions
1. Alter release date: 2024-05-06 (EA localized pages) vs 2024-05-07 (news coverage).
2. Void Nexus: one-way portal (Dexerto) vs regroup/return tunnel (other outlets).
3. The summary's upgrade levels are internally inconsistent.

## Historical coverage gaps
- All Alter balance changes from S21 to S31.
- Everything for Sparrow (S25) and Axle (S29).
- Confirmation that the current season is S31 "Cipher" (began 2026-11-03). This was not verified, and the brief itself says to confirm it.
- Whether S25 and S29 are the correct EA season numbers for Sparrow and Axle. The brief warns of renumbering in third-party coverage.

## Limitations
Single search, summary text only, no full pages read. The budget refills at about 100 calls per hour, so a re-run is feasible later.

## Unresolved questions
- Exact base cooldowns and durations for Alter's tactical and ultimate, and any hitbox changes.
- What Sparrow's and Axle's kits are, and how they have been balanced.
- Whether the Season 14-era upgrade system was removed or reworked for these Legends before S31.
