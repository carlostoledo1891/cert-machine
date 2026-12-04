# Training on recovered bounds yielded few precise answers

[Report page](https://carlostoledo.co/reports/recovered-supervision.html) · [Paper (PDF)](https://carlostoledo.co/reports/recovered-supervision.pdf) · [Share image (PNG)](https://carlostoledo.co/og-recovered-supervision.png)

A lower bound from one rejected answer and an upper bound from another can form a correct interval. We trained a small model to produce the resulting answers and compared it with an identical model trained entirely on accepted answers. The mixed model earned a digit of precision on 4 of 864 fresh attempts. The whole-answer model did so on 3 of 864. The paired difference was **+0.12 percentage points**, with a descriptive 95% interval from **−0.35 to +0.69 points**. These counts cover 288 distinct problems evaluated once per model at each of three paired seeds.

The clearest finding came from a follow-up check on *familiar* prompts. Both training conditions earned positive precision on **0 of 360 attempts** on their own training questions. The experiment establishes that a novel, verified teaching answer can be recovered for 113 of 120 questions. Whether that material improves a capable learner's first answer remains open.

[Technical note (PDF)](recovered-supervision.pdf) · [Protocol frozen locally before fitting](PREREG.md) · [Scored results](results.json) · [Training-prompt diagnostic](diagnostic.json) · [Earlier recovery study](https://carlostoledo.co/reports/interval-recovery.html)

## What changed between the models

Each epoch contained two answers per training problem. Both arms received the same first accepted answer. On 113 problems the mixed arm's second answer used a verified lower and upper endpoint from two different refuted replies to the same teacher prompt. Each new answer was absent from the complete pool of accepted grid labels for that problem. The control arm received a second, distinct accepted answer worth the same precision credit. On the other seven problems, both arms saw the same pair. The fresh split contains different instances of the same three problem families.

Each fit updated a rank-four map to ten digit logits of SmolLM2-135M-Instruct. The transformer stayed frozen. The model predicted eight digits, with punctuation supplied. Equal, reversed and false intervals remained possible. Each fit saw 960 examples, 71,232 nonpadding tokens and 7,680 supervised digits over 60 optimizer steps. The paired seeds shared prompt order and initialization. A useful answer must contain the root and earn at least one additional decimal digit under the exact width rule. Two independent implementations checked the endpoint grades.

| Fresh answers | Useful / attempts | Certified, including zero gain |
| --- | ---: | ---: |
| Whole answers | 3 / 864 | 88 |
| Whole and recovered answers | 4 / 864 | 59 |
| Unadapted model | 2 / 288 | 17 |
| Bisection with verifier access | 288 / 288 | 288 |

Across seeds 17, 29 and 43, the respective whole/mixed success counts were 0/1, 1/1 and 2/2. Seed 29 succeeded on different tasks in the two arms. The two conditions tied on every task for seed 43. Mean normalized precision, including failures, was 0.00017 for whole and 0.00041 for mixed. The paired difference was +0.00023, with a descriptive 95% interval from −0.00017 to +0.00087.

The models generated one greedy answer with no verifier. Bisection can query the verifier up to 16 times and provides a task-solvability reference. The interval resamples the 288 tasks within family, carrying all three seeds together, and keeps those seeds fixed. The in-sample diagnostic was added after observing the fresh result. On the fresh problems, 421 whole-arm and 450 mixed-arm outputs had equal or reversed endpoints. The next training experiment needs a student that can earn measurable precision on training and development problems before another fresh comparison.

## Replay the result

Run from the repository root with Python 3.12, NumPy and Node.js on your path. The archived prediction replay runs on CPU. It regrades every model answer with both implementations, recomputes the bootstrap and the diagnostic, and compares the resulting files byte for byte in a temporary folder.

```sh
python3 -m venv .venv-recovery
.venv-recovery/bin/python -m pip install numpy==2.5.5
.venv-recovery/bin/python experiments/recovered-supervision/replay.py
```

The PDF includes the same CPU replay, frozen inputs, adapters, model outputs, upstream code licence and both graders in an attachment. To run it with the environment above, extract the attachment into its own directory and point Python to the extracted script.

```sh
pdfdetach -save 1 -o recovered-replay.zip experiments/recovered-supervision/recovered-supervision.pdf
unzip -q recovered-replay.zip -d recovered-replay
.venv-recovery/bin/python recovered-replay/experiments/recovered-supervision/replay.py
```

From the full checkout, add `--inputs` to rederive both the training labels and the fresh tasks from the original teacher archives. To regenerate predictions from the archived adapters, use the pinned model snapshot and the recorded Apple Silicon MLX environment. The driver bounds MLX memory and checks the exact generated prediction bytes. Add `--refit` to also train all six adapters independently, measure weight drift, compare every generated answer and rescore. A new fit can differ numerically even on the same device. The original checkpoint and prediction files remain the reference. The [independent refit record](refit-check.json) gives the largest weight difference and compares the generated answer strings on both splits.

```sh
.venv-recovery/bin/python -m pip install -r experiments/recovered-supervision/requirements.txt
.venv-recovery/bin/python -c "from huggingface_hub import snapshot_download; snapshot_download('HuggingFaceTB/SmolLM2-135M-Instruct', revision='12fd25f77366fa6b3b4b768ec3050bf629380bac', local_dir='recovery-smol', allow_patterns=['model.safetensors','config.json','tokenizer.json','tokenizer_config.json','special_tokens_map.json'])"
.venv-recovery/bin/python experiments/recovered-supervision/replay.py --model-dir recovery-smol
```

The first training process stopped under local disk and memory pressure before it produced a checkpoint. The completed run used MLX memory limits with the frozen protocol and learning code. All six checkpoints preceded fresh inference. Fresh predictions preceded scoring. The run used a local Apple M2 with MLX 0.32.5 and Python 3.12.13. To rebuild the PDF in a full checkout, install pypdf and Tectonic and run `python3 experiments/recovered-supervision/render.py`.

## Inspect the evidence

- [Matched labels](labels.json) gives each task's shared, alternate and recovered target. The four leading digits are the lower index and the four trailing digits are the upper index. Each original source lists the teacher and zero-based sample number. Each recovered source lists the teacher, the two sample numbers and whether that teacher's batch yielded zero certified whole answers.
- [Fresh problems](fresh.json), [all fresh predictions](predictions.json) and [in-sample predictions](training-predictions.json) preserve the inputs and one-attempt outputs. The diagnostic uses the same sealed weights and decoding rule.
- [Fit record](fit.json), [adapter weights](adapters.npz) and [lock](lock.json) identify the base checkpoint, code, training and evaluation inputs, order hashes for paired fits and token counts. The underlying checkpoint is [SmolLM2-135M-Instruct](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct).
