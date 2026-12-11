#!/usr/bin/env node
'use strict';
// Checker B's exact forward over test images (DEV-PROTOCOL-R2 4.4: "B also runs its own
// exact forward over all 10,000 test images, for the accuracies and the both-correct
// filter"). Pixels are read as p/255 exactly (protocol section 2). Written 2026-12-11;
// NOT run on any real data at the time of writing.
//
//   node forward-images.js --images <idx3-ubyte> --labels <idx1-ubyte> \
//        --export <export.json> [--export <export2.json> ...] [--indices <json list>] [--out <file.jsonl>]
//   node forward-images.js --selftest     (synthetic data only: the fast path against the plain forward)
//
// Per image, one JSON line: {"index", "label", "class": [per export, null for a tie],
// "correct": [per export], "all_correct"}. Then a summary line on stdout with each input's
// sha256, each export's correct count and exact accuracy, and the all-correct count.
// Exit 0 on completion, 2 if an input cannot be read as stated.
const fs = require('fs');
const crypto = require('crypto');
const Q = require('./rat');
const { parseExport } = require('./net');
const { forward, predicted } = require('./forward');

function readIdx(buf, magic, what) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== magic) throw new Error(`${what}: bad IDX magic`);
  const count = buf.readUInt32BE(4);
  if (magic === 0x803) {
    const rows = buf.readUInt32BE(8), cols = buf.readUInt32BE(12);
    if (buf.length !== 16 + count * rows * cols) throw new Error(`${what}: length does not match its header`);
    return { count, size: rows * cols, data: buf.subarray(16) };
  }
  if (buf.length !== 8 + count) throw new Error(`${what}: length does not match its header`);
  return { count, data: buf.subarray(8) };
}

// Precompute, per unit, its raw-input weights over one common denominator, so that
// sum_i a_ki * (p_i/255) = (sum_i A_ki * p_i) / (D_k * 255) with integers A_ki, D_k.
function prepare(net) {
  return net.units.map((u) => {
    let D = 1n;
    for (const [, w] of u.a) D = (D / Q.gcd(D, w.d)) * w.d;
    const A = new Map();
    for (const [i, w] of u.a) A.set(i, w.n * (D / w.d));
    return { A, den: D * 255n };
  });
}

function classify(net, prep, pixels) {
  const nz = [];
  for (let i = 0; i < pixels.length; i++) if (pixels[i] !== 0) nz.push(i);
  const aTerm = (k) => {
    const { A, den } = prep[k];
    let s = 0n;
    if (A.size < nz.length) { for (const [i, a] of A) if (pixels[i] !== 0) s += a * BigInt(pixels[i]); }
    else for (const i of nz) { const a = A.get(i); if (a !== undefined) s += a * BigInt(pixels[i]); }
    return Q.mk(s, den);
  };
  return predicted(net, forward(net, null, aTerm));
}

function classifyPlain(net, pixels) {
  const y = Array.from(pixels, (p) => Q.mk(BigInt(p), 255n));
  return predicted(net, forward(net, y));
}

function sha(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }

function main(args) {
  if (args[0] === '--selftest') return selftest();
  const opt = { export: [] };
  for (let i = 0; i < args.length; i += 2) {
    const k = args[i].replace(/^--/, ''), v = args[i + 1];
    if (k === 'export') opt.export.push(v); else opt[k] = v;
  }
  if (!opt.images || !opt.labels || opt.export.length === 0) { process.stderr.write('usage: see the header of forward-images.js\n'); return 2; }
  const ib = fs.readFileSync(opt.images), lb = fs.readFileSync(opt.labels);
  const imgs = readIdx(ib, 0x803, 'images'), labs = readIdx(lb, 0x801, 'labels');
  if (imgs.count !== labs.count) throw new Error('images and labels counts differ');
  const pins = { images: sha(ib), labels: sha(lb), exports: [] };
  const nets = opt.export.map((p) => {
    const t = fs.readFileSync(p);
    pins.exports.push(sha(t));
    const net = parseExport(t.toString('utf8'));
    if (net.n !== imgs.size) throw new Error(`${p}: n = ${net.n}, images have ${imgs.size} pixels`);
    if (net.output.kind !== 'logits') throw new Error(`${p}: output kind is not logits`);
    return { net, prep: prepare(net) };
  });
  let idx;
  if (opt.indices) {
    const ixb = fs.readFileSync(opt.indices);
    pins.indices = sha(ixb);
    idx = JSON.parse(ixb.toString('utf8'));
  } else idx = Array.from({ length: imgs.count }, (_, i) => i);
  const out = opt.out ? fs.openSync(opt.out, 'w') : null;
  const correct = nets.map(() => 0);
  let all = 0;
  for (const i of idx) {
    if (!Number.isInteger(i) || i < 0 || i >= imgs.count) throw new Error(`index ${i} out of range`);
    const px = imgs.data.subarray(i * imgs.size, (i + 1) * imgs.size);
    const label = labs.data[i];
    const cls = nets.map(({ net, prep }) => classify(net, prep, px));
    const ok = cls.map((c) => c !== null && c === label);
    ok.forEach((b, e) => { if (b) correct[e]++; });
    const allOk = ok.every((b) => b);
    if (allOk) all++;
    const line = JSON.stringify({ index: i, label, class: cls, correct: ok, all_correct: allOk }) + '\n';
    if (out !== null) fs.writeSync(out, line); else process.stdout.write(line);
  }
  if (out !== null) fs.closeSync(out);
  const N = idx.length;
  process.stdout.write(JSON.stringify({
    summary: true, images: N, pins,
    correct, accuracy: correct.map((c) => Q.str(Q.mk(BigInt(c), BigInt(Math.max(N, 1))))),
    all_correct: all,
  }) + '\n');
  return 0;
}

// Synthetic only: a seeded 784 -> 16 -> 16 -> 10 network with dyadic weights (each
// activation in turn) and seeded images; the fast path must equal the plain forward.
function selftest() {
  let s = 12345 >>> 0;
  const r = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s; };
  const dy = () => { const p = (r() % 2001) - 1000; const e = r() % 12; return p === 0 ? '1' : Q.str(Q.mk(BigInt(p), 1n << BigInt(e))); };
  let mismatches = 0, ties = 0, checked = 0;
  for (const act of ['RELU', 'HAT', 'G', 'S']) {
    const units = [];
    const w = 16;
    for (let k = 0; k < w; k++) units.push({ act, a: Array.from({ length: 784 }, (_, i) => [i, dy()]).filter(() => r() % 4 === 0), v: [], c: dy() });
    for (let k = 0; k < w; k++) units.push({ act, a: [], v: Array.from({ length: w }, (_, j) => [j, dy()]), c: dy() });
    for (let k = 0; k < 10; k++) units.push({ act: 'LINEAR', a: [], v: Array.from({ length: w }, (_, j) => [w + j, dy()]), c: dy() });
    const net = parseExport(JSON.stringify({ format: 'gate-network/1', n: 784, units, output: { kind: 'logits', units: Array.from({ length: 10 }, (_, k) => 2 * w + k) } }));
    const prep = prepare(net);
    for (let im = 0; im < 25; im++) {
      const px = Uint8Array.from({ length: 784 }, () => (r() % 3 === 0 ? r() % 256 : 0));
      const a = classify(net, prep, px), b = classifyPlain(net, px);
      checked++;
      if (a !== b) mismatches++;
      if (a === null) ties++;
    }
  }
  process.stdout.write(`forward-images selftest: ${checked} synthetic images, ${mismatches} fast/plain mismatch(es), ${ties} tie(s)\n`);
  return mismatches ? 1 : 0;
}

try { process.exitCode = main(process.argv.slice(2)); } catch (e) { process.stderr.write(`forward-images: ${e.message}\n`); process.exitCode = 2; }
