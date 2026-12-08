#!/usr/bin/env node
/* tools/record-lane.js — write or check a lane's record with the lane recorder (cert-machine 2.0, pilot 1).

   node tools/record-lane.js <plan.json>               run the plan's methods and write the record the plan names;
                                                       refused when that record exists
   node tools/record-lane.js <plan.json> --replace     the same, over an existing record of the same plan: a later
                                                       attempt is a new attempt, so log it where the lane logs them
   node tools/record-lane.js <plan.json> --out <file>  write a copy to <file>, which must not exist
   node tools/record-lane.js --check <record.json>     is the record intact, in the place its plan names?
   node tools/record-lane.js --check <copy.json> --copy   the same question of a copy kept somewhere else

   The exit status answers one question: 0 the record was written, or it is intact; 1 it could not be written, or it
   is not intact. A record full of refusals is written and exits 0: what was decided is in the record, not in the
   exit status. The rules are in instruments/recorder/CONTRACT.md and the code in tools/lib/recorder.js.            */
'use strict';
const fs = require('fs');
const path = require('path');
const R = require('./lib/recorder');

const args = process.argv.slice(2);
const USAGE = 'usage: node tools/record-lane.js <plan.json> [--replace | --out <file>]   or   --check <record.json> [--copy]';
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
    if (fs.existsSync(out)) {
      if (copy) throw new R.PlanError(copy + ' exists: --out writes a new file and never overwrites one');
      if (!replace) throw new R.PlanError(loaded.plan.record + ' exists. A later attempt is a new attempt: pass --replace to write over the record of this plan, and log the attempt');
      let was = null;
      try { was = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) { /* not JSON: not a record of this plan */ }
      if (!was || was.format !== R.RECORD_FORMAT || !was.plan || was.plan.file !== loaded.file) throw new R.PlanError(loaded.plan.record + ' exists and is not a record of ' + loaded.file + ': it is not written over');
    }
    const { record } = R.record(args[0]);
    fs.writeFileSync(out, JSON.stringify(record, null, 1) + '\n');
    console.log('wrote ' + (copy || loaded.plan.record) + ': ' + outcomes(record));
  }
} catch (e) {
  if (!(e instanceof R.PlanError)) throw e;
  console.error('CANNOT RECORD: ' + e.message);
  process.exit(1);
}
