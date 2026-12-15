# Exact sizes of 23 binary constant-weight codes

Carlos Toledo · 15 December 2026 · Lean 4.35.0

[Interactive report](https://carlostoledo.co/reports/packings.html) · [Numerical table](table.csv) · [Lean theorems](lean/Checks.lean) · [Axiom lists](results.txt)

For fixed length n, minimum Hamming distance d and weight w, A(n,d,w) is the maximum number of binary words possible. The main result here is a complete determination of all 14 entries of R. G. Stanton’s [1995 Table 4](https://ajc.maths.uq.edu.au/pdf/11/ocr-ajc-v11-p239.pdf#page=7). In particular, all six intervals in that table attain their upper endpoint.

| Parameters | Table 4 | Exact size | Pairs needed by one more word | Pairs available |
|---|---:|---:|---:|---:|
| A(89,20,11) | 25–26 | **26** | 357 | 351 |
| A(92,20,11) | 28–29 | **29** | 438 | 435 |
| A(94,20,11) | 32–34 | **34** | 600 | 595 |
| A(95,20,11) | 34–35 | **35** | 634 | 630 |
| A(96,20,11) | 34–36 | **36** | 668 | 666 |
| A(97,20,11) | 36–38 | **38** | 746 | 741 |

The comparison is with the cited editions. Several values follow from earlier designs, including lengths 95 and 96. We make no claim of first discovery. This work was developed with AI assistance. The proof checks were run by the author.

## All three ranges

The sizes follow the lengths in order. Each Lean file proves both bounds for every entry in its row.

| Lengths n | d | w | A(n,d,w) | Source |
|---|---:|---:|---|---|
| 64, 65 | 16 | 9 | 29, 30 | [W9](lean/W9.lean) |
| 76 through 82 | 18 | 10 | 26, 28, 31, 32, 34, 36, 41 | [W10](lean/W10.lean) |
| 86 through 99 | 20 | 11 | 24, 24, 25, 26, 27, 28, 29, 31, 34, 35, 36, 38, 40, 45 | [W11](lean/W11.lean) |

## Proof

Represent a word by its set of marked positions. Since d = 2w − 2, two words can share at most one mark. Equivalently the problem asks for the maximum number of w-subsets of an n-set in which each pair of points appears at most once. Stanton denotes this packing number by D(2,w,n).

For b words let sⱼ be the number using position j. The sum of the sⱼ is bw. The sum of the binomial coefficients C(sⱼ,2) is at most C(b,2), since each pair of words can meet only once. Write bw = nq + r with 0 ≤ r < n. Moving a mark from a column of size u to one of size v when u ≥ v+2 reduces this sum by u − v − 1. The minimum therefore occurs with n − r columns of size q and r of size q + 1. A necessary condition is

    n C(q,2) + rq ≤ C(b,2).

For each of the 23 claimed optima B, the inequality fails at b = B + 1. Any larger code contains such a subcode. At length 94, for example, 35 words would place 385 marks in 94 columns. Even the cheapest distribution, 85 columns of size four and nine of size five, costs 600 pairs. Only 595 exist. The file [table.csv](table.csv) records both sides of this test for every length.

[The general Lean proof](lean/Packing.lean) uses the equivalent integer inequality (2q+1)s ≤ s² + q(q+1). Its definitions use Boolean words and ordinary Hamming distance. The lower bounds come from explicit codes. Lean counts the bits in each word and checks that each pair’s bitwise intersection z satisfies z AND (z−1) = 0. A proved lemma turns that condition into an intersection of size at most one and then into the required distance. No assumption about symmetry, a search program or an external design enters the theorem.

## Two examples

At length 94 there are 34 words. The last 92 positions each occur in four words. Their 92 quadruples cover 552 of the 561 pairs exactly once. The nine missing pairs form a triangular prism, two triangles on words 0–2 and 3–5 joined by a matching. Two triple columns cover the triangles, leaving just three disjoint pairs. [Designs.lean](lean/Designs.lean) checks the block sizes, the prism and the intersection bound. Compare Chang, Dukes and Feng, [§5.1 and the appendix](https://ajc.maths.uq.edu.au/pdf/80/ajc_v80_p281.pdf#page=19), which give a prism on 31 points and a general construction from 94 points onward. Here 94 is the code length, while the prism construction uses **34 points**.

At length 97 the main construction has one disjoint pair. The [second construction](alternate97.txt) has all 703 pairs at distance 20, proved by `Designs.alternateDistance`. The different distance distributions rule out an equivalence by permuting the coordinates and words.

## Reconstructing the codes

Each aN.D.W.B file contains B words with coordinate zero on the left. The Lean natural numbers encode coordinate zero as the low bit. In [seeds.json](seeds.json), each entry gives a permutation of the word indices and a list of pairs [initial column, column indices]. Place the initial set of words at the first index, then apply the permutation once per subsequent index. Each orbit closes. A fixed column is listed once. The entry alt generates the second 97-position code.

For the searches, words were the points and positions were subsets of words. We tried cyclic permutations and selected orbits of subsets so that no pair repeated and all words had the required number of marks. In particular, the searches used actions of order 3 at lengths 89, 92 and 94, order 5 at 95, and order 6 at 96 and 97. The alternative 97 construction uses order 5. The archive contains the successful seeds and a deterministic reconstruction. Reproducing the search is unnecessary for checking either bound.

## Prior work

- **64 and 65.** Stanton, [Packings in Enneads](https://ajc.maths.uq.edu.au/pdf/6/ocr-ajc-v6-p125.pdf#page=9), pp. 131 and 133, gives 28–29 and 29–30 in the summary. The line on p. 131 for 65 conflicts with that summary and with its own upper bound of 30. At 64 we translated the published design of Abel, Britz, Bunjamin and Combe, [Lemma 2.1 and Table 1](https://arxiv.org/pdf/2109.11221#page=3), into an incidence matrix and added its five groups of size five.
- **76–82.** For 77, use four Fano planes plus 49 transversal blocks generated by the four functions x + iy modulo seven for i = 0,1,2,3. For 78, we used the 31-point prism packing in [Chang, Dukes and Feng](https://ajc.maths.uq.edu.au/pdf/80/ajc_v80_p281.pdf#page=23). The group type behind 79 also appears in Abel et al., [Theorem 4.2](https://arxiv.org/pdf/2109.11221#page=6). Length 82 is explicitly known in [Brouwer’s notes](https://aeb.win.tue.nl/codes/Andw.html#d18). Develop the blocks {0,2,21,26,35} and {0,1,13,31,38} modulo 41 to obtain its design. Delete a block and its five points to obtain 81. The 76 and 80 witnesses use orders five and four respectively.
- **86–99.** The source for the comparison and for the cyclic constructions at 86–88, 90–91 and 93 is Stanton, [A Study of Hendecads](https://ajc.maths.uq.edu.au/pdf/11/ocr-ajc-v11-p239.pdf#page=5), pp. 243–245. The explicit rows resolve abbreviated progressions in the text. At 95 a 4-group-divisible design with five groups of two and five of five supplies 90 quadruples. Adding the five large groups gives the code. At 96 the type is six groups of six, with 90 quadruples and all six groups added. Both types are known by [Abel et al., Lemma 3.1 and Theorem 4.2](https://arxiv.org/pdf/2109.11221#page=4). At 99 we used the two initial blocks and the short orbit from [Seberry’s construction](https://doi.org/10.1016/S0378-3758%2898%2900063-9) on the product of cyclic groups of orders 3, 3 and 5. Removing one block and its points gives 98.

## Replay

From the extracted directory use Python 3.9 or later, Bash, shasum, Git and elan. The first Lake invocation needs network access to get the pinned dependencies and mathlib cache.

```sh
python3 verify.py
(cd lean && lake exe cache get)
bash replay.sh
```

The Python check rebuilds each word from its seed, compares the plain text to the Lean masks, tests all 11,552 primary word pairs and 703 alternative pairs, checks the prism and upper bounds, and rejects two corrupted inputs. The script verifies file hashes, builds the Lean sources in a fresh directory and compares the output to [results.txt](results.txt). The declarations `sixIntervals`, `tableFour` and `allResults` in [Checks.lean](lean/Checks.lean) group the main results. Lean also rejects a duplicate word and an erased word. All 23 optima depend only on `propext`, `Classical.choice` and `Quot.sound`.
