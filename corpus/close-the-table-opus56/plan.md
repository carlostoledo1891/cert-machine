# Claude Opus 5.6 on the hardest finish tasks: plan written before the first run

Written 2026-12-22T01:09:58Z, before any run of this experiment. Claude Opus 5.6 was released on 21 December 2026, after this
report's other runs.

**Question.** On the five selected finish tasks (finish-64-15, finish-64-10, finish-81-18, finish-97-23,
finish-97-19), where Claude Opus 5.5 solved 0 of 15 and Claude Fable 5.2 solved 0 of 15 runs on rented machines, does
Claude Opus 5.6 solve any under the same conditions?

**Setup.** The Fable 5.2 experiment (`fable_plan.md`) with one change, the model. One RunPod CPU pod (cpu5c, 32 vCPU);
each run is its own Unix user pinned to two physical cores (four threads); every command goes through the same SSH
wrapper; the same prompt text word for word, without advice (only the folder path and run name change); the same given
sets; a 25-minute budget. The model runs as Claude agents, as Opus 5.5 and Fable did, not in the OpenRouter loop.

**Runs (16), two batches of eight, in the same slots.** Three runs of each of the five tasks, and one control
(finish-64-17) in batch 1. A batch-two run may start as soon as its slot is free. All 16 are run whatever the first
ones show.

**What I will report.** Solved/runs per task, graded by grade.py on answer.json as it stands when the agent reports;
the largest valid family per run. Every run is kept; a broken run (usage limit, wrapper failure) is reported as broken,
not rerun silently. Shown beside the Opus 5.5 and Fable runs on rented machines, never pooled with them.

**Reading it.** All 15 fail: the selected five hold for a newer Claude model too. Some solve: the page says which
fell, and how. The tasks were selected because Opus 5.5 failed them, so they were never selected against Opus 5.6.
With 3 runs per task neither 0 of 3 nor 3 of 3 is a rate.

**Known differences, stated in advance.** The page and the package, with stored answers, have been public since 19
December. The prompt forbids the web and reading any other folder; the runs' tool calls will be checked for both. The
agents' starting context includes the project's instruction file and the one-line index of my session notes. Checked
before the first run: a test agent quoted an index line that named the kind of structure GPT-6.3 Astra had used. The
line was cut to a neutral one, and no run starts until a fresh test agent no longer sees the old one. (On the earlier
rented-machine runs of Opus 5.5 that index line gave the project's status, with no method.)

## Amendment 1, 2026-12-22T01:17:02Z, before the first run

- A fresh test agent no longer sees the line that named a method. It sees the project's status line, as the earlier
  Claude runs did ("46 tasks, 105 Opus 5.5 runs", cut before any result).
- My session notes moved to a new store that agents can open, and one note describes how tasks were solved. So the
  prompt's rule "no pip install, no git" now reads "no pip install, no git, no memory tools". Nothing else in the prompt
  changed. After each run I check its transcript for memory, web and outside-folder reads; a run that opened my notes is
  void, reported as void, and replaced once.
- Spend: the operator approved the 16 runs with a US$1.50 cap on this pod.

## Amendment 2, 2026-12-22T01:21:05Z, after one interruption and before any graded outcome

- What had been seen: run h1p97191 (finish-97-19) was stopped by the model provider's safety filter 22 seconds in, after
  it had read the input and before any search. It handed in the 19 given sets. No other run had ended.
- Rule: a run stopped by the filter is reported as interrupted, in its own column of the count. It is neither a solve nor a
  failure, it is not replaced, and its prompt is not reworded. The remaining planned runs go ahead unchanged.

## Amendment 3, 2026-12-22T01:21:56Z, after two interruptions and before any graded outcome

- What had been seen: h2p97192 (finish-97-19) was stopped at the same point as h1p97191. The provider's stated category for
  both is "cryptanalysis", with the note that the filter sometimes flags allowed work. The seven other runs had not been
  stopped and none had ended.
- The third run on finish-97-19 (h2p97193) is held and not launched. If it stays held, Opus 5.6 has no valid attempt on that
  task, the page says "stopped by a safety filter" there, and the hard-task total is out of the runs that could finish.
- The other seven batch-two runs go ahead unchanged. If a second run on any other task is stopped, its third is held too.

## Amendment 4, 2026-12-22T01:43:34Z, before the outcome of the run it concerns

- What had been seen: five hard runs solved (64-15 twice, 64-10 once, 97-23 twice), one not solved (81-18), five stopped by
  the filter at the start. h2p81183 (finish-81-18) had one reply cut off by the filter at 01:42:25Z, 14 minutes in, and
  went on working by itself. Its saved family then had 28 of 36 sets.
- Rule: a run that the filter cuts into but that goes on is reported on its own line with its grade, solved or not, and is
  left out of the solved-of-finished count either way.
- Logistics, no effect on the prompt: five batch-two runs were moved to cores freed early. h2p97192 shared cores with
  h1p97231 for the 26 seconds before the filter stopped it.
