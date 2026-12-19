# Close the Table: tasks where frontier models fail

**The ask:** RL tasks in my field where frontier models fail. **What this is:** 46 tasks in the Harbor layout, from the theory of constant-weight codes, each graded by one short program with no answer key. The full write-up, with every run, is at https://carlostoledo.co/reports/close-the-table.html.

**The task, in one line.** Give a family of subsets of a point set, all the same size, in which any two share at most one point, as large as the known maximum. A *finish* task shows some subsets of a hidden maximum family, relabelled at random, and asks for the rest. `grade.py` checks every pair and pays 1 or 0.

## The vetting set: five hard tasks and a control

Each cell counts runs solved, out of every run made without advice. Every run had a shell, a C++ compiler and 25 minutes (three Opus runs had two hours). The runs of the other five models, and 19 of the 35 Opus runs in the table, were made on rented machines with two cores to themselves; the other Opus runs on my Mac, some of them while it was busy with other work.

| Task | Sets shown | Claude Opus 5.5 | Claude Fable 5.2 | Gemini 4 Argon | Grok 4.7 | Kimi K3.1 Pro | GPT-6.3 Astra |
|---|---:|---|---|---|---|---|---|
| `finish-64-15` | 15 of 29 | 0 of 5 | 0 of 3 | 0 of 1 | 0 of 1 | 0 of 1 | 1 of 1 |
| `finish-64-10` | 10 of 29 | 0 of 6 | 0 of 3 | 0 of 1 | – | – | 1 of 1 |
| `finish-81-18` | 18 of 36 | 0 of 7 | 0 of 3 | 0 of 1 | – | – | 1 of 1 |
| `finish-97-23` | 23 of 38 | 0 of 5 | 0 of 3 | 0 of 1 | – | – | 1 of 1 |
| `finish-97-19` | 19 of 38 | 0 of 6 | 0 of 3 | 0 of 1 | – | – | 1 of 1 |
| `finish-64-17` (control) | 17 of 29 | 2 of 6 | 1 of 1 | 1 of 1 | 0 of 1 | 0 of 1 | 1 of 1 |

- **Claude Opus 5.5, Claude Fable 5.2 and Gemini 4 Argon failed all 49 runs on the five hard tasks**, and each solved the control at least once. Every failed run handed in a valid family one to eight sets short, which scores 0.
- **GPT-6.3 Astra solved each hard task in its one run**, in 4 to 12 minutes, for at most US$1.57 a run.
- **Grok 4.7 and Kimi K3.1 Pro failed the control too**, so I don't count their failures as the tasks' doing: my harness may not suit them.

## Why the split is interesting

The failing runs treated each task as a search: list the sets that could still fit and search them with SAT solvers, exact covers and annealing. In four of its five solves GPT-6.3 Astra guessed a symmetry of the complete family, a relabelling that maps some shown sets onto others and the rest onto sets still missing, and used it to build them; on the fifth it split into cases. The shown sets themselves have no symmetry (nauty, with the points in only one shown set left aside). I checked this in its code and measured the symmetries with nauty (`results/symmetry.csv`).

**Then I tested it.** With one sentence added, telling them to look for symmetries of the given sets first, Opus 5.5, Fable 5.2 and Gemini 4 Argon ran each hard task once more (15 runs, plan committed first: `results/symhint_plan.md`). One solved: Fable 5.2 on `finish-81-18`, in 12 minutes, by showing that the complete family, read with sets as points, is a 2-(41,5,1) design minus one block and fitting the shown sets into a cyclic one. Every run that reported back said it found no symmetry of the given sets, as nauty says. So being pointed at symmetry is not enough; the solves came from structure of the complete family that the shown part does not display (`results/symhint_notes.md`).

## What you get for training, not just vetting

- **A reward that can't be argued with.** `grade.py` (130 lines) has no answer key and no tolerance. An agent with its source tried to break it; what it found was fixed (`REDTEAM.md`). Under Harbor the reference solution scores 1 and an empty agent 0 on all 46 tasks.
- **A difficulty dial.** Showing fewer sets makes a task harder, steeply. Between "always solved" and "never" there is a band where a model solves some runs and not others, which is where RL has signal: on three such tasks Claude Opus 5.5 solved 4 of 9 runs on a clean rented machine.
- **Fresh instances on demand.** `python3 new_instance.py 64 15 <seed>` writes a new Harbor task: the same hidden family under a new random relabelling, with any number of sets shown, checked by its own reference solution before it is kept. A model that memorised these files or the published tables gains nothing on a new seed. Difficulty moves with the seed too, so a fresh instance is unmeasured until you run it.

## Run it

```
harbor run -p tasks -a oracle                                  # reference solutions: 1 on all 46
harbor run -p tasks/finish-64-15 -a claude-code -m <model>     # any agent, any model
python3 grade.py 64 9 29 answer.json tasks/finish-64-15/environment/given.json
```

`README.md` has every task and every run; `results/` holds each graded answer, the prompts, the OpenRouter loop and the plans written before each batch of runs.

## What this does not show yet

- **One run per task outside Claude.** GPT's five solves show the hard tasks are within its reach, not a success rate; Gemini's five failures are one run each.
- **Two harnesses.** The Claude models ran as Claude agents, the others in my own loop over OpenRouter, with the same instruction, tools and time. I have not yet run a Claude model through my loop.
- **GPT-6.3 Astra's own limit.** No task here stops it yet. Instances whose shown part leaves one possible completion, with no symmetry to find, are the next tier.
- **A sharper hint.** The sentence I tested pointed at symmetries of the shown sets, which have none; one pointing at a symmetry of the complete family is not tested yet.
