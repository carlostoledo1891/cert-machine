# CALIB-MATCH: side A's hand computations for PREREG-CIRC check 3, written before any code of side A

**Written** 2026-12-11T04:48:44Z (date -u read in the command that wrote this file, D9) by a Claude agent (model opus), the writer of
side A of PREREG-CIRC's decision pipeline, **before** any line of verify_circ.py, match_a.py, count_a.py or
pipeline_cell.sh. PREREG-CIRC.md is sealed (commit 225a9dfc locally). code/rv/CALIB.md is frozen and is not edited;
this file is new. Every robustness claim below is worked by hand from the definitions; the runs come later and are
compared with it.

## Conventions

- Inputs are 0-based, as in CERT-FORMAT.md section 3: the protocol's `y₁` is `y_0`, its gate 1 is unit `u_0`.
- `G(t) = 1 iff 0 < t ≤ 1`. Every gate is G. A ball is the closed, unclipped L∞ ball (query `clip: false`).
- Vertices are taken in lexicographic order of `(b_0, …, b_{n−1})`: for n = 2, (0,0), (0,1), (1,0), (1,1).
- Exports are written as CERT-FORMAT section 3 units `{act, a, v, c}`; a weight of 0 is not listed.

## The classes side A uses (its reading of PREREG-CIRC "Matching", fixed here before code)

A **vertex function** of gate k is `f_k(b) = u_k(b)` (exact forward at the vertex). It is **affine** (over GF(2)) iff
`f(b) = c ⊕ (⊕_{j ∈ S} b_j)` for every vertex, with `c = f(0)` and `S = {j : f(e_j) ≠ f(0)}` (read off the vertex 0 and
the unit vectors, then checked at every vertex). It is written `c ⊕ b_i ⊕ …` when affine, else as its truth table over
the vertices in the order above.

**XOR-2, at a radius r where the circuit is CERTIFIED** (decided in this order; the first that holds is the class):
1. **MATCH** iff `f_0` is affine with `|S| = 1`, `S = {i}`, sign `−` iff `c = 1`, and for every vertex b the WV-A query
   "the network truncated to `u_0` (output `u_0`) gives `f_0(b)` on the ball of radius r around b" is CERTIFIED.
2. **ONE-GATE** (only for r < 1/4): there is `v ∈ {0, 1}`, tried in the order 0 then 1, such that the one-gate circuit
   `G(a_1·y + c_1 + w·v)` (u_1 with u_0 held at v; `w` is u_1's weight on u_0, 0 if not listed) is CERTIFIED on all
   four balls. Then on every ball the circuit's output equals that one gate's output (both are XOR there): gate 1 can
   be held at a constant without changing any output on the balls. At r ≥ 1/4 this class is empty by PREREG-5 E2 and
   is not asked.
3. **OTHER** ("robust, other structure"), with the vertex function of each gate.
4. **UNDECIDED (resources)** if a needed query was capped and nothing above decided the class.

**PAR-L and CHAIN-L:** **MATCH** iff every `f_k` is affine with `|S_k| = k + 1` and `S_{k−1} ⊂ S_k`
(so `π(k)` is the one element of `S_k \ S_{k−1}`, and sign `s_k = c_k`), and for every k and every vertex the query
"the network truncated to `u_k` gives `f_k(b)` on the ball" is CERTIFIED. Otherwise **OTHER** (or UNDECIDED as above).

When a vertex function already rules out the candidate, no ball query is asked. Ball queries are asked gate by gate,
vertex by vertex in the order above, and stop at the first REFUTED.

## Item 1 · E1 (check 3: MATCH)

Export, n = 2: `u_0 = {G, a=[[0,"1"]], v=[], c="-1/2"}`, `u_1 = {G, a=[[1,"1"]], v=[[0,"1"]], c="-1/2"}`.
Radius of the match: 3/8 (also asked at every ladder radius).

- `u_0`: `t_0 = y_0 − 1/2 ∈ [b_0 − 1/2 − r, b_0 − 1/2 + r]`. For r < 1/2: b_0 = 0 gives a range inside `[−1, 0)`, so
  `u_0 = 0`; b_0 = 1 gives a range inside `(0, 1)`, so `u_0 = 1`. `u_0 = b_0` on every ball.
- `u_1`: `t_1 = y_1 + b_0 − 1/2 ∈ [s − 1/2 − r, s − 1/2 + r]` with `s = b_0 + b_1`: s = 0 inside `(−1, 0)` (0), s = 1
  inside `(0, 1)` (1), s = 2 inside `(1, 2)` (0). Output `b_0 xor b_1` on every ball, r < 1/2.
- Vertex values of u_0: (0,0) 0, (0,1) 0, (1,0) 1, (1,1) 1. `c = 0`, `f(e_0) = 1`, `f(e_1) = 0`: `S = {0}`. Candidate
  i = 0 (the protocol's i = 1), sign +. The four truncated queries are CERTIFIED (the range of `t_0` is inside one
  case). **MATCH (i = 0, +).**
- Ladder: CERTIFIED at 1/8, 1/4, 3/8, 7/16, 15/32. At 1/2: REFUTED (K2; e.g. (1,0), `y = (1/2, 0)`: `u_0 = G(0) = 0`,
  `u_1 = G(−1/2) = 0 ≠ 1`).
- r*: robust at every r < 1/2, and the point above is wrong at distance exactly 1/2: **r* = 1/2, attained, not robust
  at r*.**

## Item 2 · E1′ (check 3: MATCH)

PREREG-CIRC: `G(−y₂ + 1/2)`, then `G(−h + y₁ + 1/2)`. Export: `u_0 = {G, a=[[1,"-1"]], v=[], c="1/2"}`,
`u_1 = {G, a=[[0,"1"]], v=[[0,"-1"]], c="1/2"}`. Radius 3/8.

- `u_0`: `t_0 = 1/2 − y_1 ∈ [1/2 − b_1 − r, 1/2 − b_1 + r]`: b_1 = 0 inside `(0, 1)` (1); b_1 = 1 inside `[−1, 0)`
  (0). `u_0 = 1 − b_1` on every ball, r < 1/2.
- `u_1`: `t_1 = y_0 − (1 − b_1) + 1/2 = y_0 + b_1 − 1/2`, the same range as E1's `t_1`: output `b_0 xor b_1`, r < 1/2.
- Vertex values of u_0: (0,0) 1, (0,1) 0, (1,0) 1, (1,1) 0. `c = 1`, `f(e_0) = 1` (no change), `f(e_1) = 0`:
  `S = {1}`. Candidate i = 1 (the protocol's i = 2), sign −. Truncated queries CERTIFIED. **MATCH (i = 1, −).**
- Ladder: CERTIFIED at all five radii; REFUTED at 1/2 (e.g. (1,0), `y = (1/2, 0)`: `u_0 = G(1/2) = 1`,
  `u_1 = G(1/2 − 1 + 1/2) = G(0) = 0 ≠ 1`). **r* = 1/2, attained.**

## Item 3 · the planted AND pair (check 3: robust at 1/8, NOT MATCH)

PREREG-CIRC: `G(y₁ + y₂ − 3/2)`, then `G(y₁ + y₂ − 1/2 + 0·h)`. The `0·h` is a zero weight, not listed:
`u_0 = {G, a=[[0,"1"],[1,"1"]], v=[], c="-3/2"}`, `u_1 = {G, a=[[0,"1"],[1,"1"]], v=[], c="-1/2"}`. Radius 1/8.

- Robust at 1/8: `t_1 = y_0 + y_1 − 1/2 ∈ [s − 1/2 − 2r, s − 1/2 + 2r] = [s − 3/4, s − 1/4]`: s = 0 `[−3/4, −1/4]`
  (0), s = 1 `[1/4, 3/4]` (1), s = 2 `[5/4, 7/4]` (0). CERTIFIED (PREREG-2 N5).
- Vertex values of u_0: `t_0 = s − 3/2`: (0,0) −3/2 → 0, (0,1) and (1,0) −1/2 → 0, (1,1) 1/2 → 1: AND. `c = 0`,
  `S = {}`, but `f(1,1) = 1 ≠ 0`: not affine. No candidate: **NOT MATCH**, no ball query.
- One-gate: u_1 reads no gate (w = 0), so for v = 0 the one-gate circuit is `G(y_0 + y_1 − 1/2)`, robust at 1/8 by
  the computation above. **Class ONE-GATE (v = 0).** Vertex functions: u_0 = truth table `0001`, u_1 = `b_0 ⊕ b_1`.
- Ladder: CERTIFIED at 1/8; at 1/4 REFUTED (ball of (1,0) holds `(3/4, −1/4)`, `t_1 = 0`, output 0 ≠ 1); the ladder
  stops; 3/8, 7/16, 15/32 REFUTED by nesting; 1/2 REFUTED.
- r*: robust for 2r < 1/2, i.e. r < 1/4, and wrong at distance 1/4 above: **r* = 1/4, attained.**

## Item 4 · the E4 chain under an input permutation, L = 4 (check 3: MATCH)

π (0-based) = (2, 0, 3, 1), the protocol's (3, 1, 4, 2): gate 1 reads `y₃`, gate 2 reads `y₁` and `h₁`, and so on.
`u_0 = {G, a=[[2,"1"]], v=[], c="-1/2"}`, `u_1 = {G, a=[[0,"1"]], v=[[0,"1"]], c="-1/2"}`,
`u_2 = {G, a=[[3,"1"]], v=[[1,"1"]], c="-1/2"}`, `u_3 = {G, a=[[1,"1"]], v=[[2,"1"]], c="-1/2"}`. Radius 3/8.

- `u_0 = b_2` on every ball (as E1's u_0). Induction: if `u_{k−1} = p ∈ {0,1}` on the ball, then
  `t_k = y_{π(k)} + p − 1/2 ∈ [b + p − 1/2 − r, b + p − 1/2 + r]`, inside `[−1, 0)`, `(0, 1)` or `(1, 2)` for
  `b + p = 0, 1, 2` when r < 1/2: `u_k = b_{π(k)} ⊕ p` on the ball.
- Vertex functions: `u_0 = b_2`, `u_1 = b_0 ⊕ b_2`, `u_2 = b_0 ⊕ b_2 ⊕ b_3`, `u_3 = b_0 ⊕ b_1 ⊕ b_2 ⊕ b_3`;
  `S_0 = {2} ⊂ S_1 = {0,2} ⊂ S_2 = {0,2,3} ⊂ S_3 = {0,1,2,3}`, every `c_k = 0`. Candidate π = (2, 0, 3, 1), signs
  (+, +, +, +). 64 truncated queries (4 gates × 16 vertices), each CERTIFIED by the induction. **MATCH.**
- Ladder: CERTIFIED at all five radii; REFUTED at 1/2 (e.g. b = (0,0,1,0), `y = (0, 0, 1/2, 0)`: `u_0 = G(0) = 0`, then
  `u_1 = u_2 = u_3 = 0 ≠ 1`). **r* = 1/2, attained.**

### Item 4b (side A's extra) · the same chain with a negated first gate: MATCH with sign − on gate 1

`u_0 = {G, a=[[2,"-1"]], v=[], c="1/2"}`, `u_1 = {G, a=[[0,"1"]], v=[[0,"-1"]], c="1/2"}`, u_2 and u_3 as item 4.
`u_0 = 1 − b_2` on every ball (as E1′'s u_0); `t_1 = y_0 − (1 − b_2) + 1/2 = y_0 + b_2 − 1/2`, so `u_1 = b_0 ⊕ b_2`;
u_2, u_3 as item 4. Vertex functions: `u_0 = 1 ⊕ b_2` (`S = {2}`, `c = 1`), then as item 4. **MATCH, π = (2, 0, 3,
1), signs (−, +, +, +).** Robust for r < 1/2; at 1/2, b = 0, `y = (0,0,1/2,0)`: `u_0 = G(0) = 0`, read as b_2 = 1, so
`u_1 = G(0 − 0 + 1/2) = 1`, `u_2 = G(0 + 1 − 1/2) = 1`, `u_3 = 1 ≠ 0`. **r* = 1/2, attained.**

## Item 5 · the planted 3-gate parity (check 3: robust at 1/8, NOT MATCH)

PREREG-CIRC: `G(y₁ + y₂ − 1/2)`, `G(h₁ + y₃ − 1/2)`, `G(h₂ − 1/2)`. Export, n = 3:
`u_0 = {G, a=[[0,"1"],[1,"1"]], v=[], c="-1/2"}`, `u_1 = {G, a=[[2,"1"]], v=[[0,"1"]], c="-1/2"}`,
`u_2 = {G, a=[], v=[[1,"1"]], c="-1/2"}`. Radius 1/8.

- `u_0 = b_0 ⊕ b_1` on every ball for r < 1/4 (item 3's u_1). `u_1 = b_2 ⊕ u_0` (chain step, r < 1/2).
  `u_2 = G(u_1 − 1/2)`: `t ∈ {−1/2, 1/2}`, so `u_2 = u_1`. Output `b_0 ⊕ b_1 ⊕ b_2`: CERTIFIED at 1/8.
- Vertex function of u_0: `b_0 ⊕ b_1`, `|S_0| = 2 ≠ 1`: no π. **NOT MATCH**, no ball query. **Class OTHER**, vertex
  functions `u_0 = b_0 ⊕ b_1`, `u_1 = b_0 ⊕ b_1 ⊕ b_2`, `u_2 = b_0 ⊕ b_1 ⊕ b_2`.
- Ladder: CERTIFIED at 1/8; REFUTED at 1/4 (b = (1,0,0), `y = (3/4, −1/4, 0)`: `t_0 = 0`, `u_0 = 0`,
  `u_1 = G(−1/2) = 0`, `u_2 = 0 ≠ 1`). **r* = 1/4, attained.**

## Side A's extra items (beyond check 3's list; they exercise the other paths of the classifier)

### Item 6 · XOR-2 restoring at the vertices but not on the ball: NOT MATCH, ONE-GATE

`u_0 = {G, a=[[0,"4"]], v=[], c="-3"}`, `u_1 = {G, a=[[0,"1"],[1,"1"]], v=[], c="-1/2"}`. Radius 1/8.
- Robust at 1/8: u_1 is item 3's u_1 and reads no gate.
- Vertex values of u_0: b_0 = 0: `t = −3` → 0; b_0 = 1: `t = 1` → 1 (G is closed at 1). `u_0 = b_0` at the vertices:
  candidate i = 0, +. Queries in order: (0,0): `t_0 ∈ [−7/2, −5/2]`, CERTIFIED (label 0); (0,1): the same, CERTIFIED;
  (1,0): `t_0 ∈ [1/2, 3/2]`, and `y_0 = 9/8` gives `t_0 = 3/2 > 1`, value 0 ≠ 1: **REFUTED**. **NOT MATCH.**
- One-gate: as item 3, v = 0 works. **Class ONE-GATE.**

### Item 7 · XOR-2 that copies a one-gate XOR: NOT MATCH, OTHER

`u_0 = {G, a=[[0,"1"],[1,"1"]], v=[], c="-1/2"}`, `u_1 = {G, a=[], v=[[0,"1"]], c="-1/2"}`. Radius 1/8.
- Robust at 1/8: `u_0 = b_0 ⊕ b_1` on every ball (r < 1/4); `u_1 = G(u_0 − 1/2) = u_0`.
- `f_0 = b_0 ⊕ b_1`, `|S| = 2`: no candidate, **NOT MATCH**.
- One-gate: v = 0 gives `G(−1/2) = 0` everywhere (the one-gate unit has `a = []`, `c = "-1/2"`), wrong at the centre of
  (0,1): REFUTED. v = 1 gives `G(1/2) = 1` everywhere, wrong at the centre of (0,0): REFUTED. **Class OTHER**, vertex
  functions `u_0 = b_0 ⊕ b_1`, `u_1 = b_0 ⊕ b_1`.

### Item 8 · r* not attained (one gate; ladder and r* only, no match)

`u_0 = {G, a=[[0,"1"],[1,"1"]], v=[], c="-1/4"}`, n = 2, m = 1.
- At 1/8: `t ∈ [s − 1/4 − 1/4, s − 1/4 + 1/4] = [s − 1/2, s]`: s = 0 `[−1/2, 0]` (0, since G(0) = 0); s = 1
  `[1/2, 1]` (1, since G(1) = 1); s = 2 `[3/2, 2]` (0). **CERTIFIED at 1/8.** At 1/4: (0,0) holds `(1/4, 1/4)`,
  `t = 1/4`, output 1 ≠ 0: **REFUTED**; the ladder stops.
- r*: the wrong points and their L∞ distances. (0,0), target 0: wrong iff `0 < y_0 + y_1 − 1/4 ≤ 1`; the sum must
  exceed 1/4, so the distance exceeds 1/8, with infimum 1/8 **not attained**. (1,0) and (0,1), target 1: wrong iff
  `y_0 + y_1 ≤ 1/4` (distance ≥ 3/8, attained) or `y_0 + y_1 > 5/4` (distance > 1/8, infimum 1/8, not attained). (1,1),
  target 0: wrong iff `y_0 + y_1 ≤ 5/4` (distance ≥ 3/8). **r* = 1/8, not attained: robust at r* = 1/8.**

## Checks 2 and 6 (what side A's code must do)

- **Check 2, planted.** No XOR circuit is CERTIFIED at 1/2 (PREREG-2 N8), so the planted "CERTIFIED at 1/2" is a
  planted standing table (every ball at 1/2 CERTIFIED and accepted). It must make the run REFUSED (control). Item 1 run
  through verify_circ must come out REFUTED at 1/2.
- **Check 6.** With n = 100: R = 50 gives S+, 49 does not; R = 10 gives S−, 11 does not. 50 CERTIFIED with one turned
  into REFUSED (resources) gives an S+ count of 49 (S+ fails); 10 CERTIFIED and one REFUSED (resources) give an S−
  count of 11 (S− fails). Clopper–Pearson 95% (recalled, not worked by hand here; the code computes it by exact
  rational bisection): 50/100 about [0.3983, 0.6017]; 10/100 about [0.0490, 0.1762].
