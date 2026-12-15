# cert-machine

This lab generates mathematical candidates, searches for counterexamples and builds reproducible proofs. Independent exact certification of machine-generated mathematics is part of that work.

Read [AGENTS.md](AGENTS.md) for the working conventions. Start from the user's question and inspect the relevant code or evidence before following a historical plan.

## Common tasks

- **Replay a claim.** Pick the verifier in [RERUN.md](RERUN.md) and check its exit status.
- **Explore.** Keep the experiment and its results together. A research task can finish with a replay ZIP and a source link.
- **Edit a page.** Run `make page R=name`. Use `SYNC=1` only for an intended site sync.
- **Change a rule.** Edit [the JSON](rules/rules.json) and run `node tools/check-rules.js --write`.

<!-- rules:begin · generated from rules/rules.json by `node tools/check-rules.js --write`; edit the JSON, never this block -->

## Working rules

See [RULES.md](RULES.md) for all 44 rules, their scope and their checks.

- **I1** A verdict is CERTIFIED, REFUTED or REFUSED, decided by exact arithmetic, a rigorous enclosure or a proof kernel; the words live once, in instruments/verdict.js.
- **I2** A float screen, a score, a model or a heuristic may order or prune a search and may never admit a result.
- **I7** Write numbers directly in prose. Values explicitly tied to a record must match it. Share a proof or replay ZIP and a GitHub source link with the finished result. Website publication is optional.
- **D14** Keep HANDOFF.md short. Update it when a public result, its limits or the next decision changes. Keep detailed work logs with the experiment.
- **D15** Keep the research question intact. Explore alternative methods freely. Apply the verification criteria when making a claim or recording a verdict.

<!-- rules:end -->
