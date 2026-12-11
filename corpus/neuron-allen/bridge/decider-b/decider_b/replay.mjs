// SPDX-License-Identifier: MIT
import { createHash } from 'node:crypto';
import { ZERO, ONE, PICO, decimal, binary64, bits64, floor, ceil } from './rational.mjs';

export class Resources extends Error {}
class Straddle extends Error {}

export function model(config, dt, parsed) {
  const read = s => parsed ? binary64(decimal(s)) : decimal(s);
  const reciprocal = read(config.R_input).inv();
  const conductance = (parsed ? binary64(reciprocal) : reciprocal).mul(read(config.coeffs.G));
  const capacitance = read(config.C).mul(read(config.coeffs.C));
  const interval = parsed ? binary64(dt) : dt;
  return {
    factor: ONE.sub(interval.mul(conductance).div(capacitance)),
    conductance, capacitance, dt: interval, el: read(config.El),
    initial: read(config.init_voltage),
    threshold: read(config.th_inf).mul(read(config.coeffs.th_inf)),
    cut: decimal(config.spike_cut_length).integer(),
  };
}
function exactRun(p, segments, inclusive, precision, deadline) {
  const scale = 1n << BigInt(precision);
  const box = q => [floor(q.n*scale,q.d),ceil(q.n*scale,q.d)];
  const theta = p.threshold.n*scale;
  if (p.factor.cmp(ZERO) < 0 || p.factor.cmp(ONE) >= 0 ||
      p.initial.cmp(p.threshold) >= 0 || ZERO.cmp(p.threshold) >= 0) {
    throw new Error('Initial state or Euler factor outside the monotone GLIF1 contract');
  }
  const powers = new Map([[0,[scale,scale]],[1,box(p.factor)]]);
  function power(k) {
    if (powers.has(k)) return powers.get(k);
    const half = power(Math.floor(k/2));
    let lo = floor(half[0]*half[0],scale), hi = ceil(half[1]*half[1],scale);
    if (k % 2) {
      lo = floor(lo*powers.get(1)[0],scale);
      hi = ceil(hi*powers.get(1)[1],scale);
    }
    const value = [lo,hi];
    powers.set(k,value);
    return value;
  }
  function above([lo,hi]) {
    const lower = lo*p.threshold.d, upper = hi*p.threshold.d;
    if (inclusive ? lower >= theta : lower > theta) return true;
    if (inclusive ? upper < theta : upper <= theta) return false;
    throw new Straddle();
  }
  let state = box(p.initial), next = 0;
  const steps = [];
  for (const {start,end,current} of segments) {
    if (Date.now() >= deadline) throw new Resources('Wall-time budget reached');
    next = Math.max(next,start);
    if (next >= end) continue;
    const steady = box(p.el.add(current.div(p.conductance)));
    // Product with a nonnegative interval. Bounds include all dependence
    // between the two appearances of the steady state in the closed form.
    function after(k) {
      const [pl,ph] = power(k);
      const l = state[0] - steady[1], h = state[1] - steady[0];
      return [steady[0]+floor(l*(l<0n ? ph : pl),scale),
              steady[1]+ceil(h*(h<0n ? pl : ph),scale)];
    }
    while (next < end) {
      if (Date.now() >= deadline) throw new Resources('Wall-time budget reached');
      const count = end-next;
      const tail = after(count);
      // With 0 <= factor < 1 the exact segment is monotone, and the
      // starting state is already known to be below (or at) threshold.
      if (!above(tail)) {
        state = tail;
        next = end;
        break;
      }
      let low = 0, high = count;
      while (high-low > 1) {
        const mid = Math.floor((low+high)/2);
        if (above(after(mid))) high = mid;
        else low = mid;
      }
      const spike = next+high-1;
      steps.push(spike);
      next = spike+p.cut+1;
      state = [0n,0n];
    }
  }
  return {steps, precisionBits: precision};
}
export function exactReplay(p, segments, deadline, inclusive = false) {
  for (let precision=96; precision <= 6144; precision*=2) {
    try { return exactRun(p,segments,inclusive,precision,deadline); }
    catch (error) { if (!(error instanceof Straddle)) throw error; }
  }
  throw new Resources('Threshold still straddled after dyadic refinement through 6144 bits');
}
export function metadataArm(config, meta, deadline) {
  const dt = decimal(config.dt);
  const duration = decimal(meta.stimulus_duration_s).div(dt);
  const end = Number(ceil(duration.n,duration.d));
  const current = decimal(meta.stimulus_amplitude_pA).div(PICO);
  const p = {...model(config,dt,false), initial: ZERO};
  return {...exactReplay(p,[{start:0,end,current}],deadline), end, dt, current};
}

export function wordOfFloat64(value) {
  const u = bits64(value);
  const sign = 1n<<63n, magnitude = u & (sign-1n);
  if ((magnitude >> 52n) === 2047n) throw new Error('Non-finite binary64 decision operand');
  return (u & sign) ? -magnitude : magnitude;
}
export function roundedReplay(config, samples, rate, inclusive = false) {
  const g = 1.0 / Number(config.R_input), cg = Number(config.coeffs.G);
  const c = Number(config.C), cc = Number(config.coeffs.C);
  const dt = 1.0 / (1.0 * rate), el = Number(config.El);
  const threshold = wordOfFloat64(Number(config.coeffs.th_inf)*Number(config.th_inf));
  const cut = Number(config.spike_cut_length);
  let v = Number(config.init_voltage);
  const steps = [];
  const voltage = new Float64Array(samples.length).fill(NaN);
  for (let i=0; i<samples.length;) {
    const inj = Math.fround(samples[i]);
    const sum = inj + 0.0;
    const leak = (g * cg) * (v - el);
    const difference = sum - leak;
    const delta = (difference * dt) / (c * cc);
    v = v + delta;
    const exactWord = wordOfFloat64(v);
    if (inclusive ? exactWord >= threshold : exactWord > threshold) {
      steps.push(i);
      v = 0.0;
      if (i+cut < samples.length) voltage[i+cut] = v;
      i += cut+1;
    } else {
      voltage[i] = v;
      i++;
    }
  }
  return {steps, voltageSha256LE: hashLittleEndian(voltage)};
}
export function hashLittleEndian(array) {
  if (new Uint8Array(new Uint16Array([1]).buffer)[0] !== 1) throw new Error('Little-endian host required for digest');
  return createHash('sha256').update(Buffer.from(array.buffer,array.byteOffset,array.byteLength)).digest('hex');
}
export const inWindow = (steps,w) => {
  const start = BigInt(w.start), end = BigInt(w.end);
  return steps.filter(i => BigInt(i) >= start && BigInt(i) < end);
};
export function partition(run,w) {
  const inside = inWindow(run.steps,w);
  return {
    count: inside.length, steps: inside,
    before: run.steps.filter(i => i < w.start), after: run.steps.filter(i => i >= w.end),
    ...(run.precisionBits ? {precisionBits:run.precisionBits} : {}),
    ...(run.voltageSha256LE ? {voltageSha256LE:run.voltageSha256LE} : {}),
  };
}
export function ladderPredicate(left,right,countsOnly = false) {
  return BigInt(left.count) === BigInt(right.count) &&
    (countsOnly || left.steps.every((step,i) => BigInt(step) === BigInt(right.steps[i])));
}
