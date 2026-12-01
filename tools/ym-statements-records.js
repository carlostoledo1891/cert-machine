#!/usr/bin/env node
/* ym-statements-records.js — the record of /yang-mills-statements/ (corpus/ym-statements-page/record.json), written
   from the ym-fidelity lane's own files.

   The page reports the lane's one row, F1: OpenAI's two formal Yang–Mills existence statements (the October and the
   November packages) read clause by clause against the published problem description (Jaffe and Witten) by two fresh
   Claude readers, blind to each other, under corpus/ym-fidelity/PREREG.md (sealed 2026-12-01). A reading of statements
   only: no build, no kernel. Its builder (tools/build-ym-statements-page.js) reads only the record this file writes.
   This file never writes into corpus/ym-fidelity/ and refuses when a source no longer says what the record states:
     F1-result.md        the ONLY source of a verdict word (its table, cell by cell), with its lists of the October
                         clauses both readers found and the November readings, each read as a needle
     F1-reader-A.md, F1-reader-B.md   each reader's own verdict lines, read as needles, must agree with the table; the
                         lane's rule (PREREG.md) is applied again here: existence CERTIFIED only when both readers say
                         yes, REFUSED when both say no; the mass gap REFUSED (reading) when both say missing; the full
                         problem REFUSED whenever the mass gap is
     PREREG.md           the question, the clause list (counted here), the packages read and their sizes, the rules on
                         wording, the disclosures (needles)
     SEAL-0.sha256, F1-reader-*.sha256, *.ots   every sealed file still hashes to its seal (tools/lane-seals.js)

   usage: node tools/ym-statements-records.js           write the record
          node tools/ym-statements-records.js --check   recompute it and refuse on any difference                MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const LS = require('./lane-seals.js');
const ROOT = path.resolve(__dirname, '..');
const LANE = 'corpus/ym-fidelity/';
const OUT = 'corpus/ym-statements-page/record.json';
const die = (m) => { console.error('YM-STATEMENTS RECORDS REFUSED: ' + m); process.exit(1); };
const need = (ok, m) => { if (!ok) die(m); };
const abs = (rel) => path.join(ROOT, rel);
const rd = (rel) => { need(fs.existsSync(abs(rel)), 'a source is gone: ' + rel); return fs.readFileSync(abs(rel)); };
const txt = (rel) => rd(rel).toString('utf8');
const norm = (s) => String(s).replace(/\s+/g, ' ').trim();
const says = (rel, needle, why) => { need(norm(txt(rel)).includes(norm(needle)), rel + ' no longer says "' + needle + '"' + (why ? ' (' + why + ')' : '')); return needle; };
const L = (f) => LANE + f;

function build() {
  const RES = L('F1-result.md'), PRE = L('PREREG.md'), RA = L('F1-reader-A.md'), RB = L('F1-reader-B.md');
  /* the result table */
  const rows = txt(RES).split('\n').filter((l) => /^\| (October|November) /.test(l)).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
  need(rows.length === 2, 'F1-result.md’s table does not have the two package rows');
  const [oct, nov] = rows;
  const clean = (c) => c.replace(/\*\*/g, '');
  need(clean(oct[1]) === 'NO' && clean(oct[2]) === 'NO' && /^REFUSED\b/.test(clean(oct[3])), 'F1-result.md: the October row is not NO, NO, REFUSED');
  need(clean(nov[1]) === 'YES' && /^YES\b/.test(clean(nov[2])) && /^CERTIFIED\b/.test(clean(nov[3])), 'F1-result.md: the November row is not YES, YES, CERTIFIED');
  for (const r of rows) need(/^MISSING, as the claimants say → REFUSED \(reading\), never refuted$/.test(clean(r[4])), 'F1-result.md: a mass-gap cell is not "MISSING, as the claimants say → REFUSED (reading), never refuted"');
  /* each reader's own verdict lines, and the lane's rule applied again */
  const readers = {
    A: { oct: says(RA, 'Verdict line A (existence half: G1–E2, Q1–Q8, AX-W0–W3, F1c, S1–S3, W2c, X1, X2): **no.**'), nov: says(RA, 'Verdict line B (existence half): **yes, on my reading.**'),
      gapA: says(RA, 'Verdict line A (mass gap, M1–M2): **missing**'), gapB: says(RA, 'Verdict line B (mass gap): **missing**') },
    B: { oct: says(RB, 'Verdict line A (existence half: G1–E2, Q1–Q8, AX-W0–W3, F1c, S1–S3, W2c, X1, X2): no.'), nov: says(RB, 'Verdict line B (existence half): yes, with notes.'),
      gapA: says(RB, 'Verdict line A (mass gap, M1–M2): missing.'), gapB: says(RB, 'Verdict line B (mass gap): missing.') },
  };
  const yes = (s) => /: \**yes\b/.test(s), no = (s) => /: \**no\b/.test(s);
  const exist = (a, b) => (yes(a) && yes(b)) ? 'CERTIFIED' : (no(a) && no(b)) ? 'REFUSED' : 'split';
  const packages = [
    { id: 'october', name: 'The October package', received: says(PRE, 'OpenAI\'s submission of 27/28 Oct'), repo: 'github.com/yang-mills-group/OpenAI-YM-20261028', commit: says(PRE, '3456e5e75cf8d4cd558955a5c7638fba2d68f464'),
      files: 4, lines: 613, existence: exist(readers.A.oct, readers.B.oct) },
    { id: 'november', name: 'The November package', received: says(PRE, 'OpenAI\'s submission of 4 Nov'), repo: 'github.com/yang-mills-group/OpenAI-YM-20261104', commit: says(PRE, 'c1bb5a5566b2bad9d593980d470439f815895317'),
      files: 19, lines: 1677, existence: exist(readers.A.nov, readers.B.nov) },
  ];
  says(PRE, 'The reference statement has a Mathlib-only import closure of four files, 613 lines');
  says(PRE, 'Its import closure is 19 project files, 1,677 lines');
  need(packages[0].existence === clean(oct[3]).split(' ')[0] && packages[1].existence === clean(nov[3]).split(' ')[0], 'the readers’ own verdict lines do not give the table’s existence verdicts');
  const gapMissing = [readers.A.gapA, readers.A.gapB, readers.B.gapA, readers.B.gapB].every((s) => /missing/.test(s));
  need(gapMissing, 'a reader does not find the mass gap missing');
  for (const p of packages) { p.mass_gap = 'REFUSED'; p.full_problem = 'REFUSED'; p.full_problem_carried_by = p.existence === 'CERTIFIED' ? 'the mass gap' : 'both halves'; }

  /* October: the clauses both readers found (F1-result.md, needles) */
  const octFound = [
    { kind: 'missing', lane: says(RES, 'MISSING: no tie of the field spaces to gauge-invariant polynomials in F (Clay\'s footnote 1); no stress tensor.'),
      plain: ['Nothing ties the theory’s fields to the gauge-invariant polynomials in the curvature, which the problem description asks for in its first footnote.', 'No stress tensor.'] },
    { kind: 'weaker', lane: says(RES, 'WEAKER: only one short-distance signature is pinned (no free-field ultraviolet limit); the OPE singularities are only bounded, not prescribed; the lattice running slope may be any positive number and the lattice insertions are free.'),
      plain: ['Only one short-distance signature is pinned; there is no free-field limit at short distances.', 'The singularities of the operator product expansion are only bounded, not prescribed.', 'The lattice running slope may be any positive number, and the lattice insertions are free.'] },
  ];
  const octNote = says(RES, 'Yardstick note (both readers): the label action may be any representation, with no finite-dimensionality. This rests on the yardstick\'s "finite-dimensional representation", which Clay\'s text does not state; recorded as a note.');
  const octUndecided = says(RES, 'Undecided by both: whether a degenerate witness (a generalized free field; a trivial theory using the boundary clause\'s missing integrability premise, where Mathlib\'s integral returns 0) can actually exploit these.');
  /* November: what closed the gaps, and the readings it rests on */
  const novClosed = says(RES, 'closing the October gaps (multilinear correlations; integrability in the boundary clause; the slope pinned at the one-loop value, re-derived by both readers; a stress tensor with Ward identities; field spaces tied exactly to gauge-invariant polynomials)');
  const novReadings = [
    { lane: says(RES, '"Agree with asymptotic freedom and perturbative renormalization" is read as the leading free ultraviolet limit, one-loop running and the trace-anomaly logarithm; if agreement to all perturbative orders is required, November is weaker there.'),
      plain: '“Agree with asymptotic freedom and perturbative renormalization” is read as the leading free limit at short distances, one-loop running and the trace-anomaly logarithm. If agreement to all orders of perturbation theory is required, the November statement is weaker there.' },
    { lane: says(RES, 'Footnote 1\'s polynomials are read on shell at zero coupling (reader A); under an off-shell reading, weaker.'),
      plain: 'The first footnote’s polynomials are counted on shell at zero coupling (reader A’s reading). Counted off shell, the statement is weaker there.' },
    { lane: says(RES, 'Separability of the Hilbert space is not stated in either package; both readers derive it inside the theorems, so it is counted a match (if that derivation is rejected, it is weaker in both packages).'),
      plain: 'Neither package states that the Hilbert space is separable. Both readers derive it from what the theorems do state, so it counts as a match; if that derivation is rejected, both packages are weaker there.' },
  ];

  /* the clause list, counted */
  const pre = txt(PRE);
  const clauseTable = pre.slice(pre.indexOf('## The clause list'), pre.indexOf('## The axiom yardstick'));
  const clauses = [...clauseTable.matchAll(/^\| ([A-Z][A-Za-z0-9]*) \|/gm)].map((m) => m[1]).filter((id) => id !== 'id');
  need(clauses.length === 21 && new Set(clauses).size === 21, 'PREREG.md’s clause list is not 21 distinct clauses (' + clauses.length + ')');
  says(PRE, 'neither package claims a mass gap or a unique infinite-volume limit');
  const claimantWords = [says(PRE, '"A positive mass gap … outside its scope"'), says(PRE, '"Neither comparator proves that a mass gap exists or that the infinite-volume limit and its vacuum sector are unique"')];

  /* the rules the page is held to, and the disclosures */
  const wording = says(PRE, 'Public wording: "read against the published problem description", never "Clay ruling"');
  says(RES, 'Public wording: "read against the published problem description", never "Clay ruling".');
  const neverRefuted = says(PRE, 'It is **never** called a refutation of anything.');
  const noRefuted = says(PRE, 'REFUTED is not a word of this lane. A reading proves nothing false.');
  const jaffe = says(PRE, 'This document was prepared by Michael R. Douglas, Arthur Jaffe, Ron Nissim and Fred Rajasekaran');
  const jaffeAssess = says(PRE, 'OpenAI\'s construction does not certify the full Jaffe–Witten problem: no mass gap is claimed');
  const models = says(PRE, 'We used OpenAI\'s Astra to help translate the Lean … We used **Anthropic\'s Fable** to give feedback on this document.');
  const noAuthority = says(PRE, 'This lane is an independent reading of the published text. It has no authority over the problem\'s authors, and it is never presented as a Clay ruling.');
  says(RES, 'Disclosed in the sealed rules: Arthur Jaffe, co-author of the problem description, co-prepared the claimant group\'s assessment, which used Anthropic\'s Fable and OpenAI\'s Astra.');
  const notBuilt = says(RES, 'This is a reading of statements only: no build, no kernel check.');
  says(PRE, 'The readers run without web tools.');
  const yardstickOurs = says(PRE, 'This is cert-machine\'s transcription, written by the drafting agent without the books, and it is NOT a quotation of [45] or [35].');
  const outOfScope = says(RES, 'anything beyond the two packages read (QCD and chiral SU(5) out of scope)');
  const clay = { url: 'https://www.claymath.org/wp-content/uploads/2022/06/yangmills.pdf', sha256: says(PRE, '3558403ca14c11e382f73a09e548222708540bfdf478cf96aa11c52d43e23e09'), file: 'corpus/ym-fidelity/statements/clay-jaffe-witten-yangmills.pdf', pages: 14 };
  need(LS.sha(rd(clay.file)) === clay.sha256, 'the pinned problem description no longer hashes to its pin');
  says(PRE, '195,976 bytes, 14 pp.');
  const manifest = says(PRE, 'c05756a6416047320b9215cd49501f27acb28ab89240c1bce2c1945ad2ea63de');

  /* the seals; reader B's was sealed first */
  const seals = ['SEAL-0', 'F1-reader-B', 'F1-reader-A'].map((s) => Object.assign({ id: s }, LS.seal(L(s + '.sha256'), [], die)));
  const now = new Date().toISOString();
  for (const s of seals) need(s.at_utc <= now, s.file + ' is dated ahead of the clock');
  need(seals[1].at_utc < seals[2].at_utc, 'reader B’s seal is not earlier than reader A’s');
  says(L('F1-reader-B.sha256'), 'sealed by hash before reader A\'s file is opened');
  says(L('F1-reader-A.sha256'), 'reader B\'s file was sealed earlier and not opened by reader A');

  const sources = ['PREREG.md', 'F1-result.md', 'F1-reader-A.md', 'F1-reader-B.md', 'F1-template.md'].map((f) => ({ file: L(f), sha256_12: LS.sha(rd(L(f))).slice(0, 12) }));
  return {
    what: 'The record of /yang-mills-statements/, written by tools/ym-statements-records.js from corpus/ym-fidelity/ (F1-result.md the only source of a verdict word, each reader’s own verdict lines read and the lane’s rule applied again).',
    lane: LANE, read_on: seals[0].at_utc.slice(0, 10), clauses: clauses.length, clause_ids: clauses, readers: 2,
    packages, claimant_words: claimantWords,
    october: { found: octFound, yardstick_note: octNote, undecided: octUndecided }, november: { closed: novClosed, readings: novReadings },
    rules: { wording, never_refuted: neverRefuted, no_refuted: noRefuted, no_authority: noAuthority, not_built: notBuilt, yardstick_ours: yardstickOurs, out_of_scope: outOfScope },
    disclosures: { jaffe, jaffe_assessment: jaffeAssess, models },
    clay, manifest_sha256: manifest, seals, sources,
  };
}

const rec = build();
const body = JSON.stringify(rec, null, 1) + '\n';
if (process.argv.includes('--check')) {
  need(fs.existsSync(abs(OUT)), OUT + ' is missing: node tools/ym-statements-records.js');
  need(fs.readFileSync(abs(OUT), 'utf8') === body, OUT + ' does not re-derive from the lane’s files: node tools/ym-statements-records.js');
  console.log('ym-statements records: ' + OUT + ' re-derives (October existence ' + rec.packages[0].existence + ', November existence ' + rec.packages[1].existence + ', mass gap REFUSED (reading) in both; ' + rec.clauses + ' clauses; ' + rec.seals.length + ' seals hold)');
} else {
  fs.mkdirSync(path.dirname(abs(OUT)), { recursive: true });
  fs.writeFileSync(abs(OUT), body);
  console.log(OUT + ' written: October ' + rec.packages[0].existence + ', November ' + rec.packages[1].existence + ', ' + rec.clauses + ' clauses, ' + rec.seals.length + ' seals');
}
