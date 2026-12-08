'use strict';
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '../..');
const data = require('../../corpus/repair-record/summary.json');
const cases = fs.readFileSync(path.join(root, 'corpus/repair-record/cases.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
const models = require('../../corpus/repair-record/model-result.json');
const macros = [];
function define(name, value) {
  macros.push('\\newcommand{\\' + name + '}{' + value + '}');
}
for (const [key, prefix] of [['ledger','Bill'], ['schedule','Sched']]) {
  const domain = data[key];
  define(prefix + 'N', domain.histories);
  for (const [mode, label] of [['known','Given'], ['blind','Hidden']]) {
    const m = domain.totals[mode];
    define(prefix + label, ['states','commands','instructions'].map(layer => m[layer].exact.supported).join(' & '));
    for (const [method, code] of [['exact','Exact'],['literal','Literal'],['cautious','Cautious']]) {
      const r = m.states[method];
      define(prefix + label + code, [r.supported,r.unsupported,r.wrong_state,r.appropriate_refusal,r.excess_refusal,r.checks].join(' & '));
    }
  }
  const authors = models.rows.filter(row => row.domain === key);
  define(prefix + 'ModelHits', authors.filter(row => row.persistent_with_later_gain.length).length);
}
const bill = data.ledger.totals.known;
define('BillFull', bill.instructions.exact.supported);
define('BillOpen', bill.instructions.exact.appropriate_refusal);
define('BillThin', bill.states.exact.supported);
define('SchedFull', data.schedule.totals.known.instructions.exact.supported);
/* every block holds the same designed case types, so the counts are multiples of them (v1.1, 8 December 2026) */
const blocks = data.ledger.blocks, types = data.ledger.histories / blocks;
if (!Number.isInteger(types) || data.schedule.histories / data.schedule.blocks !== types) throw Error('blocks do not hold whole sets of case types');
for (const layer of ['states','commands']) if (bill[layer].exact.supported % blocks) throw Error('a ' + layer + ' count is not a whole number of case types');
define('Templates', types);
define('BillBlocks', blocks);
define('SchedBlocks', data.schedule.blocks);
define('BillThinTypes', bill.states.exact.supported / blocks);
define('BillCmdTypes', bill.commands.exact.supported / blocks);
define('Obs', cases.length);
for (const [field, name] of Object.entries({calls:'Calls',tokens:'Tokens',histories:'ModelN',accepted:'Accepted',harmful:'Harmful',opportunities:'Hits'})) define(name, data.agent[field]);
for (const [layer,label] of [['states','Thin'],['commands','Cmd'],['instructions','Full']]) {
  define('Work'+label,bill[layer].exact.checks);
}
fs.writeFileSync(path.join(root,'paper/tex/repair-record-numbers.tex'), '% Derived from the public study records.\n' + macros.join('\n') + '\n');
