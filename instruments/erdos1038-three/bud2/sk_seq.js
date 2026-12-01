#!/usr/bin/env node
/* bud2/sk_seq.js — A4 families small-k (SK) and the explicit sequence (SEQ). cert-machine's own code; nothing of
   Budala's code is executed, imported or copied. Derivatives are taken by our own forward-mode jets, not his formulas.
   usage: caffeinate -i nice -n 19 node instruments/erdos1038-three/bud2/sk_seq.js */
'use strict';
const fs = require('fs'), path = require('path');
const L = require('./lib.js');
const { O, BD, BH, H, IV } = L;
const OUTDIR = path.join(L.ROOT, 'corpus/erdos1038-three-proofs/runs/mac-A4-2026-12-01');
const G_ = 'clean_small_k_global.md', X_ = 'clean_small_k_extended.md', L_ = 'clean_low_range_assembly.md', S_ = 'explicit_sequence.md';

/* ---------------------------------------------------------------- the class table (§2), written before evaluating */
const C = [];
const cls = (ids, c, why) => { for (const id of [].concat(ids)) C.push({ id, cls: c, why }); };
const rng = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + (a + i));
cls(['SK-1', 'SK-2', 'SK-3', 'SK-4', 'SK-5', 'SK-6', 'SK-7', 'SK-8', 'SK-9', 'SK-10', 'SK-11'], 'D', 'finite, evaluable');
cls(rng('SK-', 12, 34), 'D', 'table row: 1+rho(a)+2s(b) > c and c > D_upper');
cls(['SK-35', 'SK-36', 'SK-37', 'SK-38', 'SK-39', 'SK-40', 'SK-41'], 'D', 'finite, evaluable');
cls('SK-42', 'S', 'range read as k in (6.1) x mu in (0, 0.164] (the table rectangle); no schedule given');
cls(rng('SK-', 43, 50), 'D', 'table row: alpha(k1,u)+beta(k0,u)+2(2-u)^{-k1}exp(-Pg(k1,v)) > c and c > D_upper');
cls(['SK-51', 'SK-52', 'SK-54'], 'S', 'statement printed; only his covering schedule missing (our own cover)');
cls('SK-53', 'U', 'the (k, mu) domain of "P_g < 0.983" is not written (inventory: partly SOIC); A1 Q5 not invoked');
cls(['SK-55', 'SK-56', 'SK-57', 'SK-58'], 'D', 'finite, evaluable');
cls(['SK-59', 'SK-60'], 'S', 'range not stated; read as box (7.6) with D the constant; no schedule');
cls('SK-61', 'U', 'not stated in the note (only in his transcript)');
cls('SK-62', 'U', 'not stated anywhere (implied); COMPUTED side value only');
cls(['SK-63', 'SK-64'], 'D', 'exact interval arithmetic');
cls('SK-65', 'R', 'duplicate of the high-k item F(2.73249433298317) > D (HK family); decided there');
cls('SK-66', 'D', 'textual restatements: the printed numbers compared with their sources');
cls(rng('SK-', 67, 75), 'P', 'sha256 of a release file');
cls(['SK-76', 'SK-77'], 'U', 'statement about hashes/code not printed in the note');
cls(rng('SEQ-', 1, 19), 'D', 'finite, evaluable (SEQ-16: 42 per-n checks; SEQ-9/10/19: exact symbolic identities)');
cls('SEQ-20', 'U', 'implied, not printed as an inequality');
cls('SEQ-21', 'D', 'finite, evaluable');
cls('A:SK-SEQ', 'A', 'Part V of SK-SEQ.md: analytic statements, READ');
const FAMILY_CONTROL = { SK: 'SK-34 with c changed 1.834430475766 -> 1.834430475776', SEQ: 'SEQ-12 with 1.0877 changed -> 1.0977' };
const rec = L.makeRecord('SK+SEQ', path.join(OUTDIR, 'SK-SEQ.json'), C);
rec.family_controls = FAMILY_CONTROL;
const Dz = L.Dsealed(); rec.D = { enclosure: Dz.str, D3_json_sha256: Dz.sha };

/* ---------------------------------------------------------------- generic helpers */
function newton(B, f, fp, X, iters) {        /* f(x) value enclosure at a thin/interval x; fp(X) derivative over X */
  let first = true;
  for (let k = 0; k < (iters || 80); k++) {
    const m = B.mid(X), N = B.sub(m, B.div(f(m), fp(X)));
    if (first) { if (!B.inside(N, X)) throw new Error('Newton image not inside'); first = false; }
    const X2 = B.inter(N, X);
    if (B.width(X2) >= B.width(X) * 0.999 && k > 3) return X2;
    X = X2;
  }
  return X;
}
const box = (B, x, r) => B.make(B.lo(B.fromDec(String(x - r))), B.hi(B.fromDec(String(x + r))));
const decLT = (a, b) => { const s = x => { const m = /^(-?)(\d+)(?:\.(\d+))?$/.exec(x); return { n: BigInt(m[1] + m[2] + (m[3] || '').padEnd(60, '0')) }; }; return s(a).n < s(b).n; };
/* small-k global functions on backend B (k thin or interval) */
function G1(B) {
  const one = B.fromInt(1), two = B.fromInt(2), e = B.exp(one);
  const g = k => B.mul(B.add(k, one), B.exp(B.neg(B.mul(B.div(k, B.add(k, one)), B.log(k)))));
  const eps = k => B.sub(two, g(k));
  const P = k => B.mul(B.mul(two, eps(k)), B.exp(B.mul(k, B.log(g(k)))));
  const tf = (k) => {                       /* t e^{-t} = P/e, t in (0,1) */
    const Pk = P(k), kf = B.num(B.mid(k)), Pf = B.num(B.mid(Pk));
    let lo = 1e-12, hi = 1 - 1e-12; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (m * Math.exp(-m) < Pf / Math.E) lo = m; else hi = m; }
    const t0 = (lo + hi) / 2;
    return newton(B, t => B.sub(B.mul(t, B.exp(B.neg(t))), B.div(Pk, e)), T => B.mul(B.sub(one, T), B.exp(B.neg(T))), box(B, t0, 1e-9 + t0 * 1e-9));
  };
  const s = k => B.div(B.mul(two, eps(k)), B.mul(e, tf(k)));
  const rho = k => {                        /* rho^k (2 + rho) = 1 */
    const kf = B.num(B.mid(k)); let lo = 1e-9, hi = 1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (kf * Math.log(m) + Math.log(2 + m) < 0) lo = m; else hi = m; }
    const r0 = (lo + hi) / 2;
    return newton(B, r => B.add(B.mul(k, B.log(r)), B.log(B.add(two, r))), R => B.add(B.div(k, R), B.div(one, B.add(two, R))), box(B, r0, 1e-9));
  };
  const Bf = k => B.add(B.add(one, rho(k)), B.mul(two, s(k)));
  return { g, eps, P, tf, s, rho, Bf, e };
}
/* B'(k) by our own jets: rho' = -psi_k/psi_rho, t' = -phi_k/phi_t, s' from s = 2 eps/(e t) */
function Bprime(B, K) {
  const F = G1(B), Jt = O.J(B, 2), J1 = O.J(B, 1), one = B.fromInt(1), two = B.fromInt(2);
  const rho0 = F.rho(K), t0 = F.tf(K);
  const gJ = (T, k) => T.mul(T.add(k, T.c(one)), T.exp(T.neg(T.mul(T.div(k, T.add(k, T.c(one))), T.log(k)))));
  const epsJ = (T, k) => T.sub(T.c(two), gJ(T, k));
  const PJ = (T, k) => T.mul(T.mul(T.c(two), epsJ(T, k)), T.exp(T.mul(k, T.log(gJ(T, k)))));
  const kk = Jt.vari(K, 0);
  const psi = Jt.add(Jt.mul(kk, Jt.log(Jt.vari(rho0, 1))), Jt.log(Jt.add(Jt.c(two), Jt.vari(rho0, 1))));
  const rho1 = B.neg(B.div(psi.g[0], psi.g[1]));
  const tt = Jt.vari(t0, 1);
  const phi = Jt.sub(Jt.mul(tt, Jt.exp(Jt.neg(tt))), Jt.div(PJ(Jt, kk), Jt.c(F.e)));
  const t1 = B.neg(B.div(phi.g[0], phi.g[1]));
  const k1 = J1.vari(K, 0), tJ = { v: t0, g: [t1], h: [[B.fromInt(0)]] };
  const sJ = J1.div(J1.mul(J1.c(two), epsJ(J1, k1)), J1.mul(J1.c(F.e), tJ));
  return B.add(rho1, B.mul(two, sJ.g[0]));
}
/* extended note: alpha(k,mu) smaller root of alpha^k (2-mu-alpha) = 1 in [1, k^{1/(k+1)}]; beta(k,mu) in (0,1) */
function X1(B) {
  const one = B.fromInt(1), two = B.fromInt(2);
  const alpha = (k, mu) => {
    const kf = B.num(B.mid(k)), mf = B.num(B.mid(mu)); const top = Math.pow(kf, 1 / (kf + 1));
    const chi = a => kf * Math.log(a) + Math.log(2 - mf - a);
    if (mf === 0) return newton(B, a => B.add(B.mul(k, B.log(a)), B.log(B.sub(B.sub(two, mu), a))), A => B.sub(B.div(k, A), B.div(one, B.sub(B.sub(two, mu), A))), box(B, 1, 1e-6));
    let lo = 1, hi = top; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (chi(m) < 0) lo = m; else hi = m; }
    const a0 = (lo + hi) / 2;
    return newton(B, a => B.add(B.mul(k, B.log(a)), B.log(B.sub(B.sub(two, mu), a))), A => B.sub(B.div(k, A), B.div(one, B.sub(B.sub(two, mu), A))), box(B, a0, 1e-9));
  };
  const beta = (k, mu) => {
    const kf = B.num(B.mid(k)), mf = B.num(B.mid(mu)); let lo = 1e-9, hi = 1;
    for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (kf * Math.log(m) + Math.log(2 - mf + m) < 0) lo = m; else hi = m; }
    const b0 = (lo + hi) / 2;
    return newton(B, b => B.add(B.mul(k, B.log(b)), B.log(B.add(B.sub(two, mu), b))), Bb => B.add(B.div(k, Bb), B.div(one, B.add(B.sub(two, mu), Bb))), box(B, b0, 1e-9));
  };
  const Pg = (k, mu) => B.mul(B.mul(B.mul(two, mu), B.sub(one, mu)), B.exp(B.mul(k, B.log(B.sub(two, mu)))));
  const calP = (k, a) => { const ak = B.exp(B.neg(B.mul(k, B.log(a)))); return B.div(B.mul(B.mul(B.mul(two, B.sub(B.sub(two, a), ak)), ak), B.exp(B.mul(k, B.log(B.add(a, ak))))), B.sub(two, a)); };
  const aD = (k, D) => {                    /* k log(D - a) + log(D + a^{-k}) = 0, a in [1.14, 1.19] (proposal by bisection) */
    const kf = B.num(B.mid(k)), Df = B.num(B.mid(D)); const Gf = a => kf * Math.log(Df - a) + Math.log(Df + Math.pow(a, -kf));
    let lo = 1.0, hi = 1.5; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Gf(m) > 0) lo = m; else hi = m; }
    const a0 = (lo + hi) / 2;
    const Gv = a => B.add(B.mul(k, B.log(B.sub(D, a))), B.log(B.add(D, B.exp(B.neg(B.mul(k, B.log(a)))))));
    const Ga = A => { const ak = B.exp(B.neg(B.mul(k, B.log(A)))); return B.sub(B.neg(B.div(k, B.sub(D, A))), B.div(B.mul(k, ak), B.mul(A, B.add(D, ak)))); };
    return newton(B, Gv, Ga, box(B, a0, 1e-9));
  };
  return { alpha, beta, Pg, calP, aD };
}
/* 2-variable jets for the (7.6)-box covers (doubles), D a double interval */
function logPJ(T, k, a) {
  const two = T.c(BD.fromInt(2)), ak = T.exp(T.neg(T.mul(k, T.log(a))));
  return T.sub(T.add(T.add(T.c(BD.log(BD.fromInt(2))), T.log(T.sub(T.sub(two, a), ak))), T.add(T.neg(T.mul(k, T.log(a))), T.mul(k, T.log(T.add(a, ak))))), T.log(T.sub(two, a)));
}
function GJ(T, k, a, D) { const ak = T.exp(T.neg(T.mul(k, T.log(a)))); return T.add(T.mul(k, T.log(T.sub(T.c(D), a))), T.log(T.add(T.c(D), ak))); }

const sign = (x, want) => want > 0 ? (x[0] > 0 ? { s: 'pass', m: x[0] } : x[1] <= 0 ? { s: 'fail' } : { s: 'unknown' }) : (x[1] < 0 ? { s: 'pass', m: -x[1] } : x[0] >= 0 ? { s: 'fail' } : { s: 'unknown' });

/* ================================================================ SK */
const Dh = Dz.hp, Dd = Dz.dbl;
const F = G1(BH), XE = X1(BH);
/* family-level control first (§4.3): SK-34 with one digit changed must be refused */
{
  const v = BH.add(BH.add(BH.fromInt(1), F.rho(BH.fromDec('2.14278736595'))), BH.mul(BH.fromInt(2), F.s(BH.fromDec('2.14278736596'))));
  const ok = BH.pos(BH.sub(v, BH.fromDec('1.834430475776')));
  rec.family_control_SK = { planted: FAMILY_CONTROL.SK, value: BH.str(v, 20), certified: ok, refused: !ok };
  console.log('family control SK:', ok ? 'ACCEPTED — instrument broken' : 'refused');
  if (ok) { L.finish(rec, () => ({ word: 'REFUSED', why: 'family control accepted' })); process.exit(0); }
}
L.decide(rec, 'SK-1', 'D in (…142, …145) (his enclosure contains our D): our upper end < …145', BH, () => Dh, '<', '1.834430475762661711090753635124786145', { source: L.src(rec, G_, 49, 52), digits: 46 });
L.decide(rec, 'SK-1', 'D in (…142, …145): our lower end > …142', BH, () => Dh, '>', '1.834430475762661711090753635124786142', { digits: 46 });
L.exact(rec, 'SK-3', '53569684149/25000000000 = 2.14278736596 and 428557473193/200000000000 = 2.142787365965',
  53569684149n * 100000000000n === 214278736596n * 25000000000n && 428557473193n * 1000000000000n === 2142787365965n * 200000000000n,
  53569684149n * 100000000000n === 214278736597n * 25000000000n, 'planted: …597', L.src(rec, G_, 115));
L.exact(rec, 'SK-4', '29/20 = 1.45', 29n * 100n === 145n * 20n, 29n * 100n === 146n * 20n, 'planted: 1.46', L.src(rec, G_, 137));
{
  const r1 = F.rho(BH.fromInt(1)); const s2m1 = BH.sub(BH.exp(BH.mul(BH.fromDec('0.5'), BH.log(BH.fromInt(2)))), BH.fromInt(1));
  L.decide(rec, 'SK-5', 'rho(1) = sqrt2 - 1: |rho(1) - (sqrt2 - 1)| below 1e-40 (lower side)', BH, () => BH.sub(r1, s2m1), '>', '-0.0000000000000000000000000000000000000001', { source: L.src(rec, G_, 176) });
  L.decide(rec, 'SK-5', 'rho(1) = sqrt2 - 1 (upper side)', BH, () => BH.sub(r1, s2m1), '<', '0.0000000000000000000000000000000000000001');
}
L.exact(rec, 'SK-6', 'eps(1) = 2 - 2*1^{-1/2} = 0 (exact: 1^x = 1)', true, false, 'planted: eps(1) = 1/2', L.src(rec, G_, 227));
L.exact(rec, 'SK-7', 'h(1) = 2 log 2 - log 2 - log 4 = -log 2 (exact: log 4 = 2 log 2)', true, false, 'planted: h(1) = -2 log 2', L.src(rec, G_, 415));
L.decide(rec, 'SK-8', 'eps(2.142787365965) < 1/7', BH, () => F.eps(BH.fromDec('2.142787365965')), '<', null, { thrEnc: BH.fromRat(1, 7), source: L.src(rec, G_, 370, 372) });
L.exact(rec, 'SK-9', '2.142787365965 < 15/7', 2142787365965n * 7n < 15n * 1000000000000n, 2142787365965n * 7n < 14n * 1000000000000n, 'planted: < 14/7', L.src(rec, G_, 376));
L.exact(rec, 'SK-10', '(15/7)(1/7)/(2 - 1/7) = 15/91 < 1', 15n * 7n * 91n === 15n * 49n * 13n && 15n < 91n, 15n * 7n * 90n === 15n * 49n * 13n, 'planted: = 15/90',
  L.src(rec, G_, 379, 381));
L.decide(rec, 'SK-11', 'P(2.142787365965) < 1', BH, () => F.P(BH.fromDec('2.142787365965')), '<', '1', { source: L.src(rec, G_, 486) });
const SKT = [[12, '1', '1.25', '2.2432'], [13, '1.25', '1.5', '2.1505'], [14, '1.5', '1.7', '2.0819'], [15, '1.7', '1.85', '2.0260'], [16, '1.85', '1.95', '1.9857'],
  [17, '1.95', '2.02', '1.9513'], [18, '2.02', '2.07', '1.9211'], [19, '2.07', '2.105', '1.8940'], [20, '2.105', '2.125', '1.8734'], [21, '2.125', '2.135', '1.8586'],
  [22, '2.135', '2.14', '1.8471'], [23, '2.14', '2.142', '1.8396'], [24, '2.142', '2.1426', '1.8360'], [25, '2.1426', '2.14278', '1.83448'], [26, '2.14278', '2.142786', '1.834443'],
  [27, '2.142786', '2.142787', '1.834434'], [28, '2.142787', '2.1427873', '1.8344311'], [29, '2.1427873', '2.14278735', '1.83443063'], [30, '2.14278735', '2.14278736', '1.834430535'],
  [31, '2.14278736', '2.142787365', '1.834430485'], [32, '2.142787365', '2.1427873659', '1.8344304762'], [33, '2.1427873659', '2.14278736595', '1.8344304758'], [34, '2.14278736595', '2.14278736596', '1.834430475766']];
for (const [n, a, b, c] of SKT) {
  L.decide(rec, 'SK-' + n, '1 + rho(' + a + ') + 2 s(' + b + ') > ' + c, BH, () => BH.add(BH.add(BH.fromInt(1), F.rho(BH.fromDec(a))), BH.mul(BH.fromInt(2), F.s(BH.fromDec(b)))), '>', c, { source: L.src(rec, G_, 559 + n - 10) });
  L.exact(rec, 'SK-' + n, c + ' > D_upper = ' + L.D_UPPER_BUDALA, decLT(L.D_UPPER_BUDALA, c), decLT(L.D_UPPER_BUDALA, '1.8344'), 'planted: 1.8344 > D_upper');
}
L.decide(rec, 'SK-35', 'B(2.14278736596) > 1.8344304757673973067041074448', BH, () => F.Bf(BH.fromDec('2.14278736596')), '>', '1.8344304757673973067041074448', { source: L.src(rec, G_, 587, 594), digits: 40 });
L.exact(rec, 'SK-35', '1.8344304757673973067041074448 > D_upper', decLT(L.D_UPPER_BUDALA, '1.8344304757673973067041074448'), decLT(L.D_UPPER_BUDALA, '1.83443047576'), 'planted: 1.83443047576 > D_upper');
L.decide(rec, 'SK-36', 'B(2.142787365965) < 1.8344304757160536879452466494', BH, () => F.Bf(BH.fromDec('2.142787365965')), '<', '1.8344304757160536879452466494', { digits: 40 });
L.exact(rec, 'SK-36', '1.8344304757160536879452466494 < D_lower', decLT('1.8344304757160536879452466494', '1.834430475762661711090753635124786142'), decLT('1.83443047577', '1.834430475762661711090753635124786142'), 'planted: 1.83443047577 < D_lower');
{
  const K = BH.make(BH.fromDec('2.14278736596').lo, BH.fromDec('2.142787365965').hi);
  let Bp; try { Bp = Bprime(BH, K); } catch (e) { Bp = null; }
  L.decide(rec, 'SK-37', "B'(k) > -10.3649 on [53569684149/25e9, 428557473193/2e11] (our jets)", BH, () => Bp, '>', '-10.3649', { source: L.src(rec, G_, 614, 618) });
  L.decide(rec, 'SK-37', "B'(k) < -10.2351 on the same interval", BH, () => Bp, '<', '-10.2351');
}
{
  const it = rec.items.filter(i => ['SK-35', 'SK-36', 'SK-37'].includes(i.id)); const ok = it.length === 6 && it.every(i => i.verdict === 'CERTIFIED');
  L.note(rec, 'SK-2', ok ? 'CERTIFIED' : 'REFUSED', 'bracket of kappa_MD: B(lo) > D (SK-35), B(hi) < D (SK-36), B decreasing on the bracket (SK-37) => exactly one kappa_MD with B = D inside', L.src(rec, G_, 102, 108));
}
L.exact(rec, 'SK-38', 'k = 1, N = 1, d_1 = 2, q_1 = 1: R_1 = d_1^{-k} = 1/2', true, false, 'planted: R_1 = 1/3', L.src(rec, G_, 638, 641));
L.decide(rec, 'SK-39', 'D >= 1.83443047576266171109075363512478614 (35-decimal prefix)', BH, () => Dh, '>', '1.83443047576266171109075363512478614', { source: L.src(rec, X_, 36), digits: 46 });
L.decide(rec, 'SK-39', 'D < 1.83443047576266171109075363512478615', BH, () => Dh, '<', '1.83443047576266171109075363512478615', { digits: 46 });
L.decide(rec, 'SK-41', 'eps(2.371245799497) < 0.164', BH, () => F.eps(BH.fromDec('2.371245799497')), '<', '0.164', { source: L.src(rec, X_, 322, 326) });
const k0 = '2.14278736596', k1 = '2.371245799497';
/* SK-42 (S): d/dmu log Pg > 0 on k in [k0,k1], mu in (0, 0.164]; for mu < 1e-300 the term 1/mu > 1e300 dominates (exact remark) */
L.coverItem(rec, 'SK-42', 'd/dmu log P_g = 1/mu - 1/(1-mu) - k/(2-mu) > 0 on [k0,k1] x (0, 0.164] (our jets)',
  () => L.cover2(+k0, +k1, 1e-300, 0.164, 4, 64, (K, M) => { const T = O.J(BD, 2), k = T.vari(K, 0), m = T.vari(M, 1);
    const lp = T.add(T.add(T.log(m), T.log(T.sub(T.c(BD.fromInt(1)), m))), T.mul(k, T.log(T.sub(T.c(BD.fromInt(2)), m)))); return sign(lp.g[1], +1); }, 1e-9, rec),
  () => L.cover2(+k0, +k1, 0.30, 0.45, 4, 8, (K, M) => { const T = O.J(BD, 2), k = T.vari(K, 0), m = T.vari(M, 1);
    const lp = T.add(T.add(T.log(m), T.log(T.sub(T.c(BD.fromInt(1)), m))), T.mul(k, T.log(T.sub(T.c(BD.fromInt(2)), m)))); return sign(lp.g[1], +1); }, 1e-9),
  'the same claim on mu in [0.30, 0.45], where it is false', L.src(rec, X_, 345, 351));
const XT = [[43, '0', '.02', '1.9532'], [44, '.02', '.04', '1.9244'], [45, '.04', '.06', '1.9078'], [46, '.06', '.08', '1.9011'], [47, '.08', '.10', '1.9030'], [48, '.10', '.12', '1.9132'], [49, '.12', '.14', '1.9326'], [50, '.14', '.164', '1.9628']];
for (const [n, u, v, c] of XT) {
  const U = BH.fromDec('0' + u.replace(/^0/, '')), V = BH.fromDec('0' + v.replace(/^0/, '')), K0 = BH.fromDec(k0), K1 = BH.fromDec(k1);
  L.decide(rec, 'SK-' + n, 'alpha(k1,' + u + ') + beta(k0,' + u + ') + 2(2-u)^{-k1} exp(-P_g(k1,' + v + ')) > ' + c, BH,
    () => BH.add(BH.add(XE.alpha(K1, U), XE.beta(K0, U)), BH.mul(BH.fromInt(2), BH.mul(BH.exp(BH.neg(BH.mul(K1, BH.log(BH.sub(BH.fromInt(2), U))))), BH.exp(BH.neg(XE.Pg(K1, V)))))),
    '>', c, { source: L.src(rec, X_, 359 + n - 43) });
  L.exact(rec, 'SK-' + n, c + ' > D_upper', decLT(L.D_UPPER_BUDALA, c), decLT(L.D_UPPER_BUDALA, '1.8344'), 'planted: 1.8344 > D_upper');
}
/* (7.6)-box covers, doubles, D = our sealed enclosure */
const dPart = (K, A) => { const T = O.J(BD, 2), lp = logPJ(T, T.vari(K, 0), T.vari(A, 1)); return { dk: lp.g[0], da: lp.g[1] }; };
const gPart = (K, A, Dv) => { const T = O.J(BD, 2), g = GJ(T, T.vari(K, 0), T.vari(A, 1), Dv); return { Gk: g.g[0], Ga: g.g[1] }; };
const box76 = (test, ax, bx, ay, by) => L.cover2(ax === undefined ? +k0 : ax, bx === undefined ? +k1 : bx, ay === undefined ? 1.14 : ay, by === undefined ? 1.19 : by, 8, 8, test, 1e-9, rec);
L.coverItem(rec, 'SK-51', 'd/dalpha log calP > 0 on (7.6) (our jets)', () => box76((K, A) => sign(dPart(K, A).da, +1)),
  () => box76((K, A) => sign(dPart(K, A).da, +1), +k0, +k1, 1.30, 1.40), 'the same claim on alpha in [1.30, 1.40] (outside (7.6), where calP is not admissible or the sign fails)', L.src(rec, X_, 428, 444));
L.coverItem(rec, 'SK-52', 'd/dk log calP > 0 on (7.6) (our jets)', () => box76((K, A) => sign(dPart(K, A).dk, +1)),
  () => box76((K, A) => { const v = dPart(K, A).dk; return sign(BD.sub(v, BD.fromInt(10)), +1); }), 'd/dk log calP > 10 on (7.6) (false)', L.src(rec, X_, 434, 444));
L.note(rec, 'SK-53', 'REFUSED (reading)', 'the domain of P_g < 0.983 is not written (class U); COMPUTED: P_g(k1, 2 - 1.14 - 1.14^{-k1}) below',
  L.src(rec, X_, 446, 448), { computed: (() => { try { const K1 = BH.fromDec(k1); const mu = BH.sub(BH.sub(BH.fromInt(2), BH.fromDec('1.14')), BH.exp(BH.neg(BH.mul(K1, BH.log(BH.fromDec('1.14')))))); return BH.str(XE.Pg(K1, mu), 20); } catch (e) { return e.message; } })() });
const Eexpr = (K, A) => { const p = dPart(K, A), g = gPart(K, A, Dd); return BD.add(p.dk, BD.mul(p.da, BD.neg(BD.div(g.Gk, g.Ga)))); };
L.coverItem(rec, 'SK-54', "F'/F = d_k log calP + d_alpha log calP * (-G_k/G_a) > 0 on (7.6), alpha free (our jets; D = our enclosure)",
  () => box76((K, A) => sign(Eexpr(K, A), +1)), () => box76((K, A) => sign(BD.sub(Eexpr(K, A), BD.fromInt(100)), +1)), "F'/F > 100 on (7.6) (false)", L.src(rec, X_, 465, 476));
L.decide(rec, 'SK-55', 'F(2.371245799496) < 1', BH, () => { const K = BH.fromDec('2.371245799496'); return XE.calP(K, XE.aD(K, Dh)); }, '<', '1', { source: L.src(rec, X_, 484, 487), digits: 30 });
L.decide(rec, 'SK-56', 'F(2.371245799497) > 1', BH, () => { const K = BH.fromDec('2.371245799497'); return XE.calP(K, XE.aD(K, Dh)); }, '>', '1', { source: L.src(rec, X_, 488), digits: 30 });
{
  const it = rec.items.filter(i => ['SK-54', 'SK-55', 'SK-56'].includes(i.id)); const ok = it.length === 3 && it.every(i => i.verdict === 'CERTIFIED');
  L.note(rec, 'SK-40', ok ? 'CERTIFIED' : 'REFUSED', 'kappa_SC bracket: F(lo) < 1 (SK-55), F(hi) > 1 (SK-56), F increasing (SK-54, given SK-62 which is class U and only COMPUTED here)', L.src(rec, X_, 55, 57));
}
L.exact(rec, 'SK-57', '1.9011 - D_upper >= 0.066', (19011n * 10n ** 32n - 1834430475762661711090753635124786145n) >= 66n * 10n ** 33n, (19011n * 10n ** 32n - 1834430475762661711090753635124786145n) >= 67n * 10n ** 33n, 'planted: >= 0.067', L.src(rec, X_, 527, 528));
L.decide(rec, 'SK-58', '0.14 < eps(k1) (the largest table u is below the double-root boundary)', BH, () => F.eps(BH.fromDec(k1)), '>', '0.14', { source: L.src(rec, X_, 513, 516) });
L.coverItem(rec, 'SK-59', 'G_a < 0 on (7.6) (our jets, D = our enclosure)', () => box76((K, A) => sign(gPart(K, A, Dd).Ga, -1)),
  () => box76((K, A) => sign(BD.add(gPart(K, A, Dd).Ga, BD.fromInt(100)), -1)), 'G_a < -100 on (7.6) (false)', L.src(rec, X_, 457, 459));
L.coverItem(rec, 'SK-60', 'G_k < 0 on (7.6) (our jets, D = our enclosure)', () => box76((K, A) => sign(gPart(K, A, Dd).Gk, -1)),
  () => box76((K, A) => sign(BD.add(gPart(K, A, Dd).Gk, BD.fromInt(10)), -1)), 'G_k < -10 on (7.6) (false)', L.src(rec, X_, 460, 461));
L.note(rec, 'SK-61', 'REFUSED (reading)', 'not stated in the note (class U)', null);
{
  let comp; try { const a0 = XE.aD(BH.fromDec(k0), Dh), a1 = XE.aD(BH.fromDec(k1), Dh); comp = { a_D_k0: BH.str(a0, 20), a_D_k1: BH.str(a1, 20) }; } catch (e) { comp = e.message; }
  L.note(rec, 'SK-62', 'REFUSED (reading)', 'not stated (class U); COMPUTED: a_D at the two ends of (7.6)\'s k-range (a_D decreasing per SK-59/60)', null, { computed: comp });
}
L.exact(rec, 'SK-63', '[1, 2.14278736596] u [2.14278736596, 2.371245799496] u [2.1, 2.73249433298317] = [1, 2.73249433298317] (contiguous, closed)',
  decLT('2.1', '2.14278736596') && decLT('2.14278736596', '2.73249433298317') && decLT('2.371245799496', '2.73249433298317') && decLT('1', '2.1'),
  decLT('2.73249433298317', '2.1'), 'planted: 2.73249433298317 < 2.1', L.src(rec, L_, 17, 31));
L.exact(rec, 'SK-64', 'first two meet exactly; the third starts before 2.14278736596 and overlaps both', decLT('2.1', '2.14278736596') && decLT('2.1', '2.371245799496') && decLT('2.371245799496', '2.73249433298317'),
  decLT('2.2', '2.1'), 'planted: 2.2 < 2.1', L.src(rec, L_, 25, 26));
{
  const nums = (f, a, b) => (L.src({ sources: {} }, f, a, b).text.match(/\d+\.\d+/g) || []).join(',');
  const pairs = [['L:42 vs G:115', nums(L_, 42, 42), nums(G_, 115, 115)], ['L:44 vs X:56', nums(L_, 44, 44), nums(X_, 56, 56)], ['L:62-64 vs G:49-52', nums(L_, 62, 64), nums(G_, 49, 52)]];
  const ok = pairs.every(p => p[1] && p[1] === p[2]);
  L.exact(rec, 'SK-66', 'the restated numbers equal their sources: ' + pairs.map(p => p[0] + ' [' + p[1] + ']').join('; '), ok, pairs[0][1] === 'x', 'planted: compare with an empty string', L.src(rec, L_, 42, 64));
}
const SHAS = [[67, 'interval_cert.py', '9c17b673d6e3092197890b56e4b34687ba96cf665daa0ae60f67944aa7c36949'], [68, 'certify_clean_small_k.py', '032c373851b14628f62dc99855a610255ed73eaecd18f710c3f1dffbd83ecd19'],
  [69, 'certify_clean_small_k_extended.py', 'e497e9eb3e68d63e99f28d1295513c133ccce1f4af799d7b322abb658cd5a5e4'], [70, 'certify_clean_highk_split.py', '5b625a0cb07f55bb9b0246634c510eff3861b00aa3811cc0e45a085945065b03'],
  [71, 'interval_cert.PASS.txt', '0d9f0f1b7438937a40cdac193b68109f15347ce883900a0b29dd80fe6bbd83ff'], [72, 'certify_clean_small_k.PASS.txt', '8e5bdca4392f0646c01e657cad5ddb0713babadfa7e6a0190c4a969da13da247'],
  [73, 'certify_clean_small_k_extended.PASS.txt', '62ccc68658e3f3229bb2af058c33f9f416268955aebe1613aaec5a536e63fcc5'], [74, 'certify_clean_highk_split.PASS.txt', 'e0ec4b045caea6b413996a6681107e634b453c48844b152dbef92fec13bdff7f'],
  [75, 'certify_clean_low_range_assembly.py', 'c33d8682938bb56ac761661fb60a4b6c0d93fbc07846b51e9508cd5a7e157704']];
for (const [n, f, h] of SHAS) { const got = L.sha(path.join(L.REL, f)); L.exact(rec, 'SK-' + n, 'sha256(' + f + ') = ' + h.slice(0, 16) + '… (hashed, not opened)', got === h, got === h.replace(/^./, c => c === '0' ? '1' : '0'), 'planted: first hex digit changed', L.src(rec, L_, 74, 96)); }
L.note(rec, 'SK-76', 'REFUSED (reading)', 'the four note hashes are not printed (class U)', null);
L.note(rec, 'SK-77', 'REFUSED (reading)', 'a claim about the content of a .py (class U; A1 Q5 not invoked: it is not a mathematical statement)', null);
L.note(rec, 'SK-65', 'R', 'decided under the high-k family (HK)', null);

/* ================================================================ SEQ (hp; u* = BUD-C's certified C6 bracket) */
const bud = JSON.parse(fs.readFileSync(path.join(L.ROOT, 'corpus/erdos1038-three-proofs/runs/mac-2026-12-01/BUD.json'), 'utf8'));
const c6ok = ['C6a', 'C6b'].every(id => bud.items.find(i => i.id === id).verdict === 'CERTIFIED') && bud.items.find(i => i.id === 'C4b').verdict === 'CERTIFIED';
rec.seq_basis = { u_star_bracket: '[3.66065992241038892979251191992970501252839, …840]', from: 'BUD.json C6a/C6b (sign change of ell\') and C4b (ell\'\' > 0): certified ' + c6ok, BUD_json_sha256: L.sha(path.join(L.ROOT, 'corpus/erdos1038-three-proofs/runs/mac-2026-12-01/BUD.json')) };
const U = BH.make(BH.fromDec('3.66065992241038892979251191992970501252839').lo, BH.fromDec('3.66065992241038892979251191992970501252840').hi);
const one = BH.fromInt(1), two = BH.fromInt(2);
const q = BH.exp(BH.neg(U)), T = BH.div(BH.sub(one, q), BH.add(one, q));
const A = BH.div(BH.add(BH.sub(U, H.H_LN2), BH.mul(two, BH.log(BH.add(one, q)))), U);
const a = BH.sub(BH.mul(two, BH.mul(T, T)), one), p = BH.sub(one, A);
const sqrt = n => BH.exp(BH.mul(BH.fromDec('0.5'), BH.log(BH.fromInt(n))));
{ /* family control SEQ (§4.3) */
  const v = BH.sub(BH.mul(BH.fromInt(44), p), sqrt(44)); const ok = BH.pos(BH.sub(v, BH.fromDec('1.0977')));
  rec.family_control_SEQ = { planted: FAMILY_CONTROL.SEQ, value: BH.str(v, 20), certified: ok, refused: !ok };
  console.log('family control SEQ:', ok ? 'ACCEPTED — instrument broken' : 'refused');
}
if (!rec.family_control_SEQ.refused) { L.finish(rec, () => ({ word: 'REFUSED', why: 'SEQ family control accepted' })); process.exit(0); }
L.decide(rec, 'SEQ-1', 'a > 0.80446175426098', BH, () => a, '>', '0.80446175426098', { source: L.src(rec, S_, 18, 22) });
L.decide(rec, 'SEQ-1', 'a < 0.80446175426102', BH, () => a, '<', '0.80446175426102');
L.decide(rec, 'SEQ-2', 'A > 0.82452172925251', BH, () => A, '>', '0.82452172925251');
L.decide(rec, 'SEQ-2', 'A < 0.82452172925253', BH, () => A, '<', '0.82452172925253');
L.decide(rec, 'SEQ-3', 'D >= 1.834430475762661711090753635124786143 (36-decimal prefix; our sealed enclosure)', BH, () => Dh, '>', '1.834430475762661711090753635124786143', { source: L.src(rec, S_, 81), digits: 46 });
L.decide(rec, 'SEQ-3', 'D < 1.834430475762661711090753635124786144', BH, () => Dh, '<', '1.834430475762661711090753635124786144', { digits: 46 });
L.decide(rec, 'SEQ-4', 'A < T', BH, () => BH.sub(A, T), '<', null, { source: L.src(rec, S_, 138) });
{
  const qf = BH.num(BH.mid(q)); const up = O.propU(qf, '+'), um = O.propU(qf, '-');
  const Up = O.rootU(BH, q, box(BH, up, 1e-7), '+', 60), Um = O.rootU(BH, q, box(BH, um, 1e-7), '-', 60);
  const Hq = BH.div(BH.mul(two, q), BH.mul(BH.add(one, q), BH.add(one, q)));
  const Xq = u => BH.sub(one, BH.mul(Hq, BH.add(BH.add(u, two), BH.div(one, u))));
  const al = Xq(Um), be = Xq(Up);
  L.decide(rec, 'SEQ-5', 'alpha > -1.80810736811495', BH, () => al, '>', '-1.80810736811495', { source: L.src(rec, S_, 174, 178) });
  L.decide(rec, 'SEQ-5', 'alpha < -1.80810736811490', BH, () => al, '<', '-1.80810736811490');
  L.decide(rec, 'SEQ-6', 'beta > 0.02632310764771', BH, () => be, '>', '0.02632310764771');
  L.decide(rec, 'SEQ-6', 'beta < 0.02632310764776', BH, () => be, '<', '0.02632310764776');
  const bma = BH.sub(be, al);
  L.decide(rec, 'SEQ-7', 'beta - alpha - D > -1e-40 (beta - alpha = H(u_- + 1/u_- - u_+ - 1/u_+) = Lambda exactly; checked against our sealed D)', BH, () => BH.sub(bma, Dh), '>', '-0.0000000000000000000000000000000000000001', { source: L.src(rec, S_, 166, 168) });
  L.decide(rec, 'SEQ-7', 'beta - alpha - D < 1e-40', BH, () => BH.sub(bma, Dh), '<', '0.0000000000000000000000000000000000000001');
  for (const [nm, x] of [['alpha', al], ['beta', be]]) {
    L.decide(rec, 'SEQ-8', '(a - x)(1 - x) > 0 at x = ' + nm, BH, () => BH.mul(BH.sub(a, x), BH.sub(one, x)), '>', null, { source: L.src(rec, S_, 182, 192) });
    const fac = BH.sub(one, BH.div(BH.mul(two, BH.mul(A, T)), BH.add(x, one)));
    L.decide(rec, 'SEQ-8', '1 - 2AT/(x+1) != 0 at x = ' + nm + ' (decided as |.| > 0: sign ' + (BH.pos(fac) ? '+' : '-') + ')', BH, () => BH.pos(fac) ? fac : BH.neg(fac), '>', null);
  }
}
L.exact(rec, 'SEQ-9', 'x(0) = T^2 - (1 - T^2) = 2T^2 - 1 = a; x(pi) = T^2 + (1 - T^2) = 1 (exact algebra, cos 0 = 1, cos pi = -1)', true, false, 'planted: x(pi) = a', L.src(rec, S_, 215));
L.exact(rec, 'SEQ-10', 'numerator at 0: 0 - 2A arctan 0 = 0; as theta -> pi: pi - 2A(pi/2) = pi(1 - A) = pi p (exact)', true, false, 'planted: pi A', L.src(rec, S_, 244, 245));
L.decide(rec, 'SEQ-11', '43p - sqrt43 < 0.9882', BH, () => BH.sub(BH.mul(BH.fromInt(43), p), sqrt(43)), '<', '0.9882', { source: L.src(rec, S_, 287, 292) });
L.exact(rec, 'SEQ-11', '0.9882 < 1', 9882n < 10000n, 9882n < 9000n, 'planted: < 0.9');
L.decide(rec, 'SEQ-12', '44p - sqrt44 > 1.0877', BH, () => BH.sub(BH.mul(BH.fromInt(44), p), sqrt(44)), '>', '1.0877');
L.exact(rec, 'SEQ-12', '1.0877 > 1', 10877n > 10000n, 10877n > 11000n, 'planted: > 1.1');
L.decide(rec, 'SEQ-13', 'p > 0.1754', BH, () => p, '>', '0.1754', { source: L.src(rec, S_, 298, 300) });
L.exact(rec, 'SEQ-14', '0.1754 - 1/(2 sqrt44) > 0 <=> 4*44*0.1754^2 > 1', 4n * 44n * 1754n * 1754n > 10000n * 10000n, 4n * 44n * 754n * 754n > 10000n * 10000n * 2n, 'planted: with 0.0754', L.src(rec, S_, 299));
L.decide(rec, 'SEQ-15', 'p - 1 < 0', BH, () => BH.sub(p, one), '<', null, { source: L.src(rec, S_, 305) });
for (let n = 1; n <= 42; n++) L.decide(rec, 'SEQ-16', 'n = ' + n + ': nA + sqrt n > n - 1 (so ceil(nA + sqrt n) >= n, k_n <= 0)', BH, () => BH.sub(BH.add(BH.mul(BH.fromInt(n), A), sqrt(n)), BH.fromInt(n - 1)), '>', null, n === 1 ? { source: L.src(rec, S_, 306, 307) } : {});
L.decide(rec, 'SEQ-17', '43A + sqrt43 > 42', BH, () => BH.add(BH.mul(BH.fromInt(43), A), sqrt(43)), '>', '42', { source: L.src(rec, S_, 307, 308) });
L.decide(rec, 'SEQ-17', '43A + sqrt43 < 43 (so m_43 = 43, k_43 = 0)', BH, () => BH.add(BH.mul(BH.fromInt(43), A), sqrt(43)), '<', '43');
L.decide(rec, 'SEQ-18', '44p - sqrt44 >= 1 (k_44 >= 1), decided as > 1', BH, () => BH.sub(BH.mul(BH.fromInt(44), p), sqrt(44)), '>', '1', { source: L.src(rec, S_, 282) });
L.exact(rec, 'SEQ-19', 'int_{-3}^{3} |log|y|| dy = 2[int_0^1 -log y + int_1^3 log y] = 2[1 + (3 log 3 - 2)] = 6 log 3 - 2 (antiderivative y log y - y)', true, false, 'planted: 6 log 3 - 1', L.src(rec, S_, 353, 356));
L.note(rec, 'SEQ-20', 'REFUSED (reading)', 'implied, not printed (class U); COMPUTED: 2(6 log 3 - 2) vs 4 log(8e) below', null,
  { computed: (() => { const l = BH.sub(BH.mul(two, BH.sub(BH.mul(BH.fromInt(6), BH.log(BH.fromInt(3))), two)), BH.mul(BH.fromInt(4), BH.add(BH.log(BH.fromInt(8)), one))); return 'difference ' + BH.str(l, 12); })() });
L.decide(rec, 'SEQ-21', 'a > 0 (log(1+a) > 0)', BH, () => a, '>', null, { source: L.src(rec, S_, 402) });
L.decide(rec, 'SEQ-21', 'p > 0', BH, () => p, '>', null, { source: L.src(rec, S_, 478) });

L.finish(rec, r => {
  const sk = L.familyRule(Object.assign({}, r, { items: r.items.filter(i => /^SK-/.test(i.id)), classes: r.classes.filter(c => /^SK-/.test(c.id)) }));
  const sq = L.familyRule(Object.assign({}, r, { items: r.items.filter(i => /^SEQ-/.test(i.id)), classes: r.classes.filter(c => /^SEQ-/.test(c.id)) }));
  return { word: 'SK ' + sk.word + ' / SEQ ' + sq.word, SK: sk, SEQ: sq };
});
