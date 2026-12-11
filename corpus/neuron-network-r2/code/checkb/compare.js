#!/usr/bin/env node
'use strict';
// Compares checker B's results with the calibration's known answers.
//   node compare.js <attempt dir> <B results dir>
// K1-K9: B must ACCEPT A's certificate, and A's verdict must equal expect.jsonl's.
//   Where expect.jsonl names a witness, B also checks that witness itself (inside the
//   box, wrong by B's forward) and reports whether A's witness is the same point (info).
// K10: B must ACCEPT every certificate.
// red-for-B: B's result must equal MANIFEST.json's expected_B.
// Exit 0: no disagreement; 1: at least one disagreement (each printed).
const fs = require('fs');
const path = require('path');
const { parseExport, parseQuery } = require('./net');
const { checkWitness } = require('./check');

const [, , adir, rdir] = process.argv;
const jl = (p) => fs.readFileSync(p, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l));
const dis = [];
const report = {};

const expect = new Map(jl(path.join(adir, 'expect.jsonl')).map((e) => [e.id, e]));
const seenExpect = new Set();
for (const K of ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10']) {
  const cases = jl(path.join(adir, `${K}.cases.jsonl`));
  const certs = jl(path.join(adir, `${K}.certs.jsonl`));
  const res = jl(path.join(rdir, `${K}.out`));
  const r = { cases: cases.length, B: {}, A_verdicts: {}, verdict_vs_expect_mismatch: 0, expected_witness_checked: 0, A_witness_equals_expected: 0 };
  if (res.length !== cases.length) dis.push(`${K}: B wrote ${res.length} results for ${cases.length} cases`);
  cases.forEach((c, i) => {
    const b = res[i], a = certs[i].cert;
    r.B[b.result] = (r.B[b.result] || 0) + 1;
    r.A_verdicts[a.verdict] = (r.A_verdicts[a.verdict] || 0) + 1;
    if (b.id !== c.id) dis.push(`${K} line ${i + 1}: B result id ${b.id} is not case id ${c.id}`);
    if (b.result !== 'ACCEPT') dis.push(`${K} ${c.id}: B ${b.result}: ${b.reason}`);
    if (K === 'K10') return;
    const e = expect.get(c.id);
    if (!e) { dis.push(`${K} ${c.id}: no line in expect.jsonl`); return; }
    seenExpect.add(c.id);
    if (a.verdict !== e.expect) { r.verdict_vs_expect_mismatch++; dis.push(`${K} ${c.id}: A says ${a.verdict}, expect.jsonl says ${e.expect}`); }
    if (e.witness !== null && e.witness !== undefined) {
      r.expected_witness_checked++;
      try {
        const net = parseExport(c.export_text);
        const box = parseQuery(c.query, net);
        checkWitness(net, box, box.label, e.witness);
      } catch (err) { dis.push(`${K} ${c.id}: the expected witness ${JSON.stringify(e.witness)} fails B's check: ${err.message}`); }
      if (JSON.stringify(a.witness) === JSON.stringify(e.witness)) r.A_witness_equals_expected++;
      else r.A_witness_differs = (r.A_witness_differs || []).concat([{ id: c.id, A: a.witness, expected: e.witness }]);
    }
  });
  report[K] = r;
}
for (const id of expect.keys()) if (!seenExpect.has(id)) dis.push(`expect.jsonl ${id}: no case in K1-K9`);

const man = JSON.parse(fs.readFileSync(path.join(adir, 'red-for-B', 'MANIFEST.json'), 'utf8'));
const red = [];
const byFile = {};
for (const m of man.cases) {
  if (!byFile[m.file]) byFile[m.file] = jl(path.join(rdir, 'red-' + m.file.replace('.cases.jsonl', '') + '.out'));
  const b = byFile[m.file].find((x) => x.id === m.id);
  const got = b ? b.result : 'MISSING';
  red.push({ control: m.control, id: m.id, expected_B: m.expected_B, B: got, reason: b ? b.reason : null });
  if (got !== m.expected_B) dis.push(`red ${m.id}: B ${got}, MANIFEST expects ${m.expected_B}`);
}
for (const f of Object.keys(byFile)) {
  for (const b of byFile[f]) if (!man.cases.some((m) => m.id === b.id)) dis.push(`red ${f}: case ${b.id} not in MANIFEST`);
}
report.red_for_B = red;
report.disagreements = dis;
process.stdout.write(JSON.stringify(report, null, 1) + '\n');
process.stdout.write(`compare: ${dis.length} disagreement(s)\n`);
process.exitCode = dis.length ? 1 : 0;
