/* D2 — exact differential algebra for the grad-conjecture lane (Node, BigInt; shares no code with D1).

   Representation: RECURSIVE DENSE polynomials in a fixed variable order (symbol index = order; generators are
   registered after the base symbols they depend on, so they sit at the top). A polynomial is either a leaf
   {c: gaussian} or a node {v, lo, cs} meaning sum_k cs[k] * v^(lo+k), every cs[k] having top variable < v.
   Coefficients are Gaussian rationals with BigInt numerators and denominators, always in lowest terms.

   Elements are N / D with D a product of registered base polynomials (no generator) with exponents.
   Generators: sqrt (g^2 = R, exponents kept in {0,1}, dg = R' g / (2R)) and exp (atoms exp(dir*m/EXP_DEN),
   dir in {1, i}, Laurent exponents). exp(i*pi*q) with 2q an integer is exact. conj fixes base symbols (real),
   sends i -> -i, sqrt(R) -> sqrt(conj R), exp(f) -> exp(conj f).

   Soundness direction as D1: a zero numerator after reduction proves the identity; non-zero proves nothing.
   Anything not representable exactly throws an Error whose message starts with 'Unsupported'. */
'use strict';

// ------------------------------------------------------------ rationals and Gaussian rationals
const bgcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { const t = a % b; a = b; b = t; } return a; };
function q(n, d = 1n) {
  if (d === 0n) throw new Error('division by zero');
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d); return g > 1n ? { n: n / g, d: d / g } : { n, d };
}
const Q0 = q(0n), Q1 = q(1n);
const qadd = (a, b) => (a.d === b.d ? q(a.n + b.n, a.d) : q(a.n * b.d + b.n * a.d, a.d * b.d));
const qsub = (a, b) => qadd(a, { n: -b.n, d: b.d });
const qmul = (a, b) => q(a.n * b.n, a.d * b.d);
const qneg = (a) => ({ n: -a.n, d: a.d });
const qinv = (a) => q(a.d, a.n);
const qz = (a) => a.n === 0n;

const G = (re, im = Q0) => ({ re, im });
const G0 = G(Q0), G1 = G(Q1), GI = G(Q0, Q1);
const gz = (a) => qz(a.re) && qz(a.im);
const gadd = (a, b) => G(qadd(a.re, b.re), qadd(a.im, b.im));
const gmul = (a, b) => G(qsub(qmul(a.re, b.re), qmul(a.im, b.im)), qadd(qmul(a.re, b.im), qmul(a.im, b.re)));
const gneg = (a) => G(qneg(a.re), qneg(a.im));
const gconj = (a) => G(a.re, qneg(a.im));
function ginv(a) { const d = qadd(qmul(a.re, a.re), qmul(a.im, a.im)); if (qz(d)) throw new Error('gaussian zero'); const di = qinv(d); return G(qmul(a.re, di), qneg(qmul(a.im, di))); }
function gpow(a, n) { let r = G1, b = a; while (n > 0) { if (n & 1) r = gmul(r, b); n >>= 1; if (n) b = gmul(b, b); } return r; }
const gkey = (a) => `${a.re.n}/${a.re.d},${a.im.n}/${a.im.d}`;
const gint = (k) => G(q(BigInt(k)));

// ------------------------------------------------------------ symbols
const SY = [];           // {name, kind, rad, arg, dcache: Map, conj}
const BYNAME = new Map();
function symbol(name, kind) {
  if (BYNAME.has(name)) { const i = BYNAME.get(name); if (SY[i].kind !== kind) throw new Error('redeclared ' + name); return i; }
  SY.push({ name, kind, rad: null, arg: null, dcache: new Map(), conj: null }); BYNAME.set(name, SY.length - 1); return SY.length - 1;
}
const isGen = (i) => SY[i].kind === 'sqrt' || SY[i].kind === 'exp';

// ------------------------------------------------------------ recursive dense polynomials
const leaf = (c) => ({ c });
const PZ = leaf(G0), P1 = leaf(G1);
const isLeaf = (p) => p.c !== undefined;
const pz = (p) => isLeaf(p) && gz(p.c);
const top = (p) => (isLeaf(p) ? -1 : p.v);
function mk(v, lo, cs) {
  let a = 0, b = cs.length;
  while (a < b && pz(cs[a])) a++;
  while (b > a && pz(cs[b - 1])) b--;
  if (a === b) return PZ;
  const c2 = cs.slice(a, b);
  if (c2.length === 1 && lo + a === 0) return c2[0];
  return { v, lo: lo + a, cs: c2 };
}
function padd(p, r) {
  if (pz(p)) return r; if (pz(r)) return p;
  if (isLeaf(p) && isLeaf(r)) return leaf(gadd(p.c, r.c));
  if (top(p) < top(r)) { const t = p; p = r; r = t; }
  if (top(p) > top(r)) {
    const lo = Math.min(p.lo, 0), hi = Math.max(p.lo + p.cs.length - 1, 0);
    const cs = [];
    for (let e = lo; e <= hi; e++) {
      const k = e - p.lo; let c = (k >= 0 && k < p.cs.length) ? p.cs[k] : PZ;
      if (e === 0) c = padd(c, r);
      cs.push(c);
    }
    return mk(p.v, lo, cs);
  }
  const lo = Math.min(p.lo, r.lo), hi = Math.max(p.lo + p.cs.length, r.lo + r.cs.length);
  const cs = [];
  for (let e = lo; e < hi; e++) {
    const a = (e - p.lo >= 0 && e - p.lo < p.cs.length) ? p.cs[e - p.lo] : PZ;
    const b = (e - r.lo >= 0 && e - r.lo < r.cs.length) ? r.cs[e - r.lo] : PZ;
    cs.push(padd(a, b));
  }
  return mk(p.v, lo, cs);
}
function pscale(p, c) {
  if (gz(c) || pz(p)) return PZ;
  if (isLeaf(p)) return leaf(gmul(p.c, c));
  return mk(p.v, p.lo, p.cs.map((x) => pscale(x, c)));
}
const pneg = (p) => pscale(p, gint(-1));
function pmul(p, r) {
  if (pz(p) || pz(r)) return PZ;
  if (isLeaf(p) && isLeaf(r)) return leaf(gmul(p.c, r.c));
  if (top(p) < top(r)) { const t = p; p = r; r = t; }
  if (isLeaf(r)) return pscale(p, r.c);
  if (top(p) > top(r)) return mk(p.v, p.lo, p.cs.map((x) => pmul(x, r)));
  const cs = new Array(p.cs.length + r.cs.length - 1).fill(PZ);
  for (let i = 0; i < p.cs.length; i++) {
    if (pz(p.cs[i])) continue;
    for (let j = 0; j < r.cs.length; j++) cs[i + j] = padd(cs[i + j], pmul(p.cs[i], r.cs[j]));
  }
  return mk(p.v, p.lo + r.lo, cs);
}
function ppow(p, n) { let r = P1, b = p; while (n > 0) { if (n & 1) r = pmul(r, b); n >>= 1; if (n) b = pmul(b, b); } return r; }
const pmono = (v, e) => (e === 0 ? P1 : mk(v, e, [P1]));
function pkey(p) { return isLeaf(p) ? '[' + gkey(p.c) + ']' : `(${p.v}^${p.lo}:${p.cs.map(pkey).join(';')})`; }
function lc(p) { return isLeaf(p) ? p.c : lc(p.cs[p.cs.length - 1]); }
function terms(p, acc = [], mono = []) {
  if (pz(p)) return acc;
  if (isLeaf(p)) { acc.push([mono.slice(), p.c]); return acc; }
  for (let k = 0; k < p.cs.length; k++) {
    const e = p.lo + k; if (pz(p.cs[k])) continue;
    if (e !== 0) mono.push([p.v, e]);
    terms(p.cs[k], acc, mono);
    if (e !== 0) mono.pop();
  }
  return acc;
}
function fromMono(mono, c) { // mono: [[v,e],...]
  let r = leaf(c);
  for (const [v, e] of mono) r = pmul(r, pmono(v, e));
  return r;
}
function hasGen(p) { if (isLeaf(p)) return false; if (isGen(p.v)) return !(p.cs.length === 1 && p.lo === 0) || hasGen(p.cs[0]); return p.cs.some(hasGen); }
// coefficients of p by power of variable g: Map power -> poly
function coll(p, g) {
  const out = new Map();
  const put = (k, x) => out.set(k, padd(out.get(k) || PZ, x));
  if (isLeaf(p) || p.v < g) { put(0, p); return out; }
  if (p.v === g) { p.cs.forEach((c, k) => { if (!pz(c)) put(p.lo + k, c); }); return out; }
  p.cs.forEach((c, k) => {
    if (pz(c)) return;
    const m = pmono(p.v, p.lo + k);
    for (const [e, x] of coll(c, g)) put(e, pmul(x, m));
  });
  return out;
}

// ------------------------------------------------------------ denominator factors
const FA = [], FAKEY = new Map();
function factorOf(p) { // p base, not a single monomial; returns [fid, c] with p = c * FA[fid]
  if (terms(p).some(([m]) => m.some(([v]) => SY[v].kind === 'sqrt'))) throw new Error('Unsupported: sqrt generator in a denominator');
  const c = lc(p); const nq = pscale(p, ginv(c)); const k = pkey(nq);
  if (!FAKEY.has(k)) { FAKEY.set(k, FA.length); FA.push(nq); }
  return [FAKEY.get(k), c];
}
function denPoly(d) { let r = P1; for (const f in d) r = pmul(r, ppow(FA[f], d[f])); return r; }

// ------------------------------------------------------------ elements
const el = (n, d = {}) => ({ n, d });
const EZ = () => el(PZ);
const econst = (c) => el(leaf(c));
const eint = (k) => econst(gint(k));
const esym = (i) => el(pmono(i, 1));
const ez = (a) => pz(a.n);
function eadd(a, b) {
  if (ez(a)) return b; if (ez(b)) return a;
  const d = Object.assign({}, a.d);
  for (const f in b.d) d[f] = Math.max(d[f] || 0, b.d[f]);
  const ma = {}, mb = {};
  for (const f in d) { if (d[f] - (a.d[f] || 0) > 0) ma[f] = d[f] - (a.d[f] || 0); if (d[f] - (b.d[f] || 0) > 0) mb[f] = d[f] - (b.d[f] || 0); }
  return reduce(el(padd(pmul(a.n, denPoly(ma)), pmul(b.n, denPoly(mb))), d));
}
const escale = (a, c) => el(pscale(a.n, c), Object.assign({}, a.d));
const eneg = (a) => escale(a, gint(-1));
const esub = (a, b) => eadd(a, eneg(b));
function emul(a, b) {
  if (ez(a) || ez(b)) return EZ();
  const d = Object.assign({}, a.d); for (const f in b.d) d[f] = (d[f] || 0) + b.d[f];
  return reduce(el(pmul(a.n, b.n), d));
}
function epow(a, n) {
  if (n === 0) return eint(1);
  const t = terms(a.n);
  if (t.length === 1 && Object.keys(a.d).length === 0) {
    const [m, c] = t[0];
    if (n < 0 && m.some(([v]) => SY[v].kind !== 'exp')) return epow(einv(a), -n);
    const cc = n < 0 ? gpow(ginv(c), -n) : gpow(c, n);
    return reduce(el(fromMono(m.map(([v, e]) => [v, e * n]), cc)));
  }
  if (n < 0) return epow(einv(a), -n);
  let r = eint(1), b = a; while (n > 0) { if (n & 1) r = emul(r, b); n >>= 1; if (n) b = emul(b, b); } return r;
}
function posnorm(a) { // negative exponents of base symbols (Laurent exp arguments, A3 §2) move to the denominator
  const lows = new Map();
  for (const [m] of terms(a.n)) for (const [v, e] of m) if ((SY[v].kind === 'var' || SY[v].kind === 'param') && e < 0) lows.set(v, Math.min(lows.get(v) || 0, e));
  if (!lows.size) return a;
  let n = a.n; const d = Object.assign({}, a.d);
  for (const [v, e] of lows) { n = pmul(n, pmono(v, -e)); const [fid] = factorOf(pmono(v, 1)); d[fid] = (d[fid] || 0) - e; }
  return el(n, d);
}
function reduce(a) {
  a = posnorm(a);
  for (;;) {
    let g = -1;
    for (const [m] of terms(a.n)) for (const [v, e] of m) if (SY[v].kind === 'sqrt' && (e >= 2 || e < 0) && v > g) g = v;
    if (g < 0) return a;
    const parts = coll(a.n, g);
    let J = 0; for (const k of parts.keys()) { if (k < 0) throw new Error('Unsupported: negative sqrt power'); J = Math.max(J, Math.floor(k / 2)); }
    const R = SY[g].rad; const Rd = denPoly(R.d);
    let n = PZ;
    for (const [k, pk] of parts) {
      const j = Math.floor(k / 2), r = k % 2;
      let t = pk;
      if (j) t = pmul(t, ppow(R.n, j));
      if (J - j) t = pmul(t, ppow(Rd, J - j));
      if (r) t = pmul(t, pmono(g, 1));
      n = padd(n, t);
    }
    const d = Object.assign({}, a.d); for (const f in R.d) d[f] = (d[f] || 0) + R.d[f] * J;
    a = el(n, d);
  }
}
function einv(a) {
  if (ez(a)) throw new Error('inverse of zero');
  let num = el(denPoly(a.d));
  let N = a.n;
  for (;;) {
    let g = -1;
    for (const [m] of terms(N)) for (const [v] of m) if (SY[v].kind === 'sqrt' && v > g) g = v;
    if (g < 0) break;
    const parts = coll(N, g);
    for (const k of parts.keys()) if (k !== 0 && k !== 1) throw new Error('Unsupported: unreduced sqrt in inverse');
    const N0 = parts.get(0) || PZ, N1 = parts.get(1) || PZ;
    num = emul(num, el(padd(N0, pneg(pmul(N1, pmono(g, 1))))));
    const t = esub(el(pmul(N0, N0)), emul(el(pmul(N1, N1)), SY[g].rad));
    if (ez(t)) throw new Error('Unsupported: zero norm');
    num = emul(num, el(denPoly(t.d)));
    N = t.n;
  }
  const tl = terms(N);
  const eidx = new Set(); for (const [m] of tl) for (const [v] of m) if (SY[v].kind === 'exp') eidx.add(v);
  const common = [];
  for (const v of [...eidx].sort((x, y) => x - y)) {
    let lo = Infinity; for (const [m] of tl) { const f = m.find(([w]) => w === v); lo = Math.min(lo, f ? f[1] : 0); }
    if (lo !== 0) common.push([v, -lo]);
  }
  if (common.length) { const cm = fromMono(common, G1); N = pmul(N, cm); num = emul(num, el(cm)); }
  // remaining exponential generators: a Laurent polynomial, kept as a denominator factor
  const tn = terms(N);
  if (tn.length === 1) {
    const [m, c] = tn[0];
    const res = escale(num, ginv(c)); const d = Object.assign({}, res.d);
    for (const [v, e] of m) { const [fid] = factorOf(pmono(v, 1)); d[fid] = (d[fid] || 0) + e; }
    return reduce(el(res.n, d));
  }
  const [fid, c] = factorOf(N);
  const res = escale(num, ginv(c)); const d = Object.assign({}, res.d); d[fid] = (d[fid] || 0) + 1;
  return reduce(el(res.n, d));
}
const ediv = (a, b) => emul(a, einv(b));

// ------------------------------------------------------------ generators
const GENKEY = new Map();
function isqrtBig(n) { if (n < 0n) return null; if (n < 2n) return n; let x = BigInt(Math.floor(Math.sqrt(Number(n)))); while (x * x > n) x--; while ((x + 1n) * (x + 1n) <= n) x++; return x * x === n ? x : null; }
function esqrt(R) {
  R = reduce(R);
  if (ez(R)) return EZ();
  if (isLeaf(R.n) && Object.keys(R.d).length === 0 && qz(R.n.c.im) && R.n.c.re.n > 0n) {
    const a = isqrtBig(R.n.c.re.n), b = isqrtBig(R.n.c.re.d);
    if (a !== null && b !== null) return econst(G(q(a, b)));
  }
  const key = 'sqrt|' + pkey(R.n) + '|' + JSON.stringify(Object.entries(R.d).sort());
  if (GENKEY.has(key)) return esym(GENKEY.get(key));
  // the same radicand function in another representation is the same root (zero test of the difference)
  for (const i2 of new Set(GENKEY.values())) if (ez(reduce(esub(R, SY[i2].rad)))) { GENKEY.set(key, i2); return esym(i2); }
  const i = symbol('sqrt#' + new Set(GENKEY.values()).size, 'sqrt'); SY[i].rad = R; GENKEY.set(key, i);
  return esym(i);
}
const EXP_DEN = 720720n;
const ATOM = new Map();
function expAtom(m, c) { // c real or imaginary, non-zero
  let dir, v;
  if (qz(c.im)) { dir = G1; v = c.re; } else if (qz(c.re)) { dir = GI; v = c.im; } else throw new Error('Unsupported: complex exponent coefficient');
  const kq = qmul(v, q(EXP_DEN));
  if (kq.d !== 1n) throw new Error('Unsupported: exponent denominator');
  const key = JSON.stringify(m.map(([a, b]) => [a, b])) + '|' + gkey(dir);
  if (!ATOM.has(key)) {
    const i = symbol('exp#' + ATOM.size, 'exp');
    SY[i].arg = el(fromMono(m, gmul(dir, G(q(1n, EXP_DEN)))));
    ATOM.set(key, i);
  }
  return el(pmono(ATOM.get(key), Number(kq.n)));
}
function eexp(f) {
  f = reduce(f);
  if (Object.keys(f.d).length) {
    let n = f.n;
    for (const fid in f.d) {
      const t = terms(FA[fid]);
      if (t.length === 1 && t[0][0].length === 1 && t[0][0][0][1] === 1 && gkey(t[0][1]) === gkey(G1) && ['var', 'param'].includes(SY[t[0][0][0][0]].kind)) n = pmul(n, pmono(t[0][0][0][0], -f.d[fid]));
      else throw new Error('Unsupported: exp of an argument with a non-monomial denominator');
    }
    f = el(n);   // Laurent monomials, kept un-normalised inside the exponent
  }
  let r = eint(1);
  const pi = BYNAME.has('pi') ? BYNAME.get('pi') : -2;
  for (const [m, c] of terms(f.n)) {
    if (m.length === 0) { if (!qz(c.re)) r = emul(r, expAtom([], G(c.re))); if (!qz(c.im)) r = emul(r, expAtom([], G(Q0, c.im))); continue; }
    if (m.some(([v]) => SY[v].name.startsWith('asin#'))) {
      if (!(m.length === 1 && m[0][1] === 1 && qz(c.re) && c.im.d === 1n)) throw new Error('Unsupported: exp of an arcsin term');
      const cc = SY[m[0][0]].rad;
      const base = eadd(esqrt(esub(eint(1), emul(cc, cc))), emul(cc, econst(GI)));
      r = emul(r, epow(base, Number(c.im.n)));
      continue;
    }
    if (m.some(([v]) => v === pi)) {
      if (!(m.length === 1 && m[0][1] === 1 && qz(c.re))) throw new Error('Unsupported: exp of a pi term');
      const k2 = qmul(c.im, q(2n)); if (k2.d !== 1n) throw new Error('Unsupported: exp(i pi q), 2q not integer');
      const k = Number(((k2.n % 4n) + 4n) % 4n);
      r = escale(r, [G1, GI, gint(-1), G(Q0, q(-1n))][k]);
      continue;
    }
    if (!qz(c.re)) r = emul(r, expAtom(m, G(c.re)));
    if (!qz(c.im)) r = emul(r, expAtom(m, G(Q0, c.im)));
  }
  return r;
}
const ASIN = new Map();
function easin(f) {
  f = reduce(f);
  if (Object.keys(f.d).length || terms(f.n).some(([m]) => m.some(([v]) => SY[v].kind !== 'param'))) throw new Error('Unsupported: arcsin of a non-parameter');
  const key = pkey(f.n);
  if (!ASIN.has(key)) { const i = symbol('asin#' + ASIN.size, 'param'); SY[i].rad = f; ASIN.set(key, i); }
  return esym(ASIN.get(key));
}
const NEGI = G(Q0, q(-1n)), HALF = G(q(1n, 2n));
const esin = (f) => escale(esub(eexp(escale(f, GI)), eexp(escale(f, NEGI))), ginv(G(Q0, q(2n))));
const ecos = (f) => escale(eadd(eexp(escale(f, GI)), eexp(escale(f, NEGI))), HALF);
const esinh = (f) => escale(esub(eexp(f), eexp(eneg(f))), HALF);
const ecosh = (f) => escale(eadd(eexp(f), eexp(eneg(f))), HALF);

// ------------------------------------------------------------ conjugation
function conjSym(v) {
  const s = SY[v];
  if (s.kind === 'var' || s.kind === 'param') return esym(v);
  if (s.kind === 'sqrt') { if (s.conj === null) { const g = esqrt(econj(s.rad)); s.conj = g; } return s.conj; }
  if (s.kind === 'exp') return eexp(econj(s.arg));
  throw new Error('Unsupported: conj');
}
function conjPoly(p) {
  if (isLeaf(p)) return econst(gconj(p.c));
  let r = EZ();
  p.cs.forEach((c, k) => { if (!pz(c)) r = eadd(r, emul(conjPoly(c), epow(conjSym(p.v), p.lo + k))); });
  return r;
}
function econj(a) {
  let out = conjPoly(a.n);
  const d = {}; let coef = G1; const later = [];
  for (const f in a.d) {
    if (terms(FA[f]).some(([m]) => m.some(([v]) => SY[v].kind === 'exp'))) { later.push([f, a.d[f]]); continue; }
    const [fid, c] = factorOf(conjLeafOnly(FA[f]));
    d[fid] = (d[fid] || 0) + a.d[f];
    for (let k = 0; k < a.d[f]; k++) coef = gmul(coef, ginv(c));
  }
  out = escale(out, coef);
  const dd = Object.assign({}, out.d); for (const f in d) dd[f] = (dd[f] || 0) + d[f];
  let res = reduce(el(out.n, dd));
  for (const [f, e] of later) res = ediv(res, epow(conjPoly(FA[f]), e));
  return res;
}
function conjLeafOnly(p) { return isLeaf(p) ? leaf(gconj(p.c)) : mk(p.v, p.lo, p.cs.map(conjLeafOnly)); }
const ere = (a) => escale(eadd(a, econj(a)), HALF);
const eim = (a) => escale(esub(a, econj(a)), ginv(G(Q0, q(2n))));

// ------------------------------------------------------------ derivatives
function dsym(v, x) {
  const s = SY[v];
  if (s.kind === 'var') return eint(v === x ? 1 : 0);
  if (s.kind === 'param') return eint(0);
  if (s.dcache.has(x)) return s.dcache.get(x);
  let r;
  if (s.kind === 'sqrt') { const Rp = ederiv(s.rad, x); r = ez(Rp) ? EZ() : ediv(emul(Rp, esym(v)), escale(s.rad, gint(2))); }
  else r = emul(esym(v), ederiv(s.arg, x));
  s.dcache.set(x, r); return r;
}
function dpoly(p, x) {
  if (isLeaf(p)) return EZ();
  let r = EZ();
  const dv = dsym(p.v, x);
  p.cs.forEach((c, k) => {
    if (pz(c)) return;
    const e = p.lo + k;
    const dc = dpoly(c, x);
    if (!ez(dc)) r = eadd(r, emul(dc, el(pmono(p.v, e))));
    if (e !== 0 && !ez(dv)) r = eadd(r, emul(el(pmul(pscale(c, gint(e)), pmono(p.v, e - 1))), dv));
  });
  return r;
}
function ederiv(a, x) {
  const dn = dpoly(a.n, x);
  let r = el(dn.n, Object.assign({}, dn.d)); for (const f in a.d) r.d[f] = (r.d[f] || 0) + a.d[f];
  r = reduce(r);
  for (const f in a.d) {
    const fp = dpoly(FA[f], x); if (ez(fp)) continue;
    const d2 = Object.assign({}, a.d); d2[f] = (d2[f] || 0) + 1;
    r = esub(r, escale(emul(el(a.n, d2), fp), gint(a.d[f])));
  }
  return reduce(r);
}

// ------------------------------------------------------------ parser (recursive descent, written for D2)
function lex(s) {
  const out = []; let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (/[0-9]/.test(ch)) { let j = i; while (j < s.length && /[0-9]/.test(s[j])) j++; if (s[j] === '.') throw new Error('decimal in ' + s); out.push({ t: 'n', v: BigInt(s.slice(i, j)) }); i = j; continue; }
    if (/[A-Za-z_]/.test(ch)) { let j = i; while (j < s.length && /[A-Za-z0-9_]/.test(s[j])) j++; out.push({ t: 'id', v: s.slice(i, j) }); i = j; continue; }
    if ('+-*/^(),'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
    throw new Error('bad char ' + ch);
  }
  out.push({ t: 'eof' }); return out;
}
const FN = { arcsin: easin, sqrt: esqrt, exp: eexp, sin: esin, cos: ecos, sinh: esinh, cosh: ecosh, Re: ere, Im: eim, conj: econj };
function parse(src, ctx) {
  const T = lex(src); let k = 0;
  const pk = () => T[k], is = (v) => T[k].t === 'op' && T[k].v === v;
  const need = (v) => { if (!is(v)) throw new Error(`expected ${v} in ${src}`); k++; };
  function sum() { let e = prod(); for (;;) { if (is('+')) { k++; e = eadd(e, prod()); } else if (is('-')) { k++; e = esub(e, prod()); } else return e; } }
  function prod() { let e = un(); for (;;) { if (is('*')) { k++; e = emul(e, un()); } else if (is('/')) { k++; e = ediv(e, un()); } else return e; } }
  function un() { if (is('-')) { k++; return eneg(un()); } if (is('+')) { k++; return un(); } return pw(); }
  function pw() {
    const b = at();
    if (is('^')) { k++; let s = 1; if (is('-')) { k++; s = -1; } let n;
      if (pk().t === 'n') { n = Number(pk().v); k++; } else if (is('(')) { k++; let s2 = 1; if (is('-')) { k++; s2 = -1; } n = s2 * Number(pk().v); k++; need(')'); } else throw new Error('exponent');
      return epow(b, s * n); }
    return b;
  }
  function at() {
    const t = pk(); k++;
    if (t.t === 'n') return econst(G(q(t.v)));
    if (t.t === 'op' && t.v === '(') { const e = sum(); need(')'); return e; }
    if (t.t === 'id') {
      if (is('(')) {
        k++;
        if (t.v === 'ct') { const f = sum(); need(','); const vn = pk().v; k++; need(')'); return ect(f, BYNAME.get(vn)); }
        if (t.v === 'd') { const f = sum(); need(','); const vn = pk().v; k++; need(')'); const vi = BYNAME.get(vn); if (vi === undefined || SY[vi].kind !== 'var') throw new Error('d(): not a variable ' + vn); return ederiv(f, vi); }
        const a = sum(); need(')'); if (!FN[t.v]) throw new Error('unknown function ' + t.v); return FN[t.v](a);
      }
      if (t.v === 'I') return econst(GI);
      if (ctx[t.v] !== undefined) return ctx[t.v];
      throw new Error('unknown name ' + t.v);
    }
    throw new Error('unexpected token');
  }
  const e = sum(); if (pk().t !== 'eof') throw new Error('trailing tokens in ' + src); return e;
}

function buildContext(formula, edits = {}, paramValues = {}) {
  const ctx = {};
  ctx.pi = esym(symbol('pi', 'param'));
  for (const v of formula.variables || []) ctx[v] = esym(symbol(v, 'var'));
  for (const p of Object.keys(formula.parameters)) ctx[p] = paramValues[p] !== undefined ? parse(paramValues[p], ctx) : esym(symbol(p, 'param'));
  for (const d of formula.defs) {
    const ex = edits[d.name] !== undefined ? edits[d.name] : d.expr;
    if (Array.isArray(ex)) { const cs = ex.map((c) => parse(c, ctx)); ctx[d.name] = cs; ['x', 'y', 'z'].forEach((nm, i) => { ctx[d.name + '_' + nm] = cs[i]; }); }
    else ctx[d.name] = parse(ex, ctx);
  }
  return ctx;
}
function esubst(a, sub, gensub = new Map()) { // sub: Map var index -> element; gensub: Map generator index -> element (a decided branch fact)
  const memo = new Map();
  function ssym(v) {
    if (memo.has(v)) return memo.get(v);
    const s = SY[v]; let r;
    if (gensub.has(v)) r = gensub.get(v);
    else if (s.kind === 'var') r = sub.has(v) ? sub.get(v) : esym(v);
    else if (s.kind === 'param') r = esym(v);
    else if (s.kind === 'sqrt') r = esqrt(inner(s.rad));
    else if (s.kind === 'exp') r = eexp(inner(s.arg));
    memo.set(v, r); return r;
  }
  function spoly(p) {
    if (isLeaf(p)) return econst(p.c);
    let r = EZ();
    p.cs.forEach((c, k) => { if (!pz(c)) r = eadd(r, emul(spoly(c), epow(ssym(p.v), p.lo + k))); });
    return r;
  }
  function inner(x) { let r = spoly(x.n); for (const f in x.d) r = ediv(r, epow(spoly(FA[f]), x.d[f])); return r; }
  return inner(a);
}
function ect(a, v) { // the constant Fourier term in v (see algebra.py ect); refuses anything else
  a = reduce(a);
  const memo = new Map();
  const dep = (i) => { if (i === v) return true; if (memo.has(i)) return memo.get(i); const s = SY[i]; let r = false;
    if (s.kind === 'exp') r = terms(s.arg.n).some(([m]) => m.some(([j]) => dep(j))); else if (s.kind === 'sqrt') r = terms(s.rad.n).some(([m]) => m.some(([j]) => dep(j))); memo.set(i, r); return r; };
  const four = new Set();
  const D = Number(EXP_DEN);
  const keep = [];
  for (const [m, c] of terms(a.n)) {
    let ok = true;
    for (const [i, e] of m) {
      if (i === v) throw new Error('Unsupported: ct: polynomial dependence');
      if (SY[i].kind === 'exp' && dep(i)) {
        const at = terms(SY[i].arg.n);
        if (!(at.length === 1 && at[0][0].length === 1 && at[0][0][0][0] === v && at[0][0][0][1] === 1 && qz(at[0][1].re) && at[0][1].im.n === 1n && at[0][1].im.d === EXP_DEN)) throw new Error('Unsupported: ct: non-Fourier atom');
        if (e % D !== 0) throw new Error('Unsupported: ct: non-integer frequency');
        if (e !== 0) ok = false;
      } else if (dep(i)) throw new Error('Unsupported: ct: generator depends on the variable');
    }
    if (ok) keep.push([m, c]);
  }
  for (const f in a.d) if (terms(FA[f]).some(([m]) => m.some(([j]) => dep(j)))) throw new Error('Unsupported: ct: denominator depends on the variable');
  let n = PZ; for (const [m, c] of keep) n = padd(n, fromMono(m, c));
  return el(n, Object.assign({}, a.d));
}
function nterms(a) { return terms(a.n).length; }
module.exports = { esubst, BYNAME, parse, buildContext, reduce, ez, nterms, SY, FA, symbol, esym, eint, econst, G, q, ederiv, einv, emul, eadd, esub, terms };
