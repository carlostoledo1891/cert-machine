#!/usr/bin/env node
'use strict';
// Hand controls for checker B, built from CERT-FORMAT section 12's worked examples and
// the activation edges of protocol section 2, independent of A's output.
//   node handtest.js    (exit 0 all pass, 1 otherwise)
const Q = require('./rat');
const { checkCase, sha256 } = require('./check');
const { act } = require('./forward');

const fails = [];
let n = 0;
function is(name, got, want) { n++; if (got !== want) fails.push(`${name}: got ${got}, want ${want}`); }
const s = (t) => Q.str(act(...t));

// Activation edges (section 2): G's strict lower end and closed upper end, S at 0, HAT at its pieces.
is('G(0)', s(['G', Q.ZERO]), '0');
is('G(1)', s(['G', Q.ONE]), '1');
is('G(1+2^-30)', s(['G', Q.add(Q.ONE, Q.mk(1n, 1n << 30n))]), '0');
is('G(2^-30)', s(['G', Q.mk(1n, 1n << 30n)]), '1');
is('S(0)', s(['S', Q.ZERO]), '0');
is('S(2^-30)', s(['S', Q.mk(1n, 1n << 30n)]), '1');
is('RELU(-1/2)', s(['RELU', Q.mk(-1n, 2n)]), '0');
is('HAT(1/4)', s(['HAT', Q.mk(1n, 4n)]), '1/2');
is('HAT(1/2)', s(['HAT', Q.HALF]), '1');
is('HAT(3/4)', s(['HAT', Q.mk(3n, 4n)]), '1/2');
is('HAT(1)', s(['HAT', Q.ONE]), '0');
is('HAT(-1)', s(['HAT', Q.mk(-1n, 1n)]), '0');

// Canonical numbers (section 1).
for (const bad of ['2/4', '-0', '01', '1/1', '0/3', '+1', '1.5', '1e3', ' 1', '1/-2']) {
  n++;
  try { Q.parse(bad, 't'); fails.push(`parse accepted ${bad}`); } catch (e) { if (!(e instanceof Q.Reject)) fails.push(`parse ${bad}: ${e.message}`); }
}
is('parse -3/4', Q.str(Q.parse('-3/4', 't')), '-3/4');

function run(exp, q, cert) {
  const text = JSON.stringify(exp);
  const h = sha256(text);
  q.network_sha256 = h;
  cert.network_sha256 = h;
  cert.query = JSON.parse(JSON.stringify(q));
  return checkCase(text, q, cert);
}

// 12(a): u0 = S(y0), u1 = S(y0), u2 = G(u0 - u1 + 1/2), circuit, x = 0, eps 1/4, label 1.
const expA = {
  format: 'gate-network/1', n: 1, output: { kind: 'circuit' },
  units: [
    { act: 'S', a: [[0, '1']], v: [], c: '0' },
    { act: 'S', a: [[0, '1']], v: [], c: '0' },
    { act: 'G', a: [], v: [[0, '1'], [1, '-1']], c: '1/2' },
  ],
};
const qA = () => ({ format: 'rv-query/1', id: 'hand-12a', network_sha256: '', x: ['0'], eps: '1/4', clip: false, label: 1 });
const certA = () => ({
  format: 'rv-cert/1', verifier: 'WV-A', network_sha256: '', query: null, verdict: 'CERTIFIED', refusal: null, witness: null,
  root_bounds: [['-1/4', '1/4'], ['-1/4', '1/4'], ['-1/2', '3/2']],
  nodes: [
    { id: 0, parent: null, case: null, kind: 'branch', unit: 0, children: [1, 4] },
    { id: 1, parent: 0, case: 0, kind: 'branch', unit: 1, children: [2, 3] },
    { id: 2, parent: 1, case: 0, kind: 'covered' },
    { id: 3, parent: 1, case: 1, kind: 'infeasible', motzkin: { mult: [[0, '1'], [1, '1']] } },
    { id: 4, parent: 0, case: 1, kind: 'branch', unit: 1, children: [5, 6] },
    { id: 5, parent: 4, case: 0, kind: 'infeasible', motzkin: { mult: [[0, '1'], [1, '1']] } },
    { id: 6, parent: 4, case: 1, kind: 'covered' },
  ],
  stats: {},
});
is('12(a) accepted', run(expA, qA(), certA()).result, 'ACCEPT');
{ const c = certA(); c.nodes[3].motzkin.mult = [[1, '1']]; is('12(a) one multiplier only', run(expA, qA(), c).result, 'REJECT'); }
{ const c = certA(); c.nodes[3].motzkin.mult = [[0, '1']]; is('12(a) non-strict row only', run(expA, qA(), c).result, 'REJECT'); }
{ const c = certA(); c.nodes[0].unit = 2; is('12(a) split a non-frontier unit', run(expA, qA(), c).result, 'REJECT'); }
{ const c = certA(); c.nodes[2].kind = 'covered'; c.nodes[3] = { id: 3, parent: 1, case: 1, kind: 'covered' }; is('12(a) infeasible leaf claimed covered', run(expA, qA(), c).result, 'REJECT'); }
{ const q = qA(); q.label = 0; is('12(a) label 0', run(expA, q, certA()).result, 'REJECT'); }

// 12(b): K6 at eps 1/4 with the worked multipliers.
const expB = {
  format: 'gate-network/1', n: 1, output: { kind: 'logit', unit: 2 },
  units: [
    { act: 'RELU', a: [[0, '1']], v: [], c: '-1/2' },
    { act: 'RELU', a: [[0, '-1']], v: [], c: '1/2' },
    { act: 'LINEAR', a: [], v: [[0, '1'], [1, '-1']], c: '0' },
  ],
};
const qB = () => ({ format: 'rv-query/1', id: 'hand-12b', network_sha256: '', x: ['1'], eps: '1/4', clip: false, label: 1 });
const certB = (mult) => ({
  format: 'rv-cert/1', verifier: 'RV-A', network_sha256: '', query: null, verdict: 'CERTIFIED', refusal: null, witness: null,
  root_bounds: [['1/4', '3/4'], ['-3/4', '-1/4'], ['1/4', '3/4']],
  nodes: [{ id: 0, parent: null, case: null, kind: 'covered', duals: [{ objective: 0, mult }] }],
  stats: {},
});
const worked = [[0, '-1'], [2, '-1'], [5, '1'], [6, '-1'], [7, '-1']];
is('12(b) accepted', run(expB, qB(), certB(worked)).result, 'ACCEPT');
is('12(b) lambda_0 halved', run(expB, qB(), certB([[0, '-1/2'], [2, '-1'], [5, '1'], [6, '-1'], [7, '-1']])).result, 'REJECT');
is('12(b) inequality row with negative multiplier', run(expB, qB(), certB([[0, '-1'], [1, '-1'], [2, '-1'], [5, '1'], [6, '-1'], [7, '-1']])).result, 'REJECT');
// eps 1/2: the tie y = 1/2 is a REFUTED witness (logit exactly 0 is wrong); y = 3/4 is not.
const refB = (w) => { const q = qB(); q.eps = '1/2'; return run(expB, q, { format: 'rv-cert/1', verifier: 'RV-A', network_sha256: '', query: null, verdict: 'REFUTED', refusal: null, witness: w, root_bounds: null, nodes: null, stats: {} }); };
is('K6 tie witness y = 1/2', refB(['1/2']).result, 'ACCEPT');
is('K6 non-witness y = 3/4', refB(['3/4']).result, 'REJECT');
is('K6 witness outside, y = 1/2 - 2^-40', refB([Q.str(Q.sub(Q.HALF, Q.mk(1n, 1n << 40n)))]).result, 'REJECT');

// A REFUSED certificate makes no claim: NO-CLAIM (section 11); its envelope is still checked.
const refused = (kind) => ({ format: 'rv-cert/1', verifier: 'RV-A', network_sha256: '', query: null, verdict: 'REFUSED', refusal: { kind, reason: 'node cap' }, witness: null, root_bounds: null, nodes: null, stats: {} });
is('REFUSED (resources)', run(expB, qB(), refused('resources')).result, 'NO-CLAIM');
is('REFUSED with an unknown kind', run(expB, qB(), refused('tired')).result, 'REJECT');
{ const c = refused('resources'); c.verifier = 'WV-A'; is('REFUSED naming the wrong verifier', run(expB, qB(), c).result, 'REJECT'); }

process.stdout.write(`handtest: ${n} checks, ${fails.length} failure(s)\n${fails.join('\n')}${fails.length ? '\n' : ''}`);
process.exitCode = fails.length ? 1 : 0;
