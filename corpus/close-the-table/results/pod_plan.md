# Clean-machine experiment: plan written before the first run

Written 2026-12-18T23:17:36Z, before any run on the rented machine.

**Question.** On the three finish tasks my solver completes and Opus 5.5 failed on the Mac (finish-81-20,
finish-64-17, finish-64-16): (a) does Opus still fail on a quiet machine, and (b) does one sentence about
restarting an exact search change the outcome?

**Setup.** One RunPod CPU pod, cpu3c, 16 vCPU. Opus 5.5 subagents (subscription) think as before; every command
runs on the pod over SSH through a wrapper that pins the run to two cores of its own. The pod holds task files
only. Same instances as on the Mac. Same prompt as run10, changed only for remote execution. 25-minute budget.

**Runs (21).**
- Control, 3 runs: finish-81-21, finish-64-18, finish-97-24 (each solved once on the Mac). They test whether the
  remote setup handicaps the model.
- Plain, 9 runs: the three tasks, three runs each.
- Hint, 9 runs: the same, with this sentence added after the task: "Advice: if you run an exact backtracking
  search, restart it: stop an attempt after a fixed number of steps, reshuffle the order of the choices and start
  again, letting the step allowance grow from one attempt to the next."
- Three batches of seven: one control, three plain, three hint each.
- My solver is timed on the pod on the three tasks first (one core each), same 300-million-step limit.

**What I will report.** Solved/runs per arm and per task, graded by grade.py on the pod's answer file as it stands
when the agent reports. Every run is kept, including any that breaks (connection loss, agent error); a broken run
is reported as broken, not replaced silently. This is a new experiment: its runs are not pooled with the Mac runs.

**Reading it.** Plain fails and hint solves: the diagnosis (missing restarts) holds. Plain solves: the Mac failures
were mostly load. Both fail: the cause is something else, or the sentence is not enough. If the controls fail, the
remote setup handicaps the model and the other arms say little.

## Changes after the plan was written, before the first model run

- The first machine rented (16 virtual CPUs on 8 older physical cores) was replaced after a look at its processor,
  before anything ran on it, by one with 16 physical cores, so that each run could have two physical cores.
- The solver was timed on the three tasks with seed 1, then with further seeds while the model runs were going
  (9 to 11 seeds per task by the end; the seed runs were stopped when the model runs ended).
- The 21 runs went as planned, three batches of seven. None broke.
