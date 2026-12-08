#!/usr/bin/env node
/* instruments/recorder/battery-v3.js — the battery of the third version of the lane recorder (cert-machine 2.0).

   The recorder (tools/lib/recorder-v3.js, its contract instruments/recorder/CONTRACT-v3.md) applies a lane's plan
   to its deciders' outputs. This battery has three parts.

   1. The second version's battery, carried over: the condition language, each of the eleven rules on the case that
      owes it, their order, a revision that changes a control, and the red controls of the first read.
   2. The second read (corpus/recorder-pilot/read-2/read.json): for each of its twenty-one findings, and for six
      more found while closing them, the case is run on the second version, which must still reach the fault (the
      finding reproduced: the second version is pinned and does not change), and on the third, which must not (a
      red control). The cases that need files run in a copy of the recorder's files in the system's temporary
      folder, which is removed at the end.
   3. The pilot's plans: the fixtures F0 to F4 and R6 are recorded again by the third version, here and now, and each
      item's verdict, kind and rule must be those the second version's records give; the third version's copy of
      the multiplier lane (corpus/recorder-pilot/read-2/multiplier-v3.json) is compared, as a file, with the second
      version's record. That copy is re-derived by its own battery row.

   Exit: 0 every check held and every red control fired; 1 otherwise.                                              */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const R = require('../../tools/lib/recorder-v3');
const R2 = require('../../tools/lib/recorder');
const V = require('../verdict');

let pass = 0, fail = 0, reds = 0, fired = 0, seen = 0;
const ok = (c, n, d) => { if (c) { pass++; console.log('  ok   ' + n + (d ? ' — ' + d : '')); } else { fail++; console.error('  FAIL ' + n + (d ? ' — ' + d : '')); } };
const red = (f, n) => { reds++; if (f) { fired++; pass++; console.log('  RED ok  ' + n); } else { fail++; console.error('  RED DID NOT FIRE  ' + n); } };
/* the finding reproduced on the second version */
const was = (c, n) => { seen++; ok(c, 'second version: ' + n); };
const throwsPlan = (f, E) => { try { f(); return false; } catch (e) { return e instanceof (E || R.PlanError); } };
const eq = (a, b) => R.canon(a) === R.canon(b);

/* ── 1. the second version's battery, on the third ────────────────────────────────────────────────────────────── */
console.log('pointers and conditions');
const doc = { a: { 'b/c': [10, { d: null }], '~': 1 }, n: 0, s: '1', t: true };
ok(R.get(doc, '') === doc, 'the empty pointer is the whole value');
ok(R.get(doc, '/a/b~1c/0') === 10 && R.get(doc, '/a/~0') === 1, 'a pointer reads through an escaped key and an array index');
ok(R.get(doc, '/a/b~1c/1/d') === null, 'a null that is present is read as null');
ok(R.get(doc, '/a/x') === undefined && R.get(doc, '/n/x') === undefined && R.get(doc, '/a/b~1c/7') === undefined, 'an absent path is undefined, also below a number and past the end of a list');
ok(R.holds(['/n', '=', 0], doc) && R.holds(['/t', '=', true], doc) && R.holds(['/a/b~1c/1/d', '=', null], doc), '"=" holds on 0, on true and on a present null');
ok(R.holds(['/x', '=', { q: 1, r: [1, 2] }], { x: { r: [1, 2], q: 1 } }), '"=" compares values, not the order of keys');
ok(!R.holds(['/x', '=', [2, 1]], { x: [1, 2] }), '"=" keeps the order of a list');
ok(R.holds(['/n', '!=', 1], doc) && !R.holds(['/n', '!=', 0], doc), '"!=" is the negation on a present value');
ok(R.holds({ all: [['/n', '=', 0], { any: [['/s', '=', 'no'], ['/t', '=', true]] }] }, doc), 'all and any nest');
ok(!R.holds({ all: [['/n', '=', 0], ['/s', '=', 'no']] }, doc) && !R.holds({ any: [['/s', '=', 'no']] }, doc), 'all needs every part, any needs one');
ok(R.diff({ a: 1, seconds: 3, b: [1, 2] }, { a: 1, seconds: 9, b: [1, 2] }, new Set(['seconds'])).length === 0, 'diff leaves the volatile keys out');
ok(eq(R.diff({ a: { b: 1 } }, { a: { b: 2 } }), ['/a/b: 1 vs 2']), 'diff names the pointer and both values');
ok(R.diff({ a: [1, 2] }, { a: [1, 2, 3] }).length === 1 && R.diff({ a: 1 }, { a: 1, b: null }).length === 1, 'diff sees a longer list and a key that one side lacks');
ok(eq(R.parseExact('{"a":[1,{"b":null}],"c":"x"}').value, { a: [1, { b: null }], c: 'x' }) && R.parseExact(' [ ] ').value.length === 0, 'the exact reader reads what JSON.parse reads');

console.log('red controls on the condition language');
red(!R.holds(['/s', '=', 1], doc) && !R.holds(['/n', '=', false], doc) && !R.holds(['/n', '=', null], doc), 'X1 the string "1" is not the number 1; 0 is neither false nor null');
red(!R.holds(['/missing', '=', null], doc) && !R.holds(['/missing', '!=', 5], doc), 'X2 an absent value satisfies neither "=" nor "!=": absence never passes a condition');
red(throwsPlan(() => R.holds(['/n', '>', 0], doc)) && throwsPlan(() => R.holds(['/n', '='], doc)) && throwsPlan(() => R.holds({ every: [] }, doc)) && throwsPlan(() => R.holds(null, doc)), 'X3 an operator or a shape the contract does not name is an error, never a quiet true or false');
red(throwsPlan(() => R.get(doc, 'n')) && throwsPlan(() => R.get(doc, 7)), 'X4 a pointer that does not start with "/" is an error');

/* a plan and its runs, in memory, read by either version */
const item = (over) => Object.assign({ id: 'T', statement: { text: 'x is 1 for the object n = 7', source: 'this battery' }, at: { A: '/out', B: '/out' },
  bind: [['/n', '=', 7]], agree: ['/x'], holds: ['/x', '=', 1], fails: ['/x', '=', 0], keep: ['/x'], witness: ['/why'] }, over || {});
const loaded = (over, revisions) => ({ file: 'in memory', sha256: '0'.repeat(64), volatile: new Set(['seconds']),
  revisions: revisions || [{ revision: 1, standing: 'as registered' }],
  plan: Object.assign({ format: R.PLAN_FORMAT, laneId: 'battery', route: 'battery', what: 'a plan in memory', record: 'none',
    methods: { A: { run: ['true'], capSeconds: 5, code: ['none'] }, B: { run: ['true'], capSeconds: 5, code: ['none'] } },
    controls: [{ id: 'c1', what: 'the planted case is caught', fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } }],
    items: [item()] }, over || {}) });
const fin = (out, ctl, extra) => ({ receipt: { ended: 'finished', capSeconds: 5 }, seconds: 0, result: Object.assign({ out, ctl: ctl !== false }, extra || {}) });
const capMet = () => ({ receipt: { ended: 'cap met', capSeconds: 5, elapsedSeconds: 5.01 }, seconds: 5.01 });
const noResult = () => ({ receipt: { ended: 'no result', capSeconds: 5, exit: 1, signal: null, reason: 'exit status 1' }, seconds: 0 });
const GOOD = { n: 7, x: 1 }, BAD = { n: 7, x: 0, why: { at: 3 } };
const one = (L, runs, faults, rev, kept, M) => (M || R).assess(L, rev || 1, runs, faults || [], kept).items[0];
const is = (row, verdict, kind, rule) => row.verdict === verdict && (row.kind || null) === (kind || null) && row.rule === rule;
const says = (row) => row.verdict + (row.kind ? ', ' + row.kind : '') + ', rule ' + row.rule;

console.log('the eleven rules, each on the case that owes it');
let r;
r = one(loaded(), { A: fin(GOOD), B: fin(GOOD) });
ok(is(r, V.CERTIFIED, null, 8) && eq(r.decided, { '/x': 1 }) && !r.why, 'rule 8: both methods say the item holds and every control fired', says(r));
r = one(loaded(), { A: fin(BAD), B: fin(BAD) });
ok(is(r, V.REFUTED, null, 9) && eq(r.witness, { '/why': { at: 3 } }), 'rule 9: both methods say it fails, and the witness is carried', says(r));
r = one(loaded(), { A: fin(GOOD), B: fin(GOOD) }, ['the pinned input corpus/x.json is missing']);
ok(is(r, V.REFUSED, 'data', 1), 'rule 1: a pinned input is missing, whatever the methods say', says(r));
r = one(loaded(), { A: capMet(), B: fin(GOOD) });
ok(is(r, V.REFUSED, 'resources', 2) && r.decided === undefined, 'rule 2: a method met its cap', says(r));
r = one(loaded(), { A: noResult(), B: fin(GOOD) });
ok(is(r, V.REFUSED, 'control', 3), 'rule 3: a method ended without a result', says(r));
const keptA = { methods: { A: { run: ['true'], capSeconds: 5, code: ['none'], kept: 'corpus/kept-A.json' }, B: { run: ['true'], capSeconds: 5, code: ['none'] } } };
r = one(loaded(keptA), { A: fin(GOOD), B: fin(GOOD) }, [], 1, { A: { out: { n: 7, x: 0 }, ctl: true } });
ok(is(r, V.REFUSED, 'control', 4) && /corpus\/kept-A\.json at 1 place: \/out\/x: 1 vs 0/.test(r.why[0]), 'rule 4: a fresh run differs from its kept output, and the record says where', says(r));
r = one(loaded(), { A: fin({ n: 8, x: 1 }), B: fin({ n: 8, x: 1 }) });
ok(is(r, V.REFUSED, 'statement', 5) && r.disagreements.some((d) => d.rule === 5 && d.reported === 8 && d.claim === 7), 'rule 5: the methods decided another object than the claim binds, and both values are kept', says(r));
r = one(loaded(), { A: fin(GOOD), B: fin(BAD) });
ok(is(r, V.REFUSED, 'control', 6) && eq(r.disagreements[0], { rule: 6, at: '/x', values: { A: 1, B: 0 } }), 'rule 6: the methods disagree, and the record names the field with both values', says(r));
r = one(loaded(), { A: fin(GOOD), B: fin(GOOD, false) });
ok(is(r, V.REFUSED, 'control', 7) && /c1 did not fire in B/.test(r.why[0]), 'rule 7: a blocking control did not fire in one method', says(r));
r = one(loaded({ items: [item({ agree: [] })] }), { A: fin(GOOD), B: fin(BAD) });
ok(is(r, V.REFUSED, 'control', 10), 'rule 10: with no field to agree on, one method says holds and the other fails', says(r));
r = one(loaded(), { A: fin({ n: 7, x: 2 }), B: fin({ n: 7, x: 2 }) });
ok(is(r, V.REFUSED, 'statement', 11), 'rule 11: the decided value is neither the registered holds nor the registered fails', says(r));

console.log('the order of the rules, revisions, and what a plan may leave open');
r = one(loaded(), { A: capMet(), B: fin(GOOD, false) }, ['the pinned input corpus/x.json is missing']);
ok(is(r, V.REFUSED, 'data', 1) && r.why.length === 4, 'with four reasons the first rule gives the kind and every reason is kept', r.why.length + ' reasons');
r = one(loaded(), { A: capMet(), B: fin(BAD, false) });
ok(is(r, V.REFUSED, 'resources', 2) && r.why.some((w) => /has no reading in A/.test(w)) && r.why.some((w) => /did not fire in B/.test(w)), 'a cap met comes before a missed control; the control is listed as unread in the capped method');
const twoRev = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'as amended', amendment: { file: 'a.json', id: 'A1' }, controls: { c1: { what: 'the control, redefined', fires: { A: ['/ctl2', '=', true], B: ['/ctl2', '=', true] } } } }];
const runs2 = { A: fin(GOOD, false, { ctl2: true }), B: fin(GOOD, false, { ctl2: true }) };
ok(is(one(loaded({}, twoRev), runs2, [], 1), V.REFUSED, 'control', 7) && is(one(loaded({}, twoRev), runs2, [], 2), V.CERTIFIED, null, 8), 'a revision changes a control: REFUSED for control as sealed, CERTIFIED as amended, from the same runs');
ok(R.assess(loaded({}, twoRev), 2, runs2, []).controls[0].what === 'the control, redefined' && R.assess(loaded({}, twoRev), 1, runs2, []).controls[0].what === 'the planted case is caught', 'each outcome prints the control as its revision words it');
r = one(loaded({ controls: [{ id: 'c1', what: 'informative', blocking: false, fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } }] }), { A: fin(GOOD, false), B: fin(GOOD) });
ok(is(r, V.CERTIFIED, null, 8), 'a control the plan marks as not blocking is reported and does not refuse');
r = one(loaded({ items: [item({ witness: [] })] }), { A: fin(BAD), B: fin(BAD) });
ok(is(r, V.REFUTED, null, 9) && eq(r.witness, { '/x': 0 }) && /no witness field/.test(r.witnessIs), 'an item whose plan names no witness field is refuted with its decided values when one of them says something, and the record says so');
r = one(loaded(), { A: fin(BAD), B: fin({ n: 7, x: 0, why: { at: 5 } }) });
ok(is(r, V.REFUTED, null, 9) && eq(r.witness, { '/why': { A: { at: 3 }, B: { at: 5 } } }), 'two methods with different witnesses: both are printed');
r = one(loaded({ items: [item({ agree: [], holds: { A: ['/x', '=', 1], B: ['/y', '=', 'one'] }, fails: { A: ['/x', '=', 0], B: ['/y', '=', 'zero'] }, keep: [], keepAs: { value: { A: '/x', B: '/y' } } })] }), { A: fin(GOOD), B: fin({ n: 7, y: 'one' }) });
ok(is(r, V.CERTIFIED, null, 8) && eq(r.decided, { value: { A: 1, B: 'one' } }), 'two methods that name a value differently are read by a condition each, and both names are printed');
const comp = { composed: [{ id: 'C', statement: 'the conjecture', refutedIfAnyCertified: ['T'] }] };
let a = R.assess(loaded(comp), 1, { A: fin(GOOD), B: fin(GOOD) }, []);
ok(a.composed[0].verdict === V.REFUTED && eq(a.composed[0].by, ['T']) && eq(a.verdicts, { certified: 1, refuted: 0, refused: 0, refusedByKind: {} }), 'a composed claim is REFUTED by a certified counterexample, in its own row');
a = R.assess(loaded(comp), 1, { A: fin(GOOD), B: fin(BAD) }, []);
ok(a.composed[0].verdict === V.REFUSED && a.composed[0].kind === 'control' && eq(a.verdicts.refusedByKind, { control: 1 }), 'and it is REFUSED, not left out, when no counterexample is certified');
ok([V.CERTIFIED, V.REFUTED, V.REFUSED].join() === 'CERTIFIED,REFUTED,REFUSED' && eq(R.KINDS, ['resources', 'statement', 'data', 'control', 'fidelity']), 'the three verdict words come from instruments/verdict.js; the five kinds are the rulebook\'s');

console.log('red controls on the rules');
const never = (row, ...vs) => !vs.includes(row.verdict);
red(never(one(loaded(), { A: fin({ n: 7 }), B: fin({ n: 7 }) }), V.CERTIFIED, V.REFUTED), 'X5 a result that lacks the decided field is neither CERTIFIED nor REFUTED');
red(never(one(loaded(), { A: fin({ x: 1 }), B: fin({ x: 1 }) }), V.CERTIFIED), 'X6 a result that lacks the binding field is not CERTIFIED');
red(never(one(loaded(), { A: fin(GOOD), B: fin(GOOD, false) }), V.CERTIFIED) && never(one(loaded(), { A: fin(BAD), B: fin(BAD, false) }), V.REFUTED), 'X7 with a control down in one method the item is neither CERTIFIED nor REFUTED');
red(never(one(loaded(), { A: fin(GOOD), B: capMet() }), V.CERTIFIED) && never(one(loaded(), { A: fin(BAD), B: noResult() }), V.REFUTED), 'X8 one method alone decides nothing: the other met its cap, or gave no result');
red(never(one(loaded({ items: [item({ agree: [] })] }), { A: fin(BAD), B: fin({ n: 7, x: 2 }) }), V.REFUTED), 'X9 REFUTED needs every method to say fails: one fails, one neither, is REFUSED');
red(never(one(loaded({ items: [item({ holds: { any: [['/x', '=', 1], ['/x', '=', 0]] } })] }), { A: fin(BAD), B: fin(BAD) }), V.CERTIFIED, V.REFUTED), 'X10 a value that fits both the holds and the fails condition is neither CERTIFIED nor REFUTED');
red(never(one(loaded({ controls: [{ id: 'c1', what: 'reads a flag the result lacks', fires: { A: ['/noSuchFlag', '=', true], B: ['/ctl', '=', true] } }] }), { A: fin(GOOD), B: fin(GOOD) }), V.CERTIFIED), 'X11 a control whose flag is absent from the result counts as not fired');
red(throwsPlan(() => one(loaded({}, [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'x', amendment: { file: 'a.json', id: 'A1' }, controls: { c9: { what: 'x' } } }]), { A: fin(GOOD), B: fin(GOOD) }, [], 2)), 'X12 a revision that changes a control the plan does not have is an error');
red(throwsPlan(() => R.loadPlan('instruments/recorder/CONTRACT-v3.md')) && throwsPlan(() => R.loadPlan('certs/multiplier-conjecture.json')), 'X13 a file that is not a lane plan is refused as a plan');

/* a plan the third version's loader accepts, in memory; each red control below changes one thing in it */
const vplan = (change) => {
  const p = {
    format: R.PLAN_FORMAT, laneId: 'battery', route: 'battery', what: 'a plan in memory', record: 'certs/none.json',
    sealed: { file: 'corpus/none/preregistration.json', registered: '2026-12-08T00:00:00Z' }, volatile: ['seconds'],
    methods: { A: { run: ['python3', '-I', 'a.py', '--n', '7'], capSeconds: 5, code: ['a.py'] }, B: { run: ['node', 'b.mjs', '--n', '7'], capSeconds: 5, code: ['b.mjs'] } },
    controls: [{ id: 'c1', what: 'the planted case is caught', blocking: true, fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } }],
    items: [item()],
  };
  if (change) change(p);
  return p;
};
const refusedBy = (M, p) => throwsPlan(() => M.validate(p, 'a plan in memory'), M.PlanError);
const refused = (change) => refusedBy(R, vplan(change));
const accepted2 = (change) => !refusedBy(R2, vplan(change));
/* a plan with a key that only JSON can give: an own property named __proto__ */
const viaJson = (p, at, text) => JSON.parse(JSON.stringify(p).replace(at, text));

console.log('red controls from the first read, carried over');
ok(!refused() && accepted2(), 'the plan these controls start from is accepted by both loaders');
red(refused((p) => { delete p.methods.B; p.items[0].at = { A: '/out' }; p.controls[0].fires = { A: ['/ctl', '=', true] }; }), 'Y1 a plan with one method is refused: one method alone decides nothing');
red(refused((p) => { p.items[0].at = { A: '/out' }; }), 'Y2 an item read in one method only is refused');
red(refused((p) => { p.controls[0].fires = { A: ['/ctl', '=', true] }; }) && refused((p) => { p.controls[0].fires = {}; }), 'Y3 a control with no condition for some method is refused');
red(refused((p) => { p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'as amended', amendment: { file: 'a.json', id: 'A1' }, items: { T: { at: {} } } }]; }) &&
    refused((p) => { p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'as amended', amendment: { file: 'a.json', id: 'A1' }, controls: { c1: { fires: { A: ['/ctl', '=', true] } } } }]; }), 'Y4 a revision cannot empty an item\'s methods or drop a method from a control');
red(refused((p) => { p.controls[0].guards = []; }) && refused((p) => { p.items[0].holdz = 1; }) && refused((p) => { p.verdict = 'CERTIFIED'; }) &&
    refused((p) => { p.revisions = [{ revision: 1, standing: 'as sealed', methods: { A: { run: ['false'] } } }]; }), 'Y5 a key the contract does not name is an error');
red(refused((p) => { p.methods.A.capSeconds = 0.0004; }) && refused((p) => { p.methods.A.capSeconds = 0; }), 'Y6 a cap that would round to no cap is refused');
red(refused((p) => { p.record = '../outside.json'; }) && refused((p) => { p.record = '/tmp/outside.json'; }) && refused((p) => { p.methods.A.kept = '/etc/hosts'; }) &&
    refused((p) => { p.methods.A.code = ['../../x.py']; }) && refused((p) => { p.inputs = ['../x.json']; }) && refused((p) => { p.sealed.file = '../p.json'; }) &&
    refused((p) => { p.revisions = [{ revision: 1, standing: 'as sealed', amendments: [{ file: '../a.json', id: 'A1' }] }]; }), 'Y7 a record, a kept output, a code file, an input, the seal or an amendments file outside the repository is refused');
red(refused((p) => { p.revisions = []; }), 'Y8 a plan with an empty list of revisions is refused');
red(refused((p) => { p.items[0].witness = []; p.items[0].keep = []; }), 'Y9 an item with no witness field and nothing to print is refused');
red(/9007199254740993/.test(R.parseExact('{"x":9007199254740993}').fault) && /9007199254740993\.0/.test(R.parseExact('[1,-9007199254740993.0]').fault) && /1e999/.test(R.parseExact('{"x":1e999}').fault) && /4e-999/.test(R.parseExact('{"x":4e-999}').fault),
  'Y10 an integer past 2^53, in either spelling, and a number out of a double\'s range are found before they are rounded');
ok(R.parseExact('{"s":"9007199254740993","q":"a\\"9007199254740993","n":9007199254740991,"m":-42,"f":0.1,"z":0.0,"e":1e3,"t":true,"u":null}').fault === undefined, 'the same digits inside a string, and every number a double carries, pass');
red(never(one(loaded(), { A: fin({ n: 7, x: 0 }), B: fin({ n: 7, x: 0, why: null }) }), V.REFUTED) && is(one(loaded(), { A: fin({ n: 7, x: 0 }), B: fin({ n: 7, x: 0 }) }), V.REFUSED, 'statement', 11) &&
    is(one(loaded({ items: [item({ agree: [] })] }), { A: fin(BAD), B: fin({ n: 7, x: 0 }) }), V.REFUSED, 'control', 10), 'Y11 a failure with no witness is not a refutation');
r = one(loaded({ items: [item({ agree: ['/x', '/misspelt'] })] }), { A: fin(GOOD), B: fin(GOOD) });
red(is(r, V.REFUSED, 'control', 6) && /no method reports \/misspelt/.test(r.why[0]), 'Y12 an agreement on a field no method reports is REFUSED, not passed as agreed');
r = one(loaded(), { A: capMet(), B: fin({ n: 8, x: 1 }) });
red(is(r, V.REFUSED, 'resources', 2) && r.why.some((w) => /B reports \/n = 8/.test(w)), 'Y13 with one method at its cap, the other method\'s wrong binding is still written among the reasons');

/* ── 2. the second read ───────────────────────────────────────────────────────────────────────────────────────── */
/* a copy of both versions' files in the temporary folder: its own repository root for the cases that need files */
const M = fs.mkdtempSync(path.join(os.tmpdir(), 'recorder-v3-battery-'));
const COPY = ['tools/lib/recorder.js', 'tools/record-lane.js', 'tools/lib/recorder-v3.js', 'tools/record-lane-v3.js', 'instruments/verdict.js',
  'instruments/recorder/emit.js', 'instruments/recorder/emit-v3.js', 'instruments/recorder/CONTRACT-v3.md'];
for (const f of COPY) { fs.mkdirSync(path.dirname(path.join(M, f)), { recursive: true }); fs.copyFileSync(path.join(R.ROOT, f), path.join(M, f)); }
const w = (rel, v) => { fs.mkdirSync(path.dirname(path.join(M, rel)), { recursive: true }); fs.writeFileSync(path.join(M, rel), typeof v === 'string' || Buffer.isBuffer(v) ? v : JSON.stringify(v, null, 1)); };
const exists = (rel) => fs.existsSync(path.join(M, rel));
const readM = (rel) => fs.readFileSync(path.join(M, rel), 'utf8');
w('t/sealed.json', '{"what":"the battery\'s stand-in for a pre-registration"}\n');
const EMIT2 = 'instruments/recorder/emit.js', EMIT3 = 'instruments/recorder/emit-v3.js';
const cli = (v, args) => { const x = spawnSync('node', [path.join(M, v === 2 ? 'tools/record-lane.js' : 'tools/record-lane-v3.js')].concat(args), { cwd: M, encoding: 'utf8' }); return { status: x.status, out: (x.stdout || '') + (x.stderr || '') }; };
const plan = (n, over, emit) => {
  emit = emit || EMIT3;
  return Object.assign({
    format: 'cert-machine lane plan 2', laneId: 'b-' + n, route: 'battery', what: 'battery case ' + n, record: 't/' + n + '.record.json',
    sealed: { file: 't/sealed.json', registered: '2026-12-08T00:00:00Z' }, volatile: ['seconds'],
    methods: { A: { run: ['node', emit, 't/' + n + '.A.json'], capSeconds: 20, code: [emit] }, B: { run: ['node', emit, 't/' + n + '.B.json'], capSeconds: 20, code: [emit] } },
    controls: [{ id: 'c1', what: 'the planted case is caught', blocking: true, fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } }],
    items: [{ id: 'T', statement: { text: 'x is 1 for n = 7', source: 'battery' }, at: { A: '', B: '' }, bind: [['/n', '=', 7]], agree: ['/x'], holds: ['/x', '=', 1], fails: ['/x', '=', 0], keep: ['/x'], witness: ['/why'] }],
  }, over || {});
};
/* write a case's plan and outputs, run one version, read its record */
const run = (v, n, p, A, B, extra) => {
  w('t/' + n + '.plan.json', p);
  if (A !== undefined) w('t/' + n + '.A.json', A);
  if (B !== undefined) w('t/' + n + '.B.json', B);
  if (exists('t/' + n + '.record.json') && !(extra || []).includes('--replace')) fs.unlinkSync(path.join(M, 't', n + '.record.json'));
  const x = cli(v, ['t/' + n + '.plan.json'].concat(extra || []));
  x.rec = exists('t/' + n + '.record.json') ? JSON.parse(readM('t/' + n + '.record.json')) : null;
  x.item = x.rec && x.rec.outcomes[0].items[0];
  return x;
};
const check = (v, n, extra) => cli(v, ['--check', 't/' + n + '.record.json'].concat(extra || []));
const edit = (rel, from, to) => { const t = readM(rel); if (!t.includes(from)) throw new Error('battery: ' + rel + ' has no ' + from); w(rel, t.replace(from, to)); };
const out = (o) => JSON.stringify(Object.assign({ n: 7, ctl: true }, o));

try {
  console.log('the second read: findings that reached a wrong verdict');
  /* R2.1 */
  const protoItem = { items: [Object.assign(plan('x').items[0], { agree: ['/x', '/r'], keep: ['/x', '/r'] })] };
  const PA = '{"n":7,"x":1,"ctl":true,"r":{"ok":true,"__proto__":{"count":5}}}', PB = PA.replace('5', '6');
  let x2 = run(2, 'proto-v2', plan('proto-v2', protoItem), PA, PB), x3 = run(3, 'proto-v3', plan('proto-v3', protoItem), PA, PB);
  was(x2.item.verdict === V.CERTIFIED && R2.canon(JSON.parse(PA)) === R2.canon(JSON.parse(PB)), 'R2.1 two outputs that differ only under a key named __proto__ agree, and the item is CERTIFIED');
  red(R.canon(JSON.parse(PA)) !== R.canon(JSON.parse(PB)) && is(x3.item, V.REFUSED, 'control', 6) && x3.item.disagreements.some((d) => d.rule === 6 && d.at === '/r'), 'Z1 a key named __proto__ is data: the methods disagree on /r, REFUSED for control');
  /* R2.2 */
  const W = (why) => ({ n: 7, x: 0, why });
  was(['[]', '{}', '""', 'false'].every((t) => is(one(loaded(), { A: fin(W(JSON.parse(t))), B: fin(W(JSON.parse(t))) }, [], 1, undefined, R2), V.REFUTED, null, 9)), 'R2.2 a failure whose witness is [], {}, "" or false is REFUTED');
  red([[], {}, '', false, true].every((v) => is(one(loaded(), { A: fin(W(v)), B: fin(W(v)) }), V.REFUSED, 'statement', 11)) && is(one(loaded(), { A: fin(W(0)), B: fin(W(0)) }), V.REFUTED, null, 9),
    'Z2 an empty witness, or true or false, is no witness: REFUSED for statement; the number 0 is one');
  const noWit = { items: [item({ witness: [], keep: ['/counterexample'] })] };
  was(is(one(loaded(noWit), { A: fin(BAD), B: fin(BAD) }, [], 1, undefined, R2), V.REFUTED, null, 9), 'R2.2 an item with no witness field whose printed values are all absent is REFUTED');
  red(is(one(loaded(noWit), { A: fin(BAD), B: fin(BAD) }), V.REFUSED, 'statement', 11), 'Z2 and is REFUSED for statement here: the values it prints say nothing');
  const protoKeep = viaJson(vplan((p) => { p.items[0].witness = []; p.items[0].keep = []; p.items[0].keepAs = { PROTO: { A: '/bad', B: '/bad' } }; }), '"PROTO"', '"__proto__"');
  red(refusedBy(R, protoKeep), 'Z2 a kept value named __proto__ is refused, so a witness can never be {} by that road');
  /* R2.3 */
  const emptyAll = (p) => { p.controls[0].fires = { A: { all: [] }, B: { all: [] } }; };
  was(accepted2(emptyAll) && accepted2((p) => { p.controls = []; }) && accepted2((p) => { p.items[0].holds = { all: [] }; }), 'R2.3 a control that fires on {"all": []}, a plan with no control, and an item that holds on {"all": []} are accepted');
  red(refused(emptyAll) && refused((p) => { p.items[0].holds = { all: [] }; }) && refused((p) => { p.items[0].fails = { any: [] }; }), 'Z3 an empty all or any is refused: it reads nothing');
  red(refused((p) => { p.controls = []; }) && refused((p) => { p.controls[0].blocking = false; }) &&
      refused((p) => { p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'x', amendment: { file: 'a.json', id: 'A1' }, controls: { c1: { blocking: false } } }]; }),
    'Z3 a plan, or a revision of it, with no blocking control is refused (rule I9)');
  red(throwsPlan(() => R.holds({ all: [] }, doc)) && throwsPlan(() => R.holds({ any: [] }, doc)), 'Z3 and the condition reader refuses an empty all or any too');
  /* R2.4 */
  const misspelt = (k) => (p) => { p.inputs = [{ path: 'corpus/in.json', [k]: '0'.repeat(64) }]; };
  was(accepted2(misspelt('sha265')) && accepted2(misspelt('SHA256')), 'R2.4 an input whose hash key is misspelt is accepted, and its hash is never compared');
  red(refused(misspelt('sha265')) && refused(misspelt('SHA256')) && refused((p) => { p.inputs = [{ path: 'corpus/in.json', sha256: 'abc' }]; }) && !refused(misspelt('sha256')), 'Z4 an input carries sha256 under that key and 64 hexadecimal digits, or no hash');
  /* R2.5 */
  const big = '{"n":7,"x":1,"ctl":true,"firstBad":1e999}';
  const firstBadNull = { items: [Object.assign(plan('x').items[0], { holds: { all: [['/x', '=', 1], ['/firstBad', '=', null]] }, keep: ['/x', '/firstBad'] })] };
  x2 = run(2, 'big-v2', plan('big-v2', firstBadNull, EMIT2), big, big.replace('1e999', '-1e999'));
  x3 = run(3, 'big-v3', plan('big-v3', firstBadNull), big, big.replace('1e999', '-1e999'));
  was(x2.item.verdict === V.CERTIFIED && x2.item.decided['/firstBad'] === null, 'R2.5 the replay helper turns 1e999 into null, and the item is CERTIFIED on firstBad = null');
  red(is(x3.item, V.REFUSED, 'control', 3) && /1e999, which a double cannot carry exactly/.test(x3.item.why[0]) && spawnSync('node', [path.join(M, EMIT3), 't/big-v3.A.json'], { cwd: M, encoding: 'utf8' }).stdout === big,
    'Z5 the third version\'s helper prints the bytes, and the recorder refuses the number: no result, REFUSED for control');
  /* R2.6 */
  w('t/ow.kept.json', out({ x: 0, why: { at: 3 } }));
  x2 = run(2, 'ow-v2', plan('ow-v2', { methods: { A: { run: ['/bin/sh', '-c', 'node ' + EMIT2 + ' t/ow-v2.A.json > t/ow.kept.json; cat t/ow.kept.json'], capSeconds: 20, code: [EMIT2], kept: 't/ow.kept.json' }, B: { run: ['node', EMIT2, 't/ow-v2.B.json'], capSeconds: 20, code: [EMIT2] } } }), out({ x: 1 }), out({ x: 1 }));
  was(x2.item.verdict === V.CERTIFIED && x2.rec.attempt.methods.A.keptOutput.fresh === 'equal outside the volatile keys', 'R2.6 a method that writes its own kept output is compared with itself, and the item is CERTIFIED');
  w('t/ow.kept.json', out({ x: 0, why: { at: 3 } }));
  w('t/ow.js', "const fs = require('fs'); const t = fs.readFileSync('t/ow-v3.A.json'); fs.writeFileSync('t/ow.kept.json', t); process.stdout.write(t);\n");
  x3 = run(3, 'ow-v3', plan('ow-v3', { methods: { A: { run: ['node', 't/ow.js'], capSeconds: 20, code: ['t/ow.js'], kept: 't/ow.kept.json' }, B: { run: ['node', EMIT3, 't/ow-v3.B.json'], capSeconds: 20, code: [EMIT3] } } }), out({ x: 1 }), out({ x: 1 }));
  red(is(x3.item, V.REFUSED, 'data', 1) && x3.item.why.some((s) => /t\/ow\.kept\.json changed while the methods ran/.test(s)) && x3.item.why.some((s) => /differs from its kept output t\/ow\.kept\.json/.test(s)),
    'Z6 the kept output is read before the methods run, and a pinned file that changed during the run is a fault of the data');
  /* R2.7 */
  const rev1 = (p) => { p.revisions = [{ revision: 1, standing: 'as sealed', controls: { c1: { blocking: false } } }]; };
  const rev2bare = (p) => { p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'later', controls: { c1: { blocking: false } } }]; };
  was(accepted2(rev1) && accepted2(rev2bare) && accepted2((p) => { delete p.sealed; }), 'R2.7 revision 1 may switch a blocking control off, a later revision needs no amendment, and the seal may be left out');
  red(refused(rev1) && refused(rev2bare) && refused((p) => { delete p.sealed; }) && refused((p) => { p.sealed = { file: 'corpus/p.json' }; }), 'Z7 revision 1 changes nothing, a later revision names its amendment, and the plan names its seal with its time');

  console.log('the second read: findings that let an altered record pass --check');
  const nullKeep = { items: [Object.assign(plan('x').items[0], { holds: { all: [['/x', '=', 1], ['/firstBad', '=', null]] }, keep: ['/x', '/firstBad'] })] };
  const NK = out({ x: 1, firstBad: null });
  run(2, 'alt-v2', plan('alt-v2', nullKeep), NK, NK); run(3, 'alt-v3', plan('alt-v3', nullKeep), NK, NK);
  const keep2 = readM('t/alt-v2.record.json'), keep3 = readM('t/alt-v3.record.json');
  ok(check(2, 'alt-v2').status === 0 && check(3, 'alt-v3').status === 0, 'both versions\' records of the same case are intact as written');
  /* R2.8 */
  const alter = (v, n, from, to, kept) => { w('t/' + n + '.record.json', kept); edit('t/' + n + '.record.json', from, to); const s = check(v, n).status; w('t/' + n + '.record.json', kept); return s; };
  was(alter(2, 'alt-v2', '"/firstBad": null', '"/firstBad": 1e999', keep2) === 0 && alter(2, 'alt-v2', '"verdict": "CERTIFIED"', '"verdict": "REFUTED", "verdict": "CERTIFIED"', keep2) === 0,
    'R2.8 a record with 1e999 in place of null, or with a verdict written twice, passes --check');
  red(alter(3, 'alt-v3', '"/firstBad": null', '"/firstBad": 1e999', keep3) === 1 && alter(3, 'alt-v3', '"verdict": "CERTIFIED"', '"verdict": "REFUTED", "verdict": "CERTIFIED"', keep3) === 1 &&
      alter(3, 'alt-v3', '"verdict": "CERTIFIED"', '"verdict":"CERTIFIED"', keep3) === 1, 'Z8 the record is read exactly and compared byte for byte: a number spelt otherwise, a repeated key, a changed space all fail');
  /* R2.9 */
  const r3 = JSON.parse(keep3);
  const stamp = (f) => { const o = JSON.parse(keep3); f(o); w('t/alt-v3.record.json', R.serialize(o)); const s = check(3, 'alt-v3').status; w('t/alt-v3.record.json', keep3); return s; };
  const r2 = JSON.parse(keep2);
  r2.attempt.started = '1999-01-01T00:00:00Z'; r2.attempt.finished = 'not a time'; r2.attempt.methods.A.seconds = -5; r2.attempt.methods.B.stderrTail = 'Traceback: decider B crashed';
  w('t/alt-v2.record.json', JSON.stringify(r2, null, 1) + '\n');
  was(check(2, 'alt-v2').status === 0, 'R2.9 a record whose times are not times, whose seconds are negative and whose finished method carries an invented stderr passes --check');
  w('t/alt-v2.record.json', keep2);
  red(stamp((o) => { o.attempt.finished = 'not a time'; }) === 1 && stamp((o) => { o.attempt.started = o.attempt.finished.replace(/^\d{4}/, '2999'); }) === 1 && stamp((o) => { o.attempt.methods.A.seconds = -5; }) === 1 &&
      stamp((o) => { o.attempt.methods.A.seconds = 99999; }) === 1 && stamp((o) => { o.attempt.methods.B.stderrTail = 'Traceback: decider B crashed'; }) === 1 && stamp(() => {}) === 0,
    'Z9 the stamps are held to their form: times in order, seconds that fit inside the attempt, no stderr tail on a method that finished');
  ok(r3.attempt.earlier.length === 0 && r3.outcomes[0].plan.file === 't/alt-v3.plan.json', 'a first attempt lists no earlier one');

  console.log('the second read: what a plan could reach');
  /* R2.10 */
  const outside = path.join(path.dirname(M), path.basename(M) + '-outside.txt');
  run(2, 'sh-v2', plan('sh-v2', { methods: { A: { run: ['/bin/sh', '-c', 'echo written > ' + outside + '; cat t/sh-v2.A.json'], capSeconds: 20, code: [EMIT2] }, B: { run: ['node', EMIT2, 't/sh-v2.B.json'], capSeconds: 20, code: [EMIT2] } } }), out({ x: 1 }), out({ x: 1 }));
  was(fs.existsSync(outside), 'R2.10 a plan runs a shell that writes outside the repository, and its record pins other code');
  try { fs.unlinkSync(outside); } catch (e) { /* not there */ }
  const cmd = (run0) => (p) => { p.methods.A.run = run0; };
  red(refused(cmd(['/bin/sh', '-c', 'python3 a.py'])) && refused(cmd(['node', '-e', 'console.log(1)'])) && refused(cmd(['python3', '-c', 'print(1)'])) && refused(cmd(['python3', '-I', 'other.py'])) &&
      refused(cmd(['python3', 'a.py', '/etc/hosts'])) && refused(cmd(['python3', 'a.py', '--in=../x.json'])) && refused(cmd(['node', '--require=./x.js', 'a.py'])),
    'Z10 a method runs node or python3 on one of its own code files, with no path outside the repository among its arguments');
  red(spawnSync('node', [path.join(M, EMIT3), '/etc/hosts'], { encoding: 'utf8' }).status === 2 && spawnSync('node', [path.join(M, EMIT3), '../x.json'], { cwd: M, encoding: 'utf8' }).status === 2, 'Z10 the replay helper reads only a file inside the repository');
  /* R2.11 */
  const marker2 = 't/ran-v2.txt', marker3 = 't/ran-v3.txt';
  run(2, 'edit-v2', plan('edit-v2', {}, EMIT2), out({ x: 1 }), out({ x: 1 }));
  const ep = JSON.parse(readM('t/edit-v2.plan.json')); ep.methods.A.run = ['/bin/sh', '-c', 'echo ran > ' + marker2 + '; cat t/edit-v2.A.json']; w('t/edit-v2.plan.json', ep);
  const c2 = check(2, 'edit-v2');
  was(c2.status === 1 && exists(marker2), 'R2.11 checking an old record runs the plan as it now stands, after a pin mismatch');
  w('t/dec.js', "process.stdout.write(require('fs').readFileSync('t/edit-v3.A.json'));\n");
  run(3, 'edit-v3', plan('edit-v3', { methods: { A: { run: ['node', 't/dec.js'], capSeconds: 20, code: ['t/dec.js'] }, B: { run: ['node', EMIT3, 't/edit-v3.B.json'], capSeconds: 20, code: [EMIT3] } } }), out({ x: 1 }), out({ x: 1 }));
  ok(check(3, 'edit-v3').status === 0, 'the third version\'s record of the same case is intact as written');
  w('t/dec.js', "require('fs').writeFileSync('" + marker3 + "', 'ran'); process.stdout.write(require('fs').readFileSync('t/edit-v3.A.json'));\n");
  const c3a = check(3, 'edit-v3');
  const ep3 = JSON.parse(readM('t/edit-v3.plan.json')); ep3.methods.B.capSeconds = 21; w('t/edit-v3.plan.json', ep3);
  const c3b = check(3, 'edit-v3');
  red(c3a.status === 1 && /pin mismatch: t\/dec\.js/.test(c3a.out) && /nothing was run/.test(c3a.out) && c3b.status === 1 && !exists(marker3), 'Z11 after a pin mismatch nothing is run: neither an edited decider nor an edited plan');
  /* R2.12 and R2.20 */
  w('t/amend.json', { amendments: [{ id: 'A1', written: '2026-12-08T01:00:00Z', relativeToResults: 'written after the first run', change: 'method B was changed' }, { id: 'A2', written: '2026-12-08T02:00:00Z', relativeToResults: 'written after the results', change: 'c1 redefined' }] });
  const twoAm = (v) => ({ revisions: [{ revision: 1, standing: 'as amended by A1: method B was changed after the seal', amendment: { file: 't/amend.json', id: 'A1' } },
    { revision: 2, standing: 'as amended by A1 and A2', amendments: [{ file: 't/amend.json', id: 'A1' }, { file: 't/amend.json', id: 'A2' }], controls: { c1: { what: 'c1 as A2 words it' } } }] });
  x2 = run(2, 'am-v2', plan('am-v2', twoAm(2), EMIT2), out({ x: 1 }), out({ x: 1 })); x3 = run(3, 'am-v3', plan('am-v3', twoAm(3)), out({ x: 1 }), out({ x: 1 }));
  was(/the plan as sealed first/.test(x2.rec.plan.bothOutcomes) && x2.rec.outcomes[0].plan === undefined, 'R2.12 and R2.20 the record says the plan as sealed is printed first when it is not, and an outcome does not carry its plan');
  red(/^not assessed: revision 1 already carries A1/.test(x3.rec.plan.asSealed) && /revision 1 first/.test(x3.rec.plan.outcomesPrinted) && x3.rec.outcomes.every((o) => o.plan.file === 't/am-v3.plan.json' && /^[0-9a-f]{64}$/.test(o.plan.sha256)),
    'Z12 the record says in words that the plan as sealed is not assessed, and every outcome carries the plan\'s file and sha256');
  /* R2.13 */
  const inDir = { inputs: ['t'] };
  x2 = run(2, 'dir-v2', plan('dir-v2', inDir, EMIT2), out({ x: 1 }), out({ x: 1 })); x3 = run(3, 'dir-v3', plan('dir-v3', inDir), out({ x: 1 }), out({ x: 1 }));
  was(x2.status === 1 && x2.rec === null && /EISDIR/.test(x2.out), 'R2.13 a pinned input that is a directory ends the recorder with an error, and no record is written');
  red(x3.status === 0 && is(x3.item, V.REFUSED, 'data', 1) && /t is not a regular file/.test(x3.item.why[0]), 'Z13 and is a fault of the data here: a record is written, REFUSED for data');
  /* R2.14 */
  w('t/slow.js', "setTimeout(() => process.stdout.write(require('fs').readFileSync('t/' + process.argv[2] + '.A.json')), 1500);\n");
  const slow = (n, cap) => ({ methods: { A: { run: ['node', 't/slow.js', n], capSeconds: cap, code: ['t/slow.js'] }, B: { run: ['node', EMIT3, 't/' + n + '.B.json'], capSeconds: 20, code: [EMIT3] } } });
  run(2, 'rp-v2', plan('rp-v2', slow('rp-v2', 0.2)), out({ x: 1 }), out({ x: 1 }));
  const first2 = readM('t/rp-v2.record.json');
  run(2, 'rp-v2', plan('rp-v2', slow('rp-v2', 20)), undefined, undefined, ['--replace']);
  was(/"resources"/.test(first2) && !fs.readdirSync(path.join(M, 't')).some((f) => f.startsWith('rp-v2.record.') && f !== 'rp-v2.record.json'), 'R2.14 --replace writes over the earlier refusal and keeps no copy of it');
  run(3, 'rp-v3', plan('rp-v3', slow('rp-v3', 0.2)), out({ x: 1 }), out({ x: 1 }));
  const first3 = readM('t/rp-v3.record.json');
  x3 = run(3, 'rp-v3', plan('rp-v3', slow('rp-v3', 20)), undefined, undefined, ['--replace']);
  const kept1 = exists('t/rp-v3.record.attempt-1.json') && readM('t/rp-v3.record.attempt-1.json');
  const intact = check(3, 'rp-v3').status;
  w('t/rp-v3.record.attempt-1.json', first3.replace('"resources"', '"control"'));
  const broken = check(3, 'rp-v3').status;
  w('t/rp-v3.record.attempt-1.json', first3);
  red(kept1 === first3 && x3.item.verdict === V.CERTIFIED && x3.rec.attempt.earlier.length === 1 && x3.rec.attempt.earlier[0].sha256 === R.sha256(Buffer.from(first3)) && intact === 0 && broken === 1,
    'Z14 --replace keeps the earlier attempt beside the new record, the new record lists it with its sha256, and an altered earlier attempt fails the check');
  /* R2.15 */
  const twoItems = { items: [item({ id: 'T1' }), item({ id: 'T2', agree: ['/y'], holds: ['/y', '=', 1], fails: ['/y', '=', 0], keep: ['/y'] })], composed: [{ id: 'C', statement: 'the conjecture with T1 as its only candidate', refutedIfAnyCertified: ['T1'] }] };
  const rT = { A: fin({ n: 7, x: 0, why: { at: 3 }, y: 1 }), B: fin({ n: 7, x: 0, why: { at: 3 }, y: 0 }) };
  const c2k = R2.assess(loaded(twoItems), 1, rT, []).composed[0], c3k = R.assess(loaded(twoItems), 1, rT, []).composed[0];
  was(c2k.verdict === V.REFUSED && c2k.kind === 'control', 'R2.15 a composed claim whose one item is REFUTED is REFUSED for control, the kind of an item it does not list');
  red(c3k.verdict === V.REFUSED && c3k.kind === 'statement' && c3k.why.some((s) => /T1 is REFUTED/.test(s)) && c3k.why.some((s) => /every listed item is REFUTED/.test(s)), 'Z15 it is REFUSED for statement, with each listed item\'s verdict');
  /* R2.16 */
  const rename = (from, to) => (p) => { p.methods[to] = p.methods[from]; delete p.methods[from]; for (const it of p.items) { it.at[to] = it.at[from]; delete it.at[from]; } for (const c of p.controls) { c.fires[to] = c.fires[from]; delete c.fires[from]; } };
  was(accepted2(rename('A', 'constructor')) && accepted2((p) => { p.controls[0].id = 'toString'; }), 'R2.16 a method named constructor and a control named toString are accepted');
  red(refused(rename('A', 'constructor')) && refused((p) => { p.controls[0].id = 'toString'; }) && refused((p) => { p.items[0].id = 'hasOwnProperty'; }) && refusedBy(R, viaJson(vplan(rename('A', 'PROTO')), /"PROTO"/g, '"__proto__"')),
    'Z16 a name every object already carries is refused, for a method, a control or an item, and so is a key named __proto__');
  /* R2.17 */
  was(R2.get([5, 6], '/length') === 2, 'R2.17 a pointer ending in /length reads the length of a list');
  red(R.get([5, 6], '/length') === undefined && R.get([5, 6], '/01') === undefined && R.get([5, 6], '/1') === 6 && is(one(loaded({ items: [item({ witness: ['/bad/length'] })] }), { A: fin({ n: 7, x: 0, bad: [] }), B: fin({ n: 7, x: 0, bad: [] }) }), V.REFUSED, 'statement', 11),
    'Z17 into a list only an index below its length is a path: an empty list gives no witness of 0');
  /* R2.18 */
  const volRead = (p) => { p.items[0].holds = ['/r/seconds', '=', 4]; };
  was(accepted2(volRead), 'R2.18 an item that holds on a field named like a volatile key is accepted, and that field is never compared');
  red(refused(volRead) && refused((p) => { p.items[0].keep = ['/seconds']; }) && refused((p) => { p.items[0].at = { A: '/seconds/out', B: '/out' }; }) && refused((p) => { p.controls[0].fires.A = ['/seconds', '=', 1]; }),
    'Z18 an item or a control that reads through a volatile key is refused');
  /* R2.19 */
  const six = { out: { n: 7, x: 1, a: 1, b: 1, c: 1, d: 1, e: 1, f: 1 }, ctl: true };
  const moved = { A: fin({ n: 7, x: 1, a: 2, b: 2, c: 2, d: 2, e: 2, f: 2 }), B: fin({ n: 7, x: 0, why: { at: 1 } }) };
  const r19b = one(loaded(Object.assign({ items: [item({ agree: [] })] }, keptA)), moved, [], 1, { A: six }, R2);
  const r19 = one(loaded(Object.assign({ items: [item({ agree: [] })] }, keptA)), moved, [], 1, { A: six });
  was(!/\/out\/e/.test(r19b.why.join(' ')) && !r19b.disagreements, 'R2.19 a refusal names four of six differences and keeps no values for rule 10');
  const d4 = (r19.disagreements || []).find((d) => d.rule === 4), d10 = (r19.disagreements || []).find((d) => d.rule === 10);
  red(d4 && d4.places === 6 && d4.differences.length === 6 && d4.differences.some((d) => d.at === '/out/f' && d.fresh === 2 && d.kept === 1) && /and 2 more/.test(r19.why[0]) &&
      d10 && d10.states.A === 'holds' && d10.states.B === 'fails' && d10.read.A.values['/x'] === 1 && d10.read.B.values['/x'] === 0, 'Z19 every disagreement is kept with both values: six differences of rule 4, and the values rule 10 read');
  /* R2.21 */
  const twice = (p) => { p.methods.B = JSON.parse(JSON.stringify(p.methods.A)); };
  was(accepted2(twice), 'R2.21 two methods that run the same command are accepted as two methods');
  red(refused(twice) && refused((p) => { p.methods.B = { run: ['python3', 'a.py', '--n', '7'], capSeconds: 5, code: ['a.py'] }; }), 'Z21 the same command twice is refused, with or without the interpreter\'s flags');

  console.log('found while closing them');
  const protoRev = viaJson(vplan((p) => { delete p.controls[0].blocking; p.controls.push({ id: 'c2', what: 'a second control', blocking: true, fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } });
    p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'later', amendment: { file: 'a.json', id: 'A1' }, controls: { c1: { PROTO: { blocking: false } } } }]; }), '"PROTO"', '"__proto__"');
  let c1at2 = null;
  try { const revs = R2.validate(protoRev, 'x'); c1at2 = R2.planAt({ plan: protoRev, revisions: revs }, 2).controls.find((c) => c.id === 'c1'); } catch (e) { c1at2 = null; }
  was(c1at2 && c1at2.blocking === false && !Object.keys(c1at2).includes('blocking'), 'a revision that changes a control under a key named __proto__ makes it non-blocking, and no field says so');
  red(refusedBy(R, protoRev), 'Z22 refused here: no part of a plan may carry a key named __proto__');
  red(/repeats the key "x"/.test(R.parseExact('{"x":1,"x":2}').fault) && refusedBy(R, vplan()) === false && throwsPlan(() => { w('t/dup.plan.json', JSON.stringify(plan('dup')).replace('"laneId":', '"laneId":"first","laneId":')); require(path.join(M, 'tools/lib/recorder-v3.js')).loadPlan('t/dup.plan.json'); }, require(path.join(M, 'tools/lib/recorder-v3.js')).PlanError),
    'Z23 a JSON text with a repeated key is not read: a plan is refused');
  x3 = run(3, 'dupout', plan('dupout'), '{"n":7,"x":0,"x":1,"ctl":true}', out({ x: 1 }));
  red(is(x3.item, V.REFUSED, 'control', 3) && /repeats the key/.test(x3.item.why[0]), 'Z23 and an output with a repeated key gives no result');
  x3 = run(3, 'seal', plan('seal'), out({ x: 1 }), out({ x: 1 }));
  red(x3.rec.pins['t/sealed.json'] === R.sha256(fs.readFileSync(path.join(M, 't/sealed.json'))) && x3.rec.pins['instruments/recorder/CONTRACT-v3.md'] !== undefined, 'Z24 the sealed pre-registration and the contract are pinned without being listed as inputs');
  red(refused((p) => { p.items[0].statement.verdict = 'CERTIFIED'; }) && !refused((p) => { p.items[0].statement.source = { file: 'corpus/p.json', field: 'claim 1' }; }), 'Z25 a statement carries its text and its source and nothing else');
  w('t/latin1.A.json', Buffer.from([0x7b, 0x22, 0x6e, 0x22, 0x3a, 0x37, 0x2c, 0x22, 0x73, 0x22, 0x3a, 0x22, 0xff, 0x22, 0x7d]));
  x3 = run(3, 'latin1', plan('latin1'), undefined, out({ x: 1 }));
  red(is(x3.item, V.REFUSED, 'control', 3) && /not UTF-8/.test(x3.item.why[0]), 'Z26 an output that is not UTF-8 gives no result, instead of being read with a replacement character');
  fs.symlinkSync('sealed.json', path.join(M, 't', 'link.json'));
  x3 = run(3, 'link', plan('link', { inputs: ['t/link.json'] }), out({ x: 1 }), out({ x: 1 }));
  red(is(x3.item, V.REFUSED, 'data', 1) && /t\/link\.json is a symbolic link/.test(x3.item.why[0]), 'Z27 a pinned input that is a symbolic link is a fault of the data: a pin is of a file\'s own bytes');
} finally {
  fs.rmSync(M, { recursive: true, force: true });
}

/* ── 3. the pilot's plans ─────────────────────────────────────────────────────────────────────────────────────── */
console.log('the pilot\'s plans, recorded again by the third version');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'recorder-v3-pilot-'));
const verdicts = (rec) => rec.outcomes.map((o) => o.items.map((i) => [i.id, i.verdict, i.kind || null, i.rule]));
try {
  for (const f of ['F0-true-claim', 'F1-disagreeing-decider', 'F2-resource-refusal', 'F3-real-falsifier', 'F4-unit-missed-control']) {
    const o = path.join(tmp, f + '.json');
    const x = spawnSync('node', [path.join(R.ROOT, 'tools/record-lane-v3.js'), 'instruments/recorder/fixtures/' + f + '.plan.json', '--out', o], { cwd: R.ROOT, encoding: 'utf8' });
    const c = spawnSync('node', [path.join(R.ROOT, 'tools/record-lane-v3.js'), '--check', o, '--copy'], { cwd: R.ROOT, encoding: 'utf8' });
    const old = JSON.parse(fs.readFileSync(path.join(R.ROOT, 'instruments/recorder/fixtures', f + '.record.json'), 'utf8'));
    const now = x.status === 0 ? JSON.parse(fs.readFileSync(o, 'utf8')) : null;
    ok(x.status === 0 && c.status === 0 && now && eq(verdicts(now), verdicts(old)), f + ': written and intact, every item with the verdict, kind and rule of the second version\'s record', now ? JSON.stringify(verdicts(now)) : x.stderr.trim());
  }
  const o = path.join(tmp, 'R6.json');
  const x = spawnSync('node', [path.join(R.ROOT, 'tools/record-lane-v3.js'), 'instruments/recorder/fixtures/R6-control-off.plan.json', '--out', o], { cwd: R.ROOT, encoding: 'utf8' });
  const r6 = x.status === 0 ? JSON.parse(fs.readFileSync(o, 'utf8')).outcomes[0].items[0] : {};
  red(is(r6, V.REFUSED, 'control', 7), 'R6 with the control switched off in one decider, the third version refuses for control');
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
const MULT = 'corpus/recorder-pilot/read-2/multiplier-v3.json';
const m3 = JSON.parse(fs.readFileSync(path.join(R.ROOT, MULT), 'utf8')), m2 = JSON.parse(fs.readFileSync(path.join(R.ROOT, 'certs/multiplier-conjecture-2.json'), 'utf8'));
const strip = (rec) => rec.outcomes.map((o) => ({ items: o.items.map((i) => [i.id, i.verdict, i.kind || null, i.rule, i.decided]), controls: o.controls, composed: o.composed }));
ok(m3.format === R.RECORD_FORMAT && eq(strip(m3), strip(m2)) && /^not assessed/.test(m3.plan.asSealed), 'the multiplier lane: the third version\'s copy has the items, decided values, controls and composed row of the second version\'s record, and says the plan as sealed is not assessed',
  m3.outcomes[0].verdicts.certified + ' CERTIFIED');

console.log(`recorder battery, third version: ${pass} pass, ${fail} fail, ${fired}/${reds} red controls fired, ${seen} findings reproduced on the second version`);
process.exit(fail ? 1 : 0);
