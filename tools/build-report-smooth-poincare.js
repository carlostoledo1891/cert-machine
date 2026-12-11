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
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const crypto = require('crypto');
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

/* the statement: the release's challenge file, read from its pinned copy (PROVENANCE.json gives its sha256), and a gloss
   of each part taken from the reading written before the run (corpus/smooth-poincare/reading.md). */
const PROV = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus/smooth-poincare/PROVENANCE.json'), 'utf8'));
const STMT_REL = 'corpus/smooth-poincare/sources/SmoothPoincare.lean';
const STMT_PIN = PROV.files.find((f) => f.file === 'sources/SmoothPoincare.lean') || die('PROVENANCE.json no longer pins the challenge file');
const STMT_BYTES = fs.readFileSync(path.join(ROOT, STMT_REL));
if (crypto.createHash('sha256').update(STMT_BYTES).digest('hex') !== STMT_PIN.sha256) die('the challenge file is not the bytes PROVENANCE.json pins');
const STMT_SRC = STMT_BYTES.toString('utf8');
const DEF = (/def SmoothConjectureFor \(n : ℕ\) : Prop :=\n[\s\S]*?𝕊ⁿ\)\n/.exec(STMT_SRC) || die('the definition is not in the challenge file'))[0].trimEnd();
const THM = (/theorem smooth_dimension_four_false : [^\n]*?(?= := by)/.exec(STMT_SRC) || die('the theorem is not in the challenge file'))[0];
if (THM !== R.claim.theorem.replace(/^OAI\.Geometry\.SmoothPoincare\./, 'theorem ')) die('the record’s theorem is not the one in the challenge file');
const GLOSS = [
  ['∀ (M : Type u)', 'for every space M, in any universe u,'],
  ['[TopologicalSpace M] [T2Space M]', 'with a Hausdorff topology,'],
  ['[ChartedSpace (ℝ^n) M] [IsManifold (𝓡 n) ∞ M]', 'and a smooth (C^∞) atlas on ℝⁿ: a smooth n-manifold,'],
  ['M ≃ₕ 𝕊ⁿ →', 'if M is homotopy equivalent to the n-sphere (Mathlib’s unit sphere in ℝⁿ⁺¹),'],
  ['Nonempty (M ≃ₘ⟮𝓡 n, 𝓡 n⟯ 𝕊ⁿ)', 'then M is diffeomorphic to it.'],
  ['¬ SmoothConjectureFor.{u} 4', 'The theorem: this fails for n = 4. Some smooth 4-manifold is homotopy equivalent to the 4-sphere and not diffeomorphic to it.']];
for (const [lean] of GLOSS) if (!(DEF + '\n' + THM).replace(/\s+/g, ' ').includes(lean)) die('the gloss quotes “' + lean + '”, which the challenge file does not say');
const STATEMENT = C.code(DEF + '\n\n' + THM)
  + C.plainList(GLOSS.map(([lean, words]) => ({ raw: m(lean) + e(' ' + words) })));

/* the path of each challenge through the same Comparator: what Comparator decided, and whether the kernels ran. Every
   word in a box is read from the record's run.challenges. */
const says = (c) => String(c.comparatorSays || '').replace(/^uncaught exception: /, '');
if (!(REL.ranNanoda && REL.exit === 0 && REL.comparatorSays === null && REL.kernelLines.length === 2
  && REL.kernelLines.some((l) => /^nanoda kernel accepts/.test(l)) && REL.kernelLines.some((l) => /^Lean default kernel accepts/.test(l)))) die('the release’s path is not both kernels accepting after Comparator');
if (!/^Challenge and solution theorem statement do not match/.test(says(P5))) die('R1 was not stopped at the statement');
if (!/^Illegal axiom detected: 'Classical\.choice'/.test(says(NOC))) die('R2 was not stopped at the axiom');
for (const c of [P5, NOC]) if (c.ranNanoda || c.kernelLines.length || c.exit === 0) die(c.name + ' reached a kernel');
const RX = [6, 170, 334], RY = [14, 106, 198], BW = 140, BH = 64;
const box = (col, row, o) => Object.assign({ x: RX[col], y: RY[row], w: BW, h: BH }, o);
const SCH_NODES = [
  box(0, 0, { id: 'rel', role: 'sig', k: 'THE CLAIM', v: 'release · d = 4', t: 'the release’s challenge', d: 'The release’s own challenge file: it imports Mathlib only and states ¬ SmoothConjectureFor 4. Its solution is OpenAI’s proof, unchanged.' }),
  box(1, 0, { id: 'relc', role: 'sig', standing: W.DECIDED, k: 'COMPARATOR', v: 'all checks pass', t: 'Comparator, on the release', d: 'Comparator built and exported both sides, found the solution’s statement equal to the challenge’s, and found only the permitted axioms: ' + REL.census.permittedAxioms.join(', ') + '.' }),
  box(2, 0, { id: 'relk', role: 'sig', standing: W.DECIDED, k: 'BOTH KERNELS', v: 'both accept', t: 'the two kernels', d: 'nanoda and Lean’s own kernel each replayed the exported proof and accepted it. Comparator: “Your solution is okay!”, exit 0, after ' + MIN(REL.seconds) + '.' }),
  box(0, 1, { id: 'r1', role: 'warn', k: 'RED CONTROL R1', v: 'planted · d = 5', t: 'red control R1', d: 'Planted here: the release’s challenge with dimension 4 changed to 5. The release’s proof does not prove it, so Comparator must refuse it.' }),
  box(1, 1, { id: 'r1c', role: 'warn', standing: W.DECIDED, k: 'COMPARATOR', v: 'wrong statement', t: 'Comparator, on R1', d: 'Comparator: “' + says(P5) + '”. Refused, exit ' + P5.exit + ', after ' + P5.seconds + ' s.' }),
  box(2, 1, { id: 'r1k', role: 'warn', standing: W.REFUSED, k: '∅ NO KERNEL RAN', v: 'refused · exit ' + P5.exit, t: 'no kernel ran', d: 'Comparator stopped before the kernels, as it must for a wrong statement. Neither nanoda nor Lean’s kernel was asked anything.' }),
  box(0, 2, { id: 'r2', role: 'warn', k: 'RED CONTROL R2', v: 'choice removed', t: 'red control R2', d: 'Planted here: the release’s statement byte for byte, with Classical.choice removed from the permitted axioms. The proof uses it, so Comparator must refuse.' }),
  box(1, 2, { id: 'r2c', role: 'warn', standing: W.DECIDED, k: 'COMPARATOR', v: 'illegal axiom', t: 'Comparator, on R2', d: 'Comparator: “' + says(NOC) + '”. Refused, exit ' + NOC.exit + ', after ' + NOC.seconds + ' s.' }),
  box(2, 2, { id: 'r2k', role: 'warn', standing: W.REFUSED, k: '∅ NO KERNEL RAN', v: 'refused · exit ' + NOC.exit, t: 'no kernel ran', d: 'Comparator stopped before the kernels, as it must for a forbidden axiom. Neither nanoda nor Lean’s kernel was asked anything.' })];
const SCH_EDGES = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
  const y = RY[r] + BH / 2;
  SCH_EDGES.push({ d: 'M' + (RX[c] + BW + 2) + ' ' + y + ' L' + (RX[c + 1] - 3) + ' ' + y, flow: r === 0 || c === 0 });
}
const PATHS = C.flow({ w: 480, h: RY[2] + BH + 14, nodes: SCH_NODES, edges: SCH_EDGES, record: REC,
  alt: 'Three rows, one per challenge, each going through Comparator. The release’s challenge passes Comparator’s comparison of statement and axioms, and both kernels, nanoda and Lean’s, accept it. Red control R1, dimension 5, is stopped by Comparator because the statements differ; no kernel runs. Red control R2, the same statement with Classical.choice forbidden, is stopped by Comparator for an illegal axiom; no kernel runs.',
  readout: { k: 'three challenges', d: 'Select a box for what happened at that step.' },
  caption: 'The same Comparator, three challenges. The release’s own challenge passed the comparison of statement and axioms, and both kernels accepted it. Each red control was stopped at the comparison, before any kernel ran, with the reason Comparator printed.' });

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
    { b: 'The checkers are as old as their pins.', text: 'Lean 4.34.1, the release’s own toolchain, and a nanoda of 22 September 2026 with a third party’s patch; that nanoda’s upstream is 39 commits ahead. Lean 4.35.0, released 12 October 2026, had already brought Comparator into Lean as lake comparator, with lake check --paranoid and four bundled kernels (nanoda, lean4lean, con-leche and con-ron). The proof pins 4.34.1, which has neither, so the standalone Comparator and nanoda were used, and the other three kernels were not run.' },
    { b: 'One run.', text: 'The acceptance was not repeated. Mathlib’s compiled files came from its cache, and the export the kernels replayed was not kept. Whether the sandbox was in force on the rented machine is not known.' },
    { b: 'The challenge is the release’s own file.', text: 'It imports Mathlib only. No challenge was written here from Mathlib alone, and the statement was not compared with the one in Google DeepMind’s formal-conjectures, from which the file says it is adapted.' }
  ])
}));

O.push(C.section({
  lab: 'the statement', title: 'What the theorem says', id: 'statement',
  bodyRaw: C.pRaw(e('The challenge, as the release states it (') + rec(STMT_REL, 'its pinned copy') + e('). It imports Mathlib only.'))
    + STATEMENT
    + C.p('The glosses are my reading, written before the run. Against Mathlib’s own form of the conjecture, this one has the same sphere, the same model and the same smoothness, and adds that M is Hausdorff, so the negation asks for a little more than a counterexample to Mathlib’s form would. Comparator, not this reading, decided that OpenAI’s solution states exactly this.')
}));

O.push(C.section({
  lab: 'the run', title: 'Where each challenge went', id: 'paths',
  bodyRaw: C.p('Each challenge went through the same Comparator on the same machine. Select a box on the figure for what happened at that step.')
}));
O.push(PATHS);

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
