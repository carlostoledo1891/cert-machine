# The symmetry hint: what happened, against the plan

Written 2026-12-19 after the 15 runs, beside `symhint_plan.md` (committed before the first run and not changed since).
Rows: `pod_runs.csv`, experiment `symhint`, runs `pod8-*`. Final reports: `symhint_reports.jsonl`. Answers:
`answers/pod8-*.json`. The code of the one solved run: `symhint_code/pod8-fs81181/`.

**Result.** 1 of 15 solved: Claude Fable 5.2 on finish-81-18, in 691 seconds (graded 36 of 36, 630 pairs; an
independent recheck agreed). Opus 5.5 0 of 5, Gemini 4 Argon 0 of 5, Fable 1 of 5.

**Departures from the plan.**
- The machine. EU-RO-1 had no cpu5c pod, so the runs used a cpu5c pod in EUR-IS-1: an AMD EPYC 9575F host,
  8% busy when checked before the first run (earlier Claude runs: EPYC 4564P; earlier Gemini runs: Threadripper
  7960X). Each run still had two physical cores to itself. The pod ran about 65 minutes (about US$1.22).
- The batches. Batch-two runs started as soon as batch-one runs freed their cores, never more than eight at once.
- One run stopped by budget. Gemini on finish-81-18 reached the US$2.20 cap at 26 minutes and sent no final
  message; as planned it is reported as stopped by budget, not as a failure, and was not rerun. Its answer file
  held the 18 given sets. Gemini's five runs cost US$8.10 in all.
- Grading. My first run list gave the 97-point tasks sets of 10; I corrected it to 11 from the registry before any
  97-point run was graded.
- Rule slips, from the agents' own reports: one Opus run started a local python3 that ran nothing and stopped it;
  one used pkill once, limited to its own user. No Gemini run killed processes by name.

**What the runs showed about the hint itself (learned after the runs).** The sentence told the models to look for
permutations that map the given family onto itself. nauty finds none: with the points that lie in only one given set
set aside, the given part of each of the five tasks has an automorphism group of order 1 (the full hidden families
have 1, 1, 5, 12 and 12). Every run's transcript or report shows it searching for such symmetries; the fourteen that sent a final report
say the given sets have none, and all but Fable's solve went back to searching. GPT-6.3 Astra's symmetry
solves used a different thing: a partial symmetry, a relabelling that maps some given sets onto others and the rest
onto sets still missing, that is, a symmetry of the complete family guessed from a part that has none. One Gemini
run (finish-97-23) found such a partial symmetry of order 3 as its time ran out. The one solve did not use a
symmetry of the given part either: Fable showed by counting that the complete family, read with sets as points, is a
2-(41,5,1) design with one block removed, enumerated the cyclic such designs over Z_41, and fitted the 18 given sets
into one of them (`cyc.py`). Its answer is isomorphic to the hidden family (nauty; 5 automorphisms each) but is not
the same sets.

So the experiment tested "being told to look for symmetries of the given part", which the given parts do not have;
it did not test the skill GPT used. A sharper sentence would point at a symmetry of the complete family.
