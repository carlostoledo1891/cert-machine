# The Symmetry Trap

Public development edition · Carlos Toledo · 20 December 2026 · MIT

Each puzzle asks for 57 triples on 19 points covering every pair once. A suggestion is a true symmetry of the input. The experimental manipulation changes whether the proposed symmetry can survive in any answer. The same puzzle is also given without a suggestion. All three versions have identical legal answers. A cue may be ignored. The reward is exactly the original Close the Table integer grader applied with n=19, w=3, target=57 and the full givens.

The protocol retains its original pre-run wording to preserve its recorded hash. The development puzzles and keys are public. Use fresh underlying instances for any blind evaluation.

## Replay locally

Use CPython 3.12 and Bash, with no packages or network. From the extracted folder run

```sh
python3.12 -B check.py
python3.12 -B certify.py
python3.12 -B build.py export 0
python3.12 -B solve.py export/tasks/trial-01/environment --output answer.json
python3.12 -B grade.py 19 3 57 answer.json export/tasks/trial-01/tests/given.json
```

Use a fresh output filename and export directory. The ZIP includes a ready export in demo/. The task builder checks the cue on each relabeled puzzle. Pass just one task to the runner with its verifier and solution isolated. Never mount the parent folder, key.json, bank, certificate, or another condition into the agent container. Keep agents independent, even between different labels for the same structure. The no-cue input contains JSON null. The other two inputs have the same prompt and permutation format. A user with access to this entire package can look up the manipulation. This development bank cannot serve as a secret holdout.

The tasks follow the earlier Harbor 1.4 layout. With Harbor and Docker available use `harbor run -p demo/tasks -a oracle` and `harbor run -p demo/tasks -a nop`. The local check exercises each task's actual test and solution scripts outside Harbor. No container run or model score is claimed. The scripts expect Python 3.12 on PATH in the container. On the host check.py points each child process at its own interpreter.

## Evidence

- bank.json stores the two candidate involutions implicitly. On points 0,1,2 both fix the point. Partition 3 through 18 into consecutive quartets. Translate the two low bits of the within-quartet index by XOR 1 or XOR 2. The extends field chooses the viable one. Each action consists of eight transpositions and three fixed points. Each moves every shown triple. The given sets are a union of orbits under both actions.
- search.py and discover.py generate candidates using bit masks. For example `python3.12 -B discover.py 19 3 80000 82` prints candidate records. Seeds 82 and 83 generated the selected bank. The source pair in bank.json gives the seed and zero-based trial. The generator stops after 35 hits per seed. A timeout discards the candidate. Among candidates touching all points, keep one example per distinct sorted degree list, favoring higher failed branch cost. These selection criteria are exploratory.
- certify.py independently constructs the allowed orbits starting from each open pair. Each candidate consists of a triple and its image, deduplicating a fixed triple. A repeated pair in distinct triples invalidates the orbit. An uncovered pair must occur in exactly one selected orbit. Branching on all compatible orbits for that pair gives disjoint, exhaustive cases. Removing the covered pairs gives a smaller instance. No pairs left contributes one, no options contributes zero. The recursion has no visit cutoff. Memoization merges identical sets of uncovered pairs. certificate.json holds the counts, initial histograms and numbers of distinct states. Equal histograms allow different counts on particular pairs. No claim of indistinguishability.
- bench.py and baseline.csv cover 90 exploratory labelings. budget.py and budget.csv cover a separate 180 labelings, three arms and three policies. Reproduction uses no randomness beyond the recorded label permutations. solve.py reads the puzzle and optional cue alone. The 128-call budget applies to budget.py only. The ordinary shell task has a time budget. Read PROTOCOL.md for the distinction.
- LOCK.json fixes the budget inputs locally. check.py rejects altered inputs and exercises deliberately corrupted evidence, including a full valid design missing a mandatory clue. The release manifest checks the distributed files. Neither supplies a trusted timestamp.
- The source of the grade function and adapted verifier is Close the Table by Carlos Toledo. This is a new pilot experiment. There are no frontier model results for this environment.
