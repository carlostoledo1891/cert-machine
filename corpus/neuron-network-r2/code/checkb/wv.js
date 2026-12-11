'use strict';
// Checker B for WV-A certificates (G, S, LINEAR without raw inputs): CERT-FORMAT
// section 7, protocol 4.2. Every bound, state set and row is recomputed here from
// the network and the split list.
const Q = require('./rat');
const { Reject } = Q;
const { sparse } = require('./tree');

const VALUES = { G: [Q.ZERO, Q.ONE, Q.ZERO], S: [Q.ZERO, Q.ONE] };
const isGS = (a) => a === 'G' || a === 'S';

// A form over the G/S outputs: { beta: Map g -> rat (nonzero entries only), gamma }.
function formAdd(dst, src, w) {
  for (const [g, b] of src.beta) {
    const nb = Q.add(dst.beta.get(g) || Q.ZERO, Q.mul(w, b));
    if (Q.isZero(nb)) dst.beta.delete(g); else dst.beta.set(g, nb);
  }
  dst.gamma = Q.add(dst.gamma, Q.mul(w, src.gamma));
}

// 7.2: X_k for every unit (h_k itself for G/S; the collected form for LINEAR), and
// E_k = alpha_k . y + form for G/S units.
function expansion(net) {
  const X = [], alpha = [], E = [];
  for (let k = 0; k < net.m; k++) {
    const u = net.units[k];
    const f = { beta: new Map(), gamma: u.c };
    for (const [j, w] of u.v) formAdd(f, X[j], w);
    if (isGS(u.act)) {
      const al = new Array(net.n).fill(Q.ZERO);
      for (const [i, w] of u.a) al[i] = w;
      alpha.push(al);
      E.push(f);
      X.push({ beta: new Map([[k, Q.ONE]]), gamma: Q.ZERO });
    } else {
      if (u.a.length !== 0) throw new Reject(`unit ${k}: LINEAR with raw inputs in a WV network`);
      alpha.push(null);
      E.push(null);
      X.push(f);
    }
  }
  return { X, alpha, E };
}

function formRange(f, vl, vu) {
  let L = f.gamma, U = f.gamma;
  for (const [g, b] of f.beta) {
    const p = Q.mul(b, vl[g]), q = Q.mul(b, vu[g]);
    L = Q.add(L, Q.min(p, q));
    U = Q.add(U, Q.max(p, q));
  }
  return [L, U];
}

// 7.3: state sets at a node with split map P (unit -> case).
function states(net, ex, box, P) {
  const m = net.m;
  const S = new Array(m).fill(null), vl = new Array(m).fill(null), vu = new Array(m).fill(null);
  const LU = new Array(m).fill(null), decided = new Array(m).fill(false);
  for (let k = 0; k < m; k++) {
    const u = net.units[k];
    if (!isGS(u.act)) {
      decided[k] = net.supp[k].every((g) => decided[g]);
      continue;
    }
    let cases;
    if (P.has(k)) {
      cases = [P.get(k)];
    } else {
      let [L, U] = formRange(ex.E[k], vl, vu);
      const al = ex.alpha[k];
      for (let i = 0; i < net.n; i++) {
        if (Q.isZero(al[i])) continue;
        const p = Q.mul(al[i], box.lo[i]), q = Q.mul(al[i], box.hi[i]);
        L = Q.add(L, Q.min(p, q));
        U = Q.add(U, Q.max(p, q));
      }
      LU[k] = [L, U];
      cases = [];
      if (u.act === 'G') {
        if (Q.sign(L) <= 0) cases.push(0);
        if (Q.le(L, Q.ONE) && Q.sign(U) > 0) cases.push(1);
        if (Q.gt(U, Q.ONE)) cases.push(2);
      } else {
        if (Q.sign(L) <= 0) cases.push(0);
        if (Q.sign(U) > 0) cases.push(1);
      }
      if (cases.length === 0) throw new Error(`unit ${k}: empty state set (cannot happen)`);
    }
    S[k] = cases;
    const vals = cases.map((c) => VALUES[u.act][c]);
    vl[k] = vals.reduce((a, b) => Q.min(a, b));
    vu[k] = vals.reduce((a, b) => Q.max(a, b));
    decided[k] = cases.length === 1;
  }
  return { S, vl, vu, LU, decided };
}

function rootBounds(net, ex, box) {
  const st = states(net, ex, box, new Map());
  return net.units.map((u, k) => (isGS(u.act) ? st.LU[k] : formRange(ex.X[k], st.vl, st.vu)));
}

// 7.5: the rows of split (k, case) made at a node whose states are st.
function splitRows(net, ex, st, k, kappa) {
  let C = ex.E[k].gamma;
  for (const [g, b] of ex.E[k].beta) {
    if (!st.decided[g]) throw new Reject(`split of unit ${k}: unit ${g} it depends on is not decided`);
    C = Q.add(C, Q.mul(b, st.vl[g]));
  }
  const al = ex.alpha[k];
  const nal = al.map(Q.neg);
  const act = net.units[k].act;
  const row = (g, b, strict) => ({ g, b, strict });
  if (act === 'G') {
    if (kappa === 0) return [row(al, Q.neg(C), false)];
    if (kappa === 1) return [row(nal, C, true), row(al, Q.sub(Q.ONE, C), false)];
    if (kappa === 2) return [row(nal, Q.sub(C, Q.ONE), true)];
  } else {
    if (kappa === 0) return [row(al, Q.neg(C), false)];
    if (kappa === 1) return [row(nal, C, true)];
  }
  throw new Reject(`unit ${k}: case ${kappa} does not exist`);
}

// 7.6: Motzkin certificate over the node's rows.
function checkMotzkin(net, box, rows, mot, id) {
  const what = `node ${id} motzkin`;
  if (mot === null || typeof mot !== 'object' || Array.isArray(mot)) throw new Reject(`${what}: not an object`);
  const ks = Object.keys(mot);
  if (ks.length !== 1 || ks[0] !== 'mult') throw new Reject(`${what}: keys must be exactly "mult"`);
  const mult = sparse(mot.mult, rows.length, what);
  const g = new Array(net.n).fill(Q.ZERO);
  let R = Q.ZERO, sigma = Q.ZERO;
  for (const [r, lam] of mult) {
    if (Q.sign(lam) < 0) throw new Reject(`${what}: multiplier of row ${r} is negative`);
    const row = rows[r];
    for (let i = 0; i < net.n; i++) g[i] = Q.add(g[i], Q.mul(lam, row.g[i]));
    R = Q.add(R, Q.mul(lam, row.b));
    if (row.strict) sigma = Q.add(sigma, lam);
  }
  let M = Q.ZERO;
  for (let i = 0; i < net.n; i++) M = Q.add(M, Q.min(Q.mul(g[i], box.lo[i]), Q.mul(g[i], box.hi[i])));
  const ok = Q.gt(M, R) || (Q.ge(M, R) && Q.sign(sigma) > 0);
  if (!ok) throw new Reject(`${what}: does not prove the region empty (M = ${Q.str(M)}, R = ${Q.str(R)}, strict weight = ${Q.str(sigma)})`);
}

// 7.7: output check at a covered leaf, by intervals over the free bits only.
function checkCovered(net, ex, st, label, id) {
  const o = net.output;
  const what = `node ${id} covered`;
  if (o.kind === 'circuit') {
    const k = net.m - 1;
    const L = Q.int(label);
    if (!(Q.eq(st.vl[k], L) && Q.eq(st.vu[k], L))) {
      throw new Reject(`${what}: output value interval [${Q.str(st.vl[k])}, ${Q.str(st.vu[k])}] is not [${label}, ${label}]`);
    }
    return;
  }
  if (o.kind === 'logit') {
    const [L, U] = formRange(ex.X[o.unit], st.vl, st.vu);
    const ok = label === 1 ? Q.sign(L) > 0 : Q.sign(U) < 0;
    if (!ok) throw new Reject(`${what}: logit range [${Q.str(L)}, ${Q.str(U)}] does not give label ${label}`);
    return;
  }
  const kc = o.units[label];
  for (let j = 0; j < o.units.length; j++) {
    if (j === label) continue;
    const D = { beta: new Map(), gamma: Q.ZERO };
    formAdd(D, ex.X[kc], Q.ONE);
    formAdd(D, ex.X[o.units[j]], Q.neg(Q.ONE));
    const [L] = formRange(D, st.vl, st.vu);
    if (Q.sign(L) <= 0) throw new Reject(`${what}: min of logit ${label} - logit ${j} is ${Q.str(L)}, not > 0`);
  }
}

function checkWV(net, box, label, cert, nodes) {
  const ex = expansion(net);
  // Root bounds (red control 4).
  const rb = rootBounds(net, ex, box);
  checkRootBounds(cert.root_bounds, rb, net.m);
  let count = 0;
  const visit = (id, P, rows) => {
    count++;
    const nd = nodes[id];
    const st = states(net, ex, box, P);
    if (nd.kind === 'branch') {
      const k = nd.unit;
      if (k < 0 || k >= net.m) throw new Reject(`node ${id}: split unit ${k} out of range`);
      if (!isGS(net.units[k].act)) throw new Reject(`node ${id}: split unit ${k} is not G or S`);
      if (P.has(k)) throw new Reject(`node ${id}: unit ${k} already split on this path`);
      if (st.decided[k]) throw new Reject(`node ${id}: split unit ${k} is decided, not frontier`);
      for (const g of net.supp[k]) if (!st.decided[g]) throw new Reject(`node ${id}: split unit ${k} is not frontier (unit ${g} undecided)`);
      const want = st.S[k];
      const got = nd.children.map((c) => nodes[c].case);
      if (want.length !== got.length || want.some((c, i) => c !== got[i])) {
        throw new Reject(`node ${id}: children cases [${got}] are not unit ${k}'s state set [${want}] in order`);
      }
      nd.children.forEach((c) => {
        const kappa = nodes[c].case;
        const P2 = new Map(P); P2.set(k, kappa);
        visit(c, P2, rows.concat(splitRows(net, ex, st, k, kappa)));
      });
    } else if (nd.kind === 'covered') {
      checkCovered(net, ex, st, label, id);
    } else {
      checkMotzkin(net, box, rows, nd.motzkin, id);
    }
  };
  visit(0, new Map(), []);
  if (count !== nodes.length) throw new Reject(`tree walk reached ${count} of ${nodes.length} nodes`);
  return `tree of ${nodes.length} nodes`;
}

function checkRootBounds(given, mine, m) {
  if (!Array.isArray(given) || given.length !== m) throw new Reject('root_bounds does not have one entry per unit');
  for (let k = 0; k < m; k++) {
    const e = given[k];
    if (!Array.isArray(e) || e.length !== 2) throw new Reject(`root_bounds[${k}] is not a pair`);
    const L = Q.parse(e[0], `root_bounds[${k}]`), U = Q.parse(e[1], `root_bounds[${k}]`);
    if (!Q.eq(L, mine[k][0]) || !Q.eq(U, mine[k][1])) {
      throw new Reject(`root_bounds[${k}] = [${e[0]}, ${e[1]}] differs from B's [${Q.str(mine[k][0])}, ${Q.str(mine[k][1])}]`);
    }
  }
}

module.exports = { checkWV, checkRootBounds };
