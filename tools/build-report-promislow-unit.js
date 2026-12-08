#!/usr/bin/env node
/* build-report-promislow-unit.js — reports/promislow-unit.html: a note on the exact check of the finite facts behind
   O'Neill and Astra's integral unit in the Promislow group ring (27 November 2026), recorded on 8 December 2026.

   THE UNIT IS NOT OURS. Every item, verdict word, control and time is read from certs/promislow-unit.json
   (tools/record-promislow-unit.js --check, which runs both deciders again) and the amendment it pins. The record
   prints two outcomes, one under the rules as sealed and one under an amendment written after the results; this page
   prints both, the sealed one first. The build refuses when the record says anything the prose below does not.

   usage: node tools/build-report-promislow-unit.js                                                                MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const die = (m) => { console.error('PROMISLOW-UNIT NOTE REFUSED: ' + m); process.exit(1); };
const REC = 'certs/promislow-unit.json';
const R = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const utc = (iso) => iso.slice(11, 16) + ' UTC';

/* what the prose below says, checked against the record */
const V = R.verdicts, S = V.underThePreRegistrationAsSealed, IDS = ['D1', 'D2', 'D3', 'D4', 'D5'];
if (V.certified !== 5 || V.refuted !== 0 || V.refused !== 0 || !IDS.every((d) => V.byItem[d] === 'CERTIFIED')) die('as amended, the five items are not all CERTIFIED');
if (S.control2FiredAsWorded !== false || S.kind !== 'control' || !IDS.every((d) => S.byItem[d] === 'REFUSED')) die('as sealed, the five items are not all REFUSED for control');
if (R.amendments.length !== 1 || R.amendments[0].id !== 'A1.1' || !/^After the results/.test(R.amendments[0].relativeToResults)) die('the amendment is not A1.1, written after the results');
if (!R.controls.allSixFiredInBothDeciders || R.controls.rows.length !== 6) die('the six controls did not all fire in both deciders as amended');
const C2 = R.controls.rows.find((c) => c.control === 2);
if (!C2 || !C2.amendedBy) die('control 2 is not the amended one');
if (!R.expectations.every((x) => x.outcome === true)) die('an expectation did not come true');
const ITEM = Object.fromEntries(R.items.map((x) => [x.id, x]));
const SHORT = { D1: 'the word of the unit', D2: 'the three letters', D3: 'the twelve congruences of Lemma 9', D4: 'the extreme coefficients ±2187', D5: 'the images modulo 17 and in F₂₇' };
const TITLE = 'O’Neill and Astra’s integral unit: five finite facts hold, under a control rewritten after the results';

/* the hero: the five items twice. Top row, the rules as sealed: each REFUSED for control (hatched), because control 2
   as worded cannot fire. Bottom row, the rules as amended after the results: each CERTIFIED (solid). */
function hero(w, narrow) {
  const L = narrow ? 8 : 280, cw = narrow ? 66 : 108, gap = 8, ch = 40, top = narrow ? 30 : 14, rowGap = narrow ? 44 : 22;
  const y1 = top, y2 = top + ch + rowGap, h = y2 + ch + 64;
  const alt = 'The five finite facts D1 to D5, twice. Under the rules as sealed, each is REFUSED for control, drawn hatched: control 2 as written could not fire. Under the rules as amended after the results, each is CERTIFIED, drawn solid.';
  const o = [CH.open({ w, h, alt }), CH.HATCH_DEF];
  const rowLab = (y, s) => narrow ? CH.txt(L, y - 10, s, 't-lab', 'start') : CH.txt(L - 14, y + ch / 2 + 5, s, 't-lab', 'end');
  o.push(rowLab(y1, 'As sealed'));
  o.push(rowLab(y2, 'As amended, after the results'));
  IDS.forEach((d, i) => {
    const x = L + i * (cw + gap);
    o.push('    <rect x="' + x + '" y="' + y1 + '" width="' + cw + '" height="' + ch + '" rx="4" fill="url(#cmHatch)" stroke="' + CH.AXIS + '" stroke-width="1" ' + CH.hit('', d + ' as sealed', 'REFUSED for control: control 2 as worded did not fire').trim() + '/>');
    o.push('    <rect x="' + x + '" y="' + y2 + '" width="' + cw + '" height="' + ch + '" rx="4" fill="var(--ink)" ' + CH.hit('', d + ' as amended', 'CERTIFIED: ' + SHORT[d]).trim() + '/>');
    o.push(CH.txt(x + cw / 2, y2 + ch + 18, d, 't-ax', 'middle'));
  });
  o.push(CH.legend([{ token: 'var(--ink)', t: 'CERTIFIED' }, { kind: 'hatch', token: CH.CTX, t: 'REFUSED for control' }], L, h - 8, null, w - L - 8));
  o.push(CH.close);
  return o.join('\n');
}
/* the phone's drawing gets its own pattern id: a reference into the hidden wide drawing does not paint */
const HERO = C.figure({ hero: true, svgRaw: hero(900, false), svgNarrowRaw: hero(380, true).replace(/cmHatch/g, 'cmHatchN'), record: REC,
  stop: 'the items are not all REFUSED for control as sealed and all CERTIFIED as amended, or the amendment is not the one written after the results',
  caption: 'The five finite facts the proof rests on, decided twice from the same outputs. Under my rules as sealed, a red control that does not fire refuses every item, and control 2, as I had worded it, could not fire. I rewrote that control after seeing the results; under the rewritten control all six controls fired and all five items are certified.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · note · generated from the records',
  title: TITLE,
  deck: 'On 27 November 2026 Charles O’Neill and Astra published a non-trivial unit in the integral group ring of the Promislow group: a counterexample to Kaplansky’s unit conjecture over the integers. Their proof rests on five finite facts. I checked each one in exact integers with two programs that share no code, and all five hold. One of my six red controls, as I had written it, could not fire, and that refuses all five under my own rules. I rewrote the control after the results. Both outcomes are printed here.'
}));
O.push(HERO);
O.push(C.tldr({
  findingRaw: e('Both programs agree on all five facts: the 64-letter word of the unit, the three letters, the twelve congruences of Lemma 9, the coefficients 2187 and −2187 at the two extreme monomials, and the images modulo 17 and in the field of 27 elements. As sealed: 5 REFUSED for control. As amended after the results: 5 CERTIFIED.'),
  mechanismRaw: e('Each program builds the group from the paper’s affine action and multiplies group-ring elements exactly. Red control 2 changes one phase of a letter and expects the letter’s defining product to fail. It does not fail, because both factors are built from the changed phases, so the control as worded cannot see the change. The rewrite pairs the changed factor with the original one.'),
  checkRaw: m(R.replayCommand) + e(' runs both programs again (about four minutes) and refuses unless each equals its kept output and the two agree.')
}));
O.push(C.stats([
  { k: 'facts checked', v: '5', n: 'the finite inputs of the paper’s proof' },
  { k: 'as sealed', v: '5 REFUSED', n: 'for control: control 2 could not fire' },
  { k: 'as amended, after the results', v: '5 CERTIFIED', n: 'all six controls fired in both programs' },
  { k: 'refuted', v: '0', n: 'the two programs agree on every fact' }
]));
O.push(C.scope('The unit, the paper and its Lean are the authors’. I checked five finite facts the proof rests on, not the theorem: the algebra that joins them is read, not computed, and the authors’ Lean was not built here. The two programs are mine, written with Claude agents.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What is not decided here', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'Not the theorem.', text: (R.claimAsAWhole.match(/This is not a certificate[^]*$/) || die('the record no longer says it is not a certificate of the theorem'))[0] },
    { b: 'The rewritten control.', text: 'Amendment A1.1 was written after the results, knowing that the rewritten control fires in both programs. It is not a rule fixed in advance, which is why the sealed outcome is printed first.' }
  ].concat(R.notDecided.map((t) => ({ text: t }))).concat([
    { b: 'Separately written, not independent.', text: 'One program was written in my main session from the paper; the other by a fresh agent from the pre-registration and the paper’s text, without reading the first. Both are Claude and both read the same paper.' }
  ]))
}));

O.push(C.section({
  lab: 'the facts', title: 'The five facts, under both rules', id: 'facts',
  bodyRaw: C.table({ cols: [{ h: 'item' }, { h: 'what was checked' }, { h: 'as sealed' }, { h: 'as amended' }],
    rows: IDS.map((d) => [d, SHORT[d].charAt(0).toUpperCase() + SHORT[d].slice(1), 'REFUSED (control)', V.byItem[d]]) })
    + C.plainList(IDS.map((d) => ({ b: d + '.', text: ITEM[d].registered.charAt(0).toUpperCase() + ITEM[d].registered.slice(1) + (/[.)]$/.test(ITEM[d].registered) ? '' : '.') })))
}));

O.push(C.section({
  lab: 'the control', title: 'Why control 2 could not fire, and what replaced it', id: 'control',
  bodyRaw: C.pRaw(e('As sealed: ' + C2.registered + '. Built from the changed phases, N+ and N− still multiply to F⁸, in both programs, for all three letters A1, A2 and B. So the control could never fire, and my sealed rule refuses every item when a control does not fire.'))
    + C.pRaw(e('As amended (A1.1): ' + R.amendments[0].change.split('. ').slice(1, 2).join('. ') + '. That fires in both programs for each letter. The product as first worded is still computed and reported beside it.'))
    + C.pRaw(e('When it was written: ' + R.amendments[0].relativeToResults.split('. ').slice(0, 2).join('. ') + '.'))
}));

O.push(C.section({
  lab: 'the method', title: 'How the facts were decided', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Sealed first.', text: 'The pre-registration was committed at ' + utc(R.preregistered) + ' on 8 December 2026, before either program ran, with the five items, six red controls, the verdict rule and a forecast for each item. Every forecast came true.' },
    { b: 'Two programs.', text: 'One in Python, one in JavaScript with BigInt, both in exact integers. A fact is certified only when both agree that it holds and every control fired.' },
    { b: 'The certificate.', text: 'The authors’ certificate file is pinned by its sha256; the second program checks it against the pre-registration and reads the word of the unit from it.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'Both programs.', raw: m(R.replayCommand) + e(' runs ') + rec('instruments/promislow/decide.py', 'decide.py') + e(' and ') + rec('instruments/promislow/decide.mjs', 'decide.mjs') + e(' again and re-derives ') + rec(REC) + e('.') },
    { b: 'The plan.', raw: rec('corpus/promislow-unit/preregistration.json', 'The pre-registration') + e(' and ') + rec('corpus/promislow-unit/amendments.json', 'the amendment') + e(', with the order in which it was written.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The unit.', raw: e('Charles O’Neill and Astra, “The unit conjecture fails for integral group rings” (27 November 2026), in ') + a('https://github.com/charlieoneill11/maths-releases', 'charlieoneill11/maths-releases') + e('.') },
    { b: 'The conjecture and the group.', text: 'Irving Kaplansky’s unit conjecture; the Promislow group, named for S. David Promislow. The first counterexample, over the field with two elements, is Giles Gardam’s (2021).' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-promislow-unit.js from ' + REC + ' (' + R.replayCommand + '). I did this with Claude agents (Anthropic), which wrote both programs under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-promislow-unit.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-promislow-unit.png', alt: OG.alt('promislow-unit') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'promislow-unit.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/promislow-unit.html', og,
    desc: 'The five finite facts behind O’Neill and Astra’s unit in the integral group ring of the Promislow group, checked in exact integers by two programs that share no code: all hold. One control could not fire as written; both outcomes are printed.' }));
console.log('reports/promislow-unit.html written · as sealed 5 REFUSED (control) · as amended 5 CERTIFIED');
