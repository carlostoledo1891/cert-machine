// read_b6.mjs — method B of corpus/neuron-allen/lane6.plan.json, the sixth record of the neuron-allen lane
// (certs/neuron-allen-6.json): corpus/neuron-allen/PREREG-5.md, items E1–E5, the HOL4 side.
//
// It decides nothing. It reads the logs instruments/neuron-allen/hol4/twogate/run.sh wrote in hol4/twogate/check
// (HOL4 trindemossen-2-v10 with Poly/ML 5.9.2, run once on the Mac on 2026-12-11, 02:05:07Z–02:07:03Z) and reports:
//   - the HOL4 sources re-hashed against check/SHA256SUMS, and the HOL4 commit beside the one the lane's second
//     record ran (instruments/neuron-allen/hol4/check/hol4-version.txt, where HOL4 was calibrated on model 573430216);
//   - the clean build of the theories net and twogate; the tag check (tagcheck.sml) of every theorem of both; the
//     statement check (stmtcheck.sml): every definition, item, red witness and red negation held, by term identity, to
//     a second writing from the PREREG, and its own red control; the writer's summary.txt, counted;
//   - for each item of PREREG-5 its HOL4 theorem with its tag and statement-check status, the statement as HOL4
//     printed it, and its numeric constants as exact rationals (0 and 1 left out, as in method A). HOL4 states E5 as
//     one theorem, twogate.E5, the conjunction of three clauses (the chain's size, the restored tree's gate count,
//     L < 2L − 1); the record reads it as three items, E5a, E5b, E5c, one per clause, each on E5's tag and statement
//     check, and checks here that the three clauses, joined, are the whole printed statement;
//   - E3's circuit-level companion twogate.E3_circuit, kept apart under "beyond", outside the item;
//   - red controls (1)–(6) as the HOL4 side ran them (red/neg, red/rc1, red/rc2, red/rc4, red/cheat, the statement
//     check's red run): the negations with their witnesses read from the statements HOL4 printed; for each variant
//     that must not build, its proof compared word for word with the item's and its statement compared with the
//     item's in the source (text only: a variant that does not build is outside the statement check);
//   - the work log: when the writer started (check/attempts/000-work-started.txt), against the seal; the statement
//     check as written before any proof (attempts/001-*), its run then (002-*), and the failed builds after it;
//   - its own red controls, run live: a copy of check/ with one planted failing line, read again.
// HOL4 is not run here. Method A (read_a6.py, Python) reads the Lean side's logs apart; the two share no code.
// Written 2026-12-11 by Claude (the AI model). MIT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TG = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4', 'twogate');
const CHECK = path.join(TG, 'check');
const LANE2_VERSION = path.join(ROOT, 'instruments', 'neuron-allen', 'hol4', 'check', 'hol4-version.txt');
const SEAL = '2026-12-11T01:47:47Z';   // PREREG-5's seal, commit 4b97f16c
/* the PREREG item, the HOL4 theorem that states it, and for E5 the clause of twogate.E5 it is */
const ITEMS = {
  E1: ['twogate.E1', null], E2: ['twogate.E2', null], E3: ['twogate.E3', null], E4a: ['twogate.E4a', null], E4b: ['twogate.E4b', null],
  E5a: ['twogate.E5', 0], E5b: ['twogate.E5', 1], E5c: ['twogate.E5', 2],
};
const BEYOND = { E3: 'twogate.E3_circuit' };
const NEG = ['rc1_witness', 'rc1_neg', 'rc1_neg_le', 'rc2_witness', 'rc2_neg', 'rc2_neg_item', 'rc3_witness', 'rc3_neg',
  'rc3_neg_item_a', 'rc3_neg_item_b', 'rc3_r0', 'rc4_witness', 'rc4_neg', 'rc4_neg_item'];
/* the variants that must not build: their theorem, the item whose proof they copy, and the one change of statement */
const VARIANTS = {
  rc1: { thm: 'E1_le', item: 'E1', from: 'r <= 1 / 2', to: 'r < 1 / 2' },
  rc2: { thm: 'E1_noq', item: 'E1', from: 'G (FST y + SND y - 1 / 2)', to: 'G (ind (q (FST y)) + SND y - 1 / 2)' },
  rc4: { thm: 'E2_fifth', item: 'E2', from: 'r >= 1 / 5', to: 'r >= 1 / 4' },
};
const FAILED_ATTEMPTS = ['004-twogate-fail-20261211T015837Z.log', '005-twogate-fail-20261211T015858Z.log', '006-twogate-fail-20261211T020005Z.log',
  '007-twogateredneg-fail-20261211T020252Z.log', '008-twogateredneg-fail-20261211T020308Z.log'];

const slurp = (dir, f) => fs.readFileSync(path.join(dir, f), 'utf8');
const sha = (p) => { try { return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'); } catch { return null; } };
const squash = (s) => s.replace(/\s+/g, ' ').trim();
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
/* a coordinate as HOL4 prints it, e.g. "3 / 4", "-(1 / 4)" or "0", as a fraction in lowest terms */
function coordinate(s) {
  let t = s.replace(/\s+/g, '');
  const neg = t.startsWith('-');
  t = t.replace(/^-/, '').replace(/^\((.*)\)$/, '$1');
  const [a, b = '1'] = t.split('/');
  return lowest((neg ? -1n : 1n) * BigInt(a), BigInt(b));
}
/* split at the commas outside brackets */
function commas(s) {
  const out = []; let depth = 0, last = 0;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++; else if (s[i] === ')') depth--;
    else if (s[i] === ',' && depth === 0) { out.push(s.slice(last, i)); last = i + 1; }
  }
  out.push(s.slice(last));
  return out.map((x) => x.trim());
}
/* a printed statement's top-level conjuncts: a binder at top level takes the rest as its body and ends the split */
function conjuncts(stmt) {
  const out = []; let depth = 0, last = 0;
  for (let i = 0; i < stmt.length; i++) {
    const c = stmt[i];
    if ('([❲'.includes(c)) depth++;
    else if (')]❳'.includes(c)) depth--;
    else if (depth === 0 && '∀∃λ'.includes(c)) break;
    else if (depth === 0 && c === '∧') { out.push(stmt.slice(last, i)); last = i + 1; }
  }
  out.push(stmt.slice(last));
  return out.map((x) => x.trim());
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
/* the statement and the proof of a named theorem in an SML script, whitespace squashed */
function theoremOf(src, name) {
  const at = src.indexOf('Theorem ' + name + ':');
  if (at < 0) return null;
  const p = src.indexOf('\nProof\n', at), q = src.indexOf('\nQED', at);
  if (p < 0 || q < 0 || q < p) return null;
  return { statement: squash(src.slice(at + ('Theorem ' + name + ':').length, p)), proof: src.slice(p, q).split('\n').map((l) => l.trim()).filter(Boolean).join('\n') };
}

function read(check) {
  const sums = slurp(check, 'SHA256SUMS').split('\n').filter(Boolean).map((l) => { const i = l.indexOf('  '); return [l.slice(i + 2), l.slice(0, i)]; });
  let sourcesMatch = sums.length > 0;
  for (const [f, h] of sums) sourcesMatch = sourcesMatch && sha(path.join(TG, f)) === h;
  const version = slurp(check, 'hol4-version.txt').split('\n')[0];
  const build = slurp(check, 'build.out'), tc = slurp(check, 'tagcheck.out'), sc = slurp(check, 'stmtcheck.out'), scr = slurp(check, 'stmtcheck-red.out');
  const T = tags(tc), S = statements(sc);
  const counted = /^theorems checked: (\d+) in net twogate$/m.exec(tc);
  const tagValues = Object.values(T);
  const oracles = [...new Set(tagValues.filter(Boolean).flatMap((x) => x.oracles.split(',')))].sort();
  const stmtSummary = /^stmtcheck: (\d+) statements, (\d+) not as written$/m.exec(sc);
  const summary = slurp(check, 'summary.txt');
  const rows = summary.split('\n').filter((l) => l.split('\t').length === 4);
  const hol4 = {
    version, sameAsLane2: version === fs.readFileSync(LANE2_VERSION, 'utf8').split('\n')[0],
    sourcesChecked: sums.map((s) => s[0]).sort(), sourcesMatch,
    buildExit: exitAfter(build, 'holmake exit='),
    built: [...build.matchAll(/^(\w+Theory)\s.*\[\d+\/\d+\]\s+OK$/gm)].map((m) => m[1]).sort(),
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
    },
    run: { started: (/^started (\S+)$/m.exec(summary) || [])[1] || null, finished: (/^finished (\S+)$/m.exec(summary) || [])[1] || null, exit: exitAfter(summary, 'run exit=') },
    writersSummary: { rows: rows.length, asExpected: rows.filter((l) => l.endsWith('\tas-expected')).length },
  };
  /* an item stands on its own theorem's lines; the whole-theory checks are read by the plan apart (control g1). Both
     printouts must be complete: the tag check counted every theorem it printed, the statement check printed its sum. */
  hol4.tagcheck.complete = counted !== null && Number(counted[1]) === tagValues.length && tagValues.every((x) => x !== null);
  hol4.stmtcheck.complete = stmtSummary !== null && Object.values(S).every((x) => x !== null);
  const together = hol4.sourcesMatch && hol4.buildExit === 0 && hol4.tagcheck.complete && hol4.stmtcheck.complete;
  const standing = (n) => {
    const t = T[n], s = S[n];
    return {
      tag: { oracles: t ? t.oracles : null, axioms: t ? t.axioms : null, hyps: t ? t.hyps : null, status: t ? t.status : null, statement: s ? s.status : null },
      ok: together && !!t && t.oracles === 'DISK_THM' && t.axioms === 0 && t.hyps === 0 && t.status === 'ok' && !!s && s.status === 'as written',
      printed: s ? s.printed : null,
    };
  };
  /* twogate.E5 as three clauses, and the check that nothing of it is dropped */
  const e5 = S['twogate.E5'] ? conjuncts(S['twogate.E5'].printed) : null;
  hol4.E5clauses = { count: e5 ? e5.length : null, joinedIsWhole: !!e5 && squash(e5.join(' ∧ ')) === squash(S['twogate.E5'].printed) };
  const items = {};
  for (const [id, [name, part]] of Object.entries(ITEMS)) {
    const st = standing(name);
    const clause = part === null ? st.printed : (e5 && e5.length === 3 ? e5[part] : null);
    items[id] = {
      theorems: [name], tags: { [name]: st.tag }, proved: st.ok && clause !== null,
      statement: clause === null ? null : (part === null ? name + ': ' + clause : name + ' (clause ' + (part + 1) + ' of 3): ' + clause),
      constants: clause === null ? null : constantsOf(clause),
    };
    if (part !== null) items[id].clause = (part + 1) + ' of 3';
    if (BEYOND[id]) {
      const b = standing(BEYOND[id]);
      items[id].beyond = { theorems: [BEYOND[id]], tag: b.tag, proved: b.ok, statement: b.printed, constants: b.printed === null ? null : constantsOf(b.printed) };
    }
  }
  /* the red controls */
  const neg = slurp(check, 'red-neg-build.out'), negTag = slurp(check, 'red-neg-tagcheck.out');
  const NT = tags(negTag), negCount = /^theorems checked: (\d+) in twogateredneg$/m.exec(negTag);
  const cheat = slurp(check, 'red-cheat-build.out'), cheatTag = slurp(check, 'red-cheat-tagcheck.out'), CT = tags(cheatTag);
  const script = fs.readFileSync(path.join(TG, 'twogateScript.sml'), 'utf8');
  const variant = (r) => {
    const v = VARIANTS[r], out = slurp(check, 'red-' + r + '-build.out');
    const mine = theoremOf(fs.readFileSync(path.join(TG, 'red', r, 'twogatered' + r + 'Script.sml'), 'utf8'), v.thm), item = theoremOf(script, v.item);
    return {
      buildExit: exitAfter(out, 'red ' + r + ' holmake exit='),
      tacticFailure: new RegExp('^\\s*Tactic failure proving "' + v.thm + '"', 'm').test(out),
      proofSameAsItem: !!mine && !!item && mine.proof === item.proof,
      statementIsItemsButOneChange: !!mine && !!item && mine.statement.split(v.from).length === 2 && mine.statement.replace(v.from, v.to) === item.statement,
    };
  };
  const negThm = (n) => { const t = NT['twogateredneg.' + n], s = S['twogateredneg.' + n]; return { tag: t ? t.oracles + ' ' + t.status : null, statement: s ? s.status : null }; };
  const P = (n) => (S['twogateredneg.' + n] || {}).printed || '';
  const w1 = /^ball \(([^()]+)\) ([TF]) ([TF]) \((.+?)\) ∧/.exec(P('rc1_witness'));
  const w2 = /^ball \(([^()]+)\) ([TF]) ([TF]) \((.+?)\) ∧/.exec(P('rc2_witness'));
  const w3 = /\(λi\. if i = 2 then ([^()]+?) else 0\) i − ind \(\(λi\. ([TF])\) i\)\) ≤ ([^()]+?)\) ∧ (¬?)hc0 \(λi\. if i = 2 then [^()]+? else 0\) 2 ∧ (¬?)par \(λi\. [TF]\) 2$/.exec(P('rc3_witness'));
  const w4 = /ball \(([^()]+)\) b1 b2 y ⇒ \(G \((\S+) \* FST y \+ (\S+) \* SND y \+ (.+?)\) ⇔/.exec(P('rc4_witness'));
  const pt = (m) => (m ? { radius: coordinate(m[1]), vertex: [m[2] === 'T' ? 1 : 0, m[3] === 'T' ? 1 : 0], point: commas(m[4]).map(coordinate) } : null);
  const hc = S['twogate.hc_def'], hc0 = S['twogateredneg.hc0_def'];
  const red = {
    neg: {
      buildExit: exitAfter(neg, 'red neg holmake exit='), tagcheckExit: exitAfter(negTag, 'tagcheck exit='),
      theoremsChecked: negCount ? Number(negCount[1]) : null,
      allOk: Object.values(NT).length > 0 && Object.values(NT).every((x) => x && x.oracles === 'DISK_THM' && x.status === 'ok') && !!negCount && Number(negCount[1]) === Object.values(NT).length,
      theorems: Object.fromEntries(NEG.map((n) => [n, negThm(n)])),
    },
    witness1: pt(w1), witness2: pt(w2),
    witness3: w3 ? { radius: coordinate(w3[3]), b: [w3[2] === 'T' ? 1 : 0, w3[2] === 'T' ? 1 : 0], y: ['0', coordinate(w3[1])], h2: w3[4] === '' ? 1 : 0, parity: w3[5] === '' ? 1 : 0 } : null,
    witness4: w4 ? { radius: coordinate(w4[1]), w1w2c: [coordinate(w4[2]), coordinate(w4[3]), coordinate(w4[4])] } : null,
    hc0IsHcWithBias0: !!hc && !!hc0 && hc0.status === 'as written' && hc.status === 'as written' &&
      hc0.printed.replace(/hc0/g, 'hc').split(' + 0)').length === 2 && hc0.printed.replace(/hc0/g, 'hc').replace(' + 0)', ' − 1 / 2)') === hc.printed,
    rc1: variant('rc1'), rc2: variant('rc2'), rc4: variant('rc4'),
    cheat: {
      buildExit: exitAfter(cheat, 'red cheat holmake exit='), cheated: /\]CHEATED$/m.test(cheat),
      tagcheckExit: exitAfter(cheatTag, 'tagcheck exit='),
      caught: Object.entries(CT).some(([n, t]) => n === 'twogateredcheat.E1_le_cheat' && t && t.oracles.split(',').includes('cheat') && t.status === 'BAD'),
      statementIsRc1Variant: (() => {
        const a = theoremOf(fs.readFileSync(path.join(TG, 'red', 'cheat', 'twogateredcheatScript.sml'), 'utf8'), 'E1_le_cheat');
        const b = theoremOf(fs.readFileSync(path.join(TG, 'red', 'rc1', 'twogateredrc1Script.sml'), 'utf8'), 'E1_le');
        return !!a && !!b && a.statement === b.statement;
      })(),
    },
    stmtcheckRed: {
      exit: exitAfter(scr, 'stmtcheck exit='), differs: /^STATEMENT\ttwogate\.E1\tDIFFERS$/m.test(scr),
      summary: (/^stmtcheck: .*$/m.exec(scr) || [])[0] || null,
    },
  };
  /* the work log */
  const att = path.join(check, 'attempts');
  const started = slurp(att, '000-work-started.txt').trim();
  const listing = slurp(att, '001-stmtcheck-before-proofs.txt');
  const listed = /^([0-9a-f]{64})  stmtcheck\.sml$/m.exec(listing);
  const copy = sha(path.join(att, '001-stmtcheck-before-proofs.sml'));
  const before = slurp(att, '002-stmtcheck-definitions-only-20261211T015540Z.out');
  const B = statements(before);
  const work = {
    started, afterSeal: /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(started) && started > SEAL,
    stmtcheckBeforeProofs: {
      at: listing.split('\n')[0],
      listedIsCopy: !!listed && listed[1] === copy,
      unchangedSince: !!listed && listed[1] === sha(path.join(TG, 'stmtcheck.sml')),
      runThen: { summary: (/^stmtcheck: .*$/m.exec(before) || [])[0] || null,
        asWritten: Object.values(B).filter((x) => x && x.status === 'as written').length, missing: Object.values(B).filter((x) => x && x.status === 'MISSING').length },
    },
    failedBuildsAfter: FAILED_ATTEMPTS.map((f) => {
      const m = /^Tactic failure proving "(\w+)"/m.exec(slurp(att, f));
      return m ? m[1] : null;
    }),
  };
  return { hol4, items, itemIds: Object.keys(items).filter((k) => items[k].proved).sort(), red, work };
}

/* copy check/, plant one failing line, read the copy. Every line that begins with the prefix becomes swap(line); with
   no such line, swap(null) is added. When the plant targets items, the other items whose standing moved from the
   unplanted reading are listed: a planted failure must be read as itself and only itself, whatever the real logs say. */
function planted(base, file, prefix, swap, targets, pick) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'read-b6-'));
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
    if (targets) got.othersMoved = Object.keys(ITEMS).filter((k) => !targets.includes(k) && o.items[k].proved !== base.items[k].proved).sort();
    return got;
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}
function readerRed(base) {
  const flip = (l) => (l[0] === '0' ? '1' : '0') + l.slice(1);
  return {
    cheatOnE4a: planted(base, 'tagcheck.out', 'THM\ttwogate.E4a\t', () => 'THM\ttwogate.E4a\toracles=DISK_THM,cheat\taxioms=0\thyps=0\tBAD', ['E4a'],
      (o) => ({ E4aproved: o.items.E4a.proved })),
    e5Differs: planted(base, 'stmtcheck.out', 'STATEMENT\ttwogate.E5\t', () => 'STATEMENT\ttwogate.E5\tDIFFERS', ['E5a', 'E5b', 'E5c'],
      (o) => ({ E5proved: ['E5a', 'E5b', 'E5c'].filter((k) => o.items[k].proved) })),
    cheatNotCaught: planted(base, 'red-cheat-tagcheck.out', 'THM\ttwogateredcheat.E1_le_cheat\t', () => 'THM\ttwogateredcheat.E1_le_cheat\toracles=DISK_THM\taxioms=0\thyps=0\tok', null,
      (o) => ({ caught: o.red.cheat.caught })),
    buildFailed: planted(base, 'build.out', 'holmake exit=', () => 'holmake exit=2 seconds=0', null, (o) => ({ buildExit: o.hol4.buildExit, provedCount: o.itemIds.length })),
    rc1Built: planted(base, 'red-rc1-build.out', 'red rc1 holmake exit=', () => 'red rc1 holmake exit=0', null, (o) => ({ buildExit: o.red.rc1.buildExit })),
    stmtcheckChangedAfter: planted(base, path.join('attempts', '001-stmtcheck-before-proofs.txt'), '', (l) => (l !== null && / {2}stmtcheck\.sml$/.test(l) ? flip(l) : l), null,
      (o) => ({ unchangedSince: o.work.stmtcheckBeforeProofs.unchangedSince })),
  };
}

const sorted = (v) => (Array.isArray(v) ? v.map(sorted) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, sorted(v[k])])) : v);
const out = read(CHECK);
out.reader = 'B: the HOL4 side of PREREG-5 (instruments/neuron-allen/hol4/twogate/check), read by read_b6.mjs';
out.readerRed = readerRed(read(CHECK));
process.stdout.write(JSON.stringify(sorted(out)) + '\n');
