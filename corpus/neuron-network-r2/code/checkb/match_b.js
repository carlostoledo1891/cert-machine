#!/usr/bin/env node
'use strict';
// Checker B, circuits extension: the match to the proved construction up to symmetry
// (PREREG-CIRC "Matching the proved construction up to symmetry"), decided by B on its own:
//   1. every gate's exact value at every vertex, by B's frozen exact forward;
//   2. the candidate (i, sign) for XOR-2, or the permutation pi with signs for PAR-L / CHAIN-L,
//      read from those values;
//   3. A's gate-k query network compared with B's own (the export's units 1..k, output circuit);
//      a difference is a REJECT;
//   4. every certificate checked with checker B's frozen checkCase, and every query's statement
//      (vertex, radius, unclipped, label = the gate's own exact value at that vertex) checked by B;
//   5. B's own class.
//   node match_b.js INPUT.json [INPUT2.json ...] [--r R] [--out FILE.jsonl]
// Classes: MATCH E1 | MATCH chain | robust, other structure | one-gate | NOT DECIDED.
// Exit: 0 every input got a class other than NOT DECIDED; 1 some REJECT; 2 otherwise.
const fs = require('fs');
const path = require('path');
const Q = require('./rat');
const { Reject } = Q;
const { parseExport, isObj, isInt } = require('./net');
const { forward } = require('./forward');
const C = require('./circ_b');
const { circuitStandings, standingAt } = require('./circuit_b');

const CLASSES = ['MATCH E1', 'MATCH chain', 'robust, other structure', 'one-gate', 'NOT DECIDED'];

// A gate's function on the vertices as a GF(2)-affine form when it is one:
// f(b) = s xor (xor_{i in S} b_i). Returns {s, S} (S 0-based, increasing) or null.
function affineForm(table, verts, n) {
  const s = table[0];
  const S = [];
  for (let i = 0; i < n; i++) {
    const e = new Array(n).fill(0); e[i] = 1;
    const idx = verts.findIndex((b) => C.vkey(b) === C.vkey(e));
    if (table[idx] !== s) S.push(i);
  }
  for (let v = 0; v < verts.length; v++) if (table[v] !== (s ^ C.parityOf(verts[v], S))) return null;
  return { s, S };
}
function formName(f) {
  if (f === null) return null;
  if (f.S.length === 0) return `const ${f.s}`;
  const p = `parity{${f.S.map((i) => i + 1).join(',')}}`;
  return f.s ? `not ${p}` : p;
}

// Every gate's exact value at every vertex (B's frozen forward).
function vertexTables(net) {
  const verts = C.vertices(net.n);
  const tables = Array.from({ length: net.m }, () => []);
  for (const b of verts) {
    const h = forward(net, b.map((x) => Q.int(x)));
    for (let k = 0; k < net.m; k++) {
      if (Q.isZero(h[k])) tables[k].push(0);
      else if (Q.eq(h[k], Q.ONE)) tables[k].push(1);
      else throw new Error(`gate ${k + 1} value at a vertex is not 0 or 1`);
    }
  }
  return { verts, tables };
}

// Check every gate entry A supplied. For each gate k: A's network must equal B's gateNetwork(k);
// every ball's label must be gate k's own exact value at that vertex (the only candidate value a
// "gate k equals that value on the whole ball" query can carry); all radii present are checked.
// Returns per-gate status at radius r: CONST (B accepted CERTIFIED on every ball), NOT CONST (B
// accepted a witness), REFUSED (A refused a ball, none refuted), MISSING; and every REJECT.
function checkGates(inp, tables, r, baseDir) {
  const rejects = [];
  const status = new Map();
  let checked = 0;
  for (const g of inp.gates) {
    try {
      if (!isObj(g)) throw new Reject('gate entry is not an object');
      for (const k of Object.keys(g)) if (!['gate', 'export_text', 'export_path', 'balls'].includes(k)) throw new Reject(`gate entry: unexpected key "${k}"`);
      const k = g.gate;
      if (!isInt(k) || k < 1 || k > inp.net.m) throw new Reject(`gate entry: gate ${JSON.stringify(k)} out of range 1..${inp.net.m}`);
      if (status.has(k)) throw new Reject(`gate ${k}: two entries`);
      const text = C.textOf(g, baseDir, `gate ${k}`);
      const aNet = parseExport(text);
      const mine = C.gateNetwork(inp.net, k);
      if (!C.sameNetwork(aNet, mine)) throw new Reject(`gate ${k}: A's query network differs from B's (the export's units 1..${k}, output circuit)`);
      if (!Array.isArray(g.balls)) throw new Reject(`gate ${k}: balls is not a list`);
      const labelOf = (b) => tables[k - 1][C.vertices(inp.net.n).findIndex((v) => C.vkey(v) === C.vkey(b))];
      const groups = C.groupByEps(g.balls);
      if (groups.has(null)) throw new Reject(`gate ${k}: an item with an unreadable radius`);
      let atR = null;
      for (const [rs, items] of groups) {
        const chk = C.checkBalls(text, aNet, items, Q.parse(rs, 'eps'), labelOf);
        checked += items.length;
        const bad = chk.extra.concat(chk.slots.filter((s) => s.res && (s.res.result === 'REJECT' || s.res.result === 'ERROR')).map((s) => s.res));
        if (bad.length) throw new Reject(`gate ${k} at radius ${rs}: ${bad[0].reason}`);
        if (rs === Q.str(r)) atR = chk;
      }
      if (atR === null) { status.set(k, { status: 'MISSING', reason: `no certificate at radius ${Q.str(r)}` }); continue; }
      // Amendment 1 (gate queries only): a ball whose REFUTED certificate B accepts decides "gate k is not
      // that function on the whole ball", even when other balls of gate k are absent (A stops a gate's
      // queries at the first refuted ball, TRUNCATION.md 3). Every supplied certificate was already
      // checked above (any REJECT threw). The robustness standings (circ_b.standingOf) are unchanged.
      const refuted = atR.slots.find((s) => s.res && s.res.result === 'ACCEPT' && s.res.verdict === 'REFUTED');
      if (refuted) { status.set(k, { status: 'NOT CONST', reason: `witness at vertex (${C.vkey(refuted.b)}) accepted by B (amendment 1)`, vertex: refuted.b, witness: refuted.res.witness }); continue; }
      const st = C.standingOf(atR);
      if (st.standing === 'CERTIFIED') status.set(k, { status: 'CONST', reason: st.reason });
      else if (st.standing === 'REFUTED') status.set(k, { status: 'NOT CONST', reason: st.reason, vertex: st.vertex, witness: st.witness });
      else if (st.kind === 'control' && /^no certificate/.test(st.reason)) status.set(k, { status: 'MISSING', reason: st.reason });
      else status.set(k, { status: 'REFUSED', reason: st.reason });
    } catch (e) {
      if (!(e instanceof Reject)) throw e;
      rejects.push(e.message);
    }
  }
  return { status, rejects, checked };
}

function gateStatus(gs, k) { return gs.status.get(k) || { status: 'MISSING', reason: `A supplied no certificate for gate ${k}` }; }

function normClass(s) { return String(s).toLowerCase().replace(/[^a-z0-9]/g, ''); }

function classify(inp, rOverride, baseDir) {
  const r = rOverride || inp.r;
  const rs = Q.str(r);
  const out = { id: inp.id, arm: inp.arm.name, r: rs, standing_at_r: null, class: 'NOT DECIDED', result: 'NOT DECIDED', detail: null, vertex_functions: null, gate_status: null, certificates_checked: 0, reasons: [], a_claimed: null, agree: null };
  const done = () => {
    const cl = inp.claimed && (typeof inp.claimed === 'string' ? inp.claimed : inp.claimed.class);
    if (cl !== undefined && cl !== null) { out.a_claimed = cl; out.agree = normClass(cl) === normClass(out.class); }
    return out;
  };
  if (inp.fit !== 'ok') { out.reasons.push(`fit ${inp.fit}: no circuit`); return done(); }
  if (!C.LADDER_S.includes(rs)) { out.reasons.push(`radius ${rs} is not on the ladder`); return done(); }
  const circ = circuitStandings(inp);
  const st = standingAt(circ, rs);
  out.standing_at_r = st.standing + (st.kind ? ` (${st.kind})` : '');
  const net = inp.net;
  const { verts, tables } = vertexTables(net);
  const forms = tables.map((t) => affineForm(t, verts, net.n));
  out.vertex_functions = tables.map((t, k) => ({ gate: k + 1, table: t.join(''), form: formName(forms[k]) }));
  if (st.standing !== 'CERTIFIED') {
    if (st.standing === 'REFUSED' && st.kind === 'control') { out.result = 'REJECT'; out.reasons.push('robustness: ' + st.reason); }
    else out.reasons.push(`the circuit is ${out.standing_at_r} at ${rs}; the match is decided only for CERTIFIED circuits`);
    return done();
  }
  const gs = checkGates(inp, tables, r, baseDir);
  out.certificates_checked = gs.checked;
  out.gate_status = Object.fromEntries([...gs.status].map(([k, v]) => [k, v.status]));
  if (gs.rejects.length) { out.result = 'REJECT'; out.reasons.push(...gs.rejects); return done(); }
  const give = (cls, detail, why) => { out.class = cls; out.result = 'OK'; out.detail = detail; out.reasons.push(why); };
  const undecided = (why) => { out.class = 'NOT DECIDED'; out.result = 'NOT DECIDED'; out.reasons.push(why); };

  if (inp.arm.kind === 'XOR') {
    const f1 = forms[0];
    let matchRefuted = false;
    if (f1 && f1.S.length === 1) {
      const i = f1.S[0] + 1, sign = f1.s ? '-' : '+';
      const g1 = gateStatus(gs, 1);
      if (g1.status === 'CONST') { give('MATCH E1', { i, sign }, `gate 1 restores y_${i}${f1.s ? ', negated' : ''}: B accepted every gate-1 certificate`); return done(); }
      if (g1.status === 'NOT CONST') { matchRefuted = true; out.reasons.push(`gate 1 equals ${formName(f1)} at the vertices but not on the ball of (${C.vkey(g1.vertex)}): B accepted A's witness`); }
      else { undecided(`candidate i = ${i}, sign ${sign}: gate 1 ${g1.status} (${g1.reason})`); return done(); }
    }
    // Not E1. The one-gate class: the output does not depend on gate 1 on the balls.
    let cls = null, why = null;
    if (net.units[1].v.length === 0) { cls = 'one-gate'; why = 'the output gate reads no gate (no weight on h_1 is listed)'; }
    else if (f1 && f1.S.length === 0) {
      const g1 = gateStatus(gs, 1);
      if (g1.status === 'CONST') { cls = 'one-gate'; why = `gate 1 is the constant ${f1.s} on every ball: B accepted every gate-1 certificate`; }
      else if (g1.status === 'NOT CONST') { cls = 'robust, other structure'; why = 'gate 1 is constant at the vertices but not on every ball: B accepted A\'s witness'; }
      else { undecided(`gate 1 is constant at the vertices: gate 1 ${g1.status} (${g1.reason})`); return done(); }
    } else {
      cls = 'robust, other structure';
      why = matchRefuted ? 'gate 1 is not a restoration on every ball' : `gate 1 at the vertices is ${formName(f1) || 'table ' + tables[0].join('')}: not a restoration of one input`;
    }
    if (cls === 'one-gate' && Q.ge(r, Q.mk(1n, 4n))) {
      out.result = 'REJECT'; out.class = 'NOT DECIDED';
      out.reasons.push(`control: a one-gate function CERTIFIED at r = ${rs} >= 1/4 contradicts PREREG-5 E2`);
      return done();
    }
    give(cls, null, why);
    return done();
  }

  // PAR-L and CHAIN-L: the E4 chain up to a permutation pi and the negation of each gate.
  const L = inp.arm.L;
  let cand = forms.every((f) => f !== null);
  const pi = [], signs = [];
  if (cand) {
    let prev = [];
    for (let k = 0; k < L && cand; k++) {
      const S = forms[k].S;
      if (S.length !== k + 1 || !prev.every((i) => S.includes(i))) { cand = false; break; }
      pi.push(S.find((i) => !prev.includes(i)) + 1);
      signs.push(forms[k].s ? '-' : '+');
      prev = S;
    }
  }
  if (!cand) {
    give('robust, other structure', null, 'the gates\' vertex functions are not the parities of a growing chain of inputs (or their negations)');
    return done();
  }
  if (signs[L - 1] !== '+') { out.result = 'REJECT'; out.reasons.push('control: a CERTIFIED circuit whose output is the negated parity at the vertices'); return done(); }
  // Gate L is the output: its "constant on every ball" query is the robustness query, CERTIFIED above.
  const gL = gs.status.get(L);
  if (gL && gL.status !== 'CONST') { out.result = 'REJECT'; out.reasons.push(`control: gate ${L} (the output) is ${gL.status} while the circuit is CERTIFIED at ${rs}`); return done(); }
  const need = [];
  for (let k = 1; k < L; k++) need.push([k, gateStatus(gs, k)]);
  const notConst = need.find(([, s]) => s.status === 'NOT CONST');
  if (notConst) {
    give('robust, other structure', null, `the vertex functions follow the chain for pi = (${pi.join(',')}), but gate ${notConst[0]} is not constant on the ball of (${C.vkey(notConst[1].vertex)}): B accepted A's witness`);
    return done();
  }
  const open = need.find(([, s]) => s.status !== 'CONST');
  if (open) { undecided(`candidate pi = (${pi.join(',')}): gate ${open[0]} ${open[1].status} (${open[1].reason})`); return done(); }
  give('MATCH chain', { pi, signs }, `gate k equals ${signs.map((s, k) => (s === '-' ? 'not ' : '') + 'parity of b_pi(1..' + (k + 1) + ')').join('; ')} on every ball: B accepted every certificate (gates 1..${L - 1} by A's gate queries, gate ${L} by the robustness certificates)`);
  return done();
}

function runFile(p, rOverride) {
  let raw = null;
  try { raw = JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { return { id: null, class: 'NOT DECIDED', result: 'REJECT', reasons: [`input file ${p} is not JSON`] }; }
  try {
    const baseDir = path.dirname(path.resolve(p));
    return classify(C.readInput(raw, baseDir), rOverride, baseDir);
  } catch (e) {
    const id = raw && typeof raw.id === 'string' ? raw.id : null;
    return { id, class: 'NOT DECIDED', result: 'REJECT', reasons: [(e instanceof Reject ? '' : 'B could not decide: ') + e.message] };
  }
}

function main(argv) {
  const args = argv.slice(2);
  let outPath = null, r = null;
  const oi = args.indexOf('--out');
  if (oi >= 0) { outPath = args[oi + 1]; args.splice(oi, 2); }
  const ri = args.indexOf('--r');
  if (ri >= 0) { r = Q.parse(args[ri + 1], '--r'); args.splice(ri, 2); }
  if (!args.length) { process.stderr.write('usage: match_b.js INPUT.json [...] [--r R] [--out FILE.jsonl]\n'); return 2; }
  const recs = args.map((p) => runFile(p, r));
  const text = recs.map((x) => JSON.stringify(x)).join('\n') + '\n';
  if (outPath) fs.writeFileSync(outPath, text); else process.stdout.write(text);
  for (const x of recs) process.stdout.write(`${x.id}: ${x.class} [${x.result}]${x.agree === false ? ' (A claimed ' + x.a_claimed + ')' : ''}: ${(x.reasons || []).join(' | ')}\n`);
  const st = recs.some((x) => x.result === 'REJECT') ? 1 : (recs.some((x) => x.class === 'NOT DECIDED') ? 2 : 0);
  process.stdout.write(`match_b: ${recs.length} circuit(s); exit ${st}\n`);
  return st;
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { classify, runFile, vertexTables, affineForm, formName, CLASSES };
