#!/usr/bin/env node
/* build-report-neuron-allen.js — reports/neuron-allen.html: the neuron-allen lane (corpus/neuron-allen/PREREG.md), built
   on the operator's word of 10 December 2026 ("build the neuron page, very visual and maybe a neuron demonstration …
   Send live when ready").

   THE ANGLE. The hook is Step 3: Gidon et al. 2020 (Science 367:83) report that the dendritic calcium action potentials
   of human layer 2/3 neurons let one neuron compute XOR, which a single threshold unit cannot. Lean decides it for a
   declared two-compartment abstraction with the dCaAP rule of ModelDB 254217 (X1, X2, X3, CERTIFIED); the full NEURON
   morphology is REFUSED for statement (X4), and the page says so in its deck and in its first section.

   THE PAGE. (1) A living neuron, labelled a simulation: a two-compartment cell drawn as a neuron (tools/lib/neuron-shape.js)
   whose two inputs the reader toggles; the dendrite's calcium spike rises to the height the proved closed form gives
   (Neuron.Xor.dend_eq), the soma fires when it reaches θ_s, and the four inputs fill a truth table. (2) The hero: the
   (a, θ_s) plane with the proved region (Neuron.Xor.computesXor_iff) in decided ink and the reader's point dotted,
   draggable. (3) The replay field: every one of the 1,218 Allen GLIF1 models (174 human, 1,044 mouse) as a mark at its
   exact θ·G and its share of steps that agree, shaped by where θ·G falls against the cell's bracket, under the sealed
   reading first and Amendment 1 beside it; press a mark for its sweeps, exact against recorded.

   (4) The gate (added on his word of 10 December 2026): PREREG-2's seventeen items, read from certs/neuron-allen-3.json,
   which is re-derived first; the noise radii drawn are the record's constants, ordered as drawn or the build stops.
   (5) The branched unit (added on his word of 11 December 2026): PREREG-3 Part B, B1 to B5, read from
   certs/neuron-allen-5.json, re-derived first; every Part B item CERTIFIED in both revisions, which may differ in Part
   A's G10 only; the window figure is decided in exact rationals from B3's constants and N11, and must show parity.
   (6) Two gates and the serial chain (same day): PREREG-5, E1 to E5c, read from certs/neuron-allen-6.json, re-derived
   first; its radii must be the gate section's N5 to N8, or the build stops.

   THE GATES. Every number is read from certs/neuron-allen-2.json (re-derived first by tools/record-lane-v3.js --check)
   and from corpus/neuron-allen/RESULTS-A.jsonl, whose sha256 the record pins. The builder re-counts every species
   aggregate from the per-sweep rows, recomputes every bracket and comparison in exact rational arithmetic (BigInt), and
   refuses the page if one differs from the record or from decider A's row. The unit's formula and the demonstration's
   state (one function each, shipped to the page as their own source) are checked against the proved region on a grid
   with its boundary points. The data shipped to the field are re-counted with the page's own comparison function and
   must give the record's counts. Amendment 1's equal steps are split (both zero; a recorded spike, and equal; an
   always-zero predictor) and the split must add up to the record's amended total. Seven red controls must be caught: a
   planted recorded count in the rows; a split that does not add up; a soma that fires
   on > instead of ≥; a demonstration that scores OR as XOR; one that swaps the inputs; a page function that reads null
   as 0 under the sealed reading; a planted count in the shipped data.

   Allen data are non-commercial (corpus/neuron-allen/LICENSE-DATA.md): the page carries derived numbers and Allen's
   recorded spike counts, with the citation the Allen Institute asks for on the same page.

   usage: node tools/build-report-neuron-allen.js [--out FILE]      (default reports/neuron-allen.html)       MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const die = (m) => { console.error('NEURON-ALLEN REPORT REFUSED: ' + m); process.exit(1); };
const OUT = (() => { const i = process.argv.indexOf('--out'); return i > 0 ? path.resolve(process.argv[i + 1]) : path.join(ROOT, 'reports', 'neuron-allen.html'); })();

/* ---- the record re-derives before a word is written ---- */
const REC = 'certs/neuron-allen-2.json', RES = 'corpus/neuron-allen/RESULTS-A.jsonl', XOR = 'instruments/neuron-allen/lean/Neuron/Xor.lean';
{
  const r = cp.spawnSync(process.execPath, ['tools/record-lane-v3.js', '--check', REC], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) die('the record does not re-derive: ' + String(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' '));
}
const J = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const sha = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');
const D = J(REC);
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const e = C.esc;
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const rec = (rel, label) => a(GH + rel, label || rel);
const num = (n) => Number(n).toLocaleString('en-US');

/* ---- what the prose says, checked against the record ---- */
const [O1, O2] = D.outcomes;
if (!O1 || !O2 || O1.revision !== 1 || O2.revision !== 2) die('the record does not carry revisions 1 and 2');
const SP = ['human', 'mouse'];
const WANT = { X1: 'CERTIFIED', X2: 'CERTIFIED', X3: 'CERTIFIED', X4: 'REFUSED' };
for (const s of SP) for (const k of ['S1a', 'S1b', 'S1c', 'S2', 'S2F']) WANT[k + '-' + s] = 'CERTIFIED';
const item = (O, id) => O.items.find((i) => i.id === id) || die('revision ' + O.revision + ' has no item ' + id);
for (const O of [O1, O2]) for (const [id, v] of Object.entries(WANT)) if (item(O, id).verdict !== v) die('revision ' + O.revision + ' ' + id + ' is ' + item(O, id).verdict + ', the page says ' + v);
for (const O of [O1, O2]) if (item(O, 'X4').kind !== 'statement') die('X4 is no longer REFUSED for statement');
if (O2.verdicts.certified !== 13 || O2.verdicts.refused !== 1 || O2.verdicts.refuted !== 0) die('revision 2 is no longer 13 CERTIFIED and 1 REFUSED');
for (const O of [O1, O2]) for (const c of O.controls) if (c.blocking && !(c.fired.A && c.fired.B)) die('control ' + c.id + ' did not fire in both methods');
const NCTL = O2.controls.length;
if (D.pins[RES] !== sha(RES)) die(RES + ' is not the file the record pins');
if (D.pins[XOR] !== sha(XOR)) die(XOR + ' is not the file the record pins');
const DPINS = J('corpus/neuron-allen/DATA-PINS.json');
if (D.pins['corpus/neuron-allen/DATA-PINS.json'] !== sha('corpus/neuron-allen/DATA-PINS.json')) die('corpus/neuron-allen/DATA-PINS.json is not the file the record pins');
if (!(DPINS.fetchLog.lines > 0) || DPINS.modelLists.length !== 2) die('DATA-PINS.json no longer counts its fetch log or pins two model lists');
const A1 = O2.amendments.find((x) => x.id === 'A1') || die('revision 2 carries no Amendment 1');
if (!/made after its numbers were seen/.test(O2.standing)) die('revision 2 no longer says Amendment 1 was made after its numbers were seen');

/* the theorem, as the record states it and as the Lean file writes it */
const X2T = item(O2, 'X2').statement.text, X3T = item(O2, 'X3').statement.text;
const X3M = /if and only if (39 < a and exp\(\(390 − 20a\)\/117\) < θ_s ≤ exp\(\(390 − 10a\)\/117\))/.exec(X3T) || die('X3 no longer states the region the toy draws');
const REGION = X3M[1];
const X2M = /the triple \((\d+), (\d+), (\d+\/\d+)\)/.exec(X2T) || die('X2 no longer names its triple');
const TRIPLE = '(' + X2M[1] + ', ' + X2M[2] + ', ' + X2M[3] + ')';
if (TRIPLE !== '(40, 1, 1/2)') die('X2 names ' + TRIPLE + ', the toy marks (40, 1, 1/2)');
const LEAN = fs.readFileSync(path.join(ROOT, XOR), 'utf8');
for (const s of ['39 < a ∧ exp ((390 - 20 * a) / 117) < θs ∧ θs ≤ exp ((390 - 10 * a) / 117)',
  'dend a x₁ x₂ = if a * (ind x₁ + ind x₂) > 39 then\n      exp ((390 - 10 * a * (ind x₁ + ind x₂)) / 117) else 0',
  'theorem computesXor_40_half : ComputesXor 40 1 (1 / 2)', 'def vth : ℝ := -36', 'def vrest : ℝ := -75', 'def D : ℝ := 3 / 10'])
  if (!LEAN.includes(s)) die('Xor.lean no longer says: ' + s.split('\n')[0]);
const LEANV = (/Lean (\d+\.\d+\.\d+) builds/.exec(item(O2, 'S1b-human').statement.text) || die('S1b names no Lean version'))[1];
const HOLV = (/HOL4 (trindemossen-[\w-]+)/.exec(item(O2, 'S1b-human').statement.text) || die('S1b names no HOL4 release'))[1];
const KL = item(O2, 'X3').decided.kernelLine;
const NANODA = (/^Checked (\d+) declarations/.exec(KL.A) || die('the nanoda line is not read'))[1];
const LECHE = (/^con-leche: accepted (\d+) declarations/.exec(KL.B) || die('the con-leche line is not read'))[1];
const HOLN = item(O2, 'S1b-human').decided['/hol4/theoremsChecked'];
const AMPS = (() => { const mm = /([\d,]+) of the ([\d,]+) specimens label their long-square stimulus 'Amps'/.exec(D.notDecided.join(' ')) || die('the record no longer counts the “Amps” labels'); return mm[1] + ' of the ' + mm[2]; })();
if (!(HOLN > 0)) die('no HOL4 theorem count');

/* ---- exact rationals (BigInt): the page's own recount, apart from both deciders ---- */
const big = (s) => BigInt(s);
function q(s) {
  s = String(s);
  if (s.includes('/')) { const [n, d] = s.split('/'); const D_ = big(d); if (D_ <= 0n) throw new Error('bad denominator ' + s); return { n: big(n), d: D_ }; }
  const mm = /^(-?)(\d*)(?:\.(\d*))?$/.exec(s); if (!mm) throw new Error('not a decimal: ' + s);
  const fr = mm[3] || '';
  return { n: (mm[1] ? -1n : 1n) * big((mm[2] || '0') + fr), d: 10n ** BigInt(fr.length) };
}
const cmp = (x, y) => { const l = x.n * y.d, r = y.n * x.d; return l < r ? -1 : l > r ? 1 : 0; };
const mul = (x, y) => ({ n: x.n * y.n, d: x.d * y.d });
function dec(x, dp) {   /* rounded half away from zero */
  const s = x.n < 0n ? -1n : 1n, n = x.n * s, f = 10n ** BigInt(dp);
  let v = (n * f * 2n + x.d) / (2n * x.d);
  const ip = v / f, fp = (v % f).toString().padStart(dp, '0');
  return (s < 0n && v !== 0n ? '-' : '') + ip.toString() + (dp ? '.' + fp : '');
}

/* ---- the rows, re-counted and re-decided ---- */
const ROWS = fs.readFileSync(path.join(ROOT, RES), 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
function bracket(sw, theta, nullAsZero) {
  const z = [], s = [];
  for (const w of sw) {
    const r = w.recorded_num_spikes === null ? (nullAsZero ? 0 : null) : w.recorded_num_spikes;
    if (r === null) continue;
    (r === 0 ? z : s).push(q(w.amplitude_pA));
  }
  if (!z.length) return { verdict: 'NEEDS DATA', lo: null, hi: null };
  if (!s.length) return { verdict: 'NEEDS DATA', lo: null, hi: null };
  const lo = z.reduce((x, y) => (cmp(y, x) > 0 ? y : x)), hi = s.reduce((x, y) => (cmp(y, x) < 0 ? y : x));
  if (cmp(lo, hi) >= 0) return { verdict: 'NEEDS DATA', lo, hi };
  return { verdict: cmp(theta, lo) <= 0 ? 'below' : cmp(theta, hi) > 0 ? 'above' : 'inside', lo, hi };
}
function recount(rows) {
  const S = {};
  for (const sp of SP) S[sp] = { models: 0, stable: 0, sweeps: 0, sealed: { equal: 0, differ: 0, needsData: 0 }, amended: { equal: 0, differ: 0, needsData: 0 },
    float: 0, recNull: 0, split: { pos: 0, posEqual: 0, zeroZero: 0, zeroBase: 0 }, bSealed: { inside: 0, below: 0, above: 0, 'NEEDS DATA': 0 }, bAmended: { inside: 0, below: 0, above: 0, 'NEEDS DATA': 0 } };
  for (const r of rows) {
    const t = S[r.species]; if (!t) throw new Error('a row of species ' + r.species);
    const d = r.decider, M = d.model;
    if (r.status !== 'ok' || d.config_status !== 'ok' || d.sweeps_status !== 'ok') throw new Error('model ' + r.model_id + ' was not decided');
    t.models++;
    /* (a) stability, exactly: 0 < dt·G/C < 1 */
    const A = { n: q(M.dt).n * q(M.G).n * q(M.C).d, d: q(M.dt).d * q(M.G).d * q(M.C).n };
    if (A.d < 0n) { A.n = -A.n; A.d = -A.d; }
    const st = A.n > 0n && cmp(A, { n: 1n, d: 1n }) < 0;
    if (st !== d.a_stable) throw new Error('model ' + r.model_id + ': stability recomputed ' + st + ', decider A says ' + d.a_stable);
    if (st) t.stable++;
    /* θ·G in pA, from θ and G as the config writes them */
    const tg = mul(mul(q(M.theta), q(M.G)), { n: 10n ** 12n, d: 1n });
    if (cmp(tg, q(d.rheobase.pA)) !== 0) throw new Error('model ' + r.model_id + ': θ·G recomputed differs from decider A');
    for (const w of d.sweeps) {
      t.sweeps++;
      const rv = w.recorded_num_spikes, x = w.exact_count;
      if (!Number.isInteger(x)) throw new Error('sweep ' + w.sweep_number + ' of ' + r.model_id + ' has no exact count');
      const se = rv === null ? 'NEEDS DATA' : rv === x ? 'equal' : 'differ';
      const am = (rv === null ? 0 : rv) === x ? 'equal' : 'differ';
      if (se !== w.compare || am !== w.compare_null_as_zero) throw new Error('sweep ' + w.sweep_number + ' of model ' + r.model_id + ': the comparison recomputed differs from decider A');
      t.sealed[se === 'NEEDS DATA' ? 'needsData' : se]++; t.amended[am]++;
      if (rv === null) t.recNull++;
      /* Amendment 1's equal steps, split: Allen recorded at least one spike (and how many of those are equal); Allen
         recorded null or 0 and the model also counts 0; and a predictor that says 0 on every step, which under the
         amended reading is equal on every step Allen recorded null or 0 */
      if (rv !== null && rv > 0) { t.split.pos++; if (rv === x) t.split.posEqual++; }
      else { t.split.zeroBase++; if (x === 0) t.split.zeroZero++; }
      if (w.float_count !== x || w.float_ne_exact) t.float++;
    }
    for (const [key, nz, out] of [['null_needs_data+all_amps', false, 'bSealed'], ['null_as_zero+all_amps', true, 'bAmended']]) {
      const b = bracket(d.sweeps, tg, nz), R = d.bracket_readings[key];
      if (b.verdict !== R.verdict) throw new Error('model ' + r.model_id + ' (' + key + '): bracket recomputed ' + b.verdict + ', decider A says ' + R.verdict);
      if ((b.lo === null) !== (R.lower_pA === null) || (b.lo && cmp(b.lo, q(R.lower_pA)) !== 0) || (b.hi && cmp(b.hi, q(R.upper_pA)) !== 0)) throw new Error('model ' + r.model_id + ' (' + key + '): bracket ends differ from decider A');
      t[out][b.verdict]++;
    }
    if (d.bracket.verdict !== d.bracket_readings['null_needs_data+all_amps'].verdict) throw new Error('model ' + r.model_id + ': the primary bracket is not the sealed reading');
  }
  return S;
}
function gate(rows) {
  const S = recount(rows);
  for (const sp of SP) {
    const t = S[sp], P = '/species/' + sp;
    const g = (O, id, k) => { const v = item(O, id).decided[k]; if (v === undefined) throw new Error(id + ' has no ' + k); return v; };
    const eq = (what, mine, theirs) => { if (JSON.stringify(mine) !== JSON.stringify(theirs)) throw new Error(sp + ' ' + what + ': recounted ' + JSON.stringify(mine) + ', the record says ' + JSON.stringify(theirs)); };
    eq('models', t.models, g(O2, 'S1a-' + sp, P + '/step1/decided'));
    eq('stable', t.stable, g(O2, 'S1a-' + sp, P + '/step1/stable'));
    eq('sweeps', t.sweeps, g(O1, 'S2-' + sp, P + '/step2/sweeps'));
    eq('sealed comparison', t.sealed, { equal: g(O1, 'S2-' + sp, P + '/step2/sealed/equal'), differ: g(O1, 'S2-' + sp, P + '/step2/sealed/differ'), needsData: g(O1, 'S2-' + sp, P + '/step2/sealed/needsData') });
    eq('amended comparison', t.amended, { equal: g(O2, 'S2-' + sp, P + '/step2/amended/equal'), differ: g(O2, 'S2-' + sp, P + '/step2/amended/differ'), needsData: g(O2, 'S2-' + sp, P + '/step2/amended/needsData') });
    eq('null counts', t.recNull, g(O1, 'S2-' + sp, P + '/step2/recordedNull'));
    eq('float against exact', t.float, g(O1, 'S2F-' + sp, P + '/step2/float/differCount'));
    const sb = g(O1, 'S2-' + sp, P + '/step2/sealed/bracket');
    eq('sealed bracket', t.bSealed, { inside: sb.inside, below: sb.below, above: sb.above, 'NEEDS DATA': sb['NEEDS DATA'] });
    const ab = item(O2, 'S2-' + sp).decided.amendedBracket.A;
    eq('amended bracket', t.bAmended, { inside: ab.inside, below: ab.below, above: ab.above, 'NEEDS DATA': ab['NEEDS DATA'] });
  }
  return S;
}
/* the split of Amendment 1's equal steps must add up to the amended total the record states, and its two sides to the
   species' steps; the baseline's equal steps are the steps Allen recorded null or 0 */
function splitGate(S) {
  for (const sp of SP) {
    const t = S[sp], x = t.split;
    if (x.posEqual + x.zeroZero !== t.amended.equal) throw new Error(sp + ': the split of the amended equal steps (' + x.posEqual + ' + ' + x.zeroZero + ') does not add up to ' + t.amended.equal);
    if (x.pos + x.zeroBase !== t.sweeps) throw new Error(sp + ': steps with a recorded spike (' + x.pos + ') and without (' + x.zeroBase + ') do not add up to ' + t.sweeps);
    if (x.posEqual > x.pos || x.zeroZero > x.zeroBase) throw new Error(sp + ': a part of the split exceeds its whole');
  }
}
let S;
try { S = gate(ROWS); splitGate(S); } catch (err) { die(err.message); }
{ /* red control: a split with one zero-zero step planted must be refused */
  const PS = JSON.parse(JSON.stringify(S)); PS.human.split.zeroZero += 1;
  let caught = false; try { splitGate(PS); } catch (err) { caught = true; }
  if (!caught) die('red control: a split of the amended equal steps that does not add up was not caught');
}
{ /* red control: one recorded spike count planted +1 on a sweep that compares equal must be refused */
  const PL = ROWS.map((r) => JSON.parse(JSON.stringify(r)));
  const w = PL.find((r) => r.species === 'human').decider.sweeps.find((x) => x.compare === 'equal') || PL.flatMap((r) => r.decider.sweeps).find((x) => x.compare === 'equal');
  w.recorded_num_spikes += 1;
  let caught = false; try { gate(PL); } catch (err) { caught = true; }
  if (!caught) die('red control: a planted recorded spike count was not caught by the recount');
}
const H = S.human, Mo = S.mouse;
const splitWords = (t) => '; of these, ' + num(t.split.zeroZero) + ' are steps where both are zero; on the ' + num(t.split.pos) + ' steps where Allen recorded at least one spike, the counts are equal on ' + num(t.split.posEqual) + '; a predictor that always says zero would be equal on ' + num(t.split.zeroBase) + (t.amended.equal > t.split.zeroBase ? ', ' + num(t.amended.equal - t.split.zeroBase) + ' fewer than the model' : t.amended.equal < t.split.zeroBase ? ', ' + num(t.split.zeroBase - t.amended.equal) + ' more than the model' : ', as many as the model');
const NMOD = H.models + Mo.models, NSW = H.sweeps + Mo.sweeps;
if (H.bSealed['NEEDS DATA'] !== H.models || Mo.bSealed['NEEDS DATA'] !== Mo.models) die('the sealed bracket is no longer NEEDS DATA for every model, and the page says it is');
if (H.float || Mo.float) die('a float replay differs from the exact one, and the page says none does');
if (H.stable !== H.models || Mo.stable !== Mo.models) die('a model is not stable, and the page says all are');


/* ---- the unit: the proved closed form (dend_eq) and the proved region (computesXor_iff) ----
   ONE function, run here on a grid and shipped to the page as its own source */
function toyMath() {
  function dend(a, s) { return a * s > 39 ? Math.exp((390 - 10 * a * s) / 117) : 0; }
  function fires(a, th, s) { return dend(a, s) >= th; }
  function xor(a, th) { return !fires(a, th, 0) && fires(a, th, 1) && !fires(a, th, 2); }
  function lower(a) { return Math.exp((390 - 20 * a) / 117); }
  function upper(a) { return Math.exp((390 - 10 * a) / 117); }
  function inRegion(a, th) { return 39 < a && lower(a) < th && th <= upper(a); }
  return { dend: dend, fires: fires, xor: xor, lower: lower, upper: upper, inRegion: inRegion };
}
/* the demonstration's state: every word the live panel prints (each input's dendrite, soma and right or wrong, and
   whether the four together are XOR) comes from this one function, shipped as its own source and gated below */
function demoState(M, a, th, x1, x2) {
  var P = [[0, 0], [1, 0], [0, 1], [1, 1]], rows = [], wrong = [];
  for (var i = 0; i < 4; i++) {
    var s = P[i][0] + P[i][1], want = (P[i][0] ^ P[i][1]) === 1, f = M.fires(a, th, s);
    rows.push({ x1: P[i][0], x2: P[i][1], s: s, v: -75 + a * s, open: a * s > 39, y: M.dend(a, s), fires: f, want: want, right: f === want });
    if (f !== want) wrong.push(i);
  }
  return { rows: rows, wrong: wrong, xor: wrong.length === 0, inRegion: M.inRegion(a, th), cur: rows[x1 + 2 * x2], lo: M.lower(a), hi: M.upper(a) };
}
const TOY = toyMath.toString(), DEMO = demoState.toString();
function toyGate(src, dsrc) {
  const T = new Function('return (' + src + ')();')();
  const DS = new Function('return (' + dsrc + ');')();
  const pts = [];
  for (let ai = 0; ai <= 80; ai++) {
    const aa = 30 + ai / 2;
    for (let ti = 1; ti <= 100; ti++) pts.push([aa, ti / 100]);
    pts.push([aa, T.upper(aa)], [aa, T.lower(aa)]);
  }
  let bad = 0;
  for (const [aa, th] of pts) {
    if (T.xor(aa, th) !== T.inRegion(aa, th)) bad++;
    for (const [x1, x2] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const S = DS(T, aa, th, x1, x2);
      if (S.xor !== T.inRegion(aa, th) || S.inRegion !== T.inRegion(aa, th)) bad++;
      if (S.cur.x1 !== x1 || S.cur.x2 !== x2 || S.cur.fires !== T.fires(aa, th, x1 + x2)) bad++;
    }
  }
  if (!T.xor(40, 0.5) || T.xor(40, 1)) bad++;   /* X2's triple computes XOR; not_computesXor_40_one */
  return bad;
}
if (toyGate(TOY, DEMO)) die('the toy’s formula or the demonstration’s state disagrees with the proved region at ' + toyGate(TOY, DEMO) + ' points');
if (!toyGate(TOY.replace('>= th', '> th'), DEMO)) die('red control: a toy whose soma fires on > instead of ≥ was not caught at the region’s closed edge');
if (!toyGate(TOY, DEMO.replace('(P[i][0] ^ P[i][1]) === 1', '(P[i][0] | P[i][1]) === 1'))) die('red control: a demonstration that scores OR as if it were XOR was not caught');
if (!toyGate(TOY, DEMO.replace('rows[x1 + 2 * x2]', 'rows[2 * x1 + x2]'))) die('red control: a demonstration that shows (x₂, x₁) for (x₁, x₂) was not caught');

/* ---- the replay's data: every model of both species, derived numbers only (LICENSE-DATA.md) ----
   per model [species 0 human / 1 mouse, specimen, model, θ·G to 2 places, θ·G exact, Amendment 1's bracket word,
   its ends to 2 places, and per long-square sweep: number, amplitude (index into AMPT), exact count, recorded count
   (−1 for null)]. The page compares the counts with the one function below; the build re-counts the shipped data with
   it and refuses a page whose shipped numbers do not give the record's counts. */
function sweepWord(x, r, amended) {
  if (r < 0) return amended ? (x === 0 ? 'equal' : 'differ') : 'NEEDS DATA';
  return r === x ? 'equal' : 'differ';
}
const SWEEPWORD = sweepWord.toString();
const VC = { above: 'a', below: 'b', inside: 'i', 'NEEDS DATA': 'n' };
const AMPT = [], AMPI = new Map();
const ampIdx = (s) => { if (!AMPI.has(s)) { AMPI.set(s, AMPT.length); AMPT.push(Number(dec(q(s), 2))); } return AMPI.get(s); };
const MODELS = ROWS.map((r) => {
  const d = r.decider, br = d.bracket_readings['null_as_zero+all_amps'];
  const sw = [];
  for (const w of d.sweeps) sw.push(w.sweep_number, ampIdx(w.amplitude_pA), w.exact_count, w.recorded_num_spikes === null ? -1 : w.recorded_num_spikes);
  return [r.species === 'human' ? 0 : 1, r.specimen_id, r.model_id, dec(q(d.rheobase.pA), 2), d.rheobase.pA, VC[br.verdict],
    br.lower_pA === null ? null : Number(dec(q(br.lower_pA), 2)), br.upper_pA === null ? null : Number(dec(q(br.upper_pA), 2)), sw];
}).sort((x, y) => x[0] - y[0] || Number(x[3]) - Number(y[3]) || x[2] - y[2]);
function shippedGate(models, src) {
  const SW = new Function('return (' + src + ');')();
  const K = [{ sealed: { equal: 0, differ: 0, needsData: 0 }, amended: { equal: 0, differ: 0, needsData: 0 }, br: { a: 0, b: 0, i: 0, n: 0 }, n: 0 },
    { sealed: { equal: 0, differ: 0, needsData: 0 }, amended: { equal: 0, differ: 0, needsData: 0 }, br: { a: 0, b: 0, i: 0, n: 0 }, n: 0 }];
  const key = (w) => (w === 'NEEDS DATA' ? 'needsData' : w);
  for (const m of models) {
    const k = K[m[0]]; k.n++; k.br[m[5]]++;
    for (let j = 0; j < m[8].length; j += 4) { k.sealed[key(SW(m[8][j + 2], m[8][j + 3], false))]++; k.amended[key(SW(m[8][j + 2], m[8][j + 3], true))]++; }
  }
  const want = [H, Mo];
  for (const s of [0, 1]) {
    const t = want[s], k = K[s];
    if (k.n !== t.models || JSON.stringify(k.sealed) !== JSON.stringify(t.sealed) || JSON.stringify(k.amended) !== JSON.stringify(t.amended)
      || k.br.a !== t.bAmended.above || k.br.b !== t.bAmended.below || k.br.i !== t.bAmended.inside || k.br.n !== t.bAmended['NEEDS DATA']) return false;
  }
  return true;
}
if (!shippedGate(MODELS, SWEEPWORD)) die('the data shipped to the replay explorer, compared by the page’s own function, does not give the record’s counts');
if (shippedGate(MODELS, SWEEPWORD.replace("amended ? (x === 0 ? 'equal' : 'differ') : 'NEEDS DATA'", "x === 0 ? 'equal' : 'differ'"))) die('red control: a page function that reads null as 0 under the sealed reading was not caught');
{ /* red control: on a human sweep that compares equal, the shipped recorded count planted +1 */
  const PL = MODELS.map((m) => m.slice(0, 8).concat([m[8].slice()]));
  let hit = false;
  for (const t of PL) { if (t[0] !== 0 || hit) continue; for (let j = 0; j < t[8].length; j += 4) if (t[8][j + 3] === t[8][j + 2] && t[8][j + 3] >= 0) { t[8][j + 3] += 1; hit = true; break; } }
  if (!hit || shippedGate(PL, SWEEPWORD)) die('red control: a shipped recorded count planted +1 was not caught'); }
const DEF = MODELS.findIndex((m) => m[0] === 0 && m[5] === 'a');
const FIELD = JSON.stringify({ amp: AMPT, m: MODELS }).replace(/</g, '\\u003c');

/* ---- the grammar's strokes and dashes, read from the grammar, never typed ---- */
const GR = require(path.join(ROOT, 'design', 'grammar.js'));
const AT = { dec: W.attrs(W.DECIDED, { width: 2 }), comp: W.attrs(W.COMPUTED, { width: 1.5 }), chosen: W.attrs(W.CHOSEN, { width: 2 }) };
const DASH = { pick: GR.PICK.split(/[ ,]+/).map(Number), claim: GR.CLAIM.split(/[ ,]+/).map(Number) };
const SHAPE = require(path.join(ROOT, 'tools', 'lib', 'neuron-shape.js'));

/* ---- the hero: the (a, θ_s) plane, the proved region in decided ink, the reader's point dotted ---- */
const AX = { a0: 30, a1: 70 };
function plane(w, narrow) {
  const T = toyMath();
  const h = narrow ? 300 : 340, L = narrow ? 44 : 64, R = narrow ? 14 : 24, Tp = 16, B = narrow ? 58 : 56;
  const pw = w - L - R, ph = h - Tp - B;
  const px = (v) => L + (v - AX.a0) / (AX.a1 - AX.a0) * pw, py = (v) => Tp + ph - v * ph;
  const o = [];
  const alt = 'The plane of a, the depolarisation each active input adds, and θ_s, the soma’s threshold. The region where the unit computes XOR, as proved in Lean: ' + REGION
    + '. It starts at a = 39, where it spans almost the whole height, and narrows as a grows. The point (40, 1/2) of X2 lies inside it.';
  o.push(CH.open({ w, h, alt }).replace('<svg ', '<svg class="nl-plane" data-plane="' + [L, pw, Tp, ph, AX.a0, AX.a1].join(' ') + '" '));
  for (const v of [0, 0.25, 0.5, 0.75, 1]) {
    o.push('    <line x1="' + L + '" y1="' + py(v).toFixed(1) + '" x2="' + (L + pw) + '" y2="' + py(v).toFixed(1) + '" stroke="' + CH.GRID + '" stroke-width="1"/>');
    o.push(CH.txt(L - 8, py(v) + 4, String(v), 't-ax', 'end'));
  }
  for (const v of [30, 40, 50, 60, 70]) {
    o.push('    <line x1="' + px(v).toFixed(1) + '" y1="' + Tp + '" x2="' + px(v).toFixed(1) + '" y2="' + (Tp + ph) + '" stroke="' + CH.GRID + '" stroke-width="1"/>');
    o.push(CH.txt(px(v), Tp + ph + 18, String(v), 't-ax', 'middle'));
  }
  const up = [], lw = [];
  for (let aa = 39; aa <= AX.a1 + 1e-9; aa += 0.25) { up.push([px(aa), py(T.upper(aa))]); lw.push([px(aa), py(T.lower(aa))]); }
  const P = (pts) => pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('');
  o.push('    <path d="' + P(up) + P(lw.slice().reverse()).replace(/^M/, 'L') + 'Z" fill="var(--ink-5)" fill-opacity="0.45" stroke="none" pointer-events="none"/>');
  o.push('    <path d="' + P(up) + '" ' + AT.dec + ' pointer-events="none"/>');
  o.push('    <path d="' + P(lw) + '" ' + AT.dec + ' pointer-events="none"/>');
  o.push('    <line x1="' + px(39).toFixed(1) + '" y1="' + py(T.lower(39)).toFixed(1) + '" x2="' + px(39).toFixed(1) + '" y2="' + py(1).toFixed(1) + '" ' + AT.dec + ' pointer-events="none"/>');
  o.push(CH.txt(px(narrow ? 41 : 41.5), py(0.22), 'computes XOR', 't-lab', 'start'));
  o.push(CH.txt(px(narrow ? 52 : 56), py(0.82), 'silent on every input', 't-note', 'start'));
  if (!narrow) o.push(CH.txt(px(30.5), py(0.62), 'a ≤ 39:', 't-note', 'start'), CH.txt(px(30.5), py(0.62) + 15, 'one input cannot', 't-note', 'start'), CH.txt(px(30.5), py(0.62) + 30, 'open the dendrite', 't-note', 'start'));
  /* X2's proved point: a solid diamond; the reader's point: a dotted ring, moved by the script */
  const dx = px(40), dy = py(0.5);
  o.push('    <path pointer-events="none" ' + CH.hit('d="M' + dx.toFixed(1) + ' ' + (dy - 7).toFixed(1) + 'L' + (dx + 7).toFixed(1) + ' ' + dy.toFixed(1) + 'L' + dx.toFixed(1) + ' ' + (dy + 7).toFixed(1) + 'L' + (dx - 7).toFixed(1) + ' ' + dy.toFixed(1) + 'Z" fill="var(--ink)" stroke="var(--surface)" stroke-width="1.5"', 'X2, proved in Lean', 'a = 40, w = 1, θ_s = 1/2 computes XOR') + '/>');
  o.push('    <circle class="na-pt w-chosen" pointer-events="none" cx="' + dx.toFixed(1) + '" cy="' + dy.toFixed(1) + '" r="11" fill="none" stroke-width="2" stroke-dasharray="' + /stroke-dasharray="([^"]+)"/.exec(AT.chosen)[1] + '" stroke-linecap="round"/>');
  o.push(CH.txt(L + pw / 2, h - (narrow ? 22 : 20), 'a, the depolarisation each active input adds (mV)', 't-note', 'middle'));
  o.push(CH.txt(L + pw / 2, h - (narrow ? 6 : 4), 'vertical: θ_s, the soma’s threshold (w = 1)', 't-note', 'middle'));
  o.push(CH.close);
  return o.join('\n');
}
const HERO = C.figure({ hero: true, svgRaw: plane(900, false), svgNarrowRaw: plane(380, true), record: [REC, XOR],
  stop: 'the region drawn is not the one the record and Xor.lean state, the toy’s formula or the demonstration’s state disagrees with that region at any grid or boundary point, or a toy that fires on > in place of ≥, a demonstration that scores OR as XOR, or one that swaps the inputs is not caught',
  caption: 'Where the neuron above computes XOR, by the Lean theorem Neuron.Xor.computesXor_iff (X3): ' + REGION
    + '. The shaded region’s upper edge belongs to it; its lower edge and the line a = 39 do not. The diamond is the point X2 proves, ' + TRIPLE + '. The dotted ring is your point: drag it here, or move the sliders.' });

/* ---- the living neuron: the panel, above the hero ---- */
const CELL = (i, x1, x2) => '<button type="button" class="nl-cell" data-i="' + i + '" aria-pressed="false"><span class="nl-cin">' + x1 + ' ' + x2 + '</span><span class="nl-cwant">XOR ' + (x1 ^ x2) + '</span><span class="nl-cgot" id="nl-g' + i + '">not tried</span></button>';
const LIVE = `<div class="wide"><div class="nl" id="nl">
  <div class="nl-head"><span class="na-simtag">simulation</span><p>${e('Your browser evaluates the dendrite’s output by the formula proved in Lean (Neuron.Xor.dend_eq) and animates it. The theorem decides; this panel only shows it. Toggle the inputs.')}</p></div>
  <div class="nl-grid">
    <div class="nl-stage">
      <canvas id="nl-scene" role="img" aria-label="A two-compartment neuron: two input fibres reach its apical dendrite; the soma below sends its output down the axon."></canvas>
      <p class="nl-note">${e('Timing is drawn for the eye. Only the heights come from the proved formula: the dendrite’s spike y and the soma’s threshold θ_s.')}</p>
    </div>
    <div class="nl-side">
      <div class="nl-ins">
        <button type="button" class="nl-sw" id="nl-x1" aria-pressed="false"><span class="nl-knob" aria-hidden="true"></span><span class="nl-swl">input x₁</span><b id="nl-x1v">0</b></button>
        <button type="button" class="nl-sw" id="nl-x2" aria-pressed="false"><span class="nl-knob" aria-hidden="true"></span><span class="nl-swl">input x₂</span><b id="nl-x2v">0</b></button>
      </div>
      <div class="nl-read" aria-hidden="true">
        <div><span class="na-k">dendrite</span><span class="nl-v" id="nl-rv"></span></div>
        <div><span class="na-k">spike y</span><span class="nl-v" id="nl-ry"></span></div>
        <div><span class="na-k">soma</span><span class="nl-v" id="nl-rs"></span></div>
      </div>
      <label class="nl-sl" for="nl-a"><span class="na-k">a · mV each active input adds</span><span class="nl-row"><input id="nl-a" type="range" min="30" max="70" step="0.5" value="40"><output id="nl-ao" for="nl-a">40.0</output></span></label>
      <label class="nl-sl" for="nl-t"><span class="na-k">θ_s · the soma’s threshold</span><span class="nl-row"><input id="nl-t" type="range" min="0.01" max="1" step="0.01" value="0.5"><output id="nl-to" for="nl-t">0.50</output></span></label>
      <div class="nl-tt" role="group" aria-label="The four inputs: press one to set it">
        ${CELL(0, 0, 0)}${CELL(1, 1, 0)}${CELL(2, 0, 1)}${CELL(3, 1, 1)}
      </div>
      <p class="nl-verdict" id="nl-verdict" aria-live="polite"></p>
      <p class="nl-thm" id="nl-thm"></p>
      <button type="button" class="nl-play" id="nl-play">Play the four inputs</button>
    </div>
  </div>
</div></div>`;

function liveClient(M, DS, G) {
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('nl-scene'); if (!cv || !cv.getContext) return;
  var ctx = cv.getContext('2d');
  var mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var reduce = !!(mq && mq.matches);
  var x = reduce ? [1, 0] : [0, 0], seen = [false, false, false, false], S = null;
  var FW = G.frame.w, FH = G.frame.h, k = 1, dpr = 1, PER = 2.2, t0 = 0, now = 0, raf = 0, onScreen = true, auto = null, hist = [];
  var C = {};
  function colours() {
    var cs = getComputedStyle(document.documentElement);
    ['--ink', '--ink-2', '--ink-3', '--ink-4', '--ink-5', '--rule', '--rule-strong', '--surface', '--sunk', '--paper'].forEach(function (n) { C[n] = (cs.getPropertyValue(n) || '').trim() || '#888'; });
    C.mono = (cs.getPropertyValue('--f-mono') || '').trim() || 'ui-monospace, monospace';
  }
  /* Catmull–Rom, sampled once: each neurite a dense polyline with its width at each sample */
  function sample(pts, w0, w1) {
    var out = [], n = pts.length;
    for (var i = 0; i < n - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      for (var j = 0; j < 8; j++) {
        var t = j / 8, t2 = t * t, t3 = t2 * t;
        var px = 0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
        var py = 0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
        out.push([px, py]);
      }
    }
    out.push(pts[n - 1]);
    for (var m = 0; m < out.length; m++) out[m].push(w0 + (w1 - w0) * m / (out.length - 1));
    return out;
  }
  function bez(b, t) {
    var u = 1 - t;
    return [u * u * u * b.p0[0] + 3 * u * u * t * b.c1[0] + 3 * u * t * t * b.c2[0] + t * t * t * b.p3[0],
      u * u * u * b.p0[1] + 3 * u * u * t * b.c1[1] + 3 * u * t * t * b.c2[1] + t * t * t * b.p3[1]];
  }
  var NS = G.neurites.map(function (n) { return { part: n.part, s: sample(n.pts, n.w0, n.w1) }; });
  var TRUNK = NS[0].s.slice().reverse();          /* from the tuft's fork down to the soma */
  var AXON = NS[NS.length - 1].s;
  var INP = G.inputs.map(function (b) { var s = []; for (var i = 0; i <= 40; i++) s.push(bez(b, i / 40)); return s; });

  function size() {
    var r = cv.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(2, window.devicePixelRatio || 1); k = r.width / FW;
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.width * FH / FW * dpr);
  }
  function font(px, wt) { return (wt || 500) + ' ' + (px / k).toFixed(2) + 'px ' + C.mono; }
  function poly(s, a, b) {          /* a stroked run of a sampled polyline, its width tapering, from index a to b */
    for (var i = Math.max(1, a); i <= Math.min(s.length - 1, b); i++) {
      ctx.lineWidth = s[i][2]; ctx.beginPath(); ctx.moveTo(s[i - 1][0], s[i - 1][1]); ctx.lineTo(s[i][0], s[i][1]); ctx.stroke();
    }
  }
  function halo(s, a, b, extra, alpha, col) {
    if (alpha <= 0.002) return;
    ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var L = 0; L < 3; L++) {
      ctx.globalAlpha = alpha * [0.08, 0.16, 0.5][L];
      ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(s[Math.max(0, a)][0], s[Math.max(0, a)][1]);
      for (var i = Math.max(1, a); i <= Math.min(s.length - 1, b); i++) ctx.lineTo(s[i][0], s[i][1]);
      ctx.lineWidth = [extra * 3.2, extra * 1.7, extra * 0.7][L] + 2; ctx.stroke();
    }
    ctx.restore();
  }
  function somaPath() {
    var P = G.soma; ctx.beginPath();
    for (var i = 0; i < 3; i++) {
      var a = P[i], b = P[(i + 1) % 3], c = P[(i + 2) % 3];
      var m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2];
      if (i === 0) ctx.moveTo(m1[0], m1[1]);
      ctx.quadraticCurveTo(b[0], b[1], m2[0], m2[1]);
    }
    ctx.closePath();
  }
  /* the time course of one cycle, for the eye: the dendrite's spike at 0.15 s reaches the height y the formula gives;
     the soma answers at 0.45 s with 1 when y ≥ θ_s; the output runs down the axon */
  function levels(tc) {
    var r = S.cur, a = +$('nl-a').value, depol = r.s ? Math.min(1, a * r.s / 39) : 0;
    var L = { base: depol, dend: 0, wave: -1, wamp: 0, soma: 0, ap: -1, out: 0 };
    if (reduce) { L.dend = r.open ? r.y : 0; L.soma = r.open ? (r.fires ? 1 : 0.5 * r.y) : 0; L.out = r.fires ? 1 : 0; return L; }
    if (r.open) {
      var u = tc - 0.15; if (u >= 0) L.dend = r.y * (u < 0.06 ? u / 0.06 : Math.exp(-(u - 0.06) / 0.45));
      L.wave = (tc - 0.15) / 0.3; L.wamp = r.y;
      var v = tc - 0.45; if (v >= 0) L.soma = (r.fires ? 1 : 0.5 * r.y) * (v < 0.04 ? v / 0.04 : Math.exp(-(v - 0.04) / 0.35));
      if (r.fires) { L.ap = (tc - 0.45) / 0.35; if (tc >= 0.8) L.out = 1; }
    }
    return L;
  }
  function label(t, px, py, al, col, sz, wt) { ctx.fillStyle = col; ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.font = font(sz || 12, wt); ctx.fillText(t, px, py); }
  function draw() {
    if (!S || !cv.width) return;
    var tc = reduce ? 1 : ((now - t0) / 1000) % PER, L = levels(tc), r = S.cur, th = +$('nl-t').value, a = +$('nl-a').value, i, j;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    ctx.setTransform(dpr * k, 0, 0, dpr * k, 0, 0);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    /* the inputs: a fibre from each knob; an active one carries a train of impulses */
    for (i = 0; i < 2; i++) {
      var s = INP[i], on = x[i] === 1;
      ctx.strokeStyle = on ? C['--ink-2'] : C['--ink-5']; ctx.globalAlpha = 1; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(s[0][0], s[0][1]); for (j = 1; j < s.length; j++) ctx.lineTo(s[j][0], s[j][1]); ctx.stroke();
      if (on && !reduce) for (j = 0; j < 4; j++) {
        var u = ((now / 1000) / 0.8 + j / 4) % 1, p = s[Math.floor(u * (s.length - 1))];
        ctx.fillStyle = C['--ink']; ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 7); ctx.fill();
        ctx.globalAlpha = 0.95; ctx.beginPath(); ctx.arc(p[0], p[1], 2.6, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      var k0 = G.inputs[i].p0, b = G.inputs[i].p3;
      ctx.fillStyle = on ? C['--ink'] : C['--surface']; ctx.strokeStyle = on ? C['--ink'] : C['--ink-4']; ctx.lineWidth = 1.6;
      var kr = Math.max(15, 12 / k);
      ctx.beginPath(); ctx.arc(k0[0], k0[1], kr, 0, 7); ctx.fill(); ctx.stroke();
      label(i ? 'x₂' : 'x₁', k0[0], k0[1], 'center', on ? C['--paper'] : C['--ink-3'], 12, 600);
      label(on ? '1' : '0', k0[0], k0[1] + kr + Math.max(12, 10 / k), 'center', on ? C['--ink'] : C['--ink-4'], 12);
      ctx.fillStyle = on ? C['--ink'] : C['--ink-5']; ctx.beginPath(); ctx.arc(b[0], b[1], on ? 5 : 4, 0, 7); ctx.fill();
    }
    /* the neuron at rest */
    ctx.strokeStyle = C['--ink-4'];
    for (i = 0; i < NS.length; i++) { ctx.globalAlpha = NS[i].part === 'dend' ? 0.95 : 0.7; poly(NS[i].s, 0, NS[i].s.length - 1); }
    ctx.globalAlpha = 1;
    /* the dendrite's compartment: depolarised by its inputs (grey), and its calcium spike when it opens (light, as tall as y) */
    for (i = 0; i < NS.length; i++) if (NS[i].part === 'dend') {
      ctx.strokeStyle = C['--ink-2']; ctx.globalAlpha = 0.55 * L.base; poly(NS[i].s, 0, NS[i].s.length - 1);
      halo(NS[i].s, 0, NS[i].s.length - 1, 4 + 14 * L.dend, Math.min(1, L.dend * 1.1), C['--ink']);
      ctx.strokeStyle = C['--ink']; ctx.globalAlpha = Math.min(1, L.dend * 1.15); poly(NS[i].s, 0, NS[i].s.length - 1); ctx.globalAlpha = 1;
    }
    if (L.wave >= 0 && L.wave <= 1.25 && L.wamp > 0) {
      var n = TRUNK.length, hd = Math.round(Math.min(1, L.wave) * (n - 1)), tl = Math.max(0, hd - Math.round(0.3 * n));
      halo(TRUNK, tl, hd, 8 + 12 * L.wamp, Math.min(1, L.wamp * (1.25 - L.wave) * 1.3), C['--ink']);
    }
    /* the soma: lit by the spike that reaches it; it fires when y ≥ θ_s */
    somaPath(); ctx.fillStyle = C['--surface']; ctx.fill();
    if (L.soma > 0.002) {
      ctx.save(); ctx.globalAlpha = L.soma * 0.22; ctx.strokeStyle = C['--ink']; ctx.lineWidth = 26 * L.soma + 4; somaPath(); ctx.stroke(); ctx.restore();
      ctx.globalAlpha = Math.min(1, L.soma); somaPath(); ctx.fillStyle = C['--ink']; ctx.fill(); ctx.globalAlpha = 1;
    }
    somaPath(); ctx.strokeStyle = C['--ink-3']; ctx.lineWidth = 1.6; ctx.stroke();
    /* the output down the axon */
    if (L.ap >= 0 && L.ap <= 1) {
      var q = AXON[Math.round(L.ap * (AXON.length - 1))];
      ctx.fillStyle = C['--ink']; ctx.globalAlpha = 0.2; ctx.beginPath(); ctx.arc(q[0], q[1], 11, 0, 7); ctx.fill();
      ctx.globalAlpha = 1; ctx.beginPath(); ctx.arc(q[0], q[1], 4, 0, 7); ctx.fill();
    }
    var o = G.out;
    ctx.fillStyle = L.out ? C['--ink'] : C['--surface']; ctx.strokeStyle = L.out ? C['--ink'] : C['--ink-4']; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(o[0], o[1], 12, 0, 7); ctx.fill(); ctx.stroke();
    label(L.out ? '1' : '0', o[0], o[1], 'center', L.out ? C['--paper'] : C['--ink-3'], 12, 600);
    label('output', o[0] + 22, o[1], 'left', C['--ink-3'], 11);
    /* the words on the scene */
    var lh = Math.max(18, 15 / k);          /* a line of text, in frame units, at any width */
    label('dendrite', 24, 34, 'left', C['--ink-2'], 12, 600);
    label('v = ' + (r.v < 0 ? '−' : '') + Math.abs(r.v).toFixed(1) + ' mV', 24, 34 + lh, 'left', C['--ink-3'], 11);
    label(r.open ? (r.s === 2 ? 'small spike' : 'full spike') : (r.s ? 'shut, below −36' : 'at rest'), 24, 34 + 2 * lh, 'left', C['--ink-3'], 11);
    label('soma', 346, 340, 'left', C['--ink-2'], 12, 600);
    label(r.fires ? 'fires' : 'silent', 346, 340 + lh, 'left', C['--ink-3'], 11);
    /* the gauge: the spike y that reaches the soma, against θ_s (the reader's choice: dotted) */
    var gx = 548, gt = 300, gb = 470, gh = gb - gt, yv = reduce ? (r.open ? r.y : 0) : Math.min(1, L.dend);
    ctx.fillStyle = C['--sunk']; ctx.fillRect(gx - 9, gt, 18, gh);
    ctx.strokeStyle = C['--rule-strong']; ctx.lineWidth = 1; ctx.strokeRect(gx - 9, gt, 18, gh);
    ctx.fillStyle = C['--ink']; ctx.globalAlpha = 0.9; ctx.fillRect(gx - 9, gb - yv * gh, 18, yv * gh); ctx.globalAlpha = 1;
    ctx.save(); ctx.setLineDash(G.pick); ctx.lineCap = 'round'; ctx.strokeStyle = C['--ink-2']; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(gx - 16, gb - th * gh); ctx.lineTo(gx + 16, gb - th * gh); ctx.stroke(); ctx.restore();
    label('θ_s', gx - 20, gb - th * gh, 'right', C['--ink-2'], 11);
    label('spike', 590, gb + 0.9 * lh, 'right', C['--ink-3'], 11);
    label('y = ' + r.y.toFixed(3), 590, gb + 1.9 * lh, 'right', C['--ink-2'], 11);
    label('0', gx + 14, gb, 'left', C['--ink-4'], 10); label('1', gx + 14, gt, 'left', C['--ink-4'], 10);
    /* the trace, the last four seconds: dendrite above, soma below, filled (no stroke: a picture of the formula) */
    var sx0 = 40, sx1 = 560, top = 540, lane = 30;
    if (!reduce) {
      ctx.fillStyle = C['--rule']; ctx.fillRect(sx0, top + lane, sx1 - sx0, 1); ctx.fillRect(sx0, top + 2 * lane + 12, sx1 - sx0, 1);
      label('dendrite', sx0, top - 8, 'left', C['--ink-4'], 10);
      label('soma', sx0, top + lane + 12, 'left', C['--ink-4'], 10);
    }
    if (!reduce && hist.length > 1) {
      var span = 4000, X = function (tt) { return sx1 - (now - tt) / span * (sx1 - sx0); };
      ctx.fillStyle = C['--ink']; ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.moveTo(X(hist[0].t), top + lane);
      for (i = 0; i < hist.length; i++) ctx.lineTo(X(hist[i].t), top + lane - Math.min(1, hist[i].d) * (lane - 4));
      ctx.lineTo(X(hist[hist.length - 1].t), top + lane); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = 0.3; ctx.beginPath(); ctx.moveTo(X(hist[0].t), top + lane);
      for (i = 0; i < hist.length; i++) ctx.lineTo(X(hist[i].t), top + lane - Math.min(1, hist[i].b) * 0.25 * (lane - 4));
      ctx.lineTo(X(hist[hist.length - 1].t), top + lane); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 0.75;
      ctx.beginPath(); ctx.moveTo(X(hist[0].t), top + 2 * lane + 12);
      for (i = 0; i < hist.length; i++) ctx.lineTo(X(hist[i].t), top + 2 * lane + 12 - Math.min(1, hist[i].s) * (lane - 4));
      ctx.lineTo(X(hist[hist.length - 1].t), top + 2 * lane + 12); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
    } else if (reduce) label('motion is off: each state is shown at its peak', sx0, top + lane + 4, 'left', C['--ink-4'], 10);
    if (!reduce) { hist.push({ t: now, d: Math.min(1, L.dend), b: L.base, s: L.soma }); while (hist.length && now - hist[0].t > 4200) hist.shift(); }
  }
  function frame(ts) { raf = 0; now = ts; draw(); if (!reduce && onScreen && !document.hidden) raf = requestAnimationFrame(frame); }
  function kick() {
    if (!raf && !reduce && onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    else if (!raf) { now = performance.now(); draw(); }          /* off screen or still: one frame, so the scene is never stale */
  }
  function wordsFor(r) { return 'y ' + r.y.toFixed(3) + ' · ' + (r.fires ? 'fires' : 'silent') + '\n' + (r.right ? '✓ right' : '✗ wrong'); }
  function update(restart) {
    var a = +$('nl-a').value, th = +$('nl-t').value;
    S = DS(M, a, th, x[0], x[1]);
    seen[x[0] + 2 * x[1]] = true;
    $('nl-ao').textContent = a.toFixed(1) + ' mV'; $('nl-to').textContent = th.toFixed(2);
    for (var i = 0; i < 2; i++) { $('nl-x' + (i + 1)).setAttribute('aria-pressed', x[i] ? 'true' : 'false'); $('nl-x' + (i + 1) + 'v').textContent = String(x[i]); }
    var r = S.cur;
    $('nl-rv').textContent = (r.v < 0 ? '−' : '') + Math.abs(r.v).toFixed(1) + ' mV';
    $('nl-ry').textContent = r.y.toFixed(3);
    $('nl-rs').textContent = r.fires ? 'fires' : 'silent';
    var tried = 0;
    for (var j = 0; j < 4; j++) {
      var R = S.rows[j], b = document.querySelector('.nl-cell[data-i="' + j + '"]');
      b.setAttribute('aria-pressed', j === x[0] + 2 * x[1] ? 'true' : 'false');
      b.classList.toggle('seen', seen[j]); b.classList.toggle('wrong', seen[j] && !R.right);
      $('nl-g' + j).textContent = seen[j] ? wordsFor(R) : 'not tried';
      if (seen[j]) tried++;
    }
    var bad = S.wrong.map(function (w) { return '(' + S.rows[w].x1 + ', ' + S.rows[w].x2 + ')'; });
    $('nl-verdict').textContent = tried < 4 ? 'Tried ' + tried + ' of 4 inputs. ' + (r.right ? 'This one is right.' : 'This one is wrong.')
      : S.xor ? 'All four right: at this point the neuron computes XOR.' : 'Not XOR here: wrong on ' + bad.join(' and ') + '.';
    $('nl-thm').innerHTML = '<b>Lean decides:</b> ' + (S.inRegion ? 'this point is inside the region where the unit computes XOR' : 'this point is outside the region where the unit computes XOR')
      + ' (computesXor_iff). At a = ' + a.toFixed(1) + ' the region is ' + (a > 39 ? S.lo.toFixed(3) + ' < θ_s ≤ ' + S.hi.toFixed(3) + ' in floating point.' : 'empty: a ≤ 39.');
    cv.setAttribute('aria-label', 'Simulation. Inputs x₁ = ' + x[0] + ', x₂ = ' + x[1] + ': the dendrite is at ' + $('nl-rv').textContent + ', its spike y = ' + r.y.toFixed(3) + ', the soma is ' + (r.fires ? 'firing' : 'silent') + '; XOR wants ' + (x[0] ^ x[1]) + '.');
    var P = document.querySelectorAll('svg[data-plane]');
    for (var kx = 0; kx < P.length; kx++) {
      var g = P[kx].getAttribute('data-plane').split(' ').map(Number), c = P[kx].querySelector('.na-pt');
      c.setAttribute('cx', (g[0] + (a - g[4]) / (g[5] - g[4]) * g[1]).toFixed(1));
      c.setAttribute('cy', (g[2] + g[3] - th * g[3]).toFixed(1));
    }
    if (restart) t0 = performance.now();
    kick();
  }
  function stopAuto() { if (auto) { clearTimeout(auto); auto = null; } $('nl-play').textContent = 'Play the four inputs'; }
  function play() {
    if (auto) { stopAuto(); return; }
    var seq = [[0, 0], [1, 0], [0, 1], [1, 1]], n = 0;
    seen = [false, false, false, false];
    $('nl-play').textContent = 'Stop';
    (function step() { x = seq[n].slice(); update(true); n++; auto = n < seq.length ? setTimeout(step, PER * 1000) : null; if (!auto) $('nl-play').textContent = 'Play the four inputs again'; })();
  }
  function toggle(i) { stopAuto(); x[i] = 1 - x[i]; update(true); }
  $('nl-x1').addEventListener('click', function () { toggle(0); });
  $('nl-x2').addEventListener('click', function () { toggle(1); });
  $('nl-a').addEventListener('input', function () { stopAuto(); update(false); });
  $('nl-t').addEventListener('input', function () { stopAuto(); update(false); });
  $('nl-play').addEventListener('click', play);
  [].forEach.call(document.querySelectorAll('.nl-cell'), function (b) {
    b.addEventListener('click', function () { stopAuto(); var j = +b.getAttribute('data-i'); x = [j & 1, j >> 1]; update(true); });
  });
  /* a press on the scene toggles the input whose fibre is nearest */
  cv.addEventListener('click', function (ev) {
    var r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) / k, py = (ev.clientY - r.top) / k, best = -1, bd = 70;
    for (var i = 0; i < 2; i++) for (var j = 0; j < INP[i].length; j++) { var d = Math.hypot(INP[i][j][0] - px, INP[i][j][1] - py); if (d < bd) { bd = d; best = i; } }
    if (best >= 0) toggle(best);
  });
  /* the plane: a press or a drag moves the reader's point */
  [].forEach.call(document.querySelectorAll('svg[data-plane]'), function (svg) {
    var g = svg.getAttribute('data-plane').split(' ').map(Number), drag = false;
    function at(ev) {
      var m = svg.getScreenCTM(); if (!m) return;
      var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY; p = p.matrixTransform(m.inverse());
      var a = g[4] + (p.x - g[0]) / g[1] * (g[5] - g[4]), th = (g[2] + g[3] - p.y) / g[3];
      $('nl-a').value = String(Math.max(30, Math.min(70, Math.round(a * 2) / 2)));
      $('nl-t').value = String(Math.max(0.01, Math.min(1, Math.round(th * 100) / 100)));
      stopAuto(); update(false);
    }
    svg.addEventListener('pointerdown', function (ev) { drag = true; try { svg.setPointerCapture(ev.pointerId); } catch (e) {} at(ev); ev.preventDefault(); });
    svg.addEventListener('pointermove', function (ev) { if (drag) at(ev); });
    svg.addEventListener('pointerup', function () { drag = false; });
    svg.addEventListener('pointercancel', function () { drag = false; });
  });
  colours(); size();
  document.addEventListener('warrant-theme', function () { setTimeout(function () { colours(); kick(); if (reduce) draw(); }, 0); });
  var rt; window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); kick(); if (reduce) draw(); }, 100); });
  var started = false;
  function firstSight() { if (started) return; started = true; if (!reduce) setTimeout(play, 500); }
  if (window.IntersectionObserver) new IntersectionObserver(function (es) { onScreen = es[es.length - 1].isIntersecting; if (onScreen) firstSight(); kick(); }, { threshold: 0.25 }).observe(cv);
  else firstSight();
  document.addEventListener('visibilitychange', kick);
  if (mq && mq.addEventListener) mq.addEventListener('change', function (ev) { reduce = ev.matches; stopAuto(); hist = []; kick(); if (reduce) draw(); });
  update(true);
}

/* ---- the replay field: every model a mark; press one for its sweeps ---- */
const FIELD_HTML = `<div class="nf" id="nf">
  <div class="nf-bar" role="group" aria-label="Which reading of Allen’s null spike counts">
    <span class="na-k">reading</span>
    <button type="button" class="nf-rd" data-r="sealed" aria-pressed="true">as sealed</button><button type="button" class="nf-rd" data-r="amended" aria-pressed="false">Amendment 1</button><span class="nf-am">Amendment 1 was made after the numbers were seen</span>
  </div>
  <div class="nf-grid">
    <div class="nf-pan"><div class="nf-t"><b>human</b> · ${num(H.models)} models · ${num(H.sweeps)} long-square steps</div><div class="nf-cw"><canvas id="nf-c0" tabindex="0" role="img" aria-label="The ${num(H.models)} human models, each a mark at its exact threshold θ·G and its share of steps where the model’s count equals the recorded one. Arrow keys step through them."></canvas><div class="nf-tip" id="nf-tip0" aria-hidden="true"></div></div></div>
    <div class="nf-pan"><div class="nf-t"><b>mouse</b> · ${num(Mo.models)} models · ${num(Mo.sweeps)} long-square steps</div><div class="nf-cw"><canvas id="nf-c1" tabindex="0" role="img" aria-label="The ${num(Mo.models)} mouse models, each a mark at its exact threshold θ·G and its share of steps where the model’s count equals the recorded one. Arrow keys step through them."></canvas><div class="nf-tip" id="nf-tip1" aria-hidden="true"></div></div></div>
  </div>
  <div class="nf-key"><span><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.5" fill="var(--ink)"/></svg>θ·G inside the measured range</span><span><svg width="14" height="14" aria-hidden="true"><path d="M7 2.5L11.5 10.5H2.5Z" fill="var(--ink)"/></svg>above it</span><span><svg width="14" height="14" aria-hidden="true"><path d="M7 11.5L11.5 3.5H2.5Z" fill="var(--ink)"/></svg>below it</span><span><svg width="14" height="14" aria-hidden="true"><circle cx="7" cy="7" r="4.2" fill="none" stroke="var(--ink-3)" stroke-width="1.4"/></svg>NEEDS DATA: no bracket</span><span><svg class="nf-wd" width="22" height="14" aria-hidden="true"><circle cx="11" cy="7" r="5.5" fill="none" ${AT.chosen.replace('fill="none" ', '')}/></svg>your pick</span></div>
  <p class="nf-sum" data-for="sealed">${e('As sealed, a null count is NEEDS DATA, so no bracket can be named for any model, and the model’s count equals the recorded one on ' + num(H.sealed.equal) + ' of ' + num(H.sweeps) + ' human and ' + num(Mo.sealed.equal) + ' of ' + num(Mo.sweeps) + ' mouse steps; ' + num(H.sealed.needsData) + ' and ' + num(Mo.sealed.needsData) + ' steps are NEEDS DATA.')}</p>
  <p class="nf-sum" data-for="amended" hidden><b>${e('Amendment 1, made after the numbers were seen:')}</b> ${e('null read as 0. Human: above the range ' + H.bAmended.above + ', inside ' + H.bAmended.inside + ', below ' + H.bAmended.below + ', NEEDS DATA ' + H.bAmended['NEEDS DATA'] + '; equal on ' + num(H.amended.equal) + ' of ' + num(H.sweeps) + ' steps' + splitWords(H) + '. Mouse: above ' + Mo.bAmended.above + ', inside ' + Mo.bAmended.inside + ', below ' + Mo.bAmended.below + ', NEEDS DATA ' + Mo.bAmended['NEEDS DATA'] + '; equal on ' + num(Mo.amended.equal) + ' of ' + num(Mo.sweeps) + splitWords(Mo) + '. Brackets under this reading are decider A’s alone.')}</p>
</div>`;
const FIELD_FIG = C.figure({ svgRaw: FIELD_HTML, record: [REC, RES],
  stop: 'the data shipped to this field, compared by the page’s own function, does not give the record’s counts under either reading, a page function that reads null as 0 under the sealed reading or a planted recorded count is not caught, or any count recomputed from the per-sweep rows in exact arithmetic differs from decider A or the record',
  caption: 'Every GLIF1 model the Allen Institute published for these cells, one mark each: across, its exact threshold θ·G (log scale); up, the share of its long-square steps on which the exact replay’s spike count equals the count Allen recorded. The shape is where θ·G falls against the cell’s measured bracket (the largest step without a spike, the smallest with one). Press a mark, or focus a panel and use the arrow keys.' });

function fieldClient(cfg) {
  var $ = function (id) { return document.getElementById(id); }, SW = cfg.sw, AMP = cfg.data.amp, PICK = cfg.pick;
  var M = cfg.data.m.map(function (r, i) {
    var o = { i: i, sp: r[0], specimen: r[1], model: r[2], tgs: r[3], tg: +r[3], tgx: r[4], v: r[5], lo: r[6], hi: r[7], sw: r[8], n: r[8].length / 4, eS: 0, eA: 0 };
    for (var j = 0; j < o.sw.length; j += 4) { if (SW(o.sw[j + 2], o.sw[j + 3], false) === 'equal') o.eS++; if (SW(o.sw[j + 2], o.sw[j + 3], true) === 'equal') o.eA++; }
    return o;
  });
  var BY = [[], []]; M.forEach(function (m) { BY[m.sp].push(m); });
  var reading = 'sealed', sel = cfg.def, C = {}, hover = [-1, -1], pos = [[], []];
  var cvs = [$('nf-c0'), $('nf-c1')];
  function colours() { var cs = getComputedStyle(document.documentElement); ['--ink', '--ink-2', '--ink-3', '--ink-4', '--ink-5', '--rule', '--rule-soft', '--surface', '--sunk'].forEach(function (n) { C[n] = (cs.getPropertyValue(n) || '').trim() || '#888'; }); C.mono = (cs.getPropertyValue('--f-mono') || '').trim() || 'monospace'; }
  var LX0 = Math.log10(20), LX1 = Math.log10(1000);
  function drawPanel(s) {
    var cv = cvs[s], r = cv.getBoundingClientRect(); if (!r.width) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), Wd = r.width, Hd = r.height;
    if (cv.width !== Math.round(Wd * dpr)) { cv.width = Math.round(Wd * dpr); cv.height = Math.round(Hd * dpr); }
    var ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, Wd, Hd);
    var L = 40, R = 18, T = 10, B = 34, pw = Wd - L - R, ph = Hd - T - B;
    var X = function (v) { return L + (Math.log10(Math.max(20, Math.min(1000, v))) - LX0) / (LX1 - LX0) * pw; }, Y = function (f) { return T + ph - f * ph; };
    ctx.font = '400 11px ' + C.mono; ctx.textBaseline = 'middle';
    var i, v;
    for (i = 0; i <= 4; i++) { v = i / 4; ctx.fillStyle = C['--rule-soft']; ctx.fillRect(L, Math.round(Y(v)), pw, 1); ctx.fillStyle = C['--ink-4']; ctx.textAlign = 'right'; ctx.fillText(Math.round(v * 100) + '%', L - 6, Y(v)); }
    [20, 50, 100, 200, 500, 1000].forEach(function (t) { ctx.fillStyle = C['--rule-soft']; ctx.fillRect(Math.round(X(t)), T, 1, ph); ctx.fillStyle = C['--ink-4']; ctx.textAlign = t === 1000 ? 'right' : 'center'; ctx.fillText(String(t), t === 1000 ? X(t) + 4 : X(t), T + ph + 12); });
    ctx.fillStyle = C['--ink-4']; ctx.textAlign = 'center'; ctx.fillText('θ·G, pA (exact; log scale)', L + pw / 2, Hd - 6);
    var rad = s ? 2.7 : 3.6, P = pos[s] = [];
    for (i = 0; i < BY[s].length; i++) {
      var m = BY[s][i], f = (reading === 'sealed' ? m.eS : m.eA) / m.n, w = reading === 'sealed' ? 'n' : m.v, cx = X(m.tg), cy = Y(f);
      P.push([cx, cy, m.i]);
      ctx.globalAlpha = m.i === sel || i === hover[s] ? 1 : 0.86;
      if (w === 'n') { ctx.strokeStyle = C['--ink-3']; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.stroke(); }
      else if (w === 'i') { ctx.fillStyle = C['--ink']; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, 7); ctx.fill(); }
      else { var d = w === 'a' ? -1 : 1, h = rad * 1.35; ctx.fillStyle = C['--ink']; ctx.beginPath(); ctx.moveTo(cx, cy + d * h); ctx.lineTo(cx + h, cy - d * h * 0.8); ctx.lineTo(cx - h, cy - d * h * 0.8); ctx.closePath(); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    var me = M[sel];
    if (me && me.sp === s) {
      var q = P.filter(function (p) { return p[2] === sel; })[0];
      if (q) { ctx.save(); ctx.setLineDash(PICK); ctx.lineCap = 'round'; ctx.strokeStyle = C['--ink']; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q[0], q[1], 10, 0, 7); ctx.stroke(); ctx.restore(); }
    }
  }
  function drawAll() { drawPanel(0); drawPanel(1); }
  function nearest(s, ev) {
    var r = cvs[s].getBoundingClientRect(), px = ev.clientX - r.left, py = ev.clientY - r.top, best = -1, bd = 12;
    for (var i = 0; i < pos[s].length; i++) { var d = Math.hypot(pos[s][i][0] - px, pos[s][i][1] - py); if (d < bd) { bd = d; best = i; } }
    return best;
  }
  function tip(s, i) {
    var t = $('nf-tip' + s);
    if (i < 0) { t.style.opacity = '0'; return; }
    var m = BY[s][i], p = pos[s][i];
    t.textContent = 'model ' + m.model + ' · θ·G ' + m.tgs + ' pA · ' + (reading === 'sealed' ? m.eS : m.eA) + ' of ' + m.n + ' steps equal';
    var wd = cvs[s].getBoundingClientRect().width;
    t.style.left = Math.max(0, Math.min(wd - 230, p[0] - 115)) + 'px'; t.style.top = Math.max(0, p[1] - 44) + 'px'; t.style.opacity = '1';
  }
  [0, 1].forEach(function (s) {
    var cv = cvs[s];
    cv.addEventListener('pointermove', function (ev) { var i = nearest(s, ev); if (i !== hover[s]) { hover[s] = i; drawPanel(s); } tip(s, i); cv.style.cursor = i >= 0 ? 'pointer' : 'default'; });
    cv.addEventListener('pointerleave', function () { hover[s] = -1; tip(s, -1); drawPanel(s); });
    cv.addEventListener('click', function (ev) { var i = nearest(s, ev); if (i >= 0) pick(BY[s][i].i); });
    cv.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight' && ev.key !== 'Home' && ev.key !== 'End') return;
      var list = BY[s], cur = list.indexOf(M[sel]); if (cur < 0) cur = ev.key === 'ArrowLeft' ? list.length : -1;
      var nx = ev.key === 'Home' ? 0 : ev.key === 'End' ? list.length - 1 : cur + (ev.key === 'ArrowLeft' ? -1 : 1);
      nx = Math.max(0, Math.min(list.length - 1, nx)); pick(list[nx].i); tip(s, nx); ev.preventDefault();
    });
    cv.addEventListener('blur', function () { tip(s, -1); });
  });
  [].forEach.call(document.querySelectorAll('.nf-rd'), function (b) {
    b.addEventListener('click', function () {
      reading = b.getAttribute('data-r');
      [].forEach.call(document.querySelectorAll('.nf-rd'), function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
      [].forEach.call(document.querySelectorAll('.nf-sum'), function (p) { p.hidden = p.getAttribute('data-for') !== reading; });
      drawAll();
    });
  });
  /* the one cell: its header, its spike counts against current, its sweeps */
  var VW = { a: 'above the range', b: 'below the range', i: 'inside the range', n: 'NEEDS DATA' }, TAG = { a: 'dep', b: 'dep', i: 'held', n: 'open' };
  function f2(v) { return v.toFixed(2); }
  function pick(i) { sel = i; $('na-cell').value = String(i); detail(); drawAll(); }
  function detail() {
    var c = M[sel], sw = c.sw, j, h = '';
    $('na-who').textContent = (c.sp ? 'mouse' : 'human') + ' · specimen ' + c.specimen + ' · model ' + c.model;
    $('na-tg').textContent = c.tgs + ' pA';
    $('na-tgx').textContent = c.tgx + ' pA';
    if (c.v === 'n') { $('na-br').textContent = 'none'; $('na-brn').textContent = c.lo === null ? 'no step without a spike' : 'largest without a spike ' + f2(c.lo) + ' ≥ smallest with one ' + f2(c.hi); }
    else { $('na-br').textContent = '(' + f2(c.lo) + ', ' + f2(c.hi) + '] pA'; $('na-brn').textContent = 'largest without a spike, smallest with one'; }
    $('na-vd').innerHTML = '<span class="tag ' + TAG[c.v] + '">' + VW[c.v] + '</span>';
    $('na-eq').textContent = c.eS + ' / ' + c.eA + ' of ' + c.n;
    for (j = 0; j < sw.length; j += 4) {
      var r = sw[j + 3], x = sw[j + 2], ws = SW(x, r, false), wa = SW(x, r, true);
      h += '<tr><td>' + sw[j] + '</td><td class="n">' + f2(AMP[sw[j + 1]]) + '</td><td class="n">' + x + '</td><td class="n">' + (r < 0 ? 'null' : r) + '</td><td>'
        + (ws === 'NEEDS DATA' ? '<span class="tag open">NEEDS DATA</span>' : ws) + '</td><td>' + wa + '</td></tr>';
    }
    $('na-sw').innerHTML = h;
    plot(c);
  }
  function plot(c) {
    var svg = $('na-fi'), bb = svg.getBoundingClientRect(), Wd = Math.max(280, Math.round(bb.width)), Hd = Math.max(200, Math.round(bb.height));
    svg.setAttribute('viewBox', '0 0 ' + Wd + ' ' + Hd);
    var sw = c.sw, tg = c.tg, lo = Infinity, hi = -Infinity, ym = 1, i;
    for (i = 0; i < sw.length; i += 4) { lo = Math.min(lo, AMP[sw[i + 1]]); hi = Math.max(hi, AMP[sw[i + 1]]); ym = Math.max(ym, sw[i + 2], sw[i + 3]); }
    lo = Math.min(lo, tg); hi = Math.max(hi, tg);
    var pad = (hi - lo) * 0.04 || 10; lo -= pad; hi += pad; ym = Math.ceil(ym * 1.08);
    var L = 46, R = 14, T = 14, B = 70, pw = Wd - L - R, ph = Hd - T - B;
    function X(v) { return L + (v - lo) / (hi - lo) * pw; }
    function Y(v) { return T + ph - v / ym * ph; }
    var o = ['<defs><pattern id="naHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink-4)" stroke-width="1"/></pattern></defs>'];
    var step = Math.pow(10, Math.floor(Math.log(ym) / Math.LN10)); if (ym / step < 3) step /= 2; if (ym / step > 6) step *= 2;
    for (var v = 0; v <= ym; v += step) o.push('<line x1="' + L + '" y1="' + Y(v).toFixed(1) + '" x2="' + (L + pw) + '" y2="' + Y(v).toFixed(1) + '" stroke="' + cfg.grid + '" stroke-width="1"/><text class="t-ax" x="' + (L - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end">' + v + '</text>');
    var xs = Math.pow(10, Math.floor(Math.log(hi - lo) / Math.LN10)); if ((hi - lo) / xs < 3) xs /= 2; if ((hi - lo) / xs > 7) xs *= 2;
    for (var u = Math.ceil(lo / xs) * xs; u <= hi; u += xs) o.push('<text class="t-ax" x="' + X(u).toFixed(1) + '" y="' + (T + ph + 32) + '" text-anchor="middle">' + Math.round(u) + '</text>');
    if (c.v !== 'n') {
      var x0 = X(c.lo), x1 = X(c.hi);
      o.push('<rect x="' + x0.toFixed(1) + '" y="' + T + '" width="' + Math.max(1, x1 - x0).toFixed(1) + '" height="' + ph + '" fill="var(--ink-5)" fill-opacity="0.3"/>');
      o.push('<line x1="' + x0.toFixed(1) + '" y1="' + T + '" x2="' + x0.toFixed(1) + '" y2="' + (T + ph) + '" ' + cfg.at.comp + '/><line x1="' + x1.toFixed(1) + '" y1="' + T + '" x2="' + x1.toFixed(1) + '" y2="' + (T + ph) + '" ' + cfg.at.comp + '/>');
    }
    o.push('<line x1="' + X(tg).toFixed(1) + '" y1="' + (T - 4) + '" x2="' + X(tg).toFixed(1) + '" y2="' + (T + ph + 14) + '" ' + cfg.at.dec + '/>');
    o.push('<text class="t-lab" x="' + (X(tg) + (X(tg) > L + pw * 0.7 ? -6 : 6)).toFixed(1) + '" y="' + (T + 12) + '" text-anchor="' + (X(tg) > L + pw * 0.7 ? 'end' : 'start') + '">θ·G ' + c.tgs + '</text>');
    o.push('<line x1="' + L + '" y1="' + (T + ph) + '" x2="' + (L + pw) + '" y2="' + (T + ph) + '" stroke="' + cfg.axis + '" stroke-width="1"/>');
    for (i = 0; i < sw.length; i += 4) {
      var amp = AMP[sw[i + 1]], ex = sw[i + 2], rc = sw[i + 3], cx = X(amp).toFixed(1);
      if (rc < 0) o.push('<rect class="w-void" x="' + (cx - 4) + '" y="' + (T + ph + 6) + '" width="8" height="8" fill="url(#naHatch)" stroke="var(--ink-4)" stroke-width="1"><title>sweep ' + sw[i] + ': ' + f2(amp) + ' pA, no count recorded</title></rect>');
      else o.push('<circle cx="' + cx + '" cy="' + Y(rc).toFixed(1) + '" r="5" fill="var(--surface)" ' + cfg.at.comp.replace('fill="none" ', '') + '><title>sweep ' + sw[i] + ': ' + f2(amp) + ' pA, recorded ' + rc + '</title></circle>');
      o.push('<circle cx="' + cx + '" cy="' + Y(ex).toFixed(1) + '" r="3.2" fill="var(--ink)"><title>sweep ' + sw[i] + ': ' + f2(amp) + ' pA, model ' + ex + '</title></circle>');
    }
    o.push('<text class="t-note" x="' + (L + pw / 2) + '" y="' + (Hd - 20) + '" text-anchor="middle">' + (Wd < 520 ? 'current, pA (“Amps” read as pA)' : 'current amplitude, pA (Allen’s “Amps”, read as pA)') + '</text>');
    o.push('<text class="t-note" x="' + (L + pw / 2) + '" y="' + (Hd - 5) + '" text-anchor="middle">' + (Wd < 520 ? 'vertical: spikes in the window' : 'vertical: spikes in the stimulus window') + '</text>');
    svg.innerHTML = o.join('');
    svg.setAttribute('aria-label', 'Spike count against current amplitude for ' + (c.sp ? 'mouse' : 'human') + ' specimen ' + c.specimen + ': model θ·G ' + c.tgs + ' pA; ' + c.n + ' long-square sweeps.');
  }
  $('na-cell').addEventListener('change', function () { pick(+$('na-cell').value); });
  colours();
  document.addEventListener('warrant-theme', function () { setTimeout(function () { colours(); drawAll(); }, 0); });
  var t; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(function () { drawAll(); plot(M[sel]); }, 120); });
  detail(); drawAll();
}

/* ---- the one cell, under the field ---- */
const OPTS = [0, 1].map((s) => '<optgroup label="' + (s ? 'mouse' : 'human') + '">' + MODELS.map((m, i) => [m, i]).filter(([m]) => m[0] === s)
  .map(([m, i]) => '<option value="' + i + '"' + (i === DEF ? ' selected' : '') + '>model ' + m[2] + ' · θ·G ' + m[3] + ' pA</option>').join('') + '</optgroup>').join('');
const EXPLORER = `<div class="wide"><div class="na-ex" id="na-ex">
  <div class="na-exhead"><div><span class="na-k">the cell you picked</span><span class="na-who" id="na-who"></span></div>
  <label class="na-pick"><span class="na-k">or choose a model (${num(NMOD)})</span><select id="na-cell">${OPTS}</select></label></div>
  <div class="na-cellhead">
    <div><span class="na-k">model threshold θ·G, exact</span><span class="na-big" id="na-tg"></span><details><summary>the exact fraction</summary><span class="m na-frac" id="na-tgx"></span></details></div>
    <div><span class="na-k">measured bracket, Amendment 1</span><span class="na-big" id="na-br"></span><span class="na-sm" id="na-brn"></span></div>
    <div><span class="na-k">θ·G against the bracket</span><span id="na-vd"></span><span class="na-sm">sealed reading: ${C.tag('NEEDS DATA')}</span></div>
    <div><span class="na-k">steps equal, sealed / Amendment 1</span><span class="na-big" id="na-eq"></span><span class="na-sm">float equals exact on every one</span></div>
  </div>
  <div class="figbox na-fibox"><svg id="na-fi" role="img" aria-label="Spike count against current amplitude for the chosen cell"></svg></div>
  <div class="na-key"><span><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="4.5" fill="var(--ink)"/></svg>model, exact count</span><span><svg width="16" height="16" aria-hidden="true"><circle cx="8" cy="8" r="5" fill="var(--surface)" ${AT.comp.replace('fill="none" ', '')}/></svg>recorded by Allen</span><span><svg width="16" height="16" aria-hidden="true"><defs><pattern id="naHatchK" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" stroke="var(--ink-4)" stroke-width="1"/></pattern></defs><rect x="3" y="3" width="10" height="10" fill="url(#naHatchK)" stroke="var(--ink-4)" stroke-width="1" class="w-void"/></svg>no count recorded (null)</span><span><svg width="22" height="16" aria-hidden="true"><line x1="1" y1="8" x2="21" y2="8" ${AT.dec}/></svg>θ·G</span><span><svg width="22" height="16" aria-hidden="true"><line x1="1" y1="8" x2="21" y2="8" ${AT.comp}/></svg>measured bracket (Amendment 1)</span></div>
  <div class="na-tw" tabindex="0" role="region" aria-label="The chosen cell’s sweeps"><table><thead><tr><th>sweep</th><th class="n">amplitude, pA</th><th class="n">model, exact</th><th class="n">recorded</th><th>sealed reading</th><th>Amendment 1</th></tr></thead><tbody id="na-sw"></tbody></table></div>
</div></div>`;

/* ---- where the model threshold falls, both species, both readings ---- */
function figBrackets() {
  const rows = [];
  const KEYS = [['inside', 'var(--ink)', 'inside'], ['below', 'var(--ink-2)', 'below'], ['above', 'var(--ink-4)', 'above']];
  for (const [sp, t] of [['human', H], ['mouse', Mo]]) {
    for (const [lab, B] of [['sealed reading', t.bSealed], ['Amendment 1', t.bAmended]]) {
      let x = 0; const segs = [];
      for (const [k, tok, word] of KEYS) if (B[k]) { segs.push({ x0: x, x1: x + 100 * B[k] / t.models, token: tok, k: sp + ' · ' + lab + ' · ' + word, v: B[k] + ' of ' + t.models + ' models' }); x += 100 * B[k] / t.models; }
      if (B['NEEDS DATA']) segs.push({ x0: x, x1: 100, token: 'var(--ink-3)', hatch: true, k: sp + ' · ' + lab + ' · NEEDS DATA', v: B['NEEDS DATA'] + ' of ' + t.models + ' models' });
      rows.push({ k: sp + ' · ' + lab, segs });
    }
  }
  const alt = 'Four stacked bars, each 100% of a species’ models. ' + [['human', H], ['mouse', Mo]].map(([sp, t]) => sp + ', sealed reading: NEEDS DATA for all ' + t.models + '; ' + sp + ', Amendment 1: inside ' + t.bAmended.inside + ', below ' + t.bAmended.below + ', above ' + t.bAmended.above + ', NEEDS DATA ' + t.bAmended['NEEDS DATA']).join('. ') + '.';
  const svg = CH.segments({ w: 900, rows, x0: 0, x1: 100, padL: 230, xTicks: [0, 25, 50, 75, 100].map((v) => ({ v, t: v + '%' })), xLabel: 'share of the species’ GLIF1 models',
    keys: [{ token: 'var(--ink)', t: 'inside' }, { token: 'var(--ink-2)', t: 'below' }, { token: 'var(--ink-4)', t: 'above' }, { kind: 'hatch', token: 'var(--ink-3)', t: 'NEEDS DATA' }], alt });
  return C.figure({ svgRaw: svg, record: [REC, RES], stop: 'a recount of any bracket from the per-sweep rows, in exact arithmetic, differs from decider A’s row or from the record’s counts under either reading',
    caption: 'The same brackets as counts. Under the sealed reading Allen’s null spike count is NEEDS DATA, so no amplitude without a spike can be named and every bracket is NEEDS DATA. Under Amendment 1, made after these numbers were seen, null is read as 0: human ' + H.bAmended.inside + ' / ' + H.bAmended.below + ' / ' + H.bAmended.above + ' / ' + H.bAmended['NEEDS DATA'] + ' and mouse ' + Mo.bAmended.inside + ' / ' + Mo.bAmended.below + ' / ' + Mo.bAmended.above + ' / ' + Mo.bAmended['NEEDS DATA'] + ' inside / below / above / NEEDS DATA, computed by decider A alone.' });
}

/* ---- the page ---- */
const TITLE = 'With the human dendritic spike, a two-compartment neuron computes XOR. Proved in Lean.';
const B2 = 'GPT-6.2 Astra (OpenAI)';
const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · neurons · generated from the records',
  title: TITLE,
  deck: 'In 2020 Albert Gidon, Matthew Larkum and their co-authors reported that human cortical neurons fire a dendritic calcium spike that gets smaller as the input grows, so a single neuron can compute XOR, which a single threshold unit cannot. '
    + 'With Claude (Anthropic) I proved it in Lean for a declared two-compartment neuron with their dendritic rule (ModelDB 254217), down to the exact region where it holds. '
    + 'Whether their full NEURON model, with its whole dendritic tree, computes XOR is not decided here: that claim is REFUSED for statement.'
}));
O.push(LIVE);
O.push(HERO);
O.push('<div class="col">' + W.legendHtml({ from: [W.DECIDED, W.COMPUTED, W.CHOSEN, W.REFUSED] }) + '</div>');
O.push(C.section({
  lab: 'gaps first', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'The unit is not the neuron.', text: 'X1 to X3 are about a declared two-compartment abstraction with the dendritic rule of ModelDB 254217. The full NEURON model with its morphology is not decided (X4, REFUSED for statement), and nothing here is about a living cell.' },
    { b: 'The animation is a picture.', text: 'The live neuron evaluates the proved formula in floating point; its timing is invented for the eye. The region is decided by the theorem, not by the browser.' },
    { b: 'GLIF1 is Allen’s simplest level.', text: 'GLIF2 to GLIF5 and Allen’s biophysical models are not covered.' },
    { b: 'No fit is claimed.', text: 'No threshold of good fit was set before the run, so the step comparisons are counts of agreement. Every bracket is NEEDS DATA under the sealed reading; the Amendment 1 reading came after the numbers were seen, and its brackets are decider A’s alone (decider B’s outputs carry no amplitudes).' },
    { b: 'HOL4 follows the same proof route.', text: 'HOL4 proves the GLIF1 theorems apart from Lean, in its own definitions and tactics, but its author had read the Lean proof: the two are independent as kernels and scripts, not as proof plans. The XOR theorems are in Lean only, checked by two kernels.' },
    { b: 'The units are a reading.', text: AMPS + ' specimens label their long-square stimulus “Amps”; the amplitudes are read as pA, and no control challenges that reading.' },
    { b: 'The window is a reading.', text: 'Allen’s step durations divided by dt are never whole numbers; both deciders count the steps k·dt < duration, N = ceil(duration/dt), a reading of mine since the AllenSDK does not build the stimulus from the metadata.' },
    { b: 'The model and the AllenSDK.', text: 'That the Lean and HOL4 run is the AllenSDK’s glif_neuron (strict spike test, reset to 0, held steps, from rest) was argued by reading the source, by both deciders’ authors apart, not mechanically.' }
  ])
}));
O.push(C.section({
  lab: 'the hook, decided', title: 'What was decided about XOR', id: 'xor', wide: true,
  bodyRaw: C.table({ cols: [{ h: '' }, { h: 'question' }, { h: 'answer' }, { h: 'verdict' }], rows: [
    ['X1', 'Can a single threshold unit [α·x₁ + β·x₂ ≥ γ] compute XOR?', 'no, for any real α, β, γ (Neuron.Xor.no_threshold_unit)', { raw: C.tag(item(O2, 'X1').verdict) }],
    ['X2', 'Does the two-compartment unit compute XOR at some explicit point?', 'yes, at (a, w, θ_s) = ' + TRIPLE + ', with exp bounded exactly (computesXor_40_half)', { raw: C.tag(item(O2, 'X2').verdict) }],
    ['X3', 'Exactly where does it (w = 1)?', 'if and only if ' + REGION + ' (computesXor_iff)', { raw: C.tag(item(O2, 'X3').verdict) }],
    ['X4', 'Does the full NEURON model of the human neuron compute XOR?', 'not decided: the theorems are about the declared two-compartment unit, a different statement', { raw: C.tag(item(O2, 'X4').verdict) + ' <span class="na-sm">statement</span>' }]] })
    + '<div class="col">' + C.pRaw(e('The unit: the dendrite sits at −75 mV and each active input adds a millivolts; above −36 mV it fires a dendritic spike whose size is min(1, exp(−(v + 36)/11.7)), the rule of ModelDB 254217, so a larger input gives a smaller spike. One input opens the dendrite with a large spike; two inputs open it with a smaller one. A soma that fires at θ_s between the two sizes answers 1 to exactly one input. A single threshold unit cannot: if each input alone reaches its threshold, the two together reach it too.')) + '</div>'
}));
O.push(C.scope('The claim and the dendritic rule are the work of Gidon et al., and the Allen Institute’s models and recordings are theirs. I made the proofs, the two deciders and this page with Claude (Anthropic), which wrote decider A, the Lean and HOL4 proofs and this page under my direction; decider B was written by ' + B2 + ' from the pre-registration alone.'));

O.push(C.section({
  lab: 'the replay', title: 'I replayed ' + num(NMOD) + ' of the Allen Institute’s fitted neurons exactly', id: 'replay', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw(e('The Allen Cell Types Database publishes, for many recorded cells, a fitted leaky integrate-and-fire model (GLIF1, the simplest of its model levels) and the cell’s responses to long square current steps. With Claude and ' + B2 + ' writing two deciders apart, I replayed every GLIF1 model, ' + num(H.models) + ' human and ' + num(Mo.models) + ' mouse, in exact rational arithmetic on every long-square step, ' + num(NSW) + ' in all; the two deciders agree on every model and every step.')) + '</div>'
    + C.stats([
      { k: 'models replayed exactly', v: num(NMOD), n: num(H.models) + ' human, ' + num(Mo.models) + ' mouse' },
      { k: 'stable, 0 < dt·G/C < 1', v: num(H.stable + Mo.stable) + ' of ' + num(NMOD), n: 'decided exactly per model; certified' },
      { k: 'steps where float equals exact', v: num(NSW - H.float - Mo.float), n: 'of ' + num(NSW) + ' long-square steps, spike counts' },
      { k: 'measured bracket, as sealed', vRaw: C.tag('NEEDS DATA'), n: 'for all ' + num(NMOD) + ': Allen never records a spike count of 0' }])
    + FIELD_FIG
    + '<div class="col">' + C.pRaw('<b>' + e('Amendment 1, made after the numbers were seen.') + '</b> ' + e('Allen’s tables never record a spike count of 0; they record null on ' + num(H.recNull) + ' of ' + num(H.sweeps) + ' human and ' + num(Mo.recNull) + ' of ' + num(Mo.sweeps) + ' mouse steps, and the AllenSDK writes null when a step has no spike. The sealed reading keeps null as NEEDS DATA and is printed first. The amendment reads null as 0 beside it, never in its place: then the exact model count equals the recorded one on ' + num(H.amended.equal) + ' of ' + num(H.sweeps) + ' human and ' + num(Mo.amended.equal) + ' of ' + num(Mo.sweeps) + ' mouse steps. Of these, ' + num(H.split.zeroZero) + ' human and ' + num(Mo.split.zeroZero) + ' mouse are steps where both are zero. On the ' + num(H.split.pos) + ' human and ' + num(Mo.split.pos) + ' mouse steps where Allen recorded at least one spike, the counts are equal on ' + num(H.split.posEqual) + ' and ' + num(Mo.split.posEqual) + '. A predictor that always says zero would be equal on ' + num(H.split.zeroBase) + ' human and ' + num(Mo.split.zeroBase) + ' mouse steps. No threshold of good fit was set, so these are counts of agreement, not a verdict on any model’s fit.')) + '</div>'
    + '<div class="col sec-head"><h3>One cell, step by step</h3></div>'
    + '<div class="col">' + C.pRaw(e('The model’s exact threshold θ·G, the current above which its replay spikes (a Lean theorem, Neuron.GLIF1.rheobase_rat), against its cell’s bracket under Amendment 1, and every long-square step: the model’s exact spike count beside the count Allen recorded.')) + '</div>'
    + EXPLORER
    + figBrackets()
}));

const ROWS2 = [
  ['S1a', 'stability, 0 < dt·G/C < 1, decided exactly per model', 'two deciders, exact rationals'],
  ['S1b', 'rheobase: from rest, the run spikes if and only if I > θ·G', 'Lean, two kernels; HOL4'],
  ['S1c', 'refractory bound: spikes at least (n + 1)·dt apart', 'Lean, two kernels; HOL4'],
  ['S2', 'each model against its cell: bracket and step counts, as counts', 'two deciders, exact rationals'],
  ['S2F', 'the float replay against the exact one, every step', 'two deciders']];
O.push(C.section({
  lab: 'what was proved', title: num(O2.items.length) + ' items, pre-registered before any decider ran', id: 'proved', wide: true,
  bodyRaw: C.table({ cols: [{ h: '' }, { h: 'claim' }, { h: 'how decided' }, { h: 'human' }, { h: 'mouse' }], rows: ROWS2.map(([id, what, how]) => [id, what, how, { raw: C.tag(item(O2, id + '-human').verdict) }, { raw: C.tag(item(O2, id + '-mouse').verdict) }]) })
    + '<div class="col">' + C.plainList([
      { b: 'Lean.', text: 'Lean ' + LEANV + ' builds the theorems; their only axioms are propext, Classical.choice and Quot.sound. The export is accepted by two independent kernels, nanoda (' + num(NANODA) + ' declarations) and con-leche (' + num(LECHE) + '), and both reject a copy with one statement changed.' },
      { b: 'HOL4.', text: 'HOL4 ' + HOLV + ' proves the rheobase and the refractory bound again, over its rationals and over the reals; a tag check reads all ' + HOLN + ' theorems from disk: no axiom, no hypothesis, no cheat. Its red controls: two false variants fail to build, and a cheat builds and is caught.' },
      { b: 'Two deciders.', text: 'Decider A (Python, written with Claude) and decider B (Python, written by ' + B2 + ' with no access to A) replay every model; the record compares them field by field. ' + NCTL + ' red controls, each fired in both: an unstable model, a current exactly at θ·G, one unit in the last decimal above it, a planted spike count, a changed last digit, the bracket’s ends, a tampered Lean export, the kernels’ and HOL4’s calibration, and the HOL4 false variants.' },
      { b: 'This page.', text: 'Its build re-derives the record, re-counts every number above from the per-sweep rows in exact rational arithmetic, checks the live neuron’s formula and its truth table against the proved region on a grid with its edges, re-counts the data shipped to the replay field with the page’s own comparison, and checks that the split of Amendment 1’s equal steps adds up to the recorded total; seven red controls must be caught, or the page is not written.' }
    ]) + '</div>'
}));

/* ---- the gate: PREREG-2, read from certs/neuron-allen-3.json (re-derived at build) ---- */
const REC3 = 'certs/neuron-allen-3.json';
{
  const r = cp.spawnSync(process.execPath, ['tools/record-lane-v3.js', '--check', REC3], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) die('the gate record does not re-derive: ' + String(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' '));
}
const D3 = J(REC3);
const [G1, G2] = D3.outcomes;
if (!G1 || !G2 || G1.revision !== 1 || G2.revision !== 2) die('the gate record does not carry revisions 1 and 2');
const GIDS = ['N1a', 'N1b', 'N1c', 'N2a', 'N2b', 'N3', 'N3n', 'N4', 'N5', 'N6', 'N7', 'N8', 'N9a', 'N9b', 'N9c', 'N10', 'N11'];
for (const O of [G1, G2]) {
  if (O.items.map((x) => x.id).join() !== GIDS.join()) die('revision ' + O.revision + ' of the gate record lists other items than the page: ' + O.items.map((x) => x.id).join());
  for (const x of O.items) if (x.verdict !== 'CERTIFIED') die('gate item ' + x.id + ' is ' + x.verdict + ' in revision ' + O.revision + '; the page says CERTIFIED');
  for (const c of O.controls) if (c.blocking && !Object.values(c.fired).every((v) => v === true)) die('gate control ' + c.id + ' did not fire in both methods');
}
const gk = (id) => item(G2, id).decided['/items/' + id + '/constants'];
const gth = (id) => item(G2, id).decided.theorems;
const qv = (s) => { const x = q(s); return Number(x.n) / Number(x.d); };
const R5 = gk('N5')[0], R6 = gk('N6')[0], R7 = gk('N7')[0], R8 = gk('N8')[0], R10 = gk('N10')[0], E4 = gk('N4')[0];
if (R5 !== R6 || R7 !== R8) die('the gate record no longer pairs N5 with N6 and N7 with N8 at one radius each');
if (!(qv(R10) < qv(R5) && qv(R5) < qv(R7))) die('the gate radii are no longer ordered N10 < N5 < N7');
const N11M = /^N11, u at the nominal point: ([\d.]+) < (.+?) < ([\d.]+)\./.exec(item(G2, 'N11').statement.text) || die('N11 no longer states its enclosure');
const N10M = /the unit y ↦ H\((\d+)·\(y₁ \+ y₂\)\)/.exec(item(G2, 'N10').statement.text) || die('N10 no longer states its input weight');
const A10 = N10M[1];
if (A10 === X2M[1]) die('N10 now uses the toy\'s weight ' + A10 + '; relabel the gate figure');
const GW = {
  N1a: 'Its firing set is an interval: for 0 < θ < g it fires exactly when b < z ≤ b + d·log(g/θ).',
  N1b: 'For θ ≥ g it never fires.',
  N1c: 'For θ ≤ 0 it always fires.',
  N2a: 'Every such unit is a rescaled canonical one: it fires exactly when G((z − b)/(u − b)) does.',
  N2b: 'So a unit on weighted inputs and a canonical unit on other weights compute the same functions, both ways.',
  N3: 'With unequal input weights a₁, a₂ and no added bias (z = a₁x₁ + a₂x₂), one unit computes XOR exactly when a₁, a₂ > b and g·exp(−(a₁ + a₂ − b)/d) < θ ≤ g·exp(−(max(a₁, a₂) − b)/d).',
  N3n: 'With g ≤ 0, no weights a₁, a₂ and no threshold make that unit (no added bias) compute XOR.',
  N4: 'A whole box of rational parameters computes XOR, with any output error up to ' + E4 + '.',
  N5: 'One canonical gate computes XOR when each input is off by less than ' + R5 + '.',
  N6: 'No single gate, with any weights, does it at ' + R6 + '.',
  N7: 'Three gates, two of them restoring the inputs, do it below ' + R7 + '.',
  N8: 'No classifier of any kind does it at ' + R8 + ' or more.',
  N9a: 'Every binary tree of these XOR gates, G(h₁ + h₂ − 1/2), computes the parity of its leaves.',
  N9b: 'A tree with L leaves has L − 1 gates.',
  N9c: 'Restoring each leaf keeps the tree right below ' + R7 + ', with 2L − 1 gates.',
  N10: 'At the plan’s nominal point, with each input weighted ' + A10 + ' (the toy above uses ' + X2M[1] + '), the unit computes XOR within ' + R10 + ' of every input: a radius proved sufficient, not shown to be the largest.',
  N11: 'Its window ends at u = ' + N11M[2] + ', between ' + N11M[1] + ' and ' + N11M[3] + '.'
};
const GFIRED = G2.controls.filter((c) => c.blocking).length;
const figGate = () => {
  const X1 = qv(R7) * 1.2, ink = 'var(--ink)';
  const rows = [
    { k: 'N10 · unit, weight ' + A10, segs: [{ x0: 0, x1: qv(R10), token: ink, k: 'N10', v: 'closed ball of radius ' + R10 }] },
    { k: 'N5 · one gate', segs: [{ x0: 0, x1: qv(R5), token: ink, k: 'N5', v: 'every radius below ' + R5 }], marks: [{ x: qv(R6), t: 'none at ' + R6 + ' (N6)' }] },
    { k: 'N7 · three gates', segs: [{ x0: 0, x1: qv(R7), token: ink, k: 'N7', v: 'every radius below ' + R7 }], marks: [{ x: qv(R8), t: 'none at ' + R8 + ' (N8)', anchor: 'end' }] }];
  const ticks = [0, qv(R10), qv(R5), qv(R7)].map((v, i) => ({ v, t: ['0', R10, R5, R7][i] }));
  const svg = CH.segments({ w: 900, rows, x0: 0, x1: X1, padL: 170, xTicks: ticks, xLabel: 'noise radius around each 0/1 input',
    alt: 'Three bars of input noise the circuits tolerate, proved in Lean and HOL4: the unit with input weight ' + A10 + ' within ' + R10 + '; one canonical gate below ' + R5 + ', and no gate at ' + R6 + '; three gates with restoration below ' + R7 + ', and no classifier of any kind at ' + R8 + '.' });
  return C.figure({ svgRaw: svg, record: [REC3], stop: 'the gate record does not re-derive, an item is not CERTIFIED in both revisions, or the radii it states are not ordered as drawn',
    caption: 'Input noise each circuit is proved to survive, in model coordinates: every bar is a theorem in two kernels, and each mark is a proof that nothing does better at that radius. Each input may move by up to the radius on its own, not clipped to [0, 1], and the gates inside compute exactly. The numbers are synthetic, not noise measured in a cell.' });
};
O.push(C.section({
  lab: 'the neuron as a gate', title: 'The same kind of unit as a logic gate: ' + G2.items.length + ' items, proved in Lean and HOL4', id: 'gate', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw(e('A second pre-registration, sealed before any proof, took the hard form of a dendritic unit: it fires only while its input stays inside a window, because the dendritic spike shrinks as the input grows. Two Claude agents, one in Lean and one in HOL4, proved every item apart, as written. The mathematics is the point here, not the biology: the parameters are model coordinates.')) + '</div>'
    + C.stats([
      { k: 'items proved as sealed', v: G1.items.filter((x) => x.verdict === 'CERTIFIED').length + ' of ' + G1.items.length, n: 'in both Lean and HOL4; one control witness corrected (Amendment 1)' },
      { k: 'one gate, noise', v: '< ' + R5, n: 'and no gate at ' + R6 + ' (N5, N6)' },
      { k: 'three gates, noise', v: '< ' + R7, n: 'the limit for any classifier (N7, N8)' },
      { k: 'red controls fired', v: GFIRED + ' of ' + G2.controls.length, n: 'blocking, in both methods' }])
    + figGate()
    + '<div class="col">' + C.plainList(GIDS.map((id) => ({ b: id + '.', raw: e(GW[id]) + ' ' + C.tag(item(G2, id).verdict) + '<span class="na-sm">' + e('Lean ' + gth(id).A.join(', ') + ' · HOL4 ' + gth(id).B.join(', ')) + '</span>' }))) + '</div>'
    + '<div class="col">' + C.plainList([
      { b: 'What this does not show.', text: 'Nothing here is about a living cell: the box of N4 and the radius of N10 are synthetic numbers. The HOL4 statements are held to the pre-registration mechanically, by a second writing; the Lean statements by reading and by their numeric constants only.' },
      { b: 'One correction, on the record.', text: 'One red control as sealed named a point that is not a counterexample; Amendment 1 corrected its witness after the Lean side reported, and both revisions are kept: ' + G1.items.length + ' of ' + G1.items.length + ' CERTIFIED in each.' },
      { b: 'The files.', raw: rec('corpus/neuron-allen/PREREG-2.md', 'The pre-registration') + e(', ') + rec(REC3, 'the record') + e(', ') + rec('instruments/neuron-allen/lean/Neuron/Gate/Circuits.lean', 'the Lean circuits') + e(' and ') + rec('instruments/neuron-allen/hol4/net/netScript.sml', 'the HOL4 theory') + e('; ') + m(D3.replayCommand) + e(' re-derives the record.') }
    ]) + '</div>'
}));

/* the two figures below swap to a narrow drawing of the same numbers on a phone (.na-fw / .na-fn) */
const swapFig = (wide, narrow) => '<div class="na-fw">\n' + wide + '\n</div><div class="na-fn">\n' + narrow + '\n</div>';

/* ---- the branched unit: PREREG-3 Part B, read from certs/neuron-allen-5.json (re-derived at build) ---- */
const REC5 = 'certs/neuron-allen-5.json';
{
  const r = cp.spawnSync(process.execPath, ['tools/record-lane-v3.js', '--check', REC5], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) die('the branch record does not re-derive: ' + String(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' '));
}
{
  const D5 = J(REC5);
  const [P1, P2] = D5.outcomes;
  if (!P1 || !P2 || P1.revision !== 1 || P2.revision !== 2) die('the branch record does not carry revisions 1 and 2');
  const BIDS = ['B1a', 'B1b', 'B2a', 'B2b', 'B3', 'B4', 'B5a', 'B5b', 'B5c', 'B5d', 'B5e'];
  for (const O of [P1, P2]) {
    const have = O.items.map((x) => x.id).filter((id) => /^B/.test(id));
    if (have.join() !== BIDS.join()) die('revision ' + O.revision + ' of the branch record lists other Part B items than the page: ' + have.join());
    for (const id of BIDS) if (item(O, id).verdict !== 'CERTIFIED') die('branch item ' + id + ' is ' + item(O, id).verdict + ' in revision ' + O.revision + '; the page says CERTIFIED');
    for (const c of O.controls) if (c.blocking && !Object.values(c.fired).every((v) => v === true)) die('branch control ' + c.id + ' did not fire in both methods');
  }
  { /* the two revisions differ in Part A's G10 only, as the page says */
    const moved = P2.items.filter((x) => { const y = P1.items.find((z) => z.id === x.id); return !y || y.verdict !== x.verdict; }).map((x) => x.id);
    if (!moved.length || moved.some((id) => !/^G10/.test(id))) die('the branch record\'s revisions no longer differ in G10 only: ' + moved.join());
    if (!/no kernel item, no kernel control and no other clause changes/.test(P2.standing)) die('revision 2 of the branch record no longer leaves every kernel item as it was');
  }
  const bs = (id) => item(P2, id).statement.text.split(' Decided as:')[0];
  const bth = (id) => { const t = item(P2, id).decided.theorems; if (!t || !(t.A || []).length || !(t.B || []).length) die('branch item ' + id + ' names no Lean or no HOL4 theorem'); return t; };
  const bk = (id) => item(P2, id).decided['/items/' + id + '/constants'] || die('branch item ' + id + ' carries no constants');
  const says = (id, re) => re.exec(bs(id)) || die('branch item ' + id + ' no longer states what the page says (' + re.source.slice(0, 60) + '…)');
  /* every number the sentences print, read from the statements */
  const NOM = says('B2a', /^B2 \(a\), one unit computes every function of two inputs at the nominal point: for each of the (\d+) f : Bool → Bool → Bool, the unit x ↦ H_\{(\d+), ([\d/]+), (\d+), ([\d/]+)\}\(w₁·ind x₁ \+ w₂·ind x₂ \+ c\) with \(w₁, w₂, c\) from the PREREG's table computes f\.$/);
  const [, N2F, NB, ND, NG, NTH] = NOM;
  const ONE = says('B2b', new RegExp('^B2 \\(b\\), for each of the (\\d+) f : Bool → Bool, x ↦ H_\\{' + NB + ', ' + ND + ', ' + NG + ', ' + NTH + '\\}\\(w·ind x \\+ c\\) with \\(w, c\\) = '));
  const B1M = says('B1a', /^B1 \(a\), one unit cannot compute (\d+)-bit parity: for every w : Fin \1 → ℝ, c and convex J ⊆ ℝ there is x with ¬ \(Σᵢ wᵢ·ind\(xᵢ\) \+ c ∈ J ⇔ par x\), and the same with ¬ par x\.$/);
  says('B1b', new RegExp('^B1 \\(b\\), for every w : Fin ' + B1M[1] + ' → ℝ, c, b, g, θ and d > 0 there is x with H_\\{b,d,g,θ\\}\\(Σᵢ wᵢ·ind\\(xᵢ\\) \\+ c\\) ≠ ind\\(par x\\)\\.$'));
  const P3 = B1M[1];
  const B3M = says('B3', /^B3, two branches compute (\d+)-bit and (\d+)-bit parity: for n ∈ \{\1, \2\}, the branched unit with B = (\d+), w₁ = w₂ = \((\d+), …, \d+\), c₁ = 0, c₂ = −(\d+), b = (\d+), d = ([\d/]+), g = (\d+) on both branches and θ = ([\d/]+) computes par on \{0,1\}\^n\.$/);
  const B3P = { n3: B3M[1], n4: B3M[2], B: B3M[3], w: B3M[4], off: B3M[5], b: B3M[6], d: B3M[7], g: B3M[8], th: B3M[9] };
  for (const k of ['n3', 'n4', 'B', 'w', 'off', 'b', 'd', 'th']) if (!bk('B3').includes(B3P[k])) die('B3\'s ' + k + ' = ' + B3P[k] + ' is not among the constants both kernels read');
  if (B3P.b !== NB || B3P.d !== ND || B3P.g !== NG || B3P.th !== NTH) die('B3 is no longer built at B2\'s nominal point');
  if (B3P.w !== A10) die('B3 weights each input ' + B3P.w + ', the gate section\'s N10 ' + A10 + '; the page says they are the same');
  const B4M = says('B4', /^B4, B branches compute parity of every n ≤ 2B bits: for every B ≥ 1 and n ≤ 2B, the branched unit with branch j ∈ \{1, …, B\} having w_j = \((\d+), …, \d+\), c_j = −(\d+)·\(j − 1\), b_j = (\d+), d_j = ([\d/]+), g_j = (\d+), and θ = ([\d/]+), computes par on \{0,1\}\^n\.$/);
  if ([B4M[1], B4M[2], B4M[3], B4M[4], B4M[5], B4M[6]].join() !== [B3P.w, B3P.off, B3P.b, B3P.d, B3P.g, B3P.th].join()) die('B4 is no longer B3\'s construction with more branches');
  says('B5a', /^B5 \(a\), the interval enclosure of a branch input is sound: for every branch and every real x with lo ≤ x ≤ hi, zlo ≤ Σᵢ wᵢxᵢ \+ c ≤ zhi\.$/);
  says('B5b', /^B5 \(b\), for every b, d > 0, zlo ≤ zhi and z ∈ \[zlo, zhi\]: Dlo ≤ D_\{b,d\}\(z\) ≤ Dhi/);
  says('B5c', /^B5 \(c\), for every real x in the box: SLO ≤ Σ_j g_j·D_\{b_j,d_j\}\(w_j·x \+ c_j\) ≤ SHI\.$/);
  says('B5d', /^B5 \(d\), if θ ≤ SLO the soma fires at every real x in the box; if SHI < θ it fires at none; and \(c\) and \(d\) hold with SLO, SHI replaced by any L ≤ SLO, U ≥ SHI\.$/);
  const sup = (s) => s.replace(/\^\{([−\d]+)\}/g, (_, x) => [...x].map((ch) => ({ '−': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' })[ch]).join(''));
  const B5E = says('B5e', /^B5 \(e\), the enclosure is not complete: for n = (\d+), B = (\d+), the box \[0, 1\], .+?, θ = ([\d/]+): the soma fires at every x ∈ \[0, 1\], yet SLO < θ ≤ SHI \(SLO = (2e\^\{−2\}), SHI = (2e\^\{−1\})\)\.$/);
  const WORD = (n) => ({ 1: 'one', 2: 'two', 3: 'three', 4: 'four' })[n] || die('no word for ' + n);
  const CAP = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const N2IN = (/f : ((?:Bool → )+)Bool, the unit/.exec(bs('B2a')) || die('B2 (a) no longer types its functions'))[1].split('→').length - 1;
  const N1IN = (/f : ((?:Bool → )+)Bool, x ↦/.exec(bs('B2b')) || die('B2 (b) no longer types its functions'))[1].split('→').length - 1;
  /* Part B's red controls RB1 to RB10, as the record names them, and whether each fired in both kernels */
  const RB = (() => {
    const seen = new Map();
    for (const c of P2.controls) for (const mm of String(c.what).matchAll(/\bRB(\d+)\b/g)) {
      const n = Number(mm[1]); seen.set(n, (seen.has(n) ? seen.get(n) : true) && c.blocking && c.fired.A === true && c.fired.B === true);
    }
    return { n: seen.size, fired: [...seen.values()].filter(Boolean).length, max: Math.max(...seen.keys()) };
  })();
  if (!(RB.n > 0) || RB.n !== RB.max || RB.fired !== RB.n) die('the record no longer names Part B\'s red controls RB1 to RB' + RB.max + ' without a gap, each fired in both kernels');
  /* the section's gaps, as the record and the pre-registration state them */
  const BND = D5.notDecided.join(' ');
  for (const [re, what] of [
    [/B4's HOL4 proof was changed after a build hung on red control RB4/, 'B4\'s HOL4 proof changed after RB4 hung'],
    [/that separation is reported by the writers and the lane lead, not measured here/, 'the writers\' separation is reported, not measured'],
    [/A Lean statement with the right numbers and a wrong shape would pass here/, 'the Lean statements are held by their constants only'],
    [/PREREG-3 was drafted by a Claude agent \(model opus\), which wrote no proof/, 'a Claude agent drafted PREREG-3 and wrote no proof'],
    [/the Lean side \(Neuron\/Window, Neuron\/Branch[^)]*\) was written by a Claude agent \(model opus\)/, 'a Claude agent wrote the Lean side'],
    [/the HOL4 side \(hol4\/window, hol4\/branch\) by a second Claude agent \(model opus/, 'a second Claude agent wrote the HOL4 side']])
    if (!re.test(BND)) die('the branch record no longer says ' + what);
  {
    const P = fs.readFileSync(path.join(ROOT, 'corpus/neuron-allen/PREREG-3.md'), 'utf8');
    if (D5.pins['corpus/neuron-allen/PREREG-3.md'] !== sha('corpus/neuron-allen/PREREG-3.md')) die('corpus/neuron-allen/PREREG-3.md is not the file the branch record pins');
    if (!/## Dropped candidates \(not settled by the drafter; not items\)/.test(P) || !/The exact parameter region of two-branch units that compute 3-bit parity/.test(P) || !/Whether `2B` is the limit for `B ≥ 2`/.test(P)) die('PREREG-3 no longer drops the two candidates the page names');
    if (!/no claim about a living dendrite|any claim about a living dendrite/.test(P)) die('PREREG-3 no longer puts a living dendrite out of scope');
  }
  for (const f of ['instruments/neuron-allen/lean/Neuron/Branch/Items.lean', 'instruments/neuron-allen/hol4/branch/branchScript.sml']) if (!D5.pins[f]) die(f + ' is not pinned by the branch record, and the page names it');

  /* ---- the window figure: B3's construction at its larger n, decided in exact rationals ----
     branch j sees z = w·k + c_j when k inputs are on; alone it reaches θ exactly when b < z ≤ u (N1(a) at the nominal
     point), u enclosed by N11. A count whose z falls inside N11's enclosure is not drawn: the build stops. */
  const NU = /^(\d+) \+ \(([\d/]+)\)·log (\d+)$/.exec(N11M[2]) || die('N11 no longer encloses b + d·log(g/θ)');
  if (NU[1] !== NB || NU[2] !== ND || cmp(q(NU[3]), { n: q(NG).n * q(NTH).d, d: q(NG).d * q(NTH).n }) !== 0) die('N11 encloses the window of b = ' + NU[1] + ', d = ' + NU[2] + ', g/θ = ' + NU[3] + '; the branch record\'s nominal point is no longer that one');
  const ULO = q(N11M[1]), UHI = q(N11M[3]);
  const n = Math.max(Number(B3P.n3), Number(B3P.n4)), NBR = Number(B3P.B), w = BigInt(B3P.w), off = BigInt(B3P.off), bq = q(B3P.b);
  const rows = [];
  for (let j = 1; j <= NBR; j++) {
    const c = -off * BigInt(j - 1), hit = [];
    for (let k = 0; k <= n; k++) {
      const z = { n: w * BigInt(k) + c, d: 1n };
      const above = cmp(z, bq) > 0, inU = cmp(z, ULO) <= 0, overU = cmp(z, UHI) > 0;
      if (above && !inU && !overU) die(k + ' inputs on puts branch ' + j + ' inside N11\'s enclosure of the window\'s end; the figure cannot place it');
      hit.push(above && inU);
    }
    rows.push({ j, c, hit });
  }
  for (let k = 0; k <= n; k++) {   /* every odd count lands in exactly one branch's window, every even count in none: parity, as B3 proves */
    const inN = rows.filter((r) => r.hit[k]).length;
    if (inN !== k % 2) die('the window figure does not show B3\'s parity: ' + k + ' inputs on fall in ' + inN + ' windows');
  }
  const list = (v) => v.length > 1 ? v.slice(0, -1).join(', ') + ' and ' + v[v.length - 1] : String(v[0]);
  const ks = (pred) => { const v = []; for (let k = 0; k <= n; k++) if (pred(k)) v.push(k); return list(v); };
  const offs = (c) => c === 0n ? '0' : '−' + (-c).toString();
  const figWin = (narrow) => {
    const uf = qv(N11M[1]), bf = qv(B3P.b), wf = Number(w);
    const segRows = rows.map((r) => ({ k: narrow ? 'branch ' + r.j + ' · ' + offs(r.c) : 'branch ' + r.j + ' · offset ' + offs(r.c),
      segs: [{ x0: (bf - Number(r.c)) / wf, x1: (uf - Number(r.c)) / wf, token: 'var(--ink)', k: 'branch ' + r.j, v: 'reaches θ = ' + B3P.th + ' alone at ' + ks((k) => r.hit[k]) + ' on' }] }));
    segRows.push({ k: 'soma fires', segs: [], marks: [...Array(n + 1).keys()].filter((k) => k % 2 === 1).map((k) => ({ x: k })) });
    return CH.segments({ w: narrow ? 380 : 900, rows: segRows, x0: -0.5, x1: n + 0.5, padL: narrow ? 120 : 170, padR: narrow ? 12 : undefined, xTicks: [...Array(n + 1).keys()].map((k) => ({ v: k, t: String(k) })), xLabel: 'inputs on, of ' + n,
      alt: CAP(WORD(NBR)) + ' branches and the soma against the number of inputs that are on, from 0 to ' + n + ': ' + rows.map((r) => 'branch ' + r.j + ' alone reaches the soma’s threshold only at ' + ks((k) => r.hit[k]) + ' on').join('; ') + '; the soma fires at ' + ks((k) => k % 2 === 1) + ' and is silent at ' + ks((k) => k % 2 === 0) + ': parity, as B3 proves.' });
  };
  const figWinBoth = () => {
    return C.figure({ svgRaw: swapFig(figWin(false), figWin(true)), record: [REC5, REC3], stop: 'the branch record does not re-derive, a Part B item is not CERTIFIED in both revisions, B3’s constants are not the ones both kernels read, a count of inputs falls inside N11’s enclosure of the window’s end, or the windows do not give parity at every count',
      caption: 'B3’s ' + WORD(NBR) + ' branches with ' + n + ' inputs, each weighted ' + B3P.w + ': branch j sees ' + B3P.w + '·k − ' + B3P.off + '·(j − 1) when k inputs are on. A bar is where that branch alone reaches θ = ' + B3P.th + ', from N1(a) above with the window’s end from N11 (left edge excluded, right included); which count falls in which bar is decided in exact arithmetic. Outside its bar a branch’s spike is small or zero; that those small spikes never add up to θ is what B3 proves.' });
  };
  const BW = {
    B1a: 'No single unit computes ' + P3 + '-bit parity, nor its negation: whatever the weights and the bias, and whatever interval the summed input must land in, some input gets the wrong answer.',
    B1b: 'So no dendritic unit computes ' + P3 + '-bit parity, with any weights and bias, any b, g, θ and any d > 0.',
    B2a: 'At the nominal point (b = ' + NB + ', d = ' + ND + ', g = ' + NG + ', θ = ' + NTH + '), one unit computes each of the ' + N2F + ' functions of ' + WORD(N2IN) + ' inputs, with the weights and bias of the pre-registration’s table.',
    B2b: 'And each of the ' + ONE[1] + ' functions of ' + WORD(N1IN) + ' input.',
    B3: CAP(WORD(NBR)) + ' branches compute the parity of ' + B3P.n3 + ' and of ' + B3P.n4 + ' inputs: both weight every input ' + B3P.w + ', the second is offset by −' + B3P.off + ', and the soma fires at ' + B3P.th + '.',
    B4: 'B branches, branch j offset by −' + B4M[2] + '·(j − 1), compute the parity of every n ≤ 2B inputs, for every B ≥ 1.',
    B5a: 'The interval bound on a branch’s summed input is sound: for every real input in the box it lies between zlo and zhi.',
    B5b: 'The bound on a branch’s spike is sound: D(z) lies inside it for every z between zlo and zhi.',
    B5c: 'So the soma’s sum lies between SLO and SHI for every real input in the box.',
    B5d: 'If θ ≤ SLO the soma fires on the whole box; if SHI < θ it fires nowhere on it; both stay true with SLO and SHI widened outward.',
    B5e: 'The bound can overestimate: in a stated example with ' + WORD(Number(B5E[1])) + ' input, ' + WORD(Number(B5E[2])) + ' branches and θ = ' + B5E[3] + ', the soma fires on all of [0, 1], yet SLO = ' + sup(B5E[4]) + ' < θ ≤ SHI = ' + sup(B5E[5]) + ', so the bound leaves it undecided.'
  };
  O.push(C.section({
    lab: 'one cell, several branches', title: CAP(WORD(NBR)) + ' branches compute what one unit cannot: ' + BIDS.length + ' items, proved in Lean and HOL4', id: 'branches', wide: true,
    bodyRaw: '<div class="col">' + C.pRaw(e('A third pre-registration, sealed before any proof, asked what one soma adds when it sums several of these units as dendritic branches (its Part B; its Part A, on GLIF1 in a finite window, is not shown here). Each branch weights the inputs, adds an offset and passes on its dendritic spike; the soma fires when the spikes add up to its threshold. A Claude agent drafted the pre-registration and wrote no proof; two other Claude agents, one in Lean and one in HOL4, proved every item apart, as written. The parameters are model coordinates, as above.')) + '</div>'
      + C.stats([
        { k: 'items proved as sealed', v: BIDS.filter((id) => item(P1, id).verdict === 'CERTIFIED').length + ' of ' + BIDS.length, n: 'in both Lean and HOL4, in both revisions of the record' },
        { k: 'one unit, ' + P3 + '-bit parity', v: 'none', n: 'yet all ' + N2F + ' functions of ' + WORD(N2IN) + ' inputs (B1, B2)' },
        { k: WORD(NBR) + ' branches, parity of', v: B3P.n3 + ' and ' + B3P.n4 + ' bits', n: 'and B branches up to 2B bits (B3, B4)' },
        { k: 'red controls fired', v: RB.fired + ' of ' + RB.n, n: 'Part B’s own, in both kernels' }])
      + figWinBoth()
      + '<div class="col">' + C.plainList(BIDS.map((id) => ({ b: id + '.', raw: e(BW[id]) + ' ' + C.tag(item(P2, id).verdict) + '<span class="na-sm">' + e('Lean ' + bth(id).A.join(', ') + ' · HOL4 ' + bth(id).B.join(', ')) + '</span>' }))) + '</div>'
      + '<div class="col">' + C.plainList([
        { b: 'What this does not show.', text: 'Nothing here is about a living dendrite: the nominal point is the gate section’s synthetic model. B5 is about the real-valued bound; a checker that evaluates exp in rational or floating arithmetic, rounding outward, is not decided here (B5(d)’s widening clause is what it would rely on). Whether B branches can reach past 2B inputs, and the exact region of parameters where ' + WORD(NBR) + ' branches compute ' + P3 + '-bit parity, were dropped before the seal and are not items.' },
        { b: 'How the statements are held.', text: 'The HOL4 statements are held to the pre-registration mechanically, by a second writing; the Lean statements by reading and by their numeric constants only, so a Lean statement with the right numbers and a wrong shape would pass. That the two writers worked apart is reported by them, not measured.' },
        { b: 'One proof changed, on the record.', text: 'B4’s HOL4 proof was changed after a build of red control RB4 hung on it; B4 is proved by the changed proof, and RB4 replays it word for word and fails, as it must.' },
        { b: 'The record’s two revisions.', text: 'The record also decides Part A, and its two revisions differ only in Part A’s G10; every Part B item is CERTIFIED in both.' },
        { b: 'The files.', raw: rec('corpus/neuron-allen/PREREG-3.md', 'The pre-registration') + e(' (Part B is its second part), ') + rec(REC5, 'the record') + e(', ') + rec('instruments/neuron-allen/lean/Neuron/Branch/Items.lean', 'the Lean items') + e(' and ') + rec('instruments/neuron-allen/hol4/branch/branchScript.sml', 'the HOL4 theory') + e('; ') + m(D5.replayCommand) + e(' re-derives the record.') }
      ]) + '</div>'
  }));
}

/* ---- two gates and the serial chain: PREREG-5, read from certs/neuron-allen-6.json (re-derived at build) ---- */
const REC6 = 'certs/neuron-allen-6.json';
{
  const r = cp.spawnSync(process.execPath, ['tools/record-lane-v3.js', '--check', REC6], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) die('the two-gate record does not re-derive: ' + String(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' '));
}
{
  const D6 = J(REC6);
  const [T1] = D6.outcomes;
  if (D6.outcomes.length !== 1 || !T1 || T1.revision !== 1) die('the two-gate record no longer carries one revision, as sealed');
  if (!/PREREG-5 carries no amendment/.test(T1.standing)) die('the two-gate record no longer says PREREG-5 carries no amendment');
  const EIDS = ['E1', 'E2', 'E3', 'E4a', 'E4b', 'E5a', 'E5b', 'E5c'];
  if (T1.items.map((x) => x.id).join() !== EIDS.join()) die('the two-gate record lists other items than the page: ' + T1.items.map((x) => x.id).join());
  for (const x of T1.items) if (x.verdict !== 'CERTIFIED') die('two-gate item ' + x.id + ' is ' + x.verdict + '; the page says CERTIFIED');
  for (const c of T1.controls) if (c.blocking && !Object.values(c.fired).every((v) => v === true)) die('two-gate control ' + c.id + ' did not fire in both methods');
  const es = (id) => item(T1, id).statement.text.split(' Decided as:')[0];
  const eth = (id) => { const t = item(T1, id).decided.theorems; if (!t || !(t.A || []).length || !(t.B || []).length) die('two-gate item ' + id + ' names no Lean or no HOL4 theorem'); return t; };
  const ek = (id) => item(T1, id).decided['/items/' + id + '/constants'] || die('two-gate item ' + id + ' carries no constants');
  const says = (id, re) => re.exec(es(id)) || die('two-gate item ' + id + ' no longer states what the page says (' + re.source.slice(0, 60) + '…)');
  const RE1 = says('E1', /^E1 · two gates, noise below (\d+\/\d+): for every 0 <= r < \1, every vertex \(b1, b2\) and every y in its closed ball of radius r: G\(q\(y1\) \+ y2 - 1\/2\) = b1 xor b2\.$/)[1];
  const RE2 = says('E2', /^E2 · one gate cannot, at any radius from (\d+\/\d+): for every r >= \1 there are no w1, w2, c such that for every vertex and every y in its closed ball of radius r: G\(w1·y1 \+ w2·y2 \+ c\) = b1 xor b2 \(from PREREG-2's N6, imported on both sides/)[1];
  const E3M = says('E3', /^E3 · two is the least, as the PREREG states it: for every (\d+\/\d+) <= r < (\d+\/\d+), the conjunction of E2 and E1 at r .*it is kept under 'beyondTheItem' and decides nothing here\.$/);
  const E4M = says('E4a', /^E4 \(a\) · the serial parity chain: for L >= 1, y in R\^L, h1 = q\(y1\) and h_k = G\(h_\{k-1\} \+ y_k - 1\/2\) for 2 <= k <= L; for every 0 <= r < (\d+\/\d+), every b in \{0,1\}\^L and every y in its closed ball of radius r, every h_k equals the parity of b1 \.\.\. bk/);
  says('E4b', /^E4 \(b\) · the serial parity chain: under the same hypotheses, h_L equals the parity of b\.$/);
  says('E5a', /^E5, first sentence, first clause · the chain of E4, as a circuit under the convention, has exactly L gates and depth L \(for L >= 1;/);
  says('E5b', /^E5, first sentence, second clause · PREREG-2's restored tree \(N9c\) has 2L - 1 gates: every restored parity tree on L leaves has 2L - 1 gates\./);
  says('E5c', /^E5, second sentence · for L >= 2, L < 2L - 1\./);
  if (!ek('E1').includes(RE1) || !ek('E2').includes(RE2)) die('the radii E1 and E2 state are not among the constants both kernels read');
  if (E3M[1] !== RE2 || E3M[2] !== RE1 || E4M[1] !== RE1) die('E3 and E4 no longer sit on E1\'s and E2\'s radii');
  /* the gate section's radii: E2 is its N6, and E1 reaches N7's radius, where N8 stops every classifier */
  if (RE2 !== R6 || RE2 !== R5) die('E2\'s radius ' + RE2 + ' is not the gate section\'s N5 and N6 radius ' + R6);
  if (RE1 !== R7 || RE1 !== R8) die('E1\'s radius ' + RE1 + ' is not the gate section\'s N7 and N8 radius ' + R7);
  if (!(qv(RE2) < qv(RE1))) die('the two-gate radii are no longer ordered E2 < E1');
  /* the red controls the pre-registration names, and the section's gaps, as the record states them */
  const RED = T1.controls.filter((c) => /^PREREG-5 red control \d+:/.test(c.what));
  if (!RED.length || RED.some((c) => !c.blocking || c.fired.A !== true || c.fired.B !== true)) die('PREREG-5\'s red controls are not all blocking and fired in both methods');
  const END = D6.notDecided.join(' ');
  const CREDIT = /The constructions of E1 and E4 were proposed in a review by ChatGPT \(OpenAI\), received by the operator on (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(END) || die('the two-gate record no longer credits the constructions of E1 and E4');
  for (const [re, what] of [
    [/PREREG-5 was drafted by Claude \(the AI model\), which wrote no proof/, 'Claude drafted PREREG-5 and wrote no proof'],
    [/were written by two Claude agents \(model opus\), apart/, 'two Claude agents wrote the two sides apart'],
    [/That the two did not see each other's new files until both had reported is reported, not measured here/, 'the writers\' separation is reported, not measured'],
    [/the two were never compared mechanically/, 'the two formalizations of the circuit convention were never compared'],
    [/are held to the PREREG by reading only/, 'the Lean statements are held by reading only'],
    [/A Lean statement with the right numbers and a wrong shape would pass here/, 'a Lean statement with a wrong shape would pass'],
    [/it is not an independent reading of the PREREG/, 'the HOL4 statement check is not an independent reading'],
    [/no claim of minimality for L >= 3/, 'minimality for L ≥ 3 is open'],
    [/depth L against about log2 L/, 'the chain is deeper than the tree'],
    [/were seen before the seal/, 'what was seen before the seal']])
    if (!re.test(END)) die('the two-gate record no longer says ' + what);
  {
    const P = fs.readFileSync(path.join(ROOT, 'corpus/neuron-allen/PREREG-5.md'), 'utf8');
    if (D6.pins['corpus/neuron-allen/PREREG-5.md'] !== sha('corpus/neuron-allen/PREREG-5.md')) die('corpus/neuron-allen/PREREG-5.md is not the file the two-gate record pins');
    if (!P.includes('`q(s) = G(s − 1/2)`')) die('PREREG-5 no longer defines q as the page does');
    if (!/exact check of E1\s+and E4 on a grid of radii and offsets for L = 2 to 5 \(scratch, not kept as evidence; no kernel has run\)/.test(P)) die('PREREG-5 no longer discloses the grid check seen before the seal');
  }
  for (const f of ['corpus/neuron-allen/PREREG-5.md', 'instruments/neuron-allen/lean/Neuron/TwoGate/Items.lean', 'instruments/neuron-allen/hol4/twogate/twogateScript.sml']) if (!D6.pins[f]) die(f + ' is not pinned by the two-gate record, and the page names it');
  const EW = {
    E1: 'Two gates compute XOR when each input is off by less than ' + RE1 + ': the first restores input 1, q(y₁) = G(y₁ − 1/2), and the second fires on G(q(y₁) + y₂ − 1/2), reading input 2 raw.',
    E2: 'No single gate, with any weights, does it at any radius from ' + RE2 + ' (N6 above, imported by both kernels).',
    E3: 'So for every radius r with ' + RE2 + ' ≤ r < ' + RE1 + ', two gates are the least, as the pre-registration states it: one cannot, and these two do.',
    E4a: 'The serial chain h₁ = q(y₁), hₖ = G(hₖ₋₁ + yₖ − 1/2) holds the parity of the first k inputs at every step, for any number L of inputs, each off by less than ' + RE1 + '.',
    E4b: 'So its last gate gives the parity of all L inputs.',
    E5a: 'As a circuit, the chain has exactly L gates and depth L.',
    E5b: 'The restored tree of N9c has 2L − 1 gates.',
    E5c: 'For L ≥ 2 the chain uses fewer: L < 2L − 1.'
  };
  const figTwo = (narrow) => {
    const X1 = qv(RE1) * 1.2, ink = 'var(--ink)';
    const rows = [
      { k: narrow ? 'one gate' : 'N5, E2 · one gate', segs: [{ x0: 0, x1: qv(R5), token: ink, k: 'N5', v: 'every radius below ' + R5 }], marks: [{ x: qv(RE2), t: 'none from ' + RE2 + (narrow ? '' : ' (E2)'), anchor: narrow ? 'end' : undefined }] },
      { k: narrow ? 'two gates' : 'E1 · two gates', segs: [{ x0: 0, x1: qv(RE1), token: ink, k: 'E1', v: 'every radius below ' + RE1 }], marks: [{ x: qv(R8), t: 'none at ' + R8 + (narrow ? '' : ' (N8)'), anchor: 'end' }] },
      { k: narrow ? 'chain of L' : 'E4 · chain of L gates', segs: [{ x0: 0, x1: qv(RE1), token: ink, k: 'E4', v: 'parity of L inputs, every radius below ' + RE1 }] }];
    const ticks = [0, qv(RE2), qv(RE1)].map((v, i) => ({ v, t: ['0', RE2, RE1][i] }));
    return CH.segments({ w: narrow ? 380 : 900, rows, x0: 0, x1: X1, padL: narrow ? 120 : 170, padR: narrow ? 12 : undefined, xTicks: ticks, xLabel: narrow ? 'noise radius, each input' : 'noise radius around each 0/1 input',
      alt: 'Three bars of input noise, proved in Lean and HOL4: one gate below ' + R5 + ' and none from ' + RE2 + '; two gates below ' + RE1 + ', where no classifier of any kind goes further; the chain of L gates computes the parity of L inputs below ' + RE1 + '.' });
  };
  const figTwoBoth = () => {
    return C.figure({ svgRaw: swapFig(figTwo(false), figTwo(true)), record: [REC6, REC3], stop: 'the two-gate record does not re-derive, an item is not CERTIFIED, or the radii it states are not the gate section’s N5, N6, N7 and N8',
      caption: 'The same noise as the gate figure above, now with two gates: they reach ' + RE1 + ', the radius of the three gates of N7, where N8 shows no classifier of any kind can go further; the chain reaches it for any number of inputs. The numbers are synthetic, not noise measured in a cell.' });
  };
  O.push(C.section({
    lab: 'fewer gates', title: 'Two gates for XOR and L for parity: ' + EIDS.length + ' items, proved in Lean and HOL4', id: 'two-gates', wide: true,
    bodyRaw: '<div class="col">' + C.pRaw(e('A later pre-registration, sealed before any proof, asked whether fewer of these gates reach the same noise: two in place of the three of N7, and a serial chain of L in place of the 2L − 1 of the restored tree (N9c). The constructions of E1 and E4 were proposed by ChatGPT (OpenAI) in a review I received on ' + CREDIT[1] + '; Claude drafted the pre-registration and wrote no proof, and two Claude agents, one in Lean and one in HOL4, proved every item apart, as written.')) + '</div>'
      + C.stats([
        { k: 'items proved as sealed', v: T1.items.filter((x) => x.verdict === 'CERTIFIED').length + ' of ' + T1.items.length, n: 'in both Lean and HOL4; no amendment' },
        { k: 'two gates, noise', v: '< ' + RE1, n: 'and no single gate from ' + RE2 + ' (E1, E2)' },
        { k: 'parity of L inputs', v: 'L gates', n: 'depth L; the restored tree uses 2L − 1 (E4, E5)' },
        { k: 'red controls fired', v: RED.length + ' of ' + RED.length, n: 'the pre-registration’s own, in both methods' }])
      + figTwoBoth()
      + '<div class="col">' + C.plainList(EIDS.map((id) => ({ b: id + '.', raw: e(EW[id]) + ' ' + C.tag(item(T1, id).verdict) + '<span class="na-sm">' + e('Lean ' + eth(id).A.join(', ') + ' · HOL4 ' + eth(id).B.join(', ')) + '</span>' }))) + '</div>'
      + '<div class="col">' + C.plainList([
        { b: 'What this does not show.', text: 'Whether fewer than L gates compute the parity of L inputs at these radii is open: nothing here says the chain is the least for L ≥ 3. The chain is deeper than the tree, depth L against about log₂ L, and no latency, energy or hardware measure is decided; nor is noise inside the gates, learning, or anything about a living cell.' },
        { b: 'The circuit convention.', text: 'E3 and every count of E5 rest on what a circuit, its gate count and its depth are. Each kernel formalizes that convention once, in its own words, and the two were never compared mechanically. E3 is decided as the pre-registration states it, one gate fails and these two succeed; each side also proved a circuit-level version, which the record keeps and which decides nothing here.' },
        { b: 'How the statements are held.', text: 'The HOL4 statements are held to the pre-registration by a second writing, made by the same writer before any proof, not an independent reading; the Lean statements by reading only, with their numeric constants checked, so a Lean statement with the right numbers and a wrong shape would pass. That the two writers worked apart is reported, not measured.' },
        { b: 'Seen before the seal.', text: 'The review’s hand derivation, and an exact check of E1 and E4 on a grid made for this lane and not kept; the pre-registration says so. No kernel had run.' },
        { b: 'The files.', raw: rec('corpus/neuron-allen/PREREG-5.md', 'The pre-registration') + e(', ') + rec(REC6, 'the record') + e(', ') + rec('instruments/neuron-allen/lean/Neuron/TwoGate/Items.lean', 'the Lean items') + e(' and ') + rec('instruments/neuron-allen/hol4/twogate/twogateScript.sml', 'the HOL4 theory') + e('; ') + m(D6.replayCommand) + e(' re-derives the record.') }
      ]) + '</div>'
  }));
}

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The record.', raw: m(D.replayCommand) + e(' re-derives ') + rec(REC) + e(' from both deciders’ committed outputs and runs their red controls.') },
    { b: 'From Allen’s files.', raw: m('python3 -I instruments/neuron-allen/reproduce.py DATA_DIR') + e(', with DATA_DIR an empty folder outside the repository, fetches Allen’s two model lists and stops if their sha256 differs from ') + rec('corpus/neuron-allen/DATA-PINS.json', 'DATA-PINS.json') + e(', runs fetch_allen.py on them (' + num(DPINS.fetchLog.lines) + ' requests on 10 December 2026), checks every configuration and sweep table against its pin, and re-runs both deciders on them (replay_ab2.py). The new fetch log and manifest are reported as a new acquisition; ') + m('replay_ab.py') + e(' compares them with the logs of 10 December 2026 as well.') },
    { b: 'The proofs.', raw: rec('instruments/neuron-allen/lean/Neuron/Xor.lean', 'Xor.lean') + e(', ') + rec('instruments/neuron-allen/lean/Neuron/Discrete.lean', 'Discrete.lean') + e(' and ') + rec('instruments/neuron-allen/hol4/STATEMENTS.md', 'the HOL4 statements') + e('; ') + m('sh instruments/neuron-allen/kcheck/run.sh') + e(' and ') + m('sh instruments/neuron-allen/hol4/run.sh') + e(' rebuild and re-check them.') },
    { b: 'The plan.', raw: rec('corpus/neuron-allen/PREREG.md', 'The pre-registration') + e(', sealed before any decider ran, with Amendment 1 at its end.') + e(' The gate: ') + rec('corpus/neuron-allen/PREREG-2.md', 'the second pre-registration') + e(', sealed before any proof, with its Amendment 1 at its end.') + e(' The branches: ') + rec('corpus/neuron-allen/PREREG-3.md', 'the third pre-registration') + e(', its Part B, sealed before any proof; its Amendment 1 concerns Part A only.') + e(' The two gates and the chain: ') + rec('corpus/neuron-allen/PREREG-5.md', 'the fifth pre-registration') + e(', sealed before any proof, with no amendment.') },
    { b: 'The data’s terms.', raw: rec('corpus/neuron-allen/LICENSE-DATA.md', 'LICENSE-DATA.md') + e(': the Allen data are for non-commercial use; this page shows numbers derived from them and the spike counts Allen recorded, with the citation below.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The claim.', raw: e('Albert Gidon, Timothy Adam Zolnik, Pawel Fidzinski, Felix Bolduan, Athanasia Papoutsi, Panayiota Poirazi, Martin Holtkamp, Imre Vida and Matthew Evan Larkum, “Dendritic action potentials and computation in human layer 2/3 cortical neurons”, Science 367(6473), 83–87 (2020), ') + a('https://doi.org/10.1126/science.aax6239', 'doi:10.1126/science.aax6239') + e('.') },
    { b: 'The dendritic rule.', raw: e('The authors’ NEURON model, ') + a('https://modeldb.science/254217', 'ModelDB entry 254217') + e(', “Dendritic action potentials and computation in human layer 2/3 cortical neurons (Gidon et al 2020)”.') },
    { b: 'The models and recordings.', raw: e('Allen Institute for Brain Science (2015). Allen Cell Types Database [dataset]. Available from ') + a('https://celltypes.brain-map.org/', 'celltypes.brain-map.org') + e(': the GLIF models and the long-square sweeps, used under the Allen Institute’s ') + a('https://alleninstitute.org/terms-of-use/', 'terms of use') + e('. The models’ primary publication: Corinne Teeter, Ramakrishnan Iyer, Vilas Menon, Nathan Gouwens, David Feng, Jim Berg, Aaron Szafer, Nicholas Cain, Hongkui Zeng, Michael Hawrylycz, Christof Koch and Stefan Mihalas, “Generalized leaky integrate-and-fire models classify multiple neuron types”, Nature Communications 9, 709 (2018), ') + a('https://doi.org/10.1038/s41467-017-02717-4', 'doi:10.1038/s41467-017-02717-4') + e('. The AllenSDK source was read, not run, to state the model.') },
    { b: 'The tools.', text: 'Lean 4 and Mathlib; the nanoda and con-leche kernels; HOL4 and Poly/ML.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-neuron-allen.js from ' + REC + ' (re-derived at build) and ' + RES + ' (pinned by the record; every count re-counted at build). I did this with Claude (Anthropic), which wrote decider A, the Lean and HOL4 proofs, the record and this page under my direction; decider B was written by ' + B2 + '. Derived from the Allen Cell Types Database, non-commercial. Published, not peer-reviewed. Code MIT.') + '</p>';

const STYLE = `
.na-simtag{display:inline-block;font-family:var(--f-mono);font-size:.68rem;letter-spacing:.09em;text-transform:uppercase;border:1px solid var(--ink-3);border-radius:2px;padding:.05rem .4rem;margin-right:.45rem;color:var(--ink);white-space:nowrap;}
.na-k{display:block;font-size:.68rem;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-3);margin-bottom:.3rem;}
.nl{border:1px solid var(--rule);border-radius:.4rem;background:radial-gradient(120% 80% at 30% 0%,var(--surface2),var(--sunk) 70%);padding:1.1rem 1.2rem 1.2rem;margin:1.8rem 0 1.2rem;overflow:hidden;}
.nl-head{display:flex;gap:.2rem;align-items:baseline;margin:0 0 .6rem;}
.nl-head p{margin:0;font-size:.86rem;color:var(--ink-2);}
.nl-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:1.6rem;align-items:start;}
@media(max-width:820px){.nl-grid{grid-template-columns:minmax(0,1fr);gap:.8rem;}.nl-head{display:block;}.nl{padding:.8rem .7rem 1rem;}}
.nl-stage canvas{display:block;width:100%;aspect-ratio:600/620;cursor:pointer;touch-action:manipulation;}
.nl-note{margin:.3rem 0 0;font-size:.74rem;color:var(--ink-4);}
.nl-ins{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;margin:0 0 .9rem;}
.nl-sw{display:flex;align-items:center;gap:.6rem;font:inherit;font-size:.86rem;padding:.65rem .8rem;border:1px solid var(--rule-strong);border-radius:.3rem;background:var(--surface);color:var(--ink-2);cursor:pointer;text-align:left;}
.nl-sw b{margin-left:auto;font-family:var(--f-mono);font-size:1.1rem;color:var(--ink-3);}
.nl-knob{flex:none;width:2.1rem;height:1.2rem;border-radius:1rem;border:1px solid var(--ink-4);position:relative;background:var(--sunk);transition:background .15s;}
.nl-knob::after{content:"";position:absolute;top:.12rem;left:.14rem;width:.86rem;height:.86rem;border-radius:50%;background:var(--ink-4);transition:transform .15s,background .15s;}
.nl-sw[aria-pressed=true]{border-color:var(--ink);color:var(--ink);}
.nl-sw[aria-pressed=true] b{color:var(--ink);}
.nl-sw[aria-pressed=true] .nl-knob{background:var(--ink);border-color:var(--ink);}
.nl-sw[aria-pressed=true] .nl-knob::after{transform:translateX(.86rem);background:var(--paper);}
.nl-sw:focus-visible,.nl-cell:focus-visible,.nl-play:focus-visible,.nf-rd:focus-visible,.nf-cw canvas:focus-visible,.na-tw:focus-visible{outline:2px solid var(--ink);outline-offset:2px;}
.nl-read{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.6rem;border-top:1px solid var(--rule);border-bottom:1px solid var(--rule);padding:.6rem 0;margin:0 0 .9rem;}
.nl-v{display:block;font-family:var(--f-mono);font-size:1rem;color:var(--ink);}
.nl-sl{display:block;margin:0 0 .7rem;}
.nl-row{display:flex;align-items:center;gap:.7rem;}
.nl-row input[type=range]{flex:1;min-width:0;accent-color:var(--ink);}
.nl-row output{flex:none;min-width:4.6rem;text-align:right;font-family:var(--f-mono);font-size:.86rem;color:var(--ink);}
.nl-tt{display:grid;grid-template-columns:1fr 1fr;gap:.45rem;margin:.9rem 0 .6rem;}
.nl-cell{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:.6rem;row-gap:.15rem;font:inherit;text-align:left;padding:.55rem .65rem;border:1px solid var(--rule);border-radius:.3rem;background:var(--sunk);color:var(--ink-3);cursor:pointer;min-height:3.6rem;}
.nl-cin{grid-row:1/3;align-self:center;font-family:var(--f-mono);font-size:1.15rem;color:var(--ink-3);letter-spacing:.1em;}
.nl-cwant{font-size:.66rem;letter-spacing:.08em;text-transform:uppercase;}
.nl-cgot{font-family:var(--f-mono);font-size:.74rem;white-space:pre-line;min-height:2.6em;}
@media(max-width:820px){.nl-cell{grid-template-columns:minmax(0,1fr);}.nl-cin{grid-row:auto;font-size:1rem;}}
.nl-cell.seen{border-color:var(--rule-strong);background:var(--surface);color:var(--ink-2);}
.nl-cell.seen .nl-cin{color:var(--ink);}
.nl-cell.wrong{border-style:solid;border-color:var(--ink-3);}
.nl-cell[aria-pressed=true]{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);}
.nl-verdict{min-height:2.8em;margin:.4rem 0 .4rem;font-family:var(--f-mono);font-size:.84rem;color:var(--ink);}
.nl-thm{min-height:4.4em;margin:0 0 .8rem;padding:.1rem 0 .1rem .75rem;border-left:2px solid var(--ink);font-size:.86rem;color:var(--ink-2);}
.nl-thm b{color:var(--ink);font-weight:600;}
.nl-play{font:inherit;font-size:.82rem;padding:.45rem .9rem;border:1px solid var(--rule-strong);border-radius:2rem;background:transparent;color:var(--ink);cursor:pointer;}
.nl-play:hover,.nl-sw:hover,.nl-cell:hover{border-color:var(--ink-3);}
svg.nl-plane{cursor:crosshair;touch-action:none;}
.nf{padding:.2rem 0 0;}
.nf-bar{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem;margin:0 0 .8rem;}
.nf-bar .na-k{margin:0 .3rem 0 0;}
.nf-rd{font:inherit;font-size:.8rem;padding:.35rem .8rem;border:1px solid var(--rule-strong);border-radius:2rem;background:transparent;color:var(--ink-3);cursor:pointer;}
.nf-am{font-size:.74rem;color:var(--ink-3);}
.nf-rd[aria-pressed=true]{background:var(--ink);border-color:var(--ink);color:var(--paper);}
.nf-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.2rem;}
@media(max-width:760px){.nf-grid{grid-template-columns:minmax(0,1fr);}}
.nf-t{font-size:.8rem;color:var(--ink-3);margin:0 0 .3rem;}
.nf-t b{color:var(--ink);font-weight:600;}
.nf-cw{position:relative;}
.nf-cw canvas{display:block;width:100%;aspect-ratio:16/11;}
.nf-tip{position:absolute;left:0;top:0;width:14.4rem;pointer-events:none;opacity:0;transition:opacity .12s;font-family:var(--f-mono);font-size:.7rem;line-height:1.35;color:var(--ink);background:var(--surface2);border:1px solid var(--rule-strong);border-radius:.25rem;padding:.3rem .45rem;}
.nf-key{display:flex;flex-wrap:wrap;gap:.5rem 1.1rem;margin:.7rem 0 .5rem;font-size:.78rem;color:var(--ink-2);}
.nf-key span{display:inline-flex;align-items:center;gap:.35rem;}
.nf-key svg{display:inline-block;flex:none;width:.9rem;height:.9rem;}
.nf-key svg.nf-wd{width:1.4rem;}
.nf-sum{margin:.3rem 0 0;font-size:.84rem;color:var(--ink-2);min-height:4.2em;}
.na-sm{display:block;font-size:.76rem;color:var(--ink-3);margin-top:.25rem;}
.na-fn{display:none;}
@media(max-width:680px){.na-fw{display:none;}.na-fn{display:block;}}
.na-ex{margin:.4rem 0 1.4rem;border:1px solid var(--rule);border-radius:.4rem;padding:1rem 1.1rem;background:var(--sunk);}
@media(max-width:760px){.na-ex{padding:.8rem .6rem;}}
.na-exhead{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.8rem;align-items:end;}
.na-who{display:block;font-family:var(--f-mono);font-size:.92rem;color:var(--ink);}
.na-pick select{font:inherit;font-size:.84rem;max-width:100%;padding:.35rem .5rem;border:1px solid var(--rule-strong);border-radius:2px;background:var(--surface);color:var(--ink);}
.na-cellhead{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1rem;margin:1rem 0;}
@media(max-width:760px){.na-cellhead{grid-template-columns:repeat(2,minmax(0,1fr));}}
.na-cellhead>div{height:7rem;}
@media(max-width:760px){.na-cellhead>div{height:8.4rem;}}
.na-big{display:block;font-family:var(--f-mono);font-size:1.02rem;color:var(--ink);}
.na-frac{display:block;font-size:.7rem;word-break:break-all;color:var(--ink-2);}
.na-cellhead details summary{font-size:.74rem;color:var(--ink-3);cursor:pointer;}
.na-fibox svg{display:block;width:100%;height:20rem;}
.na-key{display:flex;flex-wrap:wrap;gap:1rem;margin:.6rem 0;font-size:.78rem;color:var(--ink-2);}
.na-key span{display:inline-flex;align-items:center;gap:.35rem;}
.na-tw{height:18rem;overflow:auto;border:1px solid var(--rule-soft);}
.na-tw table{width:100%;border-collapse:collapse;font-size:.84rem;}
.na-tw th,.na-tw td{padding:.32rem .5rem;border-bottom:1px solid var(--rule-soft);text-align:left;}
.na-tw th{font-size:.66rem;text-transform:uppercase;letter-spacing:.07em;color:var(--ink-3);font-weight:400;position:sticky;top:0;background:var(--sunk);}
.na-tw td{color:var(--ink-2);font-family:var(--f-mono);font-size:.8rem;}
.na-tw .n{text-align:right;}
@media(max-width:760px){.na-tw th,.na-tw td{padding:.3rem .3rem;}}
@media(prefers-reduced-motion:reduce){.nl-knob,.nl-knob::after,.nf-tip{transition:none;}}
`;

const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-neuron-allen.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-neuron-allen.png', alt: OG.alt('neuron-allen') } : undefined;
const GEO = { frame: SHAPE.FRAME, neurites: SHAPE.NEURITES, soma: SHAPE.SOMA, inputs: SHAPE.INPUTS, out: SHAPE.OUT, pick: DASH.pick };
const SCRIPT = CH.script()
  + '<script>(' + liveClient.toString() + ')((' + TOY + ')(), (' + DEMO + '), ' + JSON.stringify(GEO) + ');</script>'
  + '<script>(' + fieldClient.toString() + ')({"sw":(' + SWEEPWORD + '),"def":' + DEF + ',"pick":' + JSON.stringify(DASH.pick) + ',' + JSON.stringify({ at: AT, grid: CH.GRID, axis: CH.AXIS }).replace(/<\//g, '<\\/').slice(1, -1) + ',"data":' + FIELD + '});</script>';
const html = TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n'), cssRaw: STYLE, scriptRaw: SCRIPT, footRaw: foot, path: '/reports/neuron-allen.html', og,
  desc: 'Gidon et al. 2020 found that a human dendritic spike lets one neuron compute XOR. A live two-compartment neuron with their rule, and the Lean proof of exactly where it computes XOR; the full-morphology claim is refused for statement. Below, ' + num(NMOD) + ' Allen Institute GLIF1 neurons replayed exactly against their recordings.' });
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);
console.log(path.relative(ROOT, OUT) + ' written · ' + Math.round(html.length / 1024) + ' KB (field data ' + Math.round(FIELD.length / 1024) + ' KB) · X1–X3 CERTIFIED, X4 REFUSED (statement) · ' + NMOD + ' models, ' + NSW + ' sweeps re-counted · amended bracket human '
  + [H.bAmended.inside, H.bAmended.below, H.bAmended.above, H.bAmended['NEEDS DATA']].join('/') + ', mouse ' + [Mo.bAmended.inside, Mo.bAmended.below, Mo.bAmended.above, Mo.bAmended['NEEDS DATA']].join('/') + ' · all seven red controls fired');
