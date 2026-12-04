# Verified bounds from rejected Verify Gym answers

[Report page](https://carlostoledo.co/reports/interval-recovery.html) · [Paper (PDF)](https://carlostoledo.co/reports/interval-recovery.pdf) · [Share image (PNG)](https://carlostoledo.co/og-interval-recovery.png)

A retrospective replay of 6,720 archived Verify Gym replies. Seven models each attempted the same 120 prompts eight times. Of the 63 model–problem groups with no verified complete answer, 55 yielded positive precision credit from the stated sides of two refuted replies. The four-page report gives the per-model and per-family results, the simple baselines and the uncertainty calculation.

## Replay

From a checkout of this study, run the following with Python 3.9+ and Node on your PATH. The analysis uses the standard library, runs on a CPU and reads the original sample files locally. It regrades the archive and compares the result with results.json. A successful exit prints the aggregate results.

```sh
python3 experiments/interval-recovery/replay.py
```

The PDF includes interval-replay.zip as an attachment. To reproduce from the PDF alone, save its attachment using a PDF reader or Poppler. In the commands below put the PDF in the current directory. The Git checkout fetches only the original inputs and checker needed for this report.

```sh
pdfdetach -saveall interval-recovery.pdf
git clone --filter=blob:none --no-checkout https://github.com/carlostoledo1891/cert-machine.git verify-gym-replay
cd verify-gym-replay
git sparse-checkout set --no-cone '/environments/verify_gym/' '/corpus/verify-gym/runs/' '/certs/verify-gym-scorecard.json' '/certs/verify-gym-filter.json'
git checkout --detach e707a7c4bca23a6ea61c8d6b75231f3980b39027
unzip ../interval-replay.zip
python3 experiments/interval-recovery/replay.py
```

## Reading the record

Each entry in `groups` is one model on one task. The seven methods in `values` store integer precision credit before division by the family cap. A JSON null means the method returned no certified interval. A zero means the interval was certified and earned zero credit. For the blind hull, `hull_status` distinguishes a false interval from an undecided one or an absent proposal. `refuted_parents` identifies the original zero-based sample numbers supplying the selected lower and upper bounds. Equal-valued sides are attributed to the earliest eligible sample.

The primary pool uses only the certified sides of complete verified or refuted replies in their stated directions. A malformed or cut-off reply supplies no endpoints. The two whole-reply refusals are outside this pool. An interval is assembled only if both sides are available. The starting bounds are never added to the pool. The blind hull uses all structurally admissible nontruncated pairs, picks the minimum lower and maximum upper endpoint without inspecting truth labels, and is graded afterward. Bisection starts at the given interval and stops early if an endpoint would exceed the size limit. These comparisons reuse the same tasks. They are not matched for wall time, generated tokens or total verifier compute.

The model and family tables use equal weight per model–problem group. The descriptive bootstrap resamples 40 task IDs with replacement in each family and carries all seven model rows on each draw. The recovery fraction is recomputed from the two counts within each replicate. The endpoints use sorted draws at indices floor(0.025 × (n−1)) and floor(0.975 × (n−1)). The choice of recombination rule and example followed inspection of the archive. A future generalization claim needs fresh tasks and independent draws.

The visual report is built by the house template and chart library. The technical PDF uses the repository’s LaTeX style. From the full checkout, use Python with pypdf, Tectonic, Node and Chrome to rebuild them.

```sh
python3 experiments/interval-recovery/render.py
node tools/build-og-report.js interval-recovery
make page R=interval-recovery
```

The visual report and its PDF are served together at the report path. The share preview uses design/assets/og-interval-recovery.png. The replay also works from the attached archive with the sparse checkout above.
