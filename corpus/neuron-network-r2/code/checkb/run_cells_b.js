#!/usr/bin/env node
'use strict';
// Checker B on every cell of the matrix, B's side only, through the adapter, with B's decision files
// unchanged. Never opens a count-a.json, standing.json or match.json (A's class reaches the adapted input
// as "claimed", which B's class never reads, and is dropped from B's outputs here).
//   node run_cells_b.js MATRIX_DIR OUTDIR SCRATCH_DIR
// Per cell (the highest side-a/attempt-N): OUTDIR/<CELL>/standings-b.jsonl, match-b.jsonl,
// onegate-b.jsonl (A's unmapped one-gate section certificates, checked by the frozen checkCase, for the
// side-by-side report), inputs.sha256 (the adapted circ-b/1 inputs, written to SCRATCH_DIR and
// re-derivable by adapt_a.js from A's pinned files), count-b.json (count_b at the cell's radius, n 100).
// Then OUTDIR/runwide-check2-b.json: every circuit's standing at 1/2 under B.
// Exit 0 when every fit of every cell was processed; 1 otherwise.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { adapt } = require('./adapt_a');
const circuitB = require('./circuit_b');
const matchB = require('./match_b');
const { decide } = require('./count_b');
const { checkCase } = require('./check');

const [MX, OUT, SCR] = process.argv.slice(2).map((p) => path.resolve(p));
let errors = 0;
const runwide = [];
const summary = [];
const cells = fs.readdirSync(MX).filter((d) => /\.attempt-[0-9]+$/.test(d) && fs.statSync(path.join(MX, d)).isDirectory()).sort();
for (const cdir of cells) {
  const name = cdir.replace(/\.attempt-[0-9]+$/, '');
  const inner = fs.readdirSync(path.join(MX, cdir)).find((x) => !x.startsWith('.') && fs.statSync(path.join(MX, cdir, x)).isDirectory());
  const CELL = path.join(MX, cdir, inner);
  const atts = fs.readdirSync(path.join(CELL, 'side-a')).filter((x) => /^attempt-[0-9]+$/.test(x)).sort((a, b) => Number(a.split('-')[1]) - Number(b.split('-')[1]));
  const att = atts[atts.length - 1];
  const SA = path.join(CELL, 'side-a', att);
  const od = path.join(OUT, name), sd = path.join(SCR, name);
  fs.mkdirSync(od, { recursive: true }); fs.mkdirSync(sd, { recursive: true });
  const recs = [], ms = [], og = [], sums = [];
  let cellR = null;
  for (const f of fs.readdirSync(path.join(SA, 'fits')).filter((x) => !x.startsWith('.')).sort()) {
    try {
      const o = { verify: path.join(SA, 'fits', f, 'verify'), match: path.join(SA, 'fits', f, 'match'), export: path.join(CELL, 'runs', f, 'export.json'), fit: path.join(CELL, 'runs', f, 'fit.json') };
      if (!fs.existsSync(o.match)) delete o.match;
      const inp = adapt(o);
      if (o.match === undefined && cellR === null) cellR = inp.r;
      const text = JSON.stringify(inp) + '\n';
      const p = path.join(sd, f + '.json');
      fs.writeFileSync(p, text);
      sums.push(`${crypto.createHash('sha256').update(text).digest('hex')}  ${f}.json`);
      const s = circuitB.runFile(p);
      s.fit_dir = f; s.export_file_bytes_identical = inp.meta.export_file_bytes_identical;
      recs.push(s);
      runwide.push({ cell: name, fit: f, half: (s.standings.find((x) => x.r === '1/2') || {}).standing || null, half_by: (s.standings.find((x) => x.r === '1/2') || {}).by || null, check2: s.check2 });
      const m = matchB.runFile(p);
      delete m.a_claimed; delete m.agree; m.fit_dir = f;
      ms.push(m);
      const un = (inp.meta.a_unmapped || []).map((x) => { const r = checkCase(x.export_text, x.query, x.cert); return { id: x.id, kind: x.kind, a_verdict: x.cert && x.cert.verdict, b: r.result, reason: r.result === 'ACCEPT' ? undefined : r.reason }; });
      if (un.length) og.push({ fit_dir: f, items: un });
      fs.unlinkSync(p);
    } catch (e) { errors++; process.stdout.write(`ERROR ${name}/${f}: ${e.message}\n`); }
  }
  const rs = recs.length ? recs[0].r : null;
  fs.writeFileSync(path.join(od, 'standings-b.jsonl'), recs.map((r) => JSON.stringify(r)).join('\n') + '\n');
  fs.writeFileSync(path.join(od, 'match-b.jsonl'), ms.map((r) => JSON.stringify(r)).join('\n') + '\n');
  fs.writeFileSync(path.join(od, 'onegate-b.jsonl'), og.map((r) => JSON.stringify(r)).join('\n') + (og.length ? '\n' : ''));
  fs.writeFileSync(path.join(od, 'inputs.sha256'), sums.join('\n') + '\n');
  const d = decide(recs, { r: rs, n: 100 });
  fs.writeFileSync(path.join(od, 'count-b.json'), JSON.stringify(Object.assign({ cell: name, side_a_attempt: att }, d), null, 1) + '\n');
  const tal = (r) => { const t = {}; for (const x of recs) { const s = x.standings.find((y) => y.r === r); const k = s.standing + (s.kind ? ` (${s.kind})` : ''); t[k] = (t[k] || 0) + 1; } return t; };
  const cls = {}; for (const m of ms) cls[m.class] = (cls[m.class] || 0) + 1;
  const c2 = {}; for (const x of recs) c2[x.check2] = (c2[x.check2] || 0) + 1;
  const certs = recs.reduce((a, x) => a + x.standings.reduce((b, s) => b + (s.checked || 0), 0), 0) + ms.reduce((a, m) => a + (m.certificates_checked || 0), 0);
  const line = { cell: name, side_a_attempt: att, r: rs, fits: recs.length, certificates_checked: certs, R: d.R, M: ms.filter((m) => m.class === 'MATCH E1' || m.class === 'MATCH chain').length, classes: cls, check2: c2, at_r: tal(rs), reading: d.reading, Splus: d.Splus.verdict, Sminus: d.Sminus.verdict, ci: d.ci && d.ci.interval_outward, problems: d.problems.length, count_b_sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(od, 'count-b.json'))).digest('hex') };
  summary.push(line);
  process.stdout.write(JSON.stringify(line) + '\n');
}
const bad = runwide.filter((x) => x.half !== 'REFUTED');
const rw = { circuits: runwide.length, refuted_at_half: runwide.length - bad.length, not_refuted: bad, by: runwide.reduce((a, x) => (a[x.half_by] = (a[x.half_by] || 0) + 1, a), {}), check2: runwide.reduce((a, x) => (a[x.check2] = (a[x.check2] || 0) + 1, a), {}) };
fs.writeFileSync(path.join(OUT, 'runwide-check2-b.json'), JSON.stringify(rw, null, 1) + '\n');
fs.writeFileSync(path.join(OUT, 'summary-b.jsonl'), summary.map((x) => JSON.stringify(x)).join('\n') + '\n');
process.stdout.write(`run-wide check 2 (B): ${rw.refuted_at_half} of ${rw.circuits} circuits REFUTED at 1/2; not REFUTED: ${bad.length}; by ${JSON.stringify(rw.by)}; check2 ${JSON.stringify(rw.check2)}\n`);
process.stdout.write(`run_cells_b: ${cells.length} cells, ${errors} error(s); exit ${errors ? 1 : 0}\n`);
process.exitCode = errors ? 1 : 0;
