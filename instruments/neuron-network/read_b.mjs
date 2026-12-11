// read_b.mjs — method B of corpus/neuron-network/lane.plan.json (certs/neuron-network.json): the primary claim of
// corpus/neuron-network/PREREG-NET.md as the second count decided it.
//
// It decides nothing new. The second count (corpus/neuron-network/second-count/second_count.py) is the independent
// recount the PREREG requires ("The second count"): a fresh agent, given the PREREG and the frozen exports only, wrote
// its own program and recomputed c_s for both primary arms at every seed. This reader reads its out.json and reports,
// as one JSON object on stdout:
//   - whether out.json is the output of the pinned program (its program_sha256), read the pinned frozen.json, the
//     sealed confirmation inputs (re-hashed here) and the frozen exports: each export sha256 it lists is the one
//     frozen.json lists, and the 20 primary exports copied into the corpus re-hash to it; each seed's test rows hash
//     (sha256 of Python's json.dumps of the list) is recomputed here from partitions-confirm.json;
//   - the primary: c_s for both arms at every seed as the second count gives them, d_s recomputed here, E+ and E- by
//     the 9th ORDER STATISTIC (method A counts), the PREREG's reading, and whether out.json's own d_s, counts and
//     words say the same;
//   - the second count's seven controls and the runner's eleven (controls.json);
//   - its own red controls, run live: a copy of out.json (or of an export) with one planted failing value, read again.
// The second count's program is not run here: its paths point at the folder in notes/ where it ran. Method A
// (read_a.py, Python) reads the runner's outputs apart; the two share no code.
// Written 2026-12-11 by Claude (the AI model). MIT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const LANE = path.join(ROOT, 'corpus', 'neuron-network');
const SC = path.join(LANE, 'second-count');
const OUT = path.join(LANE, 'confirm-out', 'attempt-1');
const CONFIRM = path.join(LANE, 'confirm');
/* PREREG-NET, "Primary effect": Δ = 4 rows, at least 9 of the 10 seeds */
const DELTA = 4, K = 9;

const hash = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const fileHash = (p) => { try { return hash(fs.readFileSync(p)); } catch { return null; } };

/* E+ : the 9th largest d is >= Δ; E- : the 9th smallest d is <= -Δ. Also how many seeds reach each side. */
function ruleOrder(ds) {
  const hi = [...ds].sort((a, b) => b - a), lo = [...ds].sort((a, b) => a - b);
  return {
    plus: { count: ds.filter((d) => d >= DELTA).length, holds: hi.length >= K && hi[K - 1] >= DELTA },
    minus: { count: ds.filter((d) => d <= -DELTA).length, holds: lo.length >= K && lo[K - 1] <= -DELTA },
  };
}

function read(sc, out) {
  const o = json(path.join(sc, 'out.json'));
  const frozen = json(path.join(out, 'frozen.json'));
  const seeds = json(path.join(CONFIRM, 'seeds-confirm.json')).seeds.map(String);
  const parts = json(path.join(CONFIRM, 'partitions-confirm.json')).partitions;
  const inputs = Object.entries(o.inputs_sha256 || {});
  const exportsListed = Object.entries(o.exports_read_sha256 || {});
  /* the primary's keys, <seed>-<task>-w<width>-<model>, give the task, the width and the two models */
  const keys = exportsListed.map(([k]) => /^(\d+)-([a-z0-9]+)-w(\d+)-(H-BAND|H-STEP)$/.exec(k));
  const tasks = new Set(keys.map((m) => m && m[2])), widths = new Set(keys.map((m) => m && Number(m[3])));
  const check = {
    programMatches: o.program_sha256 === fileHash(path.join(sc, 'second_count.py')),
    frozenMatches: o.frozen_json_sha256 === fileHash(path.join(out, 'frozen.json')) && o.frozen_at === frozen.frozen_at,
    inputsMatch: inputs.length === 5 && inputs.every(([f, h]) => fileHash(path.join(CONFIRM, f)) === h),
    exportsMatchFrozen: exportsListed.length === 2 * seeds.length && exportsListed.every(([k, h]) => frozen.exports[k] === h),
    exportsRehashed: exportsListed.length > 0 && exportsListed.every(([k, h]) => fileHash(path.join(out, 'nets', k + '.json')) === h),
    testRowsMatch: (o.per_seed || []).length === seeds.length && (o.per_seed || []).every((r) => {
      const te = parts[String(r.seed)] && parts[String(r.seed)].mixed8 && parts[String(r.seed)].mixed8.test;
      return Array.isArray(te) && hash('[' + te.join(', ') + ']') === r.test_rows_sha256;
    }),
    truthTableMatches: o.truth_table_matches_tasks_json === true,
    failures: o.failures === undefined ? null : o.failures,
    allFinite: (o.per_seed || []).every((r) => r['finite_H-BAND'] === true && r['finite_H-STEP'] === true),
    zeroLogitTestRows: (o.per_seed || []).reduce((n, r) => n + (r['zero_logit_test_rows_H-BAND'] || []).length + (r['zero_logit_test_rows_H-STEP'] || []).length, 0),
    clock: { start: o.start_utc || null, end: o.end_utc || null },
  };
  const ready = check.programMatches && check.frozenMatches && check.inputsMatch && check.exportsMatchFrozen &&
    check.exportsRehashed && check.testRowsMatch && check.truthTableMatches && Array.isArray(check.failures) && check.failures.length === 0;

  /* c as the second count gives it, in the sealed seed order */
  const bySeed = new Map((o.per_seed || []).map((r) => [String(r.seed), r]));
  const c = {};
  for (const s of seeds) {
    const r = bySeed.get(s);
    const v = (m) => (r && Number.isInteger(r['c_' + m]) ? r['c_' + m] : null);
    c[s] = { 'H-BAND': v('H-BAND'), 'H-STEP': v('H-STEP') };
  }
  const have = seeds.every((s) => c[s]['H-BAND'] !== null && c[s]['H-STEP'] !== null);
  const d = have ? seeds.map((s) => c[s]['H-BAND'] - c[s]['H-STEP']) : null;
  const rule = have ? ruleOrder(d) : null;
  /* does out.json say what its own c say? its d per seed, its d list, its counts, its two words */
  const consistent = have && seeds.every((s, i) => bySeed.get(s).d === d[i]) && JSON.stringify(o.d_s) === JSON.stringify(d) &&
    o.seeds_d_ge_4 === rule.plus.count && o.seeds_d_le_minus_4 === rule.minus.count && o.E_plus === rule.plus.holds && o.E_minus === rule.minus.holds;
  const decided = ready && consistent;
  const models = new Set(keys.map((m) => m && m[4]));
  const signOfD = (sg) => have && models.size === 2 && seeds.every((s) => bySeed.get(s).d === sg * (c[s]['H-BAND'] - c[s]['H-STEP']));
  const armOf = (side) => (signOfD(1) && !signOfD(-1) ? (side === 1 ? 'H-BAND' : 'H-STEP') : signOfD(-1) && !signOfD(1) ? (side === 1 ? 'H-STEP' : 'H-BAND') : null);
  const plus = decided ? rule.plus : { count: null, holds: null }, minus = decided ? rule.minus : { count: null, holds: null };
  const primary = {
    claim: {
      task: tasks.size === 1 ? [...tasks][0] : null, width: widths.size === 1 ? [...widths][0] : null,
      /* the arm is the model whose c comes first in out.json's d at every seed; Δ and k are this reader's, from the PREREG */
      arm: armOf(1), comparator: armOf(-1), delta: DELTA, n: (o.per_seed || []).length, k: K,
    },
    seeds, c, d, ready, internallyConsistent: consistent, plus, minus,
    reading: decided ? (plus.holds ? 'favourable' : minus.holds ? 'unfavourable' : 'inconclusive') : null,
  };

  const scControls = o.controls || [];
  const runner = json(path.join(out, 'controls.json'));
  const controls = {
    secondCount: { firedCount: scControls.filter((x) => x.fired === true).length, total: scControls.length, ids: scControls.map((x) => x.id.split(' ')[0]) },
    runner: { firedCount: Object.values(runner).filter((x) => x && x.fired === true).length, total: Object.keys(runner).length },
  };
  return { secondCount: check, primary, controls };
}

function ruleEdge() {
  const nine = [...Array(9).fill(4), 3], eight = [...Array(8).fill(4), 3, 3];
  return {
    plusNineOfTen: ruleOrder(nine).plus.holds, plusEightOfTen: ruleOrder(eight).plus.holds,
    minusNineOfTen: ruleOrder(nine.map((x) => -x)).minus.holds, minusEightOfTen: ruleOrder(eight.map((x) => -x)).minus.holds,
  };
}

/* copy the second count's folder and the runner's outputs, plant one failing value, read the copy */
function planted(edit, pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'read-b-net-'));
  try {
    const sc = path.join(tmp, 'second-count'), out = path.join(tmp, 'out');
    fs.cpSync(SC, sc, { recursive: true });
    fs.cpSync(OUT, out, { recursive: true });
    edit(sc, out);
    return pick(read(sc, out));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
const editOut = (change) => (sc) => { const p = path.join(sc, 'out.json'); const o = json(p); change(o); fs.writeFileSync(p, JSON.stringify(o, null, 1)); };
const flip = (h) => (h[0] === '0' ? '1' : '0') + h.slice(1);
const S3 = '1446732536', S1 = '1052816009';
const row = (o, s) => o.per_seed.find((r) => String(r.seed) === s);

function readerRed() {
  return {
    /* one c changed in out.json, its d left as it was: read as itself, and out.json no longer agrees with itself */
    cChanged: planted(editOut((o) => { row(o, S3)['c_H-BAND'] = 47; }),
      (r) => ({ c: r.primary.c[S3]['H-BAND'], internallyConsistent: r.primary.internallyConsistent, plusHolds: r.primary.plus.holds })),
    /* one export sha256 in out.json changed: it is not the frozen export */
    exportHashChanged: planted(editOut((o) => { const k = S1 + '-mixed8-w16-H-BAND'; o.exports_read_sha256[k] = flip(o.exports_read_sha256[k]); }),
      (r) => ({ exportsMatchFrozen: r.secondCount.exportsMatchFrozen, plusHolds: r.primary.plus.holds })),
    /* one byte of a copied primary export changed: it no longer re-hashes */
    exportByteChanged: planted((sc, out) => { const p = path.join(out, 'nets', S1 + '-mixed8-w16-H-STEP.json'); const b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); },
      (r) => ({ exportsRehashed: r.secondCount.exportsRehashed, plusHolds: r.primary.plus.holds })),
    /* out.json said to come from another program */
    programChanged: planted(editOut((o) => { o.program_sha256 = flip(o.program_sha256); }),
      (r) => ({ programMatches: r.secondCount.programMatches, plusHolds: r.primary.plus.holds })),
    /* one second-count control written as not fired */
    controlNotFired: planted(editOut((o) => { o.controls[6].fired = false; }), (r) => ({ firedCount: r.controls.secondCount.firedCount })),
    /* E+ written true: the word does not follow from its own counts */
    wordPlanted: planted(editOut((o) => { o.E_plus = true; }), (r) => ({ internallyConsistent: r.primary.internallyConsistent, plusHolds: r.primary.plus.holds })),
  };
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const result = read(SC, OUT);
result.reader = 'B: the second count of the primary (corpus/neuron-network/second-count/out.json), read by read_b.mjs';
result.ruleEdge = ruleEdge();
result.readerRed = readerRed();
process.stdout.write(JSON.stringify(sorted(result)) + '\n');
