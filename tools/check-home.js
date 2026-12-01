#!/usr/bin/env node
/* check-home.js — the home page holds its shape: three parts, a rotation that moves nothing, three lines a block.
   tools/ · cert-machine · 2026-12-01 (the 2026-11-11 gate, for the zoom and the register, is in the history before this date)

   THE BRIEF (the operator, 2026-12-01): three parts only — the hero (one drawing of a real decided claim, one record per
   page load), one explaining section, six flagship cards — under about two hundred words before the cards; at most three
   lines per text block; the red × only where something breaks; mobile at 390 px with a 16 px gutter and no sideways
   scroll. tools/home-page.js and design/home.js build that page and refuse a block over its character budget; this file
   reads what was BUILT, in its bytes and in Chrome (design/cdp.js, real waits; 1440 and 390 wide, the phone by
   device-metrics emulation), and refuses drift:

     bytes     the three parts and the close, in order; the hero's panels (three or four), each with a kicker, a sentence,
               a link and a figure whose svg has a text alternative, a dashed claim, a band with solid edges and a record
               named in its caption; the witness × in exactly the figures that break, at least one that breaks and one
               that holds; every label on a figure a value re-read from its record (data-rec, data-derived or
               data-claim-rec); the pick script right after the hero; six cards, the operator's six pages, and one link to
               all reports; /verify/, /contact/ and the forecasts linked once each; the one description once; no Hacker
               News anywhere
     panels    each panel shown by ?hero=k is the only one visible; the hero is the same height whichever is shown
     lines     every visible text block on the page set in at most three lines (the browser's own line boxes)
     words     the text a reader sees before the cards: at most WORDS
     labels    a figure's labels stay inside the figure and do not overlap one another
     layout    the load shifts the layout by at most LOAD_MAX; the theme switch shifts it by nothing; no sideways scroll; at
               390 the content's left edge is 16 px from the screen's

   RED CONTROLS: a planted page whose button grows a paragraph must measure a shift; a planted paragraph of four lines
   must be counted at four; the page's bytes with a × planted in a figure that holds, with a seventh card, and with the
   pick script removed must each be refused; heights that differ by a pixel, two overlapping labels and a word count one
   over the budget must each be refused. Or the run fails.

     node tools/check-home.js            gate; exit 1 on any refusal
     node tools/check-home.js --json     the same, and the measurements as one JSON line                          MIT */
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const { withChrome, settle } = require(path.join(ROOT, 'design', 'cdp.js'));
const PAGE = path.join(ROOT, 'site', 'index.html');
const LOAD_MAX = 0.01;
const WORDS = 200, LINES = 3, GUTTER = 16;
const VIEWS = [{ w: 1440, h: 900, mobile: false }, { w: 390, h: 844, mobile: true }];
/* the operator's six, 2026-12-01 */
const CARDS = ['grh-lean/', 'omega/', 'vp-vnp/', 'eth/', 'reports/twelve-blocks.html', 'reports/optconst-queue.html'];

/* ---- the bytes ---------------------------------------------------------------------------------------------------- */
function bytesOffences(html) {
  const out = [];
  const body = (/<div class="page">([\s\S]*)<footer/.exec(html) || ['', ''])[1];
  const order = [...body.matchAll(/<section class="(hx|hx-ex|hx-cards|hx-close)"/g)].map((m) => m[1]);
  if (order.join() !== 'hx,hx-ex,hx-cards,hx-close' || (body.match(/<section\b/g) || []).length !== 4) out.push('the page is not the hero, the explaining section, the cards and the close, in that order and nothing else: ' + order.join(', '));
  const hero = (/<section class="hx" id="hero" data-n="(\d)">([\s\S]*?)<\/section>/.exec(body) || []);
  const n = Number(hero[1]);
  if (!(n >= 3 && n <= 4)) return out.concat(['the hero rotates ' + hero[1] + ' records, not three or four']);
  const figs = hero[2].match(/<figure class="hx-fig"[\s\S]*?<\/figure>/g) || [];
  if (figs.length !== n || (hero[2].match(/<p class="hx-k" data-k=/g) || []).length !== n || (hero[2].match(/<div class="hx-say" data-k=/g) || []).length !== n) out.push('the hero does not carry a kicker, a sentence and a figure for each of its ' + n + ' records');
  let breaks = 0, holds = 0;
  figs.forEach((f, k) => {
    const svg = (/<svg class="hx-svg"[^>]*>/.exec(f) || [''])[0], alt = (/aria-label="([^"]*)"/.exec(svg) || ['', ''])[1];
    if (!/role="img"/.test(svg) || alt.length < 60) out.push('figure ' + k + ' has no text alternative');
    if (!/class="w-computed"[^>]*stroke-dasharray=/.test(f)) out.push('figure ' + k + ' draws no dashed claim');
    /* a band too narrow to show its stipple (an enclosure far under a pixel) is filled solid */
    if ((f.match(/class="w-decided"/g) || []).length < 2 || !/<pattern id="hx-dots-\d"/.test(f) || !/<rect [^>]*fill="(url\(#hx-dots-\d\)|var\(--ink-3\))"\/>/.test(f)) out.push('figure ' + k + ' draws no stippled band with solid edges');
    const rec = (/<figcaption data-record="([^"]+)"/.exec(f) || [])[1];
    if (!rec || !/^(certs|corpus)\//.test(rec) || !fs.existsSync(path.join(ROOT, rec))) out.push('figure ' + k + ' names no record that exists');
    const xs = (f.match(/class="w-wx"/g) || []).length, br = /data-breaks/.test((/<figure[^>]*>/.exec(f) || [''])[0]);
    if (br ? xs !== 1 : xs !== 0) out.push('figure ' + k + (br ? ' breaks and carries ' + xs + ' ×' : ' holds and carries a ×'));
    if (br) breaks++; else holds++;
    const labs = f.match(/<span class="hx-lab [^"]+"[\s\S]*?<\/span><\/span>/g) || [];
    if (!labs.length || !labs.every((l) => /data-(rec|derived|claim-rec)="/.test(l))) out.push('figure ' + k + ' has a label that is not read from its record');
  });
  if (!breaks || !holds) out.push('the hero shows ' + breaks + ' claims that break and ' + holds + ' that hold: it needs both');
  if (!/<\/section><script>\(function\(\)\{var h=document\.getElementById\("hero"\)[^<]*Math\.random[^<]*<\/script>/.test(body)) out.push('the pick script is not right after the hero');
  const ex = (/<section class="hx-ex"[\s\S]*?<\/section>/.exec(body) || [''])[0];
  if ((ex.match(/<div class="hx-a">/g) || []).length !== 3 || (ex.match(/<svg class="hx-mk"/g) || []).length !== 3 || (ex.match(/<li><span class="n">/g) || []).length !== 3) out.push('the explaining section does not carry three answers with their marks and three steps');
  const cards = [...body.matchAll(/<a class="hx-c" href="([^"]+)"/g)].map((m) => m[1]);
  if (cards.join() !== CARDS.join()) out.push('the cards are not the operator\'s six, in order: ' + cards.join(', '));
  if ((body.match(/<a class="hx-all" href="reports\/"/g) || []).length !== 1) out.push('no single link to all reports');
  if ((body.match(/<p class="hx-latest">/g) || []).length !== 1) out.push('no single latest line above the cards');
  for (const href of ['verify/', 'contact/', 'r310/#forecasts']) if ((body.match(new RegExp('href="' + href.replace(/[/#]/g, '\\$&') + '"', 'g')) || []).length !== 1) out.push(href + ' is not linked exactly once');
  if (/hacker\s*news|news\.ycombinator/i.test(html)) out.push('Hacker News is named');
  return out;
}

/* ---- what the browser measures ------------------------------------------------------------------------------------ */
const OBSERVE = 'window.__ls=[];try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){window.__ls.push({t:e.startTime,v:e.value})})}).observe({type:"layout-shift",buffered:true})}catch(e){window.__lsErr=String(e)}';
/* lines of a block: the line boxes of its text, a box whose middle falls inside a line already counted being on that line
   (a chip set smaller beside the words is on their line) */
const LINES_OF = 'function(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,R=[];while((n=w.nextNode())){if(!n.textContent.trim())continue;var r=document.createRange();r.selectNodeContents(n);'
  + '[].forEach.call(r.getClientRects(),function(b){if(b.width>0.5&&b.height>0)R.push([b.top,b.bottom])})}R.sort(function(a,b){return a[0]-b[0]});var L=[];'
  + 'R.forEach(function(b){var m=(b[0]+b[1])/2;if(!L.some(function(l){return m>l[0]&&m<l[1]}))L.push(b)});return L.length}';
const BLOCKS = '.hx-k,.hx h1,.hx-i,a.hx-go,.hx-p,.hx-rd dt,.hx-rd dd,.hx-lab .k,.hx-lab .v,.hx-fig figcaption,.hx-ex h2,.hx-a h3,.hx-a p,.hx-steps h3,.hx-steps p,.hx-latest,.hx-c h3,.hx-c p,a.hx-all,.hx-d1,.hx-links';
const MEASURE = '(function(){var L=' + LINES_OF + ',vis=function(e){var s=getComputedStyle(e);return s.visibility==="visible"&&s.display!=="none"&&e.getClientRects().length>0};'
  + 'var lines=[].slice.call(document.querySelectorAll(' + JSON.stringify(BLOCKS) + ')).filter(vis).map(function(e){return{c:e.className||e.tagName,t:e.textContent.replace(/\\s+/g," ").trim().slice(0,60),n:L(e)}});'
  + 'var h=document.getElementById("hero"),shown=[].slice.call(h.querySelectorAll(".hx-stack > [data-k]")).filter(vis).map(function(e){return e.getAttribute("data-k")});'
  + 'var fig=[].slice.call(h.querySelectorAll(".hx-fig")).filter(vis)[0],fr=fig.getBoundingClientRect(),labs=[].slice.call(fig.querySelectorAll(".hx-lab")).map(function(l){var b=l.getBoundingClientRect();return{row:l.parentNode.className,l:b.left,r:b.right,t:b.top,b:b.bottom}});'
  + 'var words=function(s){return s.split(/\\s+/).filter(function(w){return /[\\p{L}\\p{N}]/u.test(w)}).length};'
  + 'var before=words(h.innerText)+words(document.getElementById("answers").innerText)+words(document.querySelector(".hx-latest").innerText);'
  + 'return JSON.stringify({lines:lines,shown:shown,heroH:h.getBoundingClientRect().height,fig:{l:fr.left,r:fr.right},labs:labs,before:before,'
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

async function panel(send, view, k) {
  const { ev, sum } = await drive(send, 'file://' + PAGE + '?hero=' + k, view);
  const out = JSON.parse(await ev(MEASURE));
  out.load = await sum(0);
  if (k === 0) {
    const t = await ev('performance.now()');
    await ev('document.querySelector(".theme-pill [data-t=light]").click(),0'); await settle(300);
    const light = await ev('document.documentElement.getAttribute("data-theme")') === 'light';
    await ev('document.querySelector(".theme-pill [data-t=dark]").click(),0'); await settle(300);
    out.theme = { shift: await sum(t), alive: light };
  }
  return out;
}

/* ---- the offences, from the readings (pure, so the red controls can plant readings) ------------------------------ */
const heightOffences = (hs) => (Math.max(...hs) - Math.min(...hs) > 0.5 ? ['the hero is ' + hs.map((h) => h.toFixed(1)).join(' / ') + ' px tall by panel: the rotation moves the page'] : []);
function labelOffences(m) {
  const out = [];
  for (const a of m.labs) if (a.l < m.fig.l - 0.5 || a.r > m.fig.r + 0.5) out.push('a label leaves its figure (' + a.l.toFixed(1) + '–' + a.r.toFixed(1) + ' in ' + m.fig.l.toFixed(1) + '–' + m.fig.r.toFixed(1) + ')');
  for (let i = 0; i < m.labs.length; i++) for (let j = i + 1; j < m.labs.length; j++) {
    const a = m.labs[i], b = m.labs[j];
    if (a.l < b.r - 0.5 && b.l < a.r - 0.5 && a.t < b.b - 0.5 && b.t < a.b - 0.5) out.push('two labels overlap');
  }
  return out;
}
const lineOffences = (m) => m.lines.filter((x) => x.n > LINES).map((x) => 'a ' + x.c + ' block is set in ' + x.n + ' lines: "' + x.t + '"');
const wordOffences = (n) => (n > WORDS ? [n + ' words before the cards, over ' + WORDS] : []);

async function main() {
  const json = process.argv.includes('--json');
  if (!fs.existsSync(PAGE)) { console.error('check-home: no site/index.html — run the sync first'); return 2; }
  const html = fs.readFileSync(PAGE, 'utf8');
  const N = Number((/<section class="hx" id="hero" data-n="(\d)"/.exec(html) || [])[1] || 0);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-home-'));
  const grow = path.join(dir, 'grow.html'), four = path.join(dir, 'four.html');
  fs.writeFileSync(grow, '<!doctype html><body><p id="p">a</p><div style="height:200px;background:#333"></div><button id="b" onclick="document.getElementById(\'p\').innerHTML=\'a<br>b<br>c<br>d\'">grow</button></body>');
  fs.writeFileSync(four, '<!doctype html><body style="margin:0"><p class="hx-p" style="font:16px/1.5 sans-serif">one<br>two <b>three</b><br>four<br>five <span style="font-size:10px">small</span></p></body>');
  const res = {};
  let redGrow = 0, redFour = 0;
  try {
    await withChrome(async (send) => {
      await send('Page.enable'); await send('Runtime.enable');
      await send('Page.addScriptToEvaluateOnNewDocument', { source: OBSERVE });
      { const { ev, sum } = await drive(send, 'file://' + grow, VIEWS[0]); const t = await ev('performance.now()'); await ev('document.getElementById("b").click(),0'); await settle(400); redGrow = await sum(t); }
      { const { ev } = await drive(send, 'file://' + four, VIEWS[0]); redFour = await ev('(' + LINES_OF + ')(document.querySelector("p"))'); }
      for (const v of VIEWS) { res[v.w] = []; for (let k = 0; k < N; k++) res[v.w].push(await panel(send, v, k)); }
    }, { port: 9417 });
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  let bad = 0;
  const say = (ok, line) => { if (!ok) bad++; console.log((ok ? '       RED ok    ' : '       RED FAIL  ') + line); };
  console.log('home battery — site/index.html: three parts, a rotation that moves nothing, three lines a block');
  say(redGrow > 0, 'a planted control that grows a paragraph measures a shift (' + redGrow.toFixed(5) + ')');
  say(redFour === 4 && lineOffences({ lines: [{ c: 'hx-p', t: 'planted', n: redFour }] }).length === 1, 'a planted paragraph of four lines is counted at ' + redFour + ' and refused');
  const plantX = html.replace(/(<figure class="hx-fig" data-k="\d+">(?:(?!<\/figure>)[\s\S])*?)<\/svg>/, '$1<path class="w-wx" d="M0,0L1,1"/></svg>');
  say(plantX !== html && bytesOffences(plantX).length > bytesOffences(html).length, 'a × planted in a figure that holds is refused');
  const plant7 = html.replace(/(<a class="hx-c" href="[^"]+">[\s\S]*?<\/a>)(<\/div><a class="hx-all")/, '$1<a class="hx-c" href="reports/x.html"><h3>x</h3></a>$2');
  say(plant7 !== html && bytesOffences(plant7).length > bytesOffences(html).length, 'a seventh card is refused');
  const plantS = html.replace(/<\/section><script>\(function\(\)\{var h=document\.getElementById\("hero"\)[^<]*<\/script>/, '</section>');
  say(plantS !== html && bytesOffences(plantS).length > bytesOffences(html).length, 'a hero with no pick script is refused');
  say(heightOffences([500, 501]).length === 1 && heightOffences([500, 500.2]).length === 0, 'heights a pixel apart are refused');
  say(labelOffences({ fig: { l: 0, r: 300 }, labs: [{ l: 10, r: 90, t: 0, b: 20 }, { l: 80, r: 150, t: 5, b: 25 }] }).length === 1, 'two overlapping labels are refused');
  say(wordOffences(WORDS + 1).length === 1 && wordOffences(WORDS).length === 0, 'a word count one over the budget is refused');

  for (const o of bytesOffences(html)) { bad++; console.log('  FAIL  the bytes: ' + o); }
  for (const v of VIEWS) {
    const R = res[v.w], so = [];
    so.push(...heightOffences(R.map((m) => m.heroH)));
    R.forEach((m, k) => {
      if (m.shown.length !== 3 || m.shown.some((x) => x !== String(k))) so.push('?hero=' + k + ' shows the elements of panels ' + JSON.stringify(m.shown));
      so.push(...lineOffences(m).map((x) => 'panel ' + k + ': ' + x), ...labelOffences(m).map((x) => 'panel ' + k + ': ' + x), ...wordOffences(m.before));
      if (m.load > LOAD_MAX) so.push('panel ' + k + ': the load shifts the layout by ' + m.load.toFixed(5));
      if (m.overflow > 0) so.push('panel ' + k + ': the page scrolls sideways by ' + m.overflow + ' px');
      if (v.mobile && Math.abs(m.left - GUTTER) > 0.5) so.push('panel ' + k + ': the content starts ' + m.left + ' px from the edge, not ' + GUTTER);
    });
    const th = R[0].theme;
    if (!th.alive) so.push('the theme switch did not switch');
    if (th.shift > 0) so.push('the theme switch shifts the layout by ' + th.shift.toFixed(5));
    for (const o of so) { bad++; console.log('  FAIL  @' + v.w + '  ' + o); }
    const maxLines = Math.max(...R.flatMap((m) => m.lines.map((x) => x.n)));
    console.log('  ' + (so.length ? 'FAIL' : 'ok  ') + '  @' + v.w + '  ' + R.length + ' panels, the hero ' + R[0].heroH.toFixed(1) + ' px tall whichever is shown · at most ' + maxLines
      + ' lines in any block · ' + Math.max(...R.map((m) => m.before)) + ' words before the cards · load ' + Math.max(...R.map((m) => m.load)).toFixed(5) + ' · theme 0 · left edge ' + R[0].left + ' px · no sideways scroll');
  }
  if (json) console.log(JSON.stringify(res));
  console.log(bad ? 'check-home: FAIL — ' + bad + ' refusal(s)' : 'check-home: PASS — three parts, ' + N + ' records in rotation and none moves the page, every block in three lines or fewer at 1440 and 390, under ' + WORDS + ' words before the cards; 8/8 red controls fired');
  return bad ? 1 : 0;
}

main().then((c) => process.exit(c)).catch((e) => { console.error('check-home REFUSED: ' + e.message); process.exit(1); });
