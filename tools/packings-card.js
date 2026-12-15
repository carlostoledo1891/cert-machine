'use strict'
const {six,title}=require('./packings-data.js')
const chart=six.map(({n,b,prior},i)=>{
 const y=40+58*i,x=85+(Number(prior.split('–')[0])-24)*22,z=85+(b-24)*22
 return '<g transform="translate(0 '+y+')"><text x="0" y="7" font-size="23" fill="var(--ink-2)">'+n+'</text><path d="M85 0H393" stroke="var(--ink-4)" stroke-width="1"/><path d="M'+x+' 0H'+z+'" stroke="var(--ink)" stroke-width="5"/><circle cx="'+x+'" r="8" stroke="var(--ink)" stroke-width="3" fill="var(--paper)"/><circle cx="'+z+'" r="10" fill="var(--ink)"/><text x="430" y="8" font-weight="600" fill="var(--ink)" font-size="26">'+b+'</text></g>'
}).join('')
module.exports={title,path:'/reports/packings.html',eyebrow:'Carlos Toledo · Coding theory',
 deck:'Six intervals in a 1995 table. Every maximum reaches the upper bound.',
 css:'.og-two h1{font-size:58px;letter-spacing:-.042em}.og-two svg{width:100%;height:auto;display:block;font-family:var(--f-mono)}',
 svgRaw:'<svg viewBox="0 0 480 370" role="img" aria-label="Six intervals, with the exact values at their right endpoints">'+chart+'</svg>'}
