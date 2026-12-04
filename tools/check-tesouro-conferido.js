#!/usr/bin/env node
/* check-tesouro-conferido.js — every number on reports/tesouro-conferido.html is the record's.
   tools/ · cert-machine · 2026-12-04

   THE RULE. The Portuguese page tells PU Verificado to a reader with no technical training, and its builder
   (tools/build-report-tesouro-conferido.js) prints each number through a placeholder: <span data-pu="key">text</span>.
   This check reads the BUILT PAGE, computes every key again from certs/pu-ledger.json and
   corpus/pu/preregistration.json with its own code (it requires nothing from the builder or from tools/lib/), and
   refuses when
     · a placeholder's text differs from the value computed here, or names a key this check does not know;
     · a digit stands in the page's text outside a placeholder (a number typed by hand), apart from four calendar and
       unit phrases listed below;
     · a number in the title, the description or a figure's text alternative is not one of the page's own values;
     · the headline, or its row in design/titles.json, is not the one the record gives;
     · a phrase the page may never assert is there (the operator's rules for this page, 2026-12-04), or a specialist's
       term stands in the body.
   These are facts about the page against its record: a failure exits 1 (tools/lib/verdict.js). The builder calls
   check() on the page before it writes it, so a page that disagrees with its record is never written.

   RED CONTROLS, at every run: one number altered, one number typed outside a placeholder, one forbidden word planted,
   and one stale title. Each must be refused or the run fails.

     node tools/check-tesouro-conferido.js                 the committed page (and the synced copy, when it exists)
     node tools/check-tesouro-conferido.js --file <path>   another copy of the page                                MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');

/* ---- Brazilian formats, written here and not shared with the builder ---------------------------------------- */
const grp = (digits) => String(digits).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const int = (n) => grp(String(n));
const reais = (cents) => { const c = BigInt(cents) < 0n ? -BigInt(cents) : BigInt(cents); return 'R$ ' + grp((c / 100n).toString()) + ',' + (c % 100n).toString().padStart(2, '0'); };
/* a / b as a percentage with `dec` decimals, rounded half up, in integers */
const pct = (a, b, dec) => { const s = 10n ** BigInt(dec), q = (2n * 100n * s * BigInt(a) + BigInt(b)) / (2n * BigInt(b)); return grp((q / s).toString()) + (dec ? ',' + (q % s).toString().padStart(dec, '0') : '') + '%'; };
const dmy = (iso) => iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4);
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const KIND = { LTN: 'LTN', 'NTN-F': 'NTN-F', LFT: 'Tesouro Selic' };
const toCents = (s) => { const m = /^(\d+)\.(\d{2})$/.exec(s); if (!m) throw new Error('not a price in centavos: ' + s); return BigInt(m[1]) * 100n + BigInt(m[2]); };

/* ---- every value the page may print, from the record --------------------------------------------------------- */
function expected(L, PRE) {
  const E = {};
  const V = L.counts.byVerdict, N = L.scope.pairsDecided;
  const REP = V.REPRODUCED || 0, CON = V.CONSISTENT || 0, OFF = V.OFF || 0, ND = V['NEEDS DATA'] || 0, REF = V.REFUSED || 0;
  if (REP + CON + OFF + ND + REF !== N) throw new Error('the verdict counts do not sum to the prices decided');
  E.n = int(N); E.rep = int(REP); E.con = int(CON); E.off = int(OFF); E.nd = int(ND); E.refused = int(REF); E.zoom = int(OFF + ND);
  E['rep.pct2'] = pct(REP, N, 2); E['rep.pct0'] = pct(REP, N, 0); E['con.pct2'] = pct(CON, N, 2);
  E['cross.agree'] = int(L.crossCheck.agree); E['cross.sampled'] = int(L.crossCheck.sampled);
  const first = L.scope.firstDate, last = L.scope.lastDate;
  E['year.first'] = first.slice(0, 4);
  E['last.monthYear'] = MONTHS[Number(last.slice(5, 7)) - 1] + ' de ' + last.slice(0, 4);
  E.years = String(Math.round((Date.parse(last + 'T00:00:00Z') - Date.parse(first + 'T00:00:00Z')) / (365.2425 * 86400000)));
  E.ten = '10'; E.nine = String(Math.round(10 * REP / N));
  /* the conventions, from the census: an alternative is plain when its settlement is D0 or D1 and it carries no /pre */
  let base = 0, added = 0, asof = 0, asofNeeds = 0, b3 = 0, b3Needs = 0, x = 0, xNeeds = 0, seen = 0;
  for (const m of Object.values(L.census)) for (const [key, n] of Object.entries(m)) {
    if (!/\/[TR]$/.test(key.split('+')[0])) continue;
    seen += n;
    const alts = key.split('+').map((c) => ({ pre: /\/pre\//.test(c), b3: /^D[01]b3\//.test(c), x: /^D1x\//.test(c) }));
    if (alts.some((a) => !a.pre && !a.b3 && !a.x)) { base += n; continue; }
    added += n;
    if (alts.some((a) => a.pre)) asof += n; if (alts.every((a) => a.pre)) asofNeeds += n;
    if (alts.some((a) => a.b3)) b3 += n; if (alts.every((a) => a.b3)) b3Needs += n;
    if (alts.some((a) => a.x)) x += n; if (alts.every((a) => a.x)) xNeeds += n;
  }
  if (seen !== REP) throw new Error('the census does not hold the reproduced prices');
  E.base = int(base); E.added = int(added);
  E['hyp.registered.explains'] = int(base);
  E['hyp.asof.explains'] = int(asof); E['hyp.asof.needs'] = int(asofNeeds);
  E['hyp.b3.explains'] = int(b3); E['hyp.b3.needs'] = int(b3Needs);
  E['hyp.d1x.explains'] = int(x); E['hyp.d1x.needs'] = int(xNeeds);
  E['hyp.consistent.explains'] = int(CON);
  E['con.lft'] = int(Object.entries(L.consistent.byKindYear).filter(([k]) => k.startsWith('LFT|')).reduce((a, [, n]) => a + n, 0));
  const law = /Lei 14\.759 of 21 December (\d{4})/.exec(JSON.stringify(PRE.amendments));
  if (law) E['law.year'] = law[1];
  const cp = /\(= (\d+)\.(\d{2})(\d)\d*\)/.exec(PRE.rules['NTN-F']);
  if (cp) E.coupon = reais(BigInt(cp[1]) * 100n + BigInt(cp[2]) + (Number(cp[3]) >= 5 ? 1n : 0n));
  /* amendment 7: no decided Tesouro Selic price may be dated after the Selic series the ledger had; what the amendment
     repaired is read from its recorded result, and its worked example from its text */
  const sel = L.lft.selicLast;
  if (L.offRows.some((r) => r.kind === 'LFT' && r.date > sel) || L.scope.lastDate > sel) throw new Error('the ledger decides Tesouro Selic prices past its Selic series (' + sel + ')');
  const rest = L.offRows;
  const A7 = PRE.amendments[6] || {};
  const moved = /The ([\d,]+) rows left OFF: ([\d,]+) CONSISTENT, ([\d,]+) REPRODUCED/.exec(A7.result || ''), was = /([\d,]+) OFF \(from ([\d,]+)\)/.exec(A7.result || '');
  if (!moved || !was) throw new Error('amendment 7 has no recorded result');
  const n7 = (t) => Number(t.replace(/,/g, ''));
  if (n7(was[1]) !== OFF || n7(was[2]) - n7(moved[1]) !== OFF || n7(moved[2]) + n7(moved[3]) !== n7(moved[1])) throw new Error('amendment 7\'s recorded result does not agree with the ledger');
  E['fix.n'] = int(n7(moved[1])); E['fix.con'] = int(n7(moved[2])); E['fix.rep'] = int(n7(moved[3])); E['old.off'] = int(n7(was[2]));
  E['hyp.selic-series.explains'] = E['fix.n'];
  const ex = /LFT (\d{4}-\d{2}-\d{2}) quoted (\d{4}-\d{2}-\d{2}), buy side: printed (\d+\.\d{2}), decided [\d.]+ from the factor of \d{4}-\d{2}-\d{2}, (\d+) centavos apart/.exec(A7.seen || '');
  if (ex) {
    /* the example's verdict today: the last cell of its bond in the atlas, when that bond's last quotation is the example's day */
    const bond = L.atlas.bonds.find((b) => b.kind === 'LFT' && b.maturity === ex[1]);
    const code = bond && bond.last === ex[2] ? bond.codes.slice(-1) : null;
    const now = code === 'c' ? 'cai dentro da margem da taxa' : code === 'R' || code === 'r' ? 'bate no centavo' : null;
    if (now) { E['case.lft.title'] = KIND.LFT + ' ' + ex[1].slice(0, 4); E['case.lft.date'] = dmy(ex[2]); E['case.lft.printed'] = reais(toCents(ex[3])); E['case.lft.olddiff'] = reais(BigInt(ex[4])); E['case.lft.now'] = now; }
  }
  const mag = (r) => { const d = BigInt(r.diffCents); return d < 0n ? -d : d; };
  const rowKeys = (pre, r) => {
    const printed = toCents(r.printed), diff = BigInt(r.diffCents), rule = printed - diff, a = mag(r);
    E[pre + '.date'] = dmy(r.date); E[pre + '.title'] = KIND[r.kind] + ' ' + r.maturity.slice(0, 4); E[pre + '.side'] = r.side === 'C' ? 'compra' : 'venda';
    E[pre + '.printed'] = reais(printed); E[pre + '.rule'] = reais(rule); E[pre + '.diff'] = reais(a); E[pre + '.pct'] = pct(a, rule, 2);
    /* per R$ 1.000 placed at the published price: a / printed × R$ 1.000, in centavos, rounded half up */
    E[pre + '.per1000'] = reais((2n * a * 100000n + printed) / (2n * printed));
    E[pre + '.dir'] = diff < 0n ? 'abaixo' : 'acima';
    if (r.implied) { E[pre + '.settle'] = dmy(r.implied.settle); E[pre + '.bdays'] = String(r.implied.businessDaysAfterQuote); }
  };
  const ranked = rest.map((r, i) => ({ r, i })).sort((p, q) => (mag(q.r) > mag(p.r) ? 1 : mag(q.r) < mag(p.r) ? -1 : p.i - q.i)).map((p) => p.r);
  let top = Math.min(5, ranked.length);
  while (top < ranked.length && mag(ranked[top]) === mag(ranked[top - 1])) top++;
  E.topn = String(top);
  ranked.slice(0, top).forEach((r, i) => rowKeys('top' + (i + 1), r));
  if (ranked.length) { E['max.diff'] = reais(mag(ranked[0])); E['min.diff'] = reais(mag(ranked[ranked.length - 1])); }
  /* the NTN-F quoted on the last business day of 2016, which the page names apart */
  const n16 = L.offRows.map((r, i) => ({ r, i })).filter((p) => p.r.kind === 'NTN-F' && p.r.date === '2016-12-30').sort((p, q) => (mag(q.r) > mag(p.r) ? 1 : mag(q.r) < mag(p.r) ? -1 : p.i - q.i))[0];
  if (n16) rowKeys('case.ntnf', n16.r);
  return E;
}

function headline(E) { return 'Conferimos ' + E.n + ' preços do Tesouro Direto. ' + E['rep.pct0'] + ' batem no centavo.'; }

/* ---- the page --------------------------------------------------------------------------------------------------- */
const unesc = (s) => String(s).replace(/&nbsp;/g, ' ').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const numbersIn = (s) => (String(s).match(/\d[\d.,]*\d|\d/g) || []);
/* the phrases that carry a digit and are not numbers of the record: an exchange's name, two dates of the civil
   calendar, and the unit of the "per R$ 1.000" column */
const ALLOWED = ['B3', '20 de novembro', '1º de janeiro', 'R$ 1.000'];
const FORBIDDEN = [/fraude/i, /erro do Tesouro/i, /cobra a mais/i];
const SPECIALIST = [/du\/252/i, /truncamento/i, /enclosure/i, /BigInt/, /\bVNA\b/, /\bSGS\b/];

function check(html, { L, PRE, titles }) {
  const errors = [], notes = [];
  let E;
  try { E = expected(L, PRE); } catch (e) { return { errors: ['the record cannot be read: ' + e.message], notes, E: {} }; }
  const body0 = (/<div class="page">([\s\S]*?)<footer class="foot">/.exec(html) || [null, null])[1];
  if (body0 === null) return { errors: ['the page has no body to read'], notes, E };
  /* 1 · every placeholder */
  let n = 0;
  for (const m of html.matchAll(/<(span|tspan)\b[^>]*\bdata-pu="([^"]*)"[^>]*>([^<]*)<\/\1>/g)) {
    n++;
    const key = m[2], text = unesc(m[3]);
    if (!(key in E)) errors.push('a placeholder names "' + key + '", which this check cannot compute from the record');
    else if (text !== E[key]) errors.push(key + ' prints "' + text + '", the record gives "' + E[key] + '"');
  }
  if (n < 40) errors.push('only ' + n + ' placeholders found: the page is not the page this check was written for');
  /* 2 · the headline, and its row in the title registry */
  const h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(body0);
  const want = headline(E);
  if (!h1 || unesc(h1[1].replace(/<[^>]+>/g, '')).trim() !== want) errors.push('the headline is not "' + want + '"');
  if (titles) {
    const t = (titles.pages || {})['tesouro-conferido.html'];
    if (!t || t.title !== want || t.was !== want) errors.push('design/titles.json does not carry the headline the record gives ("' + want + '")');
  }
  const tt = /<title>([^<]*)<\/title>/.exec(html);
  if (!tt || !unesc(tt[1]).startsWith(want)) errors.push('the <title> does not begin with the headline');
  /* 3 · no digit outside a placeholder */
  let text = body0.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ')
    .replace(/<h1[^>]*>[\s\S]*?<\/h1>/, ' ')
    .replace(/<span class="fig-rec">[\s\S]*?<\/span>(?=<span class="fig-stop">|<\/figcaption>)/g, ' ')
    .replace(/<(span|tspan)\b[^>]*\bdata-pu="[^"]*"[^>]*>[^<]*<\/\1>/g, ' ');
  const attrs = [];
  for (const m of text.matchAll(/\b(?:aria-label|alt|title)="([^"]*)"/g)) attrs.push(unesc(m[1]));
  for (const m of html.matchAll(/<meta (?:name|property)="(?:description|og:description|twitter:description|og:image:alt)" content="([^"]*)"/g)) attrs.push(unesc(m[1]));
  if (tt) attrs.push(unesc(tt[1]));
  text = unesc(text.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  let bare = text; for (const a of ALLOWED) bare = bare.split(a).join(' ');
  for (const m of bare.matchAll(/\d[\d.,]*\d|\d/g)) errors.push('a number outside a placeholder: "' + bare.slice(Math.max(0, m.index - 30), m.index + m[0].length + 20).trim() + '"');
  /* 4 · a number in a title, a description or a text alternative is one of the page's own values */
  const known = new Set(Object.values(E).flatMap(numbersIn));
  for (const a of attrs) { let s = a; for (const al of ALLOWED) s = s.split(al).join(' '); for (const t of numbersIn(s)) if (!known.has(t)) errors.push('"' + t + '" in a title, description or text alternative is not a value of the record ("' + a.slice(0, 60) + '…")'); }
  /* 5 · what the page may never assert, and the specialist's terms that stay in the technical report */
  for (const re of FORBIDDEN) if (re.test(text)) errors.push('the page says what it may never assert: ' + re);
  const loss = text.match(/prejuízo/gi) || [];
  if (loss.length > 1 || (loss.length === 1 && !/Não afirma que algum investidor teve prejuízo/.test(text))) errors.push('"prejuízo" stands outside the one sentence that denies it');
  for (const re of SPECIALIST) if (re.test(text)) errors.push('a specialist\'s term stands in the body: ' + re);
  /* reports, never failures: the reading time and the longest sentence */
  /* the prose a reader reads: the figure's labels (drawn twice, for two widths), its record line and the tables' cells
     are counted apart; a block's end is a stop */
  const prose = unesc(body0.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>|<table[\s\S]*?<\/table>|<span class="fig-(?:rec|stop)">[\s\S]*?<\/span>/g, ' ')
    .replace(/<\/(?:p|li|h1|h2|h3|div|figcaption)>/g, ' ¶ ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ');
  const cells = unesc((body0.match(/<table[\s\S]*?<\/table>/g) || []).join(' ').replace(/<[^>]+>/g, ' ')).split(/\s+/).filter(Boolean).length;
  const count = (s) => s.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length;
  const sentences = prose.split(/(?<=[.!?:])\s+|¶/).map((s) => s.trim()).filter(Boolean).sort((a, b) => count(b) - count(a));
  const words = count(prose);
  notes.push(n + ' placeholders re-read · ' + words + ' words of prose and ' + cells + ' in the tables (about ' + ((words + cells) / 200).toFixed(1) + ' min at 200 words a minute) · longest sentence ' + count(sentences[0]) + ' words'
    + (count(sentences[0]) > 27 ? ' ("' + sentences[0].slice(0, 70) + '…")' : ''));
  return { errors, notes, E };
}

module.exports = { check, expected, headline };

if (require.main === module) {
  const arg = process.argv.indexOf('--file');
  const files = arg > 0 ? [path.resolve(process.argv[arg + 1])] : [path.join(ROOT, 'reports', 'tesouro-conferido.html'), path.join(ROOT, 'site', 'reports', 'tesouro-conferido.html')].filter((f, i) => i === 0 || fs.existsSync(f));
  const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'certs', 'pu-ledger.json'), 'utf8'));
  const PRE = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'pu', 'preregistration.json'), 'utf8'));
  const titles = JSON.parse(fs.readFileSync(path.join(ROOT, 'design', 'titles.json'), 'utf8'));
  let bad = 0;
  const say = (ok, label, detail) => { console.log((ok ? '  ok   ' : '  FAIL ') + label + (detail ? '\n       ' + detail : '')); if (!ok) bad++; };
  let ref = null;
  for (const f of files) {
    const rel = path.relative(ROOT, f);
    if (!fs.existsSync(f)) { say(false, rel + ' exists'); continue; }
    const html = fs.readFileSync(f, 'utf8');
    const r = check(html, { L, PRE, titles });
    say(!r.errors.length, rel + ': every number is the record\'s', r.errors.length ? r.errors.slice(0, 12).join('\n       ') + (r.errors.length > 12 ? '\n       … ' + (r.errors.length - 12) + ' more' : '') : r.notes.join(' · '));
    if (!r.errors.length && !ref) ref = html;
  }
  /* the red controls, on the page that just passed (a page that failed is already a failure) */
  if (ref) {
    const E = expected(L, PRE);
    const refused = (h, t) => check(h, { L, PRE, titles: t || titles }).errors.length > 0;
    const repSpan = '>' + E.rep + '</';
    say(ref.includes(repSpan) && refused(ref.replace(repSpan, '>' + E.rep.replace(/\d$/, (d) => String((Number(d) + 1) % 10)) + '</')), 'RED a placeholder with one digit altered is refused');
    say(refused(ref.replace('<footer class="foot">', '<p>Foram 12.345 casos.</p><footer class="foot">')), 'RED a number typed outside a placeholder is refused');
    say(refused(ref.replace('<footer class="foot">', '<p>Isto seria uma fraude.</p><footer class="foot">')), 'RED a phrase the page may never assert is refused');
    const stale = JSON.parse(JSON.stringify(titles)); if (stale.pages['tesouro-conferido.html']) stale.pages['tesouro-conferido.html'].title = 'Conferimos 1 preço';
    say(refused(ref, stale), 'RED a title registry that no longer carries the record\'s headline is refused');
  }
  console.log(bad ? 'TESOURO CONFERIDO: ' + bad + ' FAILED' : 'TESOURO CONFERIDO: the page agrees with certs/pu-ledger.json (4 red controls fired)');
  process.exit(bad ? 1 : 0);
}
