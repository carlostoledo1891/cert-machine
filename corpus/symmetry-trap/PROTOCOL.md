# The Symmetry Trap · private protocol, 20 December 2026

## Scope and selection

Development data consist of nine purposefully selected partial Steiner triple systems on 19 points. They were chosen after exploring orders and symmetry groups. The search required a solution under one action and an exhaustive failure under the other. The nine degree multisets differ. Prefer examples with a substantial failed search within the discovery cap. The bank is enriched for traps by construction. Report no prevalence or population estimate. A matching histogram does not imply identical local neighborhoods.

Exploratory reference search already saw the nine puzzles at label seeds 0 through 9. Every unrestricted search succeeded with 200,000 visits available. That evidence motivated a separate budget experiment. Files and hashes in LOCK.json mark the prospective design before the budget evaluation. This is a local record without external time attestation.

## Bounded search experiment

Keep the bank fixed. Use new label seeds 10 through 29 inclusive. These are repeated orderings of known structures. Use all 180 matched triples. Do not drop a failed attempt. Budget 128 recursive calls per run, including the root, summed across attempts. One restricted move can place two triples. This measures visits under solve.py, with no charge for preprocessing and no conversion to seconds or tokens.

- Ignore the suggestion. Search unrestricted from the beginning.
- Commit. If a permutation was supplied, exhaust its branch before starting over unrestricted, sharing the same budget.
- Switch. Allow up to 32 calls on the permutation first. If it exhausts or times out without a solution, restart unrestricted with the remaining calls. Only exhaustion proves impossibility. The cap was chosen after the exploratory measurements.

With no suggestion all policies use unrestricted search. Primary comparison is Switch minus Commit in the deceptive condition. Report rescues and regressions separately. Also report Switch minus Ignore and all scores by puzzle and arm. A success requires an answer passing the ordinary exact grader. Abort on a verifier disagreement. The directional prediction is that switching rescues some deceptive cases, while ignoring still wins or ties there. No inference to new families or LLMs.

## Future model pilot · no sessions yet

Use the ordinary completion tasks, without the 128-visit wrapper. Give one task at a time to a fresh context with only the instruction and environment files. Keep CPU, memory, time (1,500 s), shell tools, agent loop, provider, model revision, reasoning effort and token/cost caps fixed within each model. Log settings, versions and hashes before launch. Use five matched labelings per puzzle (seeds 30–34), 135 attempts per model. Shuffle the task order using a separate recorded seed. Do not mix peers in a session or expose prior answers. Suspend the pilot if any task key leaks. New models or changed settings get separate strata.

Each puzzle has one cue that extends, one that cannot extend and one no-cue control. The cue says only that the permutation preserves the given triples. Acceptance always ignores the cue. The primary outcome is paired pass difference, deceptive minus no cue, averaged over labelings then puzzles. Also report the support comparison, all discordant counts and per-puzzle results. Record time and tokens, valid size, restricted searches attempted, time to first unrestricted strategy and whether a valid answer followed a documented restricted failure. Code attempts and timestamps from observable shell actions, never from a guess about hidden reasoning. Mark unobservable changes unknown. A successful answer alone cannot distinguish ignoring from recovery.

Use every launch. Report timeouts, cost stops and infrastructure failures separately. Count missing answers as zero for all-launch completion, also report completed-only results. No silent retries. Any cap, provider, budget or protocol change after results begins a separate study. This is a feasibility pilot. Before a generalization claim, reserve new underlying structures unseen during development. Neither a fresh label seed nor a different task name supplies such a holdout.
