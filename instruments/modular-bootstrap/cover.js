/* cover.js — the covering engine of A1 §1 G3/G4/G5: equal cells with double endpoints, adaptive bisection,
   an EXACT tiling check before any bound is read, and one-sided Riemann bounds for integrals.
   A decision is one of: 'pass' (every leaf on the claimed side), 'refuted' (some leaf ENTIRELY on the wrong
   side: the function exceeds the bound at every point of that cell), 'unresolved' (a leaf straddles at the
   depth limit). MIT licensed. Part of cert-machine. */
'use strict';
const I = require('#instruments/interval/interval.js');
const { iv, add, sub, mul } = I;

function nodes(lo, hi, n) {
  const xs = [lo];
  for (let i = 1; i < n; i++) xs.push(lo + (hi - lo) * (i / n));
  xs.push(hi);
  for (let i = 1; i < xs.length; i++) if (!(xs[i] > xs[i - 1])) throw new Error('cover: non-increasing nodes');
  return xs;
}

/* exact tiling check (G3): sorted leaves, first lo <= covLo, consecutive hi === next lo, last hi >= covHi */
function tilingCheck(leaves, covLo, covHi) {
  const L = leaves.slice().sort((a, b) => a[0] - b[0]);
  if (!L.length) return { ok: false, why: 'no cells' };
  if (!(L[0][0] <= covLo)) return { ok: false, why: 'first cell starts at ' + L[0][0] + ' > ' + covLo };
  for (let i = 0; i + 1 < L.length; i++) {
    if (L[i][1] !== L[i + 1][0]) return { ok: false, why: 'gap/overlap at ' + L[i][1] + ' vs ' + L[i + 1][0] };
  }
  if (!(L[L.length - 1][1] >= covHi)) return { ok: false, why: 'last cell ends at ' + L[L.length - 1][1] + ' < ' + covHi };
  return { ok: true, cells: L.length };
}

/* decide sup f <= B ('le') or inf f >= B ('ge') on [lo, hi]; f maps a cell [a,b] to an interval enclosure.
   opts: { cells: initial count, depth: max bisection depth, deleteCell: index (control P7), maxLeaves } */
function decide(f, lo, hi, B, side, opts) {
  const n0 = opts.cells, depthMax = opts.depth;
  /* B may be a number or an interval enclosing the true bound: pass is judged against the far end, refutation
     against the near end, so neither can be produced by the bound's own rounding */
  const Bp = Array.isArray(B) ? (side === 'le' ? B[0] : B[1]) : B;     /* pass threshold */
  const Br = Array.isArray(B) ? (side === 'le' ? B[1] : B[0]) : B;     /* refutation threshold */
  const xs = nodes(lo, hi, n0);
  let stack = [];
  for (let i = 0; i < n0; i++) stack.push([xs[i], xs[i + 1], 0]);
  if (opts.deleteCell !== undefined) stack.splice(opts.deleteCell, 1);
  const leaves = [];
  let refuted = null, unresolved = null, extreme = side === 'le' ? -Infinity : Infinity, maxDepth = 0, evals = 0;
  let extremeCell = null;
  /* tiling is checked on the INITIAL partition before any enclosure is read (P7), then again on the leaves */
  const pre = tilingCheck(stack.map(c => [c[0], c[1]]), lo, hi);
  if (!pre.ok) return { decision: 'refused-tiling', tiling: pre };
  while (stack.length) {
    const [a, b, d] = stack.pop();
    const E = f([a, b]); evals++;
    if (!(E[0] <= E[1]) || Number.isNaN(E[0])) throw new Error('cover: bad enclosure on [' + a + ',' + b + ']');
    const ok = side === 'le' ? E[1] < Bp : E[0] > Bp;
    const wrong = side === 'le' ? E[0] > Br : E[1] < Br;
    if (ok) {
      leaves.push([a, b]);
      if (side === 'le' ? E[1] > extreme : E[0] < extreme) { extreme = side === 'le' ? E[1] : E[0]; extremeCell = [a, b, E]; }
      if (d > maxDepth) maxDepth = d;
      continue;
    }
    if (wrong) { refuted = { cell: [a, b], enclosure: E }; break; }
    const m = a + (b - a) / 2;
    if (d >= depthMax || !(m > a && m < b)) { unresolved = { cell: [a, b], enclosure: E, depth: d }; break; }
    stack.push([m, b, d + 1]); stack.push([a, m, d + 1]);
    if (opts.maxLeaves && leaves.length + stack.length > opts.maxLeaves) { unresolved = { why: 'leaf budget' }; break; }
  }
  if (refuted) return { decision: 'refuted', witness: refuted, evals };
  if (unresolved) return { decision: 'unresolved', witness: unresolved, evals };
  const til = tilingCheck(leaves, lo, hi);
  if (!til.ok) return { decision: 'refused-tiling', tiling: til, evals };
  return { decision: 'pass', obtained: extreme, at: extremeCell && [extremeCell[0], extremeCell[1]], leaves: leaves.length, maxDepth, evals, tiling: til };
}

/* one-sided Riemann bounds (G5) on n equal cells: lower = sum h*inf F(X), upper = sum h*sup F(X).
   F returns an enclosure of f over the cell. The cell width h is enclosed as an interval. */
function riemann(F, lo, hi, n) {
  const xs = nodes(lo, hi, n);
  const til = tilingCheck(xs.slice(0, -1).map((x, i) => [x, xs[i + 1]]), lo, hi);
  if (!til.ok) throw new Error('riemann: tiling ' + til.why);
  let low = iv(0), up = iv(0);
  for (let i = 0; i < n; i++) {
    const h = sub(iv(xs[i + 1]), iv(xs[i]));
    const E = F([xs[i], xs[i + 1]]);
    low = add(low, mul(h, iv(E[0])));
    up = add(up, mul(h, iv(E[1])));
  }
  return { lower: low[0], upper: up[1], cells: n };
}

module.exports = { nodes, tilingCheck, decide, riemann };
