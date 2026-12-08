// mk.js: write one test plan and its two method outputs into the mirror, run the recorder CLI, print the outcome.
// usage: node mk.js <case.json>   where case = { name, patch: plan fields to override, A: output text, B: output text, run: [extra cli args] }
'use strict';
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const M = path.join(__dirname, 'mirror');
const c = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const n = c.name;
const base = {
  format: 'cert-machine lane plan 2', laneId: 't-' + n, route: 'recheck', what: 'test case ' + n,
  record: 't/' + n + '.record.json', volatile: ['seconds'],
  methods: {
    A: { run: ['node', 'instruments/recorder/emit.js', 't/' + n + '.A.json'], capSeconds: 20, code: ['instruments/recorder/emit.js'] },
    B: { run: ['node', 'instruments/recorder/emit.js', 't/' + n + '.B.json'], capSeconds: 20, code: ['instruments/recorder/emit.js'] } },
  controls: [{ id: 'c1', what: 'the planted case is caught', blocking: true, fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } }],
  items: [{ id: 'T', statement: { text: 'x is 1 for the object n = 7', source: 'test' }, at: { A: '', B: '' }, bind: [['/n', '=', 7]], agree: ['/x'],
    holds: ['/x', '=', 1], fails: ['/x', '=', 0], keep: ['/x'], witness: ['/why'] }],
};
let plan = Object.assign(base, c.patch || {});
if (c.planText) { fs.writeFileSync(path.join(M, 't', n + '.plan.json'), c.planText); }
else fs.writeFileSync(path.join(M, 't', n + '.plan.json'), JSON.stringify(plan, null, 1));
if (c.A !== undefined) fs.writeFileSync(path.join(M, 't', n + '.A.json'), c.A);
if (c.B !== undefined) fs.writeFileSync(path.join(M, 't', n + '.B.json'), c.B);
try { fs.unlinkSync(path.join(M, 't', n + '.record.json')); } catch (e) {}
const r = spawnSync('node', [path.join(M, 'tools/record-lane.js'), 't/' + n + '.plan.json'].concat(c.run || []), { encoding: 'utf8' });
console.log('$ node mirror/tools/record-lane.js t/' + n + '.plan.json -> exit ' + r.status);
console.log((r.stdout + r.stderr).trim().split('\n').slice(0, 12).join('\n'));
const rf = path.join(M, 't', n + '.record.json');
if (fs.existsSync(rf)) {
  const rec = JSON.parse(fs.readFileSync(rf, 'utf8'));
  for (const o of rec.outcomes) for (const it of o.items) console.log('  rev ' + o.revision + ' item ' + it.id + ': ' + JSON.stringify({ verdict: it.verdict, kind: it.kind, rule: it.rule, why: it.why, witness: it.witness, witnessIs: it.witnessIs, decided: it.decided, disagreements: it.disagreements }));
  for (const o of rec.outcomes) for (const cc of o.composed || []) console.log('  rev ' + o.revision + ' composed ' + cc.id + ': ' + JSON.stringify(cc));
  const ck = spawnSync('node', [path.join(M, 'tools/record-lane.js'), '--check', 't/' + n + '.record.json'], { encoding: 'utf8' });
  console.log('$ --check -> exit ' + ck.status + ': ' + (ck.stdout + ck.stderr).trim().slice(0, 300));
}
