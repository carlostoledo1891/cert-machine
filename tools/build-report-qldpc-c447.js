#!/usr/bin/env node
/* build-report-qldpc-c447.js — reports/qldpc-c447.html: the distance of IBM Research's PBB [[360,12]] code
   c447dcb2d101746f, listed at d = 24 in the qcode-discovery Campaign 7 catalogue: a logical operator of weight 20
   (d <= 20) and a lower bound d >= 13 from two LRAT proofs, each accepted by lrat-check and by cake_lpr.

   THE CODE IS NOT OURS. The code, its catalogue line and the distance it lists are IBM Research's. What stays open
   (the exact distance) comes first. Every number, verdict word and quotation is read from certs/qldpc-c447.json
   (tools/record-qldpc-c447.js, which re-derives it from corpus/qldpc-c447 with --check); the build refuses when a
   verdict is not the one this page states or a figure's numbers stop adding up.

   usage: node tools/build-report-qldpc-c447.js                                                                     MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));   /* the page's own light art card (og-qldpc-c447.png) */
const die = (m) => { console.error('QLDPC C447 REPORT REFUSED: ' + m); process.exit(1); };
const REC = 'certs/qldpc-c447.json';
const R = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const N = (x) => Number(x).toLocaleString('en-US');
const GB = (b) => (b / 1e9).toFixed(1) + ' GB';
const s1 = (x) => Number(x).toFixed(1) + ' s';
const hm = (sec) => Math.floor(sec / 3600) + ' h ' + Math.round((sec % 3600) / 60) + ' min';
const utc = (iso) => iso.slice(11, 16) + ' UTC';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (iso) => Number(iso.slice(8, 10)) + ' ' + MONTHS[Number(iso.slice(5, 7)) - 1] + ' ' + iso.slice(0, 4);

/* the words this page states, each read back from the record */
const SAYS = { catalogueDistance24: 'REFUTED', lowerBound13: 'CERTIFIED', exactDistance: 'REFUSED' };
for (const [k, v] of Object.entries(SAYS)) if (R.verdicts[k] !== v) die(k + ' is ' + R.verdicts[k] + ' in ' + REC + ', and this page states ' + v);
if (!/^The code and its catalogue line are IBM Research’s\./.test(R.undecided)) die('the record no longer says first whose code it is');
const IV = R.interval, CF = R.catalogue.fields, LO = R.lower, UP = R.upper, PA = R.priorArt, CO = R.cost;
if (!(IV.lower === LO.dAtLeast && IV.upper === UP.dAtMost && LO.dAtLeast === LO.t + 1 && UP.support.length === UP.dAtMost)) die('the interval and its two ends disagree');
if (!(CF.d === 24 && CF.d_is_upper_bound === true && CF.milp_exact === false)) die('the catalogue fields are not the ones this page quotes');
const [I0, I180] = LO.instances;
const RM = R.catalogue.readmeRow.split('|').map((x) => x.trim().replace(/\*\*/g, '')).filter(Boolean);
if (!(RM[0] === '[[360,12,≤24]]' && RM[2] === '≤24' && RM[3] === '≤19.2' && /^Highest trusted PBB FOM/.test(RM[4]))) die('the README row no longer reads as quoted');
const TITLE = 'The [[360,12]] code IBM lists at distance 24: between ' + IV.lower + ' and ' + IV.upper;

/* figure A (hero) — the distance on one ruler: the decided interval and its two ends, solid; the catalogue's 24, read
   (dashed). Bands: what each end rules out, and what stays open. */
const RP = (ptr) => ({ path: REC, ptr });
const ruler = (w, narrow) => CH.ruler({
  w, x0: 0, x1: 26, xTicks: [0, 5, 10, 15, 25].map((v) => ({ v, t: String(v) })), edges: [IV.lower, IV.upper],
  bands: [{ x0: 0, x1: IV.lower, t: 'ruled out', token: 'var(--rule-soft)' },
    { x0: IV.lower, x1: IV.upper, t: 'open', token: 'var(--rule)' },
    { x0: IV.upper, x1: 26, t: 'ruled out', token: 'var(--rule-soft)' }],
  note: narrow ? 'the distance d' : 'the distance d of the [[360,12]] code c447dcb2d101746f',
  brackets: [{ x0: IV.lower, x1: IV.upper, t: IV.lower + ' ≤ d ≤ ' + IV.upper, standing: W.DECIDED, rec: RP('/interval') }],
  marks: [
    { x: IV.lower, t: narrow ? 'proof: d ≥ ' + IV.lower : 'two proofs: no logical of weight ≤ ' + LO.t, standing: W.DECIDED, anchor: 'end', rec: RP('/lower/dAtLeast') },
    { x: IV.upper, t: narrow ? 'witness: d ≤ ' + IV.upper : 'a logical of weight ' + UP.dAtMost, standing: W.DECIDED, anchor: 'start', rec: RP('/upper/dAtMost') },
    { x: CF.d, t: narrow ? 'catalogue: ' + CF.d : 'the catalogue’s d = ' + CF.d + ' (an upper bound)', standing: W.COMPUTED, anchor: 'end', rec: RP('/catalogue/fields/d') }],
  keys: [{ kind: 'line', token: 'var(--ink)', t: 'decided here (solid)' }, { kind: 'dash', token: 'var(--ink-2)', t: 'printed in the catalogue, read (dashed)' }],
  alt: 'A ruler of the distance d from 0 to 26. Below ' + IV.lower + ': ruled out by two proofs that no nontrivial logical of weight ' + LO.t + ' or less exists. From ' + IV.lower + ' to ' + IV.upper + ': open. Above ' + IV.upper + ': ruled out by a logical operator of weight ' + UP.dAtMost + '. Both ends are solid marks, decided here. A dashed mark at ' + CF.d + ' is the distance the catalogue lists, an upper bound in its own fields.'
});
const HERO = C.figure({ hero: true, svgRaw: ruler(900, false), svgNarrowRaw: ruler(380, true), record: REC,
  stop: 'the interval’s ends are not the lower bound’s t + 1 and the witness’s weight, or a verdict word is not the one stated',
  caption: 'Where the distance can be. A logical operator of weight ' + UP.dAtMost + ' caps it at ' + IV.upper + '; two proofs that no nontrivial logical of weight ' + LO.t + ' or less exists put it at ' + IV.lower + ' or more. The catalogue’s ' + CF.d + ' is drawn dashed: a number printed elsewhere, read here, never decided here.' });

/* figure B — the lower ladder: proof size per weight t, both anchors, and the run that stopped at the cap */
const LAD = LO.ladder.filter((r) => r.proofBytes !== null);
const capGB = LO.stoppedAt.capBytes / 1e9;
const steps = [9, 10, 11].flatMap((t) => [0, 180].map((q) => LAD.find((r) => r.t === t + 1 && r.anchor === q).proofBytes / LAD.find((r) => r.t === t && r.anchor === q).proofBytes));
if (!steps.every((x) => x > 1.8 && x < 2.5)) die('the proofs no longer grow about twofold per step: ' + steps.map((x) => x.toFixed(2)).join(', '));
const GROW = 'two';
const brows = LAD.map((r) => ({ k: 't = ' + r.t + ' · qubit ' + r.anchor, v: r.proofBytes / 1e9, lab: r.verdict === 'CERTIFIED' ? GB(r.proofBytes) : 'stopped: cap', hover: GB(r.proofBytes) }));
if (LAD.filter((r) => r.verdict === 'CERTIFIED').length !== 8 || LAD[LAD.length - 1].t !== 13) die('the ladder is not four rungs at two anchors and the stop at t = 13');
const ladder = (w) => CH.bars({ w, rows: brows, max: 12, rowH: 28, padL: 150, padR: 96,
  xTicks: [0, 4, 8, 12].map((v) => ({ v, t: String(v) })), xLabel: 'LRAT proof size, GB', token: 'var(--ink)',
  alt: LAD.map((r) => 't = ' + r.t + ' at qubit ' + r.anchor + ': ' + GB(r.proofBytes) + (r.verdict === 'CERTIFIED' ? ', UNSAT, accepted by both checkers' : ', stopped at the proof cap')).join('. ') + '.' });
const FIG_LADDER = C.figure({ svgRaw: ladder(560), wide: false, record: [REC, 'corpus/qldpc-c447/lower-bound.json'],
  stop: 'a rung is not UNSAT with both checkers accepting at both anchors, or the ladder does not stop at t = 13 on the cap',
  caption: 'The lower ladder. Every bar but the last is an UNSAT instance whose proof both checkers accepted. For each weight t, “a nontrivial logical of weight at most t through this qubit” was refuted at both orbit representatives, qubits 0 and 180, with a proof each; the proofs grow about ' + GROW + '-fold per step. At t = 13 the proof passed the ' + capGB.toFixed(1) + ' GB (10 GiB) cap and the run stopped, as the rules set before the run require.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · report · generated from the records',
  title: TITLE,
  deck: 'IBM Research’s qcode-discovery catalogue, built with an LLM-guided search, lists the non-CSS code c447dcb2d101746f at distance ' + CF.d + ' and figure of merit ' + CF.fom + '. '
    + 'I found a logical operator of weight ' + UP.dAtMost + ' and proved that none of weight ' + LO.t + ' or less exists, with Claude agents (Anthropic) writing the search and the checks under my direction. '
    + 'The distance is between ' + IV.lower + ' and ' + IV.upper + '; its exact value is open.'
}));
O.push(HERO);
O.push('<div class="col">' + W.legendHtml({ compact: true }) + '</div>');

O.push(C.tldr({
  findingRaw: e('A Z-type operator on ' + UP.dAtMost + ' qubits commutes with all 360 stabilizer generators and is not a stabilizer, so d ≤ ' + IV.upper + ' and kd²/n ≤ ' + R.fomAtMost + ' (13.33…), where the catalogue lists d = ' + CF.d + ' and ' + CF.fom + '. '
    + 'For weight ' + LO.t + ' or less a SAT solver found no logical at either of the code’s two qubit orbits, and both proofs were accepted by lrat-check and by cake_lpr, a formally verified checker: d ≥ ' + IV.lower + '.'),
  mechanismRaw: e('The upper end is a witness anyone can check in a second. The lower end is a refutation of “a nontrivial logical of weight ≤ ' + LO.t + ' through qubit 0 (or 180) exists”; the code’s translations carry any light logical onto one of those two qubits, so the two refutations cover every logical.'),
  checkRaw: m(R.replayCommand) + e(' replays the upper end exactly from IBM’s line and re-writes the two proved CNFs byte for byte (standard library, about a second). ') + m('node tools/record-qldpc-c447.js --check') + e(' re-derives every number on this page.')
}));

O.push(C.stats([
  { k: 'the distance, decided here', v: IV.lower + ' to ' + IV.upper, n: 'the catalogue lists ' + CF.d },
  { k: 'lightest logical found', v: 'weight ' + UP.dAtMost, n: UP.dAtMost + ' qubits, Z on each' },
  { k: 'no logical of weight', v: '≤ ' + LO.t, n: 'two proofs, each accepted by two checkers' },
  { k: 'the sealed run', v: hm(CO.wallS), n: 'both searches, one laptop, no spend' }
]));

O.push(C.scope('The code, its catalogue line and the distance ' + CF.d + ' are IBM Research’s (' + R.catalogue.paper.authors.join(', ').replace(/, ([^,]*)$/, ' and $1') + '; arXiv:2606.02418). Nothing from their repository was executed: their line is read as data. The search, the encoding and the checks are mine, written with Claude agents; the solver and both proof checkers are other people’s tools, credited below.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What stays open', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'The exact distance.', text: 'd is one of ' + IV.lower + ', ' + (IV.lower + 1) + ', …, ' + IV.upper + '. No logical of weight ' + IV.lower + ' to ' + (IV.upper - 1) + ' was found, and none was ruled out.' },
    { b: 'Weight ' + IV.lower + ' and above, from below, is out of reach on this machine.', text: 'At t = ' + LO.stoppedAt.t + ' the proof passed the 10 GiB cap after ' + s1(LO.stoppedAt.afterWallS) + ' and the ladder stopped there, as set in the rules; the t = ' + LO.t + ' proofs were already ' + GB(I0.proofBytes) + ' and ' + GB(I180.proofBytes) + '. Going further needs more disk or a larger machine.' },
    { b: 'The search below ' + IV.upper + ' excludes nothing.', text: 'At weight ' + R.upperSearch[0].t + ' the solver found no logical in ' + N(1800) + ' s at either anchor. That is a time cap, not a proof.' },
    { b: 'The two proofs are not on this site.', text: 'They are ' + GB(I0.proofBytes) + ' and ' + GB(I180.proofBytes) + '; their sha256 are below and they are available on request. The CNFs they refute re-write byte for byte from IBM’s line.' },
    { b: 'What the lower bound rests on.', text: 'That each CNF says what it should: every instance passed a separate check of its translation (k, the 360 generator families, the 24 logical chains, the weight counter, the anchor). That the two anchors suffice: the translations map the generators onto themselves, replayed. And the two checkers, not the solver: ' + R.lratCheckCaveat },
    { b: 'Prior art.', text: 'Searched sources only: ' + PA.sentence + '. Nothing here is claimed as a first.' }
  ])
}));

const FQ = ['d', 'd_method', 'd_milp', 'd_bposd', 'milp_exact', 'd_is_exact', 'd_is_upper_bound', 'trust_level', 'fom', 'publication_quality'];
O.push(C.section({
  lab: 'the claim', title: 'What the catalogue says', id: 'claim',
  bodyRaw: C.pRaw(e('IBM Research’s ') + a(R.catalogue.repository, 'qcode-discovery') + e(' searches for bivariate-bicycle quantum codes with an evolutionary loop of language models and scores each candidate by its number of logical qubits k, its distance d and the figure of merit kd²/n. Its Campaign 7 catalogue lists this perturbed (non-CSS) code on ') + a(R.catalogue.url, 'line 16 of ' + R.catalogue.file) + e(' at commit da9178fd, with these fields:'))
    + C.table({ cols: [{ h: 'field' }, { h: 'value, as listed' }], rows: FQ.map((k) => [{ raw: m(k) }, { raw: m(String(CF[k])) }]) })
    + C.pRaw(e('The paper’s README lists it as ') + m(RM[0]) + e(', FOM ') + m(RM[3]) + e(', “' + RM[4] + '” (') + a(R.catalogue.readmeUrl, 'README, line 28') + e('). Both present ' + CF.d + ' as an upper bound. The operator below shows the distance is at most ' + IV.upper + '.'))
}));

const poly = (P) => P.map(([x, y]) => '(' + x + ',' + y + ')').join(' ');
O.push(C.section({
  lab: 'the upper end', title: 'A logical operator of weight ' + UP.dAtMost, id: 'upper',
  bodyRaw: C.pRaw(e('With qubit index 180·block + 6i + j, for block 0 or 1 and (i, j) in ℤ₃₀ × ℤ₆, the operator is Z on these ' + UP.support.length + ' qubits and the identity elsewhere:'))
    + C.code(UP.support.join(', '))
    + C.pRaw(e('The stabilizer generators, built from the line’s polynomials A = ' + poly(R.catalogue.polynomials.A) + ', B = ' + poly(R.catalogue.polynomials.B) + ', C = ' + poly(R.catalogue.polynomials.C) + ', D = ' + poly(R.catalogue.polynomials.D) + ': for each (i, j), X on block 0 at (i, j) + a for a in A and on block 1 at (i, j) + b for b in B, times Z on block 0 at (i, j) + c for c in C and on block 1 at (i, j) + d for d in D; and Z on block 0 at (i, j) − b for b in B and on block 1 at (i, j) − a for a in A. The 360 generators commute and give k = 12, as listed.'))
    + C.pRaw(e('The operator commutes with every generator and raises the GF(2) rank of the 720-bit symplectic rows, so it is not a stabilizer: a nontrivial logical. A SAT search for a nontrivial logical of weight at most 23 through qubit 180 found it on ' + day(UP.found.started_utc) + ' in ' + CO.witnessSolverCpuS.toFixed(1) + ' s of solver time. The replay checks it with ' + UP.replay.checks + ' exact checks and ' + UP.replay.redControls + ' red controls, all fired (') + rec('corpus/qldpc-c447/replay-output.txt', 'its output') + e(').'))
}));

const t12rows = LO.instances.map((x) => [{ raw: m('qubit ' + x.anchor) }, { raw: m(N(x.cnf.vars) + ' / ' + N(x.cnf.clauses)) }, { raw: m(x.cnf.sha256.slice(0, 16) + '…') }, { raw: e(s1(x.solverCpuS)) }, { raw: m(N(x.proofBytes)) + '<br>' + m(x.proofSha256.slice(0, 16) + '…') }, { raw: e(s1(x.lratCheckCpuS) + ' · ' + s1(x.cakeLprCpuS)) }, { raw: C.tag('CERTIFIED') }]);
O.push(C.section({
  lab: 'the lower end', title: 'No nontrivial logical of weight ' + LO.t + ' or less', id: 'lower', wide: true,
  bodyRaw: '<div class="col">'
    + C.pRaw(e('The question, as a SAT instance: does ' + LO.statement + '? Each qubit gets an X bit and a Z bit; the operator must commute with each of the 360 generators (a parity constraint), must have an odd symplectic product with at least one of 24 vectors that represent the 12 logical qubits (so it is not a stabilizer), and must have weight at most t (a sequential counter). The instances are written by ') + rec('corpus/qldpc-c447/encode_p.py', 'encode_p.py') + e(', the generator the runs used, copied unchanged.'))
    + C.pRaw(e('Why two anchors are enough: the code’s translations, (i, j) ↦ (i + 1, j) and (i, j) ↦ (i, j + 1) in each block, map the generator set onto itself, and they carry any qubit to any other qubit of its block. Any logical can be moved so that its support contains qubit 0 or qubit 180. An exact search for symmetries found the translations and nothing else (group order ' + LO.symmetry.groupOrder + ').'))
    + C.pRaw(e('At t = ' + LO.t + ' both instances are unsatisfiable. CaDiCaL wrote an LRAT proof of each, and each proof was accepted by lrat-check and by cake_lpr, the proof checker written and verified in CakeML; the hashes of CNF and proof were checked before and after each checker.'))
    + '</div>'
    + C.table({ cols: [{ h: 'anchor' }, { h: 'variables / clauses' }, { h: 'CNF sha256' }, { h: 'solver' }, { h: 'LRAT proof, bytes and sha256' }, { h: 'lrat-check · cake_lpr' }, { h: 'verdict' }], rows: t12rows })
}));
O.push(C.section({ lab: 'the lower ladder', title: 'Each step up in weight about doubles the proof', id: 'ladder', bodyRaw: FIG_LADDER }));
if (!(LO.symmetry.onlyTranslations && LO.symmetry.groupOrder === 180 && LO.symmetry.representatives.join() === '0,180')) die('the symmetry is not the translations alone, with representatives 0 and 180');

O.push(C.section({
  lab: 'the controls', title: 'What was planted to make the checks fail', id: 'controls',
  bodyRaw: C.pRaw(e('In the replay, each must fire for it to pass:'))
    + C.plainList(R.controls.replay.map((t) => ({ text: t.charAt(0).toUpperCase() + t.slice(1) + '.' })))
    + C.pRaw(e('In the runs, on ' + R.controls.runs.onProof + ':'))
    + C.plainList(R.controls.runs.proof.map((t) => ({ text: t.charAt(0).toUpperCase() + t.slice(1) + '.' })))
    + C.pRaw(e('And around them: ' + R.controls.runs.other.join('; ') + '.'))
}));

O.push(C.section({
  lab: 'the method', title: 'The rules were sealed before the run', id: 'method',
  bodyRaw: C.pRaw(e('The rules of the run, its caps and its forecast were written and committed first; their sha256 ') + m(R.seal.rulesSha256.slice(0, 16) + '…') + e(' was recorded at ' + utc(R.seal.rulesSealed) + ' on ' + day(R.seal.rulesSealed) + '. A first attempt stopped after one instance (weight 19 at qubit 0, no logical found), as the rules required when a run ends in a way they do not read; the amendment that fixed how they read the solver’s own time limit was sealed at ' + utc(R.seal.amendmentSealed) + ' (sha256 ') + m(R.seal.amendmentSha256.slice(0, 16) + '…') + e('), and the ladder ran from ' + utc(R.seal.firstLadderRun) + ' to ' + utc(R.seal.lastLadderRun) + '. The rules are in a private working repository and are available on request; ') + rec('corpus/qldpc-c447/seal-p4.txt', 'the seal lines') + e(' are copied here.'))
    + C.pRaw(e('Cost: the sealed run, both searches, took ' + hm(CO.wallS) + ' on ' + CO.machine.replace(/, no rented machine$/, '') + '; the solver used ' + N(Math.round(CO.ladderSolverCpuS)) + ' CPU-seconds on the ladder and the two checkers ' + N(Math.round(CO.ladderCheckersCpuS)) + '; the search below weight ' + IV.upper + ' used ' + N(Math.round(CO.upperSearchCpuS)) + ' and found nothing. No machine was rented: US$ ' + CO.spendUsd + '.'))
}));

O.push(C.section({
  lab: 'prior art', title: 'What was searched', id: 'prior',
  bodyRaw: C.pRaw(e('The search ran from ' + PA.fetched + ', as the sealed run began: ' + PA.sentence + '.'))
    + C.plainList(PA.searched.map((s) => ({ b: s.kind.replace(/ \(.*$/, '') + '.', text: s.what })))
    + C.pRaw(e('The page linked from issue #21 bounds two other codes of the catalogue; issues #13 and #21 report lighter operators for other codes. ') + rec('corpus/qldpc-c447/prior-art.tsv', 'The search record') + e(' lists each source and what it held.'))
}));

O.push(C.section({
  lab: 'the report to IBM', title: 'An issue on their repository', id: 'issue',
  bodyRaw: C.pRaw(e('I opened ') + a(R.issue.url, 'issue #22 on qcode-discovery') + e(' on ' + day(R.issue.created) + ' at ' + utc(R.issue.created) + ', “' + R.issue.title + '”, with the operator, the construction, and the lower bound.'))
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The upper end, and the instances of the lower end.', raw: m(R.replayCommand) + e(' from a clone of this repository: Python’s standard library only, about a second. It checks the line’s sha256, builds the 360 generators, checks commutation, k = 12, the two translations and the operator, fires its red controls, and re-writes both t = ' + LO.t + ' CNFs, comparing their sha256 with the proved ones.') },
    { b: 'The lower end, in full.', raw: m('python3 -I corpus/qldpc-c447/replay.py --write-cnf DIR') + e(' writes the two CNFs; then, for each, ') + m('cadical --lrat=true --binary=false t12a0.cnf t12a0.lrat') + e(' and ') + m('cake_lpr t12a0.cnf t12a0.lrat') + e('. On the laptop above each took about ' + Math.round(Math.max(I0.solverCpuS, I180.solverCpuS) / 60) + ' minutes to solve and wrote ' + GB(I0.proofBytes) + ' or less of proof.') },
    { b: 'The record.', raw: m('node tools/record-qldpc-c447.js --check') + e(' re-derives every number on this page from ') + rec('corpus/qldpc-c447') + e(', whose files are pinned by sha256 in ') + rec('corpus/qldpc-c447/PROVENANCE.json', 'PROVENANCE.json') + e('.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The code and its catalogue.', raw: e(R.catalogue.paper.authors.join(', ').replace(/, ([^,]*)$/, ' and $1') + ', IBM Research: ') + a(R.catalogue.repository, 'qcode-discovery') + e(' and ') + a(R.catalogue.paper.url, '“' + R.catalogue.paper.title + '”') + e(' (arXiv:2606.02418). Apache-2.0; the line and the README row are copied with ') + rec('corpus/qldpc-c447/ibm/NOTICE.md', 'a notice') + e('.') },
    { b: 'The solver.', raw: a('https://github.com/arminbiere/cadical', 'CaDiCaL') + e(' 3.0.1, by Armin Biere and colleagues.') },
    { b: 'The proof checkers.', raw: e('lrat-check from ') + a('https://github.com/marijnheule/drat-trim', 'drat-trim') + e(', by Marijn Heule and colleagues; ') + a('https://github.com/tanyongkiam/cake_lpr', 'cake_lpr') + e(', by Yong Kiam Tan, Marijn Heule and Magnus Myreen, verified in CakeML.') },
    { b: 'The weight counter.', text: 'The sequential counter encoding of Carsten Sinz (2005).' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-qldpc-c447.js from certs/qldpc-c447.json (tools/record-qldpc-c447.js --check). I did this with Claude agents (Anthropic), which wrote the search, the encoding and the checks under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>'
  + '<p>' + e('cert-machine · Carlos Toledo') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-qldpc-c447.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-qldpc-c447.png', alt: OG.alt('qldpc-c447') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'qldpc-c447.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/qldpc-c447.html', og,
    desc: 'IBM Research’s qcode-discovery catalogue lists the non-CSS [[360,12]] code c447dcb2d101746f at distance 24. A logical operator of weight 20 and two proofs, each accepted by a formally verified checker, put the distance between 13 and 20; the exact value is open.' }));
console.log('reports/qldpc-c447.html written · ' + Object.entries(R.verdicts).map(([k, v]) => k + ' ' + v).join(' · ') + ' · ' + IV.lower + ' ≤ d ≤ ' + IV.upper);
