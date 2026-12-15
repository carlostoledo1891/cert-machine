'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
const read=f=>fs.readFileSync(path.join(__dirname,'../corpus',f))
const get=f=>read('packings/'+f).toString().trim()
const revision='a90bf2a6433b4e751fcb4a9b3009d6f30975bf83'
const repo='https://github.com/carlostoledo1891/cert-machine'
const source=repo+'/tree/'+revision+'/corpus/packings'
const file=repo+'/blob/'+revision+'/corpus/packings/'
const zip=read('packings-replay.zip')
const digest=crypto.createHash('sha256').update(zip).digest('hex')
assert.equal(read('packings-replay.zip.sha256').toString().split(' ')[0],digest)
const transcript=read('packings-verification.txt').toString()
const pairs=n=>n*(n-1)/2
const data=get('table.csv').split('\n').slice(1).map(s=>{
 const [n,d,w,, ,b,near,far,need,have]=s.split(',').map(Number)
 const words=get('a'+[n,d,w,b].join('.')).split('\n')
 const hist=Array(n+1).fill(0)
 assert.equal(words.length,b)
 words.forEach((x,i)=>{
   assert.equal(x.length,n);assert.equal(x.split('1').length-1,w)
   for(let j=0;j<i;j++) hist[[...x].filter((c,k)=>c!==words[j][k]).length]++
 })
 assert.deepEqual([near,far,near+far],[hist[d],hist[d+2],pairs(b)])
 const q=Math.floor((b+1)*w/n),r=(b+1)*w%n
 assert.equal(need,n*pairs(q)+r*q);assert.equal(have,pairs(b+1));assert(need>have)
 assert(transcript.includes('A'+n+'.optimum : Optimal '+n+' '+w+' '+b+'\n'))
 const lb=s.split(',')[3]
 return {n,d,w,b,near,far,need,have,q,r,prior:lb.replace('-','–'),words}
})
const six=data.filter(v=>v.w===11&&v.prior.includes('–'))
assert.equal(six.length,6);assert.equal(data.length,23)
const count=data.reduce((a,x)=>a+x.near+x.far,0)
assert(transcript.includes("'allResults' depends on axioms: [propext, Classical.choice, Quot.sound]"))
const title='23 exact values for constant-weight codes'
module.exports={data,six,count,title,source,file,revision,digest,bytes:zip.length,alt:get('alternate97.txt').split('\n')}
