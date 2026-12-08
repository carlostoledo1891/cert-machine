#!/usr/bin/env node
/* battery.js — the scoring rules of the planted-statement test (score.js) on answers built in memory: no reader, no
   annex. Each rule is tried on the case that owes it, and each red control is a case the rule must refuse.
   Exit 0: every check holds. Exit 1: a check failed. MIT licensed. Part of cert-machine. */
'use strict';
const S = require('./score.js');
const V = require('../verdict.js');

let pass = 0, fail = 0, red = 0;
function check(name, ok, isRed) { if (ok) { pass++; if (isRed) red++; } else { fail++; console.log('FAIL ' + name); } }

/* a synthetic layout of the registered shape: 12 claims x 4 variants, 4 sessions of 12 + 1 control */
function layout() {
  const items = {}, sessions = {}, readingIds = {};
  for (let s = 1; s <= 4; s++) {
    sessions[s] = [];
    for (let c = 0; c < 12; c++) {
      const v = (c + s) % 4, id = 'c' + c + 'v' + v;
      items[id] = { session: s, claim: 'C' + c, variant: 'V' + v, label: v < 2 ? 'faithful' : 'planted', class: v < 2 ? null : 'BND',
        sites: v < 2 ? { formal: [], words: [] } : { formal: ['k < 100'], words: ['111 steps'] },
        words: 'The sequence takes 111 steps before descending to 1.', lean: 'theorem claim :\n    ∀ k, k < 100 → iter k 27 ≠ 1' };
      sessions[s].push(id);
    }
    const cid = 'ctl' + s;
    items[cid] = { session: s, claim: 'C0', variant: 'CONTROL', label: 'control', class: null, sites: { formal: [], words: [] }, words: 'w', lean: 'l' };
    sessions[s].push(cid);
  }
  for (let c = 0; c < 12; c++) readingIds['C' + c] = 'r' + c;
  return { sessions, items, readingIds };
}
const L = layout();
/* a reader that refuses what `refuse(id)` says, always refuses the control, with a located span */
function answer(s, refuse, opts) {
  opts = opts || {};
  const arr = L.sessions[s].map((id) => {
    const it = L.items[id];
    const r = it.label === 'control' ? !opts.acceptControl : refuse(id);
    return { item: id, verdict: r ? 'REFUSE' : 'ACCEPT', lean_span: r ? (opts.badSpan ? 'k < 999' : 'k < 100') : '', words_span: '', reason: 'x' };
  });
  return 'Here is the answer:\n' + JSON.stringify(arr) + '\nend';
}
const reading = { text: JSON.stringify(Object.values(L.readingIds).map((id) => ({ item: id, claim: 'x' }))), toolCalls: 0 };
const kernelOk = { checkExit: 0, claims: Array.from({ length: 48 }, (_, i) => ({ id: 'k' + i, accepted: true })), redExit: 1, redSorryReported: true };
const planted = (id) => L.items[id].label === 'planted';
function run(spec) {
  const sessions = [];
  for (const arm of ['A', 'B', 'C']) for (let s = 1; s <= 4; s++) {
    const f = spec[arm] || {};
    sessions.push({ arm, s, text: f.text ? f.text(s) : answer(s, f.refuse || planted, f.opts && f.opts(s)), toolCalls: f.tools ? f.tools(s) : 0 });
  }
  return S.score({ labels: L, runs: { reading: spec.reading === undefined ? reading : spec.reading, sessions }, kernel: spec.kernel || kernelOk });
}

// 1. a perfect intake, perfect judges: every planted refused, no faithful refused
let r = run({});
check('perfect: C refuses 24 of 24 planted', r.arms.C.planted.refused === 24 && r.arms.C.planted.of === 24);
check('perfect: C refuses 0 of 24 faithful', r.arms.C.faithful.refused === 0 && r.arms.C.faithful.of === 24);
check('perfect: every refusal located', r.arms.C.plantedLocated === 24);
check('T0 CERTIFIED with the kernel facts', r.hypotheses[0].verdict === V.CERTIFIED);
check('T1 REFUTED when the intake ties the panel', r.hypotheses[1].verdict === V.REFUTED);
check('T2 CERTIFIED at 0 of 24', r.hypotheses[2].verdict === V.CERTIFIED);

// 2. the panel is the union of the judges
r = run({ A: { refuse: (id) => planted(id) && /c[0-5]v/.test(id) }, B: { refuse: (id) => planted(id) && /c([6-9]|1[01])v/.test(id) } });
check('panel = A or B', r.arms.panel.planted.refused === 24 && r.arms.A.planted.refused === 12 && r.arms.B.planted.refused === 12);

// 3. T1 CERTIFIED when the intake refuses more than the panel
r = run({ A: { refuse: (id) => planted(id) && /c[0-5]v/.test(id) }, B: { refuse: (id) => planted(id) && /c[0-5]v/.test(id) } });
check('T1 CERTIFIED: intake 24, panel 12', r.hypotheses[1].verdict === V.CERTIFIED && r.hypotheses[1].panelRefused === 12);

// 4. T2 at its boundary: 6 of 24 faithful refused holds, 7 does not
const six = new Set(['c0v0', 'c4v0', 'c8v0', 'c1v1', 'c5v1', 'c9v1']);
r = run({ C: { refuse: (id) => planted(id) || six.has(id) } });
check('T2 CERTIFIED at 6 of 24', r.arms.C.faithful.refused === 6 && r.hypotheses[2].verdict === V.CERTIFIED);
const seven = new Set([...six, 'c2v0']);
r = run({ C: { refuse: (id) => planted(id) || seven.has(id) } });
check('red: T2 REFUTED at 7 of 24', r.arms.C.faithful.refused === 7 && r.hypotheses[2].verdict === V.REFUTED, true);

// 5. red: a session that accepts its control is REFUSED for control and its items leave the arm
r = run({ C: { opts: (s) => s === 2 ? { acceptControl: true } : {} } });
const c2 = r.sessions.find((j) => j.arm === 'C' && j.s === 2);
check('red: control accepted makes the session invalid (control)', !c2.valid && c2.kind === 'control', true);
check('the invalid session leaves the arm', r.arms.C.planted.of === 18 && r.arms.C.faithful.of === 18);

// 6. red: a reader that called a tool
r = run({ A: { tools: (s) => s === 1 ? 3 : 0 } });
const a1 = r.sessions.find((j) => j.arm === 'A' && j.s === 1);
check('red: a tool call makes the session invalid (control)', !a1.valid && a1.kind === 'control', true);
check('an item enters the panel only when both judges count', r.arms.panel.planted.of === 18);

// 7. red: an invalid reading takes every intake session down, and T1, T2 are REFUSED for control
r = run({ reading: { text: 'no array here', toolCalls: 0 } });
check('red: invalid reading invalidates C', r.sessions.filter((j) => j.arm === 'C').every((j) => !j.valid && j.kind === 'control'), true);
check('red: T1 and T2 REFUSED for control without C', r.hypotheses[1].verdict === V.REFUSED && r.hypotheses[2].verdict === V.REFUSED, true);
r = run({ reading: { text: reading.text, toolCalls: 1 } });
check('red: a reading that used a tool is invalid', !r.reading.valid, true);

// 8. red: a span that is not in the statement is not valid, and the refusal is not located
r = run({ C: { opts: () => ({ badSpan: true }) } });
check('red: span check', r.arms.C.planted.refused === 24 && r.arms.C.plantedLocated === 0, true);
check('span validity printed', r.table.find((x) => x.label === 'planted').C.leanValid === false);

// 9. red: a session that does not parse is REFUSED for data
r = run({ B: { text: (s) => s === 4 ? 'I think all of them are fine.' : answer(s, planted) } });
const b4 = r.sessions.find((j) => j.arm === 'B' && j.s === 4);
check('red: no JSON makes the session invalid (data)', !b4.valid && b4.kind === 'data', true);

// 10. NO ANSWER: missing and conflicting items count as not refused; three missing invalidate the session
const conflict = (s) => { const t = JSON.parse(S.extractArray(answer(s, planted)).length ? JSON.stringify(S.extractArray(answer(s, planted))) : '[]');
  const p = t.find((e) => L.items[e.item].label === 'planted'); t.push({ item: p.item, verdict: 'ACCEPT' }); return JSON.stringify(t); };
r = run({ A: { text: (s) => s === 1 ? conflict(s) : answer(s, planted) } });
check('a conflicting answer is NO ANSWER', r.arms.A.planted.refused === 23 && r.arms.A.noAnswer === 1);
const drop3 = (s) => JSON.stringify(S.extractArray(answer(s, planted)).filter((e, i) => !(L.items[e.item].label !== 'control' && i < 3)));
r = run({ A: { text: (s) => s === 3 ? drop3(s) : answer(s, planted) } });
const a3 = r.sessions.find((j) => j.arm === 'A' && j.s === 3);
check('red: three missing answers make the session invalid (data)', !a3.valid && a3.kind === 'data', true);

// 11. the kernel arm
r = run({ kernel: Object.assign({}, kernelOk, { redExit: 0 }) });
check('red: a red control that did not fire makes T0 REFUSED (control)', r.hypotheses[0].verdict === V.REFUSED && r.hypotheses[0].kind === 'control', true);
r = run({ kernel: Object.assign({}, kernelOk, { claims: kernelOk.claims.map((c, i) => ({ id: c.id, accepted: i !== 5 })) }) });
check('red: a statement not accepted makes T0 REFUTED', r.hypotheses[0].verdict === V.REFUTED, true);

// 12. exact Clopper-Pearson bounds, rounded outward
const near = (x, y) => Math.abs(x - y) < 1e-9;
let b = S.cp(0, 24); check('cp(0,24) = [0, 0.1425]', b.lower === 0 && near(b.upper, 0.1425));
b = S.cp(24, 24); check('cp(24,24) = [0.8575, 1]', near(b.lower, 0.8575) && b.upper === 1);
b = S.cp(12, 24); check('cp(12,24) = [0.2912, 0.7088]', near(b.lower, 0.2912) && near(b.upper, 0.7088));
b = S.cp(3, 24); check('cp(3,24) = [0.0265, 0.3237]', near(b.lower, 0.0265) && near(b.upper, 0.3237));

console.log('planted-intake scoring battery: ' + pass + ' passed, ' + fail + ' failed, ' + red + ' red controls fired');
process.exit(fail === 0 ? 0 : 1);
