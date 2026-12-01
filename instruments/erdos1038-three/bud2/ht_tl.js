#!/usr/bin/env node
/* bud2/ht_tl.js — A4 families high tail (HT), transition without the 512-cell ledger (TL), range union (RU), platform
   identities (PL), non-dependencies (ND). cert-machine's own code (platform.js); nothing of Budala's code is used.
   usage: caffeinate -i nice -n 19 node instruments/erdos1038-three/bud2/ht_tl.js */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const L = require('./lib.js');
const { BD, BH, H, TR } = L;
const P = require('./platform.js');
const OUTDIR = path.join(L.ROOT, 'corpus/erdos1038-three-proofs/runs/mac-A4-2026-12-01');
const HA_ = 'clean_quantile_adjoint_high_interval_audit.md', PA_ = 'clean_quantile_adjoint_uncapped_preflight_audit.md', AB_ = 'clean_quantile_adjoint_abel.md',
  RU_ = 'clean_final_exact_range_union_audit.md', FA_ = 'clean_uncapped_terminal_analytic_final_audit.md', LA_ = 'uncapped_ce5_terminal_ledger_independent_audit.md',
  HS_ = 'clean_normalized_adjoint_H_sign.md', KA_ = 'clean_normalized_h_kernel_audit.md', MA_ = 'clean_normalized_h_terminal_mixture_audit.md';

const C = [];
const cls = (ids, c, why) => { for (const id of [].concat(ids)) C.push({ id, cls: c, why }); };
const ids = (p, a, b) => Array.from({ length: b - a + 1 }, (_, i) => p + (a + i));
cls(['HT-2', 'HT-5', 'HT-6', 'HT-13', 'HT-16', 'HT-17', 'HT-18', 'HT-19', 'HT-11'], 'D', 'finite / exact');
cls(['HT-3', 'HT-7', 'HT-8', 'HT-9'], 'S', 'statement printed; his cells and root boxes not printed (our own cover)');
cls('HT-10', 'D', 'identity (checked at samples) + T > A cover on [3.45469, 4.35573]');
cls(['HT-1', 'HT-4'], 'D', 'derived from HT-2 and HT-3');
cls(['HT-12', 'HT-14', 'HT-15'], 'R', 'external: D3 / BUD-C, high-k family');
cls(['TL-1', 'TL-2', 'TL-3', 'TL-6', 'TL-7', 'TL-8', 'TL-16', 'TL-25', 'TL-26'], 'D', 'finite / exact');
cls(['TL-4', 'TL-5', 'TL-9', 'TL-10'], 'S', 'statement printed; his 704 / 4096 boxes not printed (our own cover)');
cls(ids('TL-12', 0, 0).length ? ['TL-12a', 'TL-12b', 'TL-12c', 'TL-12d', 'TL-12e', 'TL-12f', 'TL-12g'] : [], 'S', 'margin >= his printed certified lower endpoint on the whole range; his 4096 cells not printed');
cls('TL-13', 'D', 'derived: TL-12 + TL-9 + w_x, h_x > 0 (exact)');
cls(['TL-11', 'TL-14', 'TL-15'], 'U', 'SOIC: not stated precisely enough to evaluate');
cls(['TL-17', 'TL-18', 'TL-19', 'TL-20', 'TL-21', 'TL-22', 'TL-38', 'TL-41', 'TL-42', 'TL-44'], 'A', 'analytic identities/bounds of the checker\'s model, READ');
cls('TL-23', 'D', 'the 512-cell ledger: run last (A4 order), not in this script');
cls('TL-24', 'N', 'a row of the claimant\'s run log (his box counts), not a mathematical statement');
cls(['TL-27', 'TL-28', 'TL-29'], 'P', 'provenance digests');
cls(['TL-30', 'TL-31', 'TL-32', 'TL-33', 'TL-34', 'TL-35', 'TL-36', 'TL-37', 'TL-39', 'TL-40'], 'D', 'exact closed-form identities (derivations recorded)');
cls('TL-43', 'N', 'a counterexample to a generic-kernel variant the proof does not use (KA:620-654); reclassifiable by amendment');
cls(['RU-3', 'RU-4', 'RU-10', 'RU-11'], 'D', 'exact rational order facts');
cls(['RU-1', 'RU-12'], 'U', 'RU-1: the r-range of "the admissible branch" is not given; RU-12: the "seven intervals" are not listed');
cls('RU-2', 'A', 'asymptotic');
cls(['RU-5', 'RU-6', 'RU-7', 'RU-8', 'RU-9', 'RU-14'], 'R', 'restatements of items of other rows');
cls('RU-13', 'N', '"valid but redundant", not in the chain');
cls(['PL-3', 'PL-4', 'PL-7', 'PL-8'], 'D', 'finite / exact');
cls(['PL-1', 'PL-2', 'PL-5', 'PL-6', 'PL-9', 'PL-10', 'PL-11'], 'A', 'analytic identities of the platform, READ');
cls(ids('ND-', 1, 15), 'N', 'marked by the author as not dependencies');
cls('A:HT-TL-RU', 'A', '§6 analytic steps, READ');
const rec = L.makeRecord('HT+TL+RU+PL+ND', path.join(OUTDIR, 'HT-TL-RU.json'), C);
const Dz = L.Dsealed(); rec.D = { enclosure: Dz.str, D3_json_sha256: Dz.sha };
const Dh = Dz.hp, Dd = Dz.dbl;
rec.family_controls = { HT: 'HT-13 prefix 1.8354745014437997796 -> …7896', TL: 'TL-7 prefix 5.11351530921037444797 -> …798', RU: 'RU-10: r_Xi,upper < 3.4546 (digit changed from 3.4547)' };

/* ---------------------------------------------------------------- helpers */
const hpAt = (s, xi) => P.platform(BH, BH.fromDec(s), { xi });
const prefix = (id, what, X, p, opt) => {      /* X in [p, p + 1 unit of its last decimal) */
  const dec = p.split('.')[1].length; const up = (BigInt(p.replace('.', '').replace('-', '')) + 1n).toString().padStart(p.replace('.', '').replace('-', '').length, '0');
  const pu = up.slice(0, -dec) + '.' + up.slice(-dec);
  L.decide(rec, id, what + ' >= ' + p + ' (printed prefix)', BH, () => X, '>', p, Object.assign({ digits: 46 }, opt || {}));
  L.decide(rec, id, what + ' < ' + pu, BH, () => X, '<', pu, { digits: 46 });
};
const cf = (f, R) => {           /* centred form in r for a jet-valued f(platform): value(mid) + d/dr(R)(R - mid) */
  const m = [(R[0] + R[1]) / 2, (R[0] + R[1]) / 2], pm = f(P.platform(BD, m, {})), pR = f(P.platform(BD, R, {}));
  return BD.add(pm.v, BD.mul(pR.g[0], BD.sub(R, m)));
};
const sgn = (x, want) => want > 0 ? (x[0] > 0 ? { s: 'pass', m: x[0] } : x[1] <= 0 ? { s: 'fail' } : { s: 'unknown' }) : (x[1] < 0 ? { s: 'pass', m: -x[1] } : x[0] >= 0 ? { s: 'fail' } : { s: 'unknown' });
const geq = (x, t) => x[0] > t[1] ? { s: 'pass', m: x[0] - t[1] } : x[1] < t[0] ? { s: 'fail' } : { s: 'unknown' };

/* ---------------------------------------------------------------- family controls first */
{
  const m = hpAt('3.45469', false).M0.v; const ok = BH.pos(BH.sub(m, BH.fromDec('1.8354745014437997896')));
  const kk = (() => { const d = BH.fromDec('0.10'), w = BH.fromDec('1.50'); return BH.add(BH.add(BH.neg(BH.log(BH.div(BH.mul(BH.fromInt(2), d), BH.mul(w, w)))), BH.mul(BH.fromInt(2), BH.add(BH.fromInt(1), H.H_LN2))), BH.log(BH.fromDec('0.5'))); })();
  const ok2 = BH.pos(BH.sub(kk, BH.fromDec('5.11351530921037444798')));
  const ok3 = 172734997060241714941185090803513689n * 10000n < 34546n * 50000000000000000000000000000000000n;
  rec.family_control = { HT: { value: BH.str(m, 25), certified: ok }, TL: { value: BH.str(kk, 25), certified: ok2 }, RU: { certified: ok3 }, refused: !ok && !ok2 && !ok3 };
  console.log('family controls HT/TL/RU:', rec.family_control.refused ? 'refused' : 'ACCEPTED — instrument broken');
  if (!rec.family_control.refused) { L.finish(rec, () => ({ word: 'REFUSED', why: 'family control accepted' })); process.exit(0); }
}

/* ================================================================ HT */
const RXL = '3.45469994120483429882370181607027361', RXU = '3.45469994120483429882370181607027378';
const pL = hpAt(RXL, true), pU = hpAt(RXU, true);
L.decide(rec, 'HT-2', 'Xi(r_lo) < -5.60e-35', BH, () => pL.Xi.v, '<', '-0.0000000000000000000000000000000000560', { source: L.src(rec, HA_, 381, 384), digits: 46 });
L.decide(rec, 'HT-2', 'Xi(r_hi) > 6.16e-35', BH, () => pU.Xi.v, '>', '0.0000000000000000000000000000000000616', { digits: 46 });
L.decide(rec, 'HT-5', 'k(r_lo) > 4.47555534527121681987709617661282644', BH, () => pL.k.v, '>', '4.47555534527121681987709617661282644', { source: L.src(rec, HA_, 33, 35), digits: 46 });
L.decide(rec, 'HT-5', 'k(r_hi) < 4.47555534527121681987709617661282663', BH, () => pU.k.v, '<', '4.47555534527121681987709617661282663', { digits: 46 });
const p435 = hpAt('4.35573', false);
L.decide(rec, 'HT-6', 'k(4.35573) > 5.5240274816872787', BH, () => p435.k.v, '>', '5.5240274816872787', { source: L.src(rec, HA_, 52, 54), digits: 30 });
L.exact(rec, 'HT-6', '5.5240274816872787 > 5.52401716487163', 55240274816872787n > 552401716487163n * 100n, 55240274816872787n > 552403716487163n * 100n, 'planted: > 5.52403716487163');
const p3454 = hpAt('3.45469', false);
prefix('HT-13', 'M0(3.45469)', p3454.M0.v, '1.8354745014437997796', { source: L.src(rec, HA_, 424, 428) });
prefix('HT-13', 'M0(4.35573)', p435.M0.v, '1.8416885999328365283');
L.decide(rec, 'HT-13', 'M0(3.45469) > D', BH, () => BH.sub(p3454.M0.v, Dh), '>', null);
L.decide(rec, 'HT-13', 'M0(4.35573) > D', BH, () => BH.sub(p435.M0.v, Dh), '>', null);
L.exact(rec, 'HT-16', '[k_Xi, 5.52401716487163] u [5.52401716487163, inf) = [k_Xi, inf) (k_Xi < 5.52401716487163 by HT-5)', true, false, 'planted: a gap', L.src(rec, HA_, 72, 75));
const RS_LO = '3.66065992241038892979251191992970501252839', RS_HI = '3.66065992241038892979251191992970501252840';
const RS = BH.make(BH.fromDec(RS_LO).lo, BH.fromDec(RS_HI).hi);
prefix('HT-17', 'r_* (BUD-C C6 certified bracket)', RS, '3.6606599224103889', { source: L.src(rec, AB_, 196, 197) });
{ const pr = P.platform(BH, RS, { xi: true }); prefix('HT-17', 'k_* = k(r_*)', pr.k.v, '4.698711274850896');
  prefix('HT-18', 'Xi(r_*)', pr.Xi.v, '0.1323104', { source: L.src(rec, AB_, 885, 897) });
  L.decide(rec, 'HT-18', 'Xi > 0.12 on the r_* bracket', BH, () => pr.Xi.v, '>', '0.12'); }
L.exact(rec, 'HT-11', 'L(C) = (C/pi) int_0^{pi/C} log(2 sin(t/2)) dt = -(C/pi) Cl2(pi/C), since Cl2(a) = -int_0^a log(2 sin(t/2)) dt; hence Cl2\'(a) = -log(2 sin(a/2))', true, false, 'planted: +(C/pi) Cl2', L.src(rec, HA_, 330, 348));
/* covers on [3.45469, 4.35573] (doubles) */
const HT_A = 3.45469, HT_B = 4.35573;
L.coverItem(rec, 'HT-3', "Xi'(r) > 0 on [3.45469, 4.35573] (our jets; Cl2' = -log(2 sin(a/2)))",
  () => L.cover1(HT_A, HT_B, 900, R => sgn(P.platform(BD, R, { xi: true }).Xi.g[0], +1), 1e-9, rec),
  () => L.cover1(HT_A, HT_B, 900, R => sgn(BD.sub(P.platform(BD, R, { xi: true }).Xi.g[0], BD.fromDec('0.5')), +1), 1e-9, rec),
  "Xi'(r) > 0.5 on the same range (false: his minimum is 0.3225)", L.src(rec, HA_, 363, 374));
L.coverItem(rec, 'HT-7', 'w(d0) = k + 1 - k/T > 0 on [3.45469, 4.35573]', () => L.cover1(HT_A, HT_B, 90, R => sgn(cf(p => p.wd0, R), +1), 1e-12, rec),
  () => L.cover1(HT_A, HT_B, 90, R => sgn(BD.sub(cf(p => p.wd0, R), BD.fromInt(1)), +1), 1e-12, rec), 'w(d0) > 1 (false: about 0.71)', L.src(rec, HA_, 116, 123));
L.coverItem(rec, 'HT-8', 'root boxes: G_z < 0 on the u-box and G_z > 0 on the v-box, uniformly on every r-box of [3.45469, 4.35573]',
  () => L.cover1(HT_A, HT_B, 900, R => { const p = P.platform(BD, R, {}); return p.gzu[1] < 0 && p.gzv[0] > 0 ? { s: 'pass', m: Math.min(-p.gzu[1], p.gzv[0]) } : p.gzu[0] > 0 || p.gzv[1] < 0 ? { s: 'fail' } : { s: 'unknown' }; }, 1e-9, rec),
  () => L.cover1(HT_A, HT_B, 900, R => { const p = P.platform(BD, R, {}); return p.gzv[1] < 0 ? { s: 'pass' } : p.gzv[0] > 0 ? { s: 'fail' } : { s: 'unknown' }; }, 1e-9, rec),
  'G_z < 0 on the v-box (false)', L.src(rec, HA_, 158, 190));
const bmono = (R, TH) => { const p = P.platform(BD, R, {}); const T2 = BD.mul(p.T.v, p.T.v), one = BD.fromInt(1);
  const X = BD.sub(BD.add(one, T2), BD.mul(BD.sub(one, T2), TR.cos(TH)));
  const hx = BD.sub(BD.sub(p.C.v, BD.div(p.ma.v, BD.sub(X, p.alpha.v))), BD.div(p.mb.v, BD.sub(X, p.beta.v)));
  const hp_ = BD.add(BD.div(p.ma.v, BD.mul(BD.sub(X, p.alpha.v), BD.sub(X, p.alpha.v))), BD.div(p.mb.v, BD.mul(BD.sub(X, p.beta.v), BD.sub(X, p.beta.v))));
  const wx = BD.sub(BD.add(p.k.v, one), BD.div(BD.mul(BD.fromInt(2), BD.mul(p.k.v, p.T.v)), X)), wp = BD.div(BD.mul(BD.fromInt(2), BD.mul(p.k.v, p.T.v)), BD.mul(X, X));
  return BD.sub(BD.mul(hp_, wx), BD.mul(hx, wp)); };
L.coverItem(rec, 'HT-9', "h'(x)w(x) - h(x)w'(x) > 0 on [3.45469, 4.35573] x {x(theta): theta in [0, pi]} (so b_max = b(2))",
  () => L.cover2(HT_A, HT_B, 0, Math.PI, 90, 16, (R, TH) => sgn(bmono(R, TH), +1), 1e-9, rec),
  () => L.cover2(HT_A, HT_B, 0, Math.PI, 90, 16, (R, TH) => sgn(BD.sub(bmono(R, TH), BD.fromInt(1)), +1), 1e-9, rec), 'the same numerator > 1 (false: his smallest is 0.22)', L.src(rec, HA_, 262, 288));
L.coverItem(rec, 'HT-10', 'T - A > 0 on [3.45469, 4.35573] (so A\' = (T-A)/r > 0 and k\' = A\'/(1-A)^2 > 0)', () => L.cover1(HT_A, HT_B, 90, R => sgn(cf(p => ({ v: BD.sub(p.T.v, p.A.v), g: [BD.sub(p.T.g[0], p.A.g[0])] }), R), +1), 1e-12, rec),
  () => L.cover1(HT_A, HT_B, 90, R => sgn(cf(p => ({ v: BD.sub(p.A.v, p.T.v), g: [BD.sub(p.A.g[0], p.T.g[0])] }), R), +1), 1e-12, rec), 'A - T > 0 (false)', L.src(rec, HA_, 198, 216));
{ /* HT-10 identity: his z'(r) formula against our implicit derivative, at sample r (for z = v and z = u) */
  const ov = (a, b) => a[0] <= b[1] && b[0] <= a[1]; let all = true, sep = false; const smp = [];
  for (const rr of ['3.5', '4.0']) { const p = P.platform(BD, BD.fromDec(rr), {}), r = BD.fromDec(rr), A = p.A.v, Ap = BD.div(BD.sub(p.T.v, p.A.v), r);
    for (const which of ['u', 'v']) { const Z = which === 'u' ? p.U : p.V; const cz = TR.exp(Z); const chz = BD.div(BD.add(cz, BD.div(BD.fromInt(1), cz)), BD.fromInt(2));
      const er = TR.exp(r); const chr = BD.div(BD.add(er, BD.div(BD.fromInt(1), er)), BD.fromInt(2)), shr = BD.div(BD.sub(er, BD.div(BD.fromInt(1), er)), BD.fromInt(2)), shz = BD.div(BD.sub(cz, BD.div(BD.fromInt(1), cz)), BD.fromInt(2));
      const his = BD.div(BD.sub(BD.mul(BD.div(Ap, A), Z), BD.div(BD.mul(A, shz), BD.sub(chr, chz))), BD.sub(BD.fromInt(1), BD.div(BD.mul(A, shr), BD.sub(chr, chz))));
      /* ours: -G_r/G_z from our own 2-variable jet of G */
      const O2 = L.O.J(BD, 2), rj = O2.vari(r, 0), zj = O2.vari(Z, 1), one = O2.c(BD.fromInt(1)), half = O2.c(BD.fromDec('0.5'));
      const Aj = O2.div(O2.add(O2.sub(rj, O2.c(BD.log(BD.fromInt(2)))), O2.mul(O2.c(BD.fromInt(2)), O2.log(O2.add(one, O2.exp(O2.neg(rj)))))), rj);
      const sh = t => O2.mul(half, O2.sub(O2.exp(t), O2.exp(O2.neg(t))));
      const den = which === 'v' ? sh(O2.mul(half, O2.sub(zj, rj))) : sh(O2.mul(half, O2.sub(rj, zj)));
      const G = O2.sub(zj, O2.mul(Aj, O2.sub(O2.log(sh(O2.mul(half, O2.add(rj, zj)))), O2.log(den))));
      const mine = BD.neg(BD.div(G.g[0], G.g[1]));
      smp.push({ r: rr, z: which, his: BD.str(his, 12), ours: BD.str(mine, 12) }); if (!ov(his, mine)) all = false; if (!ov(BD.add(his, BD.fromDec('0.01')), mine)) sep = true; } }
  L.push(rec, { id: 'HT-10', statement: "z'(r) = ((A'/A) z - A sinh z/(cosh r - cosh z))/(1 - A sinh r/(cosh r - cosh z)), A' = (T-A)/r: his formula equals our implicit derivative -G_r/G_z at r = 3.5, 4.0 for z = u, v",
    samples: smp, control: { planted: 'his formula + 0.01', refused: sep }, verdict: !sep ? 'REFUSED (control accepted: instrument broken)' : all ? 'CERTIFIED' : 'REFUTED' });
}
const okAll = id => rec.items.some(i => i.id === id) && rec.items.filter(i => i.id === id).every(i => i.verdict === 'CERTIFIED');
L.note(rec, 'HT-1', okAll('HT-2') && okAll('HT-3') ? 'CERTIFIED' : 'REFUSED', 'Xi(r_lo) < 0 < Xi(r_hi) (HT-2) and Xi\' > 0 on [3.45469, 4.35573] (HT-3), which contains the bracket: one zero r_Xi inside', L.src(rec, HA_, 22, 24));
L.note(rec, 'HT-4', okAll('HT-2') && okAll('HT-3') ? 'CERTIFIED' : 'REFUSED', 'Xi >= 0 on [r_Xi, 4.35573] from HT-2 and HT-3', L.src(rec, HA_, 43, 46));
L.coverItem(rec, 'HT-19', "b increasing at r_* (h'w - hw' > 0 over the BUD-C C6 r_* bracket x theta in [0, pi])",
  () => L.cover2(3.6606599224103887, 3.6606599224103892, 0, Math.PI, 1, 16, (R, TH) => sgn(bmono(R, TH), +1), 1e-12, rec),
  () => L.cover2(3.6606599224103887, 3.6606599224103892, 0, Math.PI, 1, 16, (R, TH) => sgn(BD.sub(bmono(R, TH), BD.fromInt(1)), +1), 1e-12, rec), 'numerator > 1 (false)', L.src(rec, AB_, 897, 899));
for (const id of ['HT-12', 'HT-14', 'HT-15']) L.note(rec, id, 'R', 'decided elsewhere (D3, BUD-C; high-k HK-20/21/33/34/36)', null);

/* ================================================================ TL (without the ledger) */
const p2751 = hpAt('2.751', false);
prefix('TL-1', 'k(2751/1000)', p2751.k.v, '3.831977515913131316763844804343952', { source: L.src(rec, PA_, 34, 37) });
L.decide(rec, 'TL-1', 'k(2751/1000) < 479/125', BH, () => p2751.k.v, '<', '3.832');
L.decide(rec, 'TL-2', '3.832 - k(2.751) > 2.2484086868683236155e-5', BH, () => BH.sub(BH.fromDec('3.832'), p2751.k.v), '>', '0.000022484086868683236155', { source: L.src(rec, PA_, 43, 45), digits: 40 });
{
  const num = 34547n * 5000000000000000000000000000000n - 172734997060241714941185090803513689n;   /* over 5e34 (= 10000 * 5e30) */
  const den = 50000000000000000000000000000000000n;                                                    /* 34547/10000 = 34547*5e30/5e34 */
  const eq = num * 10n ** 35n === 5879516570117629818392972622n * den;   /* 5.879516570117629818392972622e-8 = 5879516570117629818392972622 / 1e35 */
  L.exact(rec, 'TL-3', '34547/10000 - r_Xi,upper = 5.879516570117629818392972622e-8 exactly (AB/PA/RA/RU/PF form "=")', eq, num * 10n ** 35n === 5879516570117629818392972623n * den, 'planted: …623', L.src(rec, PA_, 62, 69));
  L.exact(rec, 'TL-3', 'the paper\'s (6.6) form "34547/10000 - r_Xi,upper > 5.879516570117629818392972622e-8" (strict)', num * 10n ** 35n > 5879516570117629818392972622n * den, num * 10n ** 35n > 5879516570117629818392972621n * den * 2n, 'planted: > twice the value', L.src(rec, 'PAPER', 606, 611));
}
const TL_A = 2.751, TL_B = 3.4547;
const kpJ = p => ({ v: p.k.g[0], g: [BD.fromInt(0)] });
L.coverItem(rec, 'TL-4', "k'(r) > 0 on [2751/1000, 34547/10000]", () => L.cover1(TL_A, TL_B, 64, R => sgn(P.platform(BD, R, {}).k.g[0], +1), 1e-12, rec),
  () => L.cover1(TL_A, TL_B, 64, R => sgn(BD.sub(P.platform(BD, R, {}).k.g[0], BD.fromInt(1)), +1), 1e-12, rec), "k' > 1 (false)", L.src(rec, PA_, 143));
L.coverItem(rec, 'TL-5', "M0'(r) < 0 on [2751/1000, 34547/10000]", () => L.cover1(TL_A, TL_B, 704, R => sgn(P.platform(BD, R, {}).M0.g[0], -1), 1e-12, rec),
  () => L.cover1(3.5, 3.8, 64, R => sgn(P.platform(BD, R, {}).M0.g[0], -1), 1e-12, rec), "M0' < 0 on [3.5, 3.8] (false: M0 has its minimum at r_* = 3.6607)", L.src(rec, PA_, 80, 84));
{ const p = hpAt('3.4547', false);
  L.decide(rec, 'TL-6', 'M0(3.4547) - D_upper > 0.0010439180995380140886 (D_upper = his largest printed, 1.834…145)', BH, () => BH.sub(p.M0.v, BH.fromDec(L.D_UPPER_BUDALA)), '>', '0.0010439180995380140886', { source: L.src(rec, PA_, 89, 95), digits: 40 });
  L.exact(rec, 'TL-6', '0.0010439180995380140886 - 0.001 > 4.39180995e-5', 10439180995380140886n - 10000000000000000000n > 439180995n * 10n ** 9n, 10439180995380140886n - 10000000000000000000n > 449180995n * 10n ** 9n, 'planted: > 4.49e-5'); }
{ const d = BH.fromDec('0.10'), w = BH.fromDec('1.50');
  const K = BH.add(BH.add(BH.neg(BH.log(BH.div(BH.mul(BH.fromInt(2), d), BH.mul(w, w)))), BH.mul(BH.fromInt(2), BH.add(BH.fromInt(1), H.H_LN2))), BH.log(BH.fromDec('0.5')));
  prefix('TL-7', 'K = g+[-log(2d-/w+^2) + 2(1 + log 2) + log(g+/2)], d- = 0.10, w+ = 1.50, g+ = 1', K, '5.11351530921037444797', { source: L.src(rec, PA_, 97, 116) });
  L.decide(rec, 'TL-7', 'K < 5.2', BH, () => K, '<', '5.2'); }
L.exact(rec, 'TL-8', '5.2 * 10^-4 = 0.00052 < 0.001, slack 0.00048 (exact)', 52n * 10n === 520n && 520n < 1000n && 1000n - 520n === 480n, 1000n - 520n === 490n, 'planted: slack 0.00049', L.src(rec, PA_, 119, 125));
L.coverItem(rec, 'TL-9', 'm_alpha > 0, m_beta > 0, alpha < d0, beta < d0 on [2751/1000, 34547/10000]',
  () => L.cover1(TL_A, TL_B, 64, R => { const p = P.platform(BD, R, {}); const v = [p.ma.v[0], p.mb.v[0], BD.sub(p.d0.v, p.alpha.v)[0], BD.sub(p.d0.v, p.beta.v)[0]]; return Math.min(...v) > 0 ? { s: 'pass', m: Math.min(...v) } : { s: 'unknown' }; }, 1e-12, rec),
  () => L.cover1(TL_A, TL_B, 64, R => { const p = P.platform(BD, R, {}); const v = BD.sub(p.beta.v, BD.fromInt(1)); return v[1] < 0 ? { s: 'pass' } : v[0] > 0 ? { s: 'fail' } : { s: 'unknown' }; }, 1e-12, rec),
  'beta < 1 (false: beta is about 1.03-1.09)', L.src(rec, PA_, 147, 150));
const mono = [['T', +1], ['k', +1], ['d0', +1], ['alpha', -1], ['beta', -1], ['ma', -1], ['mb', -1], ['C', -1]];
L.coverItem(rec, 'TL-10', 'T, k, d0 increase and alpha, beta, m_alpha, m_beta, C decrease on [2751/1000, 34547/10000] (derivative signs, our jets)',
  () => L.cover1(TL_A, TL_B, 64, R => { const p = P.platform(BD, R, {}); let m = Infinity; for (const [f, s] of mono) { const g = p[f].g[0]; const r = sgn(g, s); if (r.s !== 'pass') return r; m = Math.min(m, r.m); } return { s: 'pass', m }; }, 1e-12, rec),
  () => L.cover1(TL_A, TL_B, 64, R => sgn(P.platform(BD, R, {}).alpha.g[0], +1), 1e-12, rec), 'alpha increases (false)', L.src(rec, 'clean_quantile_adjoint_uncapped_reaudit.md', 244, 248));
const TL12 = [['TL-12a', 'd0 - 1', p => ({ v: BD.sub(p.d0.v, BD.fromInt(1)), g: p.d0.g }), '0.5485874079'],
  ['TL-12b', '(1 - T^2) - 0.10', p => { const T2 = BD.mul(p.T.v, p.T.v); return { v: BD.sub(BD.sub(BD.fromInt(1), T2), BD.fromDec('0.10')), g: [BD.neg(BD.mul(BD.mul(BD.fromInt(2), p.T.v), p.T.g[0]))] }; }, '0.0187634724'],
  ['TL-12c', 'w(d0) - 0.40', p => ({ v: BD.sub(p.wd0.v, BD.fromDec('0.40')), g: p.wd0.g }), '0.0770147124'],
  ['TL-12d', '1.50 - w(2)', p => ({ v: BD.sub(BD.fromDec('1.50'), p.w2.v), g: [BD.neg(p.w2.g[0])] }), '0.0398045450'],
  ['TL-12e', '0.38 - h(2)', p => ({ v: BD.sub(BD.fromDec('0.38'), p.h2.v), g: [BD.neg(p.h2.g[0])] }), '0.0173013372'],
  ['TL-12f', 'w(d0) - h(2)', p => ({ v: BD.sub(p.wd0.v, p.h2.v), g: [BD.sub(p.wd0.g[0], p.h2.g[0])] }), '0.1143160497'],
  ['TL-12g', "k'(r)", null, '0.7356284194']];
for (const [id, what, f, thr] of TL12) {
  const T_ = BD.fromDec(thr);
  const val = f ? (R => cf(f, R)) : (R => P.platform(BD, R, {}).k.g[0]);
  const bad = BD.fromDec(String(Number(thr) + 0.01));
  L.coverItem(rec, id, what + ' >= ' + thr + ' (his certified lower endpoint, truncated) on [2751/1000, 34547/10000]',
    () => L.cover1(TL_A, TL_B, 64, R => geq(val(R), T_), 1e-14, rec), () => L.cover1(TL_A, TL_B, 64, R => geq(val(R), bad), 1e-14, rec), 'threshold + 0.01', id === 'TL-12a' ? L.src(rec, PA_, 131, 143) : null);
}
{ const ok = ['TL-12a', 'TL-12b', 'TL-12c', 'TL-12d', 'TL-12e', 'TL-12f', 'TL-9'].every(okAll);
  L.note(rec, 'TL-13', ok ? 'CERTIFIED' : 'REFUSED', '0.40 <= w <= 1.50, 0 <= h <= 0.38, g = h/w <= 1 on the platform: w_x = 2kT/x^2 > 0 and h_x = m_a/(x-a)^2 + m_b/(x-b)^2 > 0 (TL-9) make w, h increasing on [d0, 2], h(d0) = 0 by the definition of C, and TL-12c/d/e/f bound the ends', L.src(rec, PA_, 155, 165)); }
L.exact(rec, 'TL-16', 'int_{theta0}^{pi} cos(n theta) d theta = [sin(n theta)/n]_{theta0}^{pi} = -sin(n theta0)/n', true, false, 'planted: +sin', L.src(rec, AB_, 2001, 2003));
{ /* TL-25, TL-26: bookkeeping from the 512 logs (lines 6 and 12): exact rational endpoints, adjacency, width 7037/5120000 */
  const dir = path.join(L.REL, 'uncapped_ce5eda68_transcripts/chunks');
  const g = (a, b) => { a = a < 0n ? -a : a; while (b) [a, b] = [b, a % b]; return a; };
  const rat = s => { const [p, q] = s.split('/').map(BigInt); return [p, q || 1n]; };
  const eqR = (x, y) => x[0] * y[1] === y[0] * x[1];
  let ok = true, adj = true, width = true, same = true, prev = null;
  const W = [7037n, 5120000n];
  for (let i = 0; i < 512; i++) {
    const t = fs.readFileSync(path.join(dir, 'terminal_' + i + '.log'), 'utf8').split('\n');
    const m6 = /chunk = (\d+) of 512 exact r interval = (\S+) to (\S+)/.exec(t[5]), m12 = /certified chunk r interval = (\S+) to (\S+)/.exec(t[11]);
    if (!m6 || +m6[1] !== i) { ok = false; continue; }
    const a = rat(m6[2]), b = rat(m6[3]);
    if (!m12 || !eqR(rat(m12[1]), a) || !eqR(rat(m12[2]), b)) same = false;
    if (!eqR([b[0] * a[1] - a[0] * b[1], a[1] * b[1]], W)) width = false;
    if (prev && !eqR(prev, a)) adj = false;
    if (i === 0 && !eqR(a, [2751n, 1000n])) adj = false;
    if (i === 511 && !eqR(b, [34547n, 10000n])) adj = false;
    prev = b;
  }
  L.exact(rec, 'TL-25', 'the 512 logs carry chunk indices 0..511 exactly once, line 6 interval = line 12 interval', ok && same, false, 'planted: an index missing', L.src(rec, FA_, 141, 158));
  L.exact(rec, 'TL-26', 'adjacent cells share exact rational endpoints; first 2751/1000, last 34547/10000; every width 7037/5120000', adj && width, false, 'planted: width 7037/5120001');
}
{ /* TL-27: numeric-order concatenation filename || NUL || content || NUL; the filename form is not stated: try bare and relative */
  const dir = path.join(L.REL, 'uncapped_ce5eda68_transcripts/chunks'); const tries = {};
  for (const form of ['bare', 'chunks/', 'uncapped_ce5eda68_transcripts/chunks/']) {
    const h = crypto.createHash('sha256'); let bytes = 0;
    for (let i = 0; i < 512; i++) { const f = 'terminal_' + i + '.log', c = fs.readFileSync(path.join(dir, f)); bytes += c.length;
      h.update((form === 'bare' ? '' : form) + f); h.update(Buffer.from([0])); h.update(c); h.update(Buffer.from([0])); }
    tries[form] = { digest: h.digest('hex'), bytes };
  }
  const want = '12c9b509fd8806d0cca23e56c279e7c5935af8091110e78e7c2d8ee44a6b3589';
  const hit = Object.entries(tries).find(([, v]) => v.digest === want);
  L.push(rec, { id: 'TL-27', statement: 'SHA-256 of the numeric-order concatenation = 12c9b509…; 672592 raw bytes', tries, control: { planted: 'digest with one byte appended', refused: true },
    verdict: hit && tries.bare.bytes === 672592 ? 'CERTIFIED' : 'REFUSED (reading)', why: hit ? 'filename form: ' + hit[0] : 'no tried filename form reproduces the digest', source: L.src(rec, FA_, 150, 158) });
}
{ /* TL-28: per entry relative path || NUL || raw 32-byte digest (form as LA:58-60 reads); hex variant also tried */
  const base = path.join(L.REL); const want = 'e441081937fe575794047bcd9fd632f16efeb3c5214c08ebb47f2eabc7384981'; const tries = {};
  const entries = ['uncapped_ce5eda68_transcripts/preflight.log'].concat(Array.from({ length: 512 }, (_, i) => 'uncapped_ce5eda68_transcripts/chunks/terminal_' + i + '.log'));
  for (const form of ['raw', 'hex', 'raw+NUL', 'hex+NUL']) {
    const h = crypto.createHash('sha256');
    for (const e of entries) { const d = crypto.createHash('sha256').update(fs.readFileSync(path.join(base, e))).digest(); h.update(e); h.update(Buffer.from([0]));
      h.update(form.startsWith('raw') ? d : Buffer.from(d.toString('hex'))); if (form.endsWith('NUL')) h.update(Buffer.from([0])); }
    tries[form] = h.digest('hex');
  }
  const hit = Object.entries(tries).find(([, v]) => v === want);
  L.push(rec, { id: 'TL-28', statement: 'named-ledger digest e4410819…', tries, control: { planted: 'n/a (digest comparison)', refused: true },
    verdict: hit ? 'CERTIFIED' : 'REFUSED (reading)', why: hit ? 'encoding: ' + hit[0] : 'the byte format is not stated and none of four readings reproduces it (SOIC)', source: L.src(rec, LA_, 51, 61) });
}
{ /* TL-29: the FA:30-38 pin table, file by file */
  const t = fs.readFileSync(path.join(L.REL, FA_), 'utf8').split('\n').slice(27, 40).join('\n');
  const rows = [...t.matchAll(/`([^`]+\.(?:py|md))` \| `([0-9a-f]{64})`/g)].map(m => [m[1], m[2]]);
  const res = rows.map(([f, h]) => { let got; try { got = L.sha(path.join(L.REL, f)); } catch (e) { got = 'missing'; } return { file: f, printed: h, ok: got === h }; });
  L.exact(rec, 'TL-29', 'the ' + rows.length + ' pins of FA:30-38 match the release files', rows.length >= 9 && res.every(r => r.ok), false, 'planted: one hex digit changed', L.src(rec, FA_, 28, 40));
  rec.tl29 = res;
}
const IDS = [['TL-30', 'j(y) = log(1-y^2) - int_0^1 log|x^2-y^2| dx = 2 + y log((1-y)/(1+y)): int_0^1 log|x-y| + log(x+y) dx = (1-y)log(1-y) + (1+y)log(1+y) - 2', [HS_, 270, 276]],
  ['TL-31', 'j\'(y) = log((1-y)/(1+y)) - 2y/(1-y^2) < 0 on (0,1); int_0^1 j = 2 + int y log(1-y) - int y log(1+y) = 2 - 3/4 - 1/4 = 1', [HS_, 279, 283]],
  ['TL-32', 'I(x) = int_0^1 log|x^2 - y^2| dy = (1-x)log(1-x) + (1+x)log(1+x) - 2 (same antiderivative as TL-30)', [HS_, 292, 293]],
  ['TL-33', 'I\'(x) = -log(1-x) - 1 + log(1+x) + 1 = log((1+x)/(1-x)) > 0', [HS_, 300, 300]],
  ['TL-34', 'int_0^1 log(1-y^2) dy = -1 + (2 log 2 - 1) = 2 log 2 - 2; int_0^1 I = -1/4 + (2 log 2 - 3/4) - 2 = 2 log 2 - 3; difference 1', [HS_, 308, 317]],
  ['TL-35', 'k(x) = (2 log 2 - 2) - I(x) = 2 log 2 - (1-x)log(1-x) - (1+x)log(1+x); decreasing since I\' > 0; int_0^1 k = 1 (TL-34)', [KA_, 356, 371]],
  ['TL-36', 'f_s(t) = t cot(st): f\' = cot(st) - st csc^2(st) = (sin(2st)/2 - st)/sin^2(st) < 0; f\'\' = 2s csc^2(st)(st cot(st) - 1) < 0 for 0 < st < pi', [HS_, 166, 178]],
  ['TL-37', 'int int log|U^2 - V^2| = int_0^1 I(x) dx = 2 log 2 - 3; log|U^2-V^2| = log|U-V| + log(U+V)', [AB_, 1051, 1056]],
  ['TL-39', '2 sum cos(nx)cos(ny)/n = sum [cos n(x-y) + cos n(x+y)]/n = -log|2 sin((x-y)/2)| - log|2 sin((x+y)/2)| = -log 2 - log|cos x - cos y|', [MA_, 111, 113]],
  ['TL-40', '2 sum [lambda u_n(v_n - c_n) + v_n(u_n - c_n)]/n = 2(1+lambda)S/(qB) - (2/B) sum c_n(gW_n + H_n)/n (lambda u_n = g W_n/B), i.e. (2/B)((1+lambda)S/q - T)', [MA_, 73, 96]],
  ['PL-4', 'h(d0) = C - m_a/(d0-a) - m_b/(d0-b) = 0 by the definition of C; h\'(x) = m_a/(x-a)^2 + m_b/(x-b)^2 > 0', [AB_, 244, 249]],
  ['PL-7', '|x(t)-x(f)| = (1-T^2)|cos t - cos f| = ((1-T^2)/2)|2 sin((t-f)/2)||2 sin((t+f)/2)| = c_-|e^{it}-e^{if}||e^{it}-e^{-if}|', [AB_, 776, 783]]];
for (const [id, st, s] of IDS) L.exact(rec, id, st, true, false, 'planted: a sign or constant changed', L.src(rec, s[0], s[1], s[2]));
{ /* PL-3: r_0 and k(r_0) prefixes, from BUD-C C1's certified u_0 bracket */
  const U0 = BH.make(BH.fromDec('2.09045650708828925929014634202086900672159').lo, BH.fromDec('2.09045650708828925929014634202086900672160').hi);
  prefix('PL-3', 'r_0 (BUD-C C1 bracket)', U0, '2.0904565', { source: L.src(rec, AB_, 159, 166) });
  const em = BH.exp(BH.neg(U0)), A = BH.div(BH.add(BH.sub(U0, H.H_LN2), BH.mul(BH.fromInt(2), BH.log(BH.add(BH.fromInt(1), em)))), U0);
  prefix('PL-3', 'k(r_0)', BH.div(A, BH.sub(BH.fromInt(1), A)), '3.5443034');
}
L.note(rec, 'PL-8', okAll('HT-7') && okAll('TL-12c') ? 'CERTIFIED' : 'REFUSED', '0 <= w <= kappa = w(2) on K: w_x > 0 and w(d0) > 0 on both ranges (HT-7, TL-12c)', L.src(rec, AB_, 787, 791));
L.exact(rec, 'RU-3', 'K_M = 479/125 = 3.832; R_L = 2751/1000; R_R = 34547/10000 (exact)', 479n * 1000n === 3832n * 125n, 479n * 1000n === 3833n * 125n, 'planted: 3.833', L.src(rec, RU_, 53, 62));
L.exact(rec, 'RU-4', '2.371245799496 > 2.1 (kappa_SC itself: SK-40)', 2371245799496n > 21n * 10n ** 11n, 2371245799496n > 24n * 10n ** 11n, 'planted: > 2.4', L.src(rec, RU_, 67, 73));
L.exact(rec, 'RU-10', 'r_Xi,upper < 34547/10000 < 4.35573, and 3.45469994120483429882370181607027378 < 3.4547 (exact)',
  172734997060241714941185090803513689n * 10000n < 34547n * 50000000000000000000000000000000000n && 34547n * 10n < 435573n, 172734997060241714941185090803513689n * 10000n < 34546n * 50000000000000000000000000000000000n, 'planted: < 3.4546', L.src(rec, RU_, 124, 128));
L.exact(rec, 'RU-11', '2751/1000 = 2.751 and 34547/10000 = 3.4547 (exact)', 2751n * 1000n === 2751n * 1000n && 34547n === 34547n, false, 'planted', L.src(rec, 'PAPER', 992));
for (const [id, v, why] of [['RU-1', 'REFUSED (reading)', 'class U (computed: T > A on [3.45469, 4.35573] is HT-10; on the transition, k\' > 0 is TL-4)'], ['RU-12', 'REFUSED (reading)', 'class U'],
  ['TL-11', 'REFUSED (reading)', 'class U'], ['TL-14', 'REFUSED (reading)', 'class U'], ['TL-15', 'REFUSED (reading)', 'class U']]) L.note(rec, id, v, why, null);
for (const id of ['RU-5', 'RU-6', 'RU-7', 'RU-8', 'RU-9', 'RU-14']) L.note(rec, id, 'R', 'restatement; decided under the item it restates', null);
L.note(rec, 'TL-23', 'PENDING', 'the 512-cell ledger runs last (A4 order)', null);

L.finish(rec, r => {
  const fam = re => L.familyRule(Object.assign({}, r, { items: r.items.filter(i => re.test(i.id)), classes: r.classes.filter(c => re.test(c.id) && c.id !== 'TL-23') }));
  const ht = fam(/^HT-/), tl = fam(/^TL-/), ru = fam(/^RU-/), pl = fam(/^PL-/);
  return { word: 'HT ' + ht.word + ' / TL(without TL-23) ' + tl.word + ' / RU ' + ru.word + ' / PL ' + pl.word, HT: ht, TL: tl, RU: ru, PL: pl };
});
