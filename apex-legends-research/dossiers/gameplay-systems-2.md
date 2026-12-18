# Dossier: gameplay-systems-2 (progression, class system, inventory and loot flow)

Date of research: 2026-12-18. Status: **severely incomplete.** The shared WebSearch budget ran out after one successful query, so most of the brief was not researched. Nothing below was filled in from memory except two clearly labelled structural rows.

## Findings

### Season confirmation
- A search result pointing to EA's official pages confirms that Season 31 is "Cipher". The patch-notes URL is `.../news/cipher-patch-notes` and the Designer's Notes slug is `31-0-designers-notes`.
- The summary says the patch notes were published 2026-11-02 and the season launched 2026-11-03. The slug `31-0` agrees with season number 31. No season-number conflict was seen.

### Season 31 (Cipher) changes relevant to this role
These come from a search summary of EA's patch notes, not from the full page.
- **Stronghold:** a new type of Air Drop. One drops per match alongside the existing Care Packages, and it crushes and kills whatever is under it on landing. This adds a second, high-visibility loot beacon. That likely increases third-party pressure at the landing site, but this is INFERENCE, not measured.
- **Akimbo Wingman:**
  - It moves to the heavy ammo category.
  - Base damage is lowered.
  - A second Wingman pickup auto-enters Akimbo mode.
  - Akimbo mode has a 1.25x headshot multiplier.
  - The ammo-category move shifts which ammo a player must carry. The previous ammo type was not retrieved.
- **Upgrade reshuffles:** Lifeline and Revenant get Legend Upgrade changes. The summary says the EA news-page version and the forum copy of the patch notes disagree on the upgrade and Revenant changes. This is recorded as DISPUTED.
- **Context items owned by other agents:**
  - Legend Banning arrives for Diamond+ ranked.
  - Crypto's drone gets a battery and 360-degree scan.
  - Loba's tactical and ultimate cooldowns rise to 30 s and 150 s.
  - EVA-8 Auto loses its elite variant and regains burst and single modes.
  - L-STAR EMG damage and stockpile are reduced.

### Intentional versus unintended interactions
- No exploit or bug data was retrieved. The Stronghold "crush and kill" behaviour is described as designed, so it is classed as intentional.
- Whether Stronghold landing kills have unintended edge cases is unknown.

### Loot flow, pacing and third-party frequency
- No retrieved data. Only the inference above applies.

## Quantitative data
- Akimbo headshot multiplier is 1.25x (Season 31).
- Loba cooldowns are 30 s tactical and 150 s ultimate. The previous values were not retrieved.
- No backpack size, stack size, loot density, ammo count or ring numbers were retrieved.
- Dataset file: `raw/gameplay-systems-2.json`, 13 `gameplay_changes` rows:
  - 3 rows are `OFFICIAL_CONFIRMED`, each qualified as search-summary level.
  - 1 row is `DISPUTED`.
  - 2 rows are `RECALL_UNVERIFIED`, with no numbers.
  - 7 rows are `UNAVAILABLE` placeholders for topics I did not search.

## Source references
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/31-0-designers-notes
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/ (listed in the result; not read)

## Evidence quality
- Only one query succeeded. Its content is a summary, not page text, so Season 31 numbers carry the caveat that the full page was not read.
- The two `RECALL_UNVERIFIED` rows (class system introduction, Legend Upgrades introduction) have no season or date, because I am not confident of either.

## Contradictions
- The EA news-page patch notes and the EA forum copy reportedly differ on Lifeline/Revenant upgrade changes (DISPUTED).
- The brief suggested Legend Upgrades arrived in Season 14, which I could not verify. The class system's introduction season was likewise not verified.

## Historical coverage gaps
Everything before Season 31 is uncovered:
- class system introduction and perk changes
- Legend Upgrades history
- backpack and stack sizes, and ammo type changes
- loot tick and spawn rates
- care packages and supply bins
- crafting and Replicators
- the Season 14-era loot rework
- ring interactions

## Limitations
- Search budget exhaustion blocked all further research. I did not work around it.
- No direct page access to EA, wikis or trackers.

## Unresolved questions
- When were classes and class perks introduced, and how did each perk change?
- When did Legend Upgrades arrive, and how were they structured?
- What are the Season 31 Lifeline/Revenant upgrade changes, and which copy of the notes is authoritative?
- How have backpack and ammo stacking, and loot density, changed per season?
- Do Strongholds measurably change third-party rates? This would need telemetry that is probably not public.

A follow-up run, once the search budget refills, should start with the class system, Legend Upgrades and backpack/ammo history.
