// Second implementation of DEV-PROTOCOL-R2 section 6's rule (integers only), from p2/fits.jsonl; compares widths.json.
// node rule_recheck.js <attempt_dir>; exit 0 iff a* and every width and mark agree.
'use strict';
const fs = require('fs'), path = require('path');
const d = process.argv[2];
const rows = fs.readFileSync(path.join(d, 'p2', 'fits.jsonl'), 'utf8').trim().split('\n').map(JSON.parse);
const W = [16, 32, 64, 128, 256], M = ['H-BAND', 'H-STEP', 'RELU', 'HAT'];
const med = {};                      // median count of correct images out of 5000
for (const m of M) { med[m] = {}; for (const w of W) {
  const c = rows.filter(r => r.model === m && r.width === w).map(r => r.status === 'done' ? r.exact_val_correct : 0).sort((a, b) => a - b);
  if (c.length !== 3) throw new Error('not 3 seeds'); med[m][w] = c[1]; } }
// a* = floor(200 * min_primary max_w med / 5000) / 200, kept as k/200
const best = m => Math.max(...W.map(w => med[m][w]));
const k = Math.floor(200 * Math.min(best('H-BAND'), best('RELU')) / 5000);
// v >= k/200  <=>  med * 200 >= k * 5000
const out = {};
for (const m of M) { const ok = W.filter(w => med[m][w] * 200 >= k * 5000);
  out[m] = ok.length ? { width: ok[0], below_a_star: false } : { width: 256, below_a_star: true }; }
const wj = JSON.parse(fs.readFileSync(path.join(d, 'widths.json'), 'utf8'));
const [p, q] = wj.a_star.split('/').map(Number);
const aOk = p * 200 === k * (q || 1);
let ok = aOk;
for (const m of M) ok = ok && out[m].width === wj.widths[m].width && out[m].below_a_star === wj.widths[m].below_a_star;
console.log(JSON.stringify({ a_star_k_over_200: k, medians: med, widths: out, agrees_with_widths_json: ok }));
process.exitCode = ok ? 0 : 1;
