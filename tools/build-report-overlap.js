'use strict'
const path=require('node:path'),fs=require('node:fs'),A=require('node:assert/strict'),crypto=require('node:crypto')
const ROOT=path.resolve(__dirname,'..')
const project=r=>require(path.join(ROOT,r))
const C=project('design/components.js'),T=project('design/template.js'),CH=project('design/charts.js'),W=project('playground/warrant.js')
const D=require('./paper-numbers/overlap.js'), tests=require('../corpus/overlap/overlap-exhaustive.json')
const card=require('./build-og-report.js').CARDS.overlap,title=card.title
const rec='corpus/overlap/overlap-evidence.json',ex='corpus/overlap/overlap-exhaustive.json'
const num=(key,file=rec)=>W.val({rec:{path:file,ptr:'/'+key},standing:W.DECIDED,fmt:'int',why:'Count from the replayed study'})
const fmt=x=>x.toLocaleString('en-US')
const q=fmt(D.adaptive), f=fmt(D.fixed), b=fmt(D.first), t=fmt(D.triples)
const deck='There are over 18 quintillion ways to set 64 switches. Two rules disagree on exactly one. After '+b+' answers, a learner knows which three switches to test. Can you make the answers differ?'
const html=[C.header({eyebrow:'cert-machine · computational learning theory · 11 December 2026',title,deck}).replace('follow-ups','<span class="keep-word">follow-ups</span>')]
A.equal(D.demo.length,8)
for(let i=0;i<8;i++){
 const r=D.demo[i]
 A.deepEqual(r.off,D.twins.off.filter((x,j)=>i>>j&1))
 A.equal(r.left!==r.right,i===7)
 A.equal(r.left,+(r.off.length===1))
 A.equal(r.right,r.off.length%2)
}
const set=D.twins.off
const buttons=set.map((n,i)=>'<button type="button" data-toggle="'+i+'" aria-label="Switch '+n+'" aria-pressed="true"><span class="axis">'+n+'</span><span class="track"></span><span class="state">On</span></button>').join('')
const demo='<div id="demo"><div class="board">'+
 '<div><div class="eyebrow">Try a setting</div><div class="three" role="group" aria-label="Switches">'+buttons+'</div></div>'+
 '<div><div class="eyebrow">Answers</div><div id="answers"><div>Rule A <b id="a">0</b></div><div>Rule B <b id="b">0</b></div></div></div></div>'+
 '<div class="feedback"><p id="clue" aria-live="polite">Both rules say 0. Try switching one off.</p><button type="button" id="reset">Reset</button></div></div>'+
 '<noscript>Turn off all three switches to get 0 from A and 1 from B. Enable JavaScript to test the other settings.</noscript>'
html.push(C.figure({record:rec,hero:true,svgRaw:demo,stop:'the recorded answers disagree anywhere else in the eight settings',
 caption:'The other '+(D.n-3)+' switches stay on. Both rules return zero if any of those switches is off. That leaves just eight settings to try.'}))
html.push(C.section({id:'problem',lab:'Exact learning',title:'Where did those three switches come from?',bodyRaw:
 C.p('The learner starts with 64 switches and no clues about which ones matter. In the example above, it noticed that turning off any one of switches '+set[0]+', '+set[1]+' and '+set[2]+' changed the answer. No other single switch did. The missing test was to turn all three off together.')+
 C.p('If you already knew the two candidate rules, one test would settle it. The harder problem is to identify any rule in a whole family, using only yes-or-no answers.')+
 C.pRaw('<b>Here is the family.</b> Each rule has up to four hidden lists of switches. A list fires when every switch on it is on. The answer is 1 when an odd number of lists fire. Lists can overlap, and the learner must get every setting right.')}))
function chart(w,small){
 const data=[[small?'Fixed list':'All questions fixed in advance',D.fixed],['One round of follow-ups',D.adaptive],[small?'Adapt after each answer':'Adapt after every answer',D.adaptive]]
 const h=small?218:210, end=w-6
 const out=[CH.open({w,h,alt:data.map(([label,n])=>label+', '+fmt(n)+' questions').join('. ')})]
 data.forEach(([label,n],i)=>{
  const y=i*(small?73:70)+18
  out.push(CH.txt(5,y,label,'t-lab','start'),CH.txt(end,y,fmt(n),'t-lab','end'))
  out.push('<rect x="5" y="'+(y+12)+'" width="'+(end-5)+'" height="19" fill="var(--rule)"/>')
  out.push('<rect '+CH.hit('x="5" y="'+(y+12)+'" width="'+((end-5)*n/D.fixed)+'" height="19" fill="var(--ink)"',label,fmt(n)+' questions')+'/>')
 })
 return out.concat(CH.close).join('')
}
html.push(C.section({lab:'The result',id:'result',title:'One pause is enough',bodyRaw:
 C.pRaw('Choose all the questions up front and the worst case takes <b>'+f+' questions</b>. Read the answers once before choosing a final batch and the cost falls to <b>'+q+'</b>. Even a learner that rethinks its plan after every answer cannot guarantee fewer.')}))
html.push(C.figure({record:rec,stop:'the displayed totals differ from the two query formulas',
 svgRaw:'<div class="chart-wide">'+chart(900,false)+'</div><div class="chart-narrow">'+chart(334,true)+'</div>',
 caption:'Minimum worst-case number of yes-or-no questions. The two lower bars are equal. All three strategies must recover the rule exactly and use deterministic choices.'}))
html.push(C.scope('These counts measure how many settings the learner tests. All answers must be correct. The result applies to this four-list family and makes no claim about the speed of training a general AI model.'))
html.push(C.section({lab:'How it works',id:'how',title:'Which triples are worth testing?',bodyRaw:
 C.p('Start with every switch on. Test each switch alone by turning it off, then turn off every possible pair. Put the answers in a table. Where row 7 meets column 42, for example, write the answer when only those two switches are off.')+
 C.eq('1 + '+D.n+' + '+fmt(D.pairs)+' = '+b+' questions')+
 C.p('There are '+t+' ways to turn off three switches. Any one of those triples could be the only difference between two rules, just like the opening puzzle. A fixed list has to cover them all. After seeing the table, the learner can choose among three paths.')}))
html.push(C.picker({name:'follow',items:[
 {k:'Opening puzzle',t:'1 follow-up',title:'Three positions identify the lists',leadRaw:'The learner finds three switch positions that distinguish the four lists. Turn those three off together to finish decoding the rule. Page 3 of the preprint gives the calculation.',extra:1},
 {k:'Simple case',t:'0 follow-ups',title:'At most three lists',leadRaw:'The table already determines every list. The learner can stop. This includes the rule that always answers zero.',extra:0},
 {k:'Hardest case',t:D.second+' follow-ups',title:'The single-switch tests all say zero',leadRaw:'The all-on answer is also zero, but at least one pair gives a 1. Keep that pair off. Test it with each of the remaining switches, all in one batch.',extra:D.second}
 ].map(({extra,...it})=>({...it,boxes:[{lab:'Total questions',bodyRaw:fmt(D.first+extra)},{lab:'Synthetic cases in this study',bodyRaw:D.hist[D.first+extra]+' of '+D.networks}]}))}))
html.push(C.section({id:'proof',lab:'The lower bound',title:'Why can’t a smarter learner do better?',bodyRaw:
 C.p('Imagine a device that keeps saying zero. An exact learner has to try every pair. Otherwise four lists could hide a single yes at a pair it skipped.')+
 C.p('Take the last new pair the learner tests. Now imagine a second device that answers yes only at that pair. The two devices give identical answers until that question. The learner has already asked about all '+fmt(D.pairs)+' pairs on this run.')+
 C.p('There could be one more yes. It could be at the all-on setting, at any of the 64 single switches, or at any of the '+D.second+' triples containing that pair. Each possibility is a valid rule with at most four lists. It differs from the second device at exactly one setting.')+
 C.p('So every one of those settings must occur on this same run. Even a learner that asks some of the triples early still pays for each of them.')+
 C.eq(fmt(D.pairs)+' + 1 + '+D.n+' + '+D.second+' = '+q)+
 C.pRaw('<a href="https://doi.org/10.1137/0220019">Roth and Benedek</a> established the fixed-list count in 1991. Their argument on the all-zero device gives a lower bound of '+b+' here. Moving to the second device accounts for the extra '+D.second+'. The two-batch method reaches that bound.')+
 C.pRaw('For four lists, the fixed cost grows roughly with the <b>cube</b> of the number of switches. One pause brings it down to the <b>square</b>. The <a href="overlap.pdf#page=4">general bound in the paper</a> gives the growth rate for any fixed limit on the number of lists.')}))
html.push(C.section({lab:'The neuron connection',id:'networks',title:'Can the rule run on a network?',bodyRaw:
 C.p('I came to this question while studying networks made of window units. Each unit fires only inside a particular range. With AI assistance, I worked out the query strategy, wrote the proofs and tested the recovered rules on synthetic networks.')+
 C.p('For this experiment the device also has 32 hidden pairs. Each pair fires when both members are on. Count the pairs and lists that fire together. An odd total gives a 1. Each extra list now contains at least three switches. Turn on just two switches at a time and the extra lists stay silent. This reveals the wiring in '+fmt(D.pairs)+' questions.')+
 C.p('After removing the effect of the pairs, the earlier method applies. That gives an upper bound of '+fmt(D.combined)+' questions for the combined problem. Its exact minimum remains undetermined here.')}))
html.push(C.stats([{k:'Window networks',vRaw:num('networks'),n:'synthetic rules recovered'},{k:'Transitions checked',vRaw:num('transitions'),n:'input radius of 3/8'},{k:'Five-switch rules',vRaw:num('5/targets',ex),n:'every eligible rule recovered'}]))
html.push('<div class="col">'+W.legendHtml({compact:true})+'</div>')
html.push(C.section({id:'limit',lab:'Limits and evidence',title:'Eight lists can fool this learner',bodyRaw:
 C.p('With eight lists, a rule can answer yes only when the three switches in the puzzle are off and all others are on. The initial '+b+' answers would all be zero. The learner would stop and miss the exception.')+
 C.p('Lean and two external proof checkers verified the lower bound. The algorithm that attains it has a written proof. I tested every allowed rule on two through five switches. A separate program checked each compiled network against its complete target rule and verified its behavior under input noise.')+
 C.pRaw('<a href="overlap.pdf">Read the seven-page preprint</a> · <a href="overlap-replay.zip" download>Download the code and proofs</a> · <a href="overlap-evidence.json">Inspect the counts</a> · <a href="overlap-exhaustive.json">Check the small cases</a>')}))

const script='<script>('+function(rows){
 const buttons=[...document.querySelectorAll('[data-toggle]')]
 const id=k=>document.getElementById(k)
 let mask=0
 function update(v){
  mask=v
  buttons.forEach((button,i)=>{
   const off=!!(mask&(1<<i))
   button.setAttribute('aria-pressed',String(!off))
   button.querySelector('.state').textContent=off?'Off':'On'
  })
  const r=rows[mask]
  id('a').textContent=r.left;id('b').textContent=r.right
  id('clue').textContent=[
   'Both rules say 0. Try switching one off.',
   'Both say 1. Keep that switch off and try another.',
   'Both say 0 again. One switch is still on.',
   'Found it. Rule A says 0 and Rule B says 1.'
  ][r.off.length]
 }
 buttons.forEach((button,i)=>button.addEventListener('click',()=>update(mask^(1<<i))))
 id('reset').addEventListener('click',()=>update(0))
}.toString()+')('+JSON.stringify(D.demo)+')</script>'
const css=[
'.keep-word{white-space:nowrap}.chart-narrow{display:none}@media(max-width:680px){.chart-wide{display:none}.chart-narrow{display:block}}',
'#demo{max-width:810px;margin:auto;padding:clamp(0px,1vw,14px) 0}.board{display:grid;grid-template-columns:1.3fr 1fr;gap:36px;padding:10px 0 26px}.board .eyebrow{margin:0 0 20px}',
'.three,#answers{display:grid;align-items:center;text-align:center;gap:clamp(6px,1.4vw,18px);grid-template-columns:repeat(3,minmax(0,1fr))}',
'#demo button{font:inherit;cursor:pointer;border:1px solid var(--rule-strong);color:var(--ink);background:var(--paper);border-radius:var(--radius-m)}',
'#demo button:hover{border-color:var(--ink)}#demo button:focus-visible{outline:2px solid var(--ink);outline-offset:4px}',
'#demo .three button{display:grid;justify-items:center;gap:10px;padding:16px 0;font-variant-numeric:tabular-nums}.axis{font-size:1.35rem;line-height:1.1}.state,#answers{font:normal .82rem var(--f-mono);color:var(--ink-3)}',
'.track{display:block;border:1px solid var(--ink);width:42px;height:24px;border-radius:var(--radius-pill);padding:3px;box-sizing:border-box}.track:before{content:"";display:block;width:16px;height:16px;border-radius:50%;background:var(--ink)}[aria-pressed="true"] .track{background:var(--ink)}[aria-pressed="true"] .track:before{background:var(--paper);transform:translateX(18px)}',
'#answers{grid-template-columns:repeat(2,minmax(0,1fr));padding-top:14px}#answers b{display:block;font:530 clamp(44px,5vw,65px)/1.2 var(--f-display);color:var(--ink);margin-top:6px}',
'.feedback{border-top:1px solid var(--rule);padding:16px 0 0;display:flex;justify-content:space-between;align-items:center;gap:12px}#clue{margin:0;color:var(--ink-2);font-size:1rem;line-height:1.5}#demo #reset{font:normal .79rem var(--f-mono);min-height:42px;padding:8px 14px;border-radius:var(--radius-pill)}',
'@media(max-width:680px){.board{display:block;padding-bottom:14px}.board .eyebrow{margin-bottom:12px}.board>div+div .eyebrow{display:none}#answers>div{display:flex;justify-content:center;align-items:center;gap:9px}#answers b{margin:0;font-size:2.15rem}#demo .three button{gap:8px;padding:11px 0}#clue{font-size:.88rem}.feedback{min-height:78px;align-items:flex-start}}'
].join('\n')
const receipt=require('../design/assets/og-overlap.json')
A.equal(receipt.title,title); A.equal(receipt.description,card.deck)
A.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,'design/assets/og-overlap.png'))).digest('hex'),receipt.sha256)
const desc='Learning a hidden rule on 64 switches takes '+f+' questions in the worst case if you plan them all in advance. With one round of follow-ups, the optimum is '+q+'.'
let page=T.render({title:title+' · cert-machine',desc,bodyRaw:html.join('\n')+CH.script(),scriptRaw:script,cssRaw:css,path:card.path,
 og:{image:'/og-overlap.png',alt:title+' — '+card.deck},
 footRaw:C.p('Research preprint. This work has not been peer reviewed. No claim of priority is made.')})
fs.writeFileSync(path.join(ROOT,'reports','overlap.html'),page)
console.log('Rendered',title,page.length)
