#!/usr/bin/env node
'use strict';
// Checker B, circuits extension: the ADAPTER from side A's output files to B's input format circ-b/1.
// Shared orchestration (rule D4): it decides nothing. It copies every export text and every query and
// certificate object as A wrote them (export texts byte for byte, as the bundles carry them, since B
// hashes them), and routes them:
//   A's robustness bundle (verify/robust.cases.jsonl + robust.certs.jsonl)  -> circ-b/1 "balls"
//   A's match bundle, items whose id kind is "trunc-k=K"                    -> circ-b/1 "gates", gate K+1
//   A's match bundle, any other kind (A's "onegate-v=V" sections)           -> "meta.a_unmapped" (B ignores meta)
//   A's class (match.json "class", and "class_a")                          -> "claimed" (compared, never used)
//   A's cell "ARM/r=R" (verify-a.json "cell")                               -> "arm", and "r" (unless --r)
//   A's fit status (fit.json "status")                                     -> "fit": "error" and "nonfinite"
//                                                                              (also "non-finite") map to themselves,
//                                                                              every other status to "ok"
// Written from TRUNCATION.md and the file layout of code/circ/controls-a/ only (read as data).
//   node adapt_a.js --verify DIR [--match DIR] [--export FILE] [--fit FILE] [--r R] [--arm ARM] [--out FILE]
// Exit 0 when the input was written; 1 when A's files could not be mapped (the reason on stderr).
const fs = require('fs');
const path = require('path');

class AdaptError extends Error {}
// Source paths are recorded with $HOME written as ~ (metadata only; B ignores meta).
const H = process.env.HOME || '\u0000';
const shown = (p) => String(p).split(H).join('~');

function readJSON(p) {
  try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch (e) { throw new AdaptError(`${p}: not readable JSON`); }
}
function readLines(p) {
  const t = fs.readFileSync(p, 'utf8').split('\n');
  if (t.length && t[t.length - 1] === '') t.pop();
  return t.map((l, i) => { try { return JSON.parse(l); } catch (e) { throw new AdaptError(`${p} line ${i + 1}: not JSON`); } });
}
// A bundle (CERT-FORMAT 10): cases and certs, line by line with the same ids.
function readBundle(dir, name) {
  const cp = path.join(dir, `${name}.cases.jsonl`), kp = path.join(dir, `${name}.certs.jsonl`);
  if (!fs.existsSync(cp) && !fs.existsSync(kp)) return null;
  const cs = readLines(cp), ks = readLines(kp);
  if (cs.length !== ks.length) throw new AdaptError(`${dir}/${name}: ${cs.length} cases and ${ks.length} certificates`);
  return cs.map((c, i) => {
    if (!c || !ks[i] || c.id !== ks[i].id) throw new AdaptError(`${dir}/${name} line ${i + 1}: case and certificate ids differ`);
    return { id: c.id, export_text: c.export_text, query: c.query, cert: ks[i].cert };
  });
}
// The one export text a list of bundle items share (they must all carry the same bytes).
function sharedText(items, what) {
  const t = items[0].export_text;
  if (typeof t !== 'string') throw new AdaptError(`${what}: export_text is not a string`);
  if (items.some((x) => x.export_text !== t)) throw new AdaptError(`${what}: the items do not all carry the same export_text`);
  return t;
}
// A's query id is "<fit_id>|<kind>|r=<r>|b=<bits>" (TRUNCATION.md 1 and 2); the kind is field 2.
function kindOf(id) {
  const f = String(id).split('|');
  if (f.length < 4) throw new AdaptError(`query id ${JSON.stringify(id)} is not <fit>|<kind>|r=..|b=..`);
  return f[1];
}

function adapt(o) {
  const vdir = o.verify;
  const va = vdir && fs.existsSync(path.join(vdir, 'verify-a.json')) ? readJSON(path.join(vdir, 'verify-a.json')) : null;
  const fit = o.fit && fs.existsSync(o.fit) ? readJSON(o.fit) : null;
  const status = fit && typeof fit.status === 'string' ? fit.status : null;
  const fitB = status === 'error' ? 'error' : (status === 'nonfinite' || status === 'non-finite' ? 'nonfinite' : 'ok');
  const cell = va && va.cell;
  const m = typeof cell === 'string' ? /^([A-Z]+-[0-9]+)\/r=([0-9/]+)$/.exec(cell) : null;
  if (!m && !(o.arm && o.r)) throw new AdaptError(`no cell "ARM/r=R" in verify-a.json, and --arm and --r were not both given`);
  const fitId = (va && va.fit_id) || (fit && fit.fit_id);
  if (typeof fitId !== 'string') throw new AdaptError('no fit_id in verify-a.json or fit.json');
  const out = {
    format: 'circ-b/1', id: fitId, arm: o.arm || m[1], r: o.r || m[2], fit: fitB,
    meta: { adapter: 'adapt_a.js', a_fit_status: status, a_cell: cell || null, sources: {} },
  };
  if (o.arm) out.meta.arm_override = { a_cell: cell || null, used: o.arm };
  if (fitB !== 'ok') return out;
  const robust = vdir ? readBundle(vdir, 'robust') : null;
  if (robust && robust.length) {
    out.export_text = sharedText(robust, 'robust bundle');
    out.balls = robust.map((x) => ({ query: x.query, cert: x.cert }));
    out.meta.sources.robust = shown(path.join(vdir, 'robust.{cases,certs}.jsonl'));
  } else {
    if (!o.export) throw new AdaptError('no robustness bundle and no --export');
    out.export_text = fs.readFileSync(o.export, 'utf8');
    out.balls = [];
  }
  if (o.export && fs.existsSync(o.export)) out.meta.export_file_bytes_identical = fs.readFileSync(o.export, 'utf8') === out.export_text;
  out.gates = [];
  out.meta.a_unmapped = [];
  if (o.match) {
    const mb = readBundle(o.match, 'match') || [];
    const byGate = new Map();
    for (const x of mb) {
      const k = kindOf(x.id);
      const t = /^trunc-k=([0-9]+)$/.exec(k);
      if (t) {
        const g = Number(t[1]) + 1;
        if (!byGate.has(g)) byGate.set(g, []);
        byGate.get(g).push(x);
      } else {
        out.meta.a_unmapped.push({ kind: k, id: x.id, export_text: x.export_text, query: x.query, cert: x.cert });
      }
    }
    for (const g of [...byGate.keys()].sort((a, b) => a - b)) {
      const items = byGate.get(g);
      out.gates.push({ gate: g, export_text: sharedText(items, `match bundle gate ${g}`), balls: items.map((x) => ({ query: x.query, cert: x.cert })) });
    }
    out.meta.sources.match = shown(path.join(o.match, 'match.{cases,certs}.jsonl'));
    const mj = fs.existsSync(path.join(o.match, 'match.json')) ? readJSON(path.join(o.match, 'match.json')) : null;
    if (mj) {
      out.claimed = { class: mj.class, class_a: mj.class_a, radius: mj.radius };
      if (o.r === undefined && typeof mj.radius === 'string') out.r = mj.radius;
    }
  }
  return out;
}

function main(argv) {
  const a = argv.slice(2), o = {};
  for (let i = 0; i < a.length; i += 2) {
    const k = a[i], v = a[i + 1];
    if (!['--verify', '--match', '--export', '--fit', '--r', '--arm', '--out'].includes(k) || v === undefined) {
      process.stderr.write('usage: adapt_a.js --verify DIR [--match DIR] [--export FILE] [--fit FILE] [--r R] [--arm ARM] [--out FILE]\n');
      return 1;
    }
    o[k.slice(2)] = v;
  }
  try {
    const text = JSON.stringify(adapt(o)) + '\n';
    if (o.out) fs.writeFileSync(o.out, text); else process.stdout.write(text);
    return 0;
  } catch (e) {
    if (!(e instanceof AdaptError)) throw e;
    process.stderr.write(`adapt_a: ${e.message}\n`);
    return 1;
  }
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { adapt, AdaptError };
