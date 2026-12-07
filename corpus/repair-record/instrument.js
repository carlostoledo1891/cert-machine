
(() => {
  'use strict';
  const get = id => document.getElementById(id);
  const cases = JSON.parse(get('rr-cases').textContent);
  const settings = ['rr-case','rr-layer','rr-location'].map(get);
  const form = get('rr-form');
  const evidence = get('rr-evidence');
  const answer = get('rr-answer');
  const guesses = get('rr-guess');
  const empty = node => node.replaceChildren();
  function line(host, label, content) {
    const p = document.createElement('p');
    const b = document.createElement('strong');
    b.textContent = label + ' ';
    p.append(b, document.createTextNode(content));
    host.append(p);
  }
  function current() {
    const [id, layer, mode] = settings.map(field => field.value);
    return cases.find(row => row.id === id && row.layer === layer && row.location === mode);
  }
  function display(state, domain) {
    if (domain === 'ledger') return '$' + state[0];
    const names = {none:'unassigned',primary:'primary room',hold:'waiting list',alternate:'alternative room'};
    return state[0] + ' places, slot ' + (state[1] ? 'open' : 'closed') + ', ' + names[state[2]];
  }
  const actions = {SET:'set the amount', ADD:'add to the amount', GUARDED:'add only when the guard holds', ROUTE:'assign the primary room if available'};
  const location = f => f === 0 ? 'neither edit was erroneous' : 'edit ' + f + ' was erroneous';
  function refresh() {
    const row = current(), r = row.visible;
    empty(evidence);
    line(evidence, 'Recorded states.', r.states.map(s => display(s,r.domain)).join(' → '));
    line(evidence, 'Error location.', r.known === undefined ? 'Withheld.' : location(r.known) + '.');
    if (r.command) line(evidence, 'Second command.', actions[r.command] + (r.command === 'ROUTE' ? '.' : ' (' + r.argument + ').'));
    if (r.receipts) {
      r.receipts.forEach((receipt, i) => line(evidence, 'Instruction ' + (i+1) + '.', receipt.at.replace('T',' ').replace('Z',' UTC') + ' · authorized ' + display(receipt.allowed,r.domain) + ' on the original input.'));
      if (r.command === 'ROUTE') line(evidence, 'Fallback instruction.', r.fallback || 'Absent.');
    }
    empty(guesses);
    const options = r.domain === 'ledger' ? [['100','$100'],['120','$120']] : [['hold','Waiting list'],['alternate','Alternative room']];
    for (const [value, label] of [['','Choose an answer'],...options,['open','The record permits several repairs']]) {
      guesses.add(new Option(label,value));
    }
    empty(answer);
  }
  settings.forEach(s => s.addEventListener('change',refresh));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const row = current(), r = row.visible, exact = row.exact;
    const open = exact.status === 'REFUSED';
    const truth = open ? 'open' : String(r.domain === 'ledger' ? exact.values[0][0] : exact.values[0][2]);
    empty(answer);
    if (guesses.value) line(answer, 'Your answer.', guesses.value === truth ? 'It agrees with the evidence.' : 'The evidence supports a different conclusion.');
    line(answer, open ? 'REFUSED.' : 'CERTIFIED.', open ? 'The record permits different repairs.' : 'Every compatible history ends at ' + display(exact.values[0], r.domain) + '.');
    for (const [i, witness] of exact.examples.entries()) {
      const fallback = witness.fallback ? ' with fallback to ' + (witness.fallback === 'hold' ? 'the waiting list' : 'an alternative room') : '';
      line(answer, 'Compatible history ' + (i+1) + '.', location(witness.fault) + '. Second command: ' + actions[witness.op] + fallback + '. Repaired state: ' + display(witness.result,r.domain) + '.');
    }
  });
  refresh();
})();
