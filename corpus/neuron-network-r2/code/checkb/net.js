'use strict';
// Checker B: reading the export (CERT-FORMAT section 3), the query and its box
// (section 4), the two classes and the nonlinear support (section 5).
const Q = require('./rat');
const { Reject } = Q;

const ACTS = new Set(['G', 'S', 'RELU', 'HAT', 'LINEAR']);

function isObj(x) { return x !== null && typeof x === 'object' && !Array.isArray(x); }
function isInt(x) { return typeof x === 'number' && Number.isInteger(x); }
function keysExactly(o, required, optional, what) {
  for (const k of required) if (!(k in o)) throw new Reject(`${what}: missing key "${k}"`);
  for (const k of Object.keys(o)) {
    if (!required.includes(k) && !(optional || []).includes(k)) throw new Reject(`${what}: unexpected key "${k}"`);
  }
}

// Parse a list of [index, "w"] pairs: indices strictly increasing in [0, bound), w nonzero.
function pairs(lst, bound, what) {
  if (!Array.isArray(lst)) throw new Reject(`${what}: not a list`);
  const out = [];
  let prev = -1;
  for (const p of lst) {
    if (!Array.isArray(p) || p.length !== 2) throw new Reject(`${what}: entry is not a pair`);
    const [i, ws] = p;
    if (!isInt(i) || i < 0 || i >= bound) throw new Reject(`${what}: index ${JSON.stringify(i)} out of range`);
    if (i <= prev) throw new Reject(`${what}: indices not strictly increasing`);
    prev = i;
    const w = Q.parse(ws, what);
    if (Q.isZero(w)) throw new Reject(`${what}: zero weight listed`);
    out.push([i, w]);
  }
  return out;
}

function parseExport(text) {
  let E;
  try { E = JSON.parse(text); } catch (e) { throw new Reject('export is not valid JSON'); }
  if (!isObj(E)) throw new Reject('export is not a JSON object');
  keysExactly(E, ['format', 'n', 'units', 'output'], ['meta'], 'export');
  if (E.format !== 'gate-network/1') throw new Reject('export format is not gate-network/1');
  if (!isInt(E.n) || E.n < 1) throw new Reject('export n is not an integer >= 1');
  const n = E.n;
  if (!Array.isArray(E.units) || E.units.length < 1) throw new Reject('export units is not a non-empty list');
  const units = E.units.map((u, k) => {
    const what = `unit ${k}`;
    if (!isObj(u)) throw new Reject(`${what}: not an object`);
    keysExactly(u, ['act', 'a', 'v', 'c'], [], what);
    if (!ACTS.has(u.act)) throw new Reject(`${what}: unknown act ${JSON.stringify(u.act)}`);
    return {
      act: u.act,
      a: pairs(u.a, n, `${what} a`),
      v: pairs(u.v, k, `${what} v`),
      c: Q.parse(u.c, `${what} c`),
    };
  });
  const m = units.length;
  const o = E.output;
  if (!isObj(o)) throw new Reject('export output is not an object');
  let output;
  if (o.kind === 'circuit') {
    keysExactly(o, ['kind'], [], 'output');
    const last = units[m - 1].act;
    if (last !== 'G' && last !== 'S') throw new Reject('circuit output: last unit is not G or S');
    output = { kind: 'circuit', classes: 2 };
  } else if (o.kind === 'logit') {
    keysExactly(o, ['kind', 'unit'], [], 'output');
    if (!isInt(o.unit) || o.unit < 0 || o.unit >= m) throw new Reject('logit output: unit out of range');
    output = { kind: 'logit', unit: o.unit, classes: 2 };
  } else if (o.kind === 'logits') {
    keysExactly(o, ['kind', 'units'], [], 'output');
    if (!Array.isArray(o.units) || o.units.length < 2) throw new Reject('logits output: fewer than 2 units');
    const seen = new Set();
    for (const k of o.units) {
      if (!isInt(k) || k < 0 || k >= m) throw new Reject('logits output: unit out of range');
      if (seen.has(k)) throw new Reject('logits output: units not distinct');
      seen.add(k);
    }
    output = { kind: 'logits', units: o.units.slice(), classes: o.units.length };
  } else {
    throw new Reject(`export output kind ${JSON.stringify(o.kind)} unknown`);
  }
  const net = { n, m, units, output };
  net.supp = support(net);
  net.cls = classOf(net);
  return net;
}

function isNonlinear(act) { return act !== 'LINEAR'; }

// supp(k): nonlinear j < k that k reads, or j in supp(l) for a LINEAR l that k reads.
function support(net) {
  const supp = [];
  for (let k = 0; k < net.m; k++) {
    const s = new Set();
    for (const [j] of net.units[k].v) {
      if (isNonlinear(net.units[j].act)) s.add(j);
      else for (const g of supp[j]) s.add(g);
    }
    supp.push([...s].sort((x, y) => x - y));
  }
  return supp;
}

// Section 5: 'WV', 'RV' or null.
function classOf(net) {
  const acts = net.units.map((u) => u.act);
  const wv = acts.every((a) => a === 'G' || a === 'S' || a === 'LINEAR') &&
    net.units.every((u) => u.act !== 'LINEAR' || u.a.length === 0) &&
    acts.some((a) => a === 'G' || a === 'S');
  if (wv) return 'WV';
  const rv = acts.every((a) => a === 'RELU' || a === 'HAT' || a === 'LINEAR') &&
    acts.some((a) => a === 'RELU' || a === 'HAT') &&
    (net.output.kind === 'logit' || net.output.kind === 'logits');
  if (rv) return 'RV';
  return null;
}

const QUERY_KEYS = ['format', 'id', 'network_sha256', 'x', 'eps', 'clip', 'label'];

function parseQuery(q, net) {
  if (!isObj(q)) throw new Reject('query is not an object');
  keysExactly(q, QUERY_KEYS, [], 'query');
  if (q.format !== 'rv-query/1') throw new Reject('query format is not rv-query/1');
  if (typeof q.id !== 'string') throw new Reject('query id is not a string');
  if (typeof q.network_sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(q.network_sha256)) {
    throw new Reject('query network_sha256 is not lowercase hex sha256');
  }
  if (!Array.isArray(q.x) || q.x.length !== net.n) throw new Reject('query x does not have n entries');
  const x = q.x.map((s, i) => Q.parse(s, `query x[${i}]`));
  const eps = Q.parse(q.eps, 'query eps');
  if (Q.sign(eps) < 0) throw new Reject('query eps < 0');
  if (typeof q.clip !== 'boolean') throw new Reject('query clip is not a boolean');
  if (!isInt(q.label) || q.label < 0 || q.label >= net.output.classes) throw new Reject('query label not valid for the output kind');
  let lo, hi;
  if (q.clip) {
    for (let i = 0; i < net.n; i++) {
      if (Q.sign(x[i]) < 0 || Q.gt(x[i], Q.ONE)) throw new Reject(`clipped query: x[${i}] outside [0,1]`);
    }
    lo = x.map((xi) => Q.max(Q.sub(xi, eps), Q.ZERO));
    hi = x.map((xi) => Q.min(Q.add(xi, eps), Q.ONE));
  } else {
    lo = x.map((xi) => Q.sub(xi, eps));
    hi = x.map((xi) => Q.add(xi, eps));
  }
  return { id: q.id, sha: q.network_sha256, x, eps, clip: q.clip, label: q.label, lo, hi };
}

module.exports = { parseExport, parseQuery, isObj, isInt, keysExactly, isNonlinear };
