# Licence of the neuron-allen data

The code in `instruments/neuron-allen/` is MIT, like the rest of this repository. The data here keep their own terms:

- **Derived from the Allen Cell Types Database** (Allen Institute for Brain Science, https://celltypes.brain-map.org/):
  `RESULTS-A.jsonl` and `SUMMARY-A.md` hold numbers computed from the GLIF1 model configurations and the long-square
  sweep tables (stimulus amplitude, start and duration, recorded spike count), with each source file's sha256. The
  source files themselves are not republished here: they are linked by their API URL and pinned by sha256, and anyone
  can fetch them again with `instruments/neuron-allen/fetch_allen.py`.
- `B-outputs.tar.gz` is derived the same way: decider B's output on each of the 1,218 GLIF1 models (exact and binary64
  model values, the measured bracket, and per long-square sweep the exact and float spike counts beside the recorded
  count), under the same terms as `RESULTS-A.jsonl`. `DATA-PINS.json` lists each Allen source file's sha256, API URL
  and fetch time; `lane.plan.json` and `amendments.json` hold no Allen numbers.
- Allen Institute data are provided under the Allen Institute Terms of Use (https://alleninstitute.org/terms-of-use/):
  **non-commercial use**, with the Allen Institute's citation policy. These derived files are offered under the same
  terms; they are not covered by the MIT licence.
- Citation: Allen Institute for Brain Science, Allen Cell Types Database, cell feature search and GLIF models,
  available from celltypes.brain-map.org; Teeter et al., "Generalized leaky integrate-and-fire models classify multiple
  neuron types", Nature Communications 9, 709 (2018).
- `controls/` holds small configurations and sweep tables written by hand for the red controls: they are not Allen
  data and are MIT.
