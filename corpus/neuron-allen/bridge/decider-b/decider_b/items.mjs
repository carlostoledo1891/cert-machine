// SPDX-License-Identifier: MIT
import { Q, ZERO, ONE, decimal, from32, binary64 } from './rational.mjs';
import { allEqual, amplitude, bounds, stimFactor, detectors, levels, allenCount, clearMatches, nullMatches } from './nwb.mjs';
import { model, exactReplay, metadataArm, roundedReplay, partition, hashLittleEndian, ladderPredicate, Resources } from './replay.mjs';

const statements = {
  B0:'The required objects, equal-length arrays and attributes are present, and both Experiment channels cover W.',
  'B1(a)':'Every stimulus sample in the maximal run containing i0 equals the step under this reading.',
  'B1(b)':'The file step in pA agrees with the written metadata amplitude within half a unit of its last decimal place.',
  'B1(c)':'The stored stimulus and response unit labels are Amps and Volts.',
  'B2(a)':'W begins at the metadata start index i0.',
  'B2(b)':'W contains L + 1 samples.',
  'B3(a)':'E1 and E0 have equal spike counts in their respective counting windows.',
  'B3(b)':'E1 and E2 have equal spike counts and identical native spike steps in W.',
  'B3(c)':'E2 and R have equal spike counts and identical native spike steps in W.',
  B4:'E2 holds the full float32 stimulus returned by the pinned SDK for this sweep, sample for sample.',
  'B5(a)':'On the clear sweep D0 equals both the recorded count and the in-window Allen spike-time count.',
  'B5(b)':'On the null sweep D0 counts zero spikes in W.',
  'B5(c)':'On the onset sweep D0 equals the recorded spike count in W.',
  B6:'The reported model and zero-predictor errors equal their in-window counts minus D0.',
};
const b5Item = {clear:'B5(a)',null:'B5(b)',onset:'B5(c)'};
const b3Arms = {'B3(a)':['E1','E0'],'B3(b)':['E1','E2'],'B3(c)':['E2','R']};
export const afterB1 = role => ['B2(a)','B2(b)',...Object.keys(b3Arms),'B4',b5Item[role],'B6'];

export function row(s,item,pass,values={},witness=null,reading) {
  return {item,specimen:s.specimen,sweep:s.number,...(reading ? {reading}:{}),
    verdict:pass ? 'CERTIFIED':'REFUTED',statement:statements[item],values,witness};
}
export function refused(s,item,kind,reason,values={},reading) {
  return {...row(s,item,false,values,null,reading),verdict:'REFUSED',refusedKind:kind,reasons:[reason]};
}
export function withhold(r,kind,reason) {
  if (r.verdict!=='REFUSED') {
    r.beforeRefusal = {verdict:r.verdict,...(r.witness ? {witness:r.witness}:{})};
    r.verdict = 'REFUSED';
    r.refusedKind = kind;
    r.witness = null;
    r.reasons = [];
  }
  if (!r.reasons.includes(reason)) r.reasons.push(reason);
}
export function unitRows(s,readings) {
  const rows = [];
  for (const reading of readings) {
    if (s.failure) {
      for (const item of ['B1(a)','B1(b)','B1(c)']) rows.push(refused(s,item,'data',s.failure,{},reading));
      continue;
    }
    const f = stimFactor(s,reading);
    const eq = allEqual(s);
    const {passes,values} = amplitude(s,f);
    const labels = s.info.stimulusUnit==='Amps' && s.info.responseUnit==='Volts';
    if (s.window.current.cmp(ZERO)===0) {
      rows.push(refused(s,'B1(a)','statement','The step at i0 is zero',{},reading));
    } else {
      rows.push(row(s,'B1(a)',eq===null,{...s.info.window,anchor:s.i0,stepA:values.stepA},eq===null ? null :
        {index:eq,actual:from32(s.words[eq]).mul(f),expected:values.stepA},reading));
    }
    rows.push(row(s,'B1(b)',passes,values,passes ? null : {index:s.i0,actualPA:values.stepPA,
      expectedPA:values.metadataPA,absoluteErrorPA:values.differencePA,allowedErrorPA:values.tolerancePA},reading));
    rows.push(row(s,'B1(c)',labels,{stimulusUnit:s.info.stimulusUnit,responseUnit:s.info.responseUnit},
      labels ? null : {index:s.i0,actual:[s.info.stimulusUnit,s.info.responseUnit],expected:['Amps','Volts']},reading));
  }
  return rows;
}
export function scaleSegments(s,factor) {
  return factor.cmp(ONE)===0 ? s.segments : s.segments.map(seg=>({...seg,current:seg.current.mul(factor)}));
}
function attempt(f) {
  try { return f(); } catch (e) {
    if (!(e instanceof Resources)) throw e;
    return {error:e.message};
  }
}
function runArms(s,reading,deadline) {
  const cfg = s.config;
  const e0 = attempt(()=>{
    const run = metadataArm(cfg,s.meta,deadline);
    return {...partition(run,{start:0,end:run.end}),origin:'onset',dt:run.dt,
      stimulusA:run.current,numberOfSteps:run.end};
  });
  const e1Model = model(cfg,s.dt,false), e2Model = model(cfg,s.dt,true);
  const native = (p,segments) => ({...partition(exactReplay(p,segments,deadline),s.window),origin:'full sweep',model:p});
  return {
    E0:e0,E1:attempt(()=>native(e1Model,scaleSegments(s,stimFactor(s,reading)))),
    E2:attempt(()=>native(e2Model,s.segments)),
    R:{...partition(roundedReplay(cfg,s.samples,s.nativeRate),s.window),origin:'full sweep',
      dt:binary64(s.dt),digestFormat:'contiguous little-endian binary64 voltage including NaN cuts'},
  };
}
function firstDisagreement(s,arms,left,right) {
  const a = arms[left], b = arms[right];
  // Compare actual event sets on their own clocks. Distinguish zero-based
  // input indices from elapsed time, especially when E0 uses a different dt.
  const event = (arm,step) => {
    const local = arm==='E0' ? step : step-s.i0;
    const dt = arm==='E0' ? decimal(s.config.dt) : s.dt;
    return new Q(BigInt(local)).mul(dt);
  };
  let k=0;
  for (; k<Math.min(a.count,b.count); k++) {
    if (event(left,a.steps[k]).cmp(event(right,b.steps[k]))!==0) break;
  }
  const ai=a.steps[k] ?? null, bi=b.steps[k] ?? null;
  const at=ai===null ? null : event(left,ai), bt=bi===null ? null : event(right,bi);
  const first = bt===null || (at && at.cmp(bt)<0) ? left : right;
  return {index:first===left ? ai : bi,indexArm:first,ordinal:k+1,
    elapsedSeconds:first===left ? at : bt,
    [left]:{step:ai,elapsedSeconds:at,spikeAtWitness:first===left,count:a.count},
    [right]:{step:bi,elapsedSeconds:bt,spikeAtWitness:first===right,count:b.count},
    classification:right==='E0' ? 'preprocessing' : right==='E2' ? 'preprocessing' : 'numerical decision',
    ...(right==='E0' ? {scope:'The change from metadata onset to native input includes the sampling interval, prehistory and cut duration.'} : {})};
}
function fidelity(s,reading) {
  const gen = s.info.generatedBy;
  if (!(s.info.generatedByType==='A9' && gen.length===4 && gen[2]==='version' && gen[3]==='1.0')) {
    return refused(s,'B4','fidelity','Could not establish the pinned old-file SDK branch');
  }
  const cache = new Map();
  let checked = 0;
  for (const seg of s.segments) {
    for (let i=seg.start; i<seg.end; i++) {
      const word = s.words[i];
      if (!cache.has(word)) cache.set(word,from32(word));
      const actual = cache.get(word);
      if (actual.cmp(seg.current)!==0) {
        return row(s,'B4',false,{samplesChecked:checked},{index:i,sdkFromSource:actual,E2:seg.current});
      }
      checked++;
    }
  }
  return row(s,'B4',true,{samplesChecked:checked,sourceDtype:s.info.stimulusType,E2Reading:'R-SI',
    recordReading:reading,stimulusReadingsDiffer:stimFactor(s,reading).cmp(ONE)!==0,
    stimulusSha256LE:hashLittleEndian(s.samples),digestFormat:'contiguous little-endian float32 stimulus',
    generatedBy:gen,generatedByType:s.info.generatedByType,source:'nwb_data_set.py 96–109, 125–153, 203–230'});
}
export function decideSweep(s,reading,deadline) {
  const w = s.window;
  const tests = bounds(w,s.i0,s.L);
  const results = [
    row(s,'B2(a)',tests.startMatches,{start:w.start,i0:s.i0},tests.startMatches ? null : {index:w.start,actual:w.start,expected:s.i0}),
    row(s,'B2(b)',tests.lengthMatches,{count:w.end-w.start,L:s.L,expected:s.L+1},tests.lengthMatches ? null :
      {index:Math.min(w.end,w.start+s.L+1),actual:w.end-w.start,expected:s.L+1}),
  ];
  const arms = runArms(s,reading,deadline);
  s.arms = arms;
  for (const [item,[left,right]] of Object.entries(b3Arms)) {
    const values = {[left]:arms[left],[right]:arms[right]};
    const reading = left+' / '+right;
    const error = arms[left].error || arms[right].error;
    if (error) { results.push(refused(s,item,'resources',error,values,reading)); continue; }
    const pass = ladderPredicate(arms[left],arms[right],item==='B3(a)');
    results.push(row(s,item,pass,values,pass ? null : firstDisagreement(s,arms,left,right),reading));
  }
  results.push(fidelity(s,reading));
  const d = detectors(s,reading);
  s.detector = d;
  const meta = s.meta.num_spikes;
  const allen = s.role==='onset' ? undefined : allenCount(s);
  s.allen = allen;
  const count = d.d0.length;
  const expected = s.role==='null' ? 0 : meta;
  const pass = s.role==='clear' ? clearMatches(count,meta,allen.count) :
    s.role==='null' ? nullMatches(count) : meta!==null && BigInt(count)===BigInt(meta);
  const bound = s.role==='clear' ? Math.min(meta,allen.count) : expected;
  const witness = pass ? null : {index:count>bound ? d.d0[bound] : w.end-1,
    actualD0:count,expected, ...(allen ? {allenSpikeTimeCount:allen.count} : {})};
  results.push(row(s,b5Item[s.role],pass,{D0:count,D1:d.d1.length,metadataCount:meta,
    detectorVersion:'PREREG-4 D0/D1',levelsVolts:levels,
    ...(allen ? {allenWindow:allen}:{}),window:s.info.window},witness,'D0'));
  const measure = {D0:count,metadataCount:meta,zeroPredictorCount:0,zeroPredictorError:String(-BigInt(count))};
  results.push(arms.E1.error ? refused(s,'B6','resources',arms.E1.error,measure) :
    row(s,'B6',true,{...measure,E1:arms.E1.count,signedError:String(BigInt(arms.E1.count)-BigInt(count))}));
  return results;
}
