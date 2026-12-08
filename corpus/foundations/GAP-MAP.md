# The gap map: what the 2.0 method claims, and what was already there

Written 8 December 2026 from the three source passes in `work/`. One row per contribution the method claims: the
closest earlier work, the prediction that would set the method apart, the comparison that tests it, and the result
that would count against it. A source id in code type is a record in one of the three `sources.json` files.

## Limits, before the rows

- **No person has read these papers for this review.** The three passes were made in one afternoon by AI agents
  (Claude, Anthropic) from abstracts, publisher records, repository READMEs and lab posts. Paper bodies were read in a
  handful of cases only.
- **A second check covered 14 of the 456 records**, plus the dates of four Lean releases and the state of one
  repository. `README.md` lists them. Every one held. One cited figure, the 291 fixes in `firsching-formal-conjectures-2026`,
  could not be re-checked and rests on the first pass.
- **"Not found" means not found in a few dozen searches.** Each claim of absence below is that weak, and each is a
  thing to search again before it goes into a paper.
- **The rows are a reading of the reports, not a result.** No experiment in this file has been run. The predictions
  are stated so that they can fail.
- Many records from 2026 are preprints, read once. About thirty older papers were confirmed by their bibliographic
  record alone.

## What the review changes, in short

1. **A kernel replay with a second kernel is ordinary practice now.** The Lean community replays large proofs itself,
   on several kernels, within a day (`lean-rh-statement-2026`, `sutherland-grh-check-2026`). Comparator moved into
   Lean 4.35.0 (`lean-4.35.0-release`). The lab's two-kernel replay is a service, not a contribution.
2. **"Independent" is the wrong word for two deciders.** Programs written separately by models fail together about
   3.7 times more often than independence predicts, and the common cause is the shared specification
   (`ron-nvp-agents-2026`). The claim to make is "separately written", with what the two share printed beside it.
3. **Certified reductions proposed by a model exist already** for integer programs and constraint problems
   (`bai-rpx-2026`, `robbins-flare-2026`, `manrique-leancsp-2026`). The open ground is narrower: an open nonexistence
   problem in combinatorics, and a published rate of rejected proposals.
4. **The plain search arm usually holds.** Three comparisons found that simple baselines match the elaborate
   system at equal models or budget (`gideoni-baselines-2026`, `meta-h1-2026`, `gdm-alphaproof-nexus-2026`). The
   generation experiment should be registered expecting no difference.
5. **Statement fidelity is where the measured errors are**, and nobody found here tests an intake step with planted
   wrong statements. That is the row with the most room.

## The rows

### 1. Intake that refuses a correct answer to a different statement

- **Closest earlier work.** Comparator matches the statement proved against a challenge at the level of kernel
  declarations (`lean-comparator-repository`, `lean-4.35.0-release`). Formal Conjectures uses machine disproofs to
  audit its own statements (`firsching-formal-conjectures-2026`). FrontierMath Erdős has a named expert review every
  statement (`adamczewski-bloom-fme-2026`). Two judges from different model families grade faithfulness in
  `zhang-beyond-compilation-2026`. Two 2026 preprints document prose-to-Lean mismatches in a lab release
  (`bastounis-lost-in-translation-2026`, `shen-mechalign-2026`).
- **What is measured already.** 291 misformalisations fixed in one repository; statement and formal text disagreeing
  for more than half of miniF2F (`ospanov-minif2f-revisited-2025`); 398 mechanically certified defects in five Lean
  benchmarks (`ammanamanchi-faults-2026`); 13 of 63 technically correct answers addressing the intended problem
  (`feng-aletheia-erdos-2026`). Lean's manual says no check settles whether the challenge is the intended theorem
  (`lean-reference-validating-proofs`).
- **Not found.** An intake step tested with planted wrong statements.
- **Prediction.** Given a kernel-valid proof of the nearest wrong statement, an intake that pins the claimant's
  words and has a reader compare them refuses it at a stated rate. A kernel-only pipeline accepts every one.
- **Comparison.** Comparator alone; the two-judge panel of `zhang-beyond-compilation-2026`.
- **Counts against it.** The intake refuses no more planted wrong statements than the two-judge panel, or it refuses
  so many faithful statements that little is left to certify.

### 2. Two deciders that share no decision code

- **Closest earlier work.** N-version programming (`avizienis-1985`) and its 1986 test (`knight-leveson-1986`); R(4,5) = 25
  (`mckay-radziszowski-1995`), which a 2024 formal proof describes as resting on two implementations and moves inside
  one kernel (`gauthier-brown-r45-2024`);
  a 2026 independent re-proof with an archive (`nazarczuk-chen-raspaud-2026`).
- **What is measured already.** 429 coincident failures against 115.36 expected under independence
  (`ron-nvp-agents-2026`). Mixed-model ensembles realise 0.44 of the gain independence would give, same-model
  ensembles 0.27 (`nogueira-failure-independence-2026`). Tests written by a second model found no more faults than
  tests by the same model; 99 of 247 faulty programs were caught only by tests a person wrote
  (`leu-second-llm-tests-2026`). A second Lean checker shared a bug with the first by ancestry
  (`demoura-postmortem-14576-2026`, `lean4lean-repository`).
- **Prediction.** A second decider that differs in kind (a certificate and a small exact checker, or another
  algorithm) lowers joint failure against an outside oracle more than a second decider that differs only in author
  or model.
- **Comparison.** One good decider with a verified checker at equal cost, the comparison `hatton-1997` frames by its title (not re-read); a
  same-model second decider.
- **Counts against it.** With faults planted in the common specification, the pair fails together as often as one
  decider fails alone.
- **For the rulebook.** D3 keeps its text. Records say "separately written" and print what the two deciders share:
  the statement, the prompt, the model family, the libraries, the parser, and what each author saw.

### 3. Three verdicts, with refusals published and typed

- **Closest earlier work.** The reject option and risk against coverage (`chow-reject-tradeoff-1970`,
  `el-yaniv-wiener-2010`). Epoch withdrew open problems whose verifiers lacked fidelity
  (`epoch-open-problems-2026`). One lab repository states a result as conditional on three named inputs
  (`openai-primegaps186-repo`).
- **Not found.** A release that publishes a register of its refusals with their kinds.
- **Prediction.** An item refused for statement or for data is later corrected or withdrawn by its claimant more
  often than a certified item is.
- **Comparison.** The same items under a two-valued rule: accept, or drop without a record.
- **Counts against it.** Refused items resolve like certified ones. Or coverage is so low that the lab's
  risk and coverage sit no better than a machine that refuses everything.

### 4. The seal before the first outcome

- **Closest earlier work.** Registered reports (`scheel-positive-results-2021`); registration templates for simulation
  studies (`pawel-simulation-qrp-2024`); First Proof's encrypted answers (`first-proof-2026`); sealed open problems
  with verifiers written in advance (`epoch-open-problems-2026`).
- **Not found.** A proposal to register a computer-assisted proof or an exact computation before it is run.
- **The referee is right on one point.** A git commit time comes from the committer's machine
  (`git-commit-documentation`). A claim about order in time needs an outside timestamp (`haber-stornetta-1991`).
- **Prediction.** Sealed lanes report more refusals, more nulls and more numbered amendments than unsealed lanes of
  the same kind. Registration cannot change a mathematical truth; the claim is about reporting, scope and stopping.
- **Comparison.** This lab's own records from before sealing, matched by kind of lane.
- **Counts against it.** No difference in those three rates.
- **A case from the same day, an anecdote and no more.** In the unit-conjecture lane a registered red control could
  not fire as worded. The clean-room decider reported it, and the record prints both outcomes: refused as sealed,
  certified under an amendment written after the results (`certs/promislow-unit.json`).

### 5. Red controls that must fire

- **Closest earlier work.** Negative controls (`lipsitch-negative-controls-2010`); validation of a screen on known
  positives and negatives (`zhang-z-factor-1999`); mutation testing (`just-mutants-2014`); the Lean Kernel Arena, a
  public set of proofs a checker must reject, kept apart from any one checker (`lean-kernel-arena`).
- **What is measured already.** A model shown faulty code writes tests that confirm the fault
  (`zhao-misguidance-2026`, `huang-incorrect-code-tests-2024`).
- **Prediction.** Controls written apart from the pipeline, or taken from historical defects, fire on faults that
  the pipeline author's own controls miss.
- **Comparison.** The controls written with the pipeline.
- **Counts against it.** The outside controls catch nothing new.

### 6. A reduction proposed by a model, certified before it is used

- **Closest earlier work.** An exact checker for agent-written reformulations of integer programs, all 240 MIPLIB
  2017 instances (`bai-rpx-2026`); reformulations certified in Lean and by SMT (`robbins-flare-2026`,
  `bhattacharyya-sover-2026`); reformulation proofs and solver certificates joined in one Lean theorem
  (`manrique-leancsp-2026`, `szeider-pblean-2026`, `szeider-lrat-catcher-2026`); certified symmetry breaking
  (`bogaerts-certified-symmetry-2022`); a formalised reduction for Keller's conjecture
  (`clune-keller-reduction-2023`, `gallicchio-keller-end-to-end-2026`); the Lean proof that a SAT encoding says what
  the geometry says (`subercaseaux-empty-hexagon-formal-2024`).
- **The gap the method addresses.** One system evolved its own faster verifier; its abstract does not say how the
  faster one was checked against the original (`nagda-alphaevolve-hardness-2025`).
- **Not found.** A model-proposed reduction for an open nonexistence problem in combinatorics that was proof-checked
  and then used; any such reduction for a Ramsey upper bound; a published rate of rejected proposals.
- **Prediction.** Where direct solving is still feasible as the oracle, certified reductions cut the cost of the
  solve by a stated factor, and a stated share of proposed reductions is rejected as wrong.
- **Comparison.** The direct solve at equal budget; the solver's own symmetry breaking with proof logging.
- **Counts against it.** The reductions cost more to certify than they save. Or none survives certification.

### 7. Float proposes, exact decides, and the audit of what the screen rejected

- **Closest earlier work.** Experimental mathematics (`borwein-bailey-mathematics-by-experiment`); a rigorous
  numerical proof (`tucker-lorenz-2002`); a 2026 chain of neural-network search, interval certificate and Lean check
  (`shavit-water-waves-2026`).
- **Not found.** An audit of a sample of rejects in a mathematical search.
- **Prediction.** A sampled audit of rejects, with known inclusion probabilities, finds real hits that the screen
  dropped, at a rate the planted hits do not predict.
- **Comparison.** Recall on planted hits alone.
- **Counts against it.** The audit finds nothing in a sample large enough to bound the miss rate below a figure
  fixed in advance. Then the planted hits were enough and the audit is cost without information.

### 8. Kept denominators

- **Closest earlier work.** A published funnel of 700 problems, 200 graded answers, 63 correct and 13 on the
  intended problem (`feng-aletheia-erdos-2026`); the full list of problems attempted (`gdm-alphaproof-nexus-repo`);
  costs, logs and referee reports for every submission (`first-proof-second-batch-2026`).
- **Base rates to hold the lab against.** 9 of 353 open Erdős problems and 44 of 492 OEIS conjectures
  (`tsoukalas-formal-proof-search-2026`); 3% for the best system on 68 fixed open problems
  (`adamczewski-bloom-fme-2026`).
- **This is a standard to meet, not a contribution.** The test is whether an outsider can rebuild the lab's
  denominators from its records.

### 9. Generation against a plain search at equal budget

- **Closest earlier work.** Simple baselines match code-evolution systems, and the search space matters more than
  the search algorithm (`gideoni-baselines-2026`). A plain Lean loop matches elaborate workflows at matched models
  (`meta-h1-2026`). A basic agent reproduced its lab's own successes (`gdm-alphaproof-nexus-2026`). One study with
  random-search controls under the same certificate gave a mixed result (`ibm-weight-five-2026`). One lab post
  points the other way, with a control reported after the fact (`microsoft-kls-2026`).
- **Prediction.** Under the same exact checker and the same budget, the steered generator yields more certified
  survivors than the strongest plain search, on targets where plain search stalls. The earlier work says to expect
  no difference.
- **Comparison.** The strongest exact search available for the target, not a naive one, with the search space
  fixed first.
- **Counts against it.** No difference in certified yield. The plan already says that this is a result.

### 10. Replaying a lab's release as an outside party

- **Closest earlier work.** The check stack the Lean community used on the Riemann Hypothesis proof: a pinned
  challenge, an axiom census, replay on several kernels, published hashes (`lean-rh-statement-2026`,
  `sutherland-grh-check-2026`, `palomar-registry-2026`). Outside audits of computer-assisted proofs that found real
  defects (`bright-lam-problem-2021`, `zheng-cap-under-audit-2026`).
- **Thinly covered, by the first pass.** Whether a Lean statement says what its paper says; the larger part of
  `openai-math-repo` that has no Lean; numerical inputs that sit outside Lean.
- **Prediction.** A replay that adds a statement reading and an exact check of the inputs outside Lean finds
  defects that a kernel replay does not.
- **Comparison.** `lake comparator` on the same release.
- **Counts against it.** Over a fixed set of releases the added lanes find nothing the official stack misses.
- **For the instruments.** Records pin the Lean version and the commit of each kernel. The smooth Poincaré replay of
  8 December ran Lean 4.34.1 and a nanoda of 22 September 2026, 39 commits behind its upstream; its record says so.

## Searches to repeat before anything here is published

- Registration of exact computation or computer-assisted proof before the run (two searches so far).
- Audits of rejected candidates in mathematical search (none found; survey-sampling practice was not covered).
- Model-proposed reductions for open combinatorial nonexistence problems, Ramsey bounds included (21 searches).
- Published registers of refusals.
- Intake tested with planted wrong statements.
