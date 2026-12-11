// SPDX-License-Identifier: MIT
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { relative } from 'node:path';
import { ONE, PICO, decimal } from './rational.mjs';
import { amplitude, bounds, detect, levels, clearMatches, nullMatches } from './nwb.mjs';
import { scaleSegments } from './items.mjs';
import { exactReplay, model, roundedReplay, inWindow, partition, ladderPredicate, Resources } from './replay.mjs';

function byFile(id,planted,expected,files,trial) {
  const observed = files.map(f=>{
    if (!f.reading || f.sweeps.some(s=>s.failure)) {
      return {specimen:f.id,fired:false,unavailable:'No complete file reading of record'};
    }
    try { return {specimen:f.id,...trial(f)}; }
    catch (e) {
      if (!(e instanceof Resources)) throw e;
      return {specimen:f.id,fired:false,unavailable:e.message};
    }
  });
  return {id,planted,expected,observed,fired:observed.every(o=>o.fired)};
}
export function unitControl(files,deadline) {
  return byFile(1,'Human uses the rejected reading. Mouse receives an extra factor of 10^12 throughout the stimulus.',
    'Every challenged B1(b) is REFUTED and each challenged clear-sweep E1 count changes.',files,f=>{
      const factor = s => f.reading==='R-SI = R-conv' ? PICO : f.reading==='R-SI' ? s.stimConv : ONE;
      const units = f.sweeps.map(s=>{
        const a = amplitude(s,factor(s));
        return {sweep:s.number,factor:factor(s),verdict:a.passes ? 'CERTIFIED':'REFUTED',...a.values};
      });
      const clear = f.sweeps.find(s=>s.role==='clear');
      if (clear.arms.E1.error) throw new Resources(clear.arms.E1.error);
      const replay = exactReplay(model(clear.config,clear.dt,false),scaleSegments(clear,factor(clear)),deadline);
      const wrong = inWindow(replay.steps,clear.window).length, original = clear.arms.E1.count;
      return {units,clearSweep:clear.number,originalCount:original,wrongCount:wrong,
        fired:units.every(u=>u.verdict==='REFUTED') && wrong!==original};
    });
}
export function windowControl(files, amendment = 1) {
  const amended = amendment === 2;
  const planted = amended
    ? 'Start W′ at i0 + 1 with L + 2 samples and place the single fixture spike at its final included index.'
    : 'Start at i0 + 1 and increase the observed W length by one. Place a single fixture spike at W’s original last index.';
  const expected = amended
    ? 'Both planted B2 statements are REFUTED and W′ counts exactly one more fixture spike than W.'
    : 'Both B2 statements are REFUTED and the fixture count changes.';
  return byFile(2,planted,expected,files,f=>{
      const trials = f.sweeps.map(s=>{
        const w = s.window;
        const length = amended ? s.L+2 : (w.end-w.start)+1;
        const changed = {start:s.i0+1,end:s.i0+1+length};
        const test = bounds(changed,s.i0,s.L);
        const fixture = [amended ? changed.end-1 : w.end-1];
        const oldCount = inWindow(fixture,w).length, newCount = inWindow(fixture,changed).length;
        return {sweep:s.number,original:{start:w.start,end:w.end},changed,lastSpike:fixture[0],oldCount,newCount,
          B2a:test.startMatches ? 'CERTIFIED':'REFUTED',B2b:test.lengthMatches ? 'CERTIFIED':'REFUTED',
          fired:!test.startMatches && !test.lengthMatches &&
            (amended ? BigInt(newCount)===BigInt(oldCount)+1n : oldCount!==newCount)};
      });
      return {trials,fired:trials.every(t=>t.fired)};
    });
}
export function thresholdControl(deadline) {
  const cfg = {R_input:'1',C:'1',El:'0',init_voltage:'0',th_inf:'1',spike_cut_length:'0',coeffs:{G:'1',C:'1',th_inf:'1'}};
  const dt = decimal('0.5'), current = ['0','2','0'];
  const segments = current.map((x,i)=>({start:i,end:i+1,current:decimal(x)}));
  const m = model(cfg,dt,true), samples = Float32Array.from(current), w = {start:0,end:3};
  const run = inclusive => {
    const e2 = partition(exactReplay(m,segments,deadline,inclusive),w);
    const r = partition(roundedReplay(cfg,samples,2,inclusive),w);
    return {E2:e2,R:r};
  };
  const strict = run(false), inclusive = run(true);
  const b3c = ladderPredicate(strict.E2,inclusive.R) ? 'CERTIFIED':'REFUTED';
  return {id:3,planted:{config:cfg,dt,current,comparison:'Replace > by >=',equalityStep:1,voltage:'1',threshold:'1'},
    expected:'Strict arms count zero. Inclusive arms count one. B3(c) comparing strict E2 to inclusive R is REFUTED.',
    observed:{strict,inclusive,B3c:b3c,witness:{index:1,E2StrictSpike:strict.E2.steps.includes(1),RInclusiveSpike:inclusive.R.steps.includes(1)}},
    fired:strict.E2.count===0 && strict.R.count===0 && inclusive.E2.count===1 && inclusive.R.count===1 && b3c==='REFUTED'};
}
export function spikeControl(files) {
  return byFile(4,'Overlay exact +0.040 V for 1 ms from the null-window midpoint and increment the clear-sweep metadata count on a separate copy.',
    'The null D0 count rises by one, the modified B5(b) is REFUTED and the modified B5(a) is REFUTED.',files,f=>{
      const s = f.sweeps.find(s=>s.role==='null'), clear = f.sweeps.find(s=>s.role==='clear');
      const start = s.window.start+Math.floor((s.window.end-s.window.start)/2);
      const end = start+decimal('0.001').mul(s.rate).integer();
      const plant = {start,end,value:decimal('0.040')};
      const originalCount = s.detector.d0.length;
      const altered = detect(s.detector.words,s.window,s.detector.factor,levels.D0,plant);
      const metaCopy = {...clear.meta,num_spikes:clear.meta.num_spikes+1};
      const b5b = nullMatches(altered.length), b5a = clearMatches(clear.detector.d0.length,metaCopy.num_spikes,clear.allen.count);
      return {nullSweep:s.number,plant,originalCount,changedCount:altered.length,changedSpikeIndices:altered,
        nullVerdict:b5b ? 'CERTIFIED':'REFUTED',clearSweep:clear.number,clearOriginalMetadata:clear.meta.num_spikes,
        clearChangedMetadata:metaCopy.num_spikes,clearD0:clear.detector.d0.length,clearAllenTimes:clear.allen.count,
        clearVerdict:b5a ? 'CERTIFIED':'REFUTED',fired:altered.length===originalCount+1 && !b5b && !b5a};
    });
}
export const tamperFile = 'data/nwb-618225494.nwb';
export function tamperControl(options) {
  const script = relative(process.cwd(),fileURLToPath(new URL('./decider_b.mjs',import.meta.url)));
  const child = spawnSync(process.execPath,[script,'--inputs',options.inputs,'--data',options.data,'--out',options.out,
    '--control-5-probe'],{encoding:'utf8'});
  let observed;
  try { observed = JSON.parse(child.stderr); }
  catch { observed = {reason:'No structured digest-stop result'}; }
  return {id:5,planted:{file:tamperFile,byteOffset:0,xor:1,storage:'Changed byte only in a transient read buffer'},
    expected:'A child invocation exits nonzero on a digest mismatch before reaching the HDF5 reader.',
    observed:{exitCode:child.status,...observed},
    fired:child.status===2 && observed.refusedKind==='data' && observed.stage==='preflight' &&
      observed.file===tamperFile && observed.details?.sha256!==observed.details?.expected};
}
