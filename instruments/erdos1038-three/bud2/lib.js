/* bud2/lib.js — shared machinery of the A4 deciders (corpus/erdos1038-three-proofs/A4-draft.md, sealed 3cfb79ed).
   cert-machine's own code. Deciding helpers carried over from ../bud.js (the A3 run-4 forms: the planted false version
   goes through the SAME threshold path as the real statement), plus: source-line capture from the release, 1-D and 2-D
   covers, the battery and memory guards, and D from the sealed D3 record. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), cp = require('child_process');
const O = require('../onecut.js');
const BD = O.BD, BH = O.BHP, H = O.H, IV = O.IV, TR = O.TR;
const ROOT = path.resolve(__dirname, '..', '..', '..');
const REL = '/Users/carlostoledo/Projects/erdos1038-scout/budala-release/x/erdos_1038_public_verification_v1.0.0';
const PAPER = '/Users/carlostoledo/Projects/erdos1038-scout/txt/budala-preprint.txt';
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');

function makeRecord(family, out, classTable) {
  const rec = { family, started: new Date().toISOString(),
    amendments_sha256: sha(path.join(ROOT, 'corpus/erdos1038-three-proofs/AMENDMENTS.md')),   /* A4 sealed there (3cfb79ed) */
    seal_a4: fs.readFileSync(path.join(ROOT, 'corpus/erdos1038-three-proofs/SEAL-A4.sha256'), 'utf8'),
    inventory_sha256: {}, code: {}, classes: classTable, items: [], sources: {}, battery: [], log: [] };
  for (const f of fs.readdirSync(path.join(ROOT, 'corpus/erdos1038-three-proofs/A4-inventory')))
    rec.inventory_sha256[f] = sha(path.join(ROOT, 'corpus/erdos1038-three-proofs/A4-inventory', f));
  for (const f of ['lib.js', path.basename(require.main.filename)]) rec.code['bud2/' + f] = sha(path.join(__dirname, f));
  for (const f of ['onecut.js', 'hp.js']) rec.code[f] = sha(path.join(__dirname, '..', f));
  for (const f of ['interval.js', 'transcendental.js']) rec.code['interval/' + f] = sha(path.join(ROOT, 'instruments/interval', f));
  /* §2: the class table is written to disk BEFORE anything is evaluated */
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out.replace(/\.json$/, '.classes.json'), JSON.stringify({ family, written: new Date().toISOString(), classes: classTable }, null, 1) + '\n');
  rec.out = out;
  battery(rec, 'start');
  return rec;
}
/* source capture (§4.1): the cited line(s), re-read now, with the note's sha256 */
function src(rec, file, l0, l1) {
  const f = file === 'PAPER' ? PAPER : path.join(REL, file);
  const lines = fs.readFileSync(f, 'utf8').split('\n');
  if (!rec.sources[file]) rec.sources[file] = sha(f);
  return { file, lines: (l0) + '-' + (l1 || l0), text: lines.slice(l0 - 1, (l1 || l0)).join('\n') };
}
/* the battery guard (§5): below 25 % and on battery, pause until AC or above 40 % */
function battPct() {
  try { const s = cp.execSync('pmset -g batt', { encoding: 'utf8' }); const m = /(\d+)%; (\w+)/.exec(s); return { pct: +m[1], state: m[2], ac: /AC Power/.test(s) }; }
  catch (e) { return { pct: 100, state: 'unknown', ac: true }; }
}
let lastBatt = 0;
function battery(rec, where) {
  const now = Date.now();
  if (where !== 'start' && where !== 'family' && now - lastBatt < 15 * 60 * 1000) return;
  lastBatt = now;
  let b = battPct(); rec.battery.push({ at: new Date().toISOString(), where, pct: b.pct, state: b.state });
  if (b.pct < 25 && !b.ac) {
    rec.battery.push({ at: new Date().toISOString(), where, pause: 'below 25 % on battery' });
    const sab = new Int32Array(new SharedArrayBuffer(4));
    while (true) { Atomics.wait(sab, 0, 0, 60000); b = battPct(); if (b.ac || b.pct > 40) break; }
    rec.battery.push({ at: new Date().toISOString(), where, resume: b.pct + '% ' + b.state });
  }
  const rss = process.memoryUsage().rss / 2 ** 30;
  if (rss > 3.5) throw new Error('RSS ' + rss.toFixed(2) + ' GiB > 3.5 GiB: stopped (A4 §5)');
}
/* D: cert-machine's sealed D3bc enclosure (D3.json) */
function Dsealed() {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus/erdos1038-three-proofs/runs/mac-2026-12-01/D3.json'), 'utf8'));
  const m = /\[(.*), (.*)\]/.exec(d.enclosures.D3bc.L);
  return { hp: BH.make(BH.fromDec(m[1]).lo, BH.fromDec(m[2]).hi), dbl: [IV.nextDown(Number(m[1])), IV.nextUp(Number(m[2]))], str: d.enclosures.D3bc.L, sha: sha(path.join(ROOT, 'corpus/erdos1038-three-proofs/runs/mac-2026-12-01/D3.json')) };
}
const D_UPPER_BUDALA = '1.834430475762661711090753635124786145';

/* ---------------------------------------------------------------- deciding (from ../bud.js run 4) */
function decide(rec, id, statement, B, lhs, rel, thrDec, opt) {
  opt = opt || {};
  battery(rec, id);
  const t = Date.now();
  let X;
  try { X = lhs(); } catch (e) { return push(rec, { id, statement, backend: B.name, verdict: 'REFUSED (instrument: ' + e.message.slice(0, 120) + ')', source: opt.source, seconds: (Date.now() - t) / 1000 }); }
  const thrOf = (dec, o) => o.thrEnc || (dec === null ? B.fromInt(0) : B.fromDec(dec));
  const word = (X_, T_) => {
    const d = B.sub(X_, T_);
    if (rel === '>') return B.pos(d) ? 'CERTIFIED' : B.negv(d) || (B.hi(d) <= (B.name === 'double' ? 0 : 0n)) ? 'REFUTED' : 'REFUSED (resolution)';
    return B.negv(d) ? 'CERTIFIED' : B.pos(d) || (B.lo(d) >= (B.name === 'double' ? 0 : 0n)) ? 'REFUTED' : 'REFUSED (resolution)';
  };
  const w = B.sub(B.make(B.hi(X), B.hi(X)), B.make(B.lo(X), B.lo(X)));
  const pad = B.name === 'double' ? B.add(w, B.fromDec('0.000000000001')) : B.add(w, B.fromDec('0.' + '0'.repeat(39) + '1'));
  const pEnc = rel === '>' ? B.add(B.make(B.hi(X), B.hi(X)), pad) : B.sub(B.make(B.lo(X), B.lo(X)), pad);
  const toDecStr = v => B.name === 'double' ? v.toPrecision(25)
    : (v < 0n ? '-' : '') + ((v < 0n ? -v : v) / H.S).toString() + '.' + ((v < 0n ? -v : v) % H.S).toString().padStart(48, '0');
  const pDec = toDecStr(rel === '>' ? B.hi(pEnc) : B.lo(pEnc));
  const plantedThr = opt.thrEnc ? thrOf(null, { thrEnc: pEnc }) : thrOf(pDec, {});
  const cword = word(X, plantedThr);
  const control = { planted_threshold: opt.thrEnc ? B.str(pEnc, 25) : pDec, decided: cword, refused: cword !== 'CERTIFIED' };
  const real = control.refused ? word(X, thrOf(thrDec, opt)) : 'REFUSED (control accepted: instrument broken)';
  return push(rec, { id, statement, backend: B.name, lhs: B.str(X, opt.digits || 25),
    threshold: thrDec !== null ? thrDec : opt.thrEnc ? B.str(opt.thrEnc, 25) : '0', rel, control, verdict: real, source: opt.source, seconds: (Date.now() - t) / 1000 });
}
function exact(rec, id, statement, holds, plantedHolds, detail, source) {
  const control = { decided: plantedHolds ? 'CERTIFIED' : 'REFUTED', refused: !plantedHolds, planted: detail };
  const verdict = control.refused ? (holds ? 'CERTIFIED' : 'REFUTED') : 'REFUSED (control accepted: instrument broken)';
  return push(rec, { id, statement, backend: 'exact', control, verdict, source });
}
function cover1(a, b, n0, test, minW, rec) {
  const stack = []; for (let i = n0 - 1; i >= 0; i--) stack.push([a + (b - a) * i / n0, i === n0 - 1 ? b : a + (b - a) * (i + 1) / n0]);
  let boxes = 0, worst = null, failAt = null, unknownAt = null;
  while (stack.length) {
    if (rec && boxes % 2000 === 0) battery(rec, 'cover');
    const U = stack.pop(); boxes++;
    let r; try { r = test(U); } catch (e) { r = { s: 'unknown', why: e.message.slice(0, 80) }; }
    if (r.s === 'pass') { if (r.m !== undefined && (worst === null || r.m < worst.m)) worst = { m: r.m, U }; continue; }
    if (r.s === 'fail') { failAt = { U, why: r.why }; break; }
    if (U[1] - U[0] < minW) { unknownAt = { U, why: r.why }; break; }
    const m = (U[0] + U[1]) / 2; stack.push([m, U[1]]); stack.push([U[0], m]);
  }
  return { boxes, worst, failAt, unknownAt, ok: !failAt && !unknownAt };
}
function cover2(ax, bx, ay, by, nx, ny, test, minW, rec) {    /* boxes [x0,x1]x[y0,y1]; bisect the wider side (relative) */
  const stack = [];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++)
    stack.push([[ax + (bx - ax) * i / nx, i === nx - 1 ? bx : ax + (bx - ax) * (i + 1) / nx], [ay + (by - ay) * j / ny, j === ny - 1 ? by : ay + (by - ay) * (j + 1) / ny]]);
  let boxes = 0, worst = null, failAt = null, unknownAt = null;
  while (stack.length) {
    if (rec && boxes % 2000 === 0) battery(rec, 'cover');
    const [X, Y] = stack.pop(); boxes++;
    let r; try { r = test(X, Y); } catch (e) { r = { s: 'unknown', why: e.message.slice(0, 80) }; }
    if (r.s === 'pass') { if (r.m !== undefined && (worst === null || r.m < worst.m)) worst = { m: r.m, X, Y }; continue; }
    if (r.s === 'fail') { failAt = { X, Y, why: r.why }; break; }
    const wx = (X[1] - X[0]) / (bx - ax), wy = (Y[1] - Y[0]) / (by - ay);
    if (Math.max(X[1] - X[0], Y[1] - Y[0]) < minW) { unknownAt = { X, Y, why: r.why }; break; }
    if (wx >= wy) { const m = (X[0] + X[1]) / 2; stack.push([[X[0], m], Y], [[m, X[1]], Y]); }
    else { const m = (Y[0] + Y[1]) / 2; stack.push([X, [Y[0], m]], [X, [m, Y[1]]]); }
  }
  return { boxes, worst, failAt, unknownAt, ok: !failAt && !unknownAt };
}
/* a cover item: planted false version first (a cover that must NOT pass), then the real cover */
function coverItem(rec, id, statement, runReal, runPlanted, plantedWhat, source) {
  battery(rec, id);
  const t = Date.now();
  let pc; try { pc = runPlanted(); } catch (e) { pc = { ok: false, boxes: 0, err: e.message }; }
  const control = { planted: plantedWhat, refused: !pc.ok, boxes: pc.boxes, stopped: pc.failAt ? 'fail' : pc.unknownAt ? 'unresolved' : pc.err ? 'error' : 'covered' };
  let verdict, cv = null;
  if (!control.refused) verdict = 'REFUSED (control accepted: instrument broken)';
  else { cv = runReal(); verdict = cv.ok ? 'CERTIFIED' : cv.failAt ? 'REFUTED' : 'REFUSED (resolution)'; }
  return push(rec, { id, statement, backend: 'double', control, verdict, boxes: cv && cv.boxes,
    worst: cv && cv.worst ? cv.worst : null, failed_at: cv && (cv.failAt || cv.unknownAt) || null, source, seconds: (Date.now() - t) / 1000 });
}
function note(rec, id, verdict, why, source, extra) { return push(rec, Object.assign({ id, verdict, why, source }, extra || {})); }
function push(rec, it) {
  rec.items.push(it);
  console.log(String(it.id).padEnd(9), String(it.verdict).slice(0, 34).padEnd(34), it.control ? 'control ' + (it.control.refused ? 'refused' : 'ACCEPTED') : '', '|', (it.statement || it.why || '').slice(0, 90));
  return it;
}
function finish(rec, familyRule) {
  const by = {};
  for (const it of rec.items) by[it.verdict] = (by[it.verdict] || 0) + 1;
  rec.counts = by;
  rec.family_verdict = familyRule(rec);
  rec.seconds = (Date.now() - Date.parse(rec.started)) / 1000; rec.finished = new Date().toISOString();
  rec.memory_max_rss_mb = Math.round(process.resourceUsage().maxRSS / 1024);
  battery(rec, 'family');
  fs.writeFileSync(rec.out, JSON.stringify(rec, null, 1) + '\n');
  console.log(rec.family, '=>', rec.family_verdict.word, JSON.stringify(by), rec.seconds + ' s', rec.memory_max_rss_mb + ' MB');
}
/* §4 family rule: CERTIFIED only when every D, S, P item is CERTIFIED and no K item is REFUTED */
function familyRule(rec) {
  const cls = {}; for (const c of rec.classes) cls[c.id] = c.cls;
  const need = rec.items.filter(it => ['D', 'S', 'P'].includes(cls[it.id]));
  const bad = need.filter(it => it.verdict !== 'CERTIFIED');
  const kRef = rec.items.filter(it => cls[it.id] === 'K' && /^REFUTED/.test(it.verdict));
  const missing = rec.classes.filter(c => ['D', 'S', 'P'].includes(c.cls) && !rec.items.some(it => it.id === c.id)).map(c => c.id);
  const uRef = rec.classes.filter(c => c.cls === 'U').length, kNot = rec.items.filter(it => cls[it.id] === 'K' && it.verdict !== 'CERTIFIED').length;
  const ok = bad.length === 0 && kRef.length === 0 && missing.length === 0 && uRef === 0 && kNot === 0;
  return { word: ok ? 'CERTIFIED' : 'REFUSED', decided_DSP: need.length, not_certified_DSP: bad.map(i => i.id + ': ' + i.verdict), missing_DSP: missing,
    U_items_refused_reading: uRef, K_not_constructed: kNot };
}
module.exports = { O, BD, BH, H, IV, TR, ROOT, REL, PAPER, sha, makeRecord, src, battery, Dsealed, D_UPPER_BUDALA,
  decide, exact, cover1, cover2, coverItem, note, push, finish, familyRule };
