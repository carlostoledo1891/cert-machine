# Close the Table: the Claude Opus 5.6 runs

Made on 22 December 2026 (UTC). Five hard finish tasks, three planned runs each, and one control. Same Claude agent
harness, budget (25 minutes, two cores) and prompt as the earlier rented-machine runs, with one added rule: no memory tools.
`plan.md` was committed before the first run; each amendment says what had been seen when it was written.

| Task | Finished runs solved | Cut short by the provider's safety filter | Held |
|---|---:|---:|---:|
| finish-64-15 | 2 of 2 | 1 | |
| finish-64-10 | 1 of 2 | 1 | |
| finish-81-18 | 0 of 2 | 1 (went on, 28 of 36) | |
| finish-97-23 | 2 of 2 | 1 | |
| finish-97-19 | none finished | 2 | 1 |
| finish-64-17 (control) | 1 of 1 | | |

**5 of 8 finished hard runs solved.** The filter ("cryptanalysis") stopped five runs 10 to 37 seconds in, before any search, and
cut one reply out of a sixth, which went on. Those runs are listed and not counted, a rule written after the first stop and
before any run had been graded (amendments 2 and 4). No prompt was reworded.

- `runs.csv`: one row per planned run. `answers/`: every file handed in. `code/`: the programs of the six solved runs.
- `check.py`: regrades every answer without grade.py. Run `python3 opus56/check.py` with the 19f ZIP beside this folder.
- `symmetry.py`, `symmetry.csv`: automorphism groups and isomorphism tests with nauty, against the hidden family and
  GPT-6.3 Astra's answer. The finish-64-10 answer is isomorphic to neither.

Limits: few runs per task; the page and the answers had been public since 19 December (the commands of every run were
checked: no web use); a different rented machine from the Opus 5.5 and Fable 5.2 runs. MIT.
