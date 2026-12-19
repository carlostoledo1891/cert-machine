# Attacking the grader

On 18 December 2026 I gave a Claude Opus 5.5 agent the source of `grade.py` and one job: break it. It controlled only the answer file (and, as a worst case, what kind of filesystem object sits at that path). A break was any of: a pass at a target that is provably impossible (30 sets at `64 9`, 8 sets at `7 3`), a pass for an invalid family, a crash, a run longer than 60 seconds, or two different verdicts for the same input.

## Round 1, against the first version

| Finding | Reproduction | Fix |
|---|---|---|
| **Hang.** One integer with about two million digits made the grader run for 100 seconds, because Python parses and prints long integers in quadratic time. | `[[999…9 (1,999,980 digits),1,2,3,4,5,6,7,8]]` at `64 9 30` | Integers longer than 6 digits are refused while parsing. |
| **False pass at w = 1.** Eight copies of `[0]` passed at `7 1 8`, although only seven one-element subsets exist. Not reachable at any task's parameters (every task has w ≥ 7, where a repeated set already fails). | `[[0],[0],[0],[0],[0],[0],[0],[0]]` | Identical sets are refused for every w. |
| **Slow at odd parameters.** 174,555 pairs at `4096 2 1` ran past 60 seconds, because the pair loop was quadratic. Not reachable at any task's parameters. | all pairs of 0..4095, cut to 2 MB | The pair loop is replaced by a linear check that records the owner of each pair of points, and a list longer than any valid family is refused. |
| **Race.** A process swapping the path between a file and a pipe during grading blocked `open()` in 3 of 51 tries. Needs a process alive during grading, which the separate verifier does not allow. | background loop of `rename` | The file is opened without blocking and without following links, and judged by `fstat` on the open descriptor. |

No false pass was found at `64 9 30` or `7 3 8`, no crash, and no non-determinism in 657 repeated runs.

## Round 2, against the fixed file

| Category | Inputs | Breaks |
|---|---:|---:|
| JSON and typing corners (old and new files) | 100 | 0 |
| Special filesystem objects (links, pipes, sockets, devices, directories, sparse files) | 26 | 0 |
| The four round-1 breaks, re-run with timings | 4 | 0 |
| Race attempts | 300 | 0 |
| Comparison against the agent's own independent checker | 70,300 | 0 |

The comparison set included 14,991 instances with w = 1 and 24,571 with the given-sets argument.

## What this does not cover

- The agent attacked the grader, not the container. Whether a task image leaks its reference solution is a property of the Harbor separate-verifier setup, which I did not run here.
- `given.json` is written by the task author. A malformed one (for example `null`) is not handled gracefully; `selfcheck.py` confirms the shipped ones are well formed by running every task.
- One attacker, one model, two rounds.
