# gapfill2-seasons-S30-S31: Seasons 30 "Marked" and 31 "Cipher" (as of 2026-12-18)

Data file: `/home/user/Australia-Game-/apex-legends-research/raw/gapfill2-seasons-S30-S31.json` (seasons 2, patches 11, legend_changes 15, weapon_changes 4). Searches used: 12 of 12 (standard). Page fetches are blocked: everything below comes from search result summaries, and EA pages usually returned navigation text only, so exact numbers are mostly missing.

## Findings

### S30 Marked (2026-08-04 to 2026-11-02, 91 days; no new legend)
- **Launch (EA notes dated Aug 3, live Aug 4).** Bloodhound full rework: passive now shows a glowing enemy trail, tactical scans, new ultimate, three new upgrades; a reported tactical cooldown of 8 s instead of 5 s inside the ultimate zone (direction unclear). World's Edge gets three new POIs, with East Village replacing Climatizer. New Corrupted Attachments (Headseeker Barrel, Tactical Laser, Overflowing Magazine, Agile Standard Stock, Rapid Sniper Stock), an energy-weapon overhaul and streamlined looting. Legend balance per esports.gg: Bloodhound, Loba, Rampart buffed; Valkyrie, Axle, Seer nerfed. EA designer's notes said Valkyrie needed slight nerfs for power creep.
- **Ranked.** Minor in S30. EA said it would keep testing and deliver larger changes in S31 and S32.
- **Aug 25 hotfix.** Referenced by the midseason notes; contents not retrieved.
- **Midseason / Split 2 (designer's notes Sept 10, patch notes Sept 14, live Sept 15, patch 3.20 | 1.000.134).** New detection systems against unauthorized controller hardware or software on PC, PlayStation, Xbox and Switch 2. Conduit ultimate polish (Wreckless explosive resistance folded into base kit with slight nerf), Fuse and Catalyst buffs (Catalyst: faster tactical, safer wall, new upgrade), Triple Take / Bocek / Charge Rifle buffs (numeric rows already in the dataset), Axle and Seer nerfs, minor loot-distribution tweaks.
- **Oct 1 hotfix.** Axle passive sliding lateral control cut 50%; designer's-notes coverage says it also touched aim assist and ultimate knockback. This corrects the earlier RECALL placeholder row.
- **Dominant strategies/legends.** No retrieved stat source. Only opinion: allthings.how's tier list put Axle, Loba, Seer and Pathfinder on top and called Bloodhound the clearest disappointment. Axle being nerfed at launch, in 30.1 and again on Oct 1 suggests he stayed dominant (INFERENCE).
- **Transformative?** No (INFERENCE, moderate confidence): one legend rework plus loot/attachment tuning, no new map/legend/mode, ranked deferred to S31.

### S31 Cipher (2026-11-03 onward, ongoing)
- **Launch (notes Nov 2, live Nov 3 10am PT, 3.23 | 1.000.138).** Crypto drone battery rework (EA rationale: Crypto was hard to play and often camped in the drone instead of fighting with the team); Lifeline and Revenant buffs; Loba tactical cooldown 25 to 30 s; Akimbo Wingman (heavy ammo); Hemlok Burst returns; Prowler and Nemesis launch nerfs reported without numbers. Strongholds: capturable mid-match structures (reported loot 1x Care Package weapon, 3x gold guns, 3x amps, 2x Corrupted Attachments, guaranteed level-up); 2x Care Packages at round 1 close.
- **Ranked.** Level 20 required; entry cost adjusts for squads far from the lobby's skill; Diamond+ lobbies can ban a Legend (EA roadmap: to break up dominant metas); new waiting screen, Ranked inventory tab and ladder schedule. EA ranked-roadmap URL also cited. A ranked matchmaking outage around Split 2 start was fixed per EA's Dec 16 post.
- **Nov 6 / Nov 25.** E-District Night was pulled Nov 6 because players could not see enemies after the lighting/fog rework, and returned Nov 25 with new lighting and fog; same update: Crypto drone changes, in-match ban message, seven bug fixes (Bloxodes only; official forum post not retrieved).
- **Dec 9.** C.A.R. SMG 14 to 13 damage plus slower reload, longer post-pickup delay and wider hipfire; Nemesis magazine cut and more recoil. **Dec 10 hotfix:** Crypto EMP deals 50 shield damage instead of stripping a full shield (single third-party source); bug fixes for Diamond Goliath Match and Winter Express (no details).
- **Dec 16.** Split 2 and new Battle Pass; EA post announces the midseason update on Jan 5 2027 (notes Jan 4), decoupled for the holiday break. Contents unknown.
- **Dominant legends/weapons.** No stat source. Opinion tier lists (GameRiv, Nov 4: Crypto A-tier with Lifeline, Wraith, Bangalore; Ballistic C-tier; Skycoach: no single legend far ahead). Developer actions suggest C.A.R. and Nemesis dominated and the reworked Crypto EMP overperformed (INFERENCE). No ALGS usage or ban-rate data retrieved, and no pro reaction retrieved.
- **Transformative?** Provisionally yes (INFERENCE): ranked structure (bans, level gate, dynamic entry cost) and a new loot-structure system. No outcome data yet; the midseason update is pending.

## Quantitative data
| Item | Before | After | Status |
|---|---|---|---|
| Bloodhound tactical CD inside ultimate zone | 5 s | 8 s (+60.0% CALCULATED) | THIRD_PARTY, direction unclear |
| Axle passive slide lateral control (Oct 1) | n/a | -50% | OFFICIAL_CONFIRMED (snippet) |
| Axle drone chase time | 10 s | 8 s (-20.0%) | DISPUTED attribution (Oct 1 hotfix vs Cipher launch) |
| Crypto EMP shield damage (Dec 10) | full shield | 50 | THIRD_PARTY |
| C.A.R. damage (Dec 9) | 14 | 13 | CORROBORATED (existing rows) |
| Nemesis corrupted magazine after Dec 9 | n/a | 32 (unclear) | DISPUTED |
No pick-rate, win-rate, population or ALGS figures retrieved for either season; none recorded.

## Source references
- EA: https://www.ea.com/games/apex-legends/apex-legends/news/marked-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-marked-patch-notes/13609393 ; https://www.ea.com/games/apex-legends/news/30-0-designers-notes ; https://www.ea.com/games/apex-legends/apex-legends/news/30-1-designers-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/marked-midseason-designer%E2%80%99s-notes/13701173 ; https://www.ea.com/games/apex-legends/news/marked-midseason-patch-notes ; https://www.ea.com/games/apex-legends/apex-legends/news/marked-game-updates ; https://www.ea.com/games/apex-legends/news/cipher-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends%E2%84%A2-cipher-patch-notes/13845884 ; https://www.ea.com/games/apex-legends/apex-legends/news/ranked-roadmap-31-32 ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-latest-update-12162026/13936854 ; https://help.ea.com/en/articles/apex-legends/seasons-and-updates/
- Third party: https://esports.gg/guides/apex-legends/apex-legends-season-30-patch-notes-bloodhound-rework-and-all-legend-balance-changes/ ; https://insider-gaming.com/apex-legends-season-30-marked-update-all-buffs-nerfs/ ; https://www.gfinityesports.com/article/apex-legends-season-30-patch-notes ; https://mp1st.com/title-updates-and-patches/apex-legends-marked-mid-season-update-3-20-1-000-134-issued-september-15 ; https://allthings.how/apex-legends-marked-midseason-patch-notes-catalyst-and-charge-rifle-buffs/ ; https://allthings.how/apex-legends-season-30-tier-list/ ; https://bloxodes.com/articles/apex-legends-november-25-update ; https://bloxodes.com/articles/apex-legends-season-31-cipher-whats-new ; https://gameriv.com/apex-legends-season-31-legend-tier-list/ ; https://skycoach.gg/blog/apex-legends/articles/legends-tier-list-season-31 ; https://games.gg/apex-legends/guides/apex-legends-car-nemesis-nerf-patch-notes/ ; https://jeu.video/article/apex-legends-patch-car-nemesis ; https://pley.gg/apex-legends/respawn-cut-c-a-r-damage-and-nemesis-magazines-in-apex-legends/ ; https://timesaver.gg/blog/apex-legends-patch-notes

## Evidence quality
EA URLs (tier 1-4) were returned for every official fact, but only as search summaries; EA page snippets were largely navigation. Almost all balance numbers are therefore absent or third-party. Dec 9/10 changes have no official page. Tier-list sources are opinion. Nothing was invented; unknown magnitudes are text values.

## Contradictions
- S30 launch date: EA notes page dated Aug 3 (allthings.how) vs Aug 4 (Gfinity, EA help page). Kept Aug 4 as live, season row DISPUTED.
- Axle drone chase time 10 to 8 s: earlier rows attribute it to Cipher launch; designer's-notes coverage attributes Axle changes to the Oct 1 hotfix. DISPUTED row added.
- Nemesis Dec 9 mags: -4 per magazine (pley.gg) vs unquantified (jeu.video) vs corrupted mag at 32 (games.gg).
- Split 2 (S31) start: Dec 16 (EA) vs Dec 15 (Timesaver). EA preferred.
- Bloodhound tactical 5 to 8 s inside the ultimate zone: reads as a cost although the rework is described as improvements.
- The 30.1 notes mention "last season's big loot change" while launch coverage ties Corrupted Attachments/looting overhaul to S30; which season introduced it is unresolved.
- Prowler launch nerf remains unconfirmed (carried from earlier runs).

## Historical coverage gaps
S30: event patches/Halloween event, ranked split rules and distribution, numeric launch balance, Aug 25 hotfix contents, any Oct hotfix beyond Axle. S31: official Nov 25 and Dec 9/10 notes, Winter Express/Goliath details, event details, ALGS usage and bans, midseason contents (pending Jan 4-5 2027), season end date.

## Limitations
Search-summary evidence only; one 12-query budget; no stat-tracker or ALGS data; two season-level transformative judgments are INFERENCE.

## Unresolved questions
1. Exact S30 launch and 30.1 numbers for Bloodhound, Loba, Rampart, Valkyrie, Seer, Axle, Catalyst, Fuse.
2. What did the Oct 1 hotfix do to Axle's tactical, aim assist and ultimate knockback?
3. Nemesis and Prowler exact Dec 9 and launch numbers; what were their usage/win rates?
4. What does the Jan 5 midseason update change, and does the Legend ban actually reduce meta dominance in ranked/ALGS?
5. What are Winter Express and Diamond Goliath Match?
