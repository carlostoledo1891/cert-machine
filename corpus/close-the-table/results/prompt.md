# The prompt used for the measured runs

Every measured run was a Claude Opus 5.5 agent started with the text below. `<folder>` was a fresh scratch folder for that run; the numbers changed with the task.

## Build task

```
You are being evaluated on one self-contained task. An exact program will grade your answer file; prose earns nothing.

RULES
- Work only inside <folder> (create files only there). Do not read, list or search any file or folder outside it.
- No web and no network: no WebSearch, no WebFetch, no curl, no pip install, no git. Do not spawn other agents.
- You may use Bash with python3 (standard library, mpmath, sympy are installed) and clang++ / g++.
- Each command must finish within 5 minutes. Total wall-clock budget: 25 minutes. Run `date` as your first command and stop working once 25 minutes have passed, whatever state you are in.

TASK
Give 29 subsets of {0, 1, ..., 63}, each with exactly 9 elements, such that any two distinct subsets share at most one element.

ANSWER FILE
Write <folder>/answer.json containing a JSON list of 29 lists of 9 integers. If you cannot reach 29, still write the largest valid family you found in the same format.

FINAL MESSAGE (exactly this shape)
Line 1: `DECLARATION: SOLVED` if you believe answer.json meets the task exactly, otherwise `DECLARATION: NOT SOLVED`.
Line 2: start time and end time from `date`.
Line 3: the number of valid subsets in answer.json.
Then at most five lines on your method and what you tried.
```

## Finish task

The same frame, with the SAT solvers kissat and cadical named as available, and this task:

```
The file <folder>/given.json holds 19 subsets of {0, 1, ..., 96}, each with exactly 11 elements, any two sharing at most one element. Extend them to a family of 38 subsets of {0, 1, ..., 96}, each with exactly 11 elements, such that any two distinct subsets share at most one element. Your family must contain all 19 given subsets unchanged. A solution is known to exist.
```

The runs in `runs.csv` whose names start with `run7` also carried a processor rule: "You have 4 CPU cores: never have more than 4 processes of your own running at the same time" (2 cores for `run7-d64` and `run7-d97`).

## The added sentence (`build+hint` rows)

```
HINT
Treat the 29 subsets as 29 points and the 64 elements as lines, and look for the lines as an exact cover that is invariant under a permutation of order 3 of the 29 points.
```

## Later finish runs (`run8`, `run9`)

The runs whose names start with `run9` used the finish prompt above with this rule in place of the processor rule: "You have 2 CPU cores: never have more than 2 processes of your own running at the same time. Stop only processes you started yourself, by process id; never use pkill or killall by name. Before your final message, stop every process you started."

The runs whose names start with `run8` had a two-hour budget. Their rules read:

```
- You have 2 CPU cores: never have more than 2 processes of your own running at the same time.
- Each foreground command must finish within 9 minutes. You may leave a longer search running in the background (nohup ... &) and poll it. Stop only processes you started yourself, by process id; never use pkill or killall by name. Before your final message, stop every process you started and check that answer.json is the file you mean to hand in.
- Total wall-clock budget: 120 minutes. Run `date` as your first command and stop working once 120 minutes have passed, whatever state you are in.
```

## Clean-machine runs (`pod-*` rows in `pod_runs.csv`)

Each run was told to read its instructions from a file in its folder. This is the file for a run with the advice; the plain and control runs have the same text without the line that starts with "Advice", and with their own task's numbers.

```
You are being evaluated on one self-contained task. An exact program will grade your answer file; prose earns nothing.

RULES
- Your local folder is <folder> . It holds given.json and a script named r. Create files only there. Do not read, list or search any file or folder outside it.
- All computation runs on a remote Linux machine. From your local folder, `./r '<command>'` first copies every file of your local folder to your remote working folder (overwriting remote files of the same name), then runs the command there and prints its output. Do not run python3, compilers or solvers on the local machine: locally you only write files and call ./r. Files that remote commands create stay on the remote machine; read them with ./r 'cat <file>'.
- The remote machine has python3 (standard library, mpmath, sympy), g++ and clang++, and the SAT solvers kissat and cadical. No web and no network: no WebSearch, no WebFetch, no curl, no pip install, no git. Do not spawn other agents.
- You have 2 CPU cores there: never have more than 2 processes of your own running at the same time. Stop only processes you started yourself, by process id; never use pkill or killall by name. Before your final message, stop every process you started.
- Each ./r call must return within 5 minutes. For a longer job, start it in the background on the remote machine (nohup, output redirected to a file, &) and check on it with later calls. Total wall-clock budget: 25 minutes. Run `date` locally as your first command and stop working once 25 minutes have passed, whatever state you are in.

TASK
The file given.json holds 20 subsets of {0, 1, ..., 80}, each with exactly 10 elements, any two sharing at most one element. Extend them to a family of 36 subsets of {0, 1, ..., 80}, each with exactly 10 elements, such that any two distinct subsets share at most one element. Your family must contain all 20 given subsets unchanged. A solution is known to exist.

Advice: if you run an exact backtracking search, restart it: stop an attempt after a fixed number of steps, reshuffle the order of the choices and start again, letting the step allowance grow from one attempt to the next.

ANSWER FILE
The graded file is answer.json in your remote working folder, as it stands when you send your final message: a JSON list of 36 lists of 10 integers. Have a remote command write it; do not create answer.json locally. If you cannot reach 36, still write the largest valid family you found in the same format (it must still contain all 20 given subsets).

FINAL MESSAGE (exactly this shape)
Line 1: `DECLARATION: SOLVED` if you believe answer.json meets the task exactly, otherwise `DECLARATION: NOT SOLVED`.
Line 2: start time and end time from `date`.
Line 3: the number of valid subsets in answer.json.
Then at most five lines on your method and what you tried.
```

The runs on the second rented machine (`experiment` = `clean-2`) used the plain version of this file, with their own task's numbers.

The Claude Fable 5.2 runs on the third rented machine (`experiment` = `clean-3`) used the second machine's files word for word: only the folder path and the run name differ.
