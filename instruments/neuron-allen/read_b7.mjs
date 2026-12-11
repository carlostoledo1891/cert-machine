// read_b7.mjs — method B of corpus/neuron-allen/lane7.plan.json, the seventh record of the neuron-allen lane
// (certs/neuron-allen-7.json): corpus/neuron-allen/PREREG-6.md (can two gates compute noisy 3-bit parity?), items
// P0(a), P0(b), P1, P2−, P3−, P4−, the HOL4 side, and the logs of the two exact checkers W1 and W2 and of the proposer.
//
// It decides nothing. It reads, and reports as one JSON object on stdout:
//   - the logs instruments/neuron-allen/hol4/paritylb/run.sh wrote in paritylb/check (HOL4 trindemossen-2-v10 with
//     Poly/ML 5.9.2, run on the Mac on 2026-12-11, 04:05:48Z–04:18:56Z): the HOL4 sources re-hashed against
//     check/SHA256SUMS, HOL4's commit beside the one the lane's second record calibrated (hol4/check/hol4-version.txt);
//     the clean build of net, twogate and paritylb; the tag check of every theorem of the three; the statement check
//     (stmtcheck.sml: every definition, item, red witness and red negation held by term identity to a second writing
//     made before any proof; each P± pair with one half on disk; P5 conditional) and its own red run; the writer's
//     summary.txt, counted;
//   - for each item its HOL4 theorem with its tag and statement-check status, the statement as HOL4 printed it, its
//     non-integer rational constants (sign dropped, lowest terms, ascending, as in method A) and the bounds it puts on
//     a circuit's gate count; P0(a)'s one-gate clause; the binders P2− denies;
//   - red controls R5, R6 and R7 as the HOL4 side ran them (red/neg, red/rc5, red/rc6, red/cheat, the statement
//     check's red run): the witnesses read from the statements HOL4 printed; for each variant that must not build, its
//     statement and proof compared as text with the theorem it copies;
//   - the work log against the seal: the statement check as written before any proof (attempts/001-*), its run then
//     (002-*), and the failed builds after it; and the session's re-run in check-rerun1 against the writer's run;
//   - the checkers: W1's calib-log.jsonl and W2's calibration log, line by line (C1–C4, R1–R4); C5 (W1's accepted
//     candidates at r = 1/5 and W2's candidates.log); the proposer's r = 1/4 summary as a count; both folders re-hashed
//     against their own SHA256SUMS; the times of each, against the seal and against the search;
//   - its own red controls, run live: a copy of one log with one planted failing line, read again.
// HOL4, W1, W2 and the proposer are not run here. Method A (read_a7.py, Python) reads the Lean side and the same
// checker logs apart; the two share no code.
// Written 2026-12-11 by Claude (the AI model). MIT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const PLB_HOL = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4', 'paritylb');
const LANE2_VERSION = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4', 'check', 'hol4-version.txt');
const PLB = path.join(ROOT, 'corpus', 'neuron-allen', 'parity-lb');
const W1 = path.join(PLB, 'w1');
const W2 = path.join(PLB, 'w2');
const PATHS = {
  check: path.join(PLB_HOL, 'check'),
  rerun: path.join(PLB_HOL, 'check-rerun1'),
  w1calib: path.join(W1, 'calib-log.jsonl'),
  w2log: path.join(W2, 'logs', 'calibration-20261211T031344Z.log'),
  w2cands: path.join(W2, 'logs', 'candidates.log'),
  search: path.join(W1, 'search-r1_4.summary.json'),
};
const SEAL = '2026-12-11T03:07:39Z';   // PREREG-6's seal, commit 60fd74d8
const ITEMS = ['P0a', 'P0b', 'P1', 'P2minus', 'P3minus', 'P4minus'];
const NEG = ['ball_v3', 'R5_fifth_witness', 'R5_neg_fifth', 'R5_zero_witness', 'R5_neg_zero', 'R6_witness', 'R6_neg', 'R6_neg_item'];
const LINES = ['C1a', 'C1b', 'C2a', 'C2b', 'C3a', 'C3b', 'C4', 'R1', 'R2', 'R3a', 'R3b', 'R4'];
const ATTEMPTS = ['003-paritylb-hung-sum_1_3-killed-20261211T032257Z.log', '005-paritylbredneg-fail-20261211T033541Z.log', '007-paritylb-fail-20261211T040434Z.log'];

const slurp = (p) => fs.readFileSync(p, 'utf8');
const sha = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch { return null; } };
const squash = (s) => s.replace(/\s+/g, ' ').trim();
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;
/* the integer after the one line that begins with the prefix: null when no line, or more than one, does */
function exitAfter(t, prefix) {
  const hits = t.split('\n').filter((l) => l.startsWith(prefix));
  if (hits.length !== 1) return null;
  const m = /^(-?\d+)/.exec(hits[0].slice(prefix.length));
  return m ? Number(m[1]) : null;
}
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a; };
/* p/q in lowest terms, written as Python's Fraction writes it */
function lowest(p, q) {
  const neg = (p < 0n) !== (q < 0n);
  p = p < 0n ? -p : p; q = q < 0n ? -q : q;
  const g = gcd(p, q) || 1n;
  p /= g; q /= g;
  return (neg && p !== 0n ? '-' : '') + (q === 1n ? String(p) : p + '/' + q);
}
/* the non-integer rational constants of a printed statement, sign dropped, distinct, ascending */
function fractionsOf(stmt) {
  const seen = new Map();
  for (const m of stmt.matchAll(/(?<![\w.])(\d+)(?:\s*\/\s*(\d+))?(?![\w.])/g)) {
    if (m[2] === undefined) continue;
    const p = BigInt(m[1]), q = BigInt(m[2]);
    if (q === 0n || p % q === 0n) continue;
    seen.set(lowest(p, q), [p, q]);
  }
  return [...seen.entries()].sort((x, y) => { const d = x[1][0] * y[1][1] - y[1][0] * x[1][1]; return d < 0n ? -1 : d > 0n ? 1 : 0; }).map((e) => e[0]);
}
/* the bounds a printed statement puts on a circuit's gate count: LENGTH gs, or the literal gate lists given to cout */
function gatesOf(stmt) {
  const lo = [...stmt.matchAll(/(\d+) ≤ LENGTH gs/g)].map((m) => Number(m[1]));
  const hi = [...stmt.matchAll(/LENGTH gs ≤ (\d+)/g)].map((m) => Number(m[1]));
  if (lo.length || hi.length) return { atLeast: lo.length ? Math.max(...lo) : 0, atMost: hi.length ? Math.min(...hi) : null };
  const lists = [...stmt.matchAll(/cout \d+ y \[([^\]]*)\]/g)].map((m) => m[1].split(';').length);
  if (lists.length) return { atLeast: Math.min(...lists), atMost: Math.max(...lists) };
  return { atLeast: null, atMost: null };
}
/* a HOL4 printed number: "3 / 4", "-(1 / 4)", "(-(1 / 2))", "-2", "0" */
function num(s) {
  let t = s.replace(/\s+/g, '');
  while (/^\(.*\)$/.test(t) && balanced(t.slice(1, -1))) t = t.slice(1, -1);
  const neg = t.startsWith('-');
  t = t.replace(/^-/, '');
  while (/^\(.*\)$/.test(t)) t = t.slice(1, -1);
  const [a, b = '1'] = t.split('/');
  return lowest((neg ? -1n : 1n) * BigInt(a), BigInt(b));
}
function balanced(s) { let d = 0; for (const c of s) { if (c === '(') d++; else if (c === ')' && --d < 0) return false; } return d === 0; }
/* the arguments of a HOL4 application, split at top-level spaces */
function holArgs(s) {
  const out = []; let depth = 0, cur = '';
  for (const c of s.trim()) {
    if (c === '(') depth++;
    if (c === ')') depth--;
    if (c === ' ' && depth === 0) { if (cur) out.push(cur); cur = ''; } else cur += c;
  }
  if (cur) out.push(cur);
  return out;
}
const v3 = (s) => { const a = holArgs(s.replace(/^\((.*)\)$/, '$1')); return a[0] === 'v3' && a.length === 4 ? a.slice(1) : null; };
function tg(s) {
  const a = holArgs(s);
  if (a.length < 6 || a[0] !== 'TG') return null;
  const A = v3(a[1]), U = v3(a[3]);
  return A && U ? { a: A.map(num), c: num(a[2]), u: U.map(num), v: num(a[4]), d: num(a[5]) } : null;
}
/* THM lines of a tag-check printout: name -> tag; a name printed twice is not read (null) */
function tagsOf(t) {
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
function statementsOf(t) {
  const out = {};
  const lines = t.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].split('\t');
    if (f[0] !== 'STATEMENT' || f.length !== 3) continue;
    const body = [];
    for (let j = i + 1; j < lines.length && lines[j].trim() !== '' && !/^(STATEMENT|PAIR)\t/.test(lines[j]); j++) body.push(lines[j].trim());
    out[f[1]] = f[1] in out ? null : { status: f[2], printed: body.join(' ').replace(/^⊢\s*/, '') };
  }
  return out;
}
/* the statement and the proof of a named theorem in an SML script, whitespace squashed */
function theoremOf(src, name) {
  const at = src.indexOf('Theorem ' + name + ':');
  if (at < 0) return null;
  const p = src.indexOf('\nProof\n', at), q = src.indexOf('\nQED', at);
  if (p < 0 || q < 0 || q < p) return null;
  return { statement: squash(src.slice(at + ('Theorem ' + name + ':').length, p)), proof: src.slice(p, q).split('\n').map((l) => l.trim()).filter(Boolean).join('\n') };
}
/* the engine text of a P2− script: from the line that opens "(* the engine" to the line before "Theorem P2minus" */
function engineOf(src) {
  const lines = src.split('\n');
  const a = lines.findIndex((l) => l.startsWith('(* the engine'));
  const b = lines.findIndex((l, i) => i > a && l.startsWith('Theorem P2minus'));
  return a < 0 || b < 0 ? null : lines.slice(a, b).join('\n');
}
function sumsOf(t) { return t.split('\n').filter(Boolean).map((l) => { const i = l.indexOf('  '); return [l.slice(i + 2), l.slice(0, i)]; }); }
function rehashFolder(dir) {
  const sums = sumsOf(slurp(path.join(dir, 'SHA256SUMS')));
  return { files: sums.length, match: sums.length > 0 && sums.every(([f, h]) => sha(path.join(dir, f)) === h) };
}
function summaryRows(t) {
  const rows = t.split('\n').filter((l) => l.split('\t').length === 4);
  return { rows: rows.length, asExpected: rows.filter((l) => l.endsWith('\tas-expected')).length };
}

function readHol(P) {
  const check = P.check;
  const sums = sumsOf(slurp(path.join(check, 'SHA256SUMS')));
  /* the files, not a copy of the logs: paths in SHA256SUMS are relative to paritylb */
  let sourcesMatch = sums.length > 0;
  for (const [f, h] of sums) sourcesMatch = sourcesMatch && sha(path.join(PLB_HOL, f)) === h;
  const version = slurp(path.join(check, 'hol4-version.txt')).split('\n')[0];
  const build = slurp(path.join(check, 'build.out')), tc = slurp(path.join(check, 'tagcheck.out'));
  const sc = slurp(path.join(check, 'stmtcheck.out')), scr = slurp(path.join(check, 'stmtcheck-red.out'));
  const T = tagsOf(tc), S = statementsOf(sc);
  const counted = /^theorems checked: (\d+) in net twogate paritylb$/m.exec(tc);
  const tagValues = Object.values(T);
  const sum = /^stmtcheck: (\d+) statements written, (\d+) DIFFER, (\d+) faults, (\d+) open pairs$/m.exec(sc);
  const statuses = {};
  for (const s of Object.values(S)) if (s) statuses[s.status] = (statuses[s.status] || 0) + 1;
  const pairs = {};
  for (const m of sc.matchAll(/^PAIR\t(\S+) \/ (\S+)\t(.*)$/gm)) pairs[m[1] + ' / ' + m[2]] = m[3];
  const hol4 = {
    version, sameAsLane2: version === slurp(LANE2_VERSION).split('\n')[0],
    sourcesChecked: sums.map((s) => s[0]).sort(), sourcesMatch,
    buildExit: exitAfter(build, 'holmake exit='),
    built: [...build.matchAll(/^(\w+Theory)\s.*\[\d+\/\d+\]\s+OK$/gm)].map((m) => m[1]).sort(),
    tagcheck: {
      exit: exitAfter(tc, 'tagcheck exit='), processExit: exitAfter(tc, 'tagcheck process exit='),
      theoremsChecked: counted ? Number(counted[1]) : null, lines: tagValues.length,
      allOk: tagValues.length > 0 && tagValues.every((x) => x && x.oracles === 'DISK_THM' && x.axioms === 0 && x.hyps === 0 && x.status === 'ok'),
      oracles: [...new Set(tagValues.filter(Boolean).flatMap((x) => x.oracles.split(',')))].sort(),
      complete: counted !== null && Number(counted[1]) === tagValues.length && tagValues.every((x) => x !== null),
    },
    stmtcheck: {
      exit: exitAfter(sc, 'stmtcheck exit='), processExit: exitAfter(sc, 'stmtcheck process exit='),
      summary: sum ? { statements: Number(sum[1]), differ: Number(sum[2]), faults: Number(sum[3]), openPairs: Number(sum[4]) } : null,
      statuses, pairs,
      complete: sum !== null && Object.values(S).every((x) => x !== null) && Object.keys(S).length === Number(sum[1]),
      p5OnDisk: Object.entries(S).filter(([n, s]) => /^paritylb\.P5/.test(n) && s && s.status !== 'ABSENT').map(([n]) => n).sort(),
      p5Absent: Object.entries(S).filter(([n, s]) => /^paritylb\.P5/.test(n) && s && s.status === 'ABSENT').length,
    },
    run: (() => { const s = slurp(path.join(check, 'summary.txt')); return { started: (/^started (\S+)$/m.exec(s) || [])[1] || null, finished: (/^finished (\S+)$/m.exec(s) || [])[1] || null, exit: exitAfter(s, 'run exit=') }; })(),
    writersSummary: summaryRows(slurp(path.join(check, 'summary.txt'))),
  };
  const together = hol4.sourcesMatch && hol4.buildExit === 0 && hol4.tagcheck.complete && hol4.stmtcheck.complete;
  const standing = (n) => {
    const t = T[n], s = S[n];
    return {
      tag: { oracles: t ? t.oracles : null, axioms: t ? t.axioms : null, hyps: t ? t.hyps : null, status: t ? t.status : null, statement: s ? s.status : null },
      ok: together && !!t && t.oracles === 'DISK_THM' && t.axioms === 0 && t.hyps === 0 && t.status === 'ok' && !!s && s.status === 'as written',
      printed: s && s.status !== 'ABSENT' ? s.printed : null,
    };
  };
  const items = {};
  for (const id of ITEMS) {
    const name = 'paritylb.' + id, st = standing(name);
    items[id] = {
      theorems: [name], tags: { [name]: st.tag }, proved: st.ok && st.printed !== null,
      statement: st.printed === null ? null : name + ': ' + st.printed,
      fractions: st.printed === null ? null : fractionsOf(st.printed),
      gates: st.printed === null ? null : gatesOf(st.printed),
    };
  }
  const p0 = S['paritylb.P0a'] ? S['paritylb.P0a'].printed : '';
  items.P0a.oneGateVZero = /^\(∀g\. ∃a c u d\. ∀y\. cout 3 y \[g\] ⇔ TG a c u 0 d y\) ∧/.test(p0);
  const p2 = S['paritylb.P2minus'] ? S['paritylb.P2minus'].printed : '';
  const d2 = /^¬∃([a-z ]+)\. ∀b y\. .* ⇒ \(TG ([a-z ]+) y ⇔ par b 3\)$/.exec(p2);
  items.P2minus.deniesExistsOf = d2 && squash(d2[1]) === squash(d2[2]) ? d2[1].trim().split(/\s+/) : null;
  for (const id of ['P3minus', 'P4minus']) items[id].fewestGatesInStatement = items[id].gates ? items[id].gates.atLeast : null;
  const r2 = standing('paritylb.R2_shape');
  items.P2minus.beyond = { theorems: ['paritylb.R2_shape'], tag: r2.tag, proved: r2.ok, statement: r2.printed, fractions: r2.printed === null ? null : fractionsOf(r2.printed) };

  /* the red controls */
  const neg = slurp(path.join(check, 'red-neg-build.out')), negTag = slurp(path.join(check, 'red-neg-tagcheck.out'));
  const NT = tagsOf(negTag), negCount = /^theorems checked: (\d+) in paritylbredneg$/m.exec(negTag);
  const script = slurp(path.join(PLB_HOL, 'paritylbScript.sml'));
  const printedOf = (n) => (S[n] && S[n].status === 'as written' ? S[n].printed : '');
  const negThm = (n) => { const t = NT['paritylbredneg.' + n], s = S['paritylbredneg.' + n]; return { tag: t ? t.oracles + ' ' + t.status : null, statement: s ? s.status : null }; };
  /* a witness statement: ∀b y. ball at radius ρ ⇒ (TG … y ⇔ par b 3) */
  const wit = (n) => {
    const m = /^∀b y\. \(∀i\. 1 ≤ i ∧ i ≤ 3 ⇒ abs \(y i − ind \(b i\)\) ≤ (.+?)\) ⇒ \((TG .*) y ⇔ par b 3\)$/.exec(printedOf('paritylbredneg.' + n));
    return m ? { radius: num(m[1]), twoGate: tg(m[2]) } : null;
  };
  const p2body = /^¬(∃a c u v d\. ∀b y\. .*)$/.exec(p2);
  const negOf = (n, radius) => { const s = printedOf('paritylbredneg.' + n); return !!p2body && s === '¬¬' + p2body[1].replace('≤ 1 / 4)', '≤ ' + radius + ')'); };
  const r6 = /^\(∀i\. 1 ≤ i ∧ i ≤ 3 ⇒ abs \((v3 .+?) i − ind \((v3 [TF] [TF] [TF]) i\)\) ≤ 1 \/ 4\) ∧ .* ∧ ¬(TG .*) \((v3 .+?)\) ∧ par \((v3 [TF] [TF] [TF])\) 3$/.exec(printedOf('paritylbredneg.R6_witness'));
  const variant = (r, thm) => {
    const out = slurp(path.join(check, 'red-' + r + '-build.out'));
    return { buildExit: exitAfter(out, 'red ' + r + ' holmake exit='), tacticFailure: new RegExp('^\\s*Tactic failure proving "' + thm + '"', 'm').test(out) };
  };
  const rc5src = slurp(path.join(PLB_HOL, 'red', 'rc5', 'paritylbredrc5Script.sml'));
  const rc5 = theoremOf(rc5src, 'P2minus_fifth'), itemP2 = theoremOf(script, 'P2minus');
  const rc6 = theoremOf(slurp(path.join(PLB_HOL, 'red', 'rc6', 'paritylbredrc6Script.sml')), 'R6_wit_quarter'), p1tg = theoremOf(script, 'P1_TG');
  const cheatT = theoremOf(slurp(path.join(PLB_HOL, 'red', 'cheat', 'paritylbredcheatScript.sml')), 'P2plus_cheat');
  const cheat = slurp(path.join(check, 'red-cheat-build.out')), cheatTag = slurp(path.join(check, 'red-cheat-tagcheck.out')), CT = tagsOf(cheatTag);
  const SR = statementsOf(scr);
  const red = {
    neg: {
      buildExit: exitAfter(neg, 'red neg holmake exit='), tagcheckExit: exitAfter(negTag, 'tagcheck exit='),
      theoremsChecked: negCount ? Number(negCount[1]) : null,
      allOk: Object.values(NT).length > 0 && Object.values(NT).every((x) => x && x.oracles === 'DISK_THM' && x.axioms === 0 && x.hyps === 0 && x.status === 'ok') && !!negCount && Number(negCount[1]) === Object.values(NT).length,
      theorems: Object.fromEntries(NEG.map((n) => [n, negThm(n)])),
    },
    witnessFifth: wit('R5_fifth_witness'), witnessZero: wit('R5_zero_witness'),
    negFifthIsP2minusAtFifth: negOf('R5_neg_fifth', '1 / 5'), negZeroIsP2minusAtZero: negOf('R5_neg_zero', '0'),
    witnessR6: r6 ? { ball: v3(r6[5]).map((x) => (x === 'T' ? 1 : 0)), point: v3(r6[4]).map(num), sameBallInHyp: r6[2] === r6[5], samePointInHyp: r6[1] === r6[4], twoGate: tg(r6[3] + ' y') } : null,
    rc5: Object.assign(variant('rc5', 'P2minus_fifth'), {
      engineIdentical: (() => { const a = engineOf(script), b = engineOf(rc5src); return !!a && a === b; })(),
      proofSameAsItem: !!rc5 && !!itemP2 && rc5.proof === itemP2.proof,
      statementIsItemsAtFifth: !!rc5 && !!itemP2 && itemP2.statement.split('<= 1 / 4)').length === 2 && itemP2.statement.replace('<= 1 / 4)', '<= 1 / 5)') === rc5.statement,
    }),
    rc6: Object.assign(variant('rc6', 'R6_wit_quarter'), {
      proofIsP1TGsAtQuarter: !!rc6 && !!p1tg && p1tg.proof.split('qexists_tac `r`').length === 2 && p1tg.proof.replace('qexists_tac `r`', 'qexists_tac `1 / 4`') === rc6.proof,
      statementIsP1TGsAtQuarter: !!rc6 && !!p1tg && (() => { const m = /^!r\. 0 <= r \/\\ r < 1 \/ 4 ==> (.*)$/.exec(p1tg.statement); return !!m && m[1].replace('<= r)', '<= 1 / 4)') === rc6.statement; })(),
    }),
    cheat: {
      buildExit: exitAfter(cheat, 'red cheat holmake exit='), cheated: /\]CHEATED$/m.test(cheat),
      tagcheckExit: exitAfter(cheatTag, 'tagcheck exit='),
      caught: Object.entries(CT).some(([n, t]) => n === 'paritylbredcheat.P2plus_cheat' && t && t.oracles.split(',').includes('cheat') && t.status === 'BAD'),
      statementIsP2plus: !!cheatT && !!itemP2 && itemP2.statement.startsWith('~') && itemP2.statement.slice(1) === cheatT.statement,
    },
    stmtcheckRed: {
      exit: exitAfter(scr, 'stmtcheck exit='),
      differs: Object.entries(SR).filter(([, s]) => s && s.status === 'DIFFERS').map(([n]) => n).sort(),
      summary: (/^stmtcheck: .*$/m.exec(scr) || [])[0] || null,
    },
  };
  /* the work log */
  const att = path.join(PLB_HOL, 'check', 'attempts');
  const started = slurp(path.join(att, '000-work-started.txt')).trim();
  const listing = slurp(path.join(att, '001-stmtcheck-before-proofs.txt'));
  const listingP = path.join(P.check, 'attempts', '001-stmtcheck-before-proofs.txt');
  const listed = /^([0-9a-f]{64})  stmtcheck\.sml$/m.exec(fs.existsSync(listingP) ? slurp(listingP) : listing);
  const before = statementsOf(slurp(path.join(att, '002-stmtcheck-definitions-only-20261211T031710Z.out')));
  const beforeStatuses = {};
  for (const s of Object.values(before)) if (s) beforeStatuses[s.status] = (beforeStatuses[s.status] || 0) + 1;
  const work = {
    started, afterSeal: ISO.test(started) && started > SEAL,
    stmtcheckBeforeProofs: {
      at: listing.split('\n')[0],
      listedIsCopy: !!listed && listed[1] === sha(path.join(att, '001-stmtcheck-before-proofs.sml')),
      unchangedSince: !!listed && listed[1] === sha(path.join(PLB_HOL, 'stmtcheck.sml')),
      runThen: beforeStatuses,
    },
    failedBuildsAfter: Object.fromEntries(ATTEMPTS.map((f) => {
      const t = slurp(path.join(att, f));
      const m = /^Tactic failure proving "(\w+)"/m.exec(t) || /error: (.*)$/m.exec(t);
      return [f, m ? m[0].replace(/^error: /, 'error: ') : null];
    })),
    explorationLogged: slurp(path.join(att, '006-exploration-z3.txt')).split('\n')[0],
  };
  /* the session's re-run, against the writer's run */
  const rr = P.rerun;
  const rs = slurp(path.join(rr, 'summary.txt'));
  const rerun = {
    sumsIdentical: slurp(path.join(rr, 'SHA256SUMS')) === slurp(path.join(check, 'SHA256SUMS')),
    versionIdentical: slurp(path.join(rr, 'hol4-version.txt')) === slurp(path.join(check, 'hol4-version.txt')),
    summary: summaryRows(rs), exit: exitAfter(rs, 'run exit='),
    run: { started: (/^started (\S+)$/m.exec(rs) || [])[1] || null, finished: (/^finished (\S+)$/m.exec(rs) || [])[1] || null },
  };
  return { hol4, items, itemIds: Object.keys(items).filter((k) => items[k].proved).sort(), red, work, rerun };
}

function readCheckers(P) {
  /* W1: one JSON object a line; the summary line has no "line" key */
  const w1 = {}; let w1Summary = null;
  for (const raw of slurp(P.w1calib).split('\n')) {
    if (!raw.trim()) continue;
    const o = JSON.parse(raw);
    if (!('line' in o)) { w1Summary = o; continue; }
    const acc = o.w1_verdict === 'accept';
    const row = {
      verdict: o.w1_verdict ?? null, expected: o.expected ?? null, holds: o.holds ?? null,
      certified: acc ? [o.systems_infeasible_with_verified_certificate ?? null, o.systems ?? null] : null,
      pointFails: acc ? null : (o.w1_point_fails_by_calibrate_evaluator ?? null),
      handPointFails: acc ? null : ((o.prereg_point || {}).fails_by_calibrate_evaluator ?? null),
    };
    w1[o.line] = o.line in w1 ? null : row;
  }
  /* W2: a text log in blocks "--- <id> <time>" */
  const log = slurp(P.w2log).split('\n').filter((l, i, a) => !(i === a.length - 1 && l === ''));
  const w2 = {}; let cur = null;
  for (const line of log) {
    const h = /^--- (\S+) \S+$/.exec(line);
    if (h) { cur = LINES.includes(h[1]) ? h[1] : null; if (cur) w2[cur] = { verdict: null, expected: null, systems: null, feasible: null, asRequired: false, fired: false, handPointsChecked: 0 }; continue; }
    if (!cur) continue;
    const m = /^[CR]\d \[.*\] expect (ACCEPT|REJECT), W2 (ACCEPT|REJECT) \((\d+) systems, (\d+) feasible\) -> (.*)$/.exec(line);
    if (m) Object.assign(w2[cur], { expected: m[1].toLowerCase(), verdict: m[2].toLowerCase(), systems: Number(m[3]), feasible: Number(m[4]), asRequired: m[5] === 'AS REQUIRED' });
    else if (/^ {3}[CR]\d FIRED$/.test(line)) w2[cur].fired = true;
    else if (line.startsWith('   hand point ') && line.endsWith('-> checked')) w2[cur].handPointsChecked++;
  }
  const w2End = log.find((l) => l.startsWith('W2 calibration ALL FIRED ')) || null;
  const calibration = Object.fromEntries(LINES.map((k) => [k, { W1: w1[k] ?? null, W2: w2[k] ?? null }]));
  /* C5 */
  const c5 = { w1: {}, w1AcceptedFiles: [] };
  for (const mode of ['grid', 'local', 'cegis']) {
    const s = JSON.parse(slurp(path.join(W1, 'c5', 'c5-' + mode + '.summary.json')));
    c5.w1[mode] = { r: s.r ?? null, accept: (s.counts || {}).accept ?? null, finished: s.finished_utc ?? null };
    if (s.accepted) {
      const fn = path.join(W1, 'c5', 'c5-accepted-' + mode + '.json');
      const fo = JSON.parse(slurp(fn));
      const same = ['a', 'c', 'u', 'v', 'd', 'r'].every((k) => JSON.stringify(fo[k]) === JSON.stringify(s.accepted.candidate[k]));
      c5.w1AcceptedFiles.push({ mode, sha256: sha(fn), asLogged: same, r: fo.r ?? null });
    }
  }
  const acc = [], times = [], radii = new Set(); let namesOk = true, outsOk = true, lines = 0;
  for (const line of slurp(P.w2cands).split('\n')) {
    const m = /^(\S+) sha256 ([0-9a-f]{64}) (\S+) exit (\d+) output (\S+)/.exec(line);
    if (!m) continue;
    lines++;
    const cf = path.join(W2, 'candidates', m[2] + '.json');
    namesOk = namesOk && sha(cf) === m[2];
    try { radii.add(JSON.parse(slurp(cf)).r ?? null); } catch { radii.add(null); }
    try { outsOk = outsOk && slurp(path.join(W2, m[5])).includes('W2 ACCEPT: every Lemma R system is infeasible') === (m[3] === 'ACCEPT'); } catch { outsOk = false; }
    times.push(m[1]);
    if (m[3] === 'ACCEPT' && m[4] === '0') acc.push(m[2]);
  }
  c5.w2 = { accepted: [...acc].sort(), lines, namesAreHashes: namesOk, outputsSay: outsOk, radii: radii.has(null) ? null : [...radii].sort(), at: [...new Set(times)].sort() };
  const w1shas = new Set(c5.w1AcceptedFiles.map((x) => x.sha256));
  c5.acceptedByBoth = acc.filter((s) => w1shas.has(s)).sort();
  /* the proposer at r = 1/4 */
  const s = JSON.parse(slurp(P.search)), cnt = s.counts || {};
  const search = {
    r: s.r ?? null, started: s.started_utc ?? null, finished: s.finished_utc ?? null, wallSeconds: s.wall_seconds ?? null,
    underCap: typeof s.wall_seconds === 'number' && s.wall_seconds <= 7200,
    candidates: cnt.candidates ?? null, sentToW1: cnt.sent_to_w1 ?? null, accepted: cnt.accept ?? null, rejected: cnt.reject ?? null,
    duplicates: cnt.duplicate ?? null, w1Errors: cnt.w1_error ?? null, acceptedCandidate: s.accepted ?? null, standing: s.standing ?? null,
  };
  /* the times */
  const w1End = w1Summary ? w1Summary.finished_utc ?? null : null;
  const w2EndT = w2End ? w2End.split(' ').pop() : null;
  const gridEnd = c5.w1.grid.finished;
  const quarter = (r) => { const [p, q = '1'] = String(r).split('/'); return BigInt(p) * 4n < BigInt(q); };
  const order = {
    w1CalibrationFinished: w1End, w2CalibrationFinished: w2EndT, c5GridAcceptedBy: gridEnd,
    searchStarted: search.started, searchFinished: search.finished, w2CheckedC5At: c5.w2.at,
    calibratedAfterSeal: !!(w1End && w2EndT && w1End > SEAL && w2EndT > SEAL),
    w1CalibratedBeforeSearch: !!(w1End && gridEnd && search.started && w1End <= search.started && gridEnd <= search.started),
    w2CalibratedBeforeAnyCheck: !!(w2EndT && c5.w2.at.length && c5.w2.at.every((t) => w2EndT <= t)),
    w2SawNoCandidateFromQuarter: c5.w2.radii !== null && c5.w2.radii.every(quarter),
  };
  return {
    calibration, w1AllHold: w1Summary ? w1Summary.all_hold ?? null : null,
    w2AllFired: w2End !== null && log[log.length - 1] === 'exit 0',
    w1Folder: rehashFolder(W1), w2Folder: rehashFolder(W2), c5, search, order,
  };
}

const read = (P) => Object.assign(readHol(P), { checkers: readCheckers(P) });

/* copy the file or folder P[key], plant one failing line, read again with the copy in its place. Every line that
   begins with the prefix becomes swap(line); with no such line, swap(null) is added. When the plant targets items,
   the other items whose standing moved from the unplanted reading are listed: a planted failure must be read as itself
   and only itself, whatever the real logs say. */
function planted(base, key, file, prefix, swap, targets, pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'read-b7-'));
  try {
    const src = PATHS[key], dst = path.join(tmp, path.basename(src));
    fs.cpSync(src, dst, { recursive: true });
    const target = file ? path.join(dst, file) : dst;
    const lines = fs.readFileSync(target, 'utf8').split('\n');
    let hit = false;
    for (let i = 0; i < lines.length; i++) if (lines[i].startsWith(prefix)) { lines[i] = swap(lines[i]); hit = true; }
    if (!hit) lines.splice(lines[lines.length - 1] === '' ? lines.length - 1 : lines.length, 0, swap(null));
    fs.writeFileSync(target, lines.join('\n'));
    const o = read(Object.assign({}, PATHS, { [key]: dst }));
    const got = Object.assign({ plantedIn: path.relative(tmp, target).split(path.sep).join('/') }, pick(o));
    if (targets) got.othersMoved = ITEMS.filter((k) => !targets.includes(k) && o.items[k].proved !== base.items[k].proved).sort();
    return got;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
function readerRed(base) {
  const flip = (l) => (l[0] === '0' ? '1' : '0') + l.slice(1);
  return {
    cheatOnP2minus: planted(base, 'check', 'tagcheck.out', 'THM\tparitylb.P2minus\t', () => 'THM\tparitylb.P2minus\toracles=DISK_THM,cheat\taxioms=0\thyps=0\tBAD', ['P2minus'],
      (o) => ({ P2minusProved: o.items.P2minus.proved })),
    p3Differs: planted(base, 'check', 'stmtcheck.out', 'STATEMENT\tparitylb.P3minus\t', () => 'STATEMENT\tparitylb.P3minus\tDIFFERS', ['P3minus'],
      (o) => ({ P3minusProved: o.items.P3minus.proved })),
    cheatNotCaught: planted(base, 'check', 'red-cheat-tagcheck.out', 'THM\tparitylbredcheat.P2plus_cheat\t', () => 'THM\tparitylbredcheat.P2plus_cheat\toracles=DISK_THM\taxioms=0\thyps=0\tok', null,
      (o) => ({ caught: o.red.cheat.caught })),
    buildFailed: planted(base, 'check', 'build.out', 'holmake exit=', () => 'holmake exit=2 seconds=0', null, (o) => ({ buildExit: o.hol4.buildExit, provedCount: o.itemIds.length })),
    rc5Built: planted(base, 'check', 'red-rc5-build.out', 'red rc5 holmake exit=', () => 'red rc5 holmake exit=0', null, (o) => ({ buildExit: o.red.rc5.buildExit })),
    stmtcheckChangedAfter: planted(base, 'check', path.join('attempts', '001-stmtcheck-before-proofs.txt'), '', (l) => (l !== null && / {2}stmtcheck\.sml$/.test(l) ? flip(l) : l), null,
      (o) => ({ unchangedSince: o.work.stmtcheckBeforeProofs.unchangedSince })),
    w2AcceptsR2: planted(base, 'w2log', null, 'R2 [P1 circuit at r=1/4] expect REJECT, W2 REJECT', (l) => l.replace('W2 REJECT', 'W2 ACCEPT'), null,
      (o) => ({ R2: o.checkers.calibration.R2.W2.verdict })),
    rerunNotAsExpected: planted(base, 'rerun', 'summary.txt', 'R5 build red/rc5', (l) => l.replace(/\tas-expected$/, '\tNOT-AS-EXPECTED'), null,
      (o) => ({ asExpected: o.rerun.summary.asExpected })),
  };
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const out = read(PATHS);
out.reader = 'B: the HOL4 side of PREREG-6 (instruments/neuron-allen/hol4/paritylb/check) and the checkers\' logs, read by read_b7.mjs';
out.readerRed = readerRed(read(PATHS));
process.stdout.write(JSON.stringify(sorted(out)) + '\n');
