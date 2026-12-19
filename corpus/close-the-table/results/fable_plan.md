# Fable 5.2 on the hardest finish tasks: plan written before the first run

Written 2026-12-19T02:41:48Z, before any run of this experiment. Fable ran as Claude agents on
my Claude subscription; helper work stayed on Opus.

**Question.** On the five finish tasks that no Opus 5.5 run has solved (finish-64-15, finish-64-10, finish-81-18,
finish-97-23, finish-97-19; 0 of 29 runs), does Claude Fable 5.2 solve any, under the same conditions?

**Setup.** Identical to the second clean-machine experiment (pod2-experiment-plan.md): one RunPod CPU pod (cpu5c,
32 vCPU), each run its own Unix user pinned to two physical cores (four threads), every command through the same SSH
wrapper, the same prompt text word for word (only the folder path and run name change), the same given sets, a
25-minute budget. The only change is the model: Claude Fable 5.2 in place of Claude Opus 5.5. Helper work stays on Opus.

**Runs (16), two batches of eight, the same slots as pod2.** 15 runs: the five tasks, three each. 1 control in batch 1:
finish-64-17 (Opus: 2 of 3 on the first clean pod, 0 of 1 on the second).

**What I will report.** Solved/runs per task, graded by grade.py on answer.json as it stands when the agent reports;
the largest valid family per run. Every run kept; a broken run (usage limit, wrapper failure) is reported as broken,
not rerun silently. A new experiment: shown beside the Opus clean-machine runs, never pooled with them.

**Reading it.** All 15 fail: the hard end holds for a second, stronger Claude model. Some solve: the hard end is
model-dependent and the page says which tasks fell. With 3 runs per task, a 0 of 3 does not show a rate is zero.
