# gap-s31-cipher-state: Season 31 "Cipher" current state (as of 2026-12-18)

Data file: `/home/user/Australia-Game-/apex-legends-research/raw/gap-s31-cipher-state.json`
Searches used: 12 of 12 (all standard mode). Page fetches are blocked, so everything below comes from search summaries/snippets, not full page bodies.

## Findings

- **Season identity**: Cipher is Season 31. The official URL slug is `ea.com/games/apex-legends/news/cipher-patch-notes` (patch notes dated Nov 2 2026). It went live Nov 3 2026 at 10am PT, version 3.23 | 1.000.138 (mp1st, third party).
- **Launch changes (Nov 3)**:
  - Crypto drone rework: cooldown model replaced by a battery. Reported 25 s of actions before recall, speed boost slightly reduced, Hackathon L3 perk replaced by "Charged Up" (+10 s battery).
  - Lifeline and Revenant buffs. Lifeline's revive shield returns. Revenant gets a shorter ultimate cooldown, a quicker tactical and three new upgrades. No exact numbers were retrieved.
  - Loba tactical cooldown 25 s to 30 s (+20.0%). This is the one official-confirmed number, with the stated rationale that her uptime was too high.
  - Axle drone max chase time 10 s to 8 s (-20.0%).
  - Akimbo Wingman added (dual-wield revolvers, "firepower doubled").
  - Hemlok Burst AR returns. An "Elite Hemlok Breach AR" is reported vaulted (naming unverified).
  - Prowler and Nemesis launch nerfs are reported, but with no numbers (see Contradictions).
  - Strongholds introduced as an evolution of Care Packages: loud, capturable vaults with shared non-decaying capture progress. 2x Care Packages also drop at Round 1 closing.
  - Legend Banning in Diamond+ ranked matches (official EA text).
- **Dec 9 (and 9-10) balance update**: C.A.R. SMG damage per bullet 14 to 13 (-7.1%) plus three handling nerfs. Nemesis magazines cut by 4 rounds per tier (no-attachment 20 to 16, -20.0%, games.gg only), with more horizontal recoil and vertical randomness. The stated reason is C.A.R. dominating close range.
- **Dec 10 hotfix**: Crypto's EMP now deals 50 shield damage instead of stripping the full shield (single third-party source plus the task brief). Bug fixes involving "Diamond Goliath Match" and "Winter Express" are mentioned (content unverified).
- **Dec 16 update (official forum post)**: new Battle Pass and Split 2 started Dec 16, and a Ranked matchmaking outage was fixed. The post announces the Cipher midseason update for **Jan 5 2027**, with midseason patch notes on **Jan 4**. The holiday break explains why the season start and midseason update are on separate dates.

## Quantitative data (row counts in JSON)

patches 5, legend_changes 14, weapon_changes 10, weapons 6, gameplay_changes 7, game_modes 2.

| Item | Before | After | % | Status |
|---|---|---|---|---|
| Loba tactical cooldown | 25 s | 30 s | +20.0 | OFFICIAL_CONFIRMED |
| Axle drone chase time | 10 s | 8 s | -20.0 | THIRD_PARTY |
| Crypto drone battery | cooldown | 25 s battery | n/a | THIRD_PARTY/CORROBORATED (model) |
| Crypto EMP shield damage | full shield | 50 | n/a | THIRD_PARTY |
| C.A.R. damage/bullet | 14 | 13 | -7.1 | CORROBORATED |
| Nemesis base mag | 20 | 16 | -20.0 | THIRD_PARTY (games.gg only) |

## Source references

- Official: https://www.ea.com/games/apex-legends/news/cipher-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884 ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/new-updates-coming-with-apex-legends%E2%84%A2-cipher/13836778 ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-latest-update-12162026/13936854 ; https://www.ea.com/games/apex-legends/news/ranked-roadmap-31-32
- Third party: https://esports.gg/news/apex-legends/apex-legends-cipher-patch-notes-all-buffs-and-nerfs-in-season-31/ ; https://gameriv.com/apex-legends-season-31-patch-notes/ ; https://gameriv.com/apex-legends-season-31-designer-notes-reveal-crypto-rework-akimbo-wingman-and-strongholds/ ; https://gameriv.com/apex-legends-crypto-gets-more-buffs-as-worlds-edge-loot-vaults-are-removed/ ; https://dotesports.com/apex-legends/news/apex-legends-season-31-crypto-lifeline-revenant-buff ; https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/ ; https://pley.gg/apex-legends/respawn-cut-c-a-r-damage-and-nemesis-magazines-in-apex-legends/ ; https://jeu.video/article/apex-legends-patch-car-nemesis ; https://www.u4n.com/ja/news/apex-legends-patch-notes-c-a-r-nemesis-and-crypto-nerfs.html ; https://mp1st.com/title-updates-and-patches/apex-legends-cipher-update-now-live-via-patch-3-23-1-000-138 ; https://www.gameleap.com/articles/apex-legends-cipher-patch-notes ; https://www.gameleap.com/articles/apex-legendstm-ranked-roadmap ; https://gladiatorboost.com/news/apex-legends-season-31-crypto-akimbo-wingman-strongholds/ ; https://massivelyop.com/2026/10/30/apex-legends-adds-vault-heists-new-weapon-and-gameplay-updates-for-the-character-crypto-november-3/
- Also seen but contents not retrieved: forums.ea.com "Latest Update 11/25/2026" (https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-latest-update---11-252026/13898085); noping.com Season 31 article.

## Evidence quality

Only the Loba change, Legend Banning, and the Dec 16 forum post items are OFFICIAL_CONFIRMED, and those come from search-summary quotes of EA pages rather than full page reads. The Dec 9 and Dec 10 patches have no official EA page in the results, so they rest on third-party summaries. Most Cipher legend and weapon changes have direction but no numbers. Nothing was invented. Where numbers were not retrieved the rows say so and use text values.

## Contradictions

- **Nemesis magazine cut**: games.gg says -4 rounds per tier (20 to 16). A Danish u4n write-up says one burst removed per tier. Both are kept as DISPUTED rows.
- **Prowler nerf**: one summary lists a Prowler nerf at launch. A targeted gameleap search found Prowler mentioned only in a developer note on auto-fire burst behaviour. DISPUTED, no magnitude.
- **Crypto vs Revenant upgrades**: a summary assigns "extend ultimate per knock / silence after Shadow Pounce / refresh on marked enemy" to Crypto, but Shadow Pounce is Revenant's tactical and esports.gg says Revenant got three new upgrades. Recorded as DISPUTED, likely Revenant.
- **Ban count**: "two bans per match" comes from a third-party guide and the task brief. Another source says EA's roadmap did not state the count. DISPUTED, not confirmed.
- **Dec 9 vs Dec 9-10** for the C.A.R./Nemesis update: games.gg says Dec 9-10; pley.gg and jeu.video say Dec 9.
- **Split 2 reset date**: the brief says ~Dec 15; the official forum post says Split 2 started Dec 16. Treated as Dec 16.
- **"Ranked only" Charged Up**: a garbled scope claim for the Crypto Level 3 upgrade, unreliable.

## Historical coverage gaps

Not covered by this agent (other agents should handle): earlier seasons, pick/win rates, ALGS data, Split 1 ranked rules.

## Limitations

- The 12-search budget was exhausted, and fetches are blocked. Official pages were seen only as titles and snippets.
- Exact Revenant, Lifeline and Prowler numbers, Akimbo Wingman stats, and Stronghold counts and timings were not retrieved.
- Weapon release seasons and loot sources are left null. Weapon category and ammo values are recall and assumption, flagged in notes.
- Ranked entry cost and Level 20 requirement appeared in one unattributed summary and could not be confirmed. They are logged as THIRD_PARTY at tier 9.

## Unresolved questions

- What are the official numbers for the Dec 9 and Dec 10 changes (Nemesis mags, C.A.R. handling, EMP), and what are the exact Revenant, Lifeline and Prowler launch values?
- What are the Akimbo Wingman damage, RPM and mag stats, and where does it spawn?
- What are the Split 2 ranked reset and demotion rules, and how many Legends are banned per match?
- What are "Diamond Goliath Match" and "Winter Express"?
- What does the Jan 5 midseason update contain (notes due Jan 4)?
- What did the Nov 25 2026 "Latest Update" change, and what was the Hemlok/"Elite Hemlok Breach" change in detail?
