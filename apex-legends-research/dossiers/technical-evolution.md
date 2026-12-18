# Technical Evolution Dossier (label: technical-evolution)

Status: PARTIAL. Only one WebSearch call returned results. The web-search budget (200 calls, shared across all agents) was exhausted before the other searches ran, and later retries were refused. Most of the brief is therefore UNAVAILABLE or RECALL_UNVERIFIED. The data file is /home/user/Australia-Game-/apex-legends-research/raw/technical-evolution.json (21 rows, dataset `technical_changes`).

## Findings

1. **Server tick rate.** Retrieved evidence points to Apex's server tick rate remaining at 20 Hz, not moving to 60 Hz.
   - Respawn published a servers/netcode developer deep dive ("What Makes Apex Tick"). Per the search summary it explains the 20 Hz design.
   - Per a Dot Esports summary, lead engineer Samy Duc argued that a 60 Hz tick under the same model gives a 3-frame delay versus 5 frames at 20 Hz. That saves about 2 frames of latency in the best case, at roughly triple the bandwidth and CPU cost.
   - A 2026 EA-forums thread asks whether the tick rate has improved. The summary treats 20 Hz as still current, but no developer reply was seen.
2. **The "20 -> 60 tick (Season 2)" premise is not supported.** No retrieved evidence shows a server tick-rate change. The row is marked UNAVAILABLE/speculation. It may be conflated with a forum claim that a patch raised the client update rate from 20 to over 60 per second, which is a different setting. That claim is player-reported only and unattributed.
3. **Netcode.** The Dot Esports summary was garbled but suggests netcode improvements were to follow in the next season, Legacy (S09). Low confidence.
4. **Recall-only structural rows (RECALL_UNVERIFIED, no source).**
   - Crossplay around Season 14 (2022).
   - The Switch version launched in 2021.
   - Native PS5/Xbox Series versions came in 2021.
   - Apex Legends Mobile launched in 2022 and shut down in 2023.
   - Easy Anti-Cheat has been the anti-cheat system.
   - The March 2024 ALGS hacking incident.
   - Dates are deliberately left null where unsure.
5. **Not covered (UNAVAILABLE rows).** Cross-progression, end of the Switch version, console 120 fps, aim assist and input balancing, audio, graphics API, hit registration, and ban waves 2022-2025.

## Quantitative data

| Metric | Value | Status |
|---|---|---|
| Server tick rate (documented, 2021 deep dive) | 20 Hz | THIRD_PARTY |
| 60 Hz best-case latency saving (engineer claim) | about 2 frames, at about 3x bandwidth/CPU | THIRD_PARTY |
| Client update rate (forum claim) | over 60 per second | THIRD_PARTY, player_reported |
| Server tick 20 -> 60 change | null | UNAVAILABLE |

## Source references

- https://forums.ea.com/discussions/apex-legends-general-discussion-en/what-makes-apex-tick-a-developer-deep-dive-into-servers-and-netcode/5501714 (official deep dive; surfaced as URL fragments only, not read)
- https://www.ea.com/inside-ea/news/servers-netcode-developer-deep-dive (official EA page; URL only, see note above)
- https://dotesports.com/apex-legends/news/respawn-addresses-netcode-servers-not-upgrading-apex-tick-rate-soon
- https://forums.ea.com/discussions/apex-legends-general-discussion-en/apex-servers-tick-rate-in-2026-has-it-improved/12692789
- https://forums.ea.com/discussions/apex-legends-general-discussion-en/tickrate-stuff/5524360

## Evidence quality

Weak. No official page text was actually retrieved. Rows rely on search-engine summaries, which are third-party and may be inaccurate. Nothing is OFFICIAL_CONFIRMED. The `verified_or_reported` label reflects the nature of the claim (developer statement vs player claim), not the strength of retrieval. Check `verification_status` on each row.

## Contradictions

- The brief frames a 20 -> 60 tick change, but retrieved evidence says the server tick is 20 Hz. The rows are kept separate and marked UNAVAILABLE/speculation.
- Client update rate "over 60" versus server tick 20 Hz. Likely different settings, not a true conflict.
- The brief's claim that Season 31 "Cipher" began 2026-11-03 could not be checked. The row is marked UNAVAILABLE.

## Historical coverage gaps

Everything beyond the tick-rate/netcode discussion: crossplay go-live date, cross-progression, platform timeline (Switch, PS5/XSX, mobile), anti-cheat timeline, input balance, audio, graphics, hit-registration fixes.

## Limitations

- The single successful search returned summaries only.
- There was no access to patch notes.
- Dates for recalled events are null.
- Competitive and accessibility impact analysis is withheld because it would be pure inference. The one grounded point is the 20 Hz and 60 Hz trade-off in the deep dive. Respawn's stated reasoning was that cost (bandwidth and CPU) outweighed a modest best-case latency gain.

## Unresolved questions

- Did the server tick rate ever change from 20 Hz, and did Season 9 (Legacy) bring documented netcode work?
- Exact crossplay and cross-progression dates, and the Switch end-of-life terms.
- Official account of the March 2024 ALGS incident and the later anti-cheat hardening.
- Aim assist and input-based matchmaking history.
- Is the current season Season 31 "Cipher" (2026-11-03)?

Recommended follow-up: re-run the searches once the budget refills (about 100 calls per hour).
