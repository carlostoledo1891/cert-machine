'use strict';
// Checker B: the node list's shape (CERT-FORMAT 6.1). From A, B takes only this
// shape (which unit is split, which child takes which case), the multipliers and
// the witnesses; everything else is recomputed in wv.js / rv.js.
const Q = require('./rat');
const { Reject } = Q;
const { isObj, isInt, keysExactly } = require('./net');

// Returns the node list, checked: ids in order, parent links, each non-root in exactly
// one children list (its parent's), depth-first preorder, per-kind keys.
function checkTree(nodes, cls) {
  if (!Array.isArray(nodes) || nodes.length < 1) throw new Reject('nodes is not a non-empty list');
  const N = nodes.length;
  const leafKey = { WV: { covered: [], infeasible: ['motzkin'] }, RV: { covered: ['duals'], infeasible: ['farkas'] } }[cls];
  const base = ['id', 'parent', 'case', 'kind'];
  nodes.forEach((nd, i) => {
    const what = `node ${i}`;
    if (!isObj(nd)) throw new Reject(`${what}: not an object`);
    if (nd.kind === 'branch') keysExactly(nd, base.concat(['unit', 'children']), [], what);
    else if (nd.kind === 'covered' || nd.kind === 'infeasible') keysExactly(nd, base.concat(leafKey[nd.kind]), [], what);
    else throw new Reject(`${what}: unknown kind ${JSON.stringify(nd.kind)}`);
    if (nd.id !== i) throw new Reject(`${what}: id is not its position`);
    if (i === 0) {
      if (nd.parent !== null) throw new Reject('root: parent is not null');
      if (nd.case !== null) throw new Reject('root: case is not null');
    } else {
      if (!isInt(nd.parent) || nd.parent < 0 || nd.parent >= i) throw new Reject(`${what}: parent is not an earlier id`);
      if (!isInt(nd.case) || nd.case < 0) throw new Reject(`${what}: case is not a non-negative integer`);
    }
    if (nd.kind === 'branch') {
      if (!isInt(nd.unit)) throw new Reject(`${what}: unit is not an integer`);
      if (!Array.isArray(nd.children) || nd.children.length < 1) throw new Reject(`${what}: branch without children`);
      for (const c of nd.children) {
        if (!isInt(c) || c <= 0 || c >= N) throw new Reject(`${what}: child id out of range`);
        if (nodes[c] === null || !isObj(nodes[c]) || nodes[c].parent !== i) throw new Reject(`${what}: child ${c} does not name it as parent`);
      }
    }
  });
  const appear = new Array(N).fill(0);
  for (const nd of nodes) if (nd.kind === 'branch') for (const c of nd.children) appear[c]++;
  for (let i = 1; i < N; i++) if (appear[i] !== 1) throw new Reject(`node ${i}: appears in ${appear[i]} children lists, not exactly one`);
  // Depth-first preorder: the traversal from the root, children in listed order, must read 0..N-1.
  const order = [];
  const stack = [0];
  while (stack.length) {
    const i = stack.pop();
    order.push(i);
    if (order.length > N) break;
    const nd = nodes[i];
    if (nd.kind === 'branch') for (let c = nd.children.length - 1; c >= 0; c--) stack.push(nd.children[c]);
  }
  if (order.length !== N || order.some((v, p) => v !== p)) throw new Reject('nodes are not in depth-first preorder');
  return nodes;
}

// Sparse multipliers [[r, "value"], ...]: r strictly increasing, 0 <= r < nrows, values nonzero.
function sparse(lst, nrows, what) {
  if (!Array.isArray(lst)) throw new Reject(`${what}: multipliers not a list`);
  const out = [];
  let prev = -1;
  for (const p of lst) {
    if (!Array.isArray(p) || p.length !== 2) throw new Reject(`${what}: multiplier entry is not a pair`);
    const [r, s] = p;
    if (!isInt(r) || r < 0 || r >= nrows) throw new Reject(`${what}: row ${JSON.stringify(r)} out of range (rows: ${nrows})`);
    if (r <= prev) throw new Reject(`${what}: rows not strictly increasing`);
    prev = r;
    const v = Q.parse(s, what);
    if (Q.isZero(v)) throw new Reject(`${what}: zero multiplier listed`);
    out.push([r, v]);
  }
  return out;
}

module.exports = { checkTree, sparse };
