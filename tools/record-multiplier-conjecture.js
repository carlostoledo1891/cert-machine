#!/usr/bin/env node
// The record of the exact check of the December 2026 counterexamples to the multiplier conjecture for abelian
// difference sets: certs/multiplier-conjecture.json.
//
//   node tools/record-multiplier-conjecture.js           run both deciders, write the record
//   node tools/record-multiplier-conjecture.js --check   run both deciders again, compare with the record on disk,
//                                                        write nothing
//
// It runs decider A (instruments/diffset/decide.py, python3 -I, standard library, with count.c compiled by cc) and
// decider B (instruments/diffset/decide.mjs, Node, no dependencies), which share no code. It refuses unless each
// fresh run equals its kept output in corpus/multiplier-conjecture field for field (timings and runtime versions
// aside), unless the two deciders agree on every decided item, unless every object's parameters equal the ones the
// papers claim, and unless every red control fired in both. The verdict rule is the pre-registration's
// (corpus/multiplier-conjecture/preregistration.json): CERTIFIED when both agree the claim holds and every control
// fired; REFUTED when both agree it fails; REFUSED otherwise. No program of the papers' authors exists or is run.
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'corpus', 'multiplier-conjecture');
const OUT = path.join(ROOT, 'certs', 'multiplier-conjecture.json');
const CHECK = process.argv.includes('--check');

const rel = (p) => path.relative(ROOT, p);
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const read = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const fail = (msg) => { console.error('REFUSED: ' + msg); process.exit(1); };

// timings and runtime versions vary from run to run; nothing else may
const VOLATILE = new Set(['seconds', 'totalSeconds', 'python', 'node']);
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
function diff(a, b, at, out) {
  if (out.length > 20) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) if (!VOLATILE.has(k)) diff(a[k], b[k], at + '/' + k, out);
  } else if (canon(a) !== canon(b)) out.push(at + ': ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
  return out;
}

// the parameters each paper claims (pre-registration, "objects"); n = k - lambda, l the prime of the hypothesis
const CLAIMS = {
  'E1': { v: 765, k: 192, lambda: 48, n: 144, l: 2, source: 'FKSX, arXiv:2612.09665v1, Section 1 (the explicit set in Z_3^2 x Z_85)', stage: 1 },
  'K(3,2,2)': { v: 765, k: 192, lambda: 48, n: 144, l: 2, source: 'Kölsch, arXiv:2612.07668v1, Theorem 10 with (p, r, m) = (3, 2, 2)', stage: 1 },
  'K(7,2,2)': { v: 28665, k: 3584, lambda: 448, n: 3136, l: 2, source: 'Kölsch, Theorem 10 with (p, r, m) = (7, 2, 2)', stage: 2 },
  'K(3,3,2)': { v: 64260, k: 19773, lambda: 6084, n: 13689, l: 13, source: 'Kölsch, Theorem 10 with (p, r, m) = (3, 3, 2)', stage: 2 },
  'K(3,2,4)': { v: 196605, k: 49152, lambda: 12288, n: 36864, l: 2, source: 'Kölsch, Theorem 10 with (p, r, m) = (3, 2, 4)', stage: 2 },
};
// the red controls, matched by name in each decider's output
const CONTROLS = [
  ['a mutated E1 (one element swapped for one outside it) fails the difference-set check', /^mutated E1/],
  ['Singer {0,1,3,9} in Z_13 is a (13,4,1) difference set with 3 a multiplier', /3 (is )?a multiplier/],
  ['2 is not a multiplier of Singer {0,1,3,9} in Z_13', /2 is not a multiplier/],
  ['K(3,2,2) with the non-generator gamma^5 (order 51) is not a (765,192,48) difference set (fires trivially: R and D are empty, amendment A1.2)', /gamma\^5/],
  ['K(3,2,2) with the non-generator gamma^3 (order 85) is not a (765,192,48) difference set (|R| = 24, |D| = 288; amendment A1.2)', /gamma\^3/],
];

function run(label, cmd, args) {
  const t0 = Date.now();
  let out;
  try { out = execFileSync(cmd, args, { cwd: ROOT, maxBuffer: 64 << 20, stdio: ['ignore', 'pipe', 'inherit'] }); } catch (e) { fail('decider ' + label + ' did not finish: ' + e.message); }
  return { result: JSON.parse(out.toString('utf8')), seconds: (Date.now() - t0) / 1000 };
}

const A = run('A', 'python3', ['-I', 'instruments/diffset/decide.py']);
const B = run('B', 'node', ['instruments/diffset/decide.mjs']);

// each fresh run equals its kept output
for (const [label, fresh, kept] of [['A', A.result, path.join(DIR, 'decider-A.json')], ['B', B.result, path.join(DIR, 'decider-B.json')]]) {
  const d = diff(fresh, read(kept), '', []);
  if (d.length) fail('decider ' + label + ' differs from its kept output ' + rel(kept) + ':\n  ' + d.join('\n  '));
}

const a = A.result, b = B.result;
const objects = [];
for (const [name, claim] of Object.entries(CLAIMS)) {
  const oa = a.objects[name], ob = b.objects[name];
  if (!oa || !ob) fail(name + ' is missing from decider ' + (oa ? 'B' : 'A'));
  for (const k of ['v', 'k', 'lambda', 'n', 'l']) {
    if (oa[k] !== claim[k] || ob[k] !== claim[k]) fail(name + ': ' + k + ' is ' + oa[k] + ' (A) and ' + ob[k] + ' (B), the paper claims ' + claim[k]);
  }
  const decided = {};
  for (const k of ['size', 'isDifferenceSet', 'firstBadDifference', 'hypothesisHolds', 'lIsMultiplier', 'lTranslate', 'multipliers']) {
    if (canon(oa[k]) !== canon(ob[k])) fail(name + ': the deciders disagree on ' + k + ': ' + JSON.stringify(oa[k]) + ' (A) vs ' + JSON.stringify(ob[k]) + ' (B)');
    decided[k] = oa[k];
  }
  const holds = decided.size === claim.k && decided.isDifferenceSet === true && decided.firstBadDifference === null &&
    decided.hypothesisHolds === true && decided.lIsMultiplier === false;
  const fails = decided.isDifferenceSet === false || decided.lIsMultiplier === true || decided.hypothesisHolds === false;
  objects.push({
    name, source: claim.source, stage: claim.stage,
    claimed: { v: claim.v, k: claim.k, lambda: claim.lambda, n: claim.n, l: claim.l },
    decided: {
      size: decided.size, isDifferenceSet: decided.isDifferenceSet, hypothesisHolds: decided.hypothesisHolds,
      lIsMultiplier: decided.lIsMultiplier, orderedDifferencesCounted: claim.k * claim.k, translatesCompared: claim.v,
      ...(decided.multipliers ? { multipliers: decided.multipliers } : {}),
    },
    holds, fails,
  });
}

// E1 against K(3,2,2)
const eqA = a.equivalence && a.equivalence.relation, eqB = b.equivalence && b.equivalence.verdict;
const EQ = { translate: 'translates', translates: 'translates', equal: 'equal', equivalent: 'equivalent', inequivalent: 'inequivalent' };
if (!EQ[eqA] || EQ[eqA] !== EQ[eqB]) fail('the deciders disagree on E1 against K(3,2,2): ' + eqA + ' (A) vs ' + eqB + ' (B)');
const equivalence = { relation: EQ[eqA], translateFoundByB: b.equivalence.translate || null, automorphismsSearchedByB: b.equivalence.automorphismsSearched || null };

// the red controls
const controls = CONTROLS.map(([what, re]) => {
  const ka = Object.keys(a.controls).filter((k) => re.test(k)), kb = Object.keys(b.controls).filter((k) => re.test(k));
  if (ka.length !== 1 || kb.length !== 1) fail('control not found exactly once in each decider: ' + what + ' (A ' + ka.length + ', B ' + kb.length + ')');
  const fa = a.controls[ka[0]].fired === true, fb = b.controls[kb[0]].fired === true;
  return { what, firedA: fa, firedB: fb };
});
const allFired = controls.every((c) => c.firedA && c.firedB);

// the pre-registered verdict rule
for (const o of objects) o.verdict = allFired && o.holds ? 'CERTIFIED' : (allFired && o.fails ? 'REFUTED' : 'REFUSED');
for (const o of objects) { delete o.holds; delete o.fails; }
const count = (v) => objects.filter((o) => o.verdict === v).length;

const fieldsA = a.fields, fieldsB = b.fields;
const pinned = [
  'corpus/multiplier-conjecture/preregistration.json', 'corpus/multiplier-conjecture/amendments.json',
  'corpus/multiplier-conjecture/decider-A.json', 'corpus/multiplier-conjecture/decider-B.json',
  'instruments/diffset/decide.py', 'instruments/diffset/count.c', 'instruments/diffset/decide.mjs',
  'tools/record-multiplier-conjecture.js',
];
const pre = read(path.join(DIR, 'preregistration.json'));

const record = {
  what: 'An exact check of the December 2026 counterexamples to the multiplier conjecture for abelian difference sets (Hall and Ryser, 1951): the explicit set of Feng, Kang, Schmidt and Xiang and four members of Kölsch\'s family, each built from the paper\'s text by two deciders that share no code and decided in integers. Written by tools/record-multiplier-conjecture.js.',
  conjecture: pre.conjecture,
  sources: pre.sources,
  preregistered: pre.registered,
  verdictRule: pre.verdicts,
  objects,
  verdicts: { certified: count('CERTIFIED'), refuted: count('REFUTED'), refused: count('REFUSED') },
  conjectureStatus: count('CERTIFIED') === objects.length
    ? 'false: each of the ' + objects.length + ' objects is an abelian difference set with the claimed parameters and a prime l with l | n and l not dividing v that is not a multiplier'
    : 'not decided here: not every object was certified',
  e1AgainstK322: equivalence,
  controls,
  fields: {
    note: 'each decider chose its own finite fields and generator; the two K(3,3,2) sets are built over different models of GF(13^4)',
    A: fieldsA, B: fieldsB,
  },
  choices: {
    forms: 'both deciders take f_j(u) = a_j . u with a_j the nonzero vectors of F_p^r whose first nonzero coordinate is 1, in lexicographic order, and c_j = 0; Theorem 10 leaves these free, and each choice gives one member of the family',
    B: b.choices || null,
  },
  notDecided: [
    'FKSX\'s other four families (McF^c, Sp, Sp^c, Had) and the infinite families as theorems: the papers\' proofs are prose and are not decided here',
    'no Lean certificate: the decisions are exact integer computations in Python, C and JavaScript',
  ],
  amendments: read(path.join(DIR, 'amendments.json')).amendments.map((x) => ({ id: x.id, written: x.written, change: x.change })),
  seconds: { deciderA: A.seconds, deciderB: B.seconds },
  replayCommand: 'node tools/record-multiplier-conjecture.js --check',
  pins: Object.fromEntries(pinned.map((p) => [p, sha(path.join(ROOT, p))])),
};

if (CHECK) {
  if (!fs.existsSync(OUT)) fail(rel(OUT) + ' does not exist');
  const d = diff(record, read(OUT), '', []);
  if (d.length) fail('the record on disk differs from a fresh run:\n  ' + d.join('\n  '));
  console.log('ok: ' + rel(OUT) + ' re-derived — ' + record.verdicts.certified + ' CERTIFIED, ' + record.verdicts.refuted + ' REFUTED, ' +
    record.verdicts.refused + ' REFUSED; both deciders agree; ' + controls.length + ' controls fired in both (A ' + A.seconds + ' s, B ' + B.seconds + ' s)');
} else {
  fs.writeFileSync(OUT, JSON.stringify(record, null, 1) + '\n');
  console.log('wrote ' + rel(OUT) + ': ' + JSON.stringify(record.verdicts));
}
