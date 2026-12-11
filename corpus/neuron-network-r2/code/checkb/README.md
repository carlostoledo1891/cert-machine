# Checker B: network round 2 (DEV-PROTOCOL-R2 section 4.4, rule D3)

Written 2026-12-11 by a Claude agent (model opus), an AI model, in Node.js v24.14.1 with BigInt rationals and no
library. It was written apart from verifier A: none of A's code, README or self-check was opened. The last run is
in `logs/run.log` (2026-12-11T04:00:46Z to 04:01:23Z, date -u), and `bash run.sh` reproduces it.

## What was not checked (gaps first, D11)

- **The soundness of the rules themselves.** B implements CERT-FORMAT's rules as written: the interval rules, the case
  and piece tables, the split rows, the RELU triangle, the HAT relaxation rows and the Motzkin, Farkas and dual tests.
  I checked each rule's soundness by hand while writing B, and no kernel or second reader checked that reasoning. If a
  rule in CERT-FORMAT is unsound, B is unsound in the same way.
- **K1 to K9 exercise only one-node trees.** Every CERTIFIED certificate in K1 to K9 is a single covered root. Branches,
  Motzkin leaves and Farkas leaves appear only in K10 (116 WV branches, 78 Motzkin leaves, 55 RV branches, 55 Farkas
  leaves) and in the 7-node trees of RC4 and RC6. Protocol section 5 says K7 "needs a branch", but A's 28 CERTIFIED K7
  certificates have none. By hand at vertex (0,0) the triangle relaxation alone gives logit ≤ 2ε − 1/2 < 0, so no
  branch is needed. This is an observation about the protocol's table, not a disagreement between A and B.
- **No REFUSED certificate is in the data.** The NO-CLAIM path is tested only by `handtest.js` (3 hand cases).
- **Clipped balls** appear only in K10 (500 of the 1,000 queries).
- **The image forward** (`forward-images.js`) has not been run on any real data. It was tested only on synthetic data:
  100 seeded images through seeded 784 → 16 → 16 → 10 networks with dyadic weights (RELU, HAT, G, S), with the fast
  path equal to the plain forward on every image, plus a 5-image synthetic IDX file run end to end once in a scratch folder (not kept). Its agreement with A on
  the 10,000 test images is still owed.
- **The red-for-B tampering came from A's side.** B did not choose those controls. `selftest.js` adds B's own mutation
  controls (below), and `handtest.js` adds hand cases built from CERT-FORMAT section 12.
- **Duplicate JSON keys** are not detected. Node's JSON.parse keeps the last one.
- **`stats`** is not checked (CERT-FORMAT 6: descriptive only).
- **Independence is of code and process, not of model.** A and B were both written by Claude agents (model opus), so
  they may share blind spots.

## What I read

- `corpus/neuron-network-r2/DEV-PROTOCOL-R2.md`: sections 2 and 4, plus sections 5 and 10 for the controls.
- `corpus/neuron-allen/PREREG-2.md` and `corpus/neuron-allen/PREREG-5.md`.
- `corpus/neuron-network-r2/code/rv/CERT-FORMAT.md`, including its dated note.
- The repository's CLAUDE.md and the session memory index, which were in my context.
- As data only, from `code/rv/calib/out/attempt-4/`: `K1..K10.cases.jsonl`, `K1..K10.certs.jsonl`, `expect.jsonl`, and
  `red-for-B/` (its MANIFEST.json and RC4, 6, 7, 8, 9 bundles). The manifest has a column `a_selfcheck_info_only` with
  A's self-check outcome. I saw it, and B's code and comparison do not read it.
- Seen by name only, never opened: the directory listing of `attempt-4/`, which names A's logs (calib.log, k10.log,
  red_a.log, static.log, summary.json and others).

## Results (run of 2026-12-11T04:00Z)

| bundle | cases | B ACCEPT | B REJECT | A's verdicts | A's verdict = expect.jsonl |
|---|---|---|---|---|---|
| K1 | 28 | 28 | 0 | 28 CERTIFIED | 28/28 |
| K2 | 4 | 4 | 0 | 1 CERTIFIED, 3 REFUTED | 4/4 |
| K3 | 8 | 8 | 0 | 5 CERTIFIED, 3 REFUTED | 8/8 |
| K4 | 3,560 | 3,560 | 0 | 3,557 CERTIFIED, 3 REFUTED | 3,560/3,560 |
| K5 | 1,932 | 1,932 | 0 | 1,932 CERTIFIED | 1,932/1,932 |
| K6 | 10 | 10 | 0 | 7 CERTIFIED, 3 REFUTED | 10/10 |
| K7 | 40 | 40 | 0 | 28 CERTIFIED, 12 REFUTED | 40/40 |
| K8 | 10 | 10 | 0 | 7 CERTIFIED, 3 REFUTED | 10/10 |
| K9 | 10 | 10 | 0 | 7 CERTIFIED, 3 REFUTED | 10/10 |
| K10 | 1,000 | 1,000 | 0 | 447 CERTIFIED, 553 REFUTED | (no known answer: agreement only) |

Disagreements: **0**. expect.jsonl names 6 witnesses (K3 ×3, K6, K7 ×2). B checked each named witness itself (inside
the box, wrong by B's forward), and A's witness is the same point in all 6.

**Red controls (section 10).** Each tampered certificate is REJECTED and each untampered original is ACCEPTED:

| control | case | B | B's reason |
|---|---|---|---|
| RC4 | WV clean / tampered | ACCEPT / REJECT | root_bounds[0] = [−268435455/1073741824, 1/4] differs from B's [−1/4, 1/4] |
| RC4 | RV clean / tampered | ACCEPT / REJECT | root_bounds[0] = [1/4, 805306367/1073741824] differs from B's [1/4, 3/4] |
| RC6 | clean / tampered | ACCEPT / REJECT | node 3 Motzkin: M = −1/4, R = 0, so the region is not proved empty |
| RC7 | RELU clean / tampered | ACCEPT / REJECT | node 0 dual: not feasible on t, h (variable 1 has 2⁻³⁰) |
| RC7 | HAT clean / tampered | ACCEPT / REJECT | node 0 dual: not feasible on t, h (variable 4 has 2⁻³⁰) |
| RC8 | clean / tampered | ACCEPT / REJECT | witness coordinate 1 = −1/4 − 2⁻⁴⁰, outside [−1/4, 1/4] |
| RC9 | clean / stale-hash / stale-rehashed | ACCEPT / REJECT / REJECT | the hash differs; then, rehashed, root_bounds[1] differs ([1/4, 3/4] against B's [11/32, 29/32]) |

**B's own controls** (`selftest.js`, `handtest.js`). Every mutation below makes a false or malformed certificate, and
B rejected all 43,466 of them: label flips of CERTIFIED certificates (1,080), every root-bound end moved by ±2⁻³⁰
(29,988), every RV dual (2,378) and Farkas (374) multiplier moved by 2⁻³⁰, Motzkin multipliers negated (159) or dropped
(78), a child's case changed (171), a covered leaf claimed empty (1,220), a non-canonical number (1,080), witnesses
moved outside the box (1,482) or replaced by a correctly classified point (476), verifier swapped (1,660), query copy
changed (1,660), export bytes changed (1,660). Mutations cover every case of K1–K3 and K6–K10 and every 10th case of K4
and K5. B's exact forward probed all 6,019 accepted CERTIFIED certificates at the centre, every box corner and 64 seeded
points each (1,466,957 points), and none was misclassified. The 38 hand checks also pass. They cover the activation
edges (G(0) = 0, G(1) = 1, HAT(1/4) = 1/2, …), canonical-number rejections, CERT-FORMAT 12(a) as a full 7-node
certificate with 5 mutations, 12(b) with the worked multipliers and 2 mutations, the K6 tie witness, and REFUSED →
NO-CLAIM.

Within the RV certificates, B's own propagation finds every status and row variant: RELU fixed p0/p1 and undecided;
HAT fixed p0–p3 (split and by interval) and undecided, with both forms of row 3, both forms of row 4 and the chord.

## Readings I took where the specification leaves a choice

1. **Exit status and NO-CLAIM.** For one case or a bundle: 0 if every case is ACCEPT, 1 if any is REJECT, and 2 if
   none is REJECT but some case is NO-CLAIM (a REFUSED certificate) or hit an internal error. My reasoning: a refusal
   is neither accepted nor rejected.
2. **REFUSED certificates still get the envelope checks** (hash, query copy, class and verifier, the refusal object's
   shape) before NO-CLAIM. A refusal on the wrong network is REJECTED.
3. **Strict keys.** Unknown keys are REJECTED in the export's units and top level (except `meta`, any JSON value), the
   query, the certificate envelope, the nodes (by kind), the refusal and the multiplier objects. All required keys must
   be present. CERT-FORMAT lists every key, and "other keys in a unit are an error".
4. **Canonical numbers.** I read "a decimal integer" as having no leading zeros, so `"01"` and `"-0"` are rejected.
5. **Preorder** is enforced: a traversal from the root, children in listed order, must read the ids 0, 1, 2, ….
6. **Frontier only.** B checks that the split unit is a frontier unit, not that it is the smallest such unit
   (CERT-FORMAT 7.4, 8.3).
7. **An RV split piece that no longer meets the unit's range at a descendant** (L′ > U′) is REJECTED, as 8.2 says. The
   region there would be empty, but the specification says reject. With A's smallest-index rule this cannot happen,
   and it did not.
8. **WV split rows** use C_k computed from the values at the branch node that makes the split (7.5).
9. **"Its verdict must match expect.jsonl"** means: A's verdict equals expect.jsonl's, and B ACCEPTs A's certificate.
   Where expect.jsonl names a witness, I read it as an example ("e.g." in protocol section 5). B checks that point
   itself, and whether it equals A's witness is reported as information only.
10. **Bundle pairing:** line i of the cases file and line i of the certs file must carry the same id, or that line is
    REJECTED.
11. **Order of the hash checks:** the certificate's `network_sha256` is checked first, then the query's. RC9's
    stale-hash case therefore reports "differs from the certificate's".

## Files

| file | what |
|---|---|
| `rat.js` | exact rationals over BigInt; the canonical-number parser |
| `net.js` | the export, the query and its (clipped or unclipped) box, the two classes, nonlinear support |
| `forward.js` | B's exact forward evaluator and the classification rules (a tie or a zero logit is wrong) |
| `tree.js` | the node list's shape; sparse multipliers |
| `wv.js` | WV checks: bit expansion, state sets, root bounds, frontier and coverage, split rows, Motzkin, covered leaves |
| `rv.js` | RV checks: interval propagation, statuses, frontier and coverage, LP rows, objectives, duals, Farkas |
| `check.js` | one case: hash, envelope, query copy, class, verdict dispatch, witness |
| `checkb.js` | the command line: `bundle CASES CERTS` or `files EXPORT QUERY CERT`; exit 0, 1 or 2 |
| `forward-images.js` | exact forward over IDX test images (p/255), one or more exports, per-image classes and the all-correct filter; `--selftest` on synthetic data |
| `compare.js` | B's results against expect.jsonl and MANIFEST.json |
| `selftest.js` | B's mutation controls and forward probes |
| `handtest.js` | hand controls from CERT-FORMAT section 12 and the activation edges |
| `run.sh` | reproduces everything; exit 0 iff every step exits as it must |
| `out/` | per-case results (`*.out`, one JSON line per case) and each step's stdout |
| `logs/run.log` | the run, with input and source sha256s, every time from date -u, $HOME written as ~ |
| `SHA256SUMS` | sha256 of every file above |
