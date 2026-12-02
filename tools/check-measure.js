#!/usr/bin/env node
/* check-measure.js — THE RULER. The layout of every built page, measured.
   tools/ · cert-machine

   WHY THIS EXISTS. On 2026-09-04 the operator sent screenshots of tables
   sliced mid-character and paragraphs that did not share a left edge with the
   figure under them. Every previous answer to that had been an opinion. This
   file replaces the opinion with a measurement: it drives headless Chrome over
   all 66 built pages at two viewports and records four geometric facts per
   page. Nothing here is a matter of taste, and nothing here refuses a design
   direction — it refuses DRIFT, which is the only thing a gate is for
   (CLAUDE.md: "when a check refuses a direction rather than measuring a fact,
   remove it").

   THE FOUR FACTS, per page per viewport:

     spines        how many distinct left edges the page's content sits on.
                   Measured on the CONTENT box (border-box left + padding-left),
                   because a padded wrapper's own edge is invisible and counting
                   it would be noise. Full-bleed elements are excluded — an
                   element as wide as the viewport is not ON the spine, it IS
                   the ground. THIS IS THE DRIFT NUMBER: one page had 25.
     pageOverflow  how many pixels the document scrolls sideways. Anything but
                   zero is a page the reader has to drag. Two /instruments pages
                   do this on a phone today.
     escapes       blocks whose box leaves the viewport and that are NOT inside
                   a horizontal scroller — content nobody can reach at all. The
                   scroller exemption is deliberate: a table that scrolls inside
                   its own box is a decision, a table that runs off the page is
                   a defect, and the two must not be counted together.
     clipped       elements whose content is wider than their box. Each one is a
                   place where columns are hidden from the reader. A legitimate
                   scroll table is one of these; so was the sliced table in the
                   screenshots. The count going DOWN is the goal either way.

   HOW IT DECIDES. design/measure-baseline.json holds what every page measured
   when it was last accepted. The gate FAILS if any number got WORSE. That is
   the ratchet: the restyle lowers the numbers phase by phase, and any commit
   that raises one is refused the same run it lands.

     node tools/check-measure.js            measure and gate
     node tools/check-measure.js --accept   record the current numbers
     node tools/check-measure.js --report    print the table, gate nothing

   `--accept` REFUSES TO RECORD A WORSE NUMBER unless --accept-worse is passed
   in as well, so the ratchet cannot be quietly unwound by the tool that
   maintains it. A built page missing from the baseline is a FAIL, and so is a
   baseline row with no page behind it — the registry is complete by
   construction rather than by memory, which is the whole lesson of
   check-wiring.js.

   RED CONTROLS. Five fixtures are written to a temp dir and measured by the
   SAME probe: three pages that each break the layout a different real way and
   must be caught, one page that scrolls a table inside its own box and must be
   caught as clipped WITHOUT being called an escape, and one clean page that
   must come back at one spine and zero of everything else. A check that cannot
   fail is decoration; a check that cannot pass is worse.

   ONE HONEST LIMIT. The two viewports are measured in one navigation, by
   overriding device metrics and re-measuring. Chrome fires resize, so CSS
   relayouts correctly; a page whose JavaScript reads the viewport once at load
   and never listens would be measured at its load-time layout. No page here
   does that today, and if one ever does, this comment is where to look.

   FACTS AND MEASURES (2026-12-02, the operator's decision: page-quality checks are reports that never block; real
   faults still block; the convention is tools/lib/verdict.js). FACTS, exit 1: `pageOverflow` grew (the page scrolls
   sideways more than its record says), `escapes` grew or appeared, either of the two above zero on a page or cell
   with NO record behind it, a red control that does not fire, a fixture the probe cannot pass, a Chrome or tool
   failure, and both refusals of --accept. MEASURES, printed `note`, exit 3 when no fact failed: `spines` grew,
   `clipped` grew, a built page missing from the baseline, a baseline row with no page behind it, numbers that
   improved and wait for --accept. /swell/ at 390 px reads 6 or 7 spines with the network: a moved measure, never a
   failure. Everything still runs and still prints; --accept refuses a worse number of EITHER kind, as before.      */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const { skipDir } = require(path.join(ROOT, 'design', 'zones.js'));   /* site/machinidae/ and any other foreign zone: never measured */
const BASELINE = path.join(ROOT, 'design', 'measure-baseline.json');
const { withChrome, settle } = require(path.join(ROOT, 'design', 'cdp.js'));
const V = require('./lib/verdict');

/* 768 ADDED 2026-09-05, and it earned its place the same day. The ruler drove
   1440 and 390 and nothing between, so the whole tablet range was unmeasured —
   and a breakpoint sitting in the middle of that gap (min-width:681px) put six
   stat tiles in three columns at 768, about 235px of cell for a headline
   number, which broke "604 <= K(11) <= 868" across two lines in the middle of
   the relation. Two widths do not bracket a layout; they bracket its ends. */
const VIEWPORTS = [1440, 768, 390];
const METRICS = ['spines', 'pageOverflow', 'escapes', 'clipped'];
/* the two a reader cannot work around: a page to drag sideways, content outside the viewport. When one of these
   grows the run FAILS; the other two (spines, clipped) are page quality and move as a report (2026-12-02) */
const FACTS = ['pageOverflow', 'escapes'];
/* THE HERO (D12). From 2026-10-29 the declared hero drew past the container and its width ratcheted UP here; on
   2026-10-30 the operator ruled the bleed out ("It must have the same default width of the content below"), and a
   check that only defends a size nobody wants refuses a direction, so the width ratchet is gone. The probe still
   skips the hero's own edges, which now sit on the container's like any figure's. */
const UP = [];
const cellOf = (b, m) => (b[m] === undefined && UP.includes(m) ? 0 : b[m]);

const MODE = process.argv.includes('--accept') ? 'accept'
  : process.argv.includes('--report') ? 'report' : 'gate';
const ACCEPT_WORSE = process.argv.includes('--accept-worse');
const ACCEPT_BETTER = process.argv.includes('--accept-better');
const crypto = require('crypto');
const shaOf = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

let checks = 0, fails = 0, moved = 0, reds = 0, redTotal = 0;
const ok = (name, detail) => { checks++; console.log('  ok  ' + String(checks).padStart(2) + '  ' + name + (detail ? '   ' + detail : '')); };
const bad = (name, detail) => { checks++; fails++; console.log('  FAIL ' + String(checks).padStart(2) + '  ' + name + '\n        ' + detail); };
/* a MEASURE off its baseline: the same line as a FAIL with the word `note`, counted apart, never a failure */
const note = (name, detail) => { checks++; moved++; console.log('  note ' + String(checks).padStart(2) + '  ' + name + '\n        ' + detail); };
const red = (name, fired) => {
  redTotal++;
  if (fired) { reds++; console.log('       RED ok    ' + name); }
  else { fails++; console.log('       RED FAIL  ' + name + ' — the check cannot fail, so it is decoration'); }
};

/* ------------------------------------------------------------- the probe --
   Runs in the page. Returns the four facts. Kept as one expression string so
   there is exactly one definition of what "a spine" means, shared by the real
   pages and by the red controls — a probe written twice would let a fixture
   pass under rules the site never faces.                                    */
const PROBE = `(() => {
  const vw = window.innerWidth;
  const lefts = new Set();
  let escapes = 0, clipped = 0;
  /* THE HERO FIRST (D12), as the reader sees it: its width, whether it leaves the viewport, whether any ancestor that
     clips cuts it, and the page's sideways scroll with the bleed in place. Then its bleed is laid back into the column
     for the walk below, because a box drawn past its ancestors on purpose makes every ancestor's scrollWidth exceed
     its clientWidth — overflow nobody hides, which "clipped" does not mean — and is restored before returning. */
  const heroes = document.querySelectorAll('[data-hero]');
  const box = heroes.length ? heroes[0].querySelector('.figbox') : null;
  let hero = 0;
  if (box) {
    const hb = box.getBoundingClientRect();
    hero = Math.round(hb.width);
    if (hb.left < -1 || hb.right > vw + 1) escapes++;
    for (let n = box.parentElement; n; n = n.parentElement) {
      if (getComputedStyle(n).overflowX === 'visible') continue;
      const nb = n.getBoundingClientRect();
      if (hb.left < nb.left - 1 || hb.right > nb.right + 1) clipped++;
    }
  }
  const pageOverflow = Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth);
  if (box) box.style.marginInline = '0px';
  const scrolls = (el) => {
    for (let n = el.parentElement; n; n = n.parentElement) {
      const ox = getComputedStyle(n).overflowX;
      if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') return true;
    }
    return false;
  };
  for (const el of document.querySelectorAll('*')) {
    const tag = el.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'HEAD' || tag === 'META'
        || tag === 'LINK' || tag === 'TITLE' || tag === 'BR' || tag === 'HTML') continue;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.display === 'inline' || cs.visibility === 'hidden') continue;
    const r = el.getBoundingClientRect();
    if (r.height < 4) continue;
    if (r.width < 280) continue;
    /* 8px, not 1px: a hairline of sub-pixel overflow on an inline-block is
       text-metric noise that flips between runs and would make the ratchet
       flap. 8px is a hidden character, which is the thing worth counting.

       AND NOT INSIDE SVG. scrollWidth on an SVG element does not mean what it
       means on an HTML one — an <svg><text> 300px wide reports a scrollWidth
       of 700 with nothing clipped and nothing scrollable. Phase 2 widened the
       figure track from 900px to the container, which pushed a handful of axis
       labels past the 280px floor and turned three pages "worse" for a reason
       that was entirely this probe's. Corrected 2026-09-04. */
    if (el.ownerSVGElement || el.tagName.toLowerCase() === 'svg') continue;
    if (el.scrollWidth - el.clientWidth >= 8) clipped++;
    if ((r.left < -1 || r.right > vw + 1) && !scrolls(el)) escapes++;
    if (r.width >= vw - 1) continue;                 /* full-bleed is the ground, not the spine */
    if (el.closest('[data-hero] .figbox')) continue; /* the hero's own edges (D12): measured as its width, below */
    lefts.add(Math.round(r.left + parseFloat(cs.paddingLeft || 0)));
  }
  if (box) box.style.marginInline = '';
  return JSON.stringify({
    spines: lefts.size, pageOverflow, escapes, clipped, heroes: heroes.length, hero,
    edges: [...lefts].sort((a, b) => a - b)
  });
})()`;

/* every built page, found rather than listed */
function pages() {
  const out = [];
  (function walk(dir) {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) { if (!skipDir(SITE, p)) walk(p); }
      else if (e.name.endsWith('.html')) out.push(path.relative(ROOT, p));
    }
  })(SITE);
  return out.sort();
}

async function measure(send, url) {
  await send('Page.navigate', { url });
  await send('Runtime.evaluate', {                       /* real wait: the page's own fonts */
    expression: 'document.fonts ? document.fonts.ready.then(()=>1) : 1', awaitPromise: true, timeout: 8000,
  });
  await settle(180);
  const per = {};
  for (const vw of VIEWPORTS) {
    await send('Emulation.setDeviceMetricsOverride',
      { width: vw, height: 900, deviceScaleFactor: 1, mobile: vw < 700 });
    await settle(220);                                   /* relayout after the resize event */
    const r = await send('Runtime.evaluate', { expression: PROBE, returnByValue: true });
    per[vw] = JSON.parse(r.result.value);
  }
  return per;
}

/* ------------------------------------------------------- the red controls --
   Five fixtures, written to a temp dir, measured by the same probe.        */
const FIXTURES = {
  'red-spread.html':
    '<style>body{margin:0}div{margin:0 auto;height:200px;background:#222}'
    + '.a{max-width:1200px}.b{max-width:900px}.c{max-width:600px}</style>'
    + '<div class="a">a</div><div class="b">b</div><div class="c">c</div>',
  'red-overflow.html':
    '<style>body{margin:0}div{width:900px;height:200px;background:#222}</style><div>wide</div>',
  'red-escape.html':
    '<style>body{margin:0;overflow-x:clip}main{max-width:1200px;margin:0 auto}'
    + '.out{position:relative;left:50%;transform:translateX(-50%);width:1900px;height:200px;background:#222}</style>'
    + '<main><div class="out">breakout</div></main>',
  'red-clip.html':
    '<style>body{margin:0}main{max-width:1200px;margin:0 auto}'
    + '.box{overflow-x:auto}.box div{width:1900px;height:200px;background:#222}</style>'
    + '<main><div class="box"><div>scrolls</div></div></main>',
  'green.html':
    '<style>body{margin:0}main{max-width:1200px;margin:0 auto;padding:0 20px}'
    + 'p,h1,table{margin:0;width:100%}table{display:block;height:200px;background:#222}</style>'
    + '<main><h1>one</h1><p>spine</p><table>t</table></main>',
};

/* ------------------------------------------------------------ the ratchet --
   Pulled out as a pure function so the comparison itself can be red-controlled
   without touching site/. The three ways a ratchet fails silently are: a number
   grows and nobody looks, a new page is never recorded, and a recorded page
   quietly disappears. All three are decided here.                           */
function diff(list, now, base) {
  /* `worse` is every number that grew, as --accept reads it; worseFact and worseMeasure are the same rows split by
     kind (2026-12-02). `unrecorded` is a FACT metric above zero with no record behind it: a page nobody accepted has
     no licence to scroll sideways, so a new page that does still fails, as it did when a missing row failed. */
  const worse = [], worseFact = [], worseMeasure = [], unrecorded = [], better = [], missing = [], stale = [];
  const bare = (rel, vw, m) => { const c = now[rel][vw][m]; if (FACTS.includes(m) && c > 0) unrecorded.push(rel + ' @' + vw + '  ' + m + ' (no record) -> ' + c); };
  for (const rel of list) {
    if (!base[rel]) { missing.push(rel); for (const vw of VIEWPORTS) for (const m of FACTS) bare(rel, vw, m); continue; }
    for (const vw of VIEWPORTS) {
      const b = base[rel][vw] || {};
      for (const m of METRICS.concat(UP)) {
        const c = now[rel][vw][m], p = cellOf(b, m);
        if (p === undefined) { missing.push(rel + ' @' + vw + '.' + m); bare(rel, vw, m); continue; }
        const up = UP.includes(m);
        const row = rel + ' @' + vw + '  ' + m + ' ' + p + ' -> ' + c;
        if (up ? c < p : c > p) { worse.push(row); (FACTS.includes(m) ? worseFact : worseMeasure).push(row); }
        else if (up ? c > p : c < p) better.push(row);
      }
    }
  }
  for (const rel of Object.keys(base)) if (!list.includes(rel)) stale.push(rel);
  return { worse, worseFact, worseMeasure, unrecorded, better, missing, stale };
}

/* WHICH FINDINGS BLOCK (2026-12-02). One definition, read by the gate below and by its red controls: the facts are
   the rows that fail the run, the measures are the rows that only move it. */
function classify(d) {
  return {
    facts: d.worseFact.concat(d.unrecorded),
    measures: d.worseMeasure.concat(d.missing, d.stale, d.better),
  };
}
const verdictOf = (d) => { const c = classify(d); return V.status(c.facts.length, c.measures.length); };

/* THE RATCHET'S BLIND SPOT, 2026-09-07/08: a page measured half-laid-out
   reads BETTER — fewer spines, nothing clipped — and --accept locked such a
   read in as an improvement, after which the honest measurement failed as a
   regression three times. An improvement on a page whose BYTES did not change
   is not an improvement; it is a degraded read. So the baseline carries a
   digest per page, and --accept keeps the old row wherever the digest is
   unchanged and the new numbers are lower, unless --accept-better says the
   author looked. Pure, so it can be red-controlled without a browser. */
function acceptMerge(list, now, base, shas, allowBetter) {
  const pages = {}, kept = [];
  for (const rel of list) {
    const fresh = Object.fromEntries(VIEWPORTS.map((v) => [v, Object.fromEntries(METRICS.concat(UP).map((m) => [m, now[rel][v][m] || 0]))]));
    const old = base[rel];
    const unchanged = old && old.sha && shas[rel] === old.sha;
    const lower = old && VIEWPORTS.some((v) => METRICS.some((m) => old[v] && old[v][m] !== undefined && fresh[v][m] < old[v][m]));
    if (unchanged && lower && !allowBetter) {
      pages[rel] = Object.assign({}, Object.fromEntries(VIEWPORTS.map((v) => [v, old[v]])), { sha: old.sha });
      kept.push(rel);
    } else {
      pages[rel] = Object.assign(fresh, { sha: shas[rel] });
    }
  }
  return { pages, kept };
}

/* the ratchet's own red controls: synthetic pages, no browser, no site/ */
function redRatchet() {
  const cell = (v) => Object.fromEntries(METRICS.map((m) => [m, v]));
  const page = (v) => Object.fromEntries(VIEWPORTS.map((w) => [w, cell(v)]));
  const clean = { 'a.html': page(3) };
  console.log('-- red controls (the ratchet, on synthetic pages)');
  red('a number that grew is caught',
    diff(['a.html'], { 'a.html': page(4) }, clean).worse.length === METRICS.length * VIEWPORTS.length);
  red('a built page missing from the baseline is caught',
    diff(['a.html', 'b.html'], { 'a.html': page(3), 'b.html': page(3) }, clean).missing.length === 1);
  red('a baseline row with no page behind it is caught',
    diff([], {}, clean).stale.length === 1);
  const same = diff(['a.html'], { 'a.html': page(3) }, clean);
  if (!same.worse.length && !same.missing.length && !same.stale.length && verdictOf(same) === V.OK) ok('an unchanged page passes the ratchet');
  else bad('an unchanged page passes the ratchet', JSON.stringify(same));
  /* facts and measures (2026-12-02): which kind of number grew decides whether the run fails or only moves */
  const grown = (m) => { const p = page(3); for (const w of VIEWPORTS) p[w][m] = 4; return diff(['a.html'], { 'a.html': p }, clean); };
  red('a page that scrolls sideways more than its record FAILS (a fact)', verdictOf(grown('pageOverflow')) === V.FAILED);
  red('a viewport escape that grew FAILS (a fact)', verdictOf(grown('escapes')) === V.FAILED);
  red('spines that grew, alone, are a moved measure, not a failure', verdictOf(grown('spines')) === V.MOVED);
  red('a clipped count that grew, alone, is a moved measure, not a failure', verdictOf(grown('clipped')) === V.MOVED);
  const zero = Object.fromEntries(VIEWPORTS.map((w) => [w, { spines: 3, pageOverflow: 0, escapes: 0, clipped: 0 }]));
  red('a clean page missing from the baseline is a moved measure, not a failure',
    verdictOf(diff(['a.html', 'b.html'], { 'a.html': page(3), 'b.html': zero }, clean)) === V.MOVED);
  red('an unrecorded page that scrolls sideways FAILS (a fact with no record behind it)',
    verdictOf(diff(['a.html', 'b.html'], { 'a.html': page(3), 'b.html': page(3) }, clean)) === V.FAILED);
  red('a baseline row with no page behind it is a moved measure, not a failure', verdictOf(diff([], {}, clean)) === V.MOVED);
  red('a number that improved and waits for --accept is a moved measure, not a failure',
    verdictOf(diff(['a.html'], { 'a.html': page(2) }, clean)) === V.MOVED);
  red('a fact that failed beside a moved measure still FAILS',
    verdictOf(diff(['a.html'], { 'a.html': page(4) }, clean)) === V.FAILED);
  /* the blind spot: a lower number on unchanged bytes is a degraded read, not an improvement */
  const withSha = { 'a.html': Object.assign(page(3), { sha: 'x' }) };
  const r1 = acceptMerge(['a.html'], { 'a.html': page(2) }, withSha, { 'a.html': 'x' }, false);
  red('a lower number on a page whose bytes did not change is NOT recorded',
    r1.kept.length === 1 && r1.pages['a.html'][1440].spines === 3);
  const r2 = acceptMerge(['a.html'], { 'a.html': page(2) }, withSha, { 'a.html': 'y' }, false);
  if (r2.kept.length === 0 && r2.pages['a.html'][1440].spines === 2) ok('a lower number on a page whose bytes changed is recorded');
  else bad('a lower number on a page whose bytes changed is recorded', JSON.stringify(r2));
  const r3 = acceptMerge(['a.html'], { 'a.html': page(2) }, withSha, { 'a.html': 'x' }, true);
  if (r3.kept.length === 0 && r3.pages['a.html'][1440].spines === 2) ok('--accept-better records it after the author looked');
  else bad('--accept-better records it after the author looked', JSON.stringify(r3));
}

async function runReds(send, dir) {
  const got = {};
  for (const [name, html] of Object.entries(FIXTURES)) {
    /* the viewport meta is not decoration here: without it Chrome lays a
       "mobile" page out at its 980px fallback and scales, so a fixture that
       overflows a phone would come back clean and the control would not fire.
       Every real page carries it, so every fixture must. */
    fs.writeFileSync(path.join(dir, name),
      '<!doctype html><meta charset="utf-8">'
      + '<meta name="viewport" content="width=device-width, initial-scale=1">' + html);
    got[name] = await measure(send, 'file://' + path.join(dir, name));
  }
  console.log('-- red controls (the probe, run against planted layouts)');
  red('three centred widths read as three spines', got['red-spread.html'][1440].spines >= 3);
  red('a block wider than a phone scrolls the page', got['red-overflow.html'][390].pageOverflow > 0);
  red('a viewport breakout is an escape', got['red-escape.html'][1440].escapes >= 1);
  red('a table scrolling inside its own box is clipped, not an escape',
    got['red-clip.html'][1440].clipped >= 1 && got['red-clip.html'][1440].escapes === 0);


  const g = got['green.html'][1440];
  if (g.spines === 1 && g.pageOverflow === 0 && g.escapes === 0 && g.clipped === 0) {
    ok('the clean fixture measures 1 spine and zero of everything else');
  } else {
    bad('the clean fixture measures 1 spine and zero of everything else',
      'got ' + JSON.stringify(g) + ' — the probe cannot pass, which makes every FAIL below meaningless');
  }
}

/* ------------------------------------------------------------------ main -- */
async function main() {
  /* GATE_PAGES (from make page, 2026-10-28): measure only the pages whose bytes moved; a baseline row with no page
     behind it is still looked for over every page. --accept and --report always measure every page */
  const all = pages();
  const scoped = MODE === 'gate' && process.env.GATE_PAGES !== undefined ? new Set(process.env.GATE_PAGES.split(/\s+/).filter(Boolean)) : null;
  const list = scoped ? all.filter((p) => scoped.has(p)) : all;
  console.log('measure battery — ' + list.length + ' built pages at ' + VIEWPORTS.join(' / ') + 'px'
    + (scoped ? ' (the ones that moved)' : '') + (MODE === 'gate' ? '' : '   [' + MODE + ']'));

  redRatchet();
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'measure-red-'));
  const now = {};
  let browser = null;
  await withChrome(async (send) => {
    await send('Page.enable');
    try { browser = (await send('Browser.getVersion')).product; } catch (e) { browser = null; }
    await runReds(send, tmp);
    console.log('-- the site');
    for (const rel of list) {
      try { now[rel] = await measure(send, 'file://' + path.join(ROOT, rel)); }
      catch (e) { throw new Error('page ' + rel.replace(/^site\//, '') + ' — ' + e.message + ' (a hung Chrome: kill it and rerun this gate alone)'); }
    }
  }, { port: 9233 });
  for (const f of fs.readdirSync(tmp)) fs.unlinkSync(path.join(tmp, f));
  fs.rmdirSync(tmp);

  const base = fs.existsSync(BASELINE) ? JSON.parse(fs.readFileSync(BASELINE, 'utf8')) : { pages: {} };
  const d = diff(list, now, base.pages);
  const { worse, worseFact, worseMeasure, unrecorded, better, missing } = d;
  const stale = scoped ? Object.keys(base.pages).filter((r) => !all.includes(r)) : d.stale;

  if (MODE === 'report') {
    const rows = list.map((r) => [r, now[r][1440], now[r][390]])
      .sort((a, b) => b[1].spines - a[1].spines);
    for (const [r, a, m] of rows) {
      console.log('  ' + r.replace(/^site\//, '').padEnd(42)
        + ' spines ' + String(a.spines).padStart(3)
        + ' · escapes ' + String(a.escapes).padStart(2)
        + ' · clipped ' + String(a.clipped).padStart(2)
        + '   |  390: overflow ' + String(m.pageOverflow).padStart(4)
        + ' · spines ' + String(m.spines).padStart(2)
        + ' · clipped ' + String(m.clipped).padStart(2));
    }
    const tot = (m, vw) => list.reduce((s, r) => s + now[r][vw][m], 0);
    console.log('\n  TOTALS  @1440 spines ' + tot('spines', 1440) + ' · escapes ' + tot('escapes', 1440)
      + ' · clipped ' + tot('clipped', 1440)
      + '   @390 overflow ' + tot('pageOverflow', 390) + 'px · clipped ' + tot('clipped', 390));
    return;
  }

  if (MODE === 'accept') {
    /* A PAGE THAT MEASURED AS NOTHING IS NOT A MEASUREMENT, 2026-09-05 — the
       same lesson check-render already carries about a clean zero, learned here
       the expensive way. A built page always sits on at least a container edge
       and a text edge, so `spines: 1` at BOTH viewports means the page did not
       render before it was read: on 2026-09-05 the 1 MB plates page timed out
       under Chrome contention and was recorded as 1/1/0/0/0. That row is worse
       than useless — it is a FALSE GREEN, because a page recorded at one spine
       passes every future run whatever it does. Refuse to write it, and say
       which page, rather than quietly baking a blind spot into the ratchet. */
    const blind = list.filter((r) => VIEWPORTS.every((v) => now[r][v].spines <= 1));
    if (blind.length) {
      console.log('\nREFUSED to record ' + blind.length + ' page(s) that measured as NOTHING'
        + ' (one spine at every viewport — the page did not render):\n  '
        + blind.slice(0, 8).join('\n  ')
        + '\n  Re-run when the machine is quiet. A row like this passes forever and gates nothing.');
      process.exit(1);
    }
    if (worse.length && !ACCEPT_WORSE) {
      console.log('\nREFUSED to record ' + worse.length + ' worse number(s). The ratchet only turns one way.\n  '
        + worse.slice(0, 8).join('\n  ') + (worse.length > 8 ? '\n  …' : '')
        + '\n  Fix them, or pass --accept-worse and say why in the commit.');
      process.exit(1);
    }
    const shas = Object.fromEntries(list.map((r) => [r, shaOf(r)]));
    const merged = acceptMerge(list, now, base.pages || {}, shas, ACCEPT_BETTER);
    const out = {
      note: 'Recorded layout geometry per built page, with the page\'s sha256 at recording. tools/check-measure.js refuses any number that grows, '
        + 'and --accept refuses to LOWER a row whose page bytes did not change (a lower read on unchanged bytes is a page measured before it rendered) unless --accept-better. '
        + 'Lower these by fixing the page, never by editing this file. `browser` is the Chrome that recorded these numbers: a layout ruler is a browser measurement, and a whole-baseline shift after an upgrade is the browser, not the pages.',
      recorded: new Date().toISOString().slice(0, 10),
      browser: browser || (base.browser || null),
      viewports: VIEWPORTS, metrics: METRICS,
      pages: merged.pages,
    };
    fs.writeFileSync(BASELINE, JSON.stringify(out, null, 2) + '\n');
    console.log('\nrecorded ' + list.length + ' pages to ' + path.relative(ROOT, BASELINE)
      + (better.length ? '  (' + better.length + ' number(s) improved)' : ''));
    if (merged.kept.length) console.log('  KEPT the old row on ' + merged.kept.length + ' page(s) whose bytes did not change but measured lower — a degraded read, not an improvement:\n    '
      + merged.kept.slice(0, 8).join('\n    ') + (merged.kept.length > 8 ? '\n    …' : '') + '\n  Look at the page and pass --accept-better if the improvement is real.');
    return;
  }

  console.log('-- the ratchet');
  /* A LAYOUT RULER IS A BROWSER MEASUREMENT. Chrome auto-updates; its text metrics and
     flex rounding move with it, so a whole-baseline shift on pages whose BYTES DID NOT
     CHANGE is the browser, not the pages. The gate cannot decide which it is, so it
     states the fact and leaves the ruling to the author (2026-09-09: 152.0.7977.77 →
     .83 moved two skyaudit app pages from 4/4/5 to 6/6/7 spines, stable over three runs
     on identical bytes). */
  if (base.browser && browser && base.browser !== browser) {
    console.log('  NOTE  the baseline was recorded under ' + base.browser + ' and this run is ' + browser
      + ' — a difference on pages whose bytes did not change is the browser, not the page');
  } else if (!base.browser && browser) {
    console.log('  NOTE  the baseline records no browser version; this run is ' + browser + ' (--accept records it)');
  }
  if (missing.length) note('every built page is in the baseline',
    missing.length + ' unrecorded: ' + missing.slice(0, 6).join(', ') + (missing.length > 6 ? ' …' : '')
    + '\n        run: node tools/check-measure.js --accept');
  else ok('every built page is in the baseline', '[' + list.length + ' pages]');

  if (stale.length) note('every baseline row has a page behind it',
    stale.length + ' with no page: ' + stale.slice(0, 6).join(', '));
  else ok('every baseline row has a page behind it');

  /* the ratchet, in its two kinds (2026-12-02). The fact: a page to drag sideways, content outside the viewport. */
  const wider = worseFact.concat(unrecorded);
  const cells = list.length * VIEWPORTS.length;
  if (wider.length) bad('no page scrolls sideways or leaves the viewport more than its record',
    wider.length + ' regression(s):\n        ' + wider.slice(0, 12).join('\n        ')
    + (wider.length > 12 ? '\n        …' : ''));
  else ok('no page scrolls sideways or leaves the viewport more than its record', '[' + (cells * FACTS.length) + ' numbers]');

  /* the measure: columns and clipped boxes. It moves, the author looks, nothing stops. */
  if (worseMeasure.length) note('no page got looser or more clipped',
    worseMeasure.length + ' moved:\n        ' + worseMeasure.slice(0, 12).join('\n        ')
    + (worseMeasure.length > 12 ? '\n        …' : ''));
  else ok('no page got looser or more clipped', '[' + (cells * (METRICS.length - FACTS.length)) + ' numbers]');

  if (better.length) note('no improved number waits for --accept',
    better.length + ' number(s) IMPROVED — `--accept` to lock them in:\n        '
    + better.slice(0, 8).join('\n        ') + (better.length > 8 ? '\n        …' : ''));
  else ok('no improved number waits for --accept');

  const debt = (m, vw) => list.reduce((s, r) => s + now[r][vw][m], 0);
  console.log('\n  outstanding debt   @1440 spines ' + debt('spines', 1440)
    + ' · escapes ' + debt('escapes', 1440) + ' · clipped ' + debt('clipped', 1440)
    + '   @390 page-overflow ' + debt('pageOverflow', 390) + 'px');
  console.log('  ' + checks + ' checks, ' + fails + ' failed, ' + moved + (moved === 1 ? ' measure' : ' measures') + ' moved'
    + (moved && !fails ? ' (a report: exit ' + V.MOVED + ')' : '') + ' · ' + reds + '/' + redTotal + ' red controls fired');
  V.exit(fails, moved);
}

main().catch((e) => { console.error('MEASURE REFUSED: ' + e.message); process.exit(1); });
