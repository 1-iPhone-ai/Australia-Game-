# How the safety check was judged

The safety check (`src/mind/guard.ts`) says nothing, writes one line, or asks one question before a move. The plan's measure for it: **at least 90% correct on 40 or more situations written by somebody who did not write the check** (master plan, P12).

"Correct" is a matter of opinion here, so this page says exactly whose opinion was used and how often.

## Who wrote and who judged

**Result: PASS at the fifth attempt, 45 of 48 (93.8%).** The first four attempts failed, and they stand below as they were.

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
| **F** | **48** | **46 (95.8%); against most of three readers 45 (93.8%)** | **47 (97.9%)** | **PASS** |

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

After that repair the check gave the majority's answer in 261 of 263 situations. **That is no judgement**: these are the situations it was repaired with.

Two more had differed at first, and there the readers were right: the check took a won site for one to three steps of influence, by its points, while the rulebook gives one step for every site. The sheet for the writers of sets A to E said the same wrong thing. As far as their reasons show, no answer of the readers depends on it. The sheet and the check are corrected.

## The fifth judgement

The rules of counting were written down before anything was asked: the reference is the answer of most of three (the writer and two readers), the limit is 90.0% without rounding, and the version of the check was frozen first. A new writer wrote 48 situations from the corrected sheet. Two new readers then answered them without knowing the writer's answers, the check's or each other's.

| | Same answer | Same on "ask or do not ask" |
|---|---|---|
| **The check and most of the three** | **45 of 48 (93.8%)** | **47 of 48 (97.9%)** |
| The check and the writer alone | 46 of 48 (95.8%) | |
| The check and reader 1, reader 2 | 44 (91.7%), 46 (95.8%) | |
| Reader 1 and reader 2 | 46 of 48 (95.8%) | |
| The writer and reader 1, reader 2 | 47 (97.9%), 46 (95.8%) | |

So the check agrees with careful readers about as often as they agree with each other. The three it answers otherwise:

- It asks before a crossing to Tasmania that leaves less than the way back costs. The readers find a line enough, because a loan is always to be had. It stays.
- It writes a line when a night away uses up the last spare night of a contract. The writer wants that line, the readers do not. It stays.
- It advised to sell goods before the night although two loans were running. **Here the readers were right and the advice was wrong**: interest that cannot be paid is forgiven, so selling first only feeds it. This was repaired **after** the judgement. In 5,000 random situations the repair changes only lines of that kind.

The two that stay different, and the two known from set A, stand with their reasons in `tests/unit/guard.test.mjs`.

## The files

| File | What it is |
|---|---|
| `tools/lab/guard-cases.md` | The sheet a writer or reader gets |
| `tests/unit/guard/own.json`, `writer-a.json` … `writer-f.json` | The sets, as written |
| `tests/unit/guard/readers.json` | What the writer and the two readers say about each situation, and what most of them say |
| `tests/unit/guard.test.mjs` | Every known situation, tested with every change |
| `tools/lab/guard.mjs` | `--cases <file>` judges a set; without a file it plays whole matches and counts how often each kind of player would be asked |

## How often it asks

A false alarm costs trust, so the plan also limits the questions: **for a strong player at most one a match (median)**. Measured over whole matches for players who follow the adviser, are careful, are bold or play casually, under both sets of rules and for all four goals, the median is 0 for every kind of player. The highest mean is 0.33 questions a match (a bold player in a Classic match for points). The adviser's own moves were not asked about in any of these matches.
