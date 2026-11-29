/* worker.js — one worker thread of an F2X pass: integrates the root rows it is given and returns one enclosure per
   row and output. The main thread sums the rows in index order, so the result does not depend on the scheduling. MIT. */
'use strict';
const { parentPort } = require('worker_threads');
const E = require('./engine.js');
const I = require('../../interval/interval.js');

parentPort.on('message', (job) => {
  try {
    const { spec, rows } = job;
    const Q = { type: spec.type, target: spec.target, floor: spec.floor, areaBox: spec.areaBox, noRemainder: !!spec.noRemainder, remainderMode: spec.remainderMode || 'sealed',
                polys: spec.polys.map(t => t.map(([j, k, lo, hi]) => [j, k, [lo, hi]])) };
    const out = [];
    const stats = { cells: 0, maxDepth: 0 };
    const nr = Math.round(spec.Rb / spec.h0);
    for (const iu of rows) {
      const u0 = iu * spec.h0, u1 = (iu + 1) * spec.h0;
      let acc = Array.from({ length: Q.type === 'r2' ? 1 : Q.polys.length }, () => I.iv(0));
      for (let ir = 0; ir < nr; ir++) {
        const r0 = ir * spec.h0, r1 = (ir + 1) * spec.h0;
        const enc = E.integrateCell(Q, r0, r1, u0, u1, 0, stats);
        acc = acc.map((a, i) => I.add(a, enc[i]));
      }
      out.push([iu, acc]);
    }
    parentPort.postMessage({ ok: true, out, stats });
  } catch (e) {
    parentPort.postMessage({ ok: false, error: String(e && e.stack || e) });
  }
});
