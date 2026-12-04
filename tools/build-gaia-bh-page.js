#!/usr/bin/env node
/* build-gaia-bh-page.js — site/gaia-black-holes/index.html: the Gaia DR4 black-hole audit as a page.

   ESA released Gaia DR4 on 2 December 2026 with a table of 126 dormant black holes and candidates
   (gaiadr4.bh_two_body_orbit; the paper is arXiv:2612.04279v1). The audit decides whether the table's printed numbers
   agree with each other, with the paper's own formulas, rules and counts, and with ESA's public figures. It does not
   decide whether any object is a black hole. An audit page leads with what does not agree.

   EVERY NUMBER AND VERDICT ON THE PAGE IS READ from certs/gaia-dr4-bh.json, written by instruments/gaia-bh/record.py.
   This builder reads nothing else, computes nothing, and refuses when the record does not re-derive (record.py
   --check) or when the page's own words would claim more than the record: that an object is or is not a black hole,
   that the paper is wrong, or any priority.

   LISTED on 4 Dec 2026 on the operator's word (the popup: "List it now"): in the sitemap and the audits series lede
   on /reports/. Unlisted until then. The sync keeps its folder (the keep list of the site build) and does not write
   it.

   usage: python3 -I instruments/gaia-bh/record.py && node tools/build-gaia-bh-page.js, then `make page`.        MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const OUTDIR = path.join(ROOT, 'site', 'gaia-black-holes');
const die = (m) => { console.error('GAIA BLACK-HOLES PAGE REFUSED: ' + m); process.exit(1); };
const need = (ok, m) => { if (!ok) die(m); };
const esc = C.esc;
const REC = 'certs/gaia-dr4-bh.json';
const chk = cp.spawnSync('python3', ['-I', path.join(ROOT, 'instruments', 'gaia-bh', 'record.py'), '--check'], { cwd: ROOT, encoding: 'utf8' });
need(chk.status === 0, 'the record does not re-derive: ' + ((chk.stderr || '') + (chk.stdout || '')).trim());
const D = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const K = D.checks;
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const word = (n) => WORDS[n] || String(n);
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (iso) => { const d = new Date(iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const hexwrap = (h) => esc(h).replace(/([0-9a-f]{16})(?=[0-9a-f])/g, '$1<wbr>');
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const nb = (s) => esc(s).replace(/-/g, '‑');                 /* an id never breaks at its hyphens */
const who = (r) => (r.name ? nb(r.name) : nb(r.id));
const LEVEL = { 1: 'solid', 2: 'uncertain', 3: 'refuted or unreliable' };
const chip = (w) => C.tag(w === 'CERTIFIED' ? 'AGREES' : w === 'REFUTED' ? 'DOES NOT AGREE' : 'CANNOT BE DECIDED', w === 'CERTIFIED' ? 'held' : 'open');
const iv = (lo, hi) => esc(lo) + ' to ' + esc(hi);

/* ---------------------------------------------------------------- what the page says, held against the record */
const L = D.rows.by_level, c1 = K.C1.counts, c2x = K.C2x, c3 = K.C3, r3 = K.C4.rules.R3, k2 = K.C5.K2, k3 = K.C5.K3;
need(D.rows.total === 126 && L.solid === 26, 'the record no longer has 126 rows with 26 solid');
need(c1.CERTIFIED === K.C1.rows_decided && c1.REFUTED === 0 && c1.REFUSED === 0, 'the page says every mass function agrees; the record does not');
need(K.C2s.counts.CERTIFIED === K.C2s.rows_decided, 'the page says every combined-orbit mass follows the spectroscopic route; the record does not');
need(K.C2.by_solution_type.Orbital.CERTIFIED === 18 && K.C2.by_solution_type.Orbital.REFUTED === 0, 'the page says every astrometric-only mass agrees; the record does not');
need(c3.S2.CERTIFIED === c3.rows_decided && c3.S5.REFUTED === 0 && c3.S5.REFUSED === c3.not_certified.length, 'the page’s sentence on the solid rows is not the record’s');
need(r3.verdict === 'REFUTED' && r3.rows.length === 1 && k2.verdict === 'REFUTED', 'the page says one row breaks the eccentricity rule and the counts; the record does not');
need(k3.hundred_equals === 'level2+level3' && k3.verdict_23 === 'CERTIFIED', 'the page’s reading of ESA’s figures is not the record’s');
need(K.C6a.counts.CERTIFIED === K.C6a.rows_decided, 'the page says every row copies the orbit tables; the record does not');
need(K.C4.rules.R1.verdict === 'CERTIFIED' && K.C4.rules.R2.verdict === 'CERTIFIED' && K.C4.rules.R4.verdict === 'CERTIFIED', 'a rule the page calls kept is not kept in the record');
const X = c2x.not_certified, XS = X.filter((r) => r.level === 1), XU = X.filter((r) => r.level === 2), XR = X.filter((r) => r.level === 3);
const BH13 = c3.not_certified[0], ECC = r3.rows[0];
const C2OUT = K.C2.not_certified;
const T1 = K.C7, T1M = T1.not_certified;
need(T1.rows_decided === 26 && T1.type.CERTIFIED === 26 && T1.names_match === 26, 'the page says Table 1’s 26 rows match the archive’s names and solution types; the record does not');
need(T1M.every((m) => m.verdict === 'REFUTED'), 'a Table 1 value is undecided in the record; the page has no words for that');
const BH4M = T1M.find((m) => m.name === 'Gaia-BH4' && m.quantity === 'm2' && m.part === 'central');
need(BH4M && !T1M.some((m) => m.name === 'Gaia-BH4' && m.quantity === 'm2' && m.part !== 'central'), 'the page says Gaia-BH4’s printed mass differs while its two errors agree; the record does not');
const QW = { parallax_corr: 'corrected parallax (mas)', period: 'period (days)', a0: 'size of the orbit (mas)', eccentricity: 'eccentricity', m1: 'mass of the star (M⊙)', m2: 'mass of the dark companion (M⊙)' };
const PW = { central: 'value', error: 'error', minus: 'lower error', plus: 'upper error' };
/* a Table 1 cell for reading: the paper's own digits, with its lower and upper errors set apart */
const cellText = (t) => esc(String(t).replace(/\s+/g, '').replace(/^([0-9.]+)\u2212([0-9.]+)\+([0-9.]+)$/, '$1 (\u2212$2, +$3)').replace(/\u00b1/, ' \u00b1 '));
const IMP = T1M.filter((m) => m.improved_orbit);
const archOf = (m) => Object.entries(m.archive).filter(([k]) => (m.part === 'central' ? !/_error$|_lower$|_upper$/.test(k) : m.part === 'error' ? /_error$/.test(k) : m.part === 'minus' ? !/_upper$|_error$/.test(k) : !/_lower$|_error$/.test(k)))
  .map(([k, v]) => C.m(k) + ' ' + esc(v)).join(', ');
need(ECC.refute_reason === null && ECC.level === 2, 'the page says the row that breaks the eccentricity rule is uncertain with no reason printed; the record does not');

/* ---------------------------------------------------------------- the page */
const TITLE = 'Do Gaia’s 126 black-hole rows agree with themselves?';
const B = [];
B.push(C.header({
  eyebrow: 'cert-machine · audit · Gaia Data Release 4',
  title: TITLE,
  deck: 'On 2 December 2026 the European Space Agency’s Gaia mission published its fourth data release, with a table of ' + D.rows.total + ' dormant black holes and candidates. '
    + 'We checked the numbers printed in that table against the formulas, rules and counts of the paper that presents it, and against ESA’s public figures. Most agree. This page says what does not.'
}));
B.push('<div class="col">' + C.scope('An audit of printed numbers, read from its record as written on ' + day(D.generated_utc) + '. It does not decide whether any object is a black hole, it fits no orbit, and it reads no measurement below the published tables. '
  + 'Unrefereed; the authors have not seen it. Data: ESA/Gaia/DPAC.') + '</div>');
B.push(C.stats([
  { k: 'rows in the table', v: String(D.rows.total), n: L.solid + ' solid, ' + L.uncertain + ' uncertain, ' + L.refuted_or_unreliable + ' refuted or unreliable, by the authors’ own levels' },
  { k: 'mass functions that follow the paper’s formula', v: c1.CERTIFIED + ' of ' + K.C1.rows_decided, n: 'computed exactly from each row’s printed orbit' },
  { k: 'rows whose two mass functions do not overlap', v: X.length + ' of ' + c2x.rows_decided, n: 'among the rows fitted with both positions and velocities' },
  { k: 'rows that break a rule of the paper', v: String(r3.rows.length), n: 'it also explains why the paper’s counts differ from the table’s' }]));

B.push('<div class="col">' + C.note({ lab: 'what does not agree, first', bodyRaw: C.plainList([
  { b: Cap(word(X.length)) + ' rows print two mass functions that do not overlap.', raw: 'In ' + word(X.length) + ' of the ' + c2x.rows_decided + ' rows fitted with both positions and velocities, the table prints two mass functions that stand for the same quantity when the companion is dark, and their printed ranges do not overlap: '
      + word(XS.length) + ' solid black holes (' + XS.map(who).join(', ') + '), ' + word(XU.length) + ' uncertain candidates and ' + word(XR.length) + ' row the authors already call refuted. The ranges are 16th to 84th percentiles, so this is a tension between two estimates, each inside its own error, not a contradiction.' },
  { b: 'One solid black hole’s “higher than 5 M⊙” cannot be decided.', raw: 'For ' + who(BH13) + ' the printed range runs from ' + esc(BH13.printed.m2_lower) + ' to ' + esc(BH13.printed.m2_upper) + '. The sentence holds for the other ' + c3.S5.CERTIFIED + ' at their printed bounds.' },
  { b: 'One row breaks a rule the paper states.', raw: 'The paper says two rows with an eccentricity above 0.98 “were classified as unreliable”. ' + who(ECC) + ' prints ' + esc(ECC.printed.eccentricity.slice(0, 6)) + ' and is listed as uncertain. That row is why the paper’s numbers add up to ' + k2.paper.join(', ') + ' and the table holds ' + k2.archive.join(', ') + '.' },
  { b: Cap(word(T1M.length)) + ' values of the paper’s Table 1 differ from the archive.', raw: 'Of the ' + T1.values_decided + ' values the paper’s table of the solid black holes prints, ' + word(T1M.length) + ' differ from the archive at the digits printed, in ' + word(T1.rows_with_a_miss.length) + ' rows. The largest: the table gives the dark mass of ' + nb(BH4M.name) + ' as ' + cellText(BH4M.table) + ' and the archive has ' + esc(BH4M.archive.m2) + '; the two errors agree with the archive, the value does not.' },
  { b: 'ESA’s ' + k3.candidates.esa + ' candidates include the refuted rows.', raw: 'ESA’s page counts ' + k3.candidates.esa + ' black hole candidates from binary systems. The table has ' + k3.candidates.archive_uncertain + ' rows the authors call uncertain and ' + k3.candidates.archive_refuted_or_unreliable + ' they call refuted or unreliable; the ' + k3.candidates.esa + ' is their sum.' }]) }) + '</div>');

B.push(C.section({ lab: 'what agrees', title: 'Most of the table agrees with its paper', id: 'agrees',
  bodyRaw: C.plainList([
    { b: 'The mass function.', raw: 'All ' + c1.CERTIFIED + ' rows that have one follow the paper’s formula, computed exactly from the row’s printed orbit.' },
    { b: 'The solid black holes against their stars.', raw: 'All ' + c3.S2.CERTIFIED + ' are “more than twice the mass of the luminous star” across their printed bounds.' },
    { b: 'The mass of the dark companion.', raw: 'In every solid row it follows from the row’s own numbers: from the positions alone in the ' + K.C2.by_solution_type.Orbital.CERTIFIED + ' rows fitted with positions, and from the velocities in the ' + K.C2s.counts.CERTIFIED + ' fitted with both.' },
    { b: 'ESA’s ' + k3.new_black_holes.esa + ' new black holes.', raw: 'The ' + L.solid + ' solid rows less the three known before.' },
    { b: 'The copy.', raw: 'Every row copies its orbit from the release’s orbit tables on the columns both print (' + K.C6a.counts.CERTIFIED + ' of ' + K.C6a.rows_decided + ').' }]) }));

B.push(C.section({ lab: '§1 · two routes to one mass', title: 'Seven rows where the table’s two mass functions do not overlap', id: 'two-routes', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('For ' + c2x.rows_decided + ' rows the orbit was fitted to positions on the sky and to velocities along the line of sight together. The table then prints two mass functions: one from the size of the orbit on the sky, one from the velocities with the tilt of the orbit taken out. '
      + 'The documentation gives the same expression for both when the companion emits no light. In ' + c2x.counts.CERTIFIED + ' rows the two printed ranges share a point. In these ' + word(X.length) + ' they do not.') + '</div>'
    + C.table({ cols: [{ h: 'row' }, { h: 'the authors’ level' }, { h: 'from positions (M⊙)' }, { h: 'from velocities (M⊙)' }, { h: 'higher' }],
      rows: X.map((r) => [{ raw: '<b>' + who(r) + '</b>' }, LEVEL[r.level] + (r.refute_reason ? ': ' + r.refute_reason : ''),
        { raw: iv(r.printed.mass_function_astro_lower, r.printed.mass_function_astro_upper) }, { raw: iv(r.printed.mass_function_spectro_lower, r.printed.mass_function_spectro_upper) },
        r.higher === 'astro' ? 'positions' : 'velocities']) })
    + '<div class="col">'
    + C.pRaw('<b>How to read it.</b> Each range is the 16th to 84th percentile the table prints. Two such ranges can miss each other by chance, so for the solid black holes the gaps are a tension worth a look, nothing more. For some of the uncertain candidates the ranges are far apart, as the numbers in the table above show; nothing there is computed by us.')
    + C.pRaw('<b>Which mass the table prints.</b> In all ' + K.C2s.counts.CERTIFIED + ' solid rows of this kind the printed mass of the dark companion lies in the range the velocities give. In ' + word(C2OUT.length) + ' of them it lies outside the range the positions give ('
      + C2OUT.map((r) => who(r) + ' ' + r.side).join(', ') + '). The paper says the masses were recomputed with one relation and does not say which mass function went into it for these rows.')
    + '</div>' }));

B.push(C.section({ lab: '§2 · the paper’s sentences', title: 'The solid black holes, the eccentricity rule and the counts', id: 'sentences',
  bodyRaw: C.plainList([
    { b: '“Masses higher than 5 M⊙.”', raw: 'Decided over each row’s printed range: it holds for ' + c3.S5.CERTIFIED + ' of the ' + c3.rows_decided + ' solid rows. For ' + who(BH13) + ' the central value is ' + esc(BH13.printed.m2) + ' and the range starts at ' + esc(BH13.printed.m2_lower) + ', below 5: ' + chip('REFUSED') + '.' },
    { b: '“More than twice the mass of the luminous star.”', raw: 'It holds for all ' + c3.S2.CERTIFIED + ', taking the dark mass at the low end of its range and the star at the high end of its own.' },
    { b: 'The eccentricity rule.', raw: 'The paper, on the rows fitted with positions and velocities: “The eccentricity of two sources was higher than 0.98, and they were classified as unreliable.” The table has ' + who(ECC) + ' at ' + esc(ECC.printed.eccentricity.slice(0, 6)) + ' ± ' + esc(ECC.printed.eccentricity_error.slice(0, 6)) + ', listed as uncertain with no reason printed: ' + chip('REFUTED') + '.' },
    { b: 'The counts.', raw: 'Adding the paper’s own numbers method by method gives ' + k2.paper[0] + ' solid, ' + k2.paper[1] + ' uncertain and ' + k2.paper[2] + ' refuted or unreliable. The table has ' + k2.archive[0] + ', ' + k2.archive[1] + ' and ' + k2.archive[2] + '. Both add up to ' + D.rows.total + '; one row sits on the other side of the line.' },
    { b: 'Three rules that are kept.', raw: 'Every row with a mass function from positions prints one above 2 M⊙, as the paper’s selection says. No solid or uncertain row has the scan-angle signal the paper uses to flag an unreliable orbit. Every refuted or unreliable row prints a reason, and no other row does.' }]) }));

B.push(C.section({ lab: '§3 · the paper’s Table 1', title: Cap(word(T1M.length)) + ' printed values that the archive does not give', id: 'table1', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('The paper’s Table 1 lists the ' + T1.rows_decided + ' solid black holes with six quantities each. Every printed value and error was compared with the archive at the digits the table prints: within half a unit of the last digit for a value or a symmetric error, within one unit for a lower or upper error. '
      + (T1.values_decided - T1M.length) + ' of ' + T1.values_decided + ' agree. The names match on all ' + T1.names_match + ' rows, and the Type column agrees with the release’s orbit tables on all ' + T1.type.CERTIFIED + '.') + '</div>'
    + C.table({ cols: [{ h: 'row' }, { h: 'quantity' }, { h: 'what differs' }, { h: 'the table prints' }, { h: 'the archive holds' }],
      rows: T1M.map((m) => [{ raw: '<b>' + nb(m.name) + '</b>' }, QW[m.quantity], PW[m.part], { raw: cellText(m.table) }, { raw: archOf(m) }]) })
    + '<div class="col">'
    + C.pRaw('<b>How to read it.</b> ' + nb(BH4M.name) + '’s mass is the one value that differs in its leading digits. The table’s two errors agree with the distances from the archive’s value to the archive’s bounds, within a unit of the last digit, so the errors fit the archive’s value and the printed value does not. '
      + Cap(word(IMP.length)) + ' of the ' + word(T1M.length) + ' differences are in rows the archive flags as improved orbits (' + [...new Set(IMP.map((m) => nb(m.name)))].join(', ') + '), where the table and the archive may hold two versions of one fit. Some of the others are a last digit that the archive’s value would round the other way.')
    + C.pRaw('<b>The parallax error.</b> The paper adds a term for the uncertainty of its parallax correction and does not say whether Table 1’s parallax error includes it. Read as the archive’s error alone, ' + T1.parallax_error.agrees_as_printed + ' of ' + T1.rows_decided + ' rows agree; with the term added, ' + T1.parallax_error.agrees_with_the_bias_term_added + ' do. The verdicts above use the archive’s error alone.')
    + '</div>' }));

B.push(C.section({ lab: '§4 · the public figures', title: 'What ESA’s numbers are made of', id: 'esa',
  bodyRaw: C.pRaw('ESA’s page on the release says: “Gaia finds in total 23 new black holes and publishes another 111 black hole candidates.” Its table splits the 111 into ' + k3.candidates.esa + ' from binary systems and 11 from microlensing.')
    + C.plainList([
      { b: k3.new_black_holes.esa + ' new black holes.', raw: 'The table’s ' + L.solid + ' solid rows less Gaia BH1, BH2 and BH3, known before: ' + chip('CERTIFIED') + '.' },
      { b: k3.candidates.esa + ' candidates from binary systems.', raw: 'The table’s other ' + (L.uncertain + L.refuted_or_unreliable) + ' rows: ' + L.uncertain + ' the authors call uncertain and ' + L.refuted_or_unreliable + ' they call refuted or unreliable, each with its reason in the table. The public figure counts both kinds.' },
      { b: 'The 11 from microlensing.', raw: 'They are in another table and another paper, and are not checked here.' }]) }));

B.push(C.section({ lab: '§5 · method', title: 'How it was decided', id: 'method',
  bodyRaw: C.plainList([
    { b: 'Rules before results.', raw: 'The checks, the exact readings (every printed number as the decimal it prints, a year of ' + esc(D.readings.year_days) + ' days, the parallax corrected as the paper says) and the controls were committed before any decider existed. Two amendments followed: one after the first results, saying what it had seen, which added checks and changed no recorded verdict; one before the Table 1 check, fixing its tolerances.' },
    { b: 'Two deciders, no shared code.', raw: 'One in Python, one in JavaScript written from the rules alone, both in exact rational arithmetic. A verdict is recorded only where they agree, and they agree on every value.' },
    { b: 'Controls that can fire.', raw: 'Gaia BH1’s mass function worked by hand must fall in its printed range. Five planted errors (every orbit shrunk by a tenth, every mass raised by a fifth, one eccentricity set to 0.99, one period changed in its last digit, one Table 1 value changed in its last digit) must be caught, and are; where a row’s printed range is wider than a planted change, the plant passes, and the record counts those rows.' },
    { b: 'Three words.', raw: 'AGREES: the printed numbers satisfy the check. DOES NOT AGREE: two printed numbers, or a printed number and a published sentence, differ as printed. CANNOT BE DECIDED: the printed bounds straddle the threshold. None of the three says anything about the sky.' }]) }));

B.push(C.section({ lab: '§6 · limits', title: 'What this page does not say', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'Nothing about what the objects are.', raw: 'The authors write that “some orbital solutions might be spurious” and “encourage an independent reanalysis of the orbital solutions”. That reanalysis needs the per-epoch measurements and is not this audit.' },
    { b: 'A disagreement is not an error.', raw: 'Where two printed numbers differ, the authors may have meant either, or the release may document a choice we did not find. Each item above gives the numbers so that they can say.' },
    { b: 'The data are ESA’s.', raw: 'Gaia data are distributed under the CC BY-NC 3.0 IGO licence. This work has made use of data from the European Space Agency (ESA) mission Gaia, processed by the Gaia Data Processing and Analysis Consortium (DPAC).' }]) }));

const T = D.inputs.tables;
B.push('<section class="col trust" id="trust">\n  <div class="sec-head"><div class="lab">one click down</div><h2>Why you can trust this</h2></div>\n'
  + C.pRaw('Every number on this page is read from <a href="' + GH + REC + '">' + esc(REC) + '</a>. The rules are <a href="' + GH + D.rules.file + '">' + esc(D.rules.file) + '</a> (sha256 ' + hexwrap(D.rules.sha256) + '), with amendments ' + esc(D.rules.amendments.join(' and ')) + ' at its end.')
  + C.plainList([
    { b: 'The table as fetched.', raw: 'gaiadr4.bh_two_body_orbit, ' + T.bh_two_body_orbit.rows + ' rows, read from ESA’s Gaia Archive on ' + day(T.bh_two_body_orbit.fetched_utc) + '; sha256 ' + hexwrap(T.bh_two_body_orbit.sha256) + '. The orbit, mass and scan-signal tables it is checked against are pinned the same way in the record.' },
    { b: 'The texts.', raw: D.inputs.texts.filter((t) => t.id !== 'licence').map((t) => '<a href="' + esc(t.url) + '">' + esc(t.id === 'paper' ? 'the paper, arXiv:2612.04279v1' : t.id === 'datamodel' ? 'the table’s documentation' : 'ESA’s page') + '</a> (sha256 ' + hexwrap(t.sha256) + ')').join('; ') + '.' },
    { b: 'The deciders.', raw: '<a href="' + GH + D.deciders.python.file + '">' + esc(D.deciders.python.file) + '</a> and <a href="' + GH + D.deciders.javascript.file + '">' + esc(D.deciders.javascript.file) + '</a>; their outputs are equal. Re-run: ' + C.m('python3 -I instruments/gaia-bh/battery.py') + '.' }])
  + '\n</section>');

const STYLE = '.trust .col>p,.trust p{color:var(--ink-2)}';
let html = TPL.render({
  title: 'Gaia’s black-hole table, checked row by row · cert-machine', bodyRaw: B.join('\n\n'), path: '/gaia-black-holes/', cssRaw: STYLE, lang: 'en',
  footRaw: '<p>Built by tools/build-gaia-bh-page.js from certs/gaia-dr4-bh.json. The audit by Carlos Toledo with Claude agents (Anthropic). Unrefereed.</p>',
  desc: 'ESA’s Gaia DR4 table of 126 dormant black holes and candidates, checked row by row against its own paper: the mass functions agree, seven rows print two mass functions that do not overlap, one row breaks a stated rule, thirteen values of the paper’s Table 1 differ from the archive, and the 100 public candidates include the 71 rows the authors mark refuted or unreliable.'
});

/* the words never claim more than the record */
const visible = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<wbr>/g, '').replace(/<[^>]+>/g, ' ').replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
need(!/\b(is|are) not (a |really )?black holes?\b/i.test(visible), 'the page says an object is not a black hole');
need(!/\bthe (paper|authors|table|release) (is|are) (wrong|mistaken|in error)\b/i.test(visible), 'the page calls the paper wrong');
need(!/\b(the )?first (to|independent|audit|outside|external|check|ever|one to)\b|\bfor the first time\b|\bnobody (else )?has\b/i.test(visible), 'the page claims priority');
need(!/\b(?:TODO|undefined|NaN|null)\b/.test(visible), 'a placeholder reached the page');
const surface = html.slice(0, html.indexOf('id="trust"'));
need(!/\b(?=[0-9a-f]*[a-f])[0-9a-f]{12,64}\b/.test(surface.replace(/<[^>]+>/g, ' ')), 'a hash is printed above the trust layer');

fs.mkdirSync(OUTDIR, { recursive: true });
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
console.log('site/gaia-black-holes/index.html written: ' + D.rows.total + ' rows; ' + X.length + ' of ' + c2x.rows_decided + ' combined rows with disjoint mass functions; record of ' + D.generated_utc);
