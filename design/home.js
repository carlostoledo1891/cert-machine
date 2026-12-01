/* home.js — the home page's components: markup and rules, as (data) -> string.
   design/ · cert-machine · 2026-12-01 (the 2026-11-11 zoom and the reverted morning rebuild are in the history)

   WHY. The operator, 1 Dec 2026, after a rebuild whose headline was a riddle and whose hero put a number line in front
   of first-time visitors: "Why overcomplicate a marketing interface?" The home page is plain marketing now:

     hero     the headline he picked, one sentence a stranger understands in five seconds, one button and one quiet
              link, and one row of three proof numbers in plain words. No figure, no legend, no tagline.
     how      how it works, in three plain steps of at most two lines each
     cards    the six reports he picked: a small verdict word, a plain title, one line; then All reports
     close    one quiet credits line, the doors that moved off this page, and the one description (D1), small

   The page that uses these pieces is tools/home-page.js: it reads every number from its record and hands these
   functions data. None of them reads a file or holds a number that belongs to the work.

   THE NUMBERS CARRY THEIR RECORD, NOT THE GRAMMAR. A proof number is a plain span with its record address (data-rec,
   data-fmt, data-w), so tools/check-marks.js re-reads it from its record on every build; it does not carry the house
   line grammar's classes (w-val), which would put a "how to read the lines" legend on a page that draws no line.
   A decided value carries no visual mark in that grammar anyway: it is the voice the rest of the site is written in.

   THREE LINES A BLOCK (the operator, 2026-12-01). Each kind of text block has a character budget its narrowest column
   sets in three lines at 390 px (BUDGET); the build refuses a longer one, and tools/check-home.js counts the real
   line boxes in Chrome at 1440 and 390. The rules use the template's tokens only (tools/check-style.js counts
   literals).                                                                                                   MIT */
'use strict';

const C = require('./components.js');

const esc = C.esc;

const BUDGET = { h1: 40, sub: 110, button: 26, proofN: 8, proofK: 40, h2: 40, stepTitle: 30, step: 96, cardTitle: 70, cardLine: 110, credit: 80, link: 30, d1: 150 };
function fit(kind, text) {
  const t = String(text).replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, 'x').replace(/\s+/g, ' ').trim();
  if (!BUDGET[kind]) throw new Error('home: no budget for ' + kind);
  if (t.length > BUDGET[kind]) throw new Error('home: a ' + kind + ' block is ' + t.length + ' characters, over its budget of ' + BUDGET[kind] + ': "' + t + '"');
  return text;
}
const ext = (href) => /^https?:\/\//.test(href) ? ' target="_blank" rel="noopener"' : '';

/* the hero. h1: the headline (a word joined by a hyphen is kept on one line); sub: one sentence; primary and secondary:
   { href, text }; proof: three { nRaw, kRaw } — nRaw a number span from the builder, kRaw its plain label */
function hero({ h1, sub, primary, secondary, proof }) {
  if (proof.length !== 3) throw new Error('home.hero: one row of three proof numbers');
  fit('h1', h1);
  const head = esc(h1).replace(/(\S+-\S+)/g, '<span class="nw">$1</span>');
  return '<section class="hx" id="hero">'
    + '<h1>' + head + '</h1>'
    + '<p class="hx-sub">' + esc(fit('sub', sub)) + '</p>'
    + '<p class="hx-cta"><a class="hx-btn" href="' + C.escAttr(primary.href) + '">' + esc(fit('button', primary.text)) + '</a>'
    + '<a class="hx-link" href="' + C.escAttr(secondary.href) + '">' + esc(fit('button', secondary.text)) + '</a></p>'
    + '<dl class="hx-proof">' + proof.map((p) => '<div><dt>' + fit('proofK', p.kRaw) + '</dt><dd>' + fit('proofN', p.nRaw) + '</dd></div>').join('') + '</dl>'
    + '</section>';
}

/* how it works: three { title, text } steps and one link to the full method */
function how({ title, steps, more }) {
  if (steps.length !== 3) throw new Error('home.how: three steps');
  return '<section class="hx-how" id="how"><h2>' + esc(fit('h2', title)) + '</h2>'
    + '<ol class="hx-steps">' + steps.map((s, i) => '<li><span class="n">0' + (i + 1) + '</span><h3>' + esc(fit('stepTitle', s.title)) + '</h3>'
      + '<p>' + esc(fit('step', s.text)) + '</p></li>').join('') + '</ol>'
    + '<a class="hx-more" href="' + C.escAttr(more.href) + '">' + esc(fit('link', more.text)) + '</a>'
    + '</section>';
}

/* the cards: six { href, title, verdicts: [{ word, n }], note, line }, then the link to all reports */
function cards({ title, items, all }) {
  if (items.length !== 6) throw new Error('home.cards: six flagship reports');
  const chips = (c) => c.verdicts.map((v) => C.tag(v.word) + (v.n ? '<span class="hx-n">' + esc(v.n) + '</span>' : '')).join('')
    + (c.note ? '<span class="hx-n">' + esc(c.note) + '</span>' : '');
  return '<section class="hx-cards" id="reports"><h2>' + esc(fit('h2', title)) + '</h2>'
    + '<div class="hx-grid">' + items.map((c) => '<a class="hx-c" href="' + C.escAttr(c.href) + '">'
      + '<span class="hx-v">' + chips(c) + '</span>'
      + '<h3>' + esc(fit('cardTitle', c.title)) + '</h3><p>' + esc(fit('cardLine', c.line)) + '</p></a>').join('') + '</div>'
    + '<a class="hx-more" href="' + C.escAttr(all.href) + '">' + esc(fit('link', all.text)) + '</a>'
    + '</section>';
}

/* the close: one quiet credits line ([{ href, raw }]), the doors that moved off this page ([{ href, text }]), and the
   one description, word for word, small */
function close({ credits, links, d1 }) {
  return '<section class="hx-close">'
    + '<p class="hx-cred"><span class="k">Credits</span>' + credits.map((c) => '<a href="' + C.escAttr(c.href) + '"' + ext(c.href) + '>' + fit('credit', c.raw) + '</a>').join('') + '</p>'
    + '<p class="hx-links">' + links.map((l) => '<a href="' + C.escAttr(l.href) + '"' + ext(l.href) + '>' + esc(fit('link', l.text)) + '</a>').join('') + '</p>'
    + '<p class="hx-d1">' + esc(fit('d1', d1)) + '</p>'
    + '</section>';
}

/* ---- THE RULES ------------------------------------------------------------------------------------------------- */
function css() {
  return `
/* ---- the home page (design/home.js, 2026-12-01): plain marketing. Tokens only. ---- */
.page,.topnav-in{padding-left:var(--gutter);padding-right:var(--gutter)}
@media (max-width:680px){:root{--gutter:var(--s-4)}}
.page > section + section{margin-top:var(--s-9);padding-top:var(--s-8);border-top:1px solid var(--rule)}
.page a.hx-btn,.page a.hx-link,.page a.hx-more,.page a.hx-c,.page .hx-close a{border-bottom:0}
.hx-steps .n,a.hx-more,.hx-cred .k,.hx-n{font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-eyebrow);
  text-transform:uppercase;color:var(--ink-4)}

/* the first screen: the headline, one sentence, one button and one quiet link, the three proof numbers */
.hx{padding-top:var(--s-3)}
.hx h1{margin:0;font-size:var(--text-display);line-height:var(--leading-tight);letter-spacing:var(--track-display);
  font-weight:var(--weight-display);max-width:12em}
.hx h1 .nw{white-space:nowrap}
.hx-sub{margin:var(--s-5) 0 0;font-size:calc(var(--text-3) * 1.15);line-height:var(--leading-body);color:var(--ink-3);max-width:32em}
.hx-cta{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-3) var(--s-6);margin:var(--s-6) 0 0}
a.hx-btn{display:inline-flex;align-items:center;padding:var(--s-3) var(--s-5);border:1px solid var(--ink);border-radius:var(--radius-pill);
  background:var(--ink);color:var(--paper);font-weight:var(--weight-title);font-size:var(--text-body);line-height:var(--leading-snug);
  transition:background var(--dur-fast) var(--ease-out),border-color var(--dur-fast) var(--ease-out)}
a.hx-btn:hover{background:var(--ink-2);border-color:var(--ink-2)}
a.hx-btn:focus-visible,a.hx-link:focus-visible,a.hx-c:focus-visible{outline:2px solid var(--ink);outline-offset:var(--s-1)}
a.hx-link{color:var(--ink);font-size:var(--text-body);line-height:var(--leading-snug)}
a.hx-link::after,a.hx-more::after{content:" \\2192"}
a.hx-link:hover,a.hx-more:hover,.hx-close a:hover{color:var(--ink-3)}
.hx-proof{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s-5) var(--s-7);margin:var(--s-8) 0 0;padding-top:var(--s-5);
  border-top:1px solid var(--rule)}
.hx-proof > div{display:flex;flex-direction:column-reverse;justify-content:flex-end;gap:var(--s-1)}
.hx-proof dd{margin:0;font-size:var(--text-1);line-height:var(--leading-tight);letter-spacing:var(--track-title);font-weight:var(--weight-display);
  color:var(--ink);font-variant-numeric:tabular-nums}
.hx-proof dt{font-size:var(--text-body);line-height:var(--leading-snug);color:var(--ink-3)}

/* how it works */
.hx-how h2,.hx-cards h2{margin:0 0 var(--s-6);font-size:var(--text-1);line-height:var(--leading-tight);letter-spacing:var(--track-display);
  font-weight:var(--weight-display)}
.hx-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s-5) var(--s-7);margin:0;padding:0;list-style:none}
.hx-steps li{margin:0;padding:0}
.hx-steps li::before{content:none}
.hx-steps .n{display:block}
.hx-steps h3{margin:var(--s-2) 0 var(--s-2);font-size:var(--text-2);line-height:var(--leading-snug);font-weight:var(--weight-title);letter-spacing:var(--track-title)}
.hx-steps p{margin:0;font-size:var(--text-body);line-height:var(--leading-body);color:var(--ink-3)}
a.hx-more{display:inline-block;margin-top:var(--s-6);color:var(--ink)}

/* the cards */
.hx-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:var(--s-6) var(--s-7)}
a.hx-c{display:flex;flex-direction:column;gap:var(--s-2);padding:var(--s-4) 0 0;border-top:1px solid var(--rule-strong);color:var(--ink);
  transition:border-color var(--dur-fast) var(--ease-out)}
a.hx-c:hover{border-top-color:var(--ink)}
.hx-v{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-2)}
.hx-c h3{margin:0;font-size:var(--text-3);line-height:var(--leading-snug);font-weight:var(--weight-title);letter-spacing:var(--track-title)}
.hx-c p{margin:0;font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-3)}

/* the close: credits, the doors that moved, the one description */
.hx-close p{margin:0;font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-3)}
.hx-close p + p{margin-top:var(--s-3)}
.hx-cred > *,.hx-links > *{margin-right:var(--s-5)}
.hx-close a{color:var(--ink)}
.hx-d1{max-width:var(--read)}

@media (max-width:1000px){
  .hx-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:680px){
  .hx{padding-top:0}
  .hx-proof,.hx-steps,.hx-grid{grid-template-columns:minmax(0,1fr)}
  .hx-proof{gap:var(--s-4)}
  .hx-proof > div{flex-direction:row-reverse;justify-content:flex-end;align-items:baseline;gap:var(--s-3)}
  .hx-proof dd{font-size:var(--text-2)}
}
`;
}

module.exports = { BUDGET, fit, hero, how, cards, close, css };
