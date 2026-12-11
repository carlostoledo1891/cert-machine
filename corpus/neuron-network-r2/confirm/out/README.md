# confirm/out: dry runs of the PREREG-R2 confirmation runner, before the seal

Dry runs on UNTRAINED networks and 120 synthetic inputs; no Fashion-MNIST test file was opened (PREREG-R2, "What had
been seen before the seal").

- dry-1: 2026-12-11T11:38Z to 12:47Z. Three runner bugs found and fixed (the pass folder, gzip's mtime argument, RC9
  picking a REFUSED certificate); resumed twice; seed-9001.partial-1 kept. Exit 0.
- dry-2: 12:50:13Z to 13:09:01Z, with the sealed code: every stage ran, 23 of 23 controls fired, exit 0.
- guardtest-1, guardtest-2: the seal guard's refusals (no seal commit; a commit without PREREG-R2.md).

Committed here: each run's top-level logs and summaries and its stages/ folder. Everything else (the untrained
exports, control bundles, per-query files; about 180 MB) stays on the Mac and is listed with its sha256 in
INVENTORY-dry-1.sha256 and INVENTORY-dry-2.sha256. The files that name a local home folder (context.json and the
rule_b input files) are listed there and not committed.
