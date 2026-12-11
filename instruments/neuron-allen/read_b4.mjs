// read_b4.mjs — method B of corpus/neuron-allen/lane4.plan.json (certs/neuron-allen-4.json): PREREG-4, the raw-data
// bridge (corpus/neuron-allen/bridge/PREREG-4.md), as decider B decided it.
//
// It decides nothing new. Decider B (a GPT agent, Node.js with h5wasm, written from the PREREG and the pinned sources
// alone) ran twice: revision 1 on the sealed text (out_b/, every item and control), and once more after Amendment 2,
// control 2 alone (out_b_rev2/). Both are copied unchanged into corpus/neuron-allen/bridge/decider-b. This reader
// reports, as one JSON object on stdout:
//   - decider B's inputs as it hashed them (out_b/inputs.json), held to this repository's pins: its sealed copy of
//     PREREG-4 (decider-b/inputs/PREREG-4.md, whose text above "## Amendments" must equal the PREREG's as it stands),
//     NWB-PINS.json for the NWB files, configs, sweep tables and AllenSDK sources, BRIEF-B.md for the sweep schema;
//     h5wasm 0.11.1 in package.json and package-lock.json; revision 2's own pins (the amended PREREG, which must be
//     the PREREG as it stands, and revision 1's outputs, which must be the copies here); and the code: revision 2
//     changed three files (amendment-2.diff, the diff the agent applied, as logged), and the revision-1 bytes kept in
//     decider_b-rev1/ and the current bytes in decider_b/ must hash to the git blob ids that diff names;
//   - every item of PREREG-4 per sweep and reading in one normal form, decider B's predicate for it (its word before
//     the control-2 refusal, which the plan applies itself) and the item recomputed from the values B reported;
//   - B6 per sweep, the reading of record per file;
//   - PREREG-4's five red controls as decider B ran them, rechecked from their observed values; control 2 as decider B
//     read the sealed text (its reading 10: it did not fire) and under Amendment 2 (out_b_rev2), each trial rechecked;
//   - arm S beside, OBSERVED, NOT DECIDED (rule I10 as changed in 0228a55f): AllenSDK's outputs from the pod against
//     decider B's own digests and spike lists; no item and no control reads it (readerRed.armSSpikeStep shows it);
//   - its own red controls, run live: a copy of decider B's files with one planted failing value, read again.
// Method A (read_a4.py, Python) reads decider A's outputs apart; the two share no code.
// Written 2026-12-11 by Claude (the AI model). MIT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const BRIDGE = path.join(ROOT, 'corpus', 'neuron-allen', 'bridge');
const DECB = path.join(BRIDGE, 'decider-b');
const ARMS = path.join(BRIDGE, 'arm-s', 'attempt-2', 'out');
const PREREG = path.join(BRIDGE, 'PREREG-4.md');

const H = 488386504, M = 479492800;
const SWEEPS = [['h43', H, 43, 'null'], ['h35', H, 35, 'onset'], ['h42', H, 42, 'clear'],
  ['m40', M, 40, 'null'], ['m31', M, 31, 'onset'], ['m38', M, 38, 'clear']];
const SPECIES = { [H]: 'human', [M]: 'mouse' };
const ONE = 'one reading (R-conv = R-SI)';
// suffix of the item id, decider B's spelling, the normal name
const READINGS = { [H]: [['Rconv', 'R-conv', 'R-conv'], ['RSI', 'R-SI', 'R-SI']], [M]: [['Rone', 'R-SI = R-conv', ONE]] };
const B5 = { clear: 'B5(a)', null: 'B5(b)', onset: 'B5(c)' };
const C2_REASON = 'Required red control 2 did not fire';

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const shaFile = (p) => sha(fs.readFileSync(p));
const json = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const int = (x) => (x === null || x === undefined ? x : Number(x));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ── exact rationals on BigInt, this reader's own ─────────────────────────────────────────────────────────────── */
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; }
function parseQ(s) {
  s = String(s);
  if (s.includes('/')) { const [a, b] = s.split('/'); return Q(BigInt(a), BigInt(b)); }
  const neg = s.startsWith('-'); if (neg) s = s.slice(1);
  const [i, f = ''] = s.split('.');
  const q = Q(BigInt(i + f), 10n ** BigInt(f.length));
  return neg ? Q(-q.n, q.d) : q;
}
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const abs = (a) => Q(a.n < 0n ? -a.n : a.n, a.d);
const le = (a, b) => a.n * b.d <= b.n * a.d;
const eq = (a, b) => a.n === b.n && a.d === b.d;
const str = (a) => a.n + '/' + a.d;
const norm = (s) => str(parseQ(s));
/* a C99 hexadecimal float, 0x1.<hex>p<exp>, as an exact rational */
function hexFloat(s) {
  const m = /^0x([01])\.([0-9a-f]*)p([+-]?\d+)$/.exec(s);
  if (!m) return null;
  const mant = BigInt('0x' + m[1] + (m[2] || '0')), e = BigInt(m[3]) - 4n * BigInt(m[2].length);
  return e >= 0n ? Q(mant * 2n ** e) : Q(mant, 2n ** -e);
}
/* git's blob id: sha1 of "blob <length>\0" and the bytes */
const blob = (buf) => crypto.createHash('sha1').update(Buffer.concat([Buffer.from('blob ' + buf.length + '\0'), buf])).digest('hex');

/* ── the inputs ───────────────────────────────────────────────────────────────────────────────────────────────── */
function above(text) { const i = text.indexOf('## Amendments\n'); return i < 0 ? null : text.slice(0, i); }

function readInputs(dec) {
  const inputs = json(path.join(dec, 'out_b', 'inputs.json'));
  const rev2 = json(path.join(dec, 'out_b_rev2', 'inputs.json'));
  const pins = json(path.join(BRIDGE, 'NWB-PINS.json'));
  const brief = fs.readFileSync(path.join(BRIDGE, 'BRIEF-B.md'), 'utf8');
  const prereg = fs.readFileSync(PREREG);
  const sealedCopy = fs.readFileSync(path.join(dec, 'inputs', 'PREREG-4.md'));
  const byName = new Map();
  for (const s of pins.selected) {
    byName.set('nwb-' + s.nwb.well_known_file_id + '.nwb', s.nwb.sha256);
    byName.set('neuron_config-' + s.model_id + '.json', s.config.sha256);
    byName.set(s.sweepsFile.file, s.sweepsFile.sha256);
  }
  for (const f of pins.allensdk.files) byName.set(f.path.split('/').pop(), f.sha256);
  const bad = [];
  let checked = 0, nwb = 0;
  for (const [file, e] of Object.entries(inputs.files || {})) {
    checked++;
    const name = file.split('/').pop();
    let ok;
    if (file === 'inputs/PREREG-4.md') ok = e.sha256 === sha(sealedCopy) && above(sealedCopy.toString('utf8')) !== null && above(sealedCopy.toString('utf8')) === above(prereg.toString('utf8'));
    else if (byName.has(name)) { ok = byName.get(name) === e.sha256; if (name.endsWith('.nwb')) nwb++; }
    else ok = brief.includes(e.sha256);
    if (!ok) bad.push(file);
  }
  const pkg = json(path.join(dec, 'decider_b', 'package.json'));
  const lock = json(path.join(dec, 'decider_b', 'package-lock.json'));
  const lockH5 = (lock.packages || {})['node_modules/h5wasm'] || {};
  const h5wasmPinned = inputs.h5wasm === '0.11.1' && (pkg.dependencies || {}).h5wasm === '0.11.1' &&
    lockH5.version === '0.11.1' && /^sha512-/.test(lockH5.integrity || '');
  const f2 = rev2.files || {};
  const revision2Baseline = rev2.revision === 2 && rev2.amendment === 2 && same(rev2.controlsRun, [2]) && rev2.hdf5Opened === false &&
    (f2['inputs/PREREG-4-amended.md'] || {}).sha256 === sha(prereg) &&
    (f2['inputs/PREREG-4.md'] || {}).sha256 === sha(sealedCopy) &&
    (f2['out_b/results.json'] || {}).sha256 === shaFile(path.join(dec, 'out_b', 'results.json')) &&
    (f2['out_b/inputs.json'] || {}).sha256 === shaFile(path.join(dec, 'out_b', 'inputs.json'));
  // the three files revision 2 changed: the revision-1 bytes and the current bytes against the blob ids of the diff
  const diff = fs.readFileSync(path.join(dec, 'amendment-2.diff'), 'utf8').split('\n');
  const changed = {};
  for (let i = 0; i < diff.length; i++) {
    const m = /^diff --git a\/(\S+) b\/(\S+)$/.exec(diff[i]);
    const ix = m && /^index ([0-9a-f]{40})\.\.([0-9a-f]{40})$/.exec(diff[i + 1] || '');
    if (m && ix && m[1] === m[2]) changed[m[1]] = [ix[1], ix[2]];
  }
  const names = Object.keys(changed).sort();
  const revision1Code = same(names, ['controls.mjs', 'decider_b.mjs', 'pins.mjs']) && names.every((n) =>
    blob(fs.readFileSync(path.join(dec, 'decider_b-rev1', n))) === changed[n][0] &&
    blob(fs.readFileSync(path.join(dec, 'decider_b', n))) === changed[n][1]);
  return {
    match: bad.length === 0 && checked === 12 && nwb === 2 && h5wasmPinned && revision2Baseline && revision1Code,
    checked, mismatched: bad, h5wasmPinned, revision2Baseline, revision1Code,
    run: [inputs.startedUTC, inputs.endedUTC], revision2Run: [rev2.startedUTC, rev2.endedUTC],
    reader: { node: inputs.node, h5wasm: inputs.h5wasm, hdf5: inputs.hdf5 },
  };
}

/* ── the items ────────────────────────────────────────────────────────────────────────────────────────────────── */
function finder(rows) {
  return (item, sp, sw, reading) => {
    const hit = rows.filter((r) => r.item === item && r.specimen === sp && r.sweep === sw && (reading === undefined || r.reading === reading));
    return hit.length === 1 ? hit[0] : null;
  };
}
/* decider B's predicate: its word, or, where control 2 alone made it REFUSED, the word it had before (the plan applies
   control 2 itself, revision by revision) */
function word(r) {
  if (r.verdict !== 'REFUSED') return r.verdict;
  const only2 = Array.isArray(r.reasons) && r.reasons.length > 0 && r.reasons.every((x) => x === C2_REASON);
  return only2 && r.beforeRefusal ? r.beforeRefusal.verdict : 'REFUSED';
}
function entry(subject, w, recomputed, values, witness) {
  const consistent = recomputed === null || (w === 'CERTIFIED' && recomputed === true) || (w === 'REFUTED' && recomputed === false);
  return { subject, word: w, recomputed, consistent, holds: w === 'CERTIFIED' && consistent, fails: w === 'REFUTED' && consistent,
    values, witness: w === 'REFUTED' && consistent ? (witness || null) : null };
}
const broken = (e) => Object.assign(e, { consistent: false, holds: false, fails: false, witness: null });
const ints = (l) => l.map(Number);
const decimalsOf = (s) => (s.includes('.') ? s.split('.')[1].length : 0);

function readItems(dec) {
  const rows = json(path.join(dec, 'out_b', 'results.json'));
  const inputs = json(path.join(dec, 'out_b', 'inputs.json'));
  const find = finder(rows);
  const items = {}, b6 = {}, arms = {}, b1b = new Map(), readingOfRecord = {};
  for (const [key, sp, sw, role] of SWEEPS) {
    const subj = (reading = null) => ({ specimen: sp, sweep: sw, role, reading });
    const r0 = find('B0', sp, sw), v = r0.values;
    const W = [int(v.window.start), int(v.window.count)];
    const ep = [v.stimEpoch, v.respEpoch].map((e) => [int(e.start), int(e.count)]);
    const covers = ep.every(([s, c]) => s <= W[0] && W[0] + W[1] <= s + c) && int(v.window.end) - W[0] === W[1];
    items['B0-' + key] = entry(subj(), word(r0), v.paths.length > 0 && v.stimulusLength === v.responseLength && covers, {
      lengths: [int(v.stimulusLength), int(v.responseLength)], rate: norm(v.rateHz.fraction), units: [v.stimulusUnit, v.responseUnit],
      conversions: [norm(v.stimConv.fraction), norm(v.respConv.fraction)], i0: int(v.i0), L: int(v.L), W, epochs: ep });
    for (const [suf, bname, nname] of READINGS[sp]) {
      const ra = find('B1(a)', sp, sw, bname);
      items[`B1a-${key}-${suf}`] = entry(subj(nname), word(ra), null,
        { W: [int(ra.values.start), int(ra.values.count)], sStar: norm(ra.values.stepA.fraction) });
      const rb = find('B1(b)', sp, sw, bname), vb = rb.values;
      const s = parseQ(vb.stepPA.fraction), a = vb.metadataTextPA, d = vb.decimalPlacesInMetadata;
      const diff = parseQ(vb.differencePA.fraction), bound = parseQ(vb.tolerancePA.fraction);
      const form = eq(abs(sub(s, parseQ(a))), diff) && eq(bound, Q(1n, 2n * 10n ** BigInt(d))) && d === decimalsOf(a);
      const pred = form ? le(diff, bound) : null;
      b1b.set(`${sp}/${sw}/${nname}`, pred);
      const e = entry(subj(nname), word(rb), pred, { sStarPA: str(s), aMeta: a, d, difference: str(diff), bound: str(bound) },
        rb.witness ? { sample: Number(rb.witness.index), sStarPA: str(s), aMeta: a } : null);
      items[`B1b-${key}-${suf}`] = form ? e : broken(e);
    }
    const rc = rows.filter((r) => r.item === 'B1(c)' && r.specimen === sp && r.sweep === sw);
    const units = rc.map((r) => [r.values.stimulusUnit, r.values.responseUnit]);
    const words = rc.map(word);
    const w = rc.length === READINGS[sp].length && words.every((x) => x === 'CERTIFIED') ? 'CERTIFIED' : words.includes('REFUTED') ? 'REFUTED' : 'REFUSED';
    items['B1c-' + key] = entry(subj(), w, rc.length > 0 && units.every((u) => same(u, ['Amps', 'Volts'])), { units: units[0] || null });
  }
  for (const sp of [H, M]) {
    const good = READINGS[sp].map((x) => x[2]).filter((n) => SWEEPS.filter((s) => s[1] === sp).every((s) => b1b.get(`${sp}/${s[2]}/${n}`) === true));
    const said = ((inputs.readingsOfRecord || []).find((x) => x.specimen === sp) || {}).reading;
    const saidNorm = said === 'R-SI = R-conv' ? ONE : said;
    readingOfRecord[SPECIES[sp]] = good.length === 1 && saidNorm === good[0] ? good[0] : null;
  }
  for (const [key, sp, sw, role] of SWEEPS) {
    const rec = readingOfRecord[SPECIES[sp]];
    const subj = () => ({ specimen: sp, sweep: sw, role, reading: rec });
    try {
      if (rec === null) throw new Error('no reading of record');
      const b0 = items['B0-' + key].values, W = b0.W;
      let r = find('B2(a)', sp, sw);
      items['B2a-' + key] = entry(subj(), word(r), int(r.values.start) === int(r.values.i0) && int(r.values.i0) === b0.i0 && int(r.values.start) === W[0],
        { reading: rec, start: int(r.values.start), i0: int(r.values.i0) });
      r = find('B2(b)', sp, sw);
      items['B2b-' + key] = entry(subj(), word(r), int(r.values.count) === int(r.values.L) + 1 && int(r.values.expected) === b0.L + 1 && int(r.values.count) === W[1],
        { reading: rec, count: int(r.values.count), Lplus1: int(r.values.L) + 1 });
      const ra = find('B3(a)', sp, sw, 'E1 / E0'), rb = find('B3(b)', sp, sw, 'E1 / E2'), rc = find('B3(c)', sp, sw, 'E2 / R');
      const E0 = ra.values.E0, E1 = ra.values.E1, E2 = rb.values.E2, R = rc.values.R;
      const listsOk = [E0, E1, E2, R].every((x) => int(x.count) === x.steps.length) && same(rb.values.E1, E1) && same(rc.values.E2, E2);
      const out = (x) => [ints(x.before), ints(x.after)];
      const wa = ra.beforeRefusal ? ra.beforeRefusal.witness : ra.witness;
      const e3a = entry(subj(), word(ra), listsOk ? int(E1.count) === int(E0.count) : null,
        { reading: rec, nE0: int(E0.count), nE1: int(E1.count), KE0: ints(E0.steps), KE1: ints(E1.steps) },
        wa ? { nE0: int(wa.E0.count), nE1: int(wa.E1.count), firstParting: { E0ConfigStep: int(wa.E0.step), E1SampleFromOnset: int(wa.E1.step) - W[0] }, class: wa.classification } : null);
      const e3b = entry(subj(), word(rb), listsOk ? int(E1.count) === int(E2.count) && same(E1.steps, E2.steps) : null,
        { reading: rec, nE1: int(E1.count), nE2: int(E2.count), KE1: ints(E1.steps), KE2: ints(E2.steps), outsideE1: out(E1), outsideE2: out(E2) });
      const e3c = entry(subj(), word(rc), listsOk ? int(E2.count) === int(R.count) && same(E2.steps, R.steps) : null,
        { reading: rec, nE2: int(E2.count), nR: int(R.count), KE2: ints(E2.steps), KR: ints(R.steps), outsideR: out(R), voltageSha256R: R.voltageSha256LE });
      items['B3a-' + key] = listsOk ? e3a : broken(e3a);
      items['B3b-' + key] = listsOk ? e3b : broken(e3b);
      items['B3c-' + key] = listsOk ? e3c : broken(e3c);
      arms[key] = { R, W };
      r = find('B4', sp, sw);
      const dtype = r.values.sourceDtype === '<f' ? 'float32' : r.values.sourceDtype;
      items['B4-' + key] = entry(subj(), word(r), dtype === 'float32' && r.values.E2Reading === 'R-SI' && (r.values.recordReading === 'R-SI = R-conv' ? ONE : r.values.recordReading) === rec,
        { stimulusSha256E2: r.values.stimulusSha256LE, stimulusLength: int(r.values.samplesChecked), storedDtype: dtype, branch: r.values.E2Reading });
      r = find(B5[role], sp, sw, 'D0');
      const cD0 = int(r.values.D0), allen = int(r.values.metadataCount);
      const vals = { reading: rec, cD0, cD1: int(r.values.D1), numSpikes: allen };
      let pred;
      if (role === 'clear') { vals.allenInW = int(r.values.allenWindow.count); pred = cD0 === allen && allen === vals.allenInW; }
      else if (role === 'null') { vals.allenInW = int(r.values.allenWindow.count); pred = cD0 === 0; }
      else pred = cD0 === allen;
      const w5 = word(r);
      items['B5-' + key] = entry(subj(), w5, pred, vals, w5 === 'REFUTED' ? { cD0, numSpikes: allen } : null);
      const r6 = find('B6', sp, sw).values;
      b6[key] = { nE1: int(r6.E1), cD0: int(r6.D0), allen: int(r6.metadataCount), signedError: int(r6.signedError), zeroError: int(r6.zeroPredictorError) };
      b6[key].consistent = b6[key].nE1 === int(E1.count) && b6[key].cD0 === cD0 && b6[key].allen === allen &&
        b6[key].signedError === b6[key].nE1 - cD0 && b6[key].zeroError === -cD0;
    } catch (e) {
      if (!(e instanceof TypeError || /no reading of record/.test(e.message))) throw e;
      // PREREG-4: with no reading of record every item of the file after B1 is REFUSED for statement; a row missing
      // or malformed likewise leaves the item neither held nor failed
      for (const k of ['B2a-', 'B2b-', 'B3a-', 'B3b-', 'B3c-', 'B4-', 'B5-'])
        items[k + key] = { subject: subj(), word: null, recomputed: null, consistent: false, holds: false, fails: false, values: null, witness: null };
      b6[key] = null;
    }
  }
  return { items, b6, readingOfRecord, arms };
}

/* ── the controls ─────────────────────────────────────────────────────────────────────────────────────────────── */
function readControls(dec, items) {
  const c = json(path.join(dec, 'out_b', 'controls.json'));
  const c2r = json(path.join(dec, 'out_b_rev2', 'controls.json'));
  const one = (list, id) => { const h = list.filter((x) => x.id === id); return h.length === 1 ? h[0] : null; };
  const key = (sp, role) => SWEEPS.find((s) => s[1] === sp && s[3] === role)[0];
  const out = {};
  try {
    const x = one(c, 1), counts = {};
    let ok = x.fired === true && x.observed.length === 2;
    for (const o of x.observed) {
      counts[SPECIES[o.specimen]] = [o.wrongCount, o.originalCount];
      ok = ok && o.fired === true && o.units.length === 3 && o.units.every((u) => u.verdict === 'REFUTED') &&
        o.wrongCount !== o.originalCount && o.originalCount === items['B3b-' + key(o.specimen, 'clear')].values.nE1;
    }
    out.c1 = { fired: ok, clearE1WrongAndRecord: counts };
  } catch { out.c1 = { fired: false }; }
  const trials = (x) => x.observed.flatMap((o) => o.trials.map((t) => ({ specimen: o.specimen, ...t })));
  try {
    const x = one(c, 2);
    const sealed = x.fired === true && trials(x).every((t) => t.B2a === 'REFUTED' && t.B2b === 'REFUTED' && t.fired === true);
    const y = one(c2r, 2), ty = trials(y);
    const amended = y.fired === true && ty.length === 6 && ty.every((t) => {
      const k = SWEEPS.find((s) => s[1] === t.specimen && s[2] === t.sweep)[0], b0 = items['B0-' + k].values;
      return t.original.start === b0.W[0] && t.original.end === b0.W[0] + b0.W[1] && t.changed.start === b0.i0 + 1 &&
        t.changed.end - t.changed.start === b0.L + 2 && t.lastSpike === t.changed.end - 1 && t.lastSpike >= t.original.end &&
        t.newCount === t.oldCount + 1 && t.B2a === 'REFUTED' && t.B2b === 'REFUTED' && t.fired === true;
    });
    out.c2 = { sealed, amended, readingOfTheSealedText: 'reading 10: the original last step of W',
      sealedTrials: trials(x).map((t) => ({ sweep: t.sweep, spike: t.lastSpike, countsInWAndWprime: [t.oldCount, t.newCount] })),
      amendedTrials: ty.map((t) => ({ sweep: t.sweep, spike: t.lastSpike, countsInWAndWprime: [t.oldCount, t.newCount] })) };
  } catch { out.c2 = { sealed: false, amended: false }; }
  try {
    const o = one(c, 3).observed;
    out.c3 = { fired: one(c, 3).fired === true && o.strict.E2.count === 0 && o.strict.R.count === 0 && o.inclusive.E2.count === 1 &&
      same(o.inclusive.E2.steps, [1]) && o.inclusive.R.count === 1 && o.B3c === 'REFUTED' };
  } catch { out.c3 = { fired: false }; }
  try {
    const x = one(c, 4);
    out.c4 = { fired: x.fired === true && x.observed.length === 2 && x.observed.every((o) => o.fired === true && o.originalCount === 0 &&
      o.originalCount === items['B5-' + key(o.specimen, 'null')].values.cD0 && o.changedCount === 1 && o.nullVerdict === 'REFUTED' &&
      o.clearVerdict === 'REFUTED' && o.clearChangedMetadata === o.clearOriginalMetadata + 1 &&
      o.clearOriginalMetadata === items['B5-' + key(o.specimen, 'clear')].values.numSpikes) };
  } catch { out.c4 = { fired: false }; }
  try {
    const x = one(c, 5);
    out.c5 = { fired: x.fired === true && x.observed.exitCode !== 0 && x.observed.refusedKind === 'data' && x.observed.stage === 'preflight' };
  } catch { out.c5 = { fired: false }; }
  return out;
}

/* ── arm S, observed ──────────────────────────────────────────────────────────────────────────────────────────── */
function npySteps(p) {
  const b = fs.readFileSync(p);
  if (b.subarray(0, 6).toString('latin1') !== '\x93NUMPY') return null;
  const hl = b[6] === 1 ? b.readUInt16LE(8) : b.readUInt32LE(8), off = b[6] === 1 ? 10 : 12;
  const head = b.subarray(off, off + hl).toString('latin1');
  const shape = /'shape':\s*\((\d*),?\)/.exec(head);
  if (!shape || /'fortran_order':\s*True/.test(head)) return null;
  const n = Number(shape[1] || 0);
  if (n === 0) return [];
  if (!/'descr':\s*'<i8'/.test(head)) return null;
  const out = [];
  for (let i = 0; i < n; i++) out.push(Number(b.readBigInt64LE(off + hl + 8 * i)));
  return out;
}
function readArmS(arms, items, armsOf) {
  const small = path.join(arms, 'small');
  const manifest = new Map();
  for (const l of fs.readFileSync(path.join(small, 'MANIFEST.sha256'), 'utf8').split('\n')) {
    const p = l.trim().split(/\s+/);
    if (p.length === 3) manifest.set(p[1], [p[0], Number(p[2])]);
  }
  const files = fs.readdirSync(small).filter((f) => f !== 'MANIFEST.sha256').sort();
  const equal = files.filter((f) => { const m = manifest.get(f), b = fs.readFileSync(path.join(small, f)); return m && m[0] === sha(b) && m[1] === b.length; });
  const large = {};
  let cur = null;
  for (const l of fs.readFileSync(path.join(arms, 'large-arrays.txt'), 'utf8').split('\n')) {
    const h = /^(human|mouse)-(\d+)-sweep(\d+) /.exec(l);
    if (h) { cur = h[2] + '/' + h[3]; large[cur] = {}; continue; }
    const a = /^\s+(stimulus|voltage) npy sha256 ([0-9a-f]{64}) .*layout bytes \d+ sha256 ([0-9a-f]{64})\s*$/.exec(l);
    if (a && cur) large[cur][a[1]] = { npy: a[2], layout: a[3] };
  }
  const sweeps = {};
  for (const [key, sp, sw] of SWEEPS) {
    try {
      const stem = `${SPECIES[sp]}-${sp}-sweep${sw}`;
      const meta = json(path.join(small, stem + '-meta.json'));
      const lg = large[sp + '/' + sw] || {};
      const steps = npySteps(path.join(small, stem + '-spike_time_steps.npy'));
      const { R, W } = armsOf[key];
      const full = [...R.before, ...R.steps, ...R.after].map(Number);
      const dt = hexFloat(meta.neuron_dt_hex);
      sweeps[key] = {
        stimulusLayoutSha256: (lg.stimulus || {}).layout || null,
        stimulusEqualsE2: (lg.stimulus || {}).layout === items['B4-' + key].values.stimulusSha256E2,
        voltageEqualsR: (lg.voltage || {}).layout === R.voltageSha256LE,
        spikeStepsEqualR: steps !== null && same(steps, full),
        countInW: steps === null ? null : steps.filter((t) => W[0] <= t && t < W[0] + W[1]).length,
        dtEqualsR: dt !== null && eq(dt, parseQ(R.dt.fraction)),
        pipelineVersion: meta.pipeline_version, error: meta.error,
        agreesWithMeta: (lg.stimulus || {}).layout === meta.stimulus_layout.sha256_layout && (lg.voltage || {}).layout === meta.voltage_layout.sha256_layout &&
          (lg.stimulus || {}).npy === (manifest.get(stem + '-stimulus.npy') || [])[0] && (lg.voltage || {}).npy === (manifest.get(stem + '-voltage.npy') || [])[0],
      };
    } catch (e) { if (!(e instanceof TypeError)) throw e; sweeps[key] = { unreadable: true }; }
  }
  const sdk = (json(path.join(small, 'sdk-hashes.json')).files || []), fetched = json(path.join(small, 'fetch-hashes.json'));
  return {
    note: 'observed, not decided: no item and no control reads this block (PREREG-4, Arm S; rule I10)',
    pod: { sdkPinsEqual: sdk.length === 4 && sdk.every((x) => x.equal === true && x.sha256 === x.pin),
      fetchPinsEqual: fetched.length === 4 && fetched.every((x) => x.equal === true && x.sha256 === x.pin),
      smallFiles: files.length, smallFilesEqualToManifest: equal.length },
    sweeps,
  };
}

/* ── one reading, and the planted ones ────────────────────────────────────────────────────────────────────────── */
function read(dec, arms) {
  const inputs = readInputs(dec);
  const { items, b6, readingOfRecord, arms: armsOf } = readItems(dec);
  return { inputs, items, b6, readingOfRecord, controls: readControls(dec, items), observedArmS: readArmS(arms, items, armsOf) };
}

function planted(edit, pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'read-b4-'));
  try {
    const dec = path.join(tmp, 'decider-b'), arms = path.join(tmp, 'arm-s');
    fs.cpSync(DECB, dec, { recursive: true });
    fs.cpSync(ARMS, arms, { recursive: true });
    edit(dec, arms);
    return pick(read(dec, arms));
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
const editJson = (p, change) => { const o = json(p); change(o); fs.writeFileSync(p, JSON.stringify(o, null, 2)); };
const flip = (p) => { const b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); };
const states = (o) => Object.fromEntries(Object.entries(o.items).map(([k, v]) => [k, [v.holds, v.fails]]));

function readerRed(base) {
  const it = (k) => (o) => ({ holds: o.items[k].holds, fails: o.items[k].fails, consistent: o.items[k].consistent });
  const rowOf = (rows, item, sp, sw, reading) => rows.find((r) => r.item === item && r.specimen === sp && r.sweep === sw && (reading === undefined || r.reading === reading));
  return {
    // B3(a) on the mouse clear sweep written CERTIFIED (before the control-2 refusal) while its counts are 41 and 46
    predicateFlipped: planted((dec) => editJson(path.join(dec, 'out_b', 'results.json'), (rows) => {
      const r = rowOf(rows, 'B3(a)', M, 38); r.beforeRefusal = { verdict: 'CERTIFIED' };
    }), it('B3a-m38')),
    // the amended control 2 on the mouse clear sweep written with no count change in W'
    rev2CountUnchanged: planted((dec) => editJson(path.join(dec, 'out_b_rev2', 'controls.json'), (list) => {
      for (const o of list[0].observed) for (const t of o.trials) if (t.sweep === 38) t.newCount = t.oldCount;
    }), (o) => ({ amended: o.controls.c2.amended })),
    // one byte of revision 1's results.json changed: not the baseline revision 2 pinned
    baselineByte: planted((dec) => {
      const p = path.join(dec, 'out_b', 'results.json');
      fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace('W begins at the metadata start index i0.', 'W begins at the metadata start index i0!'));
    }, (o) => ({ match: o.inputs.match, revision2Baseline: o.inputs.revision2Baseline })),
    // h5wasm's version in package-lock.json changed: not the pinned reader
    lockVersion: planted((dec) => editJson(path.join(dec, 'decider_b', 'package-lock.json'), (l) => { l.packages['node_modules/h5wasm'].version = '0.11.2'; }),
      (o) => ({ match: o.inputs.match, h5wasmPinned: o.inputs.h5wasmPinned })),
    // one byte of the revision-1 controls.mjs changed: no longer the blob the diff names
    rev1CodeByte: planted((dec) => flip(path.join(dec, 'decider_b-rev1', 'controls.mjs')),
      (o) => ({ match: o.inputs.match, revision1Code: o.inputs.revision1Code })),
    // one of arm S's spike steps on the mouse clear sweep moved by one: the observation moves, no item does
    armSSpikeStep: planted((dec, arms) => {
      const p = path.join(arms, 'small', 'mouse-479492800-sweep38-spike_time_steps.npy');
      const b = fs.readFileSync(p), off = b.length - 8; b.writeBigInt64LE(b.readBigInt64LE(off) + 1n, off); fs.writeFileSync(p, b);
    }, (o) => ({ spikeStepsEqualR: o.observedArmS.sweeps.m38.spikeStepsEqualR, itemsUnchanged: same(states(o), states(base)) })),
    // B1(b)'s exact difference on the human onset sweep (R-SI) changed: it no longer follows from the two values
    differenceChanged: planted((dec) => editJson(path.join(dec, 'out_b', 'results.json'), (rows) => {
      const r = rowOf(rows, 'B1(b)', H, 35, 'R-SI'); r.values.differencePA.fraction = '362553044/858993459200000000000';
    }), it('B1b-h35-RSI')),
  };
}

const out = read(DECB, ARMS);
out.reader = 'B: decider B\'s run on the sealed text (corpus/neuron-allen/bridge/decider-b/out_b) and its run of control 2 under Amendment 2 (out_b_rev2), read by read_b4.mjs';
out.readerRed = readerRed(out);
process.stdout.write(JSON.stringify(out) + '\n');
