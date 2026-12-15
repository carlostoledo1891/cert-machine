/* Swell laboratory. Only the public summary is read by the page. */
'use strict';
(() => {
  const feed = 'https://raw.githubusercontent.com/carlostoledo1891/cert-machine/swell-field/lab-v1.json';
  const fmt = (v,n=2) => v.toFixed(n);
  const signed = (v,n=1) => (v<0?'−':v>0?'+':'')+fmt(Math.abs(v),n);
  const icon = name => '<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
  const number = v => Number.isFinite(v) && Math.abs(v)<1e5;
  const count = v => Number.isSafeInteger(v) && v>=0;
  const isDay = v => typeof v==='string' && /^\d{4}-\d\d-\d\d$/.test(v) && Number.isFinite(Date.parse(v));
  const stamp = v => typeof v==='string' && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-03:00$/.test(v) && Number.isFinite(Date.parse(v));
  const dateAt = (day,h) => new Date(Date.parse(day)+(9+h*6)*3600000);
  const label = (day,weekday=false) => new Date(day).toLocaleDateString('en-GB',{
    weekday:weekday?'short':undefined, day:'numeric',month:'short',timeZone:'UTC'});
  const reading = (data,k) => data.raw[k]+data.offsets[k<4?0:1];
  const scoreOK = s => s && [s.raw,s.swell].every(r => r && number(r.error) && r.error>=0 &&
    number(r.bias) && count(r.misses) && count(r.falseAlarms)) && count(s.n) && count(s.days) &&
    (s.recent===undefined || (Array.isArray(s.recent) && s.recent.length<=8 && s.recent.every(
      x=>stamp(x.at) && [x.raw,x.swell,x.observed].every(number))));
  function valid(d) {
    if (!d || d.version!==1 || !stamp(d.issued) || !isDay(d.day) ||
        Date.parse(d.issued.slice(0,10))+86400000!==Date.parse(d.day) ||
        !Array.isArray(d.raw) || d.raw.length!==9 || !d.raw.every(x=>number(x) && x>=0 && x<100) ||
        !Array.isArray(d.offsets) || d.offsets.length!==2 || !d.offsets.every(number) ||
        !number(d.fixed) || !d.live || !d.replay || !d.checks ||
        (d.beaches!==null && !(Array.isArray(d.beaches) && d.beaches.length===2 && d.beaches.every(count))) ||
        (d.wind!==null && !(d.wind && number(d.wind.raw) && number(d.wind.swell)))) return false;
    return ['near','wind','paired'].every(k => {
      const check=d.checks[k];
      return check && [check.empty,check.late,check.missing].every(count) && (check.next===null || isDay(check.next)) &&
        (d.live[k]===null || scoreOK(d.live[k])) && (k==='wind' || scoreOK(d.replay[k]));
    });
  }
  if (typeof document==='undefined') {
    module.exports = {valid,reading,dateAt};
    return;
  }
  const $ = id => document.getElementById(id);
  let data = JSON.parse($('opening').textContent);
  let index=0, replay=false, failed=false;
  const plot=$('plot');
  let chartX = [];
  function chart() {
    const w=plot.clientWidth, h=plot.clientHeight;
    if (!w || !h) return;
    const left=w<450?19:26, right=w-44, top=14, floor=h-45;
    const raw=data.raw, a=data.offsets;
    const v=[...raw.flatMap((r,i)=>[r,r+a[i<4?0:1]]),raw[4]+a[0]];
    const min=Math.min(...v), max=Math.max(...v);
    const step=[0.05,0.1,0.15,0.2,0.25,0.5,1,1.5,2,3,5,10,20].find(k=>k*3>=max-min) || 40;
    const base=Math.floor((min-0.0001)/step)*step;
    const ticks=Math.max(3,Math.ceil((max-base+0.0001)/step));
    const x=i=>left+i*(right-left)/8;
    const y=n=>floor-(n-base)*(floor-top)/(step*ticks);
    const f=n=>fmt(n,2);
    const points=(i,j,off)=>raw.slice(i,j+1).map((n,k)=>f(x(i+k))+','+f(y(n+off))).join(' ');
    chartX=raw.map((_,k)=>x(k));
    let svg='<defs><linearGradient id="water" x1="0" x2="0" y1="0" y2="1">'+
      '<stop stop-color="#26d9c8" stop-opacity=".32"/><stop offset="1" stop-color="#149eae" stop-opacity=".025"/></linearGradient>'+
      '<clipPath id="water-cut"><path d="M'+points(0,4,a[0])+' L'+points(4,8,a[1])+' V'+floor+' H'+left+'Z"/></clipPath></defs>';
    for (let i=0;i<=ticks;i++) {
      const py=f(y(base+i*step));
      svg+='<path class="grid" d="M'+left+' '+py+'H'+right+'"/><text x="'+w+'" text-anchor="end" y="'+(+py+4)+'">'+
        fmt(base+i*step,step%0.1<.00001||step%0.1>.09999?1:2)+'</text>';
    }
    svg+='<g clip-path="url(#water-cut)"><rect x="'+left+'" y="'+top+'" width="'+(right-left)+'" height="'+(floor-top)+'" fill="url(#water)"/>';
    // A faint texture stays below the data. Only the two strokes trace forecasts.
    for(let j=0;j<38;j++) {
      const u=j/38;
      let p='';
      for(let t=0;t<=100;t++) {
        const k=t/100;
        const y0=top+(floor-top)*(u+.095*Math.sin(9*k+u*4)+.035*Math.cos(15*k-u*3));
        p+=(t?'L':'M')+f(x(8*k))+','+f(y0);
      }
      svg+='<path d="'+p+'" fill="none" stroke="#4cffe6" stroke-width=".7" opacity="'+f(.14*(1-u))+'"/>';
    }
    svg+='</g><path class="baseline" d="M'+points(0,8,0)+'"/><path class="signal" d="M'+points(0,4,a[0])+' M'+points(4,8,a[1])+'"/>';
    for(let i=0;i<=8;i++) {
      const px=f(x(i)), py=f(y(reading(data,i)));
      if (i===index) svg+='<path class="cursor" d="M'+px+' '+py+'V'+floor+'"/><circle cx="'+px+'" cy="'+py+'" r="11" fill="#54efda" opacity=".2"/>';
      svg+='<circle class="'+(i===index?'chosen':'sample')+'" cx="'+px+'" cy="'+py+'" r="'+(i===index?5:3.25)+'"/>';
      if(w<440 && i%2) continue;
      const hour=dateAt(data.day,i);
      const text=(w<520?hour.toISOString().slice(11,13)+'h':hour.toISOString().slice(11,16));
      svg+='<text class="'+(i===index?'active':'')+'" x="'+px+'" y="'+(floor+21)+'" text-anchor="middle">'+text+'</text>';
      if(i%4===0) svg+='<text class="date" x="'+px+'" y="'+(floor+39)+'" text-anchor="middle">'+label(hour)+'</text>';
    }
    $('chart').setAttribute('viewBox','0 0 '+w+' '+h);
    $('chart').innerHTML=svg;
  }
  function select(i) {
    index=Math.min(8,Math.max(0,i));
    const hour=dateAt(data.day,index);
    const time=label(hour,true)+' · '+hour.toISOString().slice(11,16)+(index===8?' end':'');
    const value=fmt(reading(data,index));
    $('height').innerHTML=value+' <span>m</span>';
    $('when').textContent=time;
    $('diff').innerHTML='<strong>'+signed(data.offsets[index<4?0:1]*100)+' cm</strong> vs raw '+fmt(data.raw[index])+' m';
    plot.setAttribute('aria-valuenow',index);
    plot.setAttribute('aria-valuetext',time+', Swell '+value+' metres, raw '+fmt(data.raw[index])+' metres');
    chart();
  }
  function pick(event) {
    if(!chartX.length) return;
    const pos=event.clientX-plot.getBoundingClientRect().left;
    const i=chartX.reduce((k,x,j)=>Math.abs(x-pos)<Math.abs(chartX[k]-pos)?j:k,0);
    if(i!==index) select(i);
  }
  plot.onpointerdown=pick;
  plot.onpointermove=e=>{ if(e.pointerType==='mouse'||e.buttons) pick(e); };
  plot.onkeydown=e=>{
    const n=({ArrowLeft:index-1,ArrowDown:index-1,ArrowRight:index+1,ArrowUp:index+1,Home:0,End:8})[e.key];
    if(Number.isInteger(n)) { e.preventDefault(); select(n); }
  };
  new ResizeObserver(chart).observe(plot);

  const tests={
    near: ['waves','Offshore waves','Next-day forecast',
      'Both forecasts use the same water at the time of each satellite pass. Each measured day counts once toward the first review.'],
    paired: ['earlier','One day earlier','Two-day Swell vs next-day raw',
      'Can Swell match a forecast made a day later? We compare only passes where both forecasts cover exactly the same measurements.'],
    wind: ['wind','Airport wind','Hercílio Luz · 09:00',
      'We compare wind speed with the 09:00 airport report. Wind corrections start at zero, then update after each report.']
  };
  function details(k,r) {
    const wind=k==='wind', digits=wind?1:2, scale=wind?1:100, unit=wind?' kt':' cm';
    const measure=v=>fmt(v*scale,digits)+unit;
    const lines=['raw','swell'].map(name=>{
      const m=r[name];
      return '<tr><th scope="row">'+(name==='raw'?'Raw':'Swell')+'</th><td>'+measure(m.error)+'</td><td>'+
        signed(m.bias*scale,digits)+unit+'</td><td>'+m.misses+'</td><td>'+m.falseAlarms+'</td></tr>';
    });
    let html='<p>'+r.n+(wind?(r.n===1?' report':' reports'):(r.n===1?' satellite pass':' satellite passes'))+
      ' over '+r.days+' measured '+(r.days===1?'day':'days')+'. Bias is forecast minus observation.</p>'+
      '<table><thead><tr><th>Model</th><th>Abs. error</th><th>Bias</th><th>Misses</th><th>False alarms</th></tr></thead><tbody>'+lines.join('')+'</tbody></table>'+
      '<p>We count misses and false alarms at '+(wind?'10 kt.':'2 m.')+'</p>';
    if(r.fragile) html+='<p>Removing one day can reverse the ranking.</p>';
    if(r.recent && r.recent.length) {
      const u=wind?' kt':' m';
      html+='<h4>Latest measurements</h4><table><thead><tr><th>Local time</th><th>Raw</th><th>Swell</th><th>Observed</th></tr></thead><tbody>'+
        r.recent.map(x=>'<tr><th>'+label(x.at.slice(0,10))+' · '+x.at.slice(11,16)+'</th><td>'+fmt(x.raw,digits)+u+'</td><td>'+
          fmt(x.swell,digits)+u+'</td><td>'+fmt(x.observed,digits)+u+'</td></tr>').join('')+'</tbody></table>';
    }
    return html;
  }
  function row(k) {
    const [symbol,title,note,about]=tests[k];
    const r=(replay?data.replay:data.live)[k], c=data.checks[k];
    let right='', more='<p>'+about+'</p>';
    if(r) {
      const unit=k==='wind'?' kt':' cm', scale=k==='wind'?1:100, digits=k==='wind'?1:2;
      const delta=(r.swell.error-r.raw.error)*scale;
      right='<div class="numbers"><span>Raw <b>'+fmt(r.raw.error*scale,digits)+unit+'</b></span>'+
        '<span>Swell <b>'+fmt(r.swell.error*scale,digits)+unit+'</b></span>'+
        '<span class="'+(delta<0?'gain':delta>0?'loss':'')+'">'+(Math.abs(delta)<.5*10**(-digits)?'Even':fmt(Math.abs(delta),digits)+unit+(delta<0?' lower':' higher'))+'</span></div>';
      more+=details(k,r);
    } else {
      const text=c.late?'Data delayed':c.next?(k==='wind'?'Check ':'From ')+label(c.next):'Awaiting data';
      right='<span class="waiting">'+icon('clock')+text+'</span>';
      more+='<p>'+(k==='wind'?'The first report is checked in the evening.':'The first score depends on a satellite passing over the test area.')+'</p>';
    }
    if(!replay && (c.empty||c.late||c.missing)) {
      more+='<p>Windows without measurements '+c.empty+' · overdue '+c.late+' · missed issues '+c.missing+'.</p>';
    }
    return '<details data-test="'+k+'"><summary><span class="symbol">'+icon(symbol)+'</span><span class="test"><b>'+title+'</b><small>'+note+
      '</small></span>'+right+icon('arrow')+'</summary><div class="more">'+more+'</div></details>';
  }
  function results() {
    const n=data.live.near?.days || 0;
    $('live').setAttribute('aria-pressed',!replay);
    $('replay').setAttribute('aria-pressed',replay);
    let msg=replay?'8 Oct – 7 Nov 2026 · Historical replay · Mean absolute error':
      '<span class="track"><i style="width:'+Math.min(100,n*100/60)+'%"></i></span><span><b>'+n+' of 60</b> offshore days measured</span>';
    if(!replay && Object.values(data.live).some(Boolean)) msg+='<span class="metric">Mean absolute error</span>';
    $('status').innerHTML=msg;
    const list=(replay?['near','paired']:['near','paired','wind']).map(row).join('');
    let footer='';
    if(replay) footer='Across '+data.replay.near.n+' passes, matching the satellite location reduced raw error from '+
      fmt(data.fixed*100,1)+' to '+fmt(data.replay.near.raw.error*100,1)+' cm. The replay initialized Swell. It does not count toward the live test.';
    else if(data.passed!==null) footer=data.passed?'Swell met both criteria at the first review.':'Swell fell short at the first review.';
    $('scores').innerHTML='<div class="list">'+list+'</div>'+(footer?'<p class="conclusion">'+footer+'</p>':'');
  }
  $('live').onclick=()=>{replay=false;results();};
  $('replay').onclick=()=>{replay=true;results();};
  $('open').onclick=()=>$('method').showModal();
  $('close').onclick=()=>$('method').close();
  $('method').onclick=e=>{if(e.target===$('method')) $('method').close();};
  function freshness(){
    const time=Date.parse(data.issued);
    const old=failed || Date.now()-time>26*3600000;
    $('stamp').className=old?'old':'';
    $('stamp').textContent=(old?'Saved forecast':'Updated')+' '+label(data.issued.slice(0,10))+' · '+data.issued.slice(11,16)+' BRT';
  }
  function render(){
    freshness();
    const b=data.beaches, wind=data.wind;
    $('coast').innerHTML='<div class="morning">'+icon('clock')+label(data.day,true)+' · 09:00</div>'+
      '<div class="wind">'+icon('wind')+'Airport wind <b>'+(wind?fmt(wind.swell,1)+' kt':'Unavailable')+'</b></div>'+
      '<div class="beaches">'+icon('shore')+'<span>Modeled breakers</span>'+
      (b?'<span>Joaquina <b>'+b[0]+' cm</b></span><span>Campeche <b>'+b[1]+' cm</b></span>':'Unavailable')+'</div>';
    select(0);
    results();
  }
  async function refresh(){
    const abort=new AbortController(), timer=setTimeout(()=>abort.abort(),10000);
    try {
      const res=await fetch(feed+'?v='+Math.floor(Date.now()/300000),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:abort.signal});
      if(!res.ok) throw Error('No current forecast');
      const fresh=await res.json();
      if(!valid(fresh) || fresh.issued<data.issued) throw Error('Invalid forecast');
      failed=false;
      const same=JSON.stringify(fresh)===JSON.stringify(data);
      data=fresh;
      if(!same) render();
    } catch {failed=true;}
    finally {clearTimeout(timer); freshness();}
  }
  render();
  refresh();
  setInterval(()=>{if(!document.hidden) refresh();},300000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) refresh();});
})();
