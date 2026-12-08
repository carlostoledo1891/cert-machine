'use strict';
const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname,'..');
const source = path.join(root,'corpus','repair-record');
const assert = require('node:assert/strict');
const { isDeepStrictEqual } = require('node:util');
const C = require('../design/components.js');
const charts = require('../design/charts.js');
const { LAYOUT } = require('../design/tokens.js');
const W = require('../playground/warrant.js');
const T = require('../design/template.js');
const route = '/reports/repair-record.html';
const title = require('../design/titles.js').entryFor(route).title;
const record = 'corpus/repair-record/summary.json';
const val = (ptr, standing = W.DECIDED) => W.val({rec:{path:record,ptr},standing});
const bin = (domain, mode, layer, method, field) => val('/'+[domain,'totals',mode,layer,method,field].join('/'));
const link = (href,label) => '<a href="'+C.escAttr(href)+'">'+C.esc(label)+'</a>';
const p = C.pRaw;
const study = require('../corpus/repair-record/summary.json');
const sample = require('../corpus/repair-record/model-result.json').rows.find(r=>r.domain==='ledger' && r.case===3);
const [first,,last] = sample.events;
if (first.wanted[0]!=='add' || first.selected[0]!=='add' || last.selected[0]!=='flag' || !sample.persistent_with_later_gain.includes(1)) throw Error('The example no longer supports this explanation');
const ids = ['ledger-01-assignment','ledger-01-increment','schedule-02-route'];
const cases = fs.readFileSync(path.join(source,'cases.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
const caseFile = 'corpus/repair-record/cases.jsonl';
const billing = cases.filter(row => row.visible.domain === 'ledger' && row.location === 'known');
const count = study.ledger.histories;
const tiers = [['states','Snapshots'], ['commands','+ Command'], ['instructions','+ Instructions']];
/* every block holds the same designed case types; the counts are multiples of them (v1.1, 8 December 2026) */
const blocks = study.ledger.blocks, types = count / blocks;
assert.ok(Number.isInteger(types) && study.schedule.histories / study.schedule.blocks === types);
assert.equal(study.ledger.totals.known.states.exact.supported % blocks, 0);

const coverageRows = tiers.map(([tier, label]) => {
  const cohort = billing.filter(row => row.layer === tier);
  const supported = study.ledger.totals.known[tier].exact.supported;
  assert.equal(new Set(cohort.map(row => row.id)).size, count);
  assert.equal(cohort.length, count);
  assert.equal(cohort.filter(row => row.possible.length === 1).length, supported);
  return { k:label, v:supported, lab:String(supported), hover:supported + ' of ' + count + ' histories' };
});
const coverage = C.figure({
  wide:false, record:[record,caseFile],
  svgRaw:charts.bars({
    w:440, padL:146, padR:34, rowH:35, rows:coverageRows, max:count,
    token:'var(--ink)', xTicks:[0,count/4,count/2,3*count/4,count],
    xLabel:'Histories with one supported repair',
    alt:coverageRows.map(row => row.k + ', ' + row.v + ' of ' + count).join('. ')
  }),
  caption:'The same ' + count + ' billing histories are shown at each step: ' + types + ' designed case types, each repeated in ' + blocks + ' blocks with different values, so ' + coverageRows[0].v + ' of ' + count + ' means ' + coverageRows[0].v / blocks + ' of the ' + types + ' types. The checker was told which edit was wrong, or that both edits were valid.',
  stop:'a bar disagrees with the number of case records that admit exactly one repair'
});

const tokens = { supported:'var(--ink)', guess:'var(--ink-4)', refused:'url(#cmHatch)' };
const replayCases = billing.filter(row => row.layer === 'states').map(row => {
  const replay = row.methods.literal;
  if (replay.status === 'REFUSED') return { id:row.id, kind:'refused', wrong:false, note:'Replay declined to choose.' };
  assert.equal(replay.values.length, 1);
  const proposed = replay.values[0];
  const wrong = !isDeepStrictEqual(proposed, row.original_target);
  const supported = row.possible.length === 1 && isDeepStrictEqual(proposed, row.possible[0]);
  const note = supported ? 'The evidence determines this repair.' :
    wrong ? 'Unsupported guess. Replay returned $' + proposed[0] + ' and the generating case required $' + row.original_target[0] + '.' :
    'Unsupported guess that matched the generating case.';
  return { id:row.id, kind:supported ? 'supported' : 'guess', wrong, note };
});
const order = ['supported','guess','refused'];
replayCases.sort((a,b) => order.indexOf(a.kind) - order.indexOf(b.kind) || Number(a.wrong) - Number(b.wrong));
const audit = study.ledger.totals.known.states.literal;
const refusals = audit.appropriate_refusal + audit.excess_refusal;
const sizes = order.map(kind => replayCases.filter(row => row.kind === kind).length);
const marks = replayCases.flatMap((row,index) => row.wrong ? [{ index }] : []);
assert.deepEqual(sizes,[audit.supported,audit.unsupported,refusals]);
assert.equal(marks.length,audit.wrong_state);
const outcomes = C.figure({
  wide:false, record:[record,caseFile],
  svgRaw:charts.strip({
    w:385, perRow:12, cell:23, padL:4,
    items:replayCases.map(row => ({ k:row.id, v:row.note, token:tokens[row.kind] })),
    marks, mark:{size:7,width:2.5},
    keys:[
      { token:tokens.supported, t:audit.supported + ' supported' },
      { token:tokens.guess, t:audit.unsupported + ' guesses' },
      { kind:'hatch', t:refusals + ' refusals' },
      { kind:'wx', token:tokens.guess, t:audit.wrong_state + ' wrong guesses' }
    ],
    alt:'Ordinary replay on ' + count + ' billing histories. ' + sizes[0] + ' supported repairs, ' + sizes[1] +
      ' unsupported guesses and ' + sizes[2] + ' refusals. ' + marks.length + ' guesses gave the wrong balance.'
  }),
  caption:'Each cell is one billing history, grouped by the outcome of ordinary replay. A cross marks a guess that gave the wrong balance.',
  stop:'the cells or marked guesses disagree with the archived case outcomes'
});
const demos = cases.filter(r=>ids.includes(r.id)).map(({id,layer,location,visible,methods})=>({id,layer,location,visible,exact:methods.exact}));
if (demos.length!==ids.length*6) throw Error('Missing demo record');
const script = fs.readFileSync(path.join(source,'instrument.js'),'utf8');
const parts = [];
const section = (id,title,bodyRaw) => C.section({id,title,bodyRaw});
const menu = (id,label,options) => '<label for="'+id+'">'+label+'<select id="'+id+'">'+options.map(([v,l])=>'<option value="'+v+'">'+l+'</option>').join('')+'</select></label>';
const controls = '<form id="rr-form"><div class="rr-selects">'
  +menu('rr-case','Case',[[ids[0],'Billing record A'],[ids[1],'Billing record B'],[ids[2],'Room assignment']])
  +menu('rr-layer','Evidence',[['states','Snapshots'],['commands','Add the command'],['instructions','Add dated instructions']])
  +menu('rr-location','Error location',[['known','Given'],['blind','Withheld']])+'</div>'
  +'<div id="rr-evidence"></div><div class="rr-act"><label for="rr-guess">Your repair (optional)<select id="rr-guess"></select></label><button type="submit">Check the evidence</button></div>'
  +'<div id="rr-answer" role="status" aria-live="polite"></div></form>';
const publicLinks = link('/paper/repair-record.pdf','Research paper (PDF)')+' · '+link('/reports/repair-record.pdf','Report (PDF)')+' · '+link('/reports/repair-record-v1.zip','Cases and checker (ZIP)');
parts.push(C.header({eyebrow:'cert-machine · research report · 7 December 2026', title,
  deck:'A balance goes from $100 to $80 and back to $100. The first edit was a mistake. What should the balance be now?'}));
parts.push('<div class="col rr-links">'+publicLinks+'</div>');
parts.push(section('balance','What did the second edit mean?',
  p('A billing operator sees the full sequence of balances. If the last instruction was “set the price to $100,” undoing the first edit leaves $100. If it was “add $20,” undoing the very same edit leaves $120. Both instructions produced the observed $100 from $80.')
  +p('A repair is certified here when every history allowed by the record ends at the same corrected state. When two compatible histories give different corrections, the checker refuses to choose and supplies both as evidence.')));
parts.push(section('coverage','How many repairs did each record settle?',coverage));
parts.push(section('instrument','Try the audit trail',
  p('Start with billing record A. Choose a repair and check it. Add the command, then switch to billing record B. For a case that stays open even with dated instructions, select the room assignment.')
  +controls+'<noscript><p>The matched billing records permit $100 or $120 from snapshots alone. The fixed-price command gives $100 and the increment gives $120. The room example permits either the waiting list or the alternative room.</p></noscript>'
  +'<p class="rr-print">The room assignment has a different ambiguity. The erroneous edit opened a slot. When the slot disappears, the dated instruction says where to place a booking while the slot exists. It leaves both the waiting list and another room possible. </p>'));
const rows = [];
for (const [domain, label] of [['ledger','Billing'],['schedule','Scheduling']]) {
  for (const [mode, loc] of [['known','Given'],['blind','Hidden']]) {
    rows.push([label,loc,{raw:val('/'+domain+'/histories')},...['states','commands','instructions'].map(l=>({raw:bin(domain,mode,l,'exact','supported')}))]);
  }
}
parts.push(section('results','What the records settled',
  p('Each history was read three ways. Snapshots showed what changed. The next tier added the executed command. The final tier added dated instructions recording what each edit was allowed to do on its original input. A fallback rule was available in half the routing cases. Each row below counts histories with exactly one supported outcome.')
  + C.table({cols:['Domain','Error location','Histories','Snapshots','+ Command','+ Instructions'].map(h=>({h})),rows})
  +p('With the error location hidden, commands alone never settled a whole repair in this benchmark. The dated instructions exposed which transition diverged. With all available evidence, '+bin('ledger','known','instructions','exact','appropriate_refusal')+' billing histories and '+bin('schedule','known','instructions','exact','appropriate_refusal')+' scheduling histories still lacked a fallback. In these cases the surviving instruction had only specified what to do while the primary destination was available.')
  +'<div>'+W.legendHtml({compact:true,from:[W.DECIDED,W.COMPUTED]})+'</div>'));
parts.push(section('backup','Where ordinary replay caught up',
  outcomes + p('Given the erroneous edit and only the billing snapshots, ordinary replay copied the recorded field value. It made '+bin('ledger','known','states','literal','unsupported')+' unsupported assertions. Of these, '+bin('ledger','known','states','literal','wrong_state')+' actually produced the wrong balance or state. The others matched the generating history by chance. Cautious replay avoided unsupported assertions but declined '+bin('ledger','known','states','cautious','excess_refusal')+' repairs the record did determine.')
  +p('Once the command was visible, both replay methods matched the exact checker at that tier. With dated instructions, all three methods again agreed. Two independently written programs reconstructed the same set of possible repairs on all '+cases.length+' readings of '+(study.ledger.histories+study.schedule.histories)+' designed histories. The scheduling cases reused the billing templates with different values and destinations. Every count is therefore a multiple of the '+types+' case types, not a sample from a population. The registered rule that extended scheduling from '+study.ledger.blocks+' to '+study.schedule.blocks+' blocks whenever replay made an unsupported assertion was bound to apply: the matched pair of a fixed and a relative write is built so that copying the recorded value guesses.')));
parts.push(section('prior','What earlier systems already do',
  p('Undoing one bad action while keeping the valid work after it is an old problem in computer systems. An undoable e-mail store built by Brown and Patterson rewinds the store, lets the operator repair it and replays the logged user requests ('+link('https://www.usenix.org/conference/2003-usenix-annual-technical-conference/undo-operators-building-undoable-e-mail-store','2003')+'). Retro and Warp record which actions depend on which, then re-execute only the affected ones after an intrusion ('+link('https://www.usenix.org/conference/osdi10/intrusion-recovery-using-selective-re-execution','2010')+', '+link('https://dspace.mit.edu/handle/1721.1/73667','2011')+'). Sagas undo committed steps with compensating transactions defined in advance ('+link('https://www.cs.princeton.edu/research/techreps/598','1987')+').')
  +p('Those systems decide in advance what to log so that a repair is possible. This study asks the reverse question about a log that already exists: does it fix the repair uniquely, and when it does not, can two compatible histories be shown as proof? Its practical lesson, record the operation and what it was meant to do, agrees with theirs.')));
parts.push(section('agent','Did the problem arise in a model-generated history?',
  p('A separate prospective test gave a local Qwen2.5-Coder-3B-Instruct model three successive requests per episode. It selected from shuffled menus. All '+val('/agent/calls',W.COMPUTED)+' choices were accepted. '+val('/agent/harmful',W.COMPUTED)+' changed the state in a harmful way. In '+val('/agent/opportunities',W.COMPUTED)+' of '+val('/agent/histories',W.COMPUTED)+' episodes, a harmful edit still affected the endpoint and a later correct edit did useful work.')
  +p('One billing episode began at $'+first.before[0]+'. The request said to add $'+first.wanted[1]+'. The model added $'+first.selected[1]+', then later enabled the requested flag. Correcting the amount gives $'+(first.before[0]+first.wanted[1])+' and preserves that later change. A rollback to the starting state would discard it.')
  +p('This observation comes from synthetic menu tasks and one small model. The controlled study omits a bad edit. The separate model test replaces a bad choice with the authorized one and measures whether the difference persists. Neither result estimates how often this occurs in deployed systems.')));
parts.push(section('release','What to carry into the next test',
  p('For teams building agent logs, the result points to three things worth recording: what operation ran, what the instruction authorized on its original input, and what should happen if a dependency disappears. A useful next test would give independently authored workflows to the checker after freezing its rules. That would test whether these distinctions survive outside the templates used here.')
  +p('The archive contains the frozen protocol, both checkers, every controlled case, and the raw synthetic prompts and model replies. Extract it and run <code>python3 -B study.py</code> with Node.js installed. The technical paper gives the finite model, proof, method comparisons and limits.')
  +p(publicLinks)+'<p class="rr-print">Report and replication files: carlostoledo.co/reports/repair-record.html<br>Research paper: carlostoledo.co/paper/repair-record.pdf</p>'));
const css = [
'#coverage figure,#backup figure{max-width:'+LAYOUT.read+'}#coverage .t-note,#backup .t-note{fill:var(--ink-3)}#backup pattern path{stroke:var(--ink-3)}#coverage .figbox,#backup .figbox{padding:var(--s-4)} #coverage .figbox svg,#backup .figbox svg{max-width:36rem;margin-inline:auto}@media(max-width:680px){#coverage .figbox,#backup .figbox{padding:var(--s-2)}#coverage .t-ax,#coverage .t-lab,#coverage .t-note{font-size:14px}}',
'.rr-links{margin-top:var(--s-4);font-size:.92rem}.rr-selects,.rr-act{display:flex;flex-wrap:wrap;gap:var(--s-4);align-items:end}#rr-form{border:1px solid var(--rule);padding:var(--s-5);margin-block:var(--s-5)}#rr-form label{display:grid;gap:.4em;font-weight:550;font-size:.89rem}#rr-form select,#rr-form button{font:inherit;min-height:44px;padding:6px 10px;border:1px solid var(--ink-3);border-radius:4px;color:var(--ink);background:var(--surface)}#rr-form button{background:var(--ink);color:var(--paper);cursor:pointer}#rr-evidence,#rr-answer:not(:empty){margin-block:var(--s-4);border-left:2px solid var(--ink-3);padding-inline:var(--s-4)}#rr-form p{margin:.45em 0;font-size:.94rem}#rr-answer:empty,.rr-print{display:none}.rr-act select{max-width:100%} #results table th{white-space:normal}',
'@page{size:A4;margin:18mm 19mm}@media print{html,body,.page{background:white!important;color:var(--ink)!important}body{font-size:11pt!important}nav,footer,#rr-form,.rr-links,.w-legend,.theme-switch,button,[class*="theme-toggle"]{display:none!important}.page{padding:0!important;margin:0!important;max-width:none!important}.page .col,.wide{width:100%!important;max-width:none!important;margin-left:0!important;margin-right:0!important}.page section{margin-top:1.1em!important;padding:0!important}.page p{font-size:11pt!important;line-height:1.48!important;margin:.52em 0!important}.page h1{font-size:29pt!important;line-height:1.13!important}.page h2{font-size:17pt!important;line-height:1.18!important}.page .deck{font-size:15pt!important}.sec-head{margin-bottom:.4em!important}.rr-print{display:block!important}.page .tw{overflow:visible}.page table{font-size:9.5pt}.page table td,.page table th{padding:6px!important}#instrument .sec-head,#instrument>p:not(.rr-print){display:none!important} #results,#agent{break-before:page} figure{break-inside:avoid} .figbox{overflow:visible!important;padding:.55em!important} .figbox svg{max-width:120mm!important} .fig-rec,.fig-stop{font-size:7.5pt!important;margin-top:2pt!important} figcaption{font-size:9pt!important;margin:5pt 0!important}.sec-head{break-after:avoid} header.col{padding-top:0!important;margin-top:0!important}.page a{color:inherit} .page *{animation:none!important} #release p:last-of-type{font-size:9pt!important}}'
].join('\n');
fs.writeFileSync(path.join(root,'reports','repair-record.html'), T.render({title, path:route,bodyRaw:parts.join('\n'),
  desc:'Can a bad edit be undone while keeping later useful work? Try two identical billing histories, then inspect 120 synthetic billing and scheduling histories and a separate batch of model decisions.',
  cssRaw:css,scriptRaw:charts.script()+'<script type="application/json" id="rr-cases">'+JSON.stringify(demos).replace(/</g,'\\u003c')+'</script><script>'+script+'</script>',
  og:{image:'/og-repair-record.png',alt:require('./build-og-report.js').alt('repair-record')},
  footRaw:'<p>Carlos Toledo · cert-machine · research report v1.1 · 8 December 2026 (v1.0: 7 December 2026; v1.1 adds the earlier systems and the counts per case type). AI assisted implementation and drafting.</p>'}));
console.log('Built the selective-repair report and its archived interactive cases.');
