'use strict'
const fs=require('node:fs'), p=require('node:path'), A=require('node:assert/strict'), crypto=require('node:crypto')
const root=p.resolve(__dirname,'../..')
const D=JSON.parse(fs.readFileSync(p.join(root,'corpus/r310-square/square-evidence.json')))
const release=require('../../corpus/r310-square/release.json')
for (const [f,h] of Object.entries(release.records)) {
 A.equal(crypto.createHash('sha256').update(fs.readFileSync(p.join(root,'corpus/r310-square',f))).digest('hex'),h)
}
A.deepEqual([D.base,D.baseEdges,D.maxOrder,D.optional.length],[34,132,39,4])
A.equal(D.proofs.length,8)
A.equal(D.clauses,D.proofs.reduce((s,q)=>s+q.clauses,0))
const fmt=i=>i.toLocaleString('en-US').replaceAll(',','{,}')
const byName=Object.fromEntries(D.proofs.map(q=>[q.case,q]))
const rows=['empty','single','path','pentagon','cross0','cross1','cross2','cross3'].map(k=>{
 const q=byName[k]
 A.match(q.sha256,/^[a-f0-9]{64}$/)
 A(fs.readFileSync(p.join(root,'corpus/r310-square/replay.txt'),'utf8').includes('extra-'+k+' passed both LRAT checkers'))
 return '\\texttt{'+k+'} & '+(q.variables-4)/34+' & '+q.variables+' & $'+fmt(q.clauses)+'$ \\\\'
})
const out=Object.entries({allClauses:D.clauses,subsetCount:D.choicesOfBase,baseEdges:D.baseEdges,nsix:D.sixes,nseven:D.sevens,neight:D.eights,strictEdges:D.strict.edges}).map(([k,v])=>'\\newcommand{\\'+k+'}{'+fmt(v)+'}')
out.push('\\newcommand{\\proofrows}{%\n'+rows.join('\n')+'}')
out.push('\\newcommand{\\exampleRows}{%\n'+D.strict.contacts.map((v,i)=>' $'+String.fromCharCode(97+i)+'$ & $'+v.join(',')+'$ \\\\').join('\n')+'}')
fs.writeFileSync(p.join(root,'paper/tex/square-numbers.tex'),out.join('\n')+'\n')
module.exports=D
