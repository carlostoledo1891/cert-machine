'use strict';
// Checker B's own exact forward evaluator (CERT-FORMAT section 3, protocol 4.1 and
// section 2). Unit by unit in index order, exact rationals only.
const Q = require('./rat');

function act(name, t) {
  switch (name) {
    case 'G': return (Q.sign(t) > 0 && Q.le(t, Q.ONE)) ? Q.ONE : Q.ZERO; // 0 < t <= 1
    case 'S': return Q.sign(t) > 0 ? Q.ONE : Q.ZERO; // t > 0
    case 'RELU': return Q.sign(t) > 0 ? t : Q.ZERO;
    case 'HAT': { // max(0, min(2t, 2 - 2t))
      const a = Q.mul(Q.TWO, t), b = Q.sub(Q.TWO, Q.mul(Q.TWO, t));
      return Q.max(Q.ZERO, Q.min(a, b));
    }
    case 'LINEAR': return t;
    default: throw new Error('unknown activation ' + name);
  }
}

// y: array of n rationals. Returns h: array of m rationals.
// aTerm(k) optionally supplies the raw-input part sum_i a_ki*y_i precomputed (fast path
// for images); when absent it is computed here.
function forward(net, y, aTerm) {
  const h = new Array(net.m);
  for (let k = 0; k < net.m; k++) {
    const u = net.units[k];
    let t = u.c;
    if (aTerm) t = Q.add(t, aTerm(k));
    else for (const [i, w] of u.a) t = Q.add(t, Q.mul(w, y[i]));
    for (const [j, w] of u.v) t = Q.add(t, Q.mul(w, h[j]));
    h[k] = act(u.act, t);
  }
  return h;
}

// The class the network assigns, or null when no class wins (a tie among the top
// logits; or, for one logit, exactly 0). Section 3's rules.
function predicted(net, h) {
  const o = net.output;
  if (o.kind === 'circuit') {
    const v = h[net.m - 1];
    if (Q.eq(v, Q.ONE)) return 1;
    if (Q.isZero(v)) return 0;
    throw new Error('circuit output not 0 or 1');
  }
  if (o.kind === 'logit') {
    const s = Q.sign(h[o.unit]);
    return s > 0 ? 1 : (s < 0 ? 0 : null);
  }
  let best = 0, tie = false;
  for (let c = 1; c < o.units.length; c++) {
    const r = Q.cmp(h[o.units[c]], h[o.units[best]]);
    if (r > 0) { best = c; tie = false; } else if (r === 0) tie = true;
  }
  return tie ? null : best;
}

// Correct iff the predicted class equals the label (a tie / a zero logit is wrong for every label).
function correct(net, h, label) {
  const p = predicted(net, h);
  return p !== null && p === label;
}

module.exports = { act, forward, predicted, correct };
