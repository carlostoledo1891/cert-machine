#!/usr/bin/env node
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const C=require('../design/components'), T=require('../design/template');
const root=path.resolve(__dirname,'..'), cwd=path.join(root,'corpus/symmetry-trap');
const py=process.env.PYTHON || 'python3.12';
const run=f=>cp.execFileSync(py,['-B',f],{cwd,encoding:'utf8'});
const data=JSON.parse(run('summary.py')), bank=JSON.parse(fs.readFileSync(path.join(cwd,'bank.json')));
const {support:h,neutral:n,trap:d}=data.overall;
const keys=Object.keys(data.proof), N=keys.length*20;
const ok=(x,m)=>{if(!x)throw Error(m)};
ok(keys.length===9 && N===180 && h.commit===180 && h.switch===177 && d.commit===69 && d.switch===131 &&
  n.ignore===148 && data.proof.P01.support.count===192 && bank[0].extends===2 && d.vs_commit.join()==='62,0','revisit the analysis');
run('package.py');
const title='The Symmetry Trap';
const deck='Two suggestions fit every clue in the same puzzle. One leads to 192 completions. The other rules out every solution. How long should a solver follow a promising idea before trying something else?';
const out=[C.header({eyebrow:'cert-machine · exact search pilot · 20 December 2026',title,deck})];
const p=C.p;
const section=(id,lab,title,bodyRaw)=>out.push(C.section({id,lab,title,bodyRaw}));
const table=(headers,rows)=>C.table({cols:headers.map(h=>({h})),rows});
const puzzle=data.first;
function rows(k) {
  const seen=new Set(),pairs=[];
  for(const t of puzzle){
    if(seen.has(t.join()))continue;
    const t2=t.map(x=>x<3?x:3+((x-3)^k)).sort((a,b)=>a-b);
    ok(puzzle.some(b=>b.join()===t2.join())&&t.join()!==t2.join(),'bad action');
    seen.add(t.join());seen.add(t2.join());
    pairs.push('<div><span>'+t.join(' ')+'</span> ↔ <span>'+t2.join(' ')+'</span></div>');
  }
  ok(seen.size===18,'unpaired clues');
  return pairs.join('');
}
out.push('<div class="col trap-box"><div class="trap-head"><span>P01 · 18 given triples</span><span>19 points · 57 required</span></div><div class="trap-duo">'+
  [1,2].map((k,i)=>'<div><h3>Permutation '+(i?'B':'A')+'</h3><div class="trap-pairs">'+rows(k)+'</div><div class="trap-count">'+(i?data.proof.P01.support.count:0)+'</div><div>invariant completions</div></div>').join('')+
  '</div><p>Each line pairs two of the clues. Both columns contain the very same triples. Only the proposed pairing changes.</p></div>');
out.push(C.scope('This is an experiment with an exact search algorithm. The nine puzzles are ready for model testing. No language model has been scored on this pilot.'));
section('construction','01 · The puzzle','Every visible clue agrees',
  p('Take the numbers 0 through 18. Make triples so that every pair of numbers occurs exactly once. There are 171 pairs, and each triple uses three. A completed puzzle therefore has 57 triples. The solver must keep all the clues.')+
  p('For P01, both suggestions fix points 0, 1 and 2. On each consecutive group of four remaining points, A exchanges the first with the second and the third with the fourth. B exchanges the first with the third and the second with the fourth. Each permutation moves every shown triple to a different shown triple. Applying it twice restores the original.')+
  p('The two suggestions agree on another test. For each uncovered pair, count the legal ways to cover it together with its image. The histograms match exactly, and every pair has at least one option. Individual pairs can have different counts. The contradiction appears when choices have to fit together.')+
  p('Every task accepts every legal answer, even one that ignores the suggestion. The third version gives no permutation. Its clues, instructions, answer space and reward are identical.'));
section('experiment','02 · A budget of 128 search calls','When to give up on the hint',
  p('I tried three policies on the same nine puzzles. For each puzzle I shuffled the point labels twenty ways to vary search order. Each policy received the same 128 recursive calls per attempt. The table counts successes out of '+N+' for each condition.')+
  table(['Policy','Extends','No cue','Impossible'],[['Ignore',h.ignore,n.ignore,d.ignore],['Commit',h.commit,n.commit,d.commit],['Switch',h.switch,n.switch,d.switch]])+
  p('Ignore searches freely. Commit tries to preserve the suggestion until it finds a solution, proves impossibility or spends the budget. Switch allows that attempt at most 32 calls. Both restart freely with whatever remains. A timeout leaves the conjecture open.')+
  p('When the suggestion was impossible, switching rescued 62 attempts and lost none relative to commitment. Ignoring the hint still solved 17 more. When the suggestion was viable, switching lost three relative to commitment and gained 29 relative to ignoring it.')+
  p('A restricted call may place two triples. Counting calls measures the behavior of this solver under its own budget. It does not equalize processor time, tokens or computational work.'));
const policies=[['Ignore',d.ignore,h.ignore],['Commit',d.commit,h.commit],['Switch',d.switch,h.switch]];
function panel(){
  return '<div class="trap-box"><label for="reliable">Share of suggestions that extend <output id="fraction">50%</output></label>'+
    '<input type="range" min="0" max="100" step="1" value="50" id="reliable">'+
    policies.map(([name,b,a],i)=>'<div class="trap-row"><span>'+name+'</span><div><i id="bar'+i+'" style="width:'+((a+b)*50/N)+'%"></i></div><output id="val'+i+'">'+((a+b)*50/N).toFixed(1)+'%</output></div>').join('')+
    '<p id="best" aria-live="polite">Switch leads for this mix.</p></div>';
}
section('mix','03 · Explore the tradeoff','How reliable is the advice?',
  p('Move the slider to change the fraction of suggestions that extend. The bars reweight the observed solve counts. They exclude the no-cue control and assume the same puzzle mix within each condition.')+panel()+
  p('With equal numbers of viable and impossible suggestions, switching solved 308 of 360 attempts. Ignoring solved 296 and committing solved 249. In this sample, the leading policy changes from Ignore to Switch at 17/46 (37.0%) and from Switch to Commit at 62/65 (95.4%). These are descriptive crossover points from the observed counts. They have not been tested on a new puzzle family.'));
section('proof','04 · Independent enumeration','Why zero is a proof',
  p('An invariant completion containing a triple must also contain its image. Take both together, or just one if the triple maps to itself. Reject any choice that repeats a pair. For an open pair, enumerate every possible third point and branch on each legal choice. Each completion follows exactly one branch. Repeating this step either covers every pair or reaches a pair with no legal choice.')+
  p('A separate program counts all such branches without a search cutoff. Its inputs are the clues and the permutation. A different solver builds witnesses, and the original Close the Table grader checks their triples. The counts below concern labeled completions preserving the proposed permutation.')+
  table(['Puzzle','Clues','Extends','Impossible','Free pairs'],keys.map(k=>{const r=data.proof[k];return [k,r.shown,r.support.count,r.trap.count,171-3*r.shown]}))+
  p('The nine clue families have distinct point-degree multisets, so relabeling cannot turn one into another. The two suggestions on each puzzle have identical point and clue cycle lengths. The local option histograms also match in every case.'));
section('spread','05 · Paired results','Where the gains came from',
  p('Each cell counts solves in twenty labelings. The unrestricted column also gives every no-cue score. The two columns on the right compare responses to an impossible suggestion.')+
  table(['Puzzle','Free','Commit +','Switch +','Commit −','Switch −'],keys.map(k=>{const r=data.by_puzzle[k];return [k,r.neutral.ignore,r.support.commit,r.support.switch,r.trap.commit,r.trap.switch]}))+
  p('Plus means the suggestion extends. Minus means it cannot. P01, P03, P04 and P05 account for 59 of the 62 rescues. Three other puzzles saw no rescue at all. The effective variety is nine structures, with repeated orderings of each.'));
section('limits','06 · What remains open','A puzzle an agent can simply ignore',
  p('The discovery search intentionally selected cases with divergent outcomes and favored expensive dead ends. That makes them useful stress tests. Their frequency in ordinary problems is unknown.')+
  p('In the exploratory pass, a free search solved all 90 labelings. The median visit counts were '+data.medians.slice(0,2).join(', ')+' and '+data.medians[2]+' for a viable cue, no cue and a dead end followed by free search, respectively. I chose the 128 and 32 call budgets after that pass and fixed them before evaluating the next twenty labelings per puzzle. The local lock has no external timestamp.')+
  p('The next question is behavioral. Does an agent try a supplied permutation, recognize a dead end and recover? A correct final answer cannot establish that sequence. The pilot protocol calls for isolated sessions, observed tool actions, explicit recording of missing traces and fresh underlying structures before drawing broader conclusions.'));
section('replay','07 · Reproduce','Run the experiment offline',
  C.pRaw('<a href="/reports/symmetry-trap-2026-12-20.zip">symmetry-trap-2026-12-20.zip</a> includes the nine puzzles, 27 task folders, the grader, both search programs, exact counts, raw traces and the recorded protocol.')+
  C.pRaw('Extract the ZIP and run '+C.m('python3.12 -B check.py')+' inside '+C.m('symmetry_trap')+'. It checks deliberately changed examples first, reproduces both result tables and exercises each solution and verifier script locally. Docker and Harbor execution remain untested for this release.')+
  C.pRaw('Read the <a href="https://github.com/carlostoledo1891/cert-machine/tree/main/corpus/symmetry-trap">source and protocol</a> or the <a href="https://github.com/carlostoledo1891/cert-machine/blob/main/tools/build-report-symmetry-trap.js">report builder</a>. The protocol retains its pre-run wording. The development puzzles and answers are now public.')+
  C.pRaw('The original <a href="/reports/close-the-table.html">Close the Table</a> experiment motivated the question. Its model runs remain separate.'));
const cssRaw=`
.trap-box{border-block:1px solid var(--ink-4);padding:1.3rem 0;margin-block:1.7rem;color:var(--ink-2)}
.trap-box label,.trap-head,.trap-row,.trap-duo{display:flex;justify-content:space-between;gap:.7rem;align-items:center}
.trap-head,.trap-box label{font-size:.9rem;flex-wrap:wrap}.trap-duo{margin:1.2rem 0;align-items:stretch}
.trap-duo>div{flex:1;min-width:0;font-size:clamp(11px,2.5vw,14px)}
.trap-duo h3{font-size:1.12em;color:var(--ink);margin:.5em 0}
.trap-pairs,.trap-row output,.trap-box label output{font:500 1em/1.9 ui-monospace,monospace;font-variant-numeric:tabular-nums}
.trap-pairs{font-size:clamp(9px,2.3vw,14px);color:var(--ink-3);white-space:nowrap}
.trap-pairs span{display:inline-block;color:var(--ink);min-width:8ch}
.trap-count{font-size:3.4em;line-height:1.15;margin-top:.25em;letter-spacing:-.05em;color:var(--ink)}
.trap-box p{font-size:.91rem;margin:.9em 0 0}.trap-box input{display:block;margin:1.5rem 0;width:100%;accent-color:var(--ink)}
.trap-row{margin:.5em 0;font-size:.94rem}.trap-row span{width:4.2rem}.trap-row output{width:6ch;text-align:right}.trap-row>div{flex:1;background:color-mix(in srgb,currentColor 14%,transparent)}.trap-row i{display:block;background:var(--ink);height:.6rem}
`;
const scriptRaw='<script id="mix-script">('+function(policies,total){
 const $=id=>document.getElementById(id);
 function draw(){
  const q=Number($('reliable').value);
  $('fraction').textContent=q+'%';
  const scores=policies.map(([label,b,a],i)=>{
   const v=(b*(100-q)+a*q)/total;
   $('bar'+i).style.width=v+'%';
   $('val'+i).textContent=v.toFixed(1)+'%';
   return v;
  });
  $('best').textContent=policies[scores.indexOf(Math.max(...scores))][0]+' leads for this mix.';
 }
 $('reliable').addEventListener('input',draw);draw();
}.toString()+')('+JSON.stringify(policies)+','+N+');</script>';
fs.writeFileSync(path.join(root,'reports/symmetry-trap.html'),T.render({title,desc:deck,og:{image:'/og-symmetry-trap.png',alt:require('./build-og-report.js').alt('symmetry-trap')},bodyRaw:out.join('\n'),cssRaw,scriptRaw,
path:'/reports/symmetry-trap.html',footRaw:'<p>Carlos Toledo · Computational pilot · 20 December 2026. Built and checked with OpenAI assistance.</p>'}));
