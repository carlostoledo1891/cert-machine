#!/usr/bin/env node
'use strict';
// Checker B, circuits extension: a trained circuit's standing per radius (PREREG-CIRC "Deciding
// robustness exactly"), from B's own acceptances of A's per-ball certificates, with check 2 (r = 1/2).
//   node circuit_b.js INPUT.json [INPUT2.json ...] [--out FILE.jsonl]
// One JSON line per input. Exit: 0 no REFUSED (control) and check 2 shown for every circuit;
// 1 some REFUSED (control), an unreadable input, or check 2 not shown (FAIL or NOT SHOWN);
// 2 none of those, but some REFUSED (resources).
const fs = require('fs');
const Q = require('./rat');
const { Reject } = Q;
const { sha256, checkWitness } = require('./check');
const { forward } = require('./forward');
const C = require('./circ_b');

// B re-checks an earlier radius's accepted witness inside the larger ball (balls are nested: the
// witness y with |y_i - b_i| <= r0 <= r lies in the ball of radius r, and is wrong there too).
function nestedWitnessHolds(net, ref, r) {
  const b = ref.vertex;
  const box = { lo: b.map((x) => Q.sub(Q.int(x), r)), hi: b.map((x) => Q.add(Q.int(x), r)) };
  try { checkWitness(net, box, C.target(b), ref.witness); return true; } catch (e) { if (e instanceof Reject) return false; throw e; }
}

// B's own point for check 2, made without A: y = (1/2, 0, ..., 0) lies in the closed balls of
// radius 1/2 of b = 0 and b = e_1, whose targets differ; the circuit gives one value at y, so y is
// wrong for one of the two balls (PREREG-CIRC check 2, "the midpoint of two adjacent vertices").
function midpoint(net) {
  const y = new Array(net.n).fill(Q.ZERO);
  y[0] = Q.HALF;
  const h = forward(net, y);
  const out = Q.isZero(h[net.m - 1]) ? 0 : 1;
  const b = new Array(net.n).fill(0);
  if (out === 0) b[0] = 1; // wrong for e_1 (target 1); else wrong for 0 (target 0)
  const ok = nestedWitnessHolds(net, { vertex: b, witness: y.map(Q.str) }, Q.HALF);
  return { witness: y.map(Q.str), vertex: b, output: out, b_accepts: ok };
}

function circuitStandings(inp) {
  const radii = C.LADDER_S.concat([C.HALF_S]);
  const out = { id: inp.id, arm: inp.arm.name, r: inp.rStr, fit: inp.fit, export_sha256: null, standings: [], check2: null, midpoint: null, warnings: [] };
  if (inp.fit === 'error') {
    for (const rs of radii) out.standings.push({ r: rs, standing: 'REFUSED', kind: 'resources', reason: 'the fit raised an error (PREREG-CIRC: an error is REFUSED (resources))', by: 'fit' });
    out.check2 = 'N/A';
    return out;
  }
  if (inp.fit === 'nonfinite') {
    for (const rs of radii) out.standings.push({ r: rs, standing: 'NO CIRCUIT', reason: 'non-finite fit: a result, no export; counted as not robust', by: 'fit' });
    out.check2 = 'N/A';
    return out;
  }
  const net = inp.net;
  out.export_sha256 = sha256(inp.exportText);
  const groups = C.groupByEps(inp.balls);
  const unreadable = groups.get(null) || [];
  for (const k of groups.keys()) if (k !== null && !radii.includes(k)) out.warnings.push(`certificates at radius ${k}, which is neither on the ladder nor 1/2: not used`);
  let refuted = null; // {vertex, witness, r}
  for (const rs of radii) {
    const r = Q.parse(rs, 'radius');
    const items = groups.get(rs) || [];
    let st = null, n = 0;
    if (unreadable.length) {
      st = { standing: 'REFUSED', kind: 'control', reason: `${unreadable.length} certificate item(s) with an unreadable radius` };
    } else if (items.length) {
      const chk = C.checkBalls(inp.exportText, net, items, r, C.target);
      n = chk.slots.filter((s) => s.res).length + chk.extra.length;
      st = C.standingOf(chk);
    }
    let rec;
    if (st && st.standing === 'REFUSED' && st.kind === 'control') {
      rec = Object.assign({ r: rs, by: 'certificates', checked: n }, st);
    } else if (refuted) {
      const holds = nestedWitnessHolds(net, refuted, r);
      if (!holds) rec = { r: rs, standing: 'REFUSED', kind: 'control', reason: `the witness accepted at ${refuted.r} fails B's re-check at ${rs}`, by: 'nesting', checked: n };
      else if (st && st.standing === 'REFUTED') rec = Object.assign({ r: rs, by: 'certificates', checked: n }, st);
      else if (st && st.standing === 'CERTIFIED') rec = { r: rs, standing: 'REFUSED', kind: 'control', reason: `CERTIFIED at ${rs} contradicts the witness accepted at ${refuted.r}`, by: 'certificates', checked: n };
      else rec = { r: rs, standing: 'REFUTED', vertex: refuted.vertex, witness: refuted.witness, reason: `nested: the witness accepted at ${refuted.r} re-checked by B inside the ball of radius ${rs}`, by: 'nesting', checked: n };
    } else if (st) {
      rec = Object.assign({ r: rs, by: 'certificates', checked: n }, st);
    } else {
      rec = { r: rs, standing: 'REFUSED', kind: 'control', reason: `no certificate supplied at radius ${rs}, and no smaller radius is REFUTED`, by: 'none', checked: 0 };
    }
    if (rec.standing === 'REFUTED' && !refuted) refuted = { vertex: rec.vertex, witness: rec.witness, r: rs };
    out.standings.push(rec);
  }
  const half = out.standings[out.standings.length - 1];
  out.check2 = half.standing === 'REFUTED' ? 'PASS' : (half.standing === 'CERTIFIED' ? 'FAIL' : 'NOT SHOWN');
  out.midpoint = midpoint(net);
  return out;
}

function standingAt(rec, rs) { return rec.standings.find((s) => s.r === rs) || null; }

function errorRecord(raw, e) {
  const id = raw && typeof raw.id === 'string' ? raw.id : null;
  const radii = C.LADDER_S.concat([C.HALF_S]);
  return {
    id, arm: raw && raw.arm, r: raw && raw.r, fit: raw && raw.fit, input_error: e.message,
    standings: radii.map((rs) => ({ r: rs, standing: 'REFUSED', kind: 'control', reason: 'B could not read the input: ' + e.message, by: 'input' })),
    check2: 'NOT SHOWN', midpoint: null, warnings: [],
  };
}

function runFile(p) {
  let raw = null;
  try {
    raw = JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (e) { return errorRecord(null, new Reject(`input file ${p} is not JSON`)); }
  try {
    return circuitStandings(C.readInput(raw, require('path').dirname(require('path').resolve(p))));
  } catch (e) {
    if (e instanceof Reject) return errorRecord(raw, e);
    return errorRecord(raw, new Error('B could not decide: ' + e.message));
  }
}

function exitOf(recs) {
  let ctl = false, res = false;
  for (const r of recs) {
    if (r.input_error) ctl = true;
    if (r.check2 === 'FAIL' || r.check2 === 'NOT SHOWN') ctl = true;
    for (const s of r.standings) {
      if (s.standing === 'REFUSED' && s.kind === 'control') ctl = true;
      if (s.standing === 'REFUSED' && s.kind === 'resources') res = true;
    }
  }
  return ctl ? 1 : (res ? 2 : 0);
}

function main(argv) {
  const args = argv.slice(2);
  let outPath = null;
  const oi = args.indexOf('--out');
  if (oi >= 0) { outPath = args[oi + 1]; args.splice(oi, 2); }
  if (!args.length) { process.stderr.write('usage: circuit_b.js INPUT.json [...] [--out FILE.jsonl]\n'); return 2; }
  const recs = args.map(runFile);
  const text = recs.map((r) => JSON.stringify(r)).join('\n') + '\n';
  if (outPath) fs.writeFileSync(outPath, text); else process.stdout.write(text);
  for (const r of recs) {
    process.stdout.write(`${r.id}: ${r.standings.map((s) => `${s.r} ${s.standing}${s.kind ? ' (' + s.kind + ')' : ''}`).join('; ')}; check 2 ${r.check2}\n`);
  }
  const st = exitOf(recs);
  process.stdout.write(`circuit_b: ${recs.length} circuit(s); exit ${st}\n`);
  return st;
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { circuitStandings, standingAt, runFile, exitOf, errorRecord };
