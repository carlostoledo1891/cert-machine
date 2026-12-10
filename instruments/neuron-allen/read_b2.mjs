// read_b2.mjs — method B of corpus/neuron-allen/lane2.plan.json, the second record of the neuron-allen lane
// (certs/neuron-allen-2.json), which adds HOL4, the second prover the PREREG names for Step 1 (b) and (c).
//
// It decides nothing new. It runs read_b.mjs unchanged (method B of the first record: decider B's red controls live,
// decider B's outputs, the Lean build and the con-leche kernel's line) and adds one block, "hol4", read here apart
// from read_a2.py from the logs instruments/neuron-allen/hol4/run.sh wrote in hol4/check: the HOL4 sources re-hashed
// against check/SHA256SUMS, the exit of the clean build, the tag of every theorem the tag check printed, the
// statements it held to their written form, the three red controls, and the calibration on model 573430216 (HOL4's
// theta*G from glif1calibScript.sml beside decider B's exact rheobase for that model). HOL4 is not run here.
// Written 2026-12-10 by Claude (the AI model). MIT.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HOL = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4');
const CHECK = path.join(HOL, 'check');
const CALIB_MODEL = 573430216;
const NAMED = ['glif1.glif_rheobase', 'glif1.glif_spike_gap', 'glif1.glif_spike_gap_time', 'glif1.glif_isi_exact',
  'glif1rat.glif_rheobase_rat', 'glif1rat.glif_spike_gap_rat', 'glif1rat.glif_spike_gap_time_rat',
  'glif1calib.m573430216_hyp', 'glif1calib.m573430216_rheobase', 'glif1calib.m573430216_isi_100nA',
  'glif1calib.glif_rheobase_ge_false', 'glif1calib.glif_spike_gap_plus2_false'];

const log = (f) => fs.readFileSync(path.join(CHECK, f), 'utf8');
/* the value after the last line that starts with the prefix, as an integer; null when no line does */
const exitAfter = (t, prefix) => {
  let v = null;
  for (const l of t.split('\n')) if (l.startsWith(prefix)) v = parseInt(l.slice(prefix.length), 10);
  return Number.isNaN(v) ? null : v;
};
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
/* "p/q" in lowest terms, the denominator positive, as Python's Fraction prints it ("p" when q = 1) */
const lowest = (p, q) => { if (q < 0n) { p = -p; q = -q; } const g = gcd(p, q) || 1n; p /= g; q /= g; return q === 1n ? String(p) : p + '/' + q; };
const frac = (s) => { const [p, q] = String(s).split('/'); return lowest(BigInt(p.trim()), BigInt(q === undefined ? '1' : q.trim())); };

function hol4(perModel) {
  const sums = new Map();
  for (const l of log('SHA256SUMS').split('\n')) {
    if (!l) continue;
    const i = l.indexOf('  ');
    sums.set(l.slice(i + 2), l.slice(0, i));
  }
  let match = sums.size > 0;
  for (const [f, h] of sums) match = match && crypto.createHash('sha256').update(fs.readFileSync(path.join(HOL, f))).digest('hex') === h;
  const build = log('build.out'), tc = log('tagcheck.out');
  const tags = {}, stmts = {};
  let bad = 0, counted = null;
  for (const l of tc.split('\n')) {
    const f = l.split('\t');
    if (f[0] === 'THM') {
      tags[f[1]] = f[2].replace(/^oracles=/, '');
      if (!(f[3] === 'axioms=0' && f[4] === 'hyps=0' && f[5] === 'ok')) bad++;
    } else if (f[0] === 'STATEMENT') stmts[f[1]] = f[2];
    const m = /^theorems checked: (\d+) in /.exec(l);
    if (m) counted = Number(m[1]);
  }
  const oracles = [...new Set(Object.values(tags))].sort();
  const theorems = Object.fromEntries(NAMED.map((n) => [n, { tag: n in tags ? tags[n] : null, statement: n in stmts ? stmts[n] : null }]));
  const src = fs.readFileSync(path.join(HOL, 'glif1calibScript.sml'), 'utf8');
  const from = src.indexOf('Theorem m573430216_thetaG:');
  const stmt = src.slice(from, src.indexOf('Proof', from));
  const [, p, q] = /=\s*([0-9]+)\s*\/\s*([0-9]+)/.exec(stmt);
  const thetaG = lowest(BigInt(p), BigInt(q));
  const row = perModel.find((r) => r[0] === CALIB_MODEL);
  const ge = log('red-ge-build.out'), gap2 = log('red-gap2-build.out'), cb = log('red-cheat-build.out'), ct = log('red-cheat-tagcheck.out');
  const caught = ct.split('\n').some((l) => {
    const f = l.split('\t');
    return f[0] === 'THM' && f[1] === 'glif1redcheat.glif_rheobase_ge_cheat' && f[2].replace(/^oracles=/, '').split(',').includes('cheat') && f[5] === 'BAD';
  });
  return {
    version: log('hol4-version.txt').split('\n')[0].split(' ')[2],
    sourcesChecked: [...sums.keys()].sort(), sourcesMatch: match,
    buildExit: exitAfter(build, 'holmake exit='),
    tagcheckExit: exitAfter(tc, 'tagcheck exit='),
    theoremsChecked: counted,
    allTagsOk: bad === 0 && counted === Object.keys(tags).length && oracles.length === 1 && oracles[0] === 'DISK_THM',
    oracles,
    theorems,
    calibration: { model: CALIB_MODEL, thetaG, agreesWithDecider: row !== undefined && frac(row[7]) === thetaG },
    red: {
      ge: { exit: exitAfter(ge, 'red ge holmake exit='), failedProving: ge.includes('Tactic failure proving "glif_rheobase_ge"') },
      gap2: { exit: exitAfter(gap2, 'red gap2 holmake exit='), failedProving: gap2.includes('Tactic failure proving "glif_spike_gap_plus2"') },
      cheat: { buildExit: exitAfter(cb, 'red cheat holmake exit='), cheated: cb.includes('CHEATED'), tagcheckExit: exitAfter(ct, 'tagcheck exit='), caught },
    },
  };
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const out = JSON.parse(execFileSync('node', [path.join(ROOT, 'instruments', 'neuron-allen', 'read_b.mjs')], { encoding: 'utf8', maxBuffer: 1 << 30 }));
out.reader = 'B: decider B (instruments/neuron-allen/decider_b.py), the con-leche kernel and the HOL4 logs (read_b2.mjs)';
out.hol4 = hol4(out.species.human.step1.perModel);
process.stdout.write(JSON.stringify(sorted(out)) + '\n');
