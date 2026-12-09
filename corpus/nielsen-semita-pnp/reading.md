# Lane F: a reading by hand of the claimant's Lean file

Written 2026-12-09T01:52:56Z (date -u), after the run (the pod reported complete at 01:49:09 UTC on 9 December 2026). Read by
Claude (Anthropic's model) in the operator's session. A reading is not a decision: nothing here is CERTIFIED or
REFUTED by it (rule I1).

## What was not checked

- The paper (Nielsen_Semita_P_eq_NP.tex and its PDF) is not read for correctness: its Section 7 geometry, the Hopf
  encoding of 3-SAT, the irrational holonomy and the spectral contraction are not assessed here.
- Whether the file's StandardTMModel, ClassP and ClassNP agree with the textbook classes, and Cook-Levin for that
  model, are not assessed. The theorem of lane K is about the file's own definitions.
- https://philpapers.org/rec/NIENEF answered 403 and was not read.
- The reading rests on one reader. The two readers of the record (instruments/nielsen-pnp/) parse the table below;
  they do not read the claimant's file.

## The file read

NielsenSemita_P_eq_NP.lean at commit feec95d52cd42f1dee20d79fd010d13c5e72eb05 of
https://github.com/startigerjln/P-vs-NP-where-P-NP---Nielsen-with-work-from-Semita, sha256
005bfa878e5364ffea5496eb4e6983635414cfc2a343c2e4d1472f5c8b1f0aea, 930 lines (PROVENANCE.json). It is not copied here:
the repository carries no licence. Every declaration that mentions PEqNP was found with grep and read.

## The theorems that conclude PEqNP

| theorem | line | concludes | its hypotheses that are not data | with no hypothesis |
|---|---|---|---|---|
| `P_eq_NP_via_no_boundary_escape` | 336 | PEqNP M | h_cook_levin : M.SAT ∈ ClassP M → PEqNP M; h_bridge : UniformCollapse L → M.SAT ∈ ClassP M; h_no_esc : NoBoundaryEscape E C | no |
| `discharge` | 558 | PEqNP w.M | w : SpectralGapWitness, whose fields include h_cook_levin, h_bridge and h_gap : AllBoundaryCharged E C H | no |
| `discharge_from_propertyT` | 722 | PEqNP w.M | w : PropertyTDischargeWitness G, whose fields include h_cook_levin, h_bridge, h_propT, conn and h_no_inv | no |
| `P_equals_NP_conditional` | 735 | PEqNP M ∧ ∃ K, … | h_cl, h_br, hT : HasPropertyT G, conn : SpectralConnection S G, h_no_inv | no |
| `StandardTM_P_eq_NP_conditional` | 754 | PEqNP StandardTMModel ∧ ∃ K, … | h_cl : SAT3Language ∈ ClassP StandardTMModel → PEqNP StandardTMModel; h_br : UniformCollapse L → SAT3Language ∈ ClassP StandardTMModel; hT, conn, h_no_inv | no |

Five theorems conclude PEqNP; none does so with no hypothesis, and each takes a Cook-Levin hypothesis (SAT in P
implies P = NP) and a bridge hypothesis (UniformCollapse L implies SAT in P), directly or as a field of a witness.
The file's header says the same: "the Lean kernel certifies the conditional reduction" (lines 19-23). The three
theorems of its Section 13 (absence_does_not_refute, absence_does_not_prove, absence_settles_nothing, lines 823-835)
are about a predicate named certified; none concludes PEqNP, and the five theorems above come before them in the
file and cannot use them.

## Why lane K's theorem decides what the Lean file adds

L is a parameter. With one stage holding every formula, UniformCollapse L holds at once, and h_br is then the
statement SAT3Language ∈ ClassP StandardTMModel itself. With a one-point space, a trivial charge and spectrum, and
G the one-element group (Property (T) by the file's own finite_group_has_propertyT, line 452), every remaining
hypothesis is met. Conversely the file's own chain turns its hypotheses into SAT3Language ∈ ClassP StandardTMModel.
Lane K's theorem, Audit.hypotheses_iff_sat3_in_P, states this equivalence and was accepted by two kernels.

## A later commit, read and not built

The repository moved after the pin. Commit 18c0cb90cd60 (2026-12-09T01:34:21Z) changes the paper only. Commit
5b6a234d4ade7f6e7cd248b5dad36147ebdfcd87 (2026-12-09T01:48:58Z, after the seal at 01:44:09Z) changes the Lean file
(sha256 ff258da7f4b498fe17f4bc569a545cf22ae153cb75d2cf9564b5932705ebe31d, 1,010 lines): push_neg becomes push Not,
and a Section 8B adds discharge_from_compact_averaging (line 783) and StandardTM_compact_conditional (line 795). The
latter keeps h_cl and h_br and replaces hT, conn and h_no_inv by one hypothesis, haar, which states eigMod x < 1 at
every boundary point. Seven theorems of that file conclude PEqNP, none with no hypothesis. The trivial choice above
has no boundary point, so it meets haar as well; this is read, not built or kernel-checked here.
