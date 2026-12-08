# What must an agent log to undo one bad action?

cert-machine · 7 December 2026 · Proposed follow-up. Stage 1 is awaiting workflow selection.

## Why run it

With the bad edit identified, snapshots settled 12 of 24 billing repairs in the pilot. Adding the executed command raised that to 20. Adding dated instructions raised it to 22. Ordinary replay matched the exact checker with the richest records. Billing and scheduling shared six case templates. The open question is whether the same fields let an operator repair a mistake and preserve later valid work under rules written by someone else. [Pilot report](https://carlostoledo.co/reports/repair-record.html#coverage) · [Pilot counts](summary.json)

## Stage 1 — test two independently written workflows

1. **Select the workflows.** Start by reviewing the policies for retail returns and airline booking changes. Record the source and version of each policy. Check that each workflow permits an earlier mistake followed by a valid action worth preserving. τ-bench is a candidate source of policies and tools. [τ-bench paper](https://arxiv.org/abs/2406.12045)
2. **Prepare the cases and freeze the rules.** Plan for 10–15 held-out histories per workflow, 20–30 in total. Use separate examples to develop the methods. Before opening the held-out cases, freeze what counts as a repair, how the reference outcomes will be derived from policy, what each method can see, and how answers will be scored. Include cases where the policy leaves several repairs open.
3. **Compare on equal terms.** Give ordinary replay and the cert-machine checker the same histories and the same information about the error location. Score the same case with snapshots alone, then with the command and then with the instruction. Where an earlier correction removes a dependency, test the effect of including its fallback rule. Change one field at a time so the difference can be attributed to that field.
4. **Score every case.** Report supported repairs, unsupported answers, appropriate requests for guidance and unnecessary refusals, with a denominator for each workflow. An unsupported guess still counts as unsupported when it happens to match the generating case. Mark which guesses were actually wrong. For ambiguous cases, retain two policy-compatible histories that give different repairs.

## Decision after Stage 1

**Expand** when a held-out case changes a concrete engineering decision and the evidence can be replayed. Examples include a fallback instruction that makes a booking change safe to automate, or a plausible refund that ordinary replay accepts and the checker shows to be unsupported. A tie also qualifies when the comparison identifies which logged fields let ordinary replay recover safely.

**Pause** if cert-machine certifies a wrong repair. Preserve the case and investigate before increasing scale. If Stage 1 yields no actionable difference, report that finding and close the small study.

## Stage 2 — test the decision on fresh cases

Use the Stage 1 decision to select additional, independently authored workflows or cases. Freeze the scope and scoring rules before opening them. The intended release is a short guide to which fields an agent should record, when ordinary replay suffices, and when an operator needs to supply a missing instruction. Publish the case-level evidence, comparison code and replay instructions alongside the guide.
