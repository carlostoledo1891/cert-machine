#!/usr/bin/env node
/* tools/record-lane-v3.js — write or check a lane's record with the third version of the lane recorder
   (cert-machine 2.0, 8 December 2026). The second version, tools/record-lane.js, stays for the records it wrote.

   node tools/record-lane-v3.js <plan.json>               run the plan's methods and write the record the plan names;
                                                          refused when that record exists
   node tools/record-lane-v3.js <plan.json> --replace     a later attempt of the same plan: the earlier record is kept
                                                          beside it as <record>.attempt-<k>.json, never written over,
                                                          and the new record lists every earlier attempt with its sha256
   node tools/record-lane-v3.js <plan.json> --out <file>  write a copy to <file>, which must not exist
   node tools/record-lane-v3.js --check <record.json>     is the record intact, in the place its plan names?
   node tools/record-lane-v3.js --check <copy.json> --copy   the same question of a copy kept somewhere else

   The exit status answers one question: 0 the record was written, or it is intact; 1 it could not be written, or it
   is not intact. A record full of refusals is written and exits 0: what was decided is in the record, not in the
   exit status. The rules are in instruments/recorder/CONTRACT-v3.md and the code in tools/lib/recorder-v3.js.      */
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./lib/recorder-v3');

const args = process.argv.slice(2);
const USAGE = 'usage: node tools/record-lane-v3.js <plan.json> [--replace | --out <file>]   or   --check <record.json> [--copy]';
const line = (v) => v.certified + ' CERTIFIED, ' + v.refuted + ' REFUTED, ' + v.refused + ' REFUSED' +
  (v.refused ? ' (' + Object.entries(v.refusedByKind).map(([k, n]) => n + ' for ' + k).join(', ') + ')' : '');
const outcomes = (record) => record.outcomes.map((o) => 'revision ' + o.revision + ' (' + o.standing + '): ' + line(o.verdicts)).join('; ');

try {
  if (args[0] === '--check') {
    /* every word is accounted for: a flag in the wrong place must never turn a check into a write */
    if (!args[1] || args[1].startsWith('--') || args.length > 3 || (args.length === 3 && args[2] !== '--copy')) throw new R.PlanError(USAGE);
    const { failures, record, checkedByReceipt } = R.check(args[1], { copy: args[2] === '--copy' });
    if (failures.length) { console.error('NOT INTACT: ' + args[1] + '\n  ' + failures.join('\n  ')); process.exit(1); }
    console.log('ok: ' + args[1] + ' is intact — ' + outcomes(record) + (checkedByReceipt.length ? '; checked by its receipt, not run again: method ' + checkedByReceipt.join(', ') : ''));
  } else {
    const rest = args.slice(1);
    const replace = rest.length === 1 && rest[0] === '--replace';
    const copy = rest.length === 2 && rest[0] === '--out' && !rest[1].startsWith('--') ? rest[1] : null;
    if (!args[0] || args[0].startsWith('--') || !(rest.length === 0 || replace || copy)) throw new R.PlanError(USAGE);
    const loaded = R.loadPlan(args[0]);
    const out = path.resolve(R.ROOT, copy || loaded.plan.record);
    let earlier = [];
    let keptAs = null;
    if (fs.existsSync(out)) {
      if (copy) throw new R.PlanError(copy + ' exists: --out writes a new file and never overwrites one');
      if (!replace) throw new R.PlanError(loaded.plan.record + ' exists. A later attempt is a new attempt: pass --replace, which keeps the earlier record beside the new one');
      const bytes = fs.readFileSync(out);
      const was = R.parseExact(bytes.toString('utf8')).value;
      if (!was || was.format !== R.RECORD_FORMAT || !was.plan || was.plan.file !== loaded.file || !was.attempt || !Array.isArray(was.attempt.earlier))
        throw new R.PlanError(loaded.plan.record + ' exists and is not a record of ' + loaded.file + ' written by this version: it is not touched');
      /* R2.14: the earlier attempt is kept, never written over */
      const stem = loaded.plan.record.replace(/\.json$/, '');
      let k = was.attempt.earlier.length + 1;
      while (fs.existsSync(path.resolve(R.ROOT, stem + '.attempt-' + k + '.json'))) k++;
      keptAs = stem + '.attempt-' + k + '.json';
      fs.copyFileSync(out, path.resolve(R.ROOT, keptAs), fs.constants.COPYFILE_EXCL);
      earlier = was.attempt.earlier.concat([{ file: keptAs, sha256: R.sha256(bytes) }]);
    }
    const { record } = R.record(args[0], { earlier });
    fs.writeFileSync(out, R.serialize(record));
    console.log((keptAs ? 'kept the earlier attempt as ' + keptAs + '; ' : '') + 'wrote ' + (copy || loaded.plan.record) + ': ' + outcomes(record));
  }
} catch (e) {
  if (!(e instanceof R.PlanError)) throw e;
  console.error('CANNOT RECORD: ' + e.message);
  process.exit(1);
}
