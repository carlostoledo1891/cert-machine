# Learning from recovered interval bounds

Prospective pilot, frozen 4 December 2026 UTC before fitting either arm or generating any evaluation prediction. Training-pool feasibility and published benchmark results were inspected first. Carlos Toledo, with Codex assistance.

## Question

At a fixed training budget, does replacing some accepted whole answers with verified answers reconstructed from two rejected replies improve a small model’s first answer on fresh root problems? The previous Verify Gym study established that such pairs exist. That study used the archived evaluation set. Here those 120 tasks are explicitly training material.

Rejection-sampling fine-tuning retains successful solutions. Negative-aware fine-tuning learns from positive and negative responses, and LatentRevise uses a gold answer when revising a failed trajectory. This experiment tests supervised targets assembled from two verified inequalities. The comparison measures the effect of this substitution in a fixed dataset. The student sees the resulting endpoints only. [Negative-aware fine-tuning](https://research.nvidia.com/labs/cosmos-lab/negative-aware-ft/) · [LatentRevise](https://arxiv.org/abs/2606.29938)

## Training intervention

Use all seven archived teachers. Recheck original proposals under the existing exact grader. An accepted original must earn positive precision. A reconstructed target takes its lower and upper ends from two distinct complete, explicitly refuted answers from one teacher on the same task, in the directions originally written. Use the exact parents selected in the preceding replay. Require positive precision both before and after conversion to the output grid.

Divide each supplied starting interval into 9,999 equal steps. Round each lower bound down and upper bound up. Discard targets that cross the starting bracket. A target is an eight-digit label, four digits per endpoint. Regrade all grid labels with both the Python and JavaScript implementations.

Each arm sees each prompt twice per epoch. One accepted target is shared. For the other exposure, the control receives a different accepted target whenever a matched substitution exists. The treatment receives a reconstructed target absent from the entire accepted-answer pool for that prompt after grid conversion. Require the replacement to have the same exact precision credit as the control target. Prefer a pair from a batch with zero wholly certified answers, then the smallest absolute width mismatch, with deterministic ties. Use identical examples in both arms when no such match exists. The labels file identifies every source reply. This design holds problem coverage and graded label quality fixed. It tests new wording of the numerical bounds, rather than the effect of adding previously uncovered questions.

## Student and budget

Use the pinned SmolLM2-135M-Instruct checkpoint. Fit a rank-four additive update to the ten digit logits from the model’s final hidden state. The contextual transformer and original logits stay fixed. Train against the eight successive digits using ten-way cross-entropy. The separator is supplied as syntax. Teacher forcing allows the shared transformer states to be cached exactly for each training sequence. At evaluation the model conditions on its own preceding digits.

Use paired seeds 17, 29 and 43, four epochs, minibatches of 16 complete answers, AdamW with learning rate 0.003, weight decay 0.01, betas 0.9/0.999, epsilon 1e-8 and global gradient-norm cap one. Every pair shares initialization and prompt order. Both arms have equal prompt tokens, supervised digit tokens, optimizer steps and exposure to each task. Always use the final checkpoint. Fit all six adapters before opening the evaluation phase.

## Fresh evaluation and decision

Use the first 96 unique tasks from each of the existing three generators on the new recovery-transfer-v1 stream. Exclude all archived tasks and duplicates by input identity. Normalize integer radicands with reducible exponents and scalar multiples of polynomial coefficients. Exclude repeated polynomials even if their isolating intervals differ. The locked file contains only problems and starting intervals. No development on this split.

Generate one greedy answer per task per fitted model. Restrict each digit to the ten legal digit tokens. The grammar allows reversed or equal bounds. The student has no verifier, numerical solver, retry, or truth-dependent selection. Score the unadapted checkpoint in the same interface. Also run the existing up-to-16-step exact bisection solver using its normal access to the verifier, as a separate reference.

Primary outcome is the fraction of fresh tasks with certified positive precision on that one attempt. Compute mixed minus whole within each task and seed and average over the three prespecified seeds. Report a descriptive 95% percentile interval from 10,000 paired task bootstrap draws stratified by family, carrying all models for each sampled task together. Seeds stay fixed. A positive or negative interval excludes zero in the corresponding direction. An interval spanning zero leaves the direction unresolved. Report each seed's paired wins and losses, each family's rates, overall verification and mean normalized precision. Secondary measures are descriptive. This pilot supports conclusions about this model, readout, grid, task distribution and training budget. Generalization to unstructured prose, full-model tuning and reinforcement learning requires separate experiments.

The lock hashes the learning code, scoring code, training labels, evaluation problems, protocol and base-model files. Implementation corrections after this freeze must be disclosed before scoring. No outcomes were available when these choices were fixed.
