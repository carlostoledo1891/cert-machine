'use strict';
// Checker B, circuits extension (PREREG-CIRC): what circuit_b.js, match_b.js and count_b.js share.
// Orchestration only: reading B's circuit input, the vertices, the parity targets, the arm's
// structure, and checking one ball set with checker B's frozen checkCase (check.js). No decision
// code of verifier A is used or read. New file; the frozen files of code/rv/FROZEN.json are only
// required, never changed.
const fs = require('fs');
const path = require('path');
const Q = require('./rat');
const { Reject } = Q;
const { parseExport, isObj, isInt } = require('./net');
const { checkCase } = require('./check');

// PREREG-CIRC "Which radii": the ladder, ascending, and the r = 1/2 check (check 2).
const LADDER_S = ['1/8', '1/4', '3/8', '7/16', '15/32'];
const LADDER = LADDER_S.map((s) => Q.parse(s, 'ladder'));
const HALF_S = '1/2';

// PREREG-CIRC "The trained circuits": XOR-2, PAR-L and CHAIN-L with L in {3, 4, 5, 6, 8}.
function parseArm(s) {
  if (s === 'XOR-2') return { name: s, kind: 'XOR', L: 2 };
  const m = typeof s === 'string' ? /^(PAR|CHAIN)-([1-9][0-9]*)$/.exec(s) : null;
  if (!m) throw new Reject(`arm ${JSON.stringify(s)} is not XOR-2, PAR-L or CHAIN-L`);
  const L = Number(m[2]);
  if (![3, 4, 5, 6, 8].includes(L)) throw new Reject(`arm ${s}: L is not in {3, 4, 5, 6, 8}`);
  return { name: s, kind: m[1], L };
}

// The vertices of {0,1}^n, ordered by the binary number b_1 b_2 ... b_n (b_1 most significant).
// Index i (0-based) of the returned array b is the protocol's b_{i+1}.
function vertices(n) {
  const out = [];
  for (let v = 0; v < (1 << n); v++) {
    const b = [];
    for (let i = 0; i < n; i++) b.push((v >> (n - 1 - i)) & 1);
    out.push(b);
  }
  return out;
}
const vkey = (b) => b.join(',');
function parityOf(b, set) { let p = 0; for (const i of set) p ^= b[i]; return p; }
// The target of every arm: b_1 xor b_2 for XOR-2, the parity of b for PAR-L and CHAIN-L.
function target(b) { return b.reduce((a, x) => a ^ x, 0); }

// A query's x as a vertex key, or null when x is not exactly a 0/1 vector.
function vertexOfX(xs, n) {
  if (!Array.isArray(xs) || xs.length !== n) return null;
  const b = [];
  for (let i = 0; i < n; i++) {
    const v = Q.parse(xs[i], `query x[${i}]`);
    if (Q.isZero(v)) b.push(0); else if (Q.eq(v, Q.ONE)) b.push(1); else return null;
  }
  return b;
}

// The arm's structure: n inputs, L gates, every unit a canonical gate G, a circuit output; CHAIN-L
// also within its mask (gate 1 reads only y_1; gate k reads only y_k and h_{k-1}). Returns null when
// the export is a circuit of the arm, else the reason it is not.
function structureFault(net, arm) {
  if (net.n !== arm.L) return `n = ${net.n}, the arm ${arm.name} has ${arm.L} inputs`;
  if (net.m !== arm.L) return `${net.m} units, the arm ${arm.name} has ${arm.L} gates`;
  if (net.output.kind !== 'circuit') return `output kind ${net.output.kind}, not circuit`;
  for (let k = 0; k < net.m; k++) if (net.units[k].act !== 'G') return `unit ${k} is ${net.units[k].act}, not the canonical gate G`;
  if (arm.kind === 'CHAIN') {
    for (let k = 0; k < net.m; k++) {
      const u = net.units[k];
      if (u.a.some(([i]) => i !== k)) return `CHAIN mask: gate ${k + 1} reads a raw input other than y_${k + 1}`;
      if (u.v.some(([j]) => j !== k - 1)) return `CHAIN mask: gate ${k + 1} reads a gate other than h_${k}`;
    }
  }
  return null;
}

// B's definition of the network in which gate k (1-based) is the output: the export's units 0..k-1,
// unchanged, in the same order, with output {"kind": "circuit"}. Units are in topological order and
// a unit reads only earlier units (CERT-FORMAT 3), so h_{k-1} of the truncation equals h_{k-1} of
// the circuit at every y; CERT-FORMAT's circuit output is the last unit, so the truncation is the
// only way to make gate k the output without changing any unit.
function gateNetwork(net, k) {
  if (!isInt(k) || k < 1 || k > net.m) throw new Reject(`gate ${k} out of range 1..${net.m}`);
  return { n: net.n, units: net.units.slice(0, k), output: { kind: 'circuit' } };
}

// Semantic equality of two networks (n, every unit's act, raw weights, gate weights and bias as
// exact rationals, the output kind). `meta` is ignored, as CERT-FORMAT 3 says both A and B ignore it.
function sameNetwork(x, y) {
  if (x.n !== y.n || x.units.length !== y.units.length) return false;
  if (x.output.kind !== y.output.kind) return false;
  const samePairs = (p, q) => p.length === q.length && p.every(([i, w], t) => q[t][0] === i && Q.eq(q[t][1], w));
  return x.units.every((u, k) => {
    const v = y.units[k];
    return u.act === v.act && Q.eq(u.c, v.c) && samePairs(u.a, v.a) && samePairs(u.v, v.v);
  });
}

// One ball set: items [{query, cert}] for one network at one radius r; labelOf(b) is the label B
// requires at vertex b. Each item goes through checkCase (frozen), then B's statement checks: x is a
// vertex, eps = r, clip false, label = labelOf(b), one item per vertex. Returns per-vertex results.
function checkBalls(exportText, net, items, r, labelOf) {
  const verts = vertices(net.n);
  const byKey = new Map(verts.map((b) => [vkey(b), { b, res: null }]));
  const extra = [];
  for (const it of items) {
    let res;
    if (!isObj(it) || !('query' in it) || !('cert' in it) || Object.keys(it).length !== 2) {
      extra.push({ result: 'REJECT', reason: 'ball item is not exactly {query, cert}' });
      continue;
    }
    res = checkCase(exportText, it.query, it.cert);
    let b = null;
    try {
      const q = it.query;
      if (!isObj(q)) throw new Reject('query is not an object');
      b = vertexOfX(q.x, net.n);
      if (b === null) throw new Reject('statement: query x is not a vertex of {0,1}^n');
      if (!Q.eq(Q.parse(q.eps, 'query eps'), r)) throw new Reject(`statement: query eps ${q.eps} is not the radius ${Q.str(r)}`);
      if (q.clip !== false) throw new Reject('statement: the ball is clipped; PREREG-CIRC balls are unclipped');
      const want = labelOf(b);
      if (q.label !== want) throw new Reject(`statement: label ${JSON.stringify(q.label)} at vertex (${vkey(b)}), B requires ${want}`);
    } catch (e) {
      if (!(e instanceof Reject)) throw e;
      res = { result: 'REJECT', verdict: res.verdict, reason: e.message };
    }
    if (b === null) { extra.push(res); continue; }
    const slot = byKey.get(vkey(b));
    if (slot.res !== null) { slot.res = { result: 'REJECT', verdict: null, reason: `two certificates for vertex (${vkey(b)})` }; continue; }
    slot.res = Object.assign({ id: it.query.id, witness: it.cert && it.cert.witness, refusalKind: it.cert && it.cert.refusal && it.cert.refusal.kind }, res);
  }
  return { slots: [...byKey.values()], extra };
}

// The standing of a checked ball set (PREREG-CIRC "A circuit's standing at radius r").
// Order: a certificate B rejected, an unreadable item or a missing ball -> REFUSED (control); else an
// accepted witness -> REFUTED; else every ball accepted CERTIFIED -> CERTIFIED; else REFUSED with the
// kind A gave (resources, or control).
function standingOf(chk) {
  const bad = chk.extra.concat(chk.slots.filter((s) => s.res && (s.res.result === 'REJECT' || s.res.result === 'ERROR')).map((s) => s.res));
  if (bad.length) return { standing: 'REFUSED', kind: 'control', reason: 'B rejected: ' + bad[0].reason };
  const missing = chk.slots.filter((s) => s.res === null);
  if (missing.length) return { standing: 'REFUSED', kind: 'control', reason: `no certificate for ${missing.length} ball(s), first (${vkey(missing[0].b)})` };
  const ref = chk.slots.find((s) => s.res.result === 'ACCEPT' && s.res.verdict === 'REFUTED');
  if (ref) return { standing: 'REFUTED', vertex: ref.b, witness: ref.res.witness, reason: `witness at vertex (${vkey(ref.b)}) accepted by B` };
  if (chk.slots.every((s) => s.res.result === 'ACCEPT' && s.res.verdict === 'CERTIFIED')) {
    return { standing: 'CERTIFIED', reason: `B accepted all ${chk.slots.length} certificates` };
  }
  const ctl = chk.slots.find((s) => s.res.result === 'NO-CLAIM' && s.res.refusalKind === 'control');
  if (ctl) return { standing: 'REFUSED', kind: 'control', reason: `A refused (control) at vertex (${vkey(ctl.b)})` };
  const rs = chk.slots.find((s) => s.res.result === 'NO-CLAIM');
  return { standing: 'REFUSED', kind: 'resources', reason: `A refused (resources) at vertex (${vkey(rs.b)}); no ball refuted` };
}

// B's circuit input (format circ-b/1; README-CIRC.md). Reads the export text from export_text or
// export_path (relative to the input file), parses the export, and checks the arm's structure.
const INPUT_KEYS = ['format', 'id', 'arm', 'r', 'export_text', 'export_path', 'fit', 'balls', 'gates', 'claimed', 'meta'];
function readInput(obj, baseDir) {
  if (!isObj(obj)) throw new Reject('input is not a JSON object');
  for (const k of Object.keys(obj)) if (!INPUT_KEYS.includes(k)) throw new Reject(`input: unexpected key "${k}"`);
  if (obj.format !== 'circ-b/1') throw new Reject('input format is not circ-b/1');
  if (typeof obj.id !== 'string') throw new Reject('input id is not a string');
  const arm = parseArm(obj.arm);
  const r = Q.parse(obj.r, 'input r');
  const fit = obj.fit === undefined ? 'ok' : obj.fit;
  if (!['ok', 'error', 'nonfinite'].includes(fit)) throw new Reject('input fit is not ok, error or nonfinite');
  const inp = { id: obj.id, arm, r, rStr: Q.str(r), fit, claimed: obj.claimed === undefined ? null : obj.claimed };
  if (fit !== 'ok') return inp;
  inp.exportText = textOf(obj, baseDir, 'input');
  inp.net = parseExport(inp.exportText);
  const fault = structureFault(inp.net, arm);
  if (fault) throw new Reject(`structure: the export is not a circuit of ${arm.name}: ${fault}`);
  if (!Array.isArray(obj.balls)) throw new Reject('input balls is not a list');
  inp.balls = obj.balls;
  inp.gates = obj.gates === undefined ? [] : obj.gates;
  if (!Array.isArray(inp.gates)) throw new Reject('input gates is not a list');
  return inp;
}

function textOf(o, baseDir, what) {
  const hasT = typeof o.export_text === 'string', hasP = typeof o.export_path === 'string';
  if (hasT === hasP) throw new Reject(`${what}: give exactly one of export_text and export_path`);
  if (hasT) return o.export_text;
  return fs.readFileSync(path.resolve(baseDir, o.export_path), 'utf8');
}

function loadInputFile(p) {
  let obj;
  try { obj = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new Reject(`input file ${p} is not JSON`); }
  return readInput(obj, path.dirname(path.resolve(p)));
}

// Items grouped by their radius (exact rational string of eps); unreadable items under key null.
function groupByEps(items) {
  const g = new Map();
  for (const it of items) {
    let key = null;
    try { key = Q.str(Q.parse(it.query.eps, 'eps')); } catch (e) { key = null; }
    if (!g.has(key)) g.set(key, []);
    g.get(key).push(it);
  }
  return g;
}

module.exports = {
  LADDER, LADDER_S, HALF_S, parseArm, vertices, vkey, parityOf, target, vertexOfX, structureFault,
  gateNetwork, sameNetwork, checkBalls, standingOf, readInput, loadInputFile, textOf, groupByEps,
};
