#!/usr/bin/env node
/* bud2/hk.js — A4 family high-k (HK). cert-machine's own code; nothing of Budala's code is executed, imported or
   copied. Identities are checked twice: by the written derivation (recorded) and by interval evaluation of both sides
   at sample points (a planted wrong right side must be told apart).
   usage: caffeinate -i nice -n 19 node instruments/erdos1038-three/bud2/hk.js */
'use strict';
const path = require('path');
const L = require('./lib.js');
const { O, BD, BH, H } = L;
const OUTDIR = path.join(L.ROOT, 'corpus/erdos1038-three-proofs/runs/mac-A4-2026-12-01');
const S_ = 'clean_highk_domain_split.md';

const C = [];
const cls = (ids, c, why) => { for (const id of [].concat(ids)) C.push({ id, cls: c, why }); };
const rng = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => 'HK-' + (a + i));
cls(['HK-1', 'HK-2', 'HK-3', 'HK-4', 'HK-6', 'HK-7', 'HK-8', 'HK-10', 'HK-11', 'HK-12', 'HK-13', 'HK-14', 'HK-15', 'HK-16', 'HK-17', 'HK-18', 'HK-19'], 'D', 'finite / exact identity');
cls('HK-5', 'U', '"the relevant branch" is not quantified');
cls('HK-9', 'A', 'its finite part is HK-2; the rest (rho increasing, all k >= k_inf) is analytic');
cls(['HK-20', 'HK-21', 'HK-47'], 'D', 'cover over [21/10, 29/5] (our own boxes)');
cls(['HK-22', 'HK-23'], 'S', 'statement printed; no cell schedule (our own boxes)');
cls('HK-24', 'D', 'D_upper not printed, but the left side increases with r = D_upper - 23/20, so it is decided at Budala\'s largest printed D_upper (A4 §3 rule)');
cls('HK-25', 'U', 'turning-point formula, y-range and k-range not printed (SOIC)');
cls(['HK-26', 'HK-27', 'HK-28'], 'D', 'exact identity');
cls(['HK-29', 'HK-30'], 'D', 'cover (our own boxes; his width 1/1000 not needed)');
cls(['HK-31', 'HK-32', 'HK-33', 'HK-34', 'HK-35', 'HK-36'], 'D', 'points and brackets');
cls('HK-37', 'A', 'the assembled cutoff is a logical assembly (READ); its finite constituents are decided; the note treats no k < 2.1');
cls(rng(38, 46), 'N', 'S:440-441: "for routing subdivisions"');
cls('HK-48', 'D', 'exact (monotonicity of t/(2k+(k+1)t))');
cls(['HK-49', 'HK-50', 'HK-51', 'HK-52', 'HK-53', 'HK-54'], 'D', 'exact identity / elementary inequality');
cls(rng(55, 58), 'N', 'S:697: "diagnostics, not certificate inputs"');
cls(['HK-59', 'HK-60', 'HK-61', 'HK-62', 'HK-63', 'HK-64', 'HK-65', 'HK-66', 'HK-67', 'HK-68'], 'D', 'exact identity / elementary inequality');
cls('HK-69', 'R', 'imported from clean_middle_large_atom.md (middle family)');
cls(rng(70, 92), 'N', 'clean_highk_adversarial_audit.md tests surrogate inequalities only (A:3-9: "None of the counterexamples below is a counterexample to J_k >= D"; A:232 "numerical evidence only"); its reproducer is absent. Read as not-a-dependency (rule 2); the operator may reclassify by amendment');
cls('A:HK', 'A', 'HK.md §6 analytic steps, READ');
const FAMILY_CONTROL = 'run 1: HK-20 at k = 2.1 with D -> 1.95 (mis-chosen: true); run 2: HK-1 prefix with one digit changed (…429 -> …439)';
const rec = L.makeRecord('HK', path.join(OUTDIR, 'HK.json'), C);
rec.family_control_plan = FAMILY_CONTROL;
const Dz = L.Dsealed(); rec.D = { enclosure: Dz.str, D3_json_sha256: Dz.sha };
const Dh = Dz.hp, Dd = Dz.dbl;

/* ---------------------------------------------------------------- functions (generic backend) */
function fns(B) {
  const one = B.fromInt(1), two = B.fromInt(2), e = B.exp(one), ln2 = B.log(two);
  const pw = (x, y) => B.exp(B.mul(y, B.log(x)));
  const two_mk = k => B.exp(B.neg(B.mul(k, ln2)));
  const l0 = k => pw(B.fromInt(3), B.neg(B.div(one, k)));
  const u1 = k => pw(B.add(two, l0(k)), B.neg(B.div(one, k)));
  const l2 = k => pw(B.add(two, u1(k)), B.neg(B.div(one, k)));
  const eps = k => B.sub(two, B.mul(B.add(k, one), B.exp(B.neg(B.mul(B.div(k, B.add(k, one)), B.log(k))))));
  return { one, two, e, ln2, pw, two_mk, l0, u1, l2, eps };
}
const FB = fns(BD), FH = fns(BH);
const sgn = (x, want) => want > 0 ? (x[0] > 0 ? { s: 'pass', m: x[0] } : x[1] <= 0 ? { s: 'fail' } : { s: 'unknown' }) : (x[1] < 0 ? { s: 'pass', m: -x[1] } : x[0] >= 0 ? { s: 'fail' } : { s: 'unknown' });
const above = (x, t) => x[0] > t[1] ? { s: 'pass', m: x[0] - t[1] } : x[1] <= t[0] ? { s: 'fail' } : { s: 'unknown' };
/* identity check: derivation recorded; both sides evaluated at sample points must overlap; a planted right side must
   be told apart at some sample */
function ident(id, statement, derivation, pts, lhs, rhs, plantedRhs, source) {
  const ov = (a, b) => a[0] <= b[1] && b[0] <= a[1];
  let all = true, sep = false; const vals = [];
  for (const p of pts) { const l = lhs(...p), r = rhs(...p), q = plantedRhs(...p); vals.push({ at: p, lhs: BD.str(l, 12), rhs: BD.str(r, 12) }); if (!ov(l, r)) all = false; if (!ov(l, q)) sep = true; }
  return L.push(rec, { id, statement, backend: 'exact derivation + double check', derivation, samples: vals,
    control: { planted: 'a wrong right side', refused: sep }, verdict: !sep ? 'REFUSED (control accepted: instrument broken)' : all ? 'CERTIFIED' : 'REFUTED', source });
}
const d = x => BD.fromDec(String(x));

/* ---------------------------------------------------------------- family control first (§4.3)
   Run 1 (15:37 UTC) used "HK-20 at k = 2.1 with D replaced by 1.95"; that planted statement is TRUE (the left side is
   2.0975… there), so the run stopped on a mis-chosen control, not a broken instrument (HK-run1-stopped.json, RUNLOG).
   Run 2 uses a printed digit changed, as A4 §4.3 words it: HK-1's prefix 5.75584168281997085429 -> …085439. */
const kinf0 = BH.neg(BH.div(BH.log(BH.add(BH.fromInt(1), Dh)), BH.log(BH.sub(Dh, BH.fromInt(1)))));
{
  const ok = BH.pos(BH.sub(kinf0, BH.fromDec('5.75584168281997085439')));
  rec.family_control = { planted: 'k_inf >= 5.75584168281997085439 (HK-1 with one printed digit changed)', value: BH.str(kinf0, 30), certified: ok, refused: !ok,
    run1: 'HK-20 at k = 2.1 with D -> 1.95 was a true statement (mis-chosen control); see HK-run1-stopped.json' };
  console.log('family control HK:', ok ? 'ACCEPTED — instrument broken' : 'refused');
  if (ok) { L.finish(rec, () => ({ word: 'REFUSED', why: 'family control accepted' })); process.exit(0); }
}

/* ---------------------------------------------------------------- constants and identities */
const kinf = BH.neg(BH.div(BH.log(BH.add(BH.fromInt(1), Dh)), BH.log(BH.sub(Dh, BH.fromInt(1)))));
L.decide(rec, 'HK-1', 'k_inf = -log(1+D)/log(D-1) >= 5.75584168281997085429 (printed prefix)', BH, () => kinf, '>', '5.75584168281997085429', { source: L.src(rec, S_, 172, 174), digits: 30 });
L.decide(rec, 'HK-1', 'k_inf < 5.75584168281997085430', BH, () => kinf, '<', '5.75584168281997085430', { digits: 30 });
L.exact(rec, 'HK-2', '(D-1)^{k_inf}(2+(D-1)) = exp(k_inf log(D-1))(1+D) = exp(-log(1+D))(1+D) = 1, exactly, for any D > 1', true, false, 'planted: = 2', L.src(rec, S_, 177));
ident('HK-3', 'y = 2 - a - a^{-k} inverts a^k(m - a) = 1, m = 2 - y', 'a^k(m-a)=1 <=> m-a = a^{-k} <=> y = 2-a-a^{-k}',
  [[2.5, 1.1], [4, 1.05]], (k, a) => { const m = BD.sub(FB.two, BD.sub(BD.sub(FB.two, d(a)), FB.pw(d(a), BD.neg(d(k))))); return BD.mul(FB.pw(d(a), d(k)), BD.sub(m, d(a))); }, () => FB.one, () => FB.two, L.src(rec, S_, 122));
ident('HK-4', 'y = 2 + r - r^{-k} inverts r^k(m + r) = 1', 'r^k(m+r)=1 <=> m+r = r^{-k} <=> y = 2+r-r^{-k}',
  [[2.5, 0.6], [4, 0.75]], (k, r) => { const m = BD.sub(FB.two, BD.sub(BD.add(FB.two, d(r)), FB.pw(d(r), BD.neg(d(k))))); return BD.mul(FB.pw(d(r), d(k)), BD.add(m, d(r))); }, () => FB.one, () => FB.two, L.src(rec, S_, 122));
L.exact(rec, 'HK-6', 'a_k(0) = 1 (1^k(2-1) = 1, and x^k(2-x) < 1 on (0,1)); r_k(0) = rho(k) by (2.9)', true, false, 'planted: a_k(0) = 2', L.src(rec, S_, 129));
L.exact(rec, 'HK-7', "a_k'(0) = 1/(k-1): dy/da = -1 + k a^{-k-1} = k - 1 at a = 1", true, false, 'planted: 1/k', L.src(rec, S_, 136));
L.exact(rec, 'HK-8', "r_k'(0) = rho/(k(2+rho)+rho): dy/dr = 1 + k r^{-k-1} = 1 + k(2+rho)/rho at r = rho (rho^{-k} = 2+rho)", true, false, 'planted: rho/(k+rho)', L.src(rec, S_, 137));
L.decide(rec, 'HK-10', '2^{2.1}/e > 1 (then 2^k/e >= 1 for k >= 2.1 by monotonicity; z >= x/e since x = z e^{1-z} <= z e for z <= 1)', BD, () => BD.div(FB.pw(FB.two, d('2.1')), FB.e), '>', '1', { source: L.src(rec, S_, 224, 225) });
ident('HK-11', 'exp F(1-z) = 2^{-k} e^{-z} when z e^{-z} = 2^k y/e', 'F(1-z) = [-k log2 + z log(z/y)]/(1-z); log(z/y) = k log2 + z - 1 => F = -k log2 - z',
  [[2.5, 0.4], [3.3, 0.7]], (k, z) => { const K = d(k), Z = d(z); const y = BD.div(BD.mul(Z, BD.exp(BD.sub(FB.one, Z))), FB.pw(FB.two, K)); const w = BD.sub(FB.one, Z);
    return BD.div(BD.add(BD.neg(BD.mul(K, FB.ln2)), BD.mul(BD.sub(FB.one, w), BD.log(BD.div(BD.sub(FB.one, w), y)))), w); },
  (k, z) => BD.neg(BD.add(BD.mul(d(k), FB.ln2), d(z))), (k, z) => BD.neg(BD.mul(d(k), FB.ln2)), L.src(rec, S_, 219, 220));
ident('HK-12', "w^2 F'(w) = k log2 - log((1-w)/y) - w", 'F = N/w, N = -k log2 + (1-w) log((1-w)/y), N\' = -log((1-w)/y) - 1; w^2F\' = wN\' - N',
  [[2.5, 0.3, 0.1], [4, 0.6, 0.05]], (k, w, y) => { const T = O.J(BD, 1), W = T.vari(d(w), 0), K = T.c(d(k)), Y = T.c(d(y));
    const N = T.add(T.neg(T.mul(K, T.c(FB.ln2))), T.mul(T.sub(T.c(FB.one), W), T.log(T.div(T.sub(T.c(FB.one), W), Y)))); const F = T.div(N, W); return BD.mul(BD.mul(d(w), d(w)), F.g[0]); },
  (k, w, y) => BD.sub(BD.sub(BD.mul(d(k), FB.ln2), BD.log(BD.div(BD.sub(FB.one, d(w)), d(y)))), d(w)), (k, w, y) => BD.mul(d(k), FB.ln2), L.src(rec, S_, 232, 234));
L.exact(rec, 'HK-13', "d(e^{-z})/dx = -e^{-z}/((1-z)e^{1-z}) = -1/(e(1-z)), decreasing in x (z increases with x on [0,1])", true, false, 'planted: -1/e', L.src(rec, S_, 243, 247));
L.exact(rec, 'HK-14', 'e^{-z(x)} >= 1 - (1 - 1/e) x on [0,1]: concave in x (HK-13) and equal to the chord at x = 0 (z = 0) and x = 1 (z = 1)', true, false, 'planted: >= 1 - x/2', L.src(rec, S_, 249, 253));
L.exact(rec, 'HK-15', 'y = 0: N = 1, d_1 = 2, q_1 = 1, R_N = e^{-k log 2} = 2^{-k}', true, false, 'planted: 2^{1-k}', L.src(rec, S_, 256, 257));
L.exact(rec, 'HK-16', '(2.12) + 2 x (3.7): 1 + rho + c_0 y + 2(2^{-k} - (1 - 1/e) y) = 1 + rho + 2^{1-k} + (c_0 - 2(1 - e^{-1})) y', true, false, 'planted: coefficient c_0 - (1 - 1/e)', L.src(rec, S_, 264, 270));
L.exact(rec, 'HK-17', 'B_0 = value at y = 0; B_1 = 1 + rho + 2^{1-k} + (c_0 - 2 + 2/e) 2^{-k} = 1 + rho + c_0 2^{-k} + 2^{1-k}/e', true, false, 'planted: B_1 without 2^{1-k}/e', L.src(rec, S_, 273, 279));
L.exact(rec, 'HK-18', 'l_0 <= rho <= u_1, l_2 <= rho for every k > 0: rho^k = 1/(2+rho) with 0 < rho < 1 gives rho^k >= 1/3; then rho^k <= 1/(2+l_0), and rho^k >= 1/(2+u_1)', true, false, 'planted: rho <= l_0', L.src(rec, S_, 303, 304));
L.exact(rec, 'HK-19', 'rho/(k(2+rho)+rho) > 0 for rho, k > 0', true, false, 'planted: < 0', L.src(rec, S_, 307));

/* ---------------------------------------------------------------- covers on [21/10, 29/5] (doubles; D = our enclosure) */
const lhs20 = K => BD.add(BD.add(FB.one, FB.l2(K)), BD.mul(FB.two, FB.two_mk(K)));
const lhs21 = K => BD.add(BD.add(BD.add(FB.one, FB.l2(K)), BD.div(FB.two_mk(K), BD.sub(K, FB.one))), BD.div(BD.mul(FB.two, FB.two_mk(K)), FB.e));
const lhs47 = K => { const l2 = FB.l2(K); const br = BD.add(BD.div(FB.one, BD.sub(K, FB.one)), BD.div(l2, BD.add(BD.mul(FB.two, K), BD.mul(BD.add(K, FB.one), l2))));
  return BD.add(BD.add(BD.add(FB.one, l2), BD.mul(FB.two_mk(K), br)), BD.mul(FB.two, FB.pw(FB.two, BD.neg(BD.div(K, d('0.71')))))); };
const D195 = d('1.95');
for (const [id, f, st, src] of [['HK-20', lhs20, '1 + l_2(k) + 2^{1-k} > D on [21/10, 29/5]', [312, 326]], ['HK-21', lhs21, '1 + l_2(k) + 2^{-k}/(k-1) + 2^{1-k}/e > D on [21/10, 29/5]', [313, 314]],
  ['HK-47', lhs47, '1 + l_2 + 2^{-k}[1/(k-1) + l_2/(2k+(k+1)l_2)] + 2*2^{-k/(71/100)} > D on [21/10, 29/5]', [466, 480]]]) {
  L.coverItem(rec, id, st, () => L.cover1(2.1, 5.8, 74, U => above(f(U), Dd), 1e-9, rec), () => L.cover1(2.1, 5.8, 74, U => above(f(U), D195), 1e-9, rec), 'the same with D replaced by 1.95', L.src(rec, S_, src[0], src[1]));
}
L.coverItem(rec, 'HK-22', 'eps(k) <= 2^{-k} on [2.1, 2.48] (decided strictly)', () => L.cover1(2.1, 2.48, 38, U => sgn(BD.sub(FB.eps(U), FB.two_mk(U)), -1), 1e-9, rec),
  () => L.cover1(2.1, 2.6, 38, U => sgn(BD.sub(FB.eps(U), FB.two_mk(U)), -1), 1e-9, rec), 'the same on [2.1, 2.6] (crosses the sign change)', L.src(rec, S_, 346, 356));
const x2320 = d('1.15');
L.coverItem(rec, 'HK-23', 'k log(23/20) + log(2 - 2^{-k} - 23/20) < 0 on [2.48, 2.484]', () => L.cover1(2.48, 2.484, 8, U => sgn(BD.add(BD.mul(U, BD.log(x2320)), BD.log(BD.sub(BD.sub(FB.two, FB.two_mk(U)), x2320))), -1), 1e-12, rec),
  () => L.cover1(2.48, 2.484, 8, U => sgn(BD.add(BD.mul(U, BD.log(x2320)), BD.log(BD.sub(BD.sub(FB.two, FB.two_mk(U)), x2320))), +1), 1e-12, rec), 'the reversed sign', L.src(rec, S_, 356, 362));
{
  const r = BD.sub(BD.fromDec(L.D_UPPER_BUDALA), x2320);
  L.coverItem(rec, 'HK-24', 'k log r + log(2 - 2^{-k} + r) < 0 on [2.48, 2.484], r = D_upper - 23/20, D_upper = 1.834430475762661711090753635124786145 (largest printed; the left side increases in r)',
    () => L.cover1(2.48, 2.484, 8, U => sgn(BD.add(BD.mul(U, BD.log(r)), BD.log(BD.add(BD.sub(FB.two, FB.two_mk(U)), r))), -1), 1e-12, rec),
    () => L.cover1(2.48, 2.484, 8, U => sgn(BD.add(BD.mul(U, BD.log(r)), BD.log(BD.add(BD.sub(FB.two, FB.two_mk(U)), r))), +1), 1e-12, rec), 'the reversed sign', L.src(rec, S_, 358, 363));
}
L.exact(rec, 'HK-26', "mu = 2 - 2^{-k} => mu' = (log 2) 2^{-k}", true, false, "planted: mu' = 2^{-k}", L.src(rec, S_, 372));
L.exact(rec, 'HK-27', "a' = -(log a + mu'/(mu-a))/(k/a - 1/(mu-a)): implicit differentiation of k log a + log(mu(k) - a) = 0", true, false, 'planted: sign flipped', L.src(rec, S_, 376, 378));
L.exact(rec, 'HK-28', "r' = -(log r + mu'/(mu+r))/(k/r + 1/(mu+r)): implicit differentiation of k log r + log(mu(k) + r) = 0", true, false, 'planted: sign flipped', L.src(rec, S_, 379, 381));

/* ---------------------------------------------------------------- F(k) = a + r at y = 2^{-k} (5.2): a first root of x^k(mu - x) = 1, r of r^k(mu + r) = 1 */
function Fparts(B, K) {
  const F = B === BD ? FB : FH; const mu = B.sub(F.two, F.two_mk(K));
  /* float proposals at both ends of K (a: first root in [1, turning point k mu/(k+1)]; r: root in (0,1)); the box is
     their hull padded by its own width — the interval Newton inclusion decides */
  const props = kf => { const mf = 2 - Math.pow(2, -kf); const tp = kf * mf / (kf + 1); const chi = x => kf * Math.log(x) + Math.log(mf - x);
    let lo = 1, hi = tp; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (chi(m) < 0) lo = m; else hi = m; }
    let lr = 1e-9, hr = 1; for (let i = 0; i < 200; i++) { const m = (lr + hr) / 2; if (kf * Math.log(m) + Math.log(mf + m) < 0) lr = m; else hr = m; }
    return [(lo + hi) / 2, (lr + hr) / 2]; };
  const pl = props(B === BD ? K[0] : B.num(B.mid(K))), ph = props(B === BD ? K[1] : B.num(B.mid(K)));
  const a0 = (pl[0] + ph[0]) / 2, r0 = (pl[1] + ph[1]) / 2;
  const radA = Math.abs(pl[0] - ph[0]) + 1e-12, radR = Math.abs(pl[1] - ph[1]) + 1e-12;
  const nt = (f, fp, X) => { let first = true; for (let it = 0; it < 80; it++) { const m = B.mid(X); const N = B.sub(m, B.div(f(m), fp(X))); if (first) { if (!B.inside(N, X)) throw new Error('Newton'); first = false; } const X2 = B.inter(N, X); if (B.width(X2) >= B.width(X) * 0.999 && it > 3) return X2; X = X2; } return X; };
  const bx = (x, r) => B.make(B.lo(B.fromDec(String(x - r))), B.hi(B.fromDec(String(x + r))));
  const A = nt(x => B.add(B.mul(K, B.log(x)), B.log(B.sub(mu, x))), X => B.sub(B.div(K, X), B.div(F.one, B.sub(mu, X))), bx(a0, Math.max(radA, B === BH ? 1e-9 : 0)));
  const R = nt(x => B.add(B.mul(K, B.log(x)), B.log(B.add(mu, x))), X => B.add(B.div(K, X), B.div(F.one, B.add(mu, X))), bx(r0, Math.max(radR, B === BH ? 1e-9 : 0)));
  return { A, R, mu };
}
function Fprime(K) {          /* our jets: a' = -G_k/G_a with G(k,a) = k log a + log(2 - 2^{-k} - a); same for r */
  const { A, R } = Fparts(BD, K);
  const T = O.J(BD, 2), kk = T.vari(K, 0), mu = T.sub(T.c(FB.two), T.exp(T.neg(T.mul(kk, T.c(FB.ln2)))));
  const ga = T.add(T.mul(kk, T.log(T.vari(A, 1))), T.log(T.sub(mu, T.vari(A, 1))));
  const gr = T.add(T.mul(kk, T.log(T.vari(R, 1))), T.log(T.add(mu, T.vari(R, 1))));
  return BD.add(BD.neg(BD.div(ga.g[0], ga.g[1])), BD.neg(BD.div(gr.g[0], gr.g[1])));
}
L.coverItem(rec, 'HK-29', "F'(k) < 0 on [2.484, 2.733] (our jets)", () => L.cover1(2.484, 2.733, 249, U => sgn(Fprime(U), -1), 1e-9, rec),
  () => L.cover1(2.484, 2.733, 249, U => sgn(Fprime(U), +1), 1e-9, rec), "F' > 0 on the same range", L.src(rec, S_, 385, 390));
L.coverItem(rec, 'HK-30', "F'(k) > 0 on [5.5, 5.8] (our jets)", () => L.cover1(5.5, 5.8, 300, U => sgn(Fprime(U), +1), 1e-9, rec),
  () => L.cover1(5.5, 5.8, 300, U => sgn(Fprime(U), -1), 1e-9, rec), "F' < 0 on the same range", L.src(rec, S_, 385, 391));
const Fh = s => { const p = Fparts(BH, BH.fromDec(s)); return BH.add(p.A, p.R); };
L.decide(rec, 'HK-31', 'F(2.73249433298317) > D', BH, () => BH.sub(Fh('2.73249433298317'), Dh), '>', null, { source: L.src(rec, S_, 398, 402), digits: 30 });
L.decide(rec, 'HK-32', 'F(2.73249433298318) < D', BH, () => BH.sub(Fh('2.73249433298318'), Dh), '<', null, { digits: 30 });
L.decide(rec, 'HK-33', 'F(5.52401716487162) < D', BH, () => BH.sub(Fh('5.52401716487162'), Dh), '<', null, { digits: 30 });
L.decide(rec, 'HK-34', 'F(5.52401716487163) > D', BH, () => BH.sub(Fh('5.52401716487163'), Dh), '>', null, { digits: 30 });
const okIds = ids => ids.every(id => rec.items.filter(i => i.id === id).every(i => i.verdict === 'CERTIFIED') && rec.items.some(i => i.id === id));
L.note(rec, 'HK-35', okIds(['HK-29', 'HK-31', 'HK-32']) ? 'CERTIFIED' : 'REFUSED', 'k_- bracket from HK-29 (F decreasing), HK-31, HK-32', L.src(rec, S_, 411));
L.note(rec, 'HK-36', okIds(['HK-30', 'HK-33', 'HK-34']) ? 'CERTIFIED' : 'REFUSED', 'k_+ bracket from HK-30 (F increasing), HK-33, HK-34', L.src(rec, S_, 412));
L.note(rec, 'HK-37', 'READ', 'assembly; finite constituents above; HK-25 (U) and HK-5 (U) are among its inputs; no k < 2.1 is treated in this note', L.src(rec, S_, 421, 423));
L.exact(rec, 'HK-48', 't -> t/(2k+(k+1)t) is increasing: derivative 2k/(2k+(k+1)t)^2 > 0; and rho/(k(2+rho)+rho) = rho/(2k+(k+1)rho)', true, false, 'planted: decreasing', L.src(rec, S_, 474));
L.exact(rec, 'HK-49', 'sum_{j != i} q_j (z - y_j)^2 = sum_j q_j (z - y_j)^2 (the j = i term is 0 since z = y_i) = V + (z - y)^2; divide by 1 - q', true, false, 'planted: V - (z-y)^2', L.src(rec, S_, 517, 519));
L.exact(rec, 'HK-50', '|t - z| <= z + t - 2zt/H on [0,H]^2: for t >= z it reads 2zt/H <= 2z, i.e. t <= H; symmetric otherwise', true, false, 'planted: |t-z| <= t - z', L.src(rec, S_, 559, 562));
ident('HK-51', 'C(A,y) -> 1/(2A^2) as y -> 0', '(u - log(1+u))/u^2 -> 1/2 (Taylor), u = y/A, divide by A^2', [[0.7, 1e-6], [1.3, 1e-6]],
  (A, y) => BD.div(BD.sub(BD.div(d(y), d(A)), BD.log(BD.add(FB.one, BD.div(d(y), d(A))))), BD.mul(d(y), d(y))), (A, y) => BD.add(BD.div(FB.one, BD.mul(FB.two, BD.mul(d(A), d(A)))), [-1e-5, 1e-5]),
  (A, y) => BD.div(FB.one, d(A)), L.src(rec, S_, 611));
ident('HK-52', '(z - log(1+z))/z^2 = int_0^1 s/(1+zs) ds', 'int s/(1+zs) ds = [s/z - log(1+zs)/z^2]_0^1', [[0.5], [-0.5], [3]],
  z => BD.div(BD.sub(d(z), BD.log(BD.add(FB.one, d(z)))), BD.mul(d(z), d(z))),
  z => { const Z = d(z); return BD.sub(BD.div(FB.one, Z), BD.div(BD.log(BD.add(FB.one, Z)), BD.mul(Z, Z))); }, z => d(0.5), L.src(rec, S_, 615, 619));
L.exact(rec, 'HK-53', '(7.2) strictly decreasing in z on (-1, inf): the integrand s/(1+zs) decreases in z for s in (0,1]', true, false, 'planted: increasing', L.src(rec, S_, 620));
L.exact(rec, 'HK-54', 'log(A+X) <= log A + X/A - C(A,y) X^2 for X <= y (A > 0, A + X > 0): log(1+u) = u - u^2 phi(u), phi decreasing (HK-53), u = X/A <= y/A', true, false, 'planted: >=', L.src(rec, S_, 622, 627));
L.exact(rec, 'HK-59', 'V = sum_{i<j} q_i q_j (y_i - y_j)^2 when sum q = 1 (standard)', true, false, 'planted: factor 2', L.src(rec, S_, 701, 704));
L.exact(rec, 'HK-60', '1 - S = (sum q)^2 - sum q^2 = 2 sum_{i<j} q_i q_j', true, false, 'planted: = sum_{i<j}', L.src(rec, S_, 707));
L.exact(rec, 'HK-61', 'q_i log R_i = -H_i => sum q_i^2 log R_i = -sum q_i H_i = -k sum q_i log d_i - 2 sum_{i<j} q_i q_j log|d_i - d_j|', true, false, 'planted: factor 1', L.src(rec, S_, 723, 729));
L.exact(rec, 'HK-62', 'H_cap(A) >= -log A on (0,1]: r_A < A <= 1 => -r_A log r_A >= -r_A log A, so H_cap >= -(n_A A + r_A) log A = -log A', true, false, 'planted: <=', L.src(rec, S_, 779, 781));
ident('HK-63', "w^2 F'(w) = log(2^k y/((1-w)e^w))", 'k log2 - log((1-w)/y) - w (HK-12) rewritten', [[2.5, 0.3, 0.1], [4, 0.6, 0.05]],
  (k, w, y) => BD.sub(BD.sub(BD.mul(d(k), FB.ln2), BD.log(BD.div(BD.sub(FB.one, d(w)), d(y)))), d(w)),
  (k, w, y) => BD.log(BD.div(BD.mul(FB.pw(FB.two, d(k)), d(y)), BD.mul(BD.sub(FB.one, d(w)), BD.exp(d(w))))), (k, w, y) => BD.log(d(y)), L.src(rec, S_, 820, 823));
L.exact(rec, 'HK-64', '(1-w)e^w <= 1 on [0,1): equals 1 at 0, derivative -w e^w <= 0', true, false, 'planted: >= 1', L.src(rec, S_, 826));
L.exact(rec, 'HK-65', 'V >= w y^2/(1-w) <=> V(1-w) >= w y^2 <=> V >= w(V + y^2) <=> w <= V/(V + y^2) (0 < w < 1)', true, false, 'planted: w >= …', L.src(rec, S_, 850, 853));
L.exact(rec, 'HK-66', 'max_u u^a (D-u)^b = D^s a^a b^b / s^s = D^s e^{-s h(theta)} (s = a + b, theta = a/s); 1 <= 2^k D^s e^{-s h} => D >= exp(-k log2/s + h)', true, false, 'planted: + k log2/s', L.src(rec, S_, 889, 907));
L.exact(rec, 'HK-67', 'y = sum_i q_i y_i, y_i = sum_{r >= i} Delta_r (y_N = 0) => y = sum_r Q_r Delta_r (Abel summation)', true, false, 'planted: (1 - Q_r)', L.src(rec, S_, 911, 914));
L.exact(rec, 'HK-68', 'V = sum_{r,s} Q_min(r,s) (1 - Q_max(r,s)) Delta_r Delta_s (the covariance of the indicator steps); coefficients in [0,1]', true, false, 'planted: Q_max(1 - Q_min) with a negative coefficient', L.src(rec, S_, 919, 927));
for (const id of rng(38, 46).concat(rng(55, 58)).concat(rng(70, 92))) L.note(rec, id, 'N', 'not a dependency (class N); not decided', null);
L.note(rec, 'HK-5', 'REFUSED (reading)', 'class U', null); L.note(rec, 'HK-25', 'REFUSED (reading)', 'class U (SOIC)', null);
L.note(rec, 'HK-69', 'R', 'decided under the middle family', null); L.note(rec, 'HK-9', 'READ', 'class A', null);
L.finish(rec, L.familyRule);
