#!/usr/bin/env node
'use strict';
// The second implementation of PREREG-R2's decision rule (DEV-PROTOCOL-R2 section 3: "a count and the 9th order
// statistic, which must agree"): the 9TH ORDER STATISTIC, in Node with BigInt rationals. The runner's Python applies
// the count. Written apart from the count: it shares no code with run_confirm.py, and it reads its own inputs.
//
//   node rule_b.js files <plan.json> [--out result.json]
//      plan.json (written by run_confirm.py): {"k": 9, "c_ns": "30000000000", "seeds": [{"seed", "n_test",
//      "queries": {"H-BAND": [cert paths], "RELU": [cert paths]}, "b_forward": {"H-BAND": path, "RELU": path}}]}.
//      T_s(M) is the sum over the seed's certificates of stats.cpu_ns, or C for a REFUSED certificate (read from the
//      certificate files themselves, .json or .json.gz); a_s(M) is the count of B's forward-images lines with
//      correct[0] true (B's own exact forward), over n_test.
//   node rule_b.js rows <rows.json> [--out result.json]
//      rows.json: {"k": 9, "seeds": [{"seed", "T_band", "T_relu", "c_band", "c_relu", "n_test"}]} (integers as
//      strings or numbers); for the red controls of section 10 item 11.
//
// V+ iff the k-th smallest of z_s is <= 1/2, where z_s = rho_s if a_s(H-BAND) >= a_s(RELU) - 1/100, else +infinity.
// V- iff the k-th largest of w_s is >= 2, where w_s = rho_s if a_s(RELU) >= a_s(H-BAND) - 1/100, else -infinity.
// rho_s = T_s(H-BAND) / T_s(RELU). Exit 0 when a reading was written, 2 when an input cannot be read.
const fs = require('fs');
const zlib = require('zlib');

const INF = 'inf', NINF = '-inf';
function cmp(a, b) { // a, b: {n, d} with d > 0, or INF / NINF
  if (a === b && (a === INF || a === NINF)) return 0;
  if (a === INF || b === NINF) return 1;
  if (a === NINF || b === INF) return -1;
  const l = a.n * b.d, r = b.n * a.d;
  return l < r ? -1 : (l > r ? 1 : 0);
}
function str(q) { return (q === INF || q === NINF) ? q : `${q.n}/${q.d}`; }
function readJSON(p) {
  const buf = fs.readFileSync(p);
  return JSON.parse((p.endsWith('.gz') ? zlib.gunzipSync(buf) : buf).toString('utf8'));
}

function decide(k, seeds) {
  const HALF = { n: 1n, d: 2n }, TWO = { n: 2n, d: 1n };
  const z = [], w = [], per = [];
  for (const s of seeds) {
    const Tb = BigInt(s.T_band), Tr = BigInt(s.T_relu), cb = BigInt(s.c_band), cr = BigInt(s.c_relu);
    const N = BigInt(s.n_test);
    if (Tr < 0n || Tb < 0n || N <= 0n) throw new Error(`seed ${s.seed}: a time or a count is out of range`);
    if (Tr === 0n) { // a seed with no query run (refused upstream): it meets neither condition
      z.push(INF); w.push(NINF);
      per.push({ seed: s.seed, T_band: Tb.toString(), T_relu: '0', rho: null, c_band: cb.toString(),
                 c_relu: cr.toString(), n_test: N.toString(), acc_clause_plus: null, acc_clause_minus: null });
      continue;
    }
    const rho = { n: Tb, d: Tr };
    const accPlus = 100n * cb >= 100n * cr - N;   // c_b/N >= c_r/N - 1/100
    const accMinus = 100n * cr >= 100n * cb - N;
    z.push(accPlus ? rho : INF);
    w.push(accMinus ? rho : NINF);
    per.push({ seed: s.seed, T_band: Tb.toString(), T_relu: Tr.toString(), rho: str(rho),
               c_band: cb.toString(), c_relu: cr.toString(), n_test: N.toString(),
               acc_clause_plus: accPlus, acc_clause_minus: accMinus });
  }
  if (seeds.length < k) throw new Error(`fewer than k = ${k} seeds`);
  const zs = z.slice().sort(cmp), ws = w.slice().sort((a, b) => cmp(b, a));
  const zk = zs[k - 1], wk = ws[k - 1];
  const vplus = cmp(zk, HALF) <= 0, vminus = cmp(wk, TWO) >= 0;
  return { implementation: 'order statistic (rule_b.js, Node BigInt)', k, per_seed: per,
           kth_smallest_z: str(zk), kth_largest_w: str(wk), vplus, vminus,
           reading: vplus && vminus ? 'BOTH (impossible by construction)' : (vplus ? 'V+' : (vminus ? 'V-' : 'inconclusive')) };
}

function fromFiles(plan) {
  const C = BigInt(plan.c_ns);
  const rows = plan.seeds.map((s) => {
    const T = {};
    for (const arm of ['H-BAND', 'RELU']) {
      let t = 0n;
      for (const p of s.queries[arm]) {
        const c = readJSON(p);
        if (c.verdict === 'REFUSED') t += C;
        else if (c.verdict === 'CERTIFIED' || c.verdict === 'REFUTED') t += BigInt(c.stats.cpu_ns);
        else throw new Error(`${p}: verdict ${c.verdict}`);
      }
      T[arm] = t;
    }
    const cnt = {};
    for (const arm of ['H-BAND', 'RELU']) {
      if (s.b_forward[arm] === null) { cnt[arm] = 0n; continue; } // a non-finite fit scores 0 (PREREG-R2)
      const ls = fs.readFileSync(s.b_forward[arm], 'utf8').split('\n').filter((l) => l.length);
      let c = 0n, n = 0;
      for (const l of ls) { const o = JSON.parse(l); if (o.summary) continue; n++; if (o.correct[0] === true) c++; }
      if (n !== s.n_test) throw new Error(`${s.b_forward[arm]}: ${n} image lines, n_test ${s.n_test}`);
      cnt[arm] = c;
    }
    return { seed: s.seed, T_band: T['H-BAND'], T_relu: T.RELU, c_band: cnt['H-BAND'], c_relu: cnt.RELU, n_test: s.n_test };
  });
  return decide(plan.k, rows);
}

function main(argv) {
  const a = argv.slice(2);
  let out = null;
  const oi = a.indexOf('--out');
  if (oi >= 0) { out = a[oi + 1]; a.splice(oi, 2); }
  let res;
  try {
    if (a[0] === 'files' && a.length === 2) res = fromFiles(readJSON(a[1]));
    else if (a[0] === 'rows' && a.length === 2) { const r = readJSON(a[1]); res = decide(r.k, r.seeds); }
    else { process.stderr.write('usage: rule_b.js files PLAN | rows ROWS [--out F]\n'); return 2; }
  } catch (e) { process.stderr.write(`rule_b: ${e.message}\n`); return 2; }
  const text = JSON.stringify(res) + '\n';
  if (out) fs.writeFileSync(out, text);
  process.stdout.write(`rule_b: ${res.reading} (k-th smallest z ${res.kth_smallest_z}, k-th largest w ${res.kth_largest_w})\n`);
  return 0;
}
process.exitCode = main(process.argv);
