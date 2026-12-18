# 2. The Historical Evolution of Surveillance, 2000–2026

The privacy most people enjoyed in 2000 rested less on law than on cost. Watching someone took people. Keeping records took storage. Making sense of audio, video and text took listeners, watchers and readers. Assembling scattered public facts into a profile took time that few institutions would spend on an ordinary person. Between 2000 and 2026 these costs fell in sequence. Collection and storage became cheap first. Aggregation followed, through cloud platforms, advertising markets and data brokers. Interpretation, the last and most labour-intensive step, has been automated only since the mid-2010s, and for text and speech mainly since 2023. This chapter traces that sequence. It then sets out the constraints that historically limited surveillance, how AI changes each of them, and the five transitions that define the present period.

## 2.1 Chronology in brief

The legal story begins before the period. In 1989 *DOJ v. Reporters Committee* recognised a privacy interest in the "practical obscurity" of compiled criminal-history records, even though the underlying records were individually public; the Court was unanimous in its judgment [HIS-14]. After September 2001, US intelligence authorities expanded. Section 215 of the USA PATRIOT Act was later used for bulk collection of telephone records, and Section 702 was enacted in 2008 [GOV-02]. In June 2013 the Guardian published a secret court order compelling Verizon to hand over metadata on all calls in its systems, followed by reporting on the PRISM programme's collection from nine US internet companies [HIS-19]. The oversight board PCLOB concluded in January 2014 that the bulk telephone programme lacked a viable legal foundation, and the USA FREEDOM Act ended it in 2015 [HIS-20].

Meanwhile the technical base was changing. Smartphones went from novelty to near-universal [HIS-31]. Researchers showed that "anonymous" location traces were almost always unique [HIS-18]. Face recognition became about 20 times more accurate between 2014 and 2018 [HIS-25]. From 2023, language models began inferring personal attributes from ordinary text [HIS-38]. By 2025–26, AI-assisted monitoring had moved from research papers into government contracts and documented authoritarian use [HIS-39; HIS-40; AGT-31]. Figure 1 sets out the principal milestones.

![Fig. 1 — Surveillance and privacy milestones, 1989–2026: from judicial recognition of "practical obscurity" to a statutory lapse of Section 702 during which collection continued. Source: canonical dataset, key-events timeline from the historical workstream, independently fact-checked.](../charts/fig01_surveillance_timeline.png)

## 2.2 The collection layer

### Connectivity, smartphones and location

Global internet use rose from nearly 17% of the world's population in 2005 to an estimated 74%, about 6 billion people, in 2025 [HIS-32]. In the United States, smartphone ownership rose from 35% in Pew's first survey (2011) to about 91% [HIS-31]. The smartphone made continuous location data an ordinary by-product of using a phone. Two streams of that data mattered most.

The first is carrier records. In *Carpenter v. United States* (2018), prosecutors had obtained 12,898 cell-site location points over 127 days, about 101 a day, without a warrant [HIS-13]. The second is location data from software development kits embedded in apps. In 2018 a *New York Times* investigation found at least 75 companies receiving precise app location data, some of which claimed to track up to 200 million US devices [HIS-17]. The "anonymity" of such data was weak from the start. In 2013, four spatio-temporal points were shown to single out 95% of 1.5 million mobile users [HIS-18]. Precise coordinates are *observed*. Identification follows from a simple *inference*, for example that the place where a device spends its nights is its owner's home. What protected people was the effort of linking traces to names, not any shortage of the traces themselves.

### Advertising and real-time bidding

Behavioural advertising paid for much of this infrastructure. US internet advertising revenue was USD 124.6bn in 2019 and USD 258.6bn in 2024 [COR-32; COR-31]. It reportedly reached USD 294.6bn in 2025, with programmatic advertising at USD 162.4bn; both 2025 figures are unverified [COR-28; COR-29]. Programmatic real-time bidding (RTB) broadcasts bid requests to many prospective buyers. A 2022 estimate by the Irish Council for Civil Liberties put a US person's exposure at 747 broadcasts a day, against 376 in Europe, or roughly 294bn broadcasts a day across the United States [COR-25; COR-26]. The analytically important point is what a bid request contains. It carries directly *observed* signals, such as the page or app, device identifiers, location and time, alongside *inferred* audience segments [COR-42].

### Data brokers

Commercial data brokerage became a parallel collection system. In 2014 the Federal Trade Commission studied nine brokers and found that they held "billions of data elements covering nearly every U.S. consumer". The nine had about USD 426m in combined 2012 revenue [HIS-15]. One unnamed broker held about 3,000 data segments for nearly every US consumer, and another held over 700 billion aggregated data elements [HIS-16]. Federal oversight has since retreated. In May 2025 the Consumer Financial Protection Bureau withdrew a proposed rule that would have treated many brokers as consumer reporting agencies [COR-01]. Oversight shifted to the four states that run broker registries. California's registry reached a record 581 brokers in June 2026 [COR-11]. An April 2025 snapshot, unverified, counted about 750 unique entities across California, Vermont, Texas and Oregon [COR-04]. According to a third-party analysis that is also unverified, 32 of 603 California registrants disclosed selling data to an AI developer [COR-13].

The state became a customer of this market. A 2022 advisory report to the Director of National Intelligence, declassified in 2023, found that US intelligence agencies acquire growing volumes of commercially available information (CAI), including location data. It also found they did not know how much they held [HIS-10; GOV-06]. Agencies construe *Carpenter* narrowly, as permitting the purchase of data that would otherwise require a warrant [GOV-07]. A 2024 policy framework created a "Sensitive CAI" category, which regulates such purchases rather than prohibiting them [GOV-08].

### Cloud and storage

Computing and storage were concentrated with a few providers. By the third quarter of 2025, Amazon, Microsoft and Google held an estimated 63% of cloud infrastructure spending [HIS-35]. Concentration places data where a single legal order can reach it, and concentrates the compute that makes analysis cheap. Legislators have adapted compelled-assistance law to this architecture. The 2024 reauthorisation of Section 702 broadened the definition of the "electronic communication service provider" that can be compelled to assist [GOV-38]. Storage costs collapsed over the same period. Hard-drive cost per gigabyte fell from over USD 0.11 in 2009 to about USD 0.014 around 2022, though the decline has slowed [HIS-30]. IDC estimated 64.2 zettabytes of data created or replicated in 2020, and reported that under 2% of it was retained into 2021 [HIS-29]. That statistic describes all data, most of it transient, and it is not evidence about person-linked archives. Those are retained deliberately, and they are growing [HIS-27; GOV-23; HIS-10].

## 2.3 Cameras and face recognition

The physical sensor layer grew to roughly a billion cameras. IHS Markit estimated about 770 million surveillance cameras worldwide in 2019, about 54% of them in China, and projected more than 1 billion by 2021 [HIS-21]. National figures are much less reliable, and several could not be verified. Estimates for China range from about 200 million to over 500 million depending on source and definition [HIS-22; HIS-23], and UK estimates run from about 4.9 to 7.4 million [HIS-24]. The safe summary is "of the order of a billion cameras by the early 2020s, a majority in China".

For most of the CCTV era, footage was recorded but not interpreted. It was searched by hand after an incident, so human attention was the bottleneck. Deep learning broke that bottleneck for faces first. In NIST testing, the failure rate of one-to-many face search fell from 4% in 2014 to 0.2% in 2018, a gain NIST attributed to the industry's adoption of convolutional neural networks [HIS-25]. By April 2020 the best algorithm's error rate was 0.08% [HIS-26]. These are best-case results on good-quality portraits. Accuracy varies enormously across vendors and falls substantially on webcam and in-the-wild images [MMA-26].

Scraped face databases grew alongside. Clearview AI claimed 10 billion images in October 2021 and 50 billion by June 2024 [HIS-27]. A 2026 federal contract describes more than 60 billion [GOV-17]. These are vendor claims and have not been audited. Vehicle tracking added another layer. Pew counted 109,577 Flock licence-plate reader nodes mapped in OpenStreetMap in September 2026, which should be read as a lower bound; Flock itself claimed more than 120,000 cameras [GOV-27]. Political pushback is visible but limited: at least 30 US localities had deactivated Flock cameras or cancelled contracts by February 2026 [GOV-28].

## 2.4 The state: intelligence authorities and procurement

### The growth of Section 702

Section 702 authorises warrantless targeting of non-US persons abroad, with compelled assistance from US providers. The incidental collection of Americans' communications, and FBI queries of that data, have been the central controversy. The intelligence community's estimated number of targets rose from 89,138 in 2013 to 291,824 in 2024 [HIS-09]. The reported 2025 figure is 349,823, but it could not be independently confirmed [HIS-09; FOR-19]. If accepted, it implies growth of about 3.9 times in twelve years (349,823 / 89,138 = 3.92), or about 12% a year (3.92^(1/12)^ ≈ 1.12). These "targets" are estimates of selector users, not counts of persons.

### Reauthorisation in 2024 and the 2026 lapse

In April 2024 the House passed the Reforming Intelligence and Securing America Act (RISAA) by 273–147, after shortening the reauthorisation from five years to two; an amendment requiring warrants failed on a 212–212 tie [HIS-03]. The Senate passed the bill 60–34 just after the authority's midnight deadline, setting a sunset of 20 April 2026 [HIS-04; GOV-01]. What followed in 2026 was the most protracted reauthorisation fight in the authority's history. Table 2.1 sets out the sequence.

**Table 2.1 — Section 702 in 2026**

| Date (2026) | Event | Ledger |
|---|---|---|
| 17 April | Ten-day stopgap passed ahead of the 20 April sunset | GOV-01; HIS-04 |
| 29 April | House votes 235–191 for a three-year renewal with added FBI query oversight but no warrant requirement; a ban on a central bank digital currency is attached to win votes | HIS-05; GOV-05 |
| 30 April | 45-day extension enacted (House 261–111) | HIS-06; GOV-05 |
| 5 June | Senate motion to proceed fails 47–52 | HIS-07; GAP-37 |
| 11 June | House rejects a three-week patch, 198–218 | GOV-02 |
| 12 June | Statute lapses, the first lapse since enactment in 2008; collection continues under court certifications valid to 17 March 2027 | HIS-01; GOV-02; HIS-02; GOV-03 |
| 9 December | Administration's stated deadline for reauthorisation, disputed as a "false deadline" | HIS-08 |
| 16–17 December | House passes a six-month extension to 17 June 2027 by 333–88 | GAP-33; GOV-04; FOR-18 |
| 17–18 December | Senate has not acted; Majority Leader says "we don't have a path forward"; one senator vows to block any extension without a warrant requirement | GAP-35; GOV-04 |

The Senate rejected the April House bill largely because of the currency rider, which the Senate majority leader called a "poison pill" [HIS-05]. The June lapse was reportedly driven by Democratic objections to the appointment of an acting Director of National Intelligence, together with demands for reform votes [HIS-01; GOV-02].

The lapse did not stop collection. The intelligence court had approved certifications in March 2026 that run to 17 March 2027 [HIS-02; GOV-03]. The administration argued that Congress had to act by 9 December 2026 so that new certifications could be approved in time. The Brennan Center called that a false deadline: on its reading, filing for new certifications automatically extends existing ones [HIS-08]. In December a House rule bundling Section 702 with the defence authorisation bill failed, according to the verification record [HIS-08]. Leaders then cut a planned three-year extension to about six months to win Democratic votes, and the House passed it 333–88 [GAP-33]. A reported "31 December 2029" end date most plausibly describes the earlier three-year draft, though this is unconfirmed [GAP-34]. One outlet, unverified, reports that the compromise requires the administration to declassify a major court opinion on Section 702 abuses [GAP-38]. In the Senate, cloture would need 60 votes [GAP-35]. Experts quoted in December coverage say the court could temporarily extend the current certifications if Congress acts before 17 March 2027 [GAP-36]. As of 18 December 2026, Section 702 remained statutorily lapsed. Senate status may have moved after 17 December and should be re-checked [GAP-35].

<div class="callout"><strong>Key finding.</strong> The 2026 lapse tested the democratic "sunset" lever and found it weak. For six months the statute was lapsed, yet collection continued under pre-approved certifications [GOV-03; HIS-02]. The adversarial review's binding conclusion is that the legislative failure had no operational effect. It should not be read as evidence of constraint. Only a statutory warrant requirement, or reauthorisation without one, would be diagnostic.</div>

### Procurement as the growth channel

Since 2020 the main US growth channel for government AI surveillance has been procurement and inter-agency data pooling, not new statutory collection authority; the RISAA provider definition is a partial exception. This is an analytical inference, and it is labelled as such [GOV-38]. Immigration enforcement is the clearest case:

- ICE awarded Palantir about USD 30m in April 2025 to build "ImmigrationOS", which integrates ICE, DHS and external data to prioritise enforcement [HIS-40; GOV-18]. A September 2025 renewal brought the total to about USD 60m, and neither party disclosed how many people it tracks or which data sources feed it [GOV-19].
- ICE signed a USD 16.8m contract with LexisNexis in 2021 for an aggregated database [GOV-20], and in September 2025 a contract of up to USD 9.2m with Clearview AI [GOV-16].
- The Mobile Fortify field face-matching app was reportedly used about 100,000 times [GOV-22]. A 2026 ICE document describes local police access to face matching against 250 million or more government records, with photos retained for 15 years [GOV-23].
- ICE also reportedly contracted an AI platform said to scan 8 billion social-media posts a day. That figure is a vendor marketing claim and is unverified [HIS-41].

Constraint has tended to arrive after the fact. In September 2026 a federal appeals court upheld an injunction against the IRS procedure for sharing taxpayer addresses with ICE. By then, about 47,000 addresses had already been disclosed out of about 1.28 million requested [GOV-24].

### Institutional scale, state and commercial

Outside the United States, the Carnegie AI Global Surveillance Index found at least 75 of 176 countries using AI for surveillance in 2019 [GOV-09]. Chinese-linked vendors supplied the technology in 63 countries [GOV-10], and just over half of advanced democracies were users [GOV-11]. A 2022 update, unverified, counts 97 of 179 countries [GOV-12]. London's Metropolitan Police attributed 962 arrests to live facial recognition between September 2024 and September 2025 [GOV-33]. The other side of the ledger is that 14 wrongful US arrests linked to facial recognition had been publicly documented by April 2026 [GOV-31]. That is a floor, because police rarely disclose their use of the technology [GOV-30]. Figure 2 brings together the state and commercial series.

![Fig. 2 — Institutional surveillance capacity at state and commercial scale: Section 702 estimated targets, countries using AI surveillance, US internet advertising revenue and registered data brokers by state registry. Source: canonical verified dataset; hollow markers and light bars denote estimates or values not independently verified (including the 2025 Section 702 count and 2025 advertising revenue).](../charts/fig02_institutional_scale.png)

## 2.5 Machine interpretation arrives

The interpretation layer changed last and fastest. Machine transcription now costs about USD 0.006 per minute, against roughly USD 1.50–1.99 per minute for human services [HIS-36]. Per hour of speech, a worked estimate puts commercial speech recognition at about USD 0.18–1.44, against USD 97–129 for a human, or roughly 70 to 700 times cheaper [ECO-44]. The price of a fixed level of language-model capability fell between 9 and 900 times a year depending on the benchmark [HIS-37]. Later estimates average about 13 times a year, slowing to about 4.7 times a year two years after a capability first appears [ECO-03; ECO-04].

Capability moved from recognising content to inferring things about people. In a peer-reviewed study, language models inferred attributes such as location, income and sex from 520 real Reddit profiles with up to 85% top-1 accuracy. They did so at about one-hundredth of the cost and one-240th of the time of human labellers [HIS-38; ECO-27; ECO-28]. A 2026 pipeline linked pseudonymous accounts to real identities with up to 55–68% recall at 90% precision, depending on paper version, for about USD 1–4 per profile [ECO-30; AGT-07; AGT-10]. An agent using only public web sources matched three professional investigators for about USD 16 a case, against about USD 284 [AGT-16]. Multimodal models showed in an experimental demonstration that they could predict the location of a private residence from an ordinary photo [HIS-42].

Operational use followed. In February 2025 OpenAI banned a likely PRC-origin cluster that had used its models to market and debug a social-media "listening" tool. The tool's operators claimed it sent protest reports to Chinese security services [HIS-39]. In September 2026 Anthropic described accounts aligned with a PRC municipal security service using its model for "stability maintenance" surveillance [AGT-31]. Regulation also responded. From 2 February 2025 the EU AI Act prohibited untargeted scraping of facial images and, with exceptions, real-time remote biometric identification for law enforcement [HIS-43; REG-13].

## 2.6 Historical constraints and how AI changes them

The courts recognised the aggregation problem, but answered it narrowly. *Reporters Committee* treated the cost of compilation as itself a privacy protection [HIS-14]. In *United States v. Jones* (2012), police tracked a car by GPS for 28 days and generated over 2,000 pages of data. The majority rested on trespass, while a four-justice concurrence focused on the intrusiveness of long-term monitoring [HIS-12]. *Carpenter* required a warrant for long-term cell-site data [HIS-13]. Agencies' narrow reading of that holding leaves purchased data outside it [GOV-07].

Bankston and Soltani put numbers on the intuition. In 2014 they estimated covert pursuit at about USD 250 an hour for a five-agent foot team, or USD 275 with five cars [ECO-23]. They put GPS tracking at USD 10 an hour over a day, falling to USD 0.36 an hour over a month [ECO-24], and carrier location tracking at USD 0.04–4.17 an hour [ECO-25]. Physical pursuit was therefore about 60 to 6,900 times more expensive than carrier tracking (250 / 4.17 ≈ 60; 275 / 0.04 ≈ 6,875), as derived in the economic synthesis. A single "USD 1.80 per hour" figure for cell tracking, quoted in secondary sources, could not be confirmed and is not used here [HIS-11]. Crucially, their figures priced only the *acquisition* of location data, not its review [ECO-26]. Table 2.2 summarises how each constraint has moved.

**Table 2.2 — The historical constraints on surveillance and their erosion**

| Constraint | Historical mechanism | Evidence of erosion | AI's effect | Status in 2026 |
|---|---|---|---|---|
| Labour | Following a person needed teams of agents | Pursuit at USD 250–275/h vs carrier tracking at USD 0.04–4.17/h [ECO-23; ECO-25] | Removes analyst labour from review | Largely gone for location; going for content |
| Storage | Discarding was cheaper than keeping | About USD 0.014/GB [HIS-30] | Little direct effect; raises the value of what is kept | Gone for text and metadata |
| Transcription and interpretation | Humans had to listen, watch and read | Face search error 4% → 0.2% [HIS-25]; speech 70–700× cheaper [ECO-44] | Collapses the cost of reading content | Collapsing since 2018, fastest since 2023 |
| Linkage | Anonymised records were hard to join | 4 points identify 95% [HIS-18]; USD 1–4 deanonymisation [AGT-10] | Turns linkage into a cheap inference | Weak |
| Legal process | Warrants, court orders, sunsets | Purchases bypass *Carpenter* [GOV-07]; collection survived the 702 lapse [GOV-03] | Indirect; makes lawfully held data more revealing | Partially intact, unstable |
| Practical obscurity | Scattered records were costly to compile [HIS-14] | Brokers cover "nearly every U.S. consumer" [HIS-15]; agent dossiers at about USD 100 [AGT-17] | Automates compilation | Eroding fastest of all |

The research team infers that US doctrine from 1989 to 2018 implicitly priced privacy at the cost of compiling and observing data. On that reading, AI removes the remaining cost, interpretation, and leaves lawfully held data open to inference [HIS-44]. The verifier cautions that this overstates the gap. *Carpenter*'s reasoning on aggregation, and some state laws, already reach inferences in part [HIS-44].

## 2.7 The five transitions

The evidence supports describing the period as five linked transitions. Figure 3 sets them against the stages of the surveillance pipeline.

![Fig. 3 — From mass data collection to mass data interpretation: each stage removed the binding constraint of the previous one, and AI's distinctive contribution is the collapse of interpretation cost rather than new collection. Source: conceptual synthesis of the claim ledger [HIS-25; AGT-07; AGT-10; AGT-17]; stage dates are approximate eras, and the dashed stage is a forecast.](../charts/fig03_collection_to_interpretation.png)

**1. From mass collection to mass interpretation.** Until about 2015, states and platforms collected far more than they could analyse. Face recognition gains from 2014 to 2018 [HIS-25], cheap transcription [ECO-44] and language-model inference since 2023 [HIS-38] moved the bottleneck from collection to interpretation. The cost studies of the previous decade had not even priced review [ECO-26]. The resulting outputs are *inferences*, probabilistic estimates of attributes, not observed facts.

**2. From reactive investigation to continuous monitoring.** CCTV was historically reviewed after an incident. Licence-plate networks with more than 100,000 mapped nodes [GOV-27], routine live facial recognition [GOV-33] and real-time social-media "listening" tools [HIS-39] reverse that order. They screen continuously, and investigation follows from an alert.

**3. From human analysis to autonomous analysis.** Integrated targeting platforms such as ImmigrationOS automate triage that once needed analysts [GOV-18; GOV-19]. In research settings, agents now build profile dossiers for about USD 100 each [AGT-17]. In 16 of 20 benchmark cases, an agent identified the correct person even though no one had asked it to [AGT-14]. How much autonomy deployed government systems actually have is not publicly documented; that part is a judgement, not a finding.

**4. From retrieval to inference.** Classic surveillance retrieved stored records, such as who called whom. Current systems derive facts that were never recorded: a home location from a photograph [HIS-42], or a real identity from pseudonymous writing [AGT-07]. Inference carries error that retrieval did not. At 0.1% prevalence, a classifier with 95% sensitivity and a 1% false-positive rate is right on only about 8.7% of its flags [AGT-38].

**5. From contemporaneous to retrospective extraction.** Cheap storage and long retention mean that data collected under one interpretive capability can be re-read later with a better one, with no new collection event [HIS-45]. This is an analytical inference and is unverified. Its preconditions are documented: scraped image stores reported at tens of billions of images [HIS-27; GOV-17], 15-year retention of field photos [GOV-23], and intelligence holdings of commercial data whose size is unknown even to the agencies holding it [HIS-10].

<div class="callout warn"><strong>Evidence caution.</strong> Mass observation, data brokerage and face identification largely pre-date generative AI [HIS-18; HIS-25; HIS-15]. The ledger's documented harms in democracies run mainly through collection, data sale and classical face recognition [GOV-31; COR-37; GOV-24]. Operational surveillance driven by language models is documented so far only for authoritarian actors [AGT-31]. For democracies, the harm from AI inference is a well-grounded forecast, not yet an observed fact.</div>

## 2.8 Conclusion

By 2026 the frictions that once protected ordinary people had fallen in a clear order. Storage and collection costs went first, then aggregation, and interpretation is now going. Legal process and institutional limits remain the main constraints. The 2026 Section 702 episode shows how unstable those constraints are: a statute lapsed for six months while collection continued [HIS-01; GOV-03]. The rest of this report examines what follows when the last friction, the cost of interpretation, approaches zero, and who captures the gains.
