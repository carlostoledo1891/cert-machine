#!/usr/bin/env node
/* qmbcheck.js: the second, independent decider of SOS ground-energy certificates (qmb-candidate/1).

   WHAT IT DECIDES. From the same candidate file it recomputes, sharing no code with instruments/qmb/qmbcheck.py:
   the rounding of every Gram/local entry to the grid 2^-p (nearest, ties to even) and its Hermitisation, the exact
   expansion of S = Σ_k v_k† Ĝ_k v_k + Σ_l Z_l ⊗ I into Pauli words, E* = h_I − S_I, the residual r_w = h_w − S_w,
   Σ|r_w|, the invariance of H under the declared generators, the group-averaged Σ|r̄_w| (by closing the generators
   into the whole group and canonicalising every residual word by exhaustive search: a different algorithm from the
   Python Schreier BFS), the residual digest, and E_cert. Given the Python report (--lambdas), it CONFIRMS each
   reported λ_k by deciding Ĝ_k − λ_k·I ⪰ 0 exactly (fraction-free Bareiss; a rational LDLᵀ when a minor vanishes),
   and recomputes E_cert = E* − Σ|r̄| + Σ n_k·min(0, λ_k) + Σ min(0, λ_l) from its own pieces.

   Representation: a word is a string over I,X,Y,Z, site 0 first; products are taken site by site from the 4x4
   table of single-qubit products; numbers are BigInt rationals. No floating point anywhere.

   usage: node instruments/qmb/js/qmbcheck.js CAND.json [--grid 48|exact] [--no-symmetry] [--lambdas PYREPORT.json]
   MIT */
'use strict';
const fs = require('fs');
const crypto = require('crypto');

/* ---------------------------------------------------------------- rationals */
const B = BigInt;
const babs = (a) => (a < 0n ? -a : a);
function bgcd(a, b) { a = babs(a); b = babs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
function Q(n, d = 1n) {
  if (d === 0n) throw new Error('zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const Z0 = Q(0n);
const qadd = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const qsub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const qmul = (a, b) => Q(a.n * b.n, a.d * b.d);
const qneg = (a) => ({ n: -a.n, d: a.d });
const qabs = (a) => ({ n: babs(a.n), d: a.d });
const qcmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const qstr = (a) => (a.d === 1n ? a.n.toString() : a.n.toString() + '/' + a.d.toString());
const qmin0 = (a) => (a.n < 0n ? a : Z0);
const blcm = (a, b) => (a / bgcd(a, b)) * b;

function parseNum(v, what) {
  if (typeof v === 'number') {
    if (!Number.isInteger(v)) throw new Refusal('JSON float in ' + what);
    return Q(B(v));
  }
  if (typeof v !== 'string') throw new Refusal('number expected in ' + what);
  let s = v.trim();
  if (s.includes('/')) { const [a, b] = s.split('/'); return Q(B(a.trim()), B(b.trim())); }
  let exp = 0;
  const m = s.match(/^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/);
  if (!m || (m[2] === '' && (m[3] === undefined || m[3] === ''))) throw new Refusal('unreadable number ' + v);
  const sign = m[1] === '-' ? -1n : 1n;
  const intp = m[2] || '0', frac = m[3] || '';
  exp = (m[4] ? parseInt(m[4], 10) : 0) - frac.length;
  let n = sign * B(intp + frac);
  if (exp >= 0) return Q(n * 10n ** B(exp));
  return Q(n, 10n ** B(-exp));
}

function roundGrid(q, p) { // nearest integer to q·2^p, ties to even
  const m = q.n * (1n << B(p));
  let f = m / q.d; if (m < 0n && f * q.d !== m) f -= 1n; // floor
  const rem = m - f * q.d;                               // 0 <= rem < d
  const twice = 2n * rem;
  if (twice > q.d || (twice === q.d && (f & 1n) === 1n)) f += 1n;
  return f;
}

class Refusal extends Error {}

/* ---------------------------------------------------------------- words */
// single-qubit product a·b = i^e c
const PROD = {};
for (const a of 'IXYZ') { PROD[a] = {}; for (const b of 'IXYZ') PROD[a][b] = null; }
for (const a of 'IXYZ') { PROD['I'][a] = [0, a]; PROD[a]['I'] = [0, a]; PROD[a][a] = [0, 'I']; }
PROD.I.I = [0, 'I'];
PROD.X.Y = [1, 'Z']; PROD.Y.Z = [1, 'X']; PROD.Z.X = [1, 'Y'];
PROD.Y.X = [3, 'Z']; PROD.Z.Y = [3, 'X']; PROD.X.Z = [3, 'Y'];

function parseWord(s, n) {
  const w = new Array(n).fill('I');
  s = s.trim();
  if (s === 'I' || s === '') return w.join('');
  for (const tok of s.split(/\s+/)) {
    const a = tok[0], k = Number(tok.slice(1));
    if (!'XYZ'.includes(a) || !/^\d+$/.test(tok.slice(1)) || k >= n) throw new Refusal('bad token ' + tok);
    if (w[k] !== 'I') throw new Refusal('site twice in ' + s);
    w[k] = a;
  }
  return w.join('');
}
function wordMul(u, v) { // returns [e, word]
  let e = 0; const out = new Array(u.length);
  for (let i = 0; i < u.length; i++) { const [f, c] = PROD[u[i]][v[i]]; e += f; out[i] = c; }
  return [e & 3, out.join('')];
}

/* ---------------------------------------------------------------- matrices */
function readMatrix(blk, dim, what) {
  const re = blk.re, im = blk.im;
  const ok = (M) => Array.isArray(M) && M.length === dim && M.every((r) => Array.isArray(r) && r.length === dim);
  if (!ok(re) || (im !== undefined && im !== null && !ok(im))) throw new Refusal(what + ': bad matrix shape');
  const R = re.map((r) => r.map((v) => parseNum(v, what)));
  const I = im ? im.map((r) => r.map((v) => parseNum(v, what))) : R.map((r) => r.map(() => Z0));
  return [R, I];
}
// Ĝ = (G̃ + G̃†)/2 as exact rationals, G̃ = the grid rounding (or G itself when grid is exact)
function hermitise(R, I, grid) {
  const n = R.length;
  let gr, gi;
  if (grid === 'exact') { gr = R; gi = I; }
  else {
    const den = 1n << B(grid);
    gr = R.map((r) => r.map((v) => Q(roundGrid(v, grid), den)));
    gi = I.map((r) => r.map((v) => Q(roundGrid(v, grid), den)));
  }
  const half = Q(1n, 2n);
  const Hr = [], Hi = [];
  for (let a = 0; a < n; a++) {
    Hr.push([]); Hi.push([]);
    for (let b = 0; b < n; b++) {
      Hr[a].push(qmul(half, qadd(gr[a][b], gr[b][a])));
      Hi[a].push(qmul(half, qsub(gi[a][b], gi[b][a])));
    }
  }
  return [Hr, Hi];
}

/* ---------------------------------------------------------------- PSD decision of Ĝ − λI */
function psdConfirm(Hr, Hi, lam) {
  const n = Hr.length;
  let D = lam.d;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { D = blcm(D, Hr[i][j].d); D = blcm(D, Hi[i][j].d); }
  const toInt = (q) => (q.n * D) / q.d;
  const lamI = toInt(lam);
  const Mr = [], Mi = [];
  for (let i = 0; i < n; i++) {
    Mr.push(Hr[i].map(toInt)); Mi.push(Hi[i].map(toInt));
    Mr[i][i] -= lamI;
  }
  // Bareiss on a copy; pivots are the leading principal minors (real for a Hermitian matrix)
  const Ar = Mr.map((r) => r.slice()), Ai = Mi.map((r) => r.slice());
  let prev = 1n;
  for (let k = 0; k < n; k++) {
    const p = Ar[k][k];
    if (Ai[k][k] !== 0n) return { ok: false, how: 'non-real pivot' };
    if (p < 0n) return { ok: false, how: 'negative minor at ' + k };
    if (p === 0n) return ldlRational(Mr, Mi); // a vanishing minor: decide semidefiniteness the slow way
    for (let i = k + 1; i < n; i++) {
      const aikr = Ar[i][k], aiki = Ai[i][k];
      for (let j = k + 1; j < n; j++) {
        const akjr = Ar[k][j], akji = Ai[k][j];
        const xr = p * Ar[i][j] - (aikr * akjr - aiki * akji);
        const xi = p * Ai[i][j] - (aikr * akji + aiki * akjr);
        if (xr % prev !== 0n || xi % prev !== 0n) throw new Error('Bareiss division not exact');
        Ar[i][j] = xr / prev; Ai[i][j] = xi / prev;
      }
    }
    prev = p;
  }
  return { ok: true, how: 'bareiss (all leading minors > 0)' };
}
function ldlRational(Mr, Mi) {
  const n = Mr.length;
  const R = Mr.map((r) => r.map((v) => Q(v))), I = Mi.map((r) => r.map((v) => Q(v)));
  for (let k = 0; k < n; k++) {
    const d = R[k][k];
    if (d.n < 0n) return { ok: false, how: 'ldl: negative pivot' };
    if (d.n === 0n) {
      for (let j = k + 1; j < n; j++) if (R[k][j].n !== 0n || I[k][j].n !== 0n) return { ok: false, how: 'ldl: zero pivot, non-zero row' };
      continue;
    }
    for (let i = k + 1; i < n; i++) {
      if (R[i][k].n === 0n && I[i][k].n === 0n) continue;
      const fr = Q(R[i][k].n * d.d, R[i][k].d * d.n), fi = Q(I[i][k].n * d.d, I[i][k].d * d.n);
      for (let j = k + 1; j < n; j++) {
        const br = R[k][j], bi = I[k][j];
        if (br.n === 0n && bi.n === 0n) continue;
        R[i][j] = qsub(R[i][j], qsub(qmul(fr, br), qmul(fi, bi)));
        I[i][j] = qsub(I[i][j], qadd(qmul(fr, bi), qmul(fi, br)));
      }
    }
  }
  return { ok: true, how: 'ldl-rational (semidefinite)' };
}

/* ---------------------------------------------------------------- local blocks */
// column b of a single-qubit matrix has one non-zero: [row, value as [re, im]]
const COL = {
  I: (b) => [b, [1n, 0n]],
  X: (b) => [1 - b, [1n, 0n]],
  Y: (b) => (b === 0 ? [1, [0n, 1n]] : [0, [0n, -1n]]),
  Z: (b) => [b, [b === 0 ? 1n : -1n, 0n]],
};
function localCoeffs(Hr, Hi, k) { // {localword: [re, im] rational} with coefficient tr(Z w)/2^k
  const out = new Map();
  const dim = 1 << k;
  const den = Q(1n, B(dim));
  const total = 4 ** k;
  for (let code = 0; code < total; code++) {
    const letters = []; let c = code;
    for (let t = 0; t < k; t++) { letters.push('IXYZ'[c & 3]); c >>= 2; }
    let tr = Z0, ti = Z0;
    for (let b = 0; b < dim; b++) {
      let row = 0, vr = 1n, vi = 0n;
      for (let t = 0; t < k; t++) {
        const [r, [er, ei]] = COL[letters[t]]((b >> t) & 1);
        row |= r << t;
        const nr = vr * er - vi * ei, ni = vr * ei + vi * er; vr = nr; vi = ni;
      }
      // (Z W)_{bb} gets Z[b][row]·W[row][b]
      const zr = Hr[b][row], zi = Hi[b][row];
      tr = qadd(tr, qsub(qmul(zr, Q(vr)), qmul(zi, Q(vi))));
      ti = qadd(ti, qadd(qmul(zr, Q(vi)), qmul(zi, Q(vr))));
    }
    if (tr.n !== 0n || ti.n !== 0n) out.set(letters, [qmul(tr, den), qmul(ti, den)]);
  }
  return out;
}

/* ---------------------------------------------------------------- symmetry */
function parseGen(spec, n, idx) {
  const perm = spec.sites || [...Array(n).keys()];
  const sorted = [...perm].sort((a, b) => a - b);
  if (perm.length !== n || sorted.some((v, i) => v !== i)) throw new Refusal('symmetry ' + idx + ': not a permutation');
  const L = spec.letters || { X: '+X', Y: '+Y', Z: '+Z' };
  const lm = { I: [1, 'I'] };
  const imgs = new Set();
  for (const a of 'XYZ') {
    const t = L[a];
    if (typeof t !== 'string' || !/^[+-][XYZ]$/.test(t)) throw new Refusal('symmetry ' + idx + ': bad letter map');
    lm[a] = [t[0] === '+' ? 1 : -1, t[1]]; imgs.add(t[1]);
  }
  if (imgs.size !== 3) throw new Refusal('symmetry ' + idx + ': letter map not a permutation');
  return { perm, lm };
}
function applyGen(g, w) { // [sign, word]
  const out = new Array(w.length);
  let s = 1;
  for (let i = 0; i < w.length; i++) { const [sg, c] = g.lm[w[i]]; s *= sg; out[g.perm[i]] = c; }
  return [s, out.join('')];
}
function compose(g, h) { // (g∘h)(w) = g(h(w))
  const n = g.perm.length;
  const perm = new Array(n);
  for (let i = 0; i < n; i++) perm[i] = g.perm[h.perm[i]];
  const lm = { I: [1, 'I'] };
  for (const a of 'XYZ') { const [s1, b] = h.lm[a]; const [s2, c] = g.lm[b]; lm[a] = [s1 * s2, c]; }
  return { perm, lm };
}
const genKey = (g) => g.perm.join(',') + '|' + 'XYZ'.split('').map((a) => g.lm[a][0] + g.lm[a][1]).join('');
function closeGroup(gens, n) {
  const id = { perm: [...Array(n).keys()], lm: { I: [1, 'I'], X: [1, 'X'], Y: [1, 'Y'], Z: [1, 'Z'] } };
  const seen = new Map([[genKey(id), id]]);
  const queue = [id];
  while (queue.length) {
    const h = queue.shift();
    for (const g of gens) {
      const c = compose(g, h); const k = genKey(c);
      if (!seen.has(k)) { seen.set(k, c); queue.push(c); }
    }
    if (seen.size > 200000) throw new Refusal('group too large for the exhaustive decider');
  }
  return [...seen.values()];
}

/* ---------------------------------------------------------------- translation-covariant blocks */
// cos and sin of a multiple of 30 degrees, each as [rational, coefficient of sqrt 3]
const HALF = Q(1n, 2n), ONE = Q(1n), NEG = (q) => qneg(q);
const TRIGJS = new Map();
{
  const r = (a) => [a, Z0], s3 = (a) => [Z0, a];
  const table = [[0, r(ONE), r(Z0)], [30, s3(HALF), r(HALF)], [60, r(HALF), s3(HALF)], [90, r(Z0), r(ONE)]];
  for (const [deg, c, sn] of table) {
    TRIGJS.set(deg, [c, sn]);                                        // first quadrant
    TRIGJS.set(180 - deg, [[NEG(c[0]), NEG(c[1])], sn]);              // cos(180−x) = −cos x, sin same
    TRIGJS.set((180 + deg) % 360, [[NEG(c[0]), NEG(c[1])], [NEG(sn[0]), NEG(sn[1])]]);
    TRIGJS.set((360 - deg) % 360, [c, [NEG(sn[0]), NEG(sn[1])]]);
  }
}
function permPower(p, k) { let q = [...p.keys()]; for (let i = 0; i < k; i++) q = q.map((v) => p[v]); return q; }
function samePerm(a, b) { return a.length === b.length && a.every((v, i) => v === b[i]); }
function parseTBlock(spec, n, idx, grid) {
  const types = (spec.types || []).map((w) => parseWord(w, n));
  const tr = spec.translations;
  if (!Array.isArray(tr) || tr.length < 1 || tr.length > 2) throw new Refusal('tblock ' + idx + ': 1 or 2 translations');
  const gens = [], orders = [];
  for (const g of tr) {
    const p = g.sites, L = g.order;
    if (!Array.isArray(p) || p.length !== n || [...p].sort((a, b) => a - b).some((v, i) => v !== i) || !Number.isInteger(L) || L < 1)
      throw new Refusal('tblock ' + idx + ': bad translation');
    if (12 % L !== 0) throw new Refusal('tblock ' + idx + ': order does not divide 12');
    gens.push(p); orders.push(L);
  }
  if (gens.length === 1) { gens.push([...Array(n).keys()]); orders.push(1); }
  const [L1, L2] = orders;
  const id = [...Array(n).keys()];
  for (let i = 0; i < 2; i++) if (!samePerm(permPower(gens[i], orders[i]), id)) throw new Refusal('tblock ' + idx + ': wrong order');
  const c01 = gens[0].map((v) => gens[1][v]), c10 = gens[1].map((v) => gens[0][v]);
  if (!samePerm(c01, c10)) throw new Refusal('tblock ' + idx + ': translations do not commute');
  const offsets = [], perm = new Map();
  for (let d1 = 0; d1 < L1; d1++) for (let d2 = 0; d2 < L2; d2++) {
    const a = permPower(gens[0], d1), b = permPower(gens[1], d2);
    offsets.push([d1, d2]); perm.set(d1 + ',' + d2, a.map((v) => b[v]));
  }
  if (new Set([...perm.values()].map((p) => p.join(','))).size !== L1 * L2) throw new Refusal('tblock ' + idx + ': group not faithful');
  const t = types.length;
  const raw = new Map();
  for (const [key, blk] of Object.entries(spec.C || {})) {
    const [d1, d2] = key.split(',').map((v) => parseInt(v, 10));
    if (!(d1 >= 0 && d1 < L1 && d2 >= 0 && d2 < L2)) throw new Refusal('tblock ' + idx + ': offset out of range');
    const [R, I] = readMatrix(blk, t, 'tblock ' + idx);
    const den = 1n << B(grid === 'exact' ? 0 : grid);
    const rd = (v) => (grid === 'exact' ? v : Q(roundGrid(v, grid), den));
    raw.set(d1 + ',' + d2, [R.map((r) => r.map(rd)), I.map((r) => r.map(rd))]);
  }
  const zero = Array.from({ length: t }, () => Array(t).fill(Z0));
  const Cr = new Map(), Ci = new Map();
  for (const [d1, d2] of offsets) {
    const key = d1 + ',' + d2, mkey = ((L1 - d1) % L1) + ',' + ((L2 - d2) % L2);
    const [Rd, Id] = raw.get(key) || [zero, zero];
    const [Rm, Im] = raw.get(mkey) || [zero, zero];
    Cr.set(key, Rd.map((row, a) => row.map((v, b) => qmul(HALF, qadd(v, Rm[b][a])))));
    Ci.set(key, Id.map((row, a) => row.map((v, b) => qmul(HALF, qsub(v, Im[b][a])))));
  }
  return { types, gens, orders, offsets, perm, L1, L2, size: L1 * L2, t, n: t * L1 * L2, Cr, Ci };
}
function permWord(p, w) { const out = new Array(w.length).fill('I'); for (let i = 0; i < w.length; i++) if (w[i] !== 'I') out[p[i]] = w[i]; return out.join(''); }
// D_k = P + sqrt3·Q, as four rational matrices
function momentumBlock(tb, k1, k2) {
  const t = tb.t;
  const mk = () => Array.from({ length: t }, () => Array(t).fill(Z0));
  const Pr = mk(), Pi = mk(), Qr = mk(), Qi = mk();
  for (const [d1, d2] of tb.offsets) {
    const deg = ((360 * k1 * d1) / tb.L1 + (360 * k2 * d2) / tb.L2) % 360;
    const [[cr0, cr3], [sr0, sr3]] = TRIGJS.get(deg);
    const R = tb.Cr.get(d1 + ',' + d2), I = tb.Ci.get(d1 + ',' + d2);
    for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) {
      const x = R[a][b], y = I[a][b];
      if (x.n === 0n && y.n === 0n) continue;
      // (x + i y)(cos + i sin)
      Pr[a][b] = qadd(Pr[a][b], qsub(qmul(x, cr0), qmul(y, sr0)));
      Qr[a][b] = qadd(Qr[a][b], qsub(qmul(x, cr3), qmul(y, sr3)));
      Pi[a][b] = qadd(Pi[a][b], qadd(qmul(x, sr0), qmul(y, cr0)));
      Qi[a][b] = qadd(Qi[a][b], qadd(qmul(x, sr3), qmul(y, cr3)));
    }
  }
  return [Pr, Pi, Qr, Qi];
}
function bisqrt(v) { if (v < 2n) return v; let x = B(Math.floor(Math.sqrt(Number(v)))) || 1n; for (;;) { const y = (x + v / x) >> 1n; if (y >= x && y - x <= 1n) { while (x * x > v) x -= 1n; while ((x + 1n) * (x + 1n) <= v) x += 1n; return x; } x = y; } }
const R3BITS_JS = 160n;
// confirm D_k − λ I ⪰ 0:  M = P + r·Q − (λ + 2^-160‖Q‖_∞) I, r = R/2^160 ≤ √3 < r + 2^-160; coarsen M to 2^-72 and
// show M' − t·2^-72 I ⪰ 0 (every entry moved by at most 2^-72 in |re| + |im|)
function tblockConfirm(tb, k1, k2, lam) {
  const t = tb.t;
  const [Pr, Pi, Qr, Qi] = momentumBlock(tb, k1, k2);
  const R = bisqrt(3n << (2n * R3BITS_JS));
  if (!(R * R <= 3n << (2n * R3BITS_JS) && (R + 1n) * (R + 1n) > 3n << (2n * R3BITS_JS))) throw new Error('isqrt');
  const r3 = Q(R, 1n << R3BITS_JS);
  let qn = Z0;
  for (let a = 0; a < t; a++) { let row = Z0; for (let b = 0; b < t; b++) row = qadd(row, qadd(qabs(Qr[a][b]), qabs(Qi[a][b]))); if (qcmp(row, qn) > 0) qn = row; }
  const shift = qadd(lam, qmul(qn, Q(1n, 1n << R3BITS_JS)));
  const G72 = 1n << 72n;
  const rnd = (q) => { const m = q.n * G72; let f = m / q.d; if (m < 0n && f * q.d !== m) f -= 1n; const rem = m - f * q.d; if (2n * rem >= q.d) f += 1n; return f; };
  const Mr = [], Mi = [];
  for (let a = 0; a < t; a++) {
    Mr.push([]); Mi.push([]);
    for (let b = 0; b < t; b++) {
      let re = qadd(Pr[a][b], qmul(r3, Qr[a][b]));
      if (a === b) re = qsub(re, shift);
      const im = qadd(Pi[a][b], qmul(r3, Qi[a][b]));
      Mr[a].push(Q(rnd(re) - (a === b ? B(t) : 0n), G72)); Mi[a].push(Q(rnd(im), G72));
    }
  }
  return psdConfirm(Mr, Mi, Z0);
}

/* ---------------------------------------------------------------- the check */
function decide(path, opts) {
  const text = fs.readFileSync(path, 'utf8');
  const cand = JSON.parse(text, function (key, value, ctx) {
    if (typeof value === 'number' && ctx && !/^-?\d+$/.test(ctx.source)) throw new Refusal('JSON float ' + ctx.source);
    return value;
  });
  if (cand.format !== 'qmb-candidate/1') throw new Refusal('format');
  const n = cand.n_sites;
  const grid = opts.grid;
  const H = new Map();
  for (const [ws, c] of cand.hamiltonian || []) {
    const w = parseWord(ws, n);
    H.set(w, qadd(H.get(w) || Z0, parseNum(c, 'hamiltonian')));
  }
  for (const [w, c] of [...H]) if (c.n === 0n) H.delete(w);
  const Sr = new Map(), Si = new Map();
  const add = (w, cr, ci) => {
    Sr.set(w, qadd(Sr.get(w) || Z0, cr));
    Si.set(w, qadd(Si.get(w) || Z0, ci));
  };
  const blocks = [];
  (cand.blocks || []).forEach((blk, bi) => {
    const basis = (blk.basis || []).map((s) => parseWord(s, n));
    const [R, I] = readMatrix(blk, basis.length, 'block ' + bi);
    const [Hr, Hi] = hermitise(R, I, grid);
    blocks.push({ basis, Hr, Hi });
    // accumulate on a common integer denominator for speed, then convert once
    const acc = new Map();
    let D = 1n;
    for (const row of Hr) for (const q of row) D = blcm(D, q.d);
    for (const row of Hi) for (const q of row) D = blcm(D, q.d);
    for (let a = 0; a < basis.length; a++) {
      for (let b = 0; b < basis.length; b++) {
        const gr = (Hr[a][b].n * D) / Hr[a][b].d, gi = (Hi[a][b].n * D) / Hi[a][b].d;
        if (gr === 0n && gi === 0n) continue;
        const [e, w] = wordMul(basis[a], basis[b]);
        // (gr + i gi)·i^e
        let cr = gr, ci = gi;
        for (let t = 0; t < e; t++) { const nr = -ci, ni = cr; cr = nr; ci = ni; }
        const cur = acc.get(w) || [0n, 0n];
        cur[0] += cr; cur[1] += ci; acc.set(w, cur);
      }
    }
    for (const [w, [cr, ci]] of acc) add(w, Q(cr, D), Q(ci, D));
  });
  const locals = [];
  (cand.local || []).forEach((blk, li) => {
    const sites = blk.sites; const k = sites.length;
    if (new Set(sites).size !== k || sites.some((s) => !Number.isInteger(s) || s < 0 || s >= n)) throw new Refusal('local sites');
    const [R, I] = readMatrix(blk, 1 << k, 'local ' + li);
    const [Hr, Hi] = hermitise(R, I, grid);
    locals.push({ Hr, Hi });
    for (const [letters, [cr, ci]] of localCoeffs(Hr, Hi, k)) {
      const w = new Array(n).fill('I');
      letters.forEach((a, t) => { w[sites[t]] = a; });
      add(w.join(''), cr, ci);
    }
  });
  // tblocks: path "avg" (|T|·Re X) when symmetry is used and every non-trivial translation is a declared generator
  // with the identity letter map; otherwise path "full" (Σ_u T^u X)
  const declared = (opts.symmetry && cand.symmetry && cand.symmetry.length)
    ? cand.symmetry.filter((g) => !g.letters || ['X', 'Y', 'Z'].every((a) => g.letters[a] === '+' + a)).map((g) => g.sites || [...Array(n).keys()])
    : null;
  const tbs = (cand.tblocks || []).map((spec, i) => parseTBlock(spec, n, i, grid));
  const paths = [];
  for (const tb of tbs) {
    let D = 1n;
    for (const M of [...tb.Cr.values(), ...tb.Ci.values()]) for (const row of M) for (const q of row) D = blcm(D, q.d);
    const acc = new Map();
    for (const [d1, d2] of tb.offsets) {
      const key = d1 + ',' + d2, p = tb.perm.get(key), R = tb.Cr.get(key), I = tb.Ci.get(key);
      const sh = tb.types.map((m) => permWord(p, m));
      for (let a = 0; a < tb.t; a++) for (let b = 0; b < tb.t; b++) {
        const gr = (R[a][b].n * D) / R[a][b].d, gi = (I[a][b].n * D) / I[a][b].d;
        if (gr === 0n && gi === 0n) continue;
        const [e, w] = wordMul(tb.types[a], sh[b]);
        let cr = gr, ci = gi;
        for (let s2 = 0; s2 < e; s2++) { const nr = -ci, ni = cr; cr = nr; ci = ni; }
        const cur = acc.get(w) || [0n, 0n]; cur[0] += cr; cur[1] += ci; acc.set(w, cur);
      }
    }
    const nontriv = tb.gens.filter((g, i) => tb.orders[i] > 1);
    const avg = declared !== null && nontriv.every((g) => declared.some((d) => samePerm(d, g)));
    paths.push(avg ? 'avg' : 'full');
    if (avg) {
      for (const [w, [cr]] of acc) add(w, Q(cr * B(tb.size), D), Z0);
    } else {
      for (const [d1, d2] of tb.offsets) {
        const p = tb.perm.get(d1 + ',' + d2);
        for (const [w, [cr, ci]] of acc) add(permWord(p, w), Q(cr, D), Q(ci, D));
      }
    }
  }
  for (const [w, v] of Si) if (v.n !== 0n) throw new Refusal('non-real coefficient of ' + w + ' in S');
  const ID = 'I'.repeat(n);
  const Estar = qsub(H.get(ID) || Z0, Sr.get(ID) || Z0);
  const r = new Map();
  for (const w of new Set([...H.keys(), ...Sr.keys()])) {
    if (w === ID) continue;
    const v = qsub(H.get(w) || Z0, Sr.get(w) || Z0);
    if (v.n !== 0n) r.set(w, v);
  }
  let L1raw = Z0;
  for (const v of r.values()) L1raw = qadd(L1raw, qabs(v));
  // symmetry
  let L1sym = L1raw, groupSize = 1, invariant = null, orbits = r.size, dead = 0, rep_search = 'none';
  if (opts.symmetry && cand.symmetry && cand.symmetry.length) {
    const gens = cand.symmetry.map((g, i) => parseGen(g, n, i));
    invariant = true;
    for (const g of gens) {
      const img = new Map();
      for (const [w, c] of H) { const [s, w2] = applyGen(g, w); img.set(w2, qadd(img.get(w2) || Z0, s > 0 ? c : qneg(c))); }
      for (const [w, c] of [...img]) if (c.n === 0n) img.delete(w);
      if (img.size !== H.size) invariant = false;
      for (const [w, c] of img) if (!H.has(w) || qcmp(H.get(w), c) !== 0) invariant = false;
    }
    if (!invariant) throw new Refusal('H is not invariant under the declared generators');
    // translations first: when a tblock (path avg) supplies a regular translation group, normal in the group, every
    // word is anchored under it and only the remaining generators are closed and searched exhaustively
    const tbAvg = tbs.find((tb, i) => paths[i] === 'avg' && tb.size === n);
    let tfirst = null;
    if (tbAvg && !opts.noTwoStage) {
      const Tp = [...tbAvg.perm.values()];
      const to0 = new Map();
      let regular = Tp.length === n;
      for (const pp of Tp) for (let st = 0; st < n; st++) if (pp[st] === 0) { if (to0.has(st)) regular = false; to0.set(st, pp); }
      regular = regular && to0.size === n;
      const keys = new Set(Tp.map((pp) => pp.join(',')));
      const normal = gens.every((g) => {
        const inv = new Array(n); g.perm.forEach((t2, s2) => { inv[t2] = s2; });
        return Tp.every((t) => keys.has([...Array(n).keys()].map((s2) => g.perm[t[inv[s2]]]).join(',')));
      });
      if (regular && normal) {
        const isT = (g) => ['X', 'Y', 'Z'].every((a) => g.lm[a][0] === 1 && g.lm[a][1] === a) && keys.has(g.perm.join(','));
        const P = closeGroup(gens.filter((g) => !isT(g)), n);
        tfirst = { to0, P };
      }
    }
    if (tfirst) {
      const anchor = (pairs) => {
        let best = null, bestPairs = null;
        for (const [st] of pairs) {
          const e = tfirst.to0.get(st);
          const m = pairs.map(([q, a]) => [e[q], a]).sort((u, v) => u[0] - v[0]);
          const key = m.map(([q, a]) => a + q).join(' ');
          if (best === null || key < best) { best = key; bestPairs = m; }
        }
        return [best, bestPairs];
      };
      const memo = new Map();
      const Tsum = new Map(), aliveR = new Map();
      groupSize = tfirst.P.length * n;
      for (const [w, v] of r) {
        const pairs = [];
        for (let i = 0; i < n; i++) if (w[i] !== 'I') pairs.push([i, w[i]]);
        const [cT, cPairs] = anchor(pairs);
        let info = memo.get(cT);
        if (!info) {
          let best = null; let signs = new Set();
          for (const g of tfirst.P) {
            let sg = 1;
            const img = cPairs.map(([q, a]) => { const [s1, b1] = g.lm[a]; sg *= s1; return [g.perm[q], b1]; });
            const [k2] = anchor(img);
            if (best === null || k2 < best) { best = k2; signs = new Set([sg]); } else if (k2 === best) signs.add(sg);
          }
          info = { rep: best, sign: [...signs][0], dead: signs.size > 1 };
          memo.set(cT, info);
        }
        if (info.dead) aliveR.set(info.rep, false); else if (!aliveR.has(info.rep)) aliveR.set(info.rep, true);
        Tsum.set(info.rep, qadd(Tsum.get(info.rep) || Z0, info.sign > 0 ? v : qneg(v)));
      }
      L1sym = Z0; orbits = Tsum.size; dead = 0;
      for (const [w0, t] of Tsum) { if (aliveR.get(w0)) L1sym = qadd(L1sym, qabs(t)); else dead++; }
    }
    const G = tfirst ? [] : closeGroup(gens, n);
    if (!tfirst) groupSize = G.length;
    const T = new Map(), alive = new Map();
    for (const [w, v] of (tfirst ? [] : r)) {
      let best = null, signs = new Set();
      for (const g of G) {
        const [s, w2] = applyGen(g, w);
        if (best === null || w2 < best) { best = w2; signs = new Set([s]); }
        else if (w2 === best) signs.add(s);
      }
      // the stabiliser of the representative acts by −1 iff both signs carry w onto it
      const s = [...signs][0];
      if (signs.size > 1) alive.set(best, false); else if (!alive.has(best)) alive.set(best, true);
      T.set(best, qadd(T.get(best) || Z0, s > 0 ? v : qneg(v)));
    }
    if (!tfirst) {
      L1sym = Z0; orbits = T.size; dead = 0;
      for (const [w0, t] of T) { if (alive.get(w0)) L1sym = qadd(L1sym, qabs(t)); else dead++; }
    }
    rep_search = tfirst ? 'translations first' : 'exhaustive';
  }
  const lines = [...r].map(([w, v]) => w + ' ' + qstr(v)).sort();
  const textOut = ['Estar ' + qstr(Estar), 'L1raw ' + qstr(L1raw), 'L1sym ' + qstr(L1sym)].concat(lines).join('\n') + '\n';
  const digest = crypto.createHash('sha256').update(textOut).digest('hex');
  const rep = {
    decider: 'qmbcheck.js', candidate: path, n_sites: n, grid,
    E_star: qstr(Estar), L1_raw: qstr(L1raw), L1_sym: qstr(L1sym), residual_words: r.size,
    group_size: groupSize, orbits, dead_orbits: dead, H_invariant: invariant, residual_digest: digest, tblock_paths: paths, orbit_search: rep_search,
  };
  if (opts.lambdas) {
    const py = JSON.parse(fs.readFileSync(opts.lambdas, 'utf8'));
    let term = Z0; const conf = []; let allOk = true;
    const tbmin = tbs.map(() => Z0), tbseen = tbs.map(() => new Set());
    for (const L of py.lambdas || []) {
      const lam = parseNum(L.lambda, 'lambda');
      if (L.kind === 'tblock') {
        const tb = tbs[L.index];
        const [k1, k2] = L.k.split(',').map((v) => parseInt(v, 10));
        const res = tblockConfirm(tb, k1, k2, lam);
        conf.push({ kind: 'tblock', index: L.index, k: L.k, lambda: L.lambda, confirmed: res.ok, how: res.how });
        if (!res.ok) allOk = false;
        tbseen[L.index].add(k1 + ',' + k2);
        if (qcmp(lam, tbmin[L.index]) < 0) tbmin[L.index] = lam;
        continue;
      }
      const M = L.kind === 'block' ? blocks[L.index] : locals[L.index];
      const nk = L.kind === 'block' ? M.basis.length : 1;
      const res = psdConfirm(M.Hr, M.Hi, lam);
      conf.push({ kind: L.kind, index: L.index, lambda: L.lambda, confirmed: res.ok, how: res.how });
      if (!res.ok) allOk = false;
      term = qadd(term, qmul(Q(B(nk)), qmin0(lam)));
    }
    // every block and every local block must carry exactly one λ
    const want = new Set([...blocks.keys()].map((i) => 'block' + i).concat([...locals.keys()].map((i) => 'local' + i)));
    const got = (py.lambdas || []).filter((L) => L.kind !== 'tblock').map((L) => L.kind + L.index);
    if (got.length !== want.size || new Set(got).size !== got.length || got.some((k) => !want.has(k))) allOk = false;
    tbs.forEach((tb, i) => {
      if (tbseen[i].size !== tb.size || tb.offsets.some(([a, b]) => !tbseen[i].has(a + ',' + b))) allOk = false;
      term = qadd(term, qmul(Q(B(tb.n)), tbmin[i]));
    });
    const Ecert = qadd(qsub(Estar, L1sym), term);
    rep.lambdas_confirmed = conf;
    rep.all_lambdas_confirmed = allOk;
    rep.E_cert = qstr(Ecert);
    rep.agrees_with_python = allOk && py.E_cert === rep.E_cert && py.residual_digest === digest;
  }
  return rep;
}

function main() {
  const args = process.argv.slice(2);
  const opts = { grid: 48, symmetry: true, lambdas: null };
  let path = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--grid') { const g = args[++i]; opts.grid = g === 'exact' ? 'exact' : parseInt(g, 10); }
    else if (args[i] === '--no-symmetry') opts.symmetry = false;
    else if (args[i] === '--one-stage') opts.noTwoStage = true;
    else if (args[i] === '--lambdas') opts.lambdas = args[++i];
    else path = args[i];
  }
  let rep;
  try { rep = decide(path, opts); }
  catch (e) { if (e instanceof Refusal) rep = { decider: 'qmbcheck.js', candidate: path, verdict: 'REFUSED', refusal: e.message }; else throw e; }
  process.stdout.write(JSON.stringify(rep, null, 1) + '\n');
}
main();
