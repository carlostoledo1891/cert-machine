#!/usr/bin/env node
/* build-report-petersen-ramsey.js — reports/petersen-ramsey.html: a note on the exact check of Dermot McCarthy's lower
   bound for the Ramsey number of the Petersen graph (arXiv:2612.06228, 3 December 2026), recorded on 8 December 2026
   as pilot 2 of cert-machine 2.0. The operator's word for the page: popup of 8 December, "A note", then "Go: all four,
   in order" (rule R2).

   THE THEOREM IS NOT OURS. Every verdict, control, count and time is read from certs/petersen-ramsey.json
   (tools/record-lane-v3.js --check, which runs both deciders again and compares the record byte for byte) and from the
   two kept outputs it pins by sha256. The build refuses when the record says anything the prose below does not.

   usage: node tools/build-report-petersen-ramsey.js                                                               MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const die = (m) => { console.error('PETERSEN-RAMSEY NOTE REFUSED: ' + m); process.exit(1); };
const REC = 'certs/petersen-ramsey.json';
const R = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const fmt = (n) => n.toLocaleString('en-US');

/* the two kept outputs, read only when their bytes are the ones the record pins */
const kept = (rel) => {
  const buf = fs.readFileSync(path.join(ROOT, rel));
  if (crypto.createHash('sha256').update(buf).digest('hex') !== R.pins[rel]) die(rel + ' is not the file the record pins');
  return JSON.parse(buf.toString('utf8'));
};
const A = kept('corpus/petersen-ramsey/decider-A.json'), B = kept('corpus/petersen-ramsey/decider-B.json');

/* what the prose below says, checked against the record */
const O1 = R.outcomes[0], IT = Object.fromEntries(O1.items.map((x) => [x.id, x])), IDS = ['T1', 'T2', 'T3', 'T4'];
if (R.outcomes.length !== 1 || O1.revision !== 1 || R.plan.revisions !== 1) die('the record is not one outcome under the plan as sealed');
if (!IDS.every((t) => IT[t] && IT[t].verdict === 'CERTIFIED') || O1.items.length !== 4) die('the four items are not all CERTIFIED');
if (O1.controls.length !== 5 || !O1.controls.every((c) => c.blocking && c.fired.A === true && c.fired.B === true)) die('the five blocking controls did not all fire in both programs');
if (IT.T1.decided['/sachs/embeddings'] !== 0 || IT.T2.decided['/complement/embeddings'] !== 0) die('a count the page reads as zero is not zero');
for (const [k, v] of [['/sachs/embeddings', 0], ['/complement/embeddings', 0]]) if (k.split('/').slice(1).reduce((o, p) => o[p], A) !== v || k.split('/').slice(1).reduce((o, p) => o[p], B) !== v) die('a kept output disagrees with the record at ' + k);
if (A.graph.edgeListSha256 !== B.graph.edgeListSha256 || A.graph.n !== 21 || A.graph.edges !== 105 || A.graph.degrees.min !== 10 || A.graph.degrees.max !== 10) die('the two programs did not build the same graph of 21 vertices, 105 edges and degree 10');
const PERM = IT.T3.decided['/selfComplementary/permutation'];
if (!Array.isArray(PERM) || PERM.length !== 21 || !PERM.every((g, i) => (i === 20 ? g === 21 : g === 4 * Math.floor(i / 4) + ((i % 4) + 1) % 4 + 1))) die('the permutation is not the turn of each block of four that the page describes');
const PL = A.controls.planted.embeddings;
if (PL !== B.controls.planted.embeddings || !(PL > 0) || A.controls.planted.witnessChecked !== true || B.controls.planted.witnessChecked !== true) die('the planted control is not the one the page describes');
if (A.controls.K10.embeddings !== 3628800 || A.controls.petersen.embeddings !== 120 || A.controls.K10_11.embeddings !== 0) die('a control count moved');
const t0 = Date.parse(R.plan.sealed.registered), t1 = Date.parse(R.attempt.finished);
if (!(t1 > t0)) die('the record was written before the seal');
const S2R = Math.floor((t1 - t0) / 1000), S2RT = Math.floor(S2R / 60) + ' min ' + (S2R % 60) + ' s';
const SEALED = R.plan.sealed.registered.slice(11, 16) + ' UTC on 8 December 2026';
const SEC = (k) => Math.round(R.attempt.methods[k].seconds);

const TITLE = 'The Ramsey number of the Petersen graph is at least 22: McCarthy’s graph of order 21, checked by two searches';
const SHORT = {
  T1: 'No Petersen subgraph in the Sachs graph of order 21 (his Theorem 1.1)',
  T2: 'No Petersen subgraph in its complement',
  T3: 'The graph is self-complementary (Sachs, 1962)',
  T4: 'The corollary: R(P) ≥ 22, as the two zero counts'
};
const CTL = {
  c1: ['K₁₀, the complete graph on 10 vertices', 'every one-to-one map is a copy', fmt(A.controls.K10.embeddings)],
  c2: ['P itself', 'its 120 symmetries', fmt(A.controls.petersen.embeddings)],
  c3: ['K₁₀,₁₁, a complete bipartite graph', 'no odd cycle, so no copy', fmt(A.controls.K10_11.embeddings)],
  c4: ['The graph with one copy of P added', 'copies found, the first one checked edge by edge', fmt(PL)],
  c5: ['The graph built from the paper’s words', '21 vertices, 105 edges, every degree 10', A.graph.n + ' · ' + A.graph.edges + ' · ' + A.graph.degrees.min]
};

/* the hero: the four items over the five red controls, each a solid block (decided: CERTIFIED, or fired in both
   programs); a hover gives the statement or the control as the record words it */
function hero(w, narrow) {
  const L = narrow ? 8 : 280, cw = narrow ? 66 : 108, gap = 8, ch = 40, top = narrow ? 30 : 14, rowGap = narrow ? 58 : 40;
  const y1 = top, y2 = top + ch + rowGap, h = y2 + ch + 64;
  const alt = 'Two rows of solid blocks. The four items T1 to T4, each CERTIFIED by both programs; under them, the five red controls c1 to c5, each fired in both programs.';
  const o = [CH.open({ w, h, alt })];
  const rowLab = (y, s) => narrow ? CH.txt(L, y - 10, s, 't-lab', 'start') : CH.txt(L - 14, y + ch / 2 + 5, s, 't-lab', 'end');
  o.push(rowLab(y1, 'The four items'));
  o.push(rowLab(y2, 'The five red controls'));
  IDS.forEach((t, i) => {
    const x = L + i * (cw + gap);
    o.push('    <rect x="' + x + '" y="' + y1 + '" width="' + cw + '" height="' + ch + '" rx="4" fill="var(--ink)" ' + CH.hit('', t + ' · CERTIFIED', SHORT[t]).trim() + '/>');
    o.push(CH.txt(x + cw / 2, y1 + ch + 18, t, 't-ax', 'middle'));
  });
  O1.controls.forEach((c, i) => {
    const x = L + i * (cw + gap);
    o.push('    <rect x="' + x + '" y="' + y2 + '" width="' + cw + '" height="' + ch + '" rx="4" fill="var(--ink)" ' + CH.hit('', c.id + ' · fired in both programs', CTL[c.id][0] + ': ' + CTL[c.id][1]).trim() + '/>');
    o.push(CH.txt(x + cw / 2, y2 + ch + 18, c.id, 't-ax', 'middle'));
  });
  o.push(CH.legend([{ token: 'var(--ink)', t: 'CERTIFIED by both programs, or fired in both' }], L, h - 8, null, w - L - 8));
  o.push(CH.close);
  return o.join('\n');
}
const HERO = C.figure({ hero: true, svgRaw: hero(900, false), svgNarrowRaw: hero(380, true), record: REC,
  stop: 'an item is not CERTIFIED, a control did not fire in both programs, or a count the page reads moved',
  caption: 'The four items of the claim, each decided by two programs written apart, and the five red controls that had to fire in both before any item could be certified. All four items are certified and all five controls fired.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · note · generated from the records',
  title: TITLE,
  deck: 'On 3 December 2026 Dermot McCarthy posted a proof that the Ramsey number of the Petersen graph is at least 22, raising the bound of 19 that had stood since 2006. It rests on one graph: the Sachs graph of order 21 contains no Petersen subgraph, and it is self-complementary. I sealed the claim as four finite items and had two programs, written apart, count every copy. There are none, in the graph or in its complement, and the graph is self-complementary.'
}));
O.push(HERO);
O.push(C.tldr({
  findingRaw: e('Both programs count 0 copies of the Petersen graph in the Sachs graph of order 21 and 0 in its complement, and each finds a permutation of the 21 vertices that maps the graph onto its complement, checked on all 210 pairs. So colouring the edges of K₂₁ by the graph and its complement leaves no Petersen graph in one colour, which is what R(P) ≥ 22 means.'),
  mechanismRaw: e('Each program builds the graph from the paper’s definition and counts every one-to-one map of the Petersen graph’s 10 vertices that sends its 15 edges to edges, with no symmetry divided out and no vertex fixed. The same count finds ' + fmt(PL) + ' copies once one copy is planted, and gives the known values on three graphs where the answer is fixed in advance.'),
  checkRaw: m(R.replayCommand) + e(' runs both programs again (about ' + (SEC('A') + SEC('B')) + ' seconds) and refuses unless each equals its kept output and the record is byte for byte the one written.')
}));
O.push(C.stats([
  { k: 'items', v: '4 CERTIFIED', n: 'the theorem, the complement, self-complementarity, the corollary' },
  { k: 'copies in the graph', v: '0', n: 'the same count in both programs' },
  { k: 'copies in its complement', v: '0', n: 'the same count in both programs' },
  { k: 'red controls', v: '5 of 5', n: 'fired in both programs' }
]));
O.push(C.scope('The theorem, the graph and the proof are the authors’: the graph is H. Sachs’s construction of 1962, and the bound and its proof are Dermot McCarthy’s. I checked the finite statement the bound rests on, not the paper’s proof. The two programs are mine, written with Claude agents.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What is not decided here', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'Not the paper’s proof.', text: 'Theorem 1.1 is proved in the paper by a case analysis in prose. I did not read it for correctness. What is decided here is the finite statement, by two exhaustive searches.' },
    { b: 'The last step is a definition.', text: 'From the two zero counts to R(P) ≥ 22 is the definition of the Ramsey number. No program runs it.' },
    { b: 'Separately written, not independent.', text: 'One program was written in Python in my main session, after the seal. The other was written in JavaScript by a fresh agent given only the pre-registration and the paper, which never saw the first. Both are Claude, and both read the same definition of the graph.' },
    { b: 'Self-complementarity rests on a check.', text: 'The two searches for the permutation are alike, and they found the same one. What T3 rests on is that each program checked its permutation on all 210 pairs of vertices.' },
    { b: 'Witnesses.', text: 'The planted control reads each program’s own check of the copy it found; the recorder does not check a witness itself.' }
  ].concat(R.notDecided.slice(2).map((t) => ({ b: 'Not decided either.', text: t.charAt(0).toUpperCase() + t.slice(1).replace(/'/g, '’') + '.' }))).concat([
    { text: 'One machine, one attempt, no outside replay.' }
  ]))
}));

O.push(C.section({
  lab: 'the items', title: 'The four items, as sealed', id: 'items',
  bodyRaw: C.table({ cols: [{ h: 'item' }, { h: 'what was decided' }, { h: 'verdict' }],
    rows: IDS.map((t) => [t, SHORT[t], IT[t].verdict]) })
    + C.plainList(IDS.map((t) => ({ b: t + '.', text: IT[t].statement.text })))
    + C.pRaw(e('The permutation both programs found turns each block of four consecutive vertices by one and fixes vertex 21: ') + m(PERM.join(' ')) + e('.'))
}));

O.push(C.section({
  lab: 'the controls', title: 'Five red controls, fired before any item could pass', id: 'controls',
  bodyRaw: C.pRaw(e('A control that does not fire in both programs refuses every item. Each control has a value fixed before the run, except the planted one, which only has to find a copy and check it.'))
    + C.table({ cols: [{ h: 'control' }, { h: 'graph' }, { h: 'expected' }, { h: 'both programs' }],
      rows: O1.controls.map((c) => [c.id, CTL[c.id][0], CTL[c.id][1], CTL[c.id][2]]) })
}));

O.push(C.section({
  lab: 'the method', title: 'How it was decided', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Sealed first.', text: 'The pre-registration and the lane plan were committed at ' + SEALED + ', before either program existed: the claimant’s words, the four items, the five controls, the output format and a forecast for each item. Every forecast came true.' },
    { b: 'Two programs.', text: 'One in Python, one in JavaScript, both in exact integers, each with its own search: the first places the outer five-cycle of the Petersen graph and then its inner pentagram, the second takes the ten vertices in their natural order. They agree on every value they print.' },
    { b: 'The record.', text: 'The lane recorder wrote the record from the sealed plan with no change to it. From the seal to the record took ' + S2RT + '. This was pilot 2 of a rebuild of this machine, and its clock is kept beside the record.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'Both programs.', raw: m(R.replayCommand) + e(' runs ') + rec('instruments/petersen/decide_a.py', 'decide_a.py') + e(' and ') + rec('instruments/petersen/decide_b.mjs', 'decide_b.mjs') + e(' again and compares ') + rec(REC) + e(' byte for byte.') },
    { b: 'The plan.', raw: rec('corpus/petersen-ramsey/preregistration.json', 'The pre-registration') + e(', ') + rec('corpus/petersen-ramsey/lane.plan.json', 'the lane plan') + e(', and what was read after the record: ') + rec('corpus/petersen-ramsey/READ-AFTER.md', 'READ-AFTER.md') + e('.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The bound and its proof.', raw: e('Dermot McCarthy, “On the Ramsey number of the Petersen graph”, ') + a('https://arxiv.org/abs/2612.06228', 'arXiv:2612.06228') + e(' (3 December 2026, CC BY 4.0).') },
    { b: 'The graph.', text: 'H. Sachs, “Über selbstkomplementäre Graphen”, Publicationes Mathematicae Debrecen 9 (1962), 270–288.' },
    { b: 'The bound it improves.', text: 'H. Harborth and S. Krause, “Distance Ramsey Numbers”, Utilitas Mathematica 70 (2006), 197–200: R(P) ≥ 19, as the paper cites it.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-petersen-ramsey.js from ' + REC + ' (' + R.replayCommand + '). I did this with Claude agents (Anthropic), which wrote both programs under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-petersen-ramsey.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-petersen-ramsey.png', alt: OG.alt('petersen-ramsey') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'petersen-ramsey.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/petersen-ramsey.html', og,
    desc: 'McCarthy’s lower bound R(P) ≥ 22 for the Petersen graph rests on one graph of order 21. Two programs written apart count no Petersen subgraph in it or in its complement, and the graph is self-complementary; the prose proof is not checked.' }));
console.log('reports/petersen-ramsey.html written · ' + IDS.map((t) => t + ' ' + IT[t].verdict).join(' · '));
