#!/usr/bin/env node
/* build-report-tesouro-conferido.js — reports/tesouro-conferido.html: PU Verificado told in Brazilian Portuguese to a
   business reader with no technical training (the operator's instructions of 2026-12-04, "Tesouro Direto, conferido").
   Not a translation of reports/pu-verificado.html and not a summary: the same investigation as a story, with one hero
   number and one figure, the split bar of the four outcomes.

   EVERY NUMBER IS A PLACEHOLDER. A value is computed here from certs/pu-ledger.json and
   corpus/pu/preregistration.json, registered under a key (put) and printed by K(key) as <span data-pu="key">. Before
   the page is written, tools/check-tesouro-conferido.js computes every key again with its own code and reads the page:
   one number that differs, or one digit typed outside a placeholder, and nothing is written (exit 1).

   WHAT THE PAGE NEVER DOES (the same instructions): accuse. The formula is always "the published price differs from
   the value given by the rule the Treasury itself publishes". No investment advice; the specialist's terms stay in the
   technical report.

   AMENDMENT 7. The first version of this page was built from the ledger of 28 October 2026, in which 52 Tesouro Selic
   prices quoted after the pinned Selic series ended had been decided from a frozen index and counted among the prices
   that fit no rule. The series was completed, both deciders now answer NEEDS DATA past it, and the ledger was
   re-decided (corpus/pu/preregistration.json, amendment 7). The page tells that in two places — one of the two cases
   set apart, and one line of what the work does not claim — and refuses to build from a ledger whose Selic series
   ends before its last quotations.

   usage: node tools/build-report-tesouro-conferido.js                                                          MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const G = require(path.join(ROOT, 'design', 'grammar.js'));
const TK = require(path.join(ROOT, 'design', 'tokens.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const CT = require(path.join(ROOT, 'design', 'contact.js'));
const { GITHUB } = require(path.join(ROOT, 'design', 'nav.js'));
const HYP = require(path.join(ROOT, 'tools', 'lib', 'pu-hypotheses.js'));
const CHECK = require(path.join(ROOT, 'tools', 'check-tesouro-conferido.js'));
const die = (m) => { console.error('TESOURO CONFERIDO REFUSED: ' + m); process.exit(1); };

/* ---- THE NEXT STEP (the operator's text of 2026-12-04; one place, so a rewording is one edit) ------------------ */
const NEXT_STEP = 'Aplicar o mesmo método a demonstrações financeiras de empresas e fundos. '
  + 'A primeira etapa olha os fundos, onde os dados públicos são mais estruturados. '
  + 'Em paralelo vem a calibração: testar a máquina contra casos que já vieram a público, para medir se ela teria dado o alerta antes.';

/* the instrument's battery first, as the technical report's builder does: it re-hashes the pins and re-sums the ledger */
const bat = cp.spawnSync('node', [path.join(ROOT, 'instruments', 'pu', 'battery.js')], { encoding: 'utf8' });
if (bat.status !== 0 || !/ALL PASS/.test(bat.stdout)) die('the PU battery did not pass:\n' + bat.stdout.slice(-1200));
const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'certs', 'pu-ledger.json'), 'utf8'));
const PRE = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'pu', 'preregistration.json'), 'utf8'));
const TITLES = JSON.parse(fs.readFileSync(path.join(ROOT, 'design', 'titles.json'), 'utf8'));

/* ---- Brazilian formats ----------------------------------------------------------------------------------------- */
const fmt = (n) => Number(n).toLocaleString('pt-BR');
const brl = (cents) => 'R$ ' + (Math.abs(cents) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (a, b, d) => (100 * a / b).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
const dmy = (iso) => iso.split('-').reverse().join('/');
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const NOME = { LTN: 'LTN', 'NTN-F': 'NTN-F', LFT: 'Tesouro Selic' };
if (fmt(1234567) !== '1.234.567' || brl(123456) !== 'R$ 1.234,56') die('this Node does not format numbers the Brazilian way (no pt-BR locale data)');

/* ---- the placeholders ------------------------------------------------------------------------------------------ */
const VAL = {};
const put = (key, text) => { if (key in VAL && VAL[key] !== text) die('the key ' + key + ' was given two values'); VAL[key] = String(text); return VAL[key]; };
const has = (key) => key in VAL;
const K = (key) => { if (!has(key)) die('no value under the key ' + key); return '<span data-pu="' + key + '">' + C.esc(VAL[key]) + '</span>'; };
const KT = (key) => { if (!has(key)) die('no value under the key ' + key); return '<tspan data-pu="' + key + '">' + C.esc(VAL[key]) + '</tspan>'; };
const plain = (key) => { if (!has(key)) die('no value under the key ' + key); return VAL[key]; };

/* ---- the record ------------------------------------------------------------------------------------------------ */
const BV = L.counts.byVerdict, N = L.scope.pairsDecided;
const REP = BV.REPRODUCED || 0, CON = BV.CONSISTENT || 0, OFF = BV.OFF || 0, ND = BV['NEEDS DATA'] || 0, REF = BV.REFUSED || 0;
if (REP + CON + OFF + ND + REF !== N) die('the four outcomes and the refusals do not sum to the prices decided');
if ((L.offRows || []).length !== OFF) die('the OFF rows listed are not the OFF count');
/* the page says why data are missing in one sentence; a second reason in the ledger would make it false */
const ndWhy = Object.keys(L.counts.needsDataByWhy || {});
if (ND && (ndWhy.length !== 1 || ndWhy[0] !== 'settlement on or after maturity')) die('NEEDS DATA has a reason the page does not explain: ' + ndWhy.join('; '));
if (L.crossCheck.agree !== L.crossCheck.sampled) die('the second decider does not agree on every sampled row');
if (L.scope.kinds.join(',') !== 'LTN,NTN-F,LFT') die('the scope is no longer LTN, NTN-F and LFT');
if (!/IPCA\+/.test(PRE.scope.outOfScope)) die('the pre-registration no longer leaves the inflation-linked titles out');
if (!/before any phase-B row was decided/.test(PRE.phaseB.registered)) die('the pre-registration no longer says phase B was registered before its rows were decided');

put('n', fmt(N)); put('rep', fmt(REP)); put('con', fmt(CON)); put('off', fmt(OFF)); put('nd', fmt(ND)); put('refused', fmt(REF)); put('zoom', fmt(OFF + ND));
put('rep.pct2', pct(REP, N, 2)); put('rep.pct0', pct(REP, N, 0)); put('con.pct2', pct(CON, N, 2));
put('cross.agree', fmt(L.crossCheck.agree)); put('cross.sampled', fmt(L.crossCheck.sampled));
const FIRST = L.scope.firstDate, LAST = L.scope.lastDate;
put('year.first', FIRST.slice(0, 4));
put('last.monthYear', MES[Number(LAST.slice(5, 7)) - 1] + ' de ' + LAST.slice(0, 4));
const spanYears = (new Date(LAST + 'T00:00:00Z') - new Date(FIRST + 'T00:00:00Z')) / (365.2425 * 24 * 3600 * 1000);
put('years', String(Math.round(spanYears)));
/* "há quase 22 anos": the history spans a little under the rounded number of years, and the page says which */
const QUASE = spanYears < Math.round(spanYears) ? 'quase ' : spanYears > Math.round(spanYears) ? 'mais de ' : '';
const FIM_DE = FIRST.slice(5) >= '12-01' ? 'do fim de ' : 'de ';
put('ten', '10'); put('nine', String(Math.round(10 * REP / N)));
if (plain('nine') !== '9') die('"nine in ten" is no longer what the record gives');

/* the hypotheses table, derived once for both pages (tools/lib/pu-hypotheses.js) */
const HT = HYP.table(L, PRE, 'pt', (key, n) => { put(key, fmt(n)); return K(key); });
const HD = HT.derived;
put('base', fmt(HD.registered)); put('added', fmt(HD.added));
const hrow = (id) => HD.rows.find((r) => r.id === id);
const conByKind = {}; for (const [k, n] of Object.entries(L.consistent.byKindYear)) conByKind[k.split('|')[0]] = (conByKind[k.split('|')[0]] || 0) + n;
put('con.lft', fmt(conByKind.LFT || 0));
if (!((conByKind.LFT || 0) > 0.99 * CON)) die('"almost all of them Tesouro Selic" is no longer what the record gives');
const law = /Lei 14\.759 of 21 December (\d{4})/.exec(PRE.amendments[1].seen);
if (!law) die('the pre-registration no longer dates the 20 November holiday');
put('law.year', law[1]);
const coupon = /\(= (\d+\.\d+)\)/.exec(PRE.rules['NTN-F']);
if (!coupon) die('the pre-registration no longer prints the NTN-F coupon');
const COUPON_CENTS = Math.round(Number(coupon[1]) * 100);
put('coupon', brl(COUPON_CENTS));

/* ---- the OFF rows ---------------------------------------------------------------------------------------------- */
/* AMENDMENT 7 (2026-12-04). The ledger of 28 October 2026 counted as OFF the Tesouro Selic prices quoted after the pinned
   Selic series ended; the series is complete now, a price past it is NEEDS DATA in both deciders, and the ledger was
   re-decided. A decided Tesouro Selic row past the series would be that fault again: the page refuses to tell it. */
const SELIC_LAST = L.lft.selicLast;
if (L.offRows.some((r) => r.kind === 'LFT' && r.date > SELIC_LAST) || L.scope.lastDate > SELIC_LAST) die('the Selic series ends on ' + SELIC_LAST + ', before the last quotations (' + L.scope.lastDate + '): the ledger must be re-decided on a complete series first');
const REST = L.offRows;
/* what the amendment repaired, read from its recorded result by the shared module, and its worked example, read from its text */
const FIX = HD.repair;
put('fix.n', fmt(FIX.redecided)); put('fix.con', fmt(FIX.toConsistent)); put('fix.rep', fmt(FIX.toReproduced)); put('old.off', fmt(FIX.offBefore));
if (FIX.offAfter !== OFF) die('amendment 7 records ' + FIX.offAfter + ' OFF prices and the ledger counts ' + OFF);
const absC = (r) => Math.abs(Number(r.diffCents));
const cents = (s) => Math.round(Number(s) * 100);
const RANK = REST.map((r, i) => [r, i]).sort((a, b) => absC(b[0]) - absC(a[0]) || a[1] - b[1]).map((x) => x[0]);
/* the five largest, and every row tied with the fifth: a tie cut by the order of a file would be a choice */
let TOPN = Math.min(5, RANK.length);
while (TOPN < RANK.length && absC(RANK[TOPN]) === absC(RANK[TOPN - 1])) TOPN++;
put('topn', String(TOPN));
const TOP = RANK.slice(0, TOPN);
function caseKeys(pre, r) {
  const printed = cents(r.printed), d = Number(r.diffCents), rule = printed - d;
  put(pre + '.date', dmy(r.date)); put(pre + '.title', NOME[r.kind] + ' ' + r.maturity.slice(0, 4)); put(pre + '.side', r.side === 'C' ? 'compra' : 'venda');
  put(pre + '.printed', brl(printed)); put(pre + '.rule', brl(rule)); put(pre + '.diff', brl(d)); put(pre + '.pct', pct(Math.abs(d), rule, 2));
  put(pre + '.per1000', brl(Math.round(Math.abs(d) * 100000 / printed)));
  put(pre + '.dir', d < 0 ? 'abaixo' : 'acima');
  if (r.implied) { put(pre + '.settle', dmy(r.implied.settle)); put(pre + '.bdays', String(r.implied.businessDaysAfterQuote)); }
}
TOP.forEach((r, i) => caseKeys('top' + (i + 1), r));
if (RANK.length) { put('max.diff', brl(absC(RANK[0]))); put('min.diff', brl(absC(RANK[RANK.length - 1]))); }
/* what the record says about a row, and nothing more: the settlement day under which the rule gives the published price
   (never used to decide), and whether an interest payment falls between the two settlement days */
const couponBetween = (r) => r.kind === 'NTN-F' && r.implied && [0, 1].some((k) => ['-01-01', '-07-01'].some((md) => { const d = (Number(r.date.slice(0, 4)) + k) + md; return r.settle < d && d <= r.implied.settle; }))
  && absC(r) > 0.9 * COUPON_CENTS && absC(r) <= COUPON_CENTS;
function reading(pre, r) {
  if (!r.implied) return 'Causa não estabelecida.';
  return 'Vale para liquidação em ' + K(pre + '.settle') + (couponBetween(r) ? ': um pagamento de juros fica fora do preço.' : '.');
}
/* the two cases the instructions name: the NTN-F quoted on the last business day of 2016, and the Tesouro Selic 2028 */
const N16 = L.offRows.map((r, i) => [r, i]).filter(([r]) => r.kind === 'NTN-F' && r.date === '2016-12-30').sort((a, b) => absC(b[0]) - absC(a[0]) || a[1] - b[1]).map((x) => x[0])[0] || null;
if (N16) caseKeys('case.ntnf', N16);
const EX = /LFT (\d{4})-(\d{2}-\d{2}) quoted (\d{4}-\d{2}-\d{2}), buy side: printed (\d+)\.(\d{2}), decided [\d.]+ from the factor of (\d{4}-\d{2}-\d{2}), (\d+) centavos apart/.exec(PRE.amendments[6].seen);
if (!EX) die('amendment 7 no longer carries its worked example');
/* its verdict today, from the ledger's atlas (the buy side, one code per business day): the cell of that bond on that day */
const D = require(path.join(ROOT, 'instruments', 'pu', 'decide.js'));
const cal = D.calendar(JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'pu', 'holidays.json'), 'utf8')));
const exBond = L.atlas.bonds.find((b) => b.kind === 'LFT' && b.maturity === EX[1] + '-' + EX[2]);
const exCode = exBond ? exBond.codes[cal.du(L.atlas.origin, EX[3]) - exBond.from] : null;
const EX_NOW = { c: 'cai dentro da margem da taxa', R: 'bate no centavo', r: 'bate no centavo' }[exCode];
if (!EX_NOW) die('the worked example of amendment 7 is neither reproduced nor consistent in the ledger (atlas code ' + exCode + '): the page cannot say what it now is');
put('case.lft.title', NOME.LFT + ' ' + EX[1]); put('case.lft.date', dmy(EX[3])); put('case.lft.printed', brl(Number(EX[4]) * 100 + Number(EX[5]))); put('case.lft.olddiff', brl(Number(EX[7]))); put('case.lft.now', EX_NOW);
/* "from centavos to tens of reais": the sentence of the last section, held to the rows */
const SPREAD_OK = RANK.length && absC(RANK[RANK.length - 1]) < 100 && absC(RANK[0]) >= 1000 && absC(RANK[0]) < 10000;
if (!SPREAD_OK) die('the differences no longer run from centavos to tens of reais: reword the sentence that says so');

/* ---- the one figure: the split bar ------------------------------------------------------------------------------ */
const { CAT, CTX, SURFACE } = TK.CHART;
const f2 = (x) => x.toFixed(2);
function barSvg(narrow) {
  const Wd = narrow ? 360 : 900, X0 = narrow ? 10 : 24, X1 = Wd - X0, BW = X1 - X0;
  const yBar = narrow ? 46 : 70, hBar = narrow ? 34 : 44, yZoom = yBar + hBar + (narrow ? 62 : 84);
  const H = narrow ? 290 : 304, hatch = narrow ? 'tcHatchN' : 'tcHatchW';
  const wRep = BW * REP / N, wCon = BW * CON / N, wOff = BW * OFF / N, wNd = BW * ND / N;
  const zOff = BW * OFF / (OFF + ND), zNd = BW - zOff;
  const body = (x, y, w, h, fill) => '    <rect x="' + f2(x) + '" y="' + y + '" width="' + f2(w) + '" height="' + h + '" fill="' + fill + '"/>';
  /* a decided body carries the grammar's class on its outline (an extent keeps a solid body: playground/warrant.js) */
  const edge = (x, y, w, h, width) => '    <rect x="' + f2(x + width / 2) + '" y="' + (y + width / 2) + '" width="' + f2(Math.max(0.1, w - width)) + '" height="' + (h - width) + '" ' + W.extentAttrs(W.DECIDED, { width }) + '/>';
  const voidBox = (x, y, w, h) => '    <rect x="' + f2(x) + '" y="' + y + '" width="' + f2(w) + '" height="' + h + '" class="w-void" fill="url(#' + hatch + ')" stroke="' + CTX + '" stroke-width="1"/>';
  const guide = (xa, ya, xb, yb) => '    <line x1="' + f2(xa) + '" y1="' + ya + '" x2="' + f2(xb) + '" y2="' + yb + '" stroke="var(--ink-4)" stroke-width="1" stroke-dasharray="' + G.GUIDE + '"/>';
  const text = (x, y, raw, cls, anchor) => '    <text x="' + f2(x) + '" y="' + y + '" class="' + cls + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + '>' + raw + '</text>';
  const bracket = (xa, xb, y) => '    <path d="M' + f2(xa) + ' ' + (y + 5) + ' V' + y + ' H' + f2(xb) + ' V' + (y + 5) + '" fill="none" stroke="var(--ink-3)" stroke-width="1"/>';
  const o = [CH.open({ w: Wd, h: H, alt: 'Uma barra dividida em quatro partes, na proporção dos ' + plain('n') + ' preços conferidos: ' + plain('rep') + ' batem no centavo (' + plain('rep.pct2')
    + '), ' + plain('con') + ' batem dentro da margem da taxa publicada, ' + plain('off') + ' não fecham com nenhuma regra testada e em ' + plain('nd')
    + ' faltam dados. Os dois últimos grupos são tão pequenos que aparecem ampliados numa segunda barra, logo abaixo.' })];
  o.push(CH.HATCH_DEF.replace('cmHatch', hatch));
  /* the bar, at its true proportions: the last two groups are under two pixels wide, and that is the finding */
  o.push(body(X0, yBar, wRep, hBar, CAT[0]), edge(X0, yBar, wRep, hBar, 1));
  o.push(body(X0 + wRep, yBar, wCon, hBar, SURFACE), edge(X0 + wRep, yBar, wCon, hBar, 2));
  o.push(body(X0 + wRep + wCon, yBar, wOff, hBar, CAT[1]));
  o.push('    <rect x="' + f2(X0 + wRep + wCon + wOff) + '" y="' + yBar + '" width="' + f2(wNd) + '" height="' + hBar + '" fill="' + CTX + '"/>');
  if (narrow) o.push(text(X0, yBar - 12, KT('rep') + ' batem no centavo (' + KT('rep.pct2') + ')', 't-lab'));
  else {
    o.push(bracket(X0, X0 + wRep - 3, yBar - 12), text(X0, yBar - 22, 'Batem no centavo · ' + KT('rep') + ' (' + KT('rep.pct2') + ')', 't-lab'));
    o.push(bracket(X0 + wRep + 3, X0 + wRep + wCon, yBar - 12), text(X1, yBar - 22, 'Batem dentro da margem da taxa · ' + KT('con') + ' (' + KT('con.pct2') + ')', 't-lab', 'end'));
  }
  /* the zoom: the last OFF + NEEDS DATA prices, drawn again at the bar's full width */
  o.push(guide(X0 + wRep + wCon, yBar + hBar, X0, yZoom), guide(X1, yBar + hBar, X1, yZoom));
  o.push(text(X1 - 6, yZoom - 9, (narrow ? 'ampliação: os últimos ' : 'ampliação da ponta direita: os últimos ') + KT('zoom') + (narrow ? '' : ' preços'), 't-note', 'end'));
  o.push(body(X0, yZoom, zOff, hBar, CAT[1]), edge(X0, yZoom, zOff, hBar, 1));
  o.push(voidBox(X0 + zOff, yZoom, zNd, hBar));
  o.push(text(X0 + zOff + zNd / 2, yZoom + hBar / 2 + 5, '∅', 't-lab', 'middle'));
  /* the key: each swatch drawn as the figure draws its group */
  const sw = (x, y, kind) => kind === 'rep' ? '    <rect x="' + x + '" y="' + (y - 10) + '" width="14" height="10" fill="' + CAT[0] + '"/>'
    : kind === 'con' ? '    <rect x="' + (x + 1) + '" y="' + (y - 9) + '" width="12" height="8" ' + W.extentAttrs(W.DECIDED, { width: 2 }) + '/>'
    : kind === 'off' ? '    <rect x="' + x + '" y="' + (y - 10) + '" width="14" height="10" fill="' + CAT[1] + '"/>'
    : '    <rect x="' + x + '" y="' + (y - 10) + '" width="14" height="10" class="w-void" fill="url(#' + hatch + ')" stroke="' + CTX + '" stroke-width="1"/>';
  if (narrow) {
    const rows = [['rep', 'Batem no centavo', 'rep'], ['con', 'Batem dentro da margem', 'con'], ['off', 'Não fecham com nenhuma regra', 'off'], ['nd', '∅ Faltam dados', 'nd']];
    rows.forEach(([kind, lab, key], i) => { const y = yZoom + hBar + 30 + i * 22; o.push(sw(X0, y, kind), text(X0 + 22, y, lab, 't-lab'), text(X1, y, KT(key), 't-lab', 'end')); });
  } else {
    o.push(text(X0, yZoom + hBar + 20, 'Não fecham com nenhuma regra · ' + KT('off'), 't-lab'));
    o.push(text(X1, yZoom + hBar + 20, 'Faltam dados · ' + KT('nd'), 't-lab', 'end'));
    let x = X0; const y = H - 10;
    for (const [kind, lab] of [['rep', 'batem no centavo'], ['con', 'batem dentro da margem da taxa'], ['off', 'não fecham com nenhuma regra'], ['nd', '∅ faltam dados']]) {
      o.push(sw(x, y, kind), text(x + 20, y, lab, 't-note')); x += 20 + lab.length * 7 + 26;
    }
  }
  o.push(CH.close);
  return o.join('\n');
}
const FIG_W = barSvg(false), FIG_N = barSvg(true);
/* the grammar's own legend, derived from the figure's marks, in Portuguese: each English string must be there to be
   exchanged, so a change to the legend's words refuses this page instead of leaving it half translated */
const pt1 = (s, from, to) => { if (s.split(from).length !== 2) die('expected exactly one ' + JSON.stringify(from) + ' to put into Portuguese'); return s.replace(from, () => to); };
let LEGEND = W.legendHtml({ compact: true, from: FIG_W });
LEGEND = pt1(LEGEND, '<div class="k">decided</div>', '<div class="k">decidido</div>');
LEGEND = pt1(LEGEND, '<div class="g">exact arithmetic backs it</div>', '<div class="g">corpo cheio ou contornado: há conta exata por trás</div>');
LEGEND = pt1(LEGEND, '<div class="k">refused</div>', '<div class="k">sem decisão</div>');
LEGEND = pt1(LEGEND, '<div class="g">no mark — the void is drawn</div>', '<div class="g">hachura: falta dado, e o vazio é desenhado</div>');
let FIGURE = C.figure({ hero: true, svgRaw: FIG_W, svgNarrowRaw: FIG_N, record: 'certs/pu-ledger.json',
  stop: 'os quatro grupos deixam de somar o total de preços do registro, ou um número desta página difere do registro',
  captionRaw: 'Os ' + K('n') + ' preços conferidos, repartidos pelos quatro desfechos. A barra de cima está em proporção real; a de baixo amplia os dois grupos menores, que juntos somam ' + K('zoom') + ' preços. O tom e o preenchimento separam os grupos, nunca a cor.' });
FIGURE = pt1(FIGURE, '<span class="fig-rec">Record: ', '<span class="fig-rec">Registro: ');
FIGURE = pt1(FIGURE, '<span class="fig-stop">The build refuses this figure if ', '<span class="fig-stop">Esta figura não é gerada se ');

/* ---- the page -------------------------------------------------------------------------------------------------- */
const HEADLINE = CHECK.headline(VAL);
const col = (raw) => '<div class="col">' + raw + '</div>';
const P = (raw) => C.pRaw(raw);
const B = [];
B.push(C.header({ eyebrow: 'cert-machine · Tesouro Direto · para não especialistas', title: HEADLINE })
  .replace('</header>', '  <p class="deck">O que acontece quando uma máquina recalcula, um por um, os preços que o governo publica há ' + QUASE + K('years') + ' anos.</p>\n</header>'));
B.push(C.stats([{ k: 'batem no centavo', vRaw: K('rep.pct2'), nRaw: K('rep') + ' de ' + K('n') + ' preços recalculados' }]));

B.push('<div class="col tc-lead">' + (
  P('Quem compra um título do Tesouro Direto confia em duas coisas: no preço que aparece na tela e na regra que o Tesouro diz usar para calculá-lo. O Tesouro publica as duas. Mas alguém já conferiu se uma bate com a outra, preço por preço, desde o começo?')
  + P('Foi o que eu fiz. Peguei a regra oficial e ' + K('n') + ' preços publicados desde ' + K('year.first') + '. Recalculei cada um com conta exata, sem o arredondamento escondido das planilhas.')
  + P('É como conferir se o que está escrito no rótulo é o que está dentro do frasco, só que para ' + K('n') + ' frascos.')) + '</div>');

B.push(C.section({ title: 'O que foi conferido', bodyRaw:
  P('Três tipos de título, ' + QUASE + K('years') + ' anos de preços, uma regra oficial e um critério sem folga.')
  + C.plainList([
    { b: 'Os títulos.', text: 'Os prefixados (LTN e NTN-F) e o Tesouro Selic (LFT). Ficaram de fora os títulos ligados à inflação, que dependem de um índice externo.' },
    { b: 'O período.', raw: C.esc(FIM_DE.replace(/^d/, 'D')) + K('year.first') + ' até ' + K('last.monthYear') + '.' },
    { b: 'A regra.', text: 'A metodologia oficial publicada pelo Tesouro, que diz como transformar a taxa do dia em preço.' },
    { b: 'O critério.', text: 'O preço “bate” quando o recálculo dá exatamente o mesmo valor, até o último centavo.' }
  ]) }));

const OUTCOMES = C.table({ cols: [{ h: 'Desfecho' }, { h: 'Preços' }, { h: 'O que significa' }], rows: [
  ['Batem no centavo', { raw: K('rep') + ' (' + K('rep.pct2') + ')' }, { raw: 'O recálculo dá exatamente o preço publicado: ' + K('base') + ' com o que foi registrado antes da rodada e ' + K('added') + ' só com uma convenção de prática.' }],
  ['Batem dentro da margem da taxa', { raw: K('con') }, { raw: 'A taxa sai com duas casas decimais, e o preço cai dentro da faixa que esse arredondamento permite. Quase todos (' + K('con.lft') + ') são do Tesouro Selic.' }],
  ['Não fecham com nenhuma regra', { raw: K('off') }, { raw: 'Nenhuma das convenções testadas explica o preço publicado.' }],
  ['Faltam dados', { raw: K('nd') }, { raw: 'Cotações às portas do vencimento. O dado público não basta para decidir, e a máquina não chuta.' }]
] });
B.push(C.section({ title: 'O resultado, em uma imagem', wide: true, bodyRaw:
  col(P(K('nine') + ' de cada ' + K('ten') + ' preços batem no centavo. O resto se divide em três grupos bem menores.'))
  + FIGURE + '<div class="col tc-key">' + LEGEND + '</div>' + col(P('Os mesmos quatro grupos, em números:')) + OUTCOMES
  + col(P((REF === 0 ? 'Em nenhum preço a conta da máquina ficou inconclusiva. ' : 'Em ' + K('refused') + ' preços a conta da máquina ficou inconclusiva, e eles não entram em nenhum grupo. ')
    + 'E ' + K('cross.agree') + ' de ' + K('cross.sampled') + ' preços conferidos por um segundo caminho, independente, deram o mesmo resultado.')) }));

B.push(C.section({ title: 'A descoberta que ninguém pediu: as regras que não estão no manual', bodyRaw:
  P('A parte mais interessante está dentro do primeiro grupo: ' + K('added') + ' preços só batem no centavo com uma convenção que o manual não detalha.')
  + P('Essas convenções apareceram nos próprios dados. Os preços que sobravam formavam padrões, e cada padrão virou uma hipótese testada em todos os preços.')
  + C.plainList([
    { raw: 'O feriado de 20 de novembro, criado em ' + K('law.year') + ', mudou a contagem de dias úteis e explica ' + K('hyp.asof.explains') + ' preços.' },
    { raw: 'Os dias sem pregão da B3, que não são feriados nacionais, mas param o mercado: ' + K('hyp.b3.explains') + ' preços.' },
    { raw: 'A virada do ano: as vésperas de Natal e de Ano-Novo não liquidam. Quando a liquidação atravessa 1º de janeiro, um pagamento de juros pode sair do preço. São ' + K('hyp.d1x.explains') + ' preços.' }
  ])
  + P('Um mesmo preço pode entrar em mais de uma linha.')
  + P('É como descobrir que uma loja aplica um desconto que não está em nenhum cartaz, e conseguir provar exatamente quando e como ele é aplicado.') }));

const TOP_TABLE = C.table({ cols: [{ h: 'Cotação' }, { h: 'Título e lado' }, { h: 'Publicado' }, { h: 'Pela regra' }, { h: 'Diferença' }, { h: 'Leitura do registro' }],
  rows: TOP.map((r, i) => { const p = 'top' + (i + 1); return [{ raw: K(p + '.date') }, { raw: K(p + '.title') + ', ' + K(p + '.side') }, { raw: K(p + '.printed') }, { raw: K(p + '.rule') },
    { raw: K(p + '.diff') + ' ' + K(p + '.dir') + ' (' + K(p + '.pct') + ')' }, { raw: reading(p, r) }]; }) });
const NAMED = [];
if (N16 && !TOP.includes(N16)) NAMED.push({ raw: K('case.ntnf.title') + ', ' + K('case.ntnf.side') + ' de ' + K('case.ntnf.date') + ': publicado a ' + K('case.ntnf.printed') + '; a regra dá ' + K('case.ntnf.rule')
  + '. Diferença de ' + K('case.ntnf.diff') + ' por título (' + K('case.ntnf.pct') + '). ' + (couponBetween(N16) ? 'É o cupom de juros na virada do ano: o preço vale para liquidação em ' + K('case.ntnf.settle') + '.' : reading('case.ntnf', N16)) });
NAMED.push({ raw: K('case.lft.title') + ', compra de ' + K('case.lft.date') + ', publicado a ' + K('case.lft.printed') + '. Na primeira rodada, este preço aparecia ' + K('case.lft.olddiff')
  + ' acima da conta. O dado que faltava era da própria máquina: a taxa Selic dos últimos dias. Com a série completa, o preço ' + K('case.lft.now') + '. Foram ' + K('fix.n') + ' preços assim, todos refeitos.' });
B.push(C.section({ title: 'Os ' + plain('off') + ' que sobraram', wide: true, bodyRaw:
  col(P('São os preços que nenhuma convenção testada explica.')
    + P('Os ' + K('topn') + ' maiores, em reais por título:'))
  + TOP_TABLE
  + col(P('“Compra” é o preço para o investidor comprar; “venda”, para vender. A leitura da última coluna está guardada no registro e não foi usada para decidir. O pagamento de juros é de cerca de ' + K('coupon') + ' por título.')
    + (NAMED.length ? P(NAMED.length > 1 ? 'Dois casos pedem nota à parte:' : 'Um caso pede nota à parte:') + C.plainList(NAMED) : '')) }).replace('<h2>Os ' + plain('off') + ' que sobraram</h2>', '<h2>Os ' + K('off') + ' que sobraram</h2>'));

const MONEY_TABLE = C.table({ cols: [{ h: 'Caso' }, { h: 'Por título' }, { h: 'Por R$ 1.000 aplicados' }, { h: 'Sentido' }],
  rows: TOP.map((r, i) => { const p = 'top' + (i + 1); return [{ raw: K(p + '.title') + ', ' + K(p + '.date') }, { raw: K(p + '.diff') }, { raw: K(p + '.per1000') }, { raw: 'publicado ' + K(p + '.dir') + ' da regra' }]; }) });
B.push(C.section({ title: 'E quanto isso vale em dinheiro?', wide: true, bodyRaw:
  col(P('Por título, a diferença vai de ' + K('min.diff') + ' a ' + K('max.diff') + '. Nos ' + K('topn') + ' maiores:'))
  + MONEY_TABLE
  + col(P('A tabela mostra tamanho e sentido. Não diz quem ganhou nem quem deixou de ganhar.')
    + P('Para saber quanto dinheiro passou por esses preços, falta um dado: o volume negociado a cada preço publicado. O Tesouro publica o volume diário de <a href="https://www.tesourotransparente.gov.br/ckan/dataset/vendas-do-tesouro-direto">vendas</a> e de <a href="https://www.tesourotransparente.gov.br/ckan/dataset/resgates-do-tesouro-direto">recompras</a>, mas não o liga ao preço da manhã, que foi o conferido. Com esse dado, a mesma máquina calcula o total exato.')) }));

B.push(C.section({ title: 'Por que isso é um primeiro sinal', bodyRaw:
  P('Este relatório não é sobre o Tesouro. É sobre um método, e o Tesouro foi o primeiro teste com dinheiro de verdade. Ele mostrou quatro coisas:')
  + C.plainList([
    { b: 'A máquina reproduz um sistema oficial em escala.', raw: 'Recalculou ' + QUASE + K('years') + ' anos de preços e chegou ao centavo em ' + K('nine') + ' de cada ' + K('ten') + ' casos.' },
    { b: 'Ela encontra onde a prática se afasta da regra escrita,', text: 'e prova exatamente onde e quanto.' },
    { b: 'Ela não chuta.', text: 'Quando falta dado, diz “faltam dados”. Quando não consegue explicar, diz que não consegue, sem acusar ninguém.' },
    { b: 'Qualquer pessoa pode refazer a conta.', text: 'O relatório técnico traz o verificador e o passo a passo.' }
  ])
  + P('Um balanço de empresa coloca a mesma pergunta: os números publicados obedecem às regras que a própria empresa diz seguir? Aqui, a diferença vai de centavos a dezenas de reais por título. Numa empresa, uma diferença dessas pode ser o primeiro sinal de uma republicação de resultados.') }));

B.push(C.section({ title: 'O próximo passo', bodyRaw: P(C.esc(NEXT_STEP)) }));

B.push(C.section({ title: 'Com honestidade: o que este trabalho não afirma', wide: true, bodyRaw:
  col(C.plainList([
    { text: 'Não afirma que o Tesouro errou. Afirma que, nesses casos, o preço publicado difere do valor dado pela regra publicada.' },
    { text: 'Não afirma que algum investidor teve prejuízo.' },
    { text: 'As taxas do dia foram tomadas como corretas. O que foi verificado é a conta da taxa até o preço.' },
    { raw: 'A primeira rodada contava ' + K('old.off') + ' preços que não fechavam. Em ' + K('fix.n') + ' deles, o dado incompleto era da própria máquina. Refeitos, ' + K('fix.con') + ' caem dentro da margem e ' + K('fix.rep') + ' batem no centavo. A correção está registrada, com data.' },
    { text: 'Algumas convenções foram acrescentadas depois de olhar os dados. A tabela abaixo mostra quais foram registradas antes da rodada, quais vieram depois e quantos preços cada uma explica.' }
  ]))
  + '<div class="col sec-head tc-sub"><h3>Hipóteses: antes e depois de ver os dados</h3></div>'
  + C.table({ cols: HT.cols, rows: HT.rows })
  + col(P('As regras foram escritas antes da rodada. Cada mudança posterior ficou datada, e a tabela a chama de emenda. Um mesmo preço pode ser explicado por mais de uma convenção, por isso as linhas não somam.')
    + P('O Tesouro Selic entrou numa segunda fase, registrada antes de qualquer preço dele ser conferido. Uma convenção acrescentada depois é uma leitura da história, e não um teste às cegas.')) }));

B.push(C.section({ title: 'Para ir mais fundo', bodyRaw: C.plainList([
  { raw: 'Relatório técnico completo (em inglês): <a href="pu-verificado.html" hreflang="en">PU Verificado</a>. O <a href="../instruments/pu/" hreflang="en">verificador</a> roda no navegador e refaz a conta de qualquer preço.' },
  { raw: 'Código e dados: o <a href="' + C.escAttr(GITHUB) + '">repositório público</a>, o <a href="../certs/pu-ledger.json">registro com todos os resultados</a> e as <a href="' + C.escAttr(GITHUB + '/blob/main/corpus/pu/preregistration.json') + '">regras escritas antes da rodada</a>, com as emendas.' },
  { raw: 'Fonte dos preços: <a href="https://www.tesourotransparente.gov.br/ckan/dataset/taxas-dos-titulos-ofertados-pelo-tesouro-direto">Tesouro Transparente</a>, dados abertos do Tesouro Nacional.' }
]) }));

B.push(C.section({ title: 'Mini-glossário', bodyRaw: C.plainList([
  { b: 'LTN:', text: 'título prefixado sem juros no meio do caminho; paga tudo no vencimento.' },
  { b: 'NTN-F:', text: 'título prefixado que paga juros a cada seis meses.' },
  { b: 'LFT (Tesouro Selic):', text: 'título que acompanha a taxa Selic.' },
  { b: 'PU (preço unitário):', text: 'o preço de um título.' },
  { b: 'Liquidação:', text: 'o dia em que o dinheiro e o título efetivamente trocam de mãos.' },
  { b: 'Dia útil:', text: 'dia em que o mercado funciona; a contagem de dias úteis entra direto no preço.' },
  { b: 'Convenção de liquidação:', text: 'a regra prática de qual dia conta como dia da liquidação.' }
]) }));

B.push(C.section({ title: 'Contato', id: 'contato', bodyRaw:
  P('Fale comigo: <a href="mailto:' + CT.MAIL + '">' + C.esc(CT.MAIL) + '</a>.')
  + P(CT.trigger({ raw: 'Escrever uma mensagem', cls: 'ccd-btn' })) }));

const foot = '<p>' + C.esc('Gerado por tools/build-report-tesouro-conferido.js a partir de certs/pu-ledger.json (' + L.generated + ') e de corpus/pu/preregistration.json. Cada número da página é relido do registro por tools/check-tesouro-conferido.js antes de a página ser escrita.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-tesouro-conferido.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-tesouro-conferido.png', alt: require(path.join(ROOT, 'tools', 'build-og-report.js')).alt('tesouro-conferido') } : undefined;
const html = TPL.render({ title: HEADLINE, bodyRaw: B.join('\n\n'), footRaw: foot, path: '/reports/tesouro-conferido.html', lang: 'pt-BR', og,
  /* three gaps the template leaves to the page: under the hero number, under the legend, above the table's own heading (tokens only) */
  cssRaw: '.tc-lead{margin-top:var(--s-7)}\n.tc-key .w-legend{margin-bottom:var(--s-6)}\n.tc-sub{margin-top:var(--s-7)}',
  desc: 'Os preços de LTN, NTN-F e Tesouro Selic publicados pelo Tesouro Direto desde ' + plain('year.first') + ', recalculados um por um pela regra oficial, com conta exata: ' + plain('n') + ' preços, ' + plain('rep.pct2')
    + ' batem no centavo e ' + plain('off') + ' não fecham com nenhuma regra testada. Versão em português, para não especialistas.' });

/* the proof check, before a byte is written: the page as built against the record, by code this builder does not share */
const verdict = CHECK.check(html, { L, PRE, titles: TITLES });
if (verdict.errors.length) die('the page disagrees with its record (tools/check-tesouro-conferido.js):\n  ' + verdict.errors.slice(0, 20).join('\n  '));
const unused = Object.keys(VAL).filter((k) => !html.includes('data-pu="' + k + '"') && !['refused', 'rep.pct0'].includes(k) && !/^hyp\./.test(k));
fs.writeFileSync(path.join(ROOT, 'reports', 'tesouro-conferido.html'), html);
console.log('reports/tesouro-conferido.html written · ' + plain('n') + ' preços · ' + plain('rep.pct2') + ' batem no centavo · ' + plain('off') + ' não fecham · ' + verdict.notes.join(' · ')
  + (unused.length ? ' · values computed and not printed: ' + unused.join(', ') : ''));
