#!/usr/bin/env node
/* d3.js — row D3 of corpus/erdos1038-three-proofs/PREREG.md under A3-draft.md §1–§2: the three-way concordance of D.
   D3a: DPT's (q,u,v) system by the lab's verify.js, re-run unchanged against instruments/interval (as
        tools/build-report-lemniscate.js runs it), its enclosure now written to the record.
   D3bc: the one-cut system of Wang's Definitions.lean = Budala's (2.1)-(2.6), cert-machine's own code (onecut.js),
        BigInt fixed point at 1e-48.
   Controls first (c2, c3 and the hExp test before any real enclosure; c1 on the real enclosure before the verdict).
   usage: nice -n 19 node instruments/erdos1038-three/d3.js <out.json> */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), crypto = require('crypto');
const O = require('./onecut.js');
const B = O.BHP, H = O.H;
const ROOT = path.resolve(__dirname, '..', '..');
const OUT = process.argv[2] || path.join(ROOT, 'corpus/erdos1038-three-proofs/runs/mac-2026-12-01/D3.json');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const t0 = Date.now();
const rec = { row: 'D3', started: new Date().toISOString(), a3_draft_sha256: sha(path.join(ROOT, 'corpus/erdos1038-three-proofs/A3-draft.md')),
  code: {}, controls: {}, checks: {}, enclosures: {} };
for (const f of ['d3.js', 'onecut.js', 'hp.js']) rec.code[f] = sha(path.join(__dirname, f));
for (const f of ['interval.js', 'transcendental.js']) rec.code['interval/' + f] = sha(path.join(ROOT, 'instruments/interval', f));
const log = (...a) => console.log(...a);

/* ---- precondition: hExp against exact rational bounds of e = sum 1/j! (tail < 2/41!) and log(exp(x)) ∋ x ---- */
{
  let num = 0n, den = 1n, fact = 1n;
  for (let j = 0; j <= 40; j++) { if (j > 0) fact *= BigInt(j); num = num * fact + den; den = den * fact; const g = (a, b) => b ? g(b, a % b) : a; const d = g(num, den); num /= d; den /= d; }
  /* e in (num/den, num/den + 2/41!) */
  const f41 = fact * 41n;
  const e = H.hExp(B.fromInt(1));
  const okLo = e.lo * den <= num * H.S;                      /* lower end <= a lower bound of e is NOT required; we need e ∈ enclosure */
  const upNum = num * f41 + 2n * den, upDen = den * f41;
  const contains = e.lo * den <= num * H.S && e.hi * upDen >= upNum * H.S;
  const lx = ['-3.66065992241038892979251191992970501252839', '-0.5', '2.25'].map(s => {
    const x = B.fromDec(s); const back = H.hLog(H.hExp(x)); return back.lo <= x.lo && back.hi >= x.hi;
  });
  rec.checks.hExp_test = { e_enclosure: B.str(e, 46), contains_exact_e_bracket: contains, log_exp_roundtrip: lx, pass: contains && lx.every(Boolean) && okLo };
  log('hExp test', rec.checks.hExp_test.pass ? 'PASS' : 'FAIL');
  if (!rec.checks.hExp_test.pass) { finish('REFUSED', 'hExp test failed (instrument)'); }
}

/* ---- D3bc machinery ---- */
function roots(q, k2) {             /* q: hp interval; float proposals only seed the boxes */
  const qf = B.num(B.mid(q));
  const up = O.propU(qf, '+'), um = O.propU(qf, '-');
  const Up = O.rootU(B, q, B.make(B.fromDec(String(up - 1e-7)).lo, B.fromDec(String(up + 1e-7)).hi), '+', 40, k2);
  const Um = O.rootU(B, q, B.make(B.fromDec(String(um - 1e-7)).lo, B.fromDec(String(um + 1e-7)).hi), '-', 40, k2);
  return { Up, Um };
}
function at(q, k2) { const { Up, Um } = roots(q, k2); return Object.assign(O.lambdaG(B, q, Up, Um, k2), { Up, Um }); }
function signG(qdec, k2) { const r = at(B.fromDec(qdec), k2); return B.pos(r.G) ? 1 : B.negv(r.G) ? -1 : 0; }
const toDec = (x, d) => { const neg = x < 0n; const m = neg ? -x : x; const s = m.toString().padStart(49, '0'); return (neg ? '-' : '') + s.slice(0, -48) + '.' + s.slice(-48); };
function bracket(loDec, hiDec, k2, target) {   /* bisection on the sign of G at thin points */
  let a = B.fromDec(loDec).lo, b = B.fromDec(hiDec).lo;
  const sa = signG(toDec(a), k2), sb = signG(toDec(b), k2);
  if (!(sa === -1 && sb === 1)) return { ok: false, why: 'no certified sign change at the ends (' + sa + ', ' + sb + ')' };
  let steps = 0;
  while (b - a > target) {
    const m = (a + b) / 2n; const s = signG(toDec(m), k2); steps++;
    if (s === 0) return { ok: false, why: 'G undecided at a bisection point (resolution)', steps };
    if (s < 0) a = m; else b = m;
  }
  return { ok: true, qa: a, qb: b, steps };
}
function enclose(br, k2) {                     /* L over the bracket by the mean-value form */
  const Q = B.make(br.qa, br.qb), qm = B.mid(Q);
  const mid = at(qm, k2), whole = at(Q, k2);
  const L = B.add(mid.L, B.mul(whole.G, B.sub(Q, qm)));
  return { Q, L, Gq: whole.G, Up: mid.Up, Um: mid.Um };
}

/* ---- controls (before any real enclosure) ---- */
{
  /* c2: H's constant 2 -> 2.000000001; the system's L must leave Wang's window (refused as a concordance) */
  const br = bracket('0.0257', '0.0258', '2.000000001', 10n ** 30n);
  let c2 = { refused: false };
  if (br.ok) {
    const e = enclose(br, '2.000000001');
    const W = B.make(B.fromDec('1.834430475762661').lo, B.fromDec('1.834430475762662').hi);
    const inside = e.L.lo > W.lo && e.L.hi < W.hi;
    c2 = { L: B.str(e.L, 30), inside_wang_window: inside, refused: !inside };
  } else c2 = { refused: true, why: br.why };
  rec.controls.c2_mutated_H = c2; log('control c2 (mutated H)', c2.refused ? 'REFUSED (as required)' : 'ACCEPTED — instrument broken');
}
if (!rec.controls.c2_mutated_H.refused) finish('REFUSED', 'control c2 was accepted (S-6)');

/* ---- G consistency: G(0.03) against a symmetric difference quotient of Lambda (h = 1e-15) ---- */
{
  const q = B.fromDec('0.03'), h = B.fromDec('0.000000000000001');
  const g = at(q).G, Lp = at(B.add(q, h)).L, Lm = at(B.sub(q, h)).L;
  const fd = B.div(B.sub(Lp, Lm), B.mul(B.fromInt(2), h));
  const diff = B.sub(fd, g);
  rec.checks.G_consistency = { G: B.str(g, 30), difference_quotient: B.str(fd, 30), fd_minus_G: B.str(diff, 30),
    note: 'by the mean value theorem the quotient equals Lambda\'(xi) for some xi within 1e-15 of 0.03; agreement to ~1e-12 or better is the check (not a proof step)' };
  log('G consistency: G', B.str(g, 20), 'FD', B.str(fd, 20));
}

/* ---- D3bc ---- */
const br = bracket('0.0257', '0.0258', undefined, 10n ** 8n);   /* width <= 1e-40 */
if (!br.ok) finish('REFUSED', 'D3bc: ' + br.why);
/* c3 (after the bracket, before the verdict): the bracket shifted by 1e-20 must show no certified sign change */
{
  const sh = 10n ** 28n, lo = toDec(br.qa + sh), hi = toDec(br.qb + sh);
  const s1 = signG(lo), s2 = signG(hi);
  rec.controls.c3_shifted_bracket = { shift: '1e-20', lo, hi, signs: [s1, s2], refused: !(s1 === -1 && s2 === 1) };
  log('control c3 (bracket shifted 1e-20)', rec.controls.c3_shifted_bracket.refused ? 'REFUSED (as required)' : 'ACCEPTED — instrument broken');
  if (!rec.controls.c3_shifted_bracket.refused) finish('REFUSED', 'control c3 accepted (S-6)');
}
const E = enclose(br);
rec.enclosures.D3bc = { q_hat: B.str(E.Q, 46), bisection_steps: br.steps, L: B.str(E.L, 46), L_width: E.L.hi - E.L.lo + ' quanta of 1e-48',
  G_over_bracket: B.str(E.Gq, 46), u_plus_at_mid: B.str(E.Up, 40), u_minus_at_mid: B.str(E.Um, 40) };
log('D3bc q_hat', B.str(E.Q, 46)); log('D3bc L    ', B.str(E.L, 46));

/* ---- D3a: verify.js re-run unchanged ---- */
{
  const SCR = fs.mkdtempSync(path.join(os.tmpdir(), 'e1038-d3a-'));
  const vsrc = path.join(ROOT, 'legacy/research/challenges/lane/laneb-lemniscate/verify.js');
  fs.copyFileSync(vsrc, path.join(SCR, 'verify.js'));
  fs.mkdirSync(path.join(SCR, 'core'));
  fs.cpSync(path.join(ROOT, 'instruments/interval'), path.join(SCR, 'core/interval'), { recursive: true });
  let out = '', ok = true;
  try { out = cp.execSync('nice -n 19 node verify.js', { cwd: SCR, stdio: ['ignore', 'pipe', 'pipe'] }).toString(); } catch (e) { ok = false; out = String(e.stdout || e.message); }
  fs.rmSync(SCR, { recursive: true, force: true });
  const outFile = path.join(path.dirname(OUT), 'D3a-verify.out');
  fs.writeFileSync(outFile, out);
  const sum = /checks:\s*(\d+) passed,\s*(\d+) failed;\s*(\d+) mutation controls rejected/.exec(out);
  const dl = /^\s*D\s+=\s+(-?[\d.]+) \.\. (-?[\d.]+)\s*$/m.exec(out);
  const verdictLine = (out.match(/VERDICT[^\n]*/) || [''])[0];
  rec.enclosures.D3a = { verify_js_sha256: sha(vsrc), exit_ok: ok, summary: sum ? sum[0] : null, verdict_line: verdictLine,
    D_40_decimals: dl ? '[' + dl[1] + ', ' + dl[2] + ']' : null, output_file: path.basename(outFile), output_sha256: sha(outFile),
    reading: 'Appendix A at c6baa6e3 states the equations verify.js transcribes (A3-draft.md §1): PASSES',
    source_of_august_check: 'REFUSED (reading): the PDF the 2026-08-04 check ran against cannot be pinned (A3-draft.md §1)' };
  log('D3a', rec.enclosures.D3a.summary, rec.enclosures.D3a.D_40_decimals);
}

/* ---- c1 on the real enclosure, then the verdict ---- */
function digits(enc, claimed) {      /* truncation or half-up rounding at the printed number of decimals */
  const m = claimed.match(/^(\d+)\.(\d+)$/); const dec = BigInt(m[2].length);
  const unit = 10n ** (48n - dec), c = BigInt(m[1] + m[2]), half = 5n * 10n ** (48n - dec - 1n);
  const tLo = enc.lo / unit, tHi = enc.hi / unit, rLo = (enc.lo + half) / unit, rHi = (enc.hi + half) / unit;
  if (tLo === tHi && tLo === c) return 'truncation';
  if (rLo === rHi && rLo === c) return 'rounded';
  return null;
}
const DPT30 = '1.834430475762661711090753635125';
rec.controls.c1_tampered_digit = { claimed: '1.834430475762661711090753635126', mode: digits(E.L, '1.834430475762661711090753635126') };
rec.controls.c1_tampered_digit.refused = rec.controls.c1_tampered_digit.mode === null;
log('control c1 (tampered digit)', rec.controls.c1_tampered_digit.refused ? 'REFUSED (as required)' : 'ACCEPTED — instrument broken');
if (!rec.controls.c1_tampered_digit.refused) finish('REFUSED', 'control c1 accepted');

const W = B.make(B.fromDec('1.834430475762661').lo, B.fromDec('1.834430475762662').hi);
const Wq = B.make(B.fromDec('0.025715536866527').lo, B.fromDec('0.025715536866528').hi);
const budD = B.make(B.fromDec('1.834430475762661711090753635124786142').lo, B.fromDec('1.834430475762661711090753635124786145').hi);
const budQ = B.make(B.fromDec('0.02571553686652745032257637166391965343').lo, B.fromDec('0.02571553686652745032257637166391965346').hi);
const strictIn = (a, w) => a.lo > w.lo && a.hi < w.hi;
let Da = null;
if (rec.enclosures.D3a.D_40_decimals) {
  const m = /\[(.*), (.*)\]/.exec(rec.enclosures.D3a.D_40_decimals);
  /* verify.js prints truncated 40-decimal renderings of its 1e-48 enclosure: widen by one unit of 1e-40 */
  Da = B.make(B.fromDec(m[1]).lo - 10n ** 8n, B.fromDec(m[2]).hi + 10n ** 8n);
}
const checks = {
  D3a_exit_and_all_checks: !!(rec.enclosures.D3a.exit_ok && rec.enclosures.D3a.summary && /\s0 failed/.test(rec.enclosures.D3a.summary)),
  D3a_in_wang_window: Da ? strictIn(Da, W) : false,
  D3bc_in_wang_window: strictIn(E.L, W),
  D3bc_qhat_in_wang_qstar_window: strictIn(E.Q, Wq),
  D3a_D3bc_intersect: Da ? (Da.lo <= E.L.hi && E.L.lo <= Da.hi) : false,
  DPT_30_decimals_vs_D3bc: digits(E.L, DPT30),
  DPT_30_decimals_vs_D3a: Da ? digits(Da, DPT30) : null,
  Budala_D_bracket_contains_D3bc: E.L.lo >= budD.lo && E.L.hi <= budD.hi,
  Budala_q_bracket_contains_D3bc_qhat: E.Q.lo >= budQ.lo && E.Q.hi <= budQ.hi,
  Budala_48_decimal_value_inside_D3bc: (v => v.lo >= E.L.lo && v.hi <= E.L.hi)(B.fromDec('1.834430475762661711090753635124786143020880882059')),   /* constant_system.md; COMPUTED, not in the rule */
  width_D3bc_below_1e30: (E.L.hi - E.L.lo) < 10n ** 18n,
  width_D3a_below_1e30: Da ? (Da.hi - Da.lo) < 10n ** 18n : false,
};
rec.checks.verdict_inputs = checks;
const pass = checks.D3a_exit_and_all_checks && checks.D3a_in_wang_window && checks.D3bc_in_wang_window && checks.D3a_D3bc_intersect
  && checks.DPT_30_decimals_vs_D3bc && checks.DPT_30_decimals_vs_D3a && checks.Budala_D_bracket_contains_D3bc
  && checks.width_D3bc_below_1e30 && checks.width_D3a_below_1e30;
const disjoint = Da && !(Da.lo <= E.L.hi && E.L.lo <= Da.hi);
finish(pass ? 'CERTIFIED' : disjoint ? 'REFUTED (concordance; recorder never writes this alone — needs a person and an amendment)' : 'REFUSED',
  pass ? 'D3a and D3bc intersect, lie inside Wang\'s window, match DPT\'s 30 decimals and Budala\'s printed bracket, widths < 1e-30'
       : 'see verdict_inputs');

function finish(word, why) {
  rec.verdict = word; rec.why = why; rec.seconds = (Date.now() - t0) / 1000; rec.finished = new Date().toISOString();
  rec.memory_max_rss_mb = Math.round(process.resourceUsage().maxRSS / 1024);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, JSON.stringify(rec, null, 1) + '\n');
  log('D3:', word, '—', why, '(' + rec.seconds + ' s)');
  process.exit(0);
}
