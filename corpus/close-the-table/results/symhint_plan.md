# The symmetry hint: plan written before the first run

Written 2026-12-19, before any run of this experiment. Carlos's words: "Can we update now and also after the run?", then
"Approved" to my proposal: the three models that failed the five hardest tasks, each told in one sentence to look for
symmetry first; up to US$11 of the OpenRouter key; the pod ceiling raised by US$2 to US$7.

**Question.** On the five hardest finish tasks (finish-64-15, finish-64-10, finish-81-18, finish-97-23, finish-97-19),
Claude Opus 5.5, Claude Fable 5.2 and Gemini 4 Argon failed all 49 runs. GPT-6.3 Astra solved each in its one run, in
four of the five by finding a symmetry of the shown sets and using it. Does one sentence telling the failing models to
look for symmetry first make them solve? If yes, finding structure is the bottleneck the tasks measure; if no, the
bottleneck lies deeper, in using it, or elsewhere.

**The sentence.** Inserted after the task paragraph, exactly where the earlier advice about restarts went, and
nothing else in the prompt changes (only the folder path and run name):

> Advice: before you search, look for symmetries of the given subsets (permutations of the points, or of the subsets
> themselves viewed as points, that map the given family onto itself) and use them to build the missing subsets.

**Setup.** As before. Opus 5.5 and Fable 5.2 as Claude agents on my subscription, as in the clean-2 and clean-3 runs;
Gemini 4 Argon through my OpenRouter loop (results/openrouter_loop.py, effort high, provider Google), as in or-1 to
or-4. One rented CPU pod (RunPod cpu5c, 32 vCPU, EU-RO-1), each run its own Unix user pinned to two physical cores,
every command through the same SSH wrapper, a 25-minute budget (the loop's stop message at 27 minutes, hard stop at
32, as before). The given sets are the same files as in the runs without the hint.

**Runs (15), one per task and model,** in two batches of at most eight on the same pod. Gemini's runs are capped at
US$2.20 each (the key has US$11.15 left); a run stopped by that cap is reported as stopped by budget, not as a
failure, and not rerun.

**What I will report.** Solved/runs per task and model, graded by grade.py on answer.json as it stands when the run
ends; the largest valid family per run; whether each run looked for symmetry and what it found, read from its report
and checked against its code for every solve. Every run kept; a broken run is reported as broken. This is a new
experiment: shown beside the runs without the hint, never pooled with them.

**Reading it.** Before the hint these models solved 0 of 49 (Opus 0 of 29, Fable 0 of 15, Gemini 0 of 5). Any solve
under the hint is new; one run per task and model gives existence, not a rate. If all 15 fail, the hint did not
rescue the tasks, and the page says so. The 64-point hidden family has no symmetry (nauty: 1), so on finish-64-15 and
finish-64-10 the hint can only help through a symmetry of the shown part or of another largest family, as GPT's
finish-64-10 answer did.
