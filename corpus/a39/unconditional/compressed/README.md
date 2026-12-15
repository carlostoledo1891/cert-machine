# A(39, 12, 7) = 21 in Lean

The [closed theorem](Optimum.lean) proves that a binary code of length 39, minimum Hamming distance 12 and constant weight 7 has at most 21 words, and that 21 words are attainable. The [original specification](../../review/lean/a39/A39/Base.lean) quantifies over functions from 39 coordinates to Booleans.

The [kernel report](records/axioms.txt) reads

```text
A39.optimum_21 : A39.Optimal 21
'A39.optimum_21' depends on axioms: [propext, Classical.choice, Quot.sound]
```

There are no hypotheses on the theorem. The proof requires no native evaluation axiom, extra postulate or unfinished proof. See the [mathematical argument](PROOF.md).

## Replay from source

Use Lean 4.35.0 via elan, Git, Bash, shasum and the [pinned Lake dependencies](../../review/lean/a39/lake-manifest.json). The first Lake command needs network access for dependencies and the mathlib cache. From the extracted `A39-Lean-21` directory run

```bash
shasum -a 256 -c SHA256SUMS
(cd review/lean/a39 && lake exe cache get)
bash unconditional/compressed/replay.sh
```

For a faster replay on computers with enough memory for three concurrent Lean processes, prefix the last command with `A39_PARALLEL=1`. The script creates a new output directory and builds the local modules from the specification through the final theorem. It checks two deliberately damaged inputs and compares Lean's final type and axiom list with the recorded output. The search certificates are included as Lean sources. The replay needs no search program. Allow several gigabytes of temporary space in addition to the Lean installation and mathlib. The original verification ran on a Mac with 16 GB of memory. A simplifier warning about the exponent 231000 in [Reject.lean](Reject.lean) is harmless. The proof reasons about individual bits there and the closed checks use kernel arithmetic.

## What to inspect

- [Witness](../../review/lean/a39/A39/Witness.lean) supplies the 21 codewords. [Reduction](../../review/lean/a39/A39.lean) and the [grid theorem](../Grid.lean) leave the two-by-three array.
- [Jobs](../Jobs.lean) connects the upper bound to 17,298 inputs. [Transport](Transport.lean) proves that the checked permutations carry them to the certified graphs. [AllRoutes](AllRoutes.lean) covers the original list.
- [Columns](Columns.lean), [Tiles](Tiles.lean) and [Represent](Represent.lean) establish the matrix construction. [Packed](Packed.lean) proves the search invariant. [Literal](Literal.lean) turns strings into Lean values for the kernel to check.
- The 61 search modules prove 639 grouped rejections. The seven groups of representatives have sizes 4,935, 3,498, 996, 394, 46, 21 and 10. The [negative tests](Controls.lean) verify rejection after deleting a required branch or substituting a constant for a permutation. Their [axiom report](records/controls.txt) is separate from the theorem.

## Optional export audit

For a second inventory of the dependencies, use the absolute directory printed at the start of the replay in place of `OUTPUT_DIRECTORY`. This step uses the distribution's `leanexport` and Python 3.

```bash
bash unconditional/compressed/export.sh OUTPUT_DIRECTORY
```

The script exports the transitive dependencies of the single root theorem. It compares the [inventory](records/export.txt) and [SHA-256 digest](records/export.sha256) with the recorded ones. The inventory checks which axioms occur in the term export. Lean's kernel performs the typechecking during the source build. The inventory itself does not typecheck the proof.
