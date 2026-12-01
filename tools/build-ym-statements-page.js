#!/usr/bin/env node
/* build-ym-statements-page.js — site/yang-mills-statements/index.html: OpenAI's two formal Yang–Mills existence
   statements, read clause by clause against the published problem description (Jaffe and Witten).

   A report page, friendly first: what was read and what was not (statements only: no build, no kernel), the verdicts
   package by package as a small ladder of chips, the October clauses both readers found, the readings the November
   verdict rests on, the mass gap missing as the claimants say, the disclosures, how the reading was done, and "Why you
   can trust this" one click down.

   EVERY VERDICT AND NUMBER ON THE PAGE IS READ from corpus/ym-statements-page/record.json, written by
   tools/ym-statements-records.js (which refuses when a source no longer says what the record states). This builder
   reads nothing else and refuses when the record is stale (it runs the records script's --check), and when the page's
   own words above the trust layer would say the lane's forbidden words: "Clay ruling" (the public wording is "read
   against the published problem description"), any form of "refute" (a reading proves nothing false), or that
   Yang–Mills existence or the mass gap is proved or solved.

   LISTED (2026-12-01, the operator's "list the page"): in the sitemap and the audits series lede. The sync keeps its folder
   (tools/build-site.js) and does not write it. A marketing page in design/marketing.js's sense: no hash or commit link
   above the trust layer.

   usage: node tools/ym-statements-records.js && node tools/build-ym-statements-page.js, then `make page`.        MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const MKT = require(path.join(ROOT, 'design', 'marketing.js'));
const OUTDIR = path.join(ROOT, 'site', 'yang-mills-statements');
const die = (m) => { console.error('YANG-MILLS STATEMENTS PAGE REFUSED: ' + m); process.exit(1); };
const need = (ok, m) => { if (!ok) die(m); };
const esc = C.esc, ea = C.escAttr;
const REC = 'corpus/ym-statements-page/record.json';
const chk = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'ym-statements-records.js'), '--check'], { cwd: ROOT, encoding: 'utf8' });
need(chk.status === 0, 'the record does not re-derive: ' + ((chk.stderr || '') + (chk.stdout || '')).trim());
const D = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
need(MKT.isMarketing('yang-mills-statements/index.html'), 'the page is not on design/marketing.js’s list: its figures would print hashes on the surface');
const N = (x) => Number(x).toLocaleString('en-US');
const WORDN = (n) => ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || N(n);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (iso) => { const d = new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const hexwrap = (h) => esc(h).replace(/([0-9a-f]{16})(?=[0-9a-f])/g, '$1<wbr>');
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const unmd = (s) => String(s).replace(/\*\*/g, '');

/* ---------------------------------------------------------------- the record agrees with itself */
const [OCT, NOV] = D.packages;
need(OCT.id === 'october' && NOV.id === 'november', 'the packages are not October then November');
need(D.packages.every((p) => p.mass_gap === 'REFUSED' && p.full_problem === 'REFUSED'), 'the mass gap or the full problem is not REFUSED (reading) in a package');
need(D.packages.every((p) => ['CERTIFIED', 'REFUSED'].includes(p.existence)), 'an existence verdict is not CERTIFIED or REFUSED');

/* ---------------------------------------------------------------- the ladder */
const OWN = D.clause_ids.filter((id) => /^X/.test(id)).length, QUOTED = D.clauses - OWN;
need(OWN === 2, 'the clause list does not have the two clauses of our own (X1, X2)');
const chip = (w) => C.tag(w, w === 'CERTIFIED' ? 'held' : 'open');
const CELL = {
  existence: (p) => p.existence === 'CERTIFIED' ? 'Every clause matched or stronger in both readings, on ' + WORDN(D.november.readings.length) + ' readings recorded below' : 'Clauses missing or weaker, found by both readers',
  mass_gap: () => 'Missing, as the claimants say',
  full_problem: (p) => 'Refused because of ' + p.full_problem_carried_by,
};
const LINES = [['existence', 'The existence half'], ['mass_gap', 'The mass gap'], ['full_problem', 'The full problem']];
const LADDER = '<div class="wide"><div class="ym-grid" role="list" aria-label="The verdicts, package by package">' + D.packages.map((p) => '<article class="ym-p" role="listitem"><div class="ym-h">' + esc(p.name) + '</div>'
  + '<ul class="ym-l">' + LINES.map(([k, lab]) => '<li class="ym-i' + (k === 'existence' ? ' ym-main' : '') + '"><span class="ym-k">' + esc(lab) + '</span><span class="ym-v">' + chip(p[k]) + '<span class="ym-r">reading</span>' + '</span><span class="ym-n">' + esc(CELL[k](p)) + '</span></li>').join('') + '</ul>'
  + '<a class="ym-more" href="#' + ea(p.id) + '">In words</a></article>').join('') + '</div></div>';

/* ---------------------------------------------------------------- the page */
const OCTN = D.october.found.reduce((a, g) => a + g.plain.length, 0);
need(OCTN === 5 && /stress tensor/i.test(JSON.stringify(D.october.found)), 'the opening names five October clauses and the stress tensor; the record no longer says so');
need(NOV.lines / OCT.lines > 2.5 && NOV.lines / OCT.lines < 3, 'the opening says "nearly three times larger"; the line counts no longer fit');
const TITLE = 'OpenAI’s Yang–Mills statements, read against the problem description';
const HEADER = C.header({ eyebrow: 'Carlos Toledo · a reading', title: TITLE,
  deck: 'In November 2026, OpenAI’s second Lean construction of pure Yang–Mills theory states the existence half of the Millennium Problem faithfully, on the readings we recorded. It closes gaps in its October version, which left open whether a degenerate theory could pass as a solution. The verdict: the October statement falls short on ' + WORDN(OCTN) + ' clauses of the published problem description, among them the missing stress tensor. The November statement, nearly ' + WORDN(Math.round(NOV.lines / OCT.lines)) + ' times larger, matches or exceeds all ' + D.clauses + ' clauses, read one by one by ' + WORDN(D.readers) + ' independent readers blind to each other, against Jaffe and Witten’s text. The full problem stays open: both versions leave out the mass gap, the other half of the challenge. This is a reading of statements only; whether Lean accepts the proofs is a separate check.' })
  + '<div class="col"><p class="scope">Read <a href="' + ea(D.clay.url) + '">the problem description</a> (Jaffe and Witten, ' + D.clay.pages + ' pages) and <a href="' + ea(GH + D.lane + 'PREREG.md') + '">the pre-registration</a>, sealed before any reading. Read on ' + esc(day(D.read_on)) + '. A reading of statements against the published problem description, with no authority over its authors. Nothing here is refereed.</p></div>';

const READ = C.section({ lab: 'gaps and limits', title: 'What was read, and what was not', id: 'gaps',
  bodyRaw: '<div class="note ne"><span class="lab">before any verdict</span>' + C.plainList([
    { b: 'Statements only.', text: 'Nobody here built the Lean, ran a kernel or checked that the proofs prove these statements. That needs a rented machine and rules of its own, and is not part of this page.' },
    { b: 'The mass gap is not claimed.', text: 'Both packages say so in their own words, so the full problem could not come out a match. This was written down before any reading.' },
    { b: 'Two packages, nothing else.', text: 'OpenAI’s massive QCD, its chiral SU(5) construction and the perturbative matching theorem were out of scope.' },
    { b: 'The yardstick for the axioms is ours.', text: 'The problem description asks for axioms “at least as strong as” two cited books. The readers had our written list of the Wightman axioms, not the books, and a finding that rests on that list says so.' },
    { b: 'Readings, not proofs.', text: 'Where a clause can be read two ways, the verdict says which reading it rests on. The November verdict rests on three.' },
    { b: 'One model family.', text: 'Both readers are Claude agents (Anthropic). The disclosures below say who else used which model.' },
  ]) + '</div>' });

const ANSWERS = C.section({ lab: 'the verdicts', title: 'The answer, package by package', id: 'answers', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('The problem asks for two things: that a quantum Yang–Mills theory exists, with the stated properties, and that it has a mass gap. Each half was read on its own. <b>Certified</b>: both readers find every clause matched or stronger. <b>Refused</b>: a clause is missing or weaker, by both readers’ findings; a refusal here is a reading, and a reading proves nothing false. The ' + WORDN(D.clauses) + ' clauses were fixed before any reading.') + '</div>'
    + LADDER
    + C.stats([{ k: 'clauses read', v: N(D.clauses), n: 'each by both readers' }, { k: 'readers', v: N(D.readers), n: 'blind to each other' }, { k: 'October', v: OCT.existence, n: 'the existence half' }, { k: 'November', v: NOV.existence, n: 'the existence half' }]) });

const OCTSEC = C.section({ lab: 'October', title: 'What both readers found missing or weaker', id: 'october',
  bodyRaw: C.pRaw('The October statement covers ' + WORDN(OCT.files) + ' files and ' + N(OCT.lines) + ' lines of Lean. Each reader, working alone, found these:')
    + '<ul class="ym-f">' + D.october.found.flatMap((f) => f.plain.map((t) => '<li><span class="ym-fk">' + esc(f.kind) + '</span> ' + esc(t) + '</li>')).join('') + '</ul>'
    + C.pRaw('Both also noted that the theory’s labels may carry any representation, not only a finite-dimensional one. That rests on our yardstick, not on the problem description’s own text, so it is recorded as a note and not as a finding. Neither reader could decide whether a degenerate witness, such as a free field in disguise, could actually exploit these gaps; the verdict does not depend on it.') });
const NOVSEC = C.section({ lab: 'November', title: 'Certified, on three recorded readings', id: 'november',
  bodyRaw: C.pRaw('The November statement covers ' + WORDN(NOV.files) + ' files and ' + N(NOV.lines) + ' lines of Lean. It closes the October gaps: the correlations are multilinear, the boundary clause asks for integrability, the running slope is pinned at its one-loop value (both readers re-derived it), there is a stress tensor with its Ward identities, and the fields are tied exactly to the gauge-invariant polynomials. Both readers find every clause matched or stronger. The verdict rests on these readings, each stated rather than proved:')
    + C.plainList(D.november.readings.map((r, i) => ({ b: (i + 1) + '.', text: r.plain }))) });
const GAPSEC = C.section({ lab: 'the mass gap', title: 'Missing from both, as the claimants say', id: 'mass-gap',
  bodyRaw: C.pRaw('The problem asks for a mass gap: no energy between the vacuum and some positive Δ. Neither formal statement has a clause about it, and neither package claims one. In OpenAI’s own words, the October README: “' + esc(D.claimant_words[0].replace(/^"|"$/g, '')) + '”; the November README: “' + esc(D.claimant_words[1].replace(/^"|"$/g, '')) + '”.')
    + C.pRaw('So the mass gap is recorded as refused, as a reading, in the claimants’ own words, and so is the full problem whenever the mass gap is. A reading proves nothing false.') });
const DISC = C.section({ lab: 'disclosures', title: 'Who else read, and with which models', id: 'disclosures',
  bodyRaw: C.plainList([
    { b: 'Arthur Jaffe', text: 'co-wrote the problem description with Edward Witten, and is one of the four people who prepared the claimant group’s first assessment of OpenAI’s construction. That assessment says: “' + unmd(D.disclosures.jaffe_assessment) + '”.' },
    { b: 'The models.', text: 'The same assessment says its authors used OpenAI’s Astra to help translate the Lean and Anthropic’s Fable to give feedback on the document. Our two readers are Claude agents, also from Anthropic.' },
    { b: 'Our own drafting agent', text: 'read the claimant group’s assessments while it wrote the rules. It was not a reader; its only inputs to the readers were the clause list and the axiom yardstick.' },
    { b: 'The wording.', text: 'This page reads the statements against the published problem description. It has no authority over the problem’s authors.' },
  ]) });
const HOW = C.section({ lab: 'the method', title: 'How the reading was done', id: 'how',
  bodyRaw: C.plainList([
    { b: 'A fixed clause list.', text: N(D.clauses) + ' clauses, fixed before any reading: ' + N(QUOTED) + ' quoted word for word from the problem description, and ' + WORDN(OWN) + ' of our own, the formal theorem’s added hypotheses and every component it chooses freely that the description pins down.' },
    { b: 'Two fresh readers.', text: 'Each a Claude agent, confined to one folder holding the problem description, the yardstick, the Lean statement files and Mathlib’s source, every file hashed into one manifest; no web, no claimant documents, no assessments, no coverage.' },
    { b: 'Blind, and sealed in turn.', text: 'Each filled its own copy of the table. Reader B’s copy was sealed by its hash before reader A’s was opened, then reader A’s.' },
    { b: 'One rule for each clause.', text: 'Match, stronger (harmless), weaker (a fidelity failure), an added hypothesis, or missing. A split between “weaker” and anything else would have gone to a third reader; none was needed: on every verdict above, the two readers agree.' },
  ]) });

/* ---------------------------------------------------------------- why you can trust this (one click down) */
const trust = [
  C.pRaw('<b>Every verdict on this page is read from a record.</b> <span class="m">tools/ym-statements-records.js</span> writes <span class="m">' + esc(REC) + '</span> from the lane’s files: the verdict words only from <span class="m">F1-result.md</span>; each reader’s own verdict lines read word for word and the lane’s rule applied to them again; every other fact read as a needle from the file that states it. This page is built from that record by <span class="m">tools/build-ym-statements-page.js</span>, which runs the record’s check first.'),
  C.pRaw('<b>The problem description</b>: <a href="' + ea(D.clay.url) + '">Jaffe and Witten, “Quantum Yang–Mills Theory”</a>, ' + D.clay.pages + ' pages, sha256 <span class="m">' + hexwrap(D.clay.sha256) + '</span>, kept at <span class="m">' + esc(D.clay.file) + '</span>.'),
  C.pRaw('<b>The packages</b>: ' + D.packages.map((p) => esc(p.name) + ', <span class="m">' + esc(p.repo) + '</span> at <span class="m">' + hexwrap(p.commit) + '</span> (' + WORDN(p.files) + ' statement files, ' + N(p.lines) + ' lines)').join('; ') + '. The readers’ input folder’s manifest: sha256 <span class="m">' + hexwrap(D.manifest_sha256) + '</span> (outside this repository).'),
  C.pRaw('<b>The seals.</b> The record refuses when a listed file no longer hashes to its sealed value, and when a timestamp proof does not stamp its own seal. A seal proves possession by a date, nothing else.'),
  C.table({ cols: [{ h: 'seal' }, { h: 'when' }, { h: 'what' }, { h: 'anchor' }], rows: D.seals.map((s) => [{ raw: '<span class="m">' + esc(s.id) + '</span>' }, s.at_utc.replace('T', ' ').replace(/:\d\dZ$/, ' UTC'), s.what.replace(/\b(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/g, (h) => h.slice(0, 8)), s.ots_state === 'bitcoin' ? 'Bitcoin block ' + s.bitcoin_block : 'pending at the calendars, not yet in a block']) }),
  C.pRaw('<b>The lane’s own words.</b> The October findings: “' + esc(D.october.found.map((f) => f.lane).join(' ')) + '” “' + esc(D.october.yardstick_note) + '” “' + esc(D.october.undecided) + '” November: “' + esc(D.november.closed) + '”; ' + D.november.readings.map((r) => '“' + esc(r.lane) + '”').join(' ')),
  C.pRaw('<b>The rules this page is held to</b>, as sealed: “' + esc(unmd(D.rules.wording)) + '”; “' + esc(unmd(D.rules.never_refuted)) + '”; “' + esc(D.rules.no_refuted) + '”; “' + esc(D.rules.no_authority) + '”; “' + esc(D.rules.yardstick_ours) + '”.'),
  C.pRaw('<b>The disclosures</b>, as the lane quotes the assessment: “' + esc(D.disclosures.jaffe) + '”; “' + esc(unmd(D.disclosures.models)) + '”.'),
  C.pRaw('<b>The sources</b>, in the cert-machine repository:'),
  C.table({ cols: [{ h: 'source' }, { h: 'sha256, 12 hex digits' }], rows: D.sources.map((s) => [{ raw: '<a href="' + ea(GH + s.file) + '"><span class="m">' + C.breakable(s.file) + '</span></a>' }, { raw: '<span class="m">' + esc(s.sha256_12) + '</span>' }]) }),
  C.pRaw('<b>What the build refuses.</b> The record is not written when the result table and the readers’ own verdict lines disagree, when a reader does not find the mass gap missing, when the clause list is not ' + N(D.clauses) + ' distinct clauses, when a needle quoted here is no longer in its file, when the problem description no longer hashes to its pin, or when a sealed file no longer hashes to its seal. The page is not built when the record does not re-derive, or when its own words above this layer use a forbidden word: the ruling phrase the sealed rules forbid, any form of “refute”, or a claim that existence or the mass gap is proved.'),
];
const TRUST = C.section({ lab: 'one click down', title: 'Why you can trust this', id: 'trust', wide: true,
  bodyRaw: '<div class="wide"><details class="more trust"><summary>The pins, the seals, the sources and the lane’s own words</summary><div class="col">' + trust.join('\n') + '</div></details></div>' });

const body = [HEADER, READ, ANSWERS, OCTSEC, NOVSEC, GAPSEC, DISC, HOW, TRUST].join('\n\n');
const STYLE = `
.ne .plain li{padding:var(--s-2) 0}
.ym-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s-4);margin-top:var(--s-4)}
@media (min-width:720px){.ym-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ym-p{background:var(--surface);border:1px solid var(--rule-strong);border-radius:var(--radius-m);padding:var(--s-4) var(--s-4) var(--s-3);min-width:0;display:flex;flex-direction:column}
.ym-h{font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-loose);text-transform:uppercase;color:var(--ink-3)}
.ym-l{list-style:none;margin:var(--s-3) 0 0;padding:0;display:grid;gap:var(--s-3)}
.ym-i{display:grid;gap:var(--s-1);border-top:1px solid var(--rule);padding:var(--s-3) 0 0 var(--s-3);min-width:0}
.ym-main{box-shadow:inset 3px 0 0 var(--ink)}
.ym-k{font-weight:600;color:var(--ink);line-height:var(--leading-snug)}
.ym-v{display:flex;align-items:center;gap:var(--s-2)}
.ym-r{font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-loose);text-transform:uppercase;color:var(--ink-3)}
.ym-n{font-size:var(--text-small);line-height:var(--leading-snug);color:var(--ink-2)}
.ym-more{margin-top:auto;padding-top:var(--s-3);font-size:var(--text-small)}
.ym-f{margin:var(--s-3) 0 var(--s-4);padding-left:var(--s-5);display:grid;gap:var(--s-2)}
.ym-f li{line-height:var(--leading-body);color:var(--ink-2)}
.ym-fk{font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-loose);text-transform:uppercase;color:var(--ink)}
.trust .col>p{color:var(--ink-2)}
`;
let html = TPL.render({
  title: TITLE, bodyRaw: body, path: '/yang-mills-statements/', cssRaw: STYLE, lang: 'en',
  footRaw: '<p>Built by tools/build-ym-statements-page.js from corpus/ym-statements-page/record.json. The reading by Carlos Toledo with Claude agents (Anthropic); the page built with Claude Opus 5.5. Unrefereed.</p>',
  desc: 'OpenAI’s two formal Yang–Mills existence statements, read clause by clause against the published problem description by two blind readers: the November statement certified on recorded readings, the October one refused, the mass gap missing from both as the claimants say. No build, no kernel.',
  og: fs.existsSync(path.join(ROOT, 'design', 'assets', 'og-yang-mills-statements.png')) ? { image: '/og-yang-mills-statements.png', alt: require(path.join(ROOT, 'tools', 'build-og-report.js')).alt('yang-mills-statements') } : undefined,
});

/* the words never claim more than the record, and keep the sealed wording rules */
const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<wbr>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const ours = visible.slice(0, visible.indexOf('Why you can trust this'));
need(!/Clay ruling/i.test(ours), 'the page’s words say "Clay ruling" (the public wording is "read against the published problem description")');
need(!/\brefut/i.test(ours), 'the page’s words use a form of "refute": a reading proves nothing false');
need(!/\b(Yang–Mills|existence|the mass gap|the problem|the Millennium problem)\b[^.]{0,40}\b(is|are|has been|was|now) (solved|proved|proven|settled|established)\b/i.test(ours), 'the page’s words call existence or the mass gap proved or solved');
need(!/\b(the )?first (to|independent|audit|outside|external|check|ever|one to)\b|\bfor the first time\b|\bnobody (else )?has\b/i.test(visible), 'the page claims priority');
need(!/\b(?:TODO|undefined|NaN)\b/.test(visible), 'a placeholder reached the page');
const surface = html.slice(0, html.indexOf('id="trust"'));
need(!/\b(?=[0-9a-f]*[a-f])[0-9a-f]{12,64}\b/.test(surface.replace(/<[^>]+>/g, ' ')), 'a hash is printed above the trust layer');
need(!/href="[^"]*(?:tree|commit|blob)\/[0-9a-f]{7,40}/.test(surface), 'a commit link above the trust layer');
fs.mkdirSync(OUTDIR, { recursive: true });
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
console.log('site/yang-mills-statements/index.html written: October existence ' + OCT.existence + ', November existence ' + NOV.existence + ', the mass gap REFUSED (reading) in both; ' + D.clauses + ' clauses');
