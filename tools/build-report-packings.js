'use strict'
const fs=require('node:fs'),path=require('node:path')
const C=require('../design/components.js'),T=require('../design/template.js')
const D=require('./packings-data.js')
const {data,six,title,file,source}=D
const doi='https://zenodo.org/records/25252905'
const historic='https://ajc.maths.uq.edu.au/pdf/11/ocr-ajc-v11-p239.pdf#page=7'
const desc='In 1995, R. G. Stanton published six ranges for the size of a packing. Every upper endpoint can be reached. The codes below show how, and Lean verifies all 23 exact values in this collection.'
const link=(url,s)=>'<a href="'+C.escAttr(url)+'">'+C.esc(s)+'</a>'
const code=s=>'<pre class="pk-code"><code>'+C.esc(s)+'</code></pre>'
const download='<a class="pk-download" href="packings-replay.zip" download>Replay ZIP ↓</a>'
const links=(...xs)=>'<div class="pk-links">'+xs.join('')+'</div>'
const p=C.pRaw
const html=[C.header({eyebrow:'Carlos Toledo · Coding theory · 15 December 2026',title,deck:desc}),links(download,link(source,'Full Lean proof'),link(doi,'Zenodo archive'),link('#explore','Explore the codes'),link('#verification','Verification'))]
const section=(id,lab,title,...chunks)=>html.push(C.section({id,lab,title,bodyRaw:chunks.join('\n')}))
const chart='<div class="pk-head"><span>Length</span><span>1995</span><div class="pk-axis">'+[24,26,28,30,32,34,36,38].map(v=>'<span>'+v+'</span>').join('')+'</div><span>Exact</span></div>'+six.map(x=>{
  const pos=b=>((b-24)/14*100)+'%'
  const a=pos(Number(x.prior.split('–')[0])),b=pos(x.b)
  return '<div class="pk-band"><span>'+x.n+'</span><span>'+x.prior+'</span><svg aria-hidden="true"><line x1="0%" y1="12" x2="100%" y2="12"/><line class="interval" x1="'+a+'" y1="12" x2="'+b+'" y2="12"/><circle cx="'+a+'" cy="12" r="6"/><circle class="end" cx="'+b+'" cy="12" r="6"/></svg><strong>'+x.b+'</strong></div>'
}).join('')
html.push(C.figure({hero:true,record:'corpus/packings/table.csv',stop:'the counts disagree with the binary words or the Lean results',svgRaw:chart,
 captionRaw:'Every word has 11 ones. Any two words differ in at least 20 positions. Open circles mark the lower bounds in '+link(historic,'Stanton’s Table 4')+' and filled circles mark the exact sizes.'}))
section('argument','01 · The proof','Why 34 words fit and 35 cannot',
 p('Imagine choosing 11 numbers from 1 to 94. Now make as many different selections as possible, allowing any two to share at most one number. We can make exactly <b>34</b>.'),
 p('Write each selection as a row of 94 bits, with a 1 for each chosen number. Sharing one number leaves ten differences on either side, for a Hamming distance of 20. Sharing none gives 22. In coding theory the maximum is written <b>A(94,20,11) = 34</b>.'),
 p('What would 35 rows cost? They would place 385 ones in 94 columns. A column used by four rows uses up six pairs of rows. A column used by five uses up ten. No pair can occur twice.'),
 p('The cheapest arrangement spreads the ones as evenly as possible. Moving one mark from a column of size six to one of size three, for example, saves two pairs. Even at the minimum, 85 columns of size four and nine of size five would need <b>600 pairs</b>. There are only <b>595</b>.'),
 p('The same argument rules out one extra row at each of the 23 lengths. The challenge was finding codes that reach those limits.'))
const codes=data.flatMap(x=>x.n===97?[x,{...x,words:D.alt,near:703,far:0,alt:true}]:[x])
const id=x=>x.alt?'97b':String(x.n)
const notation=x=>'A('+[x.n,x.d,x.w].join(',')+')'
const name=x=>notation(x)+' = '+x.b
const options=codes.map(x=>'<option value="'+id(x)+'"'+(x.n===94?' selected':'')+'>'+name(x)+(x.alt?' · second code':'')+'</option>').join('')
const board='<div class="pk-live"><div class="pk-controls"><select aria-label="Choose a code">'+options+'</select><button type="button">Next code →</button></div>'+
 '<svg data-rows role="img" aria-label="Each mark represents one set bit"></svg><div class="pk-summary" aria-live="polite">'+
 '<div><span class="pk-label">Words</span><strong data-total>34</strong></div><div><span class="pk-label" data-left>Distance 20</span><strong data-near>558</strong></div>'+
 '<div><span class="pk-label" data-right>Distance 22</span><strong data-far>3</strong></div></div><div data-explain></div></div>'
const demo=C.figure({record:'corpus/packings/seeds.json',stop:'a pair of rows in a primary code has less than the required distance',svgRaw:board,caption:'Each mark is a 1. Read across for one word, down for one position. The two distance counts cover every pair of words. Choose a different code to see its construction and the cost of adding one word.'})
section('explore','02 · The constructions','A code for every value',
 p('The 34 rows below contain just three pairs without a common mark. In the last 92 columns each mark belongs to a group of four. Those groups account for 552 of the 561 row pairs.'),
 demo,
 p('The nine pairs left over form a triangular prism. The first two columns cover the two triangular faces. Only the three edges joining the faces remain. The same shape appears in the '+link('/reports/a39.html','proof that A(39,12,7) = 21')+'. There the required arrangement on 22 words is impossible. Here it works on 34.'),
 p('Compare the two constructions at length 97. In '+ '<a href="#explore" data-code="97">the first</a>, one pair has distance 22. In <a href="#explore" data-code="97b">the second</a>, all 703 pairs have distance 20. No relabeling can turn one into the other.'))
section('table','03 · All results','Three families, 23 exact maxima',
 p('Select any result to see its code above. A(n,d,w) gives the largest number of words of length n, minimum distance d and weight w. The last 14 values cover every length in the 1995 table.'),
 '<div class="pk-grid">'+data.map(x=>'<a href="#explore" data-code="'+id(x)+'"><span>'+notation(x)+'</span><strong>= '+x.b+'</strong></a>').join('')+'</div>',
 links(link('packings.csv','Download CSV'),link(file+'README.md','Proof and references'),link(historic,'The 1995 table')),
 p('The six ranges refer to the original publication. Some answers follow from later designs. In particular, known group divisible designs give the constructions at lengths 95 and 96. The '+link(file+'README.md#prior-work','source notes')+' credit those designs and the earlier codes. I make no claim of priority.'))
section('verification','04 · Verification','What the Lean kernel checked',
 p('Each theorem proves that a code exists and that every code with the same parameters has at most that many words. The search used symmetry to find examples. The conclusions hold without a symmetry assumption.'),
 code("A94.optimum : Optimal 94 11 34\n'allResults' depends on axioms: [propext, Classical.choice, Quot.sound]"),
 p('The theorem above uses the argument order length, weight, size. The distance is twice the weight minus two. '+link(file+'lean/Packing.lean','Packing.lean')+' defines Hamming distance on Boolean words and proves the counting inequality.'),
 p('I developed the proofs with AI assistance and replayed them in Lean 4.35.0. A separate Python check rebuilt all words from the construction seeds, checked '+D.count.toLocaleString('en-US')+' word pairs plus 703 in the second code at length 97, and matched the Lean inputs. Lean also rejected a duplicate row and a row with its marks erased.'),
 links(link(file+'lean/Checks.lean','Final theorems'),link(file+'lean/Designs.lean','Prism and second code'),link('packings-verification.txt','Full verification log')),
 p('Use elan, Git, Bash, Python 3.9 or later and shasum. The first run downloads the pinned dependencies and mathlib cache.'),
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
