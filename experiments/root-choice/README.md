# A letter preference in square-root interval choices

[Report page](https://carlostoledo.co/reports/root-choice.html) · [Paper (PDF)](https://carlostoledo.co/reports/root-choice.pdf) · [Share image (PNG)](https://carlostoledo.co/og-root-choice.png)

The trained model answered **387 of 768 individual A/B prompts correctly (50.4%)**. It passed **0 of 192 held-out pairs** when both roots had to be identified in both option orders. On 159 pairs it returned the same letter on every presentation. A small arithmetic baseline that rounded the boundary to one decimal place passed 135 pairs. Exact arithmetic passed all 192.

[Technical report with offline replay](root-choice.pdf) · [Standalone figure](root-choice.png) · [Locally frozen protocol](PREREG.md) · [Results](results.json) · [Raw answers](predictions.json)

![Complete-pair recognition by distance from the boundary](root-choice.png)

## One pair

Which interval contains √1612? The options are (40.06, 40.16) and (40.16, 40.26). The first contains the root. Replace 1612 with 1614 and the second is correct. For each root we showed both option orders. The correct four letters were ABBA. On this pair the trained model said ABAB, choosing the lower numerical interval for both roots. The same-letter shortcut achieves exactly 50% individual accuracy and zero complete pairs on this balanced design.

## Results on fresh integer parts

| Method | Individual choices | Both roots, both option orders | Correctly written roots | Both roots correctly written |
| --- | ---: | ---: | ---: | ---: |
| SmolLM2-135M-Instruct, frozen | 384/768 | 0/192 | 1/384 | 0/192 |
| Same model, trained output layer | 387/768 | 0/192 | 41/384 | 2/192 |
| Trained model, question hidden | 384/768 | 0/192 | — | — |
| Boundary rounded to nearest tenth | 654/768 | 135/192 | — | — |
| Exact boundary | 768/768 | 192/192 | — | — |

For 23 of 384 fresh roots the trained model selected the same numerical interval after the labels A and B were swapped. It passed zero complete pairs on training, development and test. The rounded arithmetic baseline passed 12/64 near the boundary, 59/64 in the middle band and 64/64 far from it. Independent fair guesses would pass 1/16 of pairs in expectation. A deterministic position preference behaves differently. The preregistered bootstrap resamples entire integer parts. Its trained-minus-base interval collapses to zero because none of the 192 observed pairs separated the two models. The data do not establish equivalence.

The writing task supplied the integer part and requested two fractional endpoints without showing the candidate intervals. Any strictly enclosing interval of width at most 0.10 counted. A post-hoc check found that both successful written pairs received identical answers across their two roots. A simple constant interval, selected on training roots to maximize single-root coverage, used fractional endpoints .79 and .89. It enclosed 53/384 fresh roots and both roots of 17/192 pairs. [Diagnostic record](diagnostic.json)

## Run the replay

Use Python 3.11+ and Node.js. The score and diagnostic replays run offline, use only the Python standard library, and leave the archived results untouched. From the repository root run

```sh
python3 experiments/root-choice/score.py
python3 experiments/root-choice/diagnostic.py
```

To replay from the PDF alone, save its attached ZIP using a PDF reader or Poppler and extract it into a new folder. The attachment preserves the directory layout used by both commands.

```sh
pdfdetach -save 1 -o root-choice-replay.zip root-choice.pdf
unzip -q root-choice-replay.zip -d root-choice-replay
cd root-choice-replay
python3 experiments/root-choice/score.py
python3 experiments/root-choice/diagnostic.py
```

## Refit or regenerate predictions

The study used a local Apple Silicon Mac with Python 3.12 and MLX. A single shared 64-unit tanh readout adds corrections to the original logits for A, B and the ten digits. The backbone stayed frozen. Training gave equal total weight to choosing and writing. All 432 training pairs entered every epoch. The final checkpoint followed 810 Adam updates. The independent binary and digit losses are normalized within their respective allowed vocabularies. At inference the student has no calculator, exact verifier, or retry.

Install the pinned dependencies into a dedicated environment and download the five files specified by the lock from the [pinned checkpoint](https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct/tree/12fd25f77366fa6b3b4b768ec3050bf629380bac). From the study directory run the following, using your local model directory for MODEL_DIR.

```sh
python3 -m pip install -r requirements.txt
python3 -c "from huggingface_hub import snapshot_download; snapshot_download('HuggingFaceTB/SmolLM2-135M-Instruct', revision='12fd25f77366fa6b3b4b768ec3050bf629380bac', allow_patterns=['model.safetensors','config.json','tokenizer.json','tokenizer_config.json','special_tokens_map.json'], local_dir='root-choice-model')"
MODEL_DIR="$PWD/root-choice-model"
RUN_DIR="$(mktemp -d)"
python3 student.py fit "$MODEL_DIR" --out "$RUN_DIR"
python3 student.py predict "$MODEL_DIR" --weights "$RUN_DIR" --out "$RUN_DIR"
```

To regenerate predictions from the **archived** weights, omit the fit step and pass `--weights .` in the prediction command. The lock pins the protocol, model files, task generator, benchmark inputs, scoring code, training code and exact graders. The fitted weights and model predictions were committed before the primary results were computed. A second local run from the pinned base checkpoint reproduced the fit record, weights and every prediction byte for byte. The follow-up diagnostic was added after scoring. To rebuild the paper and figure, install Matplotlib, pypdf, Tectonic and run `python3 render.py` from the study directory.

The study tests square roots with two-digit integer parts and one compact model with a frozen transformer. It measures behavior under the specified prompts, training setup and decoder. It supplies no estimate of how a larger or fully tuned model would perform. The earlier recovery experiment asked a different question and used separate problems. [Earlier recovery study](https://carlostoledo.co/reports/interval-recovery.html)
