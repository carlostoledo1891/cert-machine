#!/usr/bin/env node
'use strict';
// W2 · an extra self-test, NOT a PREREG-6 control and not a decider. A grid sampler can only find failures, never
// prove correctness, so it checks one direction: whenever a grid point of some ball is evaluated wrong by the
// circuit, W2 must REJECT (a W2 ACCEPT there would mean Lemma R was built with a system missing). It also counts
// which kinds of Lemma R system W2 found feasible, so that every branch (g <= 0, g > 1, 0 < g <= 1; l <= 0, l > 1,
// 0 < l <= 1) is seen firing at least once. Deterministic: a fixed-seed LCG; candidates near the calibration
// circuits so that both verdicts occur.
//
//   node selftest.js [N]      (default N = 300). Exit 0 if no contradiction and every branch fired.

const R = require('./rat');
const LR = require('./lemma-r');
const W2 = require('./w2');
const { Q } = R;

let seed = 20261211n;
const rnd = (k) => { seed = (seed * 6364136223846793005n + 1442695040888963407n) % (1n << 64n); return Number((seed >> 33n) % BigInt(k)); };
const pick = (arr) => arr[rnd(arr.length)];

const BASES = [
  { a: ['1', '1', '0'], c: '-1/2', u: ['0', '0', '1'], v: '1', d: '-1/2' },
  { a: ['1/2', '1/2', '1/2'], c: '-3/4', u: ['1', '1', '1'], v: '-2', d: '-1/2' },
  { a: ['1', '0'], c: '-1/2', u: ['0', '1'], v: '1', d: '-1/2' },
  { a: ['1', '0'], c: '-1/2', u: ['0', '1'], v: '1', d: '-1/4' },
];
const JIT = ['0', '0', '0', '1/8', '-1/8', '1/4', '-1/4', '1', '-1', '3/2', '-3/2'];
const RADII = ['0', '1/10', '1/8', '1/5', '1/4', '1/3', '1/2'];

function jitter(x) { return R.str(R.add(R.parse(x), R.parse(pick(JIT)))); }

function gridWrong(cand) {
  const steps = [-2, -1, 0, 1, 2].map((s) => R.mul(cand.r, Q(s, 2)));
  for (const b of LR.balls(cand.L)) {
    const p = LR.parity(b);
    const idx = new Array(cand.L).fill(0);
    for (;;) {
      const y = idx.map((k, i) => R.add(Q(b[i]), steps[k]));
      if (R.cmp(LR.evalCircuit(cand, y).out, Q(p)) !== 0) return { b, y };
      let i = 0;
      while (i < cand.L && ++idx[i] === steps.length) { idx[i] = 0; i++; }
      if (i === cand.L) break;
    }
  }
  return null;
}

const N = Number(process.argv[2] || 300);
let accepts = 0, rejects = 0, gridHits = 0, bad = 0;
const branch = {};
for (let n = 0; n < N; n++) {
  const base = pick(BASES);
  const raw = { a: base.a.map(jitter), c: jitter(base.c), u: base.u.map(jitter), v: jitter(base.v), d: jitter(base.d), r: pick(RADII) };
  if (rnd(3) === 0) { raw.a = base.a; raw.c = base.c; raw.u = base.u; raw.v = base.v; raw.d = base.d; }
  const cand = W2.readCandidate(raw);
  const out = W2.check(cand);
  const gw = gridWrong(cand);
  if (gw) gridHits++;
  if (out.verdict === 'ACCEPT') accepts++; else rejects++;
  if (gw && out.verdict === 'ACCEPT') {
    bad++;
    console.log(`CONTRADICTION: ${JSON.stringify(raw)} grid point ball ${gw.b.join('')} y=${W2.vstr(gw.y)} wrong, W2 ACCEPT`);
  }
  for (const row of out.rows.filter((x) => x.feasible)) {
    for (const t of row.id.split(' ').slice(2)) { const k = t.replace(/l[01]/, 'l'); branch[k] = (branch[k] || 0) + 1; }
  }
}
const need = ['0<g<=1', 'g<=0', 'g>1', 'l<=0', 'l>1', '0<l<=1'];
const missing = need.filter((k) => !branch[k]);
console.log(`selftest: ${N} candidates, W2 ACCEPT ${accepts}, REJECT ${rejects}; grid found a wrong point in ${gridHits}; contradictions ${bad}`);
console.log(`selftest: feasible systems by branch ${need.map((k) => `${k}:${branch[k] || 0}`).join(' ')}${missing.length ? ` MISSING ${missing.join(',')}` : ''}`);
process.exitCode = bad === 0 && missing.length === 0 ? 0 : 1;
