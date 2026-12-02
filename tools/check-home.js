#!/usr/bin/env node
/* check-home.js — the home page holds its shape: plain marketing, four parts, three lines a block.
   tools/ · cert-machine · 2026-12-01 (the gates for the 2026-11-11 zoom and for the reverted morning rebuild are in
   the history before this date)

   THE BRIEF (the operator, 2026-12-01, after reverting a hero he found harder to read than the original: "Why
   overcomplicate a marketing interface?"): the hero is his headline, one plain sentence, one button and one quiet link,
   and one row of three proof numbers, with no chart, number line, legend or figure; then how it works in three steps of
   at most two lines each; then the six reports he picked; then a short credits line and the footer. At most three lines
   a text block, about 120 words before the cards, every number from a gated record, no commit hashes;
   mobile at 390 px with a 16 px gutter and no sideways scroll. tools/home-page.js and design/home.js build that page and
   refuse a block over its character budget; this file reads what was BUILT, in its bytes and in Chrome (design/cdp.js,
   real waits; 1440 and 390 wide, the phone by device-metrics emulation), and refuses drift:

     bytes     the hero, how it works, the cards and the close, in order and nothing else; the headline word for word;
               nothing drawn in the hero (no svg, canvas, img, figure, no data-hero) and no line grammar on the page (no
               w-val, no legend); one button to /contact/ and one quiet link to /reports/ in the hero; three proof
               numbers, three of them read from their records (data-rec, re-read by tools/check-marks.js); three steps;
               the operator's six cards in his order, each with a verdict word, a title and one line; one link to all
               reports; /verify/, /contact/ and the forecasts linked once each; no commit hash in the text
     lines     every text block in at most three lines, a step's sentence in at most two (the browser's own line boxes)
     words     the text a reader sees before the cards: at most WORDS
     fold      the button is on the first screen at both widths, and the proof numbers are at 1440
     layout    the load shifts the layout by at most LOAD_MAX; the theme switch shifts it by nothing; no sideways scroll; at
               390 the content's left edge is 16 px from the screen's

   RED CONTROLS: a planted page whose button grows a paragraph must measure a shift; a planted paragraph of four lines
   must be counted at four and refused; the page's bytes with an svg planted in the hero, with a seventh card, with the
   headline changed and with a second button must each be refused; a step set in three lines and a word count one over
   the budget must each be refused. Or the run fails.

   FACTS AND MEASURES (2026-12-02, tools/lib/verdict.js; the operator's decision: page-quality checks report, real
   faults block). FACT, exit 1: a layout shift above its bound (on load, under the theme switch), sideways scroll, the
   theme switch not switching, a script or tool failure, a red control that does not fire. MEASURE, exit 3, printed as
   `note`: the headline word for word, the button and the quiet link, the row of three proof numbers, the three steps,
   the six cards, their order and their anatomy, the lines per block, the word budget before the cards, no commit hash
   in the text. NOT IN THAT RULING AND KEPT AS FACTS until the operator says otherwise (each is one letter below, F or
   M): the four parts in order and nothing else, nothing drawn in the hero, no hero figure declared, no line grammar on
   the page, the proof numbers' three record addresses, the one link to all reports, /verify/ /contact/ and the
   forecasts linked once each, the button (and at 1440 the proof numbers) on the first screen, the 16 px gutter at 390.
   REMOVED 2026-12-02: the "no Hacker News" check — the operator retired that rule on 2 Dec 2026 (it had no red control
   of its own here). Red controls added the same day: a changed headline alone and a seventh card alone must each read
   as a moved measure (exit 3) and never as a failure; a block over its lines and a word count over the budget likewise;
   a planted load shift, sideways scroll and theme shift must each read as a failure (exit 1); a clean reading as neither.

     node tools/check-home.js            0 holds · 3 a measure moved (a report) · 1 a fact, a control or the tool failed
     node tools/check-home.js --json     the same, and the measurements as one JSON line                          MIT */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const { withChrome, settle } = require(path.join(ROOT, 'design', 'cdp.js'));
const { H1, WORDS_BEFORE_CARDS } = require(path.join(ROOT, 'tools', 'home-page.js'));
const V = require('./lib/verdict');
/* an offence is a FACT (it blocks) or a MEASURE (it is reported): one letter where it is raised */
const F = (t) => ({ fact: true, t }), M = (t) => ({ fact: false, t });
const statusOf = (offs) => V.status(offs.filter((o) => o.fact).length, offs.filter((o) => !o.fact).length);
const PAGE = path.join(ROOT, 'site', 'index.html');
const LOAD_MAX = 0.01;
const WORDS = WORDS_BEFORE_CARDS, LINES = 3, STEP_LINES = 2, GUTTER = 16;
const VIEWS = [{ w: 1440, h: 900, mobile: false }, { w: 390, h: 844, mobile: true }];
/* the operator's six, in his order, 2026-12-01 */
const CARDS = ['grh-lean/', 'omega/', 'eth/', 'reports/twelve-blocks.html', 'reports/optconst-queue.html', 'vp-vnp/'];
const text = (h) => String(h).replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#39;/g, '\'')
  .replace(/&quot;/g, '"').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();

/* ---- the bytes ---------------------------------------------------------------------------------------------------- */
function bytesOffences(html) {
  const out = [];
  const body = (/<div class="page">([\s\S]*)<footer/.exec(html) || ['', ''])[1];
  const order = [...body.matchAll(/<section class="(hx|hx-how|hx-cards|hx-close)"/g)].map((m) => m[1]);
  if (order.join() !== 'hx,hx-how,hx-cards,hx-close' || (body.match(/<section\b/g) || []).length !== 4) out.push(M('the page is not the hero, how it works, the cards and the close, in that order and nothing else: ' + order.join(', ')));
  const hero = (/<section class="hx" id="hero">([\s\S]*?)<\/section>/.exec(body) || ['', ''])[1];
  const h1 = (/<h1>([\s\S]*?)<\/h1>/.exec(hero) || ['', ''])[1];
  if (text(h1) !== H1 || (body.match(/<h1\b/g) || []).length !== 1) out.push(M('the headline is not, word for word and once, "' + H1 + '": "' + text(h1) + '"'));
  if (/<(svg|canvas|img|figure|video|picture)\b/.test(hero)) out.push(M('something is drawn in the hero'));
  if (/\bdata-hero\b/.test(body)) out.push(M('the page declares a hero figure'));
  if (/class="[^"]*\bw-(val|legend|decided|computed|chosen|void)\b/.test(body)) out.push(M('the page carries the line grammar (a w-val or a legend)'));
  const btn = [...hero.matchAll(/<a class="hx-btn" href="([^"]+)">/g)].map((m) => m[1]), lnk = [...hero.matchAll(/<a class="hx-link" href="([^"]+)">/g)].map((m) => m[1]);
  if (btn.join() !== 'contact/' || lnk.join() !== 'reports/' || (body.match(/class="hx-btn"/g) || []).length !== 1) out.push(M('the hero does not carry one button to contact/ and one quiet link to reports/ (' + btn.join() + ' · ' + lnk.join() + ')'));
  const dds = hero.match(/<dd>[\s\S]*?<\/dd>/g) || [], dts = hero.match(/<dt>[\s\S]*?<\/dt>/g) || [];
  if (dds.length !== 3 || dts.length !== 3 || !dds.every((d) => /\d/.test(text(d)))) out.push(M('the hero does not carry one row of three proof numbers'));
  const recs = [...hero.matchAll(/<span class="hx-num" data-w="decided" data-rec="((?:certs|corpus)\/[^"#]+)#[^"]+" data-fmt="[^"]+">/g)];
  if (recs.length !== 3 || !recs.every((m) => fs.existsSync(path.join(ROOT, m[1])))) out.push(F('the proof numbers do not carry their three record addresses (' + recs.length + ')'));
  const how = (/<section class="hx-how"[\s\S]*?<\/section>/.exec(body) || [''])[0];
  if ((how.match(/<li><span class="n">/g) || []).length !== 3) out.push(M('how it works is not three steps'));
  const cards = [...body.matchAll(/<a class="hx-c" href="([^"]+)">([\s\S]*?)<\/a>/g)];
  if (cards.map((m) => m[1]).join() !== CARDS.join()) out.push(M('the cards are not the operator\'s six, in his order: ' + cards.map((m) => m[1]).join(', ')));
  cards.forEach((m) => { if (!/<span class="tag [^"]+">[A-Z ]+<\/span>/.test(m[2]) || !/<h3>[^<]+<\/h3>/.test(m[2]) || !/<p>[^<]+<\/p>/.test(m[2])) out.push(M('the card ' + m[1] + ' lacks a verdict word, a title or its line')); });
  if ((body.match(/<a class="hx-more" href="reports\/"/g) || []).length !== 1) out.push(M('no single link to all reports'));
  for (const href of ['verify/', 'contact/', 'r310/#forecasts']) if ((body.match(new RegExp('href="' + href.replace(/[/#]/g, '\\$&') + '"', 'g')) || []).length !== 1) out.push(M(href + ' is not linked exactly once'));
  const hashes = text(body).match(/\b(?=[0-9a-f]*\d)(?=[0-9a-f]*[a-f])[0-9a-f]{7,40}\b/g);
  if (hashes) out.push(M('a commit hash is in the text: ' + hashes.join(', ')));
  return out;
}

/* ---- what the browser measures ------------------------------------------------------------------------------------ */
const OBSERVE = 'window.__ls=[];try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__ls.push({t:e.startTime,v:e.value})})}).observe({type:"layout-shift",buffered:true})}catch(e){window.__lsErr=String(e)}';
/* lines of a block: the line boxes of its text, a box whose middle falls inside a line already counted being on that line
   (a chip set smaller beside the words is on their line) */
const LINES_OF = 'function(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,R=[];while((n=w.nextNode())){if(!n.textContent.trim())continue;var r=document.createRange();r.selectNodeContents(n);'
  + '[].forEach.call(r.getClientRects(),function(b){if(b.width>0.5&&b.height>0)R.push([b.top,b.bottom])})}R.sort(function(a,b){return a[0]-b[0]});var L=[];'
  + 'R.forEach(function(b){var m=(b[0]+b[1])/2;if(!L.some(function(l){return m>l[0]&&m<l[1]}))L.push(b)});return L.length}';
const BLOCKS = '.hx h1,.hx-sub,a.hx-btn,a.hx-link,.hx-proof dt,.hx-proof dd,.hx-how h2,.hx-steps h3,.hx-steps p,.hx-cards h2,.hx-v,.hx-c h3,.hx-c p,a.hx-more,.hx-cred,.hx-links,.hx-d1';
const MEASURE = '(function(){var L=' + LINES_OF + ',vis=function(e){var s=getComputedStyle(e);return s.visibility==="visible"&&s.display!=="none"&&e.getClientRects().length>0};'
  + 'var lines=[].slice.call(document.querySelectorAll(' + JSON.stringify(BLOCKS) + ')).filter(vis).map(function(e){return{c:(e.matches(".hx-steps p")?"step ":"")+(e.className||e.tagName),t:e.textContent.replace(/\\s+/g," ").trim().slice(0,60),n:L(e)}});'
  + 'var h=document.getElementById("hero"),words=function(s){return s.split(/\\s+/).filter(function(w){return /[\\p{L}\\p{N}]/u.test(w)}).length};'
  + 'var before=words(h.innerText)+words(document.getElementById("how").innerText);'
  + 'var b=document.querySelector(".hx-btn").getBoundingClientRect(),p=document.querySelector(".hx-proof").getBoundingClientRect();'
  + 'return JSON.stringify({lines:lines,before:before,btnBottom:b.bottom,proofBottom:p.bottom,vh:innerHeight,heroH:h.getBoundingClientRect().height,'
  + 'left:h.getBoundingClientRect().left,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth})})()';

async function drive(send, url, view) {
  await send('Emulation.setDeviceMetricsOverride', { width: view.w, height: view.h, deviceScaleFactor: 1, mobile: view.mobile });
  await send('Page.navigate', { url: 'about:blank' });
  await settle(120);
  await send('Page.navigate', { url });
  const ev = async (expression, awaitPromise) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: !!awaitPromise }, 60000);
    if (r.exceptionDetails) throw new Error('the page threw: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
    return r.result.value;
  };
  await ev('document.fonts.ready.then(function(){return 1})', true);
  await settle(600);
  if (await ev('window.__lsErr||""')) throw new Error('this Chrome has no layout-shift entries');
  const sum = async (from) => JSON.parse(await ev('JSON.stringify(window.__ls||[])')).filter((e) => e.t >= from).reduce((s, e) => s + e.v, 0);
  return { ev, sum };
}

async function measure(send, view) {
  const { ev, sum } = await drive(send, 'file://' + PAGE, view);
  const out = JSON.parse(await ev(MEASURE));
  out.load = await sum(0);
  const t = await ev('performance.now()');
  await ev('document.querySelector(".theme-pill [data-t=light]").click(),0'); await settle(300);
  const light = await ev('document.documentElement.getAttribute("data-theme")') === 'light';
  await ev('document.querySelector(".theme-pill [data-t=dark]").click(),0'); await settle(300);
  out.theme = { shift: await sum(t), alive: light };
  return out;
}

/* ---- the offences, from the readings (pure, so the red controls can plant readings) ------------------------------ */
const lineOffences = (m) => m.lines.filter((x) => x.n > (/^step /.test(x.c) ? STEP_LINES : LINES))
  .map((x) => M('a ' + x.c + ' block is set in ' + x.n + ' lines: "' + x.t + '"'));
const wordOffences = (n) => (n > WORDS ? [M(n + ' words before the cards, over ' + WORDS)] : []);
function foldOffences(m, view) {
  const out = [];
  if (m.btnBottom > m.vh) out.push(M('the button is below the first screen (' + Math.round(m.btnBottom) + ' > ' + m.vh + ')'));
  if (!view.mobile && m.proofBottom > m.vh) out.push(M('the proof numbers are below the first screen (' + Math.round(m.proofBottom) + ' > ' + m.vh + ')'));
  return out;
}
/* what moves or overflows: facts, every one (pure since 2026-12-02, so the red controls plant readings) */
function layoutOffences(m, view) {
  const out = [];
  if (m.load > LOAD_MAX) out.push(F('the load shifts the layout by ' + m.load.toFixed(5)));
  if (m.overflow > 0) out.push(F('the page scrolls sideways by ' + m.overflow + ' px'));
  if (view.mobile && Math.abs(m.left - GUTTER) > 0.5) out.push(M('the content starts ' + m.left + ' px from the edge, not ' + GUTTER));
  if (!m.theme.alive) out.push(F('the theme switch did not switch'));
  if (m.theme.shift > 0) out.push(F('the theme switch shifts the layout by ' + m.theme.shift.toFixed(5)));
  return out;
}

async function main() {
  const json = process.argv.includes('--json');
  if (!fs.existsSync(PAGE)) { console.error('check-home: no site/index.html — run the sync first'); return V.FAILED; }
  const html = fs.readFileSync(PAGE, 'utf8');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-home-'));
  const grow = path.join(dir, 'grow.html'), four = path.join(dir, 'four.html');
  fs.writeFileSync(grow, '<!doctype html><body><p id="p">a</p><div style="height:200px;background:#333"></div><button id="b" onclick="document.getElementById(\'p\').innerHTML=\'a<br>b<br>c<br>d\'">grow</button></body>');
  fs.writeFileSync(four, '<!doctype html><body style="margin:0"><p class="hx-sub" style="font:16px/1.5 sans-serif">one<br>two <b>three</b><br>four<br>five <span style="font-size:10px">small</span></p></body>');
  const res = {};
  let redGrow = 0, redFour = 0;
  try {
    await withChrome(async (send) => {
      await send('Page.enable'); await send('Runtime.enable');
      await send('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVE });
      { const { ev, sum } = await drive(send, 'file://' + grow, VIEWS[0]); const t = await ev('performance.now()'); await ev('document.getElementById("b").click(),0'); await settle(400); redGrow = await sum(t); }
      { const { ev } = await drive(send, 'file://' + four, VIEWS[0]); redFour = await ev('(' + LINES_OF + ')(document.querySelector("p"))'); }
      for (const v of VIEWS) res[v.w] = await measure(send, v);
    }, { port: 9417 });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  let failed = 0, moved = 0, reds = 0, redTotal = 0;
  const say = (ok, line) => { redTotal++; if (ok) reds++; else failed++; console.log((ok ? '       RED ok    ' : '       RED FAIL  ') + line); };
  const more = (planted) => planted !== html && bytesOffences(planted).length > bytesOffences(html).length;
  console.log('home battery — site/index.html: plain marketing, four parts, three lines a block');
  say(redGrow > 0, 'a planted control that grows a paragraph measures a shift (' + redGrow.toFixed(5) + ')');
  say(redFour === 4 && lineOffences({ lines: [{ c: 'hx-sub', t: 'planted', n: redFour }] }).length === 1, 'a planted paragraph of four lines is counted at ' + redFour + ' and refused');
  say(more(html.replace(/(<section class="hx" id="hero">)/, '$1<svg viewBox="0 0 10 10"></svg>')), 'an svg planted in the hero is refused');
  say(more(html.replace(/(<a class="hx-c" href="[^"]+">[\s\S]*?<\/a>)(<\/div><a class="hx-more")/, '$1<a class="hx-c" href="reports/x.html"><h3>x</h3></a>$2')), 'a seventh card is refused');
  say(more(html.replace(/(<section class="hx" id="hero"><h1>)Independent/, '$1Dependable')), 'a changed headline is refused');
  say(more(html.replace(/(<a class="hx-btn" href="contact\/">[^<]*<\/a>)/, '$1<a class="hx-btn" href="verify/">Buy</a>')), 'a second button is refused');
  say(lineOffences({ lines: [{ c: 'step x', t: 'planted', n: 3 }, { c: 'hx-sub', t: 'ok', n: 3 }] }).length === 1, 'a step set in three lines is refused, a sentence in three is not');
  say(wordOffences(WORDS + 1).length === 1 && wordOffences(WORDS).length === 0, 'a word count one over the budget is refused');
  /* 2026-12-02: which refusals block and which report. `extra` is what a planted page adds to the page's own offences. */
  const own = new Set(bytesOffences(html).map((o) => o.t)), extra = (planted) => bytesOffences(planted).filter((o) => !own.has(o.t));
  say(statusOf(extra(html.replace(/(<section class="hx" id="hero"><h1>)Independent/, '$1Dependable'))) === V.MOVED
    && statusOf(extra(html.replace(/(<a class="hx-c" href="[^"]+">[\s\S]*?<\/a>)(<\/div><a class="hx-more")/, '$1<a class="hx-c" href="reports/x.html"><h3>x</h3></a>$2'))) === V.MOVED,
  'a changed headline alone, and a seventh card alone, each read as a moved measure (exit ' + V.MOVED + '), not a failure');
  say(statusOf([...lineOffences({ lines: [{ c: 'hx-sub', t: 'planted', n: LINES + 1 }] }), ...wordOffences(WORDS + 1)]) === V.MOVED, 'a block over its lines and a word count over the budget read as moved measures alone');
  const still = { load: 0, overflow: 0, left: GUTTER, theme: { alive: true, shift: 0 } }, with_ = (o) => layoutOffences(Object.assign({}, still, o), VIEWS[1]);
  say(statusOf(with_({ load: LOAD_MAX * 2 })) === V.FAILED && statusOf(with_({ overflow: 3 })) === V.FAILED && statusOf(with_({ theme: { alive: true, shift: 0.1 } })) === V.FAILED
    && statusOf(with_({})) === V.OK, 'a planted load shift, sideways scroll and theme shift each read as a failure (exit ' + V.FAILED + '), a still page as neither');

  const put = (o, where) => { if (o.fact) failed++; else moved++; console.log('  ' + (o.fact ? 'FAIL' : 'note') + '  ' + where + o.t); };
  for (const o of bytesOffences(html)) put(o, 'the bytes: ');
  for (const v of VIEWS) {
    const m = res[v.w], so = [];
    so.push(...lineOffences(m), ...wordOffences(m.before), ...foldOffences(m, v), ...layoutOffences(m, v));
    for (const o of so) put(o, '@' + v.w + '  ');
    const maxLines = Math.max(...m.lines.map((x) => x.n));
    console.log('  ' + (so.some((o) => o.fact) ? 'FAIL' : so.length ? 'note' : 'ok  ') + '  @' + v.w + '  the hero ' + m.heroH.toFixed(0) + ' px, the button at ' + Math.round(m.btnBottom) + ' of ' + m.vh + ' · at most ' + maxLines
      + ' lines in any block · ' + m.before + ' words before the cards · load ' + m.load.toFixed(5) + ' · theme ' + m.theme.shift.toFixed(5) + ' · left edge ' + m.left + ' px · no sideways scroll');
  }
  if (json) console.log(JSON.stringify(res));
  const counts = failed + ' failed, ' + moved + ' measure' + (moved === 1 ? '' : 's') + ' moved', fired = reds + '/' + redTotal + ' red controls fired';
  console.log(failed ? 'check-home: FAIL — ' + counts + ' · ' + fired
    : moved ? 'check-home: NOTE — ' + counts + ' (a report: exit ' + V.MOVED + ') · ' + fired
      : 'check-home: PASS — ' + counts + '; the headline, one button, three proof numbers, three steps, the six cards; every block in three lines or fewer at 1440 and 390, '
        + 'at most ' + WORDS + ' words before the cards, nothing moves; ' + fired);
  return V.status(failed, moved);
}

main().then((c) => process.exit(c)).catch((e) => { console.error('check-home REFUSED: ' + e.message); process.exit(1); });
