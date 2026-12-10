#!/usr/bin/env node
/* self-rewriting.js — paper/tex/self-rewriting-numbers.tex: every number of the research note paper/tex/self-rewriting.tex
   (the re-run of session 8's self-edit of Qwen3.5-27B, "Language Models Can Rewrite Their Own Weights", arXiv 2611.21885
   v2), read from the two records:
     certs/qwen-self-rewriting-stage3.json   the three arms, the rows, the per-problem verdicts
     certs/qwen-self-rewriting-stage1.json   the edit rebuilt from bytes (E1, E3, E4); the paper's printed numbers (A1, A4)
   and from the pre-registration the record pins (its sha256 is checked) and the draw's metadata.

   The split (where each newly right or newly wrong answer lies, by whether it finished before and after) is computed from
   per_problem exactly as tools/build-report-self-rewriting.js computes it, and the script REFUSES (exit 1) if the split's
   up/down totals differ from the record's B1/C1 ways under both graders and both counts, if the two graders split the
   strict count differently, or if an answer cut both times changed its verdict. A red control plants one answer in arm B
   and must be caught.

   No number is typed here: each is read from a record field or computed from per_problem.
   usage: node tools/paper-numbers/self-rewriting.js                                                              MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '../..');
const die = (m) => { console.error('SELF-REWRITING NUMBERS REFUSED: ' + m); process.exit(1); };
const J = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const S3 = J('certs/qwen-self-rewriting-stage3.json');
const S1 = J('certs/qwen-self-rewriting-stage1.json');
const R = S3.rows;

/* ---- exact decimal formatting: rationals as BigInt pairs, rounded half up, or outward ---- */
function rat(s) {                                       // "17/490", "0.491454", "57.2", "-31/245", 263 -> [num, den]
  s = String(s).trim();
  if (s.includes('/')) { const [a, b] = s.split('/'); return [BigInt(a), BigInt(b)]; }
  if (/e/i.test(s)) die('a decimal in exponent form cannot be read exactly: ' + s);
  const neg = s.startsWith('-'); if (neg) s = s.slice(1);
  const [i, f = ''] = s.split('.');
  const n = BigInt(i + f) * (neg ? -1n : 1n), d = 10n ** BigInt(f.length);
  return [n, d];
}
function fix([n, d], places, mode = 'near') {           // a rational as a decimal string with `places` digits
  if (d < 0n) { n = -n; d = -d; }
  const neg = n < 0n; let a = neg ? -n : n;
  const s = 10n ** BigInt(places);
  let q;
  const up = mode === 'ceil' ? !neg : mode === 'floor' ? neg : null;
  if (up === null) q = (2n * a * s + d) / (2n * d);     // half away from zero
  else if (up) q = (a * s + d - 1n) / d;
  else q = (a * s) / d;
  let str = q.toString().padStart(places + 1, '0');
  if (places) str = str.slice(0, -places) + '.' + str.slice(-places);
  return (neg && q !== 0n ? '-' : '') + str;
}
const pctOf = (k, n, places = 1, mode) => fix([100n * BigInt(k), BigInt(n)], places, mode);
const pctDec = (s, places = 1, mode) => { const [n, d] = rat(s); return fix([100n * n, d], places, mode); };
const thou = (x) => String(x).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/* a p-value from its exact rational: two significant digits, as a decimal down to 0.001, else m.m x 10^{e} (math mode) */
function pfmt(s) {
  const [n, d] = rat(s);
  if (n * 1000n >= d) {                                 // p >= 0.001
    let places = 2; while (n * 10n ** BigInt(places) < d * 10n) places++;
    return fix([n, d], places);
  }
  let e = 0; while (n * 10n ** BigInt(e) < d) e++;      // 10^{-e} <= p < 10^{-e+1}
  const m = fix([n * 10n ** BigInt(e), d], 1);          // the mantissa in [1, 10)
  if (m === '10.0') return '1.0\\times10^{-' + (e - 1) + '}';
  return m + '\\times10^{-' + e + '}';
}

/* ---- the record's verdicts are the ones the note states ---- */
const WANT = { A1: 'COMPUTED', B1: 'CERTIFIED', B2: 'COMPUTED', B3: 'COMPUTED', C1: 'CERTIFIED', C2: 'REFUTED', C3: 'COMPUTED', M1: 'COMPUTED', L1: 'COMPUTED' };
for (const [k, v] of Object.entries(WANT)) if (!R[k] || R[k].verdict !== v) die(k + ' is ' + (R[k] && R[k].verdict) + ', the note says ' + v);
for (const s of ['P1', 'P2', 'P3', 'P4', 'G0', 'G2', 'SEAL']) if (!S3.integrity[s] || S3.integrity[s].passed !== true) die('integrity ' + s + ' did not pass');
if (!S3.integrity.P2.values.controls.all_caught) die('the applier controls K1/K2 were not all caught');

/* ---- the pre-registration the record pins ---- */
const PREREG = S3.rules.file;
const preTxt = fs.readFileSync(path.join(ROOT, PREREG));
/* the record pins the file as sealed; amendment S3-A3 and the run notes were appended after it (as
   tools/qwen-stage3-check.py accepts): the pinned bytes must be a line prefix of the file as it is now */
let sealedEnd = -1;
for (let i = 0; i < preTxt.length; i++) if (preTxt[i] === 0x0a && crypto.createHash('sha256').update(preTxt.subarray(0, i + 1)).digest('hex') === S3.rules.sha256) { sealedEnd = i + 1; break; }
if (sealedEnd < 0) die('the pre-registration\'s pinned bytes are not a prefix of the file');
const preStr = preTxt.toString('utf8');
const sealedStr = preTxt.subarray(0, sealedEnd).toString('utf8');
const drafted = /^Drafted (\d{4})-(\d\d)-(\d\d) (\d\d:\d\d) UTC/m.exec(preStr) || die('the pre-registration has no "Drafted" line');
const amend3 = /^## Amendment S3-A3 \((\d{4})-(\d\d)-(\d\d) (\d\d:\d\d) UTC, after the run, disclosed\)/m.exec(preStr) || die('no amendment S3-A3');
if (amend3.index < sealedStr.length) die('amendment S3-A3 is inside the sealed bytes; the note says it was appended after the run');
const amendsBefore = [...sealedStr.matchAll(/^## Amendment (S3-A\d) \(\d{4}-\d\d-\d\d \d\d:\d\d UTC, [^)]*\)/gm)].map((m) => m[1]);
if (amendsBefore.join() !== 'S3-A1,S3-A2') die('the sealed amendments are not S3-A1 and S3-A2');
if (!/before any arm ran/.test(/^## Amendment S3-A1 \(([^)]*)\)/m.exec(sealedStr)[1])) die('S3-A1 is not dated before any arm ran');
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dateWords = (y, m, d) => Number(d) + ' ' + MONTH[Number(m) - 1] + ' ' + y;

/* ---- the draw ---- */
const DRAW = J(S3.draw.meta);
if (crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, S3.draw.meta))).digest('hex') !== S3.draw.meta_sha256) die('draw.json does not hash to the record\'s pin');
const E2 = Object.entries(DRAW.excluded).filter(([k]) => k.startsWith('E2')).reduce((s, [, v]) => s + v, 0);
const E1 = DRAW.excluded['E1 empty answer'];
const classShare = fix([100n * BigInt(DRAW.pool.rows - E1 - E2), BigInt(DRAW.pool.rows)], 0);

/* ---- per arm ---- */
const P = S3.per_problem;
const ids = Object.keys(P.A).sort();
if (ids.length !== DRAW.n) die('per_problem does not hold the draw\'s ' + DRAW.n + ' problems');
for (const arm of ['B', 'C']) if (Object.keys(P[arm]).sort().join() !== ids.join()) die('arm ' + arm + ' does not hold the same problems');
const N = ids.length;
function ends(arm) {
  const o = { right: 0, refusedPy: 0, refusedJs: 0, cut: 0, fin: 0, finRight: 0, cutRight: 0 };
  for (const k of ids) {
    const v = P[arm][k];
    if (v.finish === 'length') { o.cut++; if (v.py === 'CORRECT') o.cutRight++; } else { o.fin++; if (v.py === 'CORRECT') o.finRight++; }
    if (v.py === 'CORRECT') o.right++;
    if (v.py === 'REFUSED') o.refusedPy++;
    if (v.js === 'REFUSED') o.refusedJs++;
  }
  return o;
}
const EN = { A: ends('A'), B: ends('B'), C: ends('C') };
for (const arm of ['A', 'B', 'C']) {
  const f = S3.arms[arm].facts, e = EN[arm];
  if (f.py.correct !== e.right || f.cut !== e.cut || f.py.refused !== e.refusedPy || f.js.refused !== e.refusedJs) die(arm + ': per_problem does not give the arm\'s facts');
  if (e.cutRight) die(arm + ': an answer that ran out of tokens is counted right; the note says none is');
  if (pctOf(e.finRight, e.fin, 2) !== pctDec(f.accuracy_among_finished_py, 2)) die(arm + ': accuracy among finished does not match the record');
  if (fix([BigInt(e.cut), BigInt(N)], 4) !== R.L1.lengths_and_looping[arm].cut_share) die(arm + ': the cut share does not match L1');
}
if (fix([BigInt(EN.A.right), BigInt(N)], 4) !== R.A1.accuracy_floor_py) die('A\'s right answers do not give A1');

/* ---- the split, as tools/build-report-self-rewriting.js computes it, gated against the record ---- */
const CLS = ['cut, now finishes', 'finished, now cut', 'finished both times', 'cut both times'];
function split(PP, X, Y, g, ceiling) {
  const ok = (v) => v[g] === 'CORRECT' || (ceiling && v[g] === 'REFUSED');
  const t = Object.fromEntries(CLS.map((c) => [c, { up: 0, down: 0 }]));
  for (const k of Object.keys(PP[X])) {
    const x = PP[X][k], y = PP[Y][k];
    if (!['stop', 'length'].includes(x.finish) || !['stop', 'length'].includes(y.finish)) throw new Error(k + ': an unknown finish reason');
    const fx = x.finish === 'stop', fy = y.finish === 'stop';
    const c = fx && fy ? CLS[2] : fy ? CLS[0] : fx ? CLS[1] : CLS[3];
    if (!ok(x) && ok(y)) t[c].up++;
    if (ok(x) && !ok(y)) t[c].down++;
  }
  return t;
}
const tot = (t) => CLS.reduce((s, c) => ({ up: s.up + t[c].up, down: s.down + t[c].down }), { up: 0, down: 0 });
function gateSplit(PP) {
  const out = {};
  for (const [Y, row] of [['B', 'B1'], ['C', 'C1']]) {
    out[Y] = {};
    for (const g of ['py', 'js']) for (const ce of [false, true]) {
      const t = split(PP, 'A', Y, g, ce), s = tot(t), w = R[row].ways[g + (ce ? '_ceiling' : '_floor')];
      if (s.up !== w.up || s.down !== w.down) throw new Error(row + ' ' + g + (ce ? ' generous' : ' strict') + ': the split sums to +' + s.up + ' -' + s.down + ', the record says +' + w.up + ' -' + w.down);
      if (t[CLS[3]].up || t[CLS[3]].down) throw new Error(row + ': an answer cut off both times changed its verdict');
      out[Y][g + (ce ? 'G' : 'S')] = t;
    }
    if (JSON.stringify(out[Y].pyS) !== JSON.stringify(out[Y].jsS)) throw new Error(row + ': the two graders split the strict count differently');
  }
  return out;
}
let SP;
try { SP = gateSplit(P); } catch (err) { die(err.message); }
{ /* red control: one answer of arm B planted as finished-and-right where it ran out of tokens must be caught */
  const PL = JSON.parse(JSON.stringify(P));
  const k = ids.find((i) => PL.B[i].finish === 'length' && PL.A[i].py !== 'CORRECT');
  PL.B[k].finish = 'stop'; PL.B[k].py = 'CORRECT'; PL.B[k].js = 'CORRECT';
  let caught = false; try { gateSplit(PL); } catch (err) { caught = true; }
  if (!caught) die('red control: a planted answer in arm B was not caught by the split\'s gate');
}
/* the answers each arm moves across the token limit, gated against B3 */
function moves(Y) {
  const o = { out: 0, outRight: 0, into: 0, intoWasRight: 0 };
  for (const k of ids) {
    const a = P.A[k], y = P[Y][k];
    if (a.finish === 'length' && y.finish === 'stop') { o.out++; if (y.py === 'CORRECT') o.outRight++; }
    if (a.finish === 'stop' && y.finish === 'length') { o.into++; if (a.py === 'CORRECT') o.intoWasRight++; }
  }
  return o;
}
const MB = moves('B'), MC = moves('C');
if (MB.out !== R.B3.cut_more_in_A || MB.into !== R.B3.cut_more_in_B) die('the answers the edit moves across the limit do not match B3');
if (MB.outRight !== SP.B.pyS[CLS[0]].up || MB.intoWasRight !== SP.B.pyS[CLS[1]].down) die('the moves do not give the split');

const bS = SP.B.pyS, bG = SP.B.pyG, cS = SP.C.pyS, cG = SP.C.pyG, cGjs = SP.C.jsG;
const net = (t) => tot(t).up - tot(t).down;
const fin = (t) => t[CLS[0]].up - t[CLS[0]].down + t[CLS[1]].up - t[CLS[1]].down;
const both = (t) => t[CLS[2]].up - t[CLS[2]].down;
if (net(bS) !== EN.B.right - EN.A.right || net(cS) !== EN.C.right - EN.A.right) die('the right answers per arm do not give the nets of the split');
if (both(bS) !== 0) die('on the strict count the edit no longer nets zero where both versions finish');
if (bS[CLS[1]].up !== 0 || cS[CLS[1]].down !== 0 || cS[CLS[1]].up !== 0) die('the strict split has a cell the note says is empty');
const ratio = rat(R.C3.recovered_share);
if (fix([BigInt(net(cS)), BigInt(net(bS))], 3) !== R.C3.recovered_share) die('C3 is not the ratio of the two nets');

/* ---- Stage 1: the edit from bytes; the paper's printed numbers ---- */
const row1 = (id) => S1.rows.find((r) => r.id === id) || die('Stage 1 has no row ' + id);
const E1r = row1('E1'), E3r = row1('E3'), E4r = row1('E4'), A1p = row1('A1'), A4 = row1('A4');
if (E4r.verdict !== 'CERTIFIED' || E4r.values.entries_where_readings_differ !== 0) die('Stage 1 E4 is not the edit the note describes');
const h = E4r.values.edited_sha256_all_tensors; if (new Set(Object.values(h)).size !== 1) die('the readings of E4 do not write identical bytes');
if (!S1.deciders.agree_on_every_row) die('the two Stage 1 deciders do not agree on every row');
if (h.a !== S3.integrity.P2.values.edit.edited_sha256_all_tensors || !S3.integrity.P2.values.edit.equals_stage1_spec) die('the edit on the pod is not Stage 1\'s');
const P2v = S3.integrity.P2.values;
if (!(P2v.edit.tensors === E1r.values.linear_attention_layers && P2v.second_reader.differ_exactly_the_48)) die('the second reader did not find exactly the edited tensors');
const A4P = (lab) => A4.values.pairs.find((p) => p.label.startsWith(lab)) || die('A4 has no pair ' + lab);
const PB = A4P('base model'), P8 = A4P('session 8');
const s8 = A1p.values.pairs.find((p) => p.label.startsWith('session 8')) || die('A1 has no session 8');
const s8c = A1p.values.base_counts_ties_allowed[0].edited.find((e) => e.label.startsWith('session 8'));
if (s8c.printed !== P8.correct) die('A1 and A4 print different accuracies for session 8');
const A2p = row1('A2').values.intervals.find((i) => i.label === 'session 8');

/* ---- the run ---- */
const vllm = /vllm (\S+)/.exec(S3.build) || die('no vLLM version in the build string');
const gpu = /\n(NVIDIA [^,]+),/.exec(S3.build) || die('no GPU in the build string');
const started = /^(\d{4})-(\d\d)-(\d\d)/.exec(S3.arms.A.meta.started);
for (const arm of ['B', 'C']) if (S3.arms[arm].meta.started.slice(0, 10) !== S3.arms.A.meta.started.slice(0, 10)) die('the arms did not run on one day');
const sA = S3.arms.A.meta.sampling, sB = S3.arms.B.meta.sampling, sC = S3.arms.C.meta.sampling;
if (JSON.stringify(sA) !== JSON.stringify(sB)) die('A and B do not share their settings');
const changed = Object.keys(sA).filter((k) => sA[k] !== sC[k]);
if (changed.sort().join() !== ['max_tokens', 'presence_penalty', 'temperature'].join()) die('arm C changes ' + changed.join(', ') + ', the note says three settings');
const ways = (row, g) => R[row].ways[g];
const pts = (w) => fix([100n * rat(w.delta_exact)[0], rat(w.delta_exact)[1]], 1);
const ptsAbs = (w) => pts(w).replace(/^-/, '');
const ci = (w, i) => fix([100n * rat(w.ci95[i])[0], rat(w.ci95[i])[1]], 2);
const L1 = R.L1.lengths_and_looping, M1 = R.M1.math_verify;

/* ---- the macros ---- */
const macros = [];
const define = (name, value) => {
  if (!/^[A-Za-z]+$/.test(name)) die('a macro name must be letters only: ' + name);
  if (macros.some((m) => m.startsWith('\\newcommand{\\' + name + '}'))) die('macro defined twice: ' + name);
  if (value === undefined || value === null || String(value) === 'NaN') die('no value for ' + name);
  value = String(value).replace(/^-(?=\d)/, '$-$');            // a negative count prints a minus sign
  macros.push('\\newcommand{\\' + name + '}{' + value + '}');
};
// the draw and the run
define('NProb', N);
define('NAns', thou(3 * N));
define('PoolRows', thou(DRAW.pool.rows));
define('PoolClassShare', classShare);
define('Eligible', thou(DRAW.eligible));
define('PreregDate', dateWords(drafted[1], drafted[2], drafted[3]));
define('PreregTime', drafted[4]);
define('AmendThreeDate', dateWords(amend3[1], amend3[2], amend3[3]));
define('AmendThreeTime', amend3[4]);
define('AmendCount', amendsBefore.length);
define('RunDate', dateWords(started[1], started[2], started[3]));
define('Gpu', gpu[1]);
define('VllmVersion', vllm[1]);
define('ModelCommit', S1.model.commit.slice(0, 8));
define('PodId', S3.pod);
define('SealFiles', S3.integrity.SEAL.values ? S3.integrity.SEAL.values.files : S3.integrity.SEAL.files);
define('ShardsHashed', S3.integrity.P1.values.shards.filter((s) => s.equals_pin).length);
// read from the sealed pre-registration's text
const preNum = (re, what) => { const m = re.exec(sealedStr); if (!m) die('the pre-registration does not state ' + what); return m[1]; };
define('Alpha', preNum(/\*\*α = ([\d.]+), one-sided,\*\*/, 'alpha'));
define('CardMaxTokens', preNum(/The card suggests ([\d,]+) tokens/, 'the card\'s longest budget'));
define('MVVersion', preNum(/math-verify (\d+\.\d+\.\d+)/, 'the Math-Verify version'));
define('ChanceOverlap', Number(DRAW.expected_chance_overlap_with_the_papers_490).toFixed(0));
define('PairedSE', fix([100n * rat(R.B1.ways.py_floor.se[1])[0], rat(R.B1.ways.py_floor.se[1])[1]], 1));
// settings
define('TempA', sA.temperature.toFixed(1)); define('TopP', sA.top_p); define('TopK', sA.top_k);
define('PresA', sA.presence_penalty.toFixed(0)); define('MaxA', thou(sA.max_tokens));
define('TempC', sC.temperature.toFixed(1)); define('PresC', sC.presence_penalty.toFixed(1)); define('MaxC', thou(sC.max_tokens));
define('ChangedCount', changed.length);
const WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const word = (n) => WORD[n] || die('no word for ' + n);
define('ChangedCountWord', word(changed.length));
// the edit (Stage 1 and the pod)
define('LinLayers', E1r.values.linear_attention_layers);
define('EditEntries', thou(E4r.values.entries));
define('EditConst', fix(rat(E4r.values.constant), 1));
define('EditExactHalf', thou(E3r.values.realised_y_minus_x.a.entries_equal_to_the_constant));
define('EditRounded', E3r.values.entries_where_x_plus_constant_is_not_representable_in_the_stored_dtype);
define('EditReadings', E4r.values.readings.length);
define('ShardTensors', P2v.second_reader.tensors_in_shard);
define('StageOneDate', dateWords(...S1.generated_utc.slice(0, 10).split('-')));
// per arm
for (const [arm, L] of [['A', 'A'], ['B', 'B'], ['C', 'C']]) {
  const f = S3.arms[arm].facts, e = EN[arm];
  define('Right' + L, e.right);
  define('Acc' + L, pctOf(e.right, N));
  define('AccCeil' + L, pctDec(f.py.accuracy_ceiling));
  define('Ref' + L, e.refusedPy);
  define('Cut' + L, pctOf(e.cut, N));
  define('CutN' + L, e.cut);
  define('Fin' + L, e.fin);
  define('FinAcc' + L, pctOf(e.finRight, e.fin));
  define('Loop' + L, L1[arm].looping);
  define('Open' + L, thou(L1[arm].thinking_never_closed));
  define('MeanTok' + L, thou(Math.round(Number(L1[arm].mean_tokens))));
  define('MeanFinTok' + L, thou(Math.round(Number(L1[arm].mean_finished_tokens))));
  define('MV' + L, pctDec(M1[arm].accuracy));
  define('MVAgree' + L, M1[arm].agrees_with_py_on);
  define('GraderDisagree' + L, S3.arms[arm].facts.graders_disagree.length);
}
define('GraderDisagreeCWord', word(S3.arms.C.facts.graders_disagree.length));
define('AccCeilCJs', pctDec(S3.arms.C.facts.js.accuracy_ceiling));
define('RefCJs', EN.C.refusedJs);
define('AccALo', pctDec(R.A1.cp95[0], 1, 'floor')); define('AccAHi', pctDec(R.A1.cp95[1], 1, 'ceil'));
define('CutALo', pctDec(R.A1.cut_cp95[0], 1, 'floor')); define('CutAHi', pctDec(R.A1.cut_cp95[1], 1, 'ceil'));
// B1, B2, B3
const bw = ways('B1', 'py_floor'), bc = ways('B1', 'py_ceiling');
define('BUp', bw.up); define('BDown', bw.down); define('BNet', bw.up - bw.down);
define('BUpG', bc.up); define('BDownG', bc.down); define('BNetG', bc.up - bc.down);
define('BP', pfmt(bw.p_greater)); define('BPG', pfmt(bc.p_greater));
define('BPNum', rat(bw.p_greater)[0].toString()); define('BPDen', rat(bw.p_greater)[1].toString());
define('BDelta', pts(bw)); define('BDeltaG', pts(bc));
define('BDeltaExact', bw.delta_exact);
define('BCILo', fix(rat(R.B2.ci95_points[0]), 2)); define('BCIHi', fix(rat(R.B2.ci95_points[1]), 2));
define('BCILoG', ci(bc, 0)); define('BCIHiG', ci(bc, 1));
if (ci(bw, 0) !== fix(rat(R.B2.ci95_points[0]), 2) || ci(bw, 1) !== fix(rat(R.B2.ci95_points[1]), 2)) die('B2 does not match B1\'s interval');
define('CutOnlyA', R.B3.cut_more_in_A); define('CutOnlyB', R.B3.cut_more_in_B);
define('CutP', pfmt(R.B3.p_B_cuts_fewer));
// C1, C2, C3
const cw = ways('C1', 'py_floor'), cc = ways('C1', 'py_ceiling'), ccj = ways('C1', 'js_ceiling');
define('CUp', cw.up); define('CDown', cw.down); define('CNet', cw.up - cw.down);
define('CUpG', cc.up); define('CDownG', cc.down); define('CNetG', cc.up - cc.down);
define('CUpGJs', ccj.up); define('CNetGJs', ccj.up - ccj.down);
define('CP', pfmt(cw.p_greater)); define('CPG', pfmt(cc.p_greater));
define('CDelta', pts(cw)); define('CCILo', ci(cw, 0)); define('CCIHi', ci(cw, 1));
const c2 = ways('C2', 'py_floor'), c2g = ways('C2', 'py_ceiling');
if (!(c2.down > c2.up)) die('C2 no longer has the card arm ahead');
define('CTwoBOnly', c2.up); define('CTwoCOnly', c2.down);
define('CTwoDelta', ptsAbs(c2)); define('CTwoP', pfmt(c2.p_less)); define('CTwoPG', pfmt(c2g.p_less));
define('CTwoCILo', ci(c2, 1).replace(/^-/, '')); define('CTwoCIHi', ci(c2, 0).replace(/^-/, ''));
define('Ratio', fix(ratio, 1));
// the split, strict (S) and generous (G), Python grader (the strict split is the same under both graders)
for (const [Y, S, G] of [['B', bS, bG], ['C', cS, cG]]) {
  define('S' + Y + 'CutFinUp', S[CLS[0]].up); define('S' + Y + 'FinCutDown', S[CLS[1]].down);
  define('S' + Y + 'BothUp', S[CLS[2]].up); define('S' + Y + 'BothDown', S[CLS[2]].down);
  define('S' + Y + 'Net', net(S)); define('S' + Y + 'FromFin', fin(S)); define('S' + Y + 'Both', both(S));
  define('G' + Y + 'CutFinUp', G[CLS[0]].up); define('G' + Y + 'CutFinDown', G[CLS[0]].down);
  define('G' + Y + 'FinCutUp', G[CLS[1]].up); define('G' + Y + 'FinCutDown', G[CLS[1]].down);
  define('G' + Y + 'BothUp', G[CLS[2]].up); define('G' + Y + 'BothDown', G[CLS[2]].down);
  define('G' + Y + 'Net', net(G)); define('G' + Y + 'FromFin', fin(G)); define('G' + Y + 'Both', both(G));
}
/* every cell of the strict split table, with its row net (the table types no number) */
for (const [Y, S] of [['B', bS], ['C', cS]]) {
  CLS.forEach((c, i) => {
    const k = ['CutFin', 'FinCut', 'Both', 'CutCut'][i];
    define('T' + Y + k + 'Up', S[c].up); define('T' + Y + k + 'Down', S[c].down); define('T' + Y + k + 'Net', S[c].up - S[c].down);
  });
}
define('GCNetJs', net(cGjs)); define('GCFromFinJs', fin(cGjs));
if (net(bG) !== bc.up - bc.down || net(cG) !== cc.up - cc.down) die('the generous split does not give the generous nets');
define('MoveOutB', MB.out); define('MoveOutRightB', MB.outRight); define('MoveIntoB', MB.into); define('MoveIntoWasRightB', MB.intoWasRight);
define('MoveOutC', MC.out); define('MoveOutRightC', MC.outRight); define('MoveIntoC', MC.into);
// the paper's printed numbers (Stage 1, A1, A2 and A4)
define('PaperBaseAcc', PB.correct); define('PaperEditAcc', P8.correct);
define('PaperBaseCut', PB.out_of_tokens); define('PaperEditCut', P8.out_of_tokens);
define('PaperDelta', s8.printed_change);
define('PaperCILo', A2p.lo); define('PaperCIHi', A2p.hi);
define('PaperOnlyEdit', s8.only_edit); define('PaperOnlyBase', s8.only_base);
define('PaperAnswers', thou(A1p.values.answers));
define('PaperPerProblem', A1p.values.answers / N);
define('PaperPerProblemWord', word(A1p.values.answers / N));
define('PaperFinBase', fix([100n * rat(PB.from_printed_values)[0], rat(PB.from_printed_values)[1]], 1));
define('PaperFinBaseLo', fix([100n * rat(PB.low)[0], rat(PB.low)[1]], 1, 'floor'));
define('PaperFinBaseHi', fix([100n * rat(PB.high)[0], rat(PB.high)[1]], 1, 'ceil'));
define('PaperFinEdit', fix([100n * rat(P8.from_printed_values)[0], rat(P8.from_printed_values)[1]], 1));
define('PaperFinEditLo', fix([100n * rat(P8.low)[0], rat(P8.low)[1]], 1, 'floor'));
define('PaperFinEditHi', fix([100n * rat(P8.high)[0], rat(P8.high)[1]], 1, 'ceil'));
for (const p of [PB, P8]) {                            // the printed decimal reading of A4 gives the same tenth
  const d = String(p.from_printed_values_dec[0]); const m = /^(\d)\.(\d+)e-1$/.exec(d) || die('A4: an unexpected decimal ' + d);
  if (fix([100n * rat(p.from_printed_values)[0], rat(p.from_printed_values)[1]], 1) !== fix([100n * BigInt(m[1] + m[2]), 10n ** BigInt(m[2].length + 1)], 1)) die('A4: the finished accuracy reads two ways');
}
/* my arithmetic on the printed values (not the paper's): the points by which session 8 finishes more answers, and the
   gain those answers would give at the base model's accuracy among finished answers */
const gap = [rat(PB.out_of_tokens)[0] * rat(P8.out_of_tokens)[1] - rat(P8.out_of_tokens)[0] * rat(PB.out_of_tokens)[1], rat(PB.out_of_tokens)[1] * rat(P8.out_of_tokens)[1]];
define('PaperFinGap', fix(gap, 1));
const fb = rat(PB.from_printed_values);
define('PaperImplied', fix([gap[0] * fb[0], gap[1] * fb[1]], 1));

const out = path.join(ROOT, 'paper', 'tex', 'self-rewriting-numbers.tex');
fs.writeFileSync(out, '% Generated by tools/paper-numbers/self-rewriting.js from certs/qwen-self-rewriting-stage3.json and\n'
  + '% certs/qwen-self-rewriting-stage1.json (with the pre-registration and draw.json they pin). Do not edit by hand.\n'
  + macros.join('\n') + '\n');
console.log('wrote paper/tex/self-rewriting-numbers.tex · ' + macros.length + ' macros · split B strict: +' + bS[CLS[0]].up + ' −' + bS[CLS[1]].down
  + ' · both finished +' + bS[CLS[2]].up + ' −' + bS[CLS[2]].down + ' · C net ' + net(cS) + ' (' + fix(ratio, 1) + '×)');
