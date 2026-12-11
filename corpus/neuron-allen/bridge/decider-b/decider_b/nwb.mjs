// SPDX-License-Identifier: MIT
import { Q, ZERO, ONE, PICO, decimal, from32, from64, from64Bits } from './rational.mjs';

export class MissingData extends Error {}
export function required(condition, message) {
  if (!condition) throw new MissingData(message);
}
function dataset(file,path) {
  const obj = file.get(path);
  required(obj && 'dtype' in obj,'Unreadable dataset '+path);
  return obj;
}
function attr(obj,key,type) {
  const a = obj.attrs[key];
  required(a && (!type || a.dtype === type),'Missing or unexpected '+key+' at '+obj.path);
  return a.value;
}
function wordView(samples) {
  required(samples instanceof Float32Array,'Expected float32 samples');
  return new Uint32Array(samples.buffer,samples.byteOffset,samples.length);
}
function canonical(word) {
  return word === 0x80000000 ? 0 : word;
}
function runs(words) {
  const all = [];
  let start = 0;
  while (start < words.length) {
    const word = canonical(words[start]);
    let end = start+1;
    while (end < words.length && canonical(words[end]) === word) end++;
    all.push({start,end,current:from32(word)});
    start = end;
  }
  return all;
}
export function fileInfo(file, nwbName, fileHash, id) {
  const get = path => dataset(file,path);
  const donor = get('/general/subject/description');
  const session = get('/general/session_id');
  const specimen = get('/general/aibs_specimen_id').value;
  required(specimen === String(id),'NWB specimen ID mismatch');
  required(attr(donor,'comments').includes('donor_id') && attr(session,'comments').includes('ephys_result_id'),'Undeclared ID mapping');
  const gen = get('/general/generated_by');
  return {file:nwbName,sha256:fileHash,specimen,donorId:attr(donor,'subject_id'),ephysResultId:session.value,
    generatedBy:gen.value,generatedByType:gen.dtype};
}

export function readSweep(file,base,meta,config) {
  const n = meta.sweep_number;
  const sweep = '/epochs/Sweep_'+n, experiment = '/epochs/Experiment_'+n;
  const paths = ['/general/generated_by'];
  const get = path => { paths.push(path); return dataset(file,path); };
  const st = get(sweep+'/stimulus/timeseries/data'), resp = get(sweep+'/response/timeseries/data');
  const clock = get(sweep+'/stimulus/timeseries/starting_time');
  const epoch = path => {
    const start = get(path+'/idx_start').value, count = get(path+'/count').value;
    required(Number.isSafeInteger(start) && Number.isSafeInteger(count) && start>=0 && count>=0,'Invalid epoch at '+path);
    return {start,count,end:start+count};
  };
  const sweepEpoch = epoch(sweep+'/stimulus');
  const stimEpoch = epoch(experiment+'/stimulus'), respEpoch = epoch(experiment+'/response');
  const analysis = get('/analysis/spike_times/Sweep_'+n);
  required(st.dtype === '<f' && resp.dtype === '<f','Expected float32 datasets');
  required(st.shape?.length === 1 && resp.shape?.length === 1 && st.shape[0] === resp.shape[0],'Unequal or invalid array shapes');
  required(analysis.dtype === '<d' || analysis.dtype === '<f','Unknown spike time dtype');
  const nativeRate = attr(clock,'rate','<d'), rate = from64(nativeRate);
  const stimConv = from64(attr(st,'conversion','<d')), respConv = from64(attr(resp,'conversion','<d'));
  required(rate.cmp(ZERO)>0 && stimConv.cmp(ZERO)>0 && respConv.cmp(ZERO)>0,'Invalid rate or conversion');
  const stimulusUnit = attr(st,'unit'), responseUnit = attr(resp,'unit');
  const samples = st.value, words = wordView(samples);
  const segments = runs(words);
  const i0 = decimal(meta.stimulus_start_s).mul(rate).integer();
  const L = decimal(meta.stimulus_duration_s).mul(rate).integer();
  required(i0>=0 && i0<samples.length && L>=0,'Metadata window outside array');
  // Both conversion factors are positive. Multiplication is injective, so
  // both candidate readings have the same maximal equality classes.
  const window = segments.find(s => s.start<=i0 && i0<s.end);
  for (const e of [stimEpoch,respEpoch]) {
    required(BigInt(e.start)<=BigInt(window.start) && BigInt(e.end)>=BigInt(window.end),'Experiment epoch does not cover W');
  }
  required(sweepEpoch.start===0,'SDK requires the full sweep to start at zero');
  const dt = rate.inv();
  const info = {...base,paths,stimulusType:st.dtype,responseType:resp.dtype,analysisType:analysis.dtype,
    stimulusLength:st.shape[0],responseLength:resp.shape[0],stimulusUnit,responseUnit,stimConv,respConv,
    rateHz:rate,deltaSeconds:dt,configDtSeconds:decimal(config.dt),sweepEpoch,stimEpoch,respEpoch,
    i0,L,window:{start:window.start,end:window.end,count:window.end-window.start}};
  return {meta,config,info,rate,nativeRate,dt,i0,L,window,samples,words,segments,response:resp,analysis,stimConv,respConv};
}
export function readingsFor(sweeps) {
  return sweeps.every(s => s && s.stimConv.cmp(ONE)===0 && s.respConv.cmp(ONE)===0)
    ? ['R-SI = R-conv'] : ['R-SI','R-conv'];
}
export const stimFactor = (s,reading) => reading==='R-conv' ? s.stimConv : ONE;
export const respFactor = (s,reading) => reading==='R-conv' ? s.respConv : ONE;

export function amplitude(s,factor) {
  const written = s.meta.stimulus_amplitude_pA;
  const d = (written.split('.')[1] || '').length;
  const tolerancePA = new Q(1n,2n*10n**BigInt(d));
  const stepA = s.window.current.mul(factor), stepPA = stepA.mul(PICO), metadataPA = decimal(written);
  const differencePA = stepPA.sub(metadataPA).abs();
  return {passes:differencePA.cmp(tolerancePA)<=0,values:{sample:s.i0,stepA,stepPA,metadataTextPA:written,
    metadataPA,decimalPlacesInMetadata:d,differencePA,tolerancePA}};
}
export function allEqual(s) {
  const target = canonical(s.words[s.i0]);
  for (let i=s.window.start; i<s.window.end; i++) {
    if (canonical(s.words[i]) !== target) return i;
  }
  return null;
}
export function bounds(w,i0,L) {
  return {startMatches:BigInt(w.start)===BigInt(i0),lengthMatches:BigInt(w.end)-BigInt(w.start)===BigInt(L)+1n};
}

export const levels = {D0:ZERO,D1:decimal('-0.020'),rearm:decimal('-0.030')};
export function detect(words,w,factor,level,plant) {
  let armed = true;
  const steps = [], states = new Map();
  const state = q => ({below:q.cmp(level)<0,rearm:q.cmp(levels.rearm)<0});
  const planted = plant && state(plant.value);
  function at(i) {
    if (plant && i>=plant.start && i<plant.end) return planted;
    const word = words[i];
    if (!states.has(word)) states.set(word,state(from32(word).mul(factor)));
    return states.get(word);
  }
  const begin = Math.max(1,w.start);
  if (begin>=w.end) return steps;
  let previous = at(begin-1);
  for (let i=begin; i<w.end; i++) {
    const here = at(i);
    if (previous.rearm) armed = true;
    if (armed && previous.below && !here.below) {
      steps.push(i);
      armed = false;
    }
    previous = here;
  }
  return steps;
}
export function detectors(s,reading) {
  const words = wordView(s.response.value);
  const factor = respFactor(s,reading);
  const d0 = detect(words,s.window,factor,levels.D0);
  const d1 = detect(words,s.window,factor,levels.D1);
  return {words,factor,d0,d1};
}
export function allenCount(s) {
  const array = s.analysis.value;
  const lower = new Q(BigInt(s.i0)).mul(s.dt);
  const upper = new Q(BigInt(s.i0)+BigInt(s.window.end)-BigInt(s.window.start)).mul(s.dt);
  // Empty, simple float datasets can be returned as null by some readers.
  if (s.analysis.shape[0]===0) return {count:0,lower,upper};
  required(array instanceof Float64Array || array instanceof Float32Array,'Unreadable Allen spike time values');
  const wide = array instanceof Float64Array;
  const words = wide ? new BigUint64Array(array.buffer,array.byteOffset,array.length) : wordView(array);
  let count = 0;
  for (const word of words) {
    const t = wide ? from64Bits(word) : from32(word);
    if (t.cmp(lower)>=0 && t.cmp(upper)<0) count++;
  }
  return {count,lower,upper};
}
export const clearMatches = (d0,metadata,analysis) => metadata!==null && BigInt(d0)===BigInt(metadata) && BigInt(d0)===BigInt(analysis);
export const nullMatches = d0 => BigInt(d0)===0n;
