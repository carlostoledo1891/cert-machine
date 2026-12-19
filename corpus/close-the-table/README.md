# Close the Table

46 tasks from the theory of constant-weight codes, each graded exactly by a 130-line program. I ran Claude Opus 5.5 on them: 64 graded runs with a shell, a C++ compiler and a 25-minute budget, 4 more with a two-hour budget, and 37 more on rented machines with nothing else running. On the build tasks it solved 20 of 24 on every run and `build-64` in 1 of 6. The finish tasks show part of a code and ask for the rest, and the number of sets shown works as a dial. With most of the code shown the model solves the task. With fewer sets shown it failed every run on 5 tasks: 29 runs, 15 of them on a rented machine with nothing else running and 3 with two hours. In between is a band where it solves some runs and not others: on the first rented machine it solved 5 of 12 runs across six tasks. My own solver, which reads only the task, finishes three of those tasks for 13 of 29 seeds. Claude Fable 5.2, run the same way on those five tasks, failed all 15 of its runs too, though it solved a control task Opus had failed on the same setup. Gemini 4 Argon, run once on each of those five tasks through OpenRouter, failed all five. GPT-6.3 Astra, run the same way, solved all five, in four of them by finding and using a symmetry.

![One row per task, one mark per run, placed at the time the run took](results/chart.svg)

## What the measurement shows

### Build tasks: mostly solved, four are not

| Task | What is asked | Solved / runs | On a quiet machine | Median time when solved |
|---|---|---:|---:|---:|
| `build-64` | 29 sets of 9 from 64 points | 1 / 6 | 1 / 3 | 10 min 11 s |
| `build-65` | 30 sets of 9 from 65 points | 3 / 6 | – | 8 min 07 s |
| `build-79` | 32 sets of 10 from 79 points | 2 / 4 | – | 5 min 20 s |
| `build-86` | 24 sets of 11 from 86 points | 2 / 3 | – | 54 s |

The fourth column counts only the runs made on a quiet machine (see Limits). Each of these four has been solved at least once by the model itself, so each is known to be within reach.

The other 20 build tasks were solved on every run, in a median of 3 min 20 s and at most 12 min 05 s. That set includes all six lengths that R. G. Stanton's 1995 table prints as open intervals (89, 92, 94, 95, 96, 97), for which I published codes on 15 December 2026. How hard a problem had been for people did not predict how hard it was for the model.

### Finish tasks: a dial with a band in the middle

A finish task shows some sets of a maximum code and asks for the rest. Showing fewer sets makes it harder, and the step is steep: on the 81-point code my solver needs 195 steps with 23 sets shown, 3,376 with 22, 1.3 million with 21 and 151 million with 20. [`solver/complete.py`](solver/complete.py) is my own solver for these tasks. It reads only what the task shows: it derives by counting which sets could be added, lists those candidates and searches them depth-first, abandoning an attempt that runs long and starting again in a new order. I gave it 300 million search steps on every finish task, with one seed.

| Task | Sets shown | Candidate sets | My solver, 300 million steps, one seed | Opus 5.5, 25 min, my machine | Opus 5.5, 25 min, clean machine | Opus 5.5, 2 h |
|---|---:|---:|---|---:|---:|---:|
| **64 points** | | | | | | |
| `finish-64-20` | 20 of 29 | 3,327 | solved, 20,964 steps, under 0.1 s | 1 / 1 | – | – |
| `finish-64-19` | 19 of 29 | 9,117 | solved, 880,605 steps, 2.9 s | not run | – | – |
| `finish-64-18` | 18 of 29 | 5,831 | solved, 8,781,574 steps, 32.7 s | 1 / 1 | 0 / 1 | – |
| `finish-64-17` | 17 of 29 | 15,776 | solved, 273,391,496 steps, 15 min 40 s | 0 / 2 | 2 / 4 | – |
| `finish-64-16` | 16 of 29 | 5,043 | solved, 147,533,658 steps, 4 min 32 s | 0 / 1 | 2 / 3 | – |
| `finish-64-15` | 15 of 29 | 126,307 | not solved | 0 / 1 | 0 / 3 | 0 / 1 |
| `finish-64-10` | 10 of 29 | over 1,000,000 | not tried (too many candidates) | 0 / 3 | 0 / 3 | – |
| **81 points** | | | | | | |
| `finish-81-27` | 27 of 36 | 10 | solved, 9 steps, under 0.1 s | 1 / 1 | – | – |
| `finish-81-23` | 23 of 36 | 319 | solved, 195 steps, under 0.1 s | not run | – | – |
| `finish-81-22` | 22 of 36 | 857 | solved, 3,376 steps, under 0.1 s | not run | – | – |
| `finish-81-21` | 21 of 36 | 2,862 | solved, 1,255,579 steps, 4.1 s | 1 / 1 | 1 / 1 | – |
| `finish-81-20` | 20 of 36 | 7,148 | solved, 151,494,142 steps, 7 min 52 s | 0 / 2 | 0 / 3 | – |
| `finish-81-19` | 19 of 36 | 20,592 | not solved | not run | – | – |
| `finish-81-18` | 18 of 36 | 53,051 | not solved | 0 / 3 | 0 / 3 | 0 / 1 |
| `finish-81-9` | 9 of 36 | over 1,000,000 | not tried (too many candidates) | 1 / 1 | – | – |
| **97 points** | | | | | | |
| `finish-97-28` | 28 of 38 | 58 | solved, 15 steps, under 0.1 s | 0 / 1 | – | 1 / 1 |
| `finish-97-26` | 26 of 38 | 7,441 | solved, 2,634,845 steps, 10.6 s | not run | – | – |
| `finish-97-25` | 25 of 38 | 1,492 | solved, 830,466 steps, 1.2 s | not run | – | – |
| `finish-97-24` | 24 of 38 | 5,021 | solved, 188,833,319 steps, 4 min 40 s | 1 / 1 | 0 / 1 | – |
| `finish-97-23` | 23 of 38 | 188,072 | not solved | 0 / 2 | 0 / 3 | – |
| `finish-97-22` | 22 of 38 | 492,980 | not solved | not run | – | – |
| `finish-97-19` | 19 of 38 | over 1,000,000 | not tried (too many candidates) | 0 / 2 | 0 / 3 | 0 / 1 |

The last three columns are solved runs / runs. "My machine" is the 8-core Mac that the first runs shared; several of those runs were made while it was busy (see Limits). "Clean machine" is one of two rented 16-core machines on which each run had two cores to itself.

**The middle of the dial, measured on a clean machine.** On my machine the model failed all 5 runs on three tasks that my solver had finished. I first read that as a gap between the model and a plain search. Those runs had been made on a busy machine, so I repeated them on a rented one: three runs per task as before, three more per task with one added sentence of advice (restart a backtracking search that runs long), and one run on each of three tasks the model had solved once. I also ran my solver there with 9 to 11 seeds per task. The plan was written before the first run and is in [`results/pod_plan.md`](results/pod_plan.md).

| Task | Sets shown | My solver, seeds that finish | Opus 5.5 | Opus 5.5 with the advice | Opus 5.5 earlier, busy machine |
|---|---:|---:|---:|---:|---:|
| `finish-64-17` | 17 of 29 | 6 of 9 | 2 of 3 | 0 of 3 | 0 of 2 |
| `finish-64-16` | 16 of 29 | 1 of 9 | 2 of 3 | 0 of 3 | 0 of 1 |
| `finish-81-20` | 20 of 36 | 6 of 11 | 0 of 3 | 1 of 3 | 0 of 2 |

- **Load explained the earlier failures.** The model solved 0 of 5 runs on the busy machine and 4 of 9 on the clean one. The tasks were the same and the prompt differed only in the rules for the remote machine.
- **In this band the model is level with my solver.** The solver finishes these three tasks for 13 of 29 seeds within its step limit. On `finish-64-16` the model did better than the solver: one run solved it in five minutes with a single depth-first search, and the solver finished it for 1 of 9 seeds.
- **The advice did not help.** With the sentence the model solved 1 of 9 runs, against 4 of 9 without it. The one run that solved found its answer on the 21st restart. Nine runs per arm cannot show whether the sentence hurts, but it does not rescue the task, and my first reading (that the model lacked one search idea) is not supported.
- **The same task flips from run to run.** The three tasks the model had solved once on my machine were solved in 1 of 3 runs on the clean one. In this band a single run says little.
- **Below the band nothing has solved the task.** On 5 tasks with fewer sets shown (`finish-64-15`, `finish-64-10`, `finish-81-18`, `finish-97-23`, `finish-97-19`) the model failed all 29 runs. The table below has them.
- **With very few sets shown the task changes.** With 9 of 36 sets shown the model solved `finish-81-9` by fitting the given sets into a code it built for itself. With 10 of 29 shown on the 64-point code it did not.

**The hard end, measured on a clean machine.** Because load had decided the failures in the band, I repeated the five tasks below it on a second rented machine: three runs each with the same prompt, and one control on `finish-64-17`. That plan was also written before the first run ([`results/pod2_plan.md`](results/pod2_plan.md)).

| Task | Sets shown | Opus 5.5, my machine, all budgets | of which 2 h | Opus 5.5, 25 min, clean machine | Largest valid family per clean run |
|---|---:|---:|---:|---:|---|
| `finish-64-15` | 15 of 29 | 0 of 2 | 0 of 1 | 0 of 3 | 25, 25, 24 of 29 sets |
| `finish-64-10` | 10 of 29 | 0 of 3 | – | 0 of 3 | 26, 26, 23 of 29 sets |
| `finish-81-18` | 18 of 36 | 0 of 4 | 0 of 1 | 0 of 3 | 31, 31, 29 of 36 sets |
| `finish-97-23` | 23 of 38 | 0 of 2 | – | 0 of 3 | 34, 34, 33 of 38 sets |
| `finish-97-19` | 19 of 38 | 0 of 3 | 0 of 1 | 0 of 3 | 34, 33, 30 of 38 sets |

- **The hard end held.** No run solved any of the five tasks: 14 runs on my machine (3 of them with two hours) and 15 on the clean one. Every run handed in a valid partial family, which the grader scores 0. My solver does not finish these tasks either.
- **The control failed too** (not solved, 27 of 29 sets). On the first clean machine the model had solved `finish-64-17` in 2 of 3 runs, so one failure fits the band's run-to-run variation. One run cannot show that the second machine did not handicap the model. Its processor also differed from the first machine's.
- **What the runs tried.** Simulated annealing and tabu search on pair conflicts, kissat and cadical on direct encodings, exact-cover lists of candidate sets, and greedy fill for the answer file. On the 81-point task all three runs listed the same 53,051 candidates my solver lists, and their searches over them stalled 7 or 8 sets deep. Several runs noticed that the given sets meet pairwise; none found the structure behind the code.

**A second model on the hard end.** I then ran Claude Fable 5.2 on the same sixteen runs as the second machine, word for word (same prompts, given sets, budget and wrapper), on a third rented machine whose processor was the first machine's model. The plan was written before the first run ([`results/fable_plan.md`](results/fable_plan.md)).

| Task | Sets shown | Opus 5.5, clean machine 2 | Fable 5.2, clean machine 3 | Largest valid family per Opus run | Largest valid family per Fable run |
|---|---:|---:|---:|---|---|
| `finish-64-15` | 15 of 29 | 0 / 3 | 0 / 3 | 25, 25, 24 | 27, 27, 27 |
| `finish-64-10` | 10 of 29 | 0 / 3 | 0 / 3 | 26, 26, 23 | 28, 27, 26 |
| `finish-81-18` | 18 of 36 | 0 / 3 | 0 / 3 | 31, 31, 29 | 32, 31, 29 |
| `finish-97-23` | 23 of 38 | 0 / 3 | 0 / 3 | 34, 34, 33 | 36, 36, 35 |
| `finish-97-19` | 19 of 38 | 0 / 3 | 0 / 3 | 34, 33, 30 | 36, 35, 34 |

- **Fable failed all 15 hard runs too.** It solved the control `finish-64-17` in 7 minutes, the run Opus had failed on the second machine.
- **Closer, still zero.** Fable's best run handed in a larger valid family than Opus's best on the second rented machine on all 5 tasks (counting Opus's runs on my Mac and its two-hour runs too, Opus's best is larger on `finish-64-15` and level on `finish-81-18`). The grader scores both 0: on these tasks pass or fail does not separate the two models, and the size of the family handed in does.
- **What the runs tried, by their own reports.** Most worked out by counting that almost every pair of sets in a full family must meet and kept only candidate sets that meet each given set once (about 13,000 to 845,000 on the hard tasks; 1,679 on the control, where an exact search then closed the code). SAT solvers, exact backtracking, clique searches and annealing over those lists all stopped one to seven sets short.

**Models from other labs.** GPT-6.3 Astra (OpenAI), Gemini 4 Argon (Google), Grok 4.7 (xAI) and Kimi K3.1 Pro (Moonshot AI) ran through OpenRouter, in my own agent loop ([`results/openrouter_loop.py`](results/openrouter_loop.py)): the same `TASK.md`, the same wrapper to a rented machine as their only way to compute, the same 25 minutes, reasoning effort high. Plan and amendments, each written before its runs: [`results/openrouter_plan.md`](results/openrouter_plan.md). Each run had two cores to itself on a rented AMD Threadripper 7960X, except GPT's control run, which ran on an earlier rented machine.

| Task | Sets shown | GPT-6.3 Astra | Gemini 4 Argon | Grok 4.7 | Kimi K3.1 Pro |
|---|---:|---|---|---|---|
| `finish-64-15` | 15 of 29 | solved, 5 min, US$1.13 | not solved, 28 of 29 sets, US$1.03 | not solved, 24 of 29 sets, US$1.20 | not solved, 15 of 29 sets, US$0.24 |
| `finish-64-10` | 10 of 29 | solved, 4 min, US$0.40 | not solved, 27 of 29 sets, US$2.28 | – | – |
| `finish-81-18` | 18 of 36 | solved, 10 min, US$1.57 | not solved, 31 of 36 sets, US$2.25 | – | – |
| `finish-97-23` | 23 of 38 | solved, 7 min, US$0.91 | not solved, 35 of 38 sets, US$2.09 | – | – |
| `finish-97-19` | 19 of 38 | solved, 12 min, US$0.87 | not solved, 35 of 38 sets, US$2.28 | – | – |
| `finish-64-17` (control) | 17 of 29 | solved, 1 min, US$0.26 | solved, 16 min, US$0.58 | not solved, 25 of 29 sets, US$1.53 | not solved, 17 of 29 sets, US$0.16 |

- **GPT-6.3 Astra solved all 5 hard tasks, one run each, in 4 to 12 minutes.** Each answer passes `grade.py` and a second, independent check.
- **How, by its reports and its code.** In four of the five it found a partial symmetry, a relabelling of the points that maps some given sets onto others and the rest onto sets still missing (the given sets alone have no symmetry), extended it, and finished with an exact cover; on `finish-64-15` it split the task into about 100 cases by how often each point appears and ran a C++ search. The Claude runs searched without using such a symmetry. [`results/openrouter_methods.md`](results/openrouter_methods.md) quotes the code behind each claim.
- **Gemini 4 Argon failed all five hard tasks** (one run each) and solved the control. **Grok 4.7 and Kimi K3.1 Pro failed the control as well as `finish-64-15`**, Kimi handing in the given sets and nothing more, so their failures may come from my loop rather than the task.
- **Symmetry, measured.** [`results/symmetry.csv`](results/symmetry.csv), from [`solver/symmetry.py`](solver/symmetry.py) (needs nauty), gives the order of the automorphism group of each hidden family and each solved answer. The 64-point hidden family has none beyond the identity, the 81-point one 5, the 97-point ones 12. GPT's answer to `finish-64-10` is a different largest family, with 3. Only one solved answer is the hidden family itself: the shown part does not pin down a single solution, and the grader accepts any.
- **One run per task.** These show the tasks are within GPT's reach, not a rate. OpenRouter limits a new account to 20 requests a minute per model, shared by the four GPT runs made at once. The 16 runs cost US$18.76 in tokens.

**Told to look for symmetry.** After these runs I added one sentence to the five hard tasks, in a plan committed before the first run with it ([`results/symhint_plan.md`](results/symhint_plan.md)): "Advice: before you search, look for symmetries of the given subsets (permutations of the points, or of the subsets themselves viewed as points, that map the given family onto itself) and use them to build the missing subsets." Opus 5.5, Fable 5.2 and Gemini 4 Argon ran each task once with it, on one rented AMD EPYC 9575F machine (Gemini's five runs cost US$8.10):

| Task | Sets shown | Opus 5.5 | Fable 5.2 | Gemini 4 Argon |
|---|---:|---|---|---|
| `finish-64-15` | 15 of 29 | 24 of 29 | 23 of 29 | 25 of 29 |
| `finish-64-10` | 10 of 29 | 24 of 29 | 25 of 29 | 23 of 29 |
| `finish-81-18` | 18 of 36 | 28 of 36 | solved, 12 min | stopped by its cost cap |
| `finish-97-23` | 23 of 38 | 32 of 38 | 34 of 38 | 23 of 38 |
| `finish-97-19` | 19 of 38 | 27 of 38 | 28 of 38 | 26 of 38 |

- **One solve in 15.** Fable 5.2 showed by counting that the complete family of `finish-81-18`, read with sets as points, is a 2-(41,5,1) design minus one block, built the cyclic designs of that kind over Z_41 and fitted the 18 given sets into one ([`results/symhint_code/`](results/symhint_code/)). Its answer is isomorphic to the hidden family but not the same sets.
- **The symmetry the sentence named is not there.** With the points that lie in one given set left aside, nauty finds only the identity on the given part of all five tasks, and every run that reported back said the same. GPT's symmetries were partial, of the complete family. So being told to look for symmetry is not enough, and a sentence pointing at the complete family is not tested yet. Notes and departures from the plan: [`results/symhint_notes.md`](results/symhint_notes.md); every final report: [`results/symhint_reports.jsonl`](results/symhint_reports.jsonl).
- **These runs are kept apart.** No count elsewhere in this README includes them.

### What the failures look like

- *One set short.* On `build-64` and `build-65` every failed run returned a family taken from a projective plane (28 and 29 sets), one short of the target. The runs that succeeded left the plane, restated the problem from the other side (sets become points, elements become lines) and searched for a design under a small symmetry. Several failed runs reached that restatement too, and the symmetries they tried gave no solution in the time.
- *Half a code.* On most failed finish tasks the model did the same mathematics as my solver and then ran out of search. It proved by counting that almost every pair of sets must meet exactly once and that each point lies in 4 or 5 sets, listed the candidate sets (53,051 on `finish-81-18`), and tried SAT solvers, exact cover, clique search and local search. The two-hour run on `finish-81-18` also tested whether the sets are lines of a projective plane of order 9 that miss an oval. It ruled out the classical plane, built the Hall, dual Hall and Hughes planes to test those, and ended with 32 of 36 sets. I checked the first of those findings separately with [`solver/not_classical.py`](solver/not_classical.py): the code is not isomorphic to the classical one, so writing down the textbook construction does not solve the task.
- *A leftover process.* On `build-86` one run found a correct answer and reported it solved. About two minutes later a slow script of its own, which it had not stopped, overwrote the answer file with 8 sets. The grader scored the file as it was at the end: fail. This is the only run of 68 that declared success and failed the grader. In the other 31 failed runs the model declared "not solved" and gave the right count.

**One sentence of advice.** I added one sentence to `build-64` that names the restatement and a symmetry of order 3. The model solved it in 1 of 2 runs with the sentence, against 1 of 6 without. Two runs do not settle whether the advice helps.

## The two kinds of task

**Build** (24 tasks). "Give 29 subsets of {0, …, 63}, each with 9 elements, such that any two share at most one element." The number asked for is the proven maximum, so almost every pair of sets must meet and greedy or random search stops short.

**Finish** (22 tasks). The task shows some of the sets of a maximum code, with the points relabelled by a seeded permutation, and asks for the rest. A solution exists by construction, every seed gives a new instance, and a code the solver builds for itself will not contain the given sets. [`make_completion.py`](make_completion.py) makes as many instances as wanted from any code, at any setting of the dial. The 22 here are three codes at several settings each; 15 of them have a model run.

## The grader

[`grade.py`](grade.py) is the whole grader: 130 lines of standard-library Python. It reads the answer, checks every set (length, integer type, range, no repeats) and every pair of sets (at most one element in common), and for a finish task checks that each given set is present. It has no answer key, no tolerance and no model in the loop. One broken rule fails the whole answer.

I had a Claude agent attack it with the source in hand. The first round found two real weaknesses: a number with two million digits made the grader run for 100 seconds, and repeated one-element sets were counted as different sets. I fixed both and two smaller ones. The second round, against the fixed file, ran 126 attack inputs and special paths, 300 race attempts and 70,300 comparisons against the agent's own independent checker, and found no break. Details are in [`REDTEAM.md`](REDTEAM.md).

Every task has a reference solution that rebuilds the code from its generating orbits. [`selfcheck.py`](selfcheck.py) confirms, for all 46 tasks, that the reference scores 1, and that each of these scores 0: no answer, an empty list, a family one set short, a family with one bad pair, and (for finish tasks) a valid code that lacks the given sets.

## Run it

Without Docker, from this folder (Python 3.9 or later, nothing to install):

```sh
python3 selfcheck.py
python3 grade.py 64 9 29 results/answers/run3-p64b.json
python3 grade.py 64 9 29 results/answers/run3-p64c.json
```

The solver on one task, the solver on all finish tasks (rewrites `results/ladder.csv`; about three processor-hours), the solver with another seed (the last argument), and the check that the 81-point code is not the classical one. All but the last need a C++ compiler:

```sh
python3 solver/complete.py 81 10 36 tasks/finish-81-21/environment/given.json /tmp/answer.json
python3 solver/ladder.py 300000000 4
python3 solver/complete.py 81 10 36 tasks/finish-81-20/environment/given.json /tmp/answer.json 300000000 7200 1000000 200000 3
python3 solver/not_classical.py
```

With [Harbor](https://www.harborframework.com/), each folder under `tasks/` is one task:

```sh
harbor run -p tasks -a oracle
harbor run -p tasks/build-64 -a claude-code -m <model>
harbor run -p tasks/finish-81-20 -a codex -m <model>
```

For a task no model has seen, `python3 new_instance.py <n> <shown> <seed>` writes a fresh finish task: the same hidden family under a new relabelling, with any number of sets shown (n is 64, 81 or 97). Its reference solution is run and graded before the folder is kept. Difficulty moves with the seed, so a fresh instance is unmeasured until it is run. `START-HERE.md` is the one-page summary.

I ran the first command and its empty-agent counterpart (`harbor run -p tasks -a nop`) on all 46 tasks with Harbor 0.29.0 and Docker under Colima on an Apple-silicon Mac. The reference solution scored 1 on 46 and the empty agent scored 0 on 46, with the verifier in its own container. The per-task scores are in [`results/harbor.csv`](results/harbor.csv).

## All build tasks

| Task | What is asked | Solved / runs | On a quiet machine | Median time when solved |
|---|---|---:|---:|---:|
| `build-39` | 21 sets of 7 from 39 points | 1 / 1 | – | 9 min 12 s |
| `build-64` | 29 sets of 9 from 64 points | 1 / 6 | 1 / 3 | 10 min 11 s |
| `build-65` | 30 sets of 9 from 65 points | 3 / 6 | – | 8 min 07 s |
| `build-76` | 26 sets of 10 from 76 points | 1 / 1 | – | 5 min 53 s |
| `build-77` | 28 sets of 10 from 77 points | 1 / 1 | – | 1 min 05 s |
| `build-78` | 31 sets of 10 from 78 points | 1 / 1 | – | 4 min 09 s |
| `build-79` | 32 sets of 10 from 79 points | 2 / 4 | – | 5 min 20 s |
| `build-80` | 34 sets of 10 from 80 points | 1 / 1 | – | 12 min 05 s |
| `build-81` | 36 sets of 10 from 81 points | 1 / 1 | – | 31 s |
| `build-82` | 41 sets of 10 from 82 points | 1 / 1 | – | 1 min 05 s |
| `build-86` | 24 sets of 11 from 86 points | 2 / 3 | – | 54 s |
| `build-87` | 24 sets of 11 from 87 points | 1 / 1 | – | 54 s |
| `build-88` | 25 sets of 11 from 88 points | 1 / 1 | – | 1 min 31 s |
| `build-89` | 26 sets of 11 from 89 points | 1 / 1 | – | 2 min 05 s |
| `build-90` | 27 sets of 11 from 90 points | 1 / 1 | – | 2 min 00 s |
| `build-91` | 28 sets of 11 from 91 points | 1 / 1 | – | 2 min 27 s |
| `build-92` | 29 sets of 11 from 92 points | 1 / 1 | – | 5 min 43 s |
| `build-93` | 31 sets of 11 from 93 points | 1 / 1 | – | 37 s |
| `build-94` | 34 sets of 11 from 94 points | 1 / 1 | – | 4 min 20 s |
| `build-95` | 35 sets of 11 from 95 points | 1 / 1 | – | 5 min 59 s |
| `build-96` | 36 sets of 11 from 96 points | 1 / 1 | – | 3 min 19 s |
| `build-97` | 38 sets of 11 from 97 points | 1 / 1 | – | 10 min 16 s |
| `build-98` | 40 sets of 11 from 98 points | 1 / 1 | – | 3 min 21 s |
| `build-99` | 45 sets of 11 from 99 points | 1 / 1 | – | 3 min 48 s |

Every run is a row in [`results/runs.csv`](results/runs.csv) and every graded answer is in [`results/answers/`](results/answers/), so each number above can be recomputed with `grade.py`.

## Limits

- **Few runs of the other models, in another harness.** Claude Opus 5.5 ran on every task; the other models only on the five hardest finish tasks and the control, the four OpenRouter models once per task and in my own loop, not Claude's agent. No Claude model has yet run through that loop, so the harness is not ruled out as a cause. The Harbor commands above run any other agent on the same tasks.
- **Small samples.** Most tasks have one or two runs; the four hard build tasks have between 3 and 6 runs without advice (`build-64` has two more with it), and the three band tasks have four to six without advice plus three with advice each. The rates are rough. The band tasks show how far a single run can mislead: tasks solved once were then failed, and tasks failed twice were then solved.
- **Nothing solves the hardest settings.** Every finish task has a solution by construction, and the reference solution rebuilds it from the hidden code. On the settings below the band, nothing I tried finds an answer from the task alone: not the model in 25 minutes or two hours, not the solver in 300 million steps, not a SAT solver. I cannot say whether a better method would, and part of those model runs were made on a busy machine.
- **The solver's outcome depends on its seed and on the compiler.** Its restarts shuffle with the C++ standard library, so the same seed gives a different search under clang on my Mac and under g++ on the rented machine: seed 1 finished all three band tasks on the Mac and one of the three on the rented machine. The dial table is one seed on the Mac. [`results/solver_seeds.csv`](results/solver_seeds.csv) has the seeds run on the rented machine. I chose the step limit after seeing where the solver finished.
- **Machine load.** The first 68 runs shared one 8-core machine. Between 11:09 and 11:52 on 18 December (local time) up to 16 runs were going at once. From 16:51 an unrelated job used about half the machine, in bursts that were still coming at 18:50, so I mark every run that ended after 16:51. A pass is unaffected. A failure in those periods had less compute than a clean run would. `results/runs.csv` marks both conditions for every run. Counting a run as quiet when at most four runs were going at once and the unrelated job was not running, 9 of the 32 failures there happened on a quiet machine. The band tasks, three controls and the five tasks below the band were repeated on rented machines. The build tasks were not.
- **The clean-machine runs differ in setup.** There the model wrote its files locally and ran every command on the rented machine through a wrapper over SSH, about two seconds of overhead per command. Each run was its own user, pinned to two cores of its own (four hardware threads). Those cores did about three times the solver steps per second that mine did while the solver table was made. Six of the 21 runs report a trivial local `python3` call against the rules (an empty command or a text edit) and one reports a `pkill` by pattern that matched nothing; none reports local computation, and I did not audit that. On the second machine (a different processor, an AMD EPYC 9575F) two runs report a `pkill` by name under their own user, one an empty local `python3` call, and one running three processes for about a minute instead of two. All clean-machine runs are in `results/pod_runs.csv`: its `experiment` column tells the three machines apart and its `model` column the two models; they are not pooled with the others. Three Fable runs report brief slips to three processes, a second or so each (a compile or a short check while two searches ran).
- **Isolation by instruction.** The measured runs were told not to use the web or read outside their folder; no sandbox enforced it. No solved build answer contains a set from my published files. One run stopped solver processes by name and may have stopped another run's solver (`run7-f64a`, which says so in its report).
- **Wording.** The measured runs got the same task in slightly different words, with a scratch folder in place of `/app`. The prompts are in `results/prompt.md`.
- **Harbor: reference and empty agent only.** Under Harbor I ran the reference solution and the empty agent. The model runs were made outside Harbor, as described in `results/prompt.md`.
- **Time.** The budget was 25 minutes or two hours by instruction. Wall time is the whole run, model thinking included.
- **Open targets.** A(52,14,8) ≥ 28 and A(53,14,8) ≥ 32 were open in A. E. Brouwer's table when I read it on 15 December 2026. `grade.py 52 8 28` and `grade.py 53 8 32` would certify either. They are not scored tasks because nobody has shown they can be solved.

## Sources

The 23 codes for lengths 64 to 99 are from my release of 15 December 2026, [Exact sizes of 23 binary constant-weight codes](https://doi.org/10.5281/zenodo.25252905), which proves in Lean that each size is the maximum and credits the earlier constructions it builds on. I make no claim of first discovery for the codes. The 39-point code is the example in [A. E. Brouwer's table](https://aeb.win.tue.nl/codes/Andw.html).

I built this environment and ran the measurements with Claude agents. The code is MIT-licensed.
