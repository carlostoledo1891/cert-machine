#!/usr/bin/env node
// g10.mjs -- implementation 2 of item G10 of corpus/neuron-allen/PREREG-3.md (sealed 398881ce).
//
// Written by a Claude agent (model opus), 2026-12-11 UTC, from PREREG-3.md (G2, G7, G8, G10), PREREG.md with its
// Amendment 1, SWEEPS-SCHEMA.md and the readings header (R1-R14) of decider_a.py; not from any other G10 code.
// MIT licence. Node.js built-ins only (fs, path, crypto, child_process). Every decision is made with BigInt.
//
// Usage:  node g10.mjs [--out out.json]          the run on all pinned models (writes out.json, exit 0 iff
//                                                every input hash matches and every red control fired)
//
// G10, as written: for each model whose bracket is formed under Amendment 1's reading (null read as 0, all
// amplitudes): (i) whether theta*G equals L or U exactly; (ii) whether any of the cell's long-square amplitudes A
// lies in [theta*G, R_{N_A}], R_N = theta*G / (1 - q^N), q = 1 - dt*G/C, N_A = ceil(duration_A / dt).
//
// (ii) for one amplitude a (in A): a >= T (T = theta*G) and a*(1 - q^N) <= T. If a < T: no. If a = T: yes
// (q^N > 0 so a*(1-q^N) < a = T; needs N >= 1). If a > T: a*(1-q^N) <= T  <=>  q^N >= r, r = (a - T)/a in (0, 1).
// q^N >= r is decided by outward-rounded dyadic bounds lo <= q^N <= hi (lo >= r: yes; hi < r: no), the precision
// doubled until decided, then by the exact integer comparison u^N * t >= s * v^N (q = u/v, r = s/t), inside a
// size budget; a case past the budget is listed as undecided.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '../../../..');
const DATA = path.join(REPO, 'notes/neuron-allen-2026-12-10/data');
const PINS = path.join(REPO, 'corpus/neuron-allen/DATA-PINS.json');
const dateU = () => execSync('date -u +%Y-%m-%dT%H:%M:%SZ').toString().trim();
const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');

// ------------------------------------------------------------------------------------------------ exact JSON
// A JSON reader that keeps every number as the text the file holds (never a binary64), as {num: "text"}.
function parseExact(text) {
  let i = 0;
  const ws = () => { while (i < text.length && ' \t\r\n'.includes(text[i])) i++; };
  const val = () => {
    ws();
    const c = text[i];
    if (c === '{') {
      i++; const o = {}; ws();
      if (text[i] === '}') { i++; return o; }
      for (;;) {
        ws(); const k = str(); ws();
        if (text[i++] !== ':') throw new Error('json: ":" expected at ' + i);
        o[k] = val(); ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === '}') { i++; return o; }
        throw new Error('json: "," or "}" expected at ' + i);
      }
    }
    if (c === '[') {
      i++; const a = []; ws();
      if (text[i] === ']') { i++; return a; }
      for (;;) {
        a.push(val()); ws();
        if (text[i] === ',') { i++; continue; }
        if (text[i] === ']') { i++; return a; }
        throw new Error('json: "," or "]" expected at ' + i);
      }
    }
    if (c === '"') return str();
    if (text.startsWith('true', i)) { i += 4; return true; }
    if (text.startsWith('false', i)) { i += 5; return false; }
    if (text.startsWith('null', i)) { i += 4; return null; }
    const m = /^-?(0|[1-9][0-9]*)(\.[0-9]+)?([eE][+-]?[0-9]+)?/.exec(text.slice(i, i + 64));
    if (!m) throw new Error('json: value expected at ' + i);
    i += m[0].length;
    return { num: m[0] };
  };
  const str = () => {
    if (text[i] !== '"') throw new Error('json: string expected at ' + i);
    let j = i + 1;
    while (text[j] !== '"') { if (text[j] === '\\') j++; j++; }
    const s = JSON.parse(text.slice(i, j + 1));
    i = j + 1;
    return s;
  };
  const v = val(); ws();
  if (i !== text.length) throw new Error('json: trailing text at ' + i);
  return v;
}

// ------------------------------------------------------------------------------------------------ rationals
const abs = (x) => (x < 0n ? -x : x);
const REDUCE_LIMIT = 1n << 4096n;
function gcd(a, b) { a = abs(a); b = abs(b); while (b) { [a, b] = [b, a % b]; } return a; }
function Q(n, d = 1n) {
  if (d === 0n) throw new Error('rational: zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  // Reduce only numbers of modest size: a gcd of two multi-million-bit numbers (the exact q^N of the controls) costs
  // far more than it saves. Nothing below relies on reduced form: equality is decided by cross-multiplication.
  if (abs(n) > REDUCE_LIMIT || d > REDUCE_LIMIT) return { n, d };
  const g = gcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const div = (a, b) => Q(a.n * b.d, a.d * b.n);
const cmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const eq = (a, b) => a.n * b.d === b.n * a.d;
const ONE = Q(1n), ZERO = Q(0n);
const PICO = Q(1n, 10n ** 12n);
const ceilQ = (a) => { const f = a.n / a.d; const fl = (a.n < 0n && f * a.d !== a.n) ? f - 1n : f; return fl * a.d === a.n ? fl : fl + 1n; };
const qstr = (a) => (a.d === 1n ? a.n.toString() : a.n + '/' + a.d);

// The exact rational of a decimal string: [-]digits[.digits][e[+-]digits].
function decimal(s) {
  if (s && typeof s === 'object' && 'num' in s) s = s.num;
  if (typeof s !== 'string') throw new Error('decimal: not a string: ' + JSON.stringify(s));
  const m = /^([+-]?)([0-9]*)(?:\.([0-9]*))?(?:[eE]([+-]?[0-9]+))?$/.exec(s.trim());
  if (!m || (m[2] === '' && (m[3] === undefined || m[3] === ''))) throw new Error('decimal: bad string ' + s);
  const frac = m[3] || '';
  let n = BigInt((m[2] || '0') + frac);
  if (m[1] === '-') n = -n;
  let e = (m[4] ? parseInt(m[4], 10) : 0) - frac.length;
  return e >= 0 ? Q(n * 10n ** BigInt(e)) : Q(n, 10n ** BigInt(-e));
}

// ------------------------------------------------------------------------------- outward-rounded dyadic bounds
// A positive dyadic m * 2^e, m a BigInt of at most p bits. dir 'down' rounds toward 0, 'up' away from 0.
const bitlen = (x) => x.toString(2).length; // x > 0, small (p-bit) numbers only
function roundTo(m, e, p, dir) {
  const L = bitlen(m);
  if (L <= p) return { m, e };
  const sh = BigInt(L - p);
  let r = m >> sh;
  if (dir === 'up' && (r << sh) !== m) r += 1n;
  return { m: r, e: e + (L - p) };
}
// A p-bit dyadic bound of the positive rational x, below (down) or above (up).
function bound(x, p, dir) {
  const e = bitlen(x.n) - bitlen(x.d) - p - 1; // so that the quotient has about p+1 bits
  let num = x.n, den = x.d;
  if (e < 0) num = num << BigInt(-e); else den = den << BigInt(e);
  let m = num / den;
  if (dir === 'up' && m * den !== num) m += 1n;
  return roundTo(m, e, p, dir);
}
function bmul(a, b, p, dir) { return roundTo(a.m * b.m, a.e + b.e, p, dir); }
// Bounds of q^N (0 < q). `wrong` plants the red control C3: the lower bound rounded up and the upper one down.
function powBounds(q, N, p, wrong = false) {
  const dLo = wrong ? 'up' : 'down', dHi = wrong ? 'down' : 'up';
  const one = { m: 1n, e: 0 };
  let lo = one, hi = one, bLo = bound(q, p, dLo), bHi = bound(q, p, dHi), k = N;
  while (k > 0) {
    if (k & 1) { lo = bmul(lo, bLo, p, dLo); hi = bmul(hi, bHi, p, dHi); }
    k >>= 1;
    if (k > 0) { bLo = bmul(bLo, bLo, p, dLo); bHi = bmul(bHi, bHi, p, dHi); }
  }
  return { lo, hi };
}
// Sign of (m * 2^e) - s/t, s, t > 0.
function cmpDyadic(b, x) {
  let left = b.m * x.d, right = x.n;
  if (b.e >= 0) left = left << BigInt(b.e); else right = right << BigInt(-b.e);
  return left < right ? -1 : left > right ? 1 : 0;
}

// ------------------------------------------------------------------------------------------------ the decision
const EXACT_BIT_BUDGET = 64_000_000; // N * (bits of u + bits of v) above this: undecided (never guessed)
const P_START = 64, P_MAX = 1 << 16;
// Decide q^N >= r exactly (0 < q < 1, 0 < r < 1). Returns {holds: true|false|null, how}.
function decidePowGe(q, N, r) {
  for (let p = P_START; p <= P_MAX; p *= 4) {
    const { lo, hi } = powBounds(q, N, p);
    if (cmpDyadic(lo, r) >= 0) return { holds: true, how: 'bounds p=' + p };
    if (cmpDyadic(hi, r) < 0) return { holds: false, how: 'bounds p=' + p };
  }
  const size = N * (bitlen(q.n) + bitlen(q.d));
  if (size > EXACT_BIT_BUDGET) return { holds: null, how: 'undecided: exact power past budget (' + size + ' bits)' };
  const NN = BigInt(N);
  const left = (q.n ** NN) * r.d, right = r.n * (q.d ** NN);
  return { holds: left >= right, how: 'exact' };
}
// Does a (in A) lie in [T, R_N]?  N >= 1, 0 < q < 1, T > 0.
function inWindowGap(a, T, q, N) {
  const c = cmp(a, T);
  if (c < 0) return { holds: false, how: 'a < theta*G' };
  if (c === 0) return { holds: true, how: 'a = theta*G' };
  const r = div(sub(a, T), a);
  return decidePowGe(q, N, r);
}

// ------------------------------------------------------------------------------------------------ the model
function readModel(cfg) {
  const get = (k) => decimal(cfg[k]);
  const co = cfg.coeffs;
  const th = mul(decimal(co.th_inf), get('th_inf'));     // theta = coeffs.th_inf * th_inf   (V)
  const G = div(decimal(co.G), get('R_input'));          // G = coeffs.G / R_input           (S)
  const C = mul(decimal(co.C), get('C'));                // C = coeffs.C * C                 (F)
  const dt = get('dt');                                  // (s)
  const El = get('El'), V0 = get('init_voltage');
  const asc = (cfg.init_AScurrents || []).map(decimal);
  const flags = [];
  if (!eq(El, ZERO)) flags.push('El != 0');
  if (!eq(V0, ZERO)) flags.push('init_voltage != 0');
  if (asc.some((x) => !eq(x, ZERO))) flags.push('init_AScurrents != 0');
  const meth = ['voltage_dynamics_method', 'threshold_dynamics_method', 'voltage_reset_method', 'AScurrent_dynamics_method'].map((k) => cfg[k] && cfg[k].name).join('/');
  if (meth !== 'linear_forward_euler/inf/zero/none') flags.push('methods ' + meth);
  const a = div(mul(dt, G), C);
  const hyp = cmp(C, ZERO) > 0 && cmp(G, ZERO) > 0 && cmp(dt, ZERO) > 0 && cmp(th, ZERO) > 0 && cmp(a, ZERO) > 0 && cmp(a, ONE) < 0;
  return { th, G, C, dt, q: sub(ONE, a), T: mul(th, G), hyp, flags };
}

// Amendment 1's bracket: L = largest amplitude with no spike (num_spikes null or 0), U = smallest with a spike
// (num_spikes >= 1), over all the cell's Long Square sweeps; formed iff both exist and L < U.
function formBracket(sweeps) {
  let L = null, U = null, Ls = null, Us = null, skipped = [];
  for (const s of sweeps) {
    if (s.amp === null) { skipped.push(s.sweep_number); continue; }
    const ns = s.num_spikes;
    if (ns === null || ns === 0) { if (L === null || cmp(s.amp, L) > 0) { L = s.amp; Ls = s.ampText; } }
    else if (ns >= 1) { if (U === null || cmp(s.amp, U) < 0) { U = s.amp; Us = s.ampText; } }
    else skipped.push(s.sweep_number);
  }
  if (L === null || U === null) return { formed: false, why: L === null ? 'no sweep without a spike' : 'no sweep with a spike', skipped };
  if (cmp(L, U) >= 0) return { formed: false, why: 'largest no-spike amplitude >= smallest spiking amplitude', L: Ls, U: Us, skipped };
  return { formed: true, L, U, Ltext: Ls, Utext: Us, skipped };
}

// G10 for one model. `plant` (controls only): {T} overrides theta*G; {extraSweeps} adds sweeps.
function g10Model(m, sweeps, plant = {}) {
  const T = plant.T || m.T;
  const all = plant.extraSweeps ? sweeps.concat(plant.extraSweeps) : sweeps;
  const br = formBracket(sweeps); // planted sweeps (controls) enter the (ii) scan only, never the bracket
  const res = { bracket: br.formed ? { L: br.Ltext, U: br.Utext } : null, why: br.why || null };
  if (!br.formed) return res;
  const Lq = mul(br.L, PICO), Uq = mul(br.U, PICO);
  res.endpoint = eq(T, Lq) ? 'L' : eq(T, Uq) ? 'U' : null;                       // (i)
  res.oldVerdict = cmp(Lq, T) < 0 && cmp(T, Uq) <= 0 ? 'inside' : cmp(T, Lq) <= 0 ? 'below' : 'above';
  res.hits = []; res.undecided = []; res.notDecidable = []; res.examined = 0; res.how = {};
  for (const s of all) {                                                          // (ii)
    if (s.amp === null || s.dur === null) { res.notDecidable.push({ sweep: s.sweep_number, why: 'amplitude or duration null' }); continue; }
    const N = ceilQ(div(s.dur, m.dt));
    if (N < 1n) { res.notDecidable.push({ sweep: s.sweep_number, why: 'N < 1' }); continue; }
    res.examined++;
    const aA = mul(s.amp, PICO);
    const d = inWindowGap(aA, T, m.q, Number(N));
    // descriptive only, binary64, labelled (rule I2: decides nothing): log10 of q^N and of r = (a - T)/a
    const lqN = Number(N) * Math.log10(1 - Number(sub(ONE, m.q).n) / Number(sub(ONE, m.q).d));
    if (res.maxLog10qN === undefined || lqN > res.maxLog10qN) res.maxLog10qN = lqN;
    if (cmp(aA, T) > 0) { const rr = div(sub(aA, T), aA); const lr = Math.log10(Number(rr.n) / Number(rr.d));
      if (res.minLog10r === undefined || lr < res.minLog10r) res.minLog10r = lr;
      const mg = lr - lqN; // > 0: q^N < r, the amplitude lies above R_N
      if (res.minMargin === undefined || mg < res.minMargin.log10_r_minus_log10_qN) res.minMargin = { log10_r_minus_log10_qN: mg, sweep: s.sweep_number, amplitude_pA: s.ampText }; }
    const hk = d.how;
    res.how[hk] = (res.how[hk] || 0) + 1;
    const row = { sweep: s.sweep_number, amplitude_pA: s.ampText, N: Number(N), num_spikes: s.num_spikes, how: d.how };
    if (d.holds === true) res.hits.push(row);
    else if (d.holds === null) res.undecided.push(row);
  }
  return res;
}

// ------------------------------------------------------------------------------------------------ red controls
function controls(models) {
  const out = [];
  const withBr = models.filter((x) => x.res.bracket);
  const pick = ['human', 'mouse'].map((sp) => withBr.find((x) => x.species === sp)).filter(Boolean);
  // C1: theta*G planted equal to L (and to U) must show in (i).
  for (const x of pick) {
    for (const end of ['L', 'U']) {
      const br = formBracket(x.sweeps);
      const T = mul(end === 'L' ? br.L : br.U, PICO);
      const r = g10Model(x.m, x.sweeps, { T });
      out.push({ id: 'C1-planted-thetaG-eq-' + end, model: x.model_id, species: x.species,
        planted_thetaG_A: qstr(T), shown_in_i: r.endpoint, fired: r.endpoint === end });
    }
  }
  // C2: an amplitude planted exactly at R_N must show in (ii); controls beside it: just above R_N must not,
  // exactly theta*G must, just below theta*G must not.
  for (const x of pick) {
    const s0 = x.sweeps.find((s) => s.dur !== null);
    const N = Number(ceilQ(div(s0.dur, x.m.dt)));
    const qN = Q(x.m.q.n ** BigInt(N), x.m.q.d ** BigInt(N));
    const RN = div(x.m.T, sub(ONE, qN));
    const eps = Q(1n, 10n ** 40n);
    const cases = [
      ['C2-amplitude-at-R_N', RN, true],
      ['C2g-amplitude-above-R_N-by-1e-40-relative', mul(RN, add(ONE, eps)), false],
      ['C2g-amplitude-at-thetaG', x.m.T, true],
      ['C2g-amplitude-below-thetaG-by-1e-40-relative', mul(x.m.T, sub(ONE, eps)), false],
    ];
    for (const [id, aA, want] of cases) {
      const sw = 1000000 + out.length;
      const extra = { sweep_number: sw, amp: div(aA, PICO), ampText: 'planted', dur: s0.dur, num_spikes: 0 };
      const r = g10Model(x.m, x.sweeps, { extraSweeps: [extra] });
      const hit = r.hits.find((h) => h.sweep === sw);
      // the planted no-spike sweep may move L; the bracket must still form for the control to read
      out.push({ id, model: x.model_id, species: x.species, N, shown_in_ii: !!hit, how: hit ? hit.how : (r.undecided.find((h) => h.sweep === sw) || {}).how || 'not listed',
        fired: !!r.bracket && (!!hit === want) && !r.undecided.find((h) => h.sweep === sw) });
    }
  }
  // C3: the exact check on small N catches a bound routine with the wrong rounding direction; the right
  // routine passes the same check (the check also runs as the routine's own calibration).
  const qs = models.filter((x) => x.m.hyp).slice(0, 50).map((x) => x.m.q);
  const smallN = [1, 2, 3, 4, 5, 7, 8, 13, 16, 31, 64];
  const check = (wrong) => {
    let bad = 0, total = 0;
    for (const q of qs) for (const N of smallN) for (const p of [8, 24, 64]) {
      const { lo, hi } = powBounds(q, N, p, wrong);
      const ex = Q(q.n ** BigInt(N), q.d ** BigInt(N));
      total++;
      if (cmpDyadic(lo, ex) > 0 || cmpDyadic(hi, ex) < 0) bad++;
    }
    return { bad, total };
  };
  const right = check(false), wrong = check(true);
  out.push({ id: 'C3-calibration-right-direction', cases: right.total, violations: right.bad, fired: null, passes: right.bad === 0 });
  out.push({ id: 'C3-wrong-rounding-direction', cases: wrong.total, violations: wrong.bad, fired: wrong.bad > 0 });
  return out;
}

// ------------------------------------------------------------------------------------------------ main
function main() {
  const started = dateU();
  const outPath = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : path.join(HERE, 'out.json');
  const pinsBuf = fs.readFileSync(PINS);
  const pins = JSON.parse(pinsBuf.toString());
  const mismatches = [], models = [], inputs = [];
  for (const pm of pins.models) {
    const cfgFile = path.join(DATA, 'configs', 'neuron_config-' + pm.model_id + '.json');
    const swFile = path.join(DATA, pm.decodedSweeps.file);
    const cb = fs.readFileSync(cfgFile), sb = fs.readFileSync(swFile);
    const ch = sha256(cb), sh = sha256(sb);
    if (ch !== pm.config.sha256) mismatches.push({ file: path.relative(REPO, cfgFile), got: ch, pinned: pm.config.sha256 });
    if (sh !== pm.decodedSweeps.sha256) mismatches.push({ file: path.relative(REPO, swFile), got: sh, pinned: pm.decodedSweeps.sha256 });
    inputs.push({ model_id: pm.model_id, config: ch, sweeps: sh });
    const cfg = parseExact(cb.toString('utf8'));
    const swj = parseExact(sb.toString('utf8'));
    if (swj.species !== pm.species) mismatches.push({ file: pm.decodedSweeps.file, why: 'species ' + swj.species + ' != pinned ' + pm.species });
    const sweeps = swj.sweeps.filter((s) => s.stimulus_name === 'Long Square').map((s) => ({
      sweep_number: Number(s.sweep_number.num),
      amp: s.stimulus_amplitude_pA === null ? null : decimal(s.stimulus_amplitude_pA),
      ampText: s.stimulus_amplitude_pA,
      dur: s.stimulus_duration_s === null ? null : decimal(s.stimulus_duration_s),
      num_spikes: s.num_spikes === null ? null : Number(s.num_spikes.num),
    }));
    models.push({ model_id: pm.model_id, specimen_id: pm.specimen_id, species: pm.species, m: readModel(cfg), sweeps });
  }
  for (const x of models) x.res = x.m.hyp ? g10Model(x.m, x.sweeps) : { outsideHyp: true, bracket: formBracket(x.sweeps).formed ? 'formed' : null };

  const counts = {};
  const lists = { endpoint_i: [], window_ii: [], undecided_ii: [], no_bracket: [], outside_hyp: [], flagged: [], not_decidable_sweeps: [] };
  for (const sp of ['human', 'mouse']) {
    const ms = models.filter((x) => x.species === sp);
    const br = ms.filter((x) => x.m.hyp && x.res.bracket);
    const c = {
      models: ms.length, in_hyp: ms.filter((x) => x.m.hyp).length, brackets_formed: br.length,
      no_bracket: ms.filter((x) => x.m.hyp && !x.res.bracket).length,
      old_verdicts_on_formed: { inside: 0, below: 0, above: 0 },
      i_thetaG_eq_L: br.filter((x) => x.res.endpoint === 'L').length,
      i_thetaG_eq_U: br.filter((x) => x.res.endpoint === 'U').length,
      ii_models_with_amplitude_in_gap: br.filter((x) => x.res.hits.length > 0).length,
      ii_sweeps_in_gap: br.reduce((t, x) => t + x.res.hits.length, 0),
      ii_sweeps_examined: br.reduce((t, x) => t + x.res.examined, 0),
      ii_sweeps_undecided: br.reduce((t, x) => t + x.res.undecided.length, 0),
      ii_models_with_undecided: br.filter((x) => x.res.undecided.length > 0).length,
      ii_decided_by: {},
      descriptive_binary64_not_a_decision: {
        max_log10_qN: Math.max(...br.map((x) => x.res.maxLog10qN ?? -Infinity)),
        min_log10_r_over_amplitudes_above_thetaG: Math.min(...br.map((x) => x.res.minLog10r ?? Infinity)),
        max_relative_gap_width_RN_over_thetaG_minus_1_approx: null,
        closest_sweep_above_thetaG: br.filter((x) => x.res.minMargin).map((x) => ({ model_id: x.model_id, ...x.res.minMargin }))
          .sort((a, b) => a.log10_r_minus_log10_qN - b.log10_r_minus_log10_qN)[0] || null,
      },
    };
    { const dd = c.descriptive_binary64_not_a_decision; dd.max_relative_gap_width_RN_over_thetaG_minus_1_approx = Math.pow(10, dd.max_log10_qN); }
    for (const x of br) {
      c.old_verdicts_on_formed[x.res.oldVerdict]++;
      for (const [k, v] of Object.entries(x.res.how)) c.ii_decided_by[k] = (c.ii_decided_by[k] || 0) + v;
    }
    counts[sp] = c;
  }
  for (const x of models) {
    const id = { model_id: x.model_id, specimen_id: x.specimen_id, species: x.species };
    if (x.m.flags.length) lists.flagged.push({ ...id, flags: x.m.flags });
    if (!x.m.hyp) { lists.outside_hyp.push(id); continue; }
    if (!x.res.bracket) { lists.no_bracket.push({ ...id, why: x.res.why }); continue; }
    const tg = { thetaG_A: qstr(x.m.T), L_pA: x.res.bracket.L, U_pA: x.res.bracket.U, old_verdict: x.res.oldVerdict };
    if (x.res.endpoint) lists.endpoint_i.push({ ...id, ...tg, endpoint: x.res.endpoint });
    if (x.res.hits.length) lists.window_ii.push({ ...id, ...tg, sweeps: x.res.hits });
    if (x.res.undecided.length) lists.undecided_ii.push({ ...id, sweeps: x.res.undecided });
    if (x.res.notDecidable.length) lists.not_decidable_sweeps.push({ ...id, sweeps: x.res.notDecidable });
  }
  const ctl = controls(models);
  const allFired = ctl.every((c) => c.fired === true || (c.fired === null && c.passes === true));
  const self = sha256(fs.readFileSync(fileURLToPath(import.meta.url)));
  const finished = dateU();
  const out = {
    what: 'G10 of corpus/neuron-allen/PREREG-3.md (sealed 398881ce), implementation 2 (Node.js, BigInt rationals). Inherits Amendment 1 status: made after its numbers were seen; decides nothing the sealed reading leaves open; changes no old verdict.',
    started_utc: started, finished_utc: finished,
    program: { file: 'g10.mjs', sha256: self, node: process.version },
    input_hashes_ok: mismatches.length === 0, hash_mismatches: mismatches,
    controls_all_fired: allFired,
    counts, lists, controls: ctl,
    inputs: {
      data_pins: { file: 'corpus/neuron-allen/DATA-PINS.json', sha256: sha256(pinsBuf) },
      prereg3: { file: 'corpus/neuron-allen/PREREG-3.md', sha256: sha256(fs.readFileSync(path.join(REPO, 'corpus/neuron-allen/PREREG-3.md'))) },
      prereg: { file: 'corpus/neuron-allen/PREREG.md', sha256: sha256(fs.readFileSync(path.join(REPO, 'corpus/neuron-allen/PREREG.md'))) },
      per_model: 'configs: notes/neuron-allen-2026-12-10/data/configs/neuron_config-<model_id>.json; sweeps: notes/neuron-allen-2026-12-10/data/<decodedSweeps.file>; each sha256 checked against DATA-PINS.json',
      files: inputs,
    },
  };
  fs.writeFileSync(outPath, JSON.stringify(out, null, 1) + '\n');
  const brief = { input_hashes_ok: out.input_hashes_ok, controls_all_fired: allFired, counts, started, finished };
  console.log(JSON.stringify(brief, null, 1));
  console.log('controls:', ctl.map((c) => c.id + '=' + (c.fired === null ? 'pass:' + c.passes : c.fired)).join(' '));
  process.exit(out.input_hashes_ok && allFired ? 0 : 1);
}

main();
