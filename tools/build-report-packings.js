'use strict'
const fs=require('node:fs'),path=require('node:path')
const C=require('../design/components.js'),T=require('../design/template.js')
const D=require('./packings-data.js')
const {data,six,title,file,source}=D
const doi='https://zenodo.org/records/25252905'
const historic='https://ajc.maths.uq.edu.au/pdf/11/ocr-ajc-v11-p239.pdf#page=7'
const desc='A(39,12,7) = 21. Counting leaves room for 22 words. A Lean proof rules out every way to fit them. At 23 other lengths, explicit codes reach the counting bound.'
const link=(url,s)=>'<a href="'+C.escAttr(url)+'">'+C.esc(s)+'</a>'
const code=s=>'<pre class="pk-code"><code>'+C.esc(s)+'</code></pre>'
const download='<a class="pk-download" href="packings-replay.zip" download>23 results · ZIP ↓</a>'
const firstZip='<a class="pk-download" href="a39-replay.zip" download>A(39,12,7) · ZIP ↓</a>'
const firstCode='<a href="#explore" data-code="39">See the 21 words</a>'
const links=(...xs)=>'<div class="pk-links">'+xs.join('')+'</div>'
const p=C.pRaw
const html=[C.header({eyebrow:'Carlos Toledo · Coding theory · 15 December 2026',title,deck:desc}),links(firstCode,link('a39.html','Proof of 21'),link('#table','All 24 values'),link('#verification','Lean proofs and replay ZIPs'))]
const section=(id,lab,title,...chunks)=>html.push(C.section({id,lab,title,bodyRaw:chunks.join('\n')}))
const chart='<div class="pk-head"><span>Length</span><span>1995</span><div class="pk-axis">'+[24,26,28,30,32,34,36,38].map(v=>'<span>'+v+'</span>').join('')+'</div><span>Exact</span></div>'+six.map(x=>{
  const pos=b=>((b-24)/14*100)+'%'
  const a=pos(Number(x.prior.split('–')[0])),b=pos(x.b)
  return '<div class="pk-band"><span>'+x.n+'</span><span>'+x.prior+'</span><svg aria-hidden="true"><line x1="0%" y1="12" x2="100%" y2="12"/><line class="interval" x1="'+a+'" y1="12" x2="'+b+'" y2="12"/><circle cx="'+a+'" cy="12" r="6"/><circle class="end" cx="'+b+'" cy="12" r="6"/></svg><strong>'+x.b+'</strong></div>'
}).join('')
html.push(C.figure({hero:true,record:'corpus/packings/table.csv',stop:'the counts disagree with the binary words or the Lean results',svgRaw:chart,
 captionRaw:'This chart shows six of the 24 results. Each reaches the top of its range in Stanton’s 1995 table. In these six codes every word has 11 ones. Any two words differ in at least 20 positions. Open circles mark the lower bounds in '+link(historic,'Stanton’s Table 4')+' and filled circles mark the exact sizes.'}))
section('twenty-one','01 · The first result','Why the answer is 21',
 p('Choose seven positions out of 39 in each row. Any two rows may share at most one of their chosen positions. A construction with 21 rows was known. '+link('https://aeb.win.tue.nl/codes/Andw.html#d12','Brouwer’s table')+' listed 21–22 when checked on 15 December 2026.'),
 p('Could 22 rows work? Spreading 154 marks evenly across 39 columns would use at least 228 of the 231 pairs. The count alone leaves three pairs to spare. A sharper analysis gives just two possible patterns of column sizes. Lean rules out both.'),
 links(firstCode,link('a39.html','Explore the full proof'),link(D.a39.source,'Lean source'),firstZip))
section('argument','02 · The counting bound','Why 34 words fit and 35 cannot',
 p('Imagine choosing 11 numbers from 1 to 94. Now make as many different selections as possible, allowing any two to share at most one number. We can make exactly <b>34</b>.'),
 p('Write each selection as a row of 94 bits, with a 1 for each chosen number. Sharing one number leaves ten differences on either side, for a Hamming distance of 20. Sharing none gives 22. In coding theory the maximum is written <b>A(94,20,11) = 34</b>.'),
 p('What would 35 rows cost? They would place 385 ones in 94 columns. A column used by four rows uses up six pairs of rows. A column used by five uses up ten. No pair can occur twice.'),
 p('The cheapest arrangement spreads the ones as evenly as possible. Moving one mark from a column of size six to one of size three, for example, saves two pairs. Even at the minimum, 85 columns of size four and nine of size five would need <b>600 pairs</b>. There are only <b>595</b>.'),
 p('This argument rules out an extra row at 23 of the 24 lengths. Only length 39 needs the additional case analysis.'))
const codes=data.flatMap(x=>x.n===97?[x,{...x,words:D.alt,near:703,far:0,alt:true}]:[x])
const id=x=>x.alt?'97b':String(x.n)
const notation=x=>'A('+[x.n,x.d,x.w].join(',')+')'
const name=x=>notation(x)+' = '+x.b
const options=codes.map(x=>'<option value="'+id(x)+'"'+(x.n===39?' selected':'')+'>'+name(x)+(x.alt?' · second code':'')+'</option>').join('')
const board='<div class="pk-live"><div class="pk-controls"><select aria-label="Choose a code">'+options+'</select><button type="button">Next code →</button></div>'+
 '<svg data-rows role="img" aria-label="Each mark represents one set bit"></svg><div class="pk-summary" aria-live="polite">'+
 '<div><span class="pk-label">Words</span><strong data-total>21</strong></div><div><span class="pk-label" data-left>Distance 12</span><strong data-near>207</strong></div>'+
 '<div><span class="pk-label" data-right>Distance 14</span><strong data-far>3</strong></div></div><div data-explain></div><a data-proof href="#verification">Proof and replay files →</a></div>'
const demo=C.figure({record:'corpus/packings/seeds.json',stop:'a pair of rows in a primary code has less than the required distance',svgRaw:board,captionRaw:'Each mark is a 1. Read across for one word, down for one position. The two distance counts cover every pair of words. Choose a different code to see its construction and the cost of adding one word. The '+link(D.a39.file+D.a39.witness,'21 words at length 39')+' come from the first proof. The seeds below cover the other lengths.'})
section('explore','03 · The constructions','A code for every value',
 p('Choose a code to display its words. At length 39, the 21 words form 210 pairs. Of these, 207 share a mark and three are disjoint.'),
 demo,
 p('At <a href="#explore" data-code="94">length 94</a>, the last 92 columns each contain four marks. They account for 552 of the 561 pairs of words. The nine pairs left over form a triangular prism. The first two columns cover the two triangular faces. Only the three edges joining the faces remain. The same shape appears in the '+link('/reports/a39.html','proof that A(39,12,7) = 21')+'. There the required arrangement on 22 words is impossible. Here it works on 34.'),
 p('Compare the two constructions at length 97. In '+ '<a href="#explore" data-code="97">the first</a>, one pair has distance 22. In <a href="#explore" data-code="97b">the second</a>, all 703 pairs have distance 20. No relabeling can turn one into the other.'))
section('table','04 · All results','Four families, 24 exact maxima',
 p('Select any result to see its code above. A(n,d,w) gives the largest number of words of length n, minimum distance d and weight w. The last 14 values cover every length in the 1995 table.'),
 '<div class="pk-grid">'+data.map(x=>'<a href="#explore" data-code="'+id(x)+'"><span>'+notation(x)+'</span><strong>= '+x.b+'</strong></a>').join('')+'</div>',
 links(link('constant-weight-codes.csv','Download all 24 values'),link('a39.html','Proof of 21'),link(file+'README.md','The other 23 proofs'),link(historic,'The 1995 table')),
 p('The six ranges refer to the original publication. Some answers follow from later designs. In particular, known group divisible designs give the constructions at lengths 95 and 96. The '+link(file+'README.md#prior-work','source notes')+' credit those designs and the earlier codes. I make no claim of priority.'))
section('verification','05 · Verification','Two archives, 24 proofs',
 p('Both archives use Lean 4.35.0 and only the standard axioms. The original archive proves <b>A(39,12,7) = 21</b>. It includes the complete case analysis and the 21 words.'),
 code(D.a39.axioms),
 links(firstZip,link('a39-replay.zip.sha256','SHA-256'),link('a39-axioms.txt','Axiom check'),link(D.a39.source,'Pinned GitHub source'),link('a39.html#replay','Replay guide'),link('https://zenodo.org/records/25247925','DOI 10.5281/zenodo.25247925')),
 p('The <b>second archive</b> contains the other 23 exact values. The theorem <code>allResults</code> collects these 23 proofs.'),
 p('Each theorem proves that a code exists and that every code with the same parameters has at most that many words. The search used symmetry to find examples. The conclusions hold without a symmetry assumption.'),
 code("A94.optimum : Optimal 94 11 34\n'allResults' depends on axioms: [propext, Classical.choice, Quot.sound]"),
 p('The theorem above uses the argument order length, weight, size. The distance is twice the weight minus two. '+link(file+'lean/Packing.lean','Packing.lean')+' defines Hamming distance on Boolean words and proves the counting inequality.'),
 p('I developed the proofs with AI assistance and replayed them in Lean 4.35.0. The report covers '+D.count.toLocaleString('en-US')+' pairs across the 24 primary codes. For the second archive, Python rebuilt the words from seeds, checked '+(D.count-D.a39.pairs.length).toLocaleString('en-US')+' primary pairs plus 703 in the second code at length 97, and matched the Lean inputs. Lean also rejected a duplicate row and a row with its marks erased.'),
 links(link(file+'lean/Checks.lean','Final theorems'),link(file+'lean/Designs.lean','Prism and second code'),link('packings-verification.txt','23 proofs · verification log')),
 p('To replay the second archive, use elan, Git, Bash, Python 3.9 or later and shasum. The first run downloads the pinned dependencies and mathlib cache.'),
 code('curl -fLO https://carlostoledo.co/reports/packings-replay.zip\ncurl -fLO https://carlostoledo.co/reports/packings-replay.zip.sha256\nshasum -a 256 -c packings-replay.zip.sha256\nunzip packings-replay.zip\ncd packings-replay\n(cd lean && lake exe cache get)\nbash replay.sh'),
 links(download,link('packings-replay.zip.sha256','SHA-256'),link(source,'Pinned GitHub source'),link(doi,'DOI 10.5281/zenodo.25252905')),
 '<div class="pk-hash">ZIP SHA-256 · '+D.digest+'</div>')
const page=T.render({title:title+' · cert-machine',desc,path:'/reports/packings.html',bodyRaw:html.join('\n'),
 cssRaw:fs.readFileSync(path.join(__dirname,'packings.css'),'utf8'),
 scriptRaw:'<script>('+require('./packings-interactive.js').toString()+')('+JSON.stringify(codes)+')</script>',
 og:{image:'/og-packings.png',alt:require('./build-og-report.js').alt('packings')},
 footRaw:'<p>'+link('/reports/#theorems','More theorems and exact values')+'</p>'})
fs.writeFileSync(path.join(__dirname,'../reports/packings.html'),page)
console.log(title+' · '+D.count+' pairs · '+D.digest)
