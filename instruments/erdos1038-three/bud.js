#!/usr/bin/env node
/* bud.js — rows BUD-C and BUD-U of corpus/erdos1038-three-proofs/PREREG.md under A3-draft.md §3: Budala's stated
   finite inequalities, re-decided with cert-machine's own code (onecut.js over instruments/interval doubles, exact
   BigInt rationals, and the BigInt fixed-point layer hp.js). Nothing of Budala's code is executed, imported or copied.
   Every inequality's PLANTED CONTROL (the same inequality with its threshold moved past our enclosure, i.e. a false
   statement) is run BEFORE the real one and must not be CERTIFIED.
   usage: nice -n 19 node instruments/erdos1038-three/bud.js <out.json> */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const O = require('./onecut.js');
const BD = O.BD, BH = O.BHP, H = O.H, IV = O.IV;
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = process.argv[2] || path.join(ROOT, 'corpus/erdos1038-three-proofs/runs/mac-2026-12-01/BUD.json');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const t0 = Date.now();
const rec = { rows: 'BUD-C, BUD-U', started: new Date().toISOString(),
  a3_draft_sha256: sha(path.join(ROOT, 'corpus/erdos1038-three-proofs/A3-draft.md')), code: {}, items: [] };
for (const f of ['bud.js', 'onecut.js', 'hp.js']) rec.code[f] = sha(path.join(__dirname, f));
for (const f of ['interval.js', 'transcendental.js']) rec.code['interval/' + f] = sha(path.join(ROOT, 'instruments/interval', f));
const log = (...a) => console.log(...a);

/* ---------------------------------------------------------------- deciding one inequality
   lhs(): an enclosure (backend B) of the left side; rel: '>' or '<'; thr: the threshold as an enclosure.
   control: the threshold moved past our enclosure by `slack` beyond it (so the planted statement is false). */
function decide(id, row, statement, B, lhs, rel, thrDec, opt) {
  opt = opt || {};
  const t = Date.now();
  const X = lhs();
  /* the ONE path by which a threshold enters a decision; the planted control goes through it too */
  const thrOf = (dec, o) => o.thrEnc || (dec === null ? B.fromInt(0) : B.fromDec(dec));
  const word = (X_, T_) => {
    const d = B.sub(X_, T_);
    if (rel === '>') return B.pos(d) ? 'CERTIFIED' : B.negv(d) || (B.hi(d) <= (B.name === 'double' ? 0 : 0n)) ? 'REFUTED' : 'REFUSED (resolution)';
    return B.negv(d) ? 'CERTIFIED' : B.pos(d) || (B.lo(d) >= (B.name === 'double' ? 0 : 0n)) ? 'REFUTED' : 'REFUSED (resolution)';
  };
  /* planted control first: a threshold past our enclosure (by its width + 1e-12, or + 1e-40 in fixed point), fed in
     the same form as the real one (an enclosure if the real one is an enclosure, a decimal string otherwise) */
  const w = B.sub(B.make(B.hi(X), B.hi(X)), B.make(B.lo(X), B.lo(X)));
  const pad = B.name === 'double' ? B.add(w, B.fromDec('0.000000000001')) : B.add(w, B.fromDec('0.' + '0'.repeat(39) + '1'));
  const pEnc = rel === '>' ? B.add(B.make(B.hi(X), B.hi(X)), pad) : B.sub(B.make(B.lo(X), B.lo(X)), pad);
  const toDecStr = v => B.name === 'double' ? v.toPrecision(25).replace(/^(-?\d+)$/, '$1.0')
    : (v < 0n ? '-' : '') + ((v < 0n ? -v : v) / H.S).toString() + '.' + ((v < 0n ? -v : v) % H.S).toString().padStart(48, '0');
  const pDec = toDecStr(rel === '>' ? B.hi(pEnc) : B.lo(pEnc));
  const plantedThr = opt.thrEnc ? thrOf(null, { thrEnc: pEnc }) : thrOf(pDec, {});
  const cword = word(X, plantedThr);
  const control = { planted_threshold: opt.thrEnc ? B.str(pEnc, 25) : pDec, decided: cword, refused: cword !== 'CERTIFIED' };
  const real = control.refused ? word(X, thrOf(thrDec, opt)) : 'REFUSED (control accepted: instrument broken)';
  const it = { id, row, statement, backend: B.name, lhs: B.str(X, opt.digits || 25), threshold: thrDec !== null ? thrDec : opt.thrEnc ? B.str(opt.thrEnc, 25) : '0',
    control, verdict: real, seconds: (Date.now() - t) / 1000 };
  rec.items.push(it);
  log(id.padEnd(8), real.padEnd(22), 'control', control.refused ? 'refused' : 'ACCEPTED', '|', statement);
  return it;
}
function exact(id, row, statement, holds, plantedHolds, detail) {   /* exact BigInt statements; control = a falsified variant */
  const control = { decided: plantedHolds ? 'CERTIFIED' : 'REFUTED', refused: !plantedHolds };
  const verdict = control.refused ? (holds ? 'CERTIFIED' : 'REFUTED') : 'REFUSED (control accepted: instrument broken)';
  rec.items.push({ id, row, statement, backend: 'exact BigInt', detail, control, verdict });
  log(id.padEnd(8), verdict.padEnd(22), 'control', control.refused ? 'refused' : 'ACCEPTED', '|', statement);
}
/* interval cover of [a,b] (doubles) by adaptive bisection; test(U) -> 'pass' | 'fail' | 'unknown' */
function cover(a, b, n0, test, minW) {
  const stack = []; for (let i = n0 - 1; i >= 0; i--) stack.push([a + (b - a) * i / n0, i === n0 - 1 ? b : a + (b - a) * (i + 1) / n0]);
  let boxes = 0, worst = null, failAt = null, unknownAt = null;
  while (stack.length) {
    const U = stack.pop(); boxes++;
    let r; try { r = test(U); } catch (e) { r = { s: 'unknown', why: e.message }; }
    if (r.s === 'pass') { if (r.m !== undefined && (worst === null || r.m < worst.m)) worst = { m: r.m, U }; continue; }
    if (r.s === 'fail') { failAt = { U, why: r.why }; break; }
    if (U[1] - U[0] < minW) { unknownAt = { U, why: r.why }; break; }
    const m = (U[0] + U[1]) / 2; stack.push([m, U[1]]); stack.push([U[0], m]);
  }
  return { boxes, worst, failAt, unknownAt, ok: !failAt && !unknownAt };
}
function coverItem(id, row, statement, a, b, n0, test, minW, plantedTest) {
  const t = Date.now();
  const pc = cover(a, b, n0, plantedTest, minW);          /* control first */
  const control = { refused: !pc.ok, boxes: pc.boxes, stopped: pc.failAt ? 'fail' : pc.unknownAt ? 'unresolved' : 'covered' };
  let verdict, cv = null;
  if (!control.refused) verdict = 'REFUSED (control accepted: instrument broken)';
  else { cv = cover(a, b, n0, test, minW); verdict = cv.ok ? 'CERTIFIED' : cv.failAt ? 'REFUTED' : 'REFUSED (resolution)'; }
  rec.items.push({ id, row, statement, backend: 'double', range: [a, b], control, verdict,
    boxes: cv && cv.boxes, worst_margin: cv && cv.worst ? { margin: cv.worst.m, box: cv.worst.U } : null,
    failed_at: cv && (cv.failAt || cv.unknownAt) || null, seconds: (Date.now() - t) / 1000 });
  log(id.padEnd(8), verdict.padEnd(22), 'control', control.refused ? 'refused' : 'ACCEPTED', '| boxes', cv && cv.boxes, '|', statement);
}
const dd = x => BD.fromDec(String(x));
/* root boxes over a u-interval (doubles): proposals at both ends, padded; the Newton inclusion decides */
function rootsOver(U) {
  const a = [O.propW(U[0], 'R'), O.propW(U[1], 'R')], b = [O.propW(U[0], 'L'), O.propW(U[1], 'L')];
  const box = (p) => { const lo = Math.min(...p), hi = Math.max(...p), pad = (hi - lo) * 1.0 + 1e-12 * (1 + hi); return [lo - pad, hi + pad]; };
  return { WR: O.rootW(BD, U, box(a), 'R', 30), WL: O.rootW(BD, U, box(b), 'L', 30) };
}

/* ================================================================ BUD-C */
const U0LO = '2.09045650708828925929014634202086900672159', U0HI = '2.09045650708828925929014634202086900672160';
/* C1 (hp): uT - B changes sign across the printed u0 bracket; a0 = 2T^2 - 1 over it inside the printed a0 bracket */
{
  const Dfun = u => { const one = BH.fromInt(1), q = BH.exp(BH.neg(u)); const T = BH.div(BH.sub(one, q), BH.add(one, q));
    const Bv = BH.add(BH.sub(u, H.H_LN2), BH.mul(BH.fromInt(2), BH.log(BH.add(one, q)))); return { d: BH.sub(BH.mul(u, T), Bv), T }; };
  decide('C1a', 'BUD-C', 'uT(u) - B(u) < 0 at u = 2.09045650708828925929014634202086900672159', BH, () => Dfun(BH.fromDec(U0LO)).d, '<', null, { digits: 46 });
  decide('C1b', 'BUD-C', 'uT(u) - B(u) > 0 at u = 2.09045650708828925929014634202086900672160', BH, () => Dfun(BH.fromDec(U0HI)).d, '>', null, { digits: 46 });
  const U = BH.make(BH.fromDec(U0LO).lo, BH.fromDec(U0HI).hi);
  const T = Dfun(U).T; const a0 = BH.sub(BH.mul(BH.fromInt(2), BH.mul(T, T)), BH.fromInt(1));
  decide('C1c', 'BUD-C', 'a0 = 2T(u0)^2 - 1 > 0.216626132116051800872149480350594596', BH, () => a0, '>', '0.216626132116051800872149480350594596', { digits: 46 });
  decide('C1d', 'BUD-C', 'a0 = 2T(u0)^2 - 1 < 0.216626132116051800872149480350594600', BH, () => a0, '<', '0.216626132116051800872149480350594600', { digits: 46 });
}
/* C2 (doubles + exact) */
{
  const u0 = BD.fromDec(U0LO)[0];
  for (const [w, br] of [['0.152', 'R'], ['1.489', 'L']]) {
    const W = dd(w);
    coverItem('C2-Hu' + br, 'BUD-C', 'H_u(u, ' + w + ') > 0 for u in [u0, 2.1]', u0, 2.1, 16,
      U => { const g = O.Hu(BD, U, W, br).g[0]; return BD.pos(g) ? { s: 'pass', m: g[0] } : BD.negv(g) ? { s: 'fail' } : { s: 'unknown' }; }, 1e-9,
      U => { const g = O.Hu(BD, U, W, br).g[0]; const thr = 10; return g[0] > thr ? { s: 'pass' } : g[1] < thr ? { s: 'fail' } : { s: 'unknown' }; });
    decide('C2-H' + br, 'BUD-C', 'H(2.1, ' + w + ') < 0', BD, () => O.Hu(BD, dd('2.1'), W, br).v, '<', null);
  }
  decide('C2-q', 'BUD-C', 'q = e^{-u} < 0.124 for u >= u0 (at u0\'s lower end; q decreasing)', BD, () => BD.exp(BD.neg(dd(U0LO))), '<', '0.124');
  /* 2(1.489 - 0.152 - 0.124)/(1 + 0.124)^2 > 1.92025176986107065, exactly: 2426000/1263376 vs 192025176986107065/10^17 */
  const lhsN = 2426000n, lhsD = 1263376n, tN = 192025176986107065n, tD = 10n ** 17n;
  exact('C2-ell', 'BUD-C', '2(1.489 - 0.152 - 0.124)/(1 + 0.124)^2 > 1.92025176986107065', lhsN * tD > tN * lhsD,
    lhsN * tD > (tN + 10n ** 12n) * lhsD, 'planted: threshold + 1e-5 (past the value 1.9202517698610706551…)');
}
/* C3 (doubles): ell > 1.86451404560822112867 on [2.1, 2.5] */
{
  const thr = dd('1.86451404560822112867');
  const ellBox = U => { const { WR, WL } = rootsOver(U); return O.ellJet(BD, U, WR, WL).ell; };
  coverItem('C3', 'BUD-C', 'ell(u) > 1.86451404560822112867 for u in [2.1, 2.5]', 2.1, 2.5, 40,
    U => { const e = ellBox(U); return e[0] > thr[1] ? { s: 'pass', m: e[0] - thr[1] } : e[1] < thr[0] ? { s: 'fail' } : { s: 'unknown' }; }, 1e-7,
    U => { const e = ellBox(U); const t2 = 1.95; return e[0] > t2 ? { s: 'pass' } : e[1] < t2 ? { s: 'fail' } : { s: 'unknown' }; });
}
/* C4 (doubles): ell' < 0 on [2.5, 3.64]; ell'' > 0 on [3.64, 3.68]; ell' > 0 on [3.68, 6] */
{
  const jet = U => { const { WR, WL } = rootsOver(U); return O.ellJet(BD, U, WR, WL); };
  const neg1 = U => { const d = jet(U).d1; return d[1] < 0 ? { s: 'pass', m: -d[1] } : d[0] > 0 ? { s: 'fail' } : { s: 'unknown' }; };
  const pos1 = U => { const d = jet(U).d1; return d[0] > 0 ? { s: 'pass', m: d[0] } : d[1] < 0 ? { s: 'fail' } : { s: 'unknown' }; };
  const pos2 = U => { const d = jet(U).d2; return d[0] > 0 ? { s: 'pass', m: d[0] } : d[1] < 0 ? { s: 'fail' } : { s: 'unknown' }; };
  const above = k => U => { const d = jet(U).d2; return d[0] > k ? { s: 'pass' } : d[1] < k ? { s: 'fail' } : { s: 'unknown' }; };
  /* controls: the same sign claim on a range that crosses the stationary point (false), and ell'' above 0.05 (false) */
  const ctlCross = (a, b, t) => cover(a, b, 8, t, 1e-6);
  const items = [
    ['C4a', "ell'(u) < 0 for u in [2.5, 3.64]", 2.5, 3.64, 114, neg1, () => ctlCross(3.60, 3.70, neg1)],
    ['C4b', "ell''(u) > 0 for u in [3.64, 3.68]", 3.64, 3.68, 4, pos2, () => cover(3.64, 3.68, 4, above(0.05), 1e-6)],
    ['C4c', "ell'(u) > 0 for u in [3.68, 6]", 3.68, 6, 232, pos1, () => ctlCross(3.60, 3.70, pos1)],
  ];
  for (const [id, st, a, b, n0, test, ctl] of items) {
    const t = Date.now();
    const pc = ctl(); const control = { refused: !pc.ok, boxes: pc.boxes, stopped: pc.failAt ? 'fail' : pc.unknownAt ? 'unresolved' : 'covered',
      planted: id === 'C4b' ? "ell'' > 0.05 on [3.64, 3.68]" : 'the same sign claim on [3.60, 3.70], which crosses the stationary point' };
    let verdict, cv = null;
    if (!control.refused) verdict = 'REFUSED (control accepted: instrument broken)';
    else { cv = cover(a, b, n0, test, 1e-7); verdict = cv.ok ? 'CERTIFIED' : cv.failAt ? 'REFUTED' : 'REFUSED (resolution)'; }
    rec.items.push({ id, row: 'BUD-C', statement: st, backend: 'double', range: [a, b], control, verdict, boxes: cv && cv.boxes,
      worst_margin: cv && cv.worst ? { margin: cv.worst.m, box: cv.worst.U } : null, failed_at: cv && (cv.failAt || cv.unknownAt) || null,
      seconds: (Date.now() - t) / 1000 });
    log(id.padEnd(8), verdict.padEnd(22), 'control', control.refused ? 'refused' : 'ACCEPTED', '| boxes', cv && cv.boxes, '|', st);
  }
}
/* C5 (hp): the tail u >= 6 */
{
  const one = BH.fromInt(1), Q = BH.exp(BH.fromInt(-6)), Q2 = BH.mul(Q, Q);
  decide('C5a', 'BUD-C', '2 - Q - 4Q^2 - 2Q^3 > 0, Q = e^{-6}', BH,
    () => BH.sub(BH.sub(BH.sub(BH.fromInt(2), Q), BH.mul(BH.fromInt(4), Q2)), BH.mul(BH.fromInt(2), BH.mul(Q2, Q))), '>', null);
  const A6 = BH.div(BH.add(BH.sub(BH.fromInt(6), H.H_LN2), BH.mul(BH.fromInt(2), BH.log(BH.add(one, Q)))), BH.fromInt(6));
  decide('C5b', 'BUD-C', 'log(2*1.43) + A(6) log(0.43/(1.43 - Q^2)) < -0.01299', BH,
    () => BH.add(BH.log(BH.fromDec('2.86')), BH.mul(A6, BH.log(BH.div(BH.fromDec('0.43'), BH.sub(BH.fromDec('1.43'), Q2))))), '<', '-0.01299');
  decide('C5c', 'BUD-C', '2(1.43 - 1/2 - Q)/(1 + Q)^2 > 1.84588019506400953516', BH,
    () => { const opq = BH.add(one, Q); return BH.div(BH.mul(BH.fromInt(2), BH.sub(BH.fromDec('0.93'), Q)), BH.mul(opq, opq)); }, '>', '1.84588019506400953516', { digits: 30 });
}
/* C6 (hp): the stationary point bracket and the induced q*, ell* */
{
  const ULO = '3.66065992241038892979251191992970501252839', UHI = '3.66065992241038892979251191992970501252840';
  const wRf = O.propW(3.6606599224103889, 'R'), wLf = O.propW(3.6606599224103889, 'L');
  const hbox = (x, r) => BH.make(BH.fromDec(String(x - r)).lo, BH.fromDec(String(x + r)).hi);
  const jetAt = U => { const WR = O.rootW(BH, U, hbox(wRf, 1e-7), 'R', 40), WL = O.rootW(BH, U, hbox(wLf, 1e-7), 'L', 40); return O.ellJet(BH, U, WR, WL); };
  decide('C6a', 'BUD-C', "ell'(u) < 0 at u = " + ULO, BH, () => jetAt(BH.fromDec(ULO)).d1, '<', null, { digits: 46 });
  decide('C6b', 'BUD-C', "ell'(u) > 0 at u = " + UHI, BH, () => jetAt(BH.fromDec(UHI)).d1, '>', null, { digits: 46 });
  const U = BH.make(BH.fromDec(ULO).lo, BH.fromDec(UHI).hi), um = BH.mid(U);
  const q = BH.exp(BH.neg(U));
  decide('C6c', 'BUD-C', 'q* = e^{-u*} > 0.025715536866527450322576371663919652', BH, () => q, '>', '0.025715536866527450322576371663919652', { digits: 46 });
  decide('C6d', 'BUD-C', 'q* = e^{-u*} < 0.025715536866527450322576371663919655', BH, () => q, '<', '0.025715536866527450322576371663919655', { digits: 46 });
  const ell = BH.add(jetAt(um).ell, BH.mul(jetAt(U).d1, BH.sub(U, um)));      /* mean-value form over the bracket */
  decide('C6e', 'BUD-C', 'ell* > 1.834430475762661711090753635124786142', BH, () => ell, '>', '1.834430475762661711090753635124786142', { digits: 46 });
  decide('C6f', 'BUD-C', 'ell* < 1.834430475762661711090753635124786145', BH, () => ell, '<', '1.834430475762661711090753635124786145', { digits: 46 });
}

/* ================================================================ BUD-U (doubles and exact) */
{
  const B = BD, one = B.fromInt(1), two = B.fromInt(2);
  const r = (n, d) => B.div(B.fromInt(n), B.fromInt(d));
  const s2 = B.sqrt(two), Bv = B.mul(two, s2), q = B.sqrt(s2), h = r(9, 25), d = B.div(B.sub(s2, one), two);
  const s = B.sqrt(B.div(B.fromInt(5), B.sub(B.mul(B.fromInt(8), s2), B.fromInt(3))));
  const atanh = x => B.mul(r(1, 2), B.log(B.div(B.add(one, x), B.sub(one, x))));
  decide('U1', 'BUD-U', 'arsinh(1) = log(1 + sqrt2) > 5/6', B, () => B.log(B.add(one, s2)), '>', null, { thrEnc: r(5, 6) });
  exact('U2a', 'BUD-U', '275807^2 - 2*195025^2 = -1', 275807n ** 2n - 2n * 195025n ** 2n === -1n, 275807n ** 2n - 2n * 195025n ** 2n === 1n, 'planted: = +1');
  exact('U2b', 'BUD-U', 'b0 = 551614/195025 < 2 sqrt2 (551614^2 < 8*195025^2)', 551614n ** 2n < 8n * 195025n ** 2n, 551614n ** 2n > 8n * 195025n ** 2n, 'planted: the reversed inequality');
  const G = x => B.sub(B.mul(B.log(r(11, 4)), B.log(B.sub(x, r(3, 4)))), B.mul(B.log(r(3, 4)), B.log(B.sub(x, r(11, 4)))));
  decide('U2c', 'BUD-U', 'G(2 sqrt2) = log(11/4) log(B - 3/4) - log(3/4) log(B - 11/4) > 0', B, () => G(Bv), '>', null);
  decide('U2d', 'BUD-U', 'G(b0) > 24117/3125000', B, () => G(r(551614, 195025)), '>', null, { thrEnc: r(24117, 3125000) });
  decide('U3a', 'BUD-U', 'log(11/4) > 2529/2500', B, () => B.log(r(11, 4)), '>', null, { thrEnc: r(2529, 2500) });
  decide('U3b', 'BUD-U', 'log(1621381/780100) > 1829/2500', B, () => B.log(r(1621381, 780100)), '>', null, { thrEnc: r(1829, 2500) });
  decide('U3c', 'BUD-U', 'log(4/3) < 2877/10000', B, () => B.log(r(4, 3)), '<', null, { thrEnc: r(2877, 10000) });
  decide('U3d', 'BUD-U', 'log(780100/61181) < 1591/625', B, () => B.log(r(780100, 61181)), '<', null, { thrEnc: r(1591, 625) });
  exact('U4a', 'BUD-U', '(11892/10000)^4 < 2 < (118921/100000)^4', 11892n ** 4n < 2n * 10000n ** 4n && 2n * 100000n ** 4n < 118921n ** 4n,
    11893n ** 4n < 2n * 10000n ** 4n, 'planted: (11893/10000)^4 < 2');
  exact('U4b', 'BUD-U', '(141421/100000)^2 < 2 < (707107/500000)^2 and 707107/500000 < 70711/50000',
    141421n ** 2n < 2n * 100000n ** 2n && 2n * 500000n ** 2n < 707107n ** 2n && 707107n * 50000n < 70711n * 500000n,
    141422n ** 2n < 2n * 100000n ** 2n, 'planted: 141422^2 < 2*10^10');
  /* (54): 5 - (77551/10^5)^2 (8*707107/500000 - 3) = 1611417193/625000000000000, exactly */
  { const N = 5n * 10n ** 10n * 500000n - 77551n ** 2n * (8n * 707107n - 3n * 500000n), D = 10n ** 10n * 500000n;
    exact('U4c', 'BUD-U', '5 - (77551/100000)^2 (8*707107/500000 - 3) = 1611417193/625000000000000 > 0',
      N * 625000000000000n === 1611417193n * D && N > 0n, N * 625000000000000n === 1611417194n * D, 'planted: remainder 1611417194/…'); }
  decide('U4d', 'BUD-U', 's = sqrt(5/(8 sqrt2 - 3)) > 77551/100000', B, () => s, '>', null, { thrEnc: r(77551, 100000) });
  decide('U4e', 'BUD-U', '(qs)^2 = 5 sqrt2/(8 sqrt2 - 3) < (92225/100000)^2', B, () => B.mul(B.mul(q, s), B.mul(q, s)), '<', null,
    { thrEnc: B.mul(r(92225, 100000), r(92225, 100000)) });
  /* (55) the cross-multiplication remainder, in the same convention as (54): (92225/10^5)^2 (8y - 3) - 5y at
     y = 141421/100000 equals 21895041/200000000000 > 0. (Run 2 read it as the plain difference (92225/10^5)^2 - 5y/(8y-3)
     and returned REFUTED; that was cert-machine's misreading, corrected here — see runs/mac-2026-12-01/RUNLOG.md.) */
  { const y0 = 141421n, yd = 100000n;          /* y = y0/yd; t = 92225^2/10^10 */
    const N = 92225n ** 2n * (8n * y0 - 3n * yd) - 5n * y0 * 10n ** 10n, D = 10n ** 10n * yd;   /* t(8y-3) - 5y = N/D */
    exact('U4f', 'BUD-U', '(92225/100000)^2 (8y - 3) - 5y at y = 141421/100000 equals 21895041/200000000000 > 0',
      N * 200000000000n === 21895041n * D && N > 0n, N * 200000000000n === 21895042n * D, 'planted: remainder 21895042/…'); }
  decide('U5a', 'BUD-U', 'log((q+1)/(q-1)) > 6121/2500, q = 2^{1/4}', B, () => B.log(B.div(B.add(q, one), B.sub(q, one))), '>', null, { thrEnc: r(6121, 2500) });
  decide('U5b', 'BUD-U', 'log(1/d) < 7873/5000, d = (sqrt2 - 1)/2', B, () => B.neg(B.log(d)), '<', null, { thrEnc: r(7873, 5000) });
  decide('U5c', 'BUD-U', 'artanh s > 517/500', B, () => atanh(s), '>', null, { thrEnc: r(517, 500) });
  decide('U5d', 'BUD-U', 'artanh(qs) < 16039/10000', B, () => atanh(B.mul(q, s)), '<', null, { thrEnc: r(16039, 10000) });
  const W2 = B.add(B.mul(B.add(q, h), B.log(d)), B.log(B.div(B.add(q, one), B.sub(q, one))));
  decide('U6a', 'BUD-U', 'W(2) = (q+h) log d + log((q+1)/(q-1)) > 1/125', B, () => W2, '>', null, { thrEnc: r(1, 125) });
  const W34 = B.add(W2, B.sub(B.mul(B.mul(two, B.add(q, h)), atanh(s)), B.mul(two, atanh(B.mul(q, s)))));
  decide('U6b', 'BUD-U', 'W(3/4) = W(2) + 2(q+h) artanh s - 2 artanh(qs) > 1233/312500', B, () => W34, '>', null, { thrEnc: r(1233, 312500) });
  decide('U6c', 'BUD-U', 'q(2 - x)/x - h > 0 at x = 3/4', B, () => B.sub(B.mul(q, r(5, 3)), h), '>', null);
}

/* ================================================================ summary */
const byRow = {};
for (const it of rec.items) { (byRow[it.row] = byRow[it.row] || []).push(it.verdict); }
rec.summary = {};
for (const [row, vs] of Object.entries(byRow)) {
  const n = vs.length, c = vs.filter(v => v === 'CERTIFIED').length;
  rec.summary[row] = { inequalities: n, certified: c, other: vs.filter(v => v !== 'CERTIFIED'),
    controls_refused: rec.items.filter(i => i.row === row && i.control.refused).length };
}
rec.seconds = (Date.now() - t0) / 1000; rec.finished = new Date().toISOString();
rec.memory_max_rss_mb = Math.round(process.resourceUsage().maxRSS / 1024);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(rec, null, 1) + '\n');
log(JSON.stringify(rec.summary), rec.seconds + ' s', rec.memory_max_rss_mb + ' MB');
