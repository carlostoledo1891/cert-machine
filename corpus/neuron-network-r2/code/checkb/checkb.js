#!/usr/bin/env node
'use strict';
// Checker B (DEV-PROTOCOL-R2 4.4), command line.
//   node checkb.js bundle <name.cases.jsonl> <name.certs.jsonl> [--out results.jsonl]
//   node checkb.js files <export.json> <query.json> <cert.json> [--out results.jsonl]
// One JSON line per case: {"id", "result": ACCEPT|REJECT|NO-CLAIM|ERROR, "verdict", "reason"}.
// Exit status: 0 every case ACCEPT; 1 some case REJECT; 2 no REJECT but some case B
// could not decide (NO-CLAIM for a REFUSED certificate, or an internal error).
const fs = require('fs');
const { checkCase } = require('./check');

function lines(path) {
  const t = fs.readFileSync(path, 'utf8');
  const ls = t.split('\n');
  if (ls.length && ls[ls.length - 1] === '') ls.pop();
  return ls;
}

function runBundle(casesPath, certsPath) {
  const cl = lines(casesPath), kl = lines(certsPath);
  const out = [];
  const N = Math.max(cl.length, kl.length);
  for (let i = 0; i < N; i++) {
    let id = null;
    try {
      if (i >= cl.length || i >= kl.length) throw new Error(`line ${i + 1}: the two files have different lengths`);
      let c, k;
      try { c = JSON.parse(cl[i]); } catch (e) { throw new Error(`cases line ${i + 1} is not JSON`); }
      try { k = JSON.parse(kl[i]); } catch (e) { throw new Error(`certs line ${i + 1} is not JSON`); }
      id = c && c.id;
      if (!c || !k || typeof c.id !== 'string' || c.id !== k.id) throw new Error(`line ${i + 1}: case and certificate ids differ`);
      out.push(Object.assign({ id }, checkCase(c.export_text, c.query, k.cert)));
    } catch (e) {
      out.push({ id, result: 'REJECT', verdict: null, reason: 'bundle: ' + e.message });
    }
  }
  return out;
}

function runFiles(ePath, qPath, cPath) {
  const text = fs.readFileSync(ePath, 'utf8');
  let q, c;
  try { q = JSON.parse(fs.readFileSync(qPath, 'utf8')); } catch (e) { return [{ id: null, result: 'REJECT', verdict: null, reason: 'query file is not JSON' }]; }
  try { c = JSON.parse(fs.readFileSync(cPath, 'utf8')); } catch (e) { return [{ id: null, result: 'REJECT', verdict: null, reason: 'certificate file is not JSON' }]; }
  return [Object.assign({ id: q && q.id }, checkCase(text, q, c))];
}

function main(argv) {
  const args = argv.slice(2);
  let outPath = null;
  const oi = args.indexOf('--out');
  if (oi >= 0) { outPath = args[oi + 1]; args.splice(oi, 2); }
  let res;
  if (args[0] === 'bundle' && args.length === 3) res = runBundle(args[1], args[2]);
  else if (args[0] === 'files' && args.length === 4) res = runFiles(args[1], args[2], args[3]);
  else {
    process.stderr.write('usage: checkb.js bundle CASES CERTS [--out F] | files EXPORT QUERY CERT [--out F]\n');
    return 2;
  }
  const text = res.map((r) => JSON.stringify(r)).join('\n') + '\n';
  if (outPath) fs.writeFileSync(outPath, text); else process.stdout.write(text);
  const count = {};
  for (const r of res) count[r.result] = (count[r.result] || 0) + 1;
  for (const r of res) if (r.result !== 'ACCEPT') process.stdout.write(`${r.result} ${r.id}: ${r.reason}\n`);
  const status = count.REJECT ? 1 : ((count['NO-CLAIM'] || count.ERROR) ? 2 : 0);
  process.stdout.write(`checkb: ${res.length} cases; ${JSON.stringify(count)}; exit ${status}\n`);
  return status;
}

process.exitCode = main(process.argv);
