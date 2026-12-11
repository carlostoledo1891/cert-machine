#!/usr/bin/env node
'use strict';
// After B's count is written: read A's count-a.json and A's per-fit standing.json and match.json, and
// compare with B's: R, every fit's standing per radius, check 2, the interval, and the match classes.
// Report only; it decides nothing. Refuses to run if count-b.json does not exist.
//   node compare_primary.js SIDE_A_ATTEMPT_DIR OUTDIR
// Exit 0 when the comparison was written (disagreements are reported, not an exit status); 1 otherwise.
const fs = require('fs');
const path = require('path');
const [SA, OUT] = process.argv.slice(2).map((p) => path.resolve(p));
const cb = path.join(OUT, 'count-b.json');
if (!fs.existsSync(cb)) { process.stdout.write('compare_primary: count-b.json not written yet; refusing\n'); process.exit(1); }
const B = JSON.parse(fs.readFileSync(cb, 'utf8'));
const A = JSON.parse(fs.readFileSync(path.join(SA, 'count-a.json'), 'utf8'));
const L = (f) => fs.readFileSync(path.join(OUT, f), 'utf8').trim().split('\n').map(JSON.parse);
const recs = L('standings-b.jsonl'), ms = L('match-b.jsonl');
const dis = [];
const norm = (s) => String(s);
const bSt = (s) => s.standing + (s.kind ? ` (${s.kind})` : '');
const aCheck2 = (s) => (/^fired/.test(s) ? 'PASS' : (/CERTIFIED at 1\/2/.test(s) ? 'FAIL' : (/^not applicable/.test(s) ? 'N/A' : 'NOT SHOWN')));
const aWordToB = (a) => (a === 'MATCH' ? ['MATCH E1', 'MATCH chain'] : a === 'ONE-GATE' ? ['one-gate'] : a === 'OTHER' ? ['robust, other structure'] : (a === 'UNDECIDED' || /^not decided/i.test(String(a))) ? ['NOT DECIDED'] : []);
const perFit = [];
for (const r of recs) {
  const sa = JSON.parse(fs.readFileSync(path.join(SA, 'fits', r.fit_dir, 'verify', 'standing.json'), 'utf8'));
  const row = { fit: r.fit_dir, standings: [], check2_b: r.check2, check2_a: sa.check2 };
  for (const s of r.standings) {
    const a = sa.standings && sa.standings[s.r] ? sa.standings[s.r].standing : null;
    row.standings.push({ r: s.r, b: bSt(s), a });
    if (a !== bSt(s)) dis.push(`${r.fit_dir} at ${s.r}: B ${bSt(s)} / A ${a}`);
  }
  if (aCheck2(sa.check2) !== r.check2) dis.push(`${r.fit_dir} check 2: B ${r.check2} / A ${sa.check2}`);
  const m = ms.find((x) => x.fit_dir === r.fit_dir);
  const mp = path.join(SA, 'fits', r.fit_dir, 'match', 'match.json');
  const ma = fs.existsSync(mp) ? JSON.parse(fs.readFileSync(mp, 'utf8')) : null;
  row.class_b = m.class; row.class_a = ma ? ma.class : null;
  if (ma && !aWordToB(ma.class).includes(m.class)) dis.push(`${r.fit_dir} class: B ${m.class} / A ${ma.class}`);
  perFit.push(row);
}
const cmp = {};
cmp.R = { b: B.R, a: A.R, agree: B.R === A.R };
const ap = A.primary || {};
cmp.R_for_Splus = { b: B.R_for_Splus, a: ap.R_for_S_plus };
cmp.R_for_Sminus = { b: B.R_for_Sminus, a: ap.R_for_S_minus };
cmp.Splus = { b: B.Splus, a: ap.S_plus };
cmp.Sminus = { b: B.Sminus, a: ap.S_minus };
cmp.interval = { b_outward6: B.ci && B.ci.interval_outward, b_lower_bracket: B.ci && B.ci.lower_bracket, b_upper_bracket: B.ci && B.ci.upper_bracket, a: A.R_interval };
cmp.check2_a = { failed: A.check2_failed, not_shown: A.check2_not_shown };
cmp.M = { a: A.M, b: ms.filter((m) => m.class === 'MATCH E1').length };
// Interval: A's enclosures (p/q strings) must contain, or be contained in, B's brackets (a/2^48).
function rat(s) { const [p, q] = String(s).split('/'); return [BigInt(p), BigInt(q || '1')]; }
function bra(s) { const m = /^([0-9]+)\/2\^([0-9]+)$/.exec(s); return [BigInt(m[1]), 1n << BigInt(m[2])]; }
const le = (x, y) => x[0] * y[1] <= y[0] * x[1];
const iv = A.R_interval || (ap.R_plus_interval);
if (iv && iv.lower_enclosure && B.ci) {
  const overlap = (aE, bB) => { const al = rat(aE[0]), ah = rat(aE[1]), bl = bra(bB[0]), bh = bra(bB[1]); return le(al, bh) && le(bl, ah); };
  cmp.interval.lower_enclosures_overlap = overlap(iv.lower_enclosure, B.ci.lower_bracket);
  cmp.interval.upper_enclosures_overlap = overlap(iv.upper_enclosure, B.ci.upper_bracket);
  if (!cmp.interval.lower_enclosures_overlap || !cmp.interval.upper_enclosures_overlap) dis.push('interval: an end of A\'s enclosure does not overlap B\'s bracket');
}
if (!cmp.R.agree) dis.push(`R: B ${B.R} / A ${A.R}`);
fs.writeFileSync(path.join(OUT, 'compare.json'), JSON.stringify({ compare: cmp, disagreements: dis, per_fit: perFit }, null, 1) + '\n');
process.stdout.write(`compare: R B ${B.R} / A ${A.R}; S+ B ${B.Splus.verdict} / A ${JSON.stringify(ap.S_plus)}; S- B ${B.Sminus.verdict} / A ${JSON.stringify(ap.S_minus)}\n`);
process.stdout.write(`interval: B ${B.ci && B.ci.interval_outward.join(' to ')} / A ${iv && iv.interval && iv.interval.join(' to ')}; enclosures overlap lower ${cmp.interval.lower_enclosures_overlap}, upper ${cmp.interval.upper_enclosures_overlap}\n`);
process.stdout.write(`M: B ${cmp.M.b} / A ${cmp.M.a}; A check 2 failed ${JSON.stringify(A.check2_failed)}, not shown ${JSON.stringify(A.check2_not_shown)}\n`);
process.stdout.write(`disagreements: ${dis.length}\n${dis.map((x) => '  ' + x).join('\n')}${dis.length ? '\n' : ''}`);
