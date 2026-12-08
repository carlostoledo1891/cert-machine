#!/usr/bin/env node
/* tools/record-recorder-pilot.js — the record of pilot 1 of cert-machine 2.0: certs/recorder-pilot-1.json.

   node tools/record-recorder-pilot.js           decide every claim of the pre-registration, write the record
   node tools/record-recorder-pilot.js --check   decide them again, compare with the record on disk, write nothing

   The pre-registration is corpus/recorder-pilot/preregistration.json, sealed before the recorder existed. Its claims:
     P1  the lane recorder's record of the multiplier lane (certs/multiplier-conjecture-2.json, written by
         tools/record-lane.js) agrees with the 1.x record on a named list of fields;
     P2  the 1.x check still exits 0 and the old bytes are the bytes of the seal (the listed files are hashed on
         every run; the list of every tracked file that changed is read from git once, when the record is written);
     F0  a calibration, and F1 to F4, four records the 1.x writers cannot write: a disagreeing decider, a resource
         refusal, a real falsifier, the unit lane's missed control on its real outputs;
     R1 to R6, six red controls. One that does not fire makes every item REFUSED for control.
   This file holds the comparison of P1 and the expectations of F0 to F4. Both were written before the recorder
   first ran on the multiplier plan (15:50 UTC on 8 December 2026) and were not changed after it; after that run P2
   gained its one reading of git and red control R3 a message that does not carry a run time. No commit separates
   the two moments: this is the session's account. The recorder itself is tools/lib/recorder.js.

   TWO VERSIONS OF THE RECORDER. After the first version had passed everything here, a reader with no part in
   writing it found seventeen faults and one silence of the contract (corpus/recorder-pilot/attempt-1/read.json).
   The recorder was corrected and run on the multiplier plan a second time. This record is about the second
   version. It also reads the first run from its kept record, compares it on the same fields, and says whether any
   item's verdict differs between the two versions. What changed in this file with the second version: the altered
   copies of R1 to R4 are checked as copies, and under --check the hashes at the seal are compared with git.

   Exit: 0 the record was written, or it re-derives; 1 it does not re-derive or could not be written. What was
   decided is in the record.                                                                                         */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');
const R = require('./lib/recorder');
const V = require('../instruments/verdict');

const ROOT = R.ROOT;
const OUT = 'certs/recorder-pilot-1.json';
const PRE = 'corpus/recorder-pilot/preregistration.json';
const CONTRACT = 'instruments/recorder/CONTRACT.md';
const OLD = 'certs/multiplier-conjecture.json';
const NEW = 'certs/multiplier-conjecture-2.json';
const UNIT = 'certs/promislow-unit.json';
const FIX = 'instruments/recorder/fixtures/';
const SEAL_COMMIT = '88e59312';
const FIRST = 'corpus/recorder-pilot/attempt-1/';        // the first version's bytes and records, kept
const READING = FIRST + 'read.json';
/* the files P2 sets aside, in its own words: the two tables, the page of state, the rulebook and its two copies */
const BOOKKEEPING = ['tools/batteries.js', 'tools/certs-shelf.js', 'HANDOFF.md', 'rules/rules.json', 'RULES.md', 'CLAUDE.md'];
const CHECK = process.argv.includes('--check');
const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const shaFile = (rel) => R.sha256(fs.readFileSync(path.join(ROOT, rel)));
const NONE = new Set();
const same = (a, b) => R.canon(a, NONE) === R.canon(b, NONE);

/* ── P1: the two records of the multiplier lane, field by field as the pre-registration lists them ─────────────── */
const OBJECTS = ['E1', 'K(3,2,2)', 'K(7,2,2)', 'K(3,3,2)', 'K(3,2,4)'];
const SEVEN = ['corpus/multiplier-conjecture/preregistration.json', 'corpus/multiplier-conjecture/amendments.json',
  'corpus/multiplier-conjecture/decider-A.json', 'corpus/multiplier-conjecture/decider-B.json',
  'instruments/diffset/decide.py', 'instruments/diffset/count.c', 'instruments/diffset/decide.mjs'];
function compareP1(oldRec, newRec) {
  const diffs = []; let compared = 0;
  const eq = (what, a, b) => { compared++; if (!same(a, b)) diffs.push(what + ': ' + JSON.stringify(a) + ' (1.x) vs ' + JSON.stringify(b) + ' (recorder)'); };
  const o = newRec.outcomes[0];
  for (const name of OBJECTS) {
    const was = oldRec.objects.find((x) => x.name === name), is = o.items.find((x) => x.id === name);
    if (!was || !is) { compared++; diffs.push(name + ' is missing from ' + (was ? 'the recorder\'s record' : 'the 1.x record')); continue; }
    eq(name + ' verdict', was.verdict, is.verdict);
    const d = is.decided || {};
    for (const k of ['v', 'k', 'lambda', 'n', 'l']) eq(name + ' claimed ' + k, was.claimed[k], d['/' + k]);
    for (const k of ['size', 'isDifferenceSet', 'hypothesisHolds', 'lIsMultiplier']) eq(name + ' decided ' + k, was.decided[k], d['/' + k]);
    eq(name + ' decided multipliers', was.decided.multipliers === undefined ? null : was.decided.multipliers, d['/multipliers'] === undefined ? null : d['/multipliers']);
  }
  for (const k of ['certified', 'refuted', 'refused']) {
    /* the 1.x record counts its five objects; the recorder's outcome also holds the informative item on E1 and K(3,2,2) */
    const n = o.items.filter((x) => OBJECTS.includes(x.id) && x.verdict === { certified: V.CERTIFIED, refuted: V.REFUTED, refused: V.REFUSED }[k]).length;
    eq('count ' + k, oldRec.verdicts[k], n);
  }
  oldRec.controls.forEach((c, i) => {
    const is = o.controls[i];
    if (!is) { compared++; diffs.push('control row ' + (i + 1) + ' is missing from the recorder\'s record'); return; }
    eq('control ' + (i + 1) + ' wording', c.what, is.what);
    eq('control ' + (i + 1) + ' fired in A', c.firedA, is.fired.A);
    eq('control ' + (i + 1) + ' fired in B', c.firedB, is.fired.B);
  });
  eq('number of control rows', oldRec.controls.length, o.controls.length);
  const rel = o.items.find((x) => x.id === 'E1 against K(3,2,2)');
  eq('E1 against K(3,2,2) is "translates"', oldRec.e1AgainstK322.relation === 'translates', !!rel && rel.verdict === V.CERTIFIED);
  const conj = (o.composed || []).find((x) => x.id === 'the multiplier conjecture');
  eq('the conjecture is said false', /^false: /.test(oldRec.conjectureStatus), !!conj && conj.verdict === V.REFUTED);
  for (const f of SEVEN) eq('pin of ' + f, oldRec.pins[f], newRec.pins[f]);
  for (const m of ['A', 'B']) eq('fresh run of ' + m + ' against its kept output', 'equal outside the volatile keys', ((newRec.attempt.methods[m] || {}).keptOutput || {}).fresh);
  return { compared, diffs };
}

/* ── F0 to F4: what the pre-registration expects of each fixture ───────────────────────────────────────────────── */
const FIXTURES = [
  ['F0', 'F0-true-claim', 'a calibration: a true toy claim', [{ T1: [V.CERTIFIED, null] }]],
  ['F1', 'F1-disagreeing-decider', 'a disagreeing decider', [{ T1: [V.REFUSED, 'control'] }]],
  ['F2', 'F2-resource-refusal', 'a resource refusal', [{ T1: [V.REFUSED, 'resources'] }]],
  ['F3', 'F3-real-falsifier', 'a real falsifier', [{ T1: [V.REFUTED, null] }]],
  ['F4', 'F4-unit-missed-control', 'the unit lane\'s missed control, on its real outputs', [{ D2: [V.REFUSED, 'control'] }, { D2: [V.CERTIFIED, null] }]],
];
function decideFixture([id, name, what, expected]) {
  const file = FIX + name + '.record.json';
  const row = { id, what, record: file, expected: expected.map((e, i) => ({ revision: i + 1, items: Object.fromEntries(Object.entries(e).map(([k, [v, kind]]) => [k, kind ? v + ', ' + kind : v])) })) };
  if (!fs.existsSync(path.join(ROOT, file))) return Object.assign(row, { verdict: V.REFUSED, kind: 'data', why: ['the fixture record ' + file + ' does not exist: write it with node tools/record-lane.js ' + FIX + name + '.plan.json'] });
  const { failures, record, checkedByReceipt } = R.check(file);
  row.intact = failures.length === 0;
  if (checkedByReceipt && checkedByReceipt.length) row.checkedByReceipt = checkedByReceipt;
  const wrong = [];
  if (record && record.outcomes) {
    row.observed = record.outcomes.map((o) => ({ revision: o.revision, standing: o.standing, items: Object.fromEntries(o.items.map((x) => [x.id, x.kind ? x.verdict + ', ' + x.kind : x.verdict])) }));
    if (record.outcomes.length !== expected.length) wrong.push('the record has ' + record.outcomes.length + ' outcomes, ' + expected.length + ' expected');
    expected.forEach((e, i) => { for (const [k, [v, kind]] of Object.entries(e)) {
      const got = ((record.outcomes[i] || {}).items || []).find((x) => x.id === k) || {};
      if (got.verdict !== v || (got.kind || null) !== kind) wrong.push('revision ' + (i + 1) + ', ' + k + ': ' + got.verdict + (got.kind ? ', ' + got.kind : '') + ' where ' + v + (kind ? ', ' + kind : '') + ' was expected');
    } });
    if (id === 'F1') { const it = record.outcomes[0].items[0]; if (!(it.disagreements && it.disagreements.length && it.disagreements.every((d) => d.values && 'A' in d.values && 'B' in d.values))) wrong.push('the record does not name the fields in disagreement with both values'); }
    if (id === 'F2' && !(checkedByReceipt || []).includes('B')) wrong.push('the check ran the method that met its cap again');
    if (id === 'F3') { const w = record.outcomes[0].items[0].witness || {}; if (!w['/result/firstBadDifference']) wrong.push('the refutation carries no witness'); else row.witness = w; }
    if (id === 'F4') {
      const u = read(UNIT).verdicts;
      row.unitRecord = { file: UNIT, asSealed: u.underThePreRegistrationAsSealed.byItem.D2 + ', ' + u.underThePreRegistrationAsSealed.kind, asAmended: u.byItem.D2 };
      if (u.underThePreRegistrationAsSealed.byItem.D2 !== record.outcomes[0].items[0].verdict || u.underThePreRegistrationAsSealed.kind !== record.outcomes[0].items[0].kind) wrong.push('the sealed outcome differs from the unit record\'s');
      if (u.byItem.D2 !== (record.outcomes[1] || { items: [{}] }).items[0].verdict) wrong.push('the amended outcome differs from the unit record\'s');
    }
  }
  if (!row.intact) wrong.push('the fixture record is not intact: ' + failures.slice(0, 3).join('; '));
  row.verdict = wrong.length ? V.REFUTED : V.CERTIFIED;
  if (wrong.length) row.why = wrong;
  return row;
}

/* ── R1 to R6: red controls, each on a temporary copy; no tracked file is touched ──────────────────────────────── */
function redControls(oldRec, newRec) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'recorder-pilot-'));
  const altered = (name, change) => {
    const rec = read(FIX + name + '.record.json'); change(rec);
    const f = path.join(tmp, name + '.json'); fs.writeFileSync(f, JSON.stringify(rec, null, 1) + '\n');
    return R.check(f, { copy: true }).failures;
  };
  const rows = [];
  const add = (id, what, fired, seen) => rows.push({ id, what, fired: fired === true, seen: seen === undefined ? null : String(seen).slice(0, 200) });
  let f;
  f = altered('F0-true-claim', (r) => { r.outcomes[0].items[0].decided['/result/size'] = 5; });
  add('R1', 'a copy of the F0 record with one decided value changed fails --check', f.length > 0, f[0]);
  f = altered('F1-disagreeing-decider', (r) => { const it = r.outcomes[0].items[0]; it.verdict = V.CERTIFIED; delete it.kind; delete it.why; delete it.disagreements; r.outcomes[0].verdicts = { certified: 1, refuted: 0, refused: 0, refusedByKind: {} }; });
  add('R2', 'a copy of the F1 record with its verdict changed from REFUSED to CERTIFIED fails --check', f.length > 0, f[0]);
  f = altered('F2-resource-refusal', (r) => { r.attempt.methods.B.receipt.capSeconds = 60; });
  const f3b = altered('F2-resource-refusal', (r) => { r.attempt.methods.B.receipt.ended = 'finished'; });
  /* the elapsed time of a fresh run differs from run to run, so the message kept is the one that names how the method ended */
  const ended = f3b.find((x) => /\/receipt\/ended: /.test(x));
  add('R3', 'a copy of the F2 record with its receipt changed (the cap, or how the method ended) fails --check', f.length > 0 && !!ended, f[0] + ' | ' + ended);
  const pinned = FIX + 'toy-a.py';
  f = altered('F0-true-claim', (r) => { r.pins[pinned] = '0'.repeat(64); });
  add('R4', 'a copy of a record with one pin changed fails --check and the message names the file', f.some((x) => /^pin mismatch: /.test(x) && x.includes(pinned)), f.find((x) => /^pin mismatch/.test(x)));
  const flipped = JSON.parse(JSON.stringify(oldRec)); flipped.objects[2].verdict = V.REFUSED;
  const d = newRec ? compareP1(flipped, newRec).diffs : [];
  add('R5', 'against a copy of the 1.x multiplier record with one verdict flipped, the comparison of P1 reports a difference', d.length === 1 && /K\(7,2,2\) verdict/.test(d[0]), d[0]);
  const r6 = R.record(FIX + 'R6-control-off.plan.json').record.outcomes[0].items[0];
  add('R6', 'the F0 plan run with a decider whose control is switched off gives REFUSED, kind control, not CERTIFIED', r6.verdict === V.REFUSED && r6.kind === 'control', r6.verdict + ', ' + r6.kind + ': ' + (r6.why || [])[0]);
  fs.rmSync(tmp, { recursive: true, force: true });
  return rows;
}

/* ── the record ───────────────────────────────────────────────────────────────────────────────────────────────── */
const pre = read(PRE);
const oldRec = read(OLD);
const items = [];
const attempts = fs.existsSync(path.join(ROOT, 'corpus/recorder-pilot/attempts.json')) ? read('corpus/recorder-pilot/attempts.json') : { attempts: [] };

/* P1 */
let newRec = null;
if (!fs.existsSync(path.join(ROOT, NEW))) items.push({ id: 'P1', statement: pre.claims.P1, verdict: V.REFUSED, kind: 'data', why: [NEW + ' does not exist: write it with node tools/record-lane.js corpus/recorder-pilot/multiplier.plan.json'] });
else {
  const c = R.check(NEW);
  newRec = c.record || null;
  const row = { id: 'P1', statement: pre.claims.P1, notCompared: pre.claims['P1 does not compare'], records: { old: OLD, recorder: NEW }, recorderRecordIntact: c.failures.length === 0 };
  if (c.failures.length) Object.assign(row, { verdict: V.REFUSED, kind: 'control', why: ['the recorder\'s record is not intact, so nothing is compared: ' + c.failures.slice(0, 3).join('; ')] });
  else { const p = compareP1(oldRec, newRec); row.fieldsCompared = p.compared; row.differences = p.diffs; row.verdict = p.diffs.length ? V.REFUTED : V.CERTIFIED; }
  /* the first run, read from its kept record: the same comparison, and the sha256 the attempts log gave it */
  const firstFile = FIRST + 'multiplier-conjecture-2.json', a1 = attempts.attempts[0];
  if (a1 && fs.existsSync(path.join(ROOT, firstFile))) { const p = compareP1(oldRec, read(firstFile)); row.firstRun = { at: a1.at, keptRecord: firstFile, sha256IsTheOneLogged: shaFile(firstFile) === a1.recordSha256, fieldsCompared: p.compared, differences: p.diffs }; }
  items.push(row);
}

/* P2: the old check; the old bytes against their sha256 at the seal commit; every tracked file that changed since */
const sealNotes = new Set();
const OLD_BYTES = ['tools/record-multiplier-conjecture.js', OLD, ...SEVEN, 'tools/record-promislow-unit.js', UNIT, 'corpus/promislow-unit/decider-A.json', 'corpus/promislow-unit/decider-B.json', 'instruments/verdict.js'];
{
  const t0 = Date.now();
  const r = spawnSync('node', ['tools/record-multiplier-conjecture.js', '--check'], { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 << 20 });
  /* git is read once, when the record is written; --check takes those readings from the record, so that it still
     re-derives after later commits have changed other files */
  const onDisk = CHECK && fs.existsSync(path.join(ROOT, OUT)) ? read(OUT).items.find((x) => x.id === 'P2') || {} : null;
  const git = (...args) => { const g = spawnSync('git', args, { cwd: ROOT, maxBuffer: 256 << 20 }); if (g.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + g.stderr); return g.stdout; };
  const oldBytes = {};
  /* under --check the hashes at the seal are the record's, and they are held against git whenever git can show the
     seal commit; where it cannot (no history at hand) the check goes on and says that it only copied them */
  const tryGit = (f) => { const g = spawnSync('git', ['show', SEAL_COMMIT + ':' + f], { cwd: ROOT, maxBuffer: 256 << 20 }); return g.status === 0 ? R.sha256(g.stdout) : null; };
  const sealDrift = [];
  for (const f of OLD_BYTES) {
    const fromGit = onDisk ? tryGit(f) : R.sha256(git('show', SEAL_COMMIT + ':' + f));
    const atTheSeal = onDisk ? ((onDisk.oldBytes || {})[f] || {}).atTheSeal : fromGit;
    if (onDisk && fromGit === null) sealNotes.add('git could not show the seal commit: the hashes at the seal were copied from the record');
    if (onDisk && fromGit !== null && fromGit !== atTheSeal) sealDrift.push(f);
    oldBytes[f] = { atTheSeal, now: shaFile(f) };
  }
  let tracked;
  if (onDisk) tracked = onDisk.trackedFilesChangedSinceTheSeal;
  else {
    const files = git('diff', '--name-status', SEAL_COMMIT).toString('utf8').split('\n').filter(Boolean).map((l) => l.split('\t')).filter(([st]) => st !== 'A').map((l) => l[l.length - 1]).sort();
    tracked = { readAt: spawnSync('date', ['-u', '+%Y-%m-%dT%H:%M:%SZ']).stdout.toString().trim(), command: 'git diff --name-status ' + SEAL_COMMIT + ' (the working tree against the seal; files added since are new files and are left out)',
      files, setAside: BOOKKEEPING, outsideTheSetAside: files.filter((f) => !BOOKKEEPING.includes(f)) };
  }
  const moved = Object.entries(oldBytes).filter(([, v]) => v.atTheSeal !== v.now).map(([f]) => f);
  const row = { id: 'P2', statement: pre.claims.P2, oldCheck: { command: 'node tools/record-multiplier-conjecture.js --check', exit: r.status, seconds: (Date.now() - t0) / 1000 }, sealCommit: SEAL_COMMIT, oldBytes,
    trackedFilesChangedSinceTheSeal: tracked,
    scope: 'two readings. The files under oldBytes are hashed again on every --check. The list of every tracked file that changed since the seal was read from git once, at the time it states, and --check copies it from this record: it is an observation of that moment, not a re-derived fact' };
  if (sealDrift.length) { console.error('NOT RE-DERIVED: the record\'s hashes at the seal are not the ones git shows for ' + sealDrift.join(', ')); process.exit(1); }
  if (r.status !== 0) Object.assign(row, { verdict: V.REFUTED, why: ['the 1.x check exits ' + r.status] });
  else if (moved.length) Object.assign(row, { verdict: V.REFUTED, why: ['old bytes changed since the seal: ' + moved.join(', ')] });
  else if (!tracked || !Array.isArray(tracked.outsideTheSetAside)) Object.assign(row, { verdict: V.REFUSED, kind: 'data', why: ['the record on disk carries no reading of git to copy'] });
  else if (tracked.outsideTheSetAside.length) Object.assign(row, { verdict: V.REFUTED, why: ['tracked files changed since the seal, outside the files P2 sets aside: ' + tracked.outsideTheSetAside.join(', ')] });
  else row.verdict = V.CERTIFIED;
  items.push(row);
}

for (const fx of FIXTURES) items.push(Object.assign({ statement: pre.claims[fx[0]] }, decideFixture(fx)));

const controls = redControls(oldRec, newRec);
const notFired = controls.filter((c) => !c.fired).map((c) => c.id);
if (notFired.length) for (const it of items) { it.verdictBeforeTheControls = it.verdict; it.verdict = V.REFUSED; it.kind = 'control'; it.why = (it.why || []).concat('red control ' + notFired.join(', ') + ' did not fire'); }
for (const it of items) V.assertVerdict(it.verdict, 'the pilot record');
const count = (w) => items.filter((x) => x.verdict === w).length;
const p1 = items.find((x) => x.id === 'P1'), p2 = items.find((x) => x.id === 'P2');

/* the two versions: does any pre-registered item have another verdict under the second than it had under the first? */
const reading = fs.existsSync(path.join(ROOT, READING)) ? read(READING) : null;
const firstPilot = fs.existsSync(path.join(ROOT, FIRST + 'recorder-pilot-1.json')) ? read(FIRST + 'recorder-pilot-1.json') : null;
const word = (x) => (x ? x.verdict + (x.kind ? ', ' + x.kind : '') : 'absent');
const versions = firstPilot && {
  first: { recorder: FIRST + 'recorder.js.kept', record: FIRST + 'recorder-pilot-1.json' },
  second: { recorder: 'tools/lib/recorder.js', record: OUT },
  itemVerdicts: Object.fromEntries(items.map((x) => [x.id, { first: word(firstPilot.items.find((y) => y.id === x.id)), second: word(x) }])),
  fixtureOutcomes: Object.fromEntries(items.filter((x) => x.observed).map((x) => { const was = firstPilot.items.find((y) => y.id === x.id) || {}; return [x.id, { same: same(was.observed, x.observed) }]; })),
};
if (versions) versions.anyVerdictChanged = Object.values(versions.itemVerdicts).some((v) => v.first !== v.second) || Object.values(versions.fixtureOutcomes).some((v) => !v.same);

const record = {
  what: 'Pilot 1 of cert-machine 2.0: a lane recorder beside the 1.x record writers (tools/lib/recorder.js, tools/record-lane.js, the contract instruments/recorder/CONTRACT.md). It is tested for compatibility on the multiplier lane and on five fixtures, four of them records the 1.x writers cannot write. Written by tools/record-recorder-pilot.js.',
  preregistered: { file: PRE, registered: pre.registered, sealCommit: SEAL_COMMIT, alreadySeen: pre.alreadySeen },
  verdictRule: pre.verdicts,
  items,
  verdicts: { certified: count(V.CERTIFIED), refuted: count(V.REFUTED), refused: count(V.REFUSED) },
  redControls: { fired: controls.filter((c) => c.fired).length, of: controls.length, rows: controls },
  stopRule: {
    registered: pre.stopRule,
    outcome: p1.verdict === V.CERTIFIED && p2.verdict === V.CERTIFIED ? 'no mismatch stands in P1 or P2: the patch is not rejected' : 'P1 is ' + p1.verdict + ' and P2 is ' + p2.verdict + ': the patch is rejected and the recorder is not used for a lane',
    laneDecisionTheRulesChanged: 'One, in the unit lane. Under the pre-registration as sealed, item D2 is REFUSED for control, because red control 2 as worded cannot fire (rules I3 and I9). The 1.x writer reached that outcome through code written for that one case; the recorder reaches it from the plan, prints it first, and prints the amended outcome beside it. For the multiplier lane no decision changed: what changed is that a disagreement between its deciders would now leave a REFUSED record, where the 1.x writer exits without one (fixture F1 shows the path on toy deciders).',
  },
  attemptsOnTheMultiplierPlan: { file: 'corpus/recorder-pilot/attempts.json', count: attempts.attempts.length, list: attempts.attempts.map((a) => ({ n: a.n, at: a.at, result: a.result, changedBefore: a.changedBefore || null })) },
  independentRead: reading && { file: READING, how: reading.how, findings: reading.counts.findings, confirmedByRunning: reading.counts.confirmedByRunning, reasonedOnly: reading.counts.reasonedOnly,
    byClass: Object.fromEntries(Object.keys(reading.classes).map((c) => [c, reading.findings.filter((f) => f.class === c).length])), notClosed: reading.notClosed },
  twoVersions: versions || null,
  expectations: pre.expectations,
  notDecided: pre.notDecided.concat([
    'a cap on memory: the recorder caps time only',
    'the wider half of P2 (no tracked file changed but the files set aside) is one reading of git at the time the record was written; a later check re-hashes the listed files only',
    'the toy deciders of F0 to F3 were written in one session by one author; they test the recorder\'s paths and say nothing about independence',
    'a second implementation of the recorder\'s rules: on the two real lanes the 1.x writers are one, which is what P1 and F4 compare against; for F1 to F3 there is none, and the same author wrote the recorder and its battery',
    'how the recorder changes after this: the records written here pin its bytes, so a changed recorder is a new file beside this one (rule I6). Its one change so far, after the independent read, was made before any record of it was committed; the first version is kept in ' + FIRST,
    'whether a second reader would find more: one reader found eighteen things in a module its author\'s battery had passed',
    'non-integer numbers are compared as doubles; symbolic links are not resolved when a path is held inside the repository',
  ]),
  replayCommand: 'node tools/record-recorder-pilot.js --check',
  pins: Object.fromEntries([PRE, CONTRACT, 'corpus/recorder-pilot/multiplier.plan.json', 'corpus/recorder-pilot/attempts.json', OLD, NEW, UNIT, 'tools/record-recorder-pilot.js', ...R.MODULES,
    READING, FIRST + 'recorder.js.kept', FIRST + 'record-lane.js.kept', FIRST + 'multiplier-conjecture-2.json', FIRST + 'recorder-pilot-1.json',
    ...['F0-true-claim', 'F1-disagreeing-decider', 'F2-resource-refusal', 'F3-real-falsifier', 'F4-unit-missed-control'].flatMap((n) => [FIX + n + '.plan.json', FIX + n + '.record.json']), FIX + 'R6-control-off.plan.json',
    FIX + 'toy-a.py', FIX + 'toy-b.mjs', 'instruments/recorder/emit.js'].filter((f) => fs.existsSync(path.join(ROOT, f))).sort().map((f) => [f, shaFile(f)])),
};

const summary = record.verdicts.certified + ' CERTIFIED, ' + record.verdicts.refuted + ' REFUTED, ' + record.verdicts.refused + ' REFUSED of ' + items.length + ' items; ' +
  record.redControls.fired + ' of ' + record.redControls.of + ' red controls fired; P1 compared ' + (p1.fieldsCompared || 0) + ' fields, ' + ((p1.differences || []).length) + ' differ; ' +
  attempts.attempts.length + ' run' + (attempts.attempts.length === 1 ? '' : 's') + ' on the multiplier plan' + (versions ? '; a verdict changed between the two versions of the recorder: ' + (versions.anyVerdictChanged ? 'YES' : 'no') : '') +
  ([...sealNotes].length ? '; ' + [...sealNotes].join('; ') : '');
if (CHECK) {
  if (!fs.existsSync(path.join(ROOT, OUT))) { console.error('NOT RE-DERIVED: ' + OUT + ' does not exist'); process.exit(1); }
  const d = R.diff(record, read(OUT), new Set(['seconds']));
  if (d.length) { console.error('NOT RE-DERIVED: ' + OUT + ' differs from a fresh run:\n  ' + d.join('\n  ')); process.exit(1); }
  console.log('ok: ' + OUT + ' re-derived — ' + summary);
} else {
  fs.writeFileSync(path.join(ROOT, OUT), JSON.stringify(record, null, 1) + '\n');
  console.log('wrote ' + OUT + ': ' + summary);
}
