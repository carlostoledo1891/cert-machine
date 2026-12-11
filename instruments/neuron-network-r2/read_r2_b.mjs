#!/usr/bin/env node
// read_r2_b.mjs -- method B of the round 2 record: reads one confirmation attempt of
// corpus/neuron-network-r2/PREREG-R2.md (sealed 2026-12-11T13:59:22Z; Amendments 1 and 2 in the same file) from CHECKER B's
// side and applies the pre-registration's decision rule itself.
//
// It decides nothing new. The per-query verdicts are verifier A's (its certificates) and checker B's (its ACCEPT /
// NO-CLAIM / REJECT lines and its own exact forward). This reader recomputes and checks:
//   - T1 from checker B's files: checkb/checkb.jsonl and B's own output lines checkb/out/<fid>.jsonl, held to each
//     other and to A's verdict as read from each pass-1 certificate (runner reading 5: NO-CLAIM on a REFUSED
//     (resources) certificate is correct; REJECT, ERROR, a missing line or a verdict other than A's is a failure);
//   - the accuracies a_s(M) from B's exact forward (acc/<net>.b.jsonl): "correct" is re-derived here from B's class
//     and B's label, never taken from B's flag; B's summary line, its export pin and its label pins held to that;
//   - the both-correct filter re-derived from B's classes with the sealed order (order-confirm.json for a real
//     attempt, context.json's synthetic orders for a dry one) and held to selection.json (T3);
//   - the cost from the certificate files themselves (pass1/, pass2/; .cert.json or .cert.json.gz): tau = stats.cpu_ns
//     as an exact integer, a REFUSED query charged C, a query of a non-finite fit NOT RUN and charged C (reading 2);
//     each certificate re-hashed against pods/jobs.jsonl's pulled_sha256 (the file as pulled) and results.jsonl's
//     cert_sha256 (the certificate body);
//   - V+ and V- on each pass by TWO implementations written here, a count and the k-th order statistic, which must
//     agree; T2 (the two passes read the same);
//   - A's and B's class of every test image of every primary export (acc/<net>.a.json against acc/<net>.b.jsonl);
//   - controls/controls.json re-read; pods/jobs.jsonl and pods.json for where each seed's passes were timed, held
//     (report only) to Amendment 2's placement, seed i on timing pod t(i mod n), and the timing pods grouped by host;
//   - /primary/blocking: kind = the first refusal kind present in the PREREG's order (resources, data, control,
//     fidelity), kinds = every distinct kind, sorted;
//   - the secondary cells, descriptively (counts, sums of tau, B's results, accuracies), no verdict.
// Every number in a decision is a BigInt or a BigInt rational; no floating point enters a decision. Integers that JSON
// gives as Numbers are taken only when Number.isSafeInteger holds, and a certificate's cpu_ns is also matched digit
// for digit against the certificate's own text.
//
// Usage: node instruments/neuron-network-r2/read_r2_b.mjs [attempt-dir relative to the repo root]
// Prints one JSON object (the paths of the readers' shared contract). Exit 0 when it was written, 2 when an input it
// cannot do without (context.json, frozen.json, selection.json, a results file of a seed with images, a B forward
// file of a live primary net) cannot be read. A missing certificate or a missing B line is recorded, not fatal.
//
// Own red controls run live in the same invocation, each on an in-memory copy of one input read in place of the
// original (nothing is written to disk), plus the rule's edges on synthetic rows.
//
// Written apart from the runner (run_confirm.py, rule_b.js, controls.py), checker B (code/checkb) and method A
// (read_r2_a.py): those files were read for their layout and formats only; no code was copied or imported.
// Written 2026-12-11 by Claude (the AI model). MIT.
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join, dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_ATTEMPT = 'corpus/neuron-network-r2/confirm/out/attempt-1';
const CONFIRM = join(ROOT, 'corpus/neuron-network-r2/confirm');
const PILOT = join(ROOT, 'corpus/neuron-network-r2/pilot');
const SEALED = { k: 9, K: 50, nSeeds: 10, C_ns: 30000000000n, nTest: 10000, eps: '1/255' };
const BAND = 'H-BAND', RELU = 'RELU';
const ARMS = [BAND, RELU];
const TIMING_CPU = 'AMD Ryzen Threadripper 7960X 24-Cores';

class Unreadable extends Error {}

// ---- the file layer: every read goes through here, so it is hashed, and a planted copy can stand in ----------------
const planted = new Map();   // absolute path -> Buffer (an in-memory planted copy)
const seen = new Map();      // absolute path -> sha256 of the bytes read in this pass
const memo = new Map();      // parser + path -> {sha, value}, for files not planted
const sha = (b) => createHash('sha256').update(b).digest('hex');
const rr = (abs) => relative(ROOT, abs);
const exists = (abs) => planted.has(abs) || existsSync(abs);
function bytesOf(abs) {
  if (planted.has(abs)) return planted.get(abs);
  try { return readFileSync(abs); } catch (e) { throw new Unreadable(`${rr(abs)}: ${e.code || e.message}`); }
}
function load(abs, kind, parse) {
  const key = kind + '\u0000' + abs;
  if (!planted.has(abs) && memo.has(key)) { const m = memo.get(key); seen.set(abs, m.sha); return m.value; }
  const b = bytesOf(abs);
  const h = sha(b);
  seen.set(abs, h);
  let v;
  try { v = parse(b, h, abs); } catch (e) { throw new Unreadable(`${rr(abs)}: ${e.message}`); }
  if (!planted.has(abs)) memo.set(key, { sha: h, value: v });
  return v;
}
const readJSON = (abs) => load(abs, 'json', (b) => JSON.parse(b.toString('utf8')));
const readJSONL = (abs) => load(abs, 'jsonl', (b) => b.toString('utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l)));
const readHash = (abs) => load(abs, 'hash', (b, h) => h);
function int(x, what) {   // an exact integer from a JSON value: a safe-integer Number, or a decimal string
  if (typeof x === 'number' && Number.isSafeInteger(x)) return BigInt(x);
  if (typeof x === 'string' && /^-?\d+$/.test(x)) return BigInt(x);
  throw new Error(`${what}: not an exact integer (${JSON.stringify(x)})`);
}

// ---- exact rationals ---------------------------------------------------------------------------------------------
const babs = (x) => (x < 0n ? -x : x);
function bgcd(a, b) { a = babs(a); b = babs(b); while (b) [a, b] = [b, a % b]; return a; }
function rat(n, d = 1n) {
  if (d === 0n) throw new Error('zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = bgcd(n, d) || 1n;
  return { n: n / g, d: d / g };
}
const PINF = { inf: 1 }, NINF = { inf: -1 };
function cmpR(a, b) {
  const ia = a.inf || 0, ib = b.inf || 0;
  if (ia !== ib) return ia < ib ? -1 : 1;
  if (ia !== 0) return 0;
  const l = a.n * b.d, r = b.n * a.d;
  return l < r ? -1 : (l > r ? 1 : 0);
}
const subR = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
const rs = (q) => (q === null ? null : q.inf ? (q.inf > 0 ? 'inf' : '-inf') : `${q.n}/${q.d}`);
const HALF = rat(1n, 2n), TWO = rat(2n), DELTA = rat(1n, 100n);

// ---- the decision rule, two implementations ----------------------------------------------------------------------
// rows: [{seed, T_band, T_relu (BigInt, or null when a seed's time could not be read), c_band, c_relu, n_test (BigInt)}]
// Implementation 1, a count: a seed meets V+ when rho <= 1/2 and a_band >= a_relu - 1/100, V- when rho >= 2 and
// a_relu >= a_band - 1/100; V+ holds when at least k seeds meet it, V- likewise.
function ruleCount(rows, k) {
  let nPlus = 0, nMinus = 0;
  const per = [];
  for (const r of rows) {
    let plus = false, minus = false, rho = null;
    if (r.T_band !== null && r.T_relu !== null && r.T_relu > 0n) {
      rho = rat(r.T_band, r.T_relu);
      const aB = rat(r.c_band, r.n_test), aR = rat(r.c_relu, r.n_test);
      plus = cmpR(rho, HALF) <= 0 && cmpR(aB, subR(aR, DELTA)) >= 0;
      minus = cmpR(rho, TWO) >= 0 && cmpR(aR, subR(aB, DELTA)) >= 0;
    }
    if (plus) nPlus++;
    if (minus) nMinus++;
    per.push({ seed: r.seed, rho, plus, minus });
  }
  return { per, nPlus, nMinus, Vplus: nPlus >= k, Vminus: nMinus >= k };
}
// Implementation 2, the k-th order statistic, written without the count's helpers: z_s = rho_s when
// 100 c_band + n_test >= 100 c_relu (a_band >= a_relu - 1/100), else +inf; V+ iff the k-th smallest z is <= 1/2.
// w_s = rho_s when 100 c_relu + n_test >= 100 c_band, else -inf; V- iff the k-th largest w is >= 2. A seed with no
// readable time, or T_relu = 0, gives z = +inf and w = -inf. Fewer than k seeds: the k-th element is +inf / -inf.
function ruleOrder(rows, k) {
  const z = [], w = [];
  for (const r of rows) {
    const ok = r.T_band !== null && r.T_relu !== null && r.T_relu > 0n;
    const q = ok ? rat(r.T_band, r.T_relu) : null;
    z.push(ok && 100n * r.c_band + r.n_test >= 100n * r.c_relu ? q : PINF);
    w.push(ok && 100n * r.c_relu + r.n_test >= 100n * r.c_band ? q : NINF);
  }
  z.sort(cmpR);
  w.sort((a, b) => cmpR(b, a));
  const zk = k >= 1 && k <= z.length ? z[k - 1] : PINF;
  const wk = k >= 1 && k <= w.length ? w[k - 1] : NINF;
  return { kthSmallestZ: zk, kthLargestW: wk, Vplus: cmpR(zk, HALF) <= 0, Vminus: cmpR(wk, TWO) >= 0 };
}
function readingOf(vp, vm) { return vp && vm ? 'both (impossible)' : vp ? 'V+' : vm ? 'V-' : 'inconclusive'; }

// ---- parsers for the attempt's files -----------------------------------------------------------------------------
function parseCert(b, h, abs) {
  const gz = abs.endsWith('.gz');
  const body = gz ? gunzipSync(b) : b;
  const text = body.toString('utf8');
  const c = JSON.parse(text);
  const out = { rawSha: h, bodySha: gz ? sha(body) : h, gz, format: c.format, verdict: c.verdict,
    refusalKind: c.refusal ? c.refusal.kind : null, networkSha: c.network_sha256,
    queryId: c.query ? c.query.id : undefined, label: c.query ? c.query.label : undefined,
    eps: c.query ? c.query.eps : undefined, cpuNs: null, cpuProblem: null };
  try {
    const v = int(c.stats && c.stats.cpu_ns, 'stats.cpu_ns');
    const m = text.match(/"cpu_ns"\s*:\s*(\d+)/g) || [];
    const digits = m.map((s) => s.replace(/^.*:\s*/, ''));
    if (!digits.includes(v.toString())) throw new Error('stats.cpu_ns not found digit for digit in the text');
    out.cpuNs = v;
  } catch (e) { out.cpuProblem = e.message; }
  return out;
}
function parseBForward(b) {
  const L = b.toString('utf8').split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
  const rows = L.filter((o) => !o.summary), sums = L.filter((o) => o.summary);
  const labels = [], classes = [], flags = [], problems = [];
  rows.forEach((o, i) => {
    if (o.index !== i) problems.push(`line ${i + 1}: index ${o.index}, expected ${i}`);
    if (!Array.isArray(o.class) || o.class.length !== 1 || !Number.isInteger(o.class[0])) problems.push(`index ${o.index}: class ${JSON.stringify(o.class)}`);
    if (!Number.isInteger(o.label)) problems.push(`index ${o.index}: label ${JSON.stringify(o.label)}`);
    labels.push(o.label);
    classes.push(Array.isArray(o.class) ? o.class[0] : null);
    flags.push(Array.isArray(o.correct) ? o.correct[0] : null);
  });
  if (sums.length > 1) problems.push(`${sums.length} summary lines`);
  return { labels, classes, flags, summary: sums[0] || null, problems };
}
// B's summary line: forward-images.js writes it on stdout (acc/<net>.b.stdout), after the per-image lines
function bSummary(abs) {
  return load(abs, 'bsum', (b) => {
    const L = b.toString('utf8').split('\n').filter((l) => l.trim().startsWith('{')).map((l) => JSON.parse(l)).filter((o) => o.summary === true);
    if (L.length !== 1) throw new Error(`${L.length} summary lines`);
    return L[0];
  });
}
function parseLabelsIdx(b, h, abs) {
  const raw = abs.endsWith('.gz') ? gunzipSync(b) : b;
  if (raw.readUInt32BE(0) !== 2049) throw new Error('not an IDX1 label file');
  const n = raw.readUInt32BE(4);
  if (raw.length !== 8 + n) throw new Error('IDX1 length differs from its count');
  return { labels: Array.from(raw.subarray(8)), rawSha: sha(raw), gzSha: h };
}
function firstLineJSON(abs) {
  return load(abs, 'line1', (b) => { const l = b.toString('utf8').split('\n').find((x) => x.trim()); return l ? JSON.parse(l) : null; });
}

// ---- B's judgement of A's certificates (T1 for the primary; descriptive for the secondary) -------------------------
// queries: [{fid, queryId, aVerdict, aKind}]; dir: the folder holding checkb.jsonl and out/
function judgeB(queries, dir) {
  const jl = join(dir, 'checkb.jsonl');
  const rows = exists(jl) ? readJSONL(jl) : null;
  const byFid = new Map(), dup = [];
  for (const r of rows || []) { if (byFid.has(r.fid)) dup.push(r.fid); byFid.set(r.fid, r); }
  const failures = [], results = {}, bVerdict = new Map(), notes = [];
  let accepted = 0;
  const want = new Set(queries.map((q) => q.fid));
  for (const q of queries) {
    const why = [];
    const row = byFid.get(q.fid);
    const op = join(dir, 'out', q.fid + '.jsonl');
    let own = null;
    if (exists(op)) { try { own = firstLineJSON(op); } catch (e) { why.push('B output unreadable'); } }
    if (!row) why.push('no line in checkb.jsonl');
    if (!own) why.push('no B output file out/' + q.fid + '.jsonl');
    if (row && own && (row.b_result !== own.result || row.b_verdict !== own.verdict)) why.push(`checkb.jsonl says ${row.b_result}/${row.b_verdict}, B's output says ${own.result}/${own.verdict}`);
    if (own && own.id !== q.queryId) why.push(`B's output names ${own.id}, the query is ${q.queryId}`);
    if (row && row.a_verdict !== q.aVerdict) notes.push(`${q.fid}: checkb.jsonl's a_verdict ${row.a_verdict}, the certificate's ${q.aVerdict}`);
    const res = own ? own.result : row ? row.b_result : null;
    const ver = own ? own.verdict : row ? row.b_verdict : null;
    results[res || 'MISSING'] = (results[res || 'MISSING'] || 0) + 1;
    bVerdict.set(q.fid, { result: res, verdict: ver });
    if (q.aVerdict === 'CERTIFIED' || q.aVerdict === 'REFUTED') {
      if (res !== 'ACCEPT') why.push(`B ${res} on A's ${q.aVerdict}`);
      if (ver !== q.aVerdict) why.push(`B's verdict ${ver}, A's ${q.aVerdict}`);
    } else if (q.aVerdict === 'REFUSED' && q.aKind === 'resources') {
      if (res !== 'NO-CLAIM') why.push(`B ${res} on a REFUSED (resources) certificate`);
      if (ver !== 'REFUSED') why.push(`B's verdict ${ver}, A's REFUSED`);
    } else {
      why.push(`A's verdict ${q.aVerdict}${q.aKind ? ' (' + q.aKind + ')' : ''}`);
    }
    if (why.length) failures.push({ fid: q.fid, why: why.join('; ') }); else accepted++;
  }
  const extraRows = [...byFid.keys()].filter((f) => !want.has(f));
  return { present: rows !== null, failures, accepted, results, bVerdict, duplicates: dup, extraRows, notes };
}

// ---- the analysis ----------------------------------------------------------------------------------------------
function analyse(ATT, opts) {
  const P = (...a) => join(ATT, ...a);
  const refusals = [];          // {kind, why} for the primary
  const notes = [];             // inconsistencies that do not block
  const differ = new Set();     // repo-relative paths whose bytes differ from a recorded sha256
  const differPrimary = new Set();
  const refuse = (kind, why) => refusals.push({ kind, why });
  const mismatch = (abs, primary, why) => { differ.add(rr(abs)); if (primary) { differPrimary.add(rr(abs)); } if (why) notes.push(why); };

  // context and the rule's constants
  const ctx = readJSON(P('context.json'));
  const dry = ctx.dry === true;
  let k, K, C, nTest, seeds, orders, eps;
  const ctxK = int(ctx.k, 'context k'), ctxKth = int(ctx.kth, 'context kth'), ctxC = int(ctx.c_ns, 'context c_ns');
  const ctxN = int(ctx.n_test, 'context n_test');
  if (dry) {
    k = Number(ctxKth); K = Number(ctxK); C = ctxC; nTest = Number(ctxN); seeds = ctx.seeds.slice(); eps = ctx.eps;
    orders = ctx.orders;
  } else {
    k = SEALED.k; K = SEALED.K; C = SEALED.C_ns; nTest = SEALED.nTest; eps = SEALED.eps;
    const pins = new Map(bytesOf(join(CONFIRM, 'inputs.sha256')).toString('utf8').split('\n').filter((l) => l.trim())
      .map((l) => { const m = l.trim().split(/\s+/); return [resolve(CONFIRM, m[1]), m[0]]; }));
    readHash(join(CONFIRM, 'inputs.sha256'));
    for (const f of ['seeds-confirm.json', 'order-confirm.json']) {
      const a = join(CONFIRM, f);
      if (readHash(a) !== pins.get(a)) { mismatch(a, true); refuse('data', `${f} differs from confirm/inputs.sha256`); }
    }
    const sc = readJSON(join(CONFIRM, 'seeds-confirm.json'));
    seeds = sc.seeds.slice();
    orders = readJSON(join(CONFIRM, 'order-confirm.json')).order;
    const bad = [];
    if (Number(ctxKth) !== SEALED.k) bad.push(`kth ${ctxKth}`);
    if (Number(ctxK) !== SEALED.K) bad.push(`K ${ctxK}`);
    if (ctxC !== SEALED.C_ns) bad.push(`C ${ctxC}`);
    if (Number(ctxN) !== SEALED.nTest) bad.push(`n_test ${ctxN}`);
    if (ctx.eps !== SEALED.eps) bad.push(`eps ${ctx.eps}`);
    if (seeds.length !== SEALED.nSeeds || JSON.stringify(ctx.seeds) !== JSON.stringify(seeds)) bad.push('seeds differ from seeds-confirm.json');
    if (ctx.orders) for (const s of seeds) if (JSON.stringify(ctx.orders[String(s)]) !== JSON.stringify(orders[String(s)])) bad.push(`order of seed ${s} differs from order-confirm.json`);
    if (bad.length) refuse('control', 'the attempt does not run the sealed values: ' + bad.join(', '));
    const g = P('guard.json');
    if (exists(g)) { const gj = readJSON(g); if (gj.inputs_sha256 !== readHash(join(CONFIRM, 'inputs.sha256'))) notes.push('guard.json inputs_sha256 differs from confirm/inputs.sha256 as it stands'); }
  }
  const rule = { k, K, nSeeds: seeds.length, C_ns: C.toString(), delta: '1/100' };

  // pods/jobs.jsonl: what was pulled from a pod, with its sha256, and where each pass ran
  const jobsPath = P('pods', 'jobs.jsonl');
  const jobs = exists(jobsPath) ? readJSONL(jobsPath) : [];
  const pulled = new Map();
  for (const j of jobs) for (const [rel, h] of Object.entries(j.pulled_sha256 || {})) {
    if (pulled.has(rel) && pulled.get(rel) !== h) notes.push(`pods/jobs.jsonl: ${rel} pulled twice with different sha256`);
    pulled.set(rel, h);
  }
  const attRel = (abs) => relative(ATT, abs);
  // check a file against the pulled list; body: the decompressed bytes' sha, for a file gzipped after it was pulled
  function checkPulled(abs, rawSha, bodySha, primary) {
    const rel = attRel(abs);
    if (pulled.has(rel)) { if (pulled.get(rel) !== rawSha) { mismatch(abs, primary, `${rr(abs)} differs from pods/jobs.jsonl pulled_sha256`); return false; } return true; }
    const plain = rel.replace(/\.gz$/, '');
    if (plain !== rel && pulled.has(plain)) { if (pulled.get(plain) !== bodySha) { mismatch(abs, primary, `${rr(abs)} (decompressed) differs from pods/jobs.jsonl pulled_sha256`); return false; } return true; }
    return null;
  }

  // frozen.json and the fit log
  const frozen = readJSON(P('frozen.json'));
  if (exists(P('fits.jsonl'))) {
    if (readHash(P('fits.jsonl')) !== frozen.fits_jsonl) { mismatch(P('fits.jsonl'), true); refuse('data', 'fits.jsonl differs from frozen.json'); }
    for (const r of readJSONL(P('fits.jsonl'))) if (frozen.fits[r.name] && frozen.fits[r.name].status !== r.status) notes.push(`fits.jsonl ${r.name} status ${r.status}, frozen.json ${frozen.fits[r.name].status}`);
  } else notes.push('fits.jsonl absent: frozen.json\'s fit statuses taken as they stand');
  const exportsHashed = { present: 0, absent: 0 };
  const primaryNames = new Set();
  const cellOf = (name) => ctx.cells.find((c) => c.cell === name);
  const fitName = (c, s) => `${c.model}-w${c.width}-lr${c.lr}-k${String(c.knob).replace('/', '_')}-s${s}`;
  for (const s of seeds) for (const m of ARMS) primaryNames.add(fitName(cellOf(`${m}@matched`), s));
  for (const [name, h] of Object.entries(frozen.exports || {})) {
    const a = P('fits', name + '.export.json');
    if (!exists(a)) { exportsHashed.absent++; continue; }
    exportsHashed.present++;
    if (readHash(a) !== h) { mismatch(a, primaryNames.has(name), `${name}.export.json differs from frozen.json`); if (primaryNames.has(name)) refuse('data', `export ${name} differs from frozen.json`); }
  }

  // the primary nets, their fit status (reading 2), B's forward and A's classes
  const selection = readJSON(P('selection.json'));
  if (selection.k !== K) refuse('control', `selection.json was made with K = ${selection.k}, the rule's K is ${K}`);
  const nets = {};               // seed -> arm -> {name, status, sha, live, b?}
  const accChecks = [];
  const classesDiffer = [];
  let classesCompared = 0;
  const bLabelPins = new Set(), bImagePins = new Set();
  let labelsRef = null;
  const labelProblems = [];
  for (const s of seeds) {
    nets[s] = {};
    const se = (selection.seeds || {})[String(s)];
    if (!se) throw new Unreadable(`selection.json has no seed ${s}`);
    for (const m of ARMS) {
      const name = fitName(cellOf(`${m}@matched`), s);
      const fz = (frozen.fits || {})[name];
      if (!fz) throw new Unreadable(`frozen.json has no fit ${name}`);
      const st = fz.status, h = (frozen.exports || {})[name] || null;
      const sn = (se.nets || {})[m] || {};
      if (sn.name !== name || sn.status !== st || (sn.sha256 || null) !== h) refuse('control', `selection.json's ${m} net at seed ${s} (${sn.name}, ${sn.status}) differs from frozen.json (${name}, ${st})`);
      const e = { name, status: st, sha: h, live: st === 'done' };
      if (st === 'error') refuse('resources', `primary fit ${name} raised an error`);
      else if (st === 'fidelity') refuse('fidelity', `primary fit ${name}: the reloaded export does not reproduce its classes`);
      else if (st !== 'done' && st !== 'nonfinite') refuse('resources', `primary fit ${name}: status ${st}`);
      if (e.live) {
        const bp = P('acc', name + '.b.jsonl');
        const bf = load(bp, 'bfwd', parseBForward);
        checkPulled(bp, readHash(bp), readHash(bp), true);
        const correct = bf.classes.map((c, i) => c === bf.labels[i]);
        const count = correct.reduce((a, x) => a + (x ? 1 : 0), 0);
        const flagDiff = bf.flags.map((f, i) => (f === correct[i] ? -1 : i)).filter((i) => i >= 0);
        let sm = bf.summary;
        if (!sm) {
          const so = P('acc', name + '.b.stdout');
          if (exists(so)) { sm = bSummary(so); checkPulled(so, readHash(so), readHash(so), true); } else { sm = {}; refuse('data', `${name}: B's summary line is missing (no .b.stdout)`); }
        }
        const pinExport = sm.pins && Array.isArray(sm.pins.exports) ? sm.pins.exports[0] : null;
        const chk = { net: name, n: bf.labels.length, correct: count, summaryCorrect: Array.isArray(sm.correct) ? sm.correct[0] : null,
          summaryImages: sm.images, exportPin: pinExport === h, flagsDiffer: flagDiff.length, problems: bf.problems.length };
        accChecks.push(chk);
        if (bf.problems.length) refuse('data', `${name}.b.jsonl: ${bf.problems.slice(0, 3).join('; ')}`);
        if (bf.labels.length !== nTest || sm.images !== nTest) refuse('data', `${name}.b.jsonl: ${bf.labels.length} image lines, summary ${sm.images}, n_test ${nTest}`);
        if (chk.summaryCorrect !== count) refuse('control', `${name}.b.jsonl: summary says ${chk.summaryCorrect} correct, B's classes and labels give ${count}`);
        if (flagDiff.length) refuse('control', `${name}.b.jsonl: B's correct flag differs from its class and label at ${flagDiff.length} images (first ${flagDiff[0]})`);
        if (!chk.exportPin) refuse('data', `${name}.b.jsonl: B read export ${pinExport}, frozen.json pins ${h}`);
        if (sm.pins) { bLabelPins.add(sm.pins.labels); bImagePins.add(sm.pins.images); }
        if (labelsRef === null) labelsRef = bf.labels;
        else if (JSON.stringify(labelsRef) !== JSON.stringify(bf.labels)) labelProblems.push(`${name}.b.jsonl: labels differ from the first primary net's`);
        // A's classes beside B's
        const ap = P('acc', name + '.a.json');
        const aj = readJSON(ap);
        checkPulled(ap, readHash(ap), readHash(ap), true);
        if (!Array.isArray(aj.classes) || aj.classes.length !== bf.classes.length) classesDiffer.push({ net: name, index: null, why: 'A has another number of classes' });
        else aj.classes.forEach((c, i) => { classesCompared++; if (c !== bf.classes[i]) classesDiffer.push({ net: name, index: i, a: c, b: bf.classes[i] }); });
        e.b = { labels: bf.labels, classes: bf.classes, correct, count };
      }
      nets[s][m] = e;
    }
  }
  if (labelProblems.length) refuse('data', labelProblems.join('; '));
  if (classesDiffer.length) refuse('control', `A and B disagree on ${classesDiffer.length} test image(s) of the primary exports`);
  // B's label pins against the attempt's data pins; for a dry run, B's labels against the synthetic label file
  const labelCheck = { bLabelPins: [...bLabelPins], bImagePins: [...bImagePins] };
  const accj = exists(P('accuracy.json')) ? readJSON(P('accuracy.json')) : null;
  if (accj && accj.data_sha256) {
    labelCheck.pinsEqualAccuracyJson = bLabelPins.size === 1 && bLabelPins.has(accj.data_sha256.labels_raw) && bImagePins.size === 1 && bImagePins.has(accj.data_sha256.images_raw);
    if (!labelCheck.pinsEqualAccuracyJson) refuse('data', 'B read other test files than accuracy.json names');
    const pinFile = dry ? P('synthetic', 'pins.json') : join(PILOT, 'data-pins.json');
    if (exists(pinFile)) {
      const pf = readJSON(pinFile).files || [];
      const want = dry ? 'synthetic-labels-idx1-ubyte.gz' : 't10k-labels-idx1-ubyte.gz';
      const ent = pf.find((f) => f.file === want);
      labelCheck.labelsGzPinned = !!ent && ent.sha256 === accj.data_sha256.labels_gz;
      if (!labelCheck.labelsGzPinned) refuse('data', `accuracy.json's labels_gz differs from ${rr(pinFile)}`);
    }
  }
  if (dry && exists(P('synthetic', 'synthetic-labels-idx1-ubyte.gz'))) {
    const lf = load(P('synthetic', 'synthetic-labels-idx1-ubyte.gz'), 'idx1', parseLabelsIdx);
    labelCheck.syntheticFile = { rawSha: lf.rawSha, equalsBPin: bLabelPins.size === 1 && bLabelPins.has(lf.rawSha),
      labelsEqualB: labelsRef !== null && JSON.stringify(lf.labels) === JSON.stringify(labelsRef) };
    if (!labelCheck.syntheticFile.equalsBPin || !labelCheck.syntheticFile.labelsEqualB) refuse('data', 'B\'s labels differ from the synthetic label file');
  } else if (!dry) labelCheck.testLabelFile = 'not opened by this reader; B\'s labels held to each other, to the label in each of A\'s certificates, and to the pins above';

  // the both-correct filter, re-derived from B's classes (T3), held to selection.json
  const images = {}, bothCorrect = {}, selectionAgrees = {};
  for (const s of seeds) {
    const ord = orders[String(s)];
    if (!Array.isArray(ord) || ord.length !== nTest || new Set(ord).size !== nTest || ord.some((j) => !Number.isInteger(j) || j < 0 || j >= nTest)) {
      refuse('data', `the order of seed ${s} is not a permutation of the ${nTest} test indices`);
    }
    const live = ARMS.filter((m) => nets[s][m].live);
    const both = live.length ? (ord || []).filter((j) => live.every((m) => nets[s][m].b.correct[j])) : [];
    images[s] = both.slice(0, K);
    bothCorrect[s] = both.length;
    if (both.length < K) refuse('data', `T3: seed ${s} has ${both.length} images both arms classify correctly, fewer than K = ${K}`);
    const se = selection.seeds[String(s)];
    selectionAgrees[s] = JSON.stringify(se.images) === JSON.stringify(images[s]) && se.both_correct_count === both.length &&
      JSON.stringify(se.live_arms) === JSON.stringify(live);
    if (!selectionAgrees[s]) refuse('control', `seed ${s}: selection.json (${JSON.stringify(se.images)}, ${se.both_correct_count}) differs from B's re-derivation (${JSON.stringify(images[s])}, ${both.length})`);
  }

  // the passes: the cost from the certificates
  const passOut = {}, passRowsBy = {}, certInfo = {};
  const missing = [], alternation = [], resultsDiffer = [];
  for (const p of [1, 2]) {
    const rows = [], per = [];
    for (const s of seeds) {
      const dir = P(`pass${p}`, `seed-${s}`);
      const rp = join(dir, 'results.jsonl');
      let res = [];
      if (exists(rp)) { res = readJSONL(rp); checkPulled(rp, readHash(rp), readHash(rp), true); }
      else if (images[s].length) throw new Unreadable(`${rr(rp)} is missing`);
      const mp = join(dir, 'meta.json');
      if (exists(mp)) {
        const meta = readJSON(mp); checkPulled(mp, readHash(mp), readHash(mp), true);
        if (meta.pass !== p || meta.seed !== s || JSON.stringify(meta.images) !== JSON.stringify(images[s])) notes.push(`pass${p}/seed-${s}/meta.json names pass ${meta.pass}, seed ${meta.seed}, images ${JSON.stringify(meta.images)}`);
      }
      const byFid = new Map();
      for (const r of res) { if (byFid.has(r.fid)) notes.push(`pass${p}/seed-${s}/results.jsonl: ${r.fid} twice`); byFid.set(r.fid, r); }
      // the alternation, from the order of the rows in the file
      const order = res.map((r) => r.arm);
      let alt = true;
      for (let pos = 0; pos < images[s].length; pos++) {
        const pair = order.slice(2 * pos, 2 * pos + 2);
        const wantPair = pos % 2 === 0 ? [BAND, RELU] : [RELU, BAND];
        if (JSON.stringify(pair) !== JSON.stringify(wantPair)) alt = false;
      }
      alternation.push({ pass: p, seed: s, holds: alt && res.length === 2 * images[s].length });
      const expected = new Set();
      const T = { [BAND]: 0n, [RELU]: 0n }, cnt = { [BAND]: { C: 0, R: 0, F: 0 }, [RELU]: { C: 0, R: 0, F: 0 } };
      const unread = { [BAND]: false, [RELU]: false };
      for (const j of images[s]) for (const m of ARMS) {
        const fid = `s${s}-${m}-t${j}`;
        expected.add(fid);
        const row = byFid.get(fid);
        if (!nets[s][m].live) {   // reading 2: a non-finite fit's queries are not run and are charged C
          T[m] += C; cnt[m].F++;
          if (!row || row.verdict !== 'NOT RUN') notes.push(`pass${p} ${fid}: a query of a non-finite fit, results.jsonl says ${row ? row.verdict : 'nothing'}`);
          certInfo[`${p}:${fid}`] = { aVerdict: 'NOT RUN' };
          continue;
        }
        const a1 = join(dir, 'certs', fid + '.cert.json'), a2 = a1 + '.gz';
        const has1 = exists(a1), has2 = exists(a2);
        if (has1 && has2) notes.push(`pass${p} ${fid}: both .cert.json and .cert.json.gz exist; the plain one is read`);
        const cp = has1 ? a1 : has2 ? a2 : null;
        if (!cp) { missing.push(`pass${p} ${fid}`); unread[m] = true; continue; }
        let c;
        try { c = load(cp, 'cert', parseCert); } catch (e) { missing.push(`pass${p} ${fid} (unreadable)`); unread[m] = true; continue; }
        certInfo[`${p}:${fid}`] = { aVerdict: c.verdict, aKind: c.refusalKind, queryId: c.queryId, path: cp };
        // hashes: the pulled file, and the certificate body against results.jsonl
        const pl = checkPulled(cp, c.rawSha, c.bodySha, true);
        if (pl === null && jobs.length) notes.push(`${rr(cp)}: not in pods/jobs.jsonl's pulled lists`);
        if (!row || row.cert_sha256 !== c.bodySha) mismatch(cp, true, `${rr(cp)}: body sha256 ${c.bodySha.slice(0, 12)}, results.jsonl ${row ? String(row.cert_sha256).slice(0, 12) : 'no row'}`);
        // what the certificate says about itself
        const bad = [];
        if (c.format !== 'rv-cert/1') bad.push(`format ${c.format}`);
        if (c.networkSha !== nets[s][m].sha) bad.push('network_sha256 is not the frozen export\'s');
        if (c.queryId !== `r2c/s${s}/${m}/t${j}`) bad.push(`query id ${c.queryId}`);
        if (c.label !== nets[s][m].b.labels[j]) bad.push(`query label ${c.label}, B's label ${nets[s][m].b.labels[j]}`);
        if (c.eps !== eps) bad.push(`eps ${c.eps}`);
        if (bad.length) refuse('control', `pass${p} ${fid}: ${bad.join('; ')}`);
        let tau;
        if (c.verdict === 'REFUSED') {
          tau = C; cnt[m].F++;
          if (c.refusalKind !== 'resources') refuse('control', `pass${p} ${fid}: A REFUSED for ${c.refusalKind} (reading 5)`);
        } else if (c.verdict === 'CERTIFIED' || c.verdict === 'REFUTED') {
          if (c.cpuNs === null) { refuse('data', `pass${p} ${fid}: ${c.cpuProblem}`); unread[m] = true; continue; }
          tau = c.cpuNs; cnt[m][c.verdict === 'CERTIFIED' ? 'C' : 'R']++;
        } else { refuse('control', `pass${p} ${fid}: verdict ${c.verdict}`); unread[m] = true; continue; }
        T[m] += tau;
        if (row && (row.verdict !== c.verdict || String(row.charged_ns) !== tau.toString() || (c.cpuNs !== null && String(row.cpu_ns) !== c.cpuNs.toString()))) {
          resultsDiffer.push(`pass${p} ${fid}`);
        }
      }
      for (const f of byFid.keys()) if (!expected.has(f)) notes.push(`pass${p}/seed-${s}/results.jsonl holds ${f}, not one of B's selected queries`);
      if (unread[BAND] || unread[RELU]) refuse('data', `pass${p} seed ${s}: certificate(s) missing or unreadable`);
      const cB = nets[s][BAND].live ? BigInt(nets[s][BAND].b.count) : 0n;
      const cR = nets[s][RELU].live ? BigInt(nets[s][RELU].b.count) : 0n;
      rows.push({ seed: s, T_band: unread[BAND] ? null : T[BAND], T_relu: unread[RELU] ? null : T[RELU], c_band: cB, c_relu: cR, n_test: BigInt(nTest) });
      per.push({ seed: s, cnt });
    }
    passRowsBy[p] = { rows, per };
  }

  // T1: checker B on every pass-1 primary certificate
  const q1 = [];
  for (const s of seeds) for (const j of images[s]) for (const m of ARMS) {
    const ci = certInfo[`1:s${s}-${m}-t${j}`];
    if (!ci || ci.aVerdict === 'NOT RUN') continue;
    q1.push({ fid: `s${s}-${m}-t${j}`, queryId: ci.queryId, aVerdict: ci.aVerdict, aKind: ci.aKind, seed: s, arm: m });
  }
  const jb = judgeB(q1, P('checkb'));
  if (!jb.present) refuse('control', 'checkb/checkb.jsonl is missing');
  if (jb.failures.length) refuse('control', `T1: ${jb.failures.length} primary queries not accepted by B`);
  if (jb.duplicates.length) notes.push(`checkb.jsonl: ${jb.duplicates.length} fid(s) twice`);
  if (jb.extraRows.length) notes.push(`checkb.jsonl: ${jb.extraRows.length} line(s) for queries outside B's selection`);
  notes.push(...jb.notes);

  // per pass: per-seed rows, both implementations, the reading
  for (const p of [1, 2]) {
    const { rows, per } = passRowsBy[p];
    const cnt = ruleCount(rows, k), ord = ruleOrder(rows, k);
    const agree = cnt.Vplus === ord.Vplus && cnt.Vminus === ord.Vminus;
    if (!agree) refuse('control', `pass ${p}: the count and the order statistic disagree`);
    const perSeed = rows.map((r, i) => {
      const c = per[i].cnt, cc = cnt.per[i];
      let vc = { [BAND]: { CERTIFIED: c[BAND].C, REFUTED: c[BAND].R, REFUSED: c[BAND].F }, [RELU]: { CERTIFIED: c[RELU].C, REFUTED: c[RELU].R, REFUSED: c[RELU].F } };
      if (p === 1) {   // pass 1: the verdict counts by checker B's verdicts (NOT RUN counts as REFUSED)
        vc = { [BAND]: { CERTIFIED: 0, REFUTED: 0, REFUSED: 0 }, [RELU]: { CERTIFIED: 0, REFUTED: 0, REFUSED: 0 } };
        for (const j of images[r.seed]) for (const m of ARMS) {
          if (!nets[r.seed][m].live) { vc[m].REFUSED++; continue; }
          const b = jb.bVerdict.get(`s${r.seed}-${m}-t${j}`);
          if (b && vc[m][b.verdict] !== undefined) vc[m][b.verdict]++;
        }
      }
      return { seed: r.seed, T_band_ns: r.T_band === null ? null : r.T_band.toString(), T_relu_ns: r.T_relu === null ? null : r.T_relu.toString(),
        rho: rs(cc.rho), correct_band: Number(r.c_band), correct_relu: Number(r.c_relu), n_test: nTest,
        certified_band: vc[BAND].CERTIFIED, refuted_band: vc[BAND].REFUTED, refused_band: vc[BAND].REFUSED,
        certified_relu: vc[RELU].CERTIFIED, refuted_relu: vc[RELU].REFUTED, refused_relu: vc[RELU].REFUSED,
        plus: cc.plus, minus: cc.minus };
    });
    if (p === 1) {   // B's counts against the certificates' counts
      const fromCerts = per.map((x) => JSON.stringify([x.cnt[BAND].C, x.cnt[BAND].R, x.cnt[BAND].F, x.cnt[RELU].C, x.cnt[RELU].R, x.cnt[RELU].F]));
      const fromB = perSeed.map((x) => JSON.stringify([x.certified_band, x.refuted_band, x.refused_band, x.certified_relu, x.refuted_relu, x.refused_relu]));
      passOut.pass1CountsBEqualCerts = JSON.stringify(fromCerts) === JSON.stringify(fromB);
    }
    passOut[p] = { perSeed, nPlus: cnt.nPlus, nMinus: cnt.nMinus, kthSmallestZ: rs(ord.kthSmallestZ), kthLargestW: rs(ord.kthLargestW),
      Vplus: cnt.Vplus, Vminus: cnt.Vminus, reading: readingOf(cnt.Vplus, cnt.Vminus),
      orderStatistic: { Vplus: ord.Vplus, Vminus: ord.Vminus }, implementationsAgree: agree };
  }
  const T2 = { pass1: passOut[1].reading, pass2: passOut[2].reading, holds: passOut[1].reading === passOut[2].reading };
  if (!T2.holds) refuse('control', `T2: pass 1 reads ${T2.pass1}, pass 2 reads ${T2.pass2}`);

  // timing: where each seed's passes ran (Amendment 1)
  const podsJ = exists(P('pods.json')) ? readJSON(P('pods.json')) : null;
  const timingPods = podsJ && Array.isArray(podsJ.timing) ? podsJ.timing : [];
  const timingPodIds = timingPods.map((t) => t.id);
  const timing = {}, timingChecks = [], jobOf = {};
  seeds.forEach((s, si) => {
    timing[s] = {};
    // Amendment 2: seed i of the seed list runs on timing pod t(i mod n), n the number of timing pods in pods.json
    const want = timingPods.length ? { pod: `t${si % timingPods.length}`, pod_id: timingPods[si % timingPods.length].id } : null;
    for (const p of [1, 2]) {
      const js = jobs.filter((j) => { const i = (j.argv || []).indexOf('_pass'); return i >= 0 && j.argv[i + 2] === String(p) && j.argv[i + 3] === String(s); });
      const j = js.length ? js[js.length - 1] : null;
      timing[s][`pass${p}`] = j ? { pod: j.pod, pod_id: j.pod_id, cpu_model: j.cpu_model } : null;
      if (j) jobOf[`${s}:${p}`] = j;
      if (j && want && (j.pod !== want.pod || j.pod_id !== want.pod_id)) timingChecks.push(`seed ${s} pass ${p}: on ${j.pod} (${j.pod_id}), Amendment 2 expects ${want.pod} (${want.pod_id})`);
      if (js.length > 1) timingChecks.push(`seed ${s} pass ${p}: ${js.length} pod jobs (the last is shown)`);
      if (j && j.exit !== 0) timingChecks.push(`seed ${s} pass ${p}: pod job exit ${j.exit}`);
      if (j && timingPodIds.length && !timingPodIds.includes(j.pod_id)) timingChecks.push(`seed ${s} pass ${p}: pod ${j.pod_id} is not a timing pod in pods.json`);
      if (j && !dry && !(Array.isArray(j.cpu_model) && j.cpu_model.length === 1 && j.cpu_model[0] === TIMING_CPU)) timingChecks.push(`seed ${s} pass ${p}: CPU ${JSON.stringify(j.cpu_model)}, Amendment 1 names ${TIMING_CPU}`);
      if (!j && jobs.length) timingChecks.push(`seed ${s} pass ${p}: no pod job in pods/jobs.jsonl`);
    }
    const a = timing[s].pass1, b = timing[s].pass2;
    const j1 = jobOf[`${s}:1`], j2 = jobOf[`${s}:2`];
    if (j1 && j2 && !(String(j1.end) <= String(j2.start))) timingChecks.push(`seed ${s}: pass 2 started ${j2.start}, before pass 1 ended ${j1.end}`);
    if (a && b && a.pod_id !== b.pod_id) timingChecks.push(`seed ${s}: pass 1 on ${a.pod_id}, pass 2 on ${b.pod_id} (T2 compares two passes on one pod)`);
  });
  // a pod given two seeds: pass 1 and 2 of the earlier seed, then of the later, one process at a time (Amendment 2)
  const seedsOnPod = new Map();
  for (const s of seeds) { const a = timing[s].pass1; if (a) { if (!seedsOnPod.has(a.pod_id)) seedsOnPod.set(a.pod_id, []); seedsOnPod.get(a.pod_id).push(s); } }
  for (const [pid, ss] of seedsOnPod) {
    const seq = ss.flatMap((s) => [jobOf[`${s}:1`], jobOf[`${s}:2`]]).filter(Boolean);
    for (let i = 1; i < seq.length; i++) if (!(String(seq[i - 1].end) <= String(seq[i].start))) timingChecks.push(`pod ${pid}: a job started ${seq[i].start} before the previous one ended ${seq[i - 1].end}`);
  }
  const sharedPods = [...seedsOnPod.values()].some((ss) => ss.length > 1);
  // the timing pods grouped by the host address in pods.json (pods behind one address taken to share a machine)
  const byHost = new Map();
  timingPods.forEach((t, i) => {
    if (!byHost.has(t.host)) byHost.set(t.host, []);
    const named = jobs.find((j) => j.pod_id === t.id && j.pod);   // the pod's name as the jobs record it, else its position
    byHost.get(t.host).push({ pod: named ? named.pod : `t${i}`, pod_id: t.id, seeds: seedsOnPod.get(t.id) || [] });
  });
  const sharedMachines = [...byHost.entries()].map(([host, pods]) => ({ host, pods }));

  // controls/controls.json
  let controls;
  const cp = P('controls', 'controls.json');
  if (exists(cp)) {
    const cj = readJSON(cp);
    const items = Array.isArray(cj.controls) ? cj.controls : [];
    const ids = items.map((c) => c.id), notFired = items.filter((c) => c.fired !== true).map((c) => c.id);
    controls = { n: items.length, fired: items.length - notFired.length, notFired, ids };
    if (notFired.length) refuse('control', `red control(s) did not fire: ${notFired.join(', ')}`);
    if (!items.length) refuse('control', 'controls.json lists no control');
    if (cj.dry !== ctx.dry) notes.push('controls.json\'s dry flag differs from context.json\'s');
  } else {
    controls = { n: 0, fired: 0, notFired: [], ids: [] };
    refuse('control', 'controls/controls.json is missing');
  }

  // the blocking decision; a primary file that differs from its recorded sha256 is REFUSED (data)
  if (differPrimary.size) refuse('data', `${differPrimary.size} file(s) of the primary differ from their recorded sha256: ${[...differPrimary].slice(0, 5).join(', ')}`);
  // kind: the first refusal kind present in the PREREG's order (resources, data, control, fidelity); kinds: all, sorted
  let blocking = null;
  if (refusals.length) {
    const kinds = [...new Set(refusals.map((r) => r.kind))].sort();
    const ORDER = ['resources', 'data', 'control', 'fidelity'];
    const first = ORDER.find((x) => kinds.includes(x)) || kinds[0];
    blocking = { kind: first, kinds, why: refusals.map((r) => r.why).join('; ') };
  }
  const out = {
    reader: 'B',
    attempt: null,
    dry,
    rule,
    primary: {
      seeds,
      images: Object.fromEntries(seeds.map((s) => [String(s), images[s]])),
      pass1: strip(passOut[1]),
      pass2: strip(passOut[2]),
      T1: { queries: q1.length, accepted: jb.accepted, failures: jb.failures.map((f) => f.fid), holds: jb.present && jb.failures.length === 0 },
      T2,
      T3: { bothCorrect: Object.fromEntries(seeds.map((s) => [String(s), bothCorrect[s]])), holds: seeds.every((s) => bothCorrect[s] >= K) },
      classesAgree: { images: classesCompared, differ: classesDiffer.slice(0, 50), nDiffer: classesDiffer.length, holds: classesDiffer.length === 0 },
      timing: Object.fromEntries(seeds.map((s) => [String(s), timing[s]])),
      sharedMachines,
      blocking,
      Vplus: { holds: blocking ? null : passOut[1].Vplus },
      Vminus: { holds: blocking ? null : passOut[1].Vminus },
    },
    controls,
    files: null,
    extra: {
      refusals,
      notes,
      filesDifferPrimary: [...differPrimary],
      T1detail: { bResults: jb.results, failures: jb.failures, extraRows: jb.extraRows, duplicates: jb.duplicates },
      orderStatistic: { pass1: passOut[1].orderStatistic, pass2: passOut[2].orderStatistic,
        implementationsAgree: { pass1: passOut[1].implementationsAgree, pass2: passOut[2].implementationsAgree } },
      pass1CountsByBEqualCertificates: passOut.pass1CountsBEqualCerts,
      selectionAgrees: Object.fromEntries(seeds.map((s) => [String(s), selectionAgrees[s]])),
      fitStatus: Object.fromEntries(seeds.map((s) => [String(s), Object.fromEntries(ARMS.map((m) => [m, nets[s][m].status]))])),
      bForward: accChecks,
      labels: labelCheck,
      missingCertificates: missing,
      resultsRowsDifferFromCertificates: resultsDiffer,
      alternation,
      timingChecks,
      timingSeedsShareAPod: sharedPods,
      exportsRehashed: exportsHashed,
      eps,
      how: {
        classesAgree: 'every test image of every live primary export: A\'s class (acc/<net>.a.json "classes") against B\'s (acc/<net>.b.jsonl "class"[0]), index by index',
        correct: 're-derived here as B\'s class == B\'s label; B\'s own correct flag and summary count are held to it',
        perSeedCounts: 'pass 1: by checker B\'s verdict on each certificate (NO-CLAIM counted as its verdict REFUSED; a NOT RUN query of a non-finite fit as REFUSED); pass 2 (not B-checked): by the certificate\'s verdict',
        tau: 'stats.cpu_ns of the certificate, exact; a REFUSED certificate or a NOT RUN query charged C',
        rule: 'count: rho <= 1/2 and a_band >= a_relu - 1/100 (rational comparisons); order statistic: k-th smallest z / k-th largest w, accuracy clause as 100 c + n >= 100 c\' (integers)',
        hashes: 'certificates: the file against pods/jobs.jsonl pulled_sha256 (its decompressed body when the pulled name has no .gz), the body against results.jsonl cert_sha256; acc/, results.jsonl, meta.json against pulled_sha256; fits.jsonl and present exports against frozen.json; seeds-confirm.json and order-confirm.json against confirm/inputs.sha256 (real attempts)',
      },
    },
  };
  if (opts.secondary) out.secondary = secondary(ATT, ctx, frozen, seeds, checkPulled, mismatch, C);
  out.files = { read: seen.size, differ: [...differ].sort() };
  return out;
}
function strip(po) {
  const { orderStatistic, implementationsAgree, ...rest } = po;
  return rest;
}

// ---- the secondary cells, descriptive only -------------------------------------------------------------------------
function secondary(ATT, ctx, frozen, seeds, checkPulled, mismatch, C) {
  const P = (...a) => join(ATT, ...a);
  const out = { cells: {}, accuracies: {} };
  const sd = P('secondary');
  if (existsSync(sd)) {
    for (const cell of readdirSync(sd).sort()) {
      const cdir = join(sd, cell);
      if (!statSync(cdir).isDirectory()) continue;
      const per = {}, qs = [];
      for (const s of seeds) {
        const dir = join(cdir, `seed-${s}`);
        const rp = join(dir, 'results.jsonl');
        if (!exists(rp)) continue;
        const res = readJSONL(rp);
        checkPulled(rp, readHash(rp), readHash(rp), false);
        for (const r of res) {
          const key = `${r.arm} seed ${s}`;
          const e = per[key] || (per[key] = { queries: 0, verdicts: {}, T_ns: 0n, eps: r.eps });
          e.queries++;
          if (r.verdict === 'NOT RUN') { e.verdicts['NOT RUN'] = (e.verdicts['NOT RUN'] || 0) + 1; e.T_ns += C; continue; }
          const a1 = join(dir, 'certs', r.fid + '.cert.json'), a2 = a1 + '.gz';
          const cp = exists(a1) ? a1 : exists(a2) ? a2 : null;
          if (!cp) { e.verdicts.MISSING = (e.verdicts.MISSING || 0) + 1; continue; }
          const c = load(cp, 'cert', parseCert);
          checkPulled(cp, c.rawSha, c.bodySha, false);
          if (r.cert_sha256 !== c.bodySha) mismatch(cp, false, `${rr(cp)}: body differs from results.jsonl`);
          const v = c.verdict === 'REFUSED' ? `REFUSED (${c.refusalKind})` : c.verdict;
          e.verdicts[v] = (e.verdicts[v] || 0) + 1;
          e.T_ns += c.verdict === 'REFUSED' ? C : (c.cpuNs ?? 0n);
          qs.push({ fid: r.fid, queryId: c.queryId, aVerdict: c.verdict, aKind: c.refusalKind });
        }
      }
      const jb = judgeB(qs, join(cdir, 'checkb'));
      out.cells[cell] = { perArmSeed: Object.fromEntries(Object.entries(per).map(([kk, v]) => [kk, { ...v, T_ns: v.T_ns.toString() }])),
        checkerB: { present: jb.present, results: jb.results, notAccepted: jb.failures } };
    }
  }
  for (const [name, f] of Object.entries(frozen.fits || {})) {
    const role = (ctx.cells.find((c) => c.cell === f.cell) || {}).role;
    if (role === 'primary') continue;
    const bp = P('acc', name + '.b.jsonl'), ap = P('acc', name + '.a.json');
    if (f.status !== 'done' || !exists(bp)) { out.accuracies[name] = { status: f.status, b: exists(bp) ? 'present' : 'absent' }; continue; }
    const bf = load(bp, 'bfwd', parseBForward);
    checkPulled(bp, readHash(bp), readHash(bp), false);
    const cnt = bf.classes.reduce((a, c, i) => a + (c === bf.labels[i] ? 1 : 0), 0);
    let differA = null;
    if (exists(ap)) { const aj = readJSON(ap); checkPulled(ap, readHash(ap), readHash(ap), false); differA = Array.isArray(aj.classes) ? aj.classes.filter((c, i) => c !== bf.classes[i]).length : null; }
    out.accuracies[name] = { cell: f.cell, seed: f.seed, correct: cnt, n_test: bf.labels.length, accuracy: rs(rat(BigInt(cnt), BigInt(bf.labels.length || 1))),
      summaryCorrect: summaryCorrectOf(bf, P('acc', name + '.b.stdout'), checkPulled), classesDifferFromA: differA };
  }
  return out;
}

function summaryCorrectOf(bf, so, checkPulled) {
  let sm = bf.summary;
  if (!sm && exists(so)) { try { sm = bSummary(so); checkPulled(so, readHash(so), readHash(so), false); } catch (e) { sm = null; } }
  return sm && Array.isArray(sm.correct) ? sm.correct[0] : null;
}

// ---- this reader's own red controls ------------------------------------------------------------------------------
function withPlants(plants, fn) {
  for (const [a, b] of plants) planted.set(a, b);
  seen.clear();
  try { return fn(); } finally { for (const [a] of plants) planted.delete(a); seen.clear(); }
}
function editLines(abs, pick, edit) {   // a copy of a JSON-lines file with the first line `pick` accepts edited
  const L = readFileSync(abs, 'utf8').split('\n');
  const i = L.findIndex((l) => l.trim() && pick(JSON.parse(l)));
  if (i < 0) return null;
  const o = JSON.parse(L[i]);
  edit(o);
  L[i] = JSON.stringify(o);
  return { buf: Buffer.from(L.join('\n')), line: i + 1, obj: o };
}
function ownControls(ATT, base) {
  const P = (...a) => join(ATT, ...a);
  const res = [];
  const run = (plants) => { try { return withPlants(plants, () => analyse(ATT, { secondary: false })); } catch (e) { return { error: e.message }; } };
  const blk = (o) => (o && o.primary && o.primary.blocking ? o.primary.blocking.kinds : null);
  const s0 = base.primary.seeds[0];
  const img0 = base.primary.images[String(s0)][0];
  const live0 = ARMS.find((m) => base.extra.fitStatus[String(s0)][m] === 'done');
  const guard = (id, f) => { try { f(); } catch (e) { res.push({ id, what: 'could not be planted on this attempt', error: e.message, fired: false }); } };

  // (1) one certificate's bytes changed in a planted copy (same content, one more byte): the sha256 checks catch it
  guard('own-1-cert-bytes', () => {
    const fid = `s${s0}-${live0}-t${img0}`;
    const a1 = P('pass1', `seed-${s0}`, 'certs', fid + '.cert.json'), a2 = a1 + '.gz';
    const cp = existsSync(a1) ? a1 : a2;
    let buf;
    if (cp.endsWith('.gz')) { const t = gunzipSync(readFileSync(cp)).toString('utf8'); buf = gzipSync(Buffer.from(t.replace(/\n?$/, ' \n'))); }
    else buf = Buffer.from(readFileSync(cp, 'utf8').replace(/\n?$/, ' \n'));
    const o = run([[cp, buf]]);
    const caught = !!(o.files && o.files.differ.includes(rr(cp)) && (blk(o) || '').includes('data'));
    res.push({ id: 'own-1-cert-bytes', what: `a copy of ${rr(cp)} with one byte added (a space before the final newline; the JSON unchanged) read in place of the original`, plantedIn: rr(cp),
      differ: o.files ? o.files.differ.includes(rr(cp)) : null, blocking: blk(o), fired: caught, error: o.error });
  });
  // (2) one ACCEPT changed to REJECT in a copy of checkb.jsonl: T1 fails
  guard('own-2-checkb-reject', () => {
    const jl = P('checkb', 'checkb.jsonl');
    let e = editLines(jl, (r) => r.b_result === 'ACCEPT', (r) => { r.b_result = 'REJECT'; });
    const from = e ? 'ACCEPT' : 'NO-CLAIM';
    if (!e) e = editLines(jl, () => true, (r) => { r.b_result = 'REJECT'; });
    const o = run([[jl, e.buf]]);
    const caught = !!(o.primary && o.primary.T1.holds === false && o.primary.T1.failures.includes(e.obj.fid) && (blk(o) || '').includes('control'));
    res.push({ id: 'own-2-checkb-reject', what: `a copy of checkb/checkb.jsonl with line ${e.line} (${e.obj.fid}) changed from ${from} to REJECT`, plantedIn: rr(jl),
      T1holds: o.primary ? o.primary.T1.holds : null, failures: o.primary ? o.primary.T1.failures : null, blocking: blk(o), fired: caught, error: o.error });
  });
  // (3) one class flipped in a copy of a .b.jsonl (B's correct flag and summary left as they were): the re-derived
  // selection or the correct count changes and is caught by the logic (the pulled-sha256 check is reported apart)
  guard('own-3-b-class-flip', () => {
    const name = base.extra.bForward.find((x) => x.net.endsWith(`-s${s0}`) && x.net.startsWith(BAND + '-')) || base.extra.bForward[0];
    const bp = P('acc', name.net + '.b.jsonl');
    const e = editLines(bp, (r) => r.index === img0, (r) => { r.class = [(r.label + 1) % 10]; });
    const o = run([[bp, e.buf]]);
    const sel = o.extra ? o.extra.selectionAgrees[String(s0)] : null;
    const fwd = o.extra ? o.extra.bForward.find((x) => x.net === name.net) : null;
    const logic = sel === false || (fwd && fwd.correct !== fwd.summaryCorrect);
    const caught = !!(logic && (blk(o) || '').includes('control'));
    res.push({ id: 'own-3-b-class-flip', what: `a copy of ${rr(bp)} with the class of test image ${img0} (seed ${s0}'s first selected image) set to label + 1 mod 10, its correct flag left true`, plantedIn: rr(bp),
      selectionAgrees: sel, imagesNow: o.primary ? o.primary.images[String(s0)] : null, correctNow: fwd ? fwd.correct : null, summaryCorrect: fwd ? fwd.summaryCorrect : null,
      hashCaughtToo: o.files ? o.files.differ.includes(rr(bp)) : null, blocking: blk(o), fired: caught, error: o.error });
  });
  // (4) one control set fired:false in a copy of controls.json: notFired is non-empty and blocking becomes control
  guard('own-4-control-not-fired', () => {
    const cp = P('controls', 'controls.json');
    const cj = JSON.parse(readFileSync(cp, 'utf8'));
    const id = cj.controls[0].id;
    cj.controls[0].fired = false;
    const o = run([[cp, Buffer.from(JSON.stringify(cj, null, 1))]]);
    const caught = !!(o.controls && o.controls.notFired.includes(id) && (blk(o) || '').includes('control'));
    res.push({ id: 'own-4-control-not-fired', what: `a copy of controls/controls.json with ${id} set fired: false`, plantedIn: rr(cp),
      notFired: o.controls ? o.controls.notFired : null, blocking: blk(o), fired: caught, error: o.error });
  });
  // (5) runner reading 5: B's verdict on a REFUSED (resources) certificate differs from A's while B says NO-CLAIM
  guard('own-5-noclaim-verdict-differs', () => {
    const jl = P('checkb', 'checkb.jsonl');
    const e = editLines(jl, (r) => r.a_verdict === 'REFUSED' && r.b_result === 'NO-CLAIM', (r) => { r.b_verdict = 'CERTIFIED'; });
    if (e) {
      const op = P('checkb', 'out', e.obj.fid + '.jsonl');
      const ob = JSON.parse(readFileSync(op, 'utf8').split('\n')[0]);
      ob.verdict = 'CERTIFIED';
      const o = run([[jl, e.buf], [op, Buffer.from(JSON.stringify(ob) + '\n')]]);
      const caught = !!(o.primary && o.primary.T1.failures.includes(e.obj.fid) && (blk(o) || '').includes('control'));
      res.push({ id: 'own-5-noclaim-verdict-differs', what: `copies of checkb/checkb.jsonl and checkb/out/${e.obj.fid}.jsonl with B's verdict on a REFUSED (resources) certificate set to CERTIFIED, result still NO-CLAIM (reading 5)`,
        plantedIn: [rr(jl), rr(op)], failures: o.primary ? o.primary.T1.failures : null, blocking: blk(o), fired: caught, error: o.error });
    } else res.push({ id: 'own-5-noclaim-verdict-differs', what: 'no REFUSED (resources) certificate in this attempt to plant on', fired: false });
  });
  // (6) runner reading 2: a copy of frozen.json with seed 1's RELU fit marked nonfinite: RELU scores 0, each of its K
  // queries is charged C and counted REFUSED, the filter uses H-BAND alone (both-correct = H-BAND's correct count),
  // and a non-finite fit is not by itself a refusal of kind resources
  guard('own-6-nonfinite-fit', () => {
    const fp = P('frozen.json');
    const fz = JSON.parse(readFileSync(fp, 'utf8'));
    const name = Object.keys(fz.fits).find((n) => n.startsWith(RELU + '-') && fz.fits[n].seed === s0 && fz.fits[n].cell === 'RELU@matched');
    fz.fits[name].status = 'nonfinite';
    const o = run([[fp, Buffer.from(JSON.stringify(fz, null, 1))]]);
    let ok = false, got = null;
    if (o.primary) {
      const r = o.primary.pass1.perSeed.find((x) => x.seed === s0);
      const K = o.rule.K;
      const Cn = BigInt(o.rule.C_ns);
      got = { correct_relu: r.correct_relu, T_relu_ns: r.T_relu_ns, refused_relu: r.refused_relu, bothCorrect: o.primary.T3.bothCorrect[String(s0)], correct_band: r.correct_band,
        resourcesRefusal: o.extra.refusals.some((x) => x.kind === 'resources') };
      ok = r.correct_relu === 0 && r.T_relu_ns === (Cn * BigInt(K)).toString() && r.refused_relu === K && r.certified_relu === 0 && r.refuted_relu === 0 &&
        got.bothCorrect === r.correct_band && !got.resourcesRefusal;
    }
    res.push({ id: 'own-6-nonfinite-fit', what: `a copy of frozen.json with ${name} marked nonfinite (runner reading 2)`, plantedIn: rr(fp), got, blocking: blk(o), fired: ok, error: o.error });
  });
  // (7) rule edges on synthetic rows; each: both implementations give the wanted answer and agree
  const N = 10000n, T = (n, d) => ({ b: n, r: d });
  const rows = (spec) => spec.map((x, i) => ({ seed: i + 1, T_band: x.t.b, T_relu: x.t.r, c_band: x.cb ?? 9000n, c_relu: x.cr ?? 9000n, n_test: N }));
  const rep = (n, x) => Array.from({ length: n }, () => x);
  const nine = (x, other) => [...rep(9, x), other];
  const eight = (x, other) => [...rep(8, x), other, other];
  const cases = [
    ['rho exactly 1/2 on 9 seeds, accuracies equal', nine({ t: T(1n, 2n) }, { t: T(1n, 1n) }), 'Vplus', true],
    ['rho exactly 1/2 on 8 seeds', eight({ t: T(1n, 2n) }, { t: T(1n, 1n) }), 'Vplus', false],
    ['rho 1/2 + 2^-20 on one of 9 seeds', [...rep(8, { t: T(1n, 2n) }), { t: T((1n << 19n) + 1n, 1n << 20n) }, { t: T(1n, 1n) }], 'Vplus', false],
    ['rho exactly 2 on 9 seeds, accuracies equal', nine({ t: T(2n, 1n) }, { t: T(1n, 1n) }), 'Vminus', true],
    ['rho exactly 2 on 8 seeds', eight({ t: T(2n, 1n) }, { t: T(1n, 1n) }), 'Vminus', false],
    ['rho 2 - 2^-20 on one of 9 seeds', [...rep(8, { t: T(2n, 1n) }), { t: T((2n << 20n) - 1n, 1n << 20n) }, { t: T(1n, 1n) }], 'Vminus', false],
    ['V+: a_band exactly a_relu - 1/100 on 9 seeds', nine({ t: T(1n, 4n), cb: 8900n, cr: 9000n }, { t: T(1n, 1n) }), 'Vplus', true],
    ['V+: a_band = a_relu - 1/100 - 1/10000 on one of 9', [...rep(8, { t: T(1n, 4n), cb: 8900n, cr: 9000n }), { t: T(1n, 4n), cb: 8899n, cr: 9000n }, { t: T(1n, 1n) }], 'Vplus', false],
    ['V-: a_relu exactly a_band - 1/100 on 9 seeds', nine({ t: T(4n, 1n), cb: 9000n, cr: 8900n }, { t: T(1n, 1n) }), 'Vminus', true],
    ['V-: a_relu = a_band - 1/100 - 1/10000 on one of 9', [...rep(8, { t: T(4n, 1n), cb: 9000n, cr: 8900n }), { t: T(4n, 1n), cb: 9000n, cr: 8899n }, { t: T(1n, 1n) }], 'Vminus', false],
    ['a seed with T_relu = 0 meets neither (9 others at rho 1/2 and one at T_relu 0: V+ holds on 9)', nine({ t: T(1n, 2n) }, { t: T(5n, 0n) }), 'Vplus', true],
  ];
  cases.forEach(([what, spec, which, want], i) => {
    const r = rows(spec);
    const c = ruleCount(r, 9), o = ruleOrder(r, 9);
    const agree = c.Vplus === o.Vplus && c.Vminus === o.Vminus;
    res.push({ id: `own-7-edge-${i + 1}`, what: `${what}: want ${which} ${want}`, count: c[which], orderStatistic: o[which], agree, fired: agree && c[which] === want && o[which] === want });
  });
  return res;
}

// ---- main --------------------------------------------------------------------------------------------------------
function main() {
  const given = process.argv[2] || DEFAULT_ATTEMPT;
  const ATT = resolve(ROOT, given);
  let out;
  try {
    seen.clear();
    out = analyse(ATT, { secondary: true });
    out.attempt = given;
    out.ownControls = ownControls(ATT, out);
    out.extra.ownControlsAllFired = out.ownControls.every((c) => c.fired === true);
  } catch (e) {
    if (e instanceof Unreadable) { process.stderr.write(`read_r2_b: input cannot be read: ${e.message}\n`); return 2; }
    throw e;
  }
  const order = ['reader', 'attempt', 'dry', 'rule', 'primary', 'controls', 'files', 'ownControls', 'secondary', 'extra'];
  const o = {};
  for (const key of order) if (key in out) o[key] = out[key];
  process.stdout.write(JSON.stringify(o, (key, v) => (typeof v === 'bigint' ? v.toString() : v)) + '\n');
  return 0;
}
process.exitCode = main();
