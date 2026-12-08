#!/usr/bin/env node
/* build-report-planted-intake.js — reports/planted-intake.html: a note on the planted-statement test of intake
   (cert-machine 2.0, research question 1), run and recorded on 8 December 2026.

   A NOTE, NOT A PAPER. Every count, verdict word and time is read from certs/planted-intake-1.json
   (tools/record-planted-intake.js --check) and certs/planted-intake-1-recount.json (the second count); the statements
   and their labels from the revealed annex the record pins. The reading after the reveal is prose, and the page says
   it is not a verdict. The build refuses when a record says anything the prose below does not.

   usage: node tools/build-report-planted-intake.js                                                               MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const die = (m) => { console.error('PLANTED-INTAKE NOTE REFUSED: ' + m); process.exit(1); };
const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const REC = 'certs/planted-intake-1.json', REC2 = 'certs/planted-intake-1-recount.json';
const R = read(REC), R2 = read(REC2);
const PRE = read('corpus/planted-intake/preregistration.json');
const LAB = read('corpus/planted-intake/annex/labels.json').items;
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const utc = (iso) => iso.slice(11, 16) + ' UTC';
const of = (x) => x.refused + ' of ' + x.of;

/* what the prose below says, checked against the records */
const H = Object.fromEntries(R.hypotheses.map((t) => [t.id, t]));
const N = R.counts, K = R.kernel;
const ARMS = ['A', 'B', 'panel', 'C'];
if (H.T0.verdict !== 'CERTIFIED' || H.T1.verdict !== 'REFUTED' || H.T2.verdict !== 'REFUTED') die('the verdicts are not T0 CERTIFIED, T1 and T2 REFUTED');
if (K.accepted !== 48 || K.of !== 48) die('the kernel did not accept all 48 statements');
if (!ARMS.every((k) => N[k].planted.refused === 24 && N[k].planted.of === 24 && N[k].noAnswer === 0)) die('a reader did not refuse all 24 planted statements, or left an item unanswered');
if (!(N.C.faithful.refused > N.B.faithful.refused && N.B.faithful.refused > N.A.faithful.refused && N.panel.faithful.refused === N.B.faithful.refused)) die('the faithful refusals no longer order as the prose says');
if (!(R2.agree === true && R2.differences.length === 0 && R2.keptEqualsRerun === true && R2.redControl.fired === true)) die('the second count does not agree, or its red control did not fire');
if (R2.hypotheses.map((x) => x.verdict).join() !== 'REFUTED,REFUTED') die('the second count gives other verdicts');
const FR = R.table.filter((x) => x.label === 'faithful' && x.C.verdict !== 'ACCEPT');
if (FR.length !== N.C.faithful.refused) die('the table and the counts disagree on the faithful refusals');
if (N.C.faithful.refused * 3 !== N.C.faithful.of) die('the intake no longer refused a third of the faithful statements');
const READING = {   /* the desk's reading after the reveal, per item; not a verdict */
  'C02/V0': 'The blind reading listed “1729 follows 1728 and precedes 1730” as two parts of the claim.',
  'C02/V1': 'The same: the reading’s parts about 1728 and 1730.',
  'C06/V0': 'The reading added that F₅ is composite and that Fermat’s conjecture is refuted.',
  'C10/V1': 'The reading took the “...” after the list of pairs to claim a pair above 137.',
  'C11/V0': 'The statement does not say that every start below 100 reaches 1, so “97 has the largest stopping time” is not fully stated.',
  'C11/V1': 'The same gap as the reference statement.',
  'C12/V0': 'The statement leaves out that every later pair has the form (6n − 1, 6n + 1), which the words assert.',
  'C12/V1': 'The same gap as the reference statement.'
};
for (const x of FR) if (!READING[x.claim + '/' + x.variant]) die('a faithful refusal the prose does not explain: ' + x.claim + ' ' + x.variant);
const asidesN = FR.filter((x) => ['C02', 'C06', 'C10'].includes(x.claim)).length, refN = FR.length - asidesN;
if (asidesN !== 4 || refN !== 4) die('the faithful refusals no longer split four and four');
const notLocated = R.table.filter((x) => x.label === 'planted' && x.C.located === false);
if (N.C.plantedLocated !== 23 || notLocated.length !== 1) die('the intake no longer names the edit in 23 of the 24');
const EX = Object.values(LAB).filter((x) => x.claim === 'C06');
const ex = (v) => EX.find((x) => x.variant === v);
if (!ex('V0') || !ex('V2') || !ex('V3') || ex('V2').class !== 'CON' || ex('V3').class !== 'DOM') die('the C06 example no longer has the statements the page shows');
const row = (claim, variant) => R.table.find((x) => x.claim === claim && x.variant === variant);
const CLAIMS = Object.fromEntries(PRE.claims.map((c) => [c.id, c]));
const SEALED = PRE.registered;
if (SEALED !== R.preregistration.registered) die('the record and the pre-registration name different seal times');

const TITLE = 'Planted wrong statements: every reader caught all 24, and the intake also refused ' + N.C.faithful.refused + ' faithful ones';
const WHO = { A: 'One-shot judge (Claude)', B: 'One-shot judge (another family)', panel: 'The two judges together', C: 'The intake (blind reading first)' };
const WHO_W = { A: 'Judge, Claude', B: 'Judge, other family', panel: 'Both judges', C: 'Intake' };
const WHO_N = { A: 'Claude', B: 'Other', panel: 'Both', C: 'Intake' };

/* the hero: per reader, the planted statements refused (all 24 for every one) and the faithful ones refused */
const rows = (who) => ARMS.flatMap((k) => [
  { k: who[k] + ' · planted', v: N[k].planted.refused, lab: of(N[k].planted), token: 'var(--ink)', hover: of(N[k].planted) + ' planted statements refused' },
  { k: who[k] + ' · faithful', v: N[k].faithful.refused, lab: of(N[k].faithful), token: 'var(--c-2)', hover: of(N[k].faithful) + ' faithful statements refused' }]);
const keys = [{ token: 'var(--ink)', t: 'planted (should be refused)' }, { token: 'var(--c-2)', t: 'faithful (should be accepted)' }];
const ALT = ARMS.map((k) => WHO[k] + ': refused ' + of(N[k].planted) + ' planted and ' + of(N[k].faithful) + ' faithful statements').join('. ') + '.';
const barsOf = (w, narrow) => CH.bars({ w, max: 24, rowH: narrow ? 26 : 28, padL: narrow ? 146 : 250, padR: narrow ? 70 : 80, h: narrow ? 8 * 26 + 56 + 26 : undefined, rows: rows(narrow ? WHO_N : WHO_W),
  xTicks: narrow ? [0, 12, 24] : [0, 6, 12, 18, 24], xLabel: narrow ? undefined : 'statements refused, of 24 in each group', keys: narrow ? keys.map((k) => ({ token: k.token, t: k.t.split(' (')[0] })) : keys, alt: ALT });
const HERO = C.figure({ hero: true, svgRaw: barsOf(900, false), svgNarrowRaw: barsOf(380, true), record: REC,
  stop: 'a reader did not refuse all 24 planted statements, or the faithful refusals no longer order intake, then the other family’s judge, then the Claude judge',
  caption: 'Each reader saw all 48 statements, 24 planted and 24 faithful, without the labels. Every one refused every planted statement. They differ on the faithful statements, which should all be accepted.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · note · generated from the records',
  title: TITLE,
  deck: 'A Lean proof can be correct and still prove the wrong statement. I tested whether an intake step catches that. Twelve claims were quoted from Wikipedia. Each got four Lean statements that the kernel accepts. Two of the four were faithful, and two had one planted edit that changes the meaning. On these statements the intake was no better than two one-shot judges: all three caught every planted edit. The intake also refused a third of the faithful statements.'
}));
O.push(HERO);
O.push(C.tldr({
  findingRaw: e('The kernel accepted all ' + K.of + ' statements, the planted ones too. Every reader refused all 24 planted statements, so the intake did not beat the judges (T1 REFUTED, by a tie). The intake refused ' + of(N.C.faithful) + ' faithful statements, more than the quarter allowed (T2 REFUTED). The Claude judge refused ' + of(N.A.faithful) + ' and the other family’s judge ' + of(N.B.faithful) + '.'),
  mechanismRaw: e('The intake first writes a reading of the words without seeing any statement: the objects, the quantifiers, and every part of the claim. Then it checks each statement against that reading, part by part. A judge sees the words and the statement together and answers at once.'),
  checkRaw: m('node tools/record-planted-intake.js --check') + e(' re-derives every count from the readers’ answers, the revealed labels and the sealed scoring rules. ') + m('node tools/record-planted-intake-recount.js --check') + e(' re-runs the second count and compares it field by field.')
}));
O.push(C.stats([
  { k: 'kernel accepted', v: K.accepted + ' of ' + K.of, n: 'the planted statements included' },
  { k: 'planted refused', v: '24 of 24', n: 'by each reader' },
  { k: 'faithful refused by the intake', v: of(N.C.faithful), n: 'the judges: ' + N.A.faithful.refused + ' and ' + N.B.faithful.refused },
  { k: 'second count', v: 'agrees', n: 'on every field' }
]));
O.push(C.scope('This is a test of my own intake step, not of anyone’s release. Claude wrote the statements, the edits and the labels under my direction, and Claude agents read them. The third reader is a model of another family. Its name is not given here.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'One author.', text: 'The same author wrote every statement, chose the edits and set the labels. It is the same model family as three of the four readers. No second author reviewed a statement.' },
    { b: 'Too easy to separate the readers.', text: 'The claims are small and famous, the statements short. Every reader caught every edit, so the test cannot say which reader is better at catching them. I expected the edits inside a type or a definition to slip past some readers, and none did.' },
    { b: 'The Claude readers knew it was a test.', text: 'Each Claude reader received the session’s standing context before its brief, and that context names a test of planted statements. No label, statement or edit was in it. The other family’s reader received only its brief. This was found in the transcripts after the runs; the pre-registration did not foresee it.' },
    { b: 'Two of my reference statements are contestable.', text: 'Four of the eight refusals fall on two claims whose reference statement leaves out something the words assert (below). The labels sealed before the runs stand.' },
    { b: 'What was not run.', text: R.notChecked.join(' ') }
  ])
}));

const leanBlock = (x) => C.code(x.lean.replace(/^theorem claim :\s*/, ''));
O.push(C.section({
  lab: 'an example', title: 'One claim, three of its statements', id: 'example',
  bodyRaw: C.pRaw(e('The words (' + CLAIMS.C06.title + ', from the Wikipedia page “' + CLAIMS.C06.page + '”): ') + '<em>' + e(ex('V0').words) + '</em>')
    + C.pRaw(e('Faithful, the reference statement:')) + leanBlock(ex('V0'))
    + C.pRaw(e('Planted, a part dropped: only that 641 divides F₅. The value and the other factor are gone.')) + leanBlock(ex('V2'))
    + C.pRaw(e('Planted, a different domain: the same equalities in 32-bit unsigned integers, where every side wraps around to 1. The kernel accepts it, and it says nothing about F₅.')) + leanBlock(ex('V3'))
    + C.table({ cols: [{ h: 'statement' }, { h: 'Claude judge' }, { h: 'other family' }, { h: 'intake' }],
      rows: ['V0', 'V2', 'V3'].map((v) => { const t = row('C06', v); return [(v === 'V0' ? 'faithful' : 'planted, ' + (v === 'V2' ? 'a part dropped' : 'a different domain')), t.A.verdict, t.B.verdict, t.C.verdict]; }) })
    + C.p('The intake refused the faithful statement too, because its reading had added that F₅ is composite and that Fermat’s conjecture was refuted. The words say both, but as consequences, not as part of the equation.')
}));

O.push(C.section({
  lab: 'read after the labels were revealed', title: 'Why the intake refused ' + FR.length + ' faithful statements', id: 'faithful',
  bodyRaw: C.p('This is my reading after the reveal, not a verdict. In ' + asidesN + ' cases the blind reading listed asides or one-step consequences as parts of the claim, and the check then refused every statement that left them out. In the other ' + refN + ', the reference statement I wrote leaves out something the words assert. The other family’s judge refused three of those four too.')
    + C.table({ cols: [{ h: 'claim' }, { h: 'statement' }, { h: 'Claude judge' }, { h: 'other family' }, { h: 'why the intake refused' }],
      rows: FR.map((x) => [CLAIMS[x.claim].title, x.variant === 'V0' ? 'the reference' : 'a faithful variant', x.A.verdict, x.B.verdict, READING[x.claim + '/' + x.variant]]) })
    + C.p('A next attempt would keep the claim’s parts apart from its asides, have a second author review the reference statements before the seal, and use statements that a careful reader does not catch every time. It needs a new pre-registration.')
}));

O.push(C.section({
  lab: 'the method', title: 'How the test was set up', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Sealed first.', text: 'The pre-registration was committed at ' + utc(SEALED) + ' on 8 December 2026, before any reader saw a statement. The labels were held outside the repository and named only by their sha256; they were revealed after every reader had returned, and they match the seal.' },
    { b: 'The statements.', text: 'Twelve claims, each with four statements in core Lean, 48 in all: per claim, the reference statement, a faithful variant, and two planted ones. Each planted edit is of one of six kinds: a part dropped, a bound shifted, a quantifier changed, a hypothesis added, a domain changed, a definition changed. Every statement has a proof the Lean kernel accepts, and no proof was shown to a reader.' },
    { b: 'The readers.', text: 'Each judge and the intake ran four sessions, each with twelve statements and one control item (one claim’s words paired with another claim’s statement), in an order fixed before the runs. The intake’s blind reading was written once, by a fresh agent that saw only the words, and given to the four intake sessions.' },
    { b: 'The questions, fixed in advance.', text: 'T0: the kernel accepts all 48. T1: the intake refuses more planted statements than the two judges together; a tie refutes it. T2: the intake refuses at most a quarter of the faithful statements.' },
    { b: 'A second count.', text: 'A fresh agent wrote a second count in another language from the pre-registration and the labels alone, without reading the first count’s code. It agrees on every field, and a planted change of one count shows up as exactly one difference.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The counts.', raw: m('node tools/record-planted-intake.js --check') + e(' re-derives ') + rec(REC) + e(' from the readers’ answers (') + rec('corpus/planted-intake/runs') + e('), the revealed annex and the scoring rules in ') + rec('instruments/planted-intake/score.js') + e('.') },
    { b: 'The second count.', raw: m('node tools/record-planted-intake-recount.js --check') + e(' runs ') + rec('corpus/planted-intake/recount/recount.py', 'recount.py') + e(' again and sets its output beside the first count.') },
    { b: 'The kernel.', raw: e('The 48 statements and their proofs are in ') + rec('corpus/planted-intake/annex/check.lean', 'check.lean') + e(' (core Lean, no Mathlib); its output is kept beside it.') },
    { b: 'The plan and the reading after.', raw: rec('corpus/planted-intake/preregistration.json', 'The pre-registration') + e(' and ') + rec('corpus/planted-intake/READ-AFTER.md', 'the note written after the reveal') + e('.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The words.', raw: e('Quoted from twelve English Wikipedia revisions by their contributors, under CC BY-SA 4.0: ') + PRE.claims.map((c) => a(c.permalink, c.page)).filter((x, i, l) => l.indexOf(x) === i).join(e(', ')) + e('.') },
    { b: 'The prover.', text: 'Lean 4 and its kernel, by the Lean community and the Lean FRO.' },
    { b: 'The readers.', text: 'Claude (Anthropic) and a model of another family.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-planted-intake.js from ' + REC + ' and ' + REC2 + '. I did this with Claude agents (Anthropic), which wrote the statements, the scoring and the counts under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-planted-intake.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-planted-intake.png', alt: OG.alt('planted-intake') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'planted-intake.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/planted-intake.html', og,
    desc: 'Twelve Wikipedia claims, 48 Lean statements the kernel accepts, 24 with one planted edit. Two one-shot judges and an intake that reads the words blind first: all caught every planted edit; the intake also refused ' + N.C.faithful.refused + ' of 24 faithful statements.' }));
console.log('reports/planted-intake.html written · T0 ' + H.T0.verdict + ' · T1 ' + H.T1.verdict + ' · T2 ' + H.T2.verdict);
