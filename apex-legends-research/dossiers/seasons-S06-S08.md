# Dossier: Seasons 6-8 (Boosted, Ascension, Mayhem) - label seasons-S06-S08

Researcher scope: seasons + patches datasets. Compiled 2026-12-18. Data file: `raw/seasons-S06-S08.json` (3 season rows, 19 patch rows).
Research constraint: only WebSearch snippets were available (no page fetches), and the shared web-search budget ran out after roughly 20 searches. Every number below comes from a search summary, not from a page I read, unless noted.

## Currency check
EA's help "seasons and updates" page (as returned by search) lists Season 31 "Cipher" as launching 2026-11-03, so it is the current season on 2026-12-18. A leak-based article gave Nov 5; treat as outdated. Some regions in Asia/Australia got it on Nov 4 due to timezone (one report).

## Findings

### S06 "Boosted" (2020-08-18 to 2020-11-04, 78 days) - transformative: true (INFERENCE)
- New legend Rampart; new weapon reportedly Volt SMG (Gfinity headline only). No new map; World's Edge was redesigned and replicators/crafting introduced (update 1.43 coverage).
- Armor: all armor except Gold became Evo Armor, level 0 spawn; launch notes cut every armor level by 25 health - but one source says EA later said armor health would return to pre-Season-6 values (DISPUTED, date unknown).
- Legends: Bloodhound received the largest buffs (Beast of the Hunt extension scales, Eye of the Allfather faster and shorter cooldown); Crypto drone doubled HP and instant beacon; Gibraltar bombardment cooldown up; Bangalore smoke cooldown down; Loba Black Market cooldown about 3 min to 90 s.
- Weapons: Hemlok burst delay 0.32 to 0.28 s; Charge Rifle two ammo per shot with mag 8; Triple Take fire rate 1.25 to 1.4.
- Aug 20 hotfix: Rampart wall disconnect fix, Devotion damage nerf, reduced Devotion/Turbocharger and gold gear spawns on World's Edge.
- Event: Fight or Fright (Oct 22 - Nov 3), Shadow Royale LTM on Kings Canyon After Dark.
- Ranked: "series" renamed "season"; split 1 World's Edge, split 2 Kings Canyon; EA aimed to reduce rank disparity.
- Meta: no S6 tier list retrieved. Devotion's quick nerf and Bloodhound's buffs are the only meta signals.

### S07 "Ascension" (2020-11-04 to 2021-02-02, 90 days) - transformative: true (INFERENCE)
- New legend Horizon, new map Olympus (Kings Canyon vaulted), first vehicle (Trident hovercar). No new weapon found.
- Replicator weapons replaced by shield batteries; R-99 back on floor, Prowler to supply drops.
- Evo Armor thresholds raised (50/125/250/500 to 100/150/300/750 damage) and ring damage softened; stated aim was fewer red-armor players at end game.
- Legend tweaks: Caustic gas (no vision blur, more damage), Mirage decoy health, Rampart Sheila spin-up, Wattson fence damage, Bangalore wall build 4 to 3 s, Pathfinder hitbox.
- Nov 18 revert: weekly challenges back to S6 style after complaints; 10 free battle pass levels.
- Events: Holo-Day Bash (from Dec 1; Winter Express LTM; update 1.54); Fight Night (Jan 5; update 1.55): Rampart Amped Cover 30 to 20 s, Hemlok damage 22 to 20, Prowler reserve 175 to 210, Mastiff spread, late Horizon nerf; a planned Caustic buff was pulled.
- Ranked: split 1 Olympus, split 2 World's Edge.
- Meta (opinion tier lists): DBLTAP Dec 2020: Wraith, Gibraltar, Bloodhound S tier. EssentiallySports: Lifeline A, Bangalore B, Octane C, Rampart D. Not usage data.

### S08 "Mayhem" (2021-02-02 to 2021-05-04, 91 days) - transformative: false (INFERENCE, borderline)
- New legend Fuse, new weapon 30-30 Repeater; Kings Canyon reshaped (crash site, Spotted Lakes, towers, explosive holds). Gold magazine, damage counter.
- Balance: Wraith hitbox bigger, Rampart wall build-phase HP 1 to 45, Horizon Gravity Lift cooldown up, Mirage footsteps. Fully kitted rotation churn (third-party).
- Ranked: RP starts at 13th place (was 10), kill/assist cap 6, skydive trails reward, split 1 Kings Canyon until Mar 23, then Olympus.
- Fixes: Caustic gas persisting after squad wipe, grenade-damage block exploit (launch notes); Feb 5 server-side exploit/map-rotation update; Feb 10 hotfix (Bloodhound scan bug, Kings Canyon explosive hold stuck-underground).
- Chaos Theory (Mar 9 - 23, update 1.60): "Fill Matchmaking" checkbox lets players queue trios alone (no-fill); Caustic ult cooldown 2.5 to 3.5 min; Heat Shield, care package tweaks.
- Meta (opinion): one list Horizon top, Rampart and Fuse last; another Wraith and Lifeline S tier.
- Why not transformative: mostly incremental balance plus map rework; no-fill queue is the lasting systemic change.

## Quantitative data
Season durations (CALCULATED from start/end): S06 78 d, S07 90 d, S08 91 d. See JSON patches rows for per-change numbers. No pick/win-rate, population or ALGS statistics retrieved: all UNAVAILABLE.

## Source references
- https://help.ea.com/en/articles/apex-legends/seasons-and-updates/
- S6: https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-6-patch-notes/9462069 ; https://www.ea.com/games/apex-legends/news/season-6-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-6-game-update-patch---aug-20/9462154 ; https://ea.com/games/apex-legends/news/season-6-ranked ; https://ea.com/games/apex-legends/news/season-6-armor-changes ; https://ea.com/games/apex-legends/news/season-6-fight-or-fright ; https://www.gamerevolution.com/guides/663488-apex-legends-1-50-uppdate-patch-notes-fight-or-fright-halloween-event
- S7: https://ea.com/games/apex-legends/news/ascension-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-7-ascension-patch-notes/9462737 ; https://ea.com/games/apex-legends/news/season-7-ranked ; https://comicbook.com/gaming/amp/news/apex-legends-season-7-update-patch-notes-today/ ; https://ea.com/games/apex-legends/news/season-7-holoday-bash ; https://mp1st.com/news/apex-legends-update-1-54-dec-1-welcomes-holo-day-bash-more ; https://www.ea.com/en-gb/games/apex-legends/news/season-7-fightnight-collection-event ; https://www.gamerevolution.com/news/670865-apex-legends-fight-night-update-includes-big-nerfs-and-buffs ; https://apexlegends.wiki.gg/wiki/January_05,_2021_Patch ; https://dbltap.com/posts/apex-legends-legends-tier-list-december-2020-01ert65z43pe ; https://www.essentiallysports.com/apex-legends-ranking-all-legends-in-season-7-esports-news
- S8: https://ea.com/games/apex-legends/news/season-8-patch-notes ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/season-8-patch-notes/9463075 ; https://www.ea.com/en-au/news/season-8-map-updates ; https://www.ea.com/games/apex-legends/news/season-8-ranked ; https://mp1st.com/news/apex-legends-february-5-update-fixes-exploits-tweaks-map-rotations ; https://mp1st.com/news/apex-legends-update-1-58-february-10-flies-out-for-fixes ; https://ea.com/games/apex-legends/news/season-8-chaos-theory-collection-event ; https://dbltap.com/posts/apex-legends-season-8-legend-tier-list-01ey8sc3cpbt ; https://afkgaming.com/esports/news/7390-apex-legends-character-tier-list-for-season-8-mayhem

## Evidence quality
Season dates and patch-note URLs: strong (official URLs returned). Specific numbers: moderate (third-party relays of EA notes, not read directly). Meta statements: weak (opinion tier lists, no data). Version numbers: weak/conflicting.

## Contradictions
- Version numbers: Game Revolution calls the Oct 2020 Fight or Fright update 1.50; MP1st calls the Nov 4 Season 7 launch 1.50; another outlet says 1.51; Shacknews said "7.0". Recorded DISPUTED. Sequence otherwise: S6 1.43, Holo-Day 1.54, Fight Night 1.55, Feb 10 1.58, Chaos Theory 1.60.
- Search summaries mislabelled years (S7 "launched Nov 4 2021"; S6 ranked "August 2021") - ignored; EA pages and context show 2020.
- A summary said S6 removed fully kitted DMR/Hemlok/Spitfire/EVA-8/RE-45 while other text buffs Hemlok - unresolved, not recorded.
- Armor health: -25 at launch vs later revert statement (DISPUTED row).
- Fight Night Caustic buff: announced but pulled; sources vary.
- Chaos Theory end date Mar 21/23/24 across sources; EA says Mar 23.
- Holo-Day Bash dates: wiki Dec 1 - Jan 4; another summary gave Dec 12 - Jan 7 (a different event, likely mislabelled).
- Tier lists for S8 conflict on Horizon vs Wraith.

## Historical coverage gaps
- Full launch-patch legend/weapon lists per season (only highlights).
- S6: Sept 2020 patches, mid-October balance, Evo armor details, any hotfixes after Aug 20.
- S7: Dec/Jan hotfixes beyond those listed; Horizon nerf specifics; Winter Express mechanics.
- S8: mid-March to May 4 2021 patches (post Chaos Theory), launch version number, Feb 4 hotfix contents, Feb 5 exploit list.
- ALGS/pro-meta, pick/win rates, population, rank distributions: not searched or unavailable.
- Bugs/community reaction beyond the items above.

## Limitations
Search budget exhausted before reception/pro-scene queries could run; all content is secondhand; some Gfinity/summary phrasing may be imprecise.

## Unresolved questions
Did the S6 armor -25 persist? What versions were the S6-to-S7 patches between 1.43 and 1.54? Which Caustic ability did the 2.5 to 3.5 min change hit? What patches shipped Mar 23 - May 4 2021?
