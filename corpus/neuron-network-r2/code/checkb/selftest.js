#!/usr/bin/env node
'use strict';
// Checker B's own controls (I9), beyond the red-for-B bundles: every mutation below
// makes a certificate that must be REJECTED, so B must reject every one; and every
// certificate B accepts as CERTIFIED is probed by B's exact forward at the centre,
// every box corner and 64 seeded points (none may be wrong).
//   node selftest.js <attempt dir>
// Exit 0 all controls behave; 1 otherwise (each failure printed).
const fs = require('fs');
const path = require('path');
const Q = require('./rat');
const { checkCase } = require('./check');
const { parseExport, parseQuery } = require('./net');
const { forward, correct } = require('./forward');

const adir = process.argv[2];
const jl = (p) => fs.readFileSync(p, 'utf8').split('\n').filter((l) => l !== '').map((l) => JSON.parse(l));
const clone = (x) => JSON.parse(JSON.stringify(x));
const TINY = Q.mk(1n, 1n << 30n);
const fails = [];
const tally = {};
function expectReject(kind, id, ex, q, c) {
  const r = checkCase(ex, q, c);
  const t = tally[kind] || (tally[kind] = { tried: 0, rejected: 0 });
  t.tried++;
  if (r.result === 'REJECT') t.rejected++;
  else fails.push(`${kind} ${id}: B returned ${r.result} (${r.reason})`);
}

// Seeded integer generator (xorshift32), test-only: it picks points, the exact forward decides.
let seed = 0x9e3779b9 >>> 0;
function rnd() { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed; }

let probes = 0, probedCerts = 0;
const bundles = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10'];
for (const K of bundles) {
  const cases = jl(path.join(adir, `${K}.cases.jsonl`));
  const certs = jl(path.join(adir, `${K}.certs.jsonl`));
  // K4 and K5 are large and all of one shape; mutate every 10th case there, every case elsewhere.
  const stride = (K === 'K4' || K === 'K5') ? 10 : 1;
  cases.forEach((c, i) => {
    const ex = c.export_text, q = c.query, cert = certs[i].cert, id = c.id;
    const net = parseExport(ex);
    const box = parseQuery(q, net);
    if (checkCase(ex, q, cert).result !== 'ACCEPT') { fails.push(`baseline ${id}: not ACCEPT`); return; }
    if (cert.verdict === 'CERTIFIED') {
      // Probe: centre, every corner (n <= 4 here), 64 seeded points.
      probedCerts++;
      const pts = [box.x];
      for (let mask = 0; mask < (1 << net.n); mask++) pts.push(box.lo.map((l, j) => ((mask >> j) & 1 ? box.hi[j] : l)));
      for (let s = 0; s < 64; s++) {
        pts.push(box.lo.map((l, j) => Q.add(l, Q.mul(Q.sub(box.hi[j], l), Q.mk(BigInt(rnd() % 1048577), 1048576n)))));
      }
      for (const y of pts) {
        probes++;
        if (!correct(net, forward(net, y), box.label)) fails.push(`probe ${id}: CERTIFIED but wrong at ${y.map(Q.str)}`);
      }
    }
    if (i % stride !== 0) return;
    // M1 label flip, in the query and the certificate's copy: the centre keeps its class, so the claim is false.
    {
      const q2 = clone(q); q2.label = (q.label + 1) % net.output.classes;
      if (!correct(net, forward(net, box.x), q2.label)) {
        const c2 = clone(cert); c2.query = q2;
        if (cert.verdict === 'CERTIFIED') expectReject('M1 label flip (CERTIFIED)', id, ex, q2, c2);
      }
    }
    if (cert.verdict === 'CERTIFIED') {
      // M2 every root bound end moved by 2^-30, both ways.
      cert.root_bounds.forEach((rb, k) => [0, 1].forEach((e) => [TINY, Q.neg(TINY)].forEach((d) => {
        const c2 = clone(cert); c2.root_bounds[k][e] = Q.str(Q.add(Q.parse(rb[e], 'rb'), d));
        expectReject('M2 root bound moved', id, ex, q, c2);
      })));
      // M3 every listed multiplier moved by +2^-30 (RV: always infeasible on t, h).
      cert.nodes.forEach((nd, ni) => {
        if (nd.duals) nd.duals.forEach((dl, o) => dl.mult.forEach((p, pi) => {
          const c2 = clone(cert); c2.nodes[ni].duals[o].mult[pi][1] = Q.str(Q.add(Q.parse(p[1], 'm'), TINY));
          expectReject('M3 RV dual multiplier moved', id, ex, q, c2);
        }));
        if (nd.farkas) nd.farkas.mult.forEach((p, pi) => {
          const c2 = clone(cert); c2.nodes[ni].farkas.mult[pi][1] = Q.str(Q.add(Q.parse(p[1], 'm'), TINY));
          expectReject('M3 RV Farkas multiplier moved', id, ex, q, c2);
        });
        if (nd.motzkin) {
          // M4 Motzkin: one multiplier negated (sign rule); all multipliers dropped.
          nd.motzkin.mult.forEach((p, pi) => {
            const c2 = clone(cert); c2.nodes[ni].motzkin.mult[pi][1] = Q.str(Q.neg(Q.parse(p[1], 'm')));
            expectReject('M4 Motzkin multiplier negated', id, ex, q, c2);
          });
          const c3 = clone(cert); c3.nodes[ni].motzkin.mult = [];
          expectReject('M4 Motzkin multipliers dropped', id, ex, q, c3);
        }
        if (nd.kind === 'branch') {
          // M5 the last child's case moved up by one: no longer the state set.
          const c2 = clone(cert); const last = nd.children[nd.children.length - 1]; c2.nodes[last].case += 1;
          expectReject('M5 child case changed', id, ex, q, c2);
        }
        if (nd.kind === 'covered') {
          // M6 a covered leaf declared infeasible with no multipliers.
          const c2 = clone(cert); const n2 = c2.nodes[ni];
          delete n2.duals; n2.kind = 'infeasible';
          if (cert.verifier === 'WV-A') n2.motzkin = { mult: [] }; else n2.farkas = { mult: [] };
          expectReject('M6 covered leaf claimed empty', id, ex, q, c2);
        }
      });
      // M7 a non-canonical number ("2/2" style) in the first root bound.
      { const c2 = clone(cert); const v = Q.parse(c2.root_bounds[0][0], 'rb'); c2.root_bounds[0][0] = `${(v.n * 2n).toString()}/${(v.d * 2n).toString()}`; expectReject('M7 non-canonical number', id, ex, q, c2); }
    } else if (cert.verdict === 'REFUTED') {
      // M8 witness moved 2^-40 below the box on every coordinate in turn.
      for (let j = 0; j < net.n; j++) {
        const c2 = clone(cert); c2.witness[j] = Q.str(Q.sub(box.lo[j], Q.mk(1n, 1n << 40n)));
        expectReject('M8 witness outside the box', id, ex, q, c2);
      }
      // M9 witness replaced by a point the forward classifies correctly (a box corner or the centre, if any).
      const cands = [box.x];
      for (let mask = 0; mask < (1 << net.n); mask++) cands.push(box.lo.map((l, j) => ((mask >> j) & 1 ? box.hi[j] : l)));
      const ok = cands.find((y) => correct(net, forward(net, y), box.label));
      if (ok) { const c2 = clone(cert); c2.witness = ok.map(Q.str); expectReject('M9 witness classified correctly', id, ex, q, c2); }
    }
    // M10 the verifier field swapped; M11 the certificate's query copy with another eps; M12 the hash of the export changed by one byte.
    { const c2 = clone(cert); c2.verifier = cert.verifier === 'WV-A' ? 'RV-A' : 'WV-A'; expectReject('M10 verifier swapped', id, ex, q, c2); }
    { const c2 = clone(cert); c2.query.eps = Q.str(Q.add(Q.parse(q.eps, 'eps'), TINY)); expectReject('M11 query copy differs', id, ex, q, c2); }
    { const ex2 = ex.replace('"n":', '"n" :'); expectReject('M12 export bytes changed (hash)', id, ex2, q, cert); }
  });
}
const out = { tally, accepted_certified_probed: probedCerts, forward_probes: probes, failures: fails };
process.stdout.write(JSON.stringify(out, null, 1) + '\n');
process.stdout.write(`selftest: ${fails.length} failure(s)\n`);
process.exitCode = fails.length ? 1 : 0;
