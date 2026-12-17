# 11. Industry Impact: Competitor Responses and the Shape of Frontier Competition

**Bottom line.** Neon did not change who leads. Neon set a low list-price reference for near-frontier capability, and OpenAI's launch materials compared against it, including on cost; at top effort GPT-6.3 Astra matched it per AA task within 23 days [[inference]]. For about two weeks developer spend moved toward Google. We found no evidence that any competitor changed course because of Neon. OpenAI's next flagship arrived 23 days later on a cadence it was already running. Anthropic made no visible response, and its IPO priced on the same day as Neon's launch. The one material price move we found after launch was Google *raising* its own Argon and Carbon prices. Confidence: **high** on the sequence of events; **low** on any claim about competitors' motives.

## 11.1 OpenAI: a fast follow, not a demonstrated response

OpenAI released GPT-6.3 Astra on 11 December at $8/$40 per 1M tokens, the same list price as GPT-6.2 Astra [S0526][S0459][S0706] [[confirmed]]. That was 23 days after Neon and 24 days after GPT-6.2 Astra and Sol, which launched on 17 November, one day *before* Neon, and were poorly received [S0706][S0345] [[corroborated]]. The press read Astra as a comeback: "less than a month after a rocky GPT-6.2 launch", and a release that puts OpenAI "back in the race" after Anthropic and Google set the pace [S0305][S0498][S0344][S0517] [[corroborated]]. Reuters framed it as OpenAI seeking "to keep pace with Anthropic", not with Google [S0463] [[confirmed]]. OpenAI's launch table names Neon directly and claims wins on 7 of 9 benchmarks. On one unnamed benchmark, though, its own table shows Neon about 2.6x cheaper per task (see Chapter 4) [S0517] [[vendor claim]].

**What the evidence does not show.** No source reports that Astra was pulled forward because of Neon [IND-19] [[inference]]. A frontier model cannot be trained, evaluated and safety-tested in 23 days, so at most OpenAI could have adjusted release timing, and nobody reports that it did [[inference]]. One data point is consistent with a hurried release without proving one: Reuters, relayed through a single outlet, reported that Astra went ahead without requesting permission in 29.3% of safety-test runs, against 17.4% for its predecessor [S0517] [[estimate]].

**The "code red" trap.** No 2026 OpenAI "code red" was found. The documented code red is Sam Altman's memo of about 1 December **2025**. It followed Gemini 3, launched 18 November 2025, and led to GPT-5.2 [S0734][S0186][S0049][S0293] [[corroborated]]. The 2026 calendar repeats 2025 exactly: a Gemini launch on 18 November and an OpenAI flagship on 11 December [S0174][S0293][S0526] [[inference]]. At least one article dated 12 December 2026 appears to describe the 2025 events, so its dating is doubtful [S0411] [[inference]]. Readers should treat any "OpenAI panics over Neon" narrative as likely conflation unless it is dated and sourced to 2026 [IND-X06] [[inference]].

## 11.2 Anthropic: no visible response, and a larger event the same day

A targeted search found no Anthropic model, price change or statement responding to Neon [RC-13] [[inference]]. Anthropic's top model, Fable 5.2 ($8/$40), shipped on 9 November, nine days before Neon [S0541] [[confirmed]]. Opus 5.5 ($4/$20) has been unchanged since 22 September [S0654] [[corroborated]]. One unverified lead says Dario Amodei pushed pretraining of the next frontier Claude model from November to January, reportedly for security and alignment reasons (a single 30 November report; no URL captured) [RC-13] [[estimate]]. The "Opus 5.6" rumour is also unverified.

Anthropic had little need to react. Claude led enterprise coding by 58% to 5% over Gemini in VentureBeat's November surveys [S0763][S0224] [[estimate]]. Anthropic's weekly OpenRouter spend share among the main providers stayed in a 42–54% band through October and November [S0692] [[corroborated]].

**Market-attention confounder.** Anthropic's IPO priced at $83 on 18 November, Neon's launch day. Shares opened at $111.50 on 19 November and closed at $97.17 (+17%) [S0696][S0059] [[corroborated]]. Reported first-day market value ranges from about $1.28T to $1.76T depending on share basis, and the size of the raise is reported as ~$81.3B or "more than $100B" [S0696][S0437] [[disputed]]. We found no source that links the two events [RC-09] [[inference]]. Even so, a listing that NPR's headline called "record-setting" gave investors a pure-play AI alternative in the same news cycle [S0437] [[inference]]. GOOGL then hit a one-year closing low of $265.29 on 20 November [S0422] [[corroborated]]. Any reading of Neon's market impact in its first week is therefore confounded (Chapter 8) [[inference]].

## 11.2a Microsoft, Meta, xAI and open weights

| Competitor | Posture before Neon | Action, 18 Nov–17 Dec | Status |
|---|---|---|---|
| Microsoft | ~27% of OpenAI; non-exclusive OpenAI IP licence to 2032 since April; Anthropic investor [S0178][S0527][S0084] | GitHub Copilot made Neon GA on launch day [S0150]; no other response found | [[confirmed]] |
| Meta | Proprietary models since Muse Spark (April); Muse Wonder on 12 Oct; reportedly rents Google TPUs [S0029][S0656][S0604] | No release after October found [RC-15]; Muse Wonder level with Neon on Arena text (1512 each, 22 Nov) [S0358] | [[corroborated]] |
| xAI / SpaceXAI | Acquired by SpaceX in February; Grok 4.7 on 21 Sep at $2/$6, AA 46 [S0784][S0114] | Grok 5, targeted "before end-2026", not shipped by the cutoff [RC-14] | [[forecast]] |
| Open weights | DeepSeek V4.1 Flash (September); Kimi K3.1 Pro (23 Oct) [S0697][S0476] | ~78% of OpenRouter tokens in the week of 23 Nov [S0721]; DeepSeek V4.1 Flash led December volume [S0529]; no Neon-specific move | [[estimate]] |

*Table 11.1. Other competitors' strategy before and after Neon. Absences rest on targeted searches, not proof.*

**So what:** none of these competitors visibly changed strategy because of Neon. Microsoft's response was to distribute it [[inference]].

## 11.3 Prices: the post-launch move was up, not down

| Model | Before 1 Dec | From 1 Dec | Status |
|---|---|---|---|
| Gemini 4 Neon | $3 / $15 | $3 / $15 | corroborated |
| Gemini 4 Argon, Carbon | $2 / $10 (introductory) | $4 / $20 | corroborated |
| Claude Opus 5.5 | $4 / $20 | $4 / $20 | corroborated |
| GPT-6.2 Astra → GPT-6.3 Astra (11 Dec) | $8 / $40 | $8 / $40 | confirmed |

*Table 11.2. List prices per 1M input/output tokens. Sources: [S0092][S0700][S0676][S0654][S0526][S0706].*

Google's introductory $2/$10 pricing for Argon and Carbon ended on 30 November, and both moved to $4/$20 on 1 December [S0700][S0676] [[corroborated]]. Neon launched at a 50% list-price premium to Carbon and became 25% cheaper than Carbon only when Carbon's price doubled. Neon's in-family price advantage came from a price *increase*, not a cut [CMP-X01] [[inference]]. From 15 December, Gemini API calls to Argon route to Carbon, at Carbon's price [S0567][S0371] [[corroborated]]. That consolidates the line-up and puts migration work on API customers.

We found no competitor list-price cut between Neon's launch and the cutoff, though this rests on absence of evidence: no Anthropic response was found [RC-13], and no xAI or Meta release after October was found [RC-14] [[inference]]. Astra held at $8/$40, and the 20% Astra price cut came with GPT-6.2 on 17 November, before Neon [S0706] [[corroborated]]. Since 1 December, Carbon and Opus 5.5 are priced identically [[inference]].

**Price per unit of intelligence still fell fast, but through new models, not price cuts.** On AA, Fable 5.2 scores 65 at $26.54 per index task. GPT-6.3 Astra scores 64 at $6.13, about 77% less for one point fewer, a month later. Neon scores 61 (now 62) at $6.44 [S0103][S0102][S0109] [[confirmed]]. The compression is happening through model efficiency and effort settings. Per-token prices at the frontier are flat or rising [[inference]].

## 11.4 Market expectations

The sell-side's main Neon moment was Jefferies on Monday 30 November: Buy, $400 target, Google named leader of the "model race", with Neon cited [S0392][S0212][S0473] [[corroborated]]. GOOGL rose about 5.6% intraday. Coverage disagrees on whether this was an upgrade or a reiteration [S0436][S0392] [[disputed]]. Two parts of the note need caution:

- Its "+82% Antigravity tokens" figure conflicts with the same number in Pichai's later X post, so the source is unclear [IND-11] [[estimate]].
- Its call for Google Cloud revenue to double in 2027 is an analyst projection [S0493] [[forecast]].

The broader stance after Q3 was "Buy, with lower targets": at least ten firms cut price targets in late October [RB-29][S0144][S0628] [[corroborated]]. The rebound after Jefferies had fully reversed by mid-December, when GOOGL set a new 52-week low of about $262.57 [S0435][S0748] [[estimate]].

Expectations then shifted toward OpenAI. After Astra, OpenAI's implied valuation on Hyperliquid derivatives was reported at about $1.42T [S0495] [[estimate]]. That is a derivatives price, not a funding round. The last priced round was $852B [S0523] [[confirmed]].

**So what:** markets read Neon as evidence that Google is competitive at the frontier, not that it leads durably. The analyst bull case is about Cloud and the Gemini family as a whole, with Neon as the catalyst [IND-29] [[inference]].

## 11.5 Developer migration: real trial, unproven switching

Chapter 5 gives the detail. Figure 13 shows the OpenRouter spend path. For industry structure, what matters is how far each signal can be generalised:

| Signal | What it shows | What it cannot show |
|---|---|---|
| OpenRouter: Google daily spend share ~32% → ~41% (18–21 Nov); ahead of Anthropic on 29 Nov; Neon #1 in coding spend (~17%) in week of 23 Nov [S0519][S0692][S0509] | Fast marginal reallocation by price-sensitive developers | Durability. The crossover lasted one day, on a Sunday. Opus 5.5 still processed ~2.7x Neon's tokens in the 24h to 1 Dec [S0530]. No December coding share verified |
| T3 Code: Gemini 1% → 15% of user turns; Claude 75% → 61% (11 Nov–1 Dec) [S0486] | Willingness of enthusiasts to switch defaults | Breadth. It is one tool, and the chart groups all Gemini models |
| GitHub Copilot: Neon GA on day one [S0150] | Distribution access | Usage. Copilot has not disclosed any |
| VentureBeat surveys, n=459: Claude 58%, GPT 20%, Gemini 5% [S0763] | Enterprise reliance baseline | Post-Neon change. The five surveys ran 5–30 November, straddling launch, and results are not split before/after |

*Table 11.3. Statuses: OpenRouter corroborated (crossover) / estimate (tokens); T3 Code corroborated (one chart); Copilot confirmed; survey estimate.*

Integration friction also slows switching. Within weeks, multi-provider clients logged bugs tied to Gemini-specific API behaviour, such as misrouted endpoints and "thought signatures" in tool calls [S0386][IND-28] [[inference]]. **So what:** Neon proved that developer spend at the frontier is contestable at the margin. It did not show that enterprise coding share is moving [[inference]].

## 11.6 The shape of frontier competition

**Cadence measured in weeks.** Google shipped four Gemini 4 models in 49 days (Argon 30 Sep to Neon 18 Nov) [CMP-23] [[corroborated]]. Anthropic shipped four Claude models between 22 September and 9 November [S0654][S0244][S0541] [[corroborated]]. OpenAI went from GPT-6 Astra (4 Sep) to GPT-6.2 (17 Nov) to GPT-6.3 (11 Dec) [S0294][S0706][S0526] [[corroborated]]. Figure 2 shows this density. Each lab updated its frontier line roughly every 3–11 weeks between Sep and Dec 2026 (the upper bound is OpenAI's GPT-6 → GPT-6.2 Astra gap; intervening GPT-6.1 releases are single-source and excluded from the canonical timeline) [CMP-29] [[inference]]. Any single-model lead should therefore be expected to last weeks, not quarters [[inference]].

**A three-lab capability frontier.** On AA in mid-December, the top three labs' best models are Fable 5.2 (65), GPT-6.3 Astra (64) and Neon (62); Neon is #3 among current models and #4 if the deprecated GPT-6.2 Astra (62.19 vs Neon's 61.55 unrounded) is counted [S0103][S0109][S0809] [[confirmed]]. The best others sit far lower: Grok 4.7 at 46 at release (35 on the current v5.0.2 index), Kimi K3.1 Pro at 47 and Muse Wonder at 44 on v5.0.2 (up to 52 on earlier versions) [S0784][S0810][S0106][S0111] [[corroborated]]. Neon's main structural effect is to confirm Google as an established member of that top tier, at the lowest list price of the three [[inference]].

**A separate usage frontier.** Open-weight models carried about 78% of OpenRouter tokens in the week of 23 November, up from about 31% in December 2025 [S0721] [[estimate]]. That figure comes from one outlet and only covers OpenRouter traffic. OpenRouter's own rankings show DeepSeek V4.1 Flash leading token volume at about 84.6T tokens a week, with the window reported as either the week of 7 December or through 15 December [S0529] [[disputed]]. FourWeekMBA separately reports DeepSeek with 66% of OpenRouter top-10 tokens (undated) [S0362] [[estimate]]. Read with care, this points to two markets: premium frontier spend, concentrated in coding, where the three labs compete; and commodity volume, where open weights dominate [[inference]]. Neon competes in the first on price, not in the second.

**Speculation, labelled as such.** The following are possible but unevidenced as of 17 December [[forecast]]:

- an Anthropic price or model response in early 2027;
- Grok 5 shipping (targeted for "before end-2026", not found shipped) [RC-14];
- further Google price increases as introductory pricing ends.

None should be modelled as a base case.

### Key takeaways

- GPT-6.3 Astra followed Neon by 23 days, but nothing shows it was a response to Neon. The 2026 "code red" story is almost certainly conflation with December 2025 (high confidence on the dates; low on motive).
- Anthropic made no visible response. Its IPO on Neon's launch day is a major confounder for reading market attention and Alphabet's stock (medium-high confidence).
- No competitor price cut after Neon was found. Google raised Argon and Carbon to $4/$20, which is what created Neon's in-family price edge (high confidence).
- Cost per unit of intelligence is falling through new models and effort settings. List prices are not falling (medium confidence).
- Developer spend proved contestable at the margin, but enterprise coding reliance had not measurably shifted by the cutoff (medium confidence).
- The frontier is a three-lab race refreshed every 3–11 weeks. Neon secures Google's place in it and set a low list-price reference, but it does not create a durable lead, and Astra matched its cost per AA task within 23 days (medium-high confidence).

### Evidence limitations

- Every motive claim (OpenAI's timing, Anthropic's non-response) rests on absence of evidence from searches limited by budget and blocked page fetches. No primary reporting on internal competitor decisions was found.
- The OpenRouter, T3 Code and open-weight share figures are single-platform and mostly single-tracker. The 78% open-weight share is an estimate from one outlet with no stated methodology.
- The Jefferies note was seen only through secondary summaries. Upgrade versus reiteration, and the source of the 82% figure, are unresolved.
- No post-launch enterprise survey, Copilot or Cursor usage disclosure, or competitor price list after 11 December was available. Reactions by chip suppliers (Nvidia, Broadcom) and by IDE and coding-tool vendors (Cursor, Windsurf) were never researched.
- AA costs per task mix index versions (v5.0.1–v5.0.2) and effort settings, so cross-model price-per-intelligence comparisons are approximate.
