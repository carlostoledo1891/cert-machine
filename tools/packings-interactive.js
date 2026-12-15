'use strict'
module.exports=function init(codes) {
  const panel=document.querySelector('.pk-live')
  const select=panel.querySelector('select')
  const by=k=>panel.querySelector('[data-'+k+']')
  const svg=by('rows')
  function draw() {
    const x=codes[select.selectedIndex]
    const {n,b,d,w,words,near,far,need,have,q,r}=x
    const label=b+' words of length '+n+', each containing '+w+' marks'
    svg.setAttribute('viewBox','0 0 '+(n+1)+' '+(b+1))
    svg.setAttribute('aria-label',label)
    let art=''
    for(let i=10;i<n;i+=10)art+='<path class="pk-guide" d="M'+(i+.5)+' .5v'+b+'"/>'
    words.forEach((row,i)=>[...row].forEach((mark,j)=>{
      if(mark==='1')art+='<rect class="pk-bit" x="'+(j+.58)+'" y="'+(i+.58)+'" width=".84" height=".84" rx=".23"/>'
    }))
    svg.innerHTML=art
    by('left').textContent='Distance '+d
    by('right').textContent='Distance '+(d+2)
    by('near').textContent=near
    by('far').textContent=far
    by('total').textContent=b
    by('proof').href=n===39?'a39.html':'#verification'
    by('proof').textContent=n===39?'How Lean ruled out 22 words →':'Proof and replay files →'
    by('explain').textContent=n===39
     ? 'For 22 words the counting test needs '+need+' pairs, with '+have+' available. That leaves room for three pairs. Lean eliminates both possible column patterns, proving that 21 is the maximum.'
     : 'With '+(b+1)+' words, '+((b+1)*w)+' marks would fill '+(n-r)+' columns of size '+q+
     (r?' and '+r+(r===1?' column':' columns')+' of size '+(q+1):'')+' in the most even arrangement. That would require '+need+' pairs. Only '+have+' are available.'
  }
  select.addEventListener('change',draw)
  panel.querySelector('button').addEventListener('click',()=>{
    select.selectedIndex=(select.selectedIndex+1)%codes.length
    draw()
  })
  for(const a of document.querySelectorAll('[data-code]')) a.addEventListener('click',()=>{
    select.value=a.dataset.code
    draw()
  })
  const initial=new URLSearchParams(location.search).get('n')
  if([...select.options].some(o=>o.value===initial))select.value=initial
  draw()
}
