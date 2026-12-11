# Checker B, circuits extension (PREREG-CIRC, side B of the match and the count)

Written 2026-12-11T04:56:42Z (date -u read in the command that wrote this line) by a Claude agent (model opus), an AI model, in
Node.js v24.14.1 with BigInt rationals and no library. It was written apart from verifier A, under rule D3. New files
only. The frozen files of checker B (code/rv/FROZEN.json, `checker_B`) are required but not changed, and
`run-circ.sh` re-hashes all 13 of them against FROZEN.json on every run. This file is named README-CIRC.md because
README.md is checker B's own README, pinned in SHA256SUMS.

## What was not checked (gaps first, D11)

- **No certificate of verifier A has been checked by this extension.** No trained circuit exists, and none was
  trained or queried. Every certificate checked here was written by B's own maker (`circ-controls.js`): a covered
  root, a grid witness or a hand REFUSED. B's frozen checker then accepted or rejected it. Check 3 on A's certificates
  for the same five circuits is **owed**: `match_b.js` must give the same classes on them.
- **A's file layout is unknown to B.** I did not open code/circ/, A's match classifier or CALIB-MATCH.md. B therefore
  reads its own input format, `circ-b/1` (below). An adapter from A's files to `circ-b/1` is owed. It is shared
  orchestration (D4) and must be named in the record. It must copy A's export texts byte for byte, because B hashes
  them.
- **B's definition of the gate-k network is its own reading** (below). If A builds that network another way with
  different semantics (pruned units, renumbered units, another output kind), B REJECTs. Running check 3 on A's data
  is what shows whether the two readings agree.
- **The maker's certificates are all one-node trees.** Every CERTIFIED certificate in these controls is a single
  covered root, because every hand circuit decides at the root under the interval rule. Branches and Motzkin leaves
  are exercised only by the frozen calibration (K10, RC4, RC6), not here.
- **Paths with no control:**
  - the one-gate class at `r ≥ 1/4`, which B treats as a control failure (PREREG-5 E2). Valid certificates for it
    cannot be built;
  - a CERTIFIED circuit whose output at the vertices is the negated parity;
  - an output gate that A's gate query refutes while the circuit is CERTIFIED.

  Under a sound checker none of these can occur. They are written as REJECTs and never ran.
- **The Clopper–Pearson interval has one exact implementation.** It is checked against:
  - a float bisection for every R from 0 to 100;
  - the closed form at R = 0;
  - the symmetry `p_L(R) = 1 − p_U(N − R)`;
  - two values (R = 10 and R = 50 of 100) that agree with R's `binom.test` as I recall it.
- **Not read:** DEV-PROTOCOL-R2.md, PREREG-2.md and CALIB-MATCH.md. B's statement of a ball query comes from
  PREREG-CIRC's words and CERT-FORMAT 4: unclipped, eps = r, centre a vertex.
- **r\*** is A's alone (one implementation) and B does not compute it. Checks 1, 4 (on a trained circuit), 5, 7 and
  8 are outside this extension. Check 8 is the frozen checker. Check 4's form was run on a hand circuit only.
- **CERTIFIED is not inferred downward.** CERTIFIED at a larger radius would imply CERTIFIED at a smaller one, but B
  does not infer this. Each radius stands on its own certificates. Only REFUTED is carried upward.
- **Independence is of code and process, not of model.** A and B were both written by Claude agents (model opus).

## What I read

- corpus/neuron-network-r2/PREREG-CIRC.md (the specification).
- corpus/neuron-network-r2/code/rv/CERT-FORMAT.md.
- corpus/neuron-allen/PREREG-5.md.
- Checker B's own files in code/checkb/: README.md, run.sh, rat.js, net.js, forward.js, tree.js, wv.js, check.js,
  checkb.js, handtest.js, SHA256SUMS, and the head of logs/run-attempt-7.log.
- code/rv/FROZEN.json, read for its list of frozen files and their sha256. **Disclosed:** it lies outside the list
  the brief allowed. It holds A's file names and hashes and a calibration summary, and no code. `run-circ.sh` reads
  only its `checker_B` block.
- The directory listings of code/checkb/ and code/rv/, which name A's files. None of A's files was opened.
- The repository's CLAUDE.md and the session memory index, which were in my context.

## B's definition of the network in which gate k is the output

For a circuit export E with units `0 .. m−1` (CERT-FORMAT 3), the gate-k network (k = 1 .. m, 1-based as PREREG-CIRC
counts gates) is:

```
{"format": "gate-network/1", "n": E.n, "units": E.units[0 .. k−1] unchanged, "output": {"kind": "circuit"}}
```

The reasons for this reading:
- Units are in topological order and a unit reads only earlier units, so the last unit of the truncation computes
  the same `h_{k−1}` as in E at every y.
- CERT-FORMAT's circuit output is always the last unit, so truncation is the only way to make gate k the output
  without changing a unit.
- A logit output would not work: a G unit is never < 0, so label 0 could never be certified.

A's query network for gate k is compared with this one **semantically**: n, then every unit's act, raw weights, gate
weights and bias as exact rationals, then the output kind. `meta` is ignored, as CERT-FORMAT 3 says. Any difference is
a REJECT. Each ball query of gate k must have:
- x a vertex b;
- eps = r;
- clip false;
- **label = gate k's own exact value at b**, by B's forward. This is the candidate's value there, because the
  candidate is read from those values.

## The input B reads: `circ-b/1`

```
{"format": "circ-b/1", "id": "<seed or name>", "arm": "XOR-2" | "PAR-L" | "CHAIN-L", "r": "<the cell's radius>",
 "fit": "ok" | "error" | "nonfinite",                       (optional, default ok)
 "export_text": "<the export E, exactly as hashed>"  or  "export_path": "<file, relative to this input>",
 "balls": [{"query": {...}, "cert": {...}}, ...],           robustness queries, any ladder radius and 1/2
 "gates": [{"gate": k, "export_text" | "export_path": ..., "balls": [{"query", "cert"}, ...]}, ...],
 "claimed": {"class": "<A's class>"},                        (optional; compared, never used)
 "meta": ...}                                                (optional, ignored)
```

**Structure.** The export must be a circuit of its arm, or the input is REJECTED:
- n = L inputs and L units (2 for XOR-2);
- every unit is G;
- the output kind is circuit;
- for CHAIN-L, the mask holds: gate 1 reads only y₁, and gate k reads only y_k and h_{k−1}.

## Standing per radius (`circuit_b.js`)

Per radius, over its balls, after B's frozen `checkCase` and B's statement checks (vertex, eps = r, unclipped,
label = the parity target, one certificate per vertex):

1. **REFUSED (control)** if B rejected any certificate, a ball has no certificate, or A refused a ball with kind
   control.
2. **REFUTED** if B accepted a witness. Once a radius is REFUTED, every larger radius is REFUTED by nesting:
   - B re-checks that witness inside each larger ball;
   - a CERTIFIED supplied at a larger radius is then a control failure.
3. **CERTIFIED** if B accepted all 2^n certificates.
4. **REFUSED (resources)** otherwise (A hit its cap and no ball is refuted).

**Fits with no circuit.** A fit that raised an error is REFUSED (resources) at every radius. A non-finite fit is
**NO CIRCUIT**: a result, counted as not robust.

**Check 2.**
- PASS iff REFUTED at r = 1/2, by certificate or by nesting.
- FAIL if CERTIFIED at 1/2.
- NOT SHOWN otherwise.

B also reports its own point `y = (1/2, 0, …, 0)` with B's acceptance. That point is in the closed balls of 0 and of
e₁, whose targets differ. It is information only.

Exit codes:
- 0: no control failure, and check 2 PASS;
- 1: a control failure, or check 2 not PASS;
- 2: otherwise, when some standing is REFUSED (resources).

## Classes (`match_b.js`)

Only a circuit CERTIFIED at r gets a class. Any other circuit is NOT DECIDED with its standing given; REFUSED
(control) gives result REJECT. The vertex functions of every gate are always reported. Each is a truth table over the
vertices, in the order of the binary number b₁…b_n, with its GF(2)-affine form when it has one. Inputs and gates are
1-based.

**XOR-2:**
1. **MATCH E1** when gate 1's vertex function is `b_i` or `1 − b_i`, and B accepts A's gate-1 CERTIFIED certificate
   on all four balls. Detail: i and the sign.
2. Otherwise, **one-gate** (XOR-2 only) when either:
   - the output unit lists no weight on h₁ (structural); or
   - gate 1 is constant at the vertices and B accepts its CERTIFIED certificates on all four balls (behavioural).

   At `r ≥ 1/4` this would contradict PREREG-5 E2, so B gives REJECT (control) instead.
3. Otherwise, **robust, other structure**. This covers two cases:
   - gate 1 is not a restoration (or a constant) at the vertices, which B's own forward decides with no certificate;
   - B accepted A's witness against the candidate.

**PAR-L and CHAIN-L:**
- **MATCH chain** when:
  - every gate's vertex function is `s_k ⊕ parity(b_{S_k})` with `|S_k| = k` and `S_{k−1} ⊂ S_k`. This defines π
    by `π(k) = S_k \ S_{k−1}` and the signs `s_k`;
  - and B accepts A's CERTIFIED certificates for gates 1 .. L−1 on every ball.

  Gate L is the output: its query is the robustness query, already CERTIFIED. A's own gate-L query, if given, is
  checked too.
- **robust, other structure** when the vertex functions are not such a chain, or B accepted a witness against any
  gate 1 .. L−1.

**NOT DECIDED** when a needed certificate is missing or A refused it, and no witness settles the class.

**REJECT** (class NOT DECIDED) when any of these holds:
- B rejected any certificate supplied, including ones the class does not need;
- a query's statement differs from B's (label, radius, clip, centre);
- A's query network differs from B's;
- the export is outside its arm's structure.

A's claimed class is compared after normalising case and punctuation, and reported as `agree`. B's class never
depends on it.

Exit codes: 0 when every input got a class; 1 on any REJECT; 2 otherwise.

## The count (`count_b.js`)

Input: B's own standings (circuit_b.js lines), one per seed. R is the number of seeds CERTIFIED at 3/8.

- **S+** holds iff `R ≥ 50`, with a REFUSED (resources) seed counted as not robust.
- **S−** holds iff `R + refused ≤ 10`, with a REFUSED (resources) seed counted as robust.
- A statement that holds is **CERTIFIED**. One that does not is **REFUTED**, with `depends_on_refusals: true` when
  counting the refusals the other way would make it hold.
- **REFUSED (control)** for both statements when any seed is REFUSED (control), or any seed's check 2 is not PASS
  (FAIL or NOT SHOWN).
- **REFUSED (data)** for both when there are not exactly 100 seeds, or a seed id repeats.
- **The reading** is S+, S−, neither, or REFUSED (kind).

The **Clopper–Pearson 95% interval** of R/N is exact and computed by bisection on the exact binomial sums:
- p ranges over the dyadic grid `a / 2^48`;
- each sum `Σ C(N,k) a^k (2^48 − a)^(N−k)` is an integer, compared with `2^(48N) / 40`;
- each end is returned as a bracket `[a/2^48, (a+1)/2^48]` that contains it, and as 6 decimals rounded outward.

When refusals exist, the interval of `R + refused` is given too.

Exit codes: 0 when both statements got CERTIFIED or REFUTED; 1 when REFUSED.

## Readings I took where the specification leaves a choice

1. **The gate-k network** is the truncation to units 1..k with a circuit output, compared semantically (above).
2. **The label of a gate query** at vertex b is gate k's exact value at b.
3. **Gate L of a chain** is covered by the robustness certificates. A separate gate-L query is not required.
4. **The one-gate class** ("may simply ignore gate 1"):
   - B reads it as the output not depending on gate 1 on the balls: no listed weight on h₁, or gate 1 certified
     constant;
   - MATCH E1 is tested first, because PREREG-CIRC defines the match by gate 1 alone;
   - the class applies to XOR-2 only.

   **So the planted AND pair is "one-gate" in B,** because its output reads no gate (`0·h` is not listed). It is NOT
   MATCH, as check 3 requires. A may label it "robust, other structure". If so, the class names will differ while
   both say NOT MATCH.
5. **A circuit not CERTIFIED at r** gets no class: NOT DECIDED with its standing.
6. **The order of standings** is: B's REJECT, or a missing ball, gives control; then REFUTED; then CERTIFIED; then
   A's refusal by its kind. A REJECT outranks a refutation found on another ball.
7. **After a REFUSED radius, the ladder continues.** Missing certificates at a radius are REFUSED (control) unless a
   smaller radius is REFUTED. PREREG-CIRC stops the ladder only at REFUTED.
8. **Check 2.** PREREG-CIRC names only "a CERTIFIED at 1/2 makes the whole run REFUSED (control)". It also says
   every circuit "must be REFUTED" at 1/2. B reads that requirement literally: NOT SHOWN also makes S+ and S−
   REFUSED (control).
9. **A fit that raised an error** is a seed REFUSED (resources), counted against each statement. "An error is REFUSED
   (resources)" is in section Training, and the count-against rule is in section Primary. The other reading is that
   any primary fit error makes S+ and S− REFUSED (resources), as the Verdicts list could be read. Under it, the
   counts B prints are the same; only the verdict word would change.
10. **A non-finite fit** is NO CIRCUIT and counts as not robust for both statements. Section Training says such fits
    "are results".
11. **A statement that does not hold is REFUTED.** PREREG-CIRC says each statement gets its own verdict. B adds the
    `depends_on_refusals` flag rather than invent a third outcome.
12. **Strictness.** Any REJECT in a supplied certificate, needed or not, makes the match REJECT. Unknown keys in a
    `circ-b/1` input are REJECTed.
13. **Radii in the input that are neither on the ladder nor 1/2** are reported as warnings and not used.
14. **Indices.** Gates, inputs and π are 1-based in B's output. The units in exports stay 0-based, as in CERT-FORMAT.

## Controls (`circ-controls.js`, run by `run-circ.sh`): 81 controls, 0 failures

**Check 3.** The circuits are built from PREREG-CIRC's own words, and each classifies as PREREG-CIRC says:

| circuit | arm, r | B's standing | B's class |
|---|---|---|---|
| E1: `G(y₁ − 1/2)`, `G(h + y₂ − 1/2)` | XOR-2, 3/8 | CERTIFIED on the whole ladder, REFUTED at 1/2 | MATCH E1, i = 1, + |
| E1′: `G(−y₂ + 1/2)`, `G(−h + y₁ + 1/2)` | XOR-2, 3/8 | the same | MATCH E1, i = 2, − |
| the planted AND pair | XOR-2, 1/8 | CERTIFIED at 1/8, REFUTED from 1/4 (nested above) | one-gate (NOT MATCH; gate 1 = AND, table 0001) |
| the E4 chain under π = (3,1,4,2) | PAR-4, 3/8 | CERTIFIED on the whole ladder, REFUTED at 1/2 | MATCH chain, π = (3,1,4,2) |
| the planted 3-gate parity | PAR-3, 1/8 | CERTIFIED at 1/8, REFUTED from 1/4 | robust, other structure (gate 1 = parity{1,2}) |

Check 2 is PASS for all five, and B's own midpoint point is accepted for each.

**B's own matcher controls:**
- The E4 chain as CHAIN-4 is MATCH (identity).
- A CHAIN-3 with a negated middle gate is MATCH with signs (+, −, +).
- A chain missing gate-2 certificates is NOT DECIDED.
- Gate 1 `G(4y₁ − 3)`, which restores y₁ at the vertices only, gives robust, other structure, on the witness
  `(17/16, −1/8)` at vertex (1,0) (`t = 5/4 > 1`, so gate 1 is 0 there).
- A constant gate 1 `G(y₁ + 3)` is one-gate, and NOT DECIDED without its certificates.
- E1 without gate-1 certificates is NOT DECIDED.
- E1 in the 1/8 cell is MATCH E1, not one-gate.
- Each of these gives REJECT, each for the stated reason:
  - A's gate-1 network is the whole circuit;
  - A's gate-1 network has another bias;
  - a gate-1 root bound is moved by 2⁻³⁰;
  - a gate-1 query carries the wrong label, with a true witness;
  - a CHAIN-3 export breaks the mask.
- A refused gate-1 certificate gives NOT DECIDED.
- A's claimed class is reported both when it differs and when it agrees.
- E1 REFUSED (resources) at 3/8, and the AND pair at 3/8 (REFUTED), get no class.

**circuit_b:**
- A tampered certificate makes its radius REFUSED (control); the other radii keep CERTIFIED.
- A refused ball gives REFUSED (resources).
- Each of these gives REFUSED (control):
  - a wrong-label query with a true witness (not REFUTED);
  - a missing ball;
  - an off-vertex centre;
  - a clipped ball.
- Every 1/2 ball refused makes check 2 NOT SHOWN.
- A planted CERTIFIED at 1/2 is rejected, so 1/2 is REFUSED (control) and check 2 is NOT SHOWN.
- The AND pair without 1/2 certificates is REFUTED at 1/2 by nesting.
- Check 4's form: E1 with gate 1's bias moved to −7/8 is REFUTED at 3/8, both by nesting from 1/8 (witness
  (7/8, −1/8)) and directly at 3/8 (witness (5/8, −3/8)).
- A fit error and a non-finite fit give the standings above.

**Check 6** (rule edges). The synthetic results:
- R = 50 gives S+ and 49 does not;
- R = 10 gives S− and 11 does not;
- one REFUSED (resources) moves R = 50 out of S+, and R = 10 out of S−;
- a REFUSED that does not cross an edge moves nothing;
- one REFUSED (control) seed gives REFUSED (control);
- a check-2 FAIL gives REFUSED (control);
- 99 seeds, or a repeated id, give REFUSED (data).

The same edges, plus a seed holding a certificate B rejects, were also run **end to end**: circuit_b on hand-built
certificates (E1 copies robust, AND-pair copies REFUTED at 3/8, an E1 with a refused ball), then count_b.

**Clopper–Pearson:**
- all 202 ends for N = 100 lie within 1e-9 of a float bisection;
- the symmetry holds for every R;
- the closed form at R = 0 is met;
- 50/100 is 0.398321 to 0.601679, and 10/100 is 0.049004 to 0.176223.

The command lines were also run on the written inputs, with the required exits: circuit_b 0, 1, 2; match_b 0, 1, 2;
count_b 0, 0, 1.

## Files

| file | what |
|---|---|
| `circ_b.js` | shared orchestration: ladder, arms, vertices, parity, structure, gate-k network, semantic comparison, ball-set check, standing rule, `circ-b/1` reader |
| `circuit_b.js` | standing per radius, nesting, check 2, B's midpoint; command line |
| `match_b.js` | vertex functions, candidates, gate checks, classes; command line |
| `count_b.js` | R, S+ and S−, exact Clopper–Pearson; command line |
| `circ-controls.js` | the maker and every control above |
| `run-circ.sh` | the frozen check, the controls and the command lines; exit 0 iff every step exits as required |
| `out-circ/` | the hand-built inputs (`inputs/`), `controls.jsonl`, `match-controls.jsonl`, `e2e-*.standings.jsonl`, `cli-*`, each step's stdout |
| `logs/run-circ.log` | the run, with every sha256, each time from date -u, $HOME written as ~ |
| `adapt_a.js` | the adapter from A's output files to `circ-b/1` (orchestration; decides nothing) |
| `run_a_check3.js` | B on A's check-3 items, bundles and pseudo cells, through the adapter; the report |
| `run-a.sh`, `logs/run-a.log`, `out-a/` | that run, its log and its outputs |
| `run_primary.js`, `compare_primary.js`, `run-primary.sh`, `logs/run-primary.log`, `out-primary/` | B on the primary cell; the comparison with A after B's count |
| `run_cells_b.js`, `compare_cells.js`, `run-cells.sh`, `logs/run-cells.log`, `out-cells/` | B on all 14 cells; the comparison with A after B's counts; run-wide check 2 |
| `out-circ-attempt-1/`, `out-a-attempt-1/`, `logs/run-*-attempt-1.log`, `SHA256SUMS-CIRC-attempt-1` | attempt 1, before amendment 1 (D8) |
| `SHA256SUMS-CIRC` | sha256 of every file above |

Run: `bash run-circ.sh` (about 4 seconds on the Mac).

## Addendum: B on side A's own check-3 outputs, through the adapter

Written 2026-12-11T05:05:20Z (date -u read in the command that wrote this line). Run: `bash run-a.sh`. Its log is
`logs/run-a.log` and its outputs are in `out-a/`. **B's decision files were not changed**: `circ_b.js`, `circuit_b.js`,
`match_b.js`, `count_b.js` and the frozen checker. `run-a.sh` checks their sha256 against the values reported before
this run.

**What was not checked.**
- A's one-gate sections (`onegate-v=V`) are outside `circ-b/1`. The adapter puts them under `meta.a_unmapped`, which
  B's class does not read. Their certificates were checked by the frozen `checkCase` for information only.
- The pseudo cells `pipeline-dev-*` hold hand-built runs, not trained ones. Their seeds reuse the fit_ids of hand
  items, so the runner names each seed by its folder.
- Check 7 (data) is not B's task. A's REFUSED (data) seed (its export's sha256 differs from frozen.json's) reaches B
  as a fit with no certificates.

**What I read for this.** code/circ/TRUNCATION.md, and the files of code/circ/controls-a/ as data: the JSON and JSONL
outputs, `runs.log`, and the names of `make_dev_cell.py` and `controls.log` (neither was opened). SIDE-A.md,
CALIB-MATCH.md and the .py and .sh files of code/circ/ were not opened.

**The adapter** (`adapt_a.js`, shared orchestration, D4) decides nothing. It maps as follows:

| A's file | B's `circ-b/1` field |
|---|---|
| the robustness bundle | `balls` |
| `trunc-k=K` match items | `gates`, gate K + 1 |
| other match items (A's one-gate sections) | `meta.a_unmapped`, ignored by B |
| `match.json` class and class_a | `claimed` |
| the `cell` field "ARM/r=R" | `arm` and `r`; a match folder's radius overrides `r` |
| fit status error / nonfinite | the same values; anything else maps to `ok` |

Export texts are copied as the bundles carry them, and all 26 equal A's run/export.json byte for byte. A red control
changes one byte of an adapted export: every radius then becomes REFUSED (control).

**Results.** The table is for attempt 2. Attempt 1 gives the same B results on all 14 rows.

| item | arm, r | B standings (1/8, 1/4, 3/8, 7/16, 15/32, 1/2) | B class | A class | agree |
|---|---|---|---|---|---|
| item1-E1, match at every ladder radius | XOR-2 | C C C C C R | MATCH E1 (i = 1, +) at all five radii | MATCH | yes |
| item2-E1′ | XOR-2, 3/8 | C C C C C R | MATCH E1 (i = 2, −) | MATCH | yes |
| item3-AND-pair | XOR-2, 1/8 | C R R R R R | one-gate (no weight on h₁) | ONE-GATE (section v = 0) | yes |
| item4-E4-perm-L4 | PAR-4, 3/8 | C C C C C R | MATCH chain π = (3,1,4,2), + + + + | MATCH | yes |
| item4b-E4-perm-neg | CHAIN-4, 3/8 | input REJECTED: outside the CHAIN mask | NOT DECIDED [REJECT] | MATCH | **no** |
| item4b, read as PAR-4 (supplementary) | PAR-4, 3/8 | C C C C C R | MATCH chain π = (3,1,4,2), − + + + | MATCH | yes |
| item5-planted-3gate | PAR-3, 1/8 | C R R R R R | robust, other structure | OTHER | yes |
| item6-restores-at-vertices | XOR-2, 1/8 | C R R R R R | NOT DECIDED (gate 1 MISSING) | ONE-GATE (section v = 0) | **no** |
| item7-xor-copy | XOR-2, 1/8 | C R R R R R | robust, other structure | OTHER | yes |
| item8-rstar-open (one unit) | XOR-2, 1/8 | input REJECTED: 1 unit, XOR-2 has 2 gates | NOT DECIDED [REJECT] | (none) | **no** (standings) |

In the standings, C is CERTIFIED and R is REFUTED. Check 2 is PASS in B wherever B read the input.

**Other A bundles, by the frozen checker:**
- red-tampered-match: 1 REJECT (root bound [−7/8, 7/8] against B's [−7/8, −1/8]) and 3 ACCEPT;
- check4-dev-1: 4 ACCEPT;
- A's one-gate section certificates: all ACCEPT. That is 4 + 4 CERTIFIED on items 3 and 6, and on item 7 one
  CERTIFIED and two REFUTED.

**The pseudo cells** (pipeline-dev-1 and -2, trained-run layout, 5 fits each):
- B R = 2 = A R; B M = 2 = A M;
- B's interval is 0.052744 to 0.853368, A's is 0.0527 to 0.8534;
- both readings are REFUSED (control);
- fit s5 is REFUSED (control) in B ("no certificate supplied") and REFUSED (data) in A.

**The disagreements and their causes.**
1. **item6: a bug in B's frozen decision files, exposed by A's data.** TRUNCATION.md 3 says A stops a gate's
   queries at the first REFUTED ball. A's gate-1 bundle therefore holds 3 of 4 balls, and ball (1,0) is REFUTED with
   the witness (9/8, −1/8), which B accepts. `circ_b.standingOf` checks for a missing ball before it looks for an
   accepted witness, and `match_b.checkGates` maps that "no certificate" REFUSED (control) to MISSING. So B says NOT
   DECIDED, where its own reading would say: candidate refuted, the output lists no weight on h₁, so one-gate. That
   is A's class.
   - The same ordering would hit every trained circuit whose candidate A refutes before the last ball, for XOR-2 and
     for the chains. B would report NOT DECIDED in place of a class.
   - B's robustness standings are not affected today, because A queries every ball of a radius.
   - **Not fixed, as instructed.** The fix would be to let an accepted witness decide before a missing ball, for
     gate queries at least. It needs the operator's word and an amendment.
2. **item4b: a reading difference.** A labels it CHAIN-4, but gate 1 reads y₃, outside the mask in PREREG-CIRC's
   table (gate 1 reads y₁; gate k reads y_k and h_{k−1}), so B refuses the input. Read as PAR-4, B agrees with A:
   MATCH, π = (3,1,4,2), signs − + + +.
3. **item8: a reading difference.** A one-unit export is not an XOR-2 circuit under B's structure check (XOR-2 has
   2 gates). A uses it only for r\* and gives it no class.
4. **pseudo-cell fit s5: a difference in the refusal's kind.** A refuses for data (a check-7 fact) and B, seeing no
   certificates, refuses for control. Both count against the statements and both readings are REFUSED (control).

**A's ONE-GATE items under B's reading:**
- item3 is one-gate in B (structural). It agrees with A.
- item6 is NOT DECIDED in B, because of bug 1. Without the bug, B's reading gives one-gate (structural, since the
  output lists no weight on h₁), which agrees.

No ONE-GATE item of A's depends on gate 1 being certified constant, so the two readings were not separated by these
items.

## Amendment 1: a refuted gate ball decides, even when the gate's later balls are absent

Written 2026-12-11T05:07:37Z (date -u read in the command that wrote this line), on the coordinator's instruction. The amendment
text in PREREG-CIRC is the operator's to write.

**What had been seen.**
- Attempt 1 of these files, with the bug, is committed in 7dd05633.
- A's check-3 outputs (code/circ/controls-a/) and B's run on them, above.
- The 100 primary fits had been **trained**. No trained circuit had been queried by A or B.

**The bug.** `match_b.checkGates` took a gate's status from `circ_b.standingOf`, which puts a missing ball before an
accepted witness. A stops a gate's queries at the first refuted ball (TRUNCATION.md 3), so a refuted candidate came
out MISSING, and the class NOT DECIDED.

**The change, in `match_b.js` only.** For gate queries only, a ball whose REFUTED certificate B accepts makes the gate
NOT CONST ("not that function on the whole ball"), even when other balls of that gate are absent.
- Every supplied certificate is still checked first, and any REJECT still makes the match REJECT.
- Missing balls with no accepted witness still give MISSING, which is NOT DECIDED.

**Unchanged, byte for byte.** `circ_b.js` (so `standingOf`, the robustness rule), `circuit_b.js` (standings and check
2), `count_b.js`, and the 13 frozen files.

**Attempts kept (D8).** Attempt 1's outputs are now `out-circ-attempt-1/`, `out-a-attempt-1/`,
`logs/run-circ-attempt-1.log`, `logs/run-a-attempt-1.log` and `SHA256SUMS-CIRC-attempt-1`. That last file lists
attempt 1's outputs under their old paths. `out-circ/`, `out-a/`, `logs/run-circ.log` and `logs/run-a.log` are
attempt 2.

**Results of attempt 2.**
- `run-circ.sh` exits 0, with 88 controls and 0 failures. These are the 81 controls of attempt 1, each with the
  same result, and 7 new ones:
  - a gate bundle with its first ball refuted (gate 1 `G(−4y₁ + 1)` at r = 1/8, witness at (0,0)) and the rest
    absent gives "robust, other structure", with gate 1 NOT CONST;
  - the same bundle with its witness moved outside the ball by 2⁻³⁰ gives REJECT;
  - A's item-6 shape (3 balls, the last refuted, one absent) gives robust, other structure;
  - E1 with 3 CERTIFIED balls, one absent and no witness, gives MISSING and NOT DECIDED.
- Byte-identical to attempt 1: every circuit_b output (`cli-c3.standings.jsonl`, `cli-circuit-tampered.stdout`,
  `cli-circuit-refused.stdout`), every count_b output (`cli-count-*.stdout`), every `e2e-*.standings.jsonl` and
  `cli-c3.match.jsonl`.
- `run-a.sh` exits 0, after its match_b pin was updated to the amended sha256. On all 28 rows, B's standings and check
  2 equal attempt 1's, and the pseudo-cell results are identical. The only class change: **item6 goes from NOT
  DECIDED to one-gate, in both A attempts, and now agrees with A's ONE-GATE.**
- The disagreements left are item4b (CHAIN-4 label outside the CHAIN mask) and item8 (one unit), twice each. Both are
  readings, not bugs.

## The primary cell: XOR-2 at r = 3/8 (side A attempt 2), by B

Written 2026-12-11T05:16:02Z (date -u read in the command that wrote this line). Run: `bash run-primary.sh`. Its log is
`logs/run-primary.log` and its outputs are in `out-primary/`. B's decision files are those pinned in the script
(`match_b.js` after amendment 1), and the 13 frozen files equal FROZEN.json.

**Order.** `run_primary.js` writes B's standings, classes and `count-b.json` (sha256 647d76e3…ad4a) first. Only after
that does `compare_primary.js` open A's `count-a.json`. The log records both sha256 values in that order.

**What was not checked.**
- Training, the data files (`data/*.f32`), fidelity and check 7 are not B's. B reads only:
  - each fit's export and fit.json;
  - A's robustness and match bundles, through the adapter.
- **At 3/8 every REFUTED is by nesting.** A's ladder stopped at the first refuted radius (1/4 for 99 fits, 1/8 for
  1), so there is no certificate at 3/8. B re-checked each smaller radius's accepted witness inside the 3/8 ball.
- **B's count_b has no run-level "every control fired" gate.** That gate (PREREG-CIRC: a control that does not fire
  makes S+ and S− REFUSED (control)) belongs to the record.

**B's results:**
- 100 fits, all exports byte-identical to the adapted bundles; 1,196 robustness certificates checked, all accepted.
- Standings:

| radius | B's standings |
|---|---|
| 1/8 | 99 CERTIFIED, 1 REFUTED (fit s1700148956, witness (23596035/26805112, −1/8) at vertex (1,0)) |
| 1/4 | 100 REFUTED |
| 3/8 | 100 REFUTED |
| 7/16 | 100 REFUTED |
| 15/32 | 100 REFUTED |
| 1/2 | 100 REFUTED, by certificate |

- Check 2: PASS for 100 of 100, and B's own midpoint point is accepted for all 100.
- **R = 0 of 100**: S+ REFUTED (0 < 50); S− CERTIFIED (0 + 0 refused ≤ 10); reading S−.
- Clopper–Pearson 95%: 0 to 0.036217, outward. The upper end lies in [10194092718838/2^48, 10194092718839/2^48].
- Match: none is CERTIFIED at 3/8, so all 100 are NOT DECIDED and no gate certificate was needed.

**Compared with A's count-a.json and per-fit files: 0 disagreements** in:
- R: 0 / 0;
- each of the 600 per-radius standings;
- check 2: 100 / 100, with none failed or not shown in A;
- the classes: 100 not decided in both;
- M: 0 / 0;
- the interval. A gives 0.0000 to 0.0363, and its upper enclosure is the same dyadic bracket as B's.

**The one difference is the verdict word, not the count.** A's count-a.json gives "REFUSED (control)" as side A's
verdict for S+ and S−. Its reason: "controls not shown fired" for checks 1 to 8, because no controls file was passed
to A's count. By count alone, A has S+ not holding and S− holding, which is B's result. B's S+ REFUTED / S− CERTIFIED
is the count's verdict. The final verdict needs the record's gate: both readers agree, and every control fired.

## All 14 cells, by B (the highest side-A attempt of each)

Written 2026-12-11T07:08:22Z (date -u read in the command that wrote this line). Run: `bash run-cells.sh`. Its log is
`logs/run-cells.log` and its outputs are in `out-cells/` (per cell: standings-b, match-b, onegate-b, inputs.sha256,
count-b; then compare-cells, disagreements, onegate-side-by-side, runwide-check2-b). Decision files are as pinned
(`match_b.js` after amendment 1), and the frozen files equal FROZEN.json.

**Order.** `run_cells_b.js` writes every cell's `count-b.json`, and the log hashes them, before `compare_cells.js`
opens any `count-a.json`.

**Not kept.** The adapted inputs went to a scratch folder and were deleted fit by fit. Their sha256 are kept per cell
in `inputs.sha256`, and `adapt_a.js` re-derives them from A's files, listed in `out-cells/a-inputs.sha256`.

**Not checked.** Training, data, fidelity and r\*. The one-gate reading difference is reported, not resolved.

| cell | R (B / A) | M (B / A) | B classes | A classes | check 2 PASS (B / A) | CI, B (outward 6) / A |
|---|---|---|---|---|---|---|
| XOR-2 r 1/8 | 87 / 87 | 14 / 14 | MATCH E1 14, other 60, NOT DECIDED 26 | MATCH 14, OTHER 47, ONE-GATE 26, not decided 13 | 100 / 100 | 0.787959–0.928927 / 0.7879–0.9290 |
| XOR-2 r 1/4 | 3 / 3 | 3 / 3 | MATCH E1 3, NOT DECIDED 97 | MATCH 3, not decided 97 | 100 / 100 | 0.006229–0.085177 / 0.0062–0.0852 |
| XOR-2 r 3/8 (attempt 2) | 0 / 0 | 0 / 0 | NOT DECIDED 100 | not decided 100 | 100 / 100 | 0–0.036217 / 0–0.0363 |
| XOR-2 r 7/16 | 0 / 0 | 0 / 0 | NOT DECIDED 100 | not decided 100 | 100 / 100 | 0–0.036217 / 0–0.0363 |
| PAR-3, 4, 5, 6, 8 at 3/8 | 0 / 0 each | 0 / 0 | NOT DECIDED 100 | not decided 100 | 100 / 100 | 0–0.036217 / 0–0.0363 |
| CHAIN-3, 4, 5, 6, 8 at 3/8 | 0 / 0 each | 0 / 0 | NOT DECIDED 100 | not decided 100 | 100 / 100 | 0–0.036217 / 0–0.0363 |

**Reading the table.**
- B's NOT DECIDED counts include every circuit that is not CERTIFIED at the cell's radius (no class is given).
- In XOR-2 at 1/8, 13 of the 26 NOT DECIDED are CERTIFIED circuits: the one-gate reading difference below.
- In every cell, A's interval enclosures overlap B's brackets.
- B's count readings: S+ for XOR-2 at 1/8 (R = 87); S− for every other cell. These are the count's verdicts, before
  the record's "every control fired" gate.

**Agreement.** Across the 14 cells:
- B's standings per radius equal A's for all 8,400 (fit, radius) pairs;
- check 2 agrees for all 1,400 circuits;
- R and M agree in every cell.

**The 26 disagreements are all the known one-gate reading, all in XOR-2 at 1/8.** They are listed per fit in
`out-cells/onegate-side-by-side.jsonl`. A calls each ONE-GATE, from its one-gate section (unit 1 with h₁ held at v)
CERTIFIED on all four balls. B checked all 107 of those section certificates with the frozen checker and accepted
every one. B's own reading gives:
- **13 NOT DECIDED.** Gate 1 is constant 0 at the vertices. B needs gate-1 truncation certificates with the constant
  label, and A writes none for a non-restoration gate 1, so B reports MISSING.
- **13 robust, other structure.** Gate 1 varies at the vertices (tables 0001, 1110, 0111), or is a restoration
  refuted on a ball (tables 1100, 0101, 0011). The output lists a nonzero weight on h₁, so neither of B's one-gate
  criteria holds.

No other disagreement.

**Run-wide check 2 from B's side.** All 1,400 circuits of the 14 cells are REFUTED at 1/2 under B. Each rests on A's
certificate at 1/2, accepted by B, and check 2 is PASS for all 1,400. No circuit is CERTIFIED, REFUSED or missing at
1/2.
