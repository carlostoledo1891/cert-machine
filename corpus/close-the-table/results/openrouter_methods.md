# What GPT-6.3 Astra did on the five hardest tasks, checked against its code

Each line gives the run's own final report and lines from the code that run wrote on the rented machine.
I checked these by reading the transcripts. Nothing here was run again to reproduce them; the answers are graded by `grade.py`.

| Run | Task | Its report | From its code |
|---|---|---|---|
| `pod5-g1p64151` | finish-64-15 | "Derived element-frequency constraints from the intersection bound and enumerated feasible cases. Used bitset-based backtracking with symmetry breaking" | `cases.py` lists degree cases; `solve.cpp` is a bitset backtracking search launched over case ranges (`./solve 1 0 2 4 6 7 5 8 3 9`) |
| `pod6-g1p64101` | finish-64-10 | "Constructed a dual incidence design using order-three symmetry and an exact-cover search" | a search over `itertools.permutations(range(10))` that keeps the permutations mapping the given triples onto themselves; a fixed relabelling `perm[]={0,1,2,5,7,4,6,8,3,9}` in the C++ search |
| `pod6-g1p81181` | finish-81-18 | "Identified partial automorphisms of the given incidence structure and extended compatible images by backtracking" | builds a group of order 36, finds its involutions, and forms candidate sets as unions of orbits (`def orbit(l)`) |
| `pod6-g1p97231` | finish-97-23 | "Found a partial involutive symmetry and extended it to obtain 35 subsets. Completed the remaining three subsets by near-exact cover." | `aut.cpp` searches pairings of the 23 given sets (`p[i]=j;p[j]=i`) consistent with their intersections; `inv.py` extends a pairing to new sets |
| `pod6-g1p97191` | finish-97-19 | "I identified a partial order-four symmetry in the dual incidence design and extended it using exact-cover search." | `cyc.py` fixes a permutation as cycles of length four (`cycles=[[3,6,17,18],[5,7,12,10],...]`) and maps sets along it (`def rot(t,P=P)`) |

"Dual" here means the run treated each given set as a point and each shared element as a line between sets.
Four of the five runs used a symmetry of the given sets to build missing sets; `finish-64-15` used a case split and search.

**Correction, 19 December 2026.** The sentence above is wrong in one word: the symmetries were not symmetries of the given sets. With the points that lie in only one given set left aside, nauty finds only the identity on the given part of all five tasks (`results/symhint_notes.md`). What the runs used were symmetries of a complete family, guessed from the given part: partial, as the runs' own words say for `finish-81-18`, `finish-97-23` and `finish-97-19`, mapping some given sets onto others and the rest onto sets still missing. On `finish-64-10` the order-three symmetry is one of the answer family it built (3 automorphisms, `results/symmetry.csv`), not of the ten given sets.
