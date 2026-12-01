#!/usr/bin/env node
/* D2 SYM/SS runner (instruments/grad/sym.json): claimed (O, s) by exact identity in D2's algebra; every other
   candidate refuted by a witness in D2's interval evaluator. Usage: node d2_sym.js FAMILY */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..', '..'), FORM = path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas');
const W = require('./witness.js');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const fam = process.argv[2];
const spec = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'sym.json')));
const F = spec.families[fam];
const formula = JSON.parse(fs.readFileSync(path.join(FORM, fam + '.json')));
const ins = [path.join(FORM, fam + '.json'), path.join(HERE, '..', 'sym.json'), path.join(HERE, 'algebra.js'), path.join(HERE, 'witness.js'), __filename];
const rec = { decider: 'D2', family: fam, inputs_sha256: Object.fromEntries(ins.map((p) => [path.relative(ROOT, p), sha(p)])), started_utc: new Date().toISOString(), identities: {}, points: {} };
const t0 = Date.now();
const diagOf = (sx) => sx.slice(sx.indexOf('(') + 1, sx.indexOf(')')).split(',').map(Number);

function identityRows(O, s, pv) {
  // a fresh algebra instance per claim (module cache cleared)
  delete require.cache[require.resolve('./algebra.js')];
  const A = require('./algebra.js');
  const ctx = A.buildContext(JSON.parse(JSON.stringify(formula)), {}, pv);
  const sc = (e, k) => A.emul(e, A.eint(k));
  const sub = new Map([['x', 0], ['y', 1], ['z', 2]].map(([c, i]) => [A.BYNAME.get(c), sc(ctx[c], O[i])]));
  const psub = new Map();
  const ex = {};
  ['x', 'y', 'z'].forEach((c, i) => { ex[`B_${c}(Ox) - s*O*B_${c}`] = A.esub(A.esubst(ctx['B_' + c], sub), sc(ctx['B_' + c], s * O[i])); });
  ex['p(Ox) - p'] = A.esub(A.esubst(ctx.p, sub), ctx.p);
  ex['psi(Ox) - psi'] = A.esub(A.esubst(ctx.psi, sub), ctx.psi);
  if (ctx.F) { const g = A.terms(ctx.F.n)[0][0][0][0]; const R = A.SY[g].rad; ex['Frad(Ox) - Frad'] = A.esub(A.esubst(R, sub), R); }
  const out = {};
  for (const [k, v0] of Object.entries(ex)) { let v = psub.size ? A.esubst(v0, psub) : v0; v = A.reduce(v); out[k] = A.ez(v) ? 'zero' : `nonzero(${A.nterms(v)})`; }
  return out;
}

for (const [key, pv] of [['claimed', {}], ['claimed_at_tau0_zero', { tau0: '0' }], ['claimed_at_tau1_zero', { tau1: '0' }]]) {
  for (const [sx, s] of F[key] || []) {
    const r = identityRows(diagOf(sx), s, pv);
    rec.identities[`${key} ${sx} s=${s > 0 ? '+' : ''}${s}`] = { all_zero: Object.values(r).every((v) => v === 'zero'), exprs: r };
  }
}

// ---- witnesses
const num = (s) => { const [a, b] = s.split('/'); return Number(a) / (b ? Number(b) : 1); };
function evalParams(params) { const env = {}; for (const [k, v] of Object.entries(params)) if (!k.startsWith('__')) env[k] = W.evaluate(v, env); return env; }
function witnessPoint(params, wc) {
  const env = evalParams(params);
  if (wc.map === 'cartesian') return ['x', 'y', 'z'].map((c) => W.evaluate(wc.set[c], env));
  for (const d of formula.defs) if (['a', 'b', 'Omega'].includes(d.name)) env[d.name] = W.evaluate(d.expr, env);
  for (const d of formula.field_line_coordinates.defs) if (['zc', 'gam', 'ua', 'Ax', 'Ay'].includes(d.name)) env[d.name] = d.name === 'gam' ? W.evaluate(params.__gam, env) : W.evaluate(d.expr, env);
  for (const k of ['u', 'v', 'zeta']) env[k] = W.evaluate(wc.set[k], env);
  for (const d of formula.field_line_coordinates.defs) if (['q2', 'L', 'r'].includes(d.name)) env[d.name] = Array.isArray(d.expr) ? d.expr.map((c) => W.evaluate(c, env)) : W.evaluate(d.expr, env);
  return env.r;
}
function fieldsAt(params, pt) {
  const pv = Object.fromEntries(Object.entries(params).filter(([k]) => !k.startsWith('__')));
  const env = W.context(formula, pv, { x: pt[0], y: pt[1], z: pt[2] });
  return { B: [env.B_x, env.B_y, env.B_z], p: env.p };
}
function fradAt(params, pt) {
  const env = evalParams(params); env.x = pt[0]; env.y = pt[1]; env.z = pt[2];
  for (const d of formula.defs) {
    if (d.name === 'F') return W.evaluate(d.expr.slice(5, -1), env);
    if (!Array.isArray(d.expr)) env[d.name] = W.evaluate(d.expr, env);
  }
}
const K = (k) => W.R(W.iv(k));
function refute(params, x0, M, s) {
  const gx = [0, 1, 2].map((i) => { let a = K(0); for (let j = 0; j < 3; j++) if (M[i][j] !== 0) a = W.cadd(a, W.cmul(K(M[i][j]), x0[j])); return a; });
  if (formula.defs.some((d) => d.name === 'F')) {
    const fr = fradAt(params, gx);
    if (fr.re[1] < 0) return 'refuted: F^2(O x0) < 0, O x0 outside U';
    if (fr.re[0] <= 0) return null;
  }
  const f0 = fieldsAt(params, x0), f1 = fieldsAt(params, gx);
  const dp = W.csub(f1.p, f0.p);
  if (W.excludes0(dp)) return 'refuted: p(O x0) - p(x0) = ' + JSON.stringify(W.fl(dp));
  for (let i = 0; i < 3; i++) {
    let a = K(0); for (let j = 0; j < 3; j++) if (M[i][j] !== 0) a = W.cadd(a, W.cmul(K(s * M[i][j]), f0.B[j]));
    const db = W.csub(f1.B[i], a);
    if (W.excludes0(db)) return `refuted: component ${i} of B(O x0) - s O B(x0) = ` + JSON.stringify(W.fl(db));
  }
  return null;
}
// tetra candidates (L2), computed here with exact BigInt rationals, independently of D1
function tetra(epsStr) {
  const [en, ed] = epsStr.split('/').map(BigInt).concat([1n]);
  const S = [[1, 1, 1], [-1, 1, -1], [-1, -1, 1], [1, -1, -1]];
  // squared distance as a rational (num/den): w2 = (1 - eps^2)/2, e2 = eps^2/4 ; common denominator 4 ed^2
  const w2n = 2n * (ed * ed - en * en), e2n = en * en;  // both over 4 ed^2
  const d2 = (a, b) => w2n * BigInt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2) + e2n * BigInt((a[2] - b[2]) ** 2);
  const perms = []; const permute = (arr, k = 0) => { if (k === arr.length) { perms.push(arr.slice()); return; } for (let i = k; i < arr.length; i++) { [arr[k], arr[i]] = [arr[i], arr[k]]; permute(arr, k + 1); [arr[k], arr[i]] = [arr[i], arr[k]]; } };
  permute([0, 1, 2, 3]);
  const out = [];
  for (const p of perms) {
    let ok = true; for (let i = 0; i < 4 && ok; i++) for (let j = 0; j < 4 && ok; j++) if (d2(S[i], S[j]) !== d2(S[p[i]], S[p[j]])) ok = false;
    if (!ok) continue;
    // solve M * S[i] = S[p[i]] for i = 0..2 (columns); S matrix has entries +-1, inverse via Cramer in floats is exact here (entries 0, +-1/2, +-1)
    const P = [0, 1, 2].map((r) => [0, 1, 2].map((c) => S[c][r])), Q = [0, 1, 2].map((r) => [0, 1, 2].map((c) => S[p[c]][r]));
    const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(P);
    const adj = [[P[1][1] * P[2][2] - P[1][2] * P[2][1], P[0][2] * P[2][1] - P[0][1] * P[2][2], P[0][1] * P[1][2] - P[0][2] * P[1][1]], [P[1][2] * P[2][0] - P[1][0] * P[2][2], P[0][0] * P[2][2] - P[0][2] * P[2][0], P[0][2] * P[1][0] - P[0][0] * P[1][2]], [P[1][0] * P[2][1] - P[1][1] * P[2][0], P[0][1] * P[2][0] - P[0][0] * P[2][1], P[0][0] * P[1][1] - P[0][1] * P[1][0]]];
    const M = [0, 1, 2].map((i) => [0, 1, 2].map((j) => { let sN = 0; for (let k = 0; k < 3; k++) sN += Q[i][k] * adj[k][j]; return sN / D; }));
    const mix = M[0][2] !== 0 || M[1][2] !== 0 || M[2][0] !== 0 || M[2][1] !== 0;
    const ok4 = [0, 1, 2].every((i) => M[i][0] * S[3][0] + M[i][1] * S[3][1] + M[i][2] * S[3][2] === S[p[3]][i]);
    out.push({ perm: p, M, mixes_z: mix, fourth_point_ok: ok4 });
  }
  return out;
}
for (const P of F.points) {
  const params = Object.assign({}, P.params); if (P.gam !== undefined) params.__gam = P.gam;
  let Ol;
  if (F.candidates === 'tetra') { const tc = tetra(params.eps); rec.points[P.label] = { tetra: tc }; Ol = tc.filter((c) => !c.mixes_z && c.fourth_point_ok).map((c) => c.M); }
  else if (F.candidates === 'D2h') { Ol = []; for (const a of [1, -1]) for (const b of [1, -1]) for (const c of [1, -1]) Ol.push([[a, 0, 0], [0, b, 0], [0, 0, c]]); rec.points[P.label] = {}; }
  else { Ol = [[[1, 0, 0], [0, -1, 0], [0, 0, -1]]]; rec.points[P.label] = {}; }
  const claimed = new Set();
  const keys = ['claimed']; if (params.tau0 !== undefined && num(params.tau0) === 0) keys.push('claimed_at_tau0_zero'); if (params.tau1 !== undefined && num(params.tau1) === 0) keys.push('claimed_at_tau1_zero');
  for (const k of keys) for (const [sx, s] of F[k] || []) claimed.add(diagOf(sx).join(',') + '|' + s);
  const x0 = witnessPoint(params, F.witness_coords), x1 = witnessPoint(params, F.extra_witness_coords);
  const res = {};
  for (const M of Ol) {
    const isDiag = [0, 1, 2].every((i) => [0, 1, 2].every((j) => i === j || M[i][j] === 0));
    for (const s of (F.candidates === 'narrow' ? [-1] : [1, -1])) {
      const name = `O=${JSON.stringify(M)} s=${s > 0 ? '+' : ''}${s}`;
      if (isDiag && claimed.has([0, 1, 2].map((i) => M[i][i]).join(',') + '|' + s)) { res[name] = 'claimed (proved by identity, part 1)'; continue; }
      res[name] = refute(params, x0, M, s) || refute(params, x1, M, s) || 'NOT REFUTED';
    }
  }
  rec.points[P.label].candidates = res;
  rec.points[P.label].x0 = x0.map(W.fl);
}
rec.seconds = (Date.now() - t0) / 1000; rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
