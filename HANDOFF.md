# HANDOFF — now

One page: what is in hand, what is next, what waits, what is owed. It is **overwritten in place** at every handoff,
never stacked; a session that changes the state of a task edits its line in the same commit.

- History: `HANDOFF-ARCHIVE-2026-Q4.md` (10 Oct → 2 Dec 2026) and `HANDOFF-ARCHIVE.md` (before 10 Oct). Grep them
  before re-deriving a fact; an item named there is open only if this page lists it.
- Private detail (lanes, people, money): the newest `notes/handoff-private-<date>.md`. Untracked; never staged.
- The rules are in `CLAUDE.md`; the how-to guides are in the session memory.

**First, every session:** `date -u` · list the RunPod pods (none should run) · `pmset -g batt` · free disk
(`df -h /`; remove merged agent worktrees under `.claude/worktrees/` first).

Updated 2026-12-02 ~19:04 UTC.

**A POD IS BILLING: `v2vs98piksq7e2`** (weight-edits session 1a; one H200 SXM, secure, US-NC-1, US$5.29/h; created
2 Dec 18:04:03 UTC; AUDIT_SHA bffa366e; ceiling US$32). It stops itself at its deadline, epoch 1796255510
(2 Dec 23:51:50 UTC), and deletes itself 840 s later; the desk deletes it when the phase is `complete`, or at the
deadline + 900 s. Pull: `python3 tools/weight-edits-watch.py v2vs98piksq7e2 corpus/weight-edits/runs/1a --deadline
1796255510` (one pull per 5 minutes; it exits when the desk has something to do; read the RunPod balance at each
exit). After the last pull: delete the pod, confirm with `get-pod` (404), read the billing, write
`corpus/weight-edits/spend.json` (`{ "pods": [{ "usd", "session", "pod" }] }`), then `record.py dev`.

## In hand

**Weight-edit lane** (the operator's focus since 1 Dec; the whole RunPod top-up goes to it). We are the claimant:
edits to Qwen3.5-27B from the declared family F0, judged by our graders on sealed test sets.
- Sealed 1 Dec: the rules (`notes/weight-edits-2026-11-29/PREREG-draft.md` + `.ots`), the code
  (`corpus/weight-edits/CODE.sha256`), the public dev draw. Agent round 1 done at US$0 (d22904f31): session 1a's queue
  is base, R0 and five slots (`corpus/weight-edits/ROUND1-SLOTS.json`).
- Amendment A1 (2 Dec, f7a720b7, before the draw): the rules said the sealed sets' timestamp proves the salt was fixed
  before any candidate other than R0 existed; round 1's twelve definitions were committed before the draw (the desk's
  error). What holds: the salt is fixed before any candidate is EVALUATED and before any test answer. The rules as
  sealed are kept byte for byte in `PREREG-sealed-2026-12-01.md` with their proof; the amended file is stamped again.
- Money: RunPod balance US$160.09 (2 Dec, no pod). His word: try to fit the whole program inside it; he tops up
  again if needed. The sealed ceilings add to US$262 (dev 95, session 2 110, session 3 57) and are maxima: after
  session 1a, project the rest from its measured cost and tell him before session 2.
- **THE ONLY FOCUS** (his word, 2 Dec: "Weights Lane focused only. We must run and deliver this project as soon as
  possible"). Next, in order:
  1. Done 2 Dec 17:31 UTC: his sealed draw. `corpus/weight-edits/SEALED.json` (hashes and counts only), `test-1.tar.enc`
     and `test-2.tar.enc` are committed with the OpenTimestamps proof `SEALED.json.ots` (pending until `ots upgrade`).
     The desk checked what it can without a passphrase: both ciphertexts hash to the record, the draw script is the
     sealed `draw_sets.py` (0c6dab3d…), the dev pin is `dev.json`'s, and the draw is after amendment A1.
  2. Desk, in hand: session 1a (ceiling US$32, inside the approved budget). Its manifest is
     `corpus/weight-edits/sessions/1a.json`. Amendment A2 (2 Dec 18:03 UTC, before the create): the six candidate files
     of 1 Dec carried four desk fields that `family.py` refuses, so the pod would have refused every candidate; they are
     now the proposers' own bytes (identities and keys unchanged). The balance is read at each hand-back of the desk
     loop `tools/weight-edits-watch.py`, not at every pull. `run.sh` was rehearsed at the desk against stand-ins
     (US$0, seal clean); `setup.sh`, the engine and the torch reader still run for the first time on the pod: fix a
     fault in the same turn. `spend.json` is written when the pod is deleted.
  3. The lane page `/weight-edits/` is live but UNLISTED (his go, 2 Dec 19:04 UTC): not in the sitemap, the reports
     index or any hub. Refresh it when the lane's state moves: `node tools/weight-edits-live-records.js` (add
     `--log "…"` only when a stage, a count, a seal or the billed total changed), `node tools/build-weight-edits-live.js`,
     `make page`. It shows no practice result and no account balance, and it does not link the candidate files (two
     proposers' rationales quote numbers of the unannounced audit). On the day the page is LISTED, a heads-up e-mail to
     the paper's first author (draft here, he sends).
  4. Round 2 (four slots) → sessions 1b (US$35) and 1c (US$28) → freeze `FINALISTS.json` (the second model reads it)
     → session 2 (US$110) → session 3 (US$57) if anything passes → the outside-replay invitation.

**Housekeeping** (plan and evidence in the private note `notes/housekeeping-plan-2026-12-02.md`).
- Phase 0 done 2 Dec (4ab6297e, 10e69e92, 957fd0d0): `.git` 2.8 → 1.1 GB, dead files out, the battery honest
  (ZQ rows skip when their clone is absent; the self-audit and dReal re-pinned).
- Phase 1 done 2 Dec (108c76b8): this page, a short `CLAUDE.md`, eight private guides, a 29-line memory index.
- Phase 2, first round, done 2 Dec: ONE battery list (`tools/batteries.js`, read by `make test` and the control build;
  `make test` runs side by side: 257 rows in 21 min, was 42; `ONLY=word` runs a subset) · checks exit 1 for a fact and
  3 for a page-quality measure that moved, a report that never blocks (`tools/lib/verdict.js`; measure, render, style,
  grammar, copy, home, wiring) · the one-page Chrome gates run only when their page moved (`make page` with nothing to
  build: 14 s, was about 90) · no commit hash in hub footers (the build stamp is `/machine/log.html`) · the eviction
  check reads a flag instead of every tracked file · the completeness check found four battery files nothing ran (two
  are rows now, two are declared not run in `tools/batteries.js`).
- Parked on his word (2 Dec: finish, then the weight-edit lane), each for a later go: the rest of Phase 2 (one page
  registry so a new report is one entry; frozen and unlisted pages pinned by sha256 instead of re-measured; report
  birth dates stored; no gates inside the /grammar/ build) · Phase 3 records that do not cascade (stamps outside
  pinned bytes; one pin module; a battery result cache) · Phase 4 growth (a lane is one folder with a manifest; big run
  outputs as release assets with a sha256 manifest). No history rewrite in any phase.
- Standing notes from the battery, not failures: `grammar` (unstanding 38, baseline 36); `measure` (three improved
  numbers on pages whose bytes did not change wait for `--accept-better` after a look).

## Next, when there is room

- **After the top-up, on pods** (each under its sealed ceiling): Navier–Stokes unforced (A3 = the pod's start
  conditions, then cpu3m 16/128/200, ceiling US$25, `instruments/ns-unforced/run-pod.sh` at the sealed commit) ·
  Erdős #1038 (A2) · Erdős #189 Comparator · Qwen self-rewriting arm D.
- **With the second model:** second FID readers for ns-unforced, modular-bootstrap and erdos1038; R(3,10) lines D
  (G33 part b), E (W1j), F (H4) and the second reading of G33 part a; rebuild `/r310/` at the next gate.
- **On the Mac, free:** Grad conjecture A6 for LS A–C and IS, then the Grad page (draft on branch
  `worktree-agent-a7ff00fad415a0fc8`; rebuild it with the A3 results before publishing) · Erdős #1038 middle/K/ledger
  (about 24 h).
- **Quantum ground-energy certificates** (`qmb-ground-energy-2026-11`): scouted OPEN, Phase A built; waits for his go.

## Waiting on others

- grh-lean issue #8747 (no reply) · HOL4 pull request #2228 (ready for review; his reply posted 1 Dec) ·
  formal-conjectures #7706 (Palomar link suggested 2 Dec) · OEIS, the Tao registry: nothing owed.
- Grants sent 29 Nov: AI for Math seed ×2, Anthropic AI for Science, BlueDot Rapid. If both seed grants are funded,
  the first drops to 50% FTE as its Personnel line promises.
- His GitHub Sponsors listing: when it is public, a "Fund the next run" link beside the forecast and
  `.github/FUNDING.yml`.
- Qwen self-rewriting: Stages 1 and 3 sent to the first author, not announced; owed after his answer: the short reply
  and a report page.

## Parked, paused, dropped

- Parked: VP ≠ VNP phase 3 (one pod-hour from done: `corpus/vp-vnp/lean/n6/README.md`; the SEAL-2 stamp still needs
  `ots upgrade`) · R(8,18) · Claim Court.
- Paused: BlueDot series (only if funded) · Erdős #189 Mac rows (need 13 GiB of disk).
- Stopped on cost, final: the RH/GRH statement judge S1 (no verdict; page and record say why).
- Dropped: AdderBoard.
- Frozen (not on disk): Machinidae. Other frozen and private lanes: the private note.

## Owed (small, each checked against the files on 2 Dec unless marked)

- `certs/delta3-hol4.json`: the shelf record for δ₃ in HOL4 does not exist yet.
- `/eth/` still says "merge pending" for two complexitylib pull requests merged on 6 Nov.
- Alpöge record: `ots upgrade` on `corpus/alpoge-grh/timestamps/`, then a rebuild so the page says what the chain
  confirms (not re-checked).
- Stale lines in `tools/build-control.js` (near 270) and `tools/certs-shelf.js` (near 168) (not re-checked).
- Counts that disagree across pages (not re-checked): `/cv/` registry asterisks against `corpus/recognition.json`;
  `outreach/resume/resume.md`; the self-audit page's table (98) against its text (97); the landing's 89.55% against
  the report's 89.5%.
- The Lean–HOL4 bridge's prior-art scout is written (private notes); its `corpus/targets.json` row is not added.
- Two published Zenodo records still carry the retired title (`corpus/zenodo.json` titleLag.howToClose): his action.
- His: re-send the 1 Dec e-mail reply to the outside reader of /vp-vnp/ (optional).

## The rule for changing front

A front is worth another run while the marginal run still moves one of three numbers: **discovery yield** (new
certified objects nobody holds), **instrument yield** (bugs found, capability gained) or **audience yield** (a
certified artifact placed in front of the right reader). Estimate them before the run, from the structure of the
corpus. Whatever you build, calibrate it against a case with a known answer and give it a red control that can fire.
