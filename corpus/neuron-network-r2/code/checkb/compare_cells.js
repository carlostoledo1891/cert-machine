#!/usr/bin/env node
'use strict';
// After every cell's count-b.json is written: read each cell's A files (count-a.json, per-fit
// standing.json and match.json) and compare with B: R, M, every standing per radius, check 2, each class,
// the interval. Report only; decides nothing. Refuses a cell whose count-b.json does not exist.
// Class correspondence (A -> B): MATCH -> MATCH E1 | MATCH chain; ONE-GATE -> one-gate;
// OTHER -> robust, other structure; UNDECIDED or "not decided ..." -> NOT DECIDED.
// A fit where A says ONE-GATE and B does not is listed as the KNOWN one-gate reading difference, side by
// side with A's one-gate section certificates (checked by B's frozen checkCase in run_cells_b.js).
//   node compare_cells.js MATRIX_DIR OUTDIR
const fs = require('fs');
const path = require('path');
const [MX, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const L = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
const aWordToB = (a) => (a === 'MATCH' ? ['MATCH E1', 'MATCH chain'] : a === 'ONE-GATE' ? ['one-gate'] : a === 'OTHER' ? ['robust, other structure'] : (a === 'UNDECIDED' || /^not decided/i.test(String(a))) ? ['NOT DECIDED'] : []);
const aCheck2 = (s) => (/^fired/.test(s) ? 'PASS' : (/CERTIFIED at 1\/2/.test(s) ? 'FAIL' : (/^not applicable/.test(s) ? 'N/A' : 'NOT SHOWN')));
const bSt = (s) => s.standing + (s.kind ? ` (${s.kind})` : '');
function rat(s) { const [p, q] = String(s).split('/'); return [BigInt(p), BigInt(q || '1')]; }
function bra(s) { const m = /^([0-9]+)\/2\^([0-9]+)$/.exec(s); return [BigInt(m[1]), 1n << BigInt(m[2])]; }
const le = (x, y) => x[0] * y[1] <= y[0] * x[1];
const overlap = (aE, bB) => le(rat(aE[0]), bra(bB[1])) && le(bra(bB[0]), rat(aE[1]));
const table = [], allDis = [], onegate = [];
for (const cdir of fs.readdirSync(MX).filter((d) => /\.attempt-[0-9]+$/.test(d) && fs.statSync(path.join(MX, d)).isDirectory()).sort()) {
  const name = cdir.replace(/\.attempt-[0-9]+$/, '');
  const od = path.join(OUT, name);
  if (!fs.existsSync(path.join(od, 'count-b.json'))) { process.stdout.write(`${name}: count-b.json not written; refusing to read A's count\n`); process.exitCode = 1; continue; }
  const B = JSON.parse(fs.readFileSync(path.join(od, 'count-b.json'), 'utf8'));
  const inner = fs.readdirSync(path.join(MX, cdir)).find((x) => !x.startsWith('.') && fs.statSync(path.join(MX, cdir, x)).isDirectory());
  const SA = path.join(MX, cdir, inner, 'side-a', B.side_a_attempt);
  const A = JSON.parse(fs.readFileSync(path.join(SA, 'count-a.json'), 'utf8'));
  const recs = L(path.join(od, 'standings-b.jsonl')), ms = L(path.join(od, 'match-b.jsonl')), og = L(path.join(od, 'onegate-b.jsonl'));
  const dis = [];
  const clsA = {}, clsB = {};
  let c2a = 0;
  for (const r of recs) {
    const sa = JSON.parse(fs.readFileSync(path.join(SA, 'fits', r.fit_dir, 'verify', 'standing.json'), 'utf8'));
    for (const s of r.standings) {
      const a = sa.standings && sa.standings[s.r] ? sa.standings[s.r].standing : null;
      if (a !== bSt(s)) dis.push({ kind: 'standing', fit: r.fit_dir, r: s.r, b: bSt(s), a });
    }
    if (aCheck2(sa.check2) === 'PASS') c2a++;
    if (aCheck2(sa.check2) !== r.check2) dis.push({ kind: 'check2', fit: r.fit_dir, b: r.check2, a: sa.check2 });
    const m = ms.find((x) => x.fit_dir === r.fit_dir);
    const mp = path.join(SA, 'fits', r.fit_dir, 'match', 'match.json');
    const ma = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, 'utf8')) : null;
    const ac = ma ? ma.class : null;
    const acKey = ac && /^not decided/i.test(ac) ? 'not decided' : ac;
    clsA[acKey] = (clsA[acKey] || 0) + 1; clsB[m.class] = (clsB[m.class] || 0) + 1;
    const ogf = og.find((x) => x.fit_dir === r.fit_dir);
    const sec = ogf ? ogf.items.map((i) => `${i.kind} ${i.a_verdict} B:${i.b}`) : [];
    if (ac === 'ONE-GATE' || m.class === 'one-gate' || (m.class === 'NOT DECIDED' && /constant at the vertices/.test((m.reasons || []).join()))) {
      onegate.push({ cell: name, fit: r.fit_dir, b_class: m.class, b_reason: (m.reasons || []).join(' // '), a_class: ac, gate1_vertex_fn: m.vertex_functions && m.vertex_functions[0].table, a_onegate_sections_checked_by_B: sec });
    }
    if (ac !== null && !aWordToB(ac).includes(m.class)) {
      const known = ac === 'ONE-GATE' && m.class !== 'one-gate';
      dis.push({ kind: known ? 'class (known one-gate reading)' : 'class', fit: r.fit_dir, b: m.class, a: ac, b_reasons: m.reasons });
    }
  }
  const bM = ms.filter((m) => m.class === 'MATCH E1' || m.class === 'MATCH chain').length;
  if (B.R !== A.R) dis.push({ kind: 'R', b: B.R, a: A.R });
  if (bM !== A.M) dis.push({ kind: 'M', b: bM, a: A.M });
  const iv = A.R_interval;
  let ivOk = null;
  if (iv && iv.lower_enclosure && B.ci) { ivOk = overlap(iv.lower_enclosure, B.ci.lower_bracket) && overlap(iv.upper_enclosure, B.ci.upper_bracket); if (!ivOk) dis.push({ kind: 'interval', b: B.ci.interval_outward, a: iv.interval }); }
  const row = { cell: name, r: B.r, side_a_attempt: B.side_a_attempt, R_b: B.R, R_a: A.R, M_b: bM, M_a: A.M, classes_b: clsB, classes_a: clsA, check2_b_pass: recs.filter((x) => x.check2 === 'PASS').length, check2_a_pass: c2a, ci_b: B.ci && B.ci.interval_outward, ci_a: iv && iv.interval, ci_enclosures_overlap: ivOk, reading_b: B.reading, Splus_b: B.Splus.verdict, Sminus_b: B.Sminus.verdict, a_verdicts: A.primary ? { S_plus: A.primary.S_plus, S_minus: A.primary.S_minus } : null, disagreements: dis.length, disagreements_other_than_known: dis.filter((d) => d.kind !== 'class (known one-gate reading)').length };
  table.push(row);
  for (const d of dis) allDis.push(Object.assign({ cell: name }, d));
}
fs.writeFileSync(path.join(OUT, 'compare-cells.jsonl'), table.map((x) => JSON.stringify(x)).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'disagreements.jsonl'), allDis.map((x) => JSON.stringify(x)).join('\n') + (allDis.length ? '\n' : ''));
fs.writeFileSync(path.join(OUT, 'onegate-side-by-side.jsonl'), onegate.map((x) => JSON.stringify(x)).join('\n') + (onegate.length ? '\n' : ''));
for (const t of table) process.stdout.write(`${t.cell} (A ${t.side_a_attempt}): R B ${t.R_b} / A ${t.R_a}; M B ${t.M_b} / A ${t.M_a}; classes B ${JSON.stringify(t.classes_b)} / A ${JSON.stringify(t.classes_a)}; check 2 PASS B ${t.check2_b_pass} / A ${t.check2_a_pass}; CI B ${t.ci_b && t.ci_b.join('-')} / A ${t.ci_a && t.ci_a.join('-')} (overlap ${t.ci_enclosures_overlap}); B reading ${t.reading_b}; disagreements ${t.disagreements} (${t.disagreements_other_than_known} not the known one-gate reading)\n`);
const kinds = allDis.reduce((a, d) => (a[d.kind] = (a[d.kind] || 0) + 1, a), {});
process.stdout.write(`disagreements by kind: ${JSON.stringify(kinds)}\n`);
for (const d of allDis.filter((x) => x.kind !== 'class (known one-gate reading)')) process.stdout.write(`  ${JSON.stringify(d)}\n`);
process.stdout.write(`one-gate side by side: ${onegate.length} fits (out-cells/onegate-side-by-side.jsonl)\n`);
