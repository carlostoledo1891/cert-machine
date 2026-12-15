'use strict'
module.exports=function compare(words) {
  const all=s=>Array.from(document.querySelectorAll(s))
  const one=s=>document.querySelector(s)
  const rows=all('[data-row]')
  const [a,b]=all('[data-choose]')
  const strips=all('.a39-strip i')
  const pairs=[]
  for(let i=1;i<=words.length;i++) for(let j=i+1;j<=words.length;j++) pairs.push([i,j])
  const apart=pairs.filter(([i,j])=>!words[i-1].some(x=>words[j-1].includes(x)))
  let first=+a.value, second=+b.value
  function show(i,j) {
    first=i
    second=j
    a.value=String(i)
    b.value=String(j)
    const x=words[i-1],y=words[j-1]
    const same=x.find(k=>y.includes(k))
    let distance=0
    strips.forEach((s,k)=>{
      const diff=x.includes(k+1)!==y.includes(k+1)
      s.classList.toggle('diff',diff)
      if(diff) distance++
    })
    rows.forEach((el,n)=>{
      el.setAttribute('aria-pressed',String(i===n+1||j===n+1))
      const track=el.lastElementChild
      const before=track.querySelector('.shared')
      if(before) before.classList.remove('shared')
      if(same) track.children[same-1].classList.add('shared')
    })
    one('[data-distance]').textContent=distance
    one('[data-shared]').textContent=same?'Both mark position '+same+'.':'No shared mark.'
  }
  a.addEventListener('change',()=>show(+a.value,+a.value===second?first:second))
  b.addEventListener('change',()=>show(+b.value===first?second:first,+b.value))
  for(const row of rows) row.addEventListener('click',()=>{
    const n=+row.dataset.row
    if(n!==first && n!==second) show(second,n)
    else show(second,first)
  })
  function advance(list){
    const at=list.findIndex(([i,j])=>i===Math.min(first,second)&&j===Math.max(first,second))
    show(...list[(at+1)%list.length])
  }
  one('[data-example="far"]').addEventListener('click',()=>advance(apart))
  one('[data-example="next"]').addEventListener('click',()=>advance(pairs))
  for(const link of all('[data-pair]')) link.addEventListener('click',()=>{
    show(...link.dataset.pair.split(',').map(Number))
    one('.a39-board').scrollIntoView({block:'center'})
    a.focus({preventScroll:true})
  })
  for(const button of all('[data-metric]')) button.addEventListener('click',()=>{
    for(const item of all('[data-metric]')) item.setAttribute('aria-pressed',String(item===button))
    for(const series of all('[data-series]')) series.hidden=series.dataset.series!==button.dataset.metric
    one('[data-summary]').textContent=button.dataset.total+' total'
  })
  show(first,second)
}
