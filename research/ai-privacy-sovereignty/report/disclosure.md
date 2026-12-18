# Appendix D. Research Activity, Capabilities and Limitations Disclosure

## D.1 What was actually done

This report was produced on 18 December 2026 by a coordinated multi-agent research workflow run by an AI system (Claude, Anthropic) at the request of the commissioning user. The phases were:

| Phase | Agents | What they did |
|---|---:|---|
| 1. Parallel research | 10 | One specialist agent per workstream (history, multimodal AI, agents, economics, government, corporate, sovereignty, privacy tech, governance, forecasting inputs). Each wrote a dossier and a structured claim/dataset file. |
| 2. Independent fact-check | 10 | One adversarial verifier per dossier re-searched material claims and gave a verdict for every claim and dataset row. |
| 3. Remediation | 4 | Live re-research of the two workstreams that had fallen back on background knowledge, a new gap-fill dossier (Australia, US state AI law, FISA §702 status, Clearview enforcement, lab usage policies), and targeted re-verification of 37 high-stakes 2026 claims. |
| 4. Remediation audit | 1 | Independent verification of the 57 gap-fill claims and 50 of the most material re-researched claims. |
| 5. Synthesis & scenarios | 4 | Economics of intelligence, sovereignty and power, retroactive exposure / architectures / governance, and the structured scenario model. |
| 6. Adversarial review | 3 | A deflationary red team, an escalatory red team, and a chief analyst who adjudicated 39 challenges (28 accepted, 10 partially accepted, 0 rejected, 1 noted) and revised the synthesis and scenario files. |
| 7. Report production | 5 | Chapter writers working only from the verified ledger, synthesis and review files. |
| 8. Publication audit | 7 | Six chapter auditors checked every bracketed citation against the ledger (804 citation checks: claim text, status and verdict) and re-did the arithmetic; one critic checked cross-chapter consistency. Then a visual inspection of the rendered PDF. Results are in D.4. |

Agents ran genuinely in parallel within each phase (two concurrently, per platform limits). The canonical dataset, claim ledger, source registry and all charts were generated deterministically by scripts in `build/` from the agents' structured outputs.

## D.2 Unavailable capabilities and their consequences

- **Network allowlist.** Many primary hosts (including arxiv.org, usenix.org, metr.org, freedomhouse.org, unctad.org, oaic.gov.au, capitol.texas.gov and several news sites) could not be reached directly. Much evidence was therefore read through search-result summaries rather than full-text primary documents. Claims that rest on such summaries are labelled accordingly in the ledger notes.
- **Search budget.** A shared web-search budget was exhausted partway through several verification passes. Where this occurred, verifiers marked claims *unverifiable* rather than guessing, and the most material ones were re-checked in the remediation phase. 80 claims (about 17%) remain *unverifiable*, and 44 re-researched claims carry the status *remediated*, meaning they were re-sourced after their original fact-check but not independently re-checked a second time.
- **No visual browser, no visual evidence.** No video, image or demo was independently replicated or inspected. Assessments of the viral GPT-6.3 Astra demonstrations rely on published independent tests and reporting, not on our own experiments.
- **No experiments on real people.** In line with the research brief, no attempt was made to surveil, identify, locate or extract information about any real individual, including the people shown in the viral videos discussed.

## D.3 Conflict-of-interest disclosure

This report was written by an AI model developed by Anthropic. The subject matter includes claims about Anthropic's own models (for example, the reported refusal by Claude in the prompting video, Anthropic threat-intelligence reports and Anthropic's usage policy) and about competitors' models (OpenAI's GPT-6.3 Astra, Google's Gemini). To limit bias, claims about any AI lab were subject to the same verification standard as all other claims; the reported Claude refusal is treated as **unverifiable** and given no argumentative weight; and the adversarial review was explicitly asked to test conclusions in both directions. Readers should nonetheless weigh this disclosure when assessing lab-related sections.

## D.4 Publication audit outcome

The audit raised 51 findings. Four duplicated one another, leaving 47 unique findings. All 47 were corrected in the text before publication. They break down as follows:

- **25 overstated evidence status.** Most were estimates or inferences worded as observations, for example the 747 real-time-bidding exposures a day, a 2022 ICCL estimate, and the procurement-versus-statute inference about US surveillance growth.
- **9 internal inconsistencies.** Four were figure cross-references left wrong by a late renumbering. Others included "weakest dimension everywhere", which contradicted Table 9.1.
- **7 misstated numbers.** One example applied the Irish regulator's 57% share of *cumulative* GDPR fines to *annual* fines.
- **5 unsupported details.** One example was a dossier word count that the fact-checker could not confirm.
- **1 wrong citation.**

Five of the findings were rated material. None of them changes a headline conclusion. The full findings are in `review/R4-publication-audit.json`. The audit worked only from local files and did no new research, so it tests whether the report faithfully represents the ledger, not whether the ledger is correct.

The rendered PDF was inspected page by page as contact sheets, with spot pages at higher resolution. All 17 figure captions match their files, and every table and section cross-reference resolves.

## D.5 Unresolved uncertainties

- Events after mid-December 2026 (Senate action on the §702 extension, any OpenAI response to the Astra privacy demonstrations, EUDI wallet certification counts) were unresolved at the information cutoff.
- Several load-bearing 2026 research results (agentic mass-profiling costs, METR's Q4 2026 time-horizon update, large-scale LLM deanonymisation) are preprints or conference papers seen partly through secondary summaries; the version-dependence of headline figures is noted where relevant.
- All framework scores, maturity ratings and scenario probabilities are structured analyst judgements under documented rubrics, not statistical measurements.
- The evidence base is weighted toward the United States and Europe; coverage of China, India, Africa and Latin America relies more heavily on secondary sources.
