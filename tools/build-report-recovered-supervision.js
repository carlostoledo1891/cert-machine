#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const C = require('../design/components.js');
const V = require('./lib/verify-gym-reports.js');
const key = 'recovered-supervision';
const record = 'experiments/' + key + '/results.json';
const r = require('../' + record);
const diag = require('../experiments/recovered-supervision/diagnostic.json');
const labels = require('../experiments/recovered-supervision/labels.json').rows;
const fit = require('../experiments/recovered-supervision/fit.json');
const { whole, mixed } = r.by_arm;
const trained = diag.training.by_arm;
const replaced = labels.filter(l => l.recovered).length;
for (const arm of ['mixed', 'whole']) {
  const attempts = r.paired_seeds.map(seed => r.by_name[arm + '_' + seed]);
  assert.equal(attempts.reduce((s, v) => s + v.useful, 0), r.by_arm[arm].useful);
  assert.equal(r.by_arm[arm].attempts, r.tasks * attempts.length);
  assert.equal(diag.fresh.by_arm[arm].useful, r.by_arm[arm].useful);
}
assert.equal(r.predictions_sha256, diag.predictions_sha256);
assert.equal(whole.attempts, mixed.attempts);
assert.equal(trained.whole.useful + trained.mixed.useful, 0);
assert.equal(trained.whole.attempts, trained.mixed.attempts);
assert(r.delta_useful_ci[0] < 0 && r.delta_useful_ci[1] > 0);
assert.equal(mixed.useful - whole.useful, 1);
const budget = fit.records[0];
assert(fit.records.every(f => f.examples === budget.examples && f.target_tokens === budget.target_tokens));
const pp = v => (v < 0 ? '−' : '+') + Math.abs(100 * v).toFixed(2);
const deck = 'Adding answers assembled from rejected guesses gave a small model ' + mixed.useful + ' precise answers in ' + mixed.attempts +
  ' attempts. Training on accepted answers alone gave it ' + whole.useful + '.';
const bars = [{ k: 'Whole answers', v: whole.useful }, { k: 'Mixed answers', v: mixed.useful }];
const baselines = [['Whole answers', whole], ['With recovered bounds', mixed], ['Untrained model', r.by_name.base],
  ['Exact bisection', r.by_name.bisection]];
V.write({ key, deck, desc: deck + ' Neither training condition earned precision on its original questions.',
  hero: V.bars({ rows: bars, max: 5, ticks: [0, 1, 2, 3, 4, 5], axis: 'Answers that gained precision',
    alt: bars.map(b => b.k + ', ' + b.v + ' of ' + whole.attempts).join('. '), record,
    caption: 'Every model had one try per problem. A success had to contain the root and gain a full digit of precision over the starting interval.',
    stop: 'the counts differ from the sum of the individual training runs' }),
  scope: 'This pilot used a small model with a frozen transformer. The measured difference leaves the benefit of the recovered answers unresolved.',
  finding: 'The model earned zero precision on its own training questions in both conditions.',
  mechanism: 'Two rejected answers can still supply a valid lower and upper bound. The mixed training set replaced an accepted answer with that new interval whenever their precision credit matched.',
  sections: [C.section({ id: 'training', title: 'What changed in training', bodyRaw:
    C.p('The archive supplied a new verified interval for ' + replaced + ' of ' + labels.length +
      ' training problems. Each model saw the same questions in the same order, with the same number of target digits. Only the source of the second answer changed.') +
    C.p('I trained ' + fit.model.split('/').pop() + ' on ' + budget.examples + ' examples per run. I tested each training condition on the same ' +
      r.tasks + ' fresh problems with ' + r.paired_seeds.length + ' paired training seeds.') }),
  C.section({ id: 'results', title: 'A valid interval can still be too wide', bodyRaw:
    C.table({ cols: ['Training or reference', 'Attempts', 'Contains the root', 'Gains precision'].map(h => ({ h })),
      rows: baselines.map(([name, v]) => [name, String(v.attempts), String(v.certified), String(v.useful)]) }) +
    C.p('The paired difference was ' + pp(r.delta_useful) + ' percentage points. Resampling problems within each family gave a descriptive 95% interval of ' +
      r.delta_useful_ci.map(pp).join(' to ') + ' points. Bisection had access to the exact checker and could ask successive questions.') }),
  C.section({ id: 'familiar', title: 'The model struggled on familiar questions', bodyRaw:
    C.p('After scoring the fresh answers, I gave the trained models their original questions. Each condition gained precision on ' + trained.mixed.useful +
      ' of ' + trained.mixed.attempts + ' attempts. Every answer used for training had earned precision. This limits what the pilot can tell us about training a more capable model.') +
    C.p('The paper includes the archived answers and both graders. Its replay recomputes the scores on a CPU.') })] });
