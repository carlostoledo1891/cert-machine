# Clean-machine repeat of the never-solved finish tasks: plan written before the first run

Written 2026-12-19T01:05:06Z, before any run of this experiment.

**Question.** On the five finish tasks that no Opus 5.5 run has solved (finish-64-15, finish-64-10, finish-81-18,
finish-97-23, finish-97-19; 0 of 14 runs, all on the Mac, part of them while it was busy), does Opus still fail
on a clean machine?

**Setup.** Same as the first clean-machine experiment (pod-experiment-plan.md): one RunPod CPU pod (cpu5c,
32 vCPU = 16 physical cores), each run its own Unix user pinned to two physical cores (four threads), all commands
through the same SSH wrapper, same prompt template (plain arm, no advice), same instances, 25-minute budget.

**Runs (16), two batches of eight.**
- 15 runs: the five tasks, three runs each.
- 1 control, in batch 1: finish-64-17 (solved in 2 of 3 plain runs on the first clean machine). It checks that
  the new pod does not handicap the model.
- Batch 1: control + one run of each task + one more of finish-81-18 and finish-97-23. Batch 2: two runs each of finish-64-15, finish-64-10 and finish-97-19, one each of finish-81-18 and finish-97-23.

**What I will report.** Solved/runs per task, graded by grade.py on the answer file as it stands when the agent
reports. Every run kept; a broken run is reported as broken. A new experiment: not pooled with the Mac runs; it may
be shown beside the first clean-machine experiment, which used the same setup.

**Reading it.** All 15 fail: the "never solved" zone holds on a clean machine. Some solve: the zone is a band like
the middle one and the page must say so. If the control fails, the new pod's runs say less.

## Changes after the plan was written, before the first model run

- The rented machine had a different processor from the first experiment's (AMD EPYC 9575F; its 16 physical cores
  sit among 64 on the host). Each run got two of those physical cores with their two hardware threads, as before.
  The other cores of the host were about 6% busy while the first batch ran.
