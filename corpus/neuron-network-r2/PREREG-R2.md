# PREREG-R2: the cost of proving window-unit and ReLU networks robust, at matched accuracy

**Status.** This file is sealed by the commit that adds it as corpus/neuron-network-r2/PREREG-R2.md. That commit comes
after the pilot of DEV-PROTOCOL-R2 section 7 and before the first confirmation fit (I8). It is the fourth step of the
order fixed in DEV-PROTOCOL-R2:

1. DEV-PROTOCOL-R2 is sealed.
2. The verifiers are calibrated and frozen.
3. PREREG-CIRC is sealed.
4. The pilot runs, then this file is sealed.

The primary claim is copied from DEV-PROTOCOL-R2 section 3, where it was fixed before the pilot, and it does not change
at the seal.

Blanks marked **[pilot]** are filled from the pilot's files by the mechanical rules of DEV-PROTOCOL-R2 sections 6 and
7. Blanks marked **[seal]** are files and hashes written in the seal commit by the rules stated beside them. No other
blank may remain at the seal. All are filled below; the section "Readings fixed at the seal" lists the readings the
runner takes where the protocol leaves a choice.

Written 2026-12-11 by Claude (the AI model), from a draft the operator reviewed.

**Sources.** The operator's goal of 11 December 2026: "Network round 2: verification cost. Window-unit nets vs ReLU at
matched accuracy; primary = the cost of proving each robust." Also notes/neuron-network-2026-12-10/PROGRAM.md (sha256
5a944bb8…61cd3), sections 8.3, 9 (N05) and 10, and round 1 (corpus/neuron-network/PREREG-NET.md; record
certs/neuron-network.json). The development protocol is corpus/neuron-network-r2/DEV-PROTOCOL-R2.md, sealed in commit
4eeb7f59 (on origin as 433d5bc1) at 2026-12-11T03:13:51Z, sha256 46588852…bd09. The unit is the one PREREG-2 decided. Nothing here edits PREREG-2, PREREG-5 or round 1.

**Scout row.** `neuron-network-r2-cost-2026-12` in corpus/targets.json (D1). Its four prior-art papers were checked
against their sources before this seal; none compares exact verification cost across unit types at matched accuracy.

## What had been seen before the seal (I8)

- Everything listed in DEV-PROTOCOL-R2 section 1, including round 1's full outcome and every secondary cell.
- **The calibration**, K1 to K10 and the verifier red controls. Verifier A, calib/out/attempt-7 (archive
  attempt-7.tar.gz with attempt-7.files.sha256): K1 to K9 as known; K10, 1,000 queries, 447 CERTIFIED and 553 REFUTED;
  A's red controls RC2, RC3, RC5, RC10, RC12 and RC16 fired; static check passed; re-run from a copy with every
  certificate identical. Checker B on attempt-7: 6,602 ACCEPT, 0 REJECT, 0 disagreements; RC4 and RC6 to RC9 rejected,
  each original accepted. Attempts 1 to 7 are kept; the engine changes v2 to v5 came before the freeze and moved no
  K1 to K10 verdict. Frozen in commit 53c4e442 (on origin as 6798c97d) at 2026-12-11T04:26:31Z: code/rv/FROZEN.json,
  sha256 699a1143…6c0e. Before the freeze a timing smoke on UNTRAINED networks (calib/out/smoke-784/; w in {16, 64},
  5 synthetic inputs each, no Fashion-MNIST) capped 4 of 20 queries at w = 16 and 11 of 20 at w = 64.
- **PREREG-CIRC's run:** run and recorded, certs/neuron-network-circ.json (sha256 c67d04c7…73c7fe; commit 24c77080,
  on origin as 735417ed): S+ REFUTED, S− CERTIFIED, R = 0 of 100 at noise 3/8. It decides nothing here and is
  listed because its circuits were verified by the same frozen verifier.
- **The pilot, P1 to P3:** 2026-12-11T07:31:19Z to 08:46:57Z (pilot/log.txt), files pilot/out/attempt-1, listed in
  pilot/INVENTORY.sha256 (d8c2c14b…5c84; commit 879bd47e, on origin as 3865dd2f); configs.json af538dab…12ec,
  widths.json 18d61ca3…2d07. P1 72 of 72 fits, P2 60 of 60. a* = 89/100; every model's width is 256; H-STEP (best
  median 2219/2500) and HAT (4411/5000) never reach a*. P3, 60 queries on validation images: H-BAND 8 CERTIFIED and 22
  REFUSED (resources), mean charged time 23.1 s; RELU 4 CERTIFIED and 26 REFUSED (resources), mean 28.7 s; B 12 ACCEPT
  and 48 NO-CLAIM. The likeliest reading of the primary, from these times, is that neither V+ nor V− holds. That covers the validation accuracy of every model at
  every width and the P3 smoke times of both primary arms on 10 validation images per development seed. No trained
  network read a test image before this seal.
- Dry runs of the confirmation runner (confirm/run_confirm.py), on UNTRAINED random-initialised 784→w→w→10 networks
  (seeds 9001 and 9002, no training step) and 120 synthetic 784-pixel inputs, no Fashion-MNIST test file opened:
  confirm/out/dry-1 (2026-12-11T11:38Z to 12:47Z; stopped by two runner bugs and resumed, a red-control flaw (RC9)
  found, all fixed, every attempt kept) and confirm/out/dry-2 (12:50:13Z to 13:09:01Z, every stage ran, exit 0, 23 of
  23 controls fired). Seen: on untrained networks, 14 of 16 primary queries reached the 30 s cap in each pass; checker
  B's exact forward took about 0.35 s per image on a w = 256 ReLU or HAT network; A's CPU times beside 4 background B
  processes moved by at most 1.6% under taskpolicy -b and by 21–39% at default priority.

## The question, and what is decided (D5)

The operator's question is whether, at matched accuracy, a network of window units is cheaper or dearer to prove robust
than a ReLU network. What is decided is narrower: two exact statements, V+ and V−, about the recorded costs of two
frozen exact verifiers on a frozen, fully listed set of networks and inputs.

A favourable or unfavourable outcome means the criterion was met on this matrix, with these verifiers, at this ε. It is
not a statement about verification in general. An inconclusive reading is reported with the same weight.

## The objects

As in DEV-PROTOCOL-R2 section 2:
- **The units:** `G(t) = 1 iff 0 < t ≤ 1` with an explicit affine input; the step `S`; ReLU; HAT.
- **The network:** `784 → w → w → 10` with a linear readout; a tie counts wrong.
- **The frozen object:** the float32 export read as exact dyadic rationals.
- **The query:** `ROB(N, x, ε, c)` over the L∞ ball clipped to [0,1]^784.
- **Per-query verdicts:** CERTIFIED, REFUTED, REFUSED (resources).

## Data (D12)

- **Source:** Fashion-MNIST, the four official IDX files as served (gzip), MIT licence, linked and not committed. Each
  file's sha256, URL and fetch time are in pilot/data-pins.json (fetched 2026-12-11T07:28:28Z to 07:28:30Z, upstream
  commit b2617bb6; MD5 checked against the upstream README; the test files hashed as opaque bytes, never parsed before
  this seal).
- **Validation:** 5,000 training images, stratified 500 per class, chosen by an index file into the training file
  (`pilot/val-index.json`). It is drawn from its own split seed, 20261212, fixed and hashed before the first pilot fit,
  because the pilot's picks are made on validation accuracy and so cannot wait for the confirmation seeds of this seal.
  Training uses the other 55,000 training images. The validation indices are disjoint from the test set by
  construction (they index the training file); red control 13 checks that a validation index placed in the test set is
  refused. The index file's sha256: 988c5126…2756.
- **Pixels** are read as `p/255` exactly, with no augmentation and no normalization layer.

## Seeds, configurations and widths, as files

Each file is written at the seal and listed in confirm/inputs.sha256 (sha256 5964c49a…12a5, 23 inputs). configs.json
and widths.json stay in pilot/out/attempt-1/ and are pinned there.

| File | Holds | Filled by |
|---|---|---|
| `seeds-confirm.json` | 10 seeds drawn from a master seed | master seed 20261213; rule `random.Random(20261213).randrange(1, 2**31)` drawn in sequence, skipping 1,423 excluded seeds (every development and confirmation seed of round 1, of the circuits experiment and of round 2's pilot; 7, 20261211, 20261212; the master seeds; the dry-run seeds 9001 and 9002) and repeats: 609312442, 761395186, 614261098, 1886583627, 1127226597, 1894035717, 1009247016, 1272006114, 1676731035, 994357070; sha256 c7dd5116…9c27; writer confirm/make_seeds.py (`--check` re-derives) |
| `order-confirm.json` | per seed, a permutation of the 10,000 test indices, the verification order | per seed s, `order = list(range(10000)); random.Random(s).shuffle(order)`; sha256 53cc7290…ecc9 |
| `configs.json` | each model's configuration | P1's rule: highest summed exact validation accuracy, ties to the earlier configuration. H-BAND lr 3e-4, τ 1/10; RELU lr 1e-3, init scale 1; H-STEP lr 1e-3, τ 1/4; HAT lr 3e-4, init scale 1; sha256 af538dab…12ec |
| `widths.json` | `a*` and each model's matched width | DEV-PROTOCOL-R2 section 6's rule: a* = 89/100; w = 256 for all four, H-STEP and HAT marked below a*; sha256 18d61ca3…2d07 |
| `budgets.json` | every model's parameter count at its width, `P = w² + 796w + 10` | 269,322 for each model at w = 256; 55,050 for H-BAND and RELU at w = 64; sha256 376571f6…3025 |

## Training contract

DEV-PROTOCOL-R2 section 7, with the one configuration each model got in P1 (configs.json, above):
- torch 2.15.0, float32, CPU, one thread, deterministic;
- Adam, minibatch 128, 20 epochs, cross-entropy, gradient-norm clip 1.0;
- initial weights from `torch.manual_seed(seed)`;
- the environment pinned in pilot/PINS.json, sha256 9a910bc8…e8c0.

**The matrix:**
- **primary:** H-BAND and RELU at their matched width, w = 256, × 10 seeds;
- **secondary:** H-STEP and HAT at w = 256 (both below a*), × 10 seeds;
- **secondary:** H-BAND and RELU at w = 64, × 10 seeds.

**Every fit is kept.**
- A non-finite fit is a result. It scores accuracy 0; its queries are not run and count as REFUSED (resources), charged
  C.
- A retry is a new attempt.
- An error is REFUSED (resources) and listed as missing.

**Frozen before any certificate:** `frozen.json` holds the sha256 of the fit log and of every export.

## Primary effect and decision rule (fixed before the pilot, DEV-PROTOCOL-R2 section 3)

| | |
|---|---|
| Task | Fashion-MNIST |
| Arms | H-BAND against RELU, each at its matched width |
| ε | 1/255, L∞ ball clipped to [0,1] |
| Inputs | per seed, the first K = 50 test images in the sealed order that both arms of that seed classify correctly (exact) |
| Query cost `τ` | process CPU seconds of verifier A's `verify`; one thread, one process at a time, arms alternating per image; a REFUSED query is charged C = 30 s |
| `T_s(M)` | the sum of `τ` over the K images |
| `ρ_s` | `T_s(H-BAND) / T_s(RELU)` |
| `a_s(M)` | exact accuracy on all 10,000 test images |

- **V+:** for at least 9 of the 10 seeds, `ρ_s ≤ 1/2` and `a_s(H-BAND) ≥ a_s(RELU) − 1/100`.
- **V−:** for at least 9 of the 10 seeds, `ρ_s ≥ 2` and `a_s(RELU) ≥ a_s(H-BAND) − 1/100`.

Each statement gets its own verdict. When neither holds, the reading is inconclusive, and all ten `ρ_s` and accuracies
are shown. The level is 11/1024 under a per-seed null of probability at most 1/2. Two implementations apply the rule,
a count and the 9th order statistic, and they must agree.

**Blocking checks** (as DEV-PROTOCOL-R2 section 3 states them):
- **T1:** B accepts every primary verdict.
- **T2:** a second timing pass gives the same reading.
- **T3:** K images that both arms classify correctly exist at every seed.

**Multiplicity.** Only V+ and V− carry verdicts. Everything in DEV-PROTOCOL-R2 sections 8 and 9 is descriptive, with
every cell and every seed shown.

## Deciders (D3)

- **Training proposes and decides nothing** (I2).
- **Verifier A** (WV-A for G and S; RV-A for ReLU and HAT; the pure exact LP engine), as frozen by the calibration
  commit 53c4e442 (on origin as 6798c97d); the sha256 of every frozen file is in code/rv/FROZEN.json (sha256
  699a1143…6c0e), and all 35 were checked unchanged on 2026-12-11 before this seal. A searches and emits certificates.
  Its CPU time is the measured cost.
- **Checker B**, in Node.js with BigInt rationals, written apart by a fresh agent (model opus) from DEV-PROTOCOL-R2
  sections 2 and 4 and code/rv/CERT-FORMAT.md, without seeing A. Its 13 files are frozen with their sha256 in code/rv/FROZEN.json; its README, code/checkb/README.md
  (sha256 55668ddc…43fc), states what the writer read and that none of A's code was opened.
  - B accepts or rejects every primary certificate and witness.
  - B computes the accuracies and the both-correct filter with its own forward evaluator.
  - A and B must agree on the class of every test image.
- **The record's two readers.** Method A, in Python, reads A's outputs; method B, in Node, reads B's outputs. Each
  applies V+ and V− apart, as round 1's record did.
- **A gap, stated:** the search has one implementation. B checks the search's verdicts; it does not re-measure the
  search's cost.

## Verdicts

- **CERTIFIED:** both readers decide the statement true on the recorded matrix, and every blocking check passed.
- **REFUTED:** both readers decide it false, and every blocking check passed.
- **REFUSED**, with its kind:
  - *resources:* a primary fit raised an error;
  - *data:* a file does not match its sha256, or T3 fails;
  - *control:* a red control did not fire, B rejected a primary certificate, A and B disagree on a test image, the rule
    implementations disagree, or T2's readings differ;
  - *fidelity:* a reloaded export does not reproduce the trained classes on validation.

  A primary arm REFUSED at any seed makes V+ and V− REFUSED.

A query REFUSED (resources) is **not** a refusal of the primary. It is a measured outcome: it is charged C and counted
per arm.

## Red controls (I9)

DEV-PROTOCOL-R2 section 10, items 1 to 16, run on the frozen primary networks wherever a control needs a network. Each
is written to controls.json with `fired`. A control that does not fire makes V+ and V− REFUSED (control).

## The runner, and readings fixed at the seal

The confirmation runs as `confirm/run_confirm.sh run --attempt N --seal-commit C`, with C this file's seal commit. The
runner refuses to start unless C adds this file, C is an ancestor of the checked-out commit, and C's
confirm/inputs.sha256 equals the working copy's; it runs under `caffeinate -i -s`. Checker B runs after both timing
passes (`--b-when after`, the default), so no B process shares the machine with a timed query.

Where the protocol leaves a choice, the runner takes these readings, fixed here before any confirmation fit:
1. **Export labels.** train.py is called unchanged, so a confirmation export's meta string says "pilot fit".
2. **A non-finite primary fit** scores accuracy 0 and each of its K queries is charged C. The both-correct filter then
   uses the finite arm only, so T3 does not fail by itself.
3. **Secondary cells (section 9):** H-STEP and HAT at w = 256, and H-BAND and RELU at w = 64, at ε = 1/255; the two
   primary arms at ε = 2/255 and 4/255. All use each seed's primary selection of images and carry no verdict. Their
   accuracies are computed after the primary passes; "both evaluators" applies to the primary filter.
4. **Passes.** Each pass runs one process per seed, so pass 2 runs in processes apart from pass 1. B checks the pass-1
   certificates (T1); pass-2 certificates are kept, gzipped, and not B-checked.
5. **Control failures.** A REFUSED (control) from A makes V+ and V− REFUSED (control). B returning NO-CLAIM on a
   REFUSED (resources) certificate is correct. B returning REJECT or ERROR, or a verdict that differs from A's, is a
   control failure.
6. **Red controls run in two layers.** The frozen calibration scripts are re-run into the attempt (items 1, 2, 3, 5,
   10, 12 and 16, and B on the tampered bundles for 4, 6, 7, 8 and 9). Items 4, 6, 7, 8, 9, 10 and 14 also run on
   this attempt's certificates or exports when one of the needed kind exists; otherwise they stand on the calibration
   layer and say so. RC7 for HAT always stands on calibration, because the secondary stage runs after the controls.
   RC15 uses this attempt's pass-2 rows if one changed time can flip the reading, otherwise synthetic rows. RC13 reads
   (does not parse) a copy of the real test file with one byte flipped.
7. **Rule implementations.** The count is in Python, on A's accuracies. The 9th order statistic is in Node
   (confirm/rule_b.js), on the certificate files and B's forward outputs. Both must agree on each pass; T2 compares
   the two passes' readings.
8. **Environment.** The Python environments are those pinned in pilot/PINS.json, found through PY_R and PY_T.

## Out of scope, stated so it is not read in

- GELU and ADA in the cost comparison.
- Float-sound verifiers; a later note may report them, never as a verdict.
- Any ε other than 1/255 as a verdict.
- Adversarial attacks as evidence of robustness (PROGRAM.md 8.4).
- Energy.
- Any statement about a living cell.
- "First", "best" or "fastest" of any kind.

## Budget

As in DEV-PROTOCOL-R2 section 11.
- **The primary** is timed on this Mac only. Its worst case is 16.7 h for both passes under the caps. With training,
  both evaluators' accuracies on the 20 primary exports and checker B, the runner's estimate from the pilot's rates is
  about 17.5 h, and 19.5 h if every query is capped.
- **The pod ceiling** is US$25 across round 2 and the circuits experiment (the operator, 11 December 2026). Pods run
  secondary cells only. They are listed before launch and after any failure or restart. The spend is reported, and the
  pods are deleted when their cells finish (R4).

## Amendments

### Amendment 1 (2026-12-11T15:08:51Z, before any confirmation fit): the confirmation's processes run on pods, and each seed's primary is timed on its own pod

- **Why.** The operator's word on 2026-12-11, answering the question this seal left open (the Mac's estimate was about
  17.5 h, 19.5 h if every query is capped): "Speedup with pods". Written by Claude (the AI model) and committed before
  the first confirmation fit.
- **What had been seen.** Nothing of the confirmation: no network has been trained on a confirmation seed and no trained
  network has read a test image. Since the seal, two outcome-blind steps, both kept:
  - *Preflight* (confirm/amend-1/preflight/, compare.py and summary.json; 14:28Z to 14:56Z). The pilot's 60 P3 smoke
    queries (the six pilot networks, validation images, all seen before the seal) re-run by the frozen verifier A on
    three 4-vCPU pods, one process at a time, against the Mac's P3 results:
    - cpu5c in EU-RO-1, an AMD Ryzen Threadripper 7960X: all 60 verdicts equal to the Mac's; on the queries both
      decided, CPU time 0.74 to 0.97 of the Mac's for H-BAND (median 0.86) and 0.98 to 1.02 for RELU; per-seed ρ 0.805,
      0.855, 0.752 against the Mac's 0.808, 0.855, 0.749.
    - cpu5c in EUR-IS-1, an AMD EPYC 4564P: 59 of 60 equal (one RELU query capped that the Mac decided); ρ 0.796,
      0.856, 0.745.
    - cpu3c, an AMD EPYC 7702P: 55 of 60 equal; decided queries took 1.5 to 2.3 times the Mac's CPU.
    - The three pods were set up by an earlier draft of pod_setup.sh with the same two pinned downloads.
    - No host showed steal time. The host was chosen from these numbers: every timing pod is a cpu5c pod whose CPU
      reports "AMD Ryzen Threadripper 7960X 24-Cores"; a pod with another CPU is deleted and replaced before any job
      (fanout.py refuses it).
  - *Dry run* of the fan-out runner (confirm/out/dry-3, kept on the Mac like dry-1 and dry-2: UNTRAINED networks, synthetic inputs, the dry seeds 9001 and
    9002, the three preflight pods), after an outside red-team read of the draft (GPT-6.2 Astra, OpenAI, through the
    Codex CLI; its report is kept in the session notes). Its findings that changed the runner before the dry run: one
    pod daemon held by a lock with a heartbeat handshake (the first draft could fail to start it); nothing copied from
    a timing pod until both its passes end; every file copied home checked against a sha256 list made on the pod; a
    product missing after exit 0 stops the run; the guard anchored on this seal's commit and bytes, the sealed text
    unchanged up to "## Amendments", and no other lane file changed between the seal and this amendment; the pod's
    Python, flint, Node and code/rv/FROZEN.json checked on the pod before any job; a resumed attempt bound to its pods.
- **What changes.**
  1. *Where the primary is timed.* "Budget" said "timed on this Mac only", and DEV-PROTOCOL-R2 section 4.5 "one Apple
     M2 Mac". Now each confirmation seed's primary queries run on that seed's own pod (seed i of seeds-confirm.json on
     timing pod i), pass 1 and then pass 2 in a new process, one process at a time on one thread; nothing else runs a
     job on that pod. The reason DEV-PROTOCOL-R2 section 11 gave for the Mac ("a ratio of CPU times from two machines
     would not be one measurement") still holds: each ρ_s is the ratio of two arms timed on one machine, alternating per
     image. Each seed's pod id and CPU model are recorded with its rows.
  2. *Order.* The sealed runner ran pass 1 of every seed, then pass 2 of every seed. Now each seed runs its pass 1 and
     then its pass 2 on its own pod, so one seed's pass 2 can run while another seed's pass 1 is still running on
     another pod.
  3. *Where the exact, untimed work runs.* A's and B's exact accuracies on the 10,000 test images run on one work pod
     (cpu5c, 32 vCPU), several at once; their outputs are exact and do not depend on the machine. The secondary cells
     run there too, after the selection, beside the secondary accuracies. Their times were descriptive and stay
     descriptive; a capped secondary query can differ from what the Mac would have decided.
  4. *What stays on the Mac.* The guard, training (torch, pilot/PINS.json), the freeze, latency, the selection, checker
     B on every pass-1 certificate (T1), the summary and both rule implementations, the red controls, the provisional
     readings, and B on the secondary certificates.
  5. *The runner.* confirm/amend-1/fanout.py imports the sealed runner and calls its pipeline() for every stage. It
     swaps one function, run_rusage, and only for four kinds of child (_pass, _acc_a, forward-images.js, _secondary):
     for those it returns the exit status, child CPU ns and wall ns of the same argv run on a pod by podjob.py (os.wait4,
     as run_rusage reads them) and moves the files that child wrote into place. The argv is byte-identical: each pod
     holds the repository at the Mac's path (a symlink) and verifier A's interpreter at the Mac's venv path (a symlink).
     confirm/inputs.sha256 and code/rv/FROZEN.json are checked on every pod before any job. A missing pod result stops
     the run; nothing falls back to the Mac. The amendment's own files are pinned in confirm/amend-1/inputs.sha256.
  6. *The pod software*, every download pinned by sha256 in confirm/amend-1/pod_setup.sh: Python 3.12.3 (the image's;
     the Mac's is 3.12.13), python-flint 0.9.0 as its manylinux x86_64 wheel (the Mac has the macOS arm64 wheel of the
     same release), Node v24.14.1 linux-x64 (the Mac's version). No torch on a pod: nothing is trained there.
- **What does not change.** The primary claim, V+, V−, K = 50, ε = 1/255, C = 30 s, τ (the certificate's
  stats.cpu_ns), the alternation, T1 to T3, the verdict rules, the red controls, both deciders and both rule
  implementations, the seeds, the orders, the data, the training contract and every frozen file.
- **What this can move, stated before the run.** A pod's speed enters both arms of its seed, and it enters the cap: a
  slower machine caps more queries, in both arms but not equally (a query just under the cap on one machine is charged
  C on a slower one), so a ρ_s near 1/2 or 2 could fall on the other side, and a query's verdict can differ from the
  Mac's. The preflight's 7960X matched the Mac on all 60 pilot queries and on ρ to within 0.004, which bounds this on
  the pilot's queries only. The reading is of this matrix, on these pods. The ten seeds run on ten hosts, so a fault
  of one host touches one seed; hosts of one model in one data centre can still share a bias, as the one Mac would
  have. T2 compares two passes on the same pod; variation between hosts is measured only by the preflight and is
  reported, not used. The level 11/1024 assumes the seeds' outcomes independent under the null, as the sealed design
  did.
- **Budget.** Within the US$25 ceiling, of which nothing had been spent on round 2 or the circuits experiment before
  this session. The preflight used three 4-vCPU pods for about 40 minutes each (about US$0.27). The run: ten 4-vCPU
  timing pods (US$0.14 per hour each) and one 32-vCPU work pod (US$1.12 per hour), about 4 h, about US$10. A run that
  would pass US$20 is stopped and reported. The pods are listed before the launch and after any failure, and each is
  deleted once its files are home and checked.

### Amendment 2 (2026-12-11T16:49:24Z, before any confirmation fit): nine timing pods for ten seeds, on four machines

Written by Claude (the AI model) after the pods for the confirmation were created and before any confirmation fit.

- **What changed, 1: nine timing pods, not ten.** Amendment 1 put each seed on its own timing pod. Nine 4-vCPU pods
  on an AMD Ryzen Threadripper 7960X (24 cores; cpu5c, EU-RO-1) were placed. Eight attempts at a tenth were made: the
  first never started, and each of the other seven landed on a host with another CPU (an AMD EPYC 9575F); all eight
  were deleted before any job ran on them, because Amendment 1 times every seed on the one CPU model of the preflight. So seed i of
  seeds-confirm.json runs on timing pod t(i mod 9): seed 994357070 (the tenth) runs on t0 after seed 609312442 (the
  first), pass 1 then pass 2 of the first, then pass 1 then pass 2 of the second, one process at a time. Each seed's
  two arms still alternate per image inside one process on one pod, as sealed.
- **What changed, 2: the pods share machines.** Amendment 1 said "The ten seeds run on ten hosts, so a fault of one
  host touches one seed". The nine timing pods sit behind 4 public
  addresses: t0 alone; t1 and t2; t3 and t4; t5, t6, t7 and t8. Pods behind one address are taken to share a machine; RunPod does not let a pod choose its host.
- **The file that changed.** confirm/amend-1/fanout.py: seed i goes to timing pod i mod n, a pod given two seeds
  receives every file of both before its first job, and its jobs run in the order above (priority 10 × turn + pass);
  the runner logs each timing pod's seeds in order. Re-pinned in confirm/amend-1/inputs.sha256 (fanout.py b0b38e92…;
  fanout.sh, podjob.py and pod_setup.sh unchanged).
- **What it can move.** A seed's ratio is still timed on one machine with both arms alternating, so a neighbour's load
  falls on both arms of that seed. Pods on one machine can still slow each other through shared caches and memory, and
  a fault of one machine can touch every seed on it. Every job's pod, host, CPU model and load average are in the
  attempt (pods/jobs.jsonl, pods.json, pods/envs.json), and the record says which seeds shared a machine.
- **Budget.** Nine timing pods (US$0.14 per hour each) and the work pod (US$1.12 per hour), about US$2.38 per hour.
  t0 times two seeds, so the run is longer than Amendment 1's 4 h: about 5 h, about US$12, within the US$25 ceiling.
  The stop at US$20 stands.
- **What had been seen.** Nothing of the confirmation. Two dry runs of the changed runner on UNTRAINED networks and
  synthetic inputs: dry-4 stopped at its first check (the work pod held the new fanout.py against the old pin: REFUSED
  (data), as designed); dry-5, with the new pin, put both dry seeds on one timing pod and ran them in the order above (pass 1 and 2 of
  9001, then of 9002, each starting as the last ended), exit 0, 23 of 23 controls fired, its exports, accuracies and
  selection equal to dry-3's.
- **What does not change.** Everything else in Amendment 1 and in the sealed text: the statement, the rule, the
  checks, the controls, the CPU model of the timed queries.
