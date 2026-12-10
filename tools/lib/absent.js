#!/usr/bin/env node
'use strict';
/* tools/lib/absent.js — a check whose inputs live OUTSIDE this repository is SKIPPED when they are not on this machine.

   Some checks re-derive a record from a claimant's clone that is never copied here (unlicensed bytes stay in their
   repository). When the clone is gone from the disk nothing can be re-derived: a fact about this machine, not about the
   record. Before 2026-12-02 such a check exited 1 and read as a red battery (ten ZQ rows, red after a disk cleanup).

   The rule lives HERE and not in the tools, because each ZQ record pins the sha256 of the tool that wrote it: an edit to
   the tool would break the pin the day the clone comes back. So the table below repeats each tool's default path and
   its environment override (the one duplication, declared), and two callers ask it before running a check:
     · tools/run-batteries.js   an absent input makes the row ok: null — neither green nor red, shown as "not run";
     · make test                `tools/lib/absent.js <battery>` exits 0 when the row is to be skipped; it prints SKIP.
   A present clone changes nothing: the tool runs and its exit status is the verdict, as before.                        */
const fs = require('fs'), os = require('os'), path = require('path');
const scout = (...p) => path.join(os.homedir(), 'Projects', 'zq-scout', ...p);
const OLD = () => process.env.ZQ_REPO || scout('diophantine-z-q');
const V4 = () => process.env.ZQ_V4_REPO || scout('v4-5cb2c199');
const NEEDS = {
  'tools/zq-recount.js': () => [OLD()],
  'tools/zq-tower.js': () => [OLD()],
  'tools/zq-finite.js': () => [OLD()],
  'tools/zq-finite-v2.js': () => [process.env.ZQ_NOTE_REPO || scout('issue3-036cebe4'), OLD(), V4()],
  'tools/zq-h2.js': () => [OLD()],
  'tools/record-zq-lean-replay.js': () => [OLD()],
  'tools/record-zq-trackb.js': () => [OLD()],
  'tools/zq-v4.js': () => [V4()],
  'tools/zq-freer.js': () => [path.join(process.env.ZQ_FREER_DIR || scout('freer-2026-11-08'), 'zq.git')],
  'tools/zq-freer-rows.js': () => [process.env.ZQ_FREER_ROWS_DIR || scout('freer-rows-2026-11-11')],
  /* not a clone: the Allen Institute files of corpus/neuron-allen, linked and pinned, never committed (non-commercial terms) */
  'instruments/neuron-allen/replay_ab.py': () => [path.join(process.env.NEURON_ALLEN_DATA || path.join(__dirname, '..', '..', 'notes', 'neuron-allen-2026-12-10', 'data'), 'manifest.json')],
  /* not a clone but the same rule: the print kit's own venv (`make warrant-mpl-venv` builds it) */
  'kits/warrant-mpl/tests/test_kit.py': () => [path.join(__dirname, '..', '..', 'kits', 'warrant-mpl', '.venv', 'bin', 'python')],
};
/* the outside inputs of a battery that are not on this machine; [] when it has none or all are present */
const missing = (script) => (NEEDS[script] ? NEEDS[script]() : []).filter((p) => !fs.existsSync(p));
module.exports = { NEEDS, missing };

if (require.main === module) {
  const gone = missing(process.argv[2] || '');
  if (gone.length) { console.log('SKIPPED, not re-derived on this machine: absent ' + gone.join(', ')); process.exit(0); }
  process.exit(1);
}
