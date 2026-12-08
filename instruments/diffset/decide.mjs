#!/usr/bin/env node
/*
 * instruments/diffset/decide.mjs -- decider B of the multiplier-conjecture check pre-registered in
 * corpus/multiplier-conjecture/preregistration.json (registered 2026-12-08T12:17:12Z).
 *
 * WHAT IT DECIDES, for each finite object the pre-registration names:
 *   E1        the explicit set of Feng, Kang, Schmidt and Xiang (arXiv:2612.09665v1, Section 1) in Z_3^2 x Z_85;
 *   K(p,r,m)  the set of Kolsch's Theorem 10 (arXiv:2612.07668v1; Notation 4, Theorems 6, 7, 10, 12) with c_j = 0,
 *             for (p,r,m) = (3,2,2) [stage 1] and (7,2,2), (3,3,2), (3,2,4) [stage 2];
 * and for every object:
 *   - size:            |D| = k (D is built as a set; the multiset size of the union is reported beside it);
 *   - difference set:  for every g != 0 in G, #{(d1,d2) in D^2 : d1 - d2 = g} = lambda, counted over ALL |D|^2
 *                      ordered pairs into an integer array indexed by the group element;
 *   - hypothesis:      l prime, l | n and l does not divide v (n = k - lambda);
 *   - not a multiplier: lD != D + g for every one of the v translates g (sets compared exactly);
 *   - for E1 and K(3,2,2): every s in [1,255) with gcd(s,765) = 1 such that sD = D + g for some g (s acts by
 *     multiplying each coordinate; the exponent of G is 255);
 *   - E1 against K(3,2,2): equal, translates, or images under Aut(Z_3^2 x Z_85) = GL(2,3) x Z_85^* composed with
 *     a translation (REFUSED (time) if that search passes 10 minutes);
 *   - the red controls of the pre-registration (each reports whether it fired).
 *
 * PROVENANCE. Written clean-room from the pre-registration and the text of the two papers only (pdftotext copies).
 * It shares no code with decider A and was written without reading it. No program of either set of authors exists
 * or is run here.
 *
 * CHOICES (the papers leave these free; each is stated here and in the output under "choices" / "fields"):
 *   - V = F_p^r; an element u = (u_0,...,u_{r-1}) is indexed as sum u_i p^i. A group element (u, y) of
 *     G = V x Z_W is indexed as a*W + y with a the index of u. Output shows elements as {u: [...], y}.
 *   - The t linear forms f_j(u) = a_j . u: a_j runs over the nonzero vectors of F_p^r whose first nonzero coordinate
 *     (lowest index) is 1 -- one per line through the origin, so the kernels are the t distinct hyperplanes -- sorted
 *     lexicographically ascending, j = 1..t. For p = 3, r = 2 this is a_1..a_4 = (0,1), (1,0), (1,1), (1,2).
 *   - c_j = 0 for every j.
 *   - Finite fields F_{p^e} = F_p[x]/(f) with f fixed below, checked irreducible by trial division by every monic
 *     polynomial of degree 1..floor(e/2); gamma = the smallest-encoded element whose multiplicative order is N = p^e - 1,
 *     the order confirmed by enumerating all N powers (gamma^i != 1 for 0 < i < N, gamma^N = 1).
 *   - Tr_{F_{Q^m}/F_Q}(y) = y + y^Q + ... + y^(Q^(m-1)), computed by exponentiation in the field; "= 1" is the
 *     field's one. Cross-checked against Tr(gamma^i) = sum_k gamma^(i Q^k mod N) from the power table.
 *   - In E1, j in L is an element of Z_255, reduced mod 85 for c and mod 3 for a_t . x.
 *
 * ARITHMETIC. Integers only: JS Numbers are used only as integers below 2^53 (products asserted safe), integer
 * division is (a - a mod b) / b, and the counts live in Uint32Array. No floating-point value enters any decision;
 * the only non-integer numbers are the reported timings.
 *
 * Usage: node instruments/diffset/decide.mjs > out.json   (Node.js >= 20, no dependencies)
 *
 * License: MIT.
 */

'use strict';

const T_START = process.hrtime.bigint();
const EQUIV_CAP_NS = 600n * 1000000000n; // 10 minutes

// ---------------------------------------------------------------- integer helpers
function assert(c, msg) { if (!c) throw new Error('assertion failed: ' + msg); }
function safe(x) { assert(Number.isSafeInteger(x), 'not a safe integer: ' + x); return x; }
function mod(a, b) { const r = a % b; return r < 0 ? r + b : r; }
function idiv(a, b) { safe(a); safe(b); assert(b > 0, 'idiv by ' + b); const r = mod(a, b); return (a - r) / b; }
function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; }
function ipow(b, e) { let r = 1; for (let i = 0; i < e; i++) r = safe(r * b); return r; }
function isPrime(n) { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; }
function primeFactors(n) {
  const fs = []; let m = n;
  for (let d = 2; d * d <= m; d++) if (m % d === 0) { fs.push(d); while (m % d === 0) m = idiv(m, d); }
  if (m > 1) fs.push(m);
  return fs;
}
function secondsSince(t0) { return Number((process.hrtime.bigint() - t0) / 1000000n) / 1000; } // reporting only

// ---------------------------------------------------------------- the group G = Z_p^r x Z_W
function makeGroup(p, r, W) {
  const sizeA = ipow(p, r);
  const v = safe(sizeA * W);
  const digitsOf = new Array(sizeA);
  for (let a = 0; a < sizeA; a++) {
    const u = []; let x = a;
    for (let i = 0; i < r; i++) { u.push(x % p); x = idiv(x, p); }
    digitsOf[a] = u;
  }
  const fromDigits = (u) => { let a = 0; for (let i = r - 1; i >= 0; i--) a = a * p + mod(u[i], p); return a; };
  const addA = new Int32Array(sizeA * sizeA), subA = new Int32Array(sizeA * sizeA);
  for (let a1 = 0; a1 < sizeA; a1++) for (let a2 = 0; a2 < sizeA; a2++) {
    const u1 = digitsOf[a1], u2 = digitsOf[a2];
    addA[a1 * sizeA + a2] = fromDigits(u1.map((x, i) => x + u2[i]));
    subA[a1 * sizeA + a2] = fromDigits(u1.map((x, i) => x - u2[i]));
  }
  const G = { p, r, W, sizeA, v, digitsOf, fromDigits, addA, subA };
  G.aOf = (e) => idiv(e, W);
  G.yOf = (e) => mod(e, W);
  G.make = (u, y) => fromDigits(u) * W + mod(y, W);
  G.show = (e) => ({ u: digitsOf[G.aOf(e)].slice(), y: G.yOf(e) });
  G.mulA = (s, a) => fromDigits(digitsOf[a].map((x) => safe(x * s)));
  G.mul = (s, e) => G.mulA(s, G.aOf(e)) * W + mod(safe(s * G.yOf(e)), W);
  G.describe = r === 0 ? `Z_${W}` : `Z_${p}^${r} x Z_${W}`;
  return G;
}

function toSet(G, list) {
  const bits = new Uint8Array(G.v); let n = 0;
  for (const e of list) {
    assert(Number.isInteger(e) && e >= 0 && e < G.v, 'element out of range: ' + e);
    if (!bits[e]) { bits[e] = 1; n++; }
  }
  const elems = new Int32Array(n); let i = 0;
  for (let e = 0; e < G.v; e++) if (bits[e]) elems[i++] = e;
  return { bits, elems, size: n, multisetSize: list.length };
}

// counts[g] = #{(d1,d2) in D^2 : d1 - d2 = g}, over all |D|^2 ordered pairs
function differenceCounts(G, elems) {
  const k = elems.length, W = G.W, sA = G.sizeA;
  const aD = new Int32Array(k), yD = new Int32Array(k);
  for (let i = 0; i < k; i++) { aD[i] = G.aOf(elems[i]); yD[i] = elems[i] % W; }
  const subAW = new Int32Array(sA * sA);
  for (let x = 0; x < sA * sA; x++) subAW[x] = G.subA[x] * W;
  const cnt = new Uint32Array(G.v);
  for (let i = 0; i < k; i++) {
    const row = aD[i] * sA, y1 = yD[i];
    for (let j = 0; j < k; j++) {
      let yd = y1 - yD[j];
      if (yd < 0) yd += W;
      cnt[subAW[row + aD[j]] + yd]++;
    }
  }
  return cnt;
}

function decideDifferenceSet(G, set, k, lambda) {
  const cnt = differenceCounts(G, set.elems);
  let total = 0, firstBad = null, common = null, constant = true, nBad = 0;
  for (let g = 0; g < G.v; g++) {
    total = safe(total + cnt[g]);
    if (g === 0) continue;
    if (cnt[g] !== lambda) { nBad++; if (firstBad === null) firstBad = { g: G.show(g), count: cnt[g] }; }
    if (common === null) common = cnt[g]; else if (cnt[g] !== common) constant = false;
  }
  assert(total === safe(set.size * set.size), 'pair total != |D|^2');
  assert(cnt[0] === set.size, 'count at 0 != |D|');
  return {
    isDifferenceSet: set.size === k && firstBad === null,
    firstBadDifference: firstBad,
    elementsWithWrongCount: nBad,
    pairsCounted: total,
    constantNonzeroCount: constant ? common : null,
  };
}

// every g in G (all v tested) with src + g = target as sets; |src| = |target| is required
function translatesOnto(G, src, targetBits, targetSize) {
  if (src.length !== targetSize) return { matches: [], tested: 0 };
  const k = src.length, W = G.W, sA = G.sizeA, addA = G.addA;
  const aS = new Int32Array(k), yS = new Int32Array(k);
  for (let i = 0; i < k; i++) { aS[i] = G.aOf(src[i]); yS[i] = src[i] % W; }
  const matches = []; let tested = 0;
  for (let ga = 0; ga < sA; ga++) for (let gy = 0; gy < W; gy++) {
    tested++;
    let ok = true;
    for (let i = 0; i < k; i++) {
      let y = yS[i] + gy; if (y >= W) y -= W;
      if (!targetBits[addA[aS[i] * sA + ga] * W + y]) { ok = false; break; }
    }
    if (ok) matches.push(ga * W + gy);
  }
  assert(tested === G.v, 'not every translate tested');
  return { matches, tested };
}

// s is a multiplier of D iff gcd(s, v) = 1 and sD = D + g for some g
function multiplierTest(G, set, s) {
  const img = new Array(set.size);
  for (let i = 0; i < set.size; i++) img[i] = G.mul(s, set.elems[i]);
  const imgSet = toSet(G, img);
  const coprime = gcd(s, G.v) === 1;
  if (!coprime || imgSet.size !== set.size) {
    return { isMultiplier: false, translate: null, translatesMatched: 0, translatesTested: 0, coprime, imageSize: imgSet.size };
  }
  const tr = translatesOnto(G, set.elems, imgSet.bits, imgSet.size);
  return {
    isMultiplier: tr.matches.length > 0,
    translate: tr.matches.length ? tr.matches[0] : null,
    translatesMatched: tr.matches.length,
    translatesTested: tr.tested,
    coprime, imageSize: imgSet.size,
  };
}

// ---------------------------------------------------------------- finite fields F_p[x]/(f)
function polyString(coeffs, v = 'x') {
  const parts = [];
  for (let i = coeffs.length - 1; i >= 0; i--) {
    const c = coeffs[i]; if (!c) continue;
    const mon = i === 0 ? '' : i === 1 ? v : `${v}^${i}`;
    parts.push(i === 0 ? String(c) : (c === 1 ? mon : `${c}*${mon}`));
  }
  return parts.length ? parts.join(' + ') : '0';
}

function polyRemainder(a, b, p) { // b monic; arrays low-to-high
  const r = a.slice(); const db = b.length - 1;
  for (let d = r.length - 1; d >= db; d--) {
    const c = mod(r[d], p);
    if (c) for (let i = 0; i <= db; i++) r[d - db + i] = mod(r[d - db + i] - c * b[i], p);
  }
  return r.slice(0, db).map((x) => mod(x, p));
}

function irreducibleByTrialDivision(f, p) {
  const e = f.length - 1; let divisorsTried = 0;
  for (let d = 1; d <= idiv(e, 2); d++) {
    const n = ipow(p, d);
    for (let c = 0; c < n; c++) {
      const g = []; let x = c;
      for (let i = 0; i < d; i++) { g.push(x % p); x = idiv(x, p); }
      g.push(1);
      divisorsTried++;
      if (polyRemainder(f, g, p).every((z) => z === 0)) return { irreducible: false, divisor: polyString(g), divisorsTried };
    }
  }
  return { irreducible: true, divisorsTried };
}

class GF {
  constructor(p, e, f) {
    assert(isPrime(p), 'p prime'); assert(f.length === e + 1 && f[e] === 1, 'f monic of degree e');
    this.p = p; this.e = e; this.f = f.slice(); this.size = ipow(p, e); this.N = this.size - 1;
    if (p === 2) { let m = 0; for (let i = 0; i <= e; i++) if (f[i]) m |= (1 << i); this.fmask = m; this.top = 1 << e; }
    const irr = irreducibleByTrialDivision(f, p);
    assert(irr.irreducible, `polynomial ${polyString(f)} over F_${p} is reducible (divisor ${irr.divisor})`);
    this.irr = irr;
  }
  dec(x) { const d = new Array(this.e); for (let i = 0; i < this.e; i++) { d[i] = x % this.p; x = idiv(x, this.p); } return d; }
  enc(d) { let x = 0; for (let i = this.e - 1; i >= 0; i--) x = x * this.p + mod(d[i], this.p); return x; }
  add(x, y) {
    if (this.p === 2) return x ^ y;
    const a = this.dec(x), b = this.dec(y); return this.enc(a.map((c, i) => c + b[i]));
  }
  mul(x, y) {
    if (this.p === 2) {
      let a = x, b = y, r = 0;
      while (b) { if (b & 1) r ^= a; b >>>= 1; a <<= 1; if (a & this.top) a ^= this.fmask; }
      return r;
    }
    const p = this.p, e = this.e, f = this.f;
    const a = this.dec(x), b = this.dec(y);
    const prod = new Array(2 * e - 1).fill(0);
    for (let i = 0; i < e; i++) if (a[i]) for (let j = 0; j < e; j++) prod[i + j] += a[i] * b[j];
    for (let d = 2 * e - 2; d >= e; d--) {
      const c = mod(prod[d], p);
      if (c) for (let i = 0; i <= e; i++) prod[d - e + i] -= c * f[i];
    }
    return this.enc(prod.slice(0, e));
  }
  pow(x, n) {
    safe(n); assert(n >= 0, 'pow exponent');
    let r = 1, b = x, k = n;
    while (k > 0) { if (k % 2 === 1) r = this.mul(r, b); b = this.mul(b, b); k = idiv(k, 2); }
    return r;
  }
  // the smallest-encoded element of order N (checked against each prime divisor of N; confirmed by enumeration later)
  findPrimitive() {
    const qs = primeFactors(this.N);
    for (let g = 2; g < this.size; g++) {
      if (this.pow(g, this.N) !== 1) continue;
      if (qs.every((q) => this.pow(g, idiv(this.N, q)) !== 1)) return g;
    }
    throw new Error('no primitive element');
  }
  // gamma^0 .. gamma^(N-1), and the exact multiplicative order of gamma
  powerTable(gamma) {
    const N = this.N, pw = new Int32Array(N);
    let z = 1, order = null;
    for (let i = 0; i < N; i++) {
      pw[i] = z;
      if (i > 0 && z === 1 && order === null) order = i;
      z = this.mul(z, gamma);
    }
    assert(z === 1, 'gamma^N != 1');
    if (order === null) order = N;
    let distinct = null;
    if (order === N) { // all N powers distinct and nonzero: the ring has N units, so it is a field and gamma generates
      const seen = new Uint8Array(this.size); distinct = true;
      for (let i = 0; i < N; i++) { if (pw[i] === 0 || seen[pw[i]]) distinct = false; seen[pw[i]] = 1; }
    }
    return { pw, order, allPowersDistinct: distinct };
  }
  describe(gamma) {
    return {
      field: `F_${this.p}^${this.e} = F_${this.p}[x]/(f)`, p: this.p, e: this.e,
      polynomial: polyString(this.f), polynomialCoefficientsLowToHigh: this.f.slice(),
      irreducibleByTrialDivision: this.irr.irreducible, monicDivisorsTried: this.irr.divisorsTried,
      primitiveElement: polyString(this.dec(gamma)), primitiveElementEncoding: gamma,
      encoding: `element sum c_i x^i encoded as sum c_i ${this.p}^i`,
    };
  }
}

// ---------------------------------------------------------------- Kolsch, Notation 4 + Theorems 7 and 10
function kolschParams(p, r, m) {
  const pr = ipow(p, r);
  assert((pr - 1) % (p - 1) === 0, 't integral');
  const t = idiv(pr - 1, p - 1);
  const Q = safe(t * t);
  const N = ipow(Q, m) - 1;
  const K = ipow(Q, m - 1);
  let M = 0; for (let i = 0; i < m; i++) M = safe(M + ipow(Q, i));
  const W = safe((t + 1) * M);
  const fs = primeFactors(t);
  const l = fs.length === 1 ? fs[0] : null; // t = l^b
  const v = safe(pr * W), k = safe(ipow(p, r - 1) * t * K), lambda = safe(ipow(p, r - 1) * (t - ipow(p, r - 1)) * K);
  const n = safe(ipow(p, 2 * r - 2) * K);
  return { p, r, m, t, Q, N, K, M, W, l, v, k, lambda, n,
    notation4: { pOdd: p % 2 === 1 && isPrime(p), rAtLeast2: r >= 2, tPrimePower: l !== null, mAtLeast2: m >= 2, pNotDividingM: m % p !== 0 } };
}

function linearForms(G) {
  const { p, r, sizeA, digitsOf } = G;
  const reps = [];
  for (let a = 1; a < sizeA; a++) {
    const u = digitsOf[a]; const first = u.findIndex((x) => x !== 0);
    if (u[first] === 1) reps.push(u.slice());
  }
  reps.sort((x, y) => { for (let i = 0; i < r; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; });
  const val = reps.map((av) => { const row = new Int32Array(sizeA); for (let a = 0; a < sizeA; a++) { let s = 0; const u = digitsOf[a]; for (let i = 0; i < r; i++) s += av[i] * u[i]; row[a] = mod(s, p); } return row; });
  const kernels = val.map((row) => { const ks = []; for (let a = 0; a < sizeA; a++) if (row[a] === 0) ks.push(a); return ks.join(','); });
  const distinctKernels = new Set(kernels).size;
  const kernelSizesOk = val.every((row) => { let z = 0; for (let a = 0; a < sizeA; a++) if (row[a] === 0) z++; return z === idiv(sizeA, p); });
  return { reps, val, distinctKernels, kernelSizesOk };
}

// R = { i in C_N : Tr_{F_{Q^m}/F_Q}(g^i) = 1 } for g = gamma^power (power = 1: the generator)
function traceOneSet(F, P, pwTable, power) {
  const { Q, N, m } = P;
  const pw = (i) => pwTable[mod(safe(i * power), N)];
  const R = []; let crossCheckOk = true, inSubfieldOk = true;
  for (let i = 0; i < N; i++) {
    const y = pw(i);
    let z = y, tr = y;
    for (let s = 1; s < m; s++) { z = F.pow(z, Q); tr = F.add(tr, z); }
    // cross-check: (g^i)^(Q^s) = g^(i Q^s mod N)
    let tr2 = 0, e = i;
    for (let s = 0; s < m; s++) { tr2 = F.add(tr2, pw(e)); e = mod(safe(e * Q), N); }
    if (tr2 !== tr) crossCheckOk = false;
    if (F.pow(tr, Q) !== tr) inSubfieldOk = false; // the trace lies in F_Q
    if (tr === 1) R.push(i);
  }
  return { R, crossCheckOk, inSubfieldOk };
}

// (M, Q-1, K, K/Q) relative difference set in C_N with forbidden subgroup M C_N (Theorem 7), checked exactly
function isRelativeDifferenceSet(P, R) {
  const { N, M, K, Q } = P;
  const cnt = new Uint32Array(N);
  for (const a of R) for (const b of R) { let d = a - b; if (d < 0) d += N; cnt[d]++; }
  if (cnt[0] !== K || K % Q !== 0) return false;
  const KQ = idiv(K, Q);
  for (let s = 1; s < N; s++) if (cnt[s] !== (s % M === 0 ? 0 : KQ)) return false;
  return true;
}

function buildKolsch(P, F, gammaPowTable, power) {
  const { p, r, t, N, M, W } = P;
  assert(F.size === N + 1, 'field size Q^m');
  assert(N % W === 0 && N % p === 0, '(t+1)M | N and p | N');
  const G = makeGroup(p, r, W);
  assert(G.v === P.v, 'group order = p^r (t+1) M');
  const forms = linearForms(G);
  assert(forms.reps.length === t && forms.distinctKernels === t && forms.kernelSizesOk, 't forms with t distinct kernels');
  const tr = traceOneSet(F, P, gammaPowTable, power);
  const list = [];
  for (const i of tr.R) {
    const b = i % p; // i + c_j in F_p with c_j = 0
    for (let j = 1; j <= t; j++) {
      const y = (i + j * M) % W;
      const row = forms.val[j - 1];
      for (let a = 0; a < G.sizeA; a++) if (row[a] === b) list.push(a * W + y);
    }
  }
  const set = toSet(G, list);
  return { G, set, R: tr.R, traceCrossCheckOk: tr.crossCheckOk, traceInSubfieldOk: tr.inSubfieldOk, forms: forms.reps };
}

// ---------------------------------------------------------------- FKSX E1
function buildE1() {
  const G = makeGroup(3, 2, 85);
  const L = new Set();
  for (let i = 0; i <= 7; i++) { L.add(mod(7 * ipow(2, i), 255)); L.add(mod(111 * ipow(2, i), 255)); }
  const a = [[0, 1], [1, 0], [1, 1], [1, 2]];
  const list = [];
  for (let t = 0; t <= 3; t++) for (const j of L) {
    const c = mod(j + 17 * t, 85);
    for (let x0 = 0; x0 < 3; x0++) for (let x1 = 0; x1 < 3; x1++) {
      if (mod(a[t][0] * x0 + a[t][1] * x1, 3) === mod(j, 3)) list.push(G.make([x0, x1], c));
    }
  }
  return { G, set: toSet(G, list), L: [...L].sort((x, y) => x - y) };
}

// ---------------------------------------------------------------- one object: all decisions
function decideObject(G, set, claim, opts = {}) {
  const { v, k, lambda, l } = claim;
  const n = k - lambda;
  assert(G.v === v, 'group order equals claimed v');
  const ds = decideDifferenceSet(G, set, k, lambda);
  const hypothesisHolds = isPrime(l) && n % l === 0 && v % l !== 0;
  const lt = multiplierTest(G, set, l);
  let multipliers = null;
  if (opts.multiplierRange) {
    multipliers = [];
    const [lo, hi, modulus] = opts.multiplierRange;
    for (let s = lo; s < hi; s++) if (gcd(s, modulus) === 1 && multiplierTest(G, set, s).isMultiplier) multipliers.push(s);
  }
  return {
    v, k, lambda, n, l,
    size: set.size,
    isDifferenceSet: ds.isDifferenceSet,
    firstBadDifference: ds.firstBadDifference,
    hypothesisHolds,
    lIsMultiplier: lt.isMultiplier,
    lTranslate: lt.translate === null ? null : G.show(lt.translate),
    multipliers,
    extra: {
      group: G.describe,
      multisetSizeOfUnion: set.multisetSize,
      pairsCounted: ds.pairsCounted,
      elementsWithWrongCount: ds.elementsWithWrongCount,
      lTranslatesTested: lt.translatesTested,
      lTranslatesMatched: lt.translatesMatched,
      lImageSize: lt.imageSize,
    },
  };
}

// ---------------------------------------------------------------- E1 against K(3,2,2)
function equivalence(G, E1, K) {
  const t0 = process.hrtime.bigint();
  const equal = E1.size === K.size && E1.elems.every((e, i) => e === K.elems[i]);
  const tr = translatesOnto(G, E1.elems, K.bits, K.size);
  // Aut(Z_3^2 x Z_85) = GL(2,3) x Z_85^* (3 and 85 coprime)
  const mats = [];
  for (let c = 0; c < 81; c++) {
    const m = [c % 3, idiv(c, 3) % 3, idiv(c, 9) % 3, idiv(c, 27) % 3];
    if (mod(m[0] * m[3] - m[1] * m[2], 3) !== 0) mats.push([[m[0], m[1]], [m[2], m[3]]]);
  }
  const units = []; for (let mu = 1; mu < 85; mu++) if (gcd(mu, 85) === 1) units.push(mu);
  assert(mats.length === 48 && units.length === 64, '|GL(2,3)| = 48, |Z_85^*| = 64');
  let pairs = 0, autosWithImage = 0, example = null, searched = 0, refused = false;
  outer:
  for (const A of mats) {
    const mapA = new Int32Array(G.sizeA);
    for (let a = 0; a < G.sizeA; a++) { const u = G.digitsOf[a]; mapA[a] = G.fromDigits([A[0][0] * u[0] + A[0][1] * u[1], A[1][0] * u[0] + A[1][1] * u[1]]); }
    for (const mu of units) {
      if (process.hrtime.bigint() - t0 > EQUIV_CAP_NS) { refused = true; break outer; }
      searched++;
      const img = new Array(E1.size);
      for (let i = 0; i < E1.size; i++) { const e = E1.elems[i]; img[i] = mapA[G.aOf(e)] * G.W + mod(mu * G.yOf(e), G.W); }
      const imgSet = toSet(G, img);
      assert(imgSet.size === E1.size, 'automorphism is injective');
      const t = translatesOnto(G, imgSet.elems, K.bits, K.size);
      if (t.matches.length) {
        pairs += t.matches.length; autosWithImage++;
        if (example === null) example = { matrix: A, mu, translate: G.show(t.matches[0]), meaning: 'phi(E1) + g = K(3,2,2) with phi(x, c) = (matrix . x, mu * c)' };
      }
    }
  }
  if (refused) return { verdict: 'REFUSED (time)', equal, translate: tr.matches.length ? G.show(tr.matches[0]) : null, automorphismsSearched: searched, seconds: secondsSince(t0) };
  const verdict = equal ? 'equal' : tr.matches.length ? 'translates' : example ? 'images under an automorphism composed with a translation (not translates)' : 'inequivalent: no automorphism of Z_3^2 x Z_85 composed with a translation maps E1 onto K(3,2,2)';
  return {
    verdict,
    equal,
    translate: tr.matches.length ? G.show(tr.matches[0]) : null,
    automorphicImage: { found: example !== null, automorphismsWithAnImage: autosWithImage, automorphismTranslatePairs: pairs, example },
    automorphismsSearched: searched, translatesPerAutomorphism: G.v,
    seconds: secondsSince(t0),
  };
}

// ---------------------------------------------------------------- main
const out = { objects: {}, controls: {}, equivalence: null, fields: {}, node: process.version };
out.choices = {
  forms: 'f_j(u) = a_j . u, a_j = the nonzero vectors of F_p^r whose first nonzero coordinate is 1, sorted lexicographically ascending (j = 1..t)',
  c_j: 0,
  elementDisplay: '{u: [u_0..u_{r-1}] in F_p^r (E1: x), y in Z_W (E1: c)}',
  gamma: 'smallest-encoded element of multiplicative order Q^m - 1, order confirmed by enumerating all powers',
  trace: 'Tr(y) = y + y^Q + ... + y^(Q^(m-1)) by field exponentiation; "= 1" is the field one',
};

// fields
const F256 = new GF(2, 8, [1, 0, 1, 1, 1, 0, 0, 0, 1]);                              // x^8 + x^4 + x^3 + x^2 + 1
const F4096 = new GF(2, 12, [1, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1]);                // x^12 + x^6 + x^4 + x + 1
const F65536 = new GF(2, 16, [1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1]);   // x^16 + x^12 + x^3 + x + 1
const F13_4 = new GF(13, 4, [1, 1, 0, 0, 1]);                                          // x^4 + x + 1 over F_13

function prepareField(F, label) {
  const gamma = F.findPrimitive();
  const pt = F.powerTable(gamma);
  assert(pt.order === F.N && pt.allPowersDistinct === true, `${label}: gamma has order ${pt.order}, not ${F.N}`);
  out.fields[label] = { ...F.describe(gamma), orderOfPrimitiveElement: pt.order, orderVerifiedByEnumeration: true };
  return { gamma, pw: pt.pw };
}

// ----- stage 1: E1
let t0 = process.hrtime.bigint();
const E1 = buildE1();
out.objects['E1'] = decideObject(E1.G, E1.set, { v: 765, k: 192, lambda: 48, l: 2 }, { multiplierRange: [1, 255, 765] });
out.objects['E1'].extra.L = E1.L;
out.objects['E1'].extra.source = 'FKSX arXiv:2612.09665v1 Section 1: L = {7*2^i, 111*2^i : 0<=i<=7} in Z_255, a_0..a_3 = (0,1),(1,0),(1,1),(1,2)';
out.objects['E1'].seconds = secondsSince(t0);

// ----- stage 1: K(3,2,2)
t0 = process.hrtime.bigint();
const P322 = kolschParams(3, 2, 2);
const f256 = prepareField(F256, 'F_256 (K(3,2,2))');
const K322 = buildKolsch(P322, F256, f256.pw, 1);
function kolschObject(P, built, opts) {
  const o = decideObject(built.G, built.set, { v: P.v, k: P.k, lambda: P.lambda, l: P.l }, opts);
  o.extra.params = { p: P.p, r: P.r, m: P.m, t: P.t, Q: P.Q, N: P.N, K: P.K, M: P.M, W: P.W };
  o.extra.notation4 = P.notation4;
  o.extra.R_size = built.R.length;
  o.extra.R_sizeEqualsK = built.R.length === P.K;
  o.extra.R_isRelativeDifferenceSet = isRelativeDifferenceSet(P, built.R);
  o.extra.traceCrossCheckOk = built.traceCrossCheckOk;
  o.extra.traceInSubfieldOk = built.traceInSubfieldOk;
  o.extra.forms = built.forms;
  return o;
}
out.objects['K(3,2,2)'] = kolschObject(P322, K322, { multiplierRange: [1, 255, 765] });
out.objects['K(3,2,2)'].extra.R = K322.R;
out.objects['K(3,2,2)'].seconds = secondsSince(t0);

// ----- E1 against K(3,2,2)
out.equivalence = equivalence(E1.G, E1.set, K322.set);

// ----- red controls
{
  // 1. mutated E1: the smallest element replaced by the smallest element not in E1
  const G = E1.G; const els = Array.from(E1.set.elems);
  let outside = 0; while (E1.set.bits[outside]) outside++;
  const removed = els[0]; els[0] = outside;
  const mut = toSet(G, els);
  const d = decideDifferenceSet(G, mut, 192, 48);
  out.controls['mutated E1 fails the difference-set check'] = {
    fired: !d.isDifferenceSet,
    detail: { removed: G.show(removed), inserted: G.show(outside), size: mut.size, isDifferenceSet: d.isDifferenceSet, firstBadDifference: d.firstBadDifference, elementsWithWrongCount: d.elementsWithWrongCount },
  };
}
{
  // 2, 3. Singer (13,4,1) set {0,1,3,9} in Z_13
  const G = makeGroup(1, 0, 13);
  const S = toSet(G, [0, 1, 3, 9]);
  const d = decideDifferenceSet(G, S, 4, 1);
  const m3 = multiplierTest(G, S, 3), m2 = multiplierTest(G, S, 2);
  out.controls['Singer {0,1,3,9} in Z_13 is a (13,4,1) difference set with 3 a multiplier'] = {
    fired: d.isDifferenceSet && m3.isMultiplier,
    detail: { isDifferenceSet: d.isDifferenceSet, firstBadDifference: d.firstBadDifference, threeIsMultiplier: m3.isMultiplier, translate: m3.translate },
  };
  out.controls['2 is not a multiplier of Singer {0,1,3,9} in Z_13'] = {
    fired: d.isDifferenceSet && !m2.isMultiplier,
    detail: { isDifferenceSet: d.isDifferenceSet, twoIsMultiplier: m2.isMultiplier, translatesTested: m2.translatesTested, twoD: Array.from(toSet(G, [0, 2, 6, 18 % 13]).elems) },
  };
}
for (const power of [3, 5]) {
  // 4. K(3,2,2) with a non-generator gamma' = gamma^power
  const order = idiv(P322.N, gcd(power, P322.N));
  const built = buildKolsch(P322, F256, f256.pw, power);
  const d = decideDifferenceSet(built.G, built.set, P322.k, P322.lambda);
  out.controls[`K(3,2,2) with non-generator gamma^${power} is not a (765,192,48) difference set`] = {
    fired: !d.isDifferenceSet,
    detail: {
      gammaPrime: `gamma^${power}`, orderOfGammaPrime: order,
      R_size: built.R.length, multisetSizeOfUnion: built.set.multisetSize, size: built.set.size,
      isDifferenceSet: d.isDifferenceSet, firstBadDifference: d.firstBadDifference,
      elementsWithWrongCount: d.elementsWithWrongCount,
      differenceSetForSomeLambda: d.constantNonzeroCount !== null && built.set.size > 1,
      constantNonzeroCount: d.constantNonzeroCount,
    },
  };
}

// ----- stage 2
const stage2 = [
  { name: 'K(7,2,2)', P: kolschParams(7, 2, 2), F: F4096, label: 'F_4096 = F_{64^2} (K(7,2,2))', claim: [28665, 3584, 448, 2] },
  { name: 'K(3,3,2)', P: kolschParams(3, 3, 2), F: F13_4, label: 'F_28561 = F_{169^2} (K(3,3,2))', claim: [64260, 19773, 6084, 13] },
  { name: 'K(3,2,4)', P: kolschParams(3, 2, 4), F: F65536, label: 'F_65536 = F_{16^4} (K(3,2,4))', claim: [196605, 49152, 12288, 2] },
];
for (const s of stage2) {
  t0 = process.hrtime.bigint();
  const [cv, ck, cl, cL] = s.claim;
  const P = s.P;
  const pf = prepareField(s.F, s.label);
  const built = buildKolsch(P, s.F, pf.pw, 1);
  const o = kolschObject(P, built, {});
  o.extra.formulaMatchesPreregisteredClaim = P.v === cv && P.k === ck && P.lambda === cl && P.l === cL;
  o.seconds = secondsSince(t0);
  out.objects[s.name] = o;
}
out.objects['K(3,2,2)'].extra.formulaMatchesPreregisteredClaim = P322.v === 765 && P322.k === 192 && P322.lambda === 48 && P322.l === 2;

out.totalSeconds = secondsSince(T_START);
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
