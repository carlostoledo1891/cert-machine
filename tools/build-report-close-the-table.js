#!/usr/bin/env node
/* build-report-close-the-table.js — reports/close-the-table.html: Close the Table, an RL environment of 46 tasks
   from constant-weight codes, each graded exactly, and what four frontier models did on them. Written on the operator's
   word of 19 December 2026 ("build a report page already before running the other models"); rewritten the same day
   around the question it answers, on his word ("adapt the page narrative to be more inline with the question raised").

   EVERY NUMBER IS READ FROM THE RUN TABLES in corpus/close-the-table/results/ (runs.csv: the runs on my Mac;
   pod_runs.csv: the runs on rented machines: clean-1 and clean-2 Claude Opus 5.5, clean-3 Claude Fable 5.2, or-1 to
   or-3 GPT-6.3 Astra and Gemini 4 Argon through OpenRouter; ladder.csv and solver_seeds.csv: my solver; harbor.csv: the
   reference and empty agents under Harbor). A run's outcome is the grader's pass or fail on its answer file, as
   written in the table when the run was graded. The builder re-grades every stored answer that the tables mark
   solved and refuses if one no longer passes.

   MODELS. Each panel of the hero is one model, in the order of MODELS below; a model with no runs is not drawn.
   Adding GPT or Gemini means adding their runs to the tables (same columns, their own `model` value) and a line here.

   usage: node tools/build-report-close-the-table.js                                                               MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const die = (m) => { console.error('CLOSE-THE-TABLE REPORT REFUSED: ' + m); process.exit(1); };

const ENV = 'corpus/close-the-table';
const RES = ENV + '/results';
const ZIP = 'corpus/close-the-table-2026-12-19f.zip';   /* served at /reports/ by tools/build-site.js */
/* the page's own share card (tools/build-og-report.js 'close-the-table'); none in core, where the page is not served */
const OG_CARD = () => { try { return { image: '/og-close-the-table.png', alt: require(path.join(ROOT, 'tools', 'build-og-report.js')).alt('close-the-table') }; } catch (_) { return undefined; } };
const ZIP_OUT = 'close-the-table-2026-12-19f.zip';   /* the earlier releases stay served beside it */
const MODELS = [{ id: 'claude-opus-5.5', name: 'Claude Opus 5.5', short: 'Opus 5.5' }, { id: 'claude-fable-5.2', name: 'Claude Fable 5.2', short: 'Fable 5.2' },
  { id: 'gpt-6.3-astra', name: 'GPT-6.3 Astra', short: 'GPT-6.3 Astra' }, { id: 'gemini-4-argon', name: 'Gemini 4 Argon', short: 'Gemini 4 Argon' },
  { id: 'grok-4.7', name: 'Grok 4.7', short: 'Grok 4.7' }, { id: 'kimi-k3.1-pro', name: 'Kimi K3.1 Pro', short: 'Kimi K3.1 Pro' }];
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const e = C.esc;
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const num = (n) => Number(n).toLocaleString('en-US');

/* ---- the tables ---- */
function csv(rel) {
  const txt = fs.readFileSync(path.join(ROOT, rel), 'utf8').replace(/\r/g, '');
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) { if (c === '"' && txt[i + 1] === '"') { f += '"'; i++; } else if (c === '"') q = false; else f += c; continue; }
    if (c === '"') q = true; else if (c === ',') { row.push(f); f = ''; } else if (c === '\n') { row.push(f); rows.push(row); row = []; f = ''; } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const [h, ...body] = rows;
  return body.filter((r) => r.length > 1).map((r) => Object.fromEntries(h.map((k, i) => [k, r[i]])));
}
const REG = JSON.parse(fs.readFileSync(path.join(ROOT, ENV, 'registry.json'), 'utf8'));
const TASK = Object.fromEntries(REG.tasks.map((t) => [t.name, t]));
const MAC = csv(RES + '/runs.csv'), POD = csv(RES + '/pod_runs.csv'), LAD = csv(RES + '/ladder.csv'), SEEDS = csv(RES + '/solver_seeds.csv'), HARB = csv(RES + '/harbor.csv');
if (REG.tasks.length !== 46) die('the registry does not hold 46 tasks');

/* one list of runs, each with where it ran and which prompt it had */
const RUNS = [];
for (const r of MAC) {
  if (!TASK[r.task]) die('runs.csv names an unknown task ' + r.task);
  RUNS.push({ id: r.run, task: r.task, model: r.model, ok: r.certified === 'yes', blocks: +r.valid_blocks, target: +r.target,
    minutes: +r.budget_minutes, secs: +r.wall_seconds, where: r.other_load_on_machine === 'yes' ? 'busy' : 'mac',
    prompt: r.condition === 'build+hint' ? 'hint' : 'plain', declared: r.declared });
}
/* the symmetry-hint runs (results/symhint_plan.md) are a separate experiment: kept apart, never pooled with RUNS */
const SYMH = [];
for (const r of POD) {
  if (!TASK[r.task]) die('pod_runs.csv names an unknown task ' + r.task);
  (r.arm === 'symhint' ? SYMH : RUNS).push({ id: r.run, task: r.task, model: r.model, ok: r.certified === 'yes', blocks: +r.valid_blocks, target: +r.target,
    minutes: +r.budget_minutes, secs: +r.wall_seconds, where: r.experiment, arm: r.arm, prompt: r.arm === 'hint' ? 'hint' : 'plain', declared: r.declared, note: r.agent_note, usd: r.cost_usd ? +r.cost_usd : null });
}
for (const r of [...RUNS, ...SYMH]) if (!MODELS.some((x) => x.id === r.model)) die('a run of a model the page does not list: ' + r.model);

/* ---- every solved run's stored answer still passes the grader ---- */
{
  const ansDir = path.join(ROOT, RES, 'answers');
  let checked = 0;
  for (const r of [...RUNS, ...SYMH].filter((x) => x.ok)) {
    const t = TASK[r.task], f = path.join(ansDir, r.id + '.json');
    if (!fs.existsSync(f)) die('no stored answer for the solved run ' + r.id);
    const args = [path.join(ROOT, ENV, 'grade.py'), String(t.n), String(t.w), String(t.target), f];
    if (t.kind === 'finish') args.push(path.join(ROOT, ENV, 'tasks', r.task, 'environment', 'given.json'));
    const g = cp.spawnSync('python3', ['-I', ...args], { encoding: 'utf8' });
    if (g.status !== 0) die('the stored answer of ' + r.id + ' no longer passes: ' + (g.stdout || g.stderr).trim());
    checked++;
  }
  /* red control: an answer one set short must fail */
  const r0 = RUNS.find((x) => x.ok && TASK[x.task].kind === 'build'), t0 = TASK[r0.task];
  const ans = JSON.parse(fs.readFileSync(path.join(ansDir, r0.id + '.json'), 'utf8')).slice(1);
  const tmp = path.join(require('os').tmpdir(), 'ctt-red-' + process.pid + '.json');
  fs.writeFileSync(tmp, JSON.stringify(ans));
  const g = cp.spawnSync('python3', ['-I', path.join(ROOT, ENV, 'grade.py'), String(t0.n), String(t0.w), String(t0.target), tmp], { encoding: 'utf8' });
  fs.unlinkSync(tmp);
  if (g.status !== 1) die('red control: an answer one set short was not failed by the grader');
  if (!checked) die('no solved run to re-grade');
}
for (const h of HARB) if (h.reference_solution_reward !== '1.0' || h.empty_agent_reward !== '0.0') die('Harbor: ' + h.task + ' does not score 1 for the reference and 0 for the empty agent');
if (HARB.length !== 46) die('Harbor results do not cover the 46 tasks');

/* ---- counts the prose uses ---- */
const plain = (r) => r.prompt === 'plain';
const of = (rs) => ({ k: rs.filter((r) => r.ok).length, n: rs.length });
const ofs = (o) => o.k + ' of ' + o.n;
const runsOf = (task, model, f = plain) => RUNS.filter((r) => r.task === task && r.model === model && f(r));
const OPUS = MODELS[0].id;
const finishTasks = REG.tasks.filter((t) => t.kind === 'finish');
const buildTasks = REG.tasks.filter((t) => t.kind === 'build');
const zone = (o) => (o.n === 0 ? 'not run' : o.k === o.n ? 'every run' : o.k === 0 ? 'never solved' : 'some runs');
const anyRun = () => true;
const ZT = Object.fromEntries(finishTasks.map((t) => [t.name, zone(of(runsOf(t.name, OPUS, anyRun)))]));
const never = finishTasks.filter((t) => ZT[t.name] === 'never solved');
const neverRuns = never.flatMap((t) => runsOf(t.name, OPUS, anyRun));
const neverClean = neverRuns.filter((r) => r.where === 'clean-2' || r.where === 'clean-1');
const never2h = neverRuns.filter((r) => r.minutes === 120);
if (of(neverRuns).k !== 0) die('a never-solved task has a solved run');
const buildAll = buildTasks.map((t) => ({ t, o: of(runsOf(t.name, OPUS)) }));
const buildAlways = buildAll.filter((b) => b.o.n && b.o.k === b.o.n);
const buildSome = buildAll.filter((b) => b.o.n && b.o.k < b.o.n);
const b64 = of(runsOf('build-64', OPUS));
const allOpus = RUNS.filter((r) => r.model === OPUS);
/* the band test on the first rented machine, and the same tasks on the busy Mac */
const BT = ['finish-64-17', 'finish-64-16', 'finish-81-20'];
const isOpus = (r) => r.model === OPUS;
const busyBand = of(RUNS.filter((r) => isOpus(r) && BT.includes(r.task) && r.where === 'busy' && r.minutes === 25));
const cleanPlain = of(RUNS.filter((r) => isOpus(r) && BT.includes(r.task) && r.where === 'clean-1' && r.arm === 'plain'));
const cleanHint = of(RUNS.filter((r) => isOpus(r) && BT.includes(r.task) && r.where === 'clean-1' && r.arm === 'hint'));
/* the middle tasks repeated on rented machines: every plain or control run there on a task that is not never solved */
const cleanMid = RUNS.filter((r) => isOpus(r) && (r.where === 'clean-1' || r.where === 'clean-2') && plain(r) && !never.some((t) => t.name === r.task));
const cleanBand = of(cleanMid), cleanMidTasks = new Set(cleanMid.map((r) => r.task)).size;
if (never.length !== 5 || cleanBand.n !== 13) die('expected five never-solved tasks and 13 middle runs on rented machines; the prose was written for those');
const seedOf = (task) => ({ k: SEEDS.filter((s) => s.task === task && s.solver_outcome === 'found').length, n: SEEDS.filter((s) => s.task === task).length });
const seedAll = { k: BT.reduce((s, t) => s + seedOf(t).k, 0), n: BT.reduce((s, t) => s + seedOf(t).n, 0) };
for (const s of SEEDS) if (s.solver_outcome === 'found' && s.answer_passes_grader !== 'yes') die('a solver seed answer is marked found but not passing');
const LADDER = Object.fromEntries(LAD.map((l) => [l.task, l]));
if (busyBand.k !== 0) die('the band tasks were solved on the busy Mac; the page says they were not');
if (!(cleanPlain.k > cleanHint.k)) die('the advice no longer does worse than the plain prompt; the page says it did not help');

/* ---- the hero: the dial, one panel per model ---- */
const shown = (t) => (t.given ?? 0);
function givenCount(name) { return JSON.parse(fs.readFileSync(path.join(ROOT, ENV, 'tasks', name, 'environment', 'given.json'), 'utf8')).length; }
const FIN = finishTasks.map((t) => ({ ...t, shown: givenCount(t.name) }));
const CODES = [...new Set(FIN.map((t) => t.n))].sort((x, y) => x - y);
const solverWord = (task) => {
  const l = LADDER[task];
  if (!l) return 'not run';
  if (l.solver_outcome === 'found') return 'found, ' + num(l.search_steps) + ' steps';
  if (/candidate/.test(l.solver_outcome)) return 'not tried, over 1M candidates';
  return 'not found in ' + num(l.step_limit / 1e6) + 'M steps';
};
const ORDER = { 'or-4': 0, 'or-1': 0, 'or-2': 0, 'or-3': 0, 'clean-3': 0, 'clean-2': 0, 'clean-1': 0, mac: 1, busy: 2 };
const ord = (r) => ORDER[r.where] * 2 + (r.prompt === 'hint' ? 1 : 0);
const whereWord = { 'clean-1': 'rented machine 1', 'clean-2': 'rented machine 2', 'clean-3': 'rented machine 3', 'or-1': 'rented machine 4', 'or-2': 'rented machine 5', 'or-3': 'rented machine 6', 'or-4': 'rented machine 7', mac: 'my Mac, quiet', busy: 'my Mac, busy' };
function dot(x, y, r, head) {
  const two = r.minutes === 120, op = r.where === 'busy' ? ' opacity="0.45"' : '';
  const val = (r.ok ? 'solved' : 'not solved, ' + r.blocks + ' of ' + r.target + ' sets') + ' · ' + whereWord[r.where] + ' · ' + (two ? 'two hours' : '25 minutes');
  const fill = r.ok ? 'var(--ink)' : 'none', stroke = r.ok ? 'var(--ink)' : 'var(--ink-3)';
  if (r.prompt === 'hint') return '    <path ' + CH.hit('d="M' + x + ' ' + (y - 6.5) + ' l6.5 6.5 l-6.5 6.5 l-6.5 -6.5 z" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"' + op, head, val + ' · with one sentence of advice').trim() + '/>';
  if (two) return '    <rect ' + CH.hit('x="' + (x - 5) + '" y="' + (y - 5) + '" width="10" height="10" rx="1.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"' + op, head, val).trim() + '/>';
  return '    <circle ' + CH.hit('cx="' + x + '" cy="' + y + '" r="5.5" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.6"' + op, head, val).trim() + '/>';
}
function hero(w, narrow) {
  const body = []; let y = 14;
  const alt = [];
  for (const M of MODELS.filter((x) => x.id === OPUS)) {
    body.push(CH.txt(8, y + 4, M.name + ', the finish tasks', 't-ax', 'start')); y += 14;
    for (const n of CODES) {
      const ts = FIN.filter((t) => t.n === n && (M.id === OPUS || runsOf(t.name, M.id, anyRun).length)).sort((p, q) => q.shown - p.shown);
      if (!ts.length) continue;
      y += 26; body.push(CH.txt(8, y, n + ' points, ' + ts[0].target + ' sets', 't-ax', 'start'));
      if (!narrow) { body.push(CH.txt(262, y, 'runs', 't-lab', 'start')); body.push(CH.txt(420, y, 'solved', 't-lab', 'start')); body.push(CH.txt(640, y, 'my solver, one seed', 't-lab', 'start')); }
      y += 6;
      for (const t of ts) {
        const rs = runsOf(t.name, M.id, anyRun).sort((p, q) => ord(p) - ord(q) || p.minutes - q.minutes);
        const o = of(rs), z = zone(o), head = t.name + ' · ' + t.shown + ' of ' + t.target + ' sets shown';
        alt.push(M.name + ', ' + t.name + ': ' + (o.n ? o.k + ' of ' + o.n + ' runs solved' : 'not run') + '; solver ' + solverWord(t.name));
        y += narrow ? 20 : 22;
        body.push(CH.txt(8, y + 4, t.shown + ' of ' + t.target + ' shown', 't-ax', 'start'));
        const x0 = narrow ? 150 : 268;
        rs.forEach((r, i) => body.push(dot(x0 + i * 15, y, r, head)));
        if (narrow) {
          y += 16;
          body.push(CH.txt(8, y + 4, z + (o.n ? ' (' + o.k + '/' + o.n + ')' : '') + ' · solver: ' + (LADDER[t.name] && LADDER[t.name].solver_outcome === 'found' ? 'finds it' : LADDER[t.name] && /candidate/.test(LADDER[t.name].solver_outcome) ? 'not tried' : 'does not'), 't-lab', 'start'));
        } else {
          const nh = rs.filter((r) => r.prompt === 'hint').length;
          body.push(CH.txt(420, y + 4, z + (o.n ? ', ' + o.k + ' of ' + o.n : '') + (nh ? ' (' + nh + ' with advice)' : ''), z === 'never solved' ? 't-lab' : 't-ax', 'start'));
          body.push(CH.txt(640, y + 4, solverWord(t.name), 't-lab', 'start'));
        }
      }
      y += 8;
    }
    y += 16;
  }
  /* key */
  const kx = 8; y += 4;
  const key = [[{ ok: true, minutes: 25, where: 'mac', blocks: 0, target: 0 }, 'solved (grader passed)'], [{ ok: false, minutes: 25, where: 'mac', blocks: 0, target: 0 }, 'not solved'],
    [{ ok: false, minutes: 120, where: 'mac', blocks: 0, target: 0 }, 'two-hour run'], [{ ok: false, minutes: 25, where: 'mac', prompt: 'hint', blocks: 0, target: 0 }, 'one sentence of advice added'], [{ ok: false, minutes: 25, where: 'busy', blocks: 0, target: 0 }, 'made while my Mac was busy']];
  let kxx = kx;
  key.forEach(([r, t], i) => {
    if ((narrow && i > 0) || (!narrow && i === 3)) { y += 18; kxx = kx; }
    body.push(dot(kxx + 6, y, r, 'key', t).replace(/ data-[a-z-]+="[^"]*"/g, ''));
    body.push(CH.txt(kxx + 18, y + 4, t, 't-lab', 'start'));
    kxx += narrow ? 175 : 290;
  });
  y += 14;
  return [CH.open({ w, h: y, alt: 'The finish tasks, one row per setting, one mark per run. ' + alt.join('. ') + '.' }), ...body, CH.close].join('\n');
}
/* ---- the four models on the five hardest tasks and the control ---- */
const FABLE = MODELS[1].id, GPT = MODELS[2].id, GEM = MODELS[3].id, GROK = MODELS[4].id, KIMI = MODELS[5].id;
const CTL = 'finish-64-17';
const rented = (r) => r.where.startsWith('clean') || r.where.startsWith('or-');
const isHard = (r) => never.some((t) => t.name === r.task);
const fableRuns = RUNS.filter((r) => r.model === FABLE), fableHard = fableRuns.filter(isHard), fableCtl = fableRuns.filter((r) => r.arm === 'control');
const gptRuns = RUNS.filter((r) => r.model === GPT), gptHard = gptRuns.filter(isHard), gptCtl = gptRuns.filter((r) => r.arm === 'control');
const gemRuns = RUNS.filter((r) => r.model === GEM), gemHard = gemRuns.filter(isHard), gemCtl = gemRuns.filter((r) => r.arm === 'control');
const opusCtl2 = RUNS.filter((r) => isOpus(r) && r.where === 'clean-2' && r.arm === 'control');
if (fableRuns.some((r) => r.where !== 'clean-3')) die('a Fable run outside the third rented machine');
if (fableHard.length !== 15 || fableCtl.length !== 1 || fableHard.length + fableCtl.length !== fableRuns.length || of(fableHard).k !== 0) die('expected 15 failed Fable runs on the hardest tasks and one control; the prose was written for those');
if (!fableCtl[0].ok || opusCtl2.length !== 1 || opusCtl2[0].ok) die('the control outcomes changed; the prose says Fable solved it and Opus did not on the second machine');
if (gptHard.length !== 5 || of(gptHard).k !== 5 || new Set(gptHard.map((r) => r.task)).size !== 5 || gptCtl.length !== 1 || !gptCtl[0].ok || gptRuns.length !== 6) die('expected GPT-6.3 Astra to have solved each hard task once and the control once; the prose was written for that');
if (gemRuns.length !== 6 || gemCtl.length !== 1 || !gemCtl[0].ok || gemHard.length !== 5 || new Set(gemHard.map((r) => r.task)).size !== 5 || of(gemHard).k !== 0) die('expected Gemini 4 Argon to have solved the control and failed each hard task once; the prose was written for that');
const xRuns = RUNS.filter((r) => r.model === GROK || r.model === KIMI);
for (const M of [GROK, KIMI]) { const rs = xRuns.filter((r) => r.model === M); if (rs.length !== 2 || rs.some((r) => r.ok) || !rs.some((r) => r.arm === 'control') || !rs.some((r) => r.task === 'finish-64-15')) die('expected ' + M + ' to have failed the control and finish-64-15; the prose was written for that'); }
for (const r of [...gptRuns, ...gemRuns, ...xRuns]) if (!r.where.startsWith('or-') || r.usd == null) die('an OpenRouter run without its machine or its cost: ' + r.id);
const claudeHard = neverRuns.length + fableHard.length;
const claudeGaps = [...neverRuns, ...fableHard].map((r) => r.target - r.blocks), gapLo = Math.min(...claudeGaps), gapHi = Math.max(...claudeGaps);
const word = (n) => ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'][n] || String(n);
const mins = (r) => Math.max(1, Math.round(r.secs / 60));
const usd = (x) => 'US$' + x.toFixed(2);
const gptMin = Math.min(...gptHard.map(mins)), gptMax = Math.max(...gptHard.map(mins));
const gptUsdLo = Math.min(...gptHard.map((r) => r.usd)), gptUsdHi = Math.max(...gptHard.map((r) => r.usd));
const orRuns = [...gptRuns, ...gemRuns, ...xRuns], orUsd = orRuns.reduce((s, r) => s + r.usd, 0);
const failHard = claudeHard + gemHard.length;
/* Opus on the control: the table counts every run without advice, the chart only those on rented machines */
const opusCtlPlain = RUNS.filter((r) => isOpus(r) && r.task === CTL && plain(r)), opusCtlMac = opusCtlPlain.filter((r) => !rented(r)), opusCtlHint = RUNS.filter((r) => isOpus(r) && r.task === CTL && !plain(r));
const opusHardMac = neverRuns.filter((r) => !rented(r));
if (of(opusCtlMac).k !== 0 || of(opusCtlHint).k !== 0 || !opusCtlHint.length || !opusCtlMac.length || of(opusCtlPlain).k === 0) die('the caption says Opus failed the control on the Mac and with advice, and solved it otherwise');
if (neverRuns.some((r) => !plain(r))) die('a hard-task Opus run with advice; the table says it counts runs without advice');
const GRADE_LINES = fs.readFileSync(path.join(ROOT, ENV, 'grade.py'), 'utf8').replace(/\n$/, '').split('\n').length;   /* the runs of Claude and Gemini on the five hardest tasks, all failed */
const best = (rs) => Math.max(...rs.map((r) => r.blocks));
const gemShort = gemHard.map((r) => r.target - r.blocks), gemLo = Math.min(...gemShort), gemHi = Math.max(...gemShort);
/* what each GPT solve did, from its final report, checked against the code it wrote (results/openrouter_methods.md) */
const GPT_METHOD = {
  'finish-64-15': 'counted how often each point must appear, split the task into about 100 cases, and ran a C++ search over them',
  'finish-64-10': 'looked at the sets as points of a dual structure, built it with a symmetry of order three that the ten shown sets do not have, and finished with an exact cover',
  'finish-81-18': 'found partial symmetries of the given part and extended them, set by set, with a backtracking search',
  'finish-97-23': 'found a partial symmetry that swaps given sets in pairs, used it to reach 35 sets, and found the last three by an exact cover',
  'finish-97-19': 'found a partial symmetry of order four in the dual structure and extended it with an exact cover'
};
for (const r of gptHard) if (!GPT_METHOD[r.task]) die('no method line for the GPT run on ' + r.task);
const SYM = csv(RES + '/symmetry.csv');
for (const r of gptHard) if (!SYM.find((x) => x.run === r.id)) die('no symmetry measurement for ' + r.id + ' (run solver/symmetry.py)');
const symOf = (task) => { const v = [...new Set(SYM.filter((x) => x.task === task).map((x) => x.hidden_aut_order))]; if (v.length !== 1) die('symmetry.csv disagrees on ' + task); return v[0]; };
const sym6410 = SYM.find((x) => x.task === 'finish-64-10' && x.model === GPT);
if (symOf('finish-64-15') !== '1' || symOf('finish-64-10') !== '1' || !sym6410 || sym6410.isomorphic_to_hidden !== 'no' || +sym6410.answer_aut_order < 2) die('the symmetry prose was written for a rigid 64-point hidden family and a different, symmetric GPT answer on finish-64-10');
if (SYM.filter((x) => x.same_family_as_hidden === 'yes').length !== 1) die('the page says exactly one solved answer is the hidden family itself');
const symmetryRuns = gptHard.filter((r) => /symmetr/.test(GPT_METHOD[r.task])).length;
/* the symmetry hint (results/symhint_plan.md, symhint_notes.md): the three failing models, one run per hard task */
const ADVICE = 'Advice: before you search, look for symmetries of the given subsets (permutations of the points, or of the subsets themselves viewed as points, that map the given family onto itself) and use them to build the missing subsets.';
for (const r of SYMH) { const t = fs.readFileSync(path.join(ROOT, ENV, 'results', 'symhint_plan.md'), 'utf8').replace(/\n> /g, ' '); if (!t.includes(ADVICE.slice(8))) die('the advice quoted on the page is not the one in the plan'); break; }
const shOk = SYMH.filter((r) => r.ok), shStop = SYMH.filter((r) => r.declared === 'no final message'), shFail = SYMH.filter((r) => !r.ok && r.declared !== 'no final message');
if (SYMH.length !== 15 || new Set(SYMH.map((r) => r.model + r.task)).size !== 15 || SYMH.some((r) => !never.some((t) => t.name === r.task)) || ![OPUS, FABLE, GEM].every((M) => SYMH.filter((r) => r.model === M).length === 5)) die('expected one hint run per hard task for each of Opus, Fable and Gemini');
if (shOk.length !== 1 || shOk[0].model !== FABLE || shOk[0].task !== 'finish-81-18') die('the page says the one hint solve is Fable on finish-81-18');
if (shStop.length !== 1 || shStop[0].model !== GEM || shStop[0].task !== 'finish-81-18' || !shStop[0].note) die('the page says one Gemini run, on finish-81-18, was stopped by its cost cap');
const shGap = shFail.map((r) => r.target - r.blocks), shGapLo = Math.min(...shGap), shGapHi = Math.max(...shGap);
const shUsd = SYMH.filter((r) => r.usd != null).reduce((x, r) => x + r.usd, 0);
const SYMA = fs.readFileSync(path.join(ROOT, RES, 'symhint_notes.md'), 'utf8');
if (!/isomorphic to the hidden family \(nauty; 5 automorphisms each\)/.test(SYMA)) die('symhint_notes.md no longer records the nauty check of the solved hint answer');
const shCell = (r) => !r ? '–' : r.ok ? 'solved, ' + mins(r) + ' min' : r.declared === 'no final message' ? 'stopped by budget' : 'not solved (' + r.blocks + ' of ' + r.target + ')';

function heroModels(w, narrow) {
  const body = [], alt = []; let y = 8;
  const byDial = (p, q) => TASK[p].n - TASK[q].n || givenCount(q) - givenCount(p);
  const tasks = [...never.map((t) => t.name).sort(byDial), CTL];
  const colX = (i) => 250 + i * 108;
  const HM = [OPUS, FABLE, GEM, GROK, KIMI, GPT].map((id) => MODELS.find((x) => x.id === id));   /* failing models first, the exception last */
  if (!narrow) {
    HM.forEach((M, i) => { const w = M.short.split(' '), two = M.short.length > 9 && w.length > 1;
      body.push(CH.txt(colX(i), y + 10, two ? w.slice(0, -1).join(' ') : M.short, 't-lab', 'start'));
      if (two) body.push(CH.txt(colX(i), y + 24, w[w.length - 1], 't-lab', 'start')); });
    y += 34;
  }
  tasks.forEach((name, ti) => {
    const t = TASK[name];
    if (name === CTL) { y += 38; body.push(CH.txt(8, y, narrow ? 'Control: a middle-band task' : 'Control: a middle-band task, which Claude Opus 5.5 solves in some runs', 't-lab', 'start')); y += 6; }
    y += narrow ? 26 : 30;
    const lab = t.n + ' points, ' + givenCount(name) + ' of ' + t.target + ' sets shown';
    body.push(CH.txt(8, y + 4, lab, 't-ax', 'start'));
    HM.forEach((M, i) => {
      const rs = RUNS.filter((r) => r.task === name && r.model === M.id && rented(r) && r.prompt === 'plain').sort((p, q) => ord(p) - ord(q));
      const o = of(rs), x0 = narrow ? 156 : colX(i) + 6, yy = narrow ? y + 18 * (i + 1) : y;
      if (narrow) body.push(CH.txt(8, yy + 4, M.short, 't-lab', 'start'));
      rs.forEach((r, j) => body.push(dot(x0 + j * 14, yy, r, M.name + ' · ' + name)));
      body.push(CH.txt(x0 + Math.max(rs.length, 1) * 14 + (rs.length ? 2 : -6), yy + 4, rs.length ? o.k + '/' + o.n : 'not run', 't-lab', 'start'));
      alt.push(M.name + ' on ' + name + ': ' + (rs.length ? o.k + ' of ' + o.n + ' solved' : 'not run'));
    });
    if (narrow) y += 18 * MODELS.length + 4;
  });
  y += 40;
  [[{ ok: true, minutes: 25, where: 'mac', blocks: 0, target: 0 }, 'solved: the grader passed it'], [{ ok: false, minutes: 25, where: 'mac', blocks: 0, target: 0 }, 'not solved']].forEach(([r, txt], i) => {
    const kx = narrow ? 8 : 8 + i * 290, ky = narrow ? y + i * 18 : y;
    body.push(dot(kx + 6, ky, r, 'key').replace(/ data-[a-z-]+="[^"]*"/g, ''));
    body.push(CH.txt(kx + 18, ky + 4, txt, 't-lab', 'start'));
  });
  y += narrow ? 32 : 14;
  return [CH.open({ w, h: y, alt: 'The five hardest tasks and a control, one mark per run on a rented machine, by model. ' + alt.join('. ') + '.' }), ...body, CH.close].join('\n');
}
const finRun = finishTasks.filter((t) => runsOf(t.name, OPUS, anyRun).length);
const lowSolved = finishTasks.filter((t) => givenCount(t.name) < Math.min(...never.map((x) => givenCount(x.name))) && of(runsOf(t.name, OPUS, anyRun)).k > 0);
if (lowSolved.length !== 1 || of(runsOf(lowSolved[0].name, OPUS, anyRun)).n !== 1) die('the dial prose names exactly one task below the band that Opus solved, in a single run');
for (const r of xRuns.filter((r) => r.model === KIMI)) if (r.blocks !== givenCount(r.task)) die('the page says Kimi handed in the given sets and nothing more');
const orOver = [...gemRuns, ...xRuns, ...gptRuns].filter((r) => r.secs > 1500), clMax = Math.max(...RUNS.filter((r) => r.where.startsWith('clean')).map((r) => r.secs));
if (clMax > 1500 || !orOver.length || orOver.some((r) => r.model === GPT || r.ok)) die('the limits say no Claude run on a rented machine passed 25 minutes, and only failed Gemini and Grok runs did');
const HERO = C.figure({ hero: true, svgRaw: heroModels(910, false), svgNarrowRaw: heroModels(380, true),
  record: RES + '/pod_runs.csv',
  stop: 'a run the tables mark solved has a stored answer the grader no longer passes, an answer one set short is not failed, or a model’s outcomes on these tasks differ from the ones the prose describes',
  caption: 'Each mark is one run on a rented machine with nothing else on its cores: the model gets a shell, the task as written and 25 minutes, and hands in a file the grader passes or fails. Claude Opus 5.5 also ran on my Mac: it failed ' + opusHardMac.length + ' more runs of the five hard tasks there, some of them with two hours, and ' + opusCtlMac.length + ' of the control; counting those, it solved the control in ' + ofs(of(opusCtlPlain)) + ' runs, as the table below says. ' + word(opusCtlHint.length)[0].toUpperCase() + word(opusCtlHint.length).slice(1) + ' more control runs, given one sentence of advice, all failed (the dial further down). Grok 4.7 and Kimi K3.1 Pro failed the control too, so their failures on the hard task may come from my harness rather than the task.' });

const DIAL = C.figure({ svgRaw: hero(900, false), record: [RES + '/runs.csv', RES + '/pod_runs.csv', RES + '/ladder.csv'],
  stop: 'a task the page calls never solved by Opus 5.5 has a solved run',
  caption: 'Claude Opus 5.5 on every finish task: each row one setting, each mark one run, filled if the grader passed it. Fewer sets shown is harder. Squares are two-hour runs, diamonds runs with one sentence of advice, lighter marks runs made while my Mac was busy. The last column is my own exact search, one seed.' });

/* ---- the page ---- */
const TITLE = 'Close the Table: an exactly graded RL environment, with five tasks Claude and Gemini failed in all ' + failHard + ' runs';
if (gptHard.length !== 5) die('the title says five tasks solved in one try each');
const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · RL environment · tasks where frontier models fail',
  title: TITLE,
  deck: 'The question was: can you build RL tasks in your field where frontier models fail? I built 46 tasks from a corner of combinatorics. Each is graded by a ' + GRADE_LINES + '-line program that checks the answer completely and keeps no answer key; the number of sets shown is a difficulty dial, and new instances can be made on demand. '
    + 'On the five hardest, Claude Opus 5.5, Claude Fable 5.2 and Gemini 4 Argon failed every run, ' + failHard + ' in all, though each solved an easier control. GPT-6.3 Astra, run in the same loop as Gemini, solved all five, one run each, in ' + gptMin + ' to ' + gptMax + ' minutes. '
    + 'Told in one sentence to look for symmetry first, the three failing models then solved 1 of ' + SYMH.length + ' runs. One run per task shows what a model can do, not how often it does it, and the Claude models ran in a different harness.'
}));
O.push(HERO);
O.push('<div class="col">' + W.legendHtml({ compact: true, from: [W.DECIDED] }) + '</div>');
O.push(C.tldr({
  findingRaw: e('No run of Claude Opus 5.5, Claude Fable 5.2 or Gemini 4 Argon solved one of the five hardest tasks, ' + failHard + ' tries in all, though all three solved the control. GPT-6.3 Astra, in the same loop as Gemini, solved each in its one run. Grok 4.7 and Kimi K3.1 Pro failed the control too, so I do not count their failures. Because the grader only says pass or fail, the split is clean: there is no partial credit to argue over.'),
  mechanismRaw: e('Observed, then tested once. The failing runs counted, listed the sets that could fit, and searched; on the five hardest, every Claude search stalled ' + word(gapLo) + ' to ' + word(gapHi) + ' sets short, and Gemini’s ' + word(gemLo) + ' to ' + word(gemHi) + '. In ' + symmetryRuns + ' of its 5 solves GPT-6.3 Astra guessed a symmetry of the complete family, a relabelling that maps some shown sets onto others and the rest onto sets still missing, and used it to build them; the shown sets themselves have no symmetry. Told in one sentence to look for symmetry, the three failing models solved 1 of ' + SYMH.length + ' runs: being pointed at symmetry is not enough.'),
  checkRaw: m('python3 grade.py <n> <w> <target> answer.json [given.json]') + e(' grades any answer in under a second; this page re-grades every stored solved answer before it is written.')
}));
O.push(C.stats([
  { k: 'Claude Opus 5.5, five hardest', v: ofs(of(neverRuns)), n: 'runs solved; ' + neverClean.length + ' of them on a clean rented machine' },
  { k: 'Claude Fable 5.2, same five', v: ofs(of(fableHard)), n: 'runs solved, all on a clean rented machine' },
  { k: 'Gemini 4 Argon, same five', v: ofs(of(gemHard)), n: 'runs solved; it solved the control' },
  { k: 'GPT-6.3 Astra, same five', v: ofs(of(gptHard)), n: 'runs solved, ' + gptMin + ' to ' + gptMax + ' minutes each' },
  { k: 'the environment', v: '46', n: 'tasks; reference solution 1, empty agent 0 on every one under Harbor' }
]));
O.push(C.scope('The environment, the grader, the solver and the run harness are mine, made with Claude (Anthropic) agents. The Claude models ran through my Claude subscription; the other four ran through OpenRouter on my own account (' + usd(orUsd) + ' for their ' + orRuns.length + ' runs, and ' + usd(shUsd) + ' for Gemini’s five runs with the sentence of advice). The codes come from Andries Brouwer’s tables and my own December 2026 release.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'One run per task outside Claude.', text: 'GPT-6.3 Astra’s five solves show the hard tasks are within its reach; they are not a success rate. Gemini 4 Argon’s five failures are one run each too.' },
    { b: 'Two harnesses.', text: 'The Claude models ran as Claude agents; the other four ran in my own loop over OpenRouter. Both read the same instruction file, could act only through the same wrapper to the rented machine, and were given 25 minutes. The Claude runs all stopped within them; my loop told the other models at 27 minutes that time was up and stopped them at 32 at the latest, so ' + orOver.length + ' failed runs of Gemini and Grok went on for ' + Math.round(Math.min(...orOver.map((r) => r.secs)) / 60) + ' to ' + Math.round(Math.max(...orOver.map((r) => r.secs)) / 60) + ' minutes, the model’s own response time included. That gave them more time, not less. A harness difference could still matter, and I have not yet run a Claude model through my loop to measure it. Gemini 4 Argon and GPT-6.3 Astra did share the loop and the kind of machine, so theirs is the cleaner contrast.' },
    { b: 'Grok and Kimi failed the control.', text: 'Grok 4.7 and Kimi K3.1 Pro failed a task that Opus, Fable, GPT and Gemini all solved at least once, and Kimi handed in the given sets and nothing more. Their failures on the hard task may say more about my harness than about the task.' },
    { b: 'Different rented machines.', text: 'Opus and Fable ran on AMD EPYC machines; the OpenRouter runs on AMD Threadripper 7960X machines, except GPT’s control run, made on an earlier machine. Every run had two cores to itself. Two machines rented for GPT were turned away before any run because their host was 86% busy; on the one used for Grok, Kimi and four Gemini runs, the host’s other cores were about 57% busy while ours were idle. The ' + SYMH.length + ' runs with the sentence of advice ran on one AMD EPYC 9575F machine whose host was 8% busy when I checked.' },
    { b: 'A rate limit.', text: 'OpenRouter limits a new account to 20 requests a minute per model, shared by the runs of one model made at once; the GPT runs waited a few times and all finished early.' },
    { b: 'Process rules, read not audited.', text: 'For the OpenRouter runs I checked that none left a process behind or stopped processes by name; I did not trace the two-process limit through every transcript.' },
    { b: 'Not inside Harbor.', text: 'The models ran as agents with a shell, outside Harbor. Under Harbor I ran the reference solution and an empty agent, which score 1 and 0 on all 46 tasks.' },
    { b: 'GPT’s own limit is not found yet.', text: 'No task here has stopped GPT-6.3 Astra so far. Harder settings are the next step (last section).' }
  ])
}));

O.push(C.section({
  lab: 'the tasks, in plain words', title: 'Finish someone else’s puzzle', id: 'tasks',
  bodyRaw: C.pRaw(e('Each task is about families of groups drawn from a pool of points, say 29 groups of 9 from 64 points, where no two groups share more than one point. For each size there is a proven largest family, and reaching it is hard because almost every pair of groups has to share exactly one point. '
    + 'A build task asks for such a family from nothing. A finish task shows part of one particular largest family, with its points relabelled at random, and asks for the rest. Showing fewer groups makes the task harder, so the number shown is a difficulty dial.'))
    + C.pRaw(e('Building your own family is mostly within reach: Opus 5.5 solved ' + buildAlways.length + ' of the ' + buildTasks.length + ' build tasks in every run. Finishing someone else’s is harder, because the shown part pins down which family you must complete, and nothing tells you how it was built. That is where the models part ways.'))
}));

const tableRows = [...never.map((t) => t.name).sort((p, q) => TASK[p].n - TASK[q].n || givenCount(q) - givenCount(p)), CTL].map((name) => {
  const t = TASK[name];
  const cell = (rs) => { if (!rs.length) return '–'; const o = of(rs); return ofs(o) + (o.k < o.n ? ' (best ' + best(rs.filter((r) => !r.ok)) + ')' : ''); };
  const g = gptRuns.find((r) => r.task === name);
  return [name + (name === CTL ? ' (control)' : ''), givenCount(name) + ' of ' + t.target,
    cell(RUNS.filter((r) => isOpus(r) && r.task === name && plain(r))), cell(fableRuns.filter((r) => r.task === name)),
    cell(gemRuns.filter((r) => r.task === name)), cell(xRuns.filter((r) => r.model === GROK && r.task === name)), cell(xRuns.filter((r) => r.model === KIMI && r.task === name)),
    g ? (g.ok ? 'solved, ' + mins(g) + ' min, ' + usd(g.usd) : cell([g])) : '–'];
});
O.push(C.section({
  lab: 'the result', title: 'Where each model fails', id: 'models', wide: true,
  bodyRaw: C.pRaw(e('Every number below is the grader’s verdict on the file a run handed in. The Opus 5.5 column counts all its runs without advice, on my Mac as well as on rented machines, so it has more runs than the chart at the top. "Best" is the largest valid family a failed run handed in; the target is the second number in the sets-shown column. A dash means the model did not run that task.'))
    + C.table({ cols: [{ h: 'task' }, { h: 'sets shown' }, { h: 'Opus 5.5' }, { h: 'Fable 5.2' }, { h: 'Gemini 4 Argon' }, { h: 'Grok 4.7' }, { h: 'Kimi K3.1 Pro' }, { h: 'GPT-6.3 Astra' }], rows: tableRows })
    + C.plainList([
      { b: 'Claude and Gemini: close, never there.', text: 'Every failed run handed in a valid family a few groups short (' + word(gapLo) + ' to ' + word(gapHi) + ' for Claude, ' + word(gemLo) + ' to ' + word(gemHi) + ' for Gemini), which scores 0. All three solved the control at least once.' },
      { b: 'Grok and Kimi: not a fair reading yet.', text: 'Both failed the control as well as the hard task, Kimi handing in the given sets and nothing more. My loop may not suit them; their rows are reported, not interpreted.' },
      { b: 'GPT: done in minutes.', text: 'Each hard task took GPT-6.3 Astra ' + gptMin + ' to ' + gptMax + ' of its 25 minutes, and it solved the control in ' + mins(gptCtl[0]) + ' minute' + (mins(gptCtl[0]) > 1 ? 's' : '') + '.' }
    ])
}));

O.push(C.section({
  lab: 'why', title: 'What GPT-6.3 Astra did that the others did not', id: 'why',
  bodyRaw: C.pRaw(e('The runs reported their own methods, and I checked each GPT report against the code it wrote. The failing runs treated each task as a search: they worked out which groups could still fit, often tens of thousands to over a million, and searched those lists with SAT solvers, exact covers, clique searches and annealing. In the Claude runs’ reports and code, symmetry appears only as symmetry breaking, a way to prune a search. One Gemini run did look for symmetries of the shown groups, on ' + 'finish-97-19' + ', and still stopped ' + word(gemHard.find((r) => r.task === 'finish-97-19').target - gemHard.find((r) => r.task === 'finish-97-19').blocks) + ' groups short.'))
    + C.table({ cols: [{ h: 'task' }, { h: 'what GPT-6.3 Astra did' }, { h: 'symmetries: hidden family / GPT’s answer' }], rows: gptHard.map((r) => { const y = SYM.find((x) => x.run === r.id); return [r.task, GPT_METHOD[r.task], y.hidden_aut_order + ' / ' + y.answer_aut_order + (y.isomorphic_to_hidden === 'yes' ? '' : ', a different family')]; }) })
    + C.pRaw(e('A symmetry here is a relabelling of the points that maps a family onto itself; I counted them with nauty for each hidden family and each answer. The 81- and 97-point hidden families have ' + symOf('finish-81-18') + ' and ' + symOf('finish-97-19') + ', and GPT found and used them. The 64-point hidden family has none, and GPT still found a way: on finish-64-15 by splitting into cases, and on finish-64-10 by building a different largest family, one with ' + sym6410.answer_aut_order + ' symmetries, that also contains the ten shown groups. No answer is the hidden family itself, except one control: the shown part does not pin down a single solution, and the grader accepts any. The shown part has no symmetry at all: with the points that lie in only one shown set left aside, nauty finds a symmetry group of order 1 on all five tasks. So the symmetries GPT used were partial, guessed for the complete family from a part that does not display them.'))
    + C.pRaw(e('For a lab this is the useful part: the solves and the failures part on whether a model found structure of the complete family, which the shown part does not display, before it searched. One sentence pointing at symmetry did not close that gap (next section).'))
}));

O.push(C.section({
  lab: 'the test', title: 'Told to look for symmetry: 1 of ' + SYMH.length, id: 'hint', wide: true,
  bodyRaw: C.pRaw(e('Before these runs I committed a plan (results/symhint_plan.md) and added one sentence to the task, where the advice about restarts had gone: “' + ADVICE + '” Nothing else changed. Each of the three models that had failed all ' + failHard + ' runs ran each hard task once with it, ' + SYMH.length + ' runs in all.'))
    + C.table({ cols: [{ h: 'task' }, { h: 'sets shown' }, { h: 'Opus 5.5' }, { h: 'Fable 5.2' }, { h: 'Gemini 4 Argon' }],
      rows: never.map((t) => t.name).sort((p, q) => TASK[p].n - TASK[q].n || givenCount(q) - givenCount(p)).map((name) => [name, givenCount(name) + ' of ' + TASK[name].target].concat([OPUS, FABLE, GEM].map((M) => shCell(SYMH.find((r) => r.model === M && r.task === name))))) })
    + C.plainList([
      { b: 'One solve in ' + SYMH.length + '.', text: 'Claude Fable 5.2 solved ' + shOk[0].task + ' in ' + mins(shOk[0]) + ' minutes, a task these three models had failed in all ' + [...neverRuns, ...fableHard, ...gemHard].filter((r) => r.task === shOk[0].task).length + ' of their runs without the sentence. The other runs failed ' + word(shGapLo) + ' to ' + word(shGapHi) + ' sets short, further off than without it (' + word(Math.min(gapLo, gemLo)) + ' to ' + word(Math.max(gapHi, gemHi)) + '), and one Gemini run hit its US$2.20 cost cap at 26 minutes before it reported.' },
      { b: 'The sentence pointed at a symmetry that is not there.', text: 'It asked for relabellings that map the shown sets onto themselves, and the shown part of every hard task has none (above). Every run looked, and the ' + word(SYMH.length - shStop.length) + ' that reported back said so. What GPT-6.3 Astra used was a partial symmetry, of the complete family. One Gemini run found such a partial symmetry, on finish-97-23, as its time ran out.' },
      { b: 'How the one solve worked.', text: 'Fable showed by counting that the complete family, read with sets as points, is a known kind of design with one block removed (a 2-(41,5,1) design), built the designs of that kind that have a cyclic symmetry of order 41, and fitted the 18 shown sets into one of them. Its answer is isomorphic to the hidden family, with the same 5 symmetries, but is not the same sets. I read its code (results/symhint_code) and checked the answer with nauty.' },
      { b: 'What it shows.', text: 'Being told to look for symmetry is not enough. The solves, GPT’s and Fable’s, came from structure of the complete family that the shown part does not display. One run per task and model shows what can happen, not how often; a sharper sentence, pointing at symmetries of the complete family, is not tested yet.' }
    ])
}));

O.push(C.section({
  lab: 'the dial', title: 'How Claude Opus 5.5 fares as the task gets harder', id: 'band', wide: true,
  bodyRaw: C.pRaw(e('Opus 5.5 ran on ' + finRun.length + ' of the ' + finishTasks.length + ' finish tasks, ' + allOpus.length + ' runs in all with the build tasks. With most of a family shown it solves the task in most runs; in a middle band it solves some runs and not others, about as often as my own exact search finishes across random seeds (on three band tasks, ' + ofs(cleanPlain) + ' runs on the first rented machine against ' + ofs(seedAll) + ' solver seeds); below the band it never does, with one exception: its single run on ' + lowSolved[0].name + ', with only ' + givenCount(lowSolved[0].name) + ' of ' + lowSolved[0].target + ' sets shown, solved it.'))
    + DIAL
    + C.plainList([
      { b: 'A busy machine looked like failure.', text: 'My first runs on three band tasks failed, all ' + busyBand.n + ', while my Mac was busy with other jobs. On the first rented machine the same tasks were solved in ' + ofs(cleanPlain) + ' runs.' },
      { b: 'Advice did not help.', text: 'One sentence of advice about restarting a search gave ' + ofs(cleanHint) + ' against ' + ofs(cleanPlain) + ' without it.' },
      { b: 'Each model has its own line on the dial.', text: 'For Opus the line runs through the middle band; for GPT-6.3 Astra it lies past the hardest settings here. The dial lets a lab set tasks where each model solves some runs and fails others, which is where a training signal lives.' }
    ])
}));

O.push(C.section({
  lab: 'for a lab', title: 'What the environment gives you', id: 'use',
  bodyRaw: C.plainList([
    { b: 'A reward nobody can argue with.', text: 'The grader is ' + GRADE_LINES + ' lines of standard-library Python. It checks every group and every pair, and that a finish answer keeps every shown group. It has no answer key, no tolerance and no judge model. An agent given its source tried to fool it; what it found was fixed (REDTEAM.md in the package).' },
    { b: 'Fresh tasks on demand.', raw: e('A finish task is a known family with its points relabelled at random and part of it shown. The same family gives many different tasks, so an answer cannot be looked up or remembered. ') + m('python3 new_instance.py 64 15 <seed>') + e(' writes a new one in the Harbor layout and checks it against its own reference solution; a fresh instance is unmeasured until a model runs it, since difficulty moves with the seed.') },
    { b: 'A dial, not a fixed set.', text: 'The number of groups shown, and the size of the family, set the difficulty. The same environment can hold tasks a model always solves, tasks it sometimes solves, and tasks it never does.' },
    { b: 'Failures you can read.', text: 'A failed run still hands in a valid partial family, so its size says how close the model came, and the transcript shows the method: search alone, or structure first.' },
    { b: 'Cheap to run.', text: 'A GPT-6.3 Astra solve of a hard task cost ' + usd(gptUsdLo) + ' to ' + usd(gptUsdHi) + ' in tokens, and of the control ' + usd(gptCtl[0].usd) + '; grading takes under a second on a laptop.' }
  ])
}));

O.push(C.section({
  lab: 'next', title: 'Where this goes next', id: 'next',
  bodyRaw: C.plainList([
    { b: 'A sharper test of the cause.', text: 'Point the failing models at a symmetry of the complete family, one that maps some shown sets onto others, rather than at symmetries of the shown sets, which have none. The sentence I tested gave 1 of ' + SYMH.length + '.' },
    { b: 'One harness for every model.', text: 'Run Claude Opus 5.5 and Fable 5.2 through the same OpenRouter loop as the others, so the harness drops out of the comparison.' },
    { b: 'Find GPT-6.3 Astra’s line.', text: 'Tasks whose shown part leaves a single solution with no symmetry to find, and larger families, until GPT fails some runs and solves others.' },
    { b: 'Rates, not single runs.', text: 'Three or more runs per task and model, and a harness that suits Grok 4.7 and Kimi K3.1 Pro (both failed the control here).' },
    { b: 'Inside Harbor.', text: 'The 46 tasks already run under Harbor; the model runs have not yet been made there.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The package.', raw: a('/reports/' + ZIP_OUT, 'Close the Table (ZIP)') + e(': the 46 tasks in Harbor’s layout, the grader, my solver, every run table, every stored answer, the prompts, the OpenRouter loop, the symmetry measurements (solver/symmetry.py, needs nauty) and the plans written before each batch of runs.') },
    { b: 'The source.', raw: a(GH.replace('/blob/', '/tree/') + ENV, 'The same package in the repository') + e(', unpacked, with this page’s builder in ') + a(GH + 'tools/build-report-close-the-table.js', 'tools/build-report-close-the-table.js') + e('. Earlier releases stay at ') + a('/reports/close-the-table-2026-12-18.zip', 'close-the-table-2026-12-18.zip') + e(' (Opus 5.5 only), ') + a('/reports/close-the-table-2026-12-19.zip', 'close-the-table-2026-12-19.zip') + e(' (with Fable 5.2), ') + a('/reports/close-the-table-2026-12-19b.zip', 'close-the-table-2026-12-19b.zip') + e(' (with GPT-6.3 Astra’s first round), ') + a('/reports/close-the-table-2026-12-19c.zip', 'close-the-table-2026-12-19c.zip') + e(' (with Gemini, Grok and Kimi), ') + a('/reports/close-the-table-2026-12-19d.zip', 'close-the-table-2026-12-19d.zip') + e(' (with START-HERE.md and new_instance.py) and ') + a('/reports/close-the-table-2026-12-19e.zip', 'close-the-table-2026-12-19e.zip') + e(' (before the symmetry test).') },
    { b: 'Grade GPT’s answer to finish-64-10.', raw: m('python3 grade.py 64 9 29 results/answers/pod6-g1p64101.json tasks/finish-64-10/environment/given.json') },
    { b: 'Run my solver.', raw: m('python3 solver/complete.py 81 10 36 tasks/finish-81-21/environment/given.json /tmp/answer.json') },
    { b: 'Run Harbor.', raw: e('The tasks folder runs under Harbor as it is; the README gives the commands.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The codes.', text: 'Andries E. Brouwer’s tables of constant-weight codes, for the build targets and their provenance; my December 2026 Zenodo release, for the hidden families of the finish tasks (no claim of first discovery).' },
    { b: 'The tools.', text: 'Harbor, kissat and CaDiCaL (both by Armin Biere and co-authors), nauty (Brendan McKay and Adolfo Piperno), OpenRouter.' },
    { b: 'The models.', text: 'Claude Opus 5.5 and Claude Fable 5.2 (Anthropic), GPT-6.3 Astra (OpenAI), Gemini 4 Argon (Google), Grok 4.7 (xAI) and Kimi K3.1 Pro (Moonshot AI).' }
  ])
}));

/* ---- write ---- */
if (!fs.existsSync(path.join(ROOT, ZIP))) die(ZIP + ' is missing');
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
const foot = '<p>' + e('Generated by tools/build-report-close-the-table.js from the run tables in ' + RES + '. I did this with Claude (Anthropic) agents, which wrote the tasks’ tooling, the grader, the solver and the run harness under my direction. Not peer-reviewed. MIT.') + '</p>';
fs.writeFileSync(path.join(ROOT, 'reports', 'close-the-table.html'),
  TPL.render({ title: TITLE + ' · cert-machine', og: OG_CARD(), bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/close-the-table.html',
    desc: 'Close the Table, an RL environment of 46 exactly graded tasks with a difficulty dial: on the five hardest, Claude Opus 5.5, Claude Fable 5.2 and Gemini 4 Argon failed all ' + failHard + ' runs; GPT-6.3 Astra solved each in its one run.' }));
console.log('reports/close-the-table.html written · Opus ' + allOpus.length + ' runs, hard ' + ofs(of(neverRuns)) + ' · Fable hard ' + ofs(of(fableHard)) + ' · Gemini hard ' + ofs(of(gemHard)) + ' · GPT hard ' + ofs(of(gptHard)) + ' (' + gptMin + '-' + gptMax + ' min) · Grok/Kimi ' + ofs(of(xRuns)) + ' · OpenRouter ' + usd(orUsd));
