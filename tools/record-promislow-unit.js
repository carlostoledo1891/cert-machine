#!/usr/bin/env node
// The record of the exact check of the finite facts behind the claim that the unit conjecture fails over the integers
// (O'Neill and Astra, charlieoneill11/maths-releases df499d7f, a non-trivial unit of Z[P]): certs/promislow-unit.json.
//
//   node tools/record-promislow-unit.js           run both deciders, write the record
//   node tools/record-promislow-unit.js --check   run both deciders again, compare with the record on disk, write
//                                                 nothing
//
// It runs decider A (instruments/promislow/decide.py, python3 -I, standard library) and decider B
// (instruments/promislow/decide.mjs, Node, no dependencies), which share no code. It compares each fresh run with its
// kept output in corpus/promislow-unit field for field (timings and runtime versions aside), compares A with B on
// every field of the decided items D1 to D5, compares what they decided with the values the paper claims (the ones the
// pre-registration lists), and reads the six red controls in both. Every compared field is stored, with both values
// where the deciders differ. The verdict rule is the pre-registration's (corpus/promislow-unit/preregistration.json,
// "verdicts"), with control 2 as amendment A1.1 redefines it: per item, CERTIFIED when A and B agree that it holds and
// every red control fired; REFUTED with the failing value when both agree it fails; REFUSED when they disagree, a
// control does not fire, or a cap is met (one hour per decider).
//
// A check that fails gives a record with REFUSED or REFUTED and the reason. The writer stops without a record only
// when an input is missing or corrupt: a file absent, not JSON, or without its pinned sha256, or no python3 or node.
// The rule itself is tried on every run against a made-up pair of decider outputs (built from the claimed values, not
// from this run) with one thing wrong at a time: each must give the word it names.
// No program of the paper's authors is run; the certificate integral-pair.json is read as data.
//
// exit status: 0 the record was written, or the check holds · 1 --check found a difference · 2 an input is missing
// or corrupt
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const LANE = 'corpus/promislow-unit';
const CERT = LANE + '/sources/integral-pair.json';
const OUT = path.join(ROOT, 'certs', 'promislow-unit.json');
const CHECK = process.argv.includes('--check');
const CAP_SECONDS = 3600;

const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const pins = {};
const inputError = (msg) => { console.error('INPUT ERROR, no record written: ' + msg); process.exit(2); };
function bytes(rel) {
  let b;
  try { b = fs.readFileSync(path.join(ROOT, rel)); } catch (e) { return inputError('cannot read ' + rel + ' (' + (e.code || e.message) + ')'); }
  pins[rel] = sha(b);
  return b;
}
function json(rel) { const t = bytes(rel).toString('utf8'); try { return JSON.parse(t); } catch (e) { return inputError(rel + ' is not JSON: ' + e.message); } }

// timings and runtime versions vary from run to run; nothing else may
const VOLATILE = new Set(['seconds', 'python', 'node', 'runStartedUtc']);
function stable(v) {
  if (Array.isArray(v)) return v.map(stable);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) if (!VOLATILE.has(k)) o[k] = stable(v[k]);
    return o;
  }
  return v;
}
const canon = (v) => JSON.stringify(stable(v));
const copy = (v) => JSON.parse(JSON.stringify(v));
function diff(a, b, at, out) {
  if (out.length > 20) return out;
  const show = (v) => { const t = JSON.stringify(v); return t === undefined ? 'absent' : t.length > 240 ? t.slice(0, 240) + '...' : t; };
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    const keys = Array.isArray(a) ? Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i) : [...new Set([...Object.keys(a), ...Object.keys(b)])];
    for (const k of keys) if (!VOLATILE.has(k)) diff(a[k], b[k], at + '/' + k, out);
  } else if (canon(a) !== canon(b)) out.push(at + ': ' + show(a) + ' vs ' + show(b));
  return out;
}
// the leaves of a decided item: path -> value (an array is one value)
function leaves(v, at, out) {
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const k of Object.keys(v).sort()) { if (!VOLATILE.has(k)) leaves(v[k], at ? at + '/' + k : k, out); }
  else out[at] = v;
  return out;
}
function put(o, at, v) { const p = at.split('/'); let t = o; for (const k of p.slice(0, -1)) t = t[k] = t[k] || {}; t[p[p.length - 1]] = v; return o; }

// ------------------------------------------------------------------------------------------------------ the inputs
const pre = json(LANE + '/preregistration.json');
const amendments = json(LANE + '/amendments.json');
const prov = json(LANE + '/PROVENANCE.json');
for (const f of prov.files) {
  bytes(LANE + '/' + f.file);
  if (pins[LANE + '/' + f.file] !== f.sha256) inputError(LANE + '/' + f.file + ' does not have the sha256 PROVENANCE.json pins');
}
if (!(CERT in pins)) inputError('PROVENANCE.json does not list the certificate');
if (!String(pre.sources).includes(pins[CERT])) inputError('the certificate\'s sha256 is not the one the pre-registration states');
const keptA = json(LANE + '/decider-A.json'), keptB = json(LANE + '/decider-B.json');
for (const f of ['instruments/promislow/decide.py', 'instruments/promislow/decide.mjs', 'tools/record-promislow-unit.js']) bytes(f);

// the values the paper claims, as the pre-registration lists them; each must be in the pre-registration's own text
const D = Object.fromEntries(Object.entries(pre.decided).map(([k, v]) => [k.slice(0, 2), { title: k, text: v }]));
const IDS = ['D1', 'D2', 'D3', 'D4', 'D5'];
if (canon(Object.keys(D).sort()) !== canon(IDS)) inputError('the pre-registration does not decide exactly D1 to D5');
if (!amendments.amendments.some((x) => x.id === 'A1.1')) inputError('amendments.json has no amendment A1.1');
const quoted = (item, s) => { if (!D[item].text.includes(s)) inputError('the pre-registration\'s ' + item + ' does not say "' + s + '": the writer\'s claimed values are not the registered ones'); return s; };
// a polynomial in s over F_3 as the deciders print it: [c0, c1, c2] for c0 + c1 s + c2 s^2
const f27 = (poly) => { const c = [0, 0, 0]; for (const t of poly.split('+').map((x) => x.trim())) { const m = /^(\d*)(s(\^2)?)?$/.exec(t); if (!m || t === '') inputError('cannot read the F_27 value "' + poly + '"'); c[m[2] ? (m[3] ? 2 : 1) : 0] += m[1] === '' ? 1 : Number(m[1]); } return c; };
const is = (expected) => ({ claimed: expected, holds: (v) => canon(v) === canon(expected) });
const nonZero = { claimed: 'non-zero', holds: (v) => (Array.isArray(v) ? v.length > 0 && v.some((x) => x !== 0) : typeof v === 'number' && v !== 0) };
quoted('D1', '64 letters each'); quoted('D1', '20, 16 and 28 occurrences of A1, A2 and B'); quoted('D1', '(80, 64, 112)');
quoted('D4', 'x^-1420 y^-208 z^14 a and x^1419 y^202 z^14 a in u are 2187 and -2187'); quoted('D4', '57 syllables');
quoted('D5', '(11, 16, 1, 12)'); quoted('D5', '(12, 8, 0, 14)'); quoted('D5', 'non-zero in both');
const F27_CLAIM = quoted('D5', '(2s^2, s^2 + 2s + 2, s, 2s)').slice(1, -1).split(',').map((p) => f27(p.trim()));
const CLAIMS = { D1: {}, D2: {}, D3: {}, D4: {}, D5: {} };
Object.assign(CLAIMS.D1, { uIsFreeReductionOf1: is(true), vIsFormalInverseOfU: is(true), lengthU: is(64), lengthV: is(64), 'counts/A1': is(20), 'counts/A2': is(16), 'counts/B': is(28),
  denominatorPowers: is([80, 64, 112]), denominatorPowersAreFourTimesCounts: is(true), phasesMatchSection32: is(true), verticesMatchTable: is(true) });
for (const L of ['A1', 'A2', 'B']) {
  CLAIMS.D2[L + '/NplusNminusEqualsF8'] = is(true); CLAIMS.D2[L + '/NminusNplusEqualsF8'] = is(true);
  for (const s of ['plus', 'minus']) for (const part of ['a', 'b', 'c']) CLAIMS.D2[L + '/lemma4/' + s + '/' + part] = is(true);
}
// D3: the claim is that each congruence holds. alpha and the other primes' powers are the method's bookkeeping, worked
// out here from the pre-registration's wording: X = C^-1 W_i C with C^-1 = (F^4 C^-1) / F^4 and W_i = A_i B A_i^-1
// B^-1, each letter over its own F^4, so each prime's power is 4 times the number of factors that carry it.
const PRIME_OF = { A1: 'F1', A2: 'F2', B: 'F3' };
const BOOKKEEPING = {};
for (const [F, own] of [['F1', 'A1'], ['F2', 'A2'], ['F3', 'B']]) for (const i of [1, 2]) for (const s of ['plus', 'minus']) {
  const at = F + '/W' + i + '/' + s;
  CLAIMS.D3[at + '/holds'] = is(true);
  const power = { F1: 0, F2: 0, F3: 0 };
  power[PRIME_OF[own]] += 4;                                        // C^-1
  for (const letter of ['A' + i, 'B', 'A' + i, 'B']) power[PRIME_OF[letter]] += 4;
  BOOKKEEPING[at + '/alpha'] = power[F];
  for (const G of ['F1', 'F2', 'F3']) BOOKKEEPING[at + '/otherPowers/' + G] = G === F ? 0 : power[G];
}
// D4: the component is z^14 a; both deciders write it [0, 0, 14, 1] (x^0 y^0 z^14, representative 1 of 1, a, b, ab)
Object.assign(CLAIMS.D4, { 'least/x': is(-1420), 'least/y': is(-208), 'least/z': is(14), 'least/r': is('a'), 'least/coefficient': is('2187'),
  'greatest/x': is(1419), 'greatest/y': is(202), 'greatest/z': is(14), 'greatest/r': is('a'), 'greatest/coefficient': is('-2187'), syllables: is(57), productOfGenerators: is([0, 0, 14, 1]) });
Object.assign(CLAIMS.D5, { uAt235mod17: is([11, 16, 1, 12]), uChiAt235mod17: is([12, 8, 0, 14]), uMod3AtF27: is(F27_CLAIM), DAt235mod17: nonZero, DAtF27: nonZero });

// the six red controls of the pre-registration, found by name in each decider's output
const CONTROLS = [
  [/multiplication model/, /^multiplicationModel$/],
  [/changed phase fails/, /^phaseChangedLetterFailsNorm$/],
  [/divisibility routine/, /^divisibilityRoutine$/],
  [/swapped word/, /^swappedWordNotFreeReduction$/],
  [/twelve congruences with A1/, /^congruencesWithChangedPhase$/],
  [/representation is a homomorphism/, /^representationIsHomomorphism$/],
];
if (pre.redControls.length !== CONTROLS.length) inputError('the pre-registration lists ' + pre.redControls.length + ' red controls, the writer knows ' + CONTROLS.length);

// the three clauses of the pre-registered rule a REFUSED can rest on; any other reason is the writer's own and says so
const CLAUSE = { cap: 'a cap is met', disagree: 'they disagree', control: 'a control does not fire', holds: 'deciders A and B agree that it holds and every red control fired', fails: 'both agree it fails' };

// ---------------------------------------------------------------------------------------------------------- the rule
// runA, runB: { result } or { refused, capMet }; kA, kB: the kept outputs; certSha: the pinned certificate
function decide(runA, runB, kA, kB, certSha) {
  const a = runA.result || {}, b = runB.result || {}, bExtra = b.extra || {};

  // what refuses every item: a cap, a decider that did not finish, a fresh run unlike its kept output, a certificate
  // decider B did not read as pinned
  const refusals = [];
  for (const [label, R, kept] of [['A', runA, kA], ['B', runB, kB]]) {
    if (R.refused) { refusals.push({ why: R.refused, clause: R.capMet ? CLAUSE.cap : null }); continue; }
    const d = diff(R.result, kept, '', []);
    if (d.length) refusals.push({ why: 'decider ' + label + '\'s fresh run differs from its kept output ' + LANE + '/decider-' + label + '.json at ' + d.slice(0, 6).join('; '), clause: null });
  }
  if (runB.result && bExtra.refused) refusals.push({ why: 'decider B met its own cap of one hour: ' + JSON.stringify(bExtra.refused), clause: CLAUSE.cap });
  if (runB.result && bExtra.errors) refusals.push({ why: 'decider B reports an error in: ' + Object.keys(bExtra.errors).join(', '), clause: null });
  if (runB.result && (bExtra.D1 || {}).certificateSha256 !== certSha) refusals.push({ why: 'decider B read a certificate with another sha256 than the pinned one', clause: null });

  // control 2 under amendment A1.1, read from the details and not only from the deciders' own flag: for each of A1,
  // A2 and B the changed N+ against the original N- is not F^8 in either order. The product as worded (N+ and N-
  // both changed) is reported beside it and counts neither as firing nor as failing.
  const find = (controls, re) => { const k = Object.keys(controls || {}).filter((x) => re.test(x)); return k.length === 1 ? k[0] : null; };
  const amended = { A: {}, B: {}, firedByDefinitionA: true, firedByDefinitionB: true, asWordedHoldsA: true, asWordedHoldsB: true };
  {
    const ka = find(a.controls, CONTROLS[1][0]), kb = find(b.controls, CONTROLS[1][1]);
    const da = (ka && a.controls[ka].detail) || {}, db = (kb && b.controls[kb].detail) || {};
    const bool = (v) => (typeof v === 'boolean' ? v : null);
    for (const L of ['A1', 'A2', 'B']) {
      const x = da[L] || {}, y = db[L] || {}, xr = x.redefined || {}, xw = x.asWorded || {};
      const fa = { changedNplusTimesOriginalNminusIsF8: bool(xr.mutatedNplusOriginalNminusEqualsF8), originalNminusTimesChangedNplusIsF8: bool(xr.originalNminusMutatedNplusEqualsF8),
        asWordedBothChangedIsF8: typeof xw.NplusNminusEqualsF8 === 'boolean' && typeof xw.NminusNplusEqualsF8 === 'boolean' ? xw.NplusNminusEqualsF8 && xw.NminusNplusEqualsF8 : null };
      const fb = { changedNplusTimesOriginalNminusIsF8: bool(y.mutatedNplusTimesOriginalNminusEqualsF8), originalNminusTimesChangedNplusIsF8: bool(y.originalNminusTimesMutatedNplusEqualsF8), asWordedBothChangedIsF8: bool(y.consistentlyMutatedLetterSatisfies4) };
      amended.A[L] = fa; amended.B[L] = fb;
      if (!(fa.changedNplusTimesOriginalNminusIsF8 === false && fa.originalNminusTimesChangedNplusIsF8 === false)) amended.firedByDefinitionA = false;
      if (!(fb.changedNplusTimesOriginalNminusIsF8 === false && fb.originalNminusTimesChangedNplusIsF8 === false)) amended.firedByDefinitionB = false;
      if (fa.asWordedBothChangedIsF8 !== true) amended.asWordedHoldsA = false;
      if (fb.asWordedBothChangedIsF8 !== true) amended.asWordedHoldsB = false;
    }
  }
  const controls = CONTROLS.map(([reA, reB], i) => {
    const ka = find(a.controls, reA), kb = find(b.controls, reB);
    const ca = ka ? a.controls[ka] : null, cb = kb ? b.controls[kb] : null;
    const row = { control: i + 1, registered: pre.redControls[i], nameInA: ka, nameInB: kb, firedA: !!ca && ca.fired === true, firedB: !!cb && cb.fired === true,
      detailA: ca && ca.detail !== undefined ? stable(ca.detail) : null, detailB: cb && cb.detail !== undefined ? stable(cb.detail) : null };
    if (i === 1) {
      row.amendedBy = 'A1.1';
      row.flagA = row.firedA; row.flagB = row.firedB;
      row.firedA = row.flagA && amended.firedByDefinitionA; row.firedB = row.flagB && amended.firedByDefinitionB;
      row.asAmended = { A: amended.A, B: amended.B };
      row.asWordedInThePreRegistration = { holdsInA: amended.asWordedHoldsA, holdsInB: amended.asWordedHoldsB,
        note: 'N+ and N- both built from the changed phases: N+ N- = F^8 holds for any phases (the paper\'s Lemma 3), so the control as worded cannot fire. Reported; it counts neither as firing nor as failing (amendment A1.1).' };
    }
    if (i === 4) row.note = 'Registered as "recorded either way". The rule here takes the stricter reading of "every red control fired" and asks this one to fire too. The two deciders changed different things: A changes only A1\'s numerators N+ and N-, B also changes C_A1 and F^4 C_A1^-1; the congruences that fail are in each detail and are not the same set.';
    return row;
  });
  const notFired = controls.filter((c) => !(c.firedA && c.firedB)).map((c) => 'control ' + c.control + ' did not fire in ' + [c.firedA ? null : 'A', c.firedB ? null : 'B'].filter(Boolean).join(' and '));

  const items = IDS.map((id) => {
    const la = leaves(a[id] || {}, '', {}), lb = leaves(b[id] || {}, '', {});
    // the one field decider A reports in D4 that decider B reports outside it
    if (id === 'D4') { const pb = ((bExtra.D4 || {}).productOfSyllableGenerators || {}).normalForm; if (pb !== undefined) lb.productOfGenerators = pb; }
    const compared = {}, disagreements = [], onlyInA = {}, onlyInB = {};
    for (const k of [...new Set([...Object.keys(la), ...Object.keys(lb)])].sort()) {
      if (!(k in lb)) onlyInA[k] = la[k];
      else if (!(k in la)) onlyInB[k] = lb[k];
      else if (canon(la[k]) === canon(lb[k])) compared[k] = la[k];
      else disagreements.push({ field: k, A: la[k], B: lb[k] });
    }
    const claims = Object.entries(CLAIMS[id]).map(([field, c]) => ({ field, claimed: c.claimed, decided: field in compared ? compared[field] : null, inBothDeciders: field in la && field in lb, holds: field in compared ? c.holds(compared[field]) : null }));
    const method = [];
    if (id === 'D3') for (const [field, want] of Object.entries(BOOKKEEPING)) if (!(field in compared) || compared[field] !== want) method.push('the bookkeeping at ' + field + ' is ' + JSON.stringify(field in compared ? compared[field] : null) + ', the pre-registered method gives ' + want);
    if (id === 'D4') {
      const counts = compared.letterCountsInSyllables;
      if (!Array.isArray(counts) || counts.length !== 57 || counts.reduce((s, x) => s + x, 0) !== 64) method.push('the syllables do not hold the 64 letters in 57 runs');
    }
    const missing = claims.filter((c) => !c.inBothDeciders).map((c) => c.field);
    const failing = claims.filter((c) => c.holds === false).map((c) => ({ field: c.field, claimed: c.claimed, decided: c.decided }));
    let verdict, clause, why;
    if (refusals.length) { verdict = 'REFUSED'; why = refusals.map((r) => r.why); clause = (refusals.find((r) => r.clause) || {}).clause || null; }
    else if (disagreements.length) { verdict = 'REFUSED'; clause = CLAUSE.disagree; why = disagreements.map((x) => 'the deciders disagree on ' + x.field + ': ' + JSON.stringify(x.A) + ' (A) vs ' + JSON.stringify(x.B) + ' (B)'); }
    else if (missing.length) { verdict = 'REFUSED'; clause = null; why = ['not reported by both deciders: ' + missing.join(', ')]; }
    else if (notFired.length) { verdict = 'REFUSED'; clause = CLAUSE.control; why = notFired; }
    else if (failing.length) { verdict = 'REFUTED'; clause = CLAUSE.fails; why = failing.map((x) => x.field + ' is ' + JSON.stringify(x.decided) + ' in both deciders, the claim is ' + JSON.stringify(x.claimed)); }
    else if (method.length) { verdict = 'REFUSED'; clause = null; why = method; }
    else { verdict = 'CERTIFIED'; clause = CLAUSE.holds; why = ['deciders A and B agree on all ' + Object.keys(compared).length + ' compared fields, the ' + claims.length + ' claimed values hold, and all six red controls fired in both']; }
    return { id, item: D[id].title, registered: D[id].text, verdict, clauseOfTheRegisteredRule: clause, why, failingValues: failing, claims, disagreements, compared, onlyInA, onlyInB };
  });
  return { items, controls, notFired, refusals };
}

// ------------------------------------------------------------------------------------- controls on the rule itself
// A made-up pair of decider outputs in which everything holds, built from the claimed values above and not from this
// run; then one thing wrong at a time. Each control names the verdicts the rule must give.
function fixture() {
  const item = (id) => { const o = {}; for (const [k, c] of Object.entries(CLAIMS[id])) put(o, k, c === nonZero ? (k === 'DAtF27' ? [2, 1, 0] : 1) : copy(c.claimed)); return o; };
  const both = () => {
    const o = Object.fromEntries(IDS.map((id) => [id, item(id)]));
    for (const [k, v] of Object.entries(BOOKKEEPING)) put(o.D3, k, v);
    o.D4.letterCountsInSyllables = Array.from({ length: 57 }, (_, i) => (i < 7 ? 2 : 1));
    return o;
  };
  const letters = (f) => Object.fromEntries(['A1', 'A2', 'B'].map((L) => [L, f()]));
  const A = both();
  A.decider = 'A';
  A.controls = {
    'the multiplication model': { fired: true },
    'a changed phase fails N+ N- = F^8': { fired: true, detail: letters(() => ({ asWorded: { NplusNminusEqualsF8: true, NminusNplusEqualsF8: true }, redefined: { mutatedNplusOriginalNminusEqualsF8: false, originalNminusMutatedNplusEqualsF8: false } })) },
    'the divisibility routine: 2 is not 1 mod F1, 1 + F1^2 is': { fired: true },
    'a swapped word is not the free reduction of (1)': { fired: true },
    'the twelve congruences with A1 built from a changed phase': { fired: true, detail: { failed: [['F3', 'W1', 'plus']] } },
    'the representation is a homomorphism': { fired: true },
  };
  const B = both();
  delete B.D4.productOfGenerators;
  B.controls = {
    multiplicationModel: { fired: true }, divisibilityRoutine: { fired: true }, swappedWordNotFreeReduction: { fired: true }, congruencesWithChangedPhase: { fired: true }, representationIsHomomorphism: { fired: true },
    phaseChangedLetterFailsNorm: { fired: true, detail: letters(() => ({ mutatedNplusTimesOriginalNminusEqualsF8: false, originalNminusTimesMutatedNplusEqualsF8: false, consistentlyMutatedLetterSatisfies4: true })) },
  };
  B.extra = { D1: { certificateSha256: 'the pinned sha256' }, D4: { productOfSyllableGenerators: { normalForm: [0, 0, 14, 1] } } };
  return { A, B };
}
const ALL = (word) => Object.fromEntries(IDS.map((id) => [id, word]));
const only = (id, word) => Object.assign(ALL('CERTIFIED'), { [id]: word });
const RULE_CONTROLS = [
  ['the made-up outputs as they are', () => {}, ALL('CERTIFIED')],
  ['D4: decider A alone gives 2186 for the least coefficient', (f) => { f.A.D4.least.coefficient = '2186'; }, only('D4', 'REFUSED'), CLAUSE.disagree],
  ['D4: both deciders give 2186 for the least coefficient', (f) => { f.A.D4.least.coefficient = f.B.D4.least.coefficient = '2186'; }, only('D4', 'REFUTED'), CLAUSE.fails],
  ['D4: both deciders put the greatest term at x^1418', (f) => { f.A.D4.greatest.x = f.B.D4.greatest.x = 1418; }, only('D4', 'REFUTED'), CLAUSE.fails],
  ['D4: the product of the generators differs between the deciders', (f) => { f.B.extra.D4.productOfSyllableGenerators.normalForm = [0, 0, 14, 3]; }, only('D4', 'REFUSED'), CLAUSE.disagree],
  ['D5: both deciders give (12, 8, 1, 14) modulo 17', (f) => { f.A.D5.uChiAt235mod17 = [12, 8, 1, 14]; f.B.D5.uChiAt235mod17 = [12, 8, 1, 14]; }, only('D5', 'REFUTED'), CLAUSE.fails],
  ['D5: decider B alone gives another value in F_27', (f) => { f.B.D5.uMod3AtF27[2] = [1, 1, 0]; }, only('D5', 'REFUSED'), CLAUSE.disagree],
  ['D5: both deciders find D is zero in F_27', (f) => { f.A.D5.DAtF27 = [0, 0, 0]; f.B.D5.DAtF27 = [0, 0, 0]; }, only('D5', 'REFUTED'), CLAUSE.fails],
  ['D3: both deciders find one congruence fails', (f) => { f.A.D3.F2.W1.minus.holds = f.B.D3.F2.W1.minus.holds = false; }, only('D3', 'REFUTED'), CLAUSE.fails],
  ['D3: both deciders use another power of F than the method gives', (f) => { f.A.D3.F2.W1.minus.alpha = f.B.D3.F2.W1.minus.alpha = 8; }, only('D3', 'REFUSED'), null],
  ['D2: decider A alone finds Lemma 4 (c) fails for B^-1', (f) => { f.A.D2.B.lemma4.minus.c = false; }, only('D2', 'REFUSED'), CLAUSE.disagree],
  ['D1: both deciders count 17 occurrences of A2', (f) => { f.A.D1.counts.A2 = f.B.D1.counts.A2 = 17; }, only('D1', 'REFUTED'), CLAUSE.fails],
  ['D1: decider B does not report the length of v', (f) => { delete f.B.D1.lengthV; }, only('D1', 'REFUSED'), null],
  ['control 3 does not fire in decider B', (f) => { f.B.controls.divisibilityRoutine.fired = false; }, ALL('REFUSED'), CLAUSE.control],
  ['control 2: decider A\'s flag says fired, its detail says the changed N+ times the original N- is F^8 for A2', (f) => { f.A.controls['a changed phase fails N+ N- = F^8'].detail.A2.redefined.mutatedNplusOriginalNminusEqualsF8 = true; }, ALL('REFUSED'), CLAUSE.control],
  ['control 2 is absent from decider B', (f) => { delete f.B.controls.phaseChangedLetterFailsNorm; }, ALL('REFUSED'), CLAUSE.control],
  ['control 5 does not fire in decider A', (f) => { f.A.controls['the twelve congruences with A1 built from a changed phase'].fired = false; }, ALL('REFUSED'), CLAUSE.control],
  ['a control does not fire and both deciders give 2186: refused, not refuted', (f) => { f.A.D4.least.coefficient = f.B.D4.least.coefficient = '2186'; f.A.controls['the multiplication model'].fired = false; }, ALL('REFUSED'), CLAUSE.control],
  ['decider A meets the cap', (f) => { f.runA = { refused: 'decider A met the cap of one hour', capMet: true }; }, ALL('REFUSED'), CLAUSE.cap],
  ['decider B says it met its own cap', (f) => { f.B.extra.refused = { D3: 'REFUSED: the one-hour cap was reached during this step' }; }, ALL('REFUSED'), CLAUSE.cap],
  ['decider B does not finish', (f) => { f.runB = { refused: 'decider B did not finish (exit 1)' }; }, ALL('REFUSED'), null],
  ['decider A\'s fresh run differs from its kept output', (f) => { f.keptA = copy(f.A); f.keptA.D5.DAt235mod17 = 2; }, ALL('REFUSED'), null],
  ['decider B read another certificate', (f) => { f.B.extra.D1.certificateSha256 = 'another sha256'; }, ALL('REFUSED'), null],
].map(([control, mutate, mustGive, clause]) => {
  const f = fixture();
  mutate(f);
  const got = decide(f.runA || { result: f.A }, f.runB || { result: f.B }, f.keptA || copy(f.A), f.keptB || copy(f.B), 'the pinned sha256');
  const gave = Object.fromEntries(got.items.map((o) => [o.id, o.verdict]));
  const clauses = [...new Set(got.items.filter((o) => o.verdict !== 'CERTIFIED').map((o) => o.clauseOfTheRegisteredRule))];
  const row = { control, mustGive, gave, fired: canon(gave) === canon(mustGive) && (clause === undefined || canon(clauses) === canon([clause])) };
  if (clause !== undefined) { row.mustRestOn = clause === null ? 'no clause of the registered rule: the writer\'s own reason' : clause; row.restedOn = clauses; }
  return row;
});
const ruleBroken = RULE_CONTROLS.filter((c) => !c.fired).map((c) => c.control);

// ------------------------------------------------------------------------------------------------- the two deciders
function run(label, cmd, args) {
  const t0 = Date.now();
  const r = spawnSync(cmd, args, { cwd: ROOT, maxBuffer: 256 << 20, timeout: CAP_SECONDS * 1000, killSignal: 'SIGKILL', encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const seconds = (Date.now() - t0) / 1000;
  if (r.error && r.error.code === 'ENOENT') inputError(cmd + ' is not on this machine');
  if (r.error && r.error.code === 'ETIMEDOUT') return { refused: 'decider ' + label + ' met the cap of one hour', capMet: true, seconds };
  if (r.error || r.status !== 0) return { refused: 'decider ' + label + ' did not finish (' + (r.error ? r.error.code || r.error.message : r.status === null ? 'signal ' + r.signal : 'exit ' + r.status) + '): ' + String(r.stderr || '').trim().split('\n').slice(-2).join(' | ').slice(0, 400), seconds };
  try { return { result: JSON.parse(r.stdout), seconds }; } catch (e) { return { refused: 'decider ' + label + ' did not print JSON', seconds }; }
}
const A = run('A', 'python3', ['-I', 'instruments/promislow/decide.py', CERT]);
const B = run('B', 'node', ['instruments/promislow/decide.mjs']);
const got = decide(A, B, keptA, keptB, pins[CERT]);
const items = got.items;
if (ruleBroken.length) for (const o of items) { o.verdict = 'REFUSED'; o.clauseOfTheRegisteredRule = null; o.why = ['a control on this writer\'s own rule did not fire: ' + ruleBroken.join('; ')].concat(o.why); }

// ---------------------------------------------------------------------------------------------------- the record
const count = (v) => items.filter((o) => o.verdict === v).length;
const allCertified = count('CERTIFIED') === items.length;
const verdictOf = (id) => items.find((o) => o.id === id).verdict;
const bExtra = (B.result || {}).extra || {};
const finished = !A.refused && !B.refused && !bExtra.refused && A.seconds < CAP_SECONDS && B.seconds < CAP_SECONDS;
const bD3 = bExtra.D3 || {};
// Both outcomes are printed. Under the registered wording control 2 builds N+ and N- from the same changed phases, and
// the product is then F^8 for any phases, so the control cannot fire; the registered rule gives REFUSED when a control
// does not fire. The amended control (A1.1, written after the results) is the one the verdicts above use.
const c2 = got.controls[1].asWordedInThePreRegistration;
const c2FiredAsWorded = !(c2.holdsInA === true && c2.holdsInB === true);
const asSealed = {
  control2FiredAsWorded: c2FiredAsWorded,
  byItem: Object.fromEntries(items.map((o) => [o.id, c2FiredAsWorded ? o.verdict : 'REFUSED'])),
  kind: c2FiredAsWorded ? null : 'control',
  why: c2FiredAsWorded ? 'control 2 fired as worded, so the sealed rule and the amended rule give the same words'
    : 'control 2 as worded did not fire in either decider (N+ N- = F^8 held with both built from the changed phases), and the registered rule gives REFUSED when a control does not fire; the items themselves were decided and agree',
};
const record = {
  what: 'An exact check of the finite facts behind the claim that the unit conjecture fails over the integers (O\'Neill and Astra, 27 November 2026: a non-trivial unit of Z[P], P the Promislow group): the word, the three letters, the twelve congruences of Lemma 9, the two extreme coefficients and the images modulo 17 and in F_27, each decided in exact integers by two deciders that share no code. Written by tools/record-promislow-unit.js.',
  claim: pre.claim,
  sources: pre.sources,
  certificateSha256: pins[CERT],
  preregistered: pre.registered,
  amendedBy: amendments.amendments.map((x) => x.id),
  verdictRule: pre.verdicts,
  model: pre.model,
  deciders: pre.deciders,
  verdicts: { certified: count('CERTIFIED'), refuted: count('REFUTED'), refused: count('REFUSED'), byItem: Object.fromEntries(items.map((o) => [o.id, o.verdict])),
    standing: 'under the pre-registration as amended by A1.1, which was written after the results (corpus/promislow-unit/amendments.json says in what order)',
    underThePreRegistrationAsSealed: asSealed },
  claimAsAWhole: allCertified
    ? 'the finite inputs of the proof CERTIFIED (D1 to D5), with the algebraic steps read, not computed: Lemmas 7 and 8, the assembly of Theorem 6, and the grading argument inside Proposition 10(a). This is not a certificate that the unit conjecture fails over the integers: it certifies the five finite facts the paper\'s proof rests on.'
    : 'the finite inputs of the proof NOT all certified: ' + items.filter((o) => o.verdict !== 'CERTIFIED').map((o) => o.id + ' ' + o.verdict).join(', '),
  items,
  controls: { allSixFiredInBothDeciders: got.notFired.length === 0, notFired: got.notFired, rows: got.controls },
  refusals: got.refusals,
  ruleControls: { what: 'the writer\'s rule tried on a made-up pair of decider outputs (built from the claimed values, not from this run) with one thing wrong at a time', fired: RULE_CONTROLS.filter((c) => c.fired).length, of: RULE_CONTROLS.length, rows: RULE_CONTROLS },
  expectations: Object.entries(pre.expectations).map(([statement, probability]) => ({ statement, probability,
    outcome: IDS.includes(statement.slice(0, 2)) ? (verdictOf(statement.slice(0, 2)) === 'CERTIFIED' ? true : verdictOf(statement.slice(0, 2)) === 'REFUTED' ? false : null) : /finish under an hour/.test(statement) ? finished : null })),
  reportedByDeciderBOnly: stable({
    note: 'Not compared with decider A, so not part of any verdict; kept as witnesses a reader will ask for.',
    model: bExtra.model ? { translationVectorsAsStatedInPaper: bExtra.model.translationVectorsAsStatedInPaper, tableProductEqualsAffineComposition: bExtra.model.tableProductEqualsAffineComposition, pairsCompared: bExtra.model.pairsCompared } : null,
    D1: bExtra.D1 || null,
    D3exactPowerOfFDividingXminus1: Object.fromEntries(Object.entries(bD3).flatMap(([F, o]) => Object.entries(o || {}).flatMap(([W, o2]) => ['plus', 'minus'].filter((s) => o2 && o2[s]).map((s) => [F + '/' + W + '/' + s, o2[s].exactValuationOfXminus1])))),
    D4: bExtra.D4 ? { syllablesAlternate: bExtra.D4.syllablesAlternate, firstAndLastSyllableVertex: bExtra.D4.firstAndLastSyllableVertex, extremeTermsOfNumeratorQ: bExtra.D4.extremeTermsOfNumeratorQ, extremeTermsOfD: bExtra.D4.extremeTermsOfD } : null,
    D5: bExtra.D5 || null,
    twelveCongruencesWithAllThreeLettersChanged: bExtra.congruencesAllLettersMutated === undefined ? null : bExtra.congruencesAllLettersMutated,
  }),
  notDecided: [
    pre.notDecided,
    'D3 decides the twelve congruences of Lemma 9. That they put u and v in Z[P] is Lemmas 7 and 8 and the proof of Theorem 6: read, not computed here.',
    'D4 follows the paper\'s proof of Proposition 10(a): the lexicographic extreme terms of the 57 screw coefficients and of D are computed and multiplied. That the component of u in degree z^14 a is the product of the screw parts (the grading by the infinite dihedral group), and that the quotient by D is exact, are the paper\'s argument: read. The component itself is not expanded.',
    'uv = vu = 1 is not expanded: v is the formal inverse of u\'s word, so it holds in the localisation by construction, and integrality is the theorem.',
    'That u is not a signed group element follows from D4 or from D5 by the paper\'s closing line: read.',
    'No Lean: the authors\' Lean development is not built or checked here, and these checks have no Lean certificate. The decisions are exact integer computations in Python and JavaScript.',
  ],
  amendments: amendments.amendments.map((x) => ({ id: x.id, written: x.written, relativeToResults: x.relativeToResults, change: x.change })),
  capSecondsPerDecider: CAP_SECONDS,
  seconds: { deciderA: A.seconds, deciderB: B.seconds },
  runtimes: { python: (A.result || {}).python || null, node: bExtra.node || null },
  replayCommand: 'node tools/record-promislow-unit.js --check',
  pins,
};

const rel = (p) => path.relative(ROOT, p);
const firedInBoth = got.controls.filter((c) => c.firedA && c.firedB).length;
const line = record.verdicts.certified + ' CERTIFIED, ' + record.verdicts.refuted + ' REFUTED, ' + record.verdicts.refused + ' REFUSED (' + items.map((o) => o.id + ' ' + o.verdict).join(', ') + '); ' +
  firedInBoth + ' of ' + got.controls.length + ' red controls fired in both deciders (control 2 as amended by A1.1, after the results; as sealed: ' +
  (c2FiredAsWorded ? 'the same words' : 'REFUSED for control, every item') + '); ' + record.ruleControls.fired + ' of ' + record.ruleControls.of + ' rule controls fired; ' +
  Object.keys(pins).length + ' files pinned (A ' + A.seconds + ' s, B ' + B.seconds + ' s)';
if (CHECK) {
  if (!fs.existsSync(OUT)) { console.error('REFUSED: ' + rel(OUT) + ' does not exist'); process.exit(1); }
  let kept;
  try { kept = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { inputError(rel(OUT) + ' is not JSON'); }
  const d = diff(copy(record), kept, '', []);
  if (d.length) { console.error('REFUSED: the record on disk differs from a fresh run (fresh vs on disk):\n  ' + d.join('\n  ')); process.exit(1); }
  console.log('ok: ' + rel(OUT) + ' re-derived — ' + line);
} else {
  fs.writeFileSync(OUT, JSON.stringify(record, null, 1) + '\n');
  console.log('wrote ' + rel(OUT) + ': ' + line);
}
