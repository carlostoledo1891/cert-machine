#!/usr/bin/env node
/* import-runpod-smooth-poincare.js — bring the run of tools/runpod-smooth-poincare.sh into
   corpus/smooth-poincare/runs/runpod-<pod>/: the facts the pod serves read-only on port 8000 (per challenge its
   result.json, census.txt and env.txt; the axiom census; the nanoda patch; the status), copied as served, no verdict.

   usage: node tools/import-runpod-smooth-poincare.js <pod-id> [--partial]
          (without --partial it refuses until the pod reports complete) */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const pod = process.argv[2];
if (!pod || !/^[a-z0-9]+$/.test(pod)) { console.error('usage: import-runpod-smooth-poincare.js <pod-id> [--partial]'); process.exit(2); }
const BASE = 'https://' + pod + '-8000.proxy.runpod.net/';
const get = (rel) => { const r = cp.spawnSync('curl', ['-fsS', '--max-time', '120', BASE + rel], { encoding: 'utf8', maxBuffer: 256 << 20 }); return r.status === 0 ? r.stdout : null; };
const st = JSON.parse(get('_status.json') || 'null');
if (!st) { console.error('the pod serves no _status.json at ' + BASE); process.exit(1); }
const complete = st._phase === 'complete';
if (!complete && !process.argv.includes('--partial')) { console.error('the pod is at "' + st._phase + '"; import it when complete, or pass --partial'); process.exit(1); }
const dir = path.join(ROOT, 'corpus', 'smooth-poincare', 'runs', 'runpod-' + pod);
fs.mkdirSync(dir, { recursive: true });
const keep = (rel, as) => { const t = get(rel); if (t === null) return false; const p = path.join(dir, as || rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, t); return true; };
keep('_status.json');
for (const f of ['_nanoda.patch', '_release-changes.txt', '_lake-update-retries.log', '_done']) keep(f);
for (const f of ['axioms.log', 'axioms.err', 'exit.txt', 'seconds.txt']) keep('_axioms/' + f);
let n = 0;
for (const [ch, state] of Object.entries(st)) {
  if (ch.startsWith('_') || !/^done/.test(state)) continue;
  const res = get(encodeURIComponent(ch) + '/result.json');
  if (!res) { console.error(ch + ': done, but no result.json is served'); continue; }
  if (JSON.parse(res).challenge !== ch) { console.error(ch + ': result.json names another challenge'); process.exit(1); }
  fs.mkdirSync(path.join(dir, ch), { recursive: true });
  fs.writeFileSync(path.join(dir, ch, 'result.json'), res);
  for (const f of ['census.txt', 'env.txt', 'exit.txt', 'seconds.txt']) keep(ch + '/' + f);
  n++;
}
console.log('runpod-' + pod + ': ' + n + ' challenge results (' + (complete ? 'complete' : 'partial: ' + st._phase) + ') in ' + path.relative(ROOT, dir));
