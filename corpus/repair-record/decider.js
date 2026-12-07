/* Invert the recorded transitions. The only public input is a projected record. */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const key = JSON.stringify;
const equal = (a,b) => key(a) === key(b);

function observedKinds(record) {
  if (record.command) return [record.command];
  const [,mid,end] = record.states;
  return mid[2] !== end[2] ? ['ROUTE'] : ['SET','ADD','GUARDED'];
}

function locations(record) {
  let possible = [0,1,2];
  if (record.receipts) {
    const bad = record.receipts.map((r,i) => !equal(r.allowed,record.states[i+1]) ? i+1 : 0).filter(Boolean);
    possible = bad.length > 1 ? [] : [bad[0] || 0];
  }
  return possible.filter(f => record.known === undefined || record.known === f);
}

function calculate(record,fault,op,fallback) {
  const [start,mid,end] = record.states;
  if (fault === 0) return [...end];
  if (fault === 2) return [...mid];
  const [q,available,dest] = start;
  const d = end[0]-mid[0];
  if (op === 'ROUTE') return [q,available,available ? 'primary' : fallback];
  if (op === 'SET') return [end[0],available,dest];
  if (op === 'ADD') return [q+d,available,dest];
  if (op === 'GUARDED') return [q+(q<=mid[0] ? d : 0),available,dest];
  throw Error('Unsupported operation');
}

function decide(record,method='exact') {
  const [start,mid,end]=record.states;
  assert(record.states.length===3 && record.states.every(s=>s.length===3 && Number.isSafeInteger(s[0]) && [0,1].includes(s[1])));
  const numeric=mid[0]!==end[0] && mid[1]===end[1] && mid[2]===end[2];
  const routing=mid[1]===1 && mid[2]==='none' && end[2]==='primary' && mid[0]===end[0] && mid[1]===end[1];
  const first=(mid[0]!==start[0] && mid[1]===start[1] || mid[0]===start[0] && start[1]===0 && mid[1]===1) && mid[2]===start[2];
  if (!first || !(numeric||routing)) throw Error('Inconsistent or out-of-grammar trace');
  if (record.command && !(numeric ? ['SET','ADD','GUARDED'] : ['ROUTE']).includes(record.command)) throw Error('Command contradicts effect');
  if (record.argument !== undefined) {
    const arg={SET:end[0],ADD:end[0]-mid[0],GUARDED:[end[0]-mid[0],mid[0]],ROUTE:'primary'}[record.command];
    if (!equal(arg,record.argument)) throw Error('Wrong command argument');
  }
  const locs=locations(record);
  if (!locs.length) throw Error('Inconsistent receipts or location');
  const outcomes=new Map();
  let checks=0;
  if (method==='cautious' && !record.command && locs.includes(1)) return {status:'REFUSED',values:[],examples:[],checks,reason:'missing command'};
  for (const fault of locs) {
    let ops=observedKinds(record);
    if (method==='literal' && !record.command) ops=[routing?'LITERAL_ROUTE':'SET'];
    for (const op of ops) {
      const fallbacks=op==='ROUTE' ? (record.fallback ? [record.fallback] : ['hold','alternate']) : [null];
      for (const fallback of fallbacks) {
        const result=(op==='LITERAL_ROUTE' && fault===1) ? [start[0],start[1],end[2]] :
                     calculate(record,fault,op==='LITERAL_ROUTE'?'ROUTE':op,fallback);
        checks++;
        if (result[2]==='primary' && !result[1])
          return {status:'REFUSED',values:[],examples:[],checks,reason:'unavailable primary destination'};
        if (!outcomes.has(key(result))) outcomes.set(key(result),{fault,op,fallback,result});
      }
    }
  }
  assert(checks<=24);
  const examples=[...outcomes.values()].sort((a,b)=>key(a.result).localeCompare(key(b.result),'en'));
  return {status:examples.length===1?'CERTIFIED':'REFUSED',values:examples.map(x=>x.result),examples:examples.slice(0,2),checks};
}

if (require.main===module) {
  const input=JSON.parse(fs.readFileSync(0,'utf8'));
  const result=input.map(r=>Object.fromEntries(['exact','literal','cautious'].map(m=>[m,decide(r,m)])));
  process.stdout.write(JSON.stringify(result));
}
module.exports={decide};
