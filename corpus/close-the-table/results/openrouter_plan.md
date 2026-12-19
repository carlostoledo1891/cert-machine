# First OpenRouter run: plan written before the run

Written 2026-12-19T10:29:29Z, before the run. My go: "key is set", after my guide that said the first real run
would be one GPT-6.3 Astra run on the control task, reporting its cost before anything else.

**Question.** What does one 25-minute run of GPT-6.3 Astra cost through OpenRouter, and does the loop work end to
end? Its pass or fail is recorded but is one run: not a rate.

**Setup.** One RunPod CPU pod (cpu5c, 32 vCPU), the run's own Unix user pinned to two physical cores, the same wrapper
r. The model is openai/gpt-6.3-astra through OpenRouter, provider OpenAI preferred, reasoning effort high, driven by
tools/agent_loop.py (notes copy): the same launch message and TASK.md as the Claude runs (only folder and run name
differ); tools bash (./r and read-only commands inside the folder), read_file, write_file; at 27 minutes one message
that the 25 minutes are over; hard stop at 32 minutes or US$8 for the run. Key: credit limit US$30, set by me.

**Run.** g1c64171: finish-64-17 (17 of 29 sets shown), the control of the second and third machines.

**What I will report.** Grade by grade.py of answer.json at the end; cost, tokens, wall time; whether the model
followed the rules. A new experiment, never pooled with the Claude runs. The pilot (GPT and Gemini on the five
hardest tasks and the control) waits for his go after this report.

## Amendment 1: one full-length run on a hard task (written 2026-12-19T10:40:11Z, before that run)

Already seen: g1c64171 solved the control in 68 s for US$0.26. My go: "One hard-task run".
**Run g1p64151:** GPT-6.3 Astra on finish-64-15 (15 of 29 shown; 0 of 5 Opus runs and 0 of 3 Fable runs solved it),
same setup, same given.json as the Opus and Fable runs, cores 2,3,18,19 (Fable's slot for this task). Purpose: the
cost of a run that may use the whole 25 minutes, before any pilot. Its outcome is reported as one run, not a rate.

## Amendment 2: one round of six runs within the current limits (written 2026-12-19T11:33:42Z, before these runs)

Already seen: g1c64171 solved the control in 68 s (US$0.26); g1p64151 solved finish-64-15 in 5 min (US$1.13), on an
EU-RO-1 Threadripper 7960X after two pods on a busy EPYC 9575F host were rejected. My go: "Yes, within limits".
**Runs (6, at once, one pod, two cores each):** GPT-6.3 Astra once on each other hard task: g1p64101 (finish-64-10),
g1p81181 (finish-81-18), g1p97231 (finish-97-23), g1p97191 (finish-97-19). Gemini 4 Argon (provider Google, effort
high): m1c64171 (control finish-64-17) and m1p64151 (finish-64-15). Same TASK.md and given sets as the Claude runs.
**Limits:** each run capped at US$4.50 (6 x 4.50 = 27, under the US$28.57 left on the key); a run stopped by the cap
is reported as stopped by budget, not as a model failure. Pod spend must stay inside the US$5 ceiling (about US$1.34
left): if the pod cannot be ready and clean within about 15 minutes, no run starts.
**Reading it.** One run per task and model: a solve shows the task is within that model's reach, a failure says little.
