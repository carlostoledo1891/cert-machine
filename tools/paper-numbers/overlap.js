'use strict'
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto')
const base=path.resolve(__dirname,'../..')
const archive=path.join(base,'corpus/overlap/overlap-replay.zip')
const read=file=>require('node:child_process').execFileSync('unzip',['-p',archive,'overlap/'+file],{maxBuffer:10*1024*1024})
const D=require('../../corpus/overlap/overlap-evidence.json'),rows=JSON.parse(read('record.json'))
const tests=require('../../corpus/overlap/overlap-exhaustive.json')
A.deepEqual(D,JSON.parse(read('evidence.json')))
A.deepEqual(tests,JSON.parse(read('exhaustive.json')))
for(const [n,h] of Object.entries(tests)){
 const m=2**n
 const total=1+m+m*(m-1)/2+m*(m-1)*(m-2)/6+m*(m-1)*(m-2)*(m-3)/24
 A.equal(h.targets,total)
 A.equal(Object.values(h.costs).reduce((x,y)=>x+y),total)
 A.equal(Math.max(...Object.keys(h.costs)),n*(n-1)/2+2*n-1)
}
A.deepEqual(tests[4].costs,D.small.hist)
function check(d){
 const n=d.n
 A.equal(d.sha256,crypto.createHash('sha256').update(read('data/models.gz')).digest('hex'))
 A.equal(n,64)
 A.equal(d.pairs,n*(n-1)/2)
 A.equal(d.triples,d.pairs*(n-2)/3)
 A.equal(d.first,d.pairs+n+1)
 A.equal(d.fixed,d.first+d.triples)
 A.equal(d.second,n-2)
 A.equal(d.adaptive,d.first+d.second)
 A.equal(d.combined,d.adaptive+d.pairs)
 A.equal(d.neighbors,(d.second+1+n)*d.pairs)
 A.equal(d.networks,rows.length)
 A.equal(d.gates,rows.reduce((s,r)=>s+r.gates,0))
 A.equal(d.maxWidth,Math.max(...rows.map(r=>r.peak)))
 A.equal(d.small.caps[4],Object.values(d.small.hist).reduce((a,b)=>a+b))
 A.deepEqual(d.twins.off.slice(0,2),d.spike.off)
 A.notEqual(d.twins.left,d.twins.right)
 A.notEqual(d.spike.before,d.spike.after)
 for(const [kind,s] of Object.entries(d.stats)){
   const group=rows.filter(r=>r.key.split('-')[1]===kind)
   A.equal(group.length,s.count)
   A.equal(Math.min(...group.map(r=>r.peak)),s.min)
   A.equal(Math.max(...group.map(r=>r.peak)),s.max)
   A(group.every(r=>r.pure===d.first+s.second&&r.combined===r.pure+d.pairs))
 }
 for(const [cost,count] of Object.entries(d.hist))A.equal(rows.filter(r=>r.pure===+cost).length,count)
}
check(D)
for(const mut of [d=>d.fixed--,d=>d.adaptive++,d=>d.stats.plane.second=0,d=>d.twins.left=d.twins.right]){
 const d=structuredClone(D);mut(d);A.throws(()=>check(d))
}
if(require.main===module){
 const names={Five:tests[5].targets,Transcripts:tests[5].transcripts,Inputs:D.n,Pairs:D.pairs,Triples:D.triples,Fixed:D.fixed,Second:D.second,Adaptive:D.adaptive,
 First:D.first,Combined:D.combined,Extra:D.neighbors,Small:D.small.caps[4],Panel:D.networks,Transitions:D.transitions,
 Gates:D.gates,Peak:D.maxWidth,Old:D.old,General:Object.values(D.small.caps).reduce((x,y)=>x+y)}
 const format=n=>n.toLocaleString('en-US').replaceAll(',','{,}')
 const macros=Object.entries(names).map(([k,v])=>'\\newcommand{\\ov'+k+'}{\\ensuremath{'+format(v)+'}}').join('\n')
 const ex=Object.entries(tests).map(([n,h])=>[n,format(h.targets),format(h.transcripts),Math.max(...Object.keys(h.costs))].join(' & ')+' \\\\').join('\n')
 const rows=Object.entries(D.hist).map(([p,c])=>[+p-D.first,c,format(+p),format(+p+D.pairs)].join(' & ')+' \\\\').join('\n')
 fs.writeFileSync(path.join(base,'paper/tex/overlap-numbers.tex'),macros+'\n\\newcommand{\\ovExhaustive}{%\n'+ex+'\n}\n\\newcommand{\\ovRows}{%\n'+rows+'\n}\n')
 console.log('Numbers checked, four damage tests passed')
}
module.exports=D
