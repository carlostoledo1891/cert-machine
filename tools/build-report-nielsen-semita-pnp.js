#!/usr/bin/env node
/* build-report-nielsen-semita-pnp.js — reports/nielsen-semita-pnp.html: a short note on the Lean file that accompanies
   J. L. Nielsen and Lu Semita's claim 'P = NP in Logic: No Escape from Boundaries on Compact Spaces', recorded on
   9 December 2026 (the operator's word "Also a short note page", 9 December).

   THE CLAIM AND ITS LEAN FILE ARE NOT OURS, and the file is not copied here (its repository carries no licence).
   Every verdict, count and time is read from certs/nielsen-semita-pnp.json (tools/record-lane-v3.js --check) and from
   the files that record pins, each re-hashed against the record before it is read. The build refuses when the record
   says anything the prose below does not.

   usage: node tools/build-report-nielsen-semita-pnp.js                                                            MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const die = (m) => { console.error('NIELSEN-SEMITA-PNP NOTE REFUSED: ' + m); process.exit(1); };
const REC = 'certs/nielsen-semita-pnp.json';
const R = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const REPO = 'https://github.com/startigerjln/P-vs-NP-where-P-NP---Nielsen-with-work-from-Semita';
const rec = (rel, label) => '<a href="' + C.escAttr(GH + rel) + '"><span class="m">' + C.esc(label || rel) + '</span></a>';
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const e = C.esc;
const utc = (iso) => iso.slice(11, 16) + ' UTC';

/* a pinned file, read only when its bytes are the ones the record pins */
const pinned = (rel) => {
  const b = fs.readFileSync(path.join(ROOT, rel));
  if (R.pins[rel] !== crypto.createHash('sha256').update(b).digest('hex')) die(rel + ' is not the file the record pins');
  return b.toString('utf8');
};
const RUN = 'corpus/nielsen-semita-pnp/runs/runpod-juq46ae3rcj2sr/';
const result = (ch) => JSON.parse(pinned(RUN + ch + '/result.json'));
const SP = JSON.parse(pinned('corpus/nielsen-semita-pnp/spend.json'));

/* what the prose below says, checked against the record */
const O1 = R.outcomes[0];
if (R.outcomes.length !== 1 || O1.standing !== 'as sealed') die('the record has a revision the page does not print');
const item = (id) => O1.items.find((x) => x.id === id) || die('no item ' + id);
const K1 = item('K1'), A1 = item('A1'), P1 = item('P1');
if (K1.verdict !== 'CERTIFIED' || A1.verdict !== 'CERTIFIED') die('K1 or A1 is not CERTIFIED');
if (P1.verdict !== 'REFUSED' || P1.kind !== 'statement') die('P1 is not REFUSED for statement');
if (O1.items.some((x) => x.verdict === 'REFUTED')) die('an item is REFUTED: this page would misstate it');
if (O1.controls.length !== 2 || O1.controls.some((c) => !(c.blocking && c.fired.lean === true && c.fired.nanoda === true))) die('a red control did not fire in both readers');
const KL = K1.decided['/kernel/line'];
if (!(KL.lean === 'Lean default kernel accepts the solution' && KL.nanoda === 'nanoda kernel accepts the solution')) die('the two kernels’ lines are not the ones the page quotes');
const THREE = K1.decided['/census/Audit.hypotheses_iff_sat3_in_P'];
if (THREE.join() !== 'Classical.choice,Quot.sound,propext') die('the axioms are not the three standard ones');
if (A1.decided['/census/NielsenSemitaLogic.StandardTM_P_eq_NP_conditional'].join() !== THREE.join()) die('the claimant’s theorem uses other axioms');
const NTH = P1.decided['/reading/concludePEqNP'], THMS = P1.decided['/reading/theorems'];
if (P1.decided['/reading/withNoHypothesis'] !== 0 || NTH !== THMS.length || NTH !== 5) die('the reading no longer lists five conditional theorems');
const ATT = K1.decided['/solution/attempts'], BUILT = K1.decided['/solution/built'];
if (!(ATT === 2 && BUILT.join() === '2')) die('the attempts are not the ones the page describes');
const RK = result('HypothesesIff'), R1 = result('PlantedNP'), R2 = result('NoAxioms');
const says = (r) => (r.errTail.find((l) => /^uncaught exception: /.test(l)) || die(r.challenge + ': no reason printed')).replace(/^uncaught exception: /, '');
if (!(RK.okay && RK.exit === 0 && !R1.okay && !R2.okay)) die('the three challenges no longer end as the page says');
if (!/^Challenge and solution theorem statement do not match/.test(says(R1))) die('R1 was not stopped at the statement');
if (!/^Illegal axiom detected/.test(says(R2))) die('R2 was not stopped at an axiom');
if (!(SP.pod.created < SP.pod.deleted && R.plan.sealed.registered < SP.pod.created)) die('the pre-registration is not before the pod');
const MINS = Math.round(SP.pod.upSeconds / 60);
const PRE = JSON.parse(pinned(R.plan.sealed.file)), NFORE = Object.keys(PRE.expectations).length;
if (NFORE !== 10) die('the pre-registration no longer has the ten forecasts the page names');
const TITLE = 'A Lean file for a P = NP claim: its hypotheses hold exactly when 3-SAT is in P';

/* the statement decided: this audit's challenge file (ours, MIT), read from its pinned bytes */
const STMT_REL = 'corpus/nielsen-semita-pnp/audit/ComparatorChallenges/HypothesesIff.lean';
const STMT = (/theorem hypotheses_iff_sat3_in_P :[\s\S]*?(?= := by)/.exec(pinned(STMT_REL)) || die('the theorem is not in the challenge file'))[0];
const GLOSS = [
  ['∃ (G : Type) (_ : Group G), HasPropertyT G ∧', 'there is a group with the file’s Property (T),'],
  ['∃ (L : LevinCover', 'and a cover of the satisfiable 3-CNF formulas, an encoding, a compact closure, a charge, a spectrum and a connection,'],
  ['(UniformCollapse L → SAT3Language ∈ ClassP StandardTMModel)', 'such that the file’s bridge holds: if the cover collapses, 3-SAT is in the file’s P,'],
  ['IsInvariant (conn.boundary_rep x hxF hne) w → w = 0', 'and no boundary representation has a nonzero invariant vector,'],
  ['↔ SAT3Language ∈ ClassP StandardTMModel', 'if and only if 3-SAT is in the file’s P.']];
for (const [lean] of GLOSS) if (!STMT.replace(/\s+/g, ' ').includes(lean.replace(/\s+/g, ' '))) die('the gloss quotes “' + lean + '”, which the challenge file does not say');

/* the hero: the three items over the two red controls. Solid: decided (CERTIFIED, or fired in both readers). P1 is the
   void, hatched: refused, nothing decided (WARRANT). A hover gives each item as the record words it. */
const ITEMS = [
  { it: K1, k: 'K1', l1: 'hypotheses ⇔', l2: '3-SAT in P', tip: 'With the file’s definitions, its hypotheses other than Cook–Levin can all be met exactly when 3-SAT is in its P. Both kernels accept.' },
  { it: A1, k: 'A1', l1: 'their theorem,', l2: 'as an implication', tip: 'StandardTM_P_eq_NP_conditional: its hypotheses imply P = NP in the file’s model. It builds, with the three standard axioms.' },
  { it: P1, k: 'P1', l1: 'the file as a', l2: 'proof of P = NP', tip: 'No theorem of the file concludes P = NP without hypotheses: five do, each with a Cook–Levin and a bridge hypothesis. Refused for statement.' }];
const CTL = [
  { c: O1.controls[0], k: 'R1', l1: 'NP put for P:', l2: 'refused', tip: 'R1: the same challenge with ClassNP in place of ClassP. Comparator: “' + says(R1) + '”.' },
  { c: O1.controls[1], k: 'R2', l1: 'no axiom allowed:', l2: 'refused', tip: 'R2: the same challenge with no permitted axiom. Comparator: “' + says(R2) + '”, as the census predicts.' }];
const hatchDef = (id) => '    <defs><pattern id="' + id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="var(--ink-4)" stroke-width="1"/></pattern></defs>';
function hero(w, narrow) {
  const hid = narrow ? 'pnpHatchN' : 'pnpHatchW';
  const alt = 'Two rows. The three items: K1, the file’s hypotheses hold exactly when 3-SAT is in P, solid, certified by both kernels; A1, the claimant’s theorem as an implication, solid, certified; P1, the file as a proof of P = NP, hatched, refused for statement. Under them the two red controls, R1 and R2, solid, each fired.';
  const rect = (x, y, bw, bh, solid, head, tip) => solid
    ? '    <rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="4" fill="var(--ink)" ' + CH.hit('', head, tip).trim() + '/>'
    : '    <rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="4" class="w-void" fill="url(#' + hid + ')" stroke="var(--ink-4)" stroke-width="1" ' + CH.hit('', head, tip).trim() + '/>';
  const rows = [['The three items', ITEMS.map((d) => [d.it.verdict === 'CERTIFIED', d])], ['The two red controls', CTL.map((d) => [d.c.fired.lean && d.c.fired.nanoda, d])]];
  if (narrow) {   /* a phone: one block per line, its words beside it */
    const L = 8, bw = 64, bh = 34, pitch = 48, x2 = L + bw + 12;
    let y = 24;
    const o = [], body = [];
    for (const [lab, list] of rows) {
      body.push(CH.txt(L, y, lab, 't-lab', 'start')); y += 12;
      for (const [solid, d] of list) {
        const head = d.k + (solid ? '' : ' · ∅');
        body.push(rect(L, y, bw, bh, solid, head, d.tip));
        body.push(CH.txt(x2, y + 14, head, 't-ax', 'start'));
        body.push(CH.txt(x2, y + 30, d.l1 + ' ' + d.l2, 't-lab', 'start'));
        y += pitch;
      }
      y += 22;
    }
    o.push(CH.open({ w, h: y - 10, alt }), hatchDef(hid), ...body, CH.close);
    return o.join('\n');
  }
  const L = 250, cw = 190, gap = 14, ch = 40, top = 14, rowGap = 70;
  const y1 = top, y2 = top + ch + rowGap, h = y2 + ch + 62;
  const o = [CH.open({ w, h, alt }), hatchDef(hid)];
  [[y1, rows[0]], [y2, rows[1]]].forEach(([y, [lab, list]]) => {
    o.push(CH.txt(L - 14, y + ch / 2 + 5, lab, 't-lab', 'end'));
    list.forEach(([solid, d], i) => {
      const x = L + i * (cw + gap), head = d.k + (solid ? '' : ' · ∅');
      o.push(rect(x, y, cw, ch, solid, head, d.tip));
      o.push(CH.txt(x + cw / 2, y + ch + 18, head, 't-ax', 'middle'));
      o.push(CH.txt(x + cw / 2, y + ch + 36, d.l1, 't-lab', 'middle'));
      o.push(CH.txt(x + cw / 2, y + ch + 52, d.l2, 't-lab', 'middle'));
    });
  });
  o.push(CH.close);
  return o.join('\n');
}
const HERO = C.figure({ hero: true, svgRaw: hero(900, false), svgNarrowRaw: hero(380, true), record: REC,
  stop: 'K1 or A1 is not CERTIFIED, P1 is not refused for statement, an item is REFUTED, or a red control did not fire',
  caption: 'The three items of the check and the two red controls that had to fire before any item could be certified. K1 and A1 are certified; P1, the file as a proof of P = NP, is refused: no theorem of the file states it.' });

const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · note · generated from the records',
  title: TITLE,
  deck: 'In December 2026 J. L. Nielsen and Lu Semita posted a paper whose abstract opens “We prove P = NP”, with a Lean file that its abstract says machine-checks the deductive chain. The file proves conditional theorems, and its header says so. I checked what its hypotheses amount to. With the file’s own definitions, they can all be met, Cook–Levin aside, exactly when 3-SAT is in the file’s P. Lean’s kernel and nanoda both accept that equivalence.'
}));
O.push(HERO);
O.push('<div class="col">' + W.legendHtml({ compact: true, from: [W.DECIDED, W.REFUSED] }) + '</div>');
O.push(C.tldr({
  findingRaw: e('The Lean file shows that 3-SAT in P, with Cook–Levin, gives P = NP in its model. It adds nothing towards 3-SAT in P: its other hypotheses, taken together, are equivalent to it. Its theorem ') + m('StandardTM_P_eq_NP_conditional') + e(' is correct as the implication it states, and uses only the three standard axioms.'),
  mechanismRaw: e('One hypothesis of the file is a bridge: if a cover of the formulas collapses, 3-SAT is in P. The cover is a parameter: with one stage holding every formula it collapses at once, and the bridge is then the statement that 3-SAT is in P. A one-point space and the one-element group meet every other hypothesis.'),
  checkRaw: m(R.replayCommand) + e(' re-derives the record from the run’s files and runs nothing of the claimant’s. ') + rec('tools/runpod-nielsen-pnp.sh', 'The script') + e(' is the one the rented machine ran.')
}));
O.push(C.stats([
  { k: 'theorems that conclude P = NP', v: String(NTH), n: 'none without hypotheses' },
  { k: 'kernels that accept the check', v: '2 of 2', n: 'Lean’s kernel and nanoda' },
  { k: 'red controls fired', v: O1.controls.length + ' of ' + O1.controls.length, n: 'a planted statement; no axiom allowed' },
  { k: 'what it cost', v: 'US$ ' + SP.spendUsd.toFixed(2), n: 'one rented machine for ' + MINS + ' min' }
]));
O.push(C.scope('The paper and the Lean file are Nielsen and Semita’s; I did not copy the file, whose repository carries no licence, and I built it only on a rented machine that holds no credential. The check, the controls and the record are mine, made with Claude.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'Whether P = NP is not decided.', text: 'Nothing here refutes the claim either: the file as a proof of P = NP is refused, not refuted. What is decided is what the file’s hypotheses amount to.' },
    { b: 'The paper is not read for correctness.', text: 'Its Section 7 geometry, the encoding of 3-SAT, the holonomy and the spectral contraction are not assessed. The abstract says the paper discharges the geometric hypotheses; the check shows that, with the file’s definitions, discharging them all is the same as showing 3-SAT is in P.' },
    { b: 'The classes are the file’s own.', text: 'Whether its Turing-machine model, P and NP agree with the textbook ones is not checked, nor Cook–Levin for that model. The check is about the file’s definitions, which is the point.' },
    { b: 'P1 rests on one reading by hand.', text: 'That no theorem of the file concludes P = NP without hypotheses is a reading of the file by hand, not a kernel’s decision; the file’s header says the same.' },
    { b: 'One commit, chosen versions.', text: 'The file was checked at commit feec95d5. The repository moved after the seal: a later commit adds two more conditional theorems of the same form, read and not built. The authors pin no Lean or Mathlib version; Lean 4.34.1 and Mathlib d13f23b7 were chosen before the run, and the file built there. One run.' }
  ])
}));

O.push(C.section({
  lab: 'the claim', title: 'What the Lean file proves', id: 'file',
  bodyRaw: C.pRaw(e('The file (') + a(REPO, 'the authors’ repository') + e(', pinned by sha256 in ') + rec('corpus/nielsen-semita-pnp/PROVENANCE.json', 'PROVENANCE.json') + e(') has ' + NTH + ' theorems whose conclusion is P = NP in a model. Each takes a Cook–Levin hypothesis, that SAT in P gives P = NP, and a bridge, that a collapsed cover puts SAT in P, directly or as a field of a witness:'))
    + C.plainList(THMS.map((t) => ({ raw: m(t) })))
    + C.p('Its header: “the Lean kernel certifies the conditional reduction”; the bridge and the geometric construction for 3-SAT “remain outside this file”.')
}));

O.push(C.section({
  lab: 'the check', title: 'What was decided', id: 'statement',
  bodyRaw: C.pRaw(e('The theorem, in this audit’s challenge file (') + rec(STMT_REL, 'its copy here') + e('), with the file’s own definitions:'))
    + C.code(STMT)
    + C.plainList(GLOSS.map(([lean, words]) => ({ raw: m(lean) + e(' ' + words) })))
    + C.p('Comparator checked that the proof proves exactly this statement with only the axioms ' + THREE.join(', ') + ', and handed it to both kernels. The proof uses the file’s own chain for one direction and the trivial choice for the other.')
}));

O.push(C.section({
  lab: 'the method', title: 'How it was run', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Sealed first.', text: 'The pre-registration was registered at ' + utc(R.plan.sealed.registered) + ' on 9 December 2026, with the statement, the two controls, the cap and ' + NFORE + ' forecasts, before the rented machine was created at ' + utc(SP.pod.created) + '.' },
    { b: 'The run.', text: 'One rented CPU machine fetched this repository’s script at a fixed commit, fetched the authors’ file and checked its sha256, built it, and ran Comparator three times. The proof script built on attempt ' + BUILT[0] + ' of the five the seal allowed: the first needed a definition marked noncomputable. The machine was deleted after ' + MINS + ' minutes.' },
    { b: 'The record.', text: 'Two readers written apart, in Python and in Node.js, report each kernel’s line from the run’s files; the record is written and checked by the third version of the lane recorder. The two decisions are the kernels’, not the readers’.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The record.', raw: m(R.replayCommand) + e(' re-derives ') + rec(REC) + e(' from the run’s files in ') + rec('corpus/nielsen-semita-pnp') + e('.') },
    { b: 'The run.', raw: rec('tools/runpod-nielsen-pnp.sh', 'tools/runpod-nielsen-pnp.sh') + e(' on a Linux machine; it fetches the authors’ file at ') + m('feec95d5') + e(', refuses other bytes, and writes the files the record reads.') },
    { b: 'The plan and the reading.', raw: rec('corpus/nielsen-semita-pnp/preregistration.json', 'The pre-registration') + e(' and ') + rec('corpus/nielsen-semita-pnp/reading.md', 'the reading of the file') + e('.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The claim and the Lean file.', raw: e('J. L. Nielsen and Lu Semita, ') + a(REPO, 'their repository') + e('.') },
    { b: 'The checkers.', text: 'Lean and its kernel, by the Lean community and the Lean FRO; Comparator; nanoda (ammkrn/nanoda_lib), with the patch of its pull request #44; Mathlib, by its contributors.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-nielsen-semita-pnp.js from ' + REC + ' (' + R.replayCommand + '). I did this with Claude (Anthropic), which wrote the proof script, the run script, the controls and the record under my direction. Published, not peer-reviewed, not independently rerun.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-nielsen-semita-pnp.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-nielsen-semita-pnp.png', alt: OG.alt('nielsen-semita-pnp') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'nielsen-semita-pnp.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/nielsen-semita-pnp.html', og,
    desc: 'The Lean file of a P = NP claim proves conditional theorems: with its own definitions, its hypotheses other than Cook–Levin hold exactly when 3-SAT is in its P. Lean’s kernel and nanoda accept the equivalence; two planted challenges are refused.' }));
console.log('reports/nielsen-semita-pnp.html written · K1 ' + K1.verdict + ' · A1 ' + A1.verdict + ' · P1 ' + P1.verdict + ' (' + P1.kind + ')');
