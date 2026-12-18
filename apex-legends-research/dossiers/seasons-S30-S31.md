# Dossier: seasons-S30-S31 (Apex Legends Seasons 30 "Marked" and 31 "Cipher")

Prepared 2026-12-18. Owner datasets: `seasons`, `patches`. Data file: `/home/user/Australia-Game-/apex-legends-research/raw/seasons-S30-S31.json`.

**Critical limitation.** The shared WebSearch budget (200 calls across all agents) was exhausted after my first query, so this dossier rests on ONE retrieved search result (query "Apex Legends Season 31 Cipher patch notes"). It is thin for S31 and almost empty for S30. All other fields are recorded as `UNAVAILABLE`. A follow-up run is needed once the budget refills.

## Findings

### Season 31 "Cipher" (S31)
- **Identity and dates (OFFICIAL_CONFIRMED).** EA's season page, patch notes, designer's notes and the help.ea.com "Seasons and updates" page were returned. The result summary says Cipher launched 2026-11-03 and that the full patch notes were published 2026-10-30. The designer's-notes slug `31-0-designers-notes` supports number 31. The season is treated as current on 2026-12-18; I did not find an end date or evidence that it has ended. Elapsed time is 45 days (CALCULATED).
- **Headline changes (announced, summary level only).**
  - Crypto: drone moves to a battery system, marked enemies stay tracked after recall or destruction, and the EMP ultimate also deploys a drone in front of him.
  - Revenant: shorter ultimate cooldown and quicker tactical.
  - Lifeline: D.O.C. heals her while gliding; upgrades reshuffled.
  - Weapons: Akimbo Wingman moves to heavy ammo with lower base damage; Hemlok Burst AR returns with burst and single-fire modes; L-STAR EMG nerfed; EVA-8 Auto gains Disruptor Rounds; Prowler and Nemesis nerfed. The designer's notes reportedly cite their rising usage and win rates (no figures retrieved).
  - Ranked: level 20 required; entry cost shifts for players two tiers above or below the lobby median; Diamond-and-above lobbies can vote to ban a Legend.
  - Other: lighting and fog reworked on maps; Strongholds added as a new air drop type; Wildcard gives wild cards at the start of rounds 1-3 and removes Replicators.
- **New legends / weapons / maps:** not stated in the retrieved summary, so `UNAVAILABLE`. Hemlok Burst is a returning weapon, not new.
- **Dominant legends/weapons/strategies (public/ranked/ALGS):** UNAVAILABLE. No pick-rate, win-rate or tracker data retrieved, and none may be filled from memory.
- **Notable bugs and fixes, community/pro reaction, new events/modes:** UNAVAILABLE (apart from the Wildcard mode change above).
- **Transformative?** Not assessed (`null`). The Diamond+ Legend-ban vote and level-20 ranked gate are structurally notable, but this is only an INFERENCE until full notes and reaction are retrieved.

### Season 30 "Marked" (S30)
- Name, number and 2026-08-04 start come only from the workflow's draft catalog (RECALL_UNVERIFIED). End 2026-11-02 is inferred as the day before S31 starts. The draft notes some trackers end it Nov 3. Duration of 91 days is an INFERENCE from the start dates.
- One incidental fact: the Cipher search summary says "the Axle changes come from an October 1 hotfix, not from Cipher itself". This implies an S30 hotfix around 2026-10-01, but "Axle" is undefined, the hotfix URL is unknown, and the year is assumed (THIRD_PARTY, weak).
- Everything else for S30 (patches, meta, ranked, events, bugs, reaction, significance) is UNAVAILABLE.

## Quantitative data
No numeric gameplay values (cooldowns, damage, RP costs) were retrieved. Row counts: seasons 2, patches 6 (3 S31 rows, 1 S30 hotfix row, 2 explicit gap rows).

## Source references
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-patch-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/31-0-designers-notes
- https://www.ea.com/games/apex-legends/apex-legends/news/cipher-game-updates
- https://www.ea.com/games/apex-legends/apex-legends/seasons/cipher
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/new-updates-coming-with-apex-legends%E2%84%A2-cipher/13836778
- https://forums.ea.com/category/apex-legends-en/blog/apex-legends-game-info-hub-en

## Evidence quality
- URLs are real search-returned EA pages (tier 1-4), but I saw only a search-tool summary of their contents, never the pages. Item-level facts are therefore marked OFFICIAL_CONFIRMED at summary level only; exact numbers need verification against the pages.
- S30 data is unverified draft-catalog recall. Nothing retrieved confirms the S30 name, number or dates.

## Contradictions
- The summary says the forum copy of the Cipher patch notes describes some Revenant and Crypto numbers that the EA page revises. Treat the ea.com page as authoritative; the specific differing values were not retrieved, so the conflict is unresolved.
- Draft S30 end date: Nov 2 (draft) versus Nov 3 (some trackers). Not resolved.
- The season-numbering warning (third-party sources mislabel seasons) was not tested for S30, since no S30 source was retrieved.

## Historical coverage gaps
- S30: launch patch, midseason patch, event patches, hotfixes, ranked split rules, new legend/weapon/map, meta, bugs, reaction.
- S31: new legend/weapon/map identity, post-launch hotfixes and midseason patch (2026-11-03 to 2026-12-18), events, ranked rule detail, meta, ALGS usage, bugs, reaction, end date.
- Confirmation of the current-season claim beyond the launch date.

## Limitations
- Search budget exhausted after one query; no direct page fetch is possible in this sandbox.
- Dates of the designer's notes and the "game updates" article not retrieved.
- `patch_id` P-20261001-axle-hotfix is a placeholder built from the stated date; slug unverified.

## Unresolved questions
1. What are the S30 "Marked" patch-note URLs, version identifiers and release dates?
2. What is "Axle" in the 1 October 2026 hotfix?
3. Which legend, weapon and map (if any) are new in S31?
4. What are the exact Crypto, Revenant and Lifeline numbers on the final EA page versus the forum copy?
5. Which hotfixes or midseason update have shipped since 2026-11-03, and when does S31 end?
6. Do any EA pages call S30 "Marked" by that name and number it 30?
