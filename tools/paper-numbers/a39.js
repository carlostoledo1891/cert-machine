'use strict'
// Read the actual proof inputs. The visual counts describe the supplied witness
// and the size of the certificates. The universal upper bound is proved by Lean.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const {createHash} = require('node:crypto')
const root = path.resolve(__dirname, '../../corpus')
const get = name => fs.readFileSync(path.join(root, 'a39', name), 'utf8')
const dir = 'unconditional/compressed/'
const lean = name => get(dir + name)
const zip = fs.readFileSync(path.join(root, 'a39-replay.zip'))
const digest = createHash('sha256').update(zip).digest('hex')
assert.equal(fs.readFileSync(path.join(root, 'a39-replay.zip.sha256'), 'utf8').trim(), digest + '  a39-replay.zip')
const revision = '7d17068b094bfb350a40f7e8725c348812a6ea99'
const github = 'https://github.com/carlostoledo1891/cert-machine'
const source = github + '/tree/' + revision + '/corpus/a39'
const file = github + '/blob/' + revision + '/corpus/a39/'
const witness = 'review/lean/a39/A39/Witness.lean'
const values = get(witness).split('#[')[1].split(']')[0].split(',').map(s=>BigInt(s.trim()))
assert.equal(values.length, 21)
const positions = Array.from({length:39}, (_,i)=>i+1)
const words = values.map(v=>{
  assert(v>0n && v<2n**39n)
  const bits = positions.filter(j=>v & (1n << BigInt(j-1)))
  assert.equal(bits.length,7)
  return bits
})
const pairs = []
for (let i=0; i<words.length; i++) for (let j=i+1; j<words.length; j++) {
  const common=words[i].filter(x=>words[j].includes(x))
  assert(common.length<=1)
  const distance=(values[i]^values[j]).toString(2).replaceAll('0','').length
  assert.equal(distance,14-2*common.length)
  pairs.push({i:i+1,j:j+1,common,distance})
}
const disjoint = pairs.filter(p=>p.distance===14)
assert.deepEqual([pairs.length,disjoint.length],[210,3])
const columns = positions.map(x=>words.flatMap((w,i)=>w.includes(x)?[i+1]:[]))
assert.deepEqual(columns.map(c=>c.length),[...Array(30).fill(4),...Array(9).fill(3)])
// Seven new marks need seven pairwise disjoint columns. The last four
// three-element columns form K4 in their intersection graph.
const edges = []
for (let i=31; i<=39; i++) for (let j=i+1; j<=39; j++) {
  const meet=columns[i-1].filter(x=>columns[j-1].includes(x))
  assert.equal(meet.length,Number(i>=36))
  if (meet.length) edges.push({i,j,row:meet[0]})
}
assert.deepEqual(edges.map(e=>e.row).sort((a,b)=>a-b),[16,17,18,19,20,21])
const groups = Array.from({length:7},()=>({graphs:0,nodes:0,inputs:0,bonds:[]}))
const shelf = lean('FastShelf.lean')
for(const [,h,line] of shelf.matchAll(/^def base(\d+) : Basis := (.*)$/gm)){
  groups[h].bonds = [...line.matchAll(/\((\d+), (\d+)\)/g)].map(([,i,j])=>[+i,+j])
  assert.equal(groups[h].bonds.length,6)
}
const items=new Map()
for(const [,h,j,l] of shelf.matchAll(/^def items(\d+)_(\d+) : List ℕ := \[([^\]]+)\]/gm)){
  items.set(h+'_'+j,l.split(', '))
}
let batches=0
const used=new Set()
for(const f of fs.readdirSync(path.join(root,'a39',dir))){
  if(/^Routes\d+\.lean$/.test(f)){
    for(const [,h,j,k] of lean(f).matchAll(/\((\d+), (\d+), (\d+), \d+\)/g)){
      assert(items.get(h+'_'+j)[k])
      groups[h].inputs++
      used.add([h,j,k].join('/'))
    }
  }
  if(!/^BatchX\d+Y\d+\.lean$/.test(f)) continue
  // Same preorder format as Literal.parseTree. Keep graph masks as strings.
  for(const [,h,j,raw] of lean(f).matchAll(/def t(\d+)_(\d+) : List Hint := hints% "([0-9,]+)"/g)){
    const ns=raw.split(',')
    let p=0
    function visit(depth){
      assert(depth<=6 && p+1<ns.length)
      groups[h].nodes++
      p++ // pivot
      const children=Number(ns[p++])
      for(let i=0;i<children;i++){
        p++ // row
        const blocked=Number(ns[p++])
        p+=blocked
        visit(depth+1)
      }
    }
    for(const graph of items.get(h+'_'+j)){
      assert.equal(ns[p++],graph)
      groups[h].graphs++
      visit(1)
    }
    assert.equal(p,ns.length)
    batches++
  }
}
const sum = key=>groups.reduce((n,g)=>n+g[key],0)
assert.deepEqual([batches,used.size,sum('graphs'),sum('inputs'),sum('nodes')],[639,9900,9900,17298,721398])
assert.match(get('unconditional/Jobs.lean'),new RegExp('sizeSum jobs = '+sum('inputs')+' :='))
const theorem = lean('Optimum.lean').match(/theorem A39\.optimum_21[^\n]+\n  [^\n]+/)[0]
const axioms = lean('records/axioms.txt').trim()
const controls = lean('records/controls.txt').trim()
const inventory = lean('records/export.txt').trim()
assert.equal(axioms,"A39.optimum_21 : A39.Optimal 21\n'A39.optimum_21' depends on axioms: [propext, Classical.choice, Quot.sound]")
assert.match(inventory,/Lean 4\.35\.0\nRoot theorem A39\.optimum_21 occurrences 1\ninput groups 48\nsearch certificates 639\ntheorems 8081\nAxioms Classical.choice, Quot.sound, propext$/)
for (const test of ['missing_child','wrong_order']) assert(controls.includes("'Data21."+test+"' depends on axioms: [propext]"))
module.exports={revision,source,file,dir,witness,words,positions,pairs,disjoint,columns,edges,groups,sum,batches,theorem,axioms,controls,inventory,digest,bytes:zip.length}
