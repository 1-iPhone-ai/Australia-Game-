# Writers' brief — "Gemini 4 Neon: Google's AI Leadership & Strategic Impact"

Information cutoff: 2026-12-17. Audience: institutional investors, strategy executives, AI policy analysts.
Central question: Has Gemini 4 Neon fundamentally strengthened Google's position in AI, and can Google convert it
into sustainable competitive and economic advantage? Is Neon incremental, a frontier breakthrough, or a structural turning point?

## Evidence base (read; do not web-search)
- dossiers/01-09 = original workstream research (each ends with an "Independent Verification" section whose corrections TAKE PRECEDENCE over the body).
- dossiers/10-14 = remediation / re-verification (TAKE PRECEDENCE over 01-09 where they conflict).
- data/*.csv = CANONICAL VERIFIED DATASET. Every number you state must match it, or match a dossier finding with its classification. If the canonical dataset and a dossier disagree, use the canonical value and/or describe the conflict. See data/DATA_GAPS.md for known conflicts and gaps.
- data/claim_verification_ledger.csv = claim-level verdicts (claim_id, verdicts). data/source_registry.csv = every source with an ID (S0001...).
- models/scenario_outputs.json, models/scenario_outputs.csv, models/sensitivity_fcf2030.csv, models/scenario_model.py = scenario model.

## Conventions (mandatory)
1. Markdown. Start the file with `# N. Chapter title` (exactly one H1). Use `##` and `###` below it. No HTML.
2. CITATIONS: cite sources as `[S0123]` using IDs from data/source_registry.csv (look up by URL with grep, e.g. `grep -n "9to5google.com/2026/11/18" data/source_registry.csv`). Multiple: `[S0123][S0456]`. Cite every material factual claim. Only use IDs that exist in the registry. If a dossier source URL is not in the registry, cite the dossier finding id instead in the form `[REL-05]` (claim ids exist in the ledger).
3. EVIDENCE TAGS: after each material claim add exactly one tag from: `[[confirmed]]` (primary/official), `[[corroborated]]` (2+ independent credible), `[[vendor claim]]` (self-reported by Google/OpenAI/Anthropic, unaudited), `[[estimate]]` (third-party estimate/panel/survey/single tracker), `[[inference]]` (our analysis), `[[disputed]]` (sources conflict — state both values), `[[forecast]]`. Tag placement: `... $3/$15 per 1M tokens [S0101] [[corroborated]].`
4. FIGURES: insert with a line of its own: `{{fig:FILE_STEM|Figure N. Caption sentence that states the takeaway; note data status.}}` using ONLY the figures assigned to your chapter (stems listed below). Refer to them in text ("Figure 3").
5. Tables: Markdown pipe tables are encouraged for comparisons (keep ≤ 7 columns).
6. Never invent numbers, quotes, dates, customers or sources. Never attribute post-launch Alphabet-level changes to Neon without saying the attribution is uncertain. Distinguish launch enthusiasm vs sustained impact. Distinguish Neon-specific vs Gemini 4 family vs Alphabet-wide.
7. Tone: precise, sober, analytical, institutional. Prefer short paragraphs, explicit "so what" lines. Spell out the confidence of conclusions.
8. Each chapter ends with `### Key takeaways` (3-6 bullets) and `### Evidence limitations` (2-5 bullets).

## Figure manifest (stems → content)
- fig01_executive_dashboard — 6-panel dashboard (AA index mid-Dec; AA cost/task; Gemini MAU; Cloud revenue; capex; OpenRouter share)
- fig02_release_timeline — Sep–Dec 2026 release/market timeline by Google/OpenAI/Anthropic
- fig03_benchmark_comparison — independent benchmark small multiples (AA, Epoch ECI, Vals, LMArena text, Terminal-Bench 4.1 Vals, Vals CUA-Bench)
- fig04_pre_post_performance — AA slope pre-Neon→launch→post-Astra; ARC-AGI-2 Gemini 3 Pro→3.1 Pro→Argon→Carbon→Neon
- fig05_adoption_trends — Gemini MAU; ChatGPT WAU; Google tokens/month; API tokens/min
- fig05b_developer_share — VentureBeat enterprise coding reliance; T3 Code share before/after Neon
- fig06_google_ai_ecosystem — vertically integrated stack schematic
- fig07_infrastructure_compute_economics — capex 2024A/2025A/2026G/2027 analyst est; price-performance scatter (AA index vs cost/task)
- fig08_alphabet_financials — quarterly Search, Cloud rev, Cloud OI, capex, op margin, backlog Q1'24–Q3'26
- fig08b_googl_events — GOOGL closes Oct–Dec 2026 with events
- fig09_ai_value_chain — layer ownership matrix (analyst assessment) Google/Microsoft/Amazon/Meta/OpenAI/Anthropic
- fig10_strategic_positioning — Google vs OpenAI vs Anthropic 1-5 scores on 7 dimensions (analyst assessment)
- fig11_scenarios_2030 — revenue, Cloud revenue, FCF by scenario 2025A–2030F
- fig12_sensitivity_fcf2030 — tornado on base-case 2030 FCF
- fig13_openrouter_share — Google share of daily OpenRouter spend, 18–29 Nov

## Analyst scores used in fig09/fig10 (chapter 9 must justify each with evidence, and flag any you disagree with)
Value chain (3 owned at scale, 2 owned/emerging, 1 partnered/rented, 0 absent) across [Custom silicon, Data centers & energy, Cloud platform, Frontier models, Consumer distribution, Enterprise distribution, Monetisation engine]:
Google 3,3,3,3,3,2,3 · Microsoft 1,3,3,1,2,3,3 · Amazon 2,3,3,1,2,2,3 · Meta 2,3,0,2,3,0,3 · OpenAI 1,2,1,3,3,2,2 · Anthropic 0,1,0,3,1,3,2
Positioning 1-5 across [Frontier capability (Dec '26), Cost per unit of intelligence, Consumer reach, Enterprise/coding pull, Compute ownership, Self-funding capacity, Revenue momentum (AI)]:
Google 4,5,5,2,5,4,4 · OpenAI 5,4,5,3,2,1,4 · Anthropic 5,2,2,5,1,3,5
