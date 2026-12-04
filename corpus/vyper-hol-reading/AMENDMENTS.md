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

## A1 — 2026-12-04T03:47:02Z — a control reading by the second kind of reader (added before either real reading is seen)

The pre-registration plants its two control clauses for a reader "of the same kind as the first" only. The second
reader is of another model family, so its kind had no control. Added, on the operator's word of this hour that the
second family may be used further: the same control brief and post copy (`control/READER-BRIEF.md`,
`control/post.txt`, unchanged) go to a fresh reader of the second family. Expected words, as sealed: C2
STRONGER-IN-POST, C4 MATCH. If it does not return them, the second reader's table is not used and the FID row is
REFUSED for want of a second admitted reader. Neither real reading has been returned or seen at this time.

## N2 — 2026-12-04T03:50:24Z — the second reader, named (on the operator's word: "name the model in the record")

The pre-registration and amendment A1 say "a reader of another model family" and "the second family". That reader
is **gpt-6.2-astra** (OpenAI), run through the Codex command-line client v0.171.0-alpha.13 at reasoning effort
"xhigh", in a sandbox that reads the disk, writes only its own work folder and has no network (the model and client
lines are read from the run's own log). The first reader and the first control reader are fresh Claude agents
(Claude Fable 5.2, Anthropic). The second reader's real reading started at 2026-12-04T03:41:40Z; its control
reading (A1) was started after A1 was committed. Neither real reading has been returned or seen at this time.
