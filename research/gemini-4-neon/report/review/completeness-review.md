# Completeness review: "Gemini 4 Neon: Google's AI Leadership & Strategic Impact"

Reviewer role: completeness critic. Scope: `report/sections/01–13*.md` checked against the research brief (workstreams, pre/post analysis, structural advantages, Economics of Intelligence, adversarial challenges, scenarios, visualisations). Evidence checked: `data/*.csv`, `data/DATA_GAPS.md`, `data/claim_verification_ledger.csv`, `data/source_registry.csv`, `models/`, `dossiers/01–14` (10–14 and the Independent Verification sections take precedence), and `build/_unresolved.md`. No web searches were run. Every source ID proposed below was checked against `data/source_registry.csv`, and every claim ID against the ledger.

## Overall verdict

The thirteen chapters cover the brief's core analytical spine well:
- release, technical, competitive, adoption, ecosystem, infrastructure, financial, strategic and industry workstreams;
- the Search dilemma;
- the three Economics-of-Intelligence hypotheses;
- all seven adversarial challenges;
- three scenarios with an FCF sensitivity.

Attribution discipline (Neon vs the Gemini 4 family vs Alphabet as a whole) is consistently strong.

The gaps fall into four groups:

1. **The report has no front end.** There is no executive summary or closing synthesis that answers the central question, and the executive dashboard (fig01) appears nowhere.
2. **Three brief items get little more than a paragraph:** public attention / search interest / media sentiment, YouTube, and DeepMind research capability.
3. **The comparison set is lopsided.** Microsoft and Meta get bullet points, while OpenAI and Anthropic get full treatment. Time sovereignty is the thinnest of the six Economics-of-Intelligence dimensions.
4. **The pre-vs-post analysis is spread across chapters.** No single matrix covers all seven required dimensions, labels each signal as launch enthusiasm or sustained impact, and lists the confounders. The scenarios also do not map explicitly onto the six outcome dimensions the brief names.

For most of these gaps the evidence already exists in the dossiers and CSVs. Where it does not, the fix is to state the gap.

## Coverage matrix

| Brief requirement | Status | Where covered | Gap ref |
|---|---|---|---|
| Release workstream | Covered | Ch 2 | — |
| Technical workstream | Covered | Ch 3 | — |
| Competitive (GPT-6.3 Astra, Claude) | Covered | Ch 4 | — |
| Competitive: Microsoft, Meta | **Weak** | Ch 4.6 (Meta, 1 bullet); Ch 9.3 (1 bullet each); Table 9.1 | G5 |
| Adoption / reception | Covered | Ch 5 | — |
| Ecosystem: Search, Gemini app, Workspace, Chrome, Antigravity, Cloud | Covered | Ch 6, 5, 7, 8 | — |
| Ecosystem: Android | Partial | Ch 6 Table 6.1 (one row) | G10 |
| Ecosystem: YouTube | **Missing as analysis** | Ch 6 (Ultra bundle; "no evidence" row); Ch 13 (model segment, not shown) | G3 |
| Infrastructure | Covered | Ch 7 | — |
| Financial | Covered (YouTube omitted) | Ch 8 | G3 |
| Strategic | Covered | Ch 9 | — |
| Industry | Partial | Ch 11 (competitor responses only; no chip, publisher or ecosystem read-across) | G12 |
| Pre/post: performance and rankings | Covered | Tables 3.4, 4.3; Fig 4 | — |
| Pre/post: Gemini adoption | Covered (no post data, stated) | Ch 5.1, Table 5.1 | — |
| Pre/post: developer / API demand | Covered | Ch 5.2, Fig 13, Fig 5b | — |
| Pre/post: enterprise / Cloud | Partial | Ch 5.3, Ch 8.4 | G7 |
| Pre/post: public attention, search interest, media sentiment | **Weak** | Ch 5.1 (one paragraph) | G2 |
| Pre/post: valuation / investor expectations | Partial | Ch 8.3, 9.5, 11.4 | G11 |
| Pre/post: competitor strategies | Partial | Ch 11 (OpenAI, Anthropic only) | G12 |
| Launch enthusiasm vs sustained impact | Partial (adoption and stock only) | Ch 5.4, 8.3 | G7 |
| Controlling for unrelated Alphabet developments | Partial (stock only) | Ch 1 (principle), Ch 8.3 (5 confounders) | G7 |
| Structural advantages: TPU, capital, cloud | Covered | Ch 7, 9.1 | — |
| Structural advantages: DeepMind research | **Weak** | Ch 9.1 (one bullet) | G4 |
| Structural advantages: distribution / integration (Search, YouTube, Android, Workspace) | Partial | Ch 6, 9.1 | G3, G10 |
| Structural advantages: agents / dev tools | Covered | Ch 5, 6, 9.1 | — |
| Structural advantages: multimodality | **Weak** | Ch 3 (evidence gap row); Ch 9.1 (one bullet) | G9 |
| Structural advantages vs OpenAI / Anthropic | Covered | Ch 9.3–9.4, Fig 10 | — |
| Structural advantages vs Microsoft / Meta | **Weak** | Table 9.1 scores only | G5 |
| Ecosystem strengthened vs Search/ads threatened | Covered for Search; **YouTube ads absent** | Ch 6.4–6.5, 10.3 | G3 |
| EoI: Value Creation / Capture / Retention / Ownership / Scalability | Covered | Ch 10 | — |
| EoI: Time Sovereignty | **Weak** | Ch 10 Tables 10.1, 10.3, 10.4 (one row each) | G6 |
| Capture Gap, Supernova Paradox, value chain as hypotheses | Covered | Ch 10.3, 10.4, 10.6 | — |
| Seven adversarial challenges | Covered | Ch 12.1–12.7 | G13 (minor) |
| Scenarios: AI leadership, adoption, search, cloud, profitability, competitive positioning | Partial | Ch 13 (financial drivers + unlinked overlays) | G8 |
| Sensitivity analysis | Partial (FCF only) | Ch 13.5, Fig 12 | G8 |
| Central-question answer / classification | **Missing as synthesis** | Ch 2.8 (preliminary), Ch 12.9 (red-team verdict) | G1 |
| Visual: dashboard | **Missing** | fig01 rendered in `charts/` but never placed | G1 |
| Visual: timeline, benchmarks, pre/post, ecosystem, revenue/capex, value chain, G vs O vs A, scenarios | Covered | Figs 2–4, 6, 8, 8b, 9–12 | — |
| Visual: adoption and **attention** trends | Partial (adoption only) | Fig 5, 5b, 13 | G2, G14 |
| Visual: TPU economics | Partial | Fig 7 (capex + price-performance; no TPU-specific panel) | G14 |

---

## Gaps and required fixes (most severe first)

### G1 (critical): No executive summary or closing synthesis; executive dashboard and KPI tiles are never placed

**Problem.**
- `report/sections/` runs from chapter 1 (methodology) straight to chapter 13 (scenarios). Nothing answers the central question in one place: has Neon fundamentally strengthened Google, can Google convert it, and is Neon incremental, a breakthrough or a structural turning point?
- The answer is split across Ch 2.8 ("preliminary view, medium confidence"), Ch 9.6, Ch 10.7 and Ch 12.9 ("incremental advance inside a structurally strong position").
- `fig01_executive_dashboard` is generated by `build/charts.py` (lines 402–445) and exists in `charts/`, but no `{{fig:fig01_executive_dashboard|…}}` line appears in any chapter.
- The `{{kpis}}` tile block defined in `build/assemble.py` (KPIS list) is also never used.
- Appendix C (`assemble.py` `appendix_files`) lists `report/Executive-Summary.md / .pdf`, but that file does not exist.

**Fix.**
1. Add `report/sections/00-executive-summary.md` (`# Executive Summary`), or confirm a separate executive-summary step will produce it and add it to the build. It should contain:
   - the `{{kpis}}` block;
   - `{{fig:fig01_executive_dashboard|Figure 1. …}}`, with a caption that repeats the chart's own caveats (panel 1 mixes AA v5.0.1 and v5.0.2; panels 3–5 are pre-Neon by construction; Opus 5.5 cost/task is an estimate);
   - the three-level classification from Ch 2.8, confirmed against the red-team result in Ch 12.9:
     - Neon: incremental in capability, significant in commercial packaging;
     - Gemini 4 family: execution recovery;
     - Alphabet: structurally strong but not yet economically decisive;
   - one confidence statement per conclusion;
   - the cross-dimension pre/post matrix from G7;
   - a "what would change our view" list. Ch 12.9's last column and Ch 13.6 signposts already provide it.
2. Optionally add a short closing chapter, "14. Conclusions and implications", with one paragraph each for investors, strategy executives and AI-policy analysts. The policy content already exists: the Ch 2.6 safety carry-forward, the Ch 6.4 and 9.2 regulatory items, and the Astra safety-test figure in Ch 4.4.

**Evidence.** All inputs are already in the chapters. The KPI values in `assemble.py` KPIS match the canonical CSVs.

### G2 (major): Public attention, search interest and media sentiment have no pre-vs-post analysis

**Problem.** The brief requires a pre-vs-post read of "public attention/search interest/media sentiment". The whole treatment is one paragraph in Ch 5.1: an App Store peak, Apple's annual rank, Year in Search, and a pre-Neon Trends average. Media and investor sentiment is touched only through developer quotes (Ch 5.2) and the Jefferies note (Ch 8.3 / 11.4). Nothing traces the narrative arc before launch, at launch and after Astra, and nothing labels it as enthusiasm or sustained.

**Fix.** Add a subsection to Ch 5, "5.4a Public attention and media sentiment, before and after launch", with a three-column table (pre-Neon / launch window 18 Nov–10 Dec / post-Astra 11–17 Dec). Re-reference it in Ch 8.3 for investor sentiment. Contents:

- **Search interest.**
  - Pre-Neon US 52-week Google Trends averages: ChatGPT 75.7, Gemini 5.8, Claude 4 [S0631] [[estimate]].
  - Year in Search 2026 (data through 23 Nov) has no AI chatbot in its top lists [S0367] [[estimate]].
  - State explicitly that no November–December 2026 Trends series was retrieved, so post-launch search interest is **unmeasured** (dossier 04 Unresolved Q5; Ch 5 limitations).
- **App-store attention.**
  - Gemini was #6 in US Top Free on launch day **and still #6 on 25 Nov**, which suggests a sustained plateau rather than a spike [S0745] (ADO-17).
  - Gemini ranked #2 on Apple's 2026 annual chart, up from #10 [S0313] [[estimate]].
  - Contrast with September 2025, when Nano Banana, not a model release, took Gemini to #1 (dossier 04 ADO-17). This shows image features have moved consumer attention more than frontier text models have.
  - Note that no November download totals exist.
- **Media narrative arc.**
  - Pre-launch: "Google behind", through the 3.5 Pro delay [S0491], SemiAnalysis "silently cancelled" [S0513] and the leadership exits [S0690].
  - Launch: influencer praise [S0511][S0503]; the "Gemini 4 Neon is a hit" framing [S0021]; "Gemini Neon wins over developers as Claude comes under fire" [S0066]; "Google #1 coding model for the first time" [S0327]; scepticism about naming and "benchmaxxing" [S0713][S0496].
  - Post-Astra: press reframed the race as OpenAI vs Anthropic [S0463][S0344], with OpenAI "back in the race" [S0498][S0305].
  - Social-media friction: an OpenAI leader's jab at TPUs and Google's "psychosis" reply to claims Neon was "nerfed" [S0711] (IND-25) [[corroborated]], low weight.
  - Musk's "super impressive" remark [S0709] (ADO-X07) is single-source; keep it out or tag it [[estimate]].
- **Investor sentiment pieces.** Seeking Alpha "Neon makes the bull case more concrete" / "rating upgrade" [S0595] (IND-15); Kalkine's "no confirmed catalyst" for the 30 Nov gain [S0429]; Simply Wall St on the drop [S0316].
- **Classification.** Developer and sell-side sentiment shows a two-week **launch-enthusiasm** spike. Consumer attention is a flat plateau (#6 to #6). The narrative was **not sustained** past 11 Dec [[inference]].
- **Explicit gap statement.** No systematic media-sentiment index (tone scoring, volume of coverage), no Wikipedia pageviews and no Similarweb traffic were collected (dossier 05 limitations, line 294). The sentiment reading is qualitative and subject to selection bias.

Also amend the Fig 5 caption, or the Ch 5 text, to say that attention trends could not be charted because no post-launch attention series exists in `adoption.csv`. The brief's "adoption & attention trends" visual is therefore only partly delivered (see G14).

### G3 (major): YouTube is almost absent, as a business, as an ad engine and as an AI surface

**Problem.** The brief names YouTube in both the ecosystem workstream and the structural-advantage list, and asks whether Gemini threatens "search/ads". The report mentions YouTube only as:
- the YouTube Premium bundle inside AI Ultra (Ch 6.2);
- the driver of the 350M subscriptions (Ch 6.2, 8.4, 12.4);
- the EC probe's "YouTube content" (Ch 6.4);
- a "no evidence" row in Table 6.1;
- an unshown segment in the scenario model.

Missing: the YouTube ads series in `alphabet_quarterly.csv` (`youtube_ads_bn`, all 11 quarters) is unused in Ch 8, and Table 8.1 has no YouTube column. The Q3 2026 YouTube ads slowdown is not mentioned anywhere. That slowdown is the second ads line, and it bears on the "threatening ads" question.

**Fix.**
- **Ch 8.1.** Add a YouTube ads column to Table 8.1 (Q2 2025 9.79 → Q3 2026 11.21) and one bullet:
  - YouTube ads grew +11% in Q1 2026, +13% in Q2 and +9% in Q3 ($11.21B vs $10.26B a year earlier), below an expectation of about $11.4B [S0586][S0747] (FIN-07) [[corroborated]] / [[estimate]] for the consensus.
  - Add an explicit statement that **no source links the deceleration to AI** [[inference]].
- **Ch 6.4 or 6.5.** Add a short "Beyond Search: YouTube" paragraph:
  - The ads slowdown above. Piper Sandler's ad-buyer survey ("clear loser") is already cited in Ch 8.3 [S0463].
  - YouTube Music/Premium passed 150M subscribers including trials [S0372] (FIN-23, `adoption.csv` row "YouTube Music and Premium subscriptions") [[corroborated]].
  - AI Ultra bundles YouTube Premium [S0599][S0175], which makes YouTube a retention lever for AI subscriptions.
  - The EC probe covers the use of YouTube uploads for AI training without an effective opt-out [S0647] (dossier 11 §RB, line 153).
  - Gap statement: no Gemini/Neon feature inside YouTube was found, and targeted YouTube searches were never run (ECO-32). YouTube's 2B+ logged-in users is background knowledge, not re-verified (STR-11). Either omit that number or tag it "background, not re-verified".
- **Ch 9.1 Distribution bullet.** Add YouTube as a distribution and data asset, with the ECO-32 caveat.
- **Ch 13 Table 13.3.** Add the YouTube ads row the model already computes (2025A 40.4; 2026E 44.6; 2030: 56.3 / 63.0 / 70.2, from `models/scenario_outputs.csv`). Today the reader cannot see one of four modelled segments.

### G4 (major): DeepMind research capability gets one bullet

**Problem.** The brief lists "DeepMind research" as a structural advantage to compare against rivals. Ch 9.1 "Research depth" cites only the 2024 Nobel and AlphaGenome. The organisational turbulence in Ch 2.7 / 9.2 / 12.5 is covered as a weakness, but the research pipeline and its product read-through are not. Remediation dossier 11 §7 has a full 2026 research inventory that goes unused.

**Fix.** Expand Ch 9.1 into a subsection "9.1a DeepMind: research engine and talent", 150–250 words:

- **2026 output** (RB-18, [[vendor claim]] on capability, publication corroborated):
  - AlphaGenome open-sourced with a Nature paper, Jan 2026 [S0603];
  - AlphaEvolve moved into core infrastructure and is used to help design next-generation TPUs, 7 May 2026 [S0247];
  - WeatherNext 3, now in Search, Gemini, Maps and Cloud, and the AlphaGenome Atlas, both Sep 2026 [S0261];
  - AlphaGenome 2, 11 Nov 2026 [S0610];
  - background: AlphaFold 3 [S0482] and the Nobel [S0501].
- **So-what.** The pipeline feeds products directly (WeatherNext in Search and Maps; AlphaEvolve in TPU design, which links research to the infrastructure advantage in Ch 7). Neither OpenAI nor Anthropic shows a comparable science portfolio in our evidence base [[inference]].
- **Counter-evidence:**
  - the Discovery Loop departures of Dean, Vinyals, Ghemawat and Le [S0690][S0703] (RB-02/RB-03);
  - a single-source report that the dedicated AlphaFold team was disbanded and staff moved to Gemini [S0578], with Jumper reported to be working on AI coding [S0664] (RB-21, [[estimate]], unverified);
  - not found: no Genie 4, no IMO 2026 / Deep Think result, no Isomorphic clinical milestone (dossier 11 RB-18 "Not found").
- **Research to frontier rank.** No Gemini 4 model appears in METR's Q4 2026 update [S0468]. Research depth has not yet become an independently measured long-horizon lead (link to Ch 3.3).
- **Gap statement.** DeepMind headcount, publication counts and compute allocation are not disclosed (dossier 08 line 444). No like-for-like research comparison with OpenAI, Anthropic, Microsoft Research or Meta FAIR/MSL was collected.

Add a "Research depth" row to the G5 comparison matrix.

### G5 (major): Microsoft and Meta comparison lacks depth; no structured comparison across the brief's seven structural levers

**Problem.** The brief asks for Google's structural advantages (TPU, DeepMind, distribution, Search/YouTube/Android/Workspace integration, capital, agents/dev tools/cloud, multimodality) against OpenAI, Anthropic, Microsoft **and** Meta.
- Ch 9 gives Microsoft one bullet: the 27% stake, the Anthropic investment, and the line "Copilot ... not verified".
- Meta gets one bullet, plus two lines in Ch 4.6.
- Fig 10 and Table 9.2 compare only Google, OpenAI and Anthropic, which is acceptable for the figure the brief specifies, but no table lines up all five firms by lever.
- Several material Microsoft and Meta facts in remediation dossier 12 are unused.

**Fix.** In Ch 9, add "9.3a Microsoft and Meta: the other integrated players" and a Table 9.1b: rows are the seven levers plus Research; columns are Google, OpenAI, Anthropic, Microsoft and Meta. Each cell gives evidence plus a status tag; where the dataset has nothing, write "not in evidence base". Content available:

- **Microsoft.**
  - About 27% of OpenAI, worth about $135B (Oct 2025) [S0178] (RC-06; `competitor_economics.csv`).
  - The 27 Feb 2026 joint statement kept Azure exclusivity for stateless APIs [S0179].
  - The 27 Apr 2026 amendment made the IP licence non-exclusive through 2032. OpenAI may serve on any cloud, Microsoft stops paying OpenAI a revenue share, and OpenAI's payments to Microsoft continue through 2030 subject to a cap [S0527][S0719] [[confirmed]].
  - Invested in Anthropic (Nov 2025) [S0084].
  - 2026 capex is disputed at $190B vs about $170B [S0733][S0758].
  - Key so-what: **Microsoft-owned GitHub Copilot distributed Neon on day one** across Pro+, Max, Business and Enterprise [S0150] [[confirmed]]. Microsoft's developer surface is a distribution channel for Gemini, the mirror image of Google's Workspace agent admitting Anthropic and OpenAI models [S0214] (dossier 08 line 183 inference).
  - Gaps: Maia 200 status, MAI models, and Copilot or Azure AI usage were not verified (DATA_GAPS "Other custom silicon"; STR-25 BK). Say so in the table.
- **Meta.**
  - Muse Spark (8 Apr 2026) was Meta Superintelligence Labs' first model and proprietary, a move away from open Llama weights [S0029][S0044] (RC-15) [[confirmed]].
  - Muse Spark 1.1 previewed a Meta Model API [S0044].
  - Muse Wonder (12 Oct, $4/$20) is Meta's "first frontier model". It scores AA 44 (52 on an older version) but sits level with Neon on Arena text (1512–1513 vs 1511–1512) [S0656][S0111][S0358][S0099] [[disputed]] on AA. Meta is therefore competitive on human preference, far behind on reasoning composites.
  - A reported multibillion-dollar TPU rental [S0604] [[estimate]]; capex of $135–145B [S0758] [[disputed]].
  - No Meta frontier release after October [RC-15].
  - Gaps: Meta AI assistant MAU, MTIA status and Meta's consumer AI distribution metrics are not in the evidence base (also an unresolved Ch 9 item: MTIA rests on background knowledge).
- **Ch 4.6.** Add one Microsoft bullet. Microsoft has no frontier model on any December leaderboard (STR-25), and GitHub Copilot Fusion is reported at 60.1% vs Neon 58.6% on BenchLM's coding-agent composite (dossier 03, line 99) [[estimate]], which shows a Microsoft agent-harness product competing at the application layer.
- **Ch 12.6.** Add Meta's Arena parity and xAI's pending Grok 5 [S0784] (RC-14) as catch-up evidence.

### G6 (major): Time Sovereignty is under-defined and thinly evidenced

**Problem.** Ch 10 defines time sovereignty as "control over one's own timeline: shipping cadence and investment horizon without depending on external capital or partners' capacity". It then gives the dimension one scorecard row (Table 10.3) and one comparative row (Table 10.4), supported by three data points: the 12.6% stock fall, Carbon's 11-day AA lead and the 3.5 Pro delay. The interpretation is not justified, and the dimension gets no subsection, unlike Capture (10.3), the Paradox (10.4) and Retention (10.6). Treating a stock fall as evidence of lost "sovereignty" is also weakly argued.

**Fix.** Add "10.6a Time sovereignty: who controls the clock?" with a short comparative table (Google / OpenAI / Anthropic; optionally Microsoft and Meta) across five clocks:

1. **Release clock.** Four Gemini 4 models in 49 days (CMP-23) against the 3.5 Pro slip [S0491][S0513]. Every lab refreshes its frontier every 3–11 weeks (CMP-29).
2. **Capital clock.**
   - Alphabet: self-funded, but FCF was −$5.85B in Q2 and −$9.07B in Q3 [S0580][S0544].
   - OpenAI: raised $122B at $852B and is forecast to burn about $25B in 2026 and $57B in 2027 [S0523][S0707]; Altman said no IPO in 2026 (`release_timeline.csv` 2026-09-12).
   - Anthropic: IPO capital [S0696].
3. **Compute clock.** Google's own TPU roadmap (Table 7.1). Anthropic's 2027 capacity depends on Google and Broadcom delivery, and the Broadcom filing reportedly ties extra capacity to commercial performance [S0326] (RC-11). Stargate Abilene ran 0.3–0.6 GW in April 2026 [S0303].
4. **Regulatory clock.**
   - D.C. Circuit ruling on default payments unlikely before 2027 [RB-08];
   - six-year ad-tech behavioural remedies [S0506];
   - the open EC probe [S0647];
   - for OpenAI: revenue-share payments to Microsoft through 2030 [S0527].
5. **Payback clock.** Just over 55% of the $560.8B backlog is due within about 24 months [S0587]. Model simple payback is 5.7–10.7 years (Table 10.2).

State the interpretation explicitly. Note the alternative reading of "time sovereignty": control over long-horizon autonomous work, meaning agent time horizons. Under that reading Google is weak on the evidence: no METR measurement of any Gemini 4 model [S0468], about 21 minutes per AA task [S0102], and GPT-6.3 Astra's 24-hour Persistent mode [S0767]. Score both readings, or justify choosing one. Then revise the Table 10.3 and 10.4 scores with this evidence.

### G7 (major): No consolidated pre-vs-post matrix, no explicit enthusiasm-vs-sustained labelling across dimensions, and no confounder register

**Problem.** Pre/post tables exist per chapter: Table 3.4 (performance), Table 4.3 (rankings), Table 5.1 (adoption) and Table 8.2 (stock). No single matrix covers the seven dimensions the brief names:
- performance/rankings;
- Gemini adoption;
- developer/API demand;
- enterprise/Cloud;
- attention/sentiment;
- valuation/expectations;
- competitor strategies.

None of the tables classifies each signal as launch enthusiasm or sustained impact. "Controlling for unrelated Alphabet developments" is done only for the stock price (Ch 8.3, five confounders). There is no reusable register of confounders by date and the metric each one contaminates. There is also no market- or peer-adjusted reading of the GOOGL moves.

**Fix.**
1. **Ch 1.** Add a "Confounder register" table, built from `release_timeline.csv` and `stock_events.csv` rows, with columns date / event / metrics contaminated / handling:
   - 22 Jul Q2 results and capex raise;
   - 23 Jul €890M DMA fine, whose $5.2B EC payment hit Q3 FCF [S0735];
   - 2 Sep ad-tech remedies [S0506];
   - 14 Sep iOS 27 Gemini-based Siri [S0299];
   - Q2 2026 SpaceX IPO equity gain (~$98B) and the Q3 $8.7B equity loss [S0028][S0507];
   - 28–29 Oct Q3 results and −12.6% [S0332];
   - 10–12 Nov Carbon GA and Hydrogen as free default [S0015][S0016];
   - 17 Nov GPT-6.2 Astra/Sol [S0706];
   - 18–19 Nov Anthropic IPO and Nasdaq −2.2% [S0696];
   - 20 Nov reported TPU chip-shipment cut [S0398];
   - 1 Dec Argon/Carbon price rise [S0700];
   - ~4 Dec Carbon opened to AI Pro in AI Mode [S0368];
   - 11 Dec GPT-6.3 Astra [S0526].
2. **Executive summary (G1), or a new Ch 5/8 bridging section.** Add one master table: dimension / pre-Neon baseline / launch window / post-Astra / Neon vs family vs Alphabet attribution / enthusiasm vs sustained / confidence. The cells can be lifted from Tables 3.4, 4.3, 5.1 and 8.2, plus the G2 and G12 rows.
3. **Ch 8.3.** Add an explicit gap statement: no index-adjusted or peer-adjusted (MSFT, META, AMZN, NVDA) return series was collected. Dossier 09 says its planned searches on Nvidia, Microsoft and Broadcom moves around 18 Nov were not run (lines 13, 190, 199). Only the Nasdaq's −2.2% on 19 Nov is available [S0696]. Event-study attribution is therefore not possible.
4. **Ch 8.2.** Add the GOOGL closes already in `stock_events.csv` but missing from Table 8.2: 23 Nov $282.10 (+6.3%, single source), 24 Nov $279.05, and 9 Dec $282.54 (Workspace agent rollout day). These show the stock did not react to the Workspace rollout, which is useful for the sustained-impact question.
5. **Enterprise/Cloud.** Add a row stating that no post-launch Cloud metric exists except the vendor claim that Hydrogen and Neon's first-four-day volume was more than double Gemini 3 Pro's [S0521]. Also note the unused vendor claim of nearly 500 Cloud customers processing more than 1T tokens a year (`adoption.csv`, 2026-10), which is a pre-Neon baseline.

### G8 (major): Scenarios do not map explicitly to the six required outcome dimensions; sensitivity covers FCF only

**Problem.** The brief requires conservative, base and accelerated scenarios to 2030 covering AI leadership, Gemini adoption, search transformation, cloud growth, profitability and competitive positioning, with sensitivity analysis.
- Ch 13 models Search, YouTube, Cloud, Other, OCF margin and capex.
- AI leadership, Gemini MAU and AI Mode query share appear only as "narrative overlays", explicitly "not linked" to the financials (13.3).
- Profitability is shown only as OCF margin and FCF. No operating-margin or Cloud-margin path is given, although Cloud margin is the report's key retention metric in Ch 10.
- "Competitive positioning" is one sentence in the conservative and base cases and absent from the accelerated case. OpenAI's and Anthropic's position in each world is never stated.
- Sensitivity is on base-case 2030 FCF only. There is no sensitivity for AI Mode monetisation (only the ±3pp Search proxy), external TPU revenue or subscription uptake.

**Fix.**
1. Add Table 13.2b "Scenario matrix by required dimension". Rows: AI leadership (AA/ECI rank band; duration of #1 spells), Gemini adoption (MAU path with the Sensor Tower caveat), Search transformation (AI Mode query share **and** the implied Search growth path from Table 13.2, stated as the link), Cloud growth (2030 Cloud revenue and share of revenue), profitability (OCF margin, FCF, capex intensity; state that Cloud OI margin is not modelled), competitive positioning (Google vs OpenAI vs Anthropic, including the TPU-toll role and rivals' funding positions from Ch 10.5). Columns are the three cases. Mark every overlay [[forecast]] / [[inference]].
2. Make the Search transformation link explicit in prose. The Search growth rates in Table 13.2 *are* the AI Mode monetisation assumption: conservative = AI Mode stays below classic yield, accelerated = at or above. Say so.
3. Sensitivity. Either run `models/scenario_model.py` for one more driver (an "AI-native revenue" lever combining subscriptions and external TPU revenue, if added to "Other"), or state explicitly that AI Mode yield, TPU merchant revenue and subscriptions are not separately modelled and so have no sensitivity. Add a one-line 2030 *revenue* sensitivity, or state that only FCF sensitivity is provided.
4. Show the YouTube row in Table 13.3 (see G3).
5. Add a probability-weighted 2030 revenue figure alongside the probability-weighted FCF (about $44B), using the existing 30/50/20 weights. This is arithmetic on `scenario_outputs.csv`.

### G9 (moderate): Multimodality as a structural advantage is asserted but not assessed

**Problem.**
- Ch 9.1 treats multimodality in one bullet (one in five AI Mode queries is multimodal).
- Ch 3 records "evidence gap" for multimodal benchmarks.
- Nothing pulls together that Neon is **text-out only** [S0278][S0452] (Ch 2.4), that real-time audio comes from a separate Gemini 4 Live model, and that GPT-6.3 Astra launched with native audio and video perception.

**Fix.** In Ch 9.1 (and the G5 matrix "Multimodality" row), replace the bullet with a short assessment:
- **Family breadth:** Gemini 4 Live and Live Translate, 2 Dec; first spoken reply in 0.39s, a vendor claim; separate model; in the app, Search Live, Translate and Meet [S0018][S0067] (ECO-29).
- **Usage:** 1 in 5 AI Mode queries uses voice, images or documents [S0153] [[vendor claim]].
- **Model-level evidence:**
  - no verified MMMU or Video-MMMU score for Neon;
  - Chartography 73.5% vs GPT-6.2 Sol 75.1% (Google's own table) [S0285];
  - BenchLM gives only an *estimated* multimodal aggregate [S0141] (TEC-18);
  - Gemini 3 Pro's MMMU-Pro 81.0% is the last verified Google baseline (TEC-18).
- **Rival:** GPT-6.3 Astra has native audio and video perception [S0767].
- **Historical attention:** Nano Banana drove Gemini to #1 in the App Store in Sep 2025 (ADO-17).

Conclusion [[inference]]: multimodality is a family and product-breadth asset, not a Neon model-level lead. Evidence on whether Google leads is absent. State that gap.

### G10 (minor): Android, Chrome and Workspace scale context is missing or unflagged

**Problem.** Distribution is the report's central structural advantage, but no chapter gives the installed-base scale of Android, Chrome, Workspace or YouTube. The only figures (Android 3B+ devices, Chrome about two-thirds share, about 89–90% Search share, YouTube 2B+, Workspace 3B+ users) are background knowledge in dossier 08 STR-11 and were never re-verified.

**Fix.** In Ch 9.1 (Distribution) or Ch 6.1, add one sentence stating that 2026 installed-base figures for Android, Chrome, YouTube and Workspace were not verified in this research (STR-11; dossier 08 line 444). If the numbers are quoted at all, label them "background knowledge, pre-2026, not re-verified" and tag them [[estimate]]. Keep the Android evidence that exists: Gemini Intelligence on recent Pixel and Galaxy flagships, May 2026, extended to Pixel 10 on 10 Nov [S0172] (ECO-30), with no Neon link. Add the US v. Google detail that Chrome and Android divestiture was rejected (dossier 11 line 97) [S0348]. It explains why the distribution channels remain intact.

### G11 (minor): Investor-expectations pre/post is narrative only; valuation multiples absent

**Problem.** Ch 8.3 and 9.5 describe target cuts and the Jefferies note, but no table shows how expectations moved from before Q3, to after Q3, to after Neon, to after Astra. No valuation multiple (P/E, EV/sales) appears anywhere.

**Fix.**
- **Ch 8.3.** Add a small table built from existing citations:
  - pre-Q3 targets: Cantor $420, JPMorgan $425, Goldman $435;
  - post-Q3 targets: $350 / $375 / $385, with DA Davidson $350 → $300 [S0144][S0145][S0228];
  - Neon window: Jefferies $400 [S0392]; Piper Sandler $345 → $342 [S0463];
  - mid-Dec mean $392–400 [S0336] (RE-23);
  - market cap $3.973T (28 Oct) → $3.456T (29 Oct) → about $3.2–3.31T (16 Dec) [S0239][S0336][S0464].
- Add a gap line: no forward-earnings multiple or consensus-EPS revision series was collected, so valuation re-rating cannot be measured beyond price and target levels.

### G12 (minor): Competitor-strategy pre/post covers OpenAI and Anthropic only; industry read-across is narrow

**Problem.** Ch 11 handles OpenAI and Anthropic well but gives no pre/post view of Microsoft, Meta, xAI or open-weight strategy. It also does not state that chip-supplier and ecosystem reactions (Nvidia, Broadcom, Cursor and other IDE defaults) were never researched.

**Fix.**
- **Ch 11.** Add a compact table: competitor / strategic posture before Neon / observed action 18 Nov–17 Dec / evidence.
  - Microsoft: OpenAI exclusivity loosened in April [S0527]; Neon in GitHub Copilot on day one [S0150].
  - Meta: shift to closed Muse models [S0029]; no release after October (RC-15).
  - xAI: acquired by SpaceX, now "SpaceXAI"; a search extract reports that SpaceXAI acquired Cursor (single source); Grok 4.7 is current; Grok 5 not shipped [S0784][S0114] (RC-14).
  - Open weights: DeepSeek volume leadership [S0529].
- **Ch 11 Evidence limitations.** Add: Nvidia, Microsoft and Broadcom share reactions and Cursor/Windsurf default-model changes around launch were not researched (dossier 09 lines 13, 190, 199).

### G13 (minor): Adversarial chapter omissions

**Problem and fix.**
- **Challenge 7 (12.7).** Thesis-side evidence omits the TPU merchant-revenue channel: first system revenue in Q2 2026, with a "more meaningful revenue ramp in 2027" [S0487][S0720] (Ch 7.2). Add it as thesis evidence.
- **12.8 steelman.** The steelman's "capex is largely customer-backed" point should note that remaining performance obligations include a $16.8B related-party Crux AI agreement [S0587] (STR-X08; `_unresolved.md` Ch 12). This is a completeness omission flagged by the Ch 12 fact-check.
- **Challenge 6 (12.6).** Catch-up evidence covers OpenAI and open weights only. Add Meta's Arena text parity with Neon (Muse Wonder 1512–1513) [S0358][S0099] and the pending Anthropic and xAI catalysts (RC-13, RC-14). This makes clear the challenge is not only about OpenAI.

### G14 (minor): Visualisation coverage against the brief's list

**Problem and fix.**
- **Dashboard.** Not placed (see G1).
- **Adoption and attention trends.** Fig 5 / 5b / 13 cover adoption and developer share, but no attention series is charted and the canonical data has none. Fix: add a caption or text statement (see G2). Optionally add a small annotated panel of attention points to the dashboard narrative, *not* a chart: Trends averages pre-Neon; App Store #6 on 18 and 25 Nov; annual rank #10 → #2. Do not chart non-canonical values.
- **TPU economics.** Fig 7 shows Alphabet capex and AA price-performance but nothing TPU-specific (generations, perf/W, external GW commitments). Table 7.1 partly compensates. Fix: either add a third panel from `infrastructure.csv` (TPU generations and the Anthropic >1 GW / ~3.5 GW commitments), or retitle the caption so it does not imply TPU unit economics are shown. TPU revenue and cost are undisclosed (DATA_GAPS, Infrastructure).
- **Pre/post visual.** Fig 4 is performance-only. The G7 master table, placed next to the dashboard, gives the cross-dimension pre/post view in tabular form. Say so in the executive summary.
- **Fig 3 subtitle.** The AA panel says v5.0.2 but plots v5.0.1 values for Carbon, Opus and Sol (`_unresolved.md`, Ch 4). Correct the subtitle in `build/charts.py`.

---

## Incidental consistency issues found during the completeness pass

1. **Workspace agent "running on Neon".**
   - Ch 9.1 tags it [[confirmed]] [S0154][S0779].
   - Ch 5.3 and Ch 6.1 say "reportedly" / [[corroborated]], and note that the independent checker could not re-verify the link. ECO-11 treats the agent as family-level.
   - `release_timeline.csv` carries it as corroborated.
   - Fix: align Ch 9.1 to [[corroborated]] with "reportedly".
2. **Fig 9 is inserted twice** (Ch 9 and Ch 10). The assembler marks the second as "(Repeated for reference.)", which is acceptable. Ch 10's caption should not restate scores differently from Ch 9's. It currently says "all seven layers at or near scale" where Ch 9 says "six of seven at scale". Align the wording.
3. **Agent Arena long-horizon cost.** Arena's X post (Carbon $10.51 vs Opus 5.5 $21.13 vs GPT-6 Astra $31.08 per hour-long task [S0797], CMP-92, confirmed in dossier 03) is the only cross-lab agentic cost measurement, and it is unused. It is not in `benchmarks.csv`. If the editor allows dossier-only values (per the brief, with classification), it would strengthen the agents/dev-tools comparison in Ch 3.6 or 9.1. Otherwise leave it out.
4. **Policy coverage.** No chapter states that EU AI Act / GPAI code-of-practice obligations for Neon were not researched (no dossier evidence). Add one line to the Ch 9 Evidence limitations for policy readers.

## Editor's checklist

- [ ] G1: Executive summary with `{{kpis}}`, `fig01_executive_dashboard`, the classification answer, the pre/post master table and signposts. Create or remove the Appendix C reference to `report/Executive-Summary.md`.
- [ ] G2: Ch 5 attention and media-sentiment subsection, plus explicit attention-data gap statement.
- [ ] G3: YouTube ads column (Table 8.1), YouTube paragraph (Ch 6), YouTube row (Table 13.3).
- [ ] G4: DeepMind research subsection (Ch 9) from RB-18 and RB-21.
- [ ] G5: Microsoft/Meta subsection and five-company × eight-lever matrix (Ch 9); Microsoft bullet in Ch 4.6.
- [ ] G6: Time-sovereignty subsection with five clocks and an explicit definition (Ch 10).
- [ ] G7: Confounder register (Ch 1); master pre/post table; peer-adjustment gap statement; missing stock closes (Ch 8).
- [ ] G8: Scenario matrix by the six dimensions; explicit Search↔AI Mode link; sensitivity scope statement; probability-weighted revenue.
- [ ] G9–G14 and the consistency items as listed.
