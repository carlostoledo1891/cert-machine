/* polarpar.js — the polar route of A3.2 on N worker threads: the K dyadic cells of [0, 1] are cut into N contiguous
   chunks, each worker sums its chunk in cell order, and the main thread sums the chunks in order. MIT. */
'use strict';
const { Worker, isMainThread, parentPort } = require('worker_threads');
const path = require('path');
const I = require('../../interval/interval.js');

if (!isMainThread) {
  const PO = require('./polar.js');
  parentPort.on('message', (job) => {
    try {
      const outs = job.outs.map(o => ({ m: o.m, terms: o.terms.map(([a, b, lo, hi]) => [a, b, [lo, hi]]) }));
      const spec = PO.makeSpec(job.kind, outs);
      const stats = { mid: 0, range: 0 };
      let sum = Array.from({ length: spec.nOut }, () => I.iv(0));
      for (let k = job.k0; k < job.k1; k++) {
        const enc = PO.cell1(spec, k / job.K, (k + 1) / job.K, { noRemainder: !!job.noRemainder }, stats);
        sum = sum.map((s, i) => I.add(s, enc[i]));
      }
      parentPort.postMessage({ ok: true, sum, stats });
    } catch (e) { parentPort.postMessage({ ok: false, error: String(e && e.stack || e) }); }
  });
}

/* outs: [{ m, terms: [[a, b, lo, hi]] }] */
function runPolar(kind, outs, K, nWorkers, noRemainder) {
  const t0 = Date.now();
  const n = Math.min(nWorkers, K);
  const chunks = Array.from({ length: n }, (_, i) => [Math.floor(i * K / n), Math.floor((i + 1) * K / n)]);
  return Promise.all(chunks.map(([k0, k1]) => new Promise((resolve, reject) => {
    const w = new Worker(__filename);
    w.once('message', m => { w.terminate(); m.ok ? resolve(m) : reject(new Error(m.error)); });
    w.once('error', reject);
    w.postMessage({ kind, outs, K, k0, k1, noRemainder });
  }))).then(rs => {
    let sum = rs[0].sum.map(() => I.iv(0));
    const stats = { mid: 0, range: 0 };
    for (const r of rs) { sum = sum.map((s, i) => I.add(s, r.sum[i])); stats.mid += r.stats.mid; stats.range += r.stats.range; }
    return { sum, stats, ms: Date.now() - t0 };
  });
}
module.exports = { runPolar };
