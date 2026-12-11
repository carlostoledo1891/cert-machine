// read_b5.mjs — method B of corpus/neuron-allen/lane5.plan.json, the fifth record of the neuron-allen lane
// (certs/neuron-allen-5.json): corpus/neuron-allen/PREREG-3.md, Part A (items G1–G8, G10) and Part B (items B1–B5),
// the HOL4 side and the second implementation of G10.
//
// It decides nothing. It reads:
//   - the logs instruments/neuron-allen/hol4/window/run.sh and hol4/branch/run.sh wrote in window/check and
//     branch/check (HOL4 trindemossen-2-v10 with Poly/ML 5.9.2, each run once on the Mac on 2026-12-11, window
//     01:17:48Z–01:19:16Z, branch 01:18:29Z–01:22:42Z): the sources re-hashed against each check/SHA256SUMS, HOL4's
//     commit beside the one the lane's second record ran (hol4/check/hol4-version.txt), the clean builds, the tag
//     checks (tagcheck.sml: every theorem's oracles, axioms, hypotheses), the statement checks (stmtcheck.sml: every
//     item, red witness, red negation and definition held by term identity to a second writing from the PREREG) and
//     their red controls (RC8, RB10);
//   - for each item its HOL4 theorems with their tags and statement-check status, the statement as HOL4 printed it,
//     and the numeric constants of that statement as exact rationals (0 and 1 left out, signs dropped, as in method A);
//   - each red control as the HOL4 side ran it: the variant's build (it must fail, by a tactic failure on the
//     variant's own theorem), the variant's proof compared line by line with the item's own proof in the item's
//     script, the variant's negation and its witness (red/neg: built, tag checked, statement as written); the cheats
//     (RC7, RB9) caught by the tag check;
//   - the writer's own change to the window statement check after the proofs began: the copy kept as written before
//     any proof (check/attempts/001-stmtcheck-before-proofs.sml, its sha256 in 001-...txt), the lines that differ
//     from the file run, and the run of the copy as sealed (check/attempts/026-stmtcheck-as-sealed-*.out);
//   - G10's second implementation, as copied unchanged into corpus/neuron-allen/window/g10/impl2 (out.json, g10.mjs),
//     its pins (PREREG-3 held to its sealed bytes, the file before its '## Amendments' heading), and what its README
//     says it read, held to G10's separation clause as sealed ('from this file alone') and under PREREG-3 Amendment 1;
//   - its own red controls, run live: a copy of the check folders (and of impl2) with one planted failing line.
// HOL4 is not run here and g10.mjs is not run here. Method A (read_a5.py, Python) reads the Lean side and G10's first
// implementation apart; the two share no code.
// Written 2026-12-11 by Claude (the AI model). MIT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HOL = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4');
const PART = { window: path.join(HOL, 'window'), branch: path.join(HOL, 'branch') };
const G10 = path.join(ROOT, 'corpus', 'neuron-allen', 'window', 'g10', 'impl2');
const LANE2_VERSION = path.join(HOL, 'check', 'hol4-version.txt');
const PREREG3 = path.join(ROOT, 'corpus', 'neuron-allen', 'PREREG-3.md');
const DATA_PINS = path.join(ROOT, 'corpus', 'neuron-allen', 'DATA-PINS.json');
const PREREG1 = path.join(ROOT, 'corpus', 'neuron-allen', 'PREREG.md');
/* the PREREG item and the HOL4 theorems that state it: G1(a) over rat and over real (the PREREG asks for both in
   HOL4), every other item of Part A over rat, Part B over real */
const THEOREMS = {
  G1a: ['window.G1a', 'window.G1a_real'], G1b: ['window.G1b'],
  G2a: ['window.G2a'], G2b: ['window.G2b'], G2c: ['window.G2c'], G2d: ['window.G2d'], G2e: ['window.G2e'],
  G3a: ['window.G3a'], G3b: ['window.G3b'], G3c: ['window.G3c'], G3d: ['window.G3d'],
  G4a: ['window.G4a'], G4b: ['window.G4b'], G5a: ['window.G5a'], G5b: ['window.G5b'], G5c: ['window.G5c'], G5d: ['window.G5d'],
  G6a: ['window.G6a'], G6b: ['window.G6b'], G6c: ['window.G6c'], G7a: ['window.G7a'], G7b: ['window.G7b'], G7c: ['window.G7c'],
  G8a: ['window.G8a'], G8b: ['window.G8b'], G8c: ['window.G8c'], G8d: ['window.G8d'],
  B1a: ['branch.B1a'], B1b: ['branch.B1b'], B2a: ['branch.B2a'], B2b: ['branch.B2b'], B3: ['branch.B3'], B4: ['branch.B4'],
  B5a: ['branch.B5a'], B5b: ['branch.B5b'], B5c: ['branch.B5c'], B5d: ['branch.B5d'], B5e: ['branch.B5e'],
};
/* the red controls run in HOL4: folder, the variant's theorem, the item's theorem whose proof it runs, its negation */
const RED = {
  RC1: ['window', 'rc1', 'G2a_le', 'G2a'], RC3: ['window', 'rc3', 'G4b_plus1', 'G4b'], RC4: ['window', 'rc4', 'G4b_minus1', 'G4b'],
  RC5i: ['window', 'rc5i', 'G5a_plus1', 'G5a'], RC5ii: ['window', 'rc5ii', 'G5a_shift', 'G5a'], RC6: ['window', 'rc6', 'sdk_inv_bad', 'sdk_inv'],
  RC10: ['window', 'rc10', 'G7a_old', 'G7a'],
  RB1: ['branch', 'rb1', 'B1b_2bit', 'B1b'], RB2: ['branch', 'rb2', 'B1a_noconv', 'B1a'], RB3: ['branch', 'rb3', 'B2a_or44', 'B2a'],
  RB4: ['branch', 'rb4', 'B4_plus1', 'B4'], RB5: ['branch', 'rb5', 'B3_43', 'B3'], RB6: ['branch', 'rb6', 'B5b_naive', 'B5b'],
  RB7: ['branch', 'rb7', 'B5a_nosign', 'B5a'], RB8: ['branch', 'rb8', 'B5d_le', 'B5d'],
};
const SCRIPT = { window: 'windowScript.sml', branch: 'branchScript.sml' };
const THEORIES = { window: ['windowTheory', 'windowrealTheory'], branch: ['branchTheory'] };

const slurp = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
const sha = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch { return null; } };
/* the integer after the one line that begins with the prefix: null when no line, or more than one, does */
function exitAfter(t, prefix) {
  const hits = t.split('\n').filter((l) => l.startsWith(prefix));
  if (hits.length !== 1) return null;
  const m = /^(-?\d+)/.exec(hits[0].slice(prefix.length));
  return m ? Number(m[1]) : null;
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
/* p/q in lowest terms as Python's Fraction prints it */
function lowest(p, q) {
  const neg = (p < 0n) !== (q < 0n);
  p = p < 0n ? -p : p; q = q < 0n ? -q : q;
  const g = gcd(p, q) || 1n;
  p /= g; q /= g;
  return (neg && p !== 0n ? '-' : '') + (q === 1n ? String(p) : p + '/' + q);
}
function literal(s) {
  const [i, f = ''] = s.split('.');
  return [BigInt(i + f), 10n ** BigInt(f.length)];
}
/* the numeric constants of a printed statement, exact, distinct, ascending, without 0 and 1 */
function constantsOf(stmt) {
  const seen = new Map();
  for (const m of stmt.matchAll(/(?<![\w.])(\d+(?:\.\d+)?)(?:\s*\/\s*(\d+))?(?![\w.])/g)) {
    let [p, q] = literal(m[1]);
    if (m[2] !== undefined) q *= BigInt(m[2]);
    const key = lowest(p, q);
    if (key === '0' || key === '1') continue;
    seen.set(key, [p, q]);
  }
  return [...seen.entries()].sort((x, y) => { const d = x[1][0] * y[1][1] - y[1][0] * x[1][1]; return d < 0n ? -1 : d > 0n ? 1 : 0; }).map((e) => e[0]);
}
/* THM lines of a tag-check printout: name -> tag; a name printed twice is not read (null) */
function tags(t) {
  const out = {};
  for (const l of t.split('\n')) {
    const f = l.split('\t');
    if (f[0] !== 'THM' || f.length !== 6) continue;
    const tag = { oracles: f[2].replace(/^oracles=/, ''), axioms: Number(f[3].replace(/^axioms=/, '')), hyps: Number(f[4].replace(/^hyps=/, '')), status: f[5] };
    out[f[1]] = f[1] in out ? null : tag;
  }
  return out;
}
/* STATEMENT blocks of a statement-check printout: name -> { status, printed } */
function statements(t) {
  const out = {};
  const lines = t.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].split('\t');
    if (f[0] !== 'STATEMENT' || f.length !== 3) continue;
    const body = [];
    for (let j = i + 1; j < lines.length && lines[j].trim() !== '' && !lines[j].startsWith('STATEMENT\t'); j++) body.push(lines[j].trim());
    out[f[1]] = f[1] in out ? null : { status: f[2], printed: body.join(' ').replace(/^⊢\s*/, '') };
  }
  return out;
}
/* the lines between "Proof" and "QED" of a named theorem in an SML script, trimmed, blanks dropped */
function proofOf(src, name) {
  const at = src.indexOf('Theorem ' + name + ':');
  if (at < 0) return null;
  const p = src.indexOf('\nProof\n', at), q = src.indexOf('\nQED', at);
  return p < 0 || q < 0 || q < p ? null : src.slice(p + 7, q).split('\n').map((l) => l.trim()).filter(Boolean);
}
const sameLines = (a, b) => a !== null && b !== null && a.length === b.length && a.every((l, i) => l === b[i]);
/* the summary.txt of a run: its rows by name, its times, its exit */
function summary(t) {
  const rows = {};
  for (const l of t.split('\n')) { const f = l.split('\t'); if (f.length === 4 && f[1].startsWith('exit=')) rows[f[0]] = { exit: f[1].slice(5), expected: f[2].slice(9), as: f[3] }; }
  const a = /^started (\S+)$/m.exec(t), b = /^finished (\S+)$/m.exec(t);
  return { started: a ? a[1] : null, finished: b ? b[1] : null, exit: exitAfter(t, 'run exit='), rows: Object.keys(rows).length,
    allAsExpected: Object.keys(rows).length > 0 && Object.values(rows).every((r) => r.as === 'as-expected') };
}
/* the SML text with its comments removed, as lines, blanks dropped (comments do not nest in these files) */
const codeLines = (t) => t.replace(/\(\*[\s\S]*?\*\)/g, '').split('\n').map((l) => l.trimEnd()).filter((l) => l.trim());

function readPart(name, check) {
  const dir = PART[name];
  const sums = slurp(check, 'SHA256SUMS').split('\n').filter(Boolean).map((l) => { const i = l.indexOf('  '); return [l.slice(i + 2), l.slice(0, i)]; });
  let sourcesMatch = sums.length > 0;
  for (const [f, h] of sums) sourcesMatch = sourcesMatch && sha(path.join(dir, f)) === h;
  const version = slurp(check, 'hol4-version.txt').split('\n')[0];
  const build = slurp(check, 'build.out'), tc = slurp(check, 'tagcheck.out'), sc = slurp(check, 'stmtcheck.out'), scr = slurp(check, 'stmtcheck-red.out');
  const T = tags(tc), S = statements(sc);
  const counted = /^theorems checked: (\d+) in (.+)$/m.exec(tc);
  const tagValues = Object.values(T);
  const stmtSummary = /^stmtcheck: (\d+) statements, (\d+) not as written$/m.exec(sc);
  const built = [...build.matchAll(/^(\w+Theory)\s.*\(\d+s\)\s+\[\d+\/\d+\]\s+OK$/gm)].map((m) => m[1]).sort();
  const part = {
    version, sameAsLane2: version === fs.readFileSync(LANE2_VERSION, 'utf8').split('\n')[0],
    sourcesChecked: sums.map((s) => s[0]).sort(), sourcesMatch,
    buildExit: exitAfter(build, 'holmake exit='), built, builtItems: THEORIES[name].every((t) => built.includes(t)),
    tagcheck: {
      exit: exitAfter(tc, 'tagcheck exit='), processExit: exitAfter(tc, 'tagcheck process exit='),
      theoremsChecked: counted ? Number(counted[1]) : null, theories: counted ? counted[2] : null, lines: tagValues.length,
      allOk: tagValues.length > 0 && tagValues.every((x) => x && x.oracles === 'DISK_THM' && x.axioms === 0 && x.hyps === 0 && x.status === 'ok') && counted !== null && Number(counted[1]) === tagValues.length,
      oracles: [...new Set(tagValues.filter(Boolean).flatMap((x) => x.oracles.split(',')))].sort(),
      complete: counted !== null && Number(counted[1]) === tagValues.length && tagValues.every((x) => x !== null),
    },
    stmtcheck: {
      exit: exitAfter(sc, 'stmtcheck exit='), processExit: exitAfter(sc, 'stmtcheck process exit='),
      statements: stmtSummary ? Number(stmtSummary[1]) : null, notAsWritten: stmtSummary ? Number(stmtSummary[2]) : null,
      complete: stmtSummary !== null && Object.values(S).every((x) => x !== null) && Object.keys(S).length === Number(stmtSummary[1]),
    },
    stmtcheckRed: {
      exit: exitAfter(scr, 'stmtcheck exit='), processExit: exitAfter(scr, 'stmtcheck red process exit='),
      differs: Object.entries(statements(scr)).filter(([, s]) => s && s.status === 'DIFFERS').map(([n]) => n).sort(),
    },
    run: summary(slurp(check, 'summary.txt')),
  };
  part.together = part.sourcesMatch && part.buildExit === 0 && part.builtItems && part.tagcheck.complete && part.stmtcheck.complete;
  return { part, T, S };
}

/* PREREG-3 as sealed: the bytes before the '## Amendments' heading that Amendment 1 appended (all of them if none) */
function sealedPrereg3() {
  let b;
  try { b = fs.readFileSync(PREREG3); } catch { return null; }
  const at = b.lastIndexOf('\n## Amendments\n');
  return crypto.createHash('sha256').update(at < 0 ? b : b.subarray(0, at)).digest('hex');
}
/* G10's separation clause. As sealed: written apart, "from this file alone". Under Amendment 1: "from this file and
   the inputs and readings it names (decider A's amended bracket in RESULTS-A.jsonl, the lane's readings R1-R14, the
   lane's data pins), never opening the other implementation's folder". By file name: LISTED holds the three in the
   amendment's parentheses and PREREG.md (its Amendment 1 is the bracket G10 names); OK adds the format of the pinned
   sweep files (SWEEPS-SCHEMA.md and fetch_allen.py's decoder), read here as part of the lane's data pins. */
const LISTED = ['RESULTS-A.jsonl', 'decider_a.py', 'DATA-PINS.json', 'PREREG.md'];
const OK = LISTED.concat(['SWEEPS-SCHEMA.md', 'fetch_allen.py']);
function separationOf(dir) {
  let md = '';
  try { md = slurp(dir, 'README.md'); } catch { /* no README: nothing said, nothing admitted */ }
  /* the README's own account: the sentence 'What I read.' up to 'I read no other part' */
  const m = md.match(/\*\*What I read\.\*\*([\s\S]*?)I read no other part/);
  const named = m ? [...m[1].matchAll(/[A-Za-z0-9_./-]+\.(?:md|json|jsonl|py|mjs)\b/g)].map((x) => x[0].split('/').pop()) : null;
  const beyond = named === null ? null : [...new Set(named)].filter((f) => f !== 'PREREG-3.md').sort();
  const opened = !/I did not open `g10-impl1\/`/.test(md);
  return {
    readBeyondThisFile: beyond, otherFolderOpened: opened,
    asSealed: { met: Array.isArray(beyond) && beyond.length === 0 && !opened },
    asAmended: {
      met: Array.isArray(beyond) && !opened && beyond.every((f) => OK.includes(f)),
      notAdmitted: Array.isArray(beyond) ? beyond.filter((f) => !OK.includes(f)) : null,
      beyondTheNamedList: Array.isArray(beyond) ? beyond.filter((f) => !LISTED.includes(f)) : null,
    },
  };
}

function readG10(dir) {
  let o;
  try { o = JSON.parse(slurp(dir, 'out.json')); } catch { return { read: false }; }
  const ins = o.inputs || {};
  const sealed = sealedPrereg3();
  const pins = {
    program: !!o.program && o.program.sha256 === sha(path.join(dir, 'g10.mjs')),
    prereg3: !!ins.prereg3 && sealed !== null && ins.prereg3.sha256 === sealed,
    dataPins: !!ins.data_pins && ins.data_pins.sha256 === sha(DATA_PINS),
    prereg: !!ins.prereg && ins.prereg.sha256 === sha(PREREG1),
  };
  const c = o.counts || {};
  const by = (f) => Object.fromEntries(['human', 'mouse'].map((s) => [s, f(c[s] || {})]));
  const ctl = Array.isArray(o.controls) ? o.controls : [];
  const L = o.lists || {};
  const ids = (xs) => (Array.isArray(xs) ? xs.map((x) => [x.species ?? null, typeof x === 'number' ? x : x.model_id ?? x.model ?? null]) : null);
  const separation = separationOf(dir);
  const r = {
    read: true, pins, pinsMatch: Object.values(pins).every(Boolean), prereg3Sealed: sealed, separation, inputHashesOk: o.input_hashes_ok === true && Array.isArray(o.hash_mismatches) && o.hash_mismatches.length === 0,
    /* the planted-failure controls must fire; C3's calibration row (the right rounding direction) must pass */
    controls: ctl.map((x) => [x.id, x.species ?? null, x.fired, x.passes ?? null]),
    controlsFired: o.controls_all_fired === true && ctl.length === 14 && ctl.every((x) => (x.id === 'C3-calibration-right-direction' ? x.passes === true && x.violations === 0 : x.fired === true)),
    i: by((s) => ({ brackets: s.brackets_formed ?? null, eqL: s.i_thetaG_eq_L ?? null, eqU: s.i_thetaG_eq_U ?? null })),
    ii: by((s) => ({ modelsInGap: s.ii_models_with_amplitude_in_gap ?? null, sweepsInGap: s.ii_sweeps_in_gap ?? null, sweepsExamined: s.ii_sweeps_examined ?? null, undecided: s.ii_sweeps_undecided ?? null })),
    oldVerdicts: by((s) => { const v = s.old_verdicts_on_formed || {}; return { inside: v.inside ?? null, below: v.below ?? null, above: v.above ?? null }; }),
    outsideHyp: by((s) => (s.models != null && s.in_hyp != null ? s.models - s.in_hyp : null)),
    lists: { i: ids(L.endpoint_i), ii: ids(L.window_ii), undecided: ids(L.undecided_ii) },
    run: { started: o.started_utc ?? null, finished: o.finished_utc ?? null },
  };
  /* the counts the sealed clause admits: only those of an implementation written from PREREG-3 alone */
  if (separation.asSealed.met) r.fromThisFileAlone = { i: r.i, ii: r.ii, oldVerdicts: r.oldVerdicts, lists: r.lists };
  return r;
}

function read(checks, g10dir) {
  const W = readPart('window', checks.window), Bp = readPart('branch', checks.branch);
  const parts = { window: W, branch: Bp };
  const hol4 = { window: W.part, branch: Bp.part };
  const items = {};
  for (const [id, names] of Object.entries(THEOREMS)) {
    const { part, T, S } = parts[names[0].startsWith('window.') ? 'window' : 'branch'];
    const theorems = {};
    let ok = part.together;
    const printed = [];
    for (const n of names) {
      const t = T[n], s = S[n];
      theorems[n] = { oracles: t ? t.oracles : null, axioms: t ? t.axioms : null, hyps: t ? t.hyps : null, status: t ? t.status : null, statement: s ? s.status : null };
      ok = ok && !!t && t.oracles === 'DISK_THM' && t.axioms === 0 && t.hyps === 0 && t.status === 'ok' && !!s && s.status === 'as written';
      if (s) printed.push(n + ': ' + s.printed);
    }
    const whole = printed.length === names.length;
    items[id] = { theorems: names, tags: theorems, statement: whole ? printed.join(' | ') : null,
      constants: whole ? constantsOf(printed.map((p) => p.slice(p.indexOf(': ') + 2)).join(' ')) : null, proved: ok };
  }
  /* red controls */
  const red = {};
  for (const [rc, [p, folder, thm, item]] of Object.entries(RED)) {
    const check = checks[p];
    const b = slurp(check, 'red-' + folder + '-build.out');
    const v = proofOf(fs.readFileSync(path.join(PART[p], 'red', folder, (p === 'window' ? 'windowred' : 'branchred') + folder + 'Script.sml'), 'utf8'), thm);
    const own = proofOf(fs.readFileSync(path.join(PART[p], SCRIPT[p]), 'utf8'), item);
    const { T: NT, S } = { T: tags(slurp(check, 'red-neg-tagcheck.out')), S: parts[p].S };
    const neg = (n) => { const t = NT[(p === 'window' ? 'windowredneg.' : 'branchredneg.') + n], s = S[(p === 'window' ? 'windowredneg.' : 'branchredneg.') + n]; return { tag: t ? t.oracles + ' ' + t.status : null, statement: s ? s.status : null }; };
    const low = folder;
    red[rc] = {
      buildExit: exitAfter(b, 'red ' + folder + ' holmake exit='),
      tacticFailureOn: (/^Tactic failure proving "(\w+)"/m.exec(b) || [])[1] ?? null,
      variant: thm, item, proofSameAsItem: sameLines(v, own),
      variantOnly: v && own ? v.filter((l) => !own.includes(l)) : null,
      witness: neg(low + '_witness'), negation: neg(low + '_neg'),
    };
  }
  /* RC6: the variant replays two true proofs, sdk_inv (the loop invariant) and G6(a), which appeals to it; the build
     stops at the first. G6a_bad's proof is G6a's with q_sdk_def and sdk_inv renamed to the variant's */
  {
    const src = fs.readFileSync(path.join(PART.window, 'red', 'rc6', 'windowredrc6Script.sml'), 'utf8');
    const v = proofOf(src, 'G6a_bad'), own = proofOf(fs.readFileSync(path.join(PART.window, SCRIPT.window), 'utf8'), 'G6a');
    const renamed = v && v.map((l) => l.replace(/\bq_sdk_bad_def\b/g, 'q_sdk_def').replace(/\bsdk_inv_bad\b/g, 'sdk_inv'));
    red.RC6.g6a = { variant: 'G6a_bad', proofSameAsItemAfterRenaming: sameLines(renamed, own), renamedLines: v && own ? v.filter((l, i) => l !== own[i]).length : null };
  }
  /* RC2 is Lean only (the PREREG: HOL4's rational division by zero is not used as a witness); RC9 was dropped with G9 */
  red.RC2 = { notRunHere: !fs.existsSync(path.join(PART.window, 'red', 'rc2')) && /RC2 is Lean only/.test(fs.readFileSync(path.join(PART.window, 'run.sh'), 'utf8')) };
  for (const [rc, p, thm] of [['RC7', 'window', 'windowredcheat.G2a_le_cheat'], ['RB9', 'branch', 'branchredcheat.B4_plus1_cheat']]) {
    const cb = slurp(checks[p], 'red-cheat-build.out'), ct = slurp(checks[p], 'red-cheat-tagcheck.out');
    const CT = tags(ct);
    red[rc] = { buildExit: exitAfter(cb, 'red cheat holmake exit='), cheated: /\]CHEATED$/m.test(cb), tagcheckExit: exitAfter(ct, 'tagcheck exit='),
      caught: !!CT[thm] && CT[thm].oracles.split(',').includes('cheat') && CT[thm].status === 'BAD' };
  }
  for (const p of ['window', 'branch']) {
    const nb = slurp(checks[p], 'red-neg-build.out'), nt = slurp(checks[p], 'red-neg-tagcheck.out');
    const counted = /^theorems checked: (\d+) in/m.exec(nt);
    red['neg_' + p] = { buildExit: exitAfter(nb, 'red neg holmake exit='), tagcheckExit: exitAfter(nt, 'tagcheck exit='), theorems: counted ? Number(counted[1]) : null,
      allOk: Object.values(tags(nt)).length > 0 && Object.values(tags(nt)).every((x) => x && x.oracles === 'DISK_THM' && x.status === 'ok') };
  }
  /* the window statement check as the writer wrote it before any proof, and its run */
  const att = path.join(checks.window, 'attempts');
  const before = fs.readFileSync(path.join(att, '001-stmtcheck-before-proofs.sml'), 'utf8');
  const listed = /^([0-9a-f]{64})  window\/stmtcheck\.sml$/m.exec(slurp(att, '001-stmtcheck-before-proofs.txt'));
  const now = codeLines(fs.readFileSync(path.join(PART.window, 'stmtcheck.sml'), 'utf8')), was = codeLines(before);
  const asSealedOut = fs.readdirSync(att).filter((f) => /^026-stmtcheck-as-sealed-.*\.out$/.test(f));
  const sealedRun = asSealedOut.length === 1 ? slurp(att, asSealedOut[0]) : '';
  const ss = /^stmtcheck: (\d+) statements, (\d+) not as written$/m.exec(sealedRun);
  const battAtt = path.join(checks.branch, 'attempts');
  const bListed = /^([0-9a-f]{64})  branch\/stmtcheck\.sml$/m.exec(slurp(battAtt, '001-stmtcheck-before-proofs.txt'));
  const stmtcheckChange = {
    window: {
      beforeProofsIsListedCopy: !!listed && sha(path.join(att, '001-stmtcheck-before-proofs.sml')) === listed[1],
      listedAt: slurp(att, '001-stmtcheck-before-proofs.txt').split('\n')[0],
      sameLineCount: now.length === was.length,
      changed: now.length === was.length ? now.map((l, i) => [was[i].trim(), l.trim()]).filter(([a, b]) => a !== b) : null,
      asSealedRun: { exit: exitAfter(sealedRun, 'stmtcheck exit='), statements: ss ? Number(ss[1]) : null, notAsWritten: ss ? Number(ss[2]) : null,
        differs: Object.entries(statements(sealedRun)).filter(([, s]) => s && s.status === 'DIFFERS').map(([n]) => n).sort() },
    },
    branch: { unchangedSinceBeforeProofs: !!bListed && sha(path.join(PART.branch, 'stmtcheck.sml')) === bListed[1] },
  };
  /* B4's proof was changed after a build of red/rb4 hung on it: the log the writer kept */
  const hung = fs.readdirSync(battAtt).filter((f) => /^012-redrb4-hung-.*\.log$/.test(f));
  const b4Change = { hungLog: hung.length === 1 ? slurp(battAtt, hung[0]).split('\n')[0] : null };
  return { hol4, items, itemIds: Object.keys(items).filter((k) => items[k].proved).sort(), red, stmtcheckChange, b4Change, g10: readG10(g10dir) };
}

/* copy the check folders and impl2, plant one failing line, read the copy. Every line of the file that begins with the
   prefix becomes swap(line); with no such line, swap(null) is added. When the plant targets one item, the other items
   whose standing moved from the unplanted reading are listed: a planted failure must be read as itself and only itself. */
function planted(base, where, file, prefix, swap, target, pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'read-b5-'));
  try {
    const checks = { window: path.join(tmp, 'window-check'), branch: path.join(tmp, 'branch-check') };
    fs.cpSync(path.join(PART.window, 'check'), checks.window, { recursive: true });
    fs.cpSync(path.join(PART.branch, 'check'), checks.branch, { recursive: true });
    const g = path.join(tmp, 'impl2');
    fs.cpSync(G10, g, { recursive: true });
    const dir = where === 'g10' ? g : checks[where];
    if (where === 'g10' && file.endsWith('.json')) { const o = JSON.parse(slurp(dir, file)); swap(o); fs.writeFileSync(path.join(dir, file), JSON.stringify(o)); }
    else if (where === 'g10') fs.writeFileSync(path.join(dir, file), swap(slurp(dir, file)));
    else {
      const lines = slurp(dir, file).split('\n');
      let hit = false;
      for (let i = 0; i < lines.length; i++) if (lines[i].startsWith(prefix)) { lines[i] = swap(lines[i]); hit = true; }
      if (!hit) lines.splice(lines[lines.length - 1] === '' ? lines.length - 1 : lines.length, 0, swap(null));
      fs.writeFileSync(path.join(dir, file), lines.join('\n'));
    }
    const o = read(checks, g);
    const got = Object.assign({ plantedIn: where + '/' + file }, pick(o));
    if (target) got.othersMoved = Object.keys(THEOREMS).filter((k) => k !== target && o.items[k].proved !== base.items[k].proved).sort();
    return got;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
function readerRed(base) {
  const bItems = (o) => Object.keys(THEOREMS).filter((k) => k.startsWith('B') && o.items[k].proved).length;
  return {
    cheatOnG4b: planted(base, 'window', 'tagcheck.out', 'THM\twindow.G4b\t', () => 'THM\twindow.G4b\toracles=DISK_THM,cheat\taxioms=0\thyps=0\tBAD', 'G4b', (o) => ({ G4bProved: o.items.G4b.proved })),
    statementDiffersB5c: planted(base, 'branch', 'stmtcheck.out', 'STATEMENT\tbranch.B5c\t', () => 'STATEMENT\tbranch.B5c\tDIFFERS', 'B5c', (o) => ({ B5cProved: o.items.B5c.proved })),
    cheatNotCaught: planted(base, 'window', 'red-cheat-tagcheck.out', 'THM\twindowredcheat.G2a_le_cheat\t', () => 'THM\twindowredcheat.G2a_le_cheat\toracles=DISK_THM\taxioms=0\thyps=0\tok', null, (o) => ({ caught: o.red.RC7.caught })),
    branchBuildFailed: planted(base, 'branch', 'build.out', 'holmake exit=', () => 'holmake exit=2 seconds=0', null, (o) => ({ buildExit: o.hol4.branch.buildExit, branchItemsProved: bItems(o), provedCount: o.itemIds.length })),
    rc1Built: planted(base, 'window', 'red-rc1-build.out', 'red rc1 holmake exit=', () => 'red rc1 holmake exit=0', null, (o) => ({ buildExit: o.red.RC1.buildExit })),
    g10ControlDown: planted(base, 'g10', 'out.json', null, (j) => { j.controls[0].fired = false; }, null, (o) => ({ controlsFired: o.g10.controlsFired, provedCount: o.itemIds.length })),
    g10CountRaised: planted(base, 'g10', 'out.json', null, (j) => { j.counts.human.i_thetaG_eq_U = 1; }, null, (o) => ({ humanEqU: o.g10.i.human.eqU })),
    g10FolderOpened: planted(base, 'g10', 'README.md', null, (t) => t.replace('I did not open `g10-impl1/`', 'I opened `g10-impl1/`'), null,
      (o) => ({ otherFolderOpened: o.g10.separation.otherFolderOpened, amendedMet: o.g10.separation.asAmended.met })),
    g10ReadUnnamed: planted(base, 'g10', 'README.md', null, (t) => t.replace('and `decider_a.py` lines 1-80.', 'and `decider_a.py` lines 1-80, and B-outputs.json.'), null,
      (o) => ({ notAdmitted: o.g10.separation.asAmended.notAdmitted, amendedMet: o.g10.separation.asAmended.met })),
  };
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const CHECKS = { window: path.join(PART.window, 'check'), branch: path.join(PART.branch, 'check') };
const out = read(CHECKS, G10);
out.reader = 'B: the HOL4 side of PREREG-3 (instruments/neuron-allen/hol4/window/check, hol4/branch/check) and G10\'s second implementation (corpus/neuron-allen/window/g10/impl2), read by read_b5.mjs';
out.readerRed = readerRed(read(CHECKS, G10));
process.stdout.write(JSON.stringify(sorted(out)) + '\n');
