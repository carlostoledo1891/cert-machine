#!/usr/bin/env node
'use strict';

const assert = require('node:assert/strict');
const C = require('../design/components.js');
const V = require('./lib/verify-gym-reports.js');
const key = 'root-choice';
const record = 'experiments/' + key + '/results.json';
const r = require('../' + record);
const diag = require('../experiments/root-choice/diagnostic.json');
const tasks = require('../experiments/root-choice/tasks.json');
const answers = require('../experiments/root-choice/predictions.json').answers;
const test = r.by_split.test;
const { trained, base, rounded, oracle, hidden } = test.all;
const sample = tasks.find(t => t.split === 'test');
const seq = answers[sample.id].trained.choice;
const groups = tasks.filter(t => t.split === 'test');
const presentations = groups.length * seq.length;
const same = groups.filter(t => new Set(answers[t.id].trained.choice).size === 1).length;
const post = diag.heldout;
assert.equal(r.predictions_sha256, diag.predictions_sha256);
assert.equal(same, post.always_A + post.always_B);
assert.equal(groups.length, trained.pairs);
assert.equal(groups.filter(t => answers[t.id].trained.choice === 'ABBA').length, trained.choice_pairs);
assert.equal(trained.choice_pairs, 0);
assert.equal(oracle.choice_pairs, oracle.pairs);
assert.equal(trained.written_pairs, post.pairs_passing_with_identical_writes);
assert.equal(seq, 'ABAB');
const bounds = [sample.c - 10, sample.c, sample.c + 10].map(c => sample.m + '.' + String(c).padStart(2, '0'));
const deck = 'A small model chose correctly on ' + trained.presentations + ' of ' + presentations + ' prompts. It solved ' + trained.choice_pairs +
  ' of ' + trained.pairs + ' pairs when the question changed and the options traded places.';
const bands = [['near', 'Near'], ['middle', 'Middle'], ['far', 'Far']];
const rows = bands.map(([id, k]) => ({ k, v: test[id].rounded.choice_pairs }));
const bandN = test.near.rounded.pairs;
assert(bands.every(([id]) => test[id].rounded.pairs === bandN && test[id].trained.choice_pairs === 0));
assert.equal(rows.reduce((n, row) => n + row.v, 0), rounded.choice_pairs);
V.write({ key, deck, desc: deck + ' A rounded arithmetic rule exposed how the difficulty changed with distance.',
  hero: V.bars({ rows, max: bandN, ticks: [0, bandN/4, bandN/2, 3*bandN/4, bandN], axis: 'Pairs solved by the rounded rule',
    alt: rows.map(b => b.k + ', ' + b.v + ' of ' + bandN).join('. '), record,
    caption: 'Each band contains ' + bandN + ' pairs. Rounding the dividing boundary before squaring it worked better as the roots moved away from it. The trained model scored zero in every band.',
    stop: 'the bands differ in size, their counts disagree with the total, or the trained model solves a pair' }),
  scope: 'The experiment used one small model with a frozen transformer and square roots with two-digit integer parts.',
  finding: 'On ' + same + ' pairs, the model returned the same letter on every presentation.',
  mechanism: 'Keep the two options fixed and change which root the question asks about. Then reverse the options for each root. A passing pair requires every answer to be correct.',
  sections: [C.section({ id: 'example', title: 'The same intervals for two square roots', bodyRaw:
    C.p('Which interval contains √' + sample.ns[0] + '? The choices are ' + bounds[0] + ' to ' + bounds[1] + ' and ' + bounds[1] + ' to ' + bounds[2] +
      '. The first is correct. Changing the number to ' + sample.ns[1] + ' makes the second correct.') +
    C.p('Showing both option orders for each root gives the correct sequence ABBA. The model returned ' + seq + ', choosing the lower interval for both roots.') }),
  C.section({ id: 'controls', title: 'What the controls could solve', bodyRaw:
    C.table({ cols: ['Method', 'Correct on individual prompts', 'Complete pairs'].map(h => ({ h })),
      rows: [['Base model', base], ['Trained model', trained], ['Number hidden', hidden], ['Rounded boundary', rounded], ['Exact boundary', oracle]]
        .map(([name, v]) => [name, v.presentations + ' / ' + presentations, v.choice_pairs + ' / ' + v.pairs]) }) +
    C.p('Each square root belongs to a different interval from its partner. A model that ignores the number under the root can get half the individual answers right. Squaring the exact boundary distinguishes every pair.') }),
  C.section({ id: 'writing', title: 'The same written answer could enclose both roots', bodyRaw:
    C.p('Asked to write its own intervals, the trained model enclosed ' + post.model_roots + ' of ' + groups.length * sample.ns.length + ' roots. It passed ' +
      post.model_pairs + ' complete pairs. In each success it wrote exactly the same interval for both roots.') +
    C.p('After scoring, I chose a fixed interval using only the training questions. Always using the fractional endpoints ' +
      diag.fixed_fractional_bounds.map(x => '0.' + x).join(' and ') + ' passed ' + post.fixed_pairs + ' fresh pairs. The paper includes both graders and the replay.') })] });
