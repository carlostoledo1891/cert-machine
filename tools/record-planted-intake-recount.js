#!/usr/bin/env node
/* record-planted-intake-recount.js — writes certs/planted-intake-1-recount.json: the second count of the planted-statement
   test of intake (cert-machine 2.0, research question 1) set beside the first, as the pre-registration requires
   ("secondCount": a fresh agent writes a second count of every arm and of T1 and T2 from the pre-registration and the
   annex alone, in a language other than score.js's, without reading score.js; if any count differs, the record prints
   both and T1 and T2 are REFUSED for control).
     first count    certs/planted-intake-1.json, written by tools/record-planted-intake.js (the seal pins that writer, so
                    it is not changed to do this comparison; this file does it)
     second count   corpus/planted-intake/recount/recount.py (Python, standard library), re-run here; its kept output
                    corpus/planted-intake/recount/recount.json must equal the re-run
   Every run also fires a red control: one number of the second count changed in memory must show as a difference.
     node tools/record-planted-intake-recount.js            write the record (refuses to overwrite without --replace)
     node tools/record-planted-intake-recount.js --check    re-derive it and compare; exit 0 or 1
   MIT licensed. Part of cert-machine. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const V = require('../instruments/verdict.js');

const ROOT = path.resolve(__dirname, '..');
const FIRST = path.join(ROOT, 'certs/planted-intake-1.json');
const PY = path.join(ROOT, 'corpus/planted-intake/recount/recount.py');
const KEPT = path.join(ROOT, 'corpus/planted-intake/recount/recount.json');
const OUT = path.join(ROOT, 'certs/planted-intake-1-recount.json');
const rel = (p) => path.relative(ROOT, p);
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

/* the first count, in the second count's shape */
function firstCount(rec) {
  const arm = (a) => ({ plantedRefused: a.planted.refused, plantedCounted: a.planted.of, faithfulRefused: a.faithful.refused, faithfulCounted: a.faithful.of });
  const T = (id) => rec.hypotheses.find((t) => t.id === id);
  const t1 = T('T1'), t2 = T('T2');
  return {
    reading: { valid: rec.reading.valid },
    // the first count keeps the list of items with no answer; the second count was asked for their number
    sessions: rec.sessions.map((s) => ({ arm: s.arm, s: s.s, valid: s.valid, controlRefused: s.controlRefused, missing: s.missing.length })),
    arms: { A: arm(rec.counts.A), B: arm(rec.counts.B), panel: arm(rec.counts.panel), C: arm(rec.counts.C) },
    T1: { counted: t1.counted, intakeRefused: t1.intakeRefused, panelRefused: t1.panelRefused, verdict: t1.verdict },
    T2: { counted: t2.counted, intakeRefused: t2.intakeRefused, verdict: t2.verdict },
  };
}

/* every leaf of a against the same path in b, and every leaf of b missing from a */
function diff(a, b, at = '') {
  const out = [];
  const isObj = (x) => x !== null && typeof x === 'object';
  if (isObj(a) && isObj(b)) {
    const keys = [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
    for (const k of keys) out.push(...diff(a[k], b[k], at + '/' + k));
  } else if (JSON.stringify(a) !== JSON.stringify(b)) out.push({ at, first: a === undefined ? null : a, second: b === undefined ? null : b });
  return out;
}

function build() {
  const rec = JSON.parse(fs.readFileSync(FIRST, 'utf8'));
  const first = firstCount(rec);
  const rerun = JSON.parse(execFileSync('python3', ['-I', PY, ROOT], { encoding: 'utf8' }));
  const kept = JSON.parse(fs.readFileSync(KEPT, 'utf8'));
  const keptEqualsRerun = JSON.stringify(kept) === JSON.stringify(rerun);
  const diffs = diff(first, rerun);

  // red control: a changed number in the second count must show as a difference
  const planted = JSON.parse(JSON.stringify(rerun));
  planted.arms.C.plantedRefused += 1;
  const redDiffs = diff(first, planted);
  const redFired = redDiffs.length === diffs.length + 1 && redDiffs.some((d) => d.at === '/arms/C/plantedRefused');

  const agree = keptEqualsRerun && diffs.length === 0;
  const finals = ['T1', 'T2'].map((id) => {
    const t = rec.hypotheses.find((h) => h.id === id);
    let verdict = t.verdict, kind = t.kind || null, why = t.why;
    if (!redFired) { verdict = V.REFUSED; kind = 'control'; why = 'the comparison\'s red control did not fire'; }
    else if (!keptEqualsRerun) { verdict = V.REFUSED; kind = 'control'; why = 'the second count re-run here differs from its kept output'; }
    else if (!agree) { verdict = V.REFUSED; kind = 'control'; why = 'the two counts differ in ' + diffs.length + ' place(s); both are printed'; }
    V.assertVerdict(verdict, id);
    return { id, claim: t.claim, verdict, kind, why, firstCountVerdict: t.verdict };
  });
  const pins = {};
  for (const p of [FIRST, PY, KEPT, path.join(ROOT, 'corpus/planted-intake/preregistration.json'), path.join(ROOT, 'instruments/verdict.js'), __filename]) pins[rel(p)] = sha(p);
  return {
    what: 'The second count of the planted-statement test of intake, set beside the first. The pre-registration asks for it; when the counts agree, T1 and T2 keep the verdicts of certs/planted-intake-1.json, and when any count differs both are printed and T1 and T2 are REFUSED for control.',
    agree, keptEqualsRerun, differences: diffs,
    redControl: { what: 'one more intake refusal of a planted statement planted in the second count, in memory', fired: redFired },
    hypotheses: finals,
    first, second: rerun,
    attempts: [{ file: 'corpus/planted-intake/recount/comparison-attempt-1.json', what: 'the first run of this comparison, kept: it set the first count\'s list of items with no answer (empty in every session) beside the second count\'s number of them (0) and so printed 12 differences that are one field read two ways, and refused T1 and T2; the comparison was corrected to compare the number, and nothing else changed' }],
    pins, writer: rel(__filename),
  };
}

const canon = (x) => JSON.stringify(x, null, 1) + '\n';
const args = process.argv.slice(2);
if (args[0] === '--check') {
  const stored = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  delete stored.writtenAt;
  const fresh = build();
  const ok = canon(stored) === canon(fresh);
  console.log(ok ? 'ok: ' + rel(OUT) + ' re-derives (' + fresh.hypotheses.map((t) => t.id + ' ' + t.verdict).join(', ') + ')' : 'FAIL: ' + rel(OUT) + ' differs from a fresh derivation');
  process.exit(ok ? 0 : 1);
}
if (fs.existsSync(OUT) && args[0] !== '--replace') { console.log('refusing to overwrite ' + rel(OUT) + ' (use --replace)'); process.exit(1); }
const rec = build();
rec.writtenAt = process.env.WRITTEN_AT || new Date().toISOString().replace(/\.\d+Z$/, 'Z');
fs.writeFileSync(OUT, canon(rec));
console.log('wrote ' + rel(OUT) + ': agree ' + rec.agree + ', red control ' + (rec.redControl.fired ? 'fired' : 'DID NOT FIRE') + '; ' + rec.hypotheses.map((t) => t.id + ' ' + t.verdict + (t.kind ? ' (' + t.kind + ')' : '')).join(', '));
