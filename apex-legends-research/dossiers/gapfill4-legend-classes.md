# gapfill4-legend-classes dossier

Budget: 12 of 12 WebSearch calls used. All source URLs below were returned by searches. Search summaries (not full pages) were the only text seen, so most class lists are THIRD_PARTY/CORROBORATED, not OFFICIAL.

## Findings
- Class system introduced: Season 16 "Revelry", began 2023-02-14 (ended 2023-05-09). Replaced the four labels Offensive / Defensive / Support / Recon with five classes: Assault, Skirmisher, Recon, Controller, Support, each with a class perk. Respawn said legends could change class later. This supersedes the earlier unsourced RECALL guess (about S6) in gameplay-systems-2-005. Row: gapfill4-legend-classes:gameplay_changes:001.
- Pre-S16 mapping (Gamerant-attributed roster): Offensive = Ash, Bangalore, Fuse, Horizon, Mad Maggie, Mirage, Octane, Revenant, Valkyrie, Wraith; Defensive = Caustic, Gibraltar, Newcastle, Rampart, Wattson; Support = Lifeline, Loba; Recon = Bloodhound, Crypto, Pathfinder, Seer. Pathfinder was Support in the launch era (ProGameGuides) before Recon.
- S16 roster: Skirmisher = Octane, Pathfinder, Mirage, Wraith, Horizon, Valkyrie; Assault = Bangalore, Revenant, Fuse, Ash, Mad Maggie; Recon = Bloodhound, Seer, Crypto, Vantage; Controller = Wattson, Rampart, Caustic, Catalyst; Support = Lifeline, Loba, Gibraltar, Newcastle.
- Later changes: S17 Arsenal (2023-05-09) Mirage Skirmisher -> Support (EA patch-notes URL returned, so OFFICIAL_CONFIRMED). S18 Resurrection (2023-08-08) Revenant Assault -> Skirmisher. No other post-S16 reassignment found.
- Ballistic: debuted S17 as Assault (GameSpot guide); EA help guide lists him in Assault. No source says he was ever Support. The earlier dataset class_original "Support" is unsupported; set to null.
- Alter: Skirmisher (EA characters-hub page + Fandom wiki), resolving the earlier DISPUTED row.
- Valkyrie: CORRECTION. Earlier dataset current class "Recon" is wrong; she has been Skirmisher since S16. Pre-S16 label is DISPUTED (Offensive per Gamerant list vs Recon per S16 coverage).
- Current (latest retrieved) classes: Assault = Bangalore, Fuse, Ash, Mad Maggie, Ballistic; Skirmisher = Wraith, Octane, Pathfinder, Horizon, Valkyrie, Revenant, Alter, Axle; Recon = Bloodhound, Crypto, Seer, Vantage, Sparrow; Controller = Caustic, Wattson, Rampart, Catalyst; Support = Lifeline, Loba, Gibraltar, Newcastle, Mirage, Conduit. That is 28 legends (5+8+5+4+6).

## Quantitative data
Rows emitted: legends 28, legend_changes 21 (incl. one debut-class record and two DISPUTED Valkyrie rows plus one Horizon DISPUTED row), gameplay_changes 2. legends rows carry extra fields class_original_status and class_current_status; the row-level verification_status refers to class_current.

## Source references
- https://esports.gg/news/apex-legends/apex-legends-season-16-unveils-class-rework-no-new-legend-added/
- https://www.ggrecon.com/guides/apex-legends-remastered-classes/
- https://www.videogamer.com/guides/apex-legends-class-list-in-season-16
- https://gamespot.com/articles/apex-legends-new-character-classes-explained/1100-6511265/
- https://dotesports.com/apex-legends/news/all-new-classes-in-apex-legends
- https://sportskeeda.com/esports/what-remastered-legend-classes-apex-legends-all-classes-assigned-legends-class-perks-breakdown
- https://www.ea.com/seed/news/revelry-patch-notes (returned; class text not seen)
- https://help.ea.com/en/articles/apex-legends/abilities/ (EA legend guide: Bloodhound Recon, Gibraltar Support, Ballistic Assault, Axle Skirmisher, Fuse Assault)
- https://ea.com/games/apex-legends/news/arsenal-patch-notes (Mirage Skirmisher -> Support)
- https://www.theloadout.com/apex-legends/season-18-revenant-class-change ; https://www.si.com/esports/apex-legends/season-18-patch-notes-revenant-reborn
- https://www.ea.com/games/apex-legends/apex-legends/characters-hub/alter
- https://gamerant.com/apex-legends-mobile-character-classes-no-assault-support/ (pre-S16 roster as attributed in summary)
- https://progameguides.com/apex-legends/all-original-legends-in-apex-legends/
- https://www.g2a.com/news/features/how-many-characters-are-in-apex-legends-full-list/
- https://www.ea.com/games/apex-legends/news/cipher-patch-notes (S31; summary mentions no class change)

## Evidence quality
Mostly tier 9 news/guide summaries; official EA URLs for a handful of legends. The Gamerant URL returned was a mobile-classes article; the pre-S16 roster was attributed to Gamerant in the summary, so treat as THIRD_PARTY.

## Contradictions
- Valkyrie and Horizon pre-S16 label: Offensive (Gamerant list) vs Recon (S16 coverage for Valkyrie; earlier dataset row for Horizon).
- Alter: earlier row DISPUTED Support; EA hub says Skirmisher (resolved).
- Ballistic original Support (earlier row) vs Assault since debut (GameSpot, EA guide).
- Newest legend: G2A calls Sparrow newest; EA and the dataset have Axle (S29).
- Early classes: SteelSeries 2026 guide lists four legends per class and omits several, so is not used.

## Historical coverage gaps
- Date/season of Pathfinder Support -> Recon unretrieved.
- Controller class perk and S24-S31 perk values (S23 Support revamp, S24 Assault buff and Skirmisher overhaul) not retrieved in detail.
- No S31-specific class table; S22-S31 reassignments (if any) not exhaustively checked.
- No official S16 class page text; Catalyst and Vantage pre-S16 labels inferred.

## Limitations
Search tool returns summaries only; no page fetches.

## Unresolved questions
Did any legend change class between S19 and S31? Exact S16 official class perk wording.
