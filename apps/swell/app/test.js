'use strict';
const assert = require('node:assert/strict');
const {valid, reading, dateAt,validCamera} = require('./client.js');
const opening = require('./opening.json');
assert.ok(valid(opening));
assert.equal(opening.live.near,null);
assert.equal(opening.replay.near.days,18);
assert.equal(opening.replay.paired.swell.falseAlarms,2);
assert.equal(reading(opening,0).toFixed(2),'1.31');
assert.equal(reading(opening,4).toFixed(2),'1.15');
assert.equal(dateAt(opening.day,3).toISOString(),'2026-12-16T03:00:00.000Z');
assert.equal(dateAt(opening.day,4).toISOString(),'2026-12-16T09:00:00.000Z');
assert.equal(valid({...opening,raw:opening.raw.slice(1)}),false);
assert.equal(valid({...opening,offsets:[Infinity,0]}),false);
assert.equal(valid({...opening,wind:{raw:'6',swell:7}}),false);
assert.equal(valid({...opening,day:'2026-12-17'}),false);
assert.equal(valid({...opening,beaches:[94,'<script>']}),false);
assert.equal(valid({...opening,live:{...opening.live,wind:{}}}),false);
console.log('Swell lab · opening, dates, horizons, replay and invalid feeds checked');
const day={day:'2026-12-16',frames:[17,18],access:['ready','ready'],matched:16,observed:[125000,225000]};
const header={version:1,checked:'2026-12-16T09:10:00-03:00',next:'2026-12-17',forecast:null,
  access:['ready','ready'],days:1,paired:1,scored:0,metrics:null,recent:[day]};
function testCamera(){
  assert.ok(validCamera(header));
  assert.ok(!validCamera({...header,access:['<b>','blocked']}));
  assert.ok(!validCamera({...header,recent:[{...day,matched:14}]}));
  assert.ok(!validCamera({...header,recent:[{...day,access:['blocked','ready']}]}));
  assert.ok(!validCamera({...header,recent:[{...day,observed:[-1,123456]}]}));
  assert.ok(!validCamera({...header,scored:1}));
  assert.ok(!validCamera({...header,checked:'2026-12-16T09:09:00-03:00'},header));
  assert.ok(!validCamera({...header,recent:[{...day,observed:[0,0]}]},header));
}
const realNow=Date.now;
try{
  Date.now=()=>Date.parse('2026-12-16T10:00:00-03:00');
  testCamera();
}finally{Date.now=realNow;}
console.log('Camera feed · valid pair, blocked inputs, stale data and replacement checks passed');
