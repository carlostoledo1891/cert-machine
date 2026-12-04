#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const C = require('../design/components.js');
const T = require('../design/template.js');
const CH = require('../design/charts.js');
const OG = require('./build-og-report.js');

const V = require('./lib/verify-gym-reports.js');
const root = path.resolve(__dirname, '..');
const record = 'corpus/verify-gym/interval-recovery.json';
const data = JSON.parse(fs.readFileSync(path.join(root, record)));
const scorecard = require('../certs/verify-gym-scorecard.json');
const a = data.all;
const example = data.example;
const model = scorecard.models.find(m => m.id === example.model);
const shots = model.samples_per_task;
const count = x => x.toLocaleString('en-US');
const ratio = s => { const [n, d = 1] = s.split('/').map(Number); return n / d; };
const mean = key => ratio(a[key].mean_score);
const fmt = x => x.toFixed(3);
const pct = x => (100 * x).toFixed(1) + '%';
const title = 'Verified bounds from rejected Verify Gym answers';
const link = (url, label) => '<a href="' + C.escAttr(url) + '">' + C.esc(label) + '</a>';
const pdf = link('/reports/interval-recovery.pdf', 'Technical report and replay instructions (PDF)');
const json = link('/reports/interval-recovery.json', 'Results for every model and task (JSON)');
const rel = '/reports/interval-recovery.html';
function need(ok, why) { if (!ok) throw new Error('Verify Gym interval report: ' + why); }

const misses = data.groups.filter(g => g.values.whole === null);
const tighter = misses.filter(g => g.values.refuted > 0);
need(data.checks.disagreements === 0 && a.no_hit === misses.length && a.recovered === tighter.length &&
  a.no_hit_refuted_bracket === misses.filter(g => g.values.refuted !== null).length &&
  tighter.every(g => new Set(g.refuted_parents).size === 2), 'the recovery counts or their parents changed');
need(a.groups === data.groups.length && a.groups === scorecard.models.length * scorecard.heldout.n &&
  scorecard.models.every(m => m.samples_per_task === shots), 'the cohort changed');
need(example.instance.k === 3 && example.sources.length === 2, 'the example needs two cube-root proposals');
const lower = example.sources.find(s => s.sides.join() === 'CERTIFIED,REFUTED');
const upper = example.sources.find(s => s.sides.join() === 'REFUTED,CERTIFIED');
function sameRational(x, y) {
  const [xn, xd = 1n] = x.split('/').map(BigInt);
  const [yn, yd = 1n] = y.split('/').map(BigInt);
  return xn * yd === yn * xd;
}
need(lower && upper && sameRational(lower.lo, example.join[0]) && sameRational(upper.hi, example.join[1]),
  'the example no longer has the two stated parents');
const commonCap = scorecard.families.reduce((n, f) => n * BigInt(f.cap), 1n);
for (const key of ['hull', 'whole', 'accepted', 'pooled', 'bisect16']) {
  let total = 0n;
  for (const g of data.groups) {
    const v = g.values[key] ?? 0;
    need(Number.isInteger(v) && v >= 0 && v <= g.cap && commonCap % BigInt(g.cap) === 0n, 'invalid precision credit');
    total += BigInt(v) * (commonCap / BigInt(g.cap));
  }
  need(sameRational(total + '/' + (commonCap * BigInt(data.groups.length)), a[key].mean_score),
    'the recorded mean differs from the individual batches for ' + key);
}

const facts = [
  { k: 'Earned credit', v: a.recovered },
  { k: 'Valid, zero credit', v: a.no_hit_refuted_bracket - a.recovered },
  { k: 'Missing a side', v: a.no_hit - a.no_hit_refuted_bracket }
];
const finding = a.recovered + ' of ' + a.no_hit + ' batches with no verified answer yielded a verified range that earned precision credit.';
const alt = facts.map(r => r.k + ', ' + r.v).join('. ') + '. Each batch contains the same model answering one problem ' + shots + ' times.';
const recoveries = (w, narrow) => CH.bars({ w, rows: facts, max: a.no_hit,
  rowH: narrow ? 40 : 48, padL: narrow ? 153 : 165, padR: 34,
  xTicks: narrow ? [0, 20, 40, 60] : [0, 10, 20, 30, 40, 50, 60],
  xLabel: 'Batches', alt, token: 'var(--ink)' });
const chart = recoveries(850, false);
const page = [C.header({ eyebrow: 'cert-machine · evaluation', title,
  deck: 'In ' + a.recovered + ' of ' + a.no_hit + ' batches where all ' + shots + ' answers missed, one guess supplied a valid lower bound and another an upper bound. Together they earned credit for a tighter range.' }),
  C.figure({ hero: true, svgRaw: chart, svgNarrowRaw: recoveries(350, true), record,
    caption: 'Each batch is one model answering the same problem. A verified range earns zero credit when it fails to gain a full digit of precision.',
    stop: 'the counts disagree with the individual batches or a recovery draws both ends from one rejected answer' }),
  C.scope('This is a retrospective replay of three kinds of root problem. The rule was chosen after inspecting the archive. A fixed arithmetic solver scored higher overall. The follow-up training study tests whether a small model can learn from these bounds.'),
  C.tldr({ findingRaw: 'The recoveries cover ' + a.distinct_recovered + ' distinct problems. Several models missed the same problem.',
    mechanismRaw: 'Keep the highest verified lower bound and the lowest verified upper bound for the same root. Check the resulting range again.',
    checkRaw: V.assets('interval-recovery') })];

const dec = q => ratio(q).toFixed(5);
const span = s => dec(s.lo) + ' to ' + dec(s.hi);
page.push(C.section({ id: 'example', title: 'Two guesses for one cube root',
  bodyRaw: C.p('Gemma had to narrow the cube root of ' + count(example.instance.n) + ' from the starting range ' + example.original.join(' to ') +
    '. Cubing a proposed endpoint tells us exactly which side of the root it lies on.') +
    C.table({ cols: [{ h: 'Answer' }, { h: 'Range' }, { h: 'What checked out' }], rows: [
      ['Too low', span(lower), 'Lower end'], ['Too high', span(upper), 'Upper end'],
      ['Joined', example.join.map(dec).join(' to '), 'Both ends']
    ] }) +
    C.p('The lower end of the first guess cubes to less than ' + count(example.instance.n) +
    '. The upper end of the second cubes to more. Those two checks put the root strictly between the endpoints.') }));

const scoreRows = [
  ['Blind outer range', 'hull'], ['Best whole answer', 'whole'], ['Accepted only', 'accepted'],
  ['All verified sides', 'pooled'], ['Exact bisection', 'bisect16']
].map(([k, key]) => ({ k, v: mean(key), lab: fmt(mean(key)) }));
const comparison = CH.bars({ w: 430, rows: scoreRows, max: 0.32, padL: 154, padR: 45, rowH: 35,
  xTicks: [0, 0.1, 0.2, 0.3], xLabel: 'Mean precision score', token: 'var(--ink)',
  alt: scoreRows.map(r => r.k + ' ' + r.lab).join('. ') });
page.push(C.section({ id: 'baselines', title: 'A simple arithmetic solver scored highest',
  bodyRaw: C.p('Across all ' + a.groups + ' batches, keeping valid sides from accepted and rejected answers raised mean precision from ' +
    fmt(mean('whole')) + ' to ' + fmt(mean('pooled')) + '. Repeatedly testing the midpoint of the starting range scored ' + fmt(mean('bisect16')) + '.') +
    C.figure({ svgRaw: comparison, wide: false, record, caption: 'A score of one earns all the available precision credit. A verified range can still earn zero if it is too wide.',
      stop: 'a plotted mean differs from the precision credit in the individual batches' }) +
    C.p('Choosing the outermost endpoints without checking their direction can yield a broad or false range. It produced ' + a.hull_false +
    ' false ranges. Bisection uses new, adaptive checks. The methods have different compute costs.') }));
const b = data.bootstrap;
page.push(C.section({ id: 'evidence', title: 'How far the result travels', bodyRaw:
  C.p('With AI assistance, I rechecked ' + count(Object.values(data.sample_status).reduce((x,y) => x+y, 0)) +
    ' archived replies from ' + scorecard.models.length + ' models on the same ' + scorecard.heldout.n + ' problems. Python and JavaScript agreed on ' +
    count(data.checks.distinct_endpoint_pairs) + ' distinct task and endpoint pairs.') +
  '<details class="more"><summary>Task mix, uncertainty and prior work</summary>' +
  C.p('Among the ' + a.eight_refuted + ' batches where all replies were explicitly refuted, ' + a.eight_refuted_recovered + ' yielded precision credit. Across all misses, the rate was ' +
    pct(a.recovered/a.no_hit) + '. Resampling tasks within each family gave a descriptive 95% interval of ' + b.recovery.map(pct).join(' to ') +
    '. All model results for a task stayed together on each draw. The models and replies stayed fixed.') +
  C.pRaw('Earlier work learned to rank whole solutions or fuse several answers. Recent work also uses failures to train a model. Here, two existing bounds suffice when their directions can be checked independently. ' +
    link('https://arxiv.org/abs/2110.14168','Training Verifiers') + ' · ' + link('https://aclanthology.org/2023.acl-long.792/','LLM-Blender') + ' · ' +
    link('https://arxiv.org/abs/2606.29938','LatentRevise') + ' · ' + link('https://arxiv.org/abs/2611.19064','Pareto rankings') + '.') +
  '</details>' + C.pRaw(pdf + ' · ' + json + '.') }));
page.push(V.related('interval-recovery'));
const html = T.render({ title: title + ' · cert-machine', path: rel,
  desc: finding + ' A replay on root problems compares the result with picking the best whole answer and with exact bisection.',
  og: { image: '/og-interval-recovery.png', alt: OG.alt('interval-recovery') }, bodyRaw: page.join('\n'),
  footRaw: C.p('Carlos Toledo · Verify Gym. I used Codex to write the replay, prepare the figures and draft this report.') });
fs.writeFileSync(path.join(root, rel.slice(1)), html);
console.log('Wrote ' + rel);
