// read_b3.mjs — method B of corpus/neuron-allen/lane3.plan.json, the third record of the neuron-allen lane
// (certs/neuron-allen-3.json): corpus/neuron-allen/PREREG-2.md, items N1a–N11, the HOL4 side.
//
// It decides nothing. It reads the logs instruments/neuron-allen/hol4/net/run.sh wrote in hol4/net/check (HOL4
// trindemossen-2-v10 with Poly/ML 5.9.2, run once on the Mac on 2026-12-10, 20:05:52Z–20:12:39Z) and reports:
//   - the HOL4 sources re-hashed against check/SHA256SUMS, and the HOL4 commit beside the one the lane's second
//     record ran (instruments/neuron-allen/hol4/check/hol4-version.txt, where HOL4 was calibrated on model 573430216);
//   - the clean build of the theories net and netexp; the tag check (tagcheck.sml): every theorem's oracles, axioms,
//     hypotheses; the statement check (stmtcheck.sml): every definition and item held, by term identity, to a second
//     writing from the PREREG, and its own red control;
//   - for each item of PREREG-2 its HOL4 theorems with their tags and statement-check status, the statement as HOL4
//     printed it, and the numeric constants of that statement as exact rationals (0 and 1 left out, as in method A);
//   - red controls (1)–(5) as the HOL4 side ran them (red/strict, red/neg, red/cheat);
//   - its own red controls, run live: a copy of check/ with one planted failing line, read again.
// HOL4 is not run here. Method A (read_a3.py, Python) reads the Lean side's logs apart; the two share no code.
// Written 2026-12-10 by Claude (the AI model). MIT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const NET = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4', 'net');
const CHECK = path.join(NET, 'check');
const LANE2_VERSION = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4', 'check', 'hol4-version.txt');
/* the PREREG item and the HOL4 theorems that state it; N9(c)'s gate count is a theorem of its own in HOL4 */
const THEOREMS = {
  N1a: ['net.N1a'], N1b: ['net.N1b'], N1c: ['net.N1c'], N2a: ['net.N2a'], N2b: ['net.N2b'], N3: ['net.N3'], N3n: ['net.N3n'],
  N4: ['netexp.N4'], N5: ['net.N5'], N6: ['net.N6'], N7: ['net.N7'], N8: ['net.N8'], N9a: ['net.N9a'], N9b: ['net.N9b'],
  N9c: ['net.N9c', 'net.N9c_gates'], N10: ['netexp.N10'], N11: ['netexp.N11'],
};
const RED_NEG = ['red1_N1a_strict_false', 'red2_N5_quarter_false', 'red2_prereg_point_not_a_witness', 'red3_N7_half_false', 'red4_N3_le_false'];

const slurp = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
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
/* a decimal or integer literal as a BigInt fraction */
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
/* a coordinate as HOL4's source writes it, e.g. "3 / 4" or "-(1 / 4)", as a fraction in lowest terms */
function coordinate(s) {
  let t = s.replace(/\s+/g, '');
  const neg = t.startsWith('-');
  t = t.replace(/^-/, '').replace(/^\((.*)\)$/, '$1');
  const [a, b = '1'] = t.split('/');
  return lowest((neg ? -1n : 1n) * BigInt(a), BigInt(b));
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
/* the text between "Proof" and "QED" of a named theorem in an SML script */
function proofOf(src, name) {
  const at = src.indexOf('Theorem ' + name + ':');
  if (at < 0) return null;
  const p = src.indexOf('\nProof\n', at), q = src.indexOf('\nQED', at);
  return p < 0 || q < 0 || q < p ? null : src.slice(p, q).split('\n').map((l) => l.trim()).filter(Boolean).join('\n');
}

function read(check) {
  const sums = slurp(check, 'SHA256SUMS').split('\n').filter(Boolean).map((l) => { const i = l.indexOf('  '); return [l.slice(i + 2), l.slice(0, i)]; });
  let sourcesMatch = sums.length > 0;
  for (const [f, h] of sums) {
    let got = null;
    try { got = crypto.createHash('sha256').update(fs.readFileSync(path.join(NET, f))).digest('hex'); } catch { got = null; }
    sourcesMatch = sourcesMatch && got === h;
  }
  const version = slurp(check, 'hol4-version.txt').split('\n')[0];
  const build = slurp(check, 'build.out'), tc = slurp(check, 'tagcheck.out'), sc = slurp(check, 'stmtcheck.out'), scr = slurp(check, 'stmtcheck-red.out');
  const T = tags(tc), S = statements(sc);
  const counted = /^theorems checked: (\d+) in net netexp$/m.exec(tc);
  const tagValues = Object.values(T);
  const oracles = [...new Set(tagValues.filter(Boolean).flatMap((x) => x.oracles.split(',')))].sort();
  const stmtSummary = /^stmtcheck: (\d+) statements, (\d+) not as written$/m.exec(sc);
  const hol4 = {
    version, sameAsLane2: version === fs.readFileSync(LANE2_VERSION, 'utf8').split('\n')[0],
    sourcesChecked: sums.map((s) => s[0]).sort(), sourcesMatch,
    buildExit: exitAfter(build, 'holmake exit='),
    built: [...build.matchAll(/^(\w+Theory)\s+\(\d+s\)\s+\[\d+\/\d+\]\s+OK$/gm)].map((m) => m[1]).sort(),
    tagcheck: {
      exit: exitAfter(tc, 'tagcheck exit='), processExit: exitAfter(tc, 'tagcheck process exit='),
      theoremsChecked: counted ? Number(counted[1]) : null, lines: tagValues.length,
      allOk: tagValues.length > 0 && tagValues.every((x) => x && x.oracles === 'DISK_THM' && x.axioms === 0 && x.hyps === 0 && x.status === 'ok') && counted !== null && Number(counted[1]) === tagValues.length,
      oracles,
    },
    stmtcheck: {
      exit: exitAfter(sc, 'stmtcheck exit='), processExit: exitAfter(sc, 'stmtcheck process exit='),
      statements: stmtSummary ? Number(stmtSummary[1]) : null, notAsWritten: stmtSummary ? Number(stmtSummary[2]) : null,
      definitionsAsWritten: Object.entries(S).filter(([n, s]) => /_def$/.test(n) && s && s.status === 'as written').map(([n]) => n).sort(),
      decimalsExact: [...sc.matchAll(/^DECIMAL\t(.+)\t(\S+)$/gm)].map((m) => [m[1], m[2]]),
    },
    run: (() => { const s = slurp(check, 'summary.txt'); const a = /^started (\S+)$/m.exec(s), b = /^finished (\S+)$/m.exec(s); return { started: a ? a[1] : null, finished: b ? b[1] : null, exit: exitAfter(s, 'run exit=') }; })(),
  };
  /* an item stands on its own theorems' lines: a HOL4 tag carries the oracles of every theorem its proof used, so a
     cheat elsewhere does not touch it; the whole-theory checks are read by the plan apart (control g1). Here the two
     printouts must be complete: the tag check counted every theorem it printed, the statement check printed its sum. */
  hol4.tagcheck.complete = counted !== null && Number(counted[1]) === tagValues.length && tagValues.every((x) => x !== null);
  hol4.stmtcheck.complete = stmtSummary !== null && Object.values(S).every((x) => x !== null);
  const together = hol4.sourcesMatch && hol4.buildExit === 0 && hol4.tagcheck.complete && hol4.stmtcheck.complete;
  const items = {};
  for (const [id, names] of Object.entries(THEOREMS)) {
    const theorems = {};
    let ok = together;
    const printed = [], consts = [];
    for (const n of names) {
      const t = T[n], s = S[n];
      theorems[n] = { oracles: t ? t.oracles : null, axioms: t ? t.axioms : null, hyps: t ? t.hyps : null, status: t ? t.status : null, statement: s ? s.status : null };
      ok = ok && !!t && t.oracles === 'DISK_THM' && t.axioms === 0 && t.hyps === 0 && t.status === 'ok' && !!s && s.status === 'as written';
      if (s) { printed.push(n + ': ' + s.printed); consts.push(...constantsOf(s.printed)); }
    }
    items[id] = {
      theorems: names, tags: theorems, statement: printed.length === names.length ? printed.join(' | ') : null,
      constants: printed.length === names.length ? constantsOf(consts.join(' ')) : null, proved: ok,
    };
  }
  /* red controls */
  const strict = slurp(check, 'red-strict-build.out'), neg = slurp(check, 'red-neg-build.out'), negTag = slurp(check, 'red-neg-tagcheck.out');
  const cheat = slurp(check, 'red-cheat-build.out'), cheatTag = slurp(check, 'red-cheat-tagcheck.out');
  const NT = tags(negTag), CT = tags(cheatTag);
  const negSrc = fs.readFileSync(path.join(NET, 'red', 'neg', 'netrednegScript.sml'), 'utf8');
  const from = negSrc.indexOf('Theorem red2_N5_quarter_false:');
  const w = from < 0 ? null : /qspecl_then \[`([TF])`, `([TF])`, `\((.+?)\)`\]/.exec(negSrc.slice(from, negSrc.indexOf('\nQED', from)));
  const split = w ? (() => { const s = w[3]; let depth = 0; for (let i = 0; i < s.length; i++) { if (s[i] === '(') depth++; else if (s[i] === ')') depth--; else if (s[i] === ',' && depth === 0) return [s.slice(0, i), s.slice(i + 1)]; } return null; })() : null;
  const pp = /Theorem red2_prereg_point_not_a_witness:\s*ball \(1 \/ 4\) ([TF]) ([TF]) \((\S+ \/ \S+), (\S+ \/ \S+)\)/.exec(negSrc);
  const negThm = (n) => { const t = NT['netredneg.' + n], s = S['netredneg.' + n]; return { tag: t ? t.oracles + ' ' + t.status : null, statement: s ? s.status : null }; };
  const red = {
    strict: {
      buildExit: exitAfter(strict, 'red strict holmake exit='), tacticFailure: strict.includes('Tactic failure proving "N1a_strict"'),
      proofSameAsN1a: (() => { const a = proofOf(fs.readFileSync(path.join(NET, 'red', 'strict', 'netredstrictScript.sml'), 'utf8'), 'N1a_strict'), b = proofOf(fs.readFileSync(path.join(NET, 'netScript.sml'), 'utf8'), 'N1a'); return a !== null && a === b; })(),
    },
    neg: { buildExit: exitAfter(neg, 'red neg holmake exit='), tagcheckExit: exitAfter(negTag, 'tagcheck exit='), theorems: Object.fromEntries(RED_NEG.map((n) => [n, negThm(n)])) },
    witness2: w && split ? { vertex: [w[1] === 'T' ? 1 : 0, w[2] === 'T' ? 1 : 0], point: split.map(coordinate) } : null,
    preregPoint2: pp ? { vertex: [pp[1] === 'T' ? 1 : 0, pp[2] === 'T' ? 1 : 0], point: [coordinate(pp[3]), coordinate(pp[4])] } : null,
    cheat: {
      buildExit: exitAfter(cheat, 'red cheat holmake exit='), cheated: /\]CHEATED$/m.test(cheat),
      tagcheckExit: exitAfter(cheatTag, 'tagcheck exit='),
      caught: Object.entries(CT).some(([n, t]) => n === 'netredcheat.N5_half_cheat' && t && t.oracles.split(',').includes('cheat') && t.status === 'BAD'),
    },
    stmtcheckRed: { exit: exitAfter(scr, 'stmtcheck exit='), differs: /^STATEMENT\tnet\.N5\tDIFFERS$/m.test(scr) },
  };
  return { hol4, items, itemIds: Object.keys(items).filter((k) => items[k].proved).sort(), red };
}

/* copy check/, plant one failing line, read the copy. Every line that begins with the prefix becomes swap(line); with
   no such line, swap(null) is added. When the plant targets one item, the other items whose standing moved from the
   unplanted reading are listed: a planted failure must be read as itself and only itself, whatever the real logs say. */
function planted(base, file, prefix, swap, target, pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'read-b3-'));
  try {
    const dir = path.join(tmp, 'check');
    fs.cpSync(CHECK, dir, { recursive: true });
    const lines = slurp(dir, file).split('\n');
    let hit = false;
    for (let i = 0; i < lines.length; i++) if (lines[i].startsWith(prefix)) { lines[i] = swap(lines[i]); hit = true; }
    if (!hit) lines.splice(lines[lines.length - 1] === '' ? lines.length - 1 : lines.length, 0, swap(null));
    fs.writeFileSync(path.join(dir, file), lines.join('\n'));
    const o = read(dir);
    const got = Object.assign({ plantedIn: file }, pick(o));
    if (target) got.othersMoved = Object.keys(THEOREMS).filter((k) => k !== target && o.items[k].proved !== base.items[k].proved).sort();
    return got;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
function readerRed(base) {
  return {
    cheatOnN7: planted(base, 'tagcheck.out', 'THM\tnet.N7\t', () => 'THM\tnet.N7\toracles=DISK_THM,cheat\taxioms=0\thyps=0\tBAD', 'N7',
      (o) => ({ N7proved: o.items.N7.proved })),
    statementDiffersN4: planted(base, 'stmtcheck.out', 'STATEMENT\tnetexp.N4\t', () => 'STATEMENT\tnetexp.N4\tDIFFERS', 'N4',
      (o) => ({ N4proved: o.items.N4.proved })),
    cheatNotCaught: planted(base, 'red-cheat-tagcheck.out', 'THM\tnetredcheat.N5_half_cheat\t', () => 'THM\tnetredcheat.N5_half_cheat\toracles=DISK_THM\taxioms=0\thyps=0\tok', null,
      (o) => ({ caught: o.red.cheat.caught })),
    buildFailed: planted(base, 'build.out', 'holmake exit=', () => 'holmake exit=2 seconds=0', null, (o) => ({ buildExit: o.hol4.buildExit, provedCount: o.itemIds.length })),
    strictBuilt: planted(base, 'red-strict-build.out', 'red strict holmake exit=', () => 'red strict holmake exit=0', null, (o) => ({ buildExit: o.red.strict.buildExit })),
  };
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const out = read(CHECK);
out.reader = 'B: the HOL4 side of PREREG-2 (instruments/neuron-allen/hol4/net/check), read by read_b3.mjs';
out.readerRed = readerRed(read(CHECK));
process.stdout.write(JSON.stringify(sorted(out)) + '\n');
