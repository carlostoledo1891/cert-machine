'use strict';
// Checker B: one case = (export text, query, certificate) -> ACCEPT | REJECT | NO-CLAIM.
// CERT-FORMAT sections 2, 6, 9 and 11; protocol 4.4.
const crypto = require('crypto');
const Q = require('./rat');
const { Reject } = Q;
const { parseExport, parseQuery, isObj, keysExactly } = require('./net');
const { checkTree } = require('./tree');
const { checkWV } = require('./wv');
const { checkRV } = require('./rv');
const { forward, correct } = require('./forward');

const CERT_KEYS = ['format', 'verifier', 'network_sha256', 'query', 'verdict', 'refusal', 'witness', 'root_bounds', 'nodes', 'stats'];

function deepEqual(a, b) {
  if (a === b) return true;
  if (typeof a !== typeof b || a === null || b === null || typeof a !== 'object') return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  if (Array.isArray(a)) return a.length === b.length && a.every((x, i) => deepEqual(x, b[i]));
  const ka = Object.keys(a).sort(), kb = Object.keys(b).sort();
  return ka.length === kb.length && ka.every((k, i) => k === kb[i] && deepEqual(a[k], b[k]));
}

function sha256(text) { return crypto.createHash('sha256').update(Buffer.from(text, 'utf8')).digest('hex'); }

// Section 9: inside the query's box, and wrong by B's own exact forward.
function checkWitness(net, box, label, w) {
  if (!Array.isArray(w) || w.length !== net.n) throw new Reject('witness does not have n entries');
  const y = w.map((s, i) => Q.parse(s, `witness[${i}]`));
  for (let i = 0; i < net.n; i++) {
    if (Q.lt(y[i], box.lo[i]) || Q.gt(y[i], box.hi[i])) {
      throw new Reject(`witness outside the box at coordinate ${i}: ${Q.str(y[i])} not in [${Q.str(box.lo[i])}, ${Q.str(box.hi[i])}]`);
    }
  }
  const h = forward(net, y);
  if (correct(net, h, label)) throw new Reject('witness is classified correctly by B\'s exact forward');
  return y;
}

// exportText: string (the exact bytes hashed); query, cert: parsed JSON values.
function checkCase(exportText, query, cert) {
  try {
    if (typeof exportText !== 'string') throw new Reject('export text is not a string');
    const h = sha256(exportText);
    if (!isObj(cert)) throw new Reject('certificate is not an object');
    keysExactly(cert, CERT_KEYS, [], 'certificate');
    if (cert.format !== 'rv-cert/1') throw new Reject('certificate format is not rv-cert/1');
    if (cert.network_sha256 !== h) throw new Reject(`network hash differs from the certificate's (export ${h})`);
    if (!isObj(query) || query.network_sha256 !== h) throw new Reject(`network hash differs from the query's (export ${h})`);
    const net = parseExport(exportText);
    const box = parseQuery(query, net);
    if (!deepEqual(cert.query, query)) throw new Reject('the certificate\'s query differs from the query given');
    if (net.cls === null) throw new Reject('the network is in neither the WV nor the RV class');
    const wantVerifier = net.cls === 'WV' ? 'WV-A' : 'RV-A';
    if (cert.verifier !== wantVerifier) throw new Reject(`verifier ${JSON.stringify(cert.verifier)} does not name the network's class (${wantVerifier})`);
    const v = cert.verdict;
    if (v === 'REFUSED') {
      if (!isObj(cert.refusal)) throw new Reject('REFUSED without a refusal object');
      keysExactly(cert.refusal, ['kind', 'reason'], [], 'refusal');
      if (cert.refusal.kind !== 'resources' && cert.refusal.kind !== 'control') throw new Reject('refusal kind is not resources or control');
      return { result: 'NO-CLAIM', verdict: v, reason: `REFUSED (${cert.refusal.kind}): no claim to check` };
    }
    if (cert.refusal !== null) throw new Reject(`${v} with a non-null refusal`);
    if (v === 'REFUTED') {
      if (cert.root_bounds !== null || cert.nodes !== null) throw new Reject('REFUTED with root_bounds or nodes not null');
      checkWitness(net, box, box.label, cert.witness);
      return { result: 'ACCEPT', verdict: v, reason: 'witness inside the box and wrong by B\'s forward' };
    }
    if (v === 'CERTIFIED') {
      if (cert.witness !== null) throw new Reject('CERTIFIED with a non-null witness');
      const nodes = checkTree(cert.nodes, net.cls);
      const msg = net.cls === 'WV' ? checkWV(net, box, box.label, cert, nodes) : checkRV(net, box, box.label, cert, nodes);
      return { result: 'ACCEPT', verdict: v, reason: msg };
    }
    throw new Reject(`unknown verdict ${JSON.stringify(v)}`);
  } catch (e) {
    if (e instanceof Reject) return { result: 'REJECT', verdict: isObj(cert) ? cert.verdict : null, reason: e.message };
    return { result: 'ERROR', verdict: isObj(cert) ? cert.verdict : null, reason: 'B could not decide: ' + (e && e.message) };
  }
}

module.exports = { checkCase, checkWitness, sha256, deepEqual };
