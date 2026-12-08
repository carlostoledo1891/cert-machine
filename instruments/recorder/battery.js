#!/usr/bin/env node
/* instruments/recorder/battery.js — the lane recorder's own battery (cert-machine 2.0, pilot 1).

   The recorder (tools/lib/recorder.js) applies a lane's plan to its deciders' outputs: a small condition language
   over JSON pointers, and the eleven ordered rules of instruments/recorder/CONTRACT.md. This battery exercises
   both on plans and runs built in memory: every rule once on the case that owes it, the order of the rules when
   two apply, a revision that changes a control, and the cases where a careless reading would certify.

   The last section holds the faults a reader with no part in writing the recorder found in its first version
   (corpus/recorder-pilot/attempt-1/read.json): each is a red control here, so that it cannot come back unseen.

   No decider is run here. One copy of a fixture record is written to the system's temporary folder and removed.
   The fixtures that run deciders (F0 to F4) and the red controls on altered records (R1 to R6) are in
   tools/record-recorder-pilot.js --check, which has its own battery row.

   Exit: 0 every check held and every red control fired; 1 otherwise.                                              */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const R = require('../../tools/lib/recorder');
const V = require('../verdict');

let pass = 0, fail = 0, reds = 0, fired = 0;
const ok = (c, n, d) => { if (c) { pass++; console.log('  ok   ' + n + (d ? ' — ' + d : '')); } else { fail++; console.error('  FAIL ' + n + (d ? ' — ' + d : '')); } };
const red = (f, n) => { reds++; if (f) { fired++; pass++; console.log('  RED ok  ' + n); } else { fail++; console.error('  RED DID NOT FIRE  ' + n); } };
const throwsPlan = (f) => { try { f(); return false; } catch (e) { return e instanceof R.PlanError; } };
const eq = (a, b) => R.canon(a) === R.canon(b);

/* ── the condition language ───────────────────────────────────────────────────────────────────────────────────── */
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
ok(!R.holds({ all: [['/n', '=', 0], ['/s', '=', 'no']] }, doc) && !R.holds({ any: [] }, doc) && R.holds({ all: [] }, doc), 'all needs every part, any needs one; an empty any holds nothing');
ok(R.diff({ a: 1, seconds: 3, b: [1, 2] }, { a: 1, seconds: 9, b: [1, 2] }, new Set(['seconds'])).length === 0, 'diff leaves the volatile keys out');
ok(eq(R.diff({ a: { b: 1 } }, { a: { b: 2 } }, new Set()), ['/a/b: 1 vs 2']), 'diff names the pointer and both values');
ok(R.diff({ a: [1, 2] }, { a: [1, 2, 3] }, new Set()).length === 1 && R.diff({ a: 1 }, { a: 1, b: null }, new Set()).length === 1, 'diff sees a longer list and a key that one side lacks');

console.log('red controls on the condition language');
red(!R.holds(['/s', '=', 1], doc) && !R.holds(['/n', '=', false], doc) && !R.holds(['/n', '=', null], doc), 'X1 the string "1" is not the number 1; 0 is neither false nor null');
red(!R.holds(['/missing', '=', null], doc) && !R.holds(['/missing', '!=', 5], doc), 'X2 an absent value satisfies neither "=" nor "!=": absence never passes a condition');
red(throwsPlan(() => R.holds(['/n', '>', 0], doc)) && throwsPlan(() => R.holds(['/n', '='], doc)) && throwsPlan(() => R.holds({ every: [] }, doc)) && throwsPlan(() => R.holds(null, doc)), 'X3 an operator or a shape the contract does not name is an error, never a quiet true or false');
red(throwsPlan(() => R.get(doc, 'n')) && throwsPlan(() => R.get(doc, 7)), 'X4 a pointer that does not start with "/" is an error');

/* ── a plan and its runs, in memory ───────────────────────────────────────────────────────────────────────────── */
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
const one = (L, runs, faults, rev, kept) => R.assess(L, rev || 1, runs, faults || [], kept).items[0];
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
r = one(loaded({ methods: { A: { run: ['true'], capSeconds: 5, code: ['none'], kept: 'corpus/kept-A.json' }, B: { run: ['true'], capSeconds: 5, code: ['none'] } } }), { A: fin(GOOD), B: fin(GOOD) }, [], 1, { A: { out: { n: 7, x: 0 }, ctl: true } });
ok(is(r, V.REFUSED, 'control', 4) && /corpus\/kept-A\.json at \/out\/x: 1 vs 0/.test(r.why[0]), 'rule 4: a fresh run differs from its kept output, and the record says where', says(r));
r = one(loaded(), { A: fin({ n: 8, x: 1 }), B: fin({ n: 8, x: 1 }) });
ok(is(r, V.REFUSED, 'statement', 5), 'rule 5: the methods decided another object than the claim binds', says(r));
r = one(loaded(), { A: fin(GOOD), B: fin(BAD) });
ok(is(r, V.REFUSED, 'control', 6) && eq(r.disagreements, [{ at: '/x', values: { A: 1, B: 0 } }]), 'rule 6: the methods disagree, and the record names the field with both values', says(r));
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
const twoRev = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'as amended', controls: { c1: { what: 'the control, redefined', fires: { A: ['/ctl2', '=', true], B: ['/ctl2', '=', true] } } } }];
const runs2 = { A: fin(GOOD, false, { ctl2: true }), B: fin(GOOD, false, { ctl2: true }) };
ok(is(one(loaded({}, twoRev), runs2, [], 1), V.REFUSED, 'control', 7) && is(one(loaded({}, twoRev), runs2, [], 2), V.CERTIFIED, null, 8), 'a revision changes a control: REFUSED for control as sealed, CERTIFIED as amended, from the same runs');
ok(R.assess(loaded({}, twoRev), 2, runs2, []).controls[0].what === 'the control, redefined' && R.assess(loaded({}, twoRev), 1, runs2, []).controls[0].what === 'the planted case is caught', 'each outcome prints the control as its revision words it');
r = one(loaded({ controls: [{ id: 'c1', what: 'informative', blocking: false, fires: { A: ['/ctl', '=', true], B: ['/ctl', '=', true] } }] }), { A: fin(GOOD, false), B: fin(GOOD) });
ok(is(r, V.CERTIFIED, null, 8), 'a control the plan marks as not blocking is reported and does not refuse');
r = one(loaded({ items: [item({ witness: [] })] }), { A: fin(BAD), B: fin(BAD) });
ok(is(r, V.REFUTED, null, 9) && R.canon(r.witness) === R.canon({ '/x': 0 }) && /no witness field/.test(r.witnessIs), 'an item whose plan names no witness field is refuted with its decided values, and the record says so');
r = one(loaded(), { A: fin(BAD), B: fin({ n: 7, x: 0, why: { at: 5 } }) });
ok(is(r, V.REFUTED, null, 9) && eq(r.witness, { '/why': { A: { at: 3 }, B: { at: 5 } } }), 'two methods with different witnesses: both are printed');
r = one(loaded({ items: [item({ agree: [], holds: { A: ['/x', '=', 1], B: ['/y', '=', 'one'] }, fails: { A: ['/x', '=', 0], B: ['/y', '=', 'zero'] }, keep: [], keepAs: { value: { A: '/x', B: '/y' } } })] }), { A: fin(GOOD), B: fin({ n: 7, y: 'one' }) });
ok(is(r, V.CERTIFIED, null, 8) && eq(r.decided, { value: { A: 1, B: 'one' } }), 'two methods that name a value differently are read by a condition each, and both names are printed');
let a = R.assess(loaded({ composed: [{ id: 'C', statement: 'the conjecture', refutedIfAnyCertified: ['T'] }] }), 1, { A: fin(GOOD), B: fin(GOOD) }, []);
ok(a.composed[0].verdict === V.REFUTED && eq(a.composed[0].by, ['T']) && eq(a.verdicts, { certified: 1, refuted: 0, refused: 0, refusedByKind: {} }), 'a composed claim is REFUTED by a certified counterexample, in its own row');
a = R.assess(loaded({ composed: [{ id: 'C', statement: 'the conjecture', refutedIfAnyCertified: ['T'] }] }), 1, { A: fin(GOOD), B: fin(BAD) }, []);
ok(a.composed[0].verdict === V.REFUSED && a.composed[0].kind === 'control' && eq(a.verdicts.refusedByKind, { control: 1 }), 'and it is REFUSED, not left out, when no counterexample is certified');
const words = [V.CERTIFIED, V.REFUTED, V.REFUSED];
ok(words.join() === 'CERTIFIED,REFUTED,REFUSED' && eq(R.KINDS, ['resources', 'statement', 'data', 'control', 'fidelity']), 'the three verdict words come from instruments/verdict.js; the five kinds are the rulebook\'s');

console.log('red controls on the rules');
const never = (row, ...vs) => !vs.includes(row.verdict);
red(never(one(loaded(), { A: fin({ n: 7 }), B: fin({ n: 7 }) }), V.CERTIFIED, V.REFUTED), 'X5 a result that lacks the decided field is neither CERTIFIED nor REFUTED');
red(never(one(loaded(), { A: fin({ x: 1 }), B: fin({ x: 1 }) }), V.CERTIFIED), 'X6 a result that lacks the binding field is not CERTIFIED');
red(never(one(loaded(), { A: fin(GOOD), B: fin(GOOD, false) }), V.CERTIFIED) && never(one(loaded(), { A: fin(BAD), B: fin(BAD, false) }), V.REFUTED), 'X7 with a control down in one method the item is neither CERTIFIED nor REFUTED');
red(never(one(loaded(), { A: fin(GOOD), B: capMet() }), V.CERTIFIED) && never(one(loaded(), { A: fin(BAD), B: noResult() }), V.REFUTED), 'X8 one method alone decides nothing: the other met its cap, or gave no result');
red(never(one(loaded({ items: [item({ agree: [] })] }), { A: fin(BAD), B: fin({ n: 7, x: 2 }) }), V.REFUTED), 'X9 REFUTED needs every method to say fails: one fails, one neither, is REFUSED');
red(never(one(loaded({ items: [item({ holds: { any: [['/x', '=', 1], ['/x', '=', 0]] } })] }), { A: fin(BAD), B: fin(BAD) }), V.CERTIFIED, V.REFUTED), 'X10 a value that fits both the holds and the fails condition is neither CERTIFIED nor REFUTED');
red(never(one(loaded({ controls: [{ id: 'c1', what: 'reads a flag the result lacks', fires: { A: ['/noSuchFlag', '=', true], B: ['/ctl', '=', true] } }] }), { A: fin(GOOD), B: fin(GOOD) }), V.CERTIFIED), 'X11 a control whose flag is absent from the result counts as not fired');
red(throwsPlan(() => one(loaded({}, [{ revision: 1, standing: 'as sealed', controls: { c9: { what: 'x' } } }]), { A: fin(GOOD), B: fin(GOOD) })), 'X12 a revision that changes a control the plan does not have is an error');
red(throwsPlan(() => R.loadPlan('instruments/recorder/CONTRACT.md')) && throwsPlan(() => R.loadPlan('certs/multiplier-conjecture.json')), 'X13 a file that is not a lane plan is refused as a plan');

console.log('red controls from the independent read of the first version');
const plan = (change) => { const p = JSON.parse(JSON.stringify(loaded().plan)); p.record = 'certs/none.json'; if (change) change(p); return p; };
const refusedAsPlan = (change) => throwsPlan(() => R.validate(plan(change), 'a plan in memory'));
ok(!refusedAsPlan(), 'the plan these controls start from is accepted by the loader');
red(refusedAsPlan((p) => { delete p.methods.B; p.items[0].at = { A: '/out' }; p.controls[0].fires = { A: ['/ctl', '=', true] }; }), 'Y1 a plan with one method is refused: one method alone decides nothing');
red(refusedAsPlan((p) => { p.items[0].at = { A: '/out' }; }), 'Y2 an item read in one method only is refused');
red(refusedAsPlan((p) => { p.controls[0].fires = { A: ['/ctl', '=', true] }; }) && refusedAsPlan((p) => { p.controls[0].fires = {}; }), 'Y3 a control with no condition for some method is refused');
red(refusedAsPlan((p) => { p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'as amended', items: { T: { at: {} } } }]; }) &&
    refusedAsPlan((p) => { p.revisions = [{ revision: 1, standing: 'as sealed' }, { revision: 2, standing: 'as amended', controls: { c1: { fires: { A: ['/ctl', '=', true] } } } }]; }), 'Y4 a revision cannot empty an item\'s methods or drop a method from a control: each revision is held to the plan\'s shape');
red(refusedAsPlan((p) => { p.controls[0].guards = []; }) && refusedAsPlan((p) => { p.items[0].holdz = 1; }) && refusedAsPlan((p) => { p.verdict = 'CERTIFIED'; }) &&
    refusedAsPlan((p) => { p.revisions = [{ revision: 1, standing: 'as sealed', methods: { A: { run: ['false'] } } }]; }), 'Y5 a key the contract does not name is an error: a control\'s guards, a misspelt field, a revision that carries methods');
red(refusedAsPlan((p) => { p.methods.A.capSeconds = 0.0004; }) && refusedAsPlan((p) => { p.methods.A.capSeconds = 0; }), 'Y6 a cap that would round to no cap is refused');
red(refusedAsPlan((p) => { p.record = '../outside.json'; }) && refusedAsPlan((p) => { p.record = '/tmp/outside.json'; }) && refusedAsPlan((p) => { p.methods.A.kept = '/etc/hosts'; }) &&
    refusedAsPlan((p) => { p.methods.A.code = ['../../x.py']; }) && refusedAsPlan((p) => { p.inputs = ['../x.json']; }) &&
    refusedAsPlan((p) => { p.revisions = [{ revision: 1, standing: 'as sealed', amendments: [{ file: '../a.json', id: 'A1' }] }]; }), 'Y7 a record, a kept output, a code file, an input or an amendments file outside the repository is refused');
red(refusedAsPlan((p) => { p.revisions = []; }), 'Y8 a plan with an empty list of revisions is refused: no item would get a verdict');
red(refusedAsPlan((p) => { p.items[0].witness = []; p.items[0].keep = []; }), 'Y9 an item with no witness field and nothing to print is refused');
red(R.inexactNumber('{"x":9007199254740993}') === '9007199254740993' && R.inexactNumber('[1,-9007199254740993.0]') === '-9007199254740993.0' && R.inexactNumber('{"x":1e999}') === '1e999' && R.inexactNumber('{"x":4e-999}') === '4e-999',
  'Y10 an integer past 2^53, in either spelling, and a number out of a double\'s range are found before they are rounded');
ok(R.inexactNumber('{"s":"9007199254740993","q":"a\\"9007199254740993","n":9007199254740991,"m":-42,"f":0.1,"z":0.0,"e":1e3,"t":true,"u":null}') === null, 'the same digits inside a string, and every number a double carries, pass');
red(never(one(loaded(), { A: fin({ n: 7, x: 0 }), B: fin({ n: 7, x: 0, why: null }) }), V.REFUTED) && is(one(loaded(), { A: fin({ n: 7, x: 0 }), B: fin({ n: 7, x: 0 }) }), V.REFUSED, 'statement', 11) &&
    is(one(loaded({ items: [item({ agree: [] })] }), { A: fin(BAD), B: fin({ n: 7, x: 0 }) }), V.REFUSED, 'control', 10), 'Y11 a failure with no witness is not a refutation: REFUSED when no method gives one, and when only one does');
r = one(loaded({ items: [item({ agree: ['/x', '/misspelt'] })] }), { A: fin(GOOD), B: fin(GOOD) });
red(is(r, V.REFUSED, 'control', 6) && /no method reports \/misspelt/.test(r.why[0]), 'Y12 an agreement on a field no method reports is REFUSED, not passed as agreed');
r = one(loaded(), { A: capMet(), B: fin({ n: 8, x: 1 }) });
red(is(r, V.REFUSED, 'resources', 2) && r.why.some((w) => /B reports \/n = 8/.test(w)), 'Y13 with one method at its cap, the other method\'s wrong binding is still written among the reasons');
const REC = (decided, stamps) => ({ attempt: Object.assign({ methods: { A: Object.assign({ receipt: { ended: 'finished' } }, stamps ? { seconds: 9, stderrTail: 'x' } : { seconds: 1 }) } }, stamps ? { started: 'later', finished: 'later' } : { started: 'then', finished: 'then' }),
  outcomes: [{ items: [{ decided: { '/search': decided } }] }] });
const differ = (a, b) => R.diff(R.unstamp(a), R.unstamp(b), new Set()).length > 0;
ok(!differ(REC({ finished: false, seconds: 3 }), REC({ finished: false, seconds: 3 }, true)), 'the stamps of the attempt itself (its times, each method\'s seconds and stderr) are set aside');
red(differ(REC({ finished: false, seconds: 3 }), REC({ finished: true, seconds: 3 })) && differ(REC({ finished: false, seconds: 3 }), REC({ finished: false, seconds: 4 })) && differ(REC({ started: 1 }), REC({ started: 2 })),
  'Y14 a decided value under a key named like a stamp (finished, seconds, started) is compared like any other');
const F0 = 'instruments/recorder/fixtures/F0-true-claim.record.json';
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'recorder-battery-'));
const elsewhere = path.join(tmp, 'multiplier-conjecture-2.json');
fs.copyFileSync(path.join(R.ROOT, F0), elsewhere);
let c = R.check(elsewhere);
red(c.failures.length === 1 && /not where its plan writes its record/.test(c.failures[0]) && c.checkedByReceipt === undefined, 'Y15 a record put in another file\'s place fails the check, and nothing is run for it');
const planted = JSON.parse(fs.readFileSync(elsewhere, 'utf8')); planted.plan.file = path.join(tmp, 'x.plan.json');
fs.writeFileSync(elsewhere, JSON.stringify(planted));
c = R.check(elsewhere, { copy: true });
const far = JSON.parse(JSON.stringify(planted)); far.plan.file = '../../x.plan.json'; fs.writeFileSync(elsewhere, JSON.stringify(far));
const c2 = R.check(elsewhere, { copy: true });
const pinned = JSON.parse(fs.readFileSync(path.join(R.ROOT, F0), 'utf8')); pinned.pins['../../outside.txt'] = '0'.repeat(64); fs.writeFileSync(elsewhere, JSON.stringify(pinned));
const c3 = R.check(elsewhere, { copy: true });
fs.rmSync(tmp, { recursive: true, force: true });
red([c, c2, c3].every((x) => x.failures.length === 1 && x.checkedByReceipt === undefined) && /relative to the repository/.test(c.failures[0]) && /outside the repository/.test(c2.failures[0]) && /outside the repository/.test(c3.failures[0]),
  'Y16 a record that names a plan or a pin outside the repository fails the check, and its plan is not run');

console.log(`recorder battery: ${pass} pass, ${fail} fail, ${fired}/${reds} red controls fired`);
process.exit(fail ? 1 : 0);
