#!/usr/bin/env node
/* index.js — writes corpus/modular-bootstrap/records/INDEX.json: every record's verdict, wall time and sha256, plus the
   sha256 of the instrument files that produced them. Run after the rows. MIT licensed. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..', '..');
const REC = path.join(ROOT, 'corpus', 'modular-bootstrap', 'records');
const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const rows = {};
for (const f of fs.readdirSync(REC).filter(f => f.endsWith('.json') && f !== 'INDEX.json').sort()) {
  const d = JSON.parse(fs.readFileSync(path.join(REC, f), 'utf8'));
  rows[d.id] = { verdict: d.verdict || d.outcome, wall_s: d.wall_s, written_utc: d.written_utc, sha256: sha(path.join(REC, f)) };
}
const instr = {};
for (const f of ['ivx.js', 'cover.js', 'fns.js', 'run.js', 'battery.js', 'index.js']) instr['instruments/modular-bootstrap/' + f] = sha(path.join(__dirname, f));
const out = { written_utc: new Date().toISOString(), prereg: 'corpus/modular-bootstrap/PREREG.md', amendments: 'corpus/modular-bootstrap/AMENDMENTS.md (A1)', rows, instruments: instr };
fs.writeFileSync(path.join(REC, 'INDEX.json'), JSON.stringify(out, null, 1) + '\n');
console.log(JSON.stringify(out, null, 1));
