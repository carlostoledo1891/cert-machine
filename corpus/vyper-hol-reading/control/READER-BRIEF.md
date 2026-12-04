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
  `corpus/vyper-hol-reading/control/post.txt` (line numbers `[n]` are that file's). Hash the files you read with
  `shasum -a 256` and list the hashes.

**Verdict words.** For each clause give exactly one: **MATCH** (a theorem at the pin says what the clause says),
**STRONGER-IN-POST** (the clause states more than a theorem says, or omits a hypothesis or an alternative that the
theorem has), **WEAKER** (the theorems say more than the clause). Justify each with the theorem or definition
quoted, its file and line at the pin, and the post's words. If a reading cannot establish something (for example
because it would need a build), say so in the justification and still give one word. A STRONGER-IN-POST is a
statement about wording, not about whether the proof is right.

**Output.** One Markdown document: the files read and their hashes; a summary table (clause, word); then one section
per clause. No recommendations, no opinion of the authors. Return the document as your final message.

## The clauses

Read each clause in the post file at the line given.

| row | the clause (post line) | read against |
|---|---|---|
| C1 | [5] "a machine-checked correctness proof of the Vyper smart-contract compiler" and [8] "verified vyperlang/vyper as it exists in production" | the object the theorems quantify over: which compiler, which Vyper version, which parts of it |
| C2 | [8] "Because the theorems are about the Python program itself, no part of the released vyper executable is left in the trusted base." | the object the theorems are about, and what the dossier says is outside them |
| C3 | [10] "the compiler theorem automatically carries those guarantees down to the executed bytecode" | the hypotheses a user must establish for each call, and the alternatives in the conclusion |
| C4 | [10] "A compiled call may still stop early for lack of resources, such as gas or stack." | the alternatives in the conclusion of the call theorem |
