#!/usr/bin/env node
/* run.js — PHASE 2 of row F2X (corpus/ns-unforced-check/PREREG.md; reading F2X-reading.md sealed by A2 at 7a3c4777).
   Order P0 integrity → P1 exact preconditions → P2 engine controls → P3 enclosures → P4 comparison → P5 planted
   decision controls → records in corpus/ns-unforced-check/f2x/. Stop rules SX-1..SX-6 of the reading.
   Credit: the construction and the printed numbers are manvirjaswal's (issue #2 of tristanbuckmaster/navier-stokes).
   Run as:  caffeinate -i nice -n 10 node instruments/ns-unforced/f2x/run.js            MIT. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..', '..');
const IVD = path.join(ROOT, 'instruments', 'interval');
const I = require(path.join(IVD, 'interval.js'));
const T2 = require(path.join(IVD, 'taylor2.js'));
const TR = require(path.join(IVD, 'transcendental.js'));
const AL = require(path.join(IVD, 'algebraic.js'));
const QD = require(path.join(IVD, 'quadrature.js'));
const X = require('./poly.js');
const F = require('./field.js');
const E = require('./engine.js');
const { runPass } = require('./par.js');
const Q = X.Q;
const { iv } = I;

const OUT = path.join(ROOT, 'corpus', 'ns-unforced-check', 'f2x');
fs.mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'F2X-run.log');
const T0 = Date.now();
const HARD_CAP_MS = 8 * 3600e3;
const NW = 8;
function log(...a) { const s = '[' + new Date().toISOString() + ' +' + ((Date.now() - T0) / 1000).toFixed(1) + 's] ' + a.join(' '); console.log(s); fs.appendFileSync(LOG, s + '\n'); }
const R = { row: 'F2X', credit: 'manvirjaswal, issue #2 of tristanbuckmaster/navier-stokes, 2026-11-20', sealedBy: 'A2 (7a3c4777, SEAL-A2 e519e4f0)',
  started: new Date().toISOString(), node: process.version, steps: {}, verdicts: {}, stops: [] };
const save = () => fs.writeFileSync(path.join(OUT, 'F2X-result.json'), JSON.stringify(R, null, 1) + '\n');
function stop(rule, why) { R.stops.push({ rule, why, at: new Date().toISOString() }); log('STOP', rule, why); R.finished = new Date().toISOString(); save(); process.exit(0); }
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ivs = a => [a[0], a[1]];
const S3 = AL.sqrtRational(3n, 1n).iv;
const PI32 = I.mul(TR.PI, E.sqrtIv(TR.PI));
const UNIT = I.mul(S3, PI32);                                   /* √3·π^{3/2} */
const kToIv = K => I.mul(AL.qToIv(K, K), UNIT);
const qIv = q => AL.qToIv(q, q);

function battery() {
  try { const s = cp.execSync('pmset -g batt', { encoding: 'utf8' }); const m = /(\d+)%/.exec(s); return { pct: m ? +m[1] : null, ac: /AC Power/.test(s) }; }
  catch (e) { return { pct: null, ac: null }; }
}
function guard(what) {
  const b = battery();
  if (b.ac === false && b.pct !== null && b.pct < 20) stop('SX-4', 'battery ' + b.pct + '% on battery before ' + what);
  if (Date.now() - T0 > HARD_CAP_MS) stop('SX-4', '8-hour hard cap reached before ' + what);
}

/* ------------------------------------------------------------------ P0 */
log('P0 integrity');
const PINS = {
  issue: [path.join(process.env.HOME, 'Projects', 'ns-unforced-scout', 'issues', '2.json'), '2fc011e6f543562de1d56afb3eff2d68f1e6927517efa98a921c2df65a69aa08'],
  paper: [path.join(process.env.HOME, 'Projects', 'ns-unforced-scout', 'repo', 'paper', 'finite-time-blow-up-navier-stokes.pdf'), '4a01929b2f8a595637bbbe1dfef9724e5de768d31283d62415ce045e2ed69901'],
  reading: [path.join(ROOT, 'corpus', 'ns-unforced-check', 'F2X-reading.md'), 'a6f38b6b874fa82995c40050d77d75f86ac501b0e68233b30da503b56284fbd9']
};
R.steps.P0 = { pins: {}, code: {} };
for (const [k, [f, h]] of Object.entries(PINS)) { const got = sha(f); R.steps.P0.pins[k] = { file: f.replace(process.env.HOME, '~'), sha256: got, expected: h, ok: got === h }; log(' ', k, got === h ? 'OK' : 'MISMATCH', got); }
for (const f of ['interval.js', 'rational.js', 'transcendental.js', 'algebraic.js', 'taylor2.js', 'quadrature.js']) R.steps.P0.code['instruments/interval/' + f] = sha(path.join(IVD, f));
for (const f of ['poly.js', 'field.js', 'engine.js', 'worker.js', 'par.js', 'run.js']) R.steps.P0.code['instruments/ns-unforced/f2x/' + f] = sha(path.join(__dirname, f));
if (!Object.values(R.steps.P0.pins).every(p => p.ok)) stop('S-2', 'a pin does not match');
save();

/* ------------------------------------------------------------------ P1 */
log('P1 exact preconditions');
const FLD = F.build();
const pre = F.preconditions(FLD).concat(F.pChecks().res);
R.steps.P1 = pre;
for (const p of pre) log(' ', p.ok ? 'OK  ' : 'FAIL', p.id, p.what);
if (!pre.every(p => p.ok)) { R.verdicts.F2X = 'REFUTED (construction)'; stop('SX-1', 'precondition failed: ' + pre.filter(p => !p.ok).map(p => p.id).join(', ')); }
save();

/* polynomial terms for the engine: [[j, k, lo, hi]] with z = s·u */
const M = F.means(FLD);
const termsS = (p, s) => X.terms2(p).map(([j, k, c]) => { if (s < 0 && (k & 1)) c = Q.neg(c); const v = qIv(c); return [j, k, v[0], v[1]]; });
const bySign = ps => ({ '1': ps.map(p => termsS(p, 1)), '-1': ps.map(p => termsS(p, -1)) });
const absIvTerms = p => X.terms2(p).map(([j, k, c]) => [j, k, qIv(c)]);
const BOX = { Rb: 8, Ub: 2, h0: 1 / 64, areaBox: 32 };
const tailOf = (p, Wmax) => E.tail2(absIvTerms(p), Wmax, BOX.Rb, BOX.Ub);
const exactOf = intKey => X.gaussK(FLD.ints[intKey]);

/* ------------------------------------------------------------------ P2 */
(async () => {
  log('P2 engine controls');
  guard('P2');
  R.steps.P2 = {};
  const withTail = (enc, T) => [I.sub(iv(enc[0]), iv(T))[0], I.add(iv(enc[1]), iv(T))[1]];
  const contains = (enc, ex) => enc[0] <= ex[0] && ex[1] <= enc[1];
  const misses = (enc, ex) => enc[1] < ex[0] || ex[1] < enc[0];
  /* positive: Z ≡ 1 */
  const cal = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0 }, BOX), bySign([M.v2, M.grad2, M.b]), NW);
  const exV2 = kToIv(exactOf('v2')), exG = kToIv(exactOf('grad2')), exB = kToIv(exactOf('cross'));
  const encs = [withTail(cal.sum[0], tailOf(M.v2, 1)), withTail(cal.sum[1], tailOf(M.grad2, 1)), withTail(cal.sum[2], tailOf(M.b, 1))];
  const pos = [['|v|²', encs[0], exV2], ['|∇v|²', encs[1], exG], ['|∇v|²−|curl v|²', encs[2], exB]].map(([n, e, x]) => ({ integrand: n, enclosure: ivs(e), exact: ivs(x), exactK: Q.toString(n === '|v|²' ? exactOf('v2') : n === '|∇v|²' ? exactOf('grad2') : exactOf('cross')), contains: contains(e, x) }));
  R.steps.P2.positive = { mesh: 'h = 2^-6, no refinement', ms: cal.ms, results: pos };
  for (const p of pos) log('  positive', p.integrand, p.contains ? 'CONTAINS exact' : 'MISSES exact', JSON.stringify(p.enclosure), 'exact', JSON.stringify(p.exact));
  if (!pos.every(p => p.contains)) stop('SX-2', 'a positive control missed its exact value');
  /* red: remainder dropped */
  const rr = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0, noRemainder: true }, BOX), bySign([M.v2, M.grad2]), NW);
  const redRem = [['|v|²', withTail(rr.sum[0], tailOf(M.v2, 1)), exV2], ['|∇v|²', withTail(rr.sum[1], tailOf(M.grad2, 1)), exG]].map(([n, e, x]) => ({ integrand: n, enclosure: ivs(e), misses: misses(e, x) }));
  R.steps.P2.redRemainder = redRem;
  for (const p of redRem) log('  red remainder', p.integrand, p.misses ? 'MISSES (good)' : 'CONTAINS (bad)', JSON.stringify(p.enclosure));
  if (!redRem.every(p => p.misses)) stop('SX-2', 'the remainder-dropped red control stayed green');
  /* red: tail dropped on a small box */
  const small = { Rb: 3, Ub: 1, h0: 1 / 64, areaBox: 6 };
  const rt = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0 }, small), bySign([M.v2]), NW);
  const redTail = { box: 'r ∈ [0,3], |z| ≤ 1, tail dropped', enclosure: ivs(rt.sum[0]), misses: misses(rt.sum[0], exV2) };
  R.steps.P2.redTail = redTail;
  log('  red tail', redTail.misses ? 'MISSES (good)' : 'CONTAINS (bad)', JSON.stringify(redTail.enclosure));
  if (!redTail.misses) stop('SX-2', 'the tail-dropped red control stayed green');
  /* SX-3: closed-form Hessian vs taylor2 AD of the literal Z, and its red control */
  const hc = hessCheck();
  R.steps.P2.hessianAD = hc;
  log('  Hessian closed form vs AD:', hc.cells, 'cells,', hc.disjointGeneral, 'disjoint (general),', hc.disjointP1, 'disjoint (P≡1 jets); planted flip caught on', hc.plantCaught, 'cells');
  if (hc.disjointGeneral || hc.disjointP1) stop('SX-3', 'closed-form Hessian disagrees with AD');
  if (!(hc.plantCaught > 0)) stop('SX-2', 'the planted Hessian error was not caught');
  save();

  /* ------------------------------------------------------------------ P3 */
  log('P3 enclosures');
  R.steps.P3 = {};
  /* (a) exact */
  const w = Q.R(39, 50);
  const Ka = F.lhsK(FLD, w), Ka743 = F.lhsK743(FLD, w);
  const Kgrad = exactOf('grad2');
  R.steps.P3.a = { K: Q.toString(Ka), K_from_7_43: Q.toString(Ka743), equal: Q.cmp(Ka, Ka743) === 0, enclosure: ivs(kToIv(Ka)),
    affine_in_w: { K0: Q.toString(F.lhsK(FLD, Q.ZERO)), coefficient_of_w: Q.toString(Q.neg(Q.mul(Q.R(3, 50), Kgrad))), note: 'COMPUTED, not a verdict: left side = (K0 + coefficient·w)·√3·π^{3/2}' } };
  log('  (a) K =', Q.toString(Ka), 'K(7.43) =', Q.toString(Ka743), 'enclosure', JSON.stringify(ivs(kToIv(Ka))));
  if (Q.cmp(Ka, Ka743) !== 0) stop('SX-3', 'the two exact forms of (a) differ');
  save();
  /* (b′) the plane term */
  guard('(b′)');
  const bp = planeTerm(1e-6, 3600e3);
  R.steps.P3.bprime = bp;
  log('  (b′)', JSON.stringify(bp.enclosure), 'width', bp.width, 'K', bp.K, 'ms', bp.ms);
  save();
  /* the 2D quantities, by iterative deepening of the floor under each budget */
  async function deepen(name, type, polys, target, budgetMs, tails) {
    const t0 = Date.now(); const passes = []; let best = null; let lastMs = null, prevMs = null;
    for (let floor = 0; floor <= 12; floor++) {
      guard(name + ' floor ' + floor);
      const ratio = lastMs && prevMs ? Math.max(3.5, lastMs / prevMs) : 4;
      if (lastMs && (Date.now() - t0) + ratio * lastMs > budgetMs) { log('  ', name, 'budget: next pass (est', Math.round(ratio * lastMs / 1000), 's) does not fit'); break; }
      const r = await runPass(Object.assign({ type, target, floor }, BOX), bySign(polys), NW);
      const encs = r.sum.map((s, i) => withTail(s, tails[i]));
      best = best ? best.map((b, i) => [Math.max(b[0], encs[i][0]), Math.min(b[1], encs[i][1])]) : encs;
      if (!best.every(b => b[0] <= b[1])) stop('SX-3', name + ': two passes gave disjoint enclosures');
      passes.push({ floor, h: '2^-' + (6 + floor), ms: r.ms, stats: r.stats, enclosures: encs.map(ivs) });
      log('  ', name, 'floor', floor, 'ms', r.ms, JSON.stringify(r.stats), 'enc', JSON.stringify(encs[0]), 'width', encs[0][1] - encs[0][0]);
      prevMs = lastMs; lastMs = r.ms;
      if (best[0][1] - best[0][0] <= target) break;
    }
    return { passes, enclosures: best.map(ivs), width: best[0][1] - best[0][0], ms: Date.now() - t0, tails };
  }
  const b = await deepen('(b)', 'b', [M.b, M.grad2, M.curl2], 1e-6, 3600e3, [tailOf(M.b, 1), tailOf(M.grad2, 1), tailOf(M.curl2, 1)]);
  R.steps.P3.b = Object.assign(b, { outputs: ['∫Z(|∇v|²−|curl v|²)/c', '∫Z|∇v|²/c', '∫Z|curl v|²/c'] }); save();
  const r2 = await deepen('(b) route 2', 'r2', [M.phiphi, M.zz], 1e-6, 3600e3, [tailOf(M.v2, 2)]);
  const route2 = I.add(r2.enclosures[0], bp.enclosure);
  R.steps.P3.route2 = Object.assign(r2, { plusPlane: ivs(route2), overlapsRoute1: !(route2[1] < b.enclosures[0][0] || b.enclosures[0][1] < route2[0]) }); save();
  log('  route 2 + plane', JSON.stringify(ivs(route2)), 'overlaps route 1:', R.steps.P3.route2.overlapsRoute1);
  if (!R.steps.P3.route2.overlapsRoute1) stop('SX-3', 'the two routes of (b) are disjoint');
  const c = await deepen('(c)', 'c', [M.v2], 1e-5, 7200e3, [tailOf(M.v2, 2)]);
  R.steps.P3.c = c; save();
  const d = I.sub(b.enclosures[0], c.enclosures[0]);
  /* R14: right side − left side directly. Z-free exact part: −(3/50)∫|∇²v|² + ∫|∇curl v|² + ¼∫|curl v|² − (3/50)w∫|∇v|² − LHS */
  const Kfree = Q.sub(Q.add(Q.add(Q.mul(Q.R(-3, 50), exactOf('hess2')), exactOf('gradCurl2')), Q.sub(Q.mul(Q.R(1, 4), exactOf('curl2')), Q.mul(Q.mul(Q.R(3, 50), w), Kgrad))), Ka);
  const direct = I.sub(I.add(kToIv(Kfree), I.sub(b.enclosures[1], b.enclosures[2])), c.enclosures[0]);
  R.steps.P3.d = { enclosure: ivs(d), positive: d[0] > 0 };
  R.steps.P3.direct = { KzFreeMinusLHS: Q.toString(Kfree), enclosure: ivs(direct), overlapsD: !(direct[1] < d[0] || d[1] < direct[0]) };
  log('  (d)', JSON.stringify(ivs(d)), 'direct', JSON.stringify(ivs(direct)), 'Z-free exact part − LHS: K =', Q.toString(Kfree));
  if (!R.steps.P3.direct.overlapsD) stop('SX-3', 'right side − left side computed directly does not overlap (b) − (c)');
  save();

  /* ------------------------------------------------------------------ P4 */
  log('P4 comparison with the printed values (R15)');
  const P = { a: '656520.716', b: '872.7189', bprime: '904.42', c: '198.5429', d: '674.176' };
  const encOf = { a: kToIv(Ka), b: b.enclosures[0], bprime: bp.enclosure, c: c.enclosures[0], d };
  R.verdicts.numbers = {};
  for (const k of Object.keys(P)) { R.verdicts.numbers[k] = decide(encOf[k], P[k]); log(' ', k, P[k], '->', R.verdicts.numbers[k].verdict, R.verdicts.numbers[k].note || ''); }
  const aExact = Q.cmp(Ka, Q.R(8508892, 125)) === 0;
  R.verdicts.a_exact = { printed: '8508892/125', ours: Q.toString(Ka), verdict: aExact ? 'CERTIFIED' : 'REFUTED' };
  if (!aExact) R.verdicts.a_exact.w_that_would_match = Q.toString(Q.div(Q.sub(F.lhsK(FLD, Q.ZERO), Q.R(8508892, 125)), Q.mul(Q.R(3, 50), Kgrad)));
  log('  (a) exact', R.verdicts.a_exact.verdict);
  R.verdicts.d_positive = d[0] > 0 ? 'CERTIFIED' : d[1] < 0 ? 'REFUTED' : 'REFUSED (resolution)';
  save();

  /* ------------------------------------------------------------------ P5 */
  log('P5 planted decision controls');
  const Kw40 = F.lhsK(FLD, Q.R(40, 50));
  const sc = (e, f) => I.mul(e, f);
  const Z1001 = I.div(iv(1001), iv(1000)), P1999 = I.div(iv(1999), iv(2000));
  const planted = {
    a_w40: { exactEqual: Q.cmp(Kw40, Q.R(8508892, 125)) === 0 },
    b_Zx1001: decide(sc(encOf.b, Z1001), P.b), c_Zx1001: decide(sc(encOf.c, Z1001), P.c), d_Zx1001: decide(sc(d, Z1001), P.d),
    bprime_2to1999: decide(sc(encOf.bprime, P1999), P.bprime),
    note: 'Z ↦ (1 + 10⁻³)Z and the factor 2 ↦ 1.999 scale the integrals exactly (linearity), so the planted enclosures are the real ones times the factor'
  };
  R.steps.P5 = planted;
  for (const [k, v] of Object.entries(planted)) if (k !== 'note') log(' ', k, JSON.stringify(v.verdict || v));
  const landed = ['b_Zx1001', 'c_Zx1001', 'd_Zx1001', 'bprime_2to1999'].filter(k => planted[k].verdict === 'CERTIFIED');
  if (planted.a_w40.exactEqual) landed.push('a_w40');
  R.verdicts.plantedLanded = landed;
  if (landed.length) { R.stops.push({ rule: 'SX-2', why: 'a planted decision landed in its band: ' + landed.join(', ') }); log('SX-2: no CERTIFIED is written for', landed.join(', ')); }

  /* the row */
  const nums = R.verdicts.numbers;
  const allCert = ['a', 'b', 'bprime', 'c', 'd'].every(k => nums[k].verdict === 'CERTIFIED') && aExact && d[0] > 0 && !landed.length;
  const anyRef = ['a', 'b', 'bprime', 'c', 'd'].some(k => nums[k].verdict === 'REFUTED') || !aExact;
  R.verdicts.F2X = allCert ? 'CERTIFIED' : anyRef ? 'REFUTED (for the numbers marked REFUTED)' : 'REFUSED (resolution)';
  R.finished = new Date().toISOString(); R.totalMs = Date.now() - T0;
  log('F2X', R.verdicts.F2X, 'in', (R.totalMs / 60000).toFixed(1), 'min');
  save();
})().catch(e => { R.stops.push({ rule: 'SX-5', why: String(e && e.stack || e) }); log('SX-5 tool failure', e && e.stack || e); save(); process.exit(1); });

/* ------------------------------------------------------------------ helpers */
function decide(enc, printed) {
  const m = /^(\d+)\.(\d+)$/.exec(printed); const k = m[2].length;
  const x = Q.R(BigInt(m[1] + m[2]), 10n ** BigInt(k)), u = Q.R(1n, 10n ** BigInt(k)), half = Q.R(1n, 2n * 10n ** BigInt(k));
  const lo = Q.fromDouble(enc[0]), hi = Q.fromDouble(enc[1]);
  const inside = (a, b) => Q.cmp(a, lo) <= 0 && Q.cmp(hi, b) <= 0;
  const bandLo = Q.sub(x, u), bandHi = Q.add(x, u);
  let verdict;
  if (inside(bandLo, bandHi)) verdict = 'CERTIFIED';
  else if (Q.cmp(hi, bandLo) < 0 || Q.cmp(lo, bandHi) > 0) verdict = 'REFUTED';
  else verdict = 'REFUSED (resolution)';
  const note = verdict === 'CERTIFIED' ? (inside(Q.sub(x, half), Q.add(x, half)) ? 'COMPUTED: the print is the correct rounding' : inside(x, bandHi) ? 'COMPUTED: the print is a truncation' : 'COMPUTED: within one unit, neither rounding nor truncation shown') : '';
  return { printed, k, band: [Q.toString(bandLo), Q.toString(bandHi)], enclosure: ivs(enc), width: enc[1] - enc[0], verdict, note };
}

function hessCheck() {
  const h = 1 / 1024;
  let seed = 20261129;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const cells = [];
  for (let i = 0; i < 12000; i++) cells.push([Math.floor(rnd() * 8 * 1024), Math.floor(rnd() * 2 * 1024)]);
  for (let i = 0; i < 500; i++) cells.push([0, 1 + Math.floor(rnd() * 2047)]);                  /* at the axis */
  for (let i = 0; i < 500; i++) cells.push([1 + Math.floor(rnd() * 8191), 0]);                  /* at the plane */
  for (const rad of [1 / 19, 1 / 9]) for (let i = 0; i < 500; i++) {                           /* across the two circles */
    const t = rnd() * Math.PI / 2; cells.push([Math.floor(rad * Math.sin(t) * 1024), Math.floor(rad * Math.cos(t) * 1024)]);
  }
  const Zlit = (y1, y2, y3) => {
    const rho = E.sqrtJet(T2.add(T2.add(T2.sqr(y1), T2.sqr(y2)), T2.sqr(y3)));
    return T2.mul(E.Pjet(T2.div(rho, T2.add(T2.cst(iv(1)), rho))), T2.div(y3, rho));
  };
  const meet = (a, b) => a[0] <= b[1] && b[0] <= a[1];
  let n = 0, dg = 0, dp = 0, plant = 0;
  const Z0 = iv(0);
  for (const [ir, iu] of cells) {
    const R = iv(ir * h, (ir + 1) * h), U = iv(iu * h, (iu + 1) * h);
    if (R[0] === 0 && U[0] === 0) continue;
    n++;
    const ad = {
      rr: Zlit(T2.variable(R), T2.cst(Z0), T2.cst(U)).d2,
      pp: Zlit(T2.cst(R), T2.variable(Z0), T2.cst(U)).d2,
      uu: Zlit(T2.cst(R), T2.cst(Z0), T2.variable(U)).d2,
      diag: Zlit(T2.add(T2.cst(R), T2.variable(Z0)), T2.cst(Z0), T2.add(T2.cst(U), T2.variable(Z0))).d2
    };
    const cmp = H => !(meet(ad.rr, H.rr) && meet(ad.pp, H.pp) && meet(ad.uu, H.uu) && meet(ad.diag, I.add(I.add(H.rr, I.mul(iv(2), H.ru)), H.uu)));
    if (cmp(E.hessGeneral(R, U))) dg++;
    const rho2 = I.add(I.sqr(R), I.sqr(U));
    if (rho2[0] > (1 / 81) * 1.0000001) {
      const J = E.hessJet(T2.cst(R), T2.cst(U)), Jp = E.hessJet(T2.cst(R), T2.cst(U), true);
      const v = j => ({ rr: j.rr.v, pp: j.pp.v, uu: j.uu.v, ru: j.ru.v });
      if (cmp(v(J))) dp++;
      if (cmp(v(Jp))) plant++;
    }
  }
  return { cells: n, cellSize: '2^-10', disjointGeneral: dg, disjointP1: dp, plantCaught: plant };
}

function planeTerm(target, budgetMs) {
  /* ∫_{R²} (2P(σ)/r) v3² dy′ = ∫_0^∞ 4π P(r/(1+r)) Mzz(r, 0) e^{−r²} dr, r = 8u, u ∈ [0,1] (quadrature.js) */
  const t0 = Date.now();
  const tz = X.terms2(M.zz).filter(([, k]) => k === 0).map(([j, , c]) => [j, qIv(c)]);
  const FOURPI = I.mul(iv(2), TR.TWO_PI);
  const g = (uj) => {
    const rj = T2.scale(uj, iv(8));
    let m = T2.cst(iv(0));
    for (const [j, c] of tz) { let p = T2.cst(iv(1)); for (let i = 0; i < j; i++) p = T2.mul(p, rj); m = T2.add(m, T2.scale(p, c)); }
    const sig = T2.div(rj, T2.add(T2.cst(iv(1)), rj));
    const f = T2.mul(T2.mul(E.Pjet(sig), m), T2.exp(T2.neg(T2.sqr(rj))));
    return T2.scale(f, I.mul(FOURPI, iv(8)));
  };
  let tail = iv(0);
  for (const [j, c] of tz) tail = I.add(tail, I.mul(iv(0, I.mag(c)), E.Tint(1, 8, j)));
  tail = I.mul(FOURPI, tail)[1];
  const passes = []; let best = null;
  for (let p = 10; p <= 22; p++) {
    const K = 2 ** p; const ts = Date.now();
    const r = QD.midpoint01({ K, fAt: c => g(T2.variable(iv(c))).v, f2On: X0 => g(T2.variable(X0)).d2 });
    const e = [I.sub(iv(r[0]), iv(tail))[0], I.add(iv(r[1]), iv(tail))[1]];
    best = best ? [Math.max(best[0], e[0]), Math.min(best[1], e[1])] : e;
    passes.push({ K: 'K = 2^' + p, ms: Date.now() - ts, enclosure: ivs(e) });
    if (best[1] - best[0] <= target || Date.now() - t0 > budgetMs) break;
  }
  return { enclosure: ivs(best), width: best[1] - best[0], tail, passes, ms: Date.now() - t0, K: passes[passes.length - 1].K };
}
