#!/usr/bin/env node
/* build-report-smooth-poincare.js — reports/smooth-poincare.html: a note on the replay of OpenAI's Lean proof that the
   smooth Poincaré conjecture fails in dimension four (openai/math at 231fff3d), recorded on 8 December 2026.

   THE PROOF IS NOT OURS. Every outcome, time and limit is read from certs/smooth-poincare.json
   (tools/record-smooth-poincare.js --check), which was written from the files of one rented-machine run. The build
   refuses when the record says anything the prose below does not.

   usage: node tools/build-report-smooth-poincare.js                                                               MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const die = (m) => { console.error('SMOOTH-POINCARE NOTE REFUSED: ' + m); process.exit(1); };
const REC = 'certs/smooth-poincare.json';
const R = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const utc = (iso) => iso.slice(11, 16) + ' UTC';
const MIN = (s) => Math.round(s / 60) + ' min';

/* what the prose below says, checked against the record */
const K = R.lanes.K, A = R.lanes.A, RR = R.lanes.R, F = R.lanes.F;
if (R.verdicts.K !== 'CERTIFIED' || K.verdict !== 'CERTIFIED') die('lane K is not CERTIFIED');
if (!(K.leanKernelAccepts && K.nanodaAccepts && K.nanodaForcedOn && K.comparatorExit === 0 && K.censusBytesMatchOnThePod && K.R1Refused)) die('the two kernels, the census or R1 no longer read as the page says');
if (!(RR.R1.refused && RR.R2.refused && RR.R2.fired)) die('a planted challenge was not refused');
if (A.axioms.join() !== 'propext,Classical.choice,Quot.sound' || !A.exactlyThePermittedThree) die('the axioms are not exactly the three permitted ones');
if (!R.preregisteredBeforeTheRun || !(R.preregistered < R.run.started)) die('the pre-registration is not before the run');
if (!R.expectations.every((x) => x.outcome === true)) die('an expectation did not come true');
const CH3 = R.run.challenges;
const ch = (name) => CH3.find((c) => c.name === name) || die('no challenge ' + name);
const REL = ch('SmoothPoincare'), P5 = ch('AuditPlantedFive'), NOC = ch('AuditSameStatement');
if (!(REL.okay && !P5.okay && !NOC.okay)) die('the three challenges no longer end as the page says');
const SPEND = R.run.reportedByTheSession.spendUSD, CEIL = R.run.reportedByTheSession.ceilingUSD;
const TITLE = 'OpenAI’s Lean proof that smooth Poincaré fails in dimension four: two kernels accept it';

/* the hero: the three challenges through the same Comparator, how long each ran on the rented machine (its log) and how
   each ended. The two planted ones must be refused, and were. */
const rowsOf = (narrow) => [
  { k: narrow ? 'Release' : 'The release’s challenge', v: REL.seconds, lab: narrow ? 'accepted' : 'accepted by both kernels · ' + MIN(REL.seconds), token: 'var(--ink)', hover: 'Comparator: “Your solution is okay!”, exit 0' },
  { k: narrow ? 'd = 5' : 'Planted: dimension 5, not 4', v: P5.seconds, lab: narrow ? 'refused' : 'refused, as it must be', token: 'var(--c-2)', hover: P5.comparatorSays },
  { k: narrow ? 'No choice' : 'Planted: no Classical.choice', v: NOC.seconds, lab: narrow ? 'refused' : 'refused, as it must be', token: 'var(--c-2)', hover: NOC.comparatorSays }];
const ALT = 'Three challenges through Comparator on the rented machine. The release’s own challenge ran ' + MIN(REL.seconds) + ' and was accepted by Lean’s kernel and by nanoda. A planted challenge stating dimension 5 was refused after ' + P5.seconds + ' s. The release’s statement with Classical.choice not permitted was refused after ' + NOC.seconds + ' s.';
const barsOf = (w, narrow) => CH.bars({ w, max: narrow ? 1800 : 2700, rowH: narrow ? 30 : 34, h: narrow ? 3 * 30 + 56 + 26 : undefined, padL: narrow ? 78 : 220, padR: narrow ? 70 : 80, rows: rowsOf(narrow),
  xTicks: (narrow ? [0, 900, 1800] : [0, 900, 1800, 2700]).map((v) => ({ v, t: v ? v / 60 + ' min' : '0' })), xLabel: narrow ? undefined : 'time in Comparator on the rented machine, from its log',
  keys: [{ token: 'var(--ink)', t: 'the claim' }, { token: 'var(--c-2)', t: narrow ? 'a red control' : 'a red control, which must be refused' }], alt: ALT });
const HERO = C.figure({ hero: true, svgRaw: barsOf(900, false), svgNarrowRaw: barsOf(380, true), record: REC,
  stop: 'either kernel did not accept the release’s challenge, or a planted challenge was not refused',
  caption: 'Comparator checks that the proof proves exactly the challenge’s statement, using only the permitted axioms, and hands the proof to the kernels. The two planted challenges are red controls: one changes 4 to 5, one removes an axiom the proof uses. Both were refused.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · note · generated from the records',
  title: TITLE,
  deck: 'On 5 December 2026 OpenAI published, in its math repository, a Lean proof that the smooth Poincaré conjecture is false in dimension four: there is an exotic four-sphere. I replayed it through Comparator on a rented machine, with Lean’s kernel and with nanoda, a kernel written apart from Lean. Both accept the proof. Two planted wrong challenges were refused. The proof uses only Lean’s three standard axioms.'
}));
O.push(HERO);
O.push(C.tldr({
  findingRaw: e('The Lean theorem ') + m(R.claim.theorem.split(' : ')[0].replace(/^OAI\.Geometry\.SmoothPoincare\./, '')) + e(' checks against its statement under Mathlib’s definitions, with the axioms propext, Classical.choice and Quot.sound, in both kernels. That is what a kernel replay can say. Whether the six manuscripts are right, and what the theorem means, are other questions (below).'),
  mechanismRaw: e('Comparator builds the release, exports the proof, checks that the solution’s statement equals the challenge’s and that only permitted axioms are used, and replays the export in each kernel. The planted challenges must fail at those same steps.'),
  checkRaw: m(R.replayCommand) + e(' re-derives the record from the run’s files and runs nothing. A full replay needs a Linux machine with about 64 GB of memory: ') + rec('tools/runpod-smooth-poincare.sh', 'the script') + e(' is the one the rented machine ran.')
}));
O.push(C.stats([
  { k: 'kernels that accept', v: '2 of 2', n: 'Lean’s kernel and nanoda' },
  { k: 'planted challenges refused', v: '2 of 2', n: 'wrong dimension; an axiom removed' },
  { k: 'axioms used', v: String(A.axioms.length), n: 'the three standard ones' },
  { k: 'what it cost', v: 'US$ ' + SPEND, n: 'one rented machine for ' + MIN(R.run.elapsedSeconds) + '; ceiling US$ ' + CEIL.replace(/\.00$/, '') }
]));
O.push(C.scope('The proof, the statement and the manuscripts are OpenAI’s. I ran their Lean, unchanged, on a machine that holds no credential. The run, the controls and the record are mine, made with Claude agents.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'The mathematics is not checked here.', text: 'A kernel replay says the Lean proof term checks against the statement. It does not read the six manuscripts, and the release itself says its Lean proof differs from the arguments in them.' },
    { b: 'What the statement means rests on one reading by hand.', text: 'I read the statement against Mathlib’s own form before the run, and found no loophole: it is the conjecture as usually stated, in a slightly stronger form. No second reader checked that reading.' },
    { b: 'The checkers are as old as their pins.', text: 'Lean 4.34.1, the release’s own toolchain, and a nanoda of 22 September 2026 with a third party’s patch; that nanoda’s upstream is 39 commits ahead. The standalone Comparator used here has since been merged into Lean as lake comparator. No third kernel was run.' },
    { b: 'One run.', text: 'The acceptance was not repeated. Mathlib’s compiled files came from its cache, and the export the kernels replayed was not kept. Whether the sandbox was in force on the rented machine is not known.' },
    { b: 'The challenge is the release’s own file.', text: 'It imports Mathlib only. No challenge was written here from Mathlib alone, and the statement was not compared with the one in Google DeepMind’s formal-conjectures, from which the file says it is adapted.' }
  ])
}));

O.push(C.section({
  lab: 'the method', title: 'How it was run', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Sealed first.', text: 'The pre-registration was committed at ' + utc(R.preregistered) + ' on 8 December 2026, before the run started at ' + utc(R.run.started) + ', with the verdict rule, the two controls, the caps and seven forecasts. All seven came true.' },
    { b: 'The run.', text: 'One rented CPU machine (16 virtual cores, rented as 64 GB) fetched this repository’s script at a fixed commit, built the release with its own lakefile, and ran Comparator three times with nanoda forced on for the release’s challenge (the release’s own setting turns it off). It ran ' + MIN(R.run.elapsedSeconds) + ' and was deleted after its files came home.' },
    { b: 'The axioms.', text: 'A separate #print axioms on the theorem lists ' + A.axioms.join(', ') + '. Because the proof uses Classical.choice, the second planted challenge, which forbids it, had to be refused, and it was.' },
    { b: 'The reading.', text: 'Written before the run: ' + F.conclusion }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The record.', raw: m(R.replayCommand) + e(' re-derives ') + rec(REC) + e(' from the run’s files in ') + rec('corpus/smooth-poincare') + e('.') },
    { b: 'The run.', raw: rec('tools/runpod-smooth-poincare.sh', 'tools/runpod-smooth-poincare.sh') + e(' on a Linux machine with about 64 GB of memory; it fetches the release at ') + m('231fff3d') + e(' and writes the files the record reads.') },
    { b: 'The plan and the reading.', raw: rec('corpus/smooth-poincare/preregistration.json', 'The pre-registration') + e(' and ') + rec('corpus/smooth-poincare/reading.md', 'the reading of the statement') + e('.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The proof and the manuscripts.', raw: e('OpenAI, ') + a('https://github.com/openai/math', 'openai/math') + e(', merged on 5 December 2026.') },
    { b: 'The statement it adapts.', text: 'Google DeepMind’s formal-conjectures.' },
    { b: 'The checkers.', text: 'Lean and its kernel, by the Lean community and the Lean FRO; Comparator, now part of Lean as lake comparator; nanoda (ammkrn/nanoda_lib), with the patch of its pull request #44; Mathlib, by its contributors.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-smooth-poincare.js from ' + REC + ' (' + R.replayCommand + '). I did this with Claude agents (Anthropic), which wrote the run script, the controls and the record under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-smooth-poincare.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-smooth-poincare.png', alt: OG.alt('smooth-poincare') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'smooth-poincare.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/smooth-poincare.html', og,
    desc: 'OpenAI’s Lean proof that the smooth Poincaré conjecture fails in dimension four, replayed through Comparator: Lean’s kernel and nanoda both accept it, two planted challenges are refused, and the proof uses only the three standard axioms.' }));
console.log('reports/smooth-poincare.html written · K ' + K.verdict);
