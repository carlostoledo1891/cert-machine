#!/usr/bin/env node
// decide_b.mjs: decider B for the Petersen-graph lane.
//
// Written from the sealed pre-registration (preregistration.json) and the paper
// (McCarthy, arXiv:2612.06228v1) alone. Node.js standard library only.
//
// It builds the Sachs graph S of order 21 from the paper's words, its complement
// Sbar, counts every embedding of the Petersen graph P into each (exhaustively,
// no symmetry divided out, no vertex fixed), decides whether S is
// self-complementary by a search of its own, and computes the four control
// graphs' counts. It prints one JSON object on stdout; diagnostics go to stderr.

import { createHash } from 'node:crypto';

const startNs = process.hrtime.bigint();
const log = (...a) => process.stderr.write(a.join(' ') + '\n');

// ---------------------------------------------------------------------------
// The Petersen graph P, labelled as the pre-registration fixes it:
// vertices 0..9; edges {i, i+1 mod 5} and {i, i+5} for i = 0..4, and
// {5+i, 5+((i+2) mod 5)} for i = 0..4.
// ---------------------------------------------------------------------------
const P_N = 10;
const P_EDGES = [];
for (let i = 0; i < 5; i++) P_EDGES.push([i, (i + 1) % 5]);           // outer 5-cycle
for (let i = 0; i < 5; i++) P_EDGES.push([i, i + 5]);                 // spokes
for (let i = 0; i < 5; i++) P_EDGES.push([5 + i, 5 + ((i + 2) % 5)]); // inner pentagram
{
  const keys = new Set(P_EDGES.map(([a, b]) => (a < b ? `${a}-${b}` : `${b}-${a}`)));
  if (keys.size !== 15) throw new Error('P must have 15 distinct edges');
}

// ---------------------------------------------------------------------------
// Graphs. A graph has vertex labels (labels[k] is the label of internal vertex
// k) and a symmetric 0/1 adjacency matrix over the internal indices.
// ---------------------------------------------------------------------------
function makeGraph(labels, edgesByLabel) {
  const n = labels.length;
  const index = new Map(labels.map((l, k) => [l, k]));
  if (index.size !== n) throw new Error('duplicate vertex label');
  const adj = Array.from({ length: n }, () => new Uint8Array(n));
  for (const [x, y] of edgesByLabel) {
    const a = index.get(x);
    const b = index.get(y);
    if (a === undefined || b === undefined) throw new Error(`edge ${x}-${y} leaves the vertex set`);
    if (a === b) throw new Error(`loop at ${x}`);
    adj[a][b] = 1;
    adj[b][a] = 1;
  }
  return { n, labels, index, adj };
}

// Edges as label pairs [i, j] with i < j, sorted by i then j (numerically).
function edgeList(G) {
  const out = [];
  for (let a = 0; a < G.n; a++) {
    for (let b = a + 1; b < G.n; b++) {
      if (G.adj[a][b]) {
        const x = G.labels[a];
        const y = G.labels[b];
        out.push(x < y ? [x, y] : [y, x]);
      }
    }
  }
  out.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  return out;
}

function complementOf(G) {
  const edges = [];
  for (let a = 0; a < G.n; a++) {
    for (let b = a + 1; b < G.n; b++) {
      if (!G.adj[a][b]) edges.push([G.labels[a], G.labels[b]]);
    }
  }
  return makeGraph(G.labels.slice(), edges);
}

function range(lo, hi) { // lo..hi inclusive
  const r = [];
  for (let i = lo; i <= hi; i++) r.push(i);
  return r;
}

// ---------------------------------------------------------------------------
// S, from the paper (p. 2): "We label the vertices 1, 2, ..., 4k, 4k + 1.
// Distinct vertices i and j in the interval [1, 4k] are connected by an edge if
// and only if i + j ≡ 0, 1 (mod 4). Then vertex 4k + 1 is connected to all even
// numbered vertices in [1, 4k]." Here k = 5, order 21.
// ---------------------------------------------------------------------------
function sachsEdges(k) {
  const top = 4 * k + 1;
  const edges = [];
  for (let i = 1; i <= 4 * k; i++) {
    for (let j = i + 1; j <= 4 * k; j++) {
      const r = (i + j) % 4;
      if (r === 0 || r === 1) edges.push([i, j]);
    }
  }
  for (let i = 1; i <= 4 * k; i++) {
    if (i % 2 === 0) edges.push([i, top]);
  }
  return edges;
}

// ---------------------------------------------------------------------------
// Embedding count. An embedding is an injective map f from P's vertices 0..9
// to G's vertices with every edge of P sent to an edge of G.
//
// The search places P's vertices in the order 0, 1, ..., 9. At depth v it tries
// EVERY vertex w of G in turn (internal index order) and keeps w only when w is
// unused and w is adjacent in G to f(u) for every earlier P-neighbour u of v.
// Both tests are necessary conditions on any embedding that extends the partial
// map, and every edge of P is tested exactly once (at its later endpoint), so the
// leaves reached at depth 10 are exactly the embeddings, each reached once.
// ---------------------------------------------------------------------------
const P_BACK = Array.from({ length: P_N }, () => []);
for (const [a, b] of P_EDGES) {
  if (a < b) P_BACK[b].push(a);
  else P_BACK[a].push(b);
}

function countEmbeddings(G) {
  const n = G.n;
  const adj = G.adj;
  const f = new Int32Array(P_N).fill(-1);
  const used = new Uint8Array(n);
  let count = 0;
  let first = null;
  let nodes = 0;

  function place(v) {
    nodes++;
    if (v === P_N) {
      count++;
      if (first === null) first = Array.from(f);
      return;
    }
    const back = P_BACK[v];
    for (let w = 0; w < n; w++) {
      if (used[w]) continue;
      let ok = true;
      for (let t = 0; t < back.length; t++) {
        if (!adj[f[back[t]]][w]) { ok = false; break; }
      }
      if (!ok) continue;
      f[v] = w;
      used[w] = 1;
      place(v + 1);
      used[w] = 0;
      f[v] = -1;
    }
  }

  place(0);
  if (!Number.isSafeInteger(count)) throw new Error('count is not a safe integer');
  return {
    count,
    witness: first === null ? null : first.map((k) => G.labels[k]),
    nodes,
  };
}

// The witness check reads the graph's edge list (as label pairs), not the
// matrix the search used, and tests the map edge by edge.
function checkWitness(G, witness) {
  if (!Array.isArray(witness) || witness.length !== P_N) return false;
  const vertexSet = new Set(G.labels);
  for (const x of witness) if (!vertexSet.has(x)) return false;
  if (new Set(witness).size !== P_N) return false; // injective
  const edgeSet = new Set(edgeList(G).map(([i, j]) => `${i}-${j}`));
  for (const [a, b] of P_EDGES) {
    const x = witness[a];
    const y = witness[b];
    const key = x < y ? `${x}-${y}` : `${y}-${x}`;
    if (!edgeSet.has(key)) return false;
  }
  return true;
}

function embeddingReport(name, G) {
  const t = process.hrtime.bigint();
  const { count, witness, nodes } = countEmbeddings(G);
  const witnessChecked = witness === null ? null : checkWitness(G, witness);
  log(`[B] ${name}: embeddings=${count} nodes=${nodes} witnessChecked=${witnessChecked} ` +
      `(${Number(process.hrtime.bigint() - t) / 1e9} s)`);
  return { embeddings: count, witness, witnessChecked };
}

// ---------------------------------------------------------------------------
// Isomorphism search G -> H: a bijection g with adjG(u, v) = adjH(g(u), g(v))
// for every pair u != v.
//
// Backtracking over G's vertices in internal order 0..n-1. For vertex v it tries
// every unused vertex w of H (internal order) that has the same invariant as v
// (degree and number of triangles through the vertex; both are preserved by any
// isomorphism) and that agrees with every vertex already placed: for each u < v,
// adjG(u, v) = adjH(g(u), w). Every pruning test is a necessary condition, so
// when the search ends without a bijection there is none. A complete leaf has
// had every pair tested once, so it is an isomorphism. searchNodes counts every
// call of the recursive step, i.e. every partial map entered, the empty one
// included.
// ---------------------------------------------------------------------------
function vertexInvariants(G) {
  const inv = [];
  for (let v = 0; v < G.n; v++) {
    const nb = [];
    for (let w = 0; w < G.n; w++) if (G.adj[v][w]) nb.push(w);
    let tri = 0;
    for (let s = 0; s < nb.length; s++) {
      for (let t = s + 1; t < nb.length; t++) if (G.adj[nb[s]][nb[t]]) tri++;
    }
    inv.push(`${nb.length}/${tri}`);
  }
  return inv;
}

function findIsomorphism(G, H) {
  const n = G.n;
  let nodes = 0;
  if (H.n !== n) return { perm: null, nodes };
  const invG = vertexInvariants(G);
  const invH = vertexInvariants(H);
  const g = new Int32Array(n).fill(-1);
  const used = new Uint8Array(n);

  function extend(v) {
    nodes++;
    if (v === n) return true;
    for (let w = 0; w < n; w++) {
      if (used[w] || invG[v] !== invH[w]) continue;
      let ok = true;
      for (let u = 0; u < v; u++) {
        if (G.adj[u][v] !== H.adj[g[u]][w]) { ok = false; break; }
      }
      if (!ok) continue;
      g[v] = w;
      used[w] = 1;
      if (extend(v + 1)) return true;
      used[w] = 0;
      g[v] = -1;
    }
    return false;
  }

  const found = extend(0);
  return { perm: found ? Array.from(g) : null, nodes };
}

// Check a permutation, given as label images [g(l_0), ..., g(l_{n-1})] in the
// order of G's labels, on every pair of vertices, against the two edge lists.
function checkPermutation(G, H, imageLabels) {
  if (!Array.isArray(imageLabels) || imageLabels.length !== G.n) return false;
  const hLabels = new Set(H.labels);
  for (const x of imageLabels) if (!hLabels.has(x)) return false;
  if (new Set(imageLabels).size !== G.n) return false; // a bijection
  const key = (x, y) => (x < y ? `${x}-${y}` : `${y}-${x}`);
  const eG = new Set(edgeList(G).map(([i, j]) => key(i, j)));
  const eH = new Set(edgeList(H).map(([i, j]) => key(i, j)));
  const gOf = new Map(G.labels.map((l, k) => [l, imageLabels[k]]));
  let pairs = 0;
  for (let a = 0; a < G.n; a++) {
    for (let b = a + 1; b < G.n; b++) {
      const x = G.labels[a];
      const y = G.labels[b];
      pairs++;
      if (eG.has(key(x, y)) !== eH.has(key(gOf.get(x), gOf.get(y)))) return false;
    }
  }
  return pairs === (G.n * (G.n - 1)) / 2;
}

// ---------------------------------------------------------------------------
// Main.
// ---------------------------------------------------------------------------
const S = makeGraph(range(1, 21), sachsEdges(5));
const Sbar = complementOf(S);

// The graph summary of S (the translation control reads n, edges, degrees).
const sEdges = edgeList(S);
const degrees = Array.from({ length: S.n }, (_, a) => S.adj[a].reduce((s, x) => s + x, 0));
const edgeText = sEdges.map(([i, j]) => `${i}-${j}\n`).join('');
const graph = {
  n: S.n,
  edges: sEdges.length,
  degrees: { min: Math.min(...degrees), max: Math.max(...degrees) },
  edgeListSha256: createHash('sha256').update(edgeText, 'utf8').digest('hex'),
};
log(`[B] S: n=${graph.n} edges=${graph.edges} degrees=${graph.degrees.min}..${graph.degrees.max} ` +
    `Sbar edges=${edgeList(Sbar).length}`);

const sachs = embeddingReport('S', S);
const complement = embeddingReport('Sbar', Sbar);

// Self-complementarity: a permutation of {1..21} mapping E(S) onto E(Sbar).
let selfComplementary;
{
  const t = process.hrtime.bigint();
  const { perm, nodes } = findIsomorphism(S, Sbar);
  const permutation = perm === null ? null : perm.map((k) => Sbar.labels[k]);
  const permutationChecked = permutation === null ? null : checkPermutation(S, Sbar, permutation);
  selfComplementary = {
    isomorphic: permutation !== null,
    permutation,
    permutationChecked,
    searchNodes: nodes,
  };
  log(`[B] S ~ Sbar: isomorphic=${selfComplementary.isomorphic} checked=${permutationChecked} ` +
      `nodes=${nodes} (${Number(process.hrtime.bigint() - t) / 1e9} s)`);
}

// Controls.
const allPairs = (labels) => {
  const e = [];
  for (let a = 0; a < labels.length; a++) for (let b = a + 1; b < labels.length; b++) e.push([labels[a], labels[b]]);
  return e;
};
const K10 = makeGraph(range(1, 10), allPairs(range(1, 10)));
const Pgraph = makeGraph(range(0, 9), P_EDGES);
const K10_11 = (() => {
  const left = range(1, 10);
  const right = range(11, 21);
  const e = [];
  for (const x of left) for (const y of right) e.push([x, y]);
  return makeGraph(range(1, 21), e);
})();
const planted = (() => {
  // S with the 15 edges of P added on the vertices 1..10, by f(k) = k + 1.
  const e = sachsEdges(5).concat(P_EDGES.map(([a, b]) => [a + 1, b + 1]));
  return makeGraph(range(1, 21), e);
})();
log(`[B] controls: K10 edges=${edgeList(K10).length} P edges=${edgeList(Pgraph).length} ` +
    `K10_11 edges=${edgeList(K10_11).length} planted edges=${edgeList(planted).length}`);

const cK10 = embeddingReport('K10', K10);
const cP = embeddingReport('petersen', Pgraph);
const cK1011 = embeddingReport('K10_11', K10_11);
const cPlanted = embeddingReport('planted', planted);

const controls = {
  K10: { embeddings: cK10.embeddings },
  petersen: { embeddings: cP.embeddings },
  K10_11: { embeddings: cK1011.embeddings },
  planted: {
    embeddings: cPlanted.embeddings,
    witness: cPlanted.witness,
    witnessChecked: cPlanted.witnessChecked === true,
  },
};

const seconds = Number(process.hrtime.bigint() - startNs) / 1e9;
const out = {
  decider: 'B',
  graph,
  sachs,
  complement,
  selfComplementary,
  controls,
  seconds: Math.round(seconds * 1000) / 1000,
  node: process.version,
};
process.stdout.write(JSON.stringify(out) + '\n');
