/* lane-seals.js — the seals of a pre-registered lane, read once for the records scripts of its report pages.

   A lane under corpus/<lane>/ seals its files in SEAL-*.sha256 (and a reader's copy in <reader>.sha256): a first line
   "<ISO time> <what>", then one "<sha256>  <path>" line per file. Each seal file has an OpenTimestamps proof beside it
   (<seal>.ots) that stamps the seal file's own sha256. This module re-hashes every listed file and refuses when one no
   longer hashes to its sealed value; an append-only file (AMENDMENTS.md) passes when it still BEGINS with the sealed
   bytes. A listed path that is not in this repository (the lane says "(outside the repo)") is reported, not hashed.

   Used by tools/ym-statements-records.js (2026-12-01). The .ots parser is the one
   in tools/omega-live-records.js and tools/grh-lean-records.js.                                                   MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');

/* an .ots file: the digest it stamps and its Bitcoin attestations */
function ots(buf, fail) {
  const MAGIC = Buffer.from('004f70656e54696d657374616d7073000050726f6f6600bf89e2e884e89294', 'hex');
  if (!(buf.subarray(0, 31).equals(MAGIC) && buf[32] === 0x08)) fail('an .ots file is not an OpenTimestamps sha256 proof');
  const digest = buf.subarray(33, 65).toString('hex');
  const BTC = Buffer.from('0588960d73d71901', 'hex'), PEND = Buffer.from('83dfe30d2ef90c8e', 'hex');
  const blocks = [];
  let i = buf.indexOf(BTC);
  while (i >= 0) {
    let j = i + 8, s = 0, b;
    do { b = buf[j++]; s += 7; } while (b & 0x80);
    let h = 0; s = 0;
    do { b = buf[j++]; h += (b & 0x7f) * 2 ** s; s += 7; } while (b & 0x80);
    blocks.push(h);
    i = buf.indexOf(BTC, i + 8);
  }
  return { digest, state: blocks.length ? 'bitcoin' : buf.indexOf(PEND) >= 0 ? 'pending' : 'unknown', block: blocks.length ? Math.min(...blocks) : null };
}
/* the length of the head of `buf` (ending at a newline, or the whole) whose sha256 is `h`, else 0 */
function headHashing(buf, h) {
  if (sha(buf) === h) return buf.length;
  for (let i = buf.indexOf(10); i >= 0; i = buf.indexOf(10, i + 1)) if (sha(buf.subarray(0, i + 1)) === h) return i + 1;
  return 0;
}
/* one seal: `rel` the seal file (repository-relative); `appendOnly` the files allowed to have grown since */
function seal(rel, appendOnly, fail) {
  const abs = path.join(ROOT, rel);
  if (!fs.existsSync(abs)) fail('a seal is gone: ' + rel);
  const buf = fs.readFileSync(abs), lines = buf.toString('utf8').split('\n').filter(Boolean);
  const head = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ) (.+)$/.exec(lines[0]) || fail(rel + ': its first line is not "<time> <what>"');
  const files = lines.slice(1).map((l) => {
    const m = /^([0-9a-f]{64})  (.+)$/.exec(l) || fail(rel + ': a line is not "<sha256>  <path>": ' + l);
    const outside = / \(outside the repo\)$/.test(m[2]);
    const file = m[2].replace(/ \(outside the repo\)$/, '');
    if (outside) return { file, sha256: m[1], state: 'outside this repository, not re-hashed here' };
    const p = path.join(ROOT, file);
    if (!fs.existsSync(p)) fail(rel + ' lists a file that is gone: ' + file);
    const b = fs.readFileSync(p);
    if (sha(b) === m[1]) return { file, sha256: m[1], state: 'unchanged' };
    if (appendOnly.includes(file) && headHashing(b, m[1])) return { file, sha256: m[1], state: 'grown since (append-only); its first ' + headHashing(b, m[1]) + ' bytes are the sealed ones' };
    return fail(rel + ': ' + file + ' no longer hashes to its sealed value');
  });
  const otsRel = rel + '.ots', op = path.join(ROOT, otsRel);
  if (!fs.existsSync(op)) fail('the timestamp proof is gone: ' + otsRel);
  const o = ots(fs.readFileSync(op), fail);
  if (o.digest !== sha(buf)) fail(otsRel + ' does not stamp ' + rel + ' as it stands');
  return { file: rel, at_utc: head[1], what: head[2], files, file_sha256: sha(buf), ots: otsRel, ots_state: o.state, bitcoin_block: o.block };
}

module.exports = { ots, headHashing, seal, sha };
