'use strict';
// Checker B for RV-A certificates (RELU, HAT, LINEAR): CERT-FORMAT section 8,
// protocol 4.3. Interval propagation, statuses, LP rows and objectives are all
// recomputed here from the network and the split list.
const Q = require('./rat');
const { Reject } = Q;
const { sparse } = require('./tree');
const { checkRootBounds } = require('./wv');
const { act } = require('./forward');

const phi = (t) => act('HAT', t);
const INF = null; // an infinite end of a piece interval
// Piece intervals [pl, pu]; null = -inf (pl) or +inf (pu).
const PIECES = {
  RELU: [[INF, Q.ZERO], [Q.ZERO, INF]],
  HAT: [[INF, Q.ZERO], [Q.ZERO, Q.HALF], [Q.HALF, Q.ONE], [Q.ONE, INF]],
};

// 8.2: interval propagation at a node with split map P (unit -> piece).
function propagate(net, box, P) {
  const m = net.m;
  const L = [], U = [], hl = [], hu = [], status = [], piece = [], decided = [];
  for (let k = 0; k < m; k++) {
    const u = net.units[k];
    let lo = u.c, hi = u.c;
    for (const [i, w] of u.a) {
      const p = Q.mul(w, box.lo[i]), q = Q.mul(w, box.hi[i]);
      lo = Q.add(lo, Q.min(p, q)); hi = Q.add(hi, Q.max(p, q));
    }
    for (const [j, w] of u.v) {
      const p = Q.mul(w, hl[j]), q = Q.mul(w, hu[j]);
      lo = Q.add(lo, Q.min(p, q)); hi = Q.add(hi, Q.max(p, q));
    }
    L.push(lo); U.push(hi);
    if (u.act === 'LINEAR') {
      status.push('linear'); piece.push(null);
      hl.push(lo); hu.push(hi);
      decided.push(net.supp[k].every((g) => decided[g]));
      continue;
    }
    let p = null;
    if (P.has(k)) p = P.get(k);
    else if (u.act === 'RELU') {
      if (Q.sign(lo) >= 0) p = 1; else if (Q.sign(hi) <= 0) p = 0;
    } else { // HAT: first piece containing [lo, hi]
      if (Q.sign(hi) <= 0) p = 0;
      else if (Q.sign(lo) >= 0 && Q.le(hi, Q.HALF)) p = 1;
      else if (Q.ge(lo, Q.HALF) && Q.le(hi, Q.ONE)) p = 2;
      else if (Q.ge(lo, Q.ONE)) p = 3;
    }
    if (p === null) {
      status.push('undecided'); piece.push(null); decided.push(false);
      if (u.act === 'RELU') { hl.push(Q.ZERO); hu.push(hi); }
      else {
        hl.push(Q.min(phi(lo), phi(hi)));
        hu.push(phi(Q.min(Q.max(Q.HALF, lo), hi)));
      }
      continue;
    }
    const pc = PIECES[u.act][p];
    if (!pc) throw new Reject(`unit ${k}: piece ${p} does not exist for ${u.act}`);
    const Lp = pc[0] === INF ? lo : Q.max(lo, pc[0]);
    const Up = pc[1] === INF ? hi : Q.min(hi, pc[1]);
    if (Q.gt(Lp, Up)) throw new Reject(`unit ${k}: piece ${p} does not meet [${Q.str(lo)}, ${Q.str(hi)}] at this node`);
    status.push('fixed'); piece.push(p); decided.push(true);
    if (u.act === 'RELU') {
      if (p === 0) { hl.push(Q.ZERO); hu.push(Q.ZERO); } else { hl.push(Lp); hu.push(Up); }
    } else if (p === 0 || p === 3) { hl.push(Q.ZERO); hu.push(Q.ZERO); }
    else if (p === 1) { hl.push(Q.mul(Q.TWO, Lp)); hu.push(Q.mul(Q.TWO, Up)); }
    else { hl.push(Q.sub(Q.TWO, Q.mul(Q.TWO, Up))); hu.push(Q.sub(Q.TWO, Q.mul(Q.TWO, Lp))); }
  }
  return { L, U, hl, hu, status, piece, decided };
}

// 8.3: the pieces whose closed interval meets [L, U].
function meeting(actName, L, U) {
  const out = [];
  if (actName === 'RELU') {
    if (Q.sign(L) <= 0) out.push(0);
    if (Q.sign(U) >= 0) out.push(1);
  } else {
    if (Q.sign(L) <= 0) out.push(0);
    if (Q.le(L, Q.HALF) && Q.sign(U) >= 0) out.push(1);
    if (Q.le(L, Q.ONE) && Q.ge(U, Q.HALF)) out.push(2);
    if (Q.ge(U, Q.ONE)) out.push(3);
  }
  return out;
}

// 8.4: rows. A row is { c: Map var -> rat, b: rat, eq: bool } meaning c.z = b or c.z <= b.
function buildRows(net, pr) {
  const n = net.n;
  const tv = (k) => n + 2 * k, hv = (k) => n + 2 * k + 1;
  const rows = [];
  const R = (pairs, b, eq) => {
    const c = new Map();
    for (const [v, w] of pairs) {
      if (Q.isZero(w)) continue;
      const nw = Q.add(c.get(v) || Q.ZERO, w);
      if (Q.isZero(nw)) c.delete(v); else c.set(v, nw);
    }
    rows.push({ c, b, eq });
  };
  const one = Q.ONE, m1 = Q.neg(Q.ONE), two = Q.TWO, m2 = Q.neg(Q.TWO);
  for (let k = 0; k < net.m; k++) {
    const u = net.units[k];
    const t = tv(k), h = hv(k);
    // D_k: t_k - sum a w y_i - sum v w h_j = c_k
    const d = [[t, one]];
    for (const [i, w] of u.a) d.push([i, Q.neg(w)]);
    for (const [j, w] of u.v) d.push([hv(j), Q.neg(w)]);
    R(d, u.c, true);
    const st = pr.status[k], p = pr.piece[k];
    if (st === 'linear') { R([[h, one], [t, m1]], Q.ZERO, true); continue; }
    if (st === 'fixed') {
      if (u.act === 'RELU') {
        if (p === 0) { R([[t, one]], Q.ZERO, false); R([[h, one]], Q.ZERO, true); }
        else { R([[t, m1]], Q.ZERO, false); R([[h, one], [t, m1]], Q.ZERO, true); }
      } else if (p === 0) { R([[t, one]], Q.ZERO, false); R([[h, one]], Q.ZERO, true); }
      else if (p === 1) { R([[t, m1]], Q.ZERO, false); R([[t, one]], Q.HALF, false); R([[h, one], [t, m2]], Q.ZERO, true); }
      else if (p === 2) { R([[t, m1]], Q.neg(Q.HALF), false); R([[t, one]], Q.ONE, false); R([[h, one], [t, two]], Q.TWO, true); }
      else { R([[t, m1]], Q.neg(Q.ONE), false); R([[h, one]], Q.ZERO, true); }
      continue;
    }
    const L = pr.L[k], U = pr.U[k];
    if (u.act === 'RELU') {
      // undecided: L < 0 < U
      const s = Q.div(U, Q.sub(U, L));
      R([[h, m1]], Q.ZERO, false);
      R([[t, one], [h, m1]], Q.ZERO, false);
      R([[h, one], [t, Q.neg(s)]], Q.neg(Q.mul(s, L)), false);
      continue;
    }
    // HAT undecided: U > 0, L < 1, L < U
    R([[h, m1]], Q.ZERO, false);
    R([[h, one]], Q.ONE, false);
    if (Q.sign(L) >= 0) R([[h, one], [t, m2]], Q.ZERO, false);
    else {
      const s1 = Q.div(Q.mul(Q.TWO, U), Q.sub(U, L));
      R([[h, one], [t, Q.neg(s1)]], Q.neg(Q.mul(s1, L)), false);
    }
    if (Q.le(U, Q.ONE)) R([[h, one], [t, two]], Q.TWO, false);
    else {
      const s2 = Q.div(Q.mul(Q.TWO, Q.sub(Q.ONE, L)), Q.sub(U, L));
      R([[h, one], [t, s2]], Q.mul(s2, U), false);
    }
    if (Q.sign(L) >= 0 && Q.le(U, Q.ONE)) {
      const mu = Q.div(Q.sub(phi(U), phi(L)), Q.sub(U, L));
      R([[h, m1], [t, mu]], Q.sub(Q.mul(mu, L), phi(L)), false);
    }
  }
  return rows;
}

// 8.5: objectives as Maps var -> coefficient.
function objectives(net, label) {
  const hv = (k) => net.n + 2 * k + 1;
  const o = net.output;
  if (o.kind === 'logit') return [new Map([[hv(o.unit), label === 1 ? Q.ONE : Q.neg(Q.ONE)]])];
  const out = [];
  for (let j = 0; j < o.units.length; j++) {
    if (j === label) continue;
    out.push(new Map([[hv(o.units[label]), Q.ONE], [hv(o.units[j]), Q.neg(Q.ONE)]]));
  }
  return out;
}

// rho = base + sum lam_r g_r, checked zero on every t and h variable; returns
// beta = min over the box of rho_y . y  -  sum lam_r b_r.
function combine(net, box, rows, mult, base, what) {
  const rho = new Map(base);
  let Rb = Q.ZERO;
  for (const [r, lam] of mult) {
    const row = rows[r];
    if (!row.eq && Q.sign(lam) < 0) throw new Reject(`${what}: multiplier of inequality row ${r} is negative`);
    for (const [v, w] of row.c) rho.set(v, Q.add(rho.get(v) || Q.ZERO, Q.mul(lam, w)));
    Rb = Q.add(Rb, Q.mul(lam, row.b));
  }
  for (const [v, w] of rho) {
    if (v >= net.n && !Q.isZero(w)) throw new Reject(`${what}: not feasible on t, h (variable ${v} has ${Q.str(w)})`);
  }
  let M = Q.ZERO;
  for (let i = 0; i < net.n; i++) {
    const w = rho.get(i);
    if (!w || Q.isZero(w)) continue;
    M = Q.add(M, Q.min(Q.mul(w, box.lo[i]), Q.mul(w, box.hi[i])));
  }
  return { M, Rb };
}

function multObj(x, key, what) {
  if (x === null || typeof x !== 'object' || Array.isArray(x)) throw new Reject(`${what}: not an object`);
  const ks = Object.keys(x).sort();
  const want = key ? [key, 'mult'].sort() : ['mult'];
  if (ks.length !== want.length || ks.some((k, i) => k !== want[i])) throw new Reject(`${what}: keys must be exactly ${JSON.stringify(want)}`);
}

function checkRV(net, box, label, cert, nodes) {
  const root = propagate(net, box, new Map());
  checkRootBounds(cert.root_bounds, root.L.map((L, k) => [L, root.U[k]]), net.m);
  const objs = objectives(net, label);
  let count = 0;
  const visit = (id, P) => {
    count++;
    const nd = nodes[id];
    const pr = propagate(net, box, P);
    if (nd.kind === 'branch') {
      const k = nd.unit;
      if (k < 0 || k >= net.m) throw new Reject(`node ${id}: split unit ${k} out of range`);
      const a = net.units[k].act;
      if (a !== 'RELU' && a !== 'HAT') throw new Reject(`node ${id}: split unit ${k} is not RELU or HAT`);
      if (P.has(k)) throw new Reject(`node ${id}: unit ${k} already split on this path`);
      if (pr.decided[k]) throw new Reject(`node ${id}: split unit ${k} is decided, not frontier`);
      for (const g of net.supp[k]) if (!pr.decided[g]) throw new Reject(`node ${id}: split unit ${k} is not frontier (unit ${g} undecided)`);
      const want = meeting(a, pr.L[k], pr.U[k]);
      const got = nd.children.map((c) => nodes[c].case);
      if (want.length !== got.length || want.some((c, i) => c !== got[i])) {
        throw new Reject(`node ${id}: children pieces [${got}] are not the pieces [${want}] meeting unit ${k}'s range`);
      }
      nd.children.forEach((c) => { const P2 = new Map(P); P2.set(k, nodes[c].case); visit(c, P2); });
      return;
    }
    const rows = buildRows(net, pr);
    if (nd.kind === 'covered') {
      const duals = nd.duals;
      if (!Array.isArray(duals) || duals.length !== objs.length) throw new Reject(`node ${id}: duals must list one entry per objective (${objs.length})`);
      duals.forEach((dl, o) => {
        const what = `node ${id} dual ${o}`;
        multObj(dl, 'objective', what);
        if (dl.objective !== o) throw new Reject(`${what}: objective number is not ${o}`);
        const mult = sparse(dl.mult, rows.length, what);
        const { M, Rb } = combine(net, box, rows, mult, objs[o], what);
        const beta = Q.sub(M, Rb);
        if (Q.sign(beta) <= 0) throw new Reject(`${what}: weak-duality bound ${Q.str(beta)} is not > 0`);
      });
    } else {
      const what = `node ${id} farkas`;
      multObj(nd.farkas, null, what);
      const mult = sparse(nd.farkas.mult, rows.length, what);
      const { M, Rb } = combine(net, box, rows, mult, new Map(), what);
      if (!Q.gt(M, Rb)) throw new Reject(`${what}: box minimum ${Q.str(M)} is not > ${Q.str(Rb)}`);
    }
  };
  visit(0, new Map());
  if (count !== nodes.length) throw new Reject(`tree walk reached ${count} of ${nodes.length} nodes`);
  return `tree of ${nodes.length} nodes`;
}

module.exports = { checkRV, propagate, buildRows };
