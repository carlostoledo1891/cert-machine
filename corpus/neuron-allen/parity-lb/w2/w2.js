#!/usr/bin/env node
'use strict';
// W2 · exact checker 2 of PREREG-6 (Node, BigInt rationals, no library).
//
//   node w2.js CANDIDATE.json [--json OUT.json]
//
// CANDIDATE.json holds exact rationals as strings "p" or "p/q" (JSON integers also accepted, floats refused):
//   { "a": [a1, a2, a3], "c": c, "u": [u1, u2, u3], "v": v, "d": d, "r": r }
// L = length of a (3, or 2 for the two-input mode); u must have the same length; r >= 0. Other keys are ignored.
// The circuit is TwoGate(a, c, u, v, d)(y) = G(u·y + v·G(a·y + c) + d), G(t) = 1 iff 0 < t <= 1.
//
// Exit status is the verdict: 0 ACCEPT (every Lemma R system infeasible, each with a checked Motzkin certificate),
// 1 REJECT (a feasible system, its point checked by direct exact evaluation of the circuit), 2 no verdict
// (bad input, or an internal check failed: W2 does not stand behind any answer then).

const fs = require('fs');
const R = require('./rat');
const LR = require('./lemma-r');
const S = require('./simplex');

function readCandidate(obj) {
  for (const k of ['a', 'c', 'u', 'v', 'd', 'r']) if (!(k in obj)) throw new Error(`candidate lacks "${k}"`);
  if (!Array.isArray(obj.a) || !Array.isArray(obj.u)) throw new Error('a and u must be arrays');
  const L = obj.a.length;
  if (L !== 2 && L !== 3) throw new Error(`L = ${L}: only L = 3 and the two-input mode L = 2 are checked`);
  if (obj.u.length !== L) throw new Error('a and u differ in length');
  const cand = {
    L, a: obj.a.map(R.parse), c: R.parse(obj.c), u: obj.u.map(R.parse),
    v: R.parse(obj.v), d: R.parse(obj.d), r: R.parse(obj.r),
  };
  if (R.sign(cand.r) < 0) throw new Error('r < 0');
  return cand;
}

const vstr = (y) => `(${y.map(R.str).join(', ')})`;

function check(cand) {
  const systems = LR.buildSystems(cand);
  const expected = cand.L === 3 ? 36 : 18;
  if (systems.length !== expected) throw new Error(`built ${systems.length} systems, Lemma R says ${expected}`);
  const rows = [];
  const feasible = [];
  for (const sys of systems) {
    const res = S.decide(sys.ineqs, cand.L);
    const row = {
      id: sys.id, ineqs: sys.ineqs.length, strict: sys.ineqs.filter((q) => q.strict).length,
      feasible: res.feasible, reason: res.reason, phase1Iters: res.phase1Iters, phase2Iters: res.phase2Iters,
      tStar: res.tStar === undefined ? null : R.str(res.tStar),
    };
    if (res.feasible) {
      const y = res.y;
      if (!S.checkPoint(sys.ineqs, y)) throw new Error(`${sys.id}: simplex point fails the system`);
      const ev = LR.evalCircuit(cand, y);
      if (!LR.inBall(cand, sys.ball, y)) throw new Error(`${sys.id}: point outside the ball`);
      if (R.cmp(ev.h, R.Q(sys.h)) !== 0) throw new Error(`${sys.id}: first gate reads ${R.str(ev.h)}, system says ${sys.h}`);
      if (R.cmp(ev.out, R.Q(sys.p)) === 0) throw new Error(`${sys.id}: circuit output is right at the point`);
      row.point = y.map(R.str);
      row.evaluation = { g: R.str(ev.g), h: R.str(ev.h), l: R.str(ev.l), out: R.str(ev.out), parity: sys.p };
      feasible.push(row);
    } else {
      const cert = S.checkCertificate(sys.ineqs, cand.L, res.w);
      if (!cert.ok) throw new Error(`${sys.id}: infeasibility certificate fails (${cert.why})`);
      row.certificate = { multipliers: res.w.map(R.str), C: R.str(cert.C), kind: cert.kind };
    }
    rows.push(row);
  }
  return { verdict: feasible.length === 0 ? 'ACCEPT' : 'REJECT', L: cand.L, systems: rows.length, feasibleCount: feasible.length, rows, firstFeasible: feasible[0] || null };
}

function candidateEcho(cand) {
  return { L: cand.L, a: cand.a.map(R.str), c: R.str(cand.c), u: cand.u.map(R.str), v: R.str(cand.v), d: R.str(cand.d), r: R.str(cand.r) };
}

function summary(cand, out) {
  const lines = [];
  const e = candidateEcho(cand);
  lines.push(`W2 candidate L=${e.L} a=(${e.a.join(', ')}) c=${e.c} u=(${e.u.join(', ')}) v=${e.v} d=${e.d} r=${e.r}`);
  lines.push(`W2 systems ${out.systems}, feasible ${out.feasibleCount}, infeasible ${out.systems - out.feasibleCount} (each with a checked Motzkin certificate)`);
  if (out.verdict === 'REJECT') {
    const f = out.firstFeasible;
    lines.push(`W2 REJECT: feasible system [${f.id}] point y=(${f.point.join(', ')}): g=${f.evaluation.g}, h=${f.evaluation.h}, ` +
      `output G(${f.evaluation.l})=${f.evaluation.out}, parity ${f.evaluation.parity} (direct exact evaluation)`);
    for (const g of out.rows.filter((x) => x.feasible).slice(1)) lines.push(`W2   also feasible [${g.id}] y=(${g.point.join(', ')})`);
  } else {
    lines.push('W2 ACCEPT: every Lemma R system is infeasible');
  }
  return lines.join('\n');
}

function main(argv) {
  const args = argv.slice(2);
  const file = args.find((x) => !x.startsWith('--'));
  const ji = args.indexOf('--json');
  if (!file) { console.error('usage: node w2.js CANDIDATE.json [--json OUT.json]'); return 2; }
  let cand, out;
  try {
    cand = readCandidate(JSON.parse(fs.readFileSync(file, 'utf8')));
    out = check(cand);
  } catch (e) {
    console.log(`W2 NO VERDICT: ${e.message}`);
    return 2;
  }
  console.log(summary(cand, out));
  if (ji >= 0 && args[ji + 1]) {
    fs.writeFileSync(args[ji + 1], JSON.stringify({ checker: 'W2', candidate: candidateEcho(cand), ...out }, null, 1) + '\n');
  }
  return out.verdict === 'ACCEPT' ? 0 : 1;
}

module.exports = { readCandidate, check, candidateEcho, summary, vstr };
if (require.main === module) process.exitCode = main(process.argv);
