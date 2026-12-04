'use strict';
/* tools/lib/pu-hypotheses.js — "hypotheses: before and after seeing the data", derived ONCE for PU Verificado.
   tools/lib/ · cert-machine · 2026-12-04

   WHY. Two pages print this table: reports/pu-verificado.html (tools/build-report-pu.js, English) and
   reports/tesouro-conferido.html (tools/build-report-tesouro-conferido.js, Portuguese). A rule used by two consumers
   lives in one module: the rows, the counts and both languages are here, so the two pages cannot disagree.

   WHAT IT READS. corpus/pu/preregistration.json says which conventions were registered before the run (rules.settlement,
   rules.printed) and which came in a dated amendment after rows had been decided; certs/pu-ledger.json's census says,
   for every REPRODUCED price, under which conventions it reproduces. A census key is the list of alternatives that
   reproduce one price, joined by "+"; an alternative is <settlement>[/pre][/r]/<reading>:
     D0, D1          the settlement hypotheses registered before the run (same day, next business day)
     D1x             amendment 1: 24 and 31 December are not settlement days
     /pre            amendment 2: the calendar in force on the quotation day (no 20 November holiday)
     D0b3, D1b3      amendment 3: settlement on the next day B3 traded (/r: through a rule-only day)
     T, R            the two registered readings of the centavos (truncated, rounded)

   WHAT A COUNT MEANS. A price reproduced by an alternative that uses no amendment is explained by what was registered
   before the run. For the others, a convention "explains" a price when one of its alternatives uses that convention,
   and the price "does not reproduce without it" when every alternative does. One price can be explained by two
   conventions, so the rows do not add up; the union is given, and the identity registered + union = REPRODUCED is
   checked here.

   AMENDMENT 7 IS NOT A CONVENTION. It repaired an input (the pinned Selic series ended before the last quotations, and
   prices past it were decided from a frozen index) and closed the path. Its row says so, and its count is the number
   of prices re-decided, read from the amendment's own recorded result.

   WHAT IT REFUSES. A census code it cannot parse, a hypothesis the ledger tested that is not in the list above, an
   amendment the table has no row for, or an amendment whose text no longer says what its row says: the table would be
   guessing, so it throws instead.                                                                              MIT */

const SETTLE = { D0: [], D1: [], D1x: ['x'], D0b3: ['b3'], D1b3: ['b3'] };

/* the conventions one alternative uses, as a set of 'x' | 'pre' | 'b3' */
function features(code) {
  const p = String(code).split('/');
  const reading = p.pop();
  if (reading !== 'T' && reading !== 'R') throw new Error('pu-hypotheses: a census code with no reading: ' + code);
  const s = new Set(SETTLE[p[0]] || (() => { throw new Error('pu-hypotheses: an unknown settlement in a census code: ' + code); })());
  for (const q of p.slice(1)) {
    if (q === 'pre') s.add('pre');
    else if (q !== 'r') throw new Error('pu-hypotheses: an unknown suffix in a census code: ' + code);
  }
  return s;
}

const NOT_CODES = new Set(['OFF', 'CONSISTENT', 'REFUSED', 'NEEDS DATA']);

function derive(L, PRE) {
  /* the ledger tested exactly the hypotheses this table has rows for */
  const tested = [].concat(L.hypotheses.tested.C, L.hypotheses.tested.V);
  for (const h of tested) if (!(h in SETTLE)) throw new Error('pu-hypotheses: the ledger tested ' + h + ', which this table has no row for');
  /* the pre-registration still says what each row says */
  const A = PRE.amendments;
  const says = (i, field, re, what) => { if (!A[i] || !re.test(String(A[i][field]))) throw new Error('pu-hypotheses: amendment ' + (i + 1) + ' no longer says ' + what); };
  if (A.length !== 7) throw new Error('pu-hypotheses: ' + A.length + ' amendments in the pre-registration, and the table has rows for 7');
  if (!/D\+1/.test(PRE.rules.settlement) || !/D\+0/.test(PRE.rules.settlement)) throw new Error('pu-hypotheses: the registered settlement hypotheses changed');
  if (!/TRUNC-2/.test(PRE.rules.printed) || !/ROUND-2/.test(PRE.rules.printed)) throw new Error('pu-hypotheses: the registered readings changed');
  says(0, 'change', /D\+1x/, 'D+1x');                       says(0, 'after', /the first 4,000 rows/, 'that it followed the first rows');
  says(1, 'change', /CALENDAR-AS-OF-QUOTE/, 'the calendar as of the quotation'); says(1, 'after', /the full run/, 'that it followed the full run');
  says(2, 'change', /D1b3/, 'the B3 settlement');            says(2, 'after', /the phase-A ledger/, 'that it followed the phase-A ledger');
  says(3, 'change', /projection factor/, 'the LFT projection'); says(3, 'after', /before any LFT row of the CSV was decided/, 'that it came before any LFT row was decided');
  says(4, 'change', /CONSISTENT/, 'the verdict CONSISTENT'); says(4, 'after', /the first run with the LFT rows/, 'that it followed the first LFT run');
  says(5, 'change', /every settlement hypothesis/, 'CONSISTENT under every settlement'); says(5, 'after', /the full run/, 'that it followed the full run');
  says(6, 'change', /the Selic index has no value for a day after the last pinned day/, 'the guard on the Selic index'); says(6, 'after', /had been public/, 'that it followed the published ledger');
  /* amendment 7's result, recorded after the re-run: how many prices left OFF and where they went, and the OFF count before */
  const r7 = /The (\d+) rows left OFF: (\d+) CONSISTENT, (\d+) REPRODUCED/.exec(String(A[6].result || '')), o7 = /([\d,]+) OFF \(from ([\d,]+)\)/.exec(String(A[6].result || ''));
  if (!r7 || !o7) throw new Error('pu-hypotheses: amendment 7 carries no recorded result to read');
  const num = (t) => Number(String(t).replace(/,/g, ''));
  const repair = { redecided: num(r7[1]), toConsistent: num(r7[2]), toReproduced: num(r7[3]), offAfter: num(o7[1]), offBefore: num(o7[2]) };
  if (repair.toConsistent + repair.toReproduced !== repair.redecided || repair.offBefore - repair.redecided !== repair.offAfter) throw new Error('pu-hypotheses: amendment 7\'s recorded result does not add up');

  let reproduced = 0, registered = 0, added = 0;
  const explains = { x: 0, pre: 0, b3: 0 }, needs = { x: 0, pre: 0, b3: 0 };
  let two = 0;                                             /* prices that reproduce only with two amendments at once */
  for (const m of Object.values(L.census)) for (const [key, n] of Object.entries(m)) {
    if (NOT_CODES.has(key)) continue;
    reproduced += n;
    const alts = key.split('+').map(features);
    if (alts.some((s) => s.size === 0)) { registered += n; continue; }
    added += n;
    for (const c of ['x', 'pre', 'b3']) { if (alts.some((s) => s.has(c))) explains[c] += n; if (alts.every((s) => s.has(c))) needs[c] += n; }
    if (alts.every((s) => s.size >= 2)) two += n;
  }
  const V = L.counts.byVerdict;
  if (reproduced !== (V.REPRODUCED || 0)) throw new Error('pu-hypotheses: the census holds ' + reproduced + ' reproduced prices, the ledger counts ' + V.REPRODUCED);
  if (registered + added !== reproduced) throw new Error('pu-hypotheses: registered + added is not REPRODUCED');
  /* CONSISTENT: under the side's primary settlement (amendment 5), or only under another (amendment 6) */
  let conPrimary = 0, conOther = 0;
  for (const [k, m] of Object.entries((L.consistent && L.consistent.bySideYearUnder) || {})) {
    const prim = L.hypotheses.settlement[k.split('|')[1]];
    for (const [h, n] of Object.entries(m)) { if (h === prim) conPrimary += n; else conOther += n; }
  }
  const consistent = V.CONSISTENT || 0;
  if (conPrimary + conOther !== consistent) throw new Error('pu-hypotheses: the CONSISTENT census does not sum to the CONSISTENT count');
  if (repair.offAfter !== (V.OFF || 0)) throw new Error('pu-hypotheses: amendment 7 records ' + repair.offAfter + ' OFF and the ledger counts ' + V.OFF);

  return {
    reproduced, registered, added, two, consistent, conPrimary, conOther, repair,
    rows: [
      { id: 'registered', when: 'before', amendments: [], date: '2026-10-16', explains: registered, needs: null },
      { id: 'd1x', when: 'after', amendments: [1], date: A[0].date, explains: explains.x, needs: needs.x },
      { id: 'asof', when: 'after', amendments: [2], date: A[1].date, explains: explains.pre, needs: needs.pre },
      { id: 'b3', when: 'after', amendments: [3], date: A[2].date, explains: explains.b3, needs: needs.b3 },
      /* amendment 4 is a reading of the methodology's own worked example, fixed before any LFT row was decided; it applies to
         every Tesouro Selic price and the ledger does not count what it alone explains: said, not guessed */
      { id: 'lft-projection', when: 'before-its-data', amendments: [4], date: A[3].date, explains: null, needs: null },
      { id: 'consistent', when: 'after', amendments: [5, 6], date: A[4].date, explains: consistent, needs: null },
      { id: 'selic-series', when: 'after', amendments: [7], date: A[6].date, explains: repair.redecided, needs: null }
    ]
  };
}

const TEXT = {
  en: {
    cols: ['convention', 'registered before the run, or added after', 'prices it explains', 'of which do not reproduce without it'],
    label: {
      registered: 'Settlement on the quotation day or on the next business day; centavos truncated or rounded',
      d1x: '24 and 31 December are not settlement days',
      asof: 'The calendar in force on the quotation day (no 20 November holiday)',
      b3: 'Settlement on the next day B3 traded',
      'lft-projection': 'How the Tesouro Selic price is projected to the settlement day',
      consistent: 'The interval of prices the printed two-decimal rate allows (the verdict CONSISTENT)',
      'selic-series': 'The Selic series complete to the last quotation day, and no price decided past it (an input of the instrument repaired, not a convention)'
    },
    when: {
      registered: 'registered before the run',
      d1x: 'added after: amendment 1, once the first rows had been decided',
      asof: 'added after: amendment 2, once the first full run had been seen',
      b3: 'added after: amendment 3, once the first ledger had been seen',
      'lft-projection': 'amendment 4: fixed on the methodology’s own worked example, before any Tesouro Selic price was decided',
      consistent: 'added after: amendments 5 and 6, once the first Tesouro Selic runs had been seen',
      'selic-series': 'added after: amendment 7, found on 4 December 2026, five weeks after the ledger was public'
    },
    notCounted: 'not counted apart: it applies to every Tesouro Selic price',
    none: '—',
    note: (d, f) => 'Read from corpus/pu/preregistration.json and the census of certs/pu-ledger.json. Of the ' + f(d.reproduced) + ' REPRODUCED prices, ' + f(d.registered)
      + ' reproduce under what was registered before the run and ' + f(d.added) + ' only under a convention added after rows had been seen. One price can be explained by more than one convention, so the rows do not add up ('
      + f(d.two) + ' prices need two of them at once). The ' + f(d.consistent) + ' CONSISTENT prices are a verdict of their own, never counted as reproduced: ' + f(d.conPrimary)
      + ' hold under the side’s primary settlement and ' + f(d.conOther) + ' only under another one (amendment 6). An added convention is a reading of the history, not a held-out test. Amendment 7 is of another kind: the pinned Selic series ended before the last quotations, and '
      + f(d.repair.redecided) + ' Tesouro Selic prices quoted after it had been decided from an index that stood still and counted OFF (' + f(d.repair.offBefore) + ' OFF in the ledger of 28 October 2026). Re-decided on the completed series, '
      + f(d.repair.toConsistent) + ' are CONSISTENT and ' + f(d.repair.toReproduced) + ' REPRODUCED, which leaves ' + f(d.repair.offAfter) + ' OFF; a price quoted after the last pinned Selic day is now NEEDS DATA, never decided.'
  },
  pt: {
    cols: ['Convenção', 'Registrada antes ou acrescentada depois', 'Preços que explica', 'Dos quais não batem sem ela'],
    label: {
      registered: 'Dia da liquidação (no dia ou no dia útil seguinte) e centavos (cortados ou arredondados)',
      d1x: 'Vésperas de Natal e de Ano-Novo não liquidam',
      asof: 'Calendário da época, sem o feriado da Consciência Negra',
      b3: 'Liquidação no próximo dia com pregão na B3',
      'lft-projection': 'Como levar o preço do Tesouro Selic até a liquidação',
      consistent: 'Margem da taxa publicada com duas casas decimais',
      'selic-series': 'Série da Selic completa até a última cotação (conserto de um dado da máquina, não uma convenção)'
    },
    when: {
      registered: 'Antes da rodada',
      d1x: 'Depois (primeira emenda)',
      asof: 'Depois (segunda emenda)',
      b3: 'Depois (terceira emenda)',
      'lft-projection': 'Antes de ver os preços do Tesouro Selic (quarta emenda)',
      consistent: 'Depois (quinta e sexta emendas)',
      'selic-series': 'Depois (sétima emenda)'
    },
    notCounted: 'não contado à parte',
    none: '—'
  }
};

/* the table for one language: { cols: [{h}], rows: [[cell, …]], derived } with every count through `cell(key, n)`, so a
   builder that marks its numbers (data-pu on the Portuguese page) can mark these too */
function table(L, PRE, lang, cell) {
  const T = TEXT[lang];
  if (!T) throw new Error('pu-hypotheses: no such language: ' + lang);
  const d = derive(L, PRE);
  const c = cell || ((key, n) => String(n));
  return {
    derived: d,
    cols: T.cols.map((h) => ({ h })),
    rows: d.rows.map((r) => [T.label[r.id], T.when[r.id],
      r.explains === null ? T.notCounted : { raw: c('hyp.' + r.id + '.explains', r.explains) },
      r.needs === null ? T.none : { raw: c('hyp.' + r.id + '.needs', r.needs) }]),
    note: T.note ? (f) => T.note(d, f) : null
  };
}

module.exports = { derive, table, features, TEXT };
