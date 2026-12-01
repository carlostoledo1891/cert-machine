/* home.js — the home page's components: markup, rules and the one script, as (data) -> string.
   design/ · cert-machine · 2026-12-01 (the 2026-11-11 components are in the history before this date)

   WHY. The operator, 1 Dec 2026: the home page (13 sections, ~1,350 words) was too dense and its copy almost
   unreadable. He asked for three parts in the visual language of /instruments/interferometer/ — the light ground,
   fine dotted and dashed lines, small mono labels, a left text column with a mono kicker, a two-to-three-line
   headline, one italic sentence, a short paragraph and a stat strip at the bottom left, the red × only where something
   breaks — under about two hundred words before the cards. The page that uses these pieces is tools/home-page.js: it
   reads every number from its record and hands these functions data. None of them reads a file or holds a number that
   belongs to the work.

     hero      ONE DRAWING OF A REAL DECIDED CLAIM as the set of answers the evidence allows, one record per page load
               (the panels are stacked in one grid cell and only their visibility changes, so the rotation moves
               nothing). Per panel: a kicker (the claim and its date), one italic sentence, a link to the check, and the
               figure: at a glance the claim and the evidence meet; up close they part. The printed claim is a DASHED
               line (computed: someone printed it), the claimed region a dashed arrow, the evidence an EXTENT — a
               stippled band with solid edges (decided) — and the witness × sits where the claim breaks, only there.
     answers   the three answers, each with its tiny mark in the same line language
     steps     three steps in a row
     cards     the flagship reports, each with its verdict words and one line; the latest line above them
     credits   one quiet line for the footer

   THE BAND IS NOT DOTTED, ITS BODY IS STIPPLED. The brief drew "our proved enclosure as a dotted band". In the house
   grammar (playground/warrant.js, design/WARRANT.md) a dotted STROKE means "chosen" and a decided quantity is solid; an
   enclosure is an EXTENT, whose body carries a quantity and whose standing is carried by its edges. So the band's edges
   are solid (decided) and its body is filled with a fine dot texture: it reads as the dotted band the operator drew and
   says what the grammar requires. A band narrower than the drawing can show (an enclosure 10⁻³⁰ wide) is drawn at the
   least width that stays visible, and the figure's text alternative says so.

   NO LAYOUT SHIFT. The hero's panels share one grid cell, so the hero is as tall as its tallest panel whichever is
   shown; the panel is picked by a script placed right after the hero's markup, before the first paint; no element
   changes size after load. tools/check-home.js measures it.

   THE ONE RED (WARRANT rule 5): the × in a figure where the claim breaks, and the × beside "Refuted" in the answers'
   key. Never a fill, never a verdict colour.

   The rules use the template's tokens only (tools/check-style.js counts literals). A text block on this page is held
   to three lines: the build refuses a block over its character budget (BUDGET below) and tools/check-home.js counts
   the lines in Chrome at 1440 and 390.                                                                         MIT */
'use strict';

const C = require('./components.js');
const G = require('./grammar.js');
const W = require('../playground/warrant.js');

const esc = C.esc;

/* THE COPY RULE, as characters (the operator, 2026-12-01: at most three lines per text block on the home page). Each
   class of block has a budget its narrowest column can set in three lines at 390 px; the build refuses a longer one
   and tools/check-home.js counts the real lines in Chrome. */
const BUDGET = { kicker: 60, h1: 64, italic: 110, para: 118, strip: 40, h2: 44, answer: 110, step: 110, cardTitle: 84, cardLine: 120, latest: 120, close: 150, label: 26 };
function fit(kind, text) {
  const t = String(text).replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, 'x').replace(/\s+/g, ' ').trim();
  if (!BUDGET[kind]) throw new Error('home: no budget for ' + kind);
  if (t.length > BUDGET[kind]) throw new Error('home: a ' + kind + ' block is ' + t.length + ' characters, over its three-line budget of ' + BUDGET[kind] + ': "' + t + '"');
  return text;
}

/* ---- THE DRAWING ---------------------------------------------------------------------------------------------
   One claim against its evidence on two number lines. VB is the viewBox; the fine axis maps the span from the lower
   of the two marks to the higher onto 30 %…70 % of the width, and the coarse axis shows the same window at a thirtieth
   of that scale, so at a glance the two marks meet. */
const VB = { w: 600, h: 240, coarse: 26, funnel: 64, arrow: 98, top: 86, band0: 116, axis: 196, gap: 222 };
const ZOOM = 30;
function geometry({ claim, band }) {
  const lo = Math.min(claim, band[0]), hi = Math.max(claim, band[1]), span = hi - lo;
  if (!(span > 0)) throw new Error('home.figure: the claim and its evidence do not differ');
  const x0 = lo - 0.75 * span, x1 = hi + 0.75 * span;
  const X = (v) => (v - x0) / (x1 - x0) * VB.w;
  return { X, at: (v) => X(v) / VB.w };
}
const f1 = (v) => (Math.round(v * 10) / 10).toFixed(1);
/* a label on the drawing: HTML over the figure, placed by a datum (--x, a fraction of the width), anchored at its
   start, middle or end, set in a row above or below the drawing. Its value is a W.val / W.value span, so
   tools/check-marks.js re-reads it from its record. */
function label({ at, anchor, k, vRaw }) {
  fit('label', k); fit('label', vRaw);
  return '<span class="hx-lab ' + anchor + '" data-x="' + Math.round(at * 10000) + '"><span class="k">' + esc(k) + '</span><span class="v">' + vRaw + '</span></span>';
}

/* p: { i, claim: number, claimRaw, claimK, dir: 'ge', band: [lo, hi], bandLabels: [{ at: 'lo'|'hi', k, vRaw, row }],
        breaks: bool, gap: { k, vRaw } | null, alt, record, verdictRaw, legend } */
function figure(p) {
  const g = geometry(p), X = g.X, cx = X(p.claim);
  let b0 = X(p.band[0]), b1 = X(p.band[1]);
  const MIN = 3;
  const narrow = b1 - b0 < MIN;
  if (narrow) { const m = (b0 + b1) / 2; b0 = m - MIN / 2; b1 = m + MIN / 2; }
  /* outward: an edge is never drawn inside the value it marks */
  b0 = Math.floor(b0 * 10) / 10; b1 = Math.ceil(b1 * 10) / 10;
  const id = 'hx-dots-' + p.i;
  const comp = (w) => W.attrs(W.COMPUTED, { width: w });
  const dec = (w) => W.attrs(W.DECIDED, { width: w });
  const guide = 'stroke="var(--ink-5)" stroke-width="1" stroke-dasharray="' + G.GUIDE + '" fill="none"';
  const o = [];
  o.push('<svg class="hx-svg" viewBox="0 0 ' + VB.w + ' ' + VB.h + '" role="img" aria-label="' + C.escAttr(p.alt) + '">');
  o.push('<defs><pattern id="' + id + '" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="2.5" cy="2.5" r="0.9" fill="var(--ink-3)"/></pattern></defs>');
  /* at a glance: the coarse axis, the window the fine axis magnifies, and the two marks, which meet */
  const cm = VB.w / 2, half = VB.w / ZOOM / 2, cc = cm - half + (cx / VB.w) * 2 * half, cb = cm - half + ((b0 + b1) / 2 / VB.w) * 2 * half;
  o.push('<line x1="0" y1="' + VB.coarse + '" x2="' + VB.w + '" y2="' + VB.coarse + '" stroke="var(--ink-4)" stroke-width="1"/>');
  o.push('<rect x="' + f1(cm - half) + '" y="' + (VB.coarse - 10) + '" width="' + f1(2 * half) + '" height="20" ' + guide + '/>');
  o.push('<line x1="' + f1(cb) + '" y1="' + (VB.coarse - 7) + '" x2="' + f1(cb) + '" y2="' + (VB.coarse + 7) + '" ' + dec(1.6) + '/>');
  o.push('<line x1="' + f1(cc) + '" y1="' + (VB.coarse - 7) + '" x2="' + f1(cc) + '" y2="' + (VB.coarse + 7) + '" ' + comp(1.2) + '/>');
  /* the zoom: two guide lines from the window to the ends of the fine axis */
  o.push('<line x1="' + f1(cm - half) + '" y1="' + (VB.coarse + 10) + '" x2="0" y2="' + VB.funnel + '" ' + guide + '/>');
  o.push('<line x1="' + f1(cm + half) + '" y1="' + (VB.coarse + 10) + '" x2="' + VB.w + '" y2="' + VB.funnel + '" ' + guide + '/>');
  /* the lens: the top of the magnified view, where the two guide lines land */
  o.push('<line x1="0" y1="' + VB.funnel + '" x2="' + VB.w + '" y2="' + VB.funnel + '" ' + guide + '/>');
  /* up close: the fine axis and its ticks */
  o.push('<line x1="0" y1="' + VB.axis + '" x2="' + VB.w + '" y2="' + VB.axis + '" stroke="var(--ink-4)" stroke-width="1"/>');
  for (let t = 0; t <= 20; t++) o.push('<line x1="' + (t * 30) + '" y1="' + VB.axis + '" x2="' + (t * 30) + '" y2="' + (VB.axis + (t % 5 ? 3 : 6)) + '" stroke="var(--ink-5)" stroke-width="1"/>');
  /* the evidence: every value it allows, as an extent (a stippled body, solid edges) */
  o.push('<rect x="' + f1(b0) + '" y="' + VB.band0 + '" width="' + f1(b1 - b0) + '" height="' + (VB.axis - VB.band0) + '" fill=' + (narrow ? '"var(--ink-3)"' : '"url(#' + id + ')"') + '/>');
  o.push('<line x1="' + f1(b0) + '" y1="' + (VB.band0 - 6) + '" x2="' + f1(b0) + '" y2="' + VB.axis + '" ' + dec(1.6) + '/>');
  o.push('<line x1="' + f1(b1) + '" y1="' + (VB.band0 - 6) + '" x2="' + f1(b1) + '" y2="' + VB.axis + '" ' + dec(1.6) + '/>');
  /* the claim: the printed value, dashed, and the region it claims, a dashed arrow */
  if (p.dir !== 'ge') throw new Error('home.figure: only a claimed lower bound (≥) is drawn');
  o.push('<line x1="' + f1(cx) + '" y1="' + VB.top + '" x2="' + f1(cx) + '" y2="' + VB.axis + '" ' + comp(2) + '/>');
  o.push('<line x1="' + f1(cx) + '" y1="' + VB.arrow + '" x2="' + (VB.w - 10) + '" y2="' + VB.arrow + '" ' + comp(1.6) + '/>');
  o.push('<path d="M' + (VB.w - 12) + ',' + (VB.arrow - 5) + 'L' + VB.w + ',' + VB.arrow + 'L' + (VB.w - 12) + ',' + (VB.arrow + 5) + '" fill="none" stroke="var(--ink-2)" stroke-width="1.6"/>');
  /* the gap, bracketed under the axis */
  const gL = Math.min(cx, p.claim < p.band[0] ? b0 : b1), gR = Math.max(cx, p.claim < p.band[0] ? b0 : b1);
  o.push('<path d="M' + f1(gL) + ',' + (VB.gap - 5) + 'V' + VB.gap + 'H' + f1(gR) + 'V' + (VB.gap - 5) + '" ' + guide + '/>');
  /* where the claim breaks: the witness ×, on the claim where it meets the axis, and nowhere else */
  if (p.breaks) o.push(W.witnessMark(cx, VB.axis, { size: 8, width: 2.6 }));
  o.push('</svg>');
  const claimAnchor = p.claim > p.band[1] ? 'start' : 'end';
  const top = [label({ at: g.at(p.claim), anchor: claimAnchor, k: p.claimK, vRaw: p.claimRaw })];
  const bottom = [];
  for (const bl of p.bandLabels) {
    const at = g.at(bl.at === 'lo' ? p.band[0] : p.band[1]);
    (bl.row === 'top' ? top : bottom).push(label({ at, anchor: bl.anchor, k: bl.k, vRaw: bl.vRaw }));
  }
  if (p.gap) bottom.push(label({ at: (g.at(p.claim) + g.at(p.claim < p.band[0] ? p.band[0] : p.band[1])) / 2, anchor: 'mid', k: p.gap.k, vRaw: p.gap.vRaw }));
  return '<figure class="hx-fig" data-k="' + p.i + '"' + (p.breaks ? ' data-breaks' : '') + '>'
    + '<div class="hx-row top">' + top.join('') + '</div>'
    + o.join('')
    + '<div class="hx-row bot">' + bottom.join('') + '</div>'
    + '<figcaption data-record="' + C.escAttr(p.record) + '">' + p.verdictRaw + '<span>' + esc(fit('italic', p.legend)) + '</span></figcaption>'
    + '</figure>';
}

/* the hero. panels: [{ kicker, italic, href, go, fig }], h1: [line, line], para, strip: [{ k, vRaw }] */
function hero({ panels, h1, para, strip }) {
  if (panels.length < 2 || panels.length > 4) throw new Error('home.hero: three or four records rotate');
  if (strip.length !== 3) throw new Error('home.hero: one strip of three numbers');
  const kick = panels.map((p, i) => '<p class="hx-k" data-k="' + i + '">' + esc(fit('kicker', p.kicker)) + '</p>').join('');
  const say = panels.map((p, i) => '<div class="hx-say" data-k="' + i + '"><p class="hx-i">' + esc(fit('italic', p.italic)) + '</p>'
    + '<a class="hx-go" href="' + C.escAttr(p.href) + '">' + esc(p.go) + '</a></div>').join('');
  fit('h1', h1.join(' '));
  return '<section class="hx" id="hero" data-n="' + panels.length + '">'
    + '<div class="hx-t"><div class="hx-stack">' + kick + '</div>'
    + '<h1>' + h1.map((l) => '<span>' + esc(l) + '</span>').join(' ') + '</h1>'
    + '<div class="hx-stack">' + say + '</div>'
    + '<p class="hx-p">' + esc(fit('para', para)) + '</p></div>'
    /* the page's one hero (design/heroes.json): its first panel is the first in the markup, so the first × a reader
       meets is that figure's own (tools/check-wiring.js); tools/home-page.js puts a record that breaks first */
    + '<div class="hx-stack hx-figs" data-hero>' + panels.map((p) => figure(p.fig)).join('') + '</div>'
    + '<dl class="hx-rd">' + strip.map((s) => '<div><dt>' + esc(fit('strip', s.k)) + '</dt><dd>' + fit('strip', s.vRaw) + '</dd></div>').join('') + '</dl>'
    + '</section>'
    /* the pick, before the first paint: one panel per page load; ?hero=k shows panel k (for a link, and for the gate) */
    + '<script>(function(){var h=document.getElementById("hero"),n=+h.getAttribute("data-n"),q=/[?&]hero=(\\d+)/.exec(location.search);'
    + 'h.setAttribute("data-i",String(q?(+q[1])%n:Math.floor(Math.random()*n)))})();</script>';
}

/* ---- THE THREE ANSWERS, each with its tiny mark in the figure's line language ------------------------------------ */
function mark(kind, i) {
  const comp = W.attrs(W.COMPUTED, { width: 1.2 }), dec = W.attrs(W.DECIDED, { width: 1.4 });
  const axis = '<line x1="0" y1="16" x2="64" y2="16" stroke="var(--ink-4)" stroke-width="1"/>';
  const band = (a, b) => '<rect x="' + a + '" y="6" width="' + (b - a) + '" height="10" fill="url(#hx-mk-' + i + ')"/><line x1="' + a + '" y1="4" x2="' + a + '" y2="16" ' + dec + '/><line x1="' + b + '" y1="4" x2="' + b + '" y2="16" ' + dec + '/>';
  const dots = '<pattern id="hx-mk-' + i + '" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="0.6" fill="var(--ink-3)"/></pattern>';
  const hatch = '<pattern id="hx-mh-' + i + '" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" stroke="var(--ink-4)" stroke-width="1"/></pattern>';
  const tick = (x) => '<line x1="' + x + '" y1="2" x2="' + x + '" y2="16" ' + comp + '/>';
  let body;
  if (kind === 'CERTIFIED') body = tick(18) + band(34, 50);
  else if (kind === 'REFUTED') body = band(10, 24) + tick(44) + W.witnessMark(44, 16, { size: 4, width: 2 });
  else if (kind === 'REFUSED') body = tick(18) + '<rect class="w-void" x="30" y="5" width="26" height="11" fill="url(#hx-mh-' + i + ')"/>';
  else throw new Error('home.mark: not an answer: ' + kind);
  return '<svg class="hx-mk" viewBox="0 0 64 20" aria-hidden="true"><defs>' + dots + hatch + '</defs>' + axis + body + '</svg>';
}
/* items: [{ word, text }] in the order CERTIFIED, REFUTED, REFUSED; steps: [{ title, text }] */
function explain({ title, items, steps }) {
  if (items.map((x) => x.word).join() !== 'CERTIFIED,REFUTED,REFUSED') throw new Error('home.explain: the three answers, in order');
  if (steps.length !== 3) throw new Error('home.explain: three steps');
  return '<section class="hx-ex" id="answers"><h2>' + esc(fit('h2', title)) + '</h2>'
    + '<div class="hx-3">' + items.map((it, i) => '<div class="hx-a">' + mark(it.word, i)
      + '<h3>' + (it.word === 'REFUTED' ? W.witness('the key of the witness mark: where a claim breaks') + ' ' : '') + esc(it.word.charAt(0) + it.word.slice(1).toLowerCase()) + '</h3>'
      + '<p>' + esc(fit('answer', it.text)) + '</p></div>').join('') + '</div>'
    + '<ol class="hx-3 hx-steps">' + steps.map((s, i) => '<li><span class="n">0' + (i + 1) + '</span><h3>' + esc(fit('cardTitle', s.title)) + '</h3><p>' + esc(fit('step', s.text)) + '</p></li>').join('') + '</ol>'
    + '</section>';
}

/* ---- THE CARDS ----------------------------------------------------------------------------------------------------
   latest: { date, title, href, verdict }; cards: [{ href, title, verdicts: [{ word, n }], line }]; all: { href, text } */
function cards({ latest, items, all }) {
  if (items.length !== 6) throw new Error('home.cards: six flagship reports');
  const chips = (vs) => vs.map((v) => C.tag(v.word) + (v.n ? '<span class="hx-n">' + esc(v.n) + '</span>' : '')).join('');
  return '<section class="hx-cards" id="reports">'
    + '<p class="hx-latest">' + fit('latest', '<span class="k">Latest</span><span>' + esc(latest.date) + '</span><a href="' + C.escAttr(latest.href) + '">' + esc(latest.title) + '</a>' + C.tag(latest.verdict)) + '</p>'
    + '<div class="hx-grid">' + items.map((c) => '<a class="hx-c" href="' + C.escAttr(c.href) + '"><h3>' + esc(fit('cardTitle', c.title)) + '</h3>'
      + '<div class="hx-v">' + chips(c.verdicts) + '</div><p>' + esc(fit('cardLine', c.line)) + '</p></a>').join('') + '</div>'
    + '<a class="hx-all" href="' + C.escAttr(all.href) + '">' + esc(all.text) + '</a>'
    + '</section>';
}

/* the close: the one description, word for word, the doors that moved off this page, each linked once, and the
   grammar's legend (a page that draws the grammar prints it: tools/check-wiring.js), derived from the page's own marks */
function close({ d1, links, pageRaw }) {
  return '<section class="hx-close"><p class="hx-d1">' + esc(fit('close', d1)) + '</p>'
    + '<p class="hx-links">' + links.map((l) => '<a href="' + C.escAttr(l.href) + '"' + (/^https?:\/\//.test(l.href) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(l.text) + '</a>').join('') + '</p>'
    + '<div class="hx-key"><p>How to read the lines</p>' + W.legendHtml({ compact: true, width: 1.6, from: pageRaw }) + '</div></section>';
}

/* the quiet credits line, for the footer: [{ href, raw }] */
function credits(items) {
  return '<p class="hx-cred"><span>Credits</span>' + items.map((c) => '<a href="' + C.escAttr(c.href) + '" target="_blank" rel="noopener">' + c.raw + '</a>').join('') + '</p>';
}

/* ---- THE RULES ------------------------------------------------------------------------------------------------- */
function css(n, bodyRaw) {
  /* each label's place, a rule per place used on the page (no style attribute: tools/check-style.js counts them) */
  const xs = [...new Set([...String(bodyRaw || '').matchAll(/class="hx-lab [a-z]+" data-x="(\d+)"/g)].map((m) => Number(m[1])))].sort((a, b) => a - b);
  const place = xs.map((x) => '.hx-lab[data-x="' + x + '"]{left:' + (x / 100) + '%}').join('\n');
  const show = Array.from({ length: n }, (_, k) => '.hx[data-i="' + k + '"] .hx-stack > [data-k]:not([data-k="' + k + '"])').join(',\n');
  return `
/* ---- the home page (design/home.js, 2026-12-01): the interferometer's language. Tokens only. ---- */
.page,.topnav-in{padding-left:var(--gutter);padding-right:var(--gutter)}
@media (max-width:680px){:root{--gutter:var(--s-4)}}
.page > section + section{margin-top:var(--s-9)}
.page a.hx-go,.page a.hx-c,.page a.hx-all,.page .hx-links a,.page .hx-latest a,.foot .hx-cred a{border-bottom:0}
.hx-k,.hx-rd dt,.hx-lab .k,.hx-latest .k,.hx-steps .n,a.hx-go,a.hx-all,.hx-links a,.hx-cred span{font-family:var(--f-mono);font-size:var(--text-eyebrow);
  letter-spacing:var(--track-eyebrow);text-transform:uppercase;color:var(--ink-4)}

/* the first screen: a text column, the drawing, the strip at the bottom left */
.hx{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);grid-template-areas:"t f" "s f";gap:var(--s-6) var(--s-8);
  align-items:start}
.hx-t{grid-area:t}
.hx-figs{grid-area:f;align-self:center}
.hx-rd{grid-area:s;align-self:end}
.hx-stack{display:grid}
.hx-stack > *{grid-area:1 / 1}
.hx:not([data-i]) .hx-stack > [data-k]:not([data-k="0"]),
${show}{visibility:hidden}
${place}
.hx-k{margin:0;text-transform:none;letter-spacing:var(--track-loose)}
.hx h1{margin:var(--s-4) 0 var(--s-4);font-size:var(--text-1);line-height:var(--leading-tight);letter-spacing:var(--track-display);
  font-weight:var(--weight-display);max-width:var(--title)}
.hx h1 span{display:block}
.hx-i{margin:0;font-style:italic;font-size:var(--text-3);line-height:var(--leading-snug);color:var(--ink-2);max-width:calc(var(--read) * .5)}
a.hx-go{display:inline-block;margin-top:var(--s-3);color:var(--ink)}
a.hx-go::after,a.hx-all::after{content:" \\2192"}
a.hx-go:hover,a.hx-all:hover,.hx-links a:hover{color:var(--ink-3)}
.hx-p{margin:var(--s-5) 0 0;font-size:var(--text-body);line-height:var(--leading-body);color:var(--ink-3);max-width:calc(var(--read) * .5)}
.hx-rd{display:flex;flex-wrap:wrap;gap:var(--s-3) var(--s-6);margin:0}
.hx-rd > div{display:flex;flex-direction:column;gap:var(--s-1)}
.hx-rd dd{margin:0;font-family:var(--f-mono);font-size:var(--text-small);color:var(--ink);font-variant-numeric:tabular-nums}

/* the drawing: the svg between two rows of labels, each label placed by its datum --x */
.hx-fig{margin:0}
.hx-svg{display:block;width:100%;height:auto;overflow:visible}
.hx-row{position:relative;height:calc(var(--text-eyebrow) * 2 * var(--leading-snug) + var(--s-2))}
.hx-row.top{margin-bottom:var(--s-1)}
.hx-row.bot{margin-top:var(--s-2)}
.hx-lab{position:absolute;top:0;display:flex;flex-direction:column;white-space:nowrap;line-height:var(--leading-snug)}
.hx-lab.end{transform:translateX(-100%);text-align:right}
.hx-lab.mid{transform:translateX(-50%);text-align:center}
.hx-lab .v{font-family:var(--f-mono);font-size:var(--text-eyebrow);font-style:italic;color:var(--ink-2)}
.hx-fig figcaption{margin-top:var(--s-4);
  font-size:var(--text-small);line-height:var(--leading-snug);color:var(--ink-3)}

/* the three answers and the three steps: one grid, the same three columns */
.hx-ex h2,.hx-cards h2{margin:0 0 var(--s-6);font-size:var(--text-2);line-height:var(--leading-snug);letter-spacing:var(--track-title);font-weight:var(--weight-title)}
.hx-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s-5) var(--s-7);margin:0;padding:0;list-style:none}
.hx-a h3,.hx-steps h3{margin:var(--s-3) 0 var(--s-2);font-size:var(--text-3);line-height:var(--leading-snug);font-weight:var(--weight-title);letter-spacing:var(--track-title)}
.hx-a p,.hx-steps p{margin:0;font-size:var(--text-body);line-height:var(--leading-body);color:var(--ink-3)}
.hx-mk{display:block;width:calc(var(--s-8) * 1.25);height:auto;overflow:visible}
.hx-steps{margin-top:var(--s-7);padding-top:var(--s-5);border-top:1px solid var(--rule)}
.hx-steps li{margin:0;padding:0}
.hx-steps li::before{content:none}
.hx-steps .n{display:block}

/* the cards */
.hx-latest{margin:0 0 var(--s-5);font-size:var(--text-small);color:var(--ink-3)}
.hx-latest > *{margin-right:var(--s-3)}
.hx-fig figcaption .tag{margin-right:var(--s-2)}
.hx-latest .k{color:var(--ink)}
.hx-latest a{color:var(--ink)}
.hx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s-6) var(--s-7)}
a.hx-c{display:flex;flex-direction:column;gap:var(--s-3);padding:var(--s-5) 0 0;border-top:1px solid var(--rule-strong);color:var(--ink);
  transition:border-color var(--dur-fast) var(--ease-out)}
a.hx-c:hover{border-top-color:var(--ink)}
a.hx-c:focus-visible{outline:2px solid var(--ink);outline-offset:var(--s-1)}
.hx-c h3{margin:0;font-size:var(--text-3);line-height:var(--leading-snug);font-weight:var(--weight-title);letter-spacing:var(--track-title)}
.hx-v{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-2)}
.hx-n{font-family:var(--f-mono);font-size:var(--text-eyebrow);color:var(--ink-3)}
.hx-c p{margin:0;font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-3)}
a.hx-all{display:inline-block;margin-top:var(--s-6);color:var(--ink)}

/* the close and the credits */
.hx-close{padding-top:var(--s-6);border-top:1px solid var(--rule)}
.hx-d1{margin:0;font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-3);max-width:var(--read)}
.hx-links{display:flex;flex-wrap:wrap;gap:var(--s-2) var(--s-5);margin:var(--s-4) 0 0}
.hx-links a{color:var(--ink)}
.hx-cred{margin:0 0 var(--s-3)}
.hx-cred > *{margin-right:var(--s-4)}
.hx-key{margin-top:var(--s-6)}
.hx-key > p{margin:0;font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-eyebrow);text-transform:uppercase;color:var(--ink-4)}
.hx-key .w-legend,.hx-key .w-legend.compact{margin-top:var(--s-3);max-width:none;grid-template-columns:repeat(auto-fill,minmax(0,17rem))}

@media (max-width:1000px){
  .hx{grid-template-columns:minmax(0,1fr);grid-template-areas:"t" "f" "s"}
  .hx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:680px){
  .hx-3,.hx-grid{grid-template-columns:minmax(0,1fr)}
  .hx-row{height:calc(var(--text-eyebrow) * 2 * var(--leading-snug) + var(--s-1))}
}
`;
}

module.exports = { BUDGET, fit, figure, hero, mark, explain, cards, close, credits, css, VB, ZOOM };
