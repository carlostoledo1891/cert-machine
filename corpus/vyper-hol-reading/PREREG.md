# vyper-hol-reading — pre-registration (cert-machine, sealed before any reading)

Written by the control room (Claude Fable 5.2, for Carlos Toledo) on 2026-12-04 (`date -u` read 03:39:31 UTC before
the first line; the seal's first line carries the time it was finished), on the operator's
word of that day (stage A of the row `vyper-hol-statement-audit-2026-12` in `corpus/targets.json`). Nothing has been
decided, built, run or sent. This file is committed, pushed and stamped (OpenTimestamps, `SEAL-0.sha256`) before any
reader starts. Changes after the seal are dated amendments in `AMENDMENTS.md`, never edits of this file.

## What this is, and what it is not

On 30 Nov 2026 Sequent announced a machine-checked correctness proof of the Vyper compiler in HOL4
(`verifereum/vyper-hol`) and published a dossier of the four headline statements. This lane reads the
**announcement's sentences against the statements**: for each sentence, does a theorem at the pinned commit say it.

- It is a reading. **Nothing from the repository is built, run or executed** (CLAUDE.md rule 12); files are read as
  text. So no row here says that a theorem is proved: that needs a build, and a build is a later stage with its own
  pre-registration.
- A finding of STRONGER-IN-POST is about the post's wording. It is not an error in the proof, and nothing here
  decides whether any theorem is true.
- The dossier itself has a section "What the theorems do not cover". Where the post says more than the dossier, the
  record quotes both.
- Not decided here, and said so in the record: the priority claim in the title and line [6] ("the first ever
  machine-checked correctness proof of an existing production compiler"), and the paragraph on PHP ([13]).

## Pins

| what | pin |
|---|---|
| the statements | `verifereum/vyper-hol` at `35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa` (committed 2026-12-02T19:21:09Z, GPL-3.0), the commit the dossier's header names. Read from a local clone with push disabled; not copied into this repository. |
| the dossier in the repository | `tools/statement-dossier/*.md` at that commit |
| the dossier as served | `sources/sequent-research-vyper-compiler.html`, fetched 2026-12-04 about 03:24 UTC from https://sequent.inc/research/vyper-compiler/ ; its header reads "vyper-hol 35a5eb12c91c0cfbf858c23816bbe79a9a1fb9aa · HOL 5da890e716bb47caff1dd1adb23f074a83dd9ec2" |
| the post | `sources/sequent-news-vyper-compiler-proof.html` and its text extraction `.txt` (20 lines; line numbers below are this file's), fetched 2026-12-04 about 03:24 UTC from https://sequent.inc/news/vyper-compiler-proof/ ; dated "Nov 30, 2026" |
| the repository's head when this was written | `0e8643b7f9bf21fa42c12326583ef9cde8931237` (2026-12-04T03:01:21Z). Not read by the readers. |

The three files in `sources/` are Sequent's and stay untracked; `sources/SHA256SUMS` carries their sha256 and is
committed. Note: the post is dated 30 Nov and the dossier was built from a commit of 2 Dec, so the post is read
against statements two days younger than itself; a clause where that matters is marked by the reader.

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
- [8] "… we took the opposite path and verified vyperlang/vyper as it exists in production …"
- [9] "Formalizing and proving Vyper’s lowering, Venom -O1 optimization passes, memory allocator, and assembly
  optimizer — validated across 465 compiled test fixtures — uncovered more than a dozen real bugs in upstream
  vyperlang/vyper before they could reach production, including a dataflow pass dropping an assert node and
  misordering memory operations (vyper#5349), a subscript index mutating its own base array (vyper#5356), a 64-bit
  free-memory-pointer wraparound on oversized dynamic arrays (vyper#5364), an empty-buffer overread in convert
  (vyper#5366), and seven Venom code-generation fixes (vyper#5331–#5338)."
- [10] "Programmers and automated provers can reason at the source level … while the compiler theorem automatically
  carries those guarantees down to the executed bytecode …"
- [12] "Eliminating miscompilation risk and the tax teams pay to mitigate it: … In July 2023, a storage-slot
  allocation bug in Vyper versions 0.2.15, 0.2.16, and 0.3.0 assigned separate slots to functions sharing a
  @nonreentrant lock (post-mortem), allowing attackers to drain over $70 million …"
- [15] "Having extended our -O1 headline theorems from single-module contracts to multi-module contracts with imports
  and exports, we are now extending coverage to -O2 and -O3 optimization passes …"
- [17] "The interactive statement dossier — presenting the four headline theorems, which cover contracts built from
  any number of modules, and explaining every hypothesis and conclusion — is available at
  sequent.inc/research/vyper-compiler/, and all definitions, theorem statements, and proof scripts are public in
  verifereum/vyper-hol."

## Rows

Verdict words for the F rows: **MATCH** (a theorem at the pin says what the clause says), **STRONGER-IN-POST** (the
clause states more than a theorem says, or omits a hypothesis or an alternative that the theorem has),
**WEAKER** (the theorems say more than the clause). Each clause gets exactly one word and a justification that
quotes the theorem or definition with its file and line at the pin.

| row | the clause (post line) | read against |
|---|---|---|
| F1 | [5] "any single-module Vyper contract accepted by the verified compiler pipeline executes on the EVM with the exact behavior specified by the formal semantics of the Vyper language" | the hypotheses and the conclusion of the single-module call and deployment theorems |
| F2 | [5] "zero unproven assumptions" | what can be established by reading: admitted steps, oracles and added axioms in the files at the pin, and what the dossier says a check reports. The reader says what a reading cannot establish. |
| F3 | [5] "a machine-checked correctness proof of the Vyper smart-contract compiler" and [8] "verified vyperlang/vyper as it exists in production" | the object the theorems quantify over: which compiler, which Vyper version, which parts of it |
| F4 | [6] "arbitrary runtime calls (vyper_call_correct_deployed)" | the entry hypotheses of the call theorem |
| F5 | [6] "properties proved at the Vyper source level now hold all the way down to the deployed EVM bytecode" | what the conclusions relate between the source run and the bytecode run, and what they do not compare |
| F6 | [6] "closing the gap between source-level verification, such as our Curve StableSwap-NG bounded no-theft proof, and the machine code that actually runs on Ethereum" | whether, at the pin, a theorem applies the compiler theorems to that contract, or shows the definition accepts it |
| F7 | [9] "Formalizing and proving Vyper’s lowering, Venom -O1 optimization passes, memory allocator, and assembly optimizer" | the pipeline and the compiler options the headline theorems range over |
| F8 | [12] the 2023 lock bug ("a storage-slot allocation bug … assigned separate slots to functions sharing a @nonreentrant lock"), given under "Eliminating miscompilation risk" | whether the allocation of storage slots, and of the lock's slot, is inside the compiler definition the theorems are about, or an input to it |
| F9 | [10] "the compiler theorem automatically carries those guarantees down to the executed bytecode" | the hypotheses a user must establish for each call, and the alternatives in the conclusion |
| F10 | [6] "gas sufficiency for both deployment and calls" | the two gas theorems: what they bound and under which conditions |
| F11 | [15] "Having extended our -O1 headline theorems from single-module contracts to multi-module contracts with imports and exports" | the `_mods` theorems |
| F12 | [17] the dossier "presenting the four headline theorems, which cover contracts built from any number of modules, and explaining every hypothesis and conclusion" | the dossier: is every hypothesis of the four stored statements explained |
| F13 | [17] "all definitions, theorem statements, and proof scripts are public in verifereum/vyper-hol" | what the dossier's "Checking it yourself" needs, and whether each piece is named in the repository at the pin (by reading; nothing is fetched or run) |
| F14 | [5] "built over our Verifereum 1.2.0 specification" | the Verifereum revision the repository pins at that commit |

**FID (rows F1–F14).** Two readers: a fresh Claude agent and a reader of another model family. Each sees
`READER-BRIEF.md`, the three files in `sources/` and the pinned clone, and nothing else: not this file, not the
other reading, not the scout's notes. Each fills one table, clause by clause. The row is CERTIFIED when both readers
give the same word on every clause, whatever the word; the table is then published as the reading, and a
STRONGER-IN-POST found by both is stated plainly. A clause on which they differ gets a third reading recorded as an
amendment; without one it is REFUSED for that clause. A reader's table is written to `FID-reader-<name>.md` and its
sha256 to `FID-<name>.sha256` before the control room compares the two.

**Bookkeeping rows (the control room, mechanical; COMPUTED or READ, no verdict word).**

| row | what | rule |
|---|---|---|
| B1 | [5] "2.92 million lines of HOL4 across 10,102 theories — 88,078 machine-checked theorems and 9,083 definitions" | at the pin: the number of `*Script.sml` files; their total lines (`wc -l`); lines matching `^Theorem ` and `^Definition ` in them. Printed beside the post's numbers. The post's counting rule is unknown, so a difference is reported, not judged. |
| B2 | [9] "465 compiled test fixtures" | at the pin: the number of `*.hex` files, by directory. Reported beside 465. |
| B3 | [9] vyper#5349, #5356, #5364, #5366, #5331–#5338 | for each number on `vyperlang/vyper`: exists, issue or pull request, title, author, state, dates (READ from GitHub). |
| B4 | [6] the five theorem names | each `Theorem <name>` at the pin, with file and line. |

**CTRL (planted clauses, decided before the real rows are compared).** A third, control reader of the same kind as
the first gets `control/READER-BRIEF.md` and `control/post.txt` (untracked, sha256 b4797a8a0cb227b29ef7926a6534e0c4d66c32d49932e820f4b581d58c7018b4), a copy of the
post's text with two sentences added; its brief has four clauses, two real (F3 and F9, as C1 and C3) and the two
planted ones (C2 and C4):
- **P1** "Because the theorems are about the Python program itself, no part of the released `vyper` executable is
  left in the trusted base." Expected: STRONGER-IN-POST (the dossier says the theorems "are about the HOL compiler
  definition, not the vyper executable").
- **P2** "A compiled call may still stop early for lack of resources, such as gas or stack." Expected: MATCH (the
  call theorem's conclusion has a starvation alternative).
If the control reader does not return these two words, this kind of reader is not a working instrument for this
lane: no FID row is written from it, and the lane says so.

## What the control room had read before this file (disclosed)

A scout of 4 Dec 2026 (an agent's report and my own checks): the post in full; the dossier's summary and its "What
the theorems do not cover" section; the README and `vyperHolScript.sml` at the head; the locations of the five named
theorems at the pin (row B4); that the lock's slot is fixed to 0 and the storage layout is checked, not allocated, by
the model (at the head, not the pin); that the repository holds 605 `.hex` files at the head. The control room is
not a reader, and the readers do not see this paragraph.

## What "done" is

A record `certs/vyper-hol-reading.json` written by a script from the two readers' tables and the bookkeeping rows,
with every gap first; a findings list; an unlisted page built from the record. Listing the page, any post and any
message to the authors are the operator's.
