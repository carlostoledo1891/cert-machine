#!/usr/bin/env node
/* Run named builders without synchronizing unrelated pages or changing the last site check.
   Some builders produce their own site assets directly.

   make page R="curveseeds pu"  run only these builders
   make page                    synchronize and check the site
   make page R=pu SYNC=1        build pu, then synchronize and check
   make page R=pu ALL=1         build pu, then synchronize and check all pages

   NO GATES BY DEFAULT (2026-12-17, on the operator's word: page builds run no batteries and pages need no pinned
   data; evidence is a GitHub link, Zenodo or a PDF). A sync runs the site build and the link and redirect check only.
   CHECK=1 runs the old page gates as well (copy census, style, marks, the one-page Chrome checks, render, the ruler).
     make page SYNC=1           build the site, check links and redirects
     make page SYNC=1 CHECK=1   the same, plus the page gates below
   WITH CHECK=1, a new page fails the gates until its baselines are accepted, in this order and with every page present:
   node tools/check-measure.js --accept, check-render.js --accept, check-style.js --accept.

   ONLY WHAT CHANGED (2026-10-28). Render and the ruler drove all ~134 pages in Chrome on every loop, ~4 minutes to check
   one edited page. Now they drive only the pages whose bytes moved since the last time this loop saw both gates green:
   a green run writes the hash of every site/ file to .gated-pages.json (git-ignored, this checkout's memory), and the
   next run drives a page when its own bytes differ from that record, or a file beside it or named in it does (a
   script, a style, a data file). A change to either gate, its baseline or the Chrome client drives every page, and so
   does a missing record. Nothing moved: the two Chrome gates do not run. Their full runs stay where they were: `make
   control`, `make site`, every --accept; ALL=1 drives every page here too. */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const SITE = path.join(ROOT, 'site');
const GATED = path.join(ROOT, '.gated-pages.json');
const GATES = ['tools/check-render.js', 'tools/check-measure.js', 'design/render-baseline.json', 'design/measure-baseline.json', 'design/cdp.js'];
const { skipDir } = require(path.join(ROOT, 'design', 'zones.js'));
/* THE ONE-PAGE GATES RUN WHEN THEIR PAGE MOVED (2026-12-02). Each of these drives a single page in Chrome; they ran on
   every loop whatever was edited — about 45 s for pages nobody had touched. Now each runs when its page is among the
   pages the change reached, when its own file changed, or when there is no green record. ALL=1 runs them all. */
const ONE_PAGE = [
  { label: 'home (plain marketing, three lines a block)', file: 'tools/check-home.js', page: 'site/index.html', tail: 3 },
  { label: 'textbook machine (no layout shift under any control)', file: 'tools/check-textbook-machine.js', page: 'site/instruments/textbook-machine/index.html', tail: 2 },
  { label: 'claims page (the tab\'s words against Node, no layout shift)', file: 'tools/check-textbook-claims.js', page: 'site/instruments/textbook-machine/claims/index.html', tail: 3 },
];

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
function hashes() {
  const out = {};
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (!skipDir(SITE, p)) walk(p); }
      else out[path.relative(ROOT, p)] = sha(p);
    }
  })(SITE);
  for (const g of GATES.concat(ONE_PAGE.map((x) => x.file))) out[g] = sha(path.join(ROOT, g));
  return out;
}
/* the pages a change can reach: its own page, the pages beside a changed asset, the pages that name it; null = all */
function reached(before, after) {
  if (!before || GATES.some((g) => before[g] !== after[g])) return null;
  const moved = Object.keys(after).filter((f) => before[f] !== after[f]);
  const pages = Object.keys(after).filter((f) => f.endsWith('.html'));
  const hit = new Set(moved.filter((f) => f.endsWith('.html')));
  for (const f of moved.filter((m) => !m.endsWith('.html'))) {
    const dir = path.dirname(f), base = path.basename(f);
    for (const p of pages) if (path.dirname(p) === dir || fs.readFileSync(path.join(ROOT, p), 'utf8').includes(base)) hit.add(p);
  }
  return [...hit].sort();
}

const names = (process.env.R || '').split(/\s+/).filter(Boolean);
const builders = names.map((n) => n === 'playground' ? 'playground/build.js'
  : n.startsWith('apps/') ? n.replace(/\/$/, '') + '/build.js' : 'tools/build-report-' + n + '.js');
const missing = builders.filter((b) => !fs.existsSync(path.join(ROOT, b)));
if (missing.length) { console.error('make page: no builder ' + missing.join(', ')); process.exit(2); }

const t0 = Date.now();
const secs = (t) => ((Date.now() - t) / 1000).toFixed(0) + ' s';
/* a step prints its last lines when green and everything when red — a gate's verdict is its exit status, never a grep */
function step(label, file, args = [], tail = 2, env = {}) {
  const t = Date.now();
  const r = cp.spawnSync(process.execPath, [file, ...args], { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: Object.assign({}, process.env, env) });
  const out = ((r.stdout || '') + (r.stderr || '')).trim().split('\n');
  /* exit 3 (tools/lib/verdict.js): no fact failed and a page-quality measure moved — a report, printed, and the loop goes on */
  if (r.status === 3) { console.log('  note ' + label + '  (' + secs(t) + ') — a measure moved: a report, not a failure\n       ' + out.slice(-14).join('\n       ')); return; }
  if (r.status !== 0) {
    console.error('  RED  ' + label + '  (exit ' + r.status + ', ' + secs(t) + ')\n      ' + out.slice(-30).join('\n      '));
    if (/check-(measure|render|style)/.test(file)) console.error('  a new page? accept its baselines in this order: check-measure, check-render, check-style (each --accept)');
    process.exit(1);
  }
  console.log('  ok   ' + label + '  (' + secs(t) + ')' + (tail ? '\n       ' + out.slice(-tail).join('\n       ') : ''));
}

for (const b of builders) step('build ' + b, b, [], 1);
if (builders.length && process.env.SYNC !== '1' && process.env.ALL !== '1') {
  console.log('make page: named builders complete. Site sync and page checks skipped.');
  process.exit(0);
}
step('sync site/', 'tools/build-site.js', [], 1);
step('links and redirects', 'tools/check-links.js', [], 1);
if (process.env.CHECK !== '1' && process.env.ALL !== '1') {
  console.log('make page: ' + (names.length ? names.join(' ') : 'sync only') + ' — green in ' + secs(t0) + '; page gates not run (CHECK=1 runs them)');
  process.exit(0);
}
step('copy census', 'tools/check-copy.js', [], 1);
step('style', 'tools/check-style.js', [], 1);
step('marks (pointed numbers re-read)', 'tools/check-marks.js', [], 1);
const now = hashes();
const last = (() => { try { return JSON.parse(fs.readFileSync(GATED, 'utf8')); } catch (e) { return null; } })();
const scope = process.env.ALL === '1' ? null : reached(last, now);
const env = scope ? { GATE_PAGES: scope.join(' ') } : {};
console.log('       ' + (!scope ? 'every page driven' + (process.env.ALL === '1' ? ' (ALL=1)' : ' (no green record, or a gate or baseline moved)')
  : scope.length ? scope.length + ' page(s) moved since the last green gates: ' + scope.slice(0, 6).map((p) => p.replace(/^site\//, '')).join(', ') + (scope.length > 6 ? ' …' : '')
  : 'no page moved since the last green gates'));
for (const g of ONE_PAGE) {
  if (!scope || scope.includes(g.page) || !last || last[g.file] !== now[g.file]) step(g.label, g.file, [], g.tail);
  else console.log('  --   ' + g.label.split(' (')[0] + ': its page did not move, not run');
}
if (scope && !scope.length) console.log('  --   render and measure not run');
else {
  step('render', 'tools/check-render.js', [], 1, env);
  if (process.env.MEASURE !== '0') step('measure (the ruler)', 'tools/check-measure.js', [], 1, env);
  else console.log('  --   measure skipped (MEASURE=0) — run it before the commit that ships the page');
}
/* the record of what was gated: written when every gate that applies ran (not under MEASURE=0 with pages still to measure) */
if (process.env.MEASURE !== '0' || (scope && !scope.length)) fs.writeFileSync(GATED, JSON.stringify(now) + '\n');
console.log('make page: ' + (names.length ? names.join(' ') : 'sync only') + ' — green in ' + secs(t0) + '; no battery ran (make test / make site run them)');
