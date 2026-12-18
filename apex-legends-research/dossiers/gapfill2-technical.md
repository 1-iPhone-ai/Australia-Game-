# gapfill2-technical - Technical intelligence dossier (as of 2026-12-18)

Data: `/home/user/Australia-Game-/apex-legends-research/raw/gapfill2-technical.json` (dataset `technical_changes`, 42 rows). 12 of 12 WebSearch calls used.

## Findings
1. **Cross-play was not a Season 14 feature.** EA's Season 6 "Aftermarket" announcement describes cross-play as "now in beta release" (event start ~2020-10-06). Scope at beta: PS4, Xbox One, PC (Origin/Steam); Switch joined later. The prior-run row placing it at S14 (2022) is contradicted. Console players can opt out; PC historically could not.
2. **Cross-progression**: announced 2023-10-26 (EA page), phased in around Season 19 Ignite. Rules: "primary platform" = highest level; only its stats carry; PC/Xbox/PlayStation coins merge; Switch coins stay separate; no duplicate refunds.
3. **Native next-gen consoles launched 2022-03-29** (S12) at 4K/60 HDR on PS5/Series X (Series S 60 HDR), NOT in 2021 as previously recalled; 120 Hz was absent at launch and, per Dexerto, arrived with Season 20 (2024-02-13). Season-8-era AMA: game director said 120 fps was "one of our goals".
4. **Switch**: launched March 2021 (S08); EA announced 2026-01-30 that Switch 1 service ends 2026-08-04 (start of S30; S29 last update). A Switch 2 version launched Aug 2025 and continues. Switch coin balance is separate.
5. **Apex Legends Mobile**: launched 2022-05-17, shutdown announced 2023-01-31, ended 2023-05-01 (~349 days). Reason given: content pipeline fell short. Developer reported as Lightspeed Studios; "Tencent" in the old row was not verified.
6. **Tick rate**: server remains 20 Hz per Respawn's netcode deep dive (~April 2021) and 2026 player discussion. No source supports a 20->60 Hz server change. Planned S09 items: Server ID and performance-metrics menu (announced; ship not confirmed).
7. **Hit reg**: only third-party characterisation (shooter-favouring); no official overhaul found.
8. **Anti-cheat**: Easy Anti-Cheat -> EA Javelin Anticheat effective 2026-09-29 (S30); EA self-reports 265,550 cheating attempts prevented in the first week. Linux/Steam Deck blocked 2024-10-31 (S22). July 2026 (S29): RC filters/jitter aim ruled cheating, with a ~2-4% controller accuracy drop reported by EA. EA also cited ~6 million cumulative bans and 100k+/month in 2024 (single-source, rounded).
9. **ALGS hack (mid-March 2024, S20)**: Genburten (wallhack) and ImperialHal (aimbot) were hit mid-match in NA regional finals; event postponed; Respawn's statement lagged ~48 h; Epic (EAC owner) denied an EAC RCE; root cause not officially published. Old row's "cancelled" and "EAC security patching" are not supported.
10. **Input-based matchmaking**: no official implementation found; the forum/petition demand persists in 2026. S22 aim-assist reductions were tied to PC-lobby vs console-only lobby (see existing gameplay_changes rows). S30 crossplay matchmaking test (opt-out for console) aimed at shorter queues and tighter skill bands.

## Quantitative data
| Metric | Value | Status |
|---|---|---|
| Server tick rate | 20 Hz | CORROBORATED |
| Native next-gen launch | 2022-03-29, 4K/60 | CORROBORATED |
| Console 120 Hz | S20, 2024-02-13 | THIRD_PARTY |
| Mobile lifespan | 349 days | CALCULATED |
| Javelin first-week prevented attempts | 265,550 | OFFICIAL_CONFIRMED (self-reported) |
| Accounts banned cumulative (2024) | ~6,000,000 (+100k/mo) | ESTIMATE |
| Controller accuracy change after July 2026 anti-cheat/aim assist | -2 to -4% (midpoint -3 used) | THIRD_PARTY |
| Respawn ALGS statement lag | ~48 h | CORROBORATED |

## Source references
- https://ea.com/games/apex-legends/news/season-6-aftermarket-event
- https://www.ea.com/games/apex-legends/apex-legends/news/cross-progression
- https://www.ea.com/games/apex-legends/news/update-on-nintendo-switch-support ; https://www.gematsu.com/2026/01/apex-legends-for-switch-to-end-service-on-august-4
- https://wccftech.com/apex-legends-for-next-gen-consoles-launches-today-in-native-4k-hdr/ ; https://www.dexerto.com/apex-legends/apex-legends-next-gen-update-for-ps5-xbox-series-x-1417342/
- https://gematsu.com/2023/01/apex-legends-mobile-to-end-service-on-may-1
- https://dotesports.com/apex-legends/news/respawn-addresses-netcode-servers-not-upgrading-apex-tick-rate-soon ; https://www.ea.com/inside-ea/news/servers-netcode-developer-deep-dive
- https://www.ea.com/games/apex-legends/news/javelin-anticheat-announcement ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/an-update-from-the-anti-cheat-team---081026/13782733 ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/an-update-from-the-anti-cheat-team---11042026/13850748 ; https://forums.ea.com/blog/apex-legends-game-info-hub-en/controller-anti-cheat-enforcement--ban-wave-update-%E2%80%94-09022026/13686028
- https://www.ea.com/games/apex-legends/news/overclocked-midseason-patch-notes ; https://gameriv.com/apex-legends-controller-aim-assist-nerfed-as-accuracy-drops-2-4/
- https://pcgamer.com/games/battle-royale/apex-legends-ditches-steam-deck-support-ea-says-linux-is-a-path-for-a-variety-of-impactful-exploits-and-cheats
- https://esports.gg/news/apex-legends/algs-hit-by-major-hacking-genburten-and-imperialhal-get-cheats ; https://gamespot.com/articles/respawn-responds-to-apex-legends-players-being-hacked-mid-game-during-recent-tournament/1100-6521991/ ; https://www.techradar.com/sg/computing/cyber-security/apex-legends-tournament-disrupted-by-rogue-rce-exploit-hack
- https://forums.ea.com/blog/apex-legends-game-info-hub-en/apex-legends-latest-update-061026/13776544

## Evidence quality
WebSearch returned summaries, not page bodies; direct fetch is blocked. "OFFICIAL_CONFIRMED" rows are those where an official EA URL was retrieved and the summary relayed its content; none were read directly. Most press-based rows are tier 9. Dates in EA forum slugs are ambiguous (dd/mm vs mm/dd); where used, inference from thread-id ordering is explained in each row's note and the row's date is left null.

## Contradictions
- Cross-play: S06 beta (EA) vs S14 (prior recall) -> corrected, DISPUTED row kept.
- Next-gen consoles: 2022-03-29 vs prior recall "2021".
- Switch last season: S29 final (summary) vs Engadget headline "after its next season".
- ALGS hack: prior row said cancellation + EAC patching; retrieved evidence says postponement and Epic denied an EAC flaw.
- Javelin: summary said "August 2026" update for first-week stats, but Javelin took effect 2026-09-29; thread-id ordering suggests ~Oct 2026.
- "April 2026" vs ~Nov 2026 for the Rookie-rank-exploit post; "March 2026" vs ~Sept 2026 for the XIM/Titan ban wave.
- Mobile: most outlets give 90 days from 2023-01-31; Shacknews ties to an earnings call; Yahoo headline says "8 months".

## Coverage gaps
Audio system changes, DX12/Vulkan/graphics options, hit-reg/lag-compensation fixes per season, whether S09 Server ID shipped, Season 22/26/28 anti-cheat page contents and ban counts, the Season 31 (Cipher) technical state, Switch 2 exact launch day, exact cross-progression migration dates, Steam Deck/Linux status after 2024, and dated ban-wave history 2022-2025 (only titles seen).

## Limitations
12-search cap; summaries only; some tracker/wiki sources unavailable; "ESTIMATE" bans stat is single-source.

## Unresolved questions
- Was cross-play ever promoted out of "beta" and when did Switch join?
- Exact day of the ALGS hack and any official root-cause disclosure; was the RCE in the game client?
- Did the Server ID/perf metrics menu ship in S09?
- Dates and counts for the 2026 ban waves and the Rookie-rank exploit.
- Is 120 Hz in S20 confirmed by official patch notes?
- What is the current official tick rate (2026) beyond forum assumptions?
