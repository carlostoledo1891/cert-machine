# Reader brief — the post against the statements

You are one reader of a statement-fidelity reading. Work alone: do not look for other readings, notes or discussions
of this proof, and do not open any file of this repository other than the ones named here.

**Rules.**
- Read files as text only. Do NOT build, run or execute anything from the clone (no holbuild, Holmake, make, python
  or shell scripts of theirs). Use only read tools (cat, grep, sed, wc, git show / git log inside the clone).
- No network.
- The statements are in the clone `~/Projects/vyper-hol-scout/dossier-35a5eb12` (verifereum/vyper-hol at commit
  35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa; check with `git rev-parse HEAD` first and say what it printed). The
  dossier in the repository is `tools/statement-dossier/*.md`; the headline theorems are in
  `lowering/e2eModsDeployedScript.sml` and `lowering/e2eDeployedScript.sml`; follow definitions as far as a clause
  needs.
- The dossier as served is `corpus/vyper-hol-reading/sources/sequent-research-vyper-compiler.html` and the post is
  `corpus/vyper-hol-reading/sources/sequent-news-vyper-compiler-proof.txt` (line numbers `[n]` are that file's). Hash the files you read with
  `shasum -a 256` and list the hashes.

**Verdict words.** For each clause give exactly one: **MATCH** (a theorem at the pin says what the clause says),
**STRONGER-IN-POST** (the clause states more than a theorem says, or omits a hypothesis or an alternative that the
theorem has), **WEAKER** (the theorems say more than the clause). Justify each with the theorem or definition
quoted, its file and line at the pin, and the post's words. If a reading cannot establish something (for example
because it would need a build), say so in the justification and still give one word. A STRONGER-IN-POST is a
statement about wording, not about whether the proof is right.

**Output.** One Markdown document: the files read and their hashes; a summary table (clause, word); then one section
per clause. No recommendations, no opinion of the authors. Return the document as your final message.

## The post, quoted (every line a row uses)

- [5] "We have completed a machine-checked correctness proof of the Vyper smart-contract compiler (vyper-hol) in the
  HOL4 theorem prover, built over our Verifereum 1.2.0 specification of the Ethereum Virtual Machine and proved using
  an internal version of Alan. Spanning 2.92 million lines of HOL4 across 10,102 theories — 88,078 machine-checked
  theorems and 9,083 definitions with zero unproven assumptions — the proof establishes that any single-module Vyper
  contract accepted by the verified compiler pipeline executes on the EVM with the exact behavior specified by the
  formal semantics of the Vyper language."
- [6] "Across four end-to-end theorems — covering contract deployment (e2e_deploy_correctness_deployed), arbitrary
  runtime calls (vyper_call_correct_deployed), and gas sufficiency for both deployment and calls
  (e2e_deploy_gas_sufficient and vyper_call_gas_sufficient_deployed), together with multi-transaction composition
  (transaction_sequence_correct) — properties proved at the Vyper source level now hold all the way down to the
  deployed EVM bytecode, closing the gap between source-level verification, such as our Curve StableSwap-NG bounded
  no-theft proof, and the machine code that actually runs on Ethereum."

## The clauses

| row | the clause (post line) | read against |
|---|---|---|
| F2 | [5] "zero unproven assumptions" | what can be established by reading: admitted steps, oracles and added axioms in the files at the pin, and what the dossier says a check reports. The reader says what a reading cannot establish. |
| F10 | [6] "gas sufficiency for both deployment and calls" | the two gas theorems: what they bound and under which conditions |
