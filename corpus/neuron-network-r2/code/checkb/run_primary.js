#!/usr/bin/env node
'use strict';
// Checker B on the PRIMARY cell (XOR-2, r = 3/8), through the adapter, with B's decision files
// unchanged (circuit_b.js, match_b.js, count_b.js, circ_b.js and the frozen checker). B side only:
// this script never opens A's count (count-a.json), A's standing.json or A's match.json verdict fields;
// the adapter copies A's match class into "claimed", which B's class never reads.
//   node run_primary.js CELL_DIR SIDE_A_ATTEMPT_DIR OUTDIR
// Writes OUTDIR/inputs/*.json (circ-b/1), standings-b.jsonl (circuit_b, one line per fit),
// match-b.jsonl (match_b, one line per fit) and count-b.json (count_b on standings-b.jsonl, r 3/8, n 100).
// Exit 0 when every fit was processed and count-b.json written; 1 otherwise.
const fs = require('fs');
const path = require('path');
const { adapt } = require('./adapt_a');
const circuitB = require('./circuit_b');
const matchB = require('./match_b');
const { decide } = require('./count_b');

const [CELL, SA, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const INP = path.join(OUT, 'inputs');
fs.mkdirSync(INP, { recursive: true });
const fits = fs.readdirSync(path.join(SA, 'fits')).filter((f) => !f.startsWith('.')).sort();
const recs = [], ms = [];
let errors = 0;
for (const f of fits) {
  try {
    const o = { verify: path.join(SA, 'fits', f, 'verify'), match: path.join(SA, 'fits', f, 'match'), export: path.join(CELL, 'runs', f, 'export.json'), fit: path.join(CELL, 'runs', f, 'fit.json') };
    if (!fs.existsSync(o.match)) delete o.match;
    const inp = adapt(o);
    const p = path.join(INP, f + '.json');
    fs.writeFileSync(p, JSON.stringify(inp) + '\n');
    const s = circuitB.runFile(p);
    s.fit_dir = f;
    s.export_file_bytes_identical = inp.meta.export_file_bytes_identical;
    recs.push(s);
    const m = matchB.runFile(p);
    delete m.a_claimed; delete m.agree; // A's claim is compared later, by compare_primary.js
    m.fit_dir = f;
    ms.push(m);
  } catch (e) { errors++; process.stdout.write(`ERROR ${f}: ${e.message}\n`); }
}
fs.writeFileSync(path.join(OUT, 'standings-b.jsonl'), recs.map((r) => JSON.stringify(r)).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'match-b.jsonl'), ms.map((r) => JSON.stringify(r)).join('\n') + '\n');
const d = decide(recs, { r: '3/8', n: 100 });
fs.writeFileSync(path.join(OUT, 'count-b.json'), JSON.stringify(d, null, 1) + '\n');
const tally = (rs) => { const t = {}; for (const r of recs) { const s = r.standings.find((x) => x.r === rs); const k = s.standing + (s.kind ? ` (${s.kind})` : ''); t[k] = (t[k] || 0) + 1; } return t; };
const c2 = {}; for (const r of recs) c2[r.check2] = (c2[r.check2] || 0) + 1;
const cls = {}; for (const m of ms) cls[m.class] = (cls[m.class] || 0) + 1;
process.stdout.write(`fits: ${fits.length}; processed ${recs.length}; errors ${errors}; export bytes identical ${recs.filter((r) => r.export_file_bytes_identical === true).length}\n`);
for (const rs of ['1/8', '1/4', '3/8', '7/16', '15/32', '1/2']) process.stdout.write(`standing at ${rs}: ${JSON.stringify(tally(rs))}\n`);
process.stdout.write(`check 2: ${JSON.stringify(c2)}\n`);
process.stdout.write(`B classes (all fits): ${JSON.stringify(cls)}\n`);
process.stdout.write(`B count: R = ${d.R} of ${d.N}; counts ${JSON.stringify(d.counts)}; S+ ${d.Splus.verdict}; S- ${d.Sminus.verdict}; reading ${d.reading}; CI ${d.ci ? d.ci.interval_outward.join(' to ') : '-'} (lower ${d.ci && d.ci.lower_bracket.join(', ')}; upper ${d.ci && d.ci.upper_bracket.join(', ')})\n`);
if (d.problems.length) process.stdout.write(`B problems: ${JSON.stringify(d.problems.slice(0, 5))}${d.problems.length > 5 ? ' …' : ''}\n`);
process.exitCode = errors ? 1 : 0;
