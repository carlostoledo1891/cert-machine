#!/usr/bin/env node
/* run.js — the modular-bootstrap deciders (corpus/modular-bootstrap/PREREG.md; AMENDMENTS.md A1 = the formula sheet).
   Usage:  nice -n 19 node instruments/modular-bootstrap/run.js controls|tier1|ill|tier2
   Each row writes corpus/modular-bootstrap/records/<ID>.json with its decision, the obtained bound, the concordance
   values the paper prints, the cell counts and the wall time. The recorder never writes REFUTED for a real row by
   itself: a row whose decider refutes is recorded as "decider: refuted — REFUTED pending a person's trace".
   MIT licensed. Part of cert-machine. */
'use strict';
const fs = require('fs');
const path = require('path');
const I = require('#instruments/interval/interval.js');
const T = require('#instruments/interval/transcendental.js');
const Qr = require('#instruments/interval/rational.js');
const B = require('#instruments/bigfloat/bigfloat.js');
const BF = require('#instruments/bigfloat/functions.js');
const X = require('./ivx.js');
const F = require('./fns.js');
const C = require('./cover.js');
const { iv, add, sub, mul, div, sqr, ONE } = I;

const ROOT = path.join(__dirname, '..', '..');
const REC = path.join(ROOT, 'corpus', 'modular-bootstrap', 'records');
fs.mkdirSync(REC, { recursive: true });
const now = () => new Date().toISOString();
function save(id, obj) {
  const o = Object.assign({ id, written_utc: now() }, obj);
  fs.writeFileSync(path.join(REC, id + '.json'), JSON.stringify(o, null, 1) + '\n');
  console.log(id.padEnd(14), o.verdict || o.outcome || '', o.wall_s !== undefined ? '(' + o.wall_s + ' s)' : '');
}
const timed = (fn) => { const t0 = Date.now(); const r = fn(); return [r, +((Date.now() - t0) / 1000).toFixed(2)]; };

/* ---------- exact rationals for the printed-decimal rule (PREREG) ---------- */
function decR(str) {                               /* "−0.388748" -> exact rational */
  const s = str.replace('−', '-'); const neg = s.startsWith('-'); const t = neg ? s.slice(1) : s;
  const [ip, fp = ''] = t.split('.');
  const n = BigInt(ip + fp), d = 10n ** BigInt(fp.length);
  return { r: Qr.R(neg ? -n : n, d), k: fp.length };
}
const ratD = (x) => Qr.fromDouble(x);
const ratB = (v) => (v.e >= 0 ? Qr.R(v.m * (1n << BigInt(v.e))) : Qr.R(v.m, 1n << BigInt(-v.e)));
const halfUlp = (k) => Qr.R(1n, 2n * 10n ** BigInt(k));
const ulp = (k) => Qr.R(1n, 10n ** BigInt(k));
/* enc = [lo, hi] as rationals */
function judgeDecimal(enc, str, mode) {
  const { r: d, k } = decR(str);
  const [lo, hi] = enc;
  if (mode === 'rounded') {
    const a = Qr.sub(d, halfUlp(k)), b = Qr.add(d, halfUlp(k));
    if (Qr.cmp(lo, a) >= 0 && Qr.cmp(hi, b) <= 0) return 'CERTIFIED';
    if (Qr.cmp(hi, a) < 0 || Qr.cmp(lo, b) > 0) return 'REFUTED';
    return 'REFUSED (resolution)';
  }
  if (mode === 'truncated') {             /* positive values */
    const b = Qr.add(d, ulp(k));
    if (Qr.cmp(lo, d) >= 0 && Qr.cmp(hi, b) < 0) return 'CERTIFIED';
    if (Qr.cmp(hi, d) < 0 || Qr.cmp(lo, b) >= 0) return 'REFUTED';
    return 'REFUSED (resolution)';
  }
  throw new Error('mode');
}
function judgeIneq(enc, rel, str) {        /* rel 'le' | 'lt' | 'ge' | 'gt' with a printed bound */
  const { r: bnd } = decR(str); const [lo, hi] = enc;
  if (rel === 'le' || rel === 'lt') { if (Qr.cmp(hi, bnd) < 0) return 'CERTIFIED'; if (Qr.cmp(lo, bnd) > 0) return 'REFUTED'; return 'REFUSED (resolution)'; }
  if (Qr.cmp(lo, bnd) > 0) return 'CERTIFIED'; if (Qr.cmp(hi, bnd) < 0) return 'REFUTED'; return 'REFUSED (resolution)';
}
const encB = (Z) => [ratB(Z.lo), ratB(Z.hi)];
const encD = (Z) => [ratD(Z[0]), ratD(Z[1])];
const showB = (Z) => [B.toDecimal(Z.lo, 12, 'down'), B.toDecimal(Z.hi, 12, 'up')];
const showD = (Z) => [Z[0], Z[1]];


/* decimals are never doubles in a decision: D(s) encloses the exact decimal, E(x) widens a decimal-valued double by an
   ulp (it then contains the exact decimal written in the source), and cmpD compares a double with an exact decimal */
const D = (s) => { const { r } = decR(s); return div(iv(Number(r.n)), iv(Number(r.d))); };
const E = (x) => I.encloseFloat(x);
const cmpD = (x, s) => Qr.cmp(ratD(x), decR(s).r);
const LT = (x, s) => cmpD(x, s) < 0, LE = (x, s) => cmpD(x, s) <= 0, GT = (x, s) => cmpD(x, s) > 0, GE = (x, s) => cmpD(x, s) >= 0;

/* ---------- bigfloat constants (LV-b, CONST) ---------- */
function bigConsts(P) {
  const fI = (n) => B.fromInt(n), fR = (n, d) => B.fromRatio(BigInt(n), BigInt(d), P);
  const { add: ba, sub: bs, mul: bm, div: bd } = B;
  const pi = BF.pi(P), ln2 = BF.ln2(P);
  const sqrt2 = BF.sqrt(fI(2), P);
  const A = BF.log(ba(B.IONE, sqrt2, P), P);
  const xs = bd(A, pi, P), xi = bd(bm(xs, xs, P), fI(3), P);
  const pi2 = bm(pi, pi, P);
  const LV = bd(bm(fI(12), pi2, P), ba(pi2, bm(fI(4), bm(A, A, P), P), P), P);
  const powR = (Z, n, d) => BF.exp(bd(bm(fI(n), BF.log(Z, P), P), fI(d), P), P);
  const ktip = bd(bm(fI(4), powR(fI(2), 3, 4), P), bm(fI(9), powR(pi, 1, 2), P), P);
  const coef = bm(bm(fR(2, 3), xs, P), powR(ktip, -2, 3), P);
  const A1 = bm(coef, powR(fR(7, 4), 2, 3), P);
  const twoPiK = bm(bm(fI(2), pi, P), ktip, P);
  const e4 = BF.exp(fI(4), P);
  const mu1 = bd(bm(fI(17), e4, P), fI(1728), P);
  const l3 = BF.log(fI(3), P);
  const s6m4l3 = bs(fI(6), bm(fI(4), l3, P), P);
  const e1606 = BF.exp(fR(1606, 1000), P);
  const I0 = ba(bs(fI(4), bm(fI(3), l3, P), P), bm(fI(4), ln2, P), P);
  const e3476 = BF.exp(fR(3476, 1000), P);
  const l2pi = BF.log(bm(fI(2), pi, P), P);
  const r6a = bs(bs(fI(6), bm(fI(3), ln2, P), P), bm(fI(2), l2pi, P), P);
  const r6b = bs(I0, bm(fI(2), l2pi, P), P);
  const s2o24 = bd(sqrt2, fI(24), P);
  const sinhB = (Z) => bd(bs(BF.exp(Z, P), BF.exp(B.neg(Z), P), P), fI(2), P);
  const z0 = bm(fI(2), bs(A, fR(1, 4), P), P);
  const v1229 = bd(fI(2), sinhB(z0), P);
  const sp4 = sinhB(bd(pi, fI(4), P)); const sinh2p4 = bm(sp4, sp4, P);
  const pi4s2 = bd(pi, bm(fI(4), sqrt2, P), P);
  const th602 = powR(fR(60175, 100), 2, 3), th10 = powR(fR(975, 100), 2, 3);
  const e2pi = BF.exp(bm(fI(2), pi, P), P);
  const hell = ba(ba(B.neg(fR(1, 6)), bd(fI(2), pi, P), P), bd(fI(2), bs(e2pi, B.IONE, P), P), P);
  const ratio31 = bd(xi, fR(1, 12), P);
  return { pi, A, xs, xi, LV, ktip, coef, A1, twoPiK, mu1, s6m4l3, e1606, I0, e3476, r6a, r6b, s2o24, v1229, sinh2p4, pi4s2, th602, th10, hell, ratio31, sqrt2 };
}

/* ---------- LV-a: exact polynomial identity in Q[pi, A] ---------- */
function polyLVa() {
  /* polynomials as Map "i,j" -> rational, monomial pi^i A^j */
  const P = (o) => new Map(Object.entries(o).map(([k, v]) => [k, Qr.R(BigInt(v))]));
  const mulP = (p, q) => { const r = new Map(); for (const [a, x] of p) for (const [b, y] of q) { const [i1, j1] = a.split(',').map(Number), [i2, j2] = b.split(',').map(Number); const k = (i1 + i2) + ',' + (j1 + j2); r.set(k, Qr.add(r.get(k) || Qr.ZERO, Qr.mul(x, y))); } return r; };
  const subP = (p, q) => { const r = new Map(p); for (const [k, v] of q) r.set(k, Qr.sub(r.get(k) || Qr.ZERO, v)); return r; };
  /* LHS = 1/(1/12 + A^2/(3 pi^2)) = 36 pi^2 / (3 pi^2 + 12 A^2);  RHS = 12 pi^2 / (pi^2 + 4 A^2).
     LHS = RHS  <=>  36 pi^2 (pi^2 + 4A^2) - 12 pi^2 (3 pi^2 + 12 A^2) = 0 */
  const lhsNum = P({ '2,0': 36 }), lhsDen = P({ '2,0': 3, '0,2': 12 });
  const rhsNum = P({ '2,0': 12 }), rhsDen = P({ '2,0': 1, '0,2': 4 });
  /* the common-denominator step itself: 1/12 + A^2/(3pi^2) = (3pi^2 + 12A^2)/(36 pi^2) <=> 36pi^2 (1/12) ... checked as
     (3 pi^2 + 12 A^2) * 12 * 3 pi^2 == 36 pi^2 * (3 pi^2 * 1 + 12 * A^2) after clearing — recorded as the identity below */
  const step = subP(mulP(P({ '0,0': 36 }), P({ '2,0': 1, '0,2': 4 })), mulP(P({ '0,0': 12 }), lhsDen));   /* 36(pi^2+4A^2) - 12(3pi^2+12A^2) */
  const diff = subP(mulP(lhsNum, rhsDen), mulP(rhsNum, lhsDen));
  const zero = (m) => [...m.values()].every(Qr.isZero);
  return { identity_zero: zero(diff), clearing_step_zero: zero(step) };
}

/* ---------- Riemann with adaptive doubling ---------- */
function riemannUntil(Fn, lo, hi, n0, nMax, done) {
  let n = n0, r;
  for (;;) { r = C.riemann(Fn, lo, hi, n); if (done(r) || n >= nMax) return r; n *= 2; }
}

/* ======================= CONTROLS (first) ======================= */
function controls() {
  const out = {};
  const t0 = Date.now();
  const K = bigConsts(128);
  out.P1 = judgeDecimal(encB(K.LV), '9.1276340', 'rounded');
  out.P2 = judgeDecimal(encB(K.LV), '8.503', 'rounded');
  const d3 = C.decide(F.varpiRegular, X.XSTAR[0], 3, E(0.5027), 'le', { cells: 1 << 12, depth: 20 });
  out.P3 = { decider: d3.decision, witness: d3.witness };
  const eta02 = sqr(D('0.2'));
  const d4a = C.decide((U) => mul(D('0.25'), T.exp(F.hminus(U, 1, eta02))), 0, 1, E(0.536), 'ge', { cells: 1 << 10, depth: 20 });
  const d4b = C.decide((U) => mul(D('0.25'), T.exp(F.hminus(U, 4, eta02))), 0, 1, E(0.536), 'ge', { cells: 1 << 10, depth: 20 });
  out.P4 = { j1: d4a.decision, j1_witness: d4a.witness, j4: d4b.decision, j4_witness: d4b.witness };
  out.P5 = judgeIneq(encD(F.I0), 'ge', '3.477');
  /* P6: F_IL >= 94.48 must be refuted: an upper Riemann bound of the lobe below 94.48 */
  const h2 = F.hat(2);
  const up = riemannUntil(F.SL, 0, h2[1], 1 << 14, 1 << 20, (r) => LT(r.upper, '94.48'));
  out.P6 = { upper_FIL: up.upper, cells: up.cells, decider: LT(up.upper, '94.48') ? 'refuted' : 'not refuted' };
  /* P7: FN-1 covering with the cell containing x = 2 deleted */
  const n7 = 1 << 12; const xs = C.nodes(X.XSTAR[0], 3, n7); let idx = 0; while (!(xs[idx] <= 2 && 2 <= xs[idx + 1])) idx++;
  const d7 = C.decide(F.varpiRegular, X.XSTAR[0], 3, 0.5029, 'le', { cells: n7, depth: 20, deleteCell: idx });
  out.P7 = { decider: d7.decision, tiling: d7.tiling };
  /* P8: midpoint value only (no width term) on 8 cells of 2/sinh 2z over [u1 - 0.25, 4]: must miss the true max */
  const zlo = sub(X.U1, D('0.25'))[0];
  const g = (Z) => div(iv(2), X.sinh(mul(iv(2), Z)));
  const nd = C.nodes(zlo, 4, 8); let mx = -Infinity;
  for (let i = 0; i < 8; i++) { const m = (nd[i] + nd[i + 1]) / 2; mx = Math.max(mx, g(iv(m))[1]); }
  const trueAtLeft = g(iv(zlo))[0];
  out.P8 = { midpoint_only_max: mx, true_left_end_lower: trueAtLeft, missed: mx < trueAtLeft };
  /* P9: criterion line 1 with 0.46 in place of 0.536 */
  const R = (s) => decR(s).r;
  const l1bad = Qr.sub(Qr.mul(Qr.mul(R('0.995'), R('0.46')), R('0.988')), Qr.mul(R('0.41'), R('1.1')));
  out.P9 = { value: Qr.toString(l1bad), holds_ge_0_07: Qr.cmp(l1bad, R('0.07')) >= 0 };
  /* P11: FN-6 with max <= 0.2447 */
  const d11 = C.decide((U) => F.row6plus(U, 1), 0, 1, E(0.2447), 'le', { cells: 1 << 12, depth: 24 });
  out.P11 = { decider: d11.decision, witness: d11.witness };
  /* P12: FN-5 with factor 1 (10/23) and claim <= 0.00164 */
  const h602 = F.hat(602);
  const d12 = C.decide((Cc) => F.eLhat(Cc, 10, 23), 3, h602[1], E(0.00164), 'le', { cells: 1 << 12, depth: 12 });
  out.P12 = { decider: d12.decision, witness: d12.witness };
  /* behaviour: each must be refused/refuted */
  const behaved = {
    P1: out.P1 === 'REFUTED', P2: out.P2 === 'REFUTED', P3: d3.decision === 'refuted',
    P4: d4a.decision === 'refuted' && d4b.decision === 'refuted', P5: out.P5 === 'REFUTED',
    P6: out.P6.decider === 'refuted', P7: d7.decision === 'refused-tiling', P8: out.P8.missed,
    P9: out.P9.holds_ge_0_07 === false, P11: d11.decision === 'refuted', P12: d12.decision === 'refuted' };
  save('CTRL', { outcome: Object.values(behaved).every(Boolean) ? 'all controls behaved' : 'A CONTROL WAS ACCEPTED (S-6)', behaved, detail: out,
    note: 'P10 is the FID planted clause, run by the operator\'s readers, not here.', wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
  return behaved;
}

/* ======================= TIER 1 ======================= */
function lvConst() {
  const t0 = Date.now();
  const K = bigConsts(128);
  const LVa = polyLVa();
  const lvb = {
    'x* = 0.2805499 (:937)': judgeDecimal(encB(K.xs), '0.2805499', 'rounded'),
    'xi* = 0.0262361 (:937)': judgeDecimal(encB(K.xi), '0.0262361', 'rounded'),
    'Lambda_V = 9.1266340 (:938, :1386, :7651)': judgeDecimal(encB(K.LV), '9.1266340', 'rounded'),
    'Lambda_V = 9.12663… (:440)': judgeDecimal(encB(K.LV), '9.12663', 'truncated'),
    'Lambda_V = 9.12663 (:1580)': judgeDecimal(encB(K.LV), '9.12663', 'rounded'),
    'Lambda_V ≈ 9.1266 (abstract; post 143)': judgeDecimal(encB(K.LV), '9.1266', 'rounded'),
  };
  /* LV-c: 1/Lambda_V - 1/12 = xi* follows from LV-a exactly; lower 31%: xi* over 1/12 in [0.305, 0.315) */
  const r31 = encB(K.ratio31);
  const lvc31 = (Qr.cmp(r31[0], decR('0.305').r) >= 0 && Qr.cmp(r31[1], decR('0.315').r) < 0) ? 'CERTIFIED' : 'REFUSED (resolution)';
  save('LV', { verdict: (LVa.identity_zero && LVa.clearing_step_zero && Object.values(lvb).every(v => v === 'CERTIFIED') && lvc31 === 'CERTIFIED') ? 'CERTIFIED' : 'see items',
    LV_a: LVa, LV_b: lvb, LV_c: { 'xi*/(1/12) in [0.305,0.315) (lower 31%, :481)': lvc31, enclosure: showB(K.ratio31) },
    enclosures: { xs: showB(K.xs), xi: showB(K.xi), LV: showB(K.LV) }, precision_bits: 128, wall_s: +((Date.now() - t0) / 1000).toFixed(2) });

  /* CONST */
  const t1 = Date.now();
  const items = {};
  items['ktip = 0.4217111 (:2094)'] = judgeDecimal(encB(K.ktip), '0.4217111', 'rounded');
  items['2 pi ktip = 2.649689 (:7372)'] = judgeDecimal(encB(K.twoPiK), '2.649689', 'rounded');
  items['A1 = 0.483 (:2359)'] = judgeDecimal(encB(K.A1), '0.483', 'rounded');
  items['(2/3) x* ktip^{-2/3} = 0.3326 (:2410)'] = judgeDecimal(encB(K.coef), '0.3326', 'rounded');
  /* mu1: exact rational factor (1/4)(17/256)(16/27) = 17/1728, then the decimal */
  const fac = Qr.mul(Qr.mul(Qr.R(1n, 4n), Qr.R(17n, 256n)), Qr.R(16n, 27n));
  items['mu1 factor (1/4)(17/256)(16/27) = 17/1728 (exact)'] = Qr.cmp(fac, Qr.R(17n, 1728n)) === 0 ? 'CERTIFIED' : 'REFUTED';
  items['17e^4/1728 = 0.53713 (:7273)'] = judgeDecimal(encB(K.mu1), '0.53713', 'rounded');
  items['6 - 4 log 3 = 1.60555 (:7306)'] = judgeDecimal(encB(K.s6m4l3), '1.60555', 'rounded');
  items['6 - 4 log 3 <= 1.606'] = judgeIneq(encB(K.s6m4l3), 'le', '1.606');
  items['e^1.606 = 4.9828…'] = judgeDecimal(encB(K.e1606), '4.9828', 'truncated');
  items['e^1.606 < 5.0'] = judgeIneq(encB(K.e1606), 'lt', '5.0');
  items['I(0) = 3.4767… (:6514)'] = judgeDecimal(encB(K.I0), '3.4767', 'truncated');
  items['I(0) > 3.476'] = judgeIneq(encB(K.I0), 'gt', '3.476');
  items['e^3.476 >= 32 (:6521)'] = judgeIneq(encB(K.e3476), 'gt', '32');
  items['6 - 3log2 - 2log2pi = 0.24480 (:7296)'] = judgeDecimal(encB(K.r6a), '0.24480', 'rounded');
  items['I(0) - 2log2pi = -0.19900 (:7297)'] = judgeDecimal(encB(K.r6b), '-0.19900', 'rounded');
  items['sqrt2/24 = 0.058926 (:7350)'] = judgeDecimal(encB(K.s2o24), '0.058926', 'rounded');
  items['2/sinh(2(u1-0.25)) = 1.22992 (:7352)'] = judgeDecimal(encB(K.v1229), '1.22992', 'rounded');
  items['sinh^2(pi/4) = 0.7546 (:2833)'] = judgeDecimal(encB(K.sinh2p4), '0.7546', 'rounded');
  items['pi/(4 sqrt2) <= 0.56 (:6073)'] = judgeIneq(encB(K.pi4s2), 'le', '0.56');
  items['theta_602 = 71.28 (:7287)'] = judgeDecimal(encB(K.th602), '71.28', 'rounded');
  items['theta_602 <= 71.3'] = judgeIneq(encB(K.th602), 'le', '71.3');
  items['theta_10 <= 4.57 (:5987)'] = judgeIneq(encB(K.th10), 'le', '4.57');
  items['Hellerman: -1/6 + 2/pi + 2/(e^{2pi}-1) <= 0.4737 (:695)'] = judgeIneq(encB(K.hell), 'le', '0.4737');
  /* U0 and the (6-identity), doubles + Riemann (A1 G5) */
  const J1F = (S) => X.arcsin([Math.max(0, X.clampHi(X.sinh(mul(X.PI, S)), 1)[0]), X.clampHi(X.sinh(mul(X.PI, S)), 1)[1]]);
  const J2F = (S) => X.arcsinh(X.clampLo(T.sin(mul(X.PI, S)), 0));
  const twoThirdsPiXs = mul(div(mul(iv(2), X.PI), iv(3)), X.XSTAR);
  let U0enc, J1lo, J1hi, nU = 1 << 16;
  for (;;) {
    J1lo = C.riemann(J1F, 0, X.XSTAR[0], nU).lower; J1hi = C.riemann(J1F, 0, X.XSTAR[1], nU).upper;
    U0enc = add(neg(twoThirdsPiXs), mul(div(iv(4), iv(3)), [J1lo, J1hi]));
    const v = judgeDecimal(encD(U0enc), '-0.388748', 'rounded');
    if (v !== 'REFUSED (resolution)' || nU >= (1 << 23)) { items['U0 = -0.388748 (:2002)'] = v; break; }
    nU *= 2;
  }
  const J2 = C.riemann(J2F, 0, 0.5, nU);
  const idEnc = sub(add([J1lo, J1hi], [J2.lower, J2.upper]), mul(D('0.5'), X.U1));
  const constOk = Object.values(items).every(v => v === 'CERTIFIED');
  save('CONST', { verdict: constOk ? 'CERTIFIED' : 'see items', items,
    U0: { enclosure: U0enc, J1: [J1lo, J1hi], cells: nU },
    identity_6: { outcome: 'COMPUTED', 'J1 + J2 - A/2 enclosure': idEnc, contains_0: idEnc[0] <= 0 && 0 <= idEnc[1], cells: nU },
    enclosures: { ktip: showB(K.ktip), A1: showB(K.A1), coef: showB(K.coef), twoPiK: showB(K.twoPiK), mu1: showB(K.mu1), I0: showB(K.I0), hell: showB(K.hell), th602: showB(K.th602) },
    precision_bits: 128, wall_s: +((Date.now() - t1) / 1000).toFixed(2) });
  return K;
}
const neg = I.neg;

function fnRow(id, specs, extra) {
  const t0 = Date.now(); const res = {}; let all = true, anyRef = false;
  for (const s of specs) {
    const d = C.decide(s.f, s.lo, s.hi, s.B, s.side, { cells: s.cells, depth: s.depth });
    res[s.name] = { decision: d.decision, obtained: d.obtained, at: d.at, leaves: d.leaves, maxDepth: d.maxDepth, evals: d.evals, witness: d.witness, tiling: d.tiling, range: [s.lo, s.hi], bound: s.B, side: s.side, cells: s.cells, depth: s.depth, concordance: s.conc };
    if (d.decision !== 'pass') all = false; if (d.decision === 'refuted') anyRef = true;
  }
  const extraRes = extra ? extra() : {};
  const extraOk = extraRes.ok === undefined ? true : extraRes.ok;
  const verdict = all && extraOk ? 'CERTIFIED' : anyRef ? 'decider: refuted — REFUTED pending a person\'s trace' : 'REFUSED (resolution or extra)';
  save(id, Object.assign({ verdict, claims: res }, extraRes.rec ? { supporting: extraRes.rec } : {}, { wall_s: +((Date.now() - t0) / 1000).toFixed(2) }));
}

function tier1() {
  if (process.env.MB_FROM !== '9') {  /* MB_FROM=9 resumes after a crash at FN-9 (records before it are kept) */
  lvConst();
  /* FN-1 / FN-2 */
  fnRow('FN-1', [{ name: 'sup varpi_inf <= 0.5029 on (x*, 3]', f: F.varpiRegular, lo: X.XSTAR[0], hi: 3, B: E(0.5029), side: 'le', cells: 1 << 15, depth: 20, conc: 'obtained 0.502833; varpi(3) = 0.50271' }],
    () => {
      /* FN-1.T: [3, inf) by hand bound, each factor at x = 3 with a G8 monotonicity */
      const x = iv(3), PX = mul(X.PI, x), s = X.sinh(PX);
      const Fp = X.sqrt(div(sub(sqr(s), ONE), add(sqr(s), ONE)));
      const f1 = X.powPos(add(ONE, div(ONE, iv(36))), 1, 4);
      const f2 = X.coth(div(PX, iv(2)));
      const ok1 = GE(Fp[0], '0.9999'), ok2 = LE(f1[1], '1.0069'), ok3 = LE(f2[1], '1.0002');
      const prod = mul(mul(mul(D('0.5'), D('1.0069')), D('1.0002')), div(ONE, X.sqrt(D('0.9999'))));
      const ok4 = LE(prod[1], '0.5036') && LT(0.5036, '0.504');
      return { ok: ok1 && ok2 && ok3 && ok4, rec: { 'FN-1.T (x >= 3)': ok1 && ok2 && ok3 && ok4 ? 'CERTIFIED' : 'REFUSED', "F'(v0) at 3 (>= 0.9999)": Fp, '(1+1/36)^{1/4} (<= 1.0069)': f1, 'coth(3pi/2) (<= 1.0002)': f2, '1/2·1.0069·1.0002·0.9999^{-1/2} (<= 0.5036)': prod,
        monotonicity: "F' = sqrt((s^2-1)/(s^2+1)) increasing in s; v0 < x since sinh < cosh; (1+1/(4x^2))^{1/4} and coth decreasing; |T| <= 1" } };
    });
  fnRow('FN-2', [{ name: 'sup varpi_inf <= 0.41 on (x*, 1.33]', f: F.varpiRegular, lo: X.XSTAR[0], hi: I.nextUp(1.33), B: E(0.41), side: 'le', cells: 1 << 15, depth: 20, conc: 'obtained 0.39368; 0.394 at x = 1.33' }],
    () => { const v = F.varpiRegular(D('1.33')); return { rec: { 'varpi(1.33) COMPUTED': v } }; });
  /* FN-3 */
  const e16 = D('0.0625');
  fnRow('FN-3', [
    { name: 'min 1/4 e^{h-_1(u;1/4)} >= 0.536', f: (U) => mul(D('0.25'), T.exp(F.hminus(U, 1, e16))), lo: 0, hi: 1, B: E(0.536), side: 'ge', cells: 1 << 14, depth: 20, conc: 'mu1 = 0.53713 at u in {0,1}' },
    { name: 'min 1/4 e^{h-_4(u;1/4)} >= 0.699', f: (U) => mul(D('0.25'), T.exp(F.hminus(U, 4, e16))), lo: 0, hi: 1, B: E(0.699), side: 'ge', cells: 1 << 14, depth: 20, conc: 'mu4 = 0.70097 at u in {0,1}' }]);
  /* FN-6 */
  fnRow('FN-6', [
    { name: 'max[h+_1 - log 4sin^2] <= 0.2449', f: (U) => F.row6plus(U, 1), lo: 0, hi: 1, B: E(0.2449), side: 'le', cells: 1 << 14, depth: 24, conc: '0.24480 at u in {0,1}' },
    { name: 'min[h-_1(.;0) - log 4sin^2] >= -0.1991', f: (U) => F.row6minus(U, 1), lo: 0, hi: 1, B: E(-0.1991), side: 'ge', cells: 1 << 14, depth: 24, conc: '-0.19900' },
    { name: 'max[h+_4 - log 4sin^2] <= 0.0749', f: (U) => F.row6plus(U, 4), lo: 0, hi: 1, B: E(0.0749), side: 'le', cells: 1 << 14, depth: 24, conc: '0.07487' },
    { name: 'min[h-_4(.;0) - log 4sin^2] >= -0.0422', f: (U) => F.row6minus(U, 4), lo: 0, hi: 1, B: E(-0.0422), side: 'ge', cells: 1 << 14, depth: 24, conc: '-0.04216' }],
    () => {
      const a = T.exp(D('-0.1991')), b = T.exp(D('0.2449')), c = mul(T.exp(D('-0.0422')), D('0.99')), d = mul(T.exp(D('0.0749')), D('1.01'));
      const ok = GE(a[0], '0.819') && LE(b[1], '1.278') && GE(c[0], '0.949') && LE(d[1], '1.089');
      return { ok, rec: { 'bracket arithmetic (:6698)': ok ? 'CERTIFIED' : 'REFUSED', 'e^-0.1991': a, 'e^0.2449': b, 'e^-0.0422·0.99': c, 'e^0.0749·1.01': d } };
    });
  /* FN-7 */
  {
    const t0 = Date.now();
    /* exact: coefficients over {log2, log3, 1} of h+_1(1/2) = log(9/4) + 2 log(1/4) - 2(3 log(3/2) - 3) */
    const v = { l2: 0, l3: 0, c: 0 };
    v.l3 += 2; v.l2 -= 2;           /* log(9/4) */
    v.l2 -= 4;                      /* 2 log(1/4) */
    /* F(3/2) - F(-3/2) = (3/2 log(3/2) - 3/2) - (-3/2 log(3/2) + 3/2) = 3 log(3/2) - 3 */
    v.l3 -= 6; v.l2 += 6; v.c += 6; /* -2(3 log 3 - 3 log 2 - 3) */
    const exactOk = v.l2 === 0 && v.l3 === -4 && v.c === 6;
    const num = sub(iv(6), mul(iv(4), T.log(iv(3))));
    const e = T.exp(D('1.606'));
    const at = F.hplus1(D('0.5'));
    const sup = C.decide(F.hplus1, Math.pow(2, -20), 1 - Math.pow(2, -20), 1.606, 'le', { cells: 1 << 14, depth: 16 });
    const ok = exactOk && LE(num[1], '1.606') && LT(e[1], '5.0');
    save('FN-7', { verdict: ok ? 'CERTIFIED' : 'REFUSED', exact: { 'h+_1(1/2) = 6 - 4 log 3 (coefficients over log2, log3, 1)': exactOk ? 'CERTIFIED' : 'REFUTED', coefficients: v,
        pieces: '(1+u)(2-u) = 2+u-u^2 and u(1-u) have their vertex at u = 1/2; d/du of -2[F(u+1)-F(u-2)] = 2 log((2-u)/(1+u)) > 0 iff (2-u) > (1+u) iff u < 1/2 (exact)' },
      '6 - 4log3 <= 1.606': num, 'e^1.606 < 5.0': e, 'h+_1(1/2) numeric (COMPUTED)': at,
      supporting_covering: { outcome: 'COMPUTED', decision: sup.decision, obtained: sup.obtained, range: '[2^-20, 1-2^-20]' }, wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
  }
  /* FN-8 */
  fnRow('FN-8', [
    { name: "G_L' > 0 on [0, 1/4]", f: F.GLprime, lo: 0, hi: 0.25, B: 0, side: 'ge', cells: 1 << 14, depth: 20, conc: '' },
    { name: 'G_L > 0 on [1/4, 1/2]', f: F.GL, lo: 0.25, hi: 0.5, B: 0, side: 'ge', cells: 1 << 14, depth: 20, conc: '' }],
    () => {
      const i0 = F.I0; const ok = GT(i0[0], '3.476');
      const Bb = add(add(mul(iv(2), T.log(D('0.25'))), T.log(div(iv(17), iv(16)))), D('3.476'));
      const d8b = C.decide((U) => F.hminus(U, 1, D('0.0625')), 0, 1, Bb, 'ge', { cells: 1 << 14, depth: 20 });
      return { ok, rec: { 'I(0) > 3.476': ok ? 'CERTIFIED' : 'REFUSED', 'I(0)': i0, 'G_R statements': 'identical to the G_L statements under u -> 1-u (recorded, not run twice)',
        'eta reduction (:6512-6520)': 'READ', 'FN-8b (supporting): min h-_1(u;1/4) >= 2log(1/4)+log(17/16)+3.476': { decision: d8b.decision, obtained: d8b.obtained } } };
    });
  }
  /* FN-9 */
  const r13 = div(iv(13), iv(10));
  const dHi = mul(iv(I.nextUp(0.64)), X.PI)[1];
  fnRow('FN-9', [
    { name: '1.3 r (log rho)\'(x*+r) <= 0.95 on 0 < r <= 0.64 (delta = pi r, regular form)', f: (D) => mul(r13, F.row9reg(D)), lo: 0, hi: dHi, B: E(0.95), side: 'le', cells: 1 << 14, depth: 20, conc: 'obtained 0.9212; 0.65 +- 0.002 near r = 0' },
    { name: '(log rho)\'(x*+r) <= 3.10 on 0.18 <= r <= 8', f: F.dlogrho, lo: add(X.XSTAR, D('0.18'))[0], hi: add(X.XSTAR, iv(8))[1], B: E(3.10), side: 'le', cells: 1 << 14, depth: 20, conc: 'obtained 3.0656' }],
    () => {
      const xx = add(X.XSTAR, iv(8)); const S = X.sinh(mul(X.PI, xx));
      const v = div(mul(X.PI, X.sqrt(div(add(sqr(S), ONE), sub(sqr(S), ONE)))), X.arccosh(S));
      const ok = LE(v[1], '3.10');
      return { ok, rec: { 'FN-9.T (r >= 8)': ok ? 'CERTIFIED' : 'REFUSED', 'pi sqrt((S^2+1)/(S^2-1))/arccosh S at r = 8': v, monotonicity: 'sqrt((s^2+1)/(s^2-1)) decreasing in s; arccosh increasing; s = sinh(pi x) increasing' } };
    });
  /* FN-10 */
  fnRow('FN-10', [
    { name: 'e1(delta) >= 0.0589 on 0 < delta <= 2', f: F.e1reg, lo: 0, hi: 2, B: E(0.0589), side: 'ge', cells: 1 << 12, depth: 24, conc: 'e1(0+) = sqrt2/24 = 0.058926; enclosures in [0.058906, 0.104993]' },
    { name: 'e1(delta) <= 0.105 on 0 < delta <= 2', f: F.e1reg, lo: 0, hi: 2, B: E(0.105), side: 'le', cells: 1 << 12, depth: 24, conc: '' },
    { name: '(10c supporting) 2/sinh 2z <= 1.24 on [u1-0.25, 4]', f: (Z) => div(iv(2), X.sinh(mul(iv(2), Z))), lo: sub(X.U1, D('0.25'))[0], hi: 4, B: E(1.24), side: 'le', cells: 1 << 12, depth: 24, conc: '1.22992 at the left end' }],
    () => {
      let guardOk = true; const bad = [];
      for (let i = 8; i <= 71; i++) { const d = iv(i / 32); const a = F.e1reg(d), b = F.e1direct(d); if (!(a[0] <= b[1] && b[0] <= a[1])) { guardOk = false; bad.push(i / 32); } }
      const zlo = sub(X.U1, D('0.25'))[0];
      const v = div(iv(2), X.sinh(iv(2 * zlo)));       /* 2*zlo is exact (power-of-2 scaling) */
      const ok10c = LE(v[1], '1.24') && v[0] > 0;
      return { ok: guardOk && ok10c, rec: { 'guard: regular vs definition at 64 dyadic delta in [1/4, 2]': guardOk ? 'agree' : 'DISJOINT at ' + bad.join(','),
        '10b': 'READ (proof at :6113-6121 read complete)', '10c: 2/sinh(2 z_lo) <= 1.24 with 2/sinh 2z decreasing and positive (G8)': ok10c ? 'CERTIFIED' : 'REFUSED', value: v, z_lo: zlo } };
    });
  /* BD-a */
  {
    const t0 = Date.now(); const R = (s) => decR(s).r;
    const l1 = Qr.sub(Qr.mul(Qr.mul(R('0.995'), R('0.536')), R('0.988')), Qr.mul(R('0.41'), R('1.1')));
    const l2 = Qr.sub(Qr.mul(Qr.mul(R('0.995'), R('0.699')), R('0.988')), Qr.mul(R('0.504'), R('1.1')));
    const fl = Qr.add(R('0.00186'), R('0.004'));
    const e012 = T.exp(D('-0.012'));
    const pw = X.powPos(D('99.75'), 5, 3);
    const dtail = div(div(div(iv(282), D('94.47')), pw), D('2.5'));
    const rvac = add(add(D('0.1021'), dtail), D('0.01'));
    const items = {
      'criterion line 1: 0.995·0.536·0.988 − 0.41·1.1 >= 0.07': [Qr.toString(l1), Qr.cmp(l1, R('0.07')) >= 0],
      'criterion line 2: 0.995·0.699·0.988 − 0.504·1.1 >= 0.13': [Qr.toString(l2), Qr.cmp(l2, R('0.13')) >= 0],
      'far-left: 0.00186 + 0.004 <= 0.006': [Qr.toString(fl), Qr.cmp(fl, R('0.006')) <= 0],
      'e^{-0.012} >= 0.988': [e012, GE(e012[0], '0.988')],
      'delta_tail = (282/94.47)(99.75)^{-5/3}/2.5 <= 0.01': [dtail, LE(dtail[1], '0.01')],
      'R_vac = 0.1021 + delta_tail + 0.01 <= 0.1221 < 1': [rvac, LE(rvac[1], '0.1221')],
    };
    const ok = Object.values(items).every(v => v[1] === true);
    const need = div(iv(4), mul(X.PI, sub(ONE, D('0.1221'))));
    save('BD-a', { verdict: ok ? 'CERTIFIED' : 'REFUTED (a line fails)', items, 'g_vac requirement (recorded, HAND)': { '|Lobe| must exceed 4/(pi(1-R_vac)) <=': need[1] }, wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
  }
}

/* ======================= ILL ======================= */
function ill() {
  const t0 = Date.now();
  const cp = 255, target = div(iv(7), iv(4 * cp));            /* N(chi_2) = 7/(4 c') */
  const integrand = (S) => X.arccosh(X.clampLo(X.sinh(mul(X.PI, S)), 1));
  const k = div(iv(2), mul(iv(3), X.PI));
  const Nenc = (x, n) => { const lo = C.riemann(integrand, X.XSTAR[1], x, n).lower; const hi = C.riemann(integrand, X.XSTAR[0], x, n).upper; return mul(k, [Math.max(0, lo), hi]); };
  let a = 0.3, b = 0.4; const n = 1 << 14;
  for (let it = 0; it < 40; it++) { const m = (a + b) / 2; const Nm = Nenc(m, n); if (Nm[1] < target[0]) a = m; else if (Nm[0] > target[1]) b = m; else break; }
  const chi2 = [a, b];
  const tstar = div(mul(iv(cp), sqr(chi2)), iv(3));
  save('ILL', { outcome: 'COMPUTED', c: 256, chi2, tstar, printed: '10.084 (:2447)', agrees_to_3_decimals: tstar[0] >= 10.0835 && tstar[1] <= 10.0845, cells: n, wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
}

/* ======================= TIER 2 ======================= */
function tier2() {
  /* FN-4 */
  if (!process.env.MB_FROM) {  /* MB_FROM=5 resumes after a crash at FN-5 (FN-4's record is kept) */
    const specs = [];
    const lim = { 3: 0.679, 4: 0.683, 5: 0.686 };
    for (const n of [3, 4, 5]) specs.push({ name: `min 1/4 e^{H_${n}} >= ${lim[n]} on [hat_${n}, hat_${n + 1}]`, f: (Th) => F.quarterExpHn(Th, n), lo: F.hat(n)[0], hi: F.hat(n + 1)[1], B: E(lim[n]), side: 'ge', cells: 1 << 12, depth: 20, conc: { 3: '0.6978', 4: '0.7027', 5: '0.7063' }[n] });
    specs.push({ name: 'cell 2 slope form: G2 >= 0.686 on [hat_2, hat_3]', f: F.G2, lo: F.hat(2)[0], hi: F.hat(3)[1], B: E(0.686), side: 'ge', cells: 1 << 12, depth: 20, conc: 'least quotient 0.6924 at hat_3; 1.550 at the zero; 3.774 at relative position 0.350' });
    fnRow('FN-4', specs, () => {
      const h2 = F.hat(2), h3 = F.hat(3);
      const at = (rel) => F.G2(add(h2, mul(iv(rel), sub(h3, h2))));
      return { rec: { 'G2 at the zero (COMPUTED; printed 1.550)': F.G2(h2), 'G2 at relative 0.350 (printed 3.774)': at(0.35), 'G2 at hat_3 (printed 0.6924)': F.G2(h3) } };
    });
  }
  /* FN-5 */
  {
    /* symbolic check of h'(t) for h = (th - 3t) t^{-2} (th - t)^{-2}: N'D - N D' = -(9t^2 - 7 th t + 2 th^2) t (th - t) */
    const poly = (o) => new Map(Object.entries(o).map(([k, v]) => [k, BigInt(v)]));   /* key "i,j": t^i th^j */
    const pm = (p, q) => { const r = new Map(); for (const [a, x] of p) for (const [b, y] of q) { const [i1, j1] = a.split(',').map(Number), [i2, j2] = b.split(',').map(Number); const k = (i1 + i2) + ',' + (j1 + j2); r.set(k, (r.get(k) || 0n) + x * y); } return r; };
    const ps = (p, q) => { const r = new Map(p); for (const [k, v] of q) r.set(k, (r.get(k) || 0n) - v); return r; };
    const N = poly({ '0,1': 1, '1,0': -3 }), Np = poly({ '0,0': -3 });
    const thm = poly({ '0,1': 1, '1,0': -1 });                       /* th - t */
    const Dpoly = pm(pm(poly({ '2,0': 1 }), thm), thm);              /* t^2 (th-t)^2 */
    const Dp = ps(pm(poly({ '1,0': 2 }), pm(thm, thm)), pm(pm(poly({ '2,0': 2 }), thm), poly({ '0,0': 1 })));  /* 2t(th-t)^2 - 2t^2(th-t) */
    const lhs = ps(pm(Np, Dpoly), pm(N, Dp));
    const rhs = pm(pm(poly({ '2,0': -9, '1,1': 7, '0,2': -2 }), poly({ '1,0': 1 })), thm);
    const symOk = [...ps(lhs, rhs).values()].every(v => v === 0n) && (49n - 72n) < 0n;
    const h602 = F.hat(602);
    const specs = [{ name: 'e_L hat <= 0.00186 on [3, hat_602]', f: (Cc) => F.eLhat(Cc, 51, 115), lo: 3, hi: h602[1], B: E(0.00186), side: 'le', cells: 1 << 18, depth: 8, conc: 'obtained 0.0018523' }];
    fnRow('FN-5', specs, () => {
      const var1 = C.decide((Cc) => F.eLhat(Cc, 10, 23), 3, h602[1], 0.0016439 * 1.001, 'le', { cells: 1 << 14, depth: 8 });
      /* FN-5.T arithmetic at theta = hat_602 (decreasing right side) */
      const th = h602;
      const rs = div(add(add(mul(D('6.43'), X.powPos(div(ONE, th), 3, 2)), mul(D('1.71'), div(ONE, th))), mul(D('1.94'), div(ONE, sqr(th)))), iv(24));
      /* 2.3^{-1/2} with 2.3 = 23/10, exactly as a rational under the root */
      const c1b = mul(mul(div(iv(4), iv(3)), X.sqrt(div(iv(10), iv(23)))), div(ONE, sqr(D('0.37'))));
      const c2 = add(mul(div(iv(2), iv(3)), div(ONE, mul(D('0.37'), X.sqrt(D('1.68'))))), mul(mul(div(iv(4), iv(9)), div(D('0.95'), D('1.3'))), div(ONE, mul(D('0.37'), sqr(D('1.68'))))));
      const c3 = mul(div(iv(4), iv(9)), div(ONE, mul(D('1.68'), sqr(D('0.37')))));
      const okT = LT(rs[1], '0.00147') && LE(c1b[1], '6.43') && LE(c2[1], '1.71') && LE(c3[1], '1.94');
      return { ok: symOk && okT, rec: { "h'(t) symbolic + discriminant": symOk ? 'CERTIFIED' : 'REFUTED',
        'FN-5.T arithmetic: explicit part at hat_602 < 0.00147': rs, 'constants 6.43 >= (4/3)2.3^{-1/2}0.37^{-2}': c1b, '1.71 >= ...': c2, '1.94 >= ...': c3, 'FN-5.T': okT ? 'CERTIFIED (arithmetic); derivation READ' : 'REFUSED',
        'variant factor 1 (COMPUTED): sup <= 0.0016439*1.001': { decision: var1.decision, obtained: var1.obtained, at: var1.at } } };
    });
  }
  /* FN-11 */
  {
    const t0 = Date.now();
    const h2 = F.hat(2);
    /* lobe: lower Riemann on [0, hat2.lo] (S_L >= 0, so the true integral over [0, hat2] is at least this) */
    const lob = riemannUntil(F.SL, 0, h2[0], 1 << 18, 1 << 26, (r) => GT(r.lower, '94.47'));
    const M = 40, KEXP = 3001;
    /* band cell n: [hat_n.lo, hat_{n+1}.hi] (a superset; S_B >= 0, so upper bounds stay upper bounds) */
    const cellF = (n) => {
      const lo = F.hat(n)[0], hi = F.hat(n + 1)[1];
      const far = F.logFar([lo, hi], n, M, KEXP);
      const f = (Th) => mul(I.abs(sub(Th, F.hat(2))), T.exp(add(add(F.logSBnear(Th, n, M), far.s), iv(0, far.Un[1]))));
      return { lo, hi, f, Un: far.Un };
    };
    const cells = {};
    for (let n = 2; n <= 100; n++) { const c = cellF(n); const r = C.riemann(c.f, c.lo, c.hi, 1 << 12); cells[n] = { c, r, ns: 1 << 12 }; }
    const sumUp = (N1) => { let s = 0; for (let n = 2; n <= N1; n++) s = I.nextUp(s + cells[n].r.upper); return s; };
    const ratio = (N1) => div(iv(sumUp(N1)), iv(lob.lower))[1];
    /* adaptive: double the sub-cells of the band cell with the largest (upper - lower) gap, up to 2^22 per cell */
    let rounds = 0;
    while ((!LT(ratio(100), '0.1021') || !LT(ratio(30), '0.1020')) && rounds < 400) {
      let best = null, gap = -1;
      for (let n = 2; n <= 100; n++) { const g = cells[n].r.upper - cells[n].r.lower; if (cells[n].ns < (1 << 22) && g > gap) { gap = g; best = n; } }
      if (best === null) break;
      const e = cells[best]; e.ns *= 2; e.r = C.riemann(e.c.f, e.c.lo, e.c.hi, e.ns); rounds++;
    }
    let UnMax = 0, UnAt = 0; for (let n = 2; n <= 100; n++) if (cells[n].c.Un[1] > UnMax) { UnMax = cells[n].c.Un[1]; UnAt = n; }
    const okFIL = GT(lob.lower, '94.47'), ok100 = LT(ratio(100), '0.1021'), ok30 = LT(ratio(30), '0.1020');
    /* concordance with the printed enclosures: our lower F_IL <= 94.4737 and our upper ratios >= the printed lower ends */
    const conc = { 'lower F_IL <= 94.4737': LE(lob.lower, '94.4737'), 'upper R(30) >= 0.101916': GE(ratio(30), '0.101916'), 'upper R(100) >= 0.102004': GE(ratio(100), '0.102004') };
    save('FN-11', { verdict: okFIL && ok100 && ok30 && Object.values(conc).every(Boolean) ? 'CERTIFIED' : 'see claims',
      claims: { 'F_IL >= 94.47': { lower: lob.lower, cells: lob.cells, decision: okFIL ? 'pass' : 'unresolved' },
        'R(100) <= 0.1021': { upper: ratio(100), decision: ok100 ? 'pass' : 'unresolved' },
        'R(30) <= 0.1020': { upper: ratio(30), decision: ok30 ? 'pass' : 'unresolved' } },
      concordance: conc, printed: 'F_IL in [94.4736, 94.4737]; R(30) in [0.101916, 0.101919]; R(100) in [0.102004, 0.102007]',
      band: Object.fromEntries(Object.entries(cells).map(([n, e]) => [n, { upper: e.r.upper, lower: e.r.lower, subcells: e.ns }])),
      'U_n max (concordance 1.4961e-5 at n = 100)': { max: UnMax, at: UnAt }, 'U_n derivation (:7087-7094)': 'READ',
      method: { M, explicit_factors: KEXP, refinement_rounds: rounds }, 'FN-11.T (cells beyond 100, C_tail)': 'HAND (arithmetic in BD-a)',
      wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
  }
}


/* ======================= BD-b, BD-c ======================= */
function bd() {
  const t0 = Date.now();
  const rd = (id) => JSON.parse(fs.readFileSync(path.join(REC, id + '.json'), 'utf8')).verdict;
  /* BD-b: the use map (PREREG BD): the constants BD-a and the criterion consume, each from a CERTIFIED FN row */
  const use = {
    'criterion line 2 uses 0.504 (FN-1.T) and rows 1, 2 (FN-1, FN-2)': ['FN-1', 'FN-2'],
    'both criterion lines use mu_1 >= 0.536, mu_4 >= 0.699 (row 3)': ['FN-3'],
    'e^{-2 C_L} >= 0.988 uses e_L hat <= 0.00186 (row 5)': ['FN-5'],
    'R_vac uses R(100) <= 0.1021 and F_IL >= 94.47 (row 11)': ['FN-11'],
    'the arithmetic itself': ['BD-a'] };
  const bdb = Object.fromEntries(Object.entries(use).map(([k, ids]) => [k, Object.fromEntries(ids.map(i => [i, rd(i)]))]));
  const bdbOk = Object.values(bdb).every(o => Object.values(o).every(v => v === 'CERTIFIED'));
  /* BD-c: every \cert mark in main.tex mapped to a Table 4 row (the map is by reading the line; recorded) */
  const tex = fs.readFileSync(path.join(ROOT, 'corpus/modular-bootstrap/sources/hexagon-2611.00174v1-main.tex'), 'utf8').split('\n');
  const marks = []; tex.forEach((l, i) => { if (/\\cert(?![a-zA-Z])/.test(l) && !/newcommand/.test(l)) marks.push(i + 1); });
  const map = { 501: 'definition (legend)', 2230: 'definition (prose)', 2478: 'definition (prose)', 2646: 'row 6', 2649: 'row 6', 2689: 'row 7',
    2790: 'row 1', 2791: 'row 2', 2823: 'row 3', 2900: 'row 8', 2914: 'row 4', 2919: 'row 4', 2972: 'row 11', 6050: 'row 9', 6060: 'row 10(a)',
    6100: 'row 10(c)', 6274: 'row 5', 6474: 'row 7', 6509: 'row 8', 6694: 'row 6', 6695: 'row 6', 6743: 'row 3', 6796: 'row 4', 6801: 'row 4',
    7077: 'row 11', 7212: 'definition (App G.1)', 7377: 'definition (closed-list claim)', 7779: 'definition (notation index)' };
  const orphans = marks.filter(l => !(l in map));
  save('BD-bc', { verdict: bdbOk && orphans.length === 0 ? 'CERTIFIED' : 'see items', 'BD-b': bdb,
    'BD-c': { marks: marks.map(l => ({ line: l, maps_to: map[l] || 'NO ROW' })), orphans, outcome: orphans.length ? 'COMPUTED list of marks with no row' : 'every mark maps to a Table 4 row or is a definition' },
    wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
}


/* ======================= G7 concordance with Table 4's printed "bound obtained" (COMPUTED) ======================= */
/* A printed upper bound U of a sup must satisfy U >= sup >= (max of our point-lower-ends); a printed lower bound L of an
   inf must satisfy L <= inf <= (min of our point-upper-ends). A violation is a disjoint pair (G7). */
function conc() {
  const t0 = Date.now(); const out = {};
  const grid = (lo, hi, n) => { const xs = []; for (let i = 0; i <= n; i++) xs.push(lo + (hi - lo) * i / n); return xs; };
  const supLow = (f, lo, hi) => { let m = -Infinity, at = null; for (const x of grid(lo, hi, 4096)) { const v = f(iv(x))[0]; if (v > m) { m = v; at = x; } } return { lower_of_sup: m, at }; };
  const infUp = (f, lo, hi) => { let m = Infinity, at = null; for (const x of grid(lo, hi, 4096)) { const v = f(iv(x))[1]; if (v < m) { m = v; at = x; } } return { upper_of_inf: m, at }; };
  const chkSup = (name, printed, f, lo, hi) => { const r = supLow(f, lo, hi); out[name] = Object.assign(r, { printed_upper: printed, concordant: GE(r.lower_of_sup, '0') ? !GT(r.lower_of_sup, printed) : true }); };
  const chkInf = (name, printed, f, lo, hi) => { const r = infUp(f, lo, hi); out[name] = Object.assign(r, { printed_lower: printed, concordant: !LT(r.upper_of_inf, printed) }); };
  /* printed VALUES (not bounds): the extremum's value printed rounded; judged with the printed-decimal rule at the
     grid point where our enclosures put the extremum (Table 4 rows 3 and 6 say the extrema sit at u in {0, 1}) */
  const chkVal = (name, printed, f, lo, hi, kind) => { const r = kind === 'max' ? supLow(f, lo, hi) : infUp(f, lo, hi); const E0 = f(iv(r.at));
    out[name] = { at: r.at, enclosure_at: E0, printed_value: printed, rounded_rule: judgeDecimal(encD(E0), printed, 'rounded'), concordant: judgeDecimal(encD(E0), printed, 'rounded') === 'CERTIFIED' }; };
  const xs0 = I.nextUp(X.XSTAR[1]);
  chkSup('row 1: varpi on (x*,3], printed 0.502833', '0.502833', F.varpiRegular, xs0, 3);
  chkSup('row 2: varpi on (x*,1.33], printed 0.39368', '0.39368', F.varpiRegular, xs0, 1.33);
  const e16 = iv(0.0625);
  chkVal('row 3: mu_1 value 0.53713', '0.53713', (U) => mul(iv(0.25), T.exp(F.hminus(U, 1, e16))), 0, 1, 'min');
  chkVal('row 3: mu_4 value 0.70097', '0.70097', (U) => mul(iv(0.25), T.exp(F.hminus(U, 4, e16))), 0, 1, 'min');
  for (const [n, pr] of [[3, '0.6978'], [4, '0.7027'], [5, '0.7063']]) chkInf(`row 4: mu^I_${n}, printed ${pr}`, pr, (Th) => F.quarterExpHn(Th, n), F.hat(n)[1], F.hat(n + 1)[0]);
  chkInf('row 4: cell-2 quotient, printed least 0.6924', '0.6924', F.G2, F.hat(2)[1], F.hat(3)[0]);
  const h602 = F.hat(602);
  chkSup('row 5: e_L hat, printed 0.0018523', '0.0018523', (Cc) => { const r = F.eLhat([Cc[0], Cc[1]], 51, 115); return r; }, 3, h602[0]);
  chkVal('row 6: h+_1 - log4sin^2 value 0.24480', '0.24480', (U) => F.row6plus(U, 1), 0, 1, 'max');
  chkVal('row 6: h-_1 - log4sin^2 value -0.19900', '-0.19900', (U) => F.row6minus(U, 1), 0, 1, 'min');
  chkVal('row 6: h+_4 - log4sin^2 value 0.07487', '0.07487', (U) => F.row6plus(U, 4), 0, 1, 'max');
  chkVal('row 6: h-_4 - log4sin^2 value -0.04216', '-0.04216', (U) => F.row6minus(U, 4), 0, 1, 'min');
  const r13 = div(iv(13), iv(10));
  chkSup('row 9a: 1.3 r (log rho)\', printed 0.9212', '0.9212', (Dd) => mul(r13, F.row9reg(Dd)), 0, mul(D('0.64'), X.PI)[0]);
  chkSup('row 9b: (log rho)\' on [0.18, 8], printed 3.0656', '3.0656', F.dlogrho, add(X.XSTAR, D('0.18'))[1], add(X.XSTAR, iv(8))[0]);
  chkInf('row 10a: e1 lower, printed 0.058906', '0.058906', F.e1reg, 0, 2);
  chkSup('row 10a: e1 upper, printed 0.104993', '0.104993', F.e1reg, 0, 2);
  const ok = Object.values(out).every(v => v.concordant);
  save('CONC', { outcome: ok ? 'COMPUTED: every printed bound is concordant with our point enclosures' : 'COMPUTED: a DISJOINT pair — trace (G7)', checks: out, wall_s: +((Date.now() - t0) / 1000).toFixed(2) });
}

const cmd = process.argv[2];
if (cmd === 'controls') controls();
else if (cmd === 'tier1') tier1();
else if (cmd === 'ill') ill();
else if (cmd === 'tier2') tier2();
else if (cmd === 'bd') bd();
else if (cmd === 'conc') conc();
else console.log('usage: run.js controls|tier1|ill|tier2');
