'use strict'
const path=require('node:path'),fs=require('node:fs'),A=require('node:assert/strict')
const ROOT=path.resolve(__dirname,'..')
const C=require(path.join(ROOT,'design/components.js')),T=require(path.join(ROOT,'design/template.js'))
const D=require('./paper-numbers/square.js'),release=require('../corpus/r310-square/release.json')
const rec='corpus/r310-square/square-evidence.json'
const fmt=n=>n.toLocaleString('en-US')
A.deepEqual(D.strict.extra,[[7,28]])
A.equal(D.choicesOfBase,575757)
A.equal(D.strict.edges,167)
const title='The square survives a missing vertex'
const desc='Any graph that would prove R(3,10) = 41 must avoid a particular pattern of 132 edges. At 39, that pattern leaves just three ways to connect the last five vertices. Each contains a square.'
const html=[C.header({eyebrow:'cert-machine · Ramsey theory · 12 December 2026',title,deck:desc})]
const coords=[[50,30],[250,30],[250,230],[50,230],[150,130]]
const cases=[
 ['Square and a separate point','The fifth vertex has no link to the four corners. It can still have neighbours among the other 34 vertices.'],
 ['Square with a leaf','The fifth vertex attaches to one corner. The square is still the only cycle among these five.'],
 ['Two opposite corners','Joining adjacent corners would close a triangle. Opposite corners work. The result is the complete bipartite graph K₂,₃, with three different squares.']
]
const pair=([a,b])=>[a,b].sort().join('-')
const frames=D.examples.map((g,i)=>{
 const order=[[1,2,4,3,0],[1,2,4,3,0],[0,3,1,4,2]][i]
 const edges=g.outside.map(e=>e.map(k=>order.indexOf(k)))
 A.deepEqual(edges.map(pair).sort(),[[0,1],[1,2],[2,3],[3,0],[4,0],[4,2]].slice(0,4+i).map(pair).sort())
 const art=edges.map(([a,b])=>'<line class="'+([a,b].includes(4)?'added':'ring')+'" x1="'+coords[a][0]+'" y1="'+coords[a][1]+'" x2="'+coords[b][0]+'" y2="'+coords[b][1]+'"/>').join('')+
   coords.map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(j===4?10:8)+'" class="'+(j===4?'fifth':'corner')+'"/>').join('')
 return '<div class="sq-frame" id="example-'+i+'"'+(i?' hidden':'')+'><svg viewBox="0 0 300 260" role="img" aria-label="'+C.escAttr(cases[i][0])+'">'+art+'</svg><div class="sq-copy"><h3>'+cases[i][0]+'</h3>'+C.p(cases[i][1])+'<div class="sq-count">Example '+(i+1)+' / 3 &nbsp; · &nbsp; 39 vertices &nbsp; · &nbsp; '+g.edges+' edges</div></div></div>'
})
const buttons=cases.map((_,i)=>'<button type="button" data-case="'+i+'" aria-pressed="'+(i===0)+'" aria-controls="example-'+i+'">'+i+(i===1?' link':' links')+'</button>').join('')
html.push(C.figure({hero:true,record:rec,stop:'an edge in a drawing disagrees with the corresponding example graph',
 svgRaw:'<div class="sq-figure"><div class="sq-controls"><span>Links from the fifth vertex to the square</span><div role="group" aria-label="Links to the square">'+buttons+'</div></div><div aria-live="polite" aria-atomic="true">'+frames.join('')+'</div></div>',
 caption:'Only the five vertices outside the pattern are shown. The hollow point marks the fifth vertex. Each setting shows a different verified graph on 39 vertices.'}))
const sec=(lab,title,...paras)=>html.push(C.section({lab,title,bodyRaw:paras.map(p=>C.pRaw(p)).join('\n')}))
sec('01 · The question','What would settle R(3,10)?',
 'Draw 40 dots. Connect some pairs. Can you avoid both a triangle and a group of ten dots with no connections among them? A single successful drawing would settle the question at 41. A proof that every drawing fails would settle it at 40. Those are the two <a href="https://www.combinatorics.org/ojs/index.php/eljc/article/view/v32i4p30">remaining possibilities</a>.',
 'This result rules out one family of drawings. Any successful attempt at 40 must avoid a particular pattern, even if it hides among extra connections.')
sec('02 · The pattern','Remove one dot and keep 132 edges',
 'Put 35 dots around a circle, numbered 0 to 34. Connect two dots whenever the shorter trip around the circle takes 1, 7, 11 or 16 steps. The <a href="/r310/#box-1">original theorem in Box 1</a> starts with this entire graph.',
 'Erase dot 0 and its eight connections. The remaining 34 dots carry <b>'+D.baseEdges+' specified edges</b>. If all those edges occur somewhere in a graph that avoids both forbidden configurations, the graph has <b>at most 39 vertices</b>. Extra edges between those 34 dots are allowed.',
 'At 39, choose any copy of the pattern. Four of the five dots left over must form a square. The fifth can touch no corner, one corner or two opposite corners. The drawings above exhaust the possibilities up to relabelling.')
sec('03 · A test of the stronger claim','One extra edge makes a real difference',
 'Take the third example and connect dots 7 and 28 inside the pattern. The resulting graph has '+D.strict.edges+' edges. It still avoids triangles and independent sets of ten.',
 'Could the same graph contain an exact copy of the pattern somewhere else? We checked all <b>'+fmt(D.choicesOfBase)+' choices</b> of 34 vertices. None has both the right edge count and the right degrees. The new theorem applies to a graph the exact-copy version misses.')
sec('04 · The proof','Why a sixth vertex cannot fit',
 'The first two computer checks show that any four vertices outside the pattern have at least two edges. Now imagine six outside vertices. Three must be pairwise unconnected. Each of the other three must touch at least two of that first triple.',
 'Any two in the second triple therefore have a common neighbour. Connecting them would create a triangle. The same argument works in reverse. Between the two triples, each vertex can miss at most one connection. That leaves four cases, and the next four checks eliminate them all.',
 'With just five outside vertices, the only ways to avoid a square that survive the first two checks are a path and a pentagon. The last two checks eliminate those. The three remaining shapes all occur.')
const B=require('../corpus/r310-square/square-search.json')
A.equal(B.full+B.inputs.initial.counts[0]+B.inputs.additional.counts[0],B.exact)
A.equal(B.exact+B.additionalByExtraEdges,B.relaxed)
A.equal(B.relaxed+B.avoiding,B.baseCount)
const percent=n=>(100*n/B.baseCount).toFixed(2)+'%'
const bars=[['The original 35 vertices',B.full],['Exact copy on 34 vertices',B.exact],['All 132 edges, with extras allowed',B.relaxed]]
const compare=bars.map(([name,n])=>'<div class="sq-bar"><div><span>'+name+'</span><b>'+fmt(n)+' · '+percent(n)+'</b></div><div class="sq-rail" aria-hidden="true"><div style="width:'+percent(n)+'"></div></div></div>').join('')
html.push(C.section({id:'search',lab:'05 · Search experiment · 12 December',title:'How many dead ends does this explain?',bodyRaw:
 C.p('We went back to '+fmt(B.baseCount)+' graphs on 39 vertices from an earlier search. We already knew none would extend to 40. How many failures could we explain with one pattern?')+
 compare+C.p('The rows are cumulative. Allowing extra edges alone brings in '+fmt(B.additionalByExtraEdges)+' more graphs. Two searches agreed on every graph. One looked for squares first. The other used only vertex degrees and graph isomorphism.')+
 C.pRaw('<b>What the percentages mean.</b> These graphs came from edits around a family of 790 near misses. They are related. The percentages describe this collection only. They tell us neither how common the pattern is among all possible graphs nor how close we are to solving R(3,10).')+
 C.p('The pattern also appears in all three of our best 40-vertex attempts with maximum degree nine. Each attempt still has 21 groups of ten unconnected vertices. To repair any of them, we must break at least one of the 132 required edges in every copy. Adding connections alone cannot work.')+
 C.pRaw('<b>Does the pattern come back?</b> We took the '+fmt(B.avoiding)+' saved graphs without it and added one vertex, keeping the graph triangle-free and every degree at most nine. The best attempts left 25 independent groups of ten. All brought the pattern back.')+
 C.p('When we also required the final graph to avoid the pattern, the best count was 42. We checked every placement below 42 and found a copy in each of the 107 distinct graphs. This gap applies only to adding one vertex to these saved graphs.')+
 C.pRaw('<a href="square-search.json">Read the counts</a> &nbsp;·&nbsp; <a href="'+release.search.url+'" download>Graphs and search code ('+Math.round(release.search.bytes/1e6)+' MB)</a> &nbsp;·&nbsp; <a href="square-search.zip.sha256">SHA-256</a>')}))
const mb=Math.round(release.proof.bytes/1e6)
sec('06 · Evidence','Check the argument',
 'The paper gives the reduction and the full construction of the 167-edge example. The eight Boolean formulas contain '+fmt(D.clauses)+' clauses in total. A separate program reconstructed their clauses, and two proof checkers, lrat-check and cake_lpr, verified every refutation.',
 'The earlier theorem in Box 1 has a Lean proof. This follow-up uses a mathematical reduction and SAT certificates. The translation from graphs to formulas is open to review.',
 '<a href="square.pdf">Read the four-page paper</a> &nbsp;·&nbsp; <a href="square-evidence.json">Inspect the graph data</a>',
 '<a download href="'+release.proof.url+'">Download the verification package ('+mb+' MB)</a> &nbsp;·&nbsp; <a href="square-proof.zip.sha256">SHA-256</a>',
 '<a href="/r310/#c35-deletion">Return to the R(3,10) project</a>')
const css=[
 '.sq-bar{margin:22px 0 26px}.sq-bar>div:first-child{display:flex;justify-content:space-between;flex-wrap:wrap;line-height:1.5;align-items:baseline;gap:2px 16px}.sq-bar b{font:14px/1.7 var(--f-mono);color:var(--ink);white-space:nowrap}.sq-rail{height:7px;background:var(--rule);margin-top:9px}.sq-rail div{height:100%;background:var(--ink)}',
 '.sq-figure{padding:clamp(0px,1.5vw,20px);color:var(--ink)}.sq-controls,.sq-frame{display:flex;align-items:center;gap:24px;justify-content:space-between}',
 '.sq-controls{border-bottom:1px solid var(--rule);padding:0 0 18px;flex-wrap:wrap;font-size:1rem}.sq-controls div{display:flex;gap:6px}.sq-controls button{background:var(--paper);border:1px solid var(--rule-strong);border-radius:5px;color:var(--ink);font:inherit;font-size:.9rem;cursor:pointer;padding:11px 15px;white-space:nowrap;min-height:44px}',
 '.sq-controls button[aria-pressed=true]{background:var(--ink);color:var(--paper)}.sq-controls button:focus-visible{outline:2px solid var(--ink);outline-offset:2px}.sq-controls button:hover{border-color:var(--ink)}',
 '.sq-frame[hidden]{display:none}.sq-frame{justify-content:space-around;min-height:308px;padding:16px 0 0}.sq-frame svg{width:40%;max-width:322px;height:auto;flex:none}.sq-frame .ring{stroke:var(--ink);stroke-width:3.5}.sq-frame .added{stroke:var(--ink-2);stroke-width:2.5;stroke-dasharray:6 5}.sq-frame .corner{fill:var(--ink)}.sq-frame .fifth{fill:var(--paper);stroke:var(--ink);stroke-width:3}',
 '.sq-copy{max-width:380px;flex:1}.sq-copy h3{font-family:var(--f-display);font-size:clamp(21px,2.3vw,29px);font-weight:530;line-height:1.18;letter-spacing:-.02em;margin:0}.sq-copy p{font-size:1.05rem;line-height:1.5;margin:12px 0 22px}.sq-count{color:var(--ink-3);font:12px/1.5 var(--f-mono)}',
 '@media(max-width:680px){.sq-controls{gap:12px}.sq-frame{flex-direction:column;gap:16px}.sq-frame svg{width:85%;max-width:234px}.sq-controls button{padding:8px;font-size:.83rem;flex:1}.sq-controls div{width:100%}.sq-copy{min-height:200px}.sq-figure{padding:0}.sq-copy p{font-size:1rem;margin:10px 0 12px}}',
 '@media print{.sq-frame[hidden]{display:flex}.sq-controls{display:none}.sq-frame{break-inside:avoid}}'
].join('\n')
const script='<script>(function(){const buttons=[...document.querySelectorAll("[data-case]")];for(const b of buttons)b.addEventListener("click",()=>{for(const item of buttons){const hit=item===b;item.setAttribute("aria-pressed",String(hit));document.getElementById(item.getAttribute("aria-controls")).hidden=!hit}})})()</script>'
const page=T.render({title:title+' · cert-machine',desc,bodyRaw:html.join('\n'),cssRaw:css,scriptRaw:script,path:'/reports/square.html',og:{image:'/og-square.png',alt:title+' · Ramsey theory'},footRaw:C.p('Carlos Toledo · Research preprint with AI assistance · This work has not been peer reviewed.')})
fs.writeFileSync(path.join(ROOT,'reports','square.html'),page)
console.log('Rendered',title,page.length)
