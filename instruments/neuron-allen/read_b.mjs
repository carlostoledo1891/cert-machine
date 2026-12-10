// read_b.mjs — method B of corpus/neuron-allen/lane.plan.json: decider B's side of the neuron-allen record.
//
// It decides nothing new. It reports, as one JSON object on stdout, the same fields as read_a.py, from:
//   - decider B's red controls, run live: python3 -I decider_b.py on the hand-written inputs in
//     corpus/neuron-allen/controls (the inputs decider A's controls use; decider B's code is unchanged, and the plan
//     reads decider B's own output fields);
//   - decider B's outputs on the 1,218 Allen GLIF1 models (corpus/neuron-allen/B-outputs.tar.gz, read here without
//     unpacking it to disk), as per-species counts and the per-model and per-sweep lists the two methods must agree on;
//   - the Lean part (instruments/neuron-allen/kcheck): the build, the axiom census, and the line of the con-leche
//     kernel, with the Lean sources re-hashed against kcheck/SHA256SUMS.
// Decider B was written by a GPT agent from the pre-registration, SWEEPS-SCHEMA.md and the AllenSDK source alone. Its
// outputs carry no amplitudes, and it reads a null recorded spike count only as missing: the amendment's bracket
// (null read as 0) is therefore not computed by decider B, and this reader says so instead of computing it.
// Written 2026-12-10 by Claude (the AI model), apart from read_a.py, for the record certs/neuron-allen.json. MIT.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const DECIDER = path.join(ROOT, 'instruments', 'neuron-allen', 'decider_b.py');
const CTRL = path.join(ROOT, 'corpus', 'neuron-allen', 'controls');
const TAR = path.join(ROOT, 'corpus', 'neuron-allen', 'B-outputs.tar.gz');
const KCHECK = path.join(ROOT, 'instruments', 'neuron-allen', 'kcheck');
const read = (f) => fs.readFileSync(path.join(KCHECK, f), 'utf8');

const decide = (cfg, sweeps) => JSON.parse(execFileSync('python3', ['-I', DECIDER, path.join(CTRL, cfg)].concat(sweeps ? [path.join(CTRL, sweeps)] : []), { encoding: 'utf8' }));
/* a "p/q" string as two BigInts; decider B writes Fraction(...) reduced, the denominator positive */
const frac = (s) => { const [p, q] = String(s).split('/'); return [BigInt(p), BigInt(q === undefined ? '1' : q)]; };
const positive = (s) => { const [p, q] = frac(s); return q > 0n ? p > 0n : p < 0n; };
const sameValue = (x, y) => { const [a, b] = frac(x), [c, d] = frac(y); return a * d === c * b; };
const cmp = (v) => (v === null || v === undefined ? 'NEEDS DATA' : v ? 'equal' : 'differ');
const exitOf = (text, tag) => { for (const l of text.split('\n')) if (l.startsWith(tag + ' exit=')) return Number(l.slice(tag.length + 6)); return null; };
const firstLine = (text) => (text.trim() ? text.trim().split('\n')[0] : '');

function controls() {
  const u1 = decide('cfg-unstable-a-eq-1.json'), u2 = decide('cfg-unstable-a-gt-1.json'), base = decide('cfg-base.json');
  const atB = decide('cfg-base.json', 'sw-at-rheobase-base.json'), atL = decide('cfg-long.json', 'sw-at-rheobase-long.json');
  const upB = decide('cfg-base.json', 'sw-above-rheobase-base.json'), upL = decide('cfg-long.json', 'sw-above-rheobase-long.json');
  const match = decide('cfg-base.json', 'sw-counts-match.json'), planted = decide('cfg-base.json', 'sw-counts-planted.json');
  const long = decide('cfg-long.json'), last = decide('cfg-long-lastdigit.json');
  const brk = ['sw-bracket-inside-edge.json', 'sw-bracket-below-edge.json', 'sw-bracket-above.json'].map((f) => decide('cfg-base.json', f).bracket.verdict);
  /* decider B prints no dt*G/C, only its verdict: the plan reads the stability verdicts */
  const tam = read('leche-neuron-tampered.out'), kt = read('leche-ktest.out');
  return {
    unstable: { aEq1Stable: u1.a_stable, aGt1Stable: u2.a_stable, baseStable: base.a_stable },
    atRheobase: { base: atB.sweeps.map((s) => s.exact_spikes), long: atL.sweeps.map((s) => s.exact_spikes) },
    oneUnitAbove: { base: upB.sweeps[0].exact_spikes, long: upL.sweeps[0].exact_spikes },
    countsMatch: match.sweeps.map((s) => cmp(s.agrees_with_recorded)),
    planted: planted.sweeps.map((s) => cmp(s.agrees_with_recorded)),
    lastDigit: { rheobaseChanged: !sameValue(long.rheobase_A, last.rheobase_A) },
    bracket: brk,
    kernelTamper: { kernel: 'con-leche', exit: exitOf(tam, 'con-leche neuron-tampered'), line: firstLine(tam) },
    kernelCalibration: { kernel: 'con-leche', exit: exitOf(kt, 'con-leche ktest'), line: firstLine(kt) },
  };
}

/* the members of a ustar/pax tar file, read from memory: { name: Buffer } */
function untar(buf) {
  const files = {};
  let off = 0, paxPath = null;
  while (off + 512 <= buf.length) {
    const h = buf.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    const str = (a, b) => h.subarray(a, b).toString('utf8').replace(/\0.*$/s, '');
    let name = str(0, 100);
    const prefix = str(345, 500);
    if (prefix) name = prefix + '/' + name;
    const size = parseInt(str(124, 136).trim() || '0', 8);
    const type = String.fromCharCode(h[156] || 48);
    const data = buf.subarray(off + 512, off + 512 + size);
    off += 512 + Math.ceil(size / 512) * 512;
    if (type === 'x') {
      for (const rec of data.toString('utf8').split('\n')) { const m = /^\d+ path=(.*)$/.exec(rec); if (m) paxPath = m[1]; }
      continue;
    }
    if (type === 'g') continue;
    if (paxPath) { name = paxPath; paxPath = null; }
    if (type === '0' || type === '\0') files[name] = Buffer.from(data);
  }
  return files;
}

function outputs() {
  const files = untar(zlib.gunzipSync(fs.readFileSync(TAR)));
  const exits = {};
  for (const l of (files['out/exits.txt'] || Buffer.alloc(0)).toString('utf8').split('\n')) { const [m, e] = l.trim().split(/\s+/); if (m) exits[m] = Number(e); }
  const models = [];
  for (const [name, data] of Object.entries(files)) {
    const m = /^out\/(\d+)\.json$/.exec(name);
    if (!m) continue;
    const err = files['out/' + m[1] + '.err'];
    models.push({ id: Number(m[1]), out: JSON.parse(data.toString('utf8')), exit: exits[m[1]], stderr: err ? err.length : null });
  }
  return models.sort((a, b) => a.id - b.id);
}

function speciesBlock(models) {
  const outScope = [], notStable = [], notHyp = [], differRead = [], perModel = [], perBracket = [], perSweep = [], perSweepAmended = [], missing = [], floatDiffer = [];
  const brSealed = {}, sealed = { equal: 0, differ: 0, 'NEEDS DATA': 0 }, amended = { equal: 0, differ: 0, 'NEEDS DATA': 0 }, steps = {};
  let decided = 0, sweeps = 0, nulls = 0, zeros = 0;
  for (const { id, out: d, exit, stderr } of models) {
    if (exit !== 0 || stderr !== 0 || d.error !== undefined) { outScope.push(id); continue; }
    decided++;
    const m = d.model;
    if (!d.a_stable) notStable.push(id);
    if (!(positive(m.C) && positive(m.G) && positive(m.dt) && positive(m.theta) && d.a_stable)) notHyp.push(id);
    if (d.binary64.a_stable !== d.a_stable || d.binary64.bracket.verdict !== d.bracket.verdict) differRead.push(id);
    const [np, nq] = frac(m.n);
    perModel.push([id, d.a_stable, m.theta, m.G, m.C, m.dt, nq === 1n ? Number(np) : m.n, d.rheobase_A, d.refractory_s]);
    brSealed[d.bracket.verdict] = (brSealed[d.bracket.verdict] || 0) + 1;
    perBracket.push([id, d.bracket.verdict]);
    for (const s of d.sweeps.slice().sort((a, b) => a.sweep_number - b.sweep_number)) {
      sweeps++;
      const exact = s.exact_spikes === 'NEEDS DATA' ? null : s.exact_spikes;
      const flt = s.float_spikes === 'NEEDS DATA' ? null : s.float_spikes;
      if (exact === null) missing.push([id, s.sweep_number]);
      if (s.num_spikes === null) nulls++;
      if (s.num_spikes === 0) zeros++;
      steps[String(s.steps)] = (steps[String(s.steps)] || 0) + 1;
      const c = cmp(s.agrees_with_recorded);
      sealed[c]++;
      /* the amendment's reading: a null recorded count read as 0, set beside decider B's exact count */
      const ca = exact === null ? 'NEEDS DATA' : exact === (s.num_spikes === null ? 0 : s.num_spikes) ? 'equal' : 'differ';
      amended[ca]++;
      perSweep.push([id, s.sweep_number, s.steps, exact, flt, c]);
      perSweepAmended.push([id, s.sweep_number, ca]);
      if (flt !== exact) floatDiffer.push([id, s.sweep_number, exact, flt]);
    }
  }
  const full = (c) => Object.fromEntries(['inside', 'below', 'above', 'NEEDS DATA'].map((k) => [k, c[k] || 0]));
  return {
    models: models.length, modelIds: models.map((x) => x.id),
    step1: { decided, outOfScope: outScope, stable: decided - notStable.length, notStable, hyp: decided - notHyp.length, notHyp, readingsDiffer: differRead, perModel },
    step2: {
      sweeps, replayed: sweeps - missing.length, replayMissing: missing, recordedNull: nulls, recordedZero: zeros, windowSteps: steps,
      sealed: { bracket: full(brSealed), equal: sealed.equal, differ: sealed.differ, needsData: sealed['NEEDS DATA'], perModelBracket: perBracket, perSweep, complete: !missing.length },
      amended: { bracket: 'not computed by decider B: its outputs carry no amplitudes, and it reads a null recorded count only as missing', bracketBy: 'decider A alone',
        equal: amended.equal, differ: amended.differ, needsData: amended['NEEDS DATA'], perSweep: perSweepAmended, complete: !missing.length },
      float: { complete: !missing.length, differ: floatDiffer, differCount: floatDiffer.length },
    },
  };
}

function lean() {
  const sums = {};
  for (const l of read('SHA256SUMS').split('\n')) { const i = l.indexOf('  '); if (i > 0) sums[l.slice(i + 2)] = l.slice(0, i); }
  const local = Object.keys(sums).filter((f) => f.startsWith('../lean/') || f === 'tamper.py').sort();
  const sourcesMatch = local.every((f) => crypto.createHash('sha256').update(fs.readFileSync(path.join(KCHECK, f))).digest('hex') === sums[f]);
  const build = read('build.out'), ax = read('axioms.out');
  const decls = read('decls.txt').split('\n').map((s) => s.trim()).filter(Boolean);
  const axioms = {};
  for (const l of ax.split('\n')) {
    const m = /^'([^']+)' depends on axioms: \[(.*)\]$/.exec(l.trim());
    if (m) axioms[m[1]] = m[2].split(',').map((s) => s.trim()).sort();
    const z = /^'([^']+)' does not depend on any axioms/.exec(l.trim());
    if (z) axioms[z[1]] = [];
  }
  const k = read('leche-neuron.out');
  const kexit = exitOf(k, 'con-leche neuron');
  const accepts = kexit === 0 && /^con-leche: accepted \d+ declarations/.test(firstLine(k));
  const theorems = {};
  for (const n of decls) theorems[n] = { exported: true, axioms: axioms[n] === undefined ? null : axioms[n], kernelAccepts: accepts };
  return {
    sourcesChecked: local, sourcesMatch,
    buildExit: exitOf(build, 'lake build'), exportExit: exitOf(build, 'export'), axiomsExit: exitOf(ax, 'axioms'),
    exported: decls, kernel: { name: 'con-leche', exit: kexit, line: firstLine(k), accepts },
    theorems,
  };
}

/* keys sorted at every level, as read_a.py writes them (json.dumps sort_keys) */
const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);

const all = outputs();
const out = {
  reader: 'B: decider B (instruments/neuron-allen/decider_b.py) and the con-leche kernel',
  controls: controls(),
  species: Object.fromEntries(['human', 'mouse'].map((sp) => [sp, speciesBlock(all.filter((x) => x.out.species === sp))])),
  lean: lean(),
  xor: { model: 'the two-compartment abstraction declared in the PREREG, Step 3 (Neuron/Xor.lean)' },
};
process.stdout.write(JSON.stringify(sorted(out)) + '\n');
