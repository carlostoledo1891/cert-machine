# Licence of the raw-data bridge files

This folder holds the pre-registration of the raw-data bridge (PREREG-4.md), its pins and preflight, and the outputs
recorded in certs/neuron-allen-4.json. The terms of corpus/neuron-allen/LICENSE-DATA.md apply here as well. That file
is not edited, because earlier records pin its bytes. This file says which of those terms covers which files.

- **Code is MIT**, like the rest of this repository. That covers the deciders (decider-a/decider_a.py and its attempts,
  decider-b/decider_b/ and decider-b/decider_b-rev1/), arm S's job scripts (arm-s/attempt-*/job.py, job.sh), and the
  preflight scripts in this folder. Decider B's own LICENSE file sits beside its code.
- **Derived from the Allen Cell Types Database** (Allen Institute for Brain Science, https://celltypes.brain-map.org/):
  - each decider's results, controls and inputs (decider-a/out_a, decider-a/attempts/*/out, decider-b/out_b,
    decider-b/out_b_rev2);
  - the reports that quote their numbers (README-A.md, README-B.md, REPORT.md, REPORT-2.md);
  - arm S's small outputs (arm-s/attempt-2/out/small: the spike steps and spike times AllenSDK computed, per-sweep
    metadata, pins) and the digests of its large arrays (arm-s/attempt-2/out/large-arrays.txt).

  These files hold numbers computed from two Allen NWB files, two GLIF1 model configurations and the sweep tables. They
  are offered under the Allen Institute Terms of Use (https://alleninstitute.org/terms-of-use/), for **non-commercial
  use**, with the Allen Institute's citation policy. The MIT licence does not cover them.
- **Not here**: the NWB files, the configurations, the sweep tables and the AllenSDK sources. They are linked by URL and
  pinned by sha256 in NWB-PINS.json and ../DATA-PINS.json, and are not republished. Arm S's stimulus and voltage arrays
  never left the pod. Only their sha256, dtype and shape are recorded.
- Citation: Allen Institute for Brain Science, Allen Cell Types Database, available from celltypes.brain-map.org; Teeter
  et al., "Generalized leaky integrate-and-fire models classify multiple neuron types", Nature Communications 9, 709
  (2018). AllenSDK, github.com/AllenInstitute/AllenSDK, commit a56bd8ea7613a812334602b64746cdd30c325a96.
