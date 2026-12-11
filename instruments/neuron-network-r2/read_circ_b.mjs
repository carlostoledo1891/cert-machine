#!/usr/bin/env node
// read_circ_b.mjs -- method B of corpus/neuron-network-r2/circ.plan.json, the record certs/neuron-network-circ.json:
// corpus/neuron-network-r2/PREREG-CIRC.md, sealed 2026-12-11T04:41:14Z (commit 225a9dfc, on origin 7b3be111), with
// amendments 1 and 2 in the same file.
//
// It decides nothing. It reads SIDE B's files (code/checkb: out-primary/, out-cells/, logs/, out-circ/, the sha256 lists)
// and prints one JSON object:
//   - the primary cell, XOR-2 at r = 3/8: each of B's 100 standings lines (out-primary/standings-b.jsonl) walked up the
//     ladder; the nesting held (once REFUTED, REFUTED at every larger radius, on a witness B re-checked there); every
//     REFUTED entry's witness re-checked HERE in exact BigInt rationals against the export B read
//     (out-primary/inputs/<fit>.json, hashed to the sha256 B states): inside the closed, unclipped ball of that radius,
//     the circuit's output there not the parity of the vertex; R counted from the standings at 3/8, and S+ (R >= 50)
//     and S- (R <= 10) applied here, refusals counted against the statement tested; B's count-b.json and compare.json
//     held to that;
//   - side B's controls, from its own logs: checks 1, 2, 3, 6 and 8 from checker B's runs, check 4 from the frozen
//     checker's verdict on side A's moved circuit with its witness re-checked here, checks 5 and 7 from the smoke logs
//     and the seed files, read apart from method A;
//   - the 14 cells with no verdict: R, M and B's classes from B's per-fit lines, every refutation at the cell's radius
//     re-checked against the committed export, check 2 over 1,400 fits, the Clopper-Pearson interval as B's count gives
//     it, whether each circuit's output is constant on the vertices, and the one-gate reading of A and of B side by side
//     at XOR-2 r = 1/8;
//   - every file it reads, re-hashed against the list that names it; a file no list names is named, and the plan pins it;
//   - its own red controls, run live (a planted failure in a copy read in place of the original), and its own rule at
//     the edges of S+ and S-.
// Nothing is trained, verified or checked again here. Method A (read_circ_a.py, Python) reads side A apart; the two
// share no code. Written 2026-12-11 by Claude (the AI model). MIT.
import { readFileSync, readdirSync, existsSync, mkdtempSync, writeFileSync, copyFileSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, basename, posix } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const NN = 'corpus/neuron-network-r2/code';
const CB = NN + '/checkb';
const MX = NN + '/circ/matrix';
const SEAL = '2026-12-11T04:41:14Z';
const RADII = ['1/8', '1/4', '3/8', '7/16', '15/32'];
const HALF = '1/2';
const CELLS = ['XOR-2_r3-8', 'XOR-2_r1-8', 'XOR-2_r1-4', 'XOR-2_r7-16', 'PAR-3_r3-8', 'PAR-4_r3-8', 'PAR-5_r3-8', 'PAR-6_r3-8',
  'PAR-8_r3-8', 'CHAIN-3_r3-8', 'CHAIN-4_r3-8', 'CHAIN-5_r3-8', 'CHAIN-6_r3-8', 'CHAIN-8_r3-8'];

const swap = new Map();      // repository path -> planted copy
const seen = new Map();      // repository path -> sha256 of the bytes read
const hex = (b) => createHash('sha256').update(b).digest('hex');
function bytes(rel) {
  rel = posix.normalize(rel);
  const b = readFileSync(swap.get(rel) || join(ROOT, rel));
  seen.set(rel, hex(b));
  return b;
}
const text = (rel) => bytes(rel).toString('utf8');
const json = (rel) => JSON.parse(text(rel));
const lines = (rel) => text(rel).split('\n').filter((l) => l.trim()).map((l) => JSON.parse(l));
const there = (rel) => existsSync(join(ROOT, rel));
const ls = (rel) => readdirSync(join(ROOT, rel)).sort();

// ---- exact rationals, BigInt ---------------------------------------------------------------------------------------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
function Q(n, d = 1n) { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return { n: n / g, d: d / g }; }
function parseQ(s) {
  const m = /^(-?\d+)(?:\/(\d+))?$/.exec(String(s));
  if (!m) throw new Error('not a rational: ' + s);
  return Q(BigInt(m[1]), m[2] ? BigInt(m[2]) : 1n);
}
const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => Q(a.n * b.n, a.d * b.d);
const cmp = (a, b) => { const x = a.n * b.d - b.n * a.d; return x < 0n ? -1 : x > 0n ? 1 : 0; };
const absQ = (a) => (a.n < 0n ? Q(-a.n, a.d) : a);
const Z = Q(0n), ONE = Q(1n);

// the canonical gate G(t) = 1 iff 0 < t <= 1, unit by unit; the circuit's output is the last unit
function outputAt(net, y) {
  if (net.format !== 'gate-network/1' || !net.output || net.output.kind !== 'circuit') return null;
  const h = [];
  for (const u of net.units) {
    if (u.act !== 'G') return null;
    let t = parseQ(u.c);
    for (const [i, w] of u.a || []) t = add(t, mul(parseQ(w), y[i]));
    for (const [j, w] of u.v || []) t = add(t, mul(parseQ(w), h[j]));
    h.push(cmp(t, Z) > 0 && cmp(t, ONE) <= 0 ? ONE : Z);
  }
  return h[h.length - 1];
}
const par = (v) => v.reduce((s, x) => s + x, 0) % 2;
function refutes(net, vertex, radius, w) {
  if (!Array.isArray(w) || w.length !== vertex.length) return false;
  const y = w.map(parseQ), r = parseQ(radius);
  if (!y.every((yi, i) => cmp(absQ(sub(yi, Q(BigInt(vertex[i])))), r) <= 0)) return false;
  const o = outputAt(net, y);
  return o !== null && cmp(o, Q(BigInt(par(vertex)))) !== 0;
}

// ---- one circuit's standings, walked up the ladder -----------------------------------------------------------------
function walk(line, net, cellR) {
  const by = Object.fromEntries((line.standings || []).map((s) => [s.r, s]));
  const st = {}, bad = [];
  let firstRef = null, rechecked = 0, claimed = 0;
  for (const r of RADII.concat([HALF])) {
    const s = by[r];
    if (!s) { st[r] = firstRef && r !== HALF ? 'REFUTED' : 'REFUSED (control)'; if (!(firstRef && r !== HALF)) bad.push('no standing at ' + r); continue; }
    st[r] = s.standing;
    if (firstRef && r !== HALF && s.standing !== 'REFUTED') bad.push(s.standing + ' at ' + r + ' above REFUTED at ' + firstRef.r);
    if (s.standing === 'REFUTED') {
      claimed++;
      if (refutes(net, s.vertex, r, s.witness)) rechecked++; else bad.push('the witness at ' + r + ' does not re-check');
      if (!firstRef && r !== HALF) firstRef = s;
    } else if (s.standing === 'CERTIFIED' && !(s.by === 'certificates' && s.checked === 2 ** net.n)) bad.push('CERTIFIED at ' + r + ' without its certificates');
  }
  if (line.check2 !== 'PASS' || st[HALF] !== 'REFUTED') bad.push('check 2 not PASS');
  return { st, bad, rechecked, claimed, atR: st[cellR] };
}

// S+ and S- in this reader's own words: R counts the CERTIFIED at the cell's radius; a REFUSED (resources) circuit, or
// a fit that raised an error, is not robust for S+ and robust for S-; a fit with no circuit is not robust for either;
// one REFUSED (control) refuses both.
function decide(atR, fitState) {
  let R = 0, res = 0; const ctl = [];
  for (const [id, s] of Object.entries(atR)) {
    if (fitState[id] === 'error' || s === 'REFUSED (resources)') res++;
    else if (s === 'CERTIFIED') R++;
    else if (s === 'REFUSED (control)') ctl.push(id);
  }
  const blocked = ctl.length > 0;
  return { R, res, ctl: ctl.sort(), forPlus: R, forMinus: R + res,
    plus: blocked ? null : R >= 50, minus: blocked ? null : R + res <= 10 };
}
function edges() {
  const mk = (c, q, f) => {
    const a = {};
    let k = 0;
    for (let i = 0; i < c; i++) a['x' + k++] = 'CERTIFIED';
    for (let i = 0; i < q; i++) a['x' + k++] = 'REFUSED (resources)';
    for (let i = 0; i < (f === undefined ? 100 - c - q : f); i++) a['x' + k++] = 'REFUTED';
    const d = decide(a, {});
    return [d.plus, d.minus];
  };
  const got = { R50: mk(50, 0), R49: mk(49, 0), R10: mk(10, 0), R11: mk(11, 0), R49plus1refused: mk(49, 1), R10plus1refused: mk(10, 1), R0: mk(0, 0) };
  const c = decide({ a: 'CERTIFIED', b: 'REFUSED (control)' }, {});
  got.oneRefusedControl = [c.plus, c.minus];
  const want = { R50: [true, false], R49: [false, false], R10: [false, true], R11: [false, false], R49plus1refused: [false, false],
    R10plus1refused: [false, false], R0: [false, true], oneRefusedControl: [null, null] };
  return { got, asWritten: JSON.stringify(got) === JSON.stringify(want) };
}

// ---- the primary cell ---------------------------------------------------------------------------------------------
function primary() {
  const P = CB + '/out-primary';
  const ladder = {}, problems = [], fitState = {};
  let rechecked = 0, claimed = 0, refAt38 = 0, refAt38Rechecked = 0, exportsAsHashed = 0;
  const sl = lines(P + '/standings-b.jsonl');
  for (const l of sl) {
    const inp = json(P + '/inputs/' + l.fit_dir + '.json');
    const et = inp.export_text;
    if (hex(Buffer.from(et, 'utf8')) === l.export_sha256) exportsAsHashed++; else problems.push(l.id + ': the export B read is not the one B hashed');
    const net = JSON.parse(et);
    const w = walk(l, net, '3/8');
    for (const b of w.bad) problems.push(l.id + ': ' + b);
    ladder[l.id] = w.st;
    rechecked += w.rechecked; claimed += w.claimed;
    fitState[l.id] = l.fit;
    if (w.st['3/8'] === 'REFUTED') { refAt38++; const s38 = (l.standings || []).find((s) => s.r === '3/8'); if (s38 && refutes(net, s38.vertex, '3/8', s38.witness)) refAt38Rechecked++; }
    if (w.bad.length && !['REFUSED (control)', 'REFUSED (resources)'].includes(ladder[l.id]['3/8'])) ladder[l.id]['3/8'] = 'REFUSED (control)';
  }
  const atR = Object.fromEntries(Object.entries(ladder).map(([k, v]) => [k, v['3/8']]));
  const d = decide(atR, fitState);
  const byRadius = {};
  for (const r of RADII.concat([HALF])) { const c = {}; for (const v of Object.values(ladder)) c[v[r]] = (c[v[r]] || 0) + 1; byRadius[r] = c; }
  const ml = lines(P + '/match-b.jsonl');
  const classes = {};
  let M = 0;
  for (const m of ml) if (atR[m.id] === 'CERTIFIED') { classes[m.class] = (classes[m.class] || 0) + 1; if (/^MATCH/.test(m.class)) M++; }
  const cb = json(P + '/count-b.json');
  const cmpf = json(P + '/compare.json');
  const seeds = sl.map((l) => Number(l.id.split('_s')[1])).sort((a, b) => a - b);
  return {
    cell: 'XOR-2', radius: '3/8', fits: sl.length, seeds, ladder, byRadius,
    R: d.R, RforSplus: d.forPlus, RforSminus: d.forMinus, refusedResources: d.res, refusedControl: d.ctl,
    check2: { REFUTED: Object.values(ladder).filter((v) => v[HALF] === 'REFUTED').length },
    refutedAt38: refAt38, refutationsRechecked: refAt38Rechecked, witnessesClaimed: claimed, witnessesWrongAsClaimed: rechecked,
    exportsAsHashed,
    Splus: { rule: 'R >= 50, a REFUSED (resources) seed counted as not robust', threshold: 50, holds: d.plus },
    Sminus: { rule: 'R <= 10, a REFUSED (resources) seed counted as robust', threshold: 10, holds: d.minus },
    M, classesAmongCertified: classes,
    countFileSideB: { R: cb.R, counts: cb.counts, Splus: cb.Splus && cb.Splus.verdict, Sminus: cb.Sminus && cb.Sminus.verdict, problems: cb.problems,
      agrees: cb.R === d.R && cb.N === sl.length && cb.R_for_Splus === d.forPlus && cb.R_for_Sminus === d.forMinus && (cb.counts || {}).CERTIFIED === d.R },
    compareWithA: { disagreements: (cmpf.disagreements || []).length, Ragree: cmpf.compare && cmpf.compare.R && cmpf.compare.R.agree,
      perFitStandingsAgree: (cmpf.per_fit || []).filter((f) => f.standings.every((x) => x.a === x.b)).length },
    intervalSideB: cb.ci && cb.ci.interval_outward,
    rstarVerifierAOnly: 'not read by method B: r* is verifier A alone, one implementation, no verdict',
    problems,
  };
}

// ---- side B's controls, and the training-side controls read apart ------------------------------------------------
const stepExit = (log, step) => { const m = new RegExp('^\\S+ end ' + step + ': exit (\\d+)(.*)$', 'm').exec(log); return m ? { exit: Number(m[1]), asRequired: /as required/.test(m[2]) } : null; };
const lastLine = (log) => log.trimEnd().split('\n').pop();
function sumsFile(rel, base) {
  const out = new Map();
  for (const l of text(rel).split('\n')) { if (!l.trim()) continue; const i = l.indexOf('  '); out.set(base + '/' + l.slice(i + 2).replace(/^\.\//, ''), l.slice(0, i)); }
  return out;
}
function controls(prim) {
  const o = {};
  // check 1: checker B on verifier A's calibration attempt 7, K1-K5; the frozen checker's files against FROZEN.json
  const a7 = text(CB + '/logs/run-attempt-7.log');
  const K = {};
  for (const k of ['K1', 'K2', 'K3', 'K4', 'K5']) {
    const seg = a7.split(new RegExp('start ' + k + ': '))[1] || '';
    const m = /checkb: (\d+) cases; (\{[^}]*\}); exit (\d+)/.exec(seg);
    const e = stepExit(a7, k);
    K[k] = m ? { cases: Number(m[1]), accept: JSON.parse(m[2]).ACCEPT || 0, exit: Number(m[3]), asRequired: !!(e && e.asRequired && e.exit === 0) } : null;
  }
  const fz = json(NN + '/rv/FROZEN.json');
  const differ = Object.entries(fz.checker_B).filter(([f, h]) => hex(bytes(NN + '/rv/' + f)) !== h).map(([f]) => f);
  o.c1 = { K, runExit0: /every step exited as required: exit 0$/.test(lastLine(a7)), frozenB: { files: Object.keys(fz.checker_B).length, differ },
    frozenStdout: { primary: text(CB + '/out-primary/frozen.stdout').trim(), cells: text(CB + '/out-cells/frozen.stdout').trim() } };

  // check 2: every circuit of the 14 cells REFUTED at 1/2 in B's own lines, and B's run-wide file
  let fits = 0, pass = 0;
  for (const c of CELLS) for (const l of lines(CB + '/out-cells/' + c + '/standings-b.jsonl')) { fits++; const h = (l.standings || []).find((s) => s.r === HALF); if (l.check2 === 'PASS' && h && h.standing === 'REFUTED') pass++; }
  const rw = json(CB + '/out-cells/runwide-check2-b.json');
  o.c2 = { fits, passAtHalf: pass, primary: prim.check2.REFUTED, runWide: { circuits: rw.circuits, refutedAtHalf: rw.refuted_at_half, notRefuted: rw.not_refuted } };

  // check 3: B's classifier on PREREG-CIRC's hand circuits (run-circ.sh, after amendment 1) and on A's (run-a.sh)
  const rc = text(CB + '/logs/run-circ.log');
  const cc = /circ-controls: (\d+) controls, (\d+) failure\(s\); exit (\d+)/.exec(rc);
  const ra = text(CB + '/logs/run-a.log');
  const cs = text(CB + '/out-circ/circ-controls.stdout').split('\n');
  o.c3 = { controls: cc ? Number(cc[1]) : null, failures: cc ? Number(cc[2]) : null, exit: cc ? Number(cc[3]) : null,
    runCircExit0: /run-circ\.sh: every step exited as required: exit 0$/.test(lastLine(rc)),
    runAExit0: /run-a\.sh: every step exited as required: exit 0$/.test(lastLine(ra)),
    stdoutOk: cs.filter((l) => l.startsWith('ok ')).length, stdoutOther: cs.filter((l) => l.trim() && !l.startsWith('ok ') && !/^circ-controls: \d+ controls, 0 failure\(s\); exit 0$/.test(l)).length };

  // check 4: the frozen checker's verdict on side A's moved circuit (r = 1/8 reading), the witness re-checked here
  const C4 = MX + '/XOR-2_r3-8.attempt-1/XOR-2_r3_8/side-a/check4-eighth-1/move-2';
  const moved = JSON.parse(text(C4 + '/moved-export.json'));
  const parent = JSON.parse(text(MX + '/XOR-2_r3-8.attempt-1/XOR-2_r3_8/runs/XOR-2_s1038170283/export.json'));
  const u0 = (u) => JSON.stringify(Object.assign({}, u, { c: null }));
  const onlyBias = moved.n === parent.n && JSON.stringify(moved.units.slice(1)) === JSON.stringify(parent.units.slice(1)) && u0(moved.units[0]) === u0(parent.units[0]);
  const shift = sub(parseQ(moved.units[0].c), parseQ(parent.units[0].c));
  const bl = lines(C4 + '/b-check4.jsonl');
  const refd = [];
  for (const c of lines(C4 + '/check4.certs.jsonl')) {
    if (c.cert.verdict !== 'REFUTED') continue;
    const q = c.cert.query, v = q.x.map(Number), b = bl.find((x) => x.id === c.id);
    refd.push({ vertex: v, witness: c.cert.witness, rechecked: refutes(moved, v, q.eps, c.cert.witness) && q.label === par(v), bAccepts: !!(b && b.result === 'ACCEPT' && b.verdict === 'REFUTED') });
  }
  o.c4 = { radius: '1/8', bLines: bl.length, bAllAccept: bl.every((x) => x.result === 'ACCEPT'), refuted: refd,
    movedOnlyGate1Bias: onlyBias, biasShift: shift.n + '/' + shift.d,
    checkerFormControl: cs.some((l) => l.startsWith('ok ') && l.includes('(check 4 form)')) };

  // check 5: the matrix's fidelity count (the primary's manifest) and the planted mutations, which ran in the smoke
  const man = json(MX + '/XOR-2_r3-8.attempt-1/XOR-2_r3_8/manifest.json');
  const mut = {};
  for (const a of ['attempt-1', 'attempt-2']) {
    const L = text(NN + '/circ/smoke/' + a + '/smoke.log').split('\n');
    mut[a] = ['M1', 'M2', 'M3'].filter((m) => L.some((l) => l.startsWith(m + ' (') && l.endsWith('-> fired')));
  }
  o.c5 = { manifestFidelityPass: man.counts.fidelity_PASS, manifestFidelityRefused: man.counts.fidelity_REFUSED, fits: man.counts.fits,
    mutationsFiredInSmoke: mut, mutationsInMatrixRun: 'none: run_matrix.py ran fidelity.py check only' };

  // check 6: B's count rule at its edges (circ-controls.stdout) and the command lines at R = 50 and R = 10
  const six = cs.filter((l) => /check6/.test(l));
  o.c6 = { lines: six.length, ok: six.filter((l) => l.startsWith('ok ')).length,
    cliR50: /count_b: R = 50 of 100; S\+ CERTIFIED; S- REFUTED; reading S\+/.test(rc), cliR10: /count_b: R = 10 of 100; S\+ REFUTED; S- CERTIFIED; reading S-/.test(rc) };

  // check 7: the training-set half (the smoke's data-red step) and the seed-file half, the two files compared byte by byte
  const dred = {};
  for (const a of ['attempt-1', 'attempt-2']) dred[a] = text(NN + '/circ/smoke/' + a + '/smoke.log').split('\n').filter((l) => l.startsWith('red control fired: one byte changed in ') && / -> refused \(/.test(l)).length;
  const pin = bytes(NN + '/circ/seeds-circ.json'), cp = bytes(NN + '/circ/controls-check7-seedfile/seeds-circ.one-byte-changed.json');
  let nd = Math.abs(pin.length - cp.length);
  for (let i = 0; i < Math.min(pin.length, cp.length); i++) if (pin[i] !== cp[i]) nd++;
  const l7 = text(NN + '/circ/controls-check7-seedfile/check7-seedfile.log');
  o.c7 = { trainingSet: dred, seedFile: { differingBytes: nd, pinned: hex(pin), copy: hex(cp), refusedData: /refused \(data\): seeds-circ\.json sha256 differs/.test(l7),
    exit1: /exit=1;/.test(l7), fired: /FIRED\.\s*$/.test(l7) } };

  // check 8: the frozen checker rejects the tampered certificates RC4, RC6-RC9 (calibration attempt 7)
  const rcs = {};
  for (const n of ['RC4', 'RC6', 'RC7', 'RC8', 'RC9']) {
    const seg = a7.split('start red-' + n + ': ')[1] || '';
    const e = stepExit(a7, 'red-' + n);
    rcs[n] = { rejects: (seg.split(/\n\S+ end red-/)[0].match(/^\s+REJECT /mg) || []).length, exit: e ? e.exit : null, asRequired: !!(e && e.asRequired) };
  }
  o.c8 = rcs;

  // B's decision files: amendment 1 changed match_b.js only
  const now = sumsFile(CB + '/SHA256SUMS-CIRC', CB), then = sumsFile(CB + '/SHA256SUMS-CIRC-attempt-1', CB);
  const dec = {};
  for (const f of ['circ_b.js', 'circuit_b.js', 'match_b.js', 'count_b.js']) dec[f] = { now: (now.get(CB + '/' + f) || '').slice(0, 8), asWritten: (then.get(CB + '/' + f) || '').slice(0, 8), file: hex(bytes(CB + '/' + f)).slice(0, 8) };
  o.d1 = { decision: dec, fixedOnRuns: { primary: text(CB + '/out-primary/decision-files-fixed.stdout').trim().split('\n').length, cells: text(CB + '/out-cells/decision-files-fixed.stdout').trim().split('\n').length } };

  // the order: B's extension written after the seal and before the first training; B counted before it compared
  const t0 = (log) => (/^(\S+Z) /.exec(log) || [])[1];
  const pl = text(CB + '/logs/run-primary.log');
  const firstTrain = man.phases.data[0];
  o.s1 = { seal: SEAL, bWrittenAt: t0(text(CB + '/logs/run-circ-attempt-1.log')), firstTraining: firstTrain,
    bBetweenSealAndTraining: t0(text(CB + '/logs/run-circ-attempt-1.log')) > SEAL && t0(text(CB + '/logs/run-circ-attempt-1.log')) < firstTrain,
    primaryCountedBeforeCompared: pl.indexOf(' end b-side: exit 0') > 0 && pl.indexOf(' end b-side: exit 0') < pl.indexOf(' start compare: '),
    runPrimaryExit0: /run-primary\.sh: every step exited as required: exit 0$/.test(lastLine(pl)),
    runCellsExit0: /run-cells\.sh: every step exited as required: exit 0$/.test(lastLine(text(CB + '/logs/run-cells.log'))) };
  return o;
}

// ---- the 14 cells, no verdict ----------------------------------------------------------------------------------------
function cells() {
  const out = {};
  for (const c of CELLS) {
    const r = /_r(\d+)-(\d+)$/.exec(c).slice(1).join('/');
    const inner = c.replace(/_r(\d+)-(\d+)$/, '_r$1_$2');
    const fitState = {}, atR = {};
    let rech = 0, refd = 0, half = 0, constOut = 0;
    for (const l of lines(CB + '/out-cells/' + c + '/standings-b.jsonl')) {
      const ex = MX + '/' + c + '.attempt-1/' + inner + '/runs/' + l.fit_dir + '/export.json';
      const eb = bytes(ex);
      const net = JSON.parse(eb.toString('utf8'));
      const s = (l.standings || []).find((x) => x.r === r) || {};
      atR[l.id] = s.standing;
      fitState[l.id] = l.fit;
      if (s.standing === 'REFUTED') { refd++; if (hex(eb) === l.export_sha256 && refutes(net, s.vertex, r, s.witness)) rech++; }
      const h = (l.standings || []).find((x) => x.r === HALF);
      if (l.check2 === 'PASS' && h && h.standing === 'REFUTED') half++;
    }
    const classes = {};
    let M = 0;
    for (const m of lines(CB + '/out-cells/' + c + '/match-b.jsonl')) {
      const vf = m.vertex_functions || [];
      if (vf.length && new Set(vf[vf.length - 1].table).size === 1) constOut++;
      if (atR[m.id] !== 'CERTIFIED') continue;
      classes[m.class] = (classes[m.class] || 0) + 1;
      if (/^MATCH/.test(m.class)) M++;
    }
    const d = decide(atR, fitState);
    const cb = json(CB + '/out-cells/' + c + '/count-b.json');
    out[c] = { R: d.R, M, classesAmongCertifiedB: classes, refutedAtR: refd, refutationsRecheckedAtR: rech, check2RefutedAtHalf: half,
      intervalSideB: cb.ci.interval_outward, countFileAgrees: cb.R === d.R && cb.N === Object.keys(atR).length,
      outputConstantOnVertices: constOut };
  }
  const og = lines(CB + '/out-cells/onegate-side-by-side.jsonl');
  const side = {};
  for (const l of og) { const k = 'A ' + l.a_class + ' / B ' + l.b_class; side[k] = (side[k] || 0) + 1; }
  const cmpc = lines(CB + '/out-cells/compare-cells.jsonl');
  const prim1 = lines(CB + '/out-cells/XOR-2_r3-8/standings-b.jsonl'), prim2 = lines(CB + '/out-primary/standings-b.jsonl');
  return { cells: out,
    oneGateA: og.filter((l) => l.a_class === 'ONE-GATE').map((l) => l.cell + '_s' + l.fit.split('_s')[1]).sort(),
    oneGateSideBySide: { cell: [...new Set(og.map((l) => l.cell))], fits: og.length, pairs: side },
    compareCells: { cells: cmpc.length, Ragree: cmpc.filter((x) => x.R_a === x.R_b).length, Magree: cmpc.filter((x) => x.M_a === x.M_b).length,
      otherThanOneGate: cmpc.reduce((s, x) => s + x.disagreements_other_than_known, 0) },
    primaryRerunInCellsSame: JSON.stringify(prim1.map((l) => [l.id, l.standings.map((s) => s.standing)])) === JSON.stringify(prim2.map((l) => [l.id, l.standings.map((s) => s.standing)])) };
}

// ---- every file read, against the list that names it ----------------------------------------------------------------
function rehash(read) {
  const lists = [[CB + '/SHA256SUMS-CIRC', CB], [CB + '/out-cells/a-inputs.sha256', MX], [MX + '/INVENTORY-XOR-2_r3-8.sha256', MX],
    [NN + '/circ/SHA256SUMS', NN + '/circ'], [NN + '/rv/SHA256SUMS', NN + '/rv'], [CB + '/SHA256SUMS', CB]];
  const names = new Map();
  for (const [f, base] of lists) for (const [p, h] of sumsFile(f, base)) if (!names.has(p)) names.set(p, [h, basename(f)]);
  const by = {}, mism = [], unlisted = [];
  for (const [p, h] of [...read.entries()].sort()) {
    const n = names.get(p);
    if (!n) { unlisted.push(p); continue; }
    by[n[1]] = (by[n[1]] || 0) + 1;
    if (n[0] !== h) mism.push(p);
  }
  return { files: read.size, byList: by, mismatched: mism, unlisted };
}

// ---- this reader's red controls ---------------------------------------------------------------------------------------
function plant(rel, edit, part) {
  const d = mkdtempSync(join(tmpdir(), 'read-circ-b-'));
  try {
    const p = join(d, basename(rel));
    copyFileSync(join(ROOT, rel), p);
    writeFileSync(p, edit(readFileSync(p, 'utf8')));
    swap.set(rel, p);
    seen.clear();
    return part();
  } finally { swap.delete(rel); rmSync(d, { recursive: true, force: true }); }
}
const firstLine = (f) => (t) => { const L = t.split('\n'); const i = L.findIndex((l) => l.trim()); L[i] = f(L[i]); return L.join('\n'); };
const editStanding = (r, f) => firstLine((l) => { const o = JSON.parse(l); o.standings = o.standings.map((s) => (s.r === r ? f(s) : s)); return JSON.stringify(o); });
function red(base) {
  const P = CB + '/out-primary';
  const id = 'XOR-2_r3-8_s101806996';
  const o = {};
  let p = plant(P + '/standings-b.jsonl', editStanding('3/8', (s) => ({ r: '3/8', by: 'certificates', checked: 4, standing: 'CERTIFIED', reason: 'planted' })), primary);
  o.certifiedAboveRefuted = { plantedIn: 'out-primary/standings-b.jsonl', standing38: p.ladder[id]['3/8'], refusedControl: p.refusedControl, Splus: p.Splus.holds, Sminus: p.Sminus.holds };
  const plusOne = (x) => { const q = add(parseQ(x), ONE); return q.d === 1n ? String(q.n) : q.n + '/' + q.d; };
  p = plant(P + '/standings-b.jsonl', editStanding('1/4', (s) => Object.assign({}, s, { witness: [plusOne(s.witness[0]), s.witness[1]] })), primary);
  o.witnessMovedOutside = { plantedIn: 'out-primary/standings-b.jsonl', witnessesWrongAsClaimed: p.witnessesWrongAsClaimed, witnessesClaimed: p.witnessesClaimed, problems: p.problems.length > 0 };
  p = plant(P + '/inputs/XOR-2_s101806996.json', (t) => { const o2 = JSON.parse(t); o2.export_text = o2.export_text.replace('"c":"', '"c":"-'); return JSON.stringify(o2); }, primary);
  o.exportNotAsHashed = { plantedIn: 'out-primary/inputs/XOR-2_s101806996.json', exportsAsHashed: p.exportsAsHashed };
  p = plant(P + '/count-b.json', (t) => t.replace('"R": 0,', '"R": 1,'), primary);
  o.countFileSaysOne = { plantedIn: 'out-primary/count-b.json', R: p.R, agrees: p.countFileSideB.agrees };
  p = plant(P + '/standings-b.jsonl', firstLine((l) => { const x = JSON.parse(l); x.check2 = 'FAIL'; x.standings = x.standings.map((s) => (s.r === HALF ? { r: HALF, by: 'certificates', checked: 4, standing: 'CERTIFIED' } : s)); return JSON.stringify(x); }), primary);
  o.certifiedAtHalf = { plantedIn: 'out-primary/standings-b.jsonl', refutedAtHalf: p.check2.REFUTED, Splus: p.Splus.holds, Sminus: p.Sminus.holds };
  let c = plant(NN + '/rv/FROZEN.json', (t) => t.replace('"../checkb/rat.js": "05', '"../checkb/rat.js": "15'), () => controls(base.primary));
  o.frozenHashChanged = { plantedIn: 'rv/FROZEN.json', differ: c.c1.frozenB.differ };
  c = plant(CB + '/logs/run-circ.log', (t) => t.replace('circ-controls: 88 controls, 0 failure(s); exit 0', 'circ-controls: 88 controls, 1 failure(s); exit 1'), () => controls(base.primary));
  o.circControlFails = { plantedIn: 'logs/run-circ.log', failures: c.c3.failures };
  c = plant(CB + '/logs/run-attempt-7.log', (t) => t.replace(/end red-RC8: exit 1 \(as required\)/, 'end red-RC8: exit 0'), () => controls(base.primary));
  o.rc8NotRejected = { plantedIn: 'logs/run-attempt-7.log', RC8: c.c8.RC8 };
  c = plant(NN + '/circ/smoke/attempt-2/smoke.log', (t) => t.replace(/^(M2 \(.*)-> fired$/m, '$1-> not fired'), () => controls(base.primary));
  o.smokeM2NotFired = { plantedIn: 'circ/smoke/attempt-2/smoke.log', attempt2: c.c5.mutationsFiredInSmoke['attempt-2'] };
  c = plant(MX + '/XOR-2_r3-8.attempt-1/XOR-2_r3_8/side-a/check4-eighth-1/move-2/check4.certs.jsonl', (t) => t.split('\n').map((l) => (l.includes('"verdict": "REFUTED"') ? l.replace('"witness": ["7/8", "1/8"]', '"witness": ["7/8", "9/8"]') : l)).join('\n'), () => controls(base.primary));
  o.check4WitnessOutside = { plantedIn: 'check4-eighth-1/move-2/check4.certs.jsonl', rechecked: c.c4.refuted.map((x) => x.rechecked) };
  seen.clear();
  return o;
}

function main() {
  seen.clear();
  const out = { primary: primary() };
  out.controls = controls(out.primary);
  const cl = cells();
  out.cells = cl.cells;
  out.oneGateA = cl.oneGateA;
  out.oneGateSideBySide = cl.oneGateSideBySide;
  out.compareCells = cl.compareCells;
  out.primaryRerunInCellsSame = cl.primaryRerunInCellsSame;
  out.cellsRM = Object.fromEntries(Object.entries(cl.cells).map(([k, v]) => [k, { R: v.R, M: v.M, check2RefutedAtHalf: v.check2RefutedAtHalf }]));
  out.cellsAllRefutationsRechecked = Object.values(cl.cells).every((v) => v.refutedAtR === v.refutationsRecheckedAtR && v.R + v.refutedAtR === 100);
  out.cellsAllCountFilesAgree = Object.values(cl.cells).every((v) => v.countFileAgrees);
  out.files = rehash(new Map(seen));
  out.ruleEdges = edges();
  out.readerRed = red(out);
  out.reader = 'B: side B of PREREG-CIRC (checker B\'s files under code/checkb), read by read_circ_b.mjs';
  process.stdout.write(JSON.stringify(sortKeys(out)) + '\n');
}
function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') { const o = {}; for (const k of Object.keys(v).sort()) o[k] = sortKeys(v[k]); return o; }
  return v;
}
main();
