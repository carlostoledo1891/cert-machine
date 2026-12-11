// SPDX-License-Identifier: MIT
/*
1. B0 checks both Experiment channels against the maximal constant run containing i0. Indices are zero-based and window ends are exclusive. NWB subject_id and session_id supply donor_id and ephys_result_id as labeled by their attributes.
2. B1 uses the written pA amplitude and its last decimal place, includes equality at half a unit, and merges the two readings only when both conversion factors equal one throughout the file.
3. E0 uses onset-relative configuration steps and ceil(duration/dt). E1 uses exact decimals and 1/rate. Both use strict threshold tests and the configured cut in whole steps.
4. E2 rounds config literals, then 1/R_input and native dt, to nearest-even binary64 and evaluates the dynamics exactly. The fixed-byte 1.0 pipeline label and the SDK fallback both select the original float32 array (glif_neuron.py 133–135, nwb_data_set.py 96–109, 147–153, 203–230, simulate_neuron.py 117–120).
5. Exact arms bracket powers of the rational Euler factor on a dyadic grid, bisect the first crossing on monotone constant segments, and carry the endpoint enclosure across segments. An undecided comparison restarts the sweep at higher precision.
6. R starts at sample zero, adds the zero after-spike sum to the float32 injection, preserves each binary64 operation, compares the resulting bits exactly, resets to zero, and resumes at spike index + cut + 1 (glif_neuron_methods.py 157–164, 354–367, 388–415, glif_neuron.py 297–301, 358–365, 383–395, 405–432, 439–449, simulate_neuron.py 63–70, 117–120).
7. B3 compares native spike indices in W and reports outside spikes separately. For B3(a), the first differing grid event is located in exact elapsed time from onset because the grids differ.
8. D0 and D1 each start armed, use the preceding sample even at the left edge, and rearm strictly below −0.030 V. Allen times use the half-open interval starting at i0/rate. B5 count deficits are witnessed at the last included sample.
9. B6 reports signed model-minus-D0 and zero-minus-D0 errors. Its computational verdict concerns those measurements alone.
10. Control 2 applies both changes together to each observed W, with one fixture spike at its original last step. It guards B2 and the in-window counts in B3, B5 and B6. B0 and B1 inspect the stimulus run directly, and B4 checks the full array.
11. Control 1 challenges B1(b) and its dependent items per file. Control 3 guards model decisions in B3 and B6. Control 4 guards detector results in B5 and B6 and replaces 1 ms at the null-window midpoint with exact +0.040 V. Control 5 guards all items and flips one bit in the digest input stream.
12. Each verdict is decider B’s result pending independent agreement. Refusals retain available measurements and the underlying predicate result, with the blocking rule recorded separately.
*/
import { readFile, writeFile, mkdir, rename, rm, realpath } from 'node:fs/promises';
import { join } from 'node:path';
import { verifyInputs, InputError, amendment2Pins } from './pins.mjs';
import { ZERO, decimal, jsonWithNumberText } from './rational.mjs';
import { fileInfo, readSweep, readingsFor, required, MissingData } from './nwb.mjs';
import { row, refused, withhold, unitRows, afterB1, decideSweep } from './items.mjs';
import { unitControl, windowControl, thresholdControl, spikeControl, tamperControl, tamperFile } from './controls.mjs';

const specimens = [
  {species:'human',id:488386504,model:500862514,nwb:618225494,numbers:[43,35,42]},
  {species:'mouse',id:479492800,model:480068523,nwb:496573484,numbers:[40,31,38]},
];
function optionsFrom(args) {
  const options = {};
  for (let i=0;i<args.length;i++) {
    if (args[i]==='--control-5-probe') { options.probe=true; continue; }
    const arg = args[i];
    if (!['--inputs','--data','--out','--amendment'].includes(arg) || !args[i+1]) throw new Error('Expected --inputs DIR --data DIR --out DIR or --amendment 2');
    options[arg.slice(2)] = args[++i];
  }
  if (options.amendment !== undefined) {
    if (options.amendment !== '2' || options.probe) throw new Error('Expected --amendment 2 for the window control alone');
    options.inputs ??= 'inputs';
    options.out ??= 'out_b_rev2';
  } else if (!options.inputs || !options.data || !options.out) throw new Error('Expected --inputs DIR --data DIR --out DIR');
  return options;
}
function checkConfig(c) {
  const names = {AScurrent_dynamics_method:'none',AScurrent_reset_method:'none',voltage_dynamics_method:'linear_forward_euler',
    voltage_reset_method:'zero',threshold_dynamics_method:'inf',threshold_reset_method:'inf'};
  for (const [method,name] of Object.entries(names)) required(c[method]?.name===name,'Unexpected GLIF1 method '+method);
  required(c.init_AScurrents.every(x=>decimal(x).cmp(ZERO)===0),'Unexpected initial after-spike current');
}
async function processFile(h,spec,options,hashes,rows,deadline) {
  const nwbName = 'nwb-'+spec.nwb+'.nwb';
  const {sweeps:metadata,specimen_id,species} = JSON.parse(await readFile(join(options.inputs,'sweeps','sweeps-'+spec.id+'.json'),'utf8'));
  required(specimen_id===spec.id && species===spec.species,'Sweep metadata specimen mismatch');
  const cfg = jsonWithNumberText(await readFile(join(options.inputs,'configs','neuron_config-'+spec.model+'.json'),'utf8'));
  checkConfig(cfg);
  const file = new h.File(join(options.data,nwbName),'r');
  try {
    const sweeps = spec.numbers.map((number,k)=>{
      const s = {specimen:spec.id,number,role:['null','onset','clear'][k]};
      const meta = metadata.find(m=>m.sweep_number===number);
      try {
        required(meta?.stimulus_name==='Long Square','Selected sweep metadata missing');
        const base = fileInfo(file,'data/'+nwbName,hashes['data/'+nwbName].sha256,spec.id);
        Object.assign(base,{species:spec.species,model:spec.model,role:s.role});
        Object.assign(s,readSweep(file,base,meta,cfg));
        rows.push(row(s,'B0',true,s.info));
      } catch(e) {
        if (!(e instanceof MissingData)) throw e;
        s.failure = e.message;
        rows.push(refused(s,'B0','data',e.message));
      }
      return s;
    });
    const readings = readingsFor(sweeps.map(s=>s.failure ? null : s));
    const units = sweeps.flatMap(s=>unitRows(s,readings));
    rows.push(...units);
    const passing = readings.filter(r=>units.filter(u=>u.item==='B1(b)' && u.reading===r)
      .every(u=>u.verdict==='CERTIFIED'));
    const reading = passing.length===1 ? passing[0] : null;
    for (const s of sweeps) {
      const issue = s.failure || (!reading ? 'B1(b) did not select exactly one file reading' :
        s.window.current.cmp(ZERO)===0 ? 'The step at i0 is zero' : null);
      if (issue) {
        rows.push(...afterB1(s.role).map(item=>refused(s,item,s.failure?'data':'statement',issue)));
      } else {
        rows.push(...decideSweep(s,reading,deadline));
      }
    }
    const validation = rows.find(r=>r.specimen===spec.id && r.item==='B5(a)');
    if (validation.verdict==='REFUTED') {
      for (const r of rows.filter(r=>r.specimen===spec.id && ['B5(b)','B5(c)'].includes(r.item))) {
        withhold(r,'control','B5(a) detector validation failed on the clear sweep');
      }
    }
    return {...spec,sweeps,reading,candidates:readings};
  } finally {
    file.close();
  }
}
function applyControls(rows,controls) {
  const guarded = (id,item) => {
    switch (id) {
      case 1: return item==='B1(b)' || /^B[2-6]/.test(item);
      case 2: return /^B[2356]/.test(item);
      case 3: return /^B[36]/.test(item);
      case 4: return /^B[56]/.test(item);
      case 5: return true;
      default: throw new Error('Unknown control');
    }
  };
  for (const c of controls.filter(c=>!c.fired)) {
    for (const r of rows) {
      const local = Array.isArray(c.observed) ? c.observed.find(o=>o.specimen===r.specimen) : null;
      if (local?.fired || !guarded(c.id,r.item)) continue;
      // A missing prerequisite already has a sealed data/statement refusal.
      // Preserve the B1 tests used to establish an absent reading of record.
      if (local?.unavailable && r.item==='B1(b)') continue;
      withhold(r,'control','Required red control '+c.id+' did not fire');
    }
  }
}
function measuredIntegers(key,value) {
  // Quantities and step lists use exact base-10 text. Precision descriptors
  // remain JSON integers and Q.toJSON gives rational quantities their scale.
  return typeof value==='number' && Number.isInteger(value) && !['decimalPlaces','decimalPlacesInMetadata','precisionBits'].includes(key)
    ? String(value) : value;
}
async function writeAtomically(path,data) {
  const temp = path+'.'+process.pid+'.tmp';
  try { await writeFile(temp,data); await rename(temp,path); }
  finally { await rm(temp,{force:true}); }
}
const pretty = x => JSON.stringify(x,null,2)+'\n';
function notes(readings,results,controls,files,manifest) {
  const measurements = files.flatMap(f=>f.sweeps.map(s=>{
    const b = results.find(r=>r.specimen===f.id && r.sweep===s.number && r.item==='B6');
    const v = b.values;
    return '| '+[f.species,s.number,s.role,v.E1??'—',v.D0??'—',s.detector?.d1.length??'—',s.meta?.num_spikes??'null',v.signedError??'—',v.zeroPredictorError??'—'].join(' | ')+' |';
  }));
  const objections = [...new Set(results.flatMap(r=>(r.reasons||[]).map(reason=>r.refusedKind+' — '+reason)))];
  return [
    '# Decider B','',
    '`node decider_b/decider_b.mjs --inputs inputs --data data --out out_b`','',
    'The run took '+manifest.wallMilliseconds+' ms. It started at '+manifest.startedUTC+' and ended at '+manifest.endedUTC+'.',
    'Node '+manifest.node+' used h5wasm '+manifest.h5wasm+' with HDF5 '+manifest.hdf5+'.','',
    '## Readings','',...readings,'',
    '## Outcomes','',
    ...files.map(f=>'- '+f.species+' '+f.id+' has reading of record '+(f.reading??'undecided')+'.'),
    '', '| Species | Sweep | Role | E1 | D0 | D1 | Allen metadata | E1 − D0 | Zero − D0 |',
    '|---|---:|---|---:|---:|---:|---:|---:|---:|',...measurements,'',
    'These are the computed measurements before the required controls are applied. The final verdict and any earlier predicate result are recorded separately in `out_b/results.json`.','',
    '## Controls and refusals','',
    ...controls.map(c=>'- Control '+c.id+' '+(c.fired?'fired.':'did not fire.')),
    '',...objections.map(o=>'- '+o+'.'),'',
    ...(!controls[1].fired ? ['In the control 2 trials the planted spike is at the original inclusive last index. Both altered B2 predicates are false. The altered window retains that index, so both counts are one on every sweep. The guarded items are B2, B3, B5 and B6.',''] : []),
    'A joint verdict requires the separate decider comparison. The observed SDK job is outside this run.','',
    '## Output conventions','',
    'JSON result values use base-10 strings with zero fractional places for integer measurements and step lists. Rational objects give a reduced fraction, a decimal and its number of places. A repeating decimal is truncated and labeled. Array indices start at zero. Native step lists are absolute sweep indices, and E0 lists use the configuration grid from onset. The before and after lists contain spikes outside the counting window.','',
    'The source tree in `decider_b/` is MIT-licensed. The recordings stay in `data/` under their original terms.','',
  ].join('\n');
}

async function runAmendment2(options,start) {
  const baseline = 'out_b';
  const hashes = await verifyInputs({inputs:options.inputs,out_b:baseline},undefined,amendment2Pins);
  const rows = JSON.parse(await readFile(join(baseline,'results.json'),'utf8'));
  const prior = JSON.parse(await readFile(join(baseline,'inputs.json'),'utf8'));
  const files = specimens.map(({id,numbers})=>({
    id,reading:prior.readingsOfRecord.find(r=>r.specimen===id).reading,
    sweeps:numbers.map(number=>{
      const {values} = rows.find(r=>r.specimen===id && r.sweep===number && r.item==='B0' && r.verdict==='CERTIFIED');
      return {number,i0:Number(values.i0),L:Number(values.L),
        window:{start:Number(values.window.start),end:Number(values.window.end)}};
    }),
  }));
  const control = windowControl(files,2);
  await mkdir(options.out,{recursive:true});
  if (await realpath(options.out) === await realpath(baseline)) throw new Error('Amendment 2 requires a separate output directory');
  await writeAtomically(join(options.out,'controls.json'),pretty([control]));
  const end = Date.now();
  const manifest = {revision:2,amendment:2,controlsRun:[2],files:hashes,node:process.version,
    windowSource:'Revision-1 B0 window, i0 and L in out_b/results.json',
    revision1Reader:{h5wasm:prior.h5wasm,hdf5:prior.hdf5},hdf5Opened:false,
    startedUTC:new Date(start).toISOString(),endedUTC:new Date(end).toISOString(),wallMilliseconds:end-start};
  await writeAtomically(join(options.out,'inputs.json'),pretty(manifest));
  process.stdout.write('Amendment 2: control 2 '+(control.fired ? 'fired' : 'did not fire')+'.\n');
}

async function main() {
  const start = Date.now();
  const deadline = start+4*60*60*1000;
  const options = optionsFrom(process.argv.slice(2));
  if (options.amendment==='2') return runAmendment2(options,start);
  const tamper = (path,offset,chunk) => {
    if (path===tamperFile && offset===0) chunk[0] ^= 1;
    return chunk;
  };
  const hashes = await verifyInputs(options,options.probe ? tamper : undefined);
  if (options.probe) {
    // Any return through this point means the tamper control failed.
    process.stderr.write(JSON.stringify({stage:'passed-preflight'})+'\n');
    return;
  }
  const pkg = JSON.parse(await readFile(new URL('./node_modules/h5wasm/package.json',import.meta.url),'utf8'));
  if (pkg.version!=='0.11.1' || Number(process.versions.node.split('.')[0])<20) throw new Error('Reader or Node version mismatch');
  const {default:h} = await import('h5wasm/node');
  const lib = await h.ready;
  // Read the compiled HDF5 runtime's own version banner from linear memory
  // before opening a data file. File-format bounds are a different property.
  const banner = Buffer.from(lib.HEAPU8.buffer).toString('latin1').match(/HDF5 library version: (\d+\.\d+\.\d+(?:-[a-zA-Z0-9.]+)?)/);
  if (!banner) throw new Error('HDF5 runtime version banner unavailable');
  const rows = [], files = [];
  for (const spec of specimens) files.push(await processFile(h,spec,options,hashes,rows,deadline));
  const controls = [unitControl(files,deadline),windowControl(files),thresholdControl(deadline),spikeControl(files),tamperControl(options)];
  applyControls(rows,controls);
  const results = rows.map(r=>({...r,values:JSON.parse(JSON.stringify(r.values,measuredIntegers))}));
  const source = await readFile(new URL('./decider_b.mjs',import.meta.url),'utf8');
  const readings = source.slice(source.indexOf('/*')+2,source.indexOf('*/')).trim().split('\n');
  await mkdir(options.out,{recursive:true});
  await writeAtomically(join(options.out,'results.json'),pretty(results));
  await writeAtomically(join(options.out,'controls.json'),pretty(controls));
  const end = Date.now();
  const manifest = {files:hashes,h5wasm:pkg.version,hdf5:banner[1],hdf5VersionEvidence:banner[0],node:process.version,
    startedUTC:new Date(start).toISOString(),endedUTC:new Date(end).toISOString(),wallMilliseconds:end-start,
    wallLimitSeconds:14400,readingsOfRecord:files.map(f=>({specimen:f.id,reading:f.reading})),
    arithmetic:'All scientific quantities outside R use exact BigInt rationals or directed dyadic bounds. R compares the exact order of its finite binary64 words.'};
  await writeAtomically(join(options.out,'inputs.json'),pretty(manifest));
  await writeAtomically('README-B.md',notes(readings,results,controls,files,manifest));
  process.stdout.write('Completed '+rows.length+' item readings and '+controls.length+' red controls.\n');
}
main().catch(e=>{
  if (e instanceof InputError) {
    process.stderr.write(JSON.stringify({stage:'preflight',refusedKind:'data',file:e.file,details:e.details})+'\n');
    process.exitCode=2;
  } else {
    process.stderr.write(e.name+': '+e.message+'\n');
    process.exitCode=1;
  }
});
