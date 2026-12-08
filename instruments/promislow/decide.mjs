#!/usr/bin/env node
/*
 * SPDX-License-Identifier: MIT
 *
 * instruments/promislow/decide.mjs -- decider B of the pre-registered exact check
 * corpus/promislow-unit/preregistration.json (registered 2026-12-08T12:42:00Z).
 *
 * MIT License
 *
 * Copyright (c) 2026 the cert-machine authors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy of this software and
 * associated documentation files (the "Software"), to deal in the Software without restriction,
 * including without limitation the rights to use, copy, modify, merge, publish, distribute,
 * sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all copies or
 * substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT
 * NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
 * NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES
 * OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
 * CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 *
 * PROVENANCE (clean room). Written by a clean-room agent from four inputs only: the pre-registration
 * (corpus/promislow-unit/preregistration.json), the certificate (corpus/promislow-unit/sources/
 * integral-pair.json), the paper's LaTeX (corpus/promislow-unit/sources/main.tex) and a pdftotext copy
 * of the paper (C. O'Neill and Astra, "The unit conjecture fails for integral group rings", 27 November
 * 2026). Decider A (instruments/promislow/decide.py) was not read; no program of the paper's authors
 * was read, fetched or run. The group multiplication is derived at run time from the paper's affine
 * action; no multiplication table is copied from anywhere. Node.js >= 20, no dependencies.
 *
 * CONVENTIONS (also printed in the "choices" object of the output):
 *  - P is modelled by normal forms x^i y^j z^k r, r in {1, a, b, ab} (indices 0, 1, 2, 3), with
 *    x = a^2, y = b^2, z = (ab)^2. The multiplication is derived from the affine action
 *    a(xi) = diag(1,-1,-1) xi + (1,1,0), b(xi) = diag(-1,1,-1) xi + (0,1,1): a group element acts as an
 *    affine map, products are compositions (g h)(xi) = g(h(xi)), and x^i y^j z^k r is the map
 *    "translate by i*T_x + j*T_y + k*T_z after r", with T_x, T_y, T_z the translation parts of the
 *    computed maps a o a, b o b and (a o b) o (a o b). From that action the program computes the
 *    conjugation signs sigma_r (r t r^-1 for t in {x, y, z}) and the products of coset representatives
 *    r1 r2 = t r''; the product of normal forms is (t1 r1)(t2 r2) = t1 sigma_r1(t2) (r1 r2). That rule is
 *    checked against direct composition of affine maps on a grid.
 *  - Z[P] elements are sparse maps from packed normal forms to BigInt. Exponents are JavaScript safe
 *    integers packed into one key below 2^30 (|i|, |j| < 512, |k| < 128, checked before every product);
 *    every coefficient is a BigInt; no fractional number enters any decision (wall-clock seconds are
 *    reported, never decided on).
 *  - Coefficient polynomials: X = s_1 + s_a a + s_b b + s_ab ab, the S-coefficient on the LEFT of r.
 *  - The letters are built from Section 3 as transcribed here (vertices (a,x,y) and (b,y,x),
 *    P_m, Q_m, E(c) = P_m(t) + Q_m(t) c h, the phases, N+ = t^-4d E(c1)...E(c8),
 *    N- = t^-4d E(-c8)...E(-c1), F = t^-d Phi_m(t)); the certificate's vertices and phases are compared
 *    with that transcription (certificate vertex triple read as [m, h, k]; phase pair read as
 *    [sign, exponent] meaning sign * v0^exponent).
 *  - Words: letters 1, 2, 3 = A1, A2, B, a negative entry is the inverse; [X, Y] = X Y X^-1 Y^-1.
 *  - D3: for (F, L) in (F1, A1), (F2, A2), (F3, B), C = C_L = E(c1)E(c2)E(c3)E(c4) of L's own type,
 *    F^4 C^-1 = t^-4d E(-c4)E(-c3)E(-c2)E(-c1). "plus": X = C^-1 W_i C with W_i = A_i B A_i^-1 B^-1;
 *    "minus": X = C^-1 W_i^-1 C with W_i^-1 = B A_i B^-1 A_i^-1. Each letter is its integer numerator
 *    over its own F^4 with no cancellation, X = N / (F^alpha G), alpha = 4 * (number of factors,
 *    C^-1 included, whose prime is F), G = product of the other primes' powers (otherPowers lists G's
 *    exponents; the entry of F itself is 0). "holds": every coefficient polynomial of N - F^alpha G
 *    is divisible by F^(alpha+1) in S, decided by exact division by the monic Phi_m(t)^(alpha+1) in
 *    the variable t (x for F1, F2; y for F3) with the other variables and r as labels.
 *  - D4: syllables are maximal runs of letters of one vertex; a syllable's screw coefficient is the
 *    coefficient (on the left) of h in the product of its letters' numerators; it is transformed by
 *    sigma of the product of the generators h of the syllables to its left; lexicographic order on
 *    (exponent of x, exponent of y); D = F1^80 F2^64 F3^112 (exponents = 4 * letter counts).
 *  - D5: rho(Y) is the matrix of right multiplication by Y on the left S-module R with basis
 *    (1, a, b, ab), row-vector convention: s(X Y) = s(X) rho(Y), rho(Y)[r][r''] = s_r''(r Y); then
 *    rho(Y1 Y2) = rho(Y1) rho(Y2). Entries are evaluated at the point; s(u) = first row of
 *    rho(N_u) / D. chi(a) = -1, chi(b) = 1, chi(x) = chi(y) = chi(z) = 1, so chi flips the sign of the
 *    coefficients at r in {a, ab}. F_27 = F_3[s]/(s^3 - s - 1); field elements are reported as
 *    [c0, c1, c2] for c0 + c1 s + c2 s^2.
 *  - Cap: one hour of wall clock for the whole run; a step that would pass it is stopped and reported
 *    as REFUSED in extra.refused.
 */

import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HERE, '..', '..');
const CERT_PATH = resolve(ROOT, 'corpus', 'promislow-unit', 'sources', 'integral-pair.json');
const CERT_SHA256_PREREGISTERED = 'f55475af6d5f7436818fff52c19167152d9cdc41f4abfb4cc3fff949beb6cbcc';

// ------------------------------------------------------------------------------------------------
// clock and cap
// ------------------------------------------------------------------------------------------------
const T0 = process.hrtime.bigint();
const RUN_STARTED_UTC = new Date().toISOString();
const CAP_NS = 3600n * 1000000000n;
class CapError extends Error {}
let tickCount = 0;
function capTick(n) {
  tickCount += n;
  if (tickCount >= 1000000) {
    tickCount = 0;
    if (process.hrtime.bigint() - T0 > CAP_NS) throw new CapError('one-hour cap reached');
  }
}
function capCheck() {
  if (process.hrtime.bigint() - T0 > CAP_NS) throw new CapError('one-hour cap reached');
}
const secondsSince = (t) => Math.round(Number(process.hrtime.bigint() - t) / 1e6) / 1e3; // report only

// ------------------------------------------------------------------------------------------------
// Section 2: affine maps with diagonal linear part (the generators' linear parts are diagonal, and
// diagonal matrices are closed under products and inverses)
// ------------------------------------------------------------------------------------------------
const aff = (M, t) => ({ M, t });
const affCompose = (g, h) => aff([0, 1, 2].map((c) => g.M[c] * h.M[c]), [0, 1, 2].map((c) => g.M[c] * h.t[c] + g.t[c]));
const affInverse = (g) => aff(g.M.slice(), [0, 1, 2].map((c) => -g.M[c] * g.t[c]));
const affEq = (g, h) => [0, 1, 2].every((c) => g.M[c] === h.M[c] && g.t[c] === h.t[c]);
const eqVec = (u, v) => u.length === v.length && u.every((x, i) => x === v[i]);
const AFF_ID = aff([1, 1, 1], [0, 0, 0]);
const AFF_A = aff([1, -1, -1], [1, 1, 0]); // a(xi) = diag(1,-1,-1) xi + (1,1,0)
const AFF_B = aff([-1, 1, -1], [0, 1, 1]); // b(xi) = diag(-1,1,-1) xi + (0,1,1)
const REP_NAMES = ['1', 'a', 'b', 'ab'];

function deriveGroup() {
  const facts = {};
  const AX = affCompose(AFF_A, AFF_A);
  const BY = affCompose(AFF_B, AFF_B);
  const AB = affCompose(AFF_A, AFF_B);
  const ABZ = affCompose(AB, AB);
  const isTrans = (g) => g.M.every((m) => m === 1);
  facts.xyzAreTranslations = isTrans(AX) && isTrans(BY) && isTrans(ABZ);
  facts.translationVectors = { x: AX.t, y: BY.t, z: ABZ.t };
  facts.translationVectorsAsStatedInPaper = eqVec(AX.t, [2, 0, 0]) && eqVec(BY.t, [0, 2, 0]) && eqVec(ABZ.t, [0, 0, -2]);
  const TX = AX.t, TY = BY.t, TZ = ABZ.t;
  const axisAligned = TX[1] === 0 && TX[2] === 0 && TY[0] === 0 && TY[2] === 0 && TZ[0] === 0 && TZ[1] === 0
    && TX[0] !== 0 && TY[1] !== 0 && TZ[2] !== 0;
  if (!facts.xyzAreTranslations || !axisAligned) throw new Error('x, y, z are not axis-aligned translations in the affine action');
  const REPS = [AFF_ID, AFF_A, AFF_B, AB];
  let distinct = true;
  for (let p = 0; p < 4; p++) for (let q = p + 1; q < 4; q++) if (eqVec(REPS[p].M, REPS[q].M)) distinct = false;
  facts.repsHaveDistinctLinearParts = distinct;
  if (!distinct) throw new Error('coset representatives do not have distinct linear parts');
  // the defining relations as affine maps
  const Ainv = affInverse(AFF_A), Binv = affInverse(AFF_B);
  facts.affineRelation1 = affEq(affCompose(affCompose(Binv, AX), AFF_B), affInverse(AX)); // b^-1 a^2 b = a^-2
  facts.affineRelation2 = affEq(affCompose(affCompose(Ainv, BY), AFF_A), affInverse(BY)); // a^-1 b^2 a = b^-2

  const toAff = ([i, j, k, r]) => aff(REPS[r].M.slice(), [0, 1, 2].map((c) => REPS[r].t[c] + i * TX[c] + j * TY[c] + k * TZ[c]));
  const fromAff = (g) => {
    const r = REPS.findIndex((R) => eqVec(R.M, g.M));
    if (r < 0) throw new Error('linear part outside {1, a, b, ab}');
    const d = [0, 1, 2].map((c) => g.t[c] - REPS[r].t[c]);
    const i = d[0] / TX[0], j = d[1] / TY[1], k = d[2] / TZ[2];
    if (!Number.isInteger(i) || !Number.isInteger(j) || !Number.isInteger(k)) throw new Error('translation part outside the lattice of T');
    return [i + 0, j + 0, k + 0, r];
  };
  const basis = [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0]];
  const SIG = [];
  for (let r = 0; r < 4; r++) {
    const s = [];
    for (let c = 0; c < 3; c++) {
      const img = fromAff(affCompose(affCompose(REPS[r], toAff(basis[c])), affInverse(REPS[r])));
      if (img[3] !== 0) throw new Error('conjugate of a translation is not a translation');
      for (let c2 = 0; c2 < 3; c2++) if (c2 !== c && img[c2] !== 0) throw new Error('conjugation is not diagonal on T');
      if (Math.abs(img[c]) !== 1) throw new Error('conjugation is not +-1 on T');
      s.push(img[c]);
    }
    SIG.push(s);
  }
  const PROD = [];
  for (let r1 = 0; r1 < 4; r1++) {
    PROD.push([]);
    for (let r2 = 0; r2 < 4; r2++) PROD[r1].push(fromAff(affCompose(REPS[r1], REPS[r2])));
  }
  return { facts, TX, TY, TZ, REPS, toAff, fromAff, SIG, PROD };
}

function makeModel(SIG, PROD) {
  const mul = (g, h) => {
    const s = SIG[g[3]], p = PROD[g[3]][h[3]];
    return [g[0] + s[0] * h[0] + p[0], g[1] + s[1] * h[1] + p[1], g[2] + s[2] * h[2] + p[2], p[3]];
  };
  const inv = (g) => {
    const r = g[3], s = SIG[r], p = PROD[r][r];
    if (p[3] !== 0) throw new Error('r^2 is not in T');
    return [s[0] * (-g[0] - p[0]) + 0, s[1] * (-g[1] - p[1]) + 0, s[2] * (-g[2] - p[2]) + 0, r];
  };
  const pow = (g, n) => {
    let base = n >= 0 ? g : inv(g);
    let res = [0, 0, 0, 0];
    for (let q = 0; q < Math.abs(n); q++) res = mul(res, base);
    return res;
  };
  return { SIG, PROD, mul, inv, pow };
}

const GA = [0, 0, 0, 1], GB = [0, 0, 0, 2], GX = [1, 0, 0, 0], GY = [0, 1, 0, 0], GZ = [0, 0, 1, 0], GE = [0, 0, 0, 0];
const geq = (g, h) => g[0] === h[0] && g[1] === h[1] && g[2] === h[2] && g[3] === h[3];

function relationsReport(M) {
  const rep = {};
  const ab = M.mul(GA, GB);
  rep.abIsRepresentative = geq(ab, [0, 0, 0, 3]);
  rep.aSquaredIsX = geq(M.mul(GA, GA), GX);
  rep.bSquaredIsY = geq(M.mul(GB, GB), GY);
  rep.abSquaredIsZ = geq(M.mul(ab, ab), GZ);
  const a2 = M.mul(GA, GA), b2 = M.mul(GB, GB);
  rep.relation1 = geq(M.mul(M.mul(M.inv(GB), a2), GB), M.mul(M.inv(GA), M.inv(GA))); // b^-1 a^2 b = a^-2
  rep.relation2 = geq(M.mul(M.mul(M.inv(GA), b2), GA), M.mul(M.inv(GB), M.inv(GB))); // a^-1 b^2 a = b^-2
  const conj = (g, t) => M.mul(M.mul(g, t), M.inv(g));
  rep.action_axa = geq(conj(GA, GX), GX);
  rep.action_aya = geq(conj(GA, GY), M.inv(GY));
  rep.action_aza = geq(conj(GA, GZ), M.inv(GZ));
  rep.action_bxb = geq(conj(GB, GX), M.inv(GX));
  rep.action_byb = geq(conj(GB, GY), GY);
  rep.action_bzb = geq(conj(GB, GZ), M.inv(GZ));
  const gens = [GA, GB, GX, GY, GZ, [0, 0, 0, 3], M.inv(GA), M.inv(GB)];
  let assoc = true, twoSided = true;
  for (const g of gens) {
    if (!geq(M.mul(M.inv(g), g), GE) || !geq(M.mul(g, M.inv(g)), GE)) twoSided = false;
    for (const h of gens) for (const k of gens) if (!geq(M.mul(M.mul(g, h), k), M.mul(g, M.mul(h, k)))) assoc = false;
  }
  rep.associativeOnGenerators = assoc;
  rep.twoSidedInverses = twoSided;
  return rep;
}

// ------------------------------------------------------------------------------------------------
// packed keys: x in [-512, 511], y in [-512, 511], z in [-128, 127], r in 0..3; key < 2^30
// ------------------------------------------------------------------------------------------------
const XR = 1024, YR = 1024, ZR = 256;
const XO = 512, YO = 512, ZO = 128;
const MONO_BIAS = (XO * YR + YO) * ZR + ZO;
function packMono(i, j, k) {
  if (!(i >= -XO && i < XO && j >= -YO && j < YO && k >= -ZO && k < ZO)) throw new RangeError(`exponent outside the packed range: ${i},${j},${k}`);
  return ((i + XO) * YR + (j + YO)) * ZR + (k + ZO);
}
const packKey = (i, j, k, r) => packMono(i, j, k) * 4 + r;
function unpackKey(key) {
  const r = key & 3;
  let m = key >>> 2;
  const k = (m % ZR) - ZO; m = (m - (k + ZO)) / ZR;
  const j = (m % YR) - YO; m = (m - (j + YO)) / YR;
  const i = m - XO;
  return [i, j, k, r];
}

// ------------------------------------------------------------------------------------------------
// Z[P]: Map(packed key -> BigInt), no zero entries
// ------------------------------------------------------------------------------------------------
let MODEL = null;  // the true model, set in main
let PROD_MAX = [1, 1, 1];

const zpMono = (g, c = 1n) => new Map([[packKey(g[0], g[1], g[2], g[3]), c]]);
function zpAddTo(acc, X, scale = 1n) {
  for (const [k, c] of X) {
    const v = (acc.get(k) ?? 0n) + scale * c;
    if (v === 0n) acc.delete(k); else acc.set(k, v);
  }
  return acc;
}
const zpAdd = (X, Y) => zpAddTo(new Map(X), Y, 1n);
const zpSub = (X, Y) => zpAddTo(new Map(X), Y, -1n);
function zpEq(X, Y) {
  if (X.size !== Y.size) return false;
  for (const [k, c] of X) if (Y.get(k) !== c) return false;
  return true;
}
function expBounds(X) {
  let bi = 0, bj = 0, bk = 0;
  for (const key of X.keys()) {
    const [i, j, k] = unpackKey(key);
    if (Math.abs(i) > bi) bi = Math.abs(i);
    if (Math.abs(j) > bj) bj = Math.abs(j);
    if (Math.abs(k) > bk) bk = Math.abs(k);
  }
  return [bi, bj, bk];
}
function zpMul(X, Y) {
  const bx = expBounds(X), by = expBounds(Y);
  if (bx[0] + by[0] + PROD_MAX[0] > XO - 1 || bx[1] + by[1] + PROD_MAX[1] > YO - 1 || bx[2] + by[2] + PROD_MAX[2] > ZO - 1) {
    throw new RangeError(`product exceeds the packed exponent range (${bx} + ${by})`);
  }
  const ny = Y.size;
  const yk = new Int32Array(ny);
  const yc = new Array(ny);
  let n = 0;
  for (const [k, c] of Y) { yk[n] = k; yc[n] = c; n++; }
  const MO = [], RR = [];
  for (let r1 = 0; r1 < 4; r1++) {
    const mo = new Int32Array(ny), rr = new Int32Array(ny);
    for (let q = 0; q < ny; q++) {
      const h = MODEL.mul([0, 0, 0, r1], unpackKey(yk[q])); // r1 * g in normal form
      mo[q] = packMono(h[0], h[1], h[2]) - MONO_BIAS;
      rr[q] = h[3];
    }
    MO.push(mo); RR.push(rr);
  }
  const res = new Map();
  for (const [kx, cx] of X) {
    const r1 = kx & 3, mx = kx >>> 2;
    const mo = MO[r1], rr = RR[r1];
    for (let q = 0; q < ny; q++) {
      const kk = ((mx + mo[q]) << 2) | rr[q];
      const v = res.get(kk);
      res.set(kk, v === undefined ? cx * yc[q] : v + cx * yc[q]);
    }
    capTick(ny);
  }
  for (const [k, v] of res) if (v === 0n) res.delete(k);
  return res;
}
const zpProd = (list) => list.reduce((acc, Y) => zpMul(acc, Y));
function zpPow(X, n) { let r = zpMono(GE); for (let q = 0; q < n; q++) r = zpMul(r, X); return r; }
const zpChi = (X) => { const Y = new Map(); for (const [k, c] of X) { const r = k & 3; Y.set(k, (r === 1 || r === 3) ? -c : c); } return Y; };
// coefficient polynomial s_r of X as a Map(packed monomial -> BigInt)
function zpCoeffPoly(X, r) { const m = new Map(); for (const [k, c] of X) if ((k & 3) === r) m.set(k >>> 2, c); return m; }

// ------------------------------------------------------------------------------------------------
// univariate exact division by a monic integer polynomial
// ------------------------------------------------------------------------------------------------
function polyMulDense(a, b) {
  const c = new Array(a.length + b.length - 1).fill(0n);
  for (let i = 0; i < a.length; i++) for (let j = 0; j < b.length; j++) c[i + j] += a[i] * b[j];
  return c;
}
function polyPowDense(a, n) { let r = [1n]; for (let q = 0; q < n; q++) r = polyMulDense(r, a); return r; }
// a: dense BigInt array (low -> high) of a polynomial; b: monic dense divisor. Returns {divisible, quotient}.
function divideMonic(a, b) {
  const m = b.length - 1;
  if (b[m] !== 1n) throw new Error('divisor not monic');
  const r = a.slice();
  const n = r.length;
  if (n - 1 < m) return { divisible: r.every((c) => c === 0n), quotient: [0n] };
  const quo = new Array(n - m).fill(0n);
  for (let deg = n - 1; deg >= m; deg--) {
    const q = r[deg];
    if (q === 0n) continue;
    quo[deg - m] = q;
    for (let i = 0; i <= m; i++) r[deg - m + i] -= q * b[i];
  }
  let divisible = true;
  for (let i = 0; i < m; i++) if (r[i] !== 0n) { divisible = false; break; }
  return { divisible, quotient: quo };
}
// Laurent polynomial given as array of [exponent, BigInt] -> dense after shifting to exponent 0
function denseFromTerms(terms) {
  let lo = Infinity, hi = -Infinity;
  for (const [e] of terms) { if (e < lo) lo = e; if (e > hi) hi = e; }
  const a = new Array(hi - lo + 1).fill(0n);
  for (const [e, c] of terms) a[e - lo] += c;
  return a;
}
const isZeroDense = (a) => a.every((c) => c === 0n);
// number of times the monic b divides a (a non-zero), at most `limit`
function multiplicity(a, b, limit) {
  let cur = a, v = 0;
  while (v < limit) {
    const d = divideMonic(cur, b);
    if (!d.divisible) break;
    cur = d.quotient; v++;
  }
  return v;
}

// ------------------------------------------------------------------------------------------------
// two-variable Laurent polynomials in (t, v0) for Lemma 4
// ------------------------------------------------------------------------------------------------
const P2O = 4096, P2R = 8192;
const p2k = (te, ve) => (te + P2O) * P2R + (ve + P2O);
const p2u = (k) => { const ve = (k % P2R) - P2O; const te = (k - (ve + P2O)) / P2R - P2O; return [te, ve]; };
function p2AddTerm(A, te, ve, c) { const k = p2k(te, ve); const v = (A.get(k) ?? 0n) + c; if (v === 0n) A.delete(k); else A.set(k, v); }
function p2Mul(A, B) { const R = new Map(); for (const [ka, ca] of A) { const [ta, va] = p2u(ka); for (const [kb, cb] of B) { const [tb, vb] = p2u(kb); p2AddTerm(R, ta + tb, va + vb, ca * cb); } } return R; }
function p2Add(A, B, s = 1n) { const R = new Map(A); for (const [k, c] of B) { const [t, v] = p2u(k); p2AddTerm(R, t, v, s * c); } return R; }
const p2Eq = (A, B) => zpEq(A, B);
const p2Mono = (te, ve, c = 1n) => { const R = new Map(); p2AddTerm(R, te, ve, c); return R; };
const p2FromT = (coeffsLowToHigh) => { const R = new Map(); coeffsLowToHigh.forEach((c, e) => { if (c !== 0n) p2AddTerm(R, e, 0, c); }); return R; };
const p2FromV = (terms) => { const R = new Map(); for (const [e, c] of terms) p2AddTerm(R, 0, e, c); return R; };
function p2Pow(A, n) { let R = p2Mono(0, 0); for (let q = 0; q < n; q++) R = p2Mul(R, A); return R; }
// divisibility of A by a monic polynomial in v0 (t as label)
function p2DivisibleInV0(A, divisorDense) {
  const groups = new Map();
  for (const [k, c] of A) { const [t, v] = p2u(k); if (!groups.has(t)) groups.set(t, []); groups.get(t).push([v, c]); }
  for (const terms of groups.values()) if (!divideMonic(denseFromTerms(terms), divisorDense).divisible) return false;
  return true;
}

// ------------------------------------------------------------------------------------------------
// Section 3: vertices, E(c), letters
// ------------------------------------------------------------------------------------------------
// transcription of Section 3.2 (phases) and of the table (letter types)
const PAPER_PHASES = [[-1, 0], [1, -1], [-1, -2], [1, -1], [1, 0], [-1, -1], [1, -2], [-1, -1]]; // c_l = sign * v0^exp
const PAPER_TYPES = {
  A1: { vertex: 'a', m: 3, k: 3, prime: 'F1' },
  A2: { vertex: 'a', m: 5, k: 3, prime: 'F2' },
  B: { vertex: 'b', m: 3, k: 15, prime: 'F3' },
};
const LETTER_NAME = { 1: 'A1', 2: 'A2', 3: 'B' };
const PRIME_OF_LETTER = { A1: 'F1', A2: 'F2', B: 'F3' };
const OWN_LETTER = { F1: 'A1', F2: 'A2', F3: 'B' };
// the table's F written out: F1 = x^-1 + 1 + x, F2 = x^-2 + ... + x^2, F3 = y^-1 + 1 + y
const TABLE_F = {
  F1: [[-1, 0], [0, 0], [1, 0]],
  F2: [[-2, 0], [-1, 0], [0, 0], [1, 0], [2, 0]],
  F3: [[0, -1], [0, 0], [0, 1]],
};

function vertexOf(name) {
  // (h, t, w) = (a, x, y) or (b, y, x); t = h^2 and w = (other generator)^2, computed in the model
  const h = name === 'a' ? GA : GB;
  const other = name === 'a' ? GB : GA;
  const t = MODEL.mul(h, h);
  const w = MODEL.mul(other, other);
  const axisOf = (g) => { const nz = [0, 1, 2].filter((c) => g[c] !== 0); if (nz.length !== 1 || g[nz[0]] !== 1 || g[3] !== 0) throw new Error('vertex element not a basis translation'); return nz[0]; };
  return { name, h, t, w, hIdx: h[3], tAxis: axisOf(t), wAxis: axisOf(w) };
}
function vertexFacts(V) {
  const M = MODEL;
  return {
    hSquaredIsT: geq(M.mul(V.h, V.h), V.t),
    hCommutesWithT: geq(M.mul(V.h, V.t), M.mul(V.t, V.h)),
    tCommutesWithW: geq(M.mul(V.t, V.w), M.mul(V.w, V.t)),
    hInvertsW: geq(M.mul(M.mul(V.h, V.w), M.inv(V.h)), M.inv(V.w)),
  };
}
function Pm(m) { const d = (m - 1) / 2; return new Array(d + 1).fill(1n); }
function Qm(m) { const d = (m - 1) / 2; return new Array(d).fill(1n); }
function zpPolyInT(V, dense, shift = 0) {
  const R = new Map();
  dense.forEach((c, e) => { if (c !== 0n) zpAddTo(R, zpMono(MODEL.pow(V.t, e + shift)), c); });
  return R;
}
// E(c) = P_m(t) + Q_m(t) c h with c = sign * w^(k*exp)
function E(V, m, k, sign, exp) {
  const R = zpPolyInT(V, Pm(m));
  const c = MODEL.pow(V.w, k * exp);
  const q = Qm(m);
  for (let e = 0; e < q.length; e++) {
    const g = MODEL.mul(MODEL.mul(MODEL.pow(V.t, e), c), V.h);
    zpAddTo(R, zpMono(g), BigInt(sign) * q[e]);
  }
  return R;
}
function buildPrime(type) {
  const V = vertexOf(type.vertex);
  const m = type.m, d = (m - 1) / 2;
  const P = zpPolyInT(V, Pm(m)), Q = zpPolyInT(V, Qm(m));
  const T = zpMono(V.t);
  const Phi = zpSub(zpMul(P, P), zpMul(T, zpMul(Q, Q))); // (3): P_m^2 - t Q_m^2
  const cyclo = zpPolyInT(V, new Array(m).fill(1n));       // 1 + t + ... + t^(m-1) (m prime)
  const F = zpMul(zpMono(MODEL.pow(V.t, -d)), Phi);
  // Phi_m as a dense array in t, read back from the computed element
  const phiDense = new Array(m).fill(0n);
  for (const [key, c] of Phi) { const g = unpackKey(key); phiDense[g[V.tAxis]] += c; }
  return { V, m, d, F, Phi, phiDense, phiIsCyclotomic: zpEq(Phi, cyclo) };
}
function buildLetter(name, phases, type = PAPER_TYPES[name]) {
  const V = vertexOf(type.vertex);
  const m = type.m, k = type.k, d = (m - 1) / 2;
  const Ep = phases.map(([s, e]) => E(V, m, k, s, e));
  const Em = phases.map(([s, e]) => E(V, m, k, -s, e));
  const t4 = zpMono(MODEL.pow(V.t, -4 * d));
  const Np = zpProd([t4, ...Ep]);
  const Nm = zpProd([t4, ...Em.slice().reverse()]);
  const C = zpProd(Ep.slice(0, 4));
  const Cn = zpProd([t4, Em[3], Em[2], Em[1], Em[0]]);
  const K = zpProd([t4, ...Ep.slice(4)]);
  const Kn = zpProd([Em[7], Em[6], Em[5], Em[4]]);
  return { name, type, V, m, k, d, phases, Ep, Em, Np, Nm, C, Cn, K, Kn };
}

// ------------------------------------------------------------------------------------------------
// Lemma 4
// ------------------------------------------------------------------------------------------------
function toTV(N, L) {
  const scalar = new Map(), screw = new Map();
  let ambientOk = true;
  for (const [key, c] of N) {
    const g = unpackKey(key);
    const third = 3 - L.V.tAxis - L.V.wAxis;
    if (g[third] !== 0) { ambientOk = false; continue; }
    const te = g[L.V.tAxis], we = g[L.V.wAxis];
    if (we % L.k !== 0) { ambientOk = false; continue; }
    const ve = we / L.k;
    if (g[3] === 0) p2AddTerm(scalar, te, ve, c);
    else if (g[3] === L.V.hIdx) p2AddTerm(screw, te, ve, c);
    else ambientOk = false;
  }
  return { scalar, screw, ambientOk };
}
function lemma4(N, L, Fpow4TV) {
  const { scalar, screw, ambientOk } = toTV(N, L);
  // (a) the scalar part p = p~ F^-4 is invariant under t -> t^-1; F is invariant, so test p~
  let a = true;
  for (const [k, c] of scalar) { const [t, v] = p2u(k); if (scalar.get(p2k(-t, v)) !== c) { a = false; break; } }
  // (b) p - 1 = (p~ - F^4) F^-4 divisible by v0 - 1  <=>  p~ - F^4 divisible by v0 - 1 in Z[t^+-1, v0^+-1]
  const b = p2DivisibleInV0(p2Add(scalar, Fpow4TV, -1n), [-1n, 1n]);
  // (c) q = q~ F^-4 divisible by (v0 - 1)^5  <=>  q~ divisible by (v0 - 1)^5
  const c = p2DivisibleInV0(screw, polyPowDense([-1n, 1n], 5));
  return { a, b, c, ambientOk, scalar, screw };
}
// G_j(v0) of the proof of Lemma 4, from a phase list
function Gj(phases, j) {
  const R = new Map();
  for (let mask = 0; mask < 256; mask++) {
    let cnt = 0; for (let b = 0; b < 8; b++) if (mask & (1 << b)) cnt++;
    if (cnt !== j) continue;
    let sign = 1n, e = 0, pos = 0;
    for (let b = 0; b < 8; b++) if (mask & (1 << b)) { sign *= BigInt(phases[b][0]); e += (pos % 2 === 0 ? 1 : -1) * phases[b][1]; pos++; }
    p2AddTerm(R, 0, e, sign);
  }
  return R;
}
function lemma4Formulas(L, N, isPlus) {
  const phases = isPlus ? L.phases : L.phases.slice().reverse().map(([s, e]) => [-s, e]);
  const G = []; for (let j = 0; j <= 8; j++) G.push(Gj(phases, j));
  const v1 = p2FromV([[1, 1n], [0, -1n]]);
  const H = p2Mul(p2Mul(p2Mono(0, -4), p2Pow(v1, 5)), p2FromV([[1, 1n], [0, 1n]])); // v0^-4 (v0-1)^5 (v0+1)
  const sgn = isPlus ? 1n : -1n;
  const res = {
    G1zero: G[1].size === 0, G7zero: G[7].size === 0,
    G3: p2Eq(G[3], p2Mul(p2Mono(0, 0, sgn), H)),
    G5: p2Eq(G[5], p2Mul(p2Mono(0, 1, -sgn), H)),
  };
  const P = p2FromT(Pm(L.m)), Q = p2FromT(Qm(L.m));
  let scal = new Map(), scr = new Map();
  for (let j = 0; j <= 8; j++) {
    const term = p2Mul(p2Mul(p2Mul(p2Mono(-4 * L.d + Math.floor(j / 2), 0), p2Pow(P, 8 - j)), p2Pow(Q, j)), G[j]);
    if (j % 2 === 0) scal = p2Add(scal, term); else scr = p2Add(scr, term);
  }
  const tv = toTV(N, L);
  res.expansion5Scalar = p2Eq(scal, tv.scalar);
  res.expansion5Screw = p2Eq(scr, tv.screw);
  // the screw coefficient +- t^(1-4d) P^3 Q^3 H (P^2 - t Q^2 v0)
  const inner = p2Add(p2Pow(P, 2), p2Mul(p2Mono(1, 1), p2Pow(Q, 2)), -1n);
  const formula = p2Mul(p2Mul(p2Mul(p2Mono(1 - 4 * L.d, 0, sgn), p2Mul(p2Pow(P, 3), p2Pow(Q, 3))), H), inner);
  res.screwFormula = p2Eq(formula, tv.screw);
  return res;
}

// ------------------------------------------------------------------------------------------------
// words
// ------------------------------------------------------------------------------------------------
const wInv = (w) => w.slice().reverse().map((l) => -l);
const wComm = (X, Y) => [...X, ...Y, ...wInv(X), ...wInv(Y)];
function freeReduce(w) { const s = []; for (const l of w) { if (s.length && s[s.length - 1] === -l) s.pop(); else s.push(l); } return s; }
function wordOfOne() {
  const W1 = wComm([1], [3]), W2 = wComm([2], [3]);
  const T2 = wComm(W1, W2), T3 = wComm(T2, W1);
  return wComm(T3, W1);
}

// ------------------------------------------------------------------------------------------------
// D3: congruences
// ------------------------------------------------------------------------------------------------
function phiAdic(diff, tAxis, phiDense, need) {
  // group the coefficient polynomials of diff by (r, exponents of the other variables)
  const groups = new Map();
  for (const [key, c] of diff) {
    const g = unpackKey(key);
    const te = g[tAxis];
    const lab = packKey(tAxis === 0 ? 0 : g[0], tAxis === 1 ? 0 : g[1], g[2], g[3]);
    let arr = groups.get(lab);
    if (!arr) { arr = []; groups.set(lab, arr); }
    arr.push([te, c]);
  }
  const divisor = polyPowDense(phiDense, need);
  let holds = true, minVal = Infinity, nonZeroPolys = 0;
  for (const terms of groups.values()) {
    const a = denseFromTerms(terms);
    if (isZeroDense(a)) continue;
    nonZeroPolys++;
    const d = divideMonic(a, divisor);
    let v;
    if (d.divisible) v = need + multiplicity(d.quotient, phiDense, Number.isFinite(minVal) ? Math.max(0, minVal - need) : 1e9);
    else { holds = false; v = multiplicity(a, phiDense, Number.isFinite(minVal) ? Math.min(minVal, need) : need); }
    if (v < minVal) minVal = v;
    capTick(a.length * divisor.length);
  }
  return { holds, valuation: Number.isFinite(minVal) ? minVal : null, nonZeroCoefficientPolynomials: nonZeroPolys, coefficientPolynomialGroups: groups.size };
}

function congruence(prime, Wi, sign, letters, primes) {
  const own = letters[OWN_LETTER[prime]];
  const Ai = Wi === 1 ? 'A1' : 'A2';
  const seq = sign === 'plus' ? [[Ai, 1], ['B', 1], [Ai, -1], ['B', -1]] : [['B', 1], [Ai, 1], ['B', -1], [Ai, -1]];
  const powers = { F1: 0, F2: 0, F3: 0 };
  powers[prime] += 4; // F^4 C^-1
  const factors = [own.Cn];
  for (const [nm, s] of seq) { factors.push(s > 0 ? letters[nm].Np : letters[nm].Nm); powers[PRIME_OF_LETTER[nm]] += 4; }
  factors.push(own.C);
  const N = zpProd(factors);
  const alpha = powers[prime];
  const otherPowers = { F1: 0, F2: 0, F3: 0 };
  let FaG = zpPow(primes[prime].F, alpha);
  for (const p of ['F1', 'F2', 'F3']) if (p !== prime) { otherPowers[p] = powers[p]; FaG = zpMul(FaG, zpPow(primes[p].F, powers[p])); }
  const diff = zpSub(N, FaG);
  const P = primes[prime];
  const r = phiAdic(diff, P.V.tAxis, P.phiDense, alpha + 1);
  return { holds: r.holds, alpha, otherPowers, N, extra: { exactValuationOfXminus1: r.valuation === null ? null : r.valuation - alpha, numeratorTerms: N.size, ...r } };
}

function twelveCongruences(letters, primes, label) {
  const out = {}, extra = {};
  for (const prime of ['F1', 'F2', 'F3']) {
    out[prime] = {}; extra[prime] = {};
    for (const Wi of [1, 2]) {
      out[prime][`W${Wi}`] = {}; extra[prime][`W${Wi}`] = {};
      const Ns = {};
      for (const sign of ['plus', 'minus']) {
        capCheck();
        const t = process.hrtime.bigint();
        const c = congruence(prime, Wi, sign, letters, primes);
        Ns[sign] = c.N;
        out[prime][`W${Wi}`][sign] = { holds: c.holds, alpha: c.alpha, otherPowers: c.otherPowers };
        extra[prime][`W${Wi}`][sign] = { ...c.extra, seconds: secondsSince(t) };
        process.stderr.write(`[${label}] ${prime} W${Wi} ${sign}: holds=${c.holds} alpha=${c.alpha} val(X-1)=${c.extra.exactValuationOfXminus1} terms=${c.extra.numeratorTerms} ${secondsSince(t)}s\n`);
      }
      extra[prime][`W${Wi}`].plusAndMinusNumeratorsDiffer = !zpEq(Ns.plus, Ns.minus);
    }
  }
  return { out, extra };
}

// ------------------------------------------------------------------------------------------------
// D5: fields and the right regular representation
// ------------------------------------------------------------------------------------------------
function makePrimeField(p) {
  const P = BigInt(p);
  const norm = (a) => ((a % P) + P) % P;
  const pw = (a, e) => { let r = 1n, b = norm(a); let n = BigInt(e); while (n > 0n) { if (n & 1n) r = r * b % P; b = b * b % P; n >>= 1n; } return r; };
  return {
    name: `F_${p}`, zero: 0n, one: 1n, fromBig: norm,
    add: (a, b) => (a + b) % P, mul: (a, b) => (a * b) % P, eq: (a, b) => a === b, isZero: (a) => a === 0n,
    inv: (a) => { if (a === 0n) throw new Error('inverse of 0'); return pw(a, P - 2n); },
    out: (a) => Number(a),
  };
}
function makeF27() {
  const n3 = (a) => ((a % 3n) + 3n) % 3n;
  const mul = (a, b) => {
    const c = [0n, 0n, 0n, 0n, 0n];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c[i + j] += a[i] * b[j];
    c[2] += c[4]; c[1] += c[4]; // s^4 = s^2 + s
    c[1] += c[3]; c[0] += c[3]; // s^3 = s + 1
    return [n3(c[0]), n3(c[1]), n3(c[2])];
  };
  const all = [];
  for (let a = 0n; a < 3n; a++) for (let b = 0n; b < 3n; b++) for (let c = 0n; c < 3n; c++) all.push([a, b, c]);
  const eq = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  const one = [1n, 0n, 0n], zero = [0n, 0n, 0n];
  // s^3 - s - 1 has no root in F_3, so it is irreducible (a cubic) and F_3[s]/(s^3 - s - 1) is a field
  const noRoot = [0n, 1n, 2n].every((s) => n3(s * s * s - s - 1n) !== 0n);
  return {
    name: 'F_27', zero, one, irreducibleModulus: noRoot,
    fromBig: (c) => [n3(c), 0n, 0n],
    add: (a, b) => [n3(a[0] + b[0]), n3(a[1] + b[1]), n3(a[2] + b[2])], mul, eq,
    isZero: (a) => eq(a, zero),
    inv: (a) => { const r = all.find((b) => eq(mul(a, b), one)); if (!r) throw new Error('no inverse'); return r; },
    out: (a) => a.map(Number),
  };
}
function makeEval(field, point) {
  const caches = [new Map(), new Map(), new Map()];
  const invs = point.map((p) => field.inv(p));
  const pw = (axis, e) => {
    const cch = caches[axis];
    if (cch.has(e)) return cch.get(e);
    let r = field.one; const base = e >= 0 ? point[axis] : invs[axis];
    for (let q = 0; q < Math.abs(e); q++) r = field.mul(r, base);
    cch.set(e, r); return r;
  };
  return (i, j, k) => field.mul(field.mul(pw(0, i), pw(1, j)), pw(2, k));
}
const matZero = (F) => [0, 1, 2, 3].map(() => [0, 1, 2, 3].map(() => F.zero));
const matId = (F) => [0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((c) => (r === c ? F.one : F.zero)));
function matMul(F, A, B) {
  const C = matZero(F);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = F.zero; for (let k = 0; k < 4; k++) s = F.add(s, F.mul(A[i][k], B[k][j])); C[i][j] = s; }
  return C;
}
const matEq = (F, A, B) => A.every((row, i) => row.every((x, j) => F.eq(x, B[i][j])));
const matScale = (F, A, c) => A.map((row) => row.map((x) => F.mul(x, c)));
function rhoGroup(F, ev, model, g) {
  const M = matZero(F);
  for (let r0 = 0; r0 < 4; r0++) { const h = model.mul([0, 0, 0, r0], g); M[r0][h[3]] = ev(h[0], h[1], h[2]); }
  return M;
}
function rhoElem(F, ev, X) {
  const M = matZero(F);
  for (const [key, c] of X) {
    const cf = F.fromBig(c);
    if (F.isZero(cf)) continue;
    const g = unpackKey(key);
    for (let r0 = 0; r0 < 4; r0++) { const h = MODEL.mul([0, 0, 0, r0], g); M[r0][h[3]] = F.add(M[r0][h[3]], F.mul(cf, ev(h[0], h[1], h[2]))); }
  }
  return M;
}
function scalarOf(F, M) {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if (i !== j && !F.isZero(M[i][j])) return null;
  for (let i = 1; i < 4; i++) if (!F.eq(M[i][i], M[0][0])) return null;
  return M[0][0];
}
function fieldPow(F, a, n) { let r = F.one; for (let q = 0; q < n; q++) r = F.mul(r, a); return r; }
function homomorphismChecks(F, ev, model) {
  const rho = (g) => rhoGroup(F, ev, model, g);
  const rep = {};
  rep.aSquaredIsX = matEq(F, matMul(F, rho(GA), rho(GA)), rho(GX));
  rep.bSquaredIsY = matEq(F, matMul(F, rho(GB), rho(GB)), rho(GY));
  const rab = matMul(F, rho(GA), rho(GB));
  rep.rhoAtimesRhoBIsRhoAB = matEq(F, rab, rho([0, 0, 0, 3]));
  rep.abSquaredIsZ = matEq(F, matMul(F, rab, rab), rho(GZ));
  const ra = rho(GA), rb = rho(GB), rai = rho(model.inv(GA)), rbi = rho(model.inv(GB));
  rep.inverses = matEq(F, matMul(F, ra, rai), matId(F)) && matEq(F, matMul(F, rb, rbi), matId(F)) && matEq(F, matMul(F, rai, ra), matId(F)) && matEq(F, matMul(F, rbi, rb), matId(F));
  rep.relation1 = matEq(F, matMul(F, matMul(F, matMul(F, rbi, ra), ra), rb), matMul(F, rai, rai));
  rep.relation2 = matEq(F, matMul(F, matMul(F, matMul(F, rai, rb), rb), ra), matMul(F, rbi, rbi));
  // rho(g) rho(h) = rho(g h) on a grid of normal forms
  let grid = true;
  const pts = [];
  for (const i of [-1, 0, 2]) for (const j of [-2, 0, 1]) for (const k of [-1, 0, 1]) for (let r = 0; r < 4; r++) pts.push([i, j, k, r]);
  for (const g of pts) for (const h of pts) if (!matEq(F, matMul(F, rho(g), rho(h)), rho(model.mul(g, h)))) { grid = false; break; }
  rep.multiplicativeOnGrid = grid;
  return rep;
}

// ------------------------------------------------------------------------------------------------
// main
// ------------------------------------------------------------------------------------------------
const out = { D1: {}, D2: {}, D3: {}, D4: {}, D5: {}, controls: {}, seconds: {}, extra: {}, choices: {} };
function step(name, fn) {
  const t = process.hrtime.bigint();
  try { fn(); } catch (e) {
    if (e instanceof CapError) { out.extra.refused ??= {}; out.extra.refused[name] = 'REFUSED: the one-hour cap was reached during this step'; }
    else { out.extra.errors ??= {}; out.extra.errors[name] = String((e && e.stack) || e); }
  }
  out.seconds[name] = secondsSince(t);
  process.stderr.write(`step ${name}: ${out.seconds[name]}s\n`);
}

out.choices = {
  provenance: 'clean room: written from the pre-registration, the certificate, main.tex and the paper text only; decider A and the authors\' programs not read or run',
  group: 'normal forms x^i y^j z^k r, r in {1,a,b,ab}; multiplication (t1 r1)(t2 r2) = t1 sigma_r1(t2) (r1 r2), with sigma_r and r1 r2 computed at run time from the affine action a(xi)=diag(1,-1,-1)xi+(1,1,0), b(xi)=diag(-1,1,-1)xi+(0,1,1), products = composition g(h(xi)); x, y, z = a o a, b o b, (a o b)^2',
  ringElements: 'sparse Map from packed normal form to BigInt; exponents |i|,|j|<512, |k|<128 range-checked before each product',
  coefficientPolynomials: 'X = s_1 + s_a a + s_b b + s_ab ab, S-coefficient on the LEFT of r',
  letters: 'built from Section 3 as transcribed in this file; vertex (h,t,w) = (a,x,y) or (b,y,x) with t = h^2, w = (other generator)^2; E(c) = P_m(t) + Q_m(t) c h; c_l = sign * v0^exp, v0 = w^k; N+ = t^-4d E(c1)..E(c8), N- = t^-4d E(-c8)..E(-c1); F = t^-d Phi_m(t), Phi_m = P_m^2 - t Q_m^2',
  certificateReading: 'vertices triple = [m, h, k]; phase pair = [sign, exponent of v0]; word letters 1,2,3 = A1,A2,B, negative = inverse',
  commutator: '[X,Y] = X Y X^-1 Y^-1; u = [[[W1,W2],W1],W1], W1=[A1,B], W2=[A2,B]; v = formal inverse (reverse, negate)',
  lemma4: 'p, q from N^+-: scalar part = terms at r=1, screw coefficient = left coefficient of h; (a) p~ symmetric under t -> t^-1 (F invariant); (b) p~ - F^4 divisible by v0-1; (c) q~ divisible by (v0-1)^5; divisibility in Z[t^+-1,v0^+-1] by exact division by the monic divisor in v0 for each power of t',
  D3: 'C = C_L = E(c1)..E(c4) of L\'s own type, F^4 C^-1 = t^-4d E(-c4)..E(-c1); plus: C^-1 (A_i B A_i^-1 B^-1) C, minus: C^-1 (B A_i B^-1 A_i^-1) C; N = (F^4 C^-1) N_1 N_2 N_3 N_4 C; alpha = 4 * #factors with prime F (C^-1 included); G = product of the other primes\' powers (otherPowers, own entry 0); holds iff every coefficient polynomial of N - F^alpha G is divisible by Phi_m(t)^(alpha+1) (t = x for F1,F2, y for F3), exact monic division with the other variables and r as labels; extra reports the exact power nu with X - 1 in F^nu O_F (min over coefficient polynomials)',
  D4: 'syllables = maximal runs of letters of one vertex; screw coefficient = left coefficient of h in the product of the syllable\'s numerators; transformed by sigma of the product of the generators of the syllables to its left; lexicographic order (x exponent, then y exponent); extreme terms multiply; divided by the extreme terms of D = F1^80 F2^64 F3^112',
  D5: 'right regular representation over S, row vectors: s(XY) = s(X) rho(Y), rho(Y)[r][r\'\'] = s_r\'\'(r Y); entries evaluated at the point; s(u) = row 1 of rho(N_u) / D(pt), s(u chi(v)) = row 1 of rho(N_u) rho(chi(N_v)) / D(pt)^2; chi flips the sign of the coefficients at r in {a, ab}; F_27 = F_3[s]/(s^3-s-1), element [c0,c1,c2] = c0 + c1 s + c2 s^2; u mod 3 = reduction of the integer coefficients mod 3',
  controls: 'phase mutation: c2 = v0^-1 replaced by -v0^-1; control 2 fires when N+ built from the mutated phases times the original N- is not F^8 (the consistent mutation, N+ and N- both mutated, is reported and satisfies (4) by Lemma 3); control 5 mutates letter A1 consistently (N+, N-, C_A1, F^4 C_A1^-1) and recomputes all twelve congruences; control 1 fires when the true model passes every relation and each of the six single-sign flips of (2) fails a defining relation, a square, associativity or two-sided inverses; control 6 fires when rho is a homomorphism in M_4(F_17) and a rho built from a sign-flipped model fails',
  cap: 'one hour of wall clock for the whole run',
};

let G = null, cert = null, certBytes = null;
const letters = {}, primes = {};

step('model', () => {
  G = deriveGroup();
  MODEL = makeModel(G.SIG, G.PROD);
  PROD_MAX = [0, 1, 2].map((c) => Math.max(...G.PROD.flat().map((p) => Math.abs(p[c]))));
  // the table-driven product equals composition of affine maps on a grid
  let agree = true, pairs = 0;
  const pts = [];
  for (const i of [-2, 0, 1]) for (const j of [-1, 0, 3]) for (const k of [-1, 0, 2]) for (let r = 0; r < 4; r++) pts.push([i, j, k, r]);
  for (const g of pts) for (const h of pts) {
    pairs++;
    if (!geq(MODEL.mul(g, h), G.fromAff(affCompose(G.toAff(g), G.toAff(h))))) agree = false;
  }
  out.extra.model = {
    ...G.facts,
    sigma: Object.fromEntries(G.SIG.map((s, r) => [REP_NAMES[r], s])),
    repProducts: Object.fromEntries(G.PROD.flatMap((row, r1) => row.map((p, r2) => [`${REP_NAMES[r1]}*${REP_NAMES[r2]}`, p]))),
    tableProductEqualsAffineComposition: agree, pairsCompared: pairs,
    vertexFacts: { a: vertexFacts(vertexOf('a')), b: vertexFacts(vertexOf('b')) },
  };
});

step('D1', () => {
  certBytes = readFileSync(CERT_PATH);
  cert = JSON.parse(certBytes.toString('utf8'));
  const sha = createHash('sha256').update(certBytes).digest('hex');
  const U = wordOfOne();
  const red = freeReduce(U);
  const u = cert.u, v = cert.v;
  const counts = { A1: 0, A2: 0, B: 0 };
  for (const l of u) counts[LETTER_NAME[Math.abs(l)]]++;
  const dp = cert.centered_denominator_powers;
  const vertsOk = ['A1', 'A2', 'B'].every((nm, idx) => {
    const cv = cert.vertices[idx], t = PAPER_TYPES[nm];
    return Array.isArray(cv) && cv.length === 3 && cv[0] === t.m && cv[1] === t.vertex && cv[2] === t.k;
  });
  const phasesOk = Array.isArray(cert.phases) && cert.phases.length === 8 && cert.phases.every((p, i) => eqVec(p, PAPER_PHASES[i]));
  out.D1 = {
    uIsFreeReductionOf1: eqVec(red, u),
    vIsFormalInverseOfU: eqVec(wInv(u), v),
    lengthU: u.length, lengthV: v.length,
    counts,
    denominatorPowers: dp,
    denominatorPowersAreFourTimesCounts: eqVec(dp, [4 * counts.A1, 4 * counts.A2, 4 * counts.B]),
    phasesMatchSection32: phasesOk,
    verticesMatchTable: vertsOk,
  };
  out.extra.D1 = {
    certificatePath: 'corpus/promislow-unit/sources/integral-pair.json',
    certificateSha256: sha,
    certificateSha256MatchesPreregistration: sha === CERT_SHA256_PREREGISTERED,
    unreducedLengthOf1: U.length,
    vIsFreeReductionOfFormalInverseOf1: eqVec(freeReduce(wInv(U)), v),
    uIsFreelyReduced: eqVec(freeReduce(u), u),
    vCounts: (() => { const c = { A1: 0, A2: 0, B: 0 }; for (const l of v) c[LETTER_NAME[Math.abs(l)]]++; return c; })(),
    coordinateBoundInCertificate: cert.coordinate_bound,
  };
});

step('letters_D2', () => {
  for (const nm of ['A1', 'A2', 'B']) letters[nm] = buildLetter(nm, PAPER_PHASES);
  for (const nm of ['A1', 'A2', 'B']) primes[PAPER_TYPES[nm].prime] = buildPrime(PAPER_TYPES[nm]);
  const ex = { primes: {}, letters: {} };
  for (const p of ['F1', 'F2', 'F3']) {
    const P = primes[p];
    const table = new Map();
    for (const [i, j] of TABLE_F[p]) zpAddTo(table, zpMono([i, j, 0, 0]), 1n);
    ex.primes[p] = { phiFromEquation3IsCyclotomic: P.phiIsCyclotomic, FEqualsTableFormula: zpEq(P.F, table), centralFixedBySigmaAB: [1, 2].every((r) => { const g = [0, 0, 0, r]; return zpEq(zpMul(zpMono(g), P.F), zpMul(P.F, zpMono(g))); }) };
  }
  for (const nm of ['A1', 'A2', 'B']) {
    capCheck();
    const L = letters[nm], P = primes[PAPER_TYPES[nm].prime];
    const F8 = zpPow(P.F, 8), F4 = zpPow(P.F, 4);
    const pm = zpEq(zpMul(L.Np, L.Nm), F8);
    const mp = zpEq(zpMul(L.Nm, L.Np), F8);
    // F^4 in (t, v0) coordinates
    const F4tv = new Map();
    for (const [key, c] of F4) { const g = unpackKey(key); p2AddTerm(F4tv, g[L.V.tAxis], 0, c); }
    const lp = lemma4(L.Np, L, F4tv), lm = lemma4(L.Nm, L, F4tv);
    out.D2[nm] = {
      NplusNminusEqualsF8: pm, NminusNplusEqualsF8: mp,
      lemma4: { plus: { a: lp.a, b: lp.b, c: lp.c }, minus: { a: lm.a, b: lm.b, c: lm.c } },
    };
    const E3 = L.Ep.every((e, l) => zpEq(zpMul(e, L.Em[l]), P.Phi) && zpEq(zpMul(L.Em[l], e), P.Phi) && zpEq(zpMul(e, P.Phi), zpMul(P.Phi, e)));
    ex.letters[nm] = {
      lemma3ForAllEightPhases: E3,
      lemma4AmbientDecomposition: { plus: lp.ambientOk, minus: lm.ambientOk },
      NplusEqualsCK: zpEq(L.Np, zpMul(L.C, L.K)),
      CnTimesCIsF4: zpEq(zpMul(L.Cn, L.C), F4) && zpEq(zpMul(L.C, L.Cn), F4),
      KnTimesKIsF4: zpEq(zpMul(L.Kn, L.K), F4) && zpEq(zpMul(L.K, L.Kn), F4),
      supportSizes: { Nplus: L.Np.size, Nminus: L.Nm.size, C: L.C.size, CinvNumerator: L.Cn.size },
      proofFormulas: { plus: lemma4Formulas(L, L.Np, true), minus: lemma4Formulas(L, L.Nm, false) },
    };
  }
  out.extra.D2 = ex;
});

step('D3', () => {
  const r = twelveCongruences(letters, primes, 'D3');
  out.D3 = r.out;
  out.extra.D3 = r.extra;
});

step('D4', () => {
  const u = cert.u;
  const vtxOf = (l) => PAPER_TYPES[LETTER_NAME[Math.abs(l)]].vertex;
  const syl = [];
  for (const l of u) { if (syl.length && vtxOf(syl[syl.length - 1][0]) === vtxOf(l)) syl[syl.length - 1].push(l); else syl.push([l]); }
  let prefixSign = [1, 1, 1];
  let hprod = [0, 0, 0, 0];
  let least = { x: 0, y: 0, c: 1n }, great = { x: 0, y: 0, c: 1n };
  const perSyl = [];
  let alternates = true;
  for (let s = 0; s < syl.length; s++) {
    const letList = syl[s];
    const V = vertexOf(vtxOf(letList[0]));
    if (s > 0 && vtxOf(syl[s - 1][0]) === V.name) alternates = false;
    const NS = zpProd(letList.map((l) => (l > 0 ? letters[LETTER_NAME[l]].Np : letters[LETTER_NAME[-l]].Nm)));
    // screw coefficient q~ (left coefficient of h), transformed by sigma of the prefix
    let lo = null, hi = null, ok = true;
    for (const [key, c] of NS) {
      const g = unpackKey(key);
      if (g[2] !== 0 || (g[3] !== 0 && g[3] !== V.hIdx)) { ok = false; continue; }
      if (g[3] !== V.hIdx) continue;
      const xi = prefixSign[0] * g[0], yj = prefixSign[1] * g[1];
      if (lo === null || xi < lo.x || (xi === lo.x && yj < lo.y)) lo = { x: xi, y: yj, c };
      if (hi === null || xi > hi.x || (xi === hi.x && yj > hi.y)) hi = { x: xi, y: yj, c };
    }
    if (!ok || lo === null) throw new Error(`syllable ${s} is not of the form p + q h or has zero screw part`);
    least = { x: least.x + lo.x, y: least.y + lo.y, c: least.c * lo.c };
    great = { x: great.x + hi.x, y: great.y + hi.y, c: great.c * hi.c };
    perSyl.push({ letters: letList, least: [lo.x, lo.y, String(lo.c)], greatest: [hi.x, hi.y, String(hi.c)] });
    hprod = MODEL.mul(hprod, V.h);
    prefixSign = prefixSign.map((x, c) => x * MODEL.SIG[V.hIdx][c]);
  }
  // extreme terms of D = F1^80 F2^64 F3^112
  const pw = { F1: 4 * out.D1.counts.A1, F2: 4 * out.D1.counts.A2, F3: 4 * out.D1.counts.B };
  let dLo = { x: 0, y: 0, c: 1n }, dHi = { x: 0, y: 0, c: 1n };
  for (const p of ['F1', 'F2', 'F3']) {
    let lo = null, hi = null;
    for (const [key, c] of primes[p].F) {
      const g = unpackKey(key);
      if (lo === null || g[0] < lo.x || (g[0] === lo.x && g[1] < lo.y)) lo = { x: g[0], y: g[1], c };
      if (hi === null || g[0] > hi.x || (g[0] === hi.x && g[1] > hi.y)) hi = { x: g[0], y: g[1], c };
    }
    dLo = { x: dLo.x + pw[p] * lo.x, y: dLo.y + pw[p] * lo.y, c: dLo.c * lo.c ** BigInt(pw[p]) };
    dHi = { x: dHi.x + pw[p] * hi.x, y: dHi.y + pw[p] * hi.y, c: dHi.c * hi.c ** BigInt(pw[p]) };
  }
  if (least.c % dLo.c !== 0n || great.c % dHi.c !== 0n) throw new Error('extreme coefficient of D does not divide');
  const zExp = hprod[2], rName = REP_NAMES[hprod[3]];
  out.D4 = {
    least: { x: least.x - dLo.x, y: least.y - dLo.y, z: zExp, r: rName, coefficient: String(least.c / dLo.c) },
    greatest: { x: great.x - dHi.x, y: great.y - dHi.y, z: zExp, r: rName, coefficient: String(great.c / dHi.c) },
    syllables: syl.length,
    letterCountsInSyllables: syl.map((s) => s.length),
  };
  out.extra.D4 = {
    productOfSyllableGenerators: { normalForm: hprod, isZ14a: geq(hprod, [0, 0, 14, 1]) },
    syllablesAlternate: alternates,
    firstAndLastSyllableVertex: [vtxOf(syl[0][0]), vtxOf(syl[syl.length - 1][0])],
    extremeTermsOfNumeratorQ: { least: [least.x, least.y, String(least.c)], greatest: [great.x, great.y, String(great.c)] },
    extremeTermsOfD: { least: [dLo.x, dLo.y, String(dLo.c)], greatest: [dHi.x, dHi.y, String(dHi.c)] },
    perSyllable: perSyl,
  };
});

step('D5', () => {
  const F17 = makePrimeField(17), F27 = makeF27();
  const ev17 = makeEval(F17, [2n, 3n, 5n]);
  const s = [0n, 1n, 0n];
  const ev27 = makeEval(F27, [s, F27.mul(s, s), F27.add(s, F27.one)]);
  const rhoLetter = (F, ev, l, chi = false) => {
    const L = letters[LETTER_NAME[Math.abs(l)]];
    const N = l > 0 ? L.Np : L.Nm;
    return rhoElem(F, ev, chi ? zpChi(N) : N);
  };
  const cache = new Map();
  const rhoL = (F, ev, tag, l, chi) => { const k = `${tag}:${l}:${chi}`; if (!cache.has(k)) cache.set(k, rhoLetter(F, ev, l, chi)); return cache.get(k); };
  const wordMat = (F, ev, tag, w, chi = false) => w.reduce((M, l) => matMul(F, M, rhoL(F, ev, tag, l, chi)), matId(F));
  const Dimage = (F, ev) => {
    let d = F.one;
    const pw = { F1: 4 * out.D1.counts.A1, F2: 4 * out.D1.counts.A2, F3: 4 * out.D1.counts.B };
    for (const p of ['F1', 'F2', 'F3']) {
      const sc = scalarOf(F, rhoElem(F, ev, primes[p].F));
      if (sc === null) throw new Error(`rho(${p}) is not scalar`);
      d = F.mul(d, fieldPow(F, sc, pw[p]));
    }
    return d;
  };
  // F_17
  const Mu = wordMat(F17, ev17, '17', cert.u), Mv = wordMat(F17, ev17, '17', cert.v), Mcv = wordMat(F17, ev17, '17', cert.v, true);
  const D17 = Dimage(F17, ev17);
  const Dinv = F17.inv(D17);
  const su = Mu[0].map((x) => F17.out(F17.mul(x, Dinv)));
  const Muc = matMul(F17, Mu, Mcv);
  const suc = Muc[0].map((x) => F17.out(F17.mul(x, F17.mul(Dinv, Dinv))));
  // F_27
  const Mu27 = wordMat(F27, ev27, '27', cert.u), Mv27 = wordMat(F27, ev27, '27', cert.v);
  const D27 = Dimage(F27, ev27);
  const Dinv27 = F27.inv(D27);
  const su27 = Mu27[0].map((x) => F27.out(F27.mul(x, Dinv27)));
  out.D5 = {
    uAt235mod17: su,
    uChiAt235mod17: suc,
    DAt235mod17: F17.out(D17),
    uMod3AtF27: su27,
    DAtF27: F27.out(D27),
  };
  const D2_17 = F17.mul(D17, D17), D2_27 = F27.mul(D27, D27);
  // inverse of u chi(v) is chi(u) v
  const Mcu = wordMat(F17, ev17, '17', cert.u, true);
  out.extra.D5 = {
    NuNvEqualsD2_F17: matEq(F17, matMul(F17, Mu, Mv), matScale(F17, matId(F17), D2_17)),
    NvNuEqualsD2_F17: matEq(F17, matMul(F17, Mv, Mu), matScale(F17, matId(F17), D2_17)),
    NuNvEqualsD2_F27: matEq(F27, matMul(F27, Mu27, Mv27), matScale(F27, matId(F27), D2_27)),
    NvNuEqualsD2_F27: matEq(F27, matMul(F27, Mv27, Mu27), matScale(F27, matId(F27), D2_27)),
    uChiTimesChiUvIsD4_F17: matEq(F17, matMul(F17, Muc, matMul(F17, Mcu, Mv)), matScale(F17, matId(F17), F17.mul(D2_17, D2_17))),
    F27ModulusIrreducible: F27.irreducibleModulus,
    uAt235mod17FullMatrixRowsNonZeroCounts: Mu.map((row) => row.filter((x) => !F17.isZero(x)).length),
    uChiFirstRowNonZeroCount: suc.filter((x) => x !== 0).length,
  };
});

// ------------------------------------------------------------------------------------------------
// red controls
// ------------------------------------------------------------------------------------------------
step('control_multiplicationModel', () => {
  const truth = relationsReport(MODEL);
  const flips = {};
  let allFlipsFail = true;
  for (const r of [1, 2]) for (let c = 0; c < 3; c++) {
    const SIG2 = MODEL.SIG.map((s) => s.slice());
    SIG2[r][c] = -SIG2[r][c];
    SIG2[3] = SIG2[1].map((x, cc) => x * SIG2[2][cc]); // sigma_ab = sigma_a sigma_b, consistent with the flip
    const rep = relationsReport(makeModel(SIG2, MODEL.PROD));
    const failing = Object.entries(rep).filter(([, v]) => !v).map(([k]) => k);
    const structural = failing.filter((k) => !k.startsWith('action_'));
    flips[`sigma_${REP_NAMES[r]}(${'xyz'[c]}) flipped`] = { failing, failsStructuralRelation: structural.length > 0 };
    if (structural.length === 0) allFlipsFail = false;
  }
  const truthAll = Object.values(truth).every(Boolean);
  out.controls.multiplicationModel = { fired: truthAll && allFlipsFail, detail: { trueModel: truth, trueModelPassesAll: truthAll, flippedModels: flips, tableProductEqualsAffineComposition: out.extra.model.tableProductEqualsAffineComposition } };
});

const MUTATED_PHASES = PAPER_PHASES.map((p, i) => (i === 1 ? [-p[0], p[1]] : p.slice())); // c2 = v0^-1 -> -v0^-1

step('control_phaseChangedLetterFailsNorm', () => {
  const detail = {};
  let fired = true;
  for (const nm of ['A1', 'A2', 'B']) {
    const P = primes[PAPER_TYPES[nm].prime];
    const F8 = zpPow(P.F, 8);
    const Lm = buildLetter(nm, MUTATED_PHASES);
    const plusOnly = zpEq(zpMul(Lm.Np, letters[nm].Nm), F8);
    const plusOnlyRev = zpEq(zpMul(letters[nm].Nm, Lm.Np), F8);
    const both = zpEq(zpMul(Lm.Np, Lm.Nm), F8) && zpEq(zpMul(Lm.Nm, Lm.Np), F8);
    // Lemma 4 recomputed for the consistently mutated letter (reported, not part of "fired")
    const F4tv = new Map();
    for (const [key, c] of zpPow(P.F, 4)) { const g = unpackKey(key); p2AddTerm(F4tv, g[Lm.V.tAxis], 0, c); }
    const lp = lemma4(Lm.Np, Lm, F4tv), lm = lemma4(Lm.Nm, Lm, F4tv);
    detail[nm] = {
      mutatedNplusTimesOriginalNminusEqualsF8: plusOnly, originalNminusTimesMutatedNplusEqualsF8: plusOnlyRev, consistentlyMutatedLetterSatisfies4: both,
      lemma4OfMutatedLetter: { plus: { a: lp.a, b: lp.b, c: lp.c }, minus: { a: lm.a, b: lm.b, c: lm.c } },
    };
    if (plusOnly || plusOnlyRev) fired = false;
  }
  out.controls.phaseChangedLetterFailsNorm = { fired, detail: { mutation: 'c2 = v0^-1 replaced by -v0^-1', ...detail, note: 'with N+ and N- both built from the mutated phases, (4) holds by Lemma 3 for any phases; the control therefore pairs the mutated N+ with the unmutated N-' } };
});

step('control_divisibilityRoutine', () => {
  const detail = {};
  let fired = true;
  for (const p of ['F1', 'F2', 'F3']) {
    const P = primes[p];
    const one = zpMono(GE);
    const t = (N, alpha) => phiAdic(zpSub(N, zpPow(P.F, alpha)), P.V.tAxis, P.phiDense, alpha + 1).holds;
    const two = t(zpMono(GE, 2n), 0);
    const onePlusF2 = t(zpAdd(one, zpPow(P.F, 2)), 0);
    const onePlusF = t(zpAdd(one, P.F), 0);
    // with alpha = 2: X = (F^2 + F^3)/F^2 = 1 + F is 1 mod F; X = (F^2 + F^2 x z)/F^2 = 1 + xz is not
    const hiPowOk = t(zpAdd(zpPow(P.F, 2), zpPow(P.F, 3)), 2);
    const hiPowBad = t(zpAdd(zpPow(P.F, 2), zpMul(zpPow(P.F, 2), zpMono([1, 0, 1, 0]))), 2);
    // a coefficient polynomial at r = ab divisible by F but not by F^2, at alpha = 1
    const notSquare = t(zpAdd(P.F, zpMul(P.F, zpMono([0, 0, 0, 3]))), 1);
    detail[p] = { twoIsOneModF: two, onePlusF2IsOneModF: onePlusF2, onePlusFIsOneModF: onePlusF, alpha2_onePlusF: hiPowOk, alpha2_onePlusXZ: hiPowBad, alpha1_onePlusAB_isOneModF: notSquare };
    if (two || !onePlusF2 || !onePlusF || !hiPowOk || hiPowBad || notSquare) fired = false;
  }
  out.controls.divisibilityRoutine = { fired, detail };
});

step('control_swappedWordNotFreeReduction', () => {
  const red = freeReduce(wordOfOne());
  const u = cert.u.slice();
  const sw = u.slice(); [sw[0], sw[1]] = [sw[1], sw[0]];
  const first = eqVec(sw, red);
  let equalAfterSwap = 0, identicalSwaps = 0;
  for (let i = 0; i + 1 < u.length; i++) {
    const w = u.slice(); [w[i], w[i + 1]] = [w[i + 1], w[i]];
    if (w[i] === w[i + 1]) identicalSwaps++;
    else if (eqVec(w, red)) equalAfterSwap++;
  }
  out.controls.swappedWordNotFreeReduction = { fired: !first && equalAfterSwap === 0, detail: { swappedPositions: [0, 1], swappedWordIsFreeReduction: first, adjacentSwapsTried: u.length - 1, swapsOfEqualLetters: identicalSwaps, swapsStillEqualToFreeReduction: equalAfterSwap } };
});

step('control_congruencesWithChangedPhase', () => {
  const mutated = { ...letters, A1: buildLetter('A1', MUTATED_PHASES) };
  const r = twelveCongruences(mutated, primes, 'control5');
  const perCong = {};
  let anyFail = false;
  for (const p of ['F1', 'F2', 'F3']) for (const w of ['W1', 'W2']) for (const sgn of ['plus', 'minus']) {
    const h = r.out[p][w][sgn].holds;
    perCong[`${p}/${w}/${sgn}`] = h ? 'holds' : 'failed';
    if (!h) anyFail = true;
  }
  out.controls.congruencesWithChangedPhase = { fired: anyFail, detail: { mutatedLetter: 'A1 (N+, N-, C_A1 and F^4 C_A1^-1 from the mutated phases)', mutation: 'c2 = v0^-1 replaced by -v0^-1', perCongruence: perCong, valuations: Object.fromEntries(Object.entries(r.extra).flatMap(([p, o]) => Object.entries(o).flatMap(([w, o2]) => ['plus', 'minus'].map((sg) => [`${p}/${w}/${sg}`, o2[sg].exactValuationOfXminus1])))) } };
});

step('control_representationIsHomomorphism', () => {
  const F17 = makePrimeField(17);
  const ev = makeEval(F17, [2n, 3n, 5n]);
  const truth = homomorphismChecks(F17, ev, MODEL);
  const truthAll = Object.values(truth).every(Boolean);
  // a representation built from a model with sigma_a(y) flipped must fail
  const SIG2 = MODEL.SIG.map((s) => s.slice());
  SIG2[1][1] = -SIG2[1][1]; SIG2[3] = SIG2[1].map((x, c) => x * SIG2[2][c]);
  const bad = homomorphismChecks(F17, ev, makeModel(SIG2, MODEL.PROD));
  const badFails = Object.values(bad).some((x) => !x);
  const F27 = makeF27();
  const s = [0n, 1n, 0n];
  const truth27 = homomorphismChecks(F27, makeEval(F27, [s, F27.mul(s, s), F27.add(s, F27.one)]), MODEL);
  out.controls.representationIsHomomorphism = { fired: truthAll && badFails, detail: { M4_F17: truth, flippedSigmaA_y_M4_F17: bad, M4_F27: truth27 } };
});

// optional extra: the twelve congruences with the phase mutated in all three letter types
step('extra_congruencesAllLettersMutated', () => {
  if (Number(process.hrtime.bigint() - T0) / 1e9 > 1800) { out.extra.congruencesAllLettersMutated = 'skipped: more than half of the cap used'; return; }
  const mutated = { A1: buildLetter('A1', MUTATED_PHASES), A2: buildLetter('A2', MUTATED_PHASES), B: buildLetter('B', MUTATED_PHASES) };
  const r = twelveCongruences(mutated, primes, 'extraAll');
  const per = {};
  for (const p of ['F1', 'F2', 'F3']) for (const w of ['W1', 'W2']) for (const sgn of ['plus', 'minus']) per[`${p}/${w}/${sgn}`] = r.out[p][w][sgn].holds ? 'holds' : 'failed';
  out.extra.congruencesAllLettersMutated = per;
});

out.seconds.total = secondsSince(T0);
out.extra.node = process.version;
out.extra.runStartedUtc = RUN_STARTED_UTC;
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
