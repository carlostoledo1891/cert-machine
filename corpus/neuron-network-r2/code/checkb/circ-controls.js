#!/usr/bin/env node
'use strict';
// Checker B, circuits extension: controls on HAND-BUILT inputs only (no trained circuit exists,
// none is trained or queried here).
//   node circ-controls.js [OUTDIR]       (default out-circ) ; exit 0 iff every control is as required
// - check 3 (PREREG-CIRC): E1, E1', the planted AND pair, the E4 chain permuted at L = 4, the planted
//   3-gate parity, each as an export built from PREREG-CIRC's words, with certificates made by the
//   maker below and checked by checker B; each must classify as PREREG-CIRC says;
// - B's own matcher controls (negations, refuted candidates, tampering, wrong networks, refusals);
// - circuit_b controls (ladder, nesting, tampering, refusals, wrong statements, check 2);
// - check 6: the rule edges R = 50/49 and 10/11, one REFUSED moving each, on synthetic standings and
//   end to end through circuit_b on hand-built certificates; the Clopper-Pearson computation against
//   closed forms, symmetry and a float bisection.
// The MAKER writes certificates the way a verifier would (a covered root when B's interval rule
// decides the output at the root, else a witness from a small grid of the ball, else a REFUSED). It
// has its own interval pass and its own forward; it decides nothing: checker B (frozen) checks every
// certificate it writes. Its certificates stand in for A's until A's are supplied.
const fs = require('fs');
const path = require('path');
const Q = require('./rat');
const { sha256 } = require('./check');
const { runFile: matchFile } = require('./match_b');
const { circuitStandings, standingAt, runFile: standFile } = require('./circuit_b');
const { decide, clopperPearson } = require('./count_b');
const C = require('./circ_b');

const OUT = path.resolve(__dirname, process.argv[2] || 'out-circ');
const INP = path.join(OUT, 'inputs');
fs.mkdirSync(INP, { recursive: true });

// ---------------- the maker (control generator; not a decider) ----------------
const P = (s) => Q.parse(s, 'maker');
function mkExport(n, units) { return { format: 'gate-network/1', n, units, output: { kind: 'circuit' } }; }
function makerG(t) { return Q.sign(t) > 0 && Q.le(t, Q.ONE) ? 1 : 0; }
function makerForward(units, y) {
  const h = [];
  for (const u of units) {
    let t = P(u.c);
    for (const [i, w] of u.a) t = Q.add(t, Q.mul(P(w), y[i]));
    for (const [j, w] of u.v) t = Q.add(t, Q.mul(P(w), Q.int(h[j])));
    h.push(makerG(t));
  }
  return h;
}
function makerRoot(units, lo, hi) {
  const vl = [], vu = [], bounds = [];
  for (const u of units) {
    let L = P(u.c), U = P(u.c);
    const addR = (w, a, b) => { const p = Q.mul(w, a), q = Q.mul(w, b); L = Q.add(L, Q.min(p, q)); U = Q.add(U, Q.max(p, q)); };
    for (const [i, w] of u.a) addR(P(w), lo[i], hi[i]);
    for (const [j, w] of u.v) addR(P(w), Q.int(vl[j]), Q.int(vu[j]));
    const vals = [];
    if (Q.sign(L) <= 0) vals.push(0);
    if (Q.le(L, Q.ONE) && Q.sign(U) > 0) vals.push(1);
    if (Q.gt(U, Q.ONE)) vals.push(0);
    vl.push(Math.min(...vals)); vu.push(Math.max(...vals));
    bounds.push([Q.str(L), Q.str(U)]);
  }
  return { vl, vu, bounds };
}
function makerCert(exp, query) {
  const units = exp.units, n = exp.n, r = P(query.eps);
  const x = query.x.map(P);
  const lo = x.map((v) => Q.sub(v, r)), hi = x.map((v) => Q.add(v, r));
  const env = { format: 'rv-cert/1', verifier: 'WV-A', network_sha256: query.network_sha256, query: JSON.parse(JSON.stringify(query)), refusal: null, witness: null, root_bounds: null, nodes: null, stats: { maker: 'circ-controls.js' } };
  const root = makerRoot(units, lo, hi);
  const o = units.length - 1;
  if (root.vl[o] === query.label && root.vu[o] === query.label) {
    return Object.assign(env, { verdict: 'CERTIFIED', root_bounds: root.bounds, nodes: [{ id: 0, parent: null, case: null, kind: 'covered' }] });
  }
  const half = Q.mul(r, Q.HALF);
  const opts = x.map((v) => [Q.sub(v, r), Q.sub(v, half), v, Q.add(v, half), Q.add(v, r)]);
  const idx = new Array(n).fill(0);
  for (;;) {
    const y = idx.map((t, i) => opts[i][t]);
    if (makerForward(units, y)[o] !== query.label) return Object.assign(env, { verdict: 'REFUTED', witness: y.map(Q.str) });
    let i = 0;
    while (i < n && ++idx[i] === 5) { idx[i] = 0; i++; }
    if (i === n) break;
  }
  return Object.assign(env, { verdict: 'REFUSED', refusal: { kind: 'resources', reason: 'maker: neither a covered root nor a grid witness' } });
}
function ballSet(exp, text, rs, labelOf, idp) {
  const h = sha256(text);
  return C.vertices(exp.n).map((b) => {
    const query = { format: 'rv-query/1', id: `${idp}-r${rs}-v${b.join('')}`, network_sha256: h, x: b.map(String), eps: rs, clip: false, label: labelOf(b) };
    return { query, cert: makerCert(exp, query) };
  });
}
// A circuit input in B's format: robustness certificates up the ladder (stopping after the first
// radius with a REFUTED ball, as A's ladder does), always at 1/2, and gate certificates at r.
function buildInput(o) {
  const exp = mkExport(o.n, o.units);
  const text = JSON.stringify(exp);
  const balls = [];
  const radii = o.radii || C.LADDER_S;
  for (const rs of radii) {
    const set = ballSet(exp, text, rs, C.target, o.id);
    balls.push(...set);
    if (set.some((it) => it.cert.verdict === 'REFUTED') && !o.noStop) break;
  }
  if (o.half !== false) balls.push(...ballSet(exp, text, C.HALF_S, C.target, o.id));
  const gates = (o.gates || []).map((k) => {
    const gexp = mkExport(o.n, o.units.slice(0, k));
    const gtext = JSON.stringify(gexp);
    const labelOf = (b) => makerForward(gexp.units, b.map((v) => Q.int(v)))[k - 1];
    return { gate: k, export_text: gtext, balls: ballSet(gexp, gtext, o.r, labelOf, `${o.id}-g${k}`) };
  });
  const inp = { format: 'circ-b/1', id: o.id, arm: o.arm, r: o.r, export_text: text, balls, gates };
  if (o.claimed) inp.claimed = { class: o.claimed };
  return inp;
}
function save(inp) { const p = path.join(INP, inp.id + '.json'); fs.writeFileSync(p, JSON.stringify(inp) + '\n'); return p; }
const clone = (x) => JSON.parse(JSON.stringify(x));

// ---------------- the circuits, from PREREG-CIRC's and PREREG-5's words ----------------
const U = (a, v, c) => ({ act: 'G', a, v, c });
// E1: h = q(y1) = G(y1 - 1/2); out = G(h + y2 - 1/2).
const E1 = [U([[0, '1']], [], '-1/2'), U([[1, '1']], [[0, '1']], '-1/2')];
// E1' = G(-y2 + 1/2), then G(-h + y1 + 1/2).
const E1P = [U([[1, '-1']], [], '1/2'), U([[0, '1']], [[0, '-1']], '1/2')];
// The planted pair G(y1 + y2 - 3/2), then G(y1 + y2 - 1/2 + 0*h): a zero weight is not listed (CERT-FORMAT 3).
const ANDP = [U([[0, '1'], [1, '1']], [], '-3/2'), U([[0, '1'], [1, '1']], [], '-1/2')];
// The E4 chain under pi (1-based): h1 = q(y_pi1), h_k = G(h_{k-1} + y_pik - 1/2).
function chain(pi) { return pi.map((p, k) => (k === 0 ? U([[p - 1, '1']], [], '-1/2') : U([[p - 1, '1']], [[k - 1, '1']], '-1/2'))); }
// The planted 3-gate parity G(y1 + y2 - 1/2), G(h1 + y3 - 1/2), G(h2 - 1/2).
const PAR3 = [U([[0, '1'], [1, '1']], [], '-1/2'), U([[2, '1']], [[0, '1']], '-1/2'), U([], [[1, '1']], '-1/2')];
// B's own: a chain with negated middle gate: h1 = q(y1), h2 = G(h1 - y2 + 1/2) = not(b1 xor b2), h3 = G(h2 - y3 + 1/2).
const CHAINNEG = [U([[0, '1']], [], '-1/2'), U([[1, '-1']], [[0, '1']], '1/2'), U([[2, '-1']], [[1, '1']], '1/2')];
// B's own: gate 1 restores y1 at the vertices only: G(4y1 - 3); out G(y1 + y2 - 1/2 + h/16).
const RESTV = [U([[0, '4']], [], '-3'), U([[0, '1'], [1, '1']], [[0, '1/16']], '-1/2')];
// B's own: gate 1 constant 0 on every ball: G(y1 + 3); out G(y1 + y2 - 1/2 + h).
const CONST1 = [U([[0, '1']], [], '3'), U([[0, '1'], [1, '1']], [[0, '1']], '-1/2')];
// Check 4's form on a hand circuit: E1 with gate 1's bias moved from -1/2 to -7/8.
const E1MOVED = [U([[0, '1']], [], '-7/8'), U([[1, '1']], [[0, '1']], '-1/2')];

// ---------------- running ----------------
const results = [];
function expect(name, got, want, info) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  results.push({ name, ok, got, want, info: info || null });
}
function match(inp) { return matchFile(save(inp)); }
function stand(inp) { return standFile(save(inp)); }
const sts = (rec) => rec.standings.map((s) => s.standing + (s.kind ? ` (${s.kind})` : ''));
const mres = [];
function mExpect(name, inp, wantClass, wantResult, extra) {
  const m = match(inp);
  mres.push(m);
  expect(name, [m.class, m.result], [wantClass, wantResult], { reasons: m.reasons, detail: m.detail, vertex_functions: m.vertex_functions, standing_at_r: m.standing_at_r, agree: m.agree });
  if (extra) extra(m);
  return m;
}

// ---- check 3 ----
const c3 = {
  E1: buildInput({ id: 'C3-E1', arm: 'XOR-2', r: '3/8', n: 2, units: E1, gates: [1] }),
  E1P: buildInput({ id: 'C3-E1prime', arm: 'XOR-2', r: '3/8', n: 2, units: E1P, gates: [1] }),
  AND: buildInput({ id: 'C3-ANDpair', arm: 'XOR-2', r: '1/8', n: 2, units: ANDP, gates: [1] }),
  E4P: buildInput({ id: 'C3-E4perm-L4', arm: 'PAR-4', r: '3/8', n: 4, units: chain([3, 1, 4, 2]), gates: [1, 2, 3] }),
  PAR3: buildInput({ id: 'C3-PAR3planted', arm: 'PAR-3', r: '1/8', n: 3, units: PAR3, gates: [] }),
};
mExpect('check3 E1 is MATCH (i = 1, +)', c3.E1, 'MATCH E1', 'OK', (m) => expect('check3 E1 candidate', m.detail, { i: 1, sign: '+' }));
mExpect('check3 E1prime is MATCH (i = 2, -)', c3.E1P, 'MATCH E1', 'OK', (m) => expect('check3 E1prime candidate', m.detail, { i: 2, sign: '-' }));
mExpect('check3 AND pair at 1/8 is NOT MATCH (B: one-gate)', c3.AND, 'one-gate', 'OK', (m) => expect('check3 AND pair gate 1 is AND at the vertices', m.vertex_functions[0].table, '0001'));
mExpect('check3 E4 chain permuted (3,1,4,2) at L = 4 is MATCH', c3.E4P, 'MATCH chain', 'OK', (m) => expect('check3 E4 permuted pi', m.detail, { pi: [3, 1, 4, 2], signs: ['+', '+', '+', '+'] }));
mExpect('check3 planted 3-gate parity at 1/8 is NOT MATCH (robust, other structure)', c3.PAR3, 'robust, other structure', 'OK', (m) => expect('check3 planted parity gate 1 form', m.vertex_functions[0].form, 'parity{1,2}'));
// The robustness claims of check 3 at their radii.
expect('check3 E1 CERTIFIED on the whole ladder, REFUTED at 1/2', sts(stand(c3.E1)), ['CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'REFUTED']);
expect('check3 E1prime CERTIFIED on the whole ladder, REFUTED at 1/2', sts(stand(c3.E1P)), ['CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'REFUTED']);
expect('check3 E4 permuted CERTIFIED on the whole ladder, REFUTED at 1/2', sts(stand(c3.E4P)), ['CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'CERTIFIED', 'REFUTED']);
expect('check3 AND pair: CERTIFIED at 1/8, REFUTED from 1/4 (nested above)', sts(stand(c3.AND)), ['CERTIFIED', 'REFUTED', 'REFUTED', 'REFUTED', 'REFUTED', 'REFUTED']);
expect('check3 planted parity: CERTIFIED at 1/8, REFUTED from 1/4', sts(stand(c3.PAR3)), ['CERTIFIED', 'REFUTED', 'REFUTED', 'REFUTED', 'REFUTED', 'REFUTED']);
for (const k of Object.keys(c3)) expect(`check3 ${c3[k].id}: check 2 PASS and B's own midpoint accepted`, (() => { const s = stand(c3[k]); return [s.check2, s.midpoint.b_accepts]; })(), ['PASS', true]);

// ---- B's own matcher controls ----
mExpect('own: E4 chain unpermuted as CHAIN-4 is MATCH (identity)', buildInput({ id: 'X-E4-CHAIN4', arm: 'CHAIN-4', r: '3/8', n: 4, units: chain([1, 2, 3, 4]), gates: [1, 2, 3] }), 'MATCH chain', 'OK', (m) => expect('own: CHAIN-4 pi', m.detail.pi, [1, 2, 3, 4]));
mExpect('own: chain with a negated middle gate (CHAIN-3) is MATCH, signs + - +', buildInput({ id: 'X-CHAIN3-neg', arm: 'CHAIN-3', r: '3/8', n: 3, units: CHAINNEG, gates: [1, 2] }), 'MATCH chain', 'OK', (m) => expect('own: CHAIN-3 negated signs', m.detail, { pi: [1, 2, 3], signs: ['+', '-', '+'] }));
mExpect('own: chain with gate 2 certificates missing is NOT DECIDED', buildInput({ id: 'X-E4-CHAIN4-miss', arm: 'CHAIN-4', r: '3/8', n: 4, units: chain([1, 2, 3, 4]), gates: [1, 3] }), 'NOT DECIDED', 'NOT DECIDED');
mExpect('own: gate 1 restores y1 at the vertices only: robust, other structure (A\'s witness accepted)', buildInput({ id: 'X-restore-vertex-only', arm: 'XOR-2', r: '1/8', n: 2, units: RESTV, gates: [1] }), 'robust, other structure', 'OK');
mExpect('own: gate 1 constant on every ball: one-gate', buildInput({ id: 'X-const-gate1', arm: 'XOR-2', r: '1/8', n: 2, units: CONST1, gates: [1] }), 'one-gate', 'OK');
mExpect('own: gate 1 constant, no gate-1 certificates: NOT DECIDED', buildInput({ id: 'X-const-gate1-nocerts', arm: 'XOR-2', r: '1/8', n: 2, units: CONST1, gates: [] }), 'NOT DECIDED', 'NOT DECIDED');
mExpect('own: E1 without gate-1 certificates: NOT DECIDED', buildInput({ id: 'X-E1-gate-missing', arm: 'XOR-2', r: '3/8', n: 2, units: E1, gates: [] }), 'NOT DECIDED', 'NOT DECIDED');
{
  const inp = clone(c3.E1); inp.id = 'X-E1-anet-full';
  inp.gates[0].export_text = inp.export_text; // A's "gate 1" network is the whole circuit
  for (const it of inp.gates[0].balls) { it.query.network_sha256 = sha256(inp.export_text); it.cert = makerCert(JSON.parse(inp.export_text), it.query); }
  mExpect('own: A\'s gate-1 network is the whole circuit: REJECT', inp, 'NOT DECIDED', 'REJECT');
}
{
  const inp = clone(c3.E1); inp.id = 'X-E1-anet-bias';
  const g = JSON.parse(inp.gates[0].export_text); g.units[0].c = '-1/4'; const t = JSON.stringify(g);
  inp.gates[0].export_text = t;
  for (const it of inp.gates[0].balls) { it.query.network_sha256 = sha256(t); it.cert = makerCert(g, it.query); }
  mExpect('own: A\'s gate-1 network has another bias: REJECT', inp, 'NOT DECIDED', 'REJECT');
}
{
  const inp = clone(c3.E1); inp.id = 'X-E1-gate-tampered';
  inp.gates[0].balls[3].cert.root_bounds[0][1] = Q.str(Q.add(P(inp.gates[0].balls[3].cert.root_bounds[0][1]), Q.mk(1n, 1n << 30n)));
  mExpect('own: a gate-1 certificate with a root bound moved by 2^-30: REJECT', inp, 'NOT DECIDED', 'REJECT');
}
{
  const inp = clone(c3.E1); inp.id = 'X-E1-gate-refused';
  const it = inp.gates[0].balls[2];
  Object.assign(it.cert, { verdict: 'REFUSED', refusal: { kind: 'resources', reason: 'hand: cap' }, root_bounds: null, nodes: null });
  mExpect('own: a gate-1 certificate REFUSED (resources): NOT DECIDED', inp, 'NOT DECIDED', 'NOT DECIDED');
}
{
  const inp = clone(c3.E1); inp.id = 'X-E1-gate-label';
  const it = inp.gates[0].balls[2]; // vertex (1,0): gate 1 = 1; A asks label 0 and refutes it at the vertex
  it.query.label = 0;
  Object.assign(it.cert, { query: clone(it.query), verdict: 'REFUTED', witness: it.query.x.slice(), root_bounds: null, nodes: null });
  mExpect('own: a gate-1 query whose label is not the gate\'s vertex value (true witness): REJECT', inp, 'NOT DECIDED', 'REJECT');
}
{
  const inp = clone(c3.E1); inp.id = 'X-E1-claim-differs'; inp.claimed = { class: 'robust, other structure' };
  mExpect('own: A claims another class: B keeps its own, agree = false', inp, 'MATCH E1', 'OK', (m) => expect('own: disagreement reported', m.agree, false));
}
{
  const inp = clone(c3.E1); inp.id = 'X-E1-claim-same'; inp.claimed = { class: 'MATCH E1' };
  mExpect('own: A claims the same class: agree = true', inp, 'MATCH E1', 'OK', (m) => expect('own: agreement reported', m.agree, true));
}
mExpect('own: a CHAIN-3 export outside its mask (gate 1 reads y2): REJECT', buildInput({ id: 'X-CHAIN3-mask', arm: 'CHAIN-3', r: '3/8', n: 3, units: [U([[1, '1']], [], '-1/2'), U([[1, '1']], [[0, '1']], '-1/2'), U([[2, '1']], [[1, '1']], '-1/2')], gates: [1, 2] }), 'NOT DECIDED', 'REJECT');
{
  const inp = clone(c3.E1); inp.id = 'X-E1-robust-refused';
  const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '10');
  Object.assign(it.cert, { verdict: 'REFUSED', refusal: { kind: 'resources', reason: 'hand: cap' }, root_bounds: null, nodes: null });
  mExpect('own: E1 REFUSED (resources) on one ball at 3/8: no class (NOT DECIDED)', inp, 'NOT DECIDED', 'NOT DECIDED');
}
mExpect('own: the AND pair at 3/8 (REFUTED there): NOT DECIDED, no class', Object.assign(clone(c3.AND), { id: 'X-AND-at-3-8', r: '3/8' }), 'NOT DECIDED', 'NOT DECIDED');

// ---- circuit_b controls ----
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-tampered';
  const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '01');
  it.cert.root_bounds[1][0] = Q.str(Q.sub(P(it.cert.root_bounds[1][0]), Q.mk(1n, 1n << 30n)));
  const s = stand(inp);
  expect('circuit_b: a tampered certificate at 3/8 makes 3/8 REFUSED (control)', standingAt(s, '3/8').standing + ' ' + standingAt(s, '3/8').kind, 'REFUSED control');
  expect('circuit_b: the other radii keep CERTIFIED', [standingAt(s, '1/4').standing, standingAt(s, '7/16').standing], ['CERTIFIED', 'CERTIFIED']);
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-refused';
  const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '11');
  Object.assign(it.cert, { verdict: 'REFUSED', refusal: { kind: 'resources', reason: 'hand: cap' }, root_bounds: null, nodes: null });
  expect('circuit_b: a REFUSED (resources) ball, none refuted: REFUSED (resources)', sts(stand(inp))[2], 'REFUSED (resources)');
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-wrong-label';
  const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '10');
  it.query.label = 0; // the target at (1,0) is 1; a true refutation of the wrong statement
  Object.assign(it.cert, { query: clone(it.query), verdict: 'REFUTED', witness: it.query.x.slice(), root_bounds: null, nodes: null });
  expect('circuit_b: a query with the wrong label (its witness is true): REFUSED (control), not REFUTED', sts(stand(inp))[2], 'REFUSED (control)');
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-missing';
  inp.balls = inp.balls.filter((x) => !(x.query.eps === '3/8' && x.query.x.join('') === '00'));
  expect('circuit_b: a missing ball: REFUSED (control)', sts(stand(inp))[2], 'REFUSED (control)');
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-offvertex';
  const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '00');
  it.query.x = ['1/2', '0']; it.cert = makerCert(JSON.parse(inp.export_text), it.query);
  expect('circuit_b: a query centred off a vertex: REFUSED (control)', sts(stand(inp))[2], 'REFUSED (control)');
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-clipped';
  const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '00');
  it.query.clip = true; it.cert.query = clone(it.query);
  expect('circuit_b: a clipped ball: REFUSED (control)', sts(stand(inp))[2], 'REFUSED (control)');
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-half-refused';
  for (const it of inp.balls.filter((x) => x.query.eps === '1/2')) Object.assign(it.cert, { verdict: 'REFUSED', refusal: { kind: 'resources', reason: 'hand: cap' }, witness: null, root_bounds: null, nodes: null });
  const s = stand(inp);
  expect('circuit_b: every 1/2 ball REFUSED: check 2 NOT SHOWN', s.check2, 'NOT SHOWN');
}
{
  const inp = clone(c3.E1); inp.id = 'Y-E1-half-certified';
  // A planted CERTIFIED at 1/2: a covered root claimed on the ball of (1,0), where the circuit is wrong.
  const it = inp.balls.find((x) => x.query.eps === '1/2' && x.query.x.join('') === '10');
  const lo = [P('1/2'), P('-1/2')], hi = [P('3/2'), P('1/2')];
  Object.assign(it.cert, { verdict: 'CERTIFIED', witness: null, root_bounds: makerRoot(E1, lo, hi).bounds, nodes: [{ id: 0, parent: null, case: null, kind: 'covered' }] });
  const s = stand(inp);
  expect('circuit_b: a planted CERTIFIED at 1/2 is rejected: 1/2 REFUSED (control), check 2 NOT SHOWN', [sts(s)[5], s.check2], ['REFUSED (control)', 'NOT SHOWN']);
}
{
  const inp = clone(c3.AND); inp.id = 'Y-AND-no-half';
  inp.balls = inp.balls.filter((x) => x.query.eps !== '1/2');
  const s = stand(inp);
  expect('circuit_b: AND pair without 1/2 certificates: 1/2 REFUTED by nesting, check 2 PASS', [sts(s)[5], s.standings[5].by, s.check2], ['REFUTED', 'nesting', 'PASS']);
}
{
  const s = stand(buildInput({ id: 'Y-check4-moved-bias', arm: 'XOR-2', r: '3/8', n: 2, units: E1MOVED, gates: [] }));
  const at = standingAt(s, '3/8');
  expect('circuit_b (check 4 form): E1 with gate 1 bias moved to -7/8 is REFUTED at 3/8 with a witness B accepts', at.standing, 'REFUTED', { by: at.by, witness: at.witness, vertex: at.vertex, reason: at.reason });
  const s2 = stand(buildInput({ id: 'Y-check4-moved-bias-direct', arm: 'XOR-2', r: '3/8', n: 2, units: E1MOVED, gates: [], radii: ['3/8'], noStop: true }));
  const at2 = standingAt(s2, '3/8');
  expect('circuit_b (check 4 form): the same, queried at 3/8 directly: REFUTED by a certificate B accepts', [at2.standing, at2.by], ['REFUTED', 'certificates'], { witness: at2.witness, vertex: at2.vertex });
}
// Amendment 1 controls: a gate bundle cut at its first refuted ball, as A writes them.
// NEGV: gate 1 = G(-4 y1 + 1) is 1 - b1 at the vertices (a negated restoration) but 0 at y = (-1/8, 0)
// in the ball of (0,0); the output G(y1 + y2 - 1/2 + h/16) is robust at 1/8.
const NEGV = [U([[0, '-4']], [], '1'), U([[0, '1'], [1, '1']], [[0, '1/16']], '-1/2')];
{
  const inp = buildInput({ id: 'AM1-first-ball-refuted', arm: 'XOR-2', r: '1/8', n: 2, units: NEGV, gates: [1] });
  inp.gates[0].balls = inp.gates[0].balls.filter((x) => x.query.x.join('') === '00');
  expect('amendment 1: the maker refuted the first gate-1 ball', inp.gates[0].balls.map((x) => x.cert.verdict), ['REFUTED']);
  mExpect('amendment 1: gate bundle with its first ball refuted and the rest absent: not that function (robust, other structure)', inp, 'robust, other structure', 'OK', (m) => expect('amendment 1: gate 1 status NOT CONST', m.gate_status, { 1: 'NOT CONST' }));
  const bad = clone(inp); bad.id = 'AM1-first-ball-refuted-tampered';
  bad.gates[0].balls[0].cert.witness[0] = Q.str(Q.sub(P(bad.gates[0].balls[0].cert.witness[0]), Q.mk(1n, 1n << 30n)));
  mExpect('amendment 1: the same bundle with its witness moved outside the ball by 2^-30: REJECT', bad, 'NOT DECIDED', 'REJECT');
}
{
  const inp = buildInput({ id: 'AM1-item6-shape', arm: 'XOR-2', r: '1/8', n: 2, units: RESTV, gates: [1] });
  inp.gates[0].balls = inp.gates[0].balls.filter((x) => x.query.x.join('') !== '11'); // 00, 01 CERTIFIED; 10 REFUTED; 11 absent
  mExpect('amendment 1: A\'s item-6 shape (3 balls, the last refuted, one absent): robust, other structure', inp, 'robust, other structure', 'OK');
}
{
  const inp = clone(c3.E1); inp.id = 'AM1-missing-no-witness';
  inp.gates[0].balls = inp.gates[0].balls.filter((x) => x.query.x.join('') !== '11'); // 3 CERTIFIED, one absent, no witness
  mExpect('amendment 1: missing balls with no accepted witness still give MISSING, NOT DECIDED', inp, 'NOT DECIDED', 'NOT DECIDED', (m) => expect('amendment 1: gate 1 status MISSING', m.gate_status, { 1: 'MISSING' }));
}
mExpect('own: E1 in the r = 1/8 cell is MATCH E1, not one-gate (MATCH is tested first)', buildInput({ id: 'X-E1-at-1-8', arm: 'XOR-2', r: '1/8', n: 2, units: E1, gates: [1] }), 'MATCH E1', 'OK');
{
  const s1 = circuitStandings(C.readInput({ format: 'circ-b/1', id: 'Y-fit-error', arm: 'XOR-2', r: '3/8', fit: 'error' }, INP));
  expect('circuit_b: a fit error is REFUSED (resources) at every radius', [...new Set(sts(s1))], ['REFUSED (resources)']);
  const s2 = circuitStandings(C.readInput({ format: 'circ-b/1', id: 'Y-fit-nonfinite', arm: 'XOR-2', r: '3/8', fit: 'nonfinite' }, INP));
  expect('circuit_b: a non-finite fit is NO CIRCUIT', [...new Set(sts(s2))], ['NO CIRCUIT']);
}

// ---- check 6: rule edges, synthetic standings ----
function synth(nC, nRef, nRR, nCtl, opts) {
  const recs = [];
  const mk = (st, kind) => ({ id: `s${recs.length}`, standings: [{ r: '3/8', standing: st, kind }], check2: 'PASS' });
  for (let i = 0; i < nC; i++) recs.push(mk('CERTIFIED'));
  for (let i = 0; i < nRef; i++) recs.push(mk('REFUTED'));
  for (let i = 0; i < nRR; i++) recs.push(mk('REFUSED', 'resources'));
  for (let i = 0; i < nCtl; i++) recs.push(mk('REFUSED', 'control'));
  if (opts && opts.check2Fail) recs[recs.length - 1].check2 = 'FAIL';
  return recs;
}
const v = (d) => [d.Splus.verdict, d.Sminus.verdict, d.reading];
expect('check6 R = 50: S+ holds', v(decide(synth(50, 50, 0, 0))), ['CERTIFIED', 'REFUTED', 'S+']);
expect('check6 R = 49: S+ does not', v(decide(synth(49, 51, 0, 0))), ['REFUTED', 'REFUTED', 'neither']);
expect('check6 R = 10: S- holds', v(decide(synth(10, 90, 0, 0))), ['REFUTED', 'CERTIFIED', 'S-']);
expect('check6 R = 11: S- does not', v(decide(synth(11, 89, 0, 0))), ['REFUTED', 'REFUTED', 'neither']);
expect('check6 R = 50 with one robust seed REFUSED (resources): S+ moves to not holding', v(decide(synth(49, 50, 1, 0))), ['REFUTED', 'REFUTED', 'neither']);
expect('check6 R = 10 with one non-robust seed REFUSED (resources): S- moves to not holding', v(decide(synth(10, 89, 1, 0))), ['REFUTED', 'REFUTED', 'neither']);
expect('check6 a REFUSED (resources) does not move S+ when R = 50 stays', v(decide(synth(50, 49, 1, 0))), ['CERTIFIED', 'REFUTED', 'S+']);
expect('check6 a REFUSED (resources) does not move S- when R + refused = 10', v(decide(synth(9, 90, 1, 0))), ['REFUTED', 'CERTIFIED', 'S-']);
expect('check6 one REFUSED (control) seed: S+ and S- REFUSED (control)', v(decide(synth(60, 39, 0, 1))), ['REFUSED', 'REFUSED', 'REFUSED (control)']);
expect('check6 one circuit CERTIFIED at 1/2 (check 2 FAIL): REFUSED (control)', v(decide(synth(60, 40, 0, 0, { check2Fail: true }))), ['REFUSED', 'REFUSED', 'REFUSED (control)']);
expect('check6 99 seeds: REFUSED (data)', v(decide(synth(60, 39, 0, 0))), ['REFUSED', 'REFUSED', 'REFUSED (data)']);
{ const r = synth(60, 40, 0, 0); r[1].id = r[0].id; expect('check6 a repeated seed id: REFUSED (data)', v(decide(r)), ['REFUSED', 'REFUSED', 'REFUSED (data)']); }
{ const d = decide(synth(49, 50, 1, 0)); expect('check6 S+ REFUTED there is marked as depending on the refusal', d.Splus.depends_on_refusals, true); }

// ---- check 6 end to end: real (hand-built) certificates through circuit_b, then count_b ----
{
  const e1 = stand(c3.E1), andAt38 = stand(Object.assign(clone(c3.AND), { id: 'C3-ANDpair-cell' }));
  const rr = (() => { const inp = clone(c3.E1); inp.id = 'E2E-refused'; const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '11'); Object.assign(it.cert, { verdict: 'REFUSED', refusal: { kind: 'resources', reason: 'hand: cap' }, root_bounds: null, nodes: null }); return stand(inp); })();
  const seeds = (nC, nRR, nRef) => {
    const out = [];
    for (let i = 0; i < nC; i++) out.push(Object.assign(clone(e1), { id: `e2e-${out.length}` }));
    for (let i = 0; i < nRR; i++) out.push(Object.assign(clone(rr), { id: `e2e-${out.length}` }));
    for (let i = 0; i < nRef; i++) out.push(Object.assign(clone(andAt38), { id: `e2e-${out.length}` }));
    return out;
  };
  const cases = [['R50', 50, 0, 50, ['CERTIFIED', 'REFUTED', 'S+']], ['R49', 49, 0, 51, ['REFUTED', 'REFUTED', 'neither']], ['R50-1refused', 49, 1, 50, ['REFUTED', 'REFUTED', 'neither']],
    ['R10', 10, 0, 90, ['REFUTED', 'CERTIFIED', 'S-']], ['R11', 11, 0, 89, ['REFUTED', 'REFUTED', 'neither']], ['R10-1refused', 10, 1, 89, ['REFUTED', 'REFUTED', 'neither']]];
  for (const [nm, a, b, c, want] of cases) {
    const recs = seeds(a, b, c);
    fs.writeFileSync(path.join(OUT, `e2e-${nm}.standings.jsonl`), recs.map((x) => JSON.stringify(x)).join('\n') + '\n');
    expect(`check6 end to end ${nm} (circuit_b on hand certificates, then count_b)`, v(decide(recs)), want);
  }
  // One seed whose 3/8 certificate B rejects (a root bound moved by 2^-30): both statements REFUSED (control).
  const tam = (() => { const inp = clone(c3.E1); inp.id = 'E2E-tampered'; const it = inp.balls.find((x) => x.query.eps === '3/8' && x.query.x.join('') === '01'); it.cert.root_bounds[1][0] = Q.str(Q.sub(P(it.cert.root_bounds[1][0]), Q.mk(1n, 1n << 30n))); return stand(inp); })();
  const recs = seeds(59, 0, 40); recs.push(Object.assign(clone(tam), { id: 'e2e-99' }));
  fs.writeFileSync(path.join(OUT, 'e2e-R59-1control.standings.jsonl'), recs.map((x) => JSON.stringify(x)).join('\n') + '\n');
  expect('check6 end to end: one seed with a certificate B rejects: REFUSED (control)', v(decide(recs)), ['REFUSED', 'REFUSED', 'REFUSED (control)']);
}

// ---- Clopper-Pearson ----
function floatRoot(f, lo, hi) { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (f(m)) lo = m; else hi = m; } return (lo + hi) / 2; }
function logC(N, k) { let s = 0; for (let i = 1; i <= k; i++) s += Math.log(N - k + i) - Math.log(i); return s; }
function cdfGE(R, N, p) { let s = 0; for (let k = R; k <= N; k++) s += Math.exp(logC(N, k) + k * Math.log(p) + (N - k) * Math.log1p(-p)); return s; }
function cdfLE(R, N, p) { let s = 0; for (let k = 0; k <= R; k++) s += Math.exp(logC(N, k) + k * Math.log(p) + (N - k) * Math.log1p(-p)); return s; }
{
  let worst = 0, inside = 0, sym = 0;
  const N = 100, D = Math.pow(2, 48);
  const cps = [];
  for (let R = 0; R <= N; R++) {
    const cp = clopperPearson(R, N); cps.push(cp);
    const L = cp._raw.lower, Up = cp._raw.upper;
    const fl = R === 0 ? 0 : floatRoot((p) => cdfGE(R, N, p) < 0.025, 0, 1);
    const fu = R === N ? 1 : floatRoot((p) => cdfLE(R, N, p) > 0.025, 0, 1);
    const ok = (x, br) => x >= Number(br.lo) / D - 1e-9 && x <= Number(br.hi) / D + 1e-9;
    if (ok(fl, L) && ok(fu, Up)) inside++;
    worst = Math.max(worst, Math.abs(fl - Number(L.lo) / D), Math.abs(fu - Number(Up.lo) / D));
  }
  for (let R = 0; R <= N; R++) {
    const a = cps[R]._raw.lower, b = cps[N - R]._raw.upper, Dn = cps[R]._raw.D;
    // p_L(R) = 1 - p_U(N - R): the brackets (a.lo, a.hi] and [D - b.hi, D - b.lo) must overlap.
    if (a.lo <= Dn - b.lo && Dn - b.hi <= a.hi) sym++;
  }
  expect('CP: every end, R = 0..100 of 100, inside a float bisection\'s root (1e-9)', inside, 101, { worst_abs_diff: worst });
  expect('CP: symmetry p_L(R) = 1 - p_U(100 - R) for every R', sym, 101);
  const z = cps[0]._raw.upper, D48 = Math.pow(2, 48), cf = 1 - Math.pow(0.025, 1 / 100);
  expect('CP: R = 0 upper end = 1 - 0.025^(1/100) (closed form)', cf >= Number(z.lo) / D48 - 1e-12 && cf <= Number(z.hi) / D48 + 1e-12, true, { closed: cf });
  expect('CP: R = 50 of 100, outward to 6 decimals', cps[50].interval_outward, ['0.398321', '0.601679']);
  expect('CP: R = 10 of 100, outward to 6 decimals', cps[10].interval_outward, ['0.049004', '0.176223']);
}

// ---- report ----
const fails = results.filter((r) => !r.ok);
fs.writeFileSync(path.join(OUT, 'controls.jsonl'), results.map((r) => JSON.stringify(r)).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'match-controls.jsonl'), mres.map((r) => JSON.stringify(r)).join('\n') + '\n');
for (const r of results) process.stdout.write(`${r.ok ? 'ok  ' : 'FAIL'} ${r.name}: ${JSON.stringify(r.got)}${r.ok ? '' : ' (want ' + JSON.stringify(r.want) + ')'}\n`);
process.stdout.write(`circ-controls: ${results.length} controls, ${fails.length} failure(s); exit ${fails.length ? 1 : 0}\n`);
process.exitCode = fails.length ? 1 : 0;
