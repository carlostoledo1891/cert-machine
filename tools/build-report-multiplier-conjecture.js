#!/usr/bin/env node
/* build-report-multiplier-conjecture.js — reports/multiplier-conjecture.html: a note on the exact check of the
   December 2026 counterexamples to the multiplier conjecture, recorded on 8 December 2026.

   THE SETS ARE NOT OURS. They are built from the text of the papers of Feng, Kang, Schmidt and Xiang and of Kölsch.
   Every parameter, count, verdict word and amendment is read from certs/multiplier-conjecture.json
   (tools/record-multiplier-conjecture.js --check, which runs both deciders again) and the pre-registration and
   amendments it pins. The build refuses when the record says anything the prose below does not.

   usage: node tools/build-report-multiplier-conjecture.js                                                         MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const die = (m) => { console.error('MULTIPLIER NOTE REFUSED: ' + m); process.exit(1); };
const read = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const REC = 'certs/multiplier-conjecture.json';
const R = read(REC);
const PRE = read('corpus/multiplier-conjecture/preregistration.json');
const AM = read('corpus/multiplier-conjecture/amendments.json').amendments;
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const N = (x) => Number(x).toLocaleString('en-US');
const utc = (iso) => iso.slice(11, 16) + ' UTC';

/* what the prose below says, checked against the record */
const O5 = R.objects;
if (O5.length !== 5 || R.verdicts.certified !== 5 || R.verdicts.refuted !== 0 || R.verdicts.refused !== 0) die('the record no longer has five objects, all CERTIFIED');
for (const o of O5) {
  const d = o.decided, c = o.claimed;
  if (!(o.verdict === 'CERTIFIED' && d.isDifferenceSet && d.hypothesisHolds && d.lIsMultiplier === false && d.size === c.k && d.orderedDifferencesCounted === c.k * c.k && d.translatesCompared === c.v)) die(o.name + ' is not decided as the page says');
  if (c.n !== c.k - c.lambda || c.n % c.l !== 0 || c.v % c.l === 0) die(o.name + ': the claimed parameters do not meet the conjecture’s hypothesis');
}
if (!R.controls.every((c) => c.firedA && c.firedB)) die('a red control did not fire in both deciders');
if (R.e1AgainstK322.relation !== 'translates') die('E1 and K(3,2,2) are no longer translates');
if (AM.length !== 2 || AM[0].id !== 'A1.1' || AM[1].id !== 'A1.2') die('the amendments are not A1.1 and A1.2');
if (!/^false/.test(R.conjectureStatus)) die('the record no longer says the conjecture is false');
const KO = O5.filter((o) => /^K\(/.test(o.name));
const TITLE = 'The December 2026 counterexamples to the multiplier conjecture: five checked in exact integers, all hold';
const lab = (o) => o.name + ' · v = ' + N(o.claimed.v);

/* the hero: one bar per set, the number of ordered differences each decider counted, one by one (log scale) */
const barsOf = (w, narrow) => CH.bars({ w, logX: true, min: 1e4, max: 1e10, rowH: narrow ? 30 : 32, padL: narrow ? 84 : 220, padR: narrow ? 56 : 90,
  rows: O5.map((o) => ({ k: narrow ? o.name : lab(o), v: o.decided.orderedDifferencesCounted, lab: CH.compact(o.decided.orderedDifferencesCounted), token: 'var(--ink)',
    hover: N(o.decided.orderedDifferencesCounted) + ' ordered differences, each counted · ' + o.claimed.l + ' is not a multiplier' })),
  xTicks: (narrow ? [1e4, 1e7, 1e10] : [1e4, 1e6, 1e8, 1e10]).map((v) => ({ v, t: CH.compact(v) })), xLabel: narrow ? 'differences counted (log)' : 'ordered differences counted in each set, k² of them (log scale)',
  alt: O5.map((o) => lab(o) + ': ' + N(o.decided.orderedDifferencesCounted) + ' ordered differences counted; a difference set; ' + o.claimed.l + ' is not a multiplier').join('. ') + '.' });
const HERO = C.figure({ hero: true, svgRaw: barsOf(900, false), svgNarrowRaw: barsOf(380, true), record: REC,
  stop: 'a set is not a difference set with the claimed parameters, its prime is a multiplier, the count of differences is not k², or the two deciders disagree',
  caption: 'Every set was checked the long way: each of its k² ordered differences was counted, and every nonzero group element had to appear exactly λ times. Both deciders did this for all five sets and agreed. In each set the named prime is not a multiplier, so each is a counterexample.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · note · generated from the records',
  title: TITLE,
  deck: 'In the first week of December 2026 two papers disproved the multiplier conjecture for abelian difference sets (Hall and Ryser, 1951). One is by Feng, Kang, Schmidt and Xiang; the other is by Kölsch, who writes that ChatGPT 6 wrote the code that found the smallest example. I built five of their sets from the papers’ text with two programs that share no code, and checked each one in exact integers. All five hold.'
}));
O.push(HERO);
O.push(C.tldr({
  findingRaw: e('Each of the five sets is an abelian difference set with the parameters the paper states, its order is divisible by a prime that does not divide the group order, and that prime is not a multiplier. So the conjecture is false, as both papers say. ' + R.controls.length + ' red controls fired in both programs.'),
  mechanismRaw: e('A set D of k elements in a group of order v is a (v, k, λ) difference set when every nonzero element is a difference of two elements of D exactly λ times. A prime l is a multiplier when multiplying D by l gives a translate of D. Both programs count every difference, then compare l·D with all v translates of D.'),
  checkRaw: m(R.replayCommand) + e(' runs both programs again (about half a minute) and compares every decided value with the record.')
}));
O.push(C.stats([
  { k: 'sets checked', v: '5 of 5', n: 'the first paper’s explicit set and ' + KO.length + ' members of Kölsch’s family' },
  { k: 'counterexamples confirmed', v: String(R.verdicts.certified), n: 'none refuted, none refused' },
  { k: 'largest count', v: CH.compact(Math.max(...O5.map((o) => o.decided.orderedDifferencesCounted))), n: 'ordered differences, in a group of order ' + N(Math.max(...O5.map((o) => o.claimed.v))) },
  { k: 'red controls', v: R.controls.length + ' of ' + R.controls.length, n: 'fired in both programs' }
]));
O.push(C.scope('The sets and the proofs are the authors’. I checked five finite sets, not the infinite families. The two programs are mine, written with Claude agents.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What is not decided here', id: 'limits',
  bodyRaw: C.plainList(R.notDecided.map((t, i) => ({ b: i === 0 ? 'The theorems.' : 'No proof assistant.', text: t.charAt(0).toUpperCase() + t.slice(1) + '.' })).concat([
    { b: 'Two changes after the first results, both on the page.', text: AM.map((x) => x.id + ': ' + x.change.split('. ')[0] + ' (' + x.relativeToResults + ').').join(' ') },
    { b: 'Separately written, not independent.', text: 'One program was written in my main session from the papers; the other by a fresh agent from the pre-registration and the papers’ text, without reading the first. Both are Claude, both read the same papers, and both made the same free choice where Kölsch’s construction leaves one (which linear forms to use). That choice picks one member of the family; it does not change what is checked about it.' },
    { b: 'Kölsch’s smallest example is a translate of the first paper’s.', text: 'The second program found a translation that carries one set onto the other, so the two 765-element checks are of the same set up to a shift.' }
  ]))
}));

O.push(C.section({
  lab: 'the sets', title: 'The five sets and what was decided', id: 'sets',
  bodyRaw: C.table({ cols: [{ h: 'set' }, { h: 'from' }, { h: '(v, k, λ)' }, { h: 'n = k − λ' }, { h: 'prime l' }, { h: 'verdict' }],
    rows: O5.map((o) => [o.name, o.source.replace(/, arXiv:[^,]*,/, ',').replace(/^FKSX/, 'Feng, Kang, Schmidt, Xiang'), '(' + N(o.claimed.v) + ', ' + N(o.claimed.k) + ', ' + N(o.claimed.lambda) + ')', N(o.claimed.n), String(o.claimed.l), o.verdict]) })
    + C.p('CERTIFIED means both programs found that the set is a difference set with these parameters, that l divides n and not v, and that l is not a multiplier.')
    + C.p('For the two sets with v = 765, the multipliers that do exist were found too: 1 and 16. The prime 2 divides n = 144 and not 765, so the conjecture says 2 must be a multiplier, and it is not.')
}));

O.push(C.section({
  lab: 'the method', title: 'How each set was decided', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Sealed first.', text: 'The pre-registration was committed at ' + utc(PRE.registered) + ' on 8 December 2026, before either program ran, with the five objects, the verdict rule and the controls.' },
    { b: 'Two programs.', text: 'One in Python with a small C counter, one in JavaScript. Each builds the set from the paper’s construction, in its own model of the finite fields, and decides it in integers. A set is confirmed only when both agree and every control fired.' },
    { b: 'The controls.', text: R.controls.map((c) => c.what.charAt(0).toUpperCase() + c.what.slice(1)).join('. ') + '.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'Both programs.', raw: m(R.replayCommand) + e(' runs ') + rec('instruments/diffset/decide.py', 'decide.py') + e(' and ') + rec('instruments/diffset/decide.mjs', 'decide.mjs') + e(' again and refuses unless each equals its kept output and the two agree.') },
    { b: 'The plan.', raw: rec('corpus/multiplier-conjecture/preregistration.json', 'The pre-registration') + e(' and ') + rec('corpus/multiplier-conjecture/amendments.json', 'the two amendments') + e(', each with when it was written.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The first paper.', raw: e('Tao Feng, Lihong Kang, Bernhard Schmidt and Qing Xiang, ') + a('https://arxiv.org/abs/2612.09665', '“Five infinite families of counterexamples to the multiplier conjecture”') + e(' (arXiv:2612.09665).') },
    { b: 'The second paper.', raw: e('Lukas Kölsch, ') + a('https://arxiv.org/abs/2612.07668', '“A new family of abelian difference sets disproving the multiplier conjecture”') + e(' (arXiv:2612.07668). The paper credits ChatGPT 6 with the code that found the smallest example; that code is not published and was not run here.') },
    { b: 'The conjecture.', text: 'Marshall Hall Jr. and Herbert Ryser, 1951.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-multiplier-conjecture.js from ' + REC + ' (' + R.replayCommand + '). I did this with Claude agents (Anthropic), which wrote both programs under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-multiplier-conjecture.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-multiplier-conjecture.png', alt: OG.alt('multiplier-conjecture') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'multiplier-conjecture.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/multiplier-conjecture.html', og,
    desc: 'Five difference sets from the two December 2026 papers that disproved the multiplier conjecture, built from the papers’ text by two programs that share no code and checked in exact integers: all five are counterexamples, as stated.' }));
console.log('reports/multiplier-conjecture.html written · ' + R.verdicts.certified + ' CERTIFIED · ' + KO.length + ' of Kölsch’s family');
