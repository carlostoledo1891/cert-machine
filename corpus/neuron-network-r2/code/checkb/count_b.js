#!/usr/bin/env node
'use strict';
// Checker B, circuits extension: the primary count and the decision rule (PREREG-CIRC "Primary
// effect and decision rule"), from B's own standings (circuit_b.js output, one JSON line per seed).
//   node count_b.js STANDINGS.jsonl [--r 3/8] [--n 100]
// R = the number of seeds CERTIFIED at r. S+ : R >= 50. S- : R <= 10. Refusals count against the
// statement being tested: a REFUSED (resources) seed is not robust for S+ and robust for S-.
// A REFUSED (control) seed, or a circuit not REFUTED at r = 1/2 (check 2), makes S+ and S- REFUSED
// (control). A wrong number of seeds or a repeated id is REFUSED (data).
// R is shown with its exact Clopper-Pearson 95% interval: bisection on the exact binomial sums over
// dyadic p = a / 2^BITS, in BigInt; each end is given as a bracket [a/2^BITS, (a+1)/2^BITS] that
// contains it, and as 6 decimals rounded outward.
// Exit: 0 both statements got CERTIFIED or REFUTED; 1 REFUSED (control or data).
const fs = require('fs');

const SPLUS = 50, SMINUS = 10, N_PRIMARY = 100;
const BITS = 48;

// ---- exact Clopper-Pearson ----
const binomCache = new Map();
function binoms(N) {
  if (binomCache.has(N)) return binomCache.get(N);
  const c = [1n];
  for (let k = 1; k <= N; k++) c.push((c[k - 1] * BigInt(N - k + 1)) / BigInt(k));
  binomCache.set(N, c);
  return c;
}
// Sum over k in [k0, k1] of C(N,k) a^k (D-a)^(N-k), an integer; P = that / D^N.
function binomSum(N, a, D, k0, k1) {
  const c = binoms(N), b = D - a;
  let s = 0n;
  const pa = [1n]; for (let k = 1; k <= N; k++) pa.push(pa[k - 1] * a);
  const pb = [1n]; for (let k = 1; k <= N; k++) pb.push(pb[k - 1] * b);
  for (let k = k0; k <= k1; k++) s += c[k] * pa[k] * pb[N - k];
  return s;
}
// alpha / 2 = 1/40. Lower end p_L (R >= 1): P(X >= R; p_L) = 1/40, increasing in p.
// Upper end p_U (R <= N-1): P(X <= R; p_U) = 1/40, decreasing in p. Returns integer brackets on the
// grid a / D with the root in (lo, hi] and hi = lo + 1.
function clopperPearson(R, N, bits) {
  bits = bits || BITS;
  if (!Number.isInteger(R) || !Number.isInteger(N) || N < 1 || R < 0 || R > N) throw new Error('bad R or N');
  const D = 1n << BigInt(bits), DN = D ** BigInt(N);
  let lower, upper;
  if (R === 0) lower = { lo: 0n, hi: 0n };
  else {
    let lo = 0n, hi = D; // 40*tail(lo) < D^N <= 40*tail(hi)
    while (hi - lo > 1n) {
      const mid = (lo + hi) >> 1n;
      if (40n * binomSum(N, mid, D, R, N) < DN) lo = mid; else hi = mid;
    }
    lower = { lo, hi };
  }
  if (R === N) upper = { lo: D, hi: D };
  else {
    let lo = 0n, hi = D; // 40*head(lo) > D^N >= 40*head(hi)
    while (hi - lo > 1n) {
      const mid = (lo + hi) >> 1n;
      if (40n * binomSum(N, mid, D, 0, R) > DN) lo = mid; else hi = mid;
    }
    upper = { lo, hi };
  }
  const dec = (num, up) => { // num / D to 6 decimals, rounded down or up, exactly
    const q = num * 1000000n, w = q / D, rem = q % D;
    const v = up && rem !== 0n ? w + 1n : w;
    const s = v.toString().padStart(7, '0');
    return s.slice(0, s.length - 6) + '.' + s.slice(s.length - 6);
  };
  return {
    R, N, bits,
    lower_bracket: [`${lower.lo}/2^${bits}`, `${lower.hi}/2^${bits}`],
    upper_bracket: [`${upper.lo}/2^${bits}`, `${upper.hi}/2^${bits}`],
    interval_outward: [dec(lower.lo, false), dec(upper.hi, true)],
    _raw: { lower, upper, D },
  };
}

// ---- the rule ----
function standingAt(rec, rs) { return (rec.standings || []).find((s) => s.r === rs) || null; }

function decide(recs, opts) {
  const rs = (opts && opts.r) || '3/8';
  const N = (opts && opts.n) || N_PRIMARY;
  const counts = { CERTIFIED: 0, REFUTED: 0, 'NO CIRCUIT': 0, 'REFUSED (resources)': 0, 'REFUSED (control)': 0, check2_not_shown: 0 };
  const problems = [];
  const ids = new Set();
  for (const rec of recs) {
    if (!rec || typeof rec.id !== 'string') { problems.push({ kind: 'data', why: 'a record without an id' }); continue; }
    if (ids.has(rec.id)) problems.push({ kind: 'data', why: `seed ${rec.id} appears twice` });
    ids.add(rec.id);
    const s = standingAt(rec, rs);
    if (!s) { counts['REFUSED (control)']++; problems.push({ kind: 'control', why: `seed ${rec.id}: no standing at ${rs}` }); continue; }
    if (s.standing === 'CERTIFIED' || s.standing === 'REFUTED' || s.standing === 'NO CIRCUIT') counts[s.standing]++;
    else if (s.standing === 'REFUSED' && s.kind === 'resources') counts['REFUSED (resources)']++;
    else { counts['REFUSED (control)']++; problems.push({ kind: 'control', why: `seed ${rec.id}: ${s.standing} (${s.kind || '?'}) at ${rs}: ${s.reason || ''}` }); }
    if (rec.check2 !== 'PASS' && rec.check2 !== 'N/A') {
      counts.check2_not_shown++;
      problems.push({ kind: 'control', why: `seed ${rec.id}: check 2 ${rec.check2}${rec.check2 === 'FAIL' ? ' (CERTIFIED at r = 1/2)' : ''}` });
    }
  }
  if (recs.length !== N) problems.push({ kind: 'data', why: `${recs.length} seeds, the rule needs ${N}` });
  const R = counts.CERTIFIED, F = counts['REFUSED (resources)'];
  const out = { r: rs, N: recs.length, counts, R, R_for_Splus: R, R_for_Sminus: R + F, Splus: null, Sminus: null, reading: null, problems, ci: null, ci_Sminus_count: null };
  const refuse = problems.find((p) => p.kind === 'control') || problems.find((p) => p.kind === 'data');
  if (refuse) {
    const v = { verdict: 'REFUSED', kind: refuse.kind, reason: refuse.why };
    out.Splus = v; out.Sminus = Object.assign({}, v);
    out.reading = `REFUSED (${refuse.kind})`;
  } else {
    const plusHolds = R >= SPLUS, minusHolds = R + F <= SMINUS;
    out.Splus = {
      verdict: plusHolds ? 'CERTIFIED' : 'REFUTED', holds: plusHolds,
      reason: `R = ${R} CERTIFIED (${F} REFUSED (resources) counted as not robust) ${plusHolds ? '>=' : '<'} ${SPLUS}`,
      depends_on_refusals: !plusHolds && R + F >= SPLUS,
    };
    out.Sminus = {
      verdict: minusHolds ? 'CERTIFIED' : 'REFUTED', holds: minusHolds,
      reason: `R + refused = ${R} + ${F} = ${R + F} ${minusHolds ? '<=' : '>'} ${SMINUS}`,
      depends_on_refusals: !minusHolds && R <= SMINUS,
    };
    out.reading = plusHolds ? 'S+' : (minusHolds ? 'S-' : 'neither');
  }
  if (recs.length >= 1 && R <= recs.length) {
    const ci = clopperPearson(R, recs.length); delete ci._raw; out.ci = ci;
    if (F > 0) { const c2 = clopperPearson(R + F, recs.length); delete c2._raw; out.ci_Sminus_count = c2; }
  }
  return out;
}

function main(argv) {
  const args = argv.slice(2);
  let rs = '3/8', n = N_PRIMARY;
  const ri = args.indexOf('--r'); if (ri >= 0) { rs = args[ri + 1]; args.splice(ri, 2); }
  const ni = args.indexOf('--n'); if (ni >= 0) { n = Number(args[ni + 1]); args.splice(ni, 2); }
  if (args.length !== 1) { process.stderr.write('usage: count_b.js STANDINGS.jsonl [--r 3/8] [--n 100]\n'); return 2; }
  const lines = fs.readFileSync(args[0], 'utf8').split('\n').filter((l) => l.trim() !== '');
  let recs;
  try { recs = lines.map((l) => JSON.parse(l)); } catch (e) { process.stdout.write('count_b: a line is not JSON: REFUSED (data); exit 1\n'); return 1; }
  const out = decide(recs, { r: rs, n });
  process.stdout.write(JSON.stringify(out, null, 1) + '\n');
  const st = out.Splus.verdict === 'REFUSED' ? 1 : 0;
  process.stdout.write(`count_b: R = ${out.R} of ${out.N}; S+ ${out.Splus.verdict}; S- ${out.Sminus.verdict}; reading ${out.reading}; CI ${out.ci ? out.ci.interval_outward.join(' to ') : '-'}; exit ${st}\n`);
  return st;
}

if (require.main === module) process.exitCode = main(process.argv);
module.exports = { decide, clopperPearson, binomSum, SPLUS, SMINUS, N_PRIMARY, BITS };
