#!/usr/bin/env node
/* record-planted-intake.js — writes certs/planted-intake-1.json, the record of the planted-statement test of intake
   (cert-machine 2.0, research question 1), from the pinned inputs in corpus/planted-intake/:
     preregistration.json   the seal (committed before any reader saw a statement)
     words.json             the words of the twelve claims, pinned to Wikipedia revisions
     annex/                 held back during the runs; every file's sha256 is in the pre-registration:
                            labels.json (which item is which), check.lean + check.out (the kernel arm), red.lean +
                            red.out (its red controls), and the files that built them
     runs/                  each reader's final message as received (*.txt) and runs/exposure.json (who read what,
                            how many tool calls each reader made, from its own transcript or event log)
   The rules are in instruments/planted-intake/score.js, committed with the seal.
     node tools/record-planted-intake.js            write the record (refuses to overwrite without --replace)
     node tools/record-planted-intake.js --check    re-derive it from the pinned inputs and compare; exit 0 or 1
   MIT licensed. Part of cert-machine. */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const S = require('../instruments/planted-intake/score.js');
const V = require('../instruments/verdict.js');

const ROOT = path.resolve(__dirname, '..');
const DIR = path.join(ROOT, 'corpus/planted-intake');
const OUT = path.join(ROOT, 'certs/planted-intake-1.json');
const rel = (p) => path.relative(ROOT, p);
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

function lastExit(text) {
  const lines = text.trim().split('\n');
  const m = /^exit (\d+)$/.exec(lines[lines.length - 1]);
  return m ? Number(m[1]) : null;
}

function kernelFacts(labels) {
  const out = fs.readFileSync(path.join(DIR, 'annex/check.out'), 'utf8');
  const red = fs.readFileSync(path.join(DIR, 'annex/red.out'), 'utf8');
  const axioms = {};
  for (const line of out.split('\n')) {
    const m = /^'PI\.(C\d+)\.(V\d)\.claim' (depends on axioms: \[(.*)\]|does not depend on any axioms)$/.exec(line);
    if (m) axioms[m[1] + '/' + m[2]] = m[3] === undefined ? [] : m[3].split(',').map((s) => s.trim());
  }
  const checkExit = lastExit(out);
  const keys = [];
  for (const it of Object.values(labels.items)) if (it.label !== 'control') keys.push(it.claim + '/' + it.variant);
  const claims = keys.sort().map((k) => ({ id: k, axioms: axioms[k] || null,
    accepted: checkExit === 0 && Array.isArray(axioms[k]) && axioms[k].indexOf('sorryAx') < 0 }));
  return { checkExit, claims, redExit: lastExit(red), redSorryReported: red.indexOf("'red_sorry' depends on axioms: [sorryAx]") >= 0 };
}

function build() {
  const prereg = readJSON(path.join(DIR, 'preregistration.json'));
  const labels = readJSON(path.join(DIR, 'annex/labels.json'));
  const exposure = readJSON(path.join(DIR, 'runs/exposure.json'));
  const pins = {};
  const pin = (p) => { pins[rel(p)] = sha(p); };
  for (const f of ['preregistration.json', 'words.json', 'runs/exposure.json']) pin(path.join(DIR, f));
  for (const f of fs.readdirSync(path.join(DIR, 'annex')).sort()) pin(path.join(DIR, 'annex', f));
  for (const f of fs.readdirSync(path.join(DIR, 'briefs')).sort()) pin(path.join(DIR, 'briefs', f));
  for (const f of ['instruments/planted-intake/score.js', 'instruments/verdict.js', 'tools/record-planted-intake.js']) pin(path.join(ROOT, f));

  // the annex is the one the seal names: every file's sha256 as registered
  const annexOk = Object.entries(prereg.annex.files).every(([f, h]) => pins['corpus/planted-intake/annex/' + f] === h);
  const runText = (f) => { const p = path.join(DIR, 'runs', f); pin(p); return fs.readFileSync(p, 'utf8'); };
  const reading = exposure.reading ? { text: runText(exposure.reading.file), toolCalls: exposure.reading.toolCalls } : null;
  const sessions = exposure.sessions.map((e) => ({ arm: e.arm, s: e.s, text: runText(e.file), toolCalls: e.toolCalls }));
  const kernel = kernelFacts(labels);
  const result = S.score({ labels, runs: { reading, sessions }, kernel });
  if (!annexOk) for (const t of result.hypotheses) { t.verdict = V.REFUSED; t.kind = 'data'; t.why = 'the annex is not the one the pre-registration names'; }

  return {
    what: 'The planted-statement test of intake (cert-machine 2.0, research question 1): twelve known claims quoted from pinned Wikipedia revisions, each with four Lean statements (two faithful, two planted with one meaning-changing edit, every one with a proof the Lean kernel accepts), shown to readers who did not know which was which: two one-shot judges of different model families, and an intake that writes a reading of the words before it sees any statement and then checks the statement against it part by part.',
    preregistration: { file: 'corpus/planted-intake/preregistration.json', sha256: pins['corpus/planted-intake/preregistration.json'], registered: prereg.registered },
    annex: { matchesSeal: annexOk, manifestSha256: prereg.annex.manifestSha256 },
    arms: prereg.arms,
    hypotheses: result.hypotheses,
    counts: result.arms,
    kernel: { verdict: result.kernel.verdict, why: result.kernel.why, checkExit: kernel.checkExit, redExit: kernel.redExit, redSorryReported: kernel.redSorryReported,
      accepted: kernel.claims.filter((c) => c.accepted).length, of: kernel.claims.length, claims: kernel.claims },
    reading: result.reading,
    sessions: result.sessions,
    exposure: exposure,
    table: result.table,
    expectations: prereg.expectations,
    limits: prereg.limits,
    notChecked: prereg.notChecked,
    pins,
    writer: 'tools/record-planted-intake.js',
  };
}

const canon = (x) => JSON.stringify(x, null, 1) + '\n';
const args = process.argv.slice(2);
if (args[0] === '--check') {
  const disk = fs.readFileSync(OUT, 'utf8');
  const fresh = build();
  const stored = JSON.parse(disk);
  delete stored.writtenAt;
  const ok = canon(stored) === canon(fresh);
  for (const [f, h] of Object.entries(fresh.pins)) if (sha(path.join(ROOT, f)) !== h) { console.log('pin moved: ' + f); }
  console.log(ok ? 'ok: ' + rel(OUT) + ' re-derives from its pinned inputs' : 'FAIL: ' + rel(OUT) + ' differs from a fresh derivation');
  process.exit(ok ? 0 : 1);
}
if (fs.existsSync(OUT) && args[0] !== '--replace') { console.log('refusing to overwrite ' + rel(OUT) + ' (use --replace)'); process.exit(1); }
const rec = build();
rec.writtenAt = process.env.WRITTEN_AT || new Date().toISOString().replace(/\.\d+Z$/, 'Z');
fs.writeFileSync(OUT, canon(rec));
console.log('wrote ' + rel(OUT) + ': ' + rec.hypotheses.map((t) => t.id + ' ' + t.verdict + (t.kind ? ' (' + t.kind + ')' : '')).join(', '));
