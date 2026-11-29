/* par.js — runs one F2X pass over the box [0,Rb]×[0,Ub] in u = |z|, for one sign s of z, on N worker threads. MIT. */
'use strict';
const { Worker } = require('worker_threads');
const path = require('path');
const I = require('../../interval/interval.js');

function runHalf(spec, nWorkers) {
  const nu = Math.round(spec.Ub / spec.h0);
  const buckets = Array.from({ length: nWorkers }, () => []);
  for (let iu = 0; iu < nu; iu++) buckets[iu % nWorkers].push(iu);
  return Promise.all(buckets.map(rows => new Promise((resolve, reject) => {
    const w = new Worker(path.join(__dirname, 'worker.js'));
    w.once('message', (m) => { w.terminate(); if (m.ok) resolve(m); else reject(new Error(m.error)); });
    w.once('error', reject);
    w.postMessage({ spec, rows });
  }))).then(results => {
    const byRow = new Map();
    const stats = { cells: 0, maxDepth: 0, mid: 0, range: 0, zero: 0 };
    for (const r of results) {
      for (const [iu, acc] of r.out) byRow.set(iu, acc);
      for (const k of ['cells', 'mid', 'range', 'zero']) stats[k] += r.stats[k] || 0;
      stats.maxDepth = Math.max(stats.maxDepth, r.stats.maxDepth);
    }
    let sum = Array.from({ length: spec.type === 'r2' ? 1 : spec.polys.length }, () => I.iv(0));
    for (let iu = 0; iu < nu; iu++) sum = sum.map((a, i) => I.add(a, byRow.get(iu)[i]));
    return { sum, stats };
  });
}

/* polysBySign: { '+1': terms[], '-1': terms[] } with coefficients already multiplied by s^k */
async function runPass(base, polysBySign, nWorkers) {
  const t0 = Date.now();
  const halves = [];
  for (const s of [1, -1]) halves.push(await runHalf(Object.assign({}, base, { polys: polysBySign[s] }), nWorkers));
  const sum = halves[0].sum.map((a, i) => I.add(a, halves[1].sum[i]));
  const stats = { cells: 0, maxDepth: 0, mid: 0, range: 0, zero: 0 };
  for (const h of halves) { for (const k of ['cells', 'mid', 'range', 'zero']) stats[k] += h.stats[k]; stats.maxDepth = Math.max(stats.maxDepth, h.stats.maxDepth); }
  return { sum, stats, ms: Date.now() - t0 };
}

module.exports = { runPass };
