'use strict'
const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const C = require('../design/components.js')
const T = require('../design/template.js')
const D = require('./paper-numbers/a39.js')
const {words,positions,columns,edges,pairs,disjoint,groups,sum} = D
const fmt = n=>n.toLocaleString('en-US')
const pad = n=>String(n).padStart(2,'0')
const title = 'A(39,12,7) = 21'
const desc = 'Choose seven of 39 positions in each row. Any two rows may share at most one mark. Here are 21 rows that work, and a Lean proof that no arrangement of 22 can work.'
const link = (url,text)=>'<a href="'+C.escAttr(url)+'">'+C.esc(text)+'</a>'
const proof = D.file + D.dir
const archive = 'a39-replay.zip'
const download = '<a class="a39-download" href="'+archive+'" download>Replay ZIP ↓ <span>'+ (D.bytes/1048576).toFixed(1)+' MiB</span></a>'
const record = 'corpus/a39/'+D.witness
const compareLinks = disjoint.map(({i,j})=>'<button class="a39-jump" type="button" data-pair="'+i+','+j+'">'+i+' and '+j+'</button>')
const html = [C.header({eyebrow:'Carlos Toledo · Coding theory · 15 December 2026',title,deck:desc}),
  '<div class="a39-actions">'+download+link(D.source,'Full Lean source')+link(proof+'PROOF.md','Written proof')+link('#verification','Verification results')+'</div>']
const section = (id,lab,title,...body)=>html.push(C.section({id,lab,title,bodyRaw:body.join('\n')}))
const p=C.pRaw
const code = s=>'<pre class="a39-code"><code>'+C.esc(s)+'</code></pre>'

// The complete code, with the same bit order as Witness.lean. Labels start at one.
const initial = pairs.find(({i,j})=>i===1 && j===10)
const selected = [initial.i,initial.j]
const options = v=>words.map((_,k)=>'<option value="'+(k+1)+'"'+(v===k+1?' selected':'')+'>'+pad(k+1)+'</option>').join('')
const comparison = selected.map((v,k)=>'<label>Row <select data-choose="'+k+'" aria-label="'+(k?'Second':'First')+' row">'+options(v)+'</select></label>').join('<span>and</span>')
const grid = words.map((word,i)=>{
  const on=selected.includes(i+1)
  return '<button type="button" class="a39-word" data-row="'+(i+1)+'" aria-pressed="'+on+'" aria-label="Row '+(i+1)+', marked positions '+word.join(', ')+'">'+
    '<span>'+pad(i+1)+'</span><span class="a39-track" aria-hidden="true">'+positions.map(j=>'<i class="'+(word.includes(j)?'bit':'zero')+(j===initial.common[0]?' shared':'')+'"></i>').join('')+'</span></button>'
}).join('')
const axis = positions.map(j=>'<span>'+([1,10,20,30,39].includes(j)?j:'')+'</span>').join('')
const strip = positions.map(j=>'<i'+(words[0].includes(j)!==words[9].includes(j)?' class="diff"':'')+'></i>').join('')
const tools = '<div class="a39-compare"><div class="a39-kicker">Compare two rows</div><div class="a39-pick">'+comparison+'</div>'+
  '<div class="a39-output" aria-live="polite" aria-atomic="true"><div class="a39-total"><strong data-distance>12</strong> <span>different bits</span></div>'+
  '<div class="a39-strip" aria-hidden="true">'+strip+'</div><div data-shared>Both mark position '+initial.common[0]+'.</div></div>'+
  '<div class="a39-examples"><button data-example="far" type="button">Show a disjoint pair</button><button type="button" data-example="next">Next pair →</button></div>'+
  '<div class="a39-recap"><div class="a39-kicker">All '+pairs.length+' pairs</div><div><span>Distance 12</span><b>'+(pairs.length-disjoint.length)+'</b></div><div><span>Distance 14</span><b>'+disjoint.length+'</b></div></div></div>'
const matrix = '<div class="a39-grid"><div class="a39-kicker">21 codewords · 39 positions</div><div aria-hidden="true" class="a39-axis">'+axis+'</div>'+
  '<div class="a39-rows" role="group" aria-label="Codewords. Choose two rows to compare them.">'+grid+'</div></div>'
html.push(C.figure({hero:true,record,stop:'a row has a weight other than seven or a pair agrees on two marked positions',
  svgRaw:'<div class="a39-board">'+matrix+tools+'</div>',
  caption:'Each large dot is a 1. Small dots are zeros. Select any two rows to compare them. A ring marks a shared 1. The strip shows the positions where the rows differ.'}))

section('distance','01 · The construction','Six differences on each side',
  p('Read each row as a 39-bit word. Its <b>weight</b> is the number of ones. The <b>Hamming distance</b> between two rows counts positions where one has a 1 and the other has a 0.'),
  p('If two rows share one mark, each has six marks the other lacks. That gives 6 + 6 = 12 differences. If they share none, all fourteen marks contribute. A second shared mark would bring the distance down to ten.'),
  p('Among the '+pairs.length+' pairs above, only three are disjoint. Try rows '+compareLinks[0]+', '+compareLinks[1]+', or '+compareLinks[2]+'.'),
  p('In coding theory, <b>A(39,12,7)</b> asks for the largest number of 39-bit words with minimum distance at least 12 and weight exactly 7. That separation lets a receiver correct any five flipped bits. The received word is at most five changes from the original and at least seven from any other codeword.'),
  p(link(D.file+D.witness,'See the 21 words in Lean')+' · '+link(D.file+'review/lean/a39/A39/Base.lean','Read the definitions of weight, distance and optimality')))

// Each vertex is a column. Edge labels name the unique row common to its endpoints.
const points={36:[172,29],37:[30,260],38:[314,260],39:[172,174]}
const k4 = '<svg viewBox="0 0 344 296" role="img" aria-label="Positions 36 to 39. '+edges.map(e=>e.i+' and '+e.j+' share row '+e.row).join('. ')+'.">'+
  edges.map(({i,j})=>'<line class="a39-edge" x1="'+points[i][0]+'" y1="'+points[i][1]+'" x2="'+points[j][0]+'" y2="'+points[j][1]+'"/>').join('')+
  edges.map(({i,j,row})=>{
    const [x,y]=points[i].map((v,k)=>(v+points[j][k])/2)
    return '<g transform="translate('+x+' '+y+')"><rect x="-17" y="-13" width="34" height="26" rx="3" class="a39-tag"/><text class="a39-edgeid" y="5">'+row+'</text></g>'
  }).join('')+
  Object.entries(points).map(([j,[x,y]])=>'<g transform="translate('+x+' '+y+')"><circle r="23" class="a39-node"/><text class="a39-nodeid" y="6">'+j+'</text></g>').join('')+'</svg>'
const triples=columns.slice(30).map((c,i)=>'<div><b>'+(i+31)+'</b><span>'+c.map(pad).join(' · ')+'</span></div>').join('')
const figure=C.figure({record,stop:'the last nine columns have different sizes or the last four fail to meet pairwise',
  svgRaw:'<div class="a39-last"><div class="a39-trip"><div class="a39-kicker"><span>Position</span><span>Rows with a 1</span></div>'+triples+'</div><div class="a39-network">'+k4+'</div></div>',
  caption:'The nine positions used just three times. In the graph, the four circles are positions and each line names their shared row. For instance, choosing both 36 and 37 would share two marks with row 16.'})
section('one-more','02 · Try a 22nd row','Why this code has no room left',
  p('Imagine adding seven marks below the grid. Each mark meets at least three existing rows. Those seven groups of rows must be disjoint, or the new word would share two marks with an old one.'),
  p('That uses up at least 7 × 3 = 21 rows. With only 21 available, every mark must meet exactly three. The first 30 positions each meet four, so only the last nine are available.'),
  figure,
  p('Of the last four positions, any two share a row. We can therefore take at most one of them, plus the five positions from 31 to 35. That gives <b>at most six marks</b>. We need seven.'),
  p('This short argument depends on the specific rows above. Could a completely different choice of rows make space for 22?'),
  p('On 15 December 2026, '+link('https://aeb.win.tue.nl/codes/Andw.html#d12','A. E. Brouwer’s table of constant-weight codes')+' listed <b>21–22</b> for A(39,12,7). A '+link('https://aeb.win.tue.nl/codes/cwc/d12/a39.12.7.21','construction with 21 words')+' was already known. The proof below closes the gap by ruling out 22.'))

section('upper','03 · The upper bound','Start over with any 22 words',
  p('For each of the 39 positions, group the words that put a 1 there. Call each group a block. Every word belongs to seven blocks. A pair of words belongs together to at most one.'),
  p('There would be 22 × 7 = 154 memberships and 231 distinct pairs of words. A block of four contains six pairs. A block of five contains ten. Counting the memberships and the pairs forces one of two structures.'),
  p('In 1991, Stanton, Stone and Ruet d’Auteuil identified the two possible patterns of block sizes in '+link('https://combinatorialpress.com/article/jcmcc/Volume%2010/vol-10-paper%207.pdf#page=7','Packings in Septuples, p. 103')+'. Lean derives the two cases from the code conditions and rules out both. Solid dots mark words in each array. Hollow dots are the remaining words.'),
  '<div class="a39-cases">'+[
    [3,5,7,'A 3 × 5 array','Three blocks of five and five blocks of three form the rows and columns. The remaining 31 blocks have four words each. Lean checks all possible ways they can meet the array, reducing them to 141 configurations. None can accommodate the seven outside words.'],
    [2,3,16,'A 2 × 3 array','Two disjoint triples form the rows. Three pairs that never share a mark form the columns. The remaining 37 blocks of four must cover each pair outside the rows and columns exactly once. This case leads to the larger search below.']
  ].map(([r,c,n,h,text])=>{
    assert.equal(r*c+n,22)
    const dots=Array.from({length:r*c},(_,i)=>'<circle class="a39-node" cx="'+(80+(i%c-(c-1)/2)*28)+'" cy="'+(54+(Math.floor(i/c)-(r-1)/2)*28)+'" r="6.5"/>').join('')
    const line=(x1,y1,x2,y2)=>'<path class="a39-edge" d="M'+x1+' '+y1+' L'+x2+' '+y2+'"/>'
    const lines=Array.from({length:r},(_,j)=>line(80-(c-1)*14,54+(2*j-r+1)*14,80+(c-1)*14,54+(2*j-r+1)*14)).join('')+
      Array.from({length:c},(_,i)=>line(80+(2*i-c+1)*14,54-(r-1)*14,80+(2*i-c+1)*14,54+(r-1)*14)).join('')
    const outside=Array.from({length:n},(_,i)=>'<circle class="a39-out" cx="'+(189+(i%4)*24)+'" cy="'+(54+(Math.floor(i/4)-(Math.ceil(n/4)-1)/2)*24)+'" r="5.3"/>').join('')
    return '<div><svg viewBox="0 0 288 108" role="img" aria-label="'+h+' and '+n+' outside words">'+lines+dots+outside+'</svg><h3>'+h+'</h3>'+p(text)+'</div>'
  }).join('')+'</div>',
  p('For the 3 × 5 case, the table above Lemma 16 in the 1991 paper gives frequency four for the 31 remaining positions. The lemma itself prints two. The count confirms the table. The rows and columns use 3 × 5 + 5 × 3 = 30 memberships, leaving 124 ÷ 31 = 4 per position.'),
  p(link(D.file+'review/lean/a39/A39.lean','Reduction to two arrays')+' · '+link(D.file+'unconditional/Grid.lean','The 3 × 5 proof')+' · '+link(D.file+'unconditional/Extract.lean','The 2 × 3 reduction')))

// Fixed layouts for the actual six-edge lists, indexed in FastShelf.lean.
// A separate component has no shared endpoint with any other component.
const layouts=[
  [[20,7],[6,23],[34,23],[51,16],[68,16],[84,16],[101,16],[117,16],[134,16],[150,16],[167,16]],
  [[5,16],[20,16],[35,16],[50,16],[65,16],[80,16],[95,16],[110,16],[125,16],[140,16],[155,16],[170,16]],
  [[20,7],[69,7],[6,23],[34,23],[55,23],[83,23],[104,16],[125,16],[146,16],[167,16]],
  [[23,8],[41,24],[5,24],[59,8],[77,16],[95,16],[113,16],[131,16],[149,16],[167,16]],
  [[23,8],[41,24],[101,7],[5,24],[59,8],[85,23],[117,23],[142,16],[164,16]],
  [[23,7],[86,7],[149,7],[7,23],[39,23],[70,23],[102,23],[133,23],[165,23]],
  [[22,16],[7,6],[7,26],[40,16],[62,16],[82,16],[105,16],[125,16],[148,16],[168,16]]
]
const shapes=['One connected pair of bonds and four singles','Six separate bonds','Two connected pairs and two singles','A chain of three and three singles','A chain of three, a connected pair and a single','Three connected pairs','A three-arm star and three singles']
const charts = groups.map(({bonds,graphs,nodes,inputs},k)=>{
  const pts=layouts[k]
  assert.deepEqual([...new Set(bonds.flat())].sort((a,b)=>a-b),pts.map((_,i)=>i))
  const graph='<svg viewBox="0 0 176 32" role="img" aria-label="'+shapes[k]+'">'+
    bonds.map(([i,j])=>'<line class="a39-bond" x1="'+pts[i][0]+'" y1="'+pts[i][1]+'" x2="'+pts[j][0]+'" y2="'+pts[j][1]+'"/>').join('')+
    pts.map(([x,y])=>'<circle class="a39-node" cx="'+x+'" cy="'+y+'" r="3.7"/>').join('')+'</svg>'
  return '<div class="a39-chart-row"><div class="a39-shape">'+graph+'</div>'+
    [['inputs',inputs],['graphs',graphs],['nodes',nodes]].map(([metric,v])=>'<div data-series="'+metric+'"'+(metric!=='graphs'?' hidden':'')+'>'+
      '<svg class="a39-rail" width="100%" height="11" aria-hidden="true"><rect width="'+(100*v/Math.max(...groups.map(g=>g[metric])))+'%" height="11"/></svg><b>'+fmt(v)+'</b></div>').join('')+'</div>'
}).join('')
const switcher = [['inputs','Inputs'],['graphs','Representatives'],['nodes','Search nodes']].map(([k,t])=>
  '<button type="button" data-metric="'+k+'" data-total="'+fmt(sum(k))+'" aria-pressed="'+(k==='graphs')+'">'+t+'</button>').join('')
const chart = C.figure({record:'corpus/a39/SHA256SUMS',stop:'the certificate trees and their lists of representative graphs disagree',
  svgRaw:'<div class="a39-chart"><div class="a39-chart-top"><div role="group" aria-label="Count by bond pattern">'+switcher+'</div><span aria-live="polite" data-summary>'+fmt(sum('graphs'))+' total</span></div>'+charts+'</div>',
  caption:'Each line on the left is a bond. Dots are outside words that occur in at least one bond. Switch between the original inputs, the graphs checked after relabeling and the number of nodes in their search trees. Each scale starts at zero and ends at its largest count.'})
section('search','04 · The finite search','Seven ways the six bonds can meet',
  p('Focus on the six words in the smaller array. Six pairs lie in different rows and different columns. Each pair must occur in a block with two of the 16 outside words. Call those two outside words a <b>bond</b>.'),
  p('The proof lists the possible bonds together with the seven blocks made entirely of outside words. That gives <b>'+fmt(sum('inputs'))+' inputs</b>. Changing the names of the outside words lets the proof cover many inputs at once. Lean checks the supplied relabelings and reduces the search to <b>'+fmt(sum('graphs'))+' representative graphs</b>.'),
  chart,
  p('The last pattern has three bonds meeting at one word. It accounts for just '+fmt(groups[6].graphs)+' representatives but '+fmt(groups[6].nodes)+' of the '+fmt(sum('nodes'))+' search nodes. Counting representatives alone hides how much the work varies.'),
  p('For each input, 72 pairs of outside words still need a block. At each of the six array words, four triples of outside words must cover twelve of those pairs. The six choices must cover all 72 pairs exactly once.'),
  p('For one array word, there are 15,400 ways to divide its twelve remaining neighbors into four triples. A bit records whether a partition uses a given pair. At each step the search picks an uncovered pair. Lean checks that every available partition containing that pair has a branch in the search. Every branch eventually reaches a pair with no choice left. This rules out the second array and completes the upper bound.'),
  p(link(proof+'Represent.lean','From a hypothetical code to the matrix')+' · '+link(proof+'Packed.lean','Why the search is exhaustive')))

section('verification','05 · Verification','What Lean checked',
  p('The theorem states both that 21 words are attainable and that every code satisfying the conditions has at most 21 words. It takes no hypotheses. The final lines connect the checked cases to the original definition.'),
  code(D.theorem),
  p('Lean 4.35.0 reported exactly three standard axioms. The proof uses kernel reduction for the finite checks. It requires no compiler evaluation axiom.'),
  code(D.axioms),
  p('The exported proof contains '+fmt(D.batches)+' grouped search certificates and all 48 input groups. Its axiom inventory agrees with Lean’s report. Lean checked the full theorem. The export audit lists its dependencies without running a second proof checker.'),
  p('Two deliberate errors test the checker. Removing one branch from a 144-way choice makes the search certificate fail. Mapping every point to the same position makes the relabeling fail. Lean proves both rejections.'),
  '<div class="a39-evidence">'+[
    [proof+'Optimum.lean','Final theorem'],['a39-axioms.txt','Axiom report'],['a39-export.txt','Export inventory'],['a39-export.sha256','Export SHA-256'],[proof+'Controls.lean','Negative tests'],['a39-controls.txt','Test results']
  ].map(([url,label])=>link(url,label)).join('')+'</div>')
section('replay','06 · Reproduce the result','Replay the full proof',
  p('The ZIP includes all 170 Lean files, the two tests, the written proof and a manifest pinning the dependency versions. Use elan, Git, Bash and shasum. Lake downloads the dependencies and the mathlib cache. Allow several gigabytes for the build.'),
  '<div class="a39-actions">'+download+link(archive+'.sha256','ZIP checksum')+link(D.source,'All sources on GitHub')+link(proof+'PROOF.md','Mathematical proof')+'</div>',
  code('curl -fLO https://carlostoledo.co/reports/a39-replay.zip\ncurl -fLO https://carlostoledo.co/reports/a39-replay.zip.sha256\nshasum -a 256 -c a39-replay.zip.sha256\nunzip a39-replay.zip\ncd A39-Lean-21\nshasum -a 256 -c SHA256SUMS\n(cd review/lean/a39 && lake exe cache get)\nbash unconditional/compressed/replay.sh'),
  p('The script builds in a fresh directory and checks the final axiom list against the saved result. See the '+link(proof+'README.md','replay guide')+' for parallel builds and the optional export audit.'),
  '<div class="a39-digest"><b>ZIP SHA-256</b> <code>'+D.digest+'</code></div>'+
  '<div class="a39-digest"><b>Source revision</b> '+link(D.source,D.revision)+'</div>')
const page=T.render({
  title:title+' · cert-machine',desc,path:'/reports/a39.html',bodyRaw:html.join('\n'),
  cssRaw:fs.readFileSync(path.join(__dirname,'a39.css'),'utf8'),
  scriptRaw:'<script>('+require('./a39-interactive.js').toString()+')('+JSON.stringify(words)+')</script>',
  og:{image:'/og-a39.png',alt:require('./build-og-report.js').alt('a39')},
  footRaw:'<p>'+link('/reports/#theorems','More theorems and exact values')+'</p>'
})
fs.writeFileSync(path.join(__dirname,'../reports/a39.html'),page)
console.log(title+' · '+pairs.length+' pairs · '+fmt(sum('nodes'))+' checked search nodes')
