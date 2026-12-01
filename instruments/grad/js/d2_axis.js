#!/usr/bin/env node
/* D2: A3 §3 I2 axis candidate procedure (instruments/interval doubles) + decisions of the survivors:
   the R_z(pi) identity in D2's algebra, the witnesses in D2's evaluator. Shares no code with d1_axis.py. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const W = require('./witness.js');
const IV = require(path.join(__dirname, '..', '..', 'interval', 'interval.js'));
const TR = require(path.join(__dirname, '..', '..', 'interval', 'transcendental.js'));
const HERE = __dirname, ROOT = path.resolve(HERE, '..', '..', '..');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const AX = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'axis.json')));
const formula = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'grad-conjecture', 'formulas', 'I2.json')));
const SYM = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'sym.json'))).families.I2;
const rec = { decider: 'D2', inputs_sha256: Object.fromEntries([path.join(HERE, '..', 'axis.json'), path.join(HERE, '..', 'sym.json'), path.join(HERE, 'witness.js'), path.join(HERE, 'algebra.js'), __filename].map((p) => [path.relative(ROOT, p), sha(p)])), started_utc: new Date().toISOString(), points: {} };
const N = AX.cells;
const ev = (ex, env, z) => W.evaluate(ex, Object.assign({}, env, { zeta: z })).re;
const zi = (a, b) => W.R([IV.mul(TR.PI, IV.div([a, a], [N, N]))[0], IV.mul(TR.PI, IV.div([b, b], [N, N]))[1]]);
const zp = (k) => W.R(IV.mul(TR.PI, IV.div([k, k], [N, N])));
const has0 = (r) => r[0] <= 0 && 0 <= r[1];
// ---- algebra identity for R_z(pi), s = +1 (symbolic in every parameter)
function rzIdentity() {
  const A = require('./algebra.js');
  const ctx = A.buildContext(JSON.parse(JSON.stringify(formula)));
  const sc = (e, k) => A.emul(e, A.eint(k));
  const sub = new Map([[A.BYNAME.get('x'), sc(ctx.x, -1)], [A.BYNAME.get('y'), sc(ctx.y, -1)], [A.BYNAME.get('z'), ctx.z]]);
  const O = [-1, -1, 1], res = {};
  ['x', 'y', 'z'].forEach((c, i) => { res['B_' + c] = A.ez(A.reduce(A.esub(A.esubst(ctx['B_' + c], sub), sc(ctx['B_' + c], O[i])))); });
  res.p = A.ez(A.reduce(A.esub(A.esubst(ctx.p, sub), ctx.p)));
  res.psi = A.ez(A.reduce(A.esub(A.esubst(ctx.psi, sub), ctx.psi)));
  const g = A.terms(ctx.F.n)[0][0][0][0]; const R = A.SY[g].rad; res.Frad = A.ez(A.reduce(A.esub(A.esubst(R, sub), R)));
  return res;
}
// ---- witnesses (as d2_sym.js, re-implemented here)
const K = (k) => W.R(W.iv(k));
function witnessPoint(params, wc) {
  const env = {}; for (const [k, v] of Object.entries(params)) if (!k.startsWith('__')) env[k] = W.evaluate(v, env);
  for (const d of formula.defs) if (['a', 'b', 'Omega'].includes(d.name)) env[d.name] = W.evaluate(d.expr, env);
  for (const d of formula.field_line_coordinates.defs) if (['zc', 'gam', 'ua', 'Ax', 'Ay'].includes(d.name)) env[d.name] = d.name === 'gam' ? W.evaluate(params.__gam, env) : W.evaluate(d.expr, env);
  for (const k of ['u', 'v', 'zeta']) env[k] = W.evaluate(wc.set[k], env);
  for (const d of formula.field_line_coordinates.defs) if (['q2', 'L', 'r'].includes(d.name)) env[d.name] = Array.isArray(d.expr) ? d.expr.map((c) => W.evaluate(c, env)) : W.evaluate(d.expr, env);
  return env.r;
}
function fields(params, pt) { const pv = Object.fromEntries(Object.entries(params).filter(([k]) => !k.startsWith('__'))); const e = W.context(formula, pv, { x: pt[0], y: pt[1], z: pt[2] }); return { B: [e.B_x, e.B_y, e.B_z], p: e.p }; }
function frad(params, pt) { const env = {}; for (const [k, v] of Object.entries(params)) if (!k.startsWith('__')) env[k] = W.evaluate(v, env); env.x = pt[0]; env.y = pt[1]; env.z = pt[2]; for (const d of formula.defs) { if (d.name === 'F') return W.evaluate(d.expr.slice(5, -1), env); if (!Array.isArray(d.expr)) env[d.name] = W.evaluate(d.expr, env); } }
function refute(params, x0, O, s) {
  const gx = [0, 1, 2].map((i) => W.cmul(K(O[i]), x0[i]));
  const fr = frad(params, gx); if (fr.re[1] < 0) return 'refuted: F^2(O x0) < 0'; if (fr.re[0] <= 0) return null;
  const f0 = fields(params, x0), f1 = fields(params, gx);
  const dp = W.csub(f1.p, f0.p); if (W.excludes0(dp)) return 'refuted: p(O x0) - p(x0) = ' + JSON.stringify(W.fl(dp));
  for (let i = 0; i < 3; i++) { const db = W.csub(f1.B[i], W.cmul(K(s * O[i]), f0.B[i])); if (W.excludes0(db)) return `refuted: B component ${i} = ` + JSON.stringify(W.fl(db)); }
  return null;
}
let rzId = null;
for (const P of AX.points) {
  const t0 = Date.now();
  const env = {}; for (const [k, v] of Object.entries(P.params)) env[k] = W.evaluate(v, env); for (const [n, e] of AX.defs) env[n] = W.evaluate(e, env);
  const out = { control: P.control || null };
  const kept = []; for (let k = 0; k < N; k++) if (has0(ev(AX.fp, env, zi(k, k + 1)))) kept.push(k);
  let cl = []; for (const k of kept) { if (cl.length && cl[cl.length - 1][1] === k) cl[cl.length - 1][1] = k + 1; else cl.push([k, k + 1]); }
  if (cl.length > 1 && cl[0][0] === 0 && cl[cl.length - 1][1] === N) { cl[0] = [cl[cl.length - 1][0] - N, cl[0][1]]; cl.pop(); }
  out.n_clusters = cl.length;
  const crit = []; let refused = null;
  for (const [a, b] of cl) {
    const fa = ev(AX.fp, env, zp(a)), fb = ev(AX.fp, env, zp(b)), f2 = ev(AX.fpp, env, zi(a, b));
    const sa = fa[0] > 0 ? 1 : fa[1] < 0 ? -1 : 0, sb = fb[0] > 0 ? 1 : fb[1] < 0 ? -1 : 0;
    if (!(sa && sb && sa !== sb && !has0(f2))) { refused = `root isolation failed in cells ${a}..${b} (resolution)`; break; }
    crit.push({ cells: [a, b], type: f2[0] > 0 ? 'min' : 'max', f: ev(AX.f, env, zi(a, b)) });
  }
  if (refused) { out.verdict = 'REFUSED'; out.reason = refused; }
  else {
    out.critical_points = crit;
    const mx = crit.filter((c) => c.type === 'max').sort((p, q) => q.f[0] - p.f[0])[0];
    const mn = crit.filter((c) => c.type === 'min').sort((p, q) => p.f[1] - q.f[1])[0];
    const okmax = crit.every((c) => c === mx || mx.f[0] > c.f[1]), okmin = crit.every((c) => c === mn || mn.f[1] < c.f[0]);
    if (!(okmax && okmin)) { out.verdict = 'REFUSED'; out.reason = 'extrema not strictly separated (ties)'; }
    else {
      const pt = (c) => { const z = zi(c.cells[0], c.cells[1]); return AX.axis.map((x) => ev(x, env, z)); };
      const Pp = pt(mx), Q = pt(mn), RzP = [IV.neg(Pp[0]), IV.neg(Pp[1]), Pp[2]], RzQ = [IV.neg(Q[0]), IV.neg(Q[1]), Q[2]];
      const sub = (u, v) => u.map((x, i) => IV.sub(x, v[i]));
      const v1 = sub(Pp, RzP), v2 = sub(Q, RzQ), v3 = sub(Pp, Q);
      const det = IV.add(IV.sub(IV.mul(v1[0], IV.sub(IV.mul(v2[1], v3[2]), IV.mul(v2[2], v3[1]))), IV.mul(v1[1], IV.sub(IV.mul(v2[0], v3[2]), IV.mul(v2[2], v3[0])))), IV.mul(v1[2], IV.sub(IV.mul(v2[0], v3[1]), IV.mul(v2[1], v3[0]))));
      const d2 = (u, v) => { const w = sub(u, v); return IV.add(IV.add(IV.mul(w[0], w[0]), IV.mul(w[1], w[1])), IV.mul(w[2], w[2])); };
      const dPQ = d2(Pp, Q), dPRQ = d2(Pp, RzQ);
      const noncop = !has0(det), mixedEx = dPQ[1] < dPRQ[0] || dPRQ[1] < dPQ[0];
      Object.assign(out, { E_max_cells: mx.cells, E_min_cells: mn.cells, det, non_coplanar: noncop, '|P-Q|^2': dPQ, '|P-RzQ|^2': dPRQ, mixed_permutations_excluded: mixedEx });
      if (!(noncop && mixedEx)) { out.verdict = 'REFUSED'; out.reason = 'E coplanar or a mixed permutation not excluded'; }
      else {
        out.candidates = ['diag(1,1,1)', 'diag(-1,-1,1)'];
        const params = { eps: P.params.eps, tau0: P.params.tau0, pa: '0', delta: '1/64', __gam: P.params.gam };
        const x0 = witnessPoint(params, SYM.witness_coords), x1 = witnessPoint(params, SYM.extra_witness_coords);
        if (!rzId) rzId = rzIdentity();
        out.decisions = {
          'diag(1,1,1) s=+1': 'identity',
          'diag(1,1,1) s=-1': refute(params, x0, [1, 1, 1], -1) || refute(params, x1, [1, 1, 1], -1) || 'NOT REFUTED',
          'diag(-1,-1,1) s=+1': Object.values(rzId).every((v) => v) ? 'proved by identity (all parameters)' : 'identity FAILED ' + JSON.stringify(rzId),
          'diag(-1,-1,1) s=-1': refute(params, x0, [-1, -1, 1], -1) || refute(params, x1, [-1, -1, 1], -1) || 'NOT REFUTED' };
        out.verdict = 'COMPUTED';
      }
    }
  }
  out.seconds = (Date.now() - t0) / 1000; rec.points[P.label] = out;
}
rec.finished_utc = new Date().toISOString();
process.stdout.write(JSON.stringify(rec, null, 1) + '\n');
