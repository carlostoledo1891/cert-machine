'use strict';
// W2 · Lemma R of PREREG-6, built here from the candidate alone, and the circuit evaluated directly.
//
// An inequality is {coef: [Q x L], c0: Q, strict: bool, label}, meaning  coef·y + c0 >= 0  (strict: > 0).
// For b in {0,1}^L, p = ind(par b), g(y) = a·y + c, l_h(y) = u·y + v·h + d, Box = { b_i - r <= y_i <= b_i + r }:
//   h = 1:  Box, g > 0, g <= 1,       with the output-failure conditions on l_1
//   h = 0:  Box with g <= 0, or with g > 1, each with the output-failure conditions on l_0
// output-failure conditions: p = 1: (l_h <= 0) or (l_h > 1);  p = 0: (l_h > 0 and l_h <= 1).
// Odd ball: 2 + 2*2 = 6 systems; even ball: 1 + 2*1 = 3 systems. L = 3: 36 systems; L = 2: 18.

const R = require('./rat');
const { Q, ZERO, ONE, add, sub, neg, dot, cmp, sign } = R;

// The canonical gate: G(t) = 1 iff 0 < t <= 1.
function G(t) { return sign(t) > 0 && cmp(t, ONE) <= 0 ? ONE : ZERO; }

function balls(L) {
  const out = [];
  for (let k = 0; k < (1 << L); k++) {
    const b = [];
    for (let i = L - 1; i >= 0; i--) b.push((k >> i) & 1); // lexicographic: 00..0 first, b[0] is b_1
    out.push(b);
  }
  return out;
}
const parity = (b) => b.reduce((s, x) => s ^ x, 0);

function ineq(coef, c0, strict, label) { return { coef, c0, strict, label }; }

function buildSystems(cand) {
  const { L, a, c, u, v, d, r } = cand;
  const unit = (i, s) => Array.from({ length: L }, (_, j) => (j === i ? Q(s) : ZERO));
  const negv = (x) => x.map(neg);
  const systems = [];
  for (const b of balls(L)) {
    const p = parity(b);
    const bs = b.join('');
    const box = [];
    for (let i = 0; i < L; i++) {
      const bi = Q(b[i]);
      box.push(ineq(unit(i, 1), neg(sub(bi, r)), false, `y${i + 1} >= ${b[i]} - r`)); // y_i - (b_i - r) >= 0
      box.push(ineq(unit(i, -1), add(bi, r), false, `y${i + 1} <= ${b[i]} + r`));     // (b_i + r) - y_i >= 0
    }
    const gOn = [ineq(a, c, true, 'g > 0'), ineq(negv(a), sub(ONE, c), false, 'g <= 1')];
    const gOff = [
      { tag: 'g<=0', ineqs: [ineq(negv(a), neg(c), false, 'g <= 0')] },
      { tag: 'g>1', ineqs: [ineq(a, sub(c, ONE), true, 'g > 1')] },
    ];
    const outFail = (h) => {
      const k = add(R.mul(v, Q(h)), d); // l_h(y) = u·y + k
      if (p === 1) return [
        { tag: `l${h}<=0`, ineqs: [ineq(negv(u), neg(k), false, `l${h} <= 0`)] },
        { tag: `l${h}>1`, ineqs: [ineq(u, sub(k, ONE), true, `l${h} > 1`)] },
      ];
      return [{ tag: `0<l${h}<=1`, ineqs: [ineq(u, k, true, `l${h} > 0`), ineq(negv(u), sub(ONE, k), false, `l${h} <= 1`)] }];
    };
    for (const of of outFail(1)) {
      systems.push({ id: `b=${bs} h=1 0<g<=1 ${of.tag}`, ball: b, p, h: 1, ineqs: [...box, ...gOn, ...of.ineqs] });
    }
    for (const go of gOff) {
      for (const of of outFail(0)) {
        systems.push({ id: `b=${bs} h=0 ${go.tag} ${of.tag}`, ball: b, p, h: 0, ineqs: [...box, ...go.ineqs, ...of.ineqs] });
      }
    }
  }
  return systems;
}

// Direct exact evaluation of TwoGate(a, c, u, v, d) at y.
function evalCircuit(cand, y) {
  const g = add(dot(cand.a, y), cand.c);
  const h = G(g);
  const l = add(add(dot(cand.u, y), R.mul(cand.v, h)), cand.d);
  const out = G(l);
  return { g, h, l, out };
}

// y in the closed unclipped inf-norm ball B_r(b).
function inBall(cand, b, y) {
  return y.every((yi, i) => cmp(R.sub(yi, Q(b[i])), neg(cand.r)) >= 0 && cmp(R.sub(yi, Q(b[i])), cand.r) <= 0);
}

// Does y satisfy every inequality of a system (exactly, strict ones strictly)?
function satisfies(ineqs, y) {
  return ineqs.every((q) => { const s = sign(add(dot(q.coef, y), q.c0)); return q.strict ? s > 0 : s >= 0; });
}

module.exports = { G, balls, parity, buildSystems, evalCircuit, inBall, satisfies };
