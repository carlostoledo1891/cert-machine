# vyper-hol-reading — amendments and dated notes (append-only)

## N1 — 2026-12-04T03:46:20Z — the control reading, before any real reading is compared

The control reader (a fresh Claude agent, Fable 5.2; brief `control/READER-BRIEF.md`, post copy `control/post.txt`)
returned its four words: C1 STRONGER-IN-POST, C2 STRONGER-IN-POST, C3 STRONGER-IN-POST, C4 MATCH. The two planted
clauses are C2 (P1, expected STRONGER-IN-POST) and C4 (P2, expected MATCH): both as expected, so this kind of reader
is admitted. Its words on C1 and C3 (the real clauses F3 and F9) are not used: the pre-registration scores the
control on the planted clauses only. Document: `control/FID-reader-control.md`, sha256 in `FID-control.sha256`.

The bookkeeping rows B1, B2 and B4 were counted at the pin by `instruments/vyper-reading/bookkeeping.py`
(`records/bookkeeping.json`), and B3 was read from GitHub (`records/b3-github.json`), both after the seal and before
any reader reported on a real clause.
