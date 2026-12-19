#!/usr/bin/env node
/* build-report-close-the-table.js — reports/close-the-table.html: Close the Table, an RL environment of 46 tasks
   from constant-weight codes, each graded exactly, and what Claude Opus 5.5 did on them. Written on the operator's
   word of 19 December 2026 ("build a report page already before running the other models").

   EVERY NUMBER IS READ FROM THE RUN TABLES in corpus/close-the-table/results/ (runs.csv: the runs on my Mac;
   pod_runs.csv: the runs on three rented machines, the third one Claude Fable 5.2's; ladder.csv and solver_seeds.csv: my solver; harbor.csv: the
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
const ZIP = 'corpus/close-the-table-2026-12-19.zip';   /* served at /reports/ by tools/build-site.js */
const ZIP_OUT = 'close-the-table-2026-12-19.zip';   /* the 2026-12-18 release stays served beside it */
const MODELS = [{ id: 'claude-opus-5.5', name: 'Claude Opus 5.5' }, { id: 'claude-fable-5.2', name: 'Claude Fable 5.2' }];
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
for (const r of POD) {
  if (!TASK[r.task]) die('pod_runs.csv names an unknown task ' + r.task);
  RUNS.push({ id: r.run, task: r.task, model: r.model, ok: r.certified === 'yes', blocks: +r.valid_blocks, target: +r.target,
    minutes: +r.budget_minutes, secs: +r.wall_seconds, where: r.experiment, arm: r.arm, prompt: r.arm === 'hint' ? 'hint' : 'plain', declared: r.declared, note: r.agent_note });
}
for (const r of RUNS) if (!MODELS.some((x) => x.id === r.model)) die('a run of a model the page does not list: ' + r.model);

/* ---- every solved run's stored answer still passes the grader ---- */
{
  const ansDir = path.join(ROOT, RES, 'answers');
  let checked = 0;
  for (const r of RUNS.filter((x) => x.ok)) {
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
/* Claude Fable 5.2: the five hardest tasks and one control, on a third rented machine, the second machine's plan word for word */
const FABLE = MODELS[1].id;
const fableRuns = RUNS.filter((r) => r.model === FABLE);
const fableHard = fableRuns.filter((r) => never.some((t) => t.name === r.task));
const fableCtl = fableRuns.filter((r) => r.arm === 'control');
const opusCtl2 = RUNS.filter((r) => isOpus(r) && r.where === 'clean-2' && r.arm === 'control');
if (fableRuns.some((r) => r.where !== 'clean-3')) die('a Fable run outside the third rented machine');
if (fableHard.length !== 15 || fableCtl.length !== 1 || fableHard.length + fableCtl.length !== fableRuns.length) die('expected 15 Fable runs on the hardest tasks and one control; the prose was written for those');
if (of(fableHard).k !== 0) die('a Fable run solved a hard task; the page says none did');
if (!fableCtl[0].ok || opusCtl2.length !== 1 || opusCtl2[0].ok) die('the control outcomes changed; the prose says Fable solved it and Opus did not');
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
const ORDER = { 'clean-3': 0, 'clean-2': 0, 'clean-1': 0, mac: 1, busy: 2 };
const ord = (r) => ORDER[r.where] * 2 + (r.prompt === 'hint' ? 1 : 0);
const whereWord = { 'clean-1': 'rented machine 1', 'clean-2': 'rented machine 2', 'clean-3': 'rented machine 3', mac: 'my Mac, quiet', busy: 'my Mac, busy' };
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
  for (const M of MODELS) {
    if (!RUNS.some((r) => r.model === M.id)) continue;
    if (M.id !== OPUS) y += 18;   /* room between one model's panel and the next */
    body.push(CH.txt(8, y + 4, M.name + (M.id === OPUS ? ', the finish tasks' : ', the five hardest finish tasks and one control'), 't-ax', 'start')); y += 14;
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
          body.push(CH.txt(420, y + 4, z + (o.n ? ', ' + o.k + ' of ' + o.n : ''), z === 'never solved' ? 't-lab' : 't-ax', 'start'));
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
const HERO = C.figure({ hero: true, svgRaw: hero(900, false), svgNarrowRaw: hero(380, true),
  record: [RES + '/runs.csv', RES + '/pod_runs.csv', RES + '/ladder.csv'],
  stop: 'a run the tables mark solved has a stored answer that the grader no longer passes, an answer one set short is not failed, or a task the page calls never solved has a solved run',
  caption: 'Each finish task shows part of a maximum code and asks for the rest; fewer sets shown is harder. Each mark is one run of the model with a shell and a 25-minute budget (squares: two hours), graded by the exact grader. '
    + 'The second panel is Claude Fable 5.2, run the same way on a third rented machine. Runs on the rented machines come first in each row, then runs on my Mac; lighter marks were made while my Mac was busy with other jobs. Diamonds are runs with one sentence of advice added to the prompt (see the band section). The solver column is my own exact search, one seed, on my Mac.' });

/* ---- the build tasks ---- */
function figBuild() {
  const w = 900, body = []; let y = 10; const alt = [];
  const rows = [...buildSome.sort((p, q) => p.o.k / p.o.n - q.o.k / q.o.n).map((b) => ({ lab: b.t.target + ' sets of ' + b.t.w + ' from ' + b.t.n + ' points', rs: runsOf(b.t.name, OPUS), head: b.t.name })),
    { lab: 'the other ' + buildAlways.length + ' build tasks', rs: buildAlways.flatMap((b) => runsOf(b.t.name, OPUS)), head: buildAlways.length + ' build tasks, one run or more each' },
    { lab: '29 sets of 9 from 64 points, with advice', rs: runsOf('build-64', OPUS, (r) => r.prompt === 'hint'), head: 'build-64 with one sentence of advice' }];
  for (const R of rows) {
    y += 24; const o = of(R.rs);
    body.push(CH.txt(8, y + 4, R.lab, 't-ax', 'start'));
    R.rs.forEach((r, i) => body.push(dot(330 + i * 15, y, r, R.head)));
    body.push(CH.txt(330 + Math.max(R.rs.length, 6) * 15 + 12, y + 4, o.k + ' of ' + o.n + ' runs solved', 't-lab', 'start'));
    alt.push(R.lab + ': ' + o.k + ' of ' + o.n);
  }
  y += 16;
  return C.figure({ svgRaw: [CH.open({ w, h: y, alt: 'Build tasks, one mark per run. ' + alt.join('. ') + '.' }), ...body, CH.close].join('\n'), record: RES + '/runs.csv',
    stop: 'a solved build run’s stored answer no longer passes the grader',
    caption: 'Build tasks ask for a maximum code from nothing. Same marks as above. The four tasks the model did not always solve are the 64-, 65-, 79- and 86-point codes; the advice for the 64-point code describes the structure of a known solution.' });
}

/* ---- the page ---- */
const TITLE = 'Close the Table: five tasks Claude Opus 5.5 failed in all ' + neverRuns.length + ' runs';
const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · RL environment · generated from the run tables',
  title: TITLE,
  deck: 'I built an RL environment from constant-weight codes: 46 tasks, each asking for a family of sets in which any two share at most one point, each graded by a 130-line program that checks every pair. '
    + 'Build tasks ask for a maximum code from nothing; finish tasks show part of one and ask for the rest, and the number of sets shown works as a difficulty dial. '
    + 'I ran Claude Opus 5.5 on them ' + allOpus.length + ' times. On the five hardest finish settings it failed all ' + neverRuns.length + ' runs, ' + neverClean.length + ' of them on a rented machine with nothing else running. '
    + 'Claude Fable 5.2, run the same way on those five settings, failed all ' + fableHard.length + ' of its runs too, though it solved a control task that Opus had failed on the same setup.'
}));
O.push(HERO);
O.push('<div class="col">' + W.legendHtml({ compact: true, from: [W.DECIDED] }) + '</div>');
O.push(C.tldr({
  findingRaw: e('The dial has three zones. With most of the code shown the model solves the task. In a middle band it solves some runs and not others: on the ' + cleanMidTasks + ' middle tasks repeated on rented machines it solved ' + ofs(cleanBand) + ' runs, about as often as my own solver finishes three of those tasks across random seeds (' + ofs(seedAll) + '). '
    + 'Below the band no run solved any of ' + never.length + ' tasks: ' + neverRuns.length + ' runs, ' + never2h.length + ' of them with two hours. Every failed run handed in a valid family a few sets short, which the grader scores 0.'),
  mechanismRaw: e('A finish task with few sets shown leaves tens of thousands to over a million candidate sets that fit the given ones, and only a few combinations of them close the code. The runs searched with annealing, tabu search, SAT solvers and exact covers over listed candidates; every search stalled a few sets short. Nothing tells the model which known construction the hidden code comes from, and on the 81-point code it is not the classical one.'),
  checkRaw: m('python3 grade.py <n> <w> <target> answer.json [given.json]') + e(' grades any answer; ') + m('node tools/build-report-close-the-table.js') + e(' re-grades every stored answer of a solved run before writing this page.')
}));
O.push(C.stats([
  { k: 'tasks', v: '46', n: buildTasks.length + ' build, ' + finishTasks.length + ' finish; reference 1 and empty agent 0 on all 46 under Harbor' },
  { k: 'runs of Claude Opus 5.5', v: num(allOpus.length), n: 'each graded exactly; ' + allOpus.filter((r) => r.where.startsWith('clean')).length + ' on rented machines' },
  { k: 'hardest five finish tasks', v: ofs(of(neverRuns)), n: 'Opus 5.5 runs solved; ' + neverClean.length + ' on a clean machine' },
  { k: 'same five, Claude Fable 5.2', v: ofs(of(fableHard)), n: 'runs solved, all on a clean machine; it solved its control run' },
  { k: 'middle tasks, rented machines', v: ofs(cleanBand), n: 'runs solved on ' + cleanMidTasks + ' tasks; my solver ' + ofs(seedAll) + ' seeds on three of them' }
]));
O.push(C.scope('The environment, the grader, the solver and the runs are mine, made with Claude (Anthropic) agents; the models measured are also Claude. The codes come from Andries Brouwer’s tables of constant-weight codes and from my own release of codes (Zenodo, December 2026). Only Claude models have been measured so far.'));

O.push(C.section({
  lab: 'first, the limits', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'Only Claude models.', text: 'Claude Opus 5.5 ran on every task; Claude Fable 5.2 only on the five hardest finish tasks and one control. Models from other labs are next; the page adds a panel for each.' },
    { b: 'Not inside Harbor.', text: 'The model ran as an agent with a shell, outside Harbor. Under Harbor I ran only the reference solution and an empty agent, which score 1 and 0 on all 46 tasks.' },
    { b: 'Small samples.', text: 'Most settings have one to nine runs. In the band the same task flips from run to run: tasks solved once were then failed, and tasks failed twice were then solved.' },
    { b: 'Part of the runs on a busy machine.', text: 'Some of the first runs on my Mac were made while it was busy, which cost them compute; they are drawn lighter. The band tasks and the five hardest tasks were repeated on rented machines where each run had two cores to itself.' },
    { b: 'Nothing has solved the hardest settings.', text: 'Each finish task has a solution by construction. On the hardest five no run of the model, no seed of my solver and no SAT run found one from the task alone. A better method might.' },
    { b: 'The rented-machine runs differ in setup.', text: 'There every command went to the rented machine through a wrapper over SSH, as its own user. A few runs broke a process rule (a stop by name, an empty local call, a minute over two processes); each is noted in the run table.' },
    { b: 'The control on the second rented machine failed.', text: 'Its one control run, on a band task the model had solved in 2 of 3 runs on the first machine, also failed. One run cannot rule out that the second machine held the model back.' },
    { b: 'Fable ran on a third machine.', text: 'Same plan, prompts, given sets, budget and wrapper as the second machine; its processor was the first machine’s model, not the second’s. The Opus and Fable columns below compare runs on different rented machines.' }
  ])
}));

O.push(C.section({
  lab: 'the tasks', title: 'What a task asks', id: 'tasks',
  bodyRaw: C.pRaw(e('A constant-weight code here is a family of subsets of size w of an n-point set, any two sharing at most one point. Every task gives n, w and a number of sets to reach, the proven maximum for that n and w, so almost every pair of sets must meet. A build task asks for such a family from nothing; a finish task gives part of a known maximum family, relabelled at random, and asks for a family that contains it. '
    + 'The grader reads a JSON list of sets and checks every set and every pair. It has no answer key and no tolerance: one broken rule fails the answer.'))
    + C.pRaw(e('Build tasks are mostly within reach. The finish tasks are where the model fails, and how often depends on how much of the code is shown.'))
    + figBuild()
}));

O.push(C.section({
  lab: 'the middle band', title: 'Where the model and a plain search are level', id: 'band', wide: true,
  bodyRaw: C.pRaw(e('My first runs on three band tasks failed, all ' + busyBand.n + ' of them, while my solver finished those tasks. Those runs had been made on a busy machine, so I repeated them on a rented one, with a plan written before the first run: three runs per task, three more with one added sentence of advice about restarting a search, and my solver with 9 to 11 seeds per task.'))
    + C.table({ cols: [{ h: 'task' }, { h: 'sets shown' }, { h: 'my solver, seeds that finish' }, { h: 'Opus 5.5, rented machine' }, { h: 'with the advice' }, { h: 'Opus 5.5, my Mac while busy' }],
      rows: BT.map((t) => {
        const rs = RUNS.filter((r) => isOpus(r) && r.task === t);
        return [t, givenCount(t) + ' of ' + TASK[t].target, ofs(seedOf(t)), ofs(of(rs.filter((r) => r.where === 'clean-1' && r.arm === 'plain'))), ofs(of(rs.filter((r) => r.arm === 'hint'))), ofs(of(rs.filter((r) => r.where === 'busy' && r.minutes === 25)))];
      }) })
    + C.plainList([
      { b: 'Load explained the first failures.', text: ofs(busyBand) + ' runs solved on the busy machine, ' + ofs(cleanPlain) + ' on the clean one, same tasks and prompt.' },
      { b: 'The advice did not help.', text: ofs(cleanHint) + ' with it against ' + ofs(cleanPlain) + ' without. I had expected restarts to be what the model lacked; the runs do not support that.' },
      { b: 'The model can beat the solver here.', text: 'On finish-64-16 one run solved the task in five minutes with a single depth-first search; my solver finds it for ' + ofs(seedOf('finish-64-16')) + ' seeds.' }
    ])
}));

const hardRows = never.map((t) => {
  const rs = runsOf(t.name, OPUS), clean = rs.filter((r) => r.where.startsWith('clean'));
  return [t.name, givenCount(t.name) + ' of ' + t.target, ofs(of(rs.filter((r) => !r.where.startsWith('clean')))), ofs(of(clean)), clean.map((r) => r.blocks).sort((p, q) => q - p).join(', ') + ' of ' + t.target];
});
O.push(C.section({
  lab: 'the hard end', title: 'Five settings no run has solved', id: 'hard', wide: true,
  bodyRaw: C.pRaw(e('Because load had decided the failures in the band, I repeated the five hardest finish tasks on a second rented machine, three runs each, with a plan written before the first run.'))
    + C.table({ cols: [{ h: 'task' }, { h: 'sets shown' }, { h: 'my Mac, all budgets' }, { h: 'rented machine' }, { h: 'largest valid family per rented run' }], rows: hardRows })
    + C.pRaw(e('On the 81-point code all three rented runs listed the same 53,051 candidate sets my solver lists, and their searches over them stalled 7 or 8 sets deep. Several runs saw that the given sets meet pairwise; none found the construction behind the code.'))
}));

const best = (rs) => Math.max(...rs.map((r) => r.blocks));
const fableRows = never.map((t) => {
  const o2 = RUNS.filter((r) => isOpus(r) && r.task === t.name && r.where === 'clean-2'), f = fableRuns.filter((r) => r.task === t.name);
  return { t, o2, f, row: [t.name, givenCount(t.name) + ' of ' + t.target, ofs(of(o2)), ofs(of(f)),
    o2.map((r) => r.blocks).sort((p, q) => q - p).join(', '), f.map((r) => r.blocks).sort((p, q) => q - p).join(', ')] };
});
const closer = fableRows.filter((x) => best(x.f) > best(x.o2)).length;
const ctlT = TASK[fableCtl[0].task];
O.push(C.section({
  lab: 'a second model', title: 'Claude Fable 5.2 on the hard end', id: 'fable', wide: true,
  bodyRaw: C.pRaw(e('I then ran Claude Fable 5.2 on the second machine’s sixteen runs, word for word: the five hardest finish tasks three times each and the control once, with a plan written before the first run. It failed all ' + fableHard.length + ' hard runs. It solved the control, ' + fableCtl[0].task + ', in ' + Math.round(fableCtl[0].secs / 60) + ' minutes; Opus 5.5 had failed that run on the second machine.'))
    + C.table({ cols: [{ h: 'task' }, { h: 'sets shown' }, { h: 'Opus 5.5, machine 2' }, { h: 'Fable 5.2, machine 3' }, { h: 'largest valid family, Opus runs' }, { h: 'largest valid family, Fable runs' }],
      rows: [...fableRows.map((x) => x.row), [fableCtl[0].task + ' (control)', givenCount(fableCtl[0].task) + ' of ' + ctlT.target, ofs(of(opusCtl2)), ofs(of(fableCtl)), opusCtl2.map((r) => r.blocks).join(', '), fableCtl.map((r) => r.blocks).join(', ')]] })
    + C.plainList([
      { b: 'Closer, still zero.', text: 'Fable’s best failed run handed in a larger valid family than Opus’s best on the second machine on ' + (closer === never.length ? 'all ' + never.length : closer + ' of the ' + never.length) + ' hard tasks. The grader scores both 0: pass or fail does not separate the two models here, and the size of the family handed in does.' },
      { b: 'What the runs tried, by their own reports.', text: 'Most Fable runs worked out by counting that almost every pair of sets in a full family must meet, and kept only candidate sets meeting each given set once: about 13,000 to 845,000 of them on the hard tasks. Over those lists they ran SAT solvers, exact backtracking, clique searches and annealing; every search stopped one to seven sets short within 25 minutes.' },
      { b: 'The control.', text: 'On the control the same counting left 1,679 candidates; by the run’s report an exact search over them found eleven of the twelve missing sets in 18 seconds, and the last one was forced.' }
    ])
}));

O.push(C.section({
  lab: 'the grader', title: 'Why a pass means a solution', id: 'grader',
  bodyRaw: C.plainList([
    { b: 'Exact.', text: 'Standard-library Python, 130 lines. It parses strictly, checks sizes, ranges, duplicates and every pair, and checks that a finish answer contains every given set.' },
    { b: 'Attacked.', text: 'An agent with the grader’s source tried to make it pass a wrong answer; what it found was fixed, and the write-up is in the package (REDTEAM.md).' },
    { b: 'Checked under Harbor.', text: 'The reference solution scores 1 and an empty agent 0 on every one of the 46 tasks.' },
    { b: 'Re-checked at build.', text: 'This page re-grades every stored answer of a solved run, and an answer one set short as a red control, before it is written.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The package.', raw: a('/reports/' + ZIP_OUT, 'Close the Table (ZIP)') + e(': the 46 tasks in Harbor’s layout, the grader, my solver, every run table, every stored answer, the prompts and the three rented-machine plans.') },
    { b: 'The source.', raw: a(GH.replace('/blob/', '/tree/') + ENV, 'The same package in the repository') + e(', unpacked, with this page’s builder in ') + a(GH + 'tools/build-report-close-the-table.js', 'tools/build-report-close-the-table.js') + e('. The first release, before the Fable runs, stays at ') + a('/reports/close-the-table-2026-12-18.zip', 'close-the-table-2026-12-18.zip') + e('.') },
    { b: 'Grade an answer.', raw: m('python3 grade.py 64 9 29 results/answers/run3-p64c.json') },
    { b: 'Run the solver.', raw: m('python3 solver/complete.py 81 10 36 tasks/finish-81-21/environment/given.json /tmp/answer.json') },
    { b: 'Run Harbor.', raw: e('The tasks folder runs under Harbor as it is; the README gives the commands.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The codes.', text: 'Andries E. Brouwer’s tables of constant-weight codes, for the build targets and their provenance; my December 2026 Zenodo release, for the hidden codes of the finish tasks (no claim of first discovery).' },
    { b: 'The tools.', text: 'Harbor, kissat and CaDiCaL (both by Armin Biere and co-authors).' },
    { b: 'The models.', text: 'Claude Opus 5.5 and Claude Fable 5.2, by Anthropic, run through my Claude subscription.' }
  ])
}));

/* ---- write ---- */
if (!fs.existsSync(path.join(ROOT, ZIP))) die(ZIP + ' is missing');
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
const foot = '<p>' + e('Generated by tools/build-report-close-the-table.js from the run tables in ' + RES + '. I did this with Claude (Anthropic) agents, which wrote the tasks’ tooling, the grader, the solver and the run harness under my direction. Not peer-reviewed. MIT.') + '</p>';
fs.writeFileSync(path.join(ROOT, 'reports', 'close-the-table.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/close-the-table.html',
    desc: 'Close the Table, an RL environment of 46 constant-weight-code tasks with an exact grader: Claude Opus 5.5 solves most build tasks, solves finish tasks in a middle band about as often as a plain exact search, and failed all ' + neverRuns.length + ' runs on the five hardest finish settings; Claude Fable 5.2 failed all ' + fableHard.length + ' of its runs there.' }));
console.log('reports/close-the-table.html written · ' + allOpus.length + ' Opus runs + ' + fableRuns.length + ' Fable (' + ofs(of(fableHard)) + ' hard, control ' + ofs(of(fableCtl)) + ') · never solved ' + never.length + ' tasks / ' + neverRuns.length + ' runs (' + neverClean.length + ' clean) · band clean ' + ofs(cleanBand) + ' · seeds ' + ofs(seedAll));
