#!/usr/bin/env node
/* import-runpod-nielsen-pnp.js — bring the run of tools/runpod-nielsen-pnp.sh into
   corpus/nielsen-semita-pnp/runs/runpod-<pod>/: the facts the pod serves read-only on port 8000, copied as served, no
   verdict. What is copied: the status; lane B (the claimant's file: its sha256 as fetched, the build's exit, seconds
   and log); every attempt of this audit's proof script (the files' sha256, the commit, the build's exit, seconds and
   log, and for a later attempt the diff of the other files against attempt 1); the lake manifest and the nanoda patch;
   lane A (the axiom census); per Comparator challenge its result.json, env.txt, exit.txt, seconds.txt and the
   /usr/bin/time report (comparator.err). The claimant's file itself is not copied (its repository carries no licence):
   PROVENANCE.json pins it by sha256 and URL.

   usage: node tools/import-runpod-nielsen-pnp.js <pod-id> [--partial]
          (without --partial it refuses until the pod reports complete)                                          MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const pod = process.argv[2];
if (!pod || !/^[a-z0-9]+$/.test(pod)) { console.error('usage: import-runpod-nielsen-pnp.js <pod-id> [--partial]'); process.exit(2); }
const BASE = 'https://' + pod + '-8000.proxy.runpod.net/';
const get = (rel) => { const r = cp.spawnSync('curl', ['-fsS', '--max-time', '120', BASE + rel], { encoding: 'utf8', maxBuffer: 256 << 20 }); return r.status === 0 ? r.stdout : null; };
const st = JSON.parse(get('_status.json') || 'null');
if (!st) { console.error('the pod serves no _status.json at ' + BASE); process.exit(1); }
const complete = st._phase === 'complete';
if (!complete && !process.argv.includes('--partial')) { console.error('the pod is at "' + st._phase + '"; import it when complete, or pass --partial'); process.exit(1); }
const dir = path.join(ROOT, 'corpus', 'nielsen-semita-pnp', 'runs', 'runpod-' + pod);
fs.mkdirSync(dir, { recursive: true });
const keep = (rel) => { const t = get(rel); if (t === null) return false; const p = path.join(dir, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); return true; };
keep('_status.json');
for (const f of ['_done', '_claim.sha256', '_claim-build.exit', '_claim-build.seconds', '_claim-build.log', '_lake-manifest.json', '_nanoda.patch', '_lake-update-retries.log']) keep(f);
let attempts = 0;
for (let a = 1; a <= 6; a++) {
  if (!keep('_audit-sha-attempt' + a + '.txt')) break;
  attempts = a;
  for (const f of ['_audit-files-attempt' + a + '.sha256', '_solution-attempt' + a + '.exit', '_solution-attempt' + a + '.seconds', '_solution-attempt' + a + '.log', '_attempt' + a + '-other-files.diff']) keep(f);
}
for (const f of ['axioms.log', 'axioms.err', 'exit.txt', 'seconds.txt']) keep('_axioms/' + f);
let n = 0;
for (const [ch, state] of Object.entries(st)) {
  if (ch.startsWith('_') || !/^done/.test(state)) continue;
  const res = get(encodeURIComponent(ch) + '/result.json');
  if (!res) { console.error(ch + ': done, but no result.json is served'); continue; }
  if (JSON.parse(res).challenge !== ch) { console.error(ch + ': result.json names another challenge'); process.exit(1); }
  fs.mkdirSync(path.join(dir, ch), { recursive: true });
  fs.writeFileSync(path.join(dir, ch, 'result.json'), res);
  for (const f of ['env.txt', 'exit.txt', 'seconds.txt', 'comparator.err']) keep(ch + '/' + f);
  n++;
}
console.log('runpod-' + pod + ': ' + attempts + ' attempts of the proof script, ' + n + ' challenge results (' + (complete ? 'complete' : 'partial: ' + st._phase) + ') in ' + path.relative(ROOT, dir));
