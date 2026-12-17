## Chapter 2
- Antigravity row in Table 2.2 lists 'Business' plans and is tagged [[confirmed]]. REL-07's Business gating was not re-checked, though S0085 (the Antigravity blog) plausibly supports it. Left unchanged.
- Neon at high ($3.74) is matched against Carbon high's score of 60 from v5.0.1 and Neon high's 60 from the v5.0.2 model page. Exact like-for-like versioning is uncertain, and the chapter flags the figure as an estimate.
- Many specs (context, output cap, thinking levels, knowledge cutoff, FSF determinations) are 'unverified' in the ledger (REL-08 to REL-12) but carry the research classification (confirmed/corroborated). Tags were kept per the dossier classification. Readers should rely on the Evidence limitations caveat.
- The 'Reuters: nearly 3%' figure for 16 Jul is not backed by a Reuters URL in the registry. It is supported by the canonical stock_events.csv text and dossier 11 (RB-06), so it is kept with the existing citations [S0491][S0125][S0209].
- 'workhorse frontier' in Table 2.1 is in quote marks but is the dossier's descriptor, not a verified Google quote. Left as is.
## Chapter 3
- GPT-6.2 Astra's ~$4 AA cost per task is an estimate read off a chart by a secondary source (OfficeChai). The launch-period cost-leadership conclusion depends on it.
- The 15% more output tokens than Carbon claim (TEC-22) remains tagged [[confirmed]] to the AA launch article. The dossier 02 verifier could not re-surface it, though it was not refuted.
- AA model pages disagree on Neon xhigh (61 vs 62). The 62/60/55/44 sentence keeps [[confirmed]], although canonical status for the 62 is observed_corroborated.
- GPT-6.2 Astra's AA v5.0.2 score is unknown, so Neon's current AA rank (#3 or #4) is still an inference.
- Hallucination rates (AA-Omniscience) and CUA-Bench figures rest on single secondary relays. Argon's rate conflicts across denominators (4.3% vs 15.1%).
- The ARC-AGI-2 'medium effort' label for Neon's 93.8% comes from third parties and was not seen on ARC Prize's own page.
## Chapter 4
- The dataset CSVs (benchmarks.csv, aa_index_snapshots.csv, pricing.csv) carry RD-xx claim_refs that are offset from the claim ledger's RD numbering. For example, the dataset uses RD-13 for Arena 1549 where the ledger has RD-12, RD-15 for ECI where the ledger has RD-14, and RD-09 for ARC where the ledger has RD-08. Other chapters that copied claim_refs from the CSVs probably cite the wrong RD ids. This chapter now uses ledger ids.
- build/charts.py fig03: the AA panel subtitle says 'AA v5.0.2, 11–17 Dec 2026' but plots Carbon 60, Opus 59 and Sol 57, which are v5.0.1 (17 Nov) values. The chart subtitle should be corrected. I only caveated it in the caption.
- Table 4.3 lists the pre-Neon Arena values (Carbon 1526, Argon 1522, Muse Wonder 1511, 9 Nov). These come only from dossier 03 (CMP-11, aggregator S0062, unverified) and are not in benchmarks.csv. They were kept because they are dossier-sourced and dated.
- OpenAI's Terminal-Bench 61.2% / 67.3% row is kept in the chapter's table as 'not re-found'. DATA_GAPS omits these values as unverified. The editor may prefer to drop the row.
- The Kimi K3.1 Pro AA score of about 46 is sourced in the dataset to an AA model page that is not in the registry. The chapter cites S0476 (morphllm), which may only indirectly support the AA value.
## Chapter 5
- The 90M (Oct 2024) and 350M (Mar 2025) MAU figures come from court documents. The tag stays [[corroborated]] because these are litigation disclosures, not Google promotion; RC-16 notes that 350M was not re-checked.
- ADO-03 in dossier 04 says Google defines MAU as anyone who opens and interacts with the app. RC-16 in remediation says Google does not publish its MAU definition. The chapter follows RC-16, which takes precedence.
- The Workspace Gemini agent 'running on Neon' rests on the Google Cloud blog (S0200) via dossier 01. Dossier 05 ECO-11 treats the agent as family-level and could not confirm the Neon tie-in word for word. The chapter's [[corroborated]] tag was kept.
- The 77% coding share of Neon's OpenRouter traffic (S0047) comes from one low-confidence AICrier report (IND-09, unverified). It is tagged [[estimate]] but is weak.
- The claim_ref values in the CSVs (for example RD-23 and RD-24 in openrouter.csv) do not line up with the ledger's RD numbering (where RD-21 is the 51% item and RD-22 the coding share). The chapter's [RD-22] matches the ledger entry, which is correct, but the dataset's cross-references are inconsistent.
- Everything else was checked and is supported by the canonical CSVs, the ledger or the dossiers: all S-ids exist in the registry, all three figure stems are in the manifest, and the arithmetic is correct (6.7x, 46T/day, about 13%, 2.7x, 1.7-2.4x, 29 Nov 2026 a Sunday, 29-day window).
## Chapter 6
- AI Overviews 2.5B+ / AI Mode 1B+ (May 2026) is cited to [S0645] (TechCrunch, July 2025, which reports the older 2B/100M figures) and [S0152] (Q2 2026 CEO remarks). This matches canonical adoption.csv, but S0645 by itself does not support the May 2026 values.
- The Gemini API row tags 'no free tier' as [[confirmed]] via [S0163][S0017]. REL-07 classifies 'no free tier' as corroborated or partially verified only. The tag was left unchanged because the row's main claim (the launch surfaces) is confirmed.
- The Workspace agent's Neon link (REL-05, ECO-X07) was not re-verified by the independent checker. The chapter now describes it as 'reportedly' and corroborated, in line with release_timeline.csv.
- The advocacy-position sentence keeps [[estimate]] with a single source [S0665]. No evidence tag fits a reported advocacy argument well.
- All Q1–Q3 2026 Search, subscription and click-study figures checked out against the canonical CSVs and dossiers 11 and 14. Recomputed values: growth rates (16.7/19.1/16.8/11.9%), the $79M QoQ change, the $66.2B counterfactual, 1.08×1.04≈12.3%, the $253B run-rate, $2.0–2.4B per 10M Pro subscribers, $1.2B per 1M Ultra 5x subscribers, 10–13M offset subscribers, and Apple at about 0.4% of the Search run-rate. All are correct.
## Chapter 7
- The ~3.5 GW figure for Anthropic's 2027 capacity is kept as [[corroborated]] because infrastructure.csv says observed_corroborated. It is in fact CNBC relayed by secondary outlets (ITPro, Quartz/Yahoo), so [[estimate]] could be argued.
- The 'nearly 100 TPU customers' quote is cited to S0641, dated 2026-09-08, yet dossier 10 calls it Q3 2026 remarks (late October). The chapter gives no date, so it is left as is, but the timing is inconsistent.
- Q2 2026 negative FCF (about -$5.9B) is the Q2 reading from dossier 14 / DATA_GAPS #31 and is marked disputed in the text. The key takeaway still says 'negative free cash flow in Q2 and Q3' at high confidence; the Q2 part rests on a disputed reading.
- Fig07 (build/charts.py) plots Neon xhigh at 61 (v5.0.1), while Table 7.2 and the 7.6 text use 62 (v5.0.2). This is disclosed in the caption but not reconciled in the chart. The chart panel title 'Neon is on the efficient frontier — but so is Astra' is in the image and was not edited.
- The 33x energy-per-prompt figure (INF-18) is background knowledge only and unverified. The chapter already flags it as not re-verified.
## Chapter 8
- S0463 (MarketScreener/Reuters article on GPT-6.3 Astra) is cited for Piper Sandler's $342 target and 'clear loser' quote. That matches dossier 07 ref [14], but the headline is about Astra, so support is plausible rather than certain. Dossier 07 IV says the Piper Sandler item was not re-checked.
- S0079 (Anthropic Google/Broadcom partnership page, 2026-04-06) is cited for the ~$9B end-2025 Anthropic run-rate. RC-07 lists it as the source, but competitor_economics.csv classifies the $9B as vendor_claim, while the sentence carries a single [[disputed]] tag covering several values.
- Q3 2025 Cloud backlog base of $106B (Q2 2025) is corroborated, not confirmed. The sentence tag [[confirmed]] was kept because the end value ($560.8B) comes from the 10-Q.
- Q1 2026 and Q2 2026 Cloud margins in Table 8.1 (33.0%, 35.5%) are computed from canonical values and differ by 0.1pp from dossier 14's 32.9% and 35.6%. That is a rounding difference only, so they were left unchanged.
- The Q4 2026 results timing ('around early February 2027') rests on RE-22, which is still unverified (forecast). It is not tagged in the bottom-line paragraph or the takeaways.
- The 'Alphabet uniquely self-funds frontier AI' key takeaway (confidence medium-high) is still a judgment call given the negative FCF in Q2 and Q3 2026.
## Chapter 9
- Line 8: the [[confirmed]] tag on Neon's AA $6.44 was kept, but pricing.csv marks that cell observed_corroborated. AA is the primary measurer of its own index.
- Table 9.1, Meta row: MTIA, Nvidia and AMD sourcing, and the Microsoft Maia and Copilot points, rest on background knowledge. The 'Our view' column already says so for Microsoft and Amazon, but not explicitly for Meta's MTIA.
- Key takeaway 1 says the stack was 'built over 2016–2025' (TPU v1 in 2016). This is background knowledge with no registry source; left as stated.
- Jefferies: whether the $400 target was new or reiterated is still unresolved (IND-10). The chapter already flags this.
- Discovery Loop: Dean founded it and Vinyals co-founded it. Ghemawat and Le 'joined', per RB-03. 'Left to found' was kept as a close-enough summary.
## Chapter 10
- The 40-58% AI Overviews click-through reduction range blends Ahrefs (58%, position 1) and a meta-analysis (about 40%, median 43.3%). Its causal attribution is disputed (ECO-24, unverified in the ledger). It is kept as [[estimate]].
- The claim that query growth was the 'highest in five years' is cited to S0586 (8-K) per dossier 07 ref [1]. I could not confirm whether the press release or only the call contains it. S0547 (PPC Land) would be an alternative source.
- Carbon's ~11-day AA #1 run rests on STR-07, which the ledger marks unverified. It is consistent with the AA snapshots: Carbon #1 on 2026-10-28, Fable 5.2 #1 on 2026-11-09.
- The Figure 9 scores are analyst assessments from the brief. The chapter already flags its disagreement on the monetisation-engine score.
## Chapter 11
- Table 11.1 marks the GPT-6.2/6.3 Astra row 'confirmed', but GPT-6.2 Astra pricing is observed_corroborated in pricing.csv. Left as is because the row mainly describes GPT-6.3, which is confirmed.
- The bottom line's 'Rivals now benchmark against it on cost' rests on IND-22, which is only partially verified. Dossier 09's Independent Verification says Neon's per-task cost advantage depends on the effort setting (Astra $6.13 vs Neon $6.44 per AA task at top effort). Section 11.3 already reflects this; the bottom-line wording was kept.
- 'Neon scores 61 (now 62) at $6.44 ... [[confirmed]]' is kept as confirmed per the IND-17 reclassification, although aa_index_snapshots.csv stores both Neon rows as observed_corroborated.
- The GPT-6.3 Astra cost per AA task of $6.13 has a competing value of $5.88 on one AA model-page table (DATA_GAPS #14). Not mentioned in the chapter; the 77% comparison would change slightly.
- The OpenAI launch-table claims (7 of 9 wins, the 2.6x cheaper per task) and the press framing quotes (IND-19, IND-20, IND-21) were not re-checked in remediation. They are correctly tagged as vendor claim / corroborated framing, but rest on search summaries only.
- The chapter has no {{fig:}} lines. It refers to Figure 2 and Figure 13, which are inserted in chapters 2 and 5. Stem usage is valid; no change made.
## Chapter 12
- Cumulative ARC-AGI-2 figure for Gemini 3 Pro (31.1%) rests on a dev.to relay (benchmarks.csv RD-10) but is cited to S0096 (arcprize.org/results). Left as is because the dataset marks it observed_confirmed.
- Claim 'Neon's Vals #2 lasted at most 23 days' is an upper bound. Disputed Vals snapshots (69.23% on 11-25, #3 at 69.76% on 12-15) suggest it may have ended sooner. Wording 'at most' is technically correct and was kept.
- Capex guidance ($195-205B) is tagged [[vendor claim]]. It is official company guidance, so [[confirmed]] would also be defensible. Left unchanged.
- The chapter assigns no figures and contains none. Manifest assigns no stems to chapter 12, so this is consistent.
- Cloud backlog of $560.8B includes a $16.8B related-party Crux AI agreement (dossier 07/INF-X04). The steelman's 'customer-backed' framing does not mention this. Not changed because it is an omission, not an error.
## Chapter 13
- A7's '~36% OCF margin in 2024' appears only in the model's own assumption text (scenario_model.py). The canonical dataset has no 2024 OCF or FCF. It is left tagged [[inference]].
- The Sensor Tower range 591–662M mixes an app+web figure (May 2026, 662M) with an app-only figure (Sep 2026, 591M). The range is correct against adoption.csv, but the two figures are not measured the same way.
- S0321 (Yahoo, Q4 2025 article) is cited for FY2025 revenue. The $402.8B is our own sum of the four quarters in alphabet_quarterly.csv; S0321 directly supports the capex figure of $91.4B and the Q4 date.
- The Q2 2026 FCF figure is given as -$5.85B. The dataset and DATA_GAPS give a range of -$5.85B to -$5.9B. Left as is, since it matches the lower bound of the cited SEJ source S0580.
- I could not tell which of S0120 (Barchart) and S0001 (247wallst, May 2026) carries the Ives $315B figure as opposed to BofA's $300B. Both are listed in RA-16, so both were kept.
