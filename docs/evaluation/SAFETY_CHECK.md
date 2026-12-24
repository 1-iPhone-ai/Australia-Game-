# How the safety check was judged

The safety check (`src/mind/guard.ts`) says nothing, writes one line, or asks one question before a move. The plan's measure for it: **at least 90% correct on 40 or more situations written by somebody who did not write the check** (master plan, P12).

"Correct" is a matter of opinion here, so this page says exactly whose opinion was used and how often.

## Who wrote and who judged

The situations were written by **independent AI agents, not by people**. Each of them saw only the rules sheet (`tools/lab/guard-cases.md`), never the check, its rules, its thresholds or an earlier set, and wrote one situation, one move and what a good check should do. Whether real players see it the same way is a question for playtesting.

A set was used once as a judgement. Before the answers were looked at, the version of the check was frozen and its hash noted. Afterwards the set became material for repairs, and the next judgement needed a new set by a new writer.

## The judgements

| Set | Situations | Same answer as the writer | Same on "ask or do not ask" | Result against 90% |
|---|---|---|---|---|
| B | 50 | 40 (80%) | 45 (90%) | FAIL |
| C | 48 | 40 (83%) | 42 (88%) | FAIL |
| D | 48 | 43 (89.6%) | 46 (95.8%) | FAIL, one situation short |
| E | 48 | 38 (79%) | 41 (85%) | FAIL |
| B to E together | 194 | 161 (83.0%) | 174 (89.7%) | |

A set of the author's own (20 situations) and one more (A, 50) were used for building the check and are no judgement.

## What the failures showed

After four failures the question was whether 90% can be reached at all, or whether careful readers differ that much. So two more independent AI readers judged all 264 situations. They did not know the writers' answers, the check's answers or each other's.

| | Same answer | Same on "ask or do not ask" |
|---|---|---|
| Reader 1 and reader 2 | 254 of 264 (96.2%) | 99.2% |
| The writers and reader 1 | 93.2% | 97.0% |
| The writers and reader 2 | 94.3% | 97.0% |
| The writers and the majority of the three | 95.8% | 97.7% |
| The check, as it had failed on set E, and the majority | 237 of 263 (90.1%) | |

So the measure is fair, and the check had been fitted too closely to what single writers thought. Since then **the reference is the answer most of three readers give** (the writer and two others). One situation of the own set has three different answers and is left out.

What the readers agreed on, and the check had not done:

- A question is for a lost match, for being stuck, for a broken promise, and for a large certain loss. A first or a second broke night costs nothing by itself: that is a line, unless the move probably takes everything or leaves no way on.
- A loan is never more than a line.
- On the last evening a line that nobody would read any more has to be a question, or nothing.

After that repair the check gives the majority's answer in 259 of 263 situations. **That is no judgement**: these are the situations it was repaired with. The four that differ stand with their reasons in `tests/unit/guard.test.mjs`. In three of them the readers had overlooked a fact the sheet had not said plainly; the sheet says it now.

## The files

| File | What it is |
|---|---|
| `tools/lab/guard-cases.md` | The sheet a writer or reader gets |
| `tests/unit/guard/own.json`, `writer-a.json` … `writer-e.json` | The sets, as written |
| `tests/unit/guard/readers.json` | What the writer and the two readers say about each situation, and what most of them say |
| `tests/unit/guard.test.mjs` | Every known situation, tested with every change |
| `tools/lab/guard.mjs` | `--cases <file>` judges a set; without a file it plays whole matches and counts how often each kind of player would be asked |

## How often it asks

A false alarm costs trust, so the plan also limits the questions: **for a strong player at most one a match (median)**. Measured over whole matches for players who follow the adviser, are careful, are bold or play casually, under both sets of rules and for all four goals, the median is 0 for every kind of player. The highest mean is 0.5 questions a match (a bold player in a Classic match for regions). The adviser's own moves are never asked about.
