# PREREG-CIRC matrix: what is in git and what is not

The 14 cells were trained by run_matrix.py (seal commit 225a9dfc) on 2026-12-11 between 05:01Z and 07:01Z, and run
through side A (pipeline_cell.sh) and side B (code/checkb/run-primary.sh, run-cells.sh).

**What is not in git.** The full matrix is 787 MB in 28,894 files, too large for this repository. Every one of those
files is listed with its sha256 in INVENTORY-<cell>.sha256, one per cell, so nothing here can be swapped unseen.
- **Everything is committed for the primary cell,** XOR-2 at r = 3/8 (XOR-2_r3-8.attempt-1/): training data,
  exports, every certificate, both side-A attempts and the controls files.
- **For the 13 secondary cells, only these are committed:** per cell, manifest.json, frozen-cell.json and the side-A
  count and pipeline log; per fit, fit.json, export.json, frozen.json, standing.json, summary.json and match.json.
  (fidelity.json is committed for the primary cell only; for the others it is pinned by the inventory.)
- **Left out, held on the operator's Mac and pinned by the inventories:** the training sets (*.f32), the robustness
  and match certificates (robust.* and match.* jsonl), verify-a.json (r* detail) and the per-fit logs.
- **Re-deriving them.** The training sets re-derive with make_data.py. The certificates re-derive with verify_circ.py:
  verifier A is deterministic, and no secondary query was REFUSED, so the 1 s cap did not bind.

Note (2026-12-11): in the 63 side-a/attempt-1 steps.log files of the primary cell, the home folder in the tracebacks of the r* failure (amendment 2) was written as ~ before commit; INVENTORY-XOR-2_r3-8.sha256 lists the bytes after that edit.
