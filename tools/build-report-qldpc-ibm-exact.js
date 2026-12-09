#!/usr/bin/env node
/* build-report-qldpc-ibm-exact.js — reports/qldpc-ibm-exact.html: IBM Research's AI-found quantum codes whose
   distance IBM's own files mark EXACT (376 codes), each re-decided at proof level.

   THE CODES ARE NOT OURS. The codes, their rows and the distances they list are IBM Research's. What is not checked
   comes first. Every number, verdict word and list is read from certs/qldpc-ibm-exact-376.json
   (tools/record-qldpc-ibm-exact-376.js, which re-derives it from corpus/qldpc-ibm-exact-376 with --check); the build
   refuses when a count stops adding up. From 9 December 2026 the page reads that record, which supersedes
   certs/qldpc-ibm-exact.json (8 December, 370 of 376; kept as it was). The page is written for every code decided: it
   refuses a record with a REFUSED code.

   usage: node tools/build-report-qldpc-ibm-exact.js                                                               MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const die = (m) => { console.error('QLDPC IBM-EXACT REPORT REFUSED: ' + m); process.exit(1); };
const REC = 'certs/qldpc-ibm-exact-376.json';
const CORP = 'corpus/qldpc-ibm-exact-376';
const R = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const RES = JSON.parse(fs.readFileSync(path.join(ROOT, CORP, 'results.json'), 'utf8')).codes;
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const N = (x) => Number(x).toLocaleString('en-US');
const B = (b) => b >= 1e9 ? (b / 1e9).toFixed(2) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(1) + ' MB' : b >= 1e3 ? Math.round(b / 1e3) + ' kB' : b + ' B';
const MIN = (s) => Math.round(s / 60) + '\u00a0min';
const utc = (iso) => iso.slice(11, 16) + ' UTC';
const T = R.totals, CO = R.cost, RP = R.replay;

/* the counts this page states, re-added from the per-code facts */
if (T.codes !== 376 || RES.length !== 376) die('the population is not 376 codes');
if (T.refuted !== 0 || RES.some((c) => /^REFUTED/.test(c.verdict))) die('a code is REFUTED: this page states none is');
if (RES.filter((c) => c.certified).length !== T.certified || T.certified + T.refused !== T.codes) die('the certified and refused counts do not add up');
if (R.byStratum.reduce((s, x) => s + x.codes, 0) !== T.codes || R.byStratum.reduce((s, x) => s + x.certified, 0) !== T.certified) die('the strata do not add up');
if (T.refused !== 0 || R.refused.length !== 0 || R.refusedCodes.length !== 0 || T.certified !== T.codes || T.claimRowsCertified !== T.claimRows) die('a code is not decided: this page states every one is');
if (RP.witnesses !== T.certified || RP.codes !== T.codes || RP.rows !== T.claimRows) die('the replay counts and the totals disagree');
const MOVED = R.prior.moved, PRIOR = R.prior;
const A4 = 'B, rerun on a second pod after amendment A4', A5 = 'B, rerun on a second pod after amendments A3 and A5';
const CAP4 = MOVED.filter((c) => c.stage === A4), CTL5 = MOVED.filter((c) => c.stage === A5);
if (PRIOR.certified + MOVED.length !== T.certified || PRIOR.refuted !== 0 || CAP4.length + CTL5.length !== MOVED.length || CAP4.length !== CO.rerunA4A5.a4.codes || CTL5.length !== CO.rerunA4A5.a5.codes) die('the codes of 9 December no longer split as this page says');
if (!CAP4.every((c) => /over the 4 GiB cap/.test(c.was)) || !CTL5.every((c) => /no wrong code/.test(c.was))) die('the causes of 8 December no longer read as this page says');
const TITLE = 'IBM’s exact quantum-code distances: all ' + N(T.codes) + ' proved, none found wrong';
const POD = RES.filter((c) => c.stage === 'B' || c.stage === 'A, rerun on the pod');
if (POD.length + MOVED.length !== CO.pod.codes - CO.rerunA2.codes || !POD.every((c) => c.certified)) die('the launches no longer split as this page says');
const BIG6 = RES.filter((c) => CAP4.some((x) => x.name === c.name)).flatMap((c) => c.lower.map((x) => x.proof.bytes));
const BIGMIN = Math.min(...BIG6), BIGMAX = Math.max(...BIG6);
const WALL4 = (Date.parse(CO.rerunA4A5.a5.end) - Date.parse(CO.rerunA4A5.a4.start)) / 1000;
const DAY = (iso) => Number(iso.slice(8, 10)) + ' December';
const isMoved = new Set(MOVED.map((c) => c.name));

/* figure A (hero) — one cell per code, in order of claimed distance: solid where the claimed distance is proved. Every
   cell is solid; none is crossed out: no claim was refuted. The six decided on 9 December say so on hover. */
const order = RES.slice().sort((x, y) => x.claimedD - y.claimedD || (x.kind < y.kind ? -1 : x.kind > y.kind ? 1 : 0) || x.n - y.n || (x.name < y.name ? -1 : 1));
const cells = order.map((c) => ({ token: 'var(--ink)',
  k: (c.kind === 'pbb' ? 'perturbed (non-CSS) ' : 'bivariate-bicycle ') + '[[' + c.n + ',' + c.k + ']] · claimed d = ' + c.claimedD + ' · ' + c.name.replace(/^p5_/, ''),
  v: 'CERTIFIED: d = ' + c.claimedD + ' proved' + (isMoved.has(c.name) ? ' (decided 9 December)' : '') }));
const keys = [{ token: 'var(--ink)', t: N(T.certified) + ' CERTIFIED: the claimed distance proved' }];
const ALT = N(T.codes) + ' cells, one per code, ordered by the distance IBM claims, from ' + T.dMin + ' to ' + T.dMax + '. All ' + N(T.certified) + ' are solid: the claimed distance is proved. None is crossed out: no claimed distance was found wrong.';
const HERO = C.figure({ hero: true,
  svgRaw: CH.strip({ w: 900, perRow: 47, cell: 14, padL: 6, items: cells, keys, alt: ALT }),
  svgNarrowRaw: CH.strip({ w: 380, perRow: 24, cell: 11, padL: 4, items: cells, keys, alt: ALT }),
  record: REC, stop: 'a verdict is REFUTED or REFUSED, or the cells, the strata and the totals stop adding up',
  caption: 'Every code IBM’s files mark EXACT, one cell each, in order of the distance claimed, row by row (' + T.dMin + ' at the top left, ' + T.dMax + ' at the bottom right). Solid: the claimed distance is proved, for every one. Hover a cell for its code.' });

/* figure B — the largest certified proof per stratum: the cost of a proof grows with the distance, and the perturbed
   (non-CSS) codes cost far more than the bivariate-bicycle ones at the same distance */
const strata = R.byStratum.filter((s) => s.certified > 0);
const label = (s) => (s.kind === 'pbb' ? 'perturbed ' : 'bicycle ') + s.n + ' · d ' + s.claimedD;
const barsOf = (w, narrow) => CH.bars({ w, logX: true, min: 1e3, max: 1e10, rowH: narrow ? 24 : 26, padL: narrow ? 128 : 170, padR: narrow ? 64 : 80,
  rows: strata.map((s) => ({ k: label(s), v: s.largestCertifiedProofBytes, lab: B(s.largestCertifiedProofBytes), token: s.kind === 'pbb' ? 'var(--ink)' : 'var(--c-2)',
    hover: B(s.largestCertifiedProofBytes) + ' · ' + s.certified + ' of ' + s.codes + ' certified' })),
  xTicks: [1e3, 1e6, 1e9].map((v) => ({ v, t: B(v) })), xLabel: 'largest LRAT proof among the stratum’s certified codes (log scale)',
  keys: [{ token: 'var(--ink)', t: 'perturbed (non-CSS) codes' }, { token: 'var(--c-2)', t: 'bivariate-bicycle (CSS) codes' }],
  alt: strata.map((s) => label(s) + ': ' + B(s.largestCertifiedProofBytes)).join('. ') + '.' });
const big = (k, n, d) => (R.byStratum.find((s) => s.kind === k && s.n === n && s.claimedD === d) || {}).largestCertifiedProofBytes;
if (!(big('pbb', 144, 12) > 5 * big('bb', 144, 12) && big('pbb', 108, 12) > big('bb', 144, 12))) die('the perturbed codes no longer cost far more proof than the bicycle codes at d = 12');
const FIG_PROOF = C.figure({ svgRaw: barsOf(900, false), record: REC,
  stop: 'the perturbed codes no longer cost several times the proof of the bicycle codes at d = 12',
  caption: 'What a proof costs. At d = 12 the largest certified proof is ' + B(big('bb', 144, 12)) + ' for a 144-qubit bivariate-bicycle code, ' + B(big('pbb', 108, 12)) + ' for a 108-qubit perturbed code and ' + B(big('pbb', 144, 12)) + ' for a 144-qubit one. The proofs of ' + CAP4.length + ' of the 144-qubit perturbed codes passed the 4 GiB cap set before the first run; they were decided on ' + DAY(CO.rerunA4A5.a4.end) + ' with a 32 GiB cap, at ' + B(BIGMIN) + ' to ' + B(BIGMAX) + ' a proof.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · report · generated from the records',
  title: TITLE,
  deck: 'IBM Research’s qcode-discovery repository, whose codes were found by a search guided by language models, marks the minimum distance of ' + N(T.codes) + ' codes as exact. '
    + 'I re-decided each one with SAT proofs that two independent checkers accept, one of them formally verified, with Claude agents (Anthropic) writing the encodings and the checks under my direction. '
    + 'All ' + N(T.certified) + ' distances are confirmed and none is wrong: ' + N(PRIOR.certified) + ' on 8 December 2026, the last ' + MOVED.length + ' on 9 December under amendments sealed before their run.'
}));
O.push(HERO);

O.push(C.tldr({
  findingRaw: e('For all ' + N(T.codes) + ' codes, the distance IBM lists is now proved: no nontrivial logical operator lighter than it exists (an LRAT proof per orbit of the code’s symmetries, each accepted by lrat-check and by cake_lpr), and one of exactly that weight does (found and replayed). ' + N(PRIOR.certified) + ' were decided on 8 December. The last ' + MOVED.length + ' were decided on 9 December: ' + CAP4.length + ' whose proofs had passed the 4 GiB size cap, run again with a 32 GiB cap, and ' + CTL5.length + ' that lacked a control the rules require, run again with that control.'),
  mechanismRaw: e('Each question “is there a nontrivial logical of weight at most d − 1 through this qubit?” is written as a CNF, checked line by line against the code by a separate translation checker, solved by CaDiCaL, and its proof of “no” checked twice. The code’s symmetries carry any logical onto one of a few qubits, so a few anchors cover every logical.'),
  checkRaw: m(R.replayCommand) + e(' rebuilds every code from IBM’s rows and replays every witness in about two seconds, with the standard library. ') + m(R.replayCommand + ' --cnf p5_C02343') + e(' re-writes one code’s CNFs byte for byte, for a solver and the two checkers to redo the proofs.')
}));

O.push(C.stats([
  { k: 'distances confirmed', v: N(T.certified) + ' of ' + N(T.codes), n: N(T.claimRowsCertified) + ' of ' + N(T.claimRows) + ' claim rows' },
  { k: 'found wrong', v: '0', n: 'a logical of the claimed weight exists for all ' + N(T.certified) },
  { k: 'proofs checked twice', v: N(T.lowerProofs), n: B(T.lowerProofBytes) + ' of LRAT, two checkers each' },
  { k: 'what it cost', v: 'US$ ' + CO.spendUsd.toFixed(2), n: 'two rented machines and a laptop' }
]));

O.push(C.scope('The codes, their rows and the distances they list are IBM Research’s (' + R.papers.map((p) => p.authors.join(', ').replace(/, ([^,]*)$/, ' and $1') + ', arXiv:' + p.arxiv).join('; ') + '). Nothing from their repository was executed: their rows are read as data. The encodings, the checks and the replay are mine, written with Claude agents; the solver and both proof checkers are other people’s tools, credited below.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What this rests on, and what was not checked', id: 'limits',
  bodyRaw: C.plainList([
      { b: 'The proofs are not on this site.', text: 'Their sha256 and sizes are in the record, ' + B(T.lowerProofBytes) + ' in all. Not all of the largest were kept. The ' + BIG6.length + ' largest, ' + B(BIGMIN) + ' to ' + B(BIGMAX) + ' each, for the ' + CAP4.length + ' codes decided on ' + DAY(CO.rerunA4A5.a4.end) + ' at d = 12, were checked by both checkers on the rented machine and deleted with it. Any proof can be made again from its CNF, which the replay re-writes, and checked against the recorded hash.' },
      { b: 'What a certified distance rests on.', text: 'That each CNF says what it should (a separate translation checker read every instance against the code, and planted mistakes in it were caught); that the anchors suffice (the code’s symmetries, re-verified by rank); and the two checkers, not the solver. ' + R.lratCheckCaveat },
      { b: 'The rules were amended five times, each time before the launch it governs.', text: 'First to move the run to a rented machine. Then to fix a red-control script of mine that stopped on two code shapes, refusing ' + CO.rerunA2.codes + ' codes for a reason that was not theirs; the run before the fix had confirmed ' + N(POD.length) + ' of its ' + CO.pod.codes + ' codes, that result stands as recorded, and the ' + CO.rerunA2.codes + ' codes run again under the fix are counted above with their new verdicts. Then three more for the last ' + MOVED.length + ' codes: a 32 GiB proof cap for ' + CAP4.length + ' of them on a second rented machine; a wider rule to pick the wrong code that the control needs, for the other ' + CTL5.length + '; and those ' + CTL5.length + ' moved to the same machine, because the laptop was short of disk space.' },
      { b: 'One amendment was written after part of its codes’ results were seen.', text: R.afterSeen[0].text + ' The wider rule adds the control the rules require; it does not change the proofs that decide the distance.' },
      { b: 'One note was written after every result was seen.', text: R.afterSeen[1].text },
      { b: 'Prior art, as of 8 December 2026.', text: R.priorArt.result + ' It was not searched again for the six codes of 9 December.' }
    ])
}));

O.push(C.section({
  lab: 'the claims', title: 'What IBM’s files say', id: 'claims',
  bodyRaw: C.pRaw(e('The repository ') + a(R.ibm.repository, 'qiskit-community/qcode-discovery') + e(' searches for bivariate-bicycle quantum codes, and perturbed (non-CSS) variants, with an evolutionary loop of language models. Its result files give each code’s construction, its number of logical qubits k and its distance d, with fields that say how the distance was obtained. A census of the repository (the commit and every file’s sha256 are pinned in the record) found ' + N(T.claimRows) + ' rows whose own fields mark the distance exact (for example ') + m('d_is_exact: true') + e(' with no upper-bound flag, or an exact MILP status), on ' + N(T.codes) + ' distinct codes: ' + N(T.bb) + ' bivariate-bicycle and ' + N(T.pbb) + ' perturbed, from ' + T.dMin + ' to ' + T.dMax + '.'))
    + C.table({ cols: [{ h: 'paper' }, { h: 'claim rows' }], rows: R.papers.map((p) => [{ raw: a('https://arxiv.org/abs/' + p.arxiv, '“' + p.title + '”') + e(' (arXiv:' + p.arxiv + ')') }, { raw: m(N(p.rows)) }]) })
    + C.pRaw(e('Each row is copied, unmodified where its file is line-based, into ') + rec(CORP + '/ibm/rows.jsonl', 'rows.jsonl') + e(', and the replay checks that each one says exact by its own fields and gives the same code as the file the runs used.'))
}));

O.push(C.section({
  lab: 'the method', title: 'How each distance was decided', id: 'method',
  bodyRaw: C.plainList([
    { b: 'The lower end.', text: 'For a claimed distance d: is there a nontrivial logical operator of weight at most d − 1 whose support contains the anchor qubit? Each such instance was written as a CNF, read back line by line against the code by a separate translation checker, and found unsatisfiable by CaDiCaL 3.0.1, which wrote an LRAT proof; the proof was accepted by lrat-check and by cake_lpr, a checker verified in CakeML, with the hashes of CNF and proof checked before and after each.' },
    { b: 'Why a few anchors are enough.', text: 'An exact search found permutations of the qubits that map the stabilizer group onto itself; they carry any logical onto one of a few representative qubits. A second program re-verified each permutation by rank and recomputed the orbits.' },
    { b: 'The upper end.', text: 'The same question at weight d had a solution: a logical of weight exactly d, decoded and re-checked by separate code (it commutes with every generator and is not a stabilizer).' },
    { b: 'The controls.', text: 'Per code: planted mistakes in the CNF and in its map that the translation checker must catch; a valid code of the same shape that it must reject at the matrix comparison; a truncated, a tampered and a mis-hinted proof, and a proof checked against the wrong CNF, that the checkers must refuse; a tampered symmetry that must fail. Per launch: the solver, proof-size and disk caps must each stop a run. A control that does not fire makes the code REFUSED.' }
  ])
}));

O.push(C.section({ lab: 'what a proof costs', title: 'At the same size and distance, the perturbed codes cost far more proof', id: 'cost-of-proof', bodyRaw: FIG_PROOF }));

const how9 = (c) => c.stage === A4 ? 'run again with a 32 GiB proof cap' : 'run again with a wrong code from the wider rule';
O.push(C.section({
  lab: 'the last six', title: 'The ' + MOVED.length + ' codes decided on 9 December, one by one', id: 'refused', wide: true,
  bodyRaw: C.pRaw(e('On 8 December these ' + MOVED.length + ' were REFUSED, each with its cause, and the page said so. A logical of the claimed weight had been replayed for each, so none of their distances was too high; the question was whether it was lower.'))
    + C.plainList(MOVED.map((c) => ({ b: c.name.replace(/^p5_/, '') + ', ' + (c.kind === 'pbb' ? 'perturbed' : 'bivariate-bicycle') + ' [[' + c.n + ',' + c.k + ']], claimed d = ' + c.claimedD + '.',
    raw: e('On 8 December, ' + c.was + '. On 9 December, ' + how9(c) + ': ' + c.now + ', ' + c.lowerProofs + ' lower-bound proofs, the largest ' + B(c.largestProofBytes) + '. IBM’s ' + (c.rows.length > 1 ? 'rows' : 'row') + ': ') + c.rows.map((r) => m(r.file.replace(/^results\//, '')) + e(', record ' + r.row)).join(e('; ')) + e(' (records counted from 0).') })))
}));

O.push(C.section({
  lab: 'the method', title: 'The rules were sealed before each launch', id: 'seals',
  bodyRaw: C.pRaw(e('The rules, caps and forecasts were written and committed first, and their sha256 recorded: the plan at ' + utc(R.seal.rulesSealed) + ' (') + m(R.seal.rulesSha256.slice(0, 16) + '…') + e('), the move to a rented machine at ' + utc(R.seal.a1Sealed) + ' (') + m(R.seal.a1Sha256.slice(0, 16) + '…') + e('), the script fix at ' + utc(R.seal.a2Sealed) + ' (') + m(R.seal.a2Sha256.slice(0, 16) + '…') + e(') and the wider rule with the larger cap at ' + utc(R.seal.a3a4Sealed) + ' (') + m(R.seal.a3a4Sha256.slice(0, 16) + '…') + e('), all on 8 December 2026, and the move of the last three codes to the second machine at ' + utc(R.seal.a5Sealed) + ' on 9 December (') + m(R.seal.a5Sha256.slice(0, 16) + '…') + e('), each before the launch it governs. The rules are in a private working repository; ') + rec(CORP + '/seals.txt', 'the seal lines') + e(' are copied here.'))
    + C.plainList([['A pilot, one code per stratum', CO.stageA], ['The rest, and two pilot codes again', CO.pod], ['The codes my script had refused, after the fix', CO.rerunA2],
      ['The last six, on a second rented machine, in two launches', { codes: CO.rerunA4A5.codes, where: CO.rerunA4A5.where, wallS: WALL4, cpuS: CO.rerunA4A5.cpuS }]]
      .map(([k, x]) => ({ b: k + '.', text: N(x.codes) + ' codes on ' + x.where + ': ' + MIN(x.wallS) + ' from launch to the last code, ' + N(Math.round(x.cpuS)) + ' s of solver and checker CPU.' })))
    + C.pRaw(e('The first rented machine billed US$ ' + CO.pod.usdPerHour + ' an hour and was deleted once every record was home: US$ ' + CO.pod.spendUsd.toFixed(2) + ', read from the account balance before and after (the quote was US$ ' + CO.pod.quoteUsd.toFixed(2) + ', the ceiling US$ ' + CO.pod.ceilingUsd + '). The second billed US$ ' + CO.rerunA4A5.usdPerHour + ' an hour and was up ' + MIN(CO.rerunA4A5.upS) + ', setting up included: US$ ' + CO.rerunA4A5.spendUsd.toFixed(2) + ', its time up at that rate, since the provider’s billing lagged (the quote was US$ ' + CO.rerunA4A5.quoteUsd.toFixed(2) + ', the ceiling US$ ' + CO.rerunA4A5.ceilingUsd + '). US$ ' + CO.spendUsd.toFixed(2) + ' in all. Two pilot codes ended without a verdict on the laptop, one at its disk floor and one at a stop in a script; both were run again on the first rented machine and are confirmed.'))
}));

O.push(C.section({
  lab: 'prior art', title: 'What was searched', id: 'prior',
  bodyRaw: C.pRaw(e(R.priorArt.result))
    + C.plainList(R.priorArt.searched.map((s) => ({ b: s.source + '.', text: s.holds.charAt(0).toUpperCase() + s.holds.slice(1) + '. Source: ' + s.asRead + '.' })))
    + C.pRaw(rec(CORP + '/prior-art.tsv', 'The search record') + e(' lists each source.'))
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'Every claim and every witness.', raw: m(R.replayCommand) + e(' from a clone of this repository: Python’s standard library only, about two seconds. For each of the ' + N(RP.rows) + ' rows: exact by its own fields, the same code as the runs used. For each code: the generators built from IBM’s row commute and give k. For each witness: weight d, commutes with every generator, not a stabilizer. Then ' + RP.redControls.length + ' red controls, each of which must fire.') },
    { b: 'The lower end, for any code.', raw: m(R.replayCommand + ' --cnf p5_C02343') + e(' re-verifies the code’s anchors and re-writes each of its lower-bound CNFs, comparing its sha256 with the one whose proof both checkers accepted (all ' + N(RP.cnfReWritten) + ' CNFs and ' + N(RP.anchorSets) + ' anchor sets in about a minute and a half: ') + rec(CORP + '/replay-cnf-output.txt', 'the output') + e('). Then ') + m('cadical --lrat=true --binary=false x.cnf x.lrat') + e(' and ') + m('cake_lpr x.cnf x.lrat') + e('.') },
    { b: 'The record.', raw: m('node tools/record-qldpc-ibm-exact-376.js --check') + e(' re-derives every number on this page from ') + rec(CORP) + e(', whose ' + N(R.provenance.files) + ' files are pinned by sha256 in ') + rec(CORP + '/PROVENANCE.json', 'PROVENANCE.json') + e('. It supersedes the record of 8 December, ') + rec(PRIOR.record) + e(' (' + N(PRIOR.certified) + ' of ' + N(T.codes) + '), which stays as it was, with its own folder and writer.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The codes and their claims.', raw: R.papers.map((p) => e(p.authors.join(', ').replace(/, ([^,]*)$/, ' and $1') + ', IBM Research: ') + a('https://arxiv.org/abs/' + p.arxiv, '“' + p.title + '”')).join(e('; ')) + e('; ') + a(R.ibm.repository, 'qcode-discovery') + e(' (Apache-2.0; the rows are copied with ') + rec(CORP + '/ibm/NOTICE.md', 'a notice') + e(').') },
    { b: 'The solver.', raw: a('https://github.com/arminbiere/cadical', 'CaDiCaL') + e(' 3.0.1, by Armin Biere and colleagues.') },
    { b: 'The proof checkers.', raw: e('lrat-check from ') + a('https://github.com/marijnheule/drat-trim', 'drat-trim') + e(', by Marijn Heule and colleagues; ') + a('https://github.com/tanyongkiam/cake_lpr', 'cake_lpr') + e(', by Yong Kiam Tan, Marijn Heule and Magnus Myreen, verified in CakeML.') },
    { b: 'The weight counter.', text: 'The sequential counter encoding of Carsten Sinz (2005).' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-qldpc-ibm-exact.js from ' + REC + ' (tools/record-qldpc-ibm-exact-376.js --check). I did this with Claude agents (Anthropic), which wrote the encodings, the checks and the replay under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-qldpc-ibm-exact.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-qldpc-ibm-exact.png', alt: OG.alt('qldpc-ibm-exact') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'qldpc-ibm-exact.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/qldpc-ibm-exact.html', og,
    desc: 'IBM Research’s qcode-discovery marks the distance of 376 AI-found quantum codes as exact. Re-decided with SAT proofs checked twice, one checker formally verified: all ' + N(T.certified) + ' confirmed, none wrong.' }));
console.log('reports/qldpc-ibm-exact.html written · ' + N(T.certified) + ' CERTIFIED · ' + N(T.refused) + ' REFUSED · 0 REFUTED');
