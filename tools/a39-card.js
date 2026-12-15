'use strict'
// Each of the 147 filled dots comes from the Lean witness.
const {words,positions}=require('./paper-numbers/a39.js')
const grid=words.map((w,i)=>positions.map(j=>{
  const on=w.includes(j)
  return '<circle cx="'+(j*12)+'" cy="'+(12+i*16)+'" r="'+(on?4.6:1.45)+'" fill="var('+(on?'--ink':'--ink-5')+')"/>'
}).join('')).join('')
module.exports={
  title:'A(39,12,7) = 21',
  path:'/reports/a39.html',
  eyebrow:'Carlos Toledo · Coding theory',
  deck:'Seven marks per row. At most one shared mark per pair. Lean proves that 21 rows fit and 22 cannot.',
  css:'.og-two h1{font-size:62px;letter-spacing:-.04em;white-space:nowrap}.og-two svg{width:100%;height:auto;display:block}',
  svgRaw:'<svg viewBox="0 0 480 344" role="img" aria-label="The 21 codewords, each with seven marks across 39 positions">'+grid+'</svg>'
}
