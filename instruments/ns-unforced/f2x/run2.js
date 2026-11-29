#!/usr/bin/env node
/* run2.js — RUN 2 of row F2X under amendment A3 (A3.1: the red control at root mesh 2^-2; A3.2: the polar route with the
   exact Gamma ρ-integral, the 1D ψ-quadrature, the enclosed ball correction ρ ≤ 1/9, the SX-3 cross-check against the
   sealed 2D engine at floors 0–3, the 3-hour cap). Everything else as F2X-reading.md (sealed by A2). Records go to
   corpus/ns-unforced-check/f2x/run-2/; run 1's records (f2x/F2X-result.json, f2x/F2X-run.log) are never touched.
   Credit: the construction and the printed numbers are manvirjaswal's (issue #2 of tristanbuckmaster/navier-stokes).

   Run:     caffeinate -i nice -n 10 node instruments/ns-unforced/f2x/run2.js
   Dry run: F2X_OUT=<a directory outside corpus/> node instruments/ns-unforced/f2x/run2.js --dry
            (every circle mean of v replaced by a dummy polynomial; (a) not formed; for testing the orchestration only)
   MIT. */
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
const PO = require('./polar.js');
const BL = require('./ball.js');
const { runPass } = require('./par.js');
const { runPolar } = require('./polarpar.js');
const Q = X.Q;
const { iv } = I;

const DRY = process.argv.includes('--dry');
const OUT = DRY ? process.env.F2X_OUT : path.join(ROOT, 'corpus', 'ns-unforced-check', 'f2x', 'run-2');
if (!OUT) throw new Error('--dry needs F2X_OUT');
if (DRY && path.resolve(OUT).startsWith(path.join(ROOT, 'corpus'))) throw new Error('a dry run never writes under corpus/');
if (!DRY && fs.existsSync(path.join(OUT, 'F2X-result.json'))) throw new Error('run 2 already has a record; refusing to overwrite');
fs.mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, 'F2X-run.log');
const T0 = Date.now();
const HARD_CAP_MS = 3 * 3600e3;                                 /* A3: the whole of run 2 */
const NW = 8;
function log(...a) { const s = '[' + new Date().toISOString() + ' +' + ((Date.now() - T0) / 1000).toFixed(1) + 's] ' + a.join(' '); console.log(s); fs.appendFileSync(LOG, s + '\n'); }
const R = { row: 'F2X', run: 2, dry: DRY, credit: 'manvirjaswal, issue #2 of tristanbuckmaster/navier-stokes, 2026-11-20',
  sealedBy: 'A2 (7a3c4777, SEAL-A2 e519e4f0) as amended by A3', started: new Date().toISOString(), node: process.version, steps: {}, verdicts: {}, stops: [] };
const save = () => fs.writeFileSync(path.join(OUT, 'F2X-result.json'), JSON.stringify(R, null, 1) + '\n');
function stop(rule, why) { R.stops.push({ rule, why, at: new Date().toISOString() }); log('STOP', rule, why); R.finished = new Date().toISOString(); save(); process.exit(0); }
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const ivs = a => [a[0], a[1]];
const S3 = AL.sqrtRational(3n, 1n).iv;
const UNIT = I.mul(S3, I.mul(TR.PI, E.sqrtIv(TR.PI)));           /* √3·π^{3/2} */
const kToIv = K => I.mul(AL.qToIv(K, K), UNIT);
const qIv = q => AL.qToIv(q, q);
const meet = (a, b) => a[0] <= b[1] && b[0] <= a[1];
const cap = (a, b) => [Math.max(a[0], b[0]), Math.min(a[1], b[1])];

function battery() {
  try { const s = cp.execSync('pmset -g batt', { encoding: 'utf8' }); const m = /(\d+)%/.exec(s); return { pct: m ? +m[1] : null, ac: /AC Power/.test(s) }; }
  catch (e) { return { pct: null, ac: null }; }
}
function guard(what) {
  const b = battery();
  if (b.ac === false && b.pct !== null && b.pct < 20) stop('SX-4', 'battery ' + b.pct + '% on battery before ' + what);
  if (Date.now() - T0 > HARD_CAP_MS) stop('SX-4', 'the 3-hour cap of run 2 reached before ' + what);
}

/* ------------------------------------------------------------------ P0 */
log('P0 integrity' + (DRY ? ' (DRY RUN: dummy polynomials, no target formed)' : ''));
const PINS = {
  issue: [path.join(process.env.HOME, 'Projects', 'ns-unforced-scout', 'issues', '2.json'), '2fc011e6f543562de1d56afb3eff2d68f1e6927517efa98a921c2df65a69aa08'],
  paper: [path.join(process.env.HOME, 'Projects', 'ns-unforced-scout', 'repo', 'paper', 'finite-time-blow-up-navier-stokes.pdf'), '4a01929b2f8a595637bbbe1dfef9724e5de768d31283d62415ce045e2ed69901'],
  reading: [path.join(ROOT, 'corpus', 'ns-unforced-check', 'F2X-reading.md'), 'a6f38b6b874fa82995c40050d77d75f86ac501b0e68233b30da503b56284fbd9']
};
R.steps.P0 = { pins: {}, code: {} };
for (const [k, [f, h]] of Object.entries(PINS)) { const got = sha(f); R.steps.P0.pins[k] = { file: f.replace(process.env.HOME, '~'), sha256: got, expected: h, ok: got === h }; log(' ', k, got === h ? 'OK' : 'MISMATCH', got); }
for (const f of ['interval.js', 'rational.js', 'transcendental.js', 'algebraic.js', 'taylor2.js', 'quadrature.js']) R.steps.P0.code['instruments/interval/' + f] = sha(path.join(IVD, f));
for (const f of ['poly.js', 'field.js', 'engine.js', 'worker.js', 'par.js', 'polar.js', 'polarpar.js', 'ball.js', 'run2.js']) R.steps.P0.code['instruments/ns-unforced/f2x/' + f] = sha(path.join(__dirname, f));
for (const [k, v] of Object.entries(R.steps.P0.code)) log('  code', k, v);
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

const MV = F.means(FLD);                                         /* v's circle means: used by the controls (Z ≡ 1) */
let M = MV;                                                     /* used by the target quantities */
if (DRY) {                                                      /* dummy: r^12 + r^12 z^2 for every mean */
  const d = X.P([[12, 0, 0, Q.ONE], [12, 0, 2, Q.ONE]]);
  M = { v2: d, grad2: d, curl2: d, b: d, phiphi: d, zz: d };
}
const termsS = (p, s) => X.terms2(p).map(([j, k, c]) => { if (s < 0 && (k & 1)) c = Q.neg(c); const v = qIv(c); return [j, k, v[0], v[1]]; });
const bySign = ps => ({ '1': ps.map(p => termsS(p, 1)), '-1': ps.map(p => termsS(p, -1)) });
const bySignIv = ps => { const b = bySign(ps); return { '1': b['1'].map(t => t.map(([j, k, lo, hi]) => [j, k, [lo, hi]])), '-1': b['-1'].map(t => t.map(([j, k, lo, hi]) => [j, k, [lo, hi]])) }; };
const polarTerms = p => X.terms2(p).map(([a, b, c]) => { const v = qIv(c); return [a, b, v[0], v[1]]; });
const polarTermsIv = p => X.terms2(p).map(([a, b, c]) => [a, b, qIv(c)]);
const absIvTerms = p => X.terms2(p).map(([j, k, c]) => [j, k, qIv(c)]);
const BOX = { Rb: 8, Ub: 2, h0: 1 / 64, areaBox: 32 };
const tailOf = (p, Wmax) => E.tail2(absIvTerms(p), Wmax, BOX.Rb, BOX.Ub);
const exactOf = intKey => X.gaussK(FLD.ints[intKey]);
const withTail = (enc, T) => [I.sub(iv(enc[0]), iv(T))[0], I.add(iv(enc[1]), iv(T))[1]];
const contains = (enc, ex) => enc[0] <= ex[0] && ex[1] <= enc[1];
const misses = (enc, ex) => enc[1] < ex[0] || ex[1] < enc[0];

(async () => {
  /* ------------------------------------------------------------------ P2 */
  log('P2 controls');
  guard('P2');
  R.steps.P2 = {};
  const exV2 = kToIv(exactOf('v2')), exG = kToIv(exactOf('grad2')), exB = kToIv(exactOf('cross'));
  /* 2D engine, positive (as sealed): Z ≡ 1, h = 2^-6 */
  const cal = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0 }, BOX), bySign([MV.v2, MV.grad2, MV.b]), NW);
  const encs = [withTail(cal.sum[0], tailOf(MV.v2, 1)), withTail(cal.sum[1], tailOf(MV.grad2, 1)), withTail(cal.sum[2], tailOf(MV.b, 1))];
  const pos = [['|v|²', encs[0], exV2], ['|∇v|²', encs[1], exG], ['|∇v|²−|curl v|²', encs[2], exB]].map(([n, e, x]) => ({ integrand: n, enclosure: ivs(e), exact: ivs(x), contains: contains(e, x) }));
  R.steps.P2.positive2D = { mesh: 'h = 2^-6', ms: cal.ms, results: pos };
  for (const p of pos) log('  2D positive', p.integrand, p.contains ? 'CONTAINS exact' : 'MISSES exact', JSON.stringify(p.enclosure));
  if (!pos.every(p => p.contains)) stop('SX-2', 'a 2D positive control missed its exact value');
  /* A3.1: the red at root mesh 2^-2 — remainder dropped must miss, kept must contain */
  const BOX4 = Object.assign({}, BOX, { h0: 1 / 4 });
  const rd = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0, noRemainder: true }, BOX4), bySign([MV.v2, MV.grad2]), NW);
  const rk = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0 }, BOX4), bySign([MV.v2, MV.grad2]), NW);
  const red31 = [['|v|²', MV.v2, exV2, 0], ['|∇v|²', MV.grad2, exG, 1]].map(([n, p, x, i]) => ({ integrand: n,
    dropped: ivs(withTail(rd.sum[i], tailOf(p, 1))), droppedMisses: misses(withTail(rd.sum[i], tailOf(p, 1)), x),
    kept: ivs(withTail(rk.sum[i], tailOf(p, 1))), keptContains: contains(withTail(rk.sum[i], tailOf(p, 1)), x) }));
  R.steps.P2.redRemainderA31 = { mesh: 'root h0 = 2^-2, no refinement', results: red31 };
  for (const p of red31) log('  A3.1 red', p.integrand, 'dropped', p.droppedMisses ? 'MISSES (good)' : 'CONTAINS (bad)', 'kept', p.keptContains ? 'CONTAINS (good)' : 'MISSES (bad)');
  if (!red31.every(p => p.droppedMisses && p.keptContains)) stop('SX-2', 'the A3.1 red control did not behave');
  /* red tail (as sealed) */
  const rt = await runPass(Object.assign({ type: 'one', target: 1e-6, floor: 0 }, { Rb: 3, Ub: 1, h0: 1 / 64, areaBox: 6 }), bySign([MV.v2]), NW);
  R.steps.P2.redTail = { box: 'r ∈ [0,3], |z| ≤ 1, tail dropped', enclosure: ivs(rt.sum[0]), misses: misses(rt.sum[0], exV2) };
  log('  red tail', R.steps.P2.redTail.misses ? 'MISSES (good)' : 'CONTAINS (bad)');
  if (!R.steps.P2.redTail.misses) stop('SX-2', 'the tail-dropped red control stayed green');
  /* SX-3: the 2D closed-form Hessian vs AD (as sealed) */
  const hc = hessCheck();
  R.steps.P2.hessianAD2D = hc;
  log('  2D Hessian vs AD:', hc.cells, 'cells,', hc.disjointGeneral, '+', hc.disjointP1, 'disjoint; planted caught on', hc.plantCaught);
  if (hc.disjointGeneral || hc.disjointP1) stop('SX-3', 'closed-form Hessian disagrees with AD');
  if (!(hc.plantCaught > 0)) stop('SX-2', 'the planted Hessian error was not caught');
  /* A3.2 controls: polar calibration, polar driver vs quadrature.js, polar red, ρ = 1 Hessian vs AD */
  const polCal = await runPolar('one', [{ m: 0, terms: polarTerms(MV.v2) }, { m: 0, terms: polarTerms(MV.grad2) }, { m: 0, terms: polarTerms(MV.b) }], 1 << 16, NW);
  const pc = [['|v|²', exV2], ['|∇v|²', exG], ['|∇v|²−|curl v|²', exB]].map(([n, x], i) => ({ integrand: n, enclosure: ivs(polCal.sum[i]), contains: contains(polCal.sum[i], x) }));
  R.steps.P2.polarPositive = { K: '2^16', ms: polCal.ms, results: pc };
  for (const p of pc) log('  polar positive', p.integrand, p.contains ? 'CONTAINS exact' : 'MISSES exact', JSON.stringify(p.enclosure));
  if (!pc.every(p => p.contains)) stop('SX-2', 'a polar positive control missed its exact value');
  const drv = await runPolar('one', [{ m: 0, terms: polarTerms(MV.v2) }, { m: 0, terms: polarTerms(MV.grad2) }, { m: 0, terms: polarTerms(MV.b) }], 1 << 12, NW);
  const qdv = [MV.v2, MV.grad2, MV.b].map(p => PO.integrate(PO.makePhi(polarTermsIv(p), 0, null), 1 << 12, true));
  const agree = drv.sum.map((e, i) => ({ driver: ivs(e), quadratureJs: ivs(qdv[i]), overlap: meet(e, qdv[i]) }));
  R.steps.P2.polarDriverVsQuadrature = { K: '2^12', results: agree };
  log('  polar driver vs quadrature.js:', agree.map(a => a.overlap).join(', '));
  if (!agree.every(a => a.overlap)) stop('SX-3', 'the polar driver disagrees with quadrature.js');
  const pred = [];
  for (const [n, p, x] of [['|v|²', MV.v2, exV2], ['|∇v|²', MV.grad2, exG], ['|∇v|²−|curl v|²', MV.b, exB]])
    for (const K of [2, 4]) { const e = PO.integrate(PO.makePhi(polarTermsIv(p), 0, null), K, false); pred.push({ integrand: n, K, enclosure: ivs(e), misses: misses(e, x) }); }
  R.steps.P2.polarRed = pred;
  log('  polar red (remainder dropped, K = 2, 4):', pred.map(p => p.misses ? 'miss' : 'CONTAINS').join(', '));
  if (!pred.every(p => p.misses)) stop('SX-2', 'a polar red control stayed green');
  const hc1 = PO.hessCheck1(12000);
  R.steps.P2.hessianAD1 = hc1;
  log('  ρ = 1 Hessian vs AD:', hc1.cells, 'cells,', hc1.disjoint, 'disjoint; planted caught on', hc1.plantCaught);
  if (hc1.disjoint) stop('SX-3', 'the ρ = 1 closed-form Hessian disagrees with AD');
  if (!(hc1.plantCaught > 0)) stop('SX-2', 'the planted ρ = 1 Hessian error was not caught');
  save();

  /* ------------------------------------------------------------------ P3 */
  log('P3 enclosures');
  R.steps.P3 = {};
  const w = Q.R(39, 50);
  let Ka, Kgrad = exactOf('grad2');
  if (!DRY) {
    Ka = F.lhsK(FLD, w); const Ka743 = F.lhsK743(FLD, w);
    R.steps.P3.a = { K: Q.toString(Ka), K_from_7_43: Q.toString(Ka743), equal: Q.cmp(Ka, Ka743) === 0, enclosure: ivs(kToIv(Ka)),
      affine_in_w: { K0: Q.toString(F.lhsK(FLD, Q.ZERO)), coefficient_of_w: Q.toString(Q.neg(Q.mul(Q.R(3, 50), Kgrad))), note: 'COMPUTED, not a verdict: left side = (K0 + coefficient·w)·√3·π^{3/2}' } };
    log('  (a) K =', Q.toString(Ka), 'K(7.43) =', Q.toString(Ka743), 'enclosure', JSON.stringify(ivs(kToIv(Ka))));
    if (Q.cmp(Ka, Ka743) !== 0) stop('SX-3', 'the two exact forms of (a) differ');
  } else { Ka = Q.ONE; R.steps.P3.a = { dry: 'not formed' }; }
  save();
  guard('(b′)');
  const bp = planeTerm(1e-6, 1800e3);
  R.steps.P3.bprime = bp;
  log('  (b′)', JSON.stringify(bp.enclosure), 'width', bp.width, bp.K, 'ms', bp.ms);
  save();

  async function polarRoute(name, kind, outs, ballType, ballPolys) {
    const t0 = Date.now(); const passes = []; let best = null, lastMs = null;
    for (let p = 10; p <= 22; p++) {
      guard(name + ' K = 2^' + p);
      if (lastMs && (Date.now() - t0) + 2.2 * lastMs > 1800e3) { log('  ', name, 'budget: K = 2^' + p, 'does not fit'); break; }
      const r = await runPolar(kind, outs, 1 << p, NW);
      best = best ? best.map((b, i) => cap(b, r.sum[i])) : r.sum;
      if (!best.every(b => b[0] <= b[1])) stop('SX-3', name + ': two K gave disjoint enclosures');
      passes.push({ K: '2^' + p, ms: r.ms, stats: r.stats, enclosures: r.sum.map(ivs) });
      log('  ', name, 'polar K = 2^' + p, 'ms', r.ms, JSON.stringify(r.stats), 'width', best[0][1] - best[0][0]);
      lastMs = r.ms;
      if (best[0][1] - best[0][0] <= 1e-7) break;
    }
    const bl = BL.ball(ballType, ballPolys);
    log('  ', name, 'ball ρ ≤ 1/9:', JSON.stringify(bl.sum.map(ivs)), JSON.stringify(bl.stats));
    const total = best.map((b, i) => I.add(b, bl.sum[i]));
    return { polar: { passes, enclosures: best.map(ivs) }, ball: { enclosures: bl.sum.map(ivs), stats: bl.stats }, enclosures: total.map(ivs), ms: Date.now() - t0 };
  }
  async function cross(name, type, polys, tails, polarEnc) {
    const passes = [];
    for (let floor = 0; floor <= 3; floor++) {
      guard(name + ' cross-check floor ' + floor);
      const r = await runPass(Object.assign({ type, target: 1e-6, floor }, BOX), bySign(polys), NW);
      const encs = r.sum.map((s, i) => withTail(s, tails[i]));
      const ok = encs.map((e, i) => meet(e, polarEnc[i]));
      passes.push({ floor, h: '2^-' + (6 + floor), ms: r.ms, stats: r.stats, enclosures: encs.map(ivs), overlapsPolar: ok });
      log('  ', name, '2D floor', floor, 'ms', r.ms, 'overlaps polar:', ok.join(','));
      if (!ok.every(Boolean)) stop('SX-3', name + ': the sealed 2D engine at floor ' + floor + ' is disjoint from the polar route');
    }
    let fin = polarEnc.map(e => [e[0], e[1]]);
    for (const p of passes) fin = fin.map((f, i) => cap(f, p.enclosures[i]));
    return { passes, final: fin.map(ivs) };
  }

  /* (b), with its two components for R14 */
  const bP = await polarRoute('(b)', 'b', [M.b, M.grad2, M.curl2].map(p => ({ m: 0, terms: polarTerms(p) })), 'b', bySignIv([M.b, M.grad2, M.curl2]));
  const bX = await cross('(b)', 'b', [M.b, M.grad2, M.curl2], [tailOf(M.b, 1), tailOf(M.grad2, 1), tailOf(M.curl2, 1)], bP.enclosures);
  R.steps.P3.b = Object.assign(bP, { cross: bX, outputs: ['∫Z(|∇v|²−|curl v|²)/c', '∫Z|∇v|²/c', '∫Z|curl v|²/c'] }); save();
  const B = bX.final;
  /* (b) route 2 */
  const r2P = await polarRoute('(b) route 2', 'r2', [{ m: 2, terms: polarTerms(M.phiphi) }, { m: 2, terms: polarTerms(M.zz) }], 'r2', bySignIv([M.phiphi, M.zz]));
  const r2X = await cross('(b) route 2', 'r2', [M.phiphi, M.zz], [tailOf(M.v2, 2)], r2P.enclosures);
  const route2 = I.add(r2X.final[0], bp.enclosure);
  R.steps.P3.route2 = Object.assign(r2P, { cross: r2X, plusPlane: ivs(route2), overlapsB: meet(route2, B[0]) }); save();
  log('  route 2 + (b′)', JSON.stringify(ivs(route2)), 'overlaps (b):', meet(route2, B[0]));
  if (!meet(route2, B[0])) { if (DRY) log('  DRY: the route identity does not hold for dummy polynomials; not a stop in a dry run'); else stop('SX-3', 'the two routes of (b) are disjoint'); }
  /* (c) */
  const cP = await polarRoute('(c)', 'c', [{ m: 2, terms: polarTerms(M.v2) }], 'c', bySignIv([M.v2]));
  const cX = await cross('(c)', 'c', [M.v2], [tailOf(M.v2, 2)], cP.enclosures);
  R.steps.P3.c = Object.assign(cP, { cross: cX }); save();
  const C = cX.final;
  /* (d) and R14 */
  const d = I.sub(B[0], C[0]);
  const Kfree = DRY ? Q.ZERO : Q.sub(Q.add(Q.add(Q.mul(Q.R(-3, 50), exactOf('hess2')), exactOf('gradCurl2')), Q.sub(Q.mul(Q.R(1, 4), exactOf('curl2')), Q.mul(Q.mul(Q.R(3, 50), w), Kgrad))), DRY ? Q.ZERO : Ka);
  const direct = I.sub(I.add(DRY ? iv(0) : kToIv(Kfree), I.sub(B[1], B[2])), C[0]);
  R.steps.P3.d = { enclosure: ivs(d), positive: d[0] > 0 };
  R.steps.P3.direct = { KzFreeMinusLHS: DRY ? 'dry' : Q.toString(Kfree), enclosure: ivs(direct), overlapsD: meet(direct, d) };
  log('  (d)', JSON.stringify(ivs(d)), 'direct', JSON.stringify(ivs(direct)));
  if (!meet(direct, d)) { if (DRY) log('  DRY: the R14 identity does not hold for dummy polynomials; not a stop in a dry run'); else stop('SX-3', 'right side − left side computed directly does not overlap (b) − (c)'); }
  save();

  /* ------------------------------------------------------------------ P4 */
  log('P4 comparison with the printed values (R15)');
  const P = { a: '656520.716', b: '872.7189', bprime: '904.42', c: '198.5429', d: '674.176' };
  const encOf = { a: kToIv(Ka), b: B[0], bprime: bp.enclosure, c: C[0], d };
  R.verdicts.numbers = {};
  for (const k of Object.keys(P)) { R.verdicts.numbers[k] = decide(encOf[k], P[k]); log(' ', k, P[k], '->', R.verdicts.numbers[k].verdict, R.verdicts.numbers[k].note || ''); }
  const aExact = Q.cmp(Ka, Q.R(8508892, 125)) === 0;
  R.verdicts.a_exact = { printed: '8508892/125', ours: Q.toString(Ka), verdict: aExact ? 'CERTIFIED' : 'REFUTED' };
  if (!aExact && !DRY) R.verdicts.a_exact.w_that_would_match = Q.toString(Q.div(Q.sub(F.lhsK(FLD, Q.ZERO), Q.R(8508892, 125)), Q.mul(Q.R(3, 50), Kgrad)));
  log('  (a) exact', R.verdicts.a_exact.verdict);
  R.verdicts.d_positive = d[0] > 0 ? 'CERTIFIED' : d[1] < 0 ? 'REFUTED' : 'REFUSED (resolution)';
  save();

  /* ------------------------------------------------------------------ P5 */
  log('P5 planted decision controls');
  const Z1001 = I.div(iv(1001), iv(1000)), P1999 = I.div(iv(1999), iv(2000));
  const planted = {
    a_w40: { exactEqual: DRY ? null : Q.cmp(F.lhsK(FLD, Q.R(40, 50)), Q.R(8508892, 125)) === 0 },
    b_Zx1001: decide(I.mul(encOf.b, Z1001), P.b), c_Zx1001: decide(I.mul(encOf.c, Z1001), P.c), d_Zx1001: decide(I.mul(d, Z1001), P.d),
    bprime_2to1999: decide(I.mul(encOf.bprime, P1999), P.bprime),
    note: 'Z ↦ (1 + 10⁻³)Z and the factor 2 ↦ 1.999 scale the integrals exactly (linearity), so the planted enclosures are the real ones times the factor'
  };
  R.steps.P5 = planted;
  for (const [k, v] of Object.entries(planted)) if (k !== 'note') log(' ', k, JSON.stringify(v.verdict || v));
  const landed = ['b_Zx1001', 'c_Zx1001', 'd_Zx1001', 'bprime_2to1999'].filter(k => planted[k].verdict === 'CERTIFIED');
  if (planted.a_w40.exactEqual) landed.push('a_w40');
  R.verdicts.plantedLanded = landed;
  if (landed.length) { R.stops.push({ rule: 'SX-2', why: 'a planted decision landed in its band: ' + landed.join(', ') }); log('SX-2: no CERTIFIED is written for', landed.join(', ')); }

  const nums = R.verdicts.numbers;
  const allCert = ['a', 'b', 'bprime', 'c', 'd'].every(k => nums[k].verdict === 'CERTIFIED') && aExact && d[0] > 0 && !landed.length;
  const anyRef = ['a', 'b', 'bprime', 'c', 'd'].some(k => nums[k].verdict === 'REFUTED') || !aExact;
  R.verdicts.F2X = DRY ? 'DRY RUN — no verdict' : allCert ? 'CERTIFIED' : anyRef ? 'REFUTED (for the numbers marked REFUTED)' : 'REFUSED (resolution)';
  R.finished = new Date().toISOString(); R.totalMs = Date.now() - T0;
  log('F2X', R.verdicts.F2X, 'in', (R.totalMs / 60000).toFixed(1), 'min');
  save();
})().catch(e => { R.stops.push({ rule: 'SX-5', why: String(e && e.stack || e) }); log('SX-5 tool failure', e && e.stack || e); save(); process.exit(1); });

/* ------------------------------------------------------------------ helpers (as run.js) */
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
  for (let i = 0; i < 500; i++) cells.push([0, 1 + Math.floor(rnd() * 2047)]);
  for (let i = 0; i < 500; i++) cells.push([1 + Math.floor(rnd() * 8191), 0]);
  for (const rad of [1 / 19, 1 / 9]) for (let i = 0; i < 500; i++) {
    const t = rnd() * Math.PI / 2; cells.push([Math.floor(rad * Math.sin(t) * 1024), Math.floor(rad * Math.cos(t) * 1024)]);
  }
  const Zlit = (y1, y2, y3) => {
    const rho = E.sqrtJet(T2.add(T2.add(T2.sqr(y1), T2.sqr(y2)), T2.sqr(y3)));
    return T2.mul(E.Pjet(T2.div(rho, T2.add(T2.cst(iv(1)), rho))), T2.div(y3, rho));
  };
  let n = 0, dg = 0, dp = 0, plant = 0;
  const Z0 = iv(0);
  for (const [ir, iu] of cells) {
    const Rr = iv(ir * h, (ir + 1) * h), U = iv(iu * h, (iu + 1) * h);
    if (Rr[0] === 0 && U[0] === 0) continue;
    n++;
    const ad = {
      rr: Zlit(T2.variable(Rr), T2.cst(Z0), T2.cst(U)).d2,
      pp: Zlit(T2.cst(Rr), T2.variable(Z0), T2.cst(U)).d2,
      uu: Zlit(T2.cst(Rr), T2.cst(Z0), T2.variable(U)).d2,
      diag: Zlit(T2.add(T2.cst(Rr), T2.variable(Z0)), T2.cst(Z0), T2.add(T2.cst(U), T2.variable(Z0))).d2
    };
    const cmp = H => !(meet(ad.rr, H.rr) && meet(ad.pp, H.pp) && meet(ad.uu, H.uu) && meet(ad.diag, I.add(I.add(H.rr, I.mul(iv(2), H.ru)), H.uu)));
    if (cmp(E.hessGeneral(Rr, U))) dg++;
    const rho2 = I.add(I.sqr(Rr), I.sqr(U));
    if (rho2[0] > (1 / 81) * 1.0000001) {
      const J = E.hessJet(T2.cst(Rr), T2.cst(U)), Jp = E.hessJet(T2.cst(Rr), T2.cst(U), true);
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
    best = best ? cap(best, e) : e;
    passes.push({ K: 'K = 2^' + p, ms: Date.now() - ts, enclosure: ivs(e) });
    if (best[1] - best[0] <= target || Date.now() - t0 > budgetMs) break;
  }
  return { enclosure: ivs(best), width: best[1] - best[0], tail, passes, ms: Date.now() - t0, K: passes[passes.length - 1].K };
}
