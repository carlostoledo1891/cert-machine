#!/usr/bin/env node
'use strict';
// W2 · one calibration or red control of PREREG-6 (C1-C4 must ACCEPT, R1-R4 must REJECT).
//
//   node calibrate.js calib/R2.json [--json out/R2.json]
//
// Runs W2 on the control's circuit, compares with the expected verdict, and for a red control also checks each
// point PREREG-6 gives by hand: it lies in the stated ball, the circuit evaluated directly at it is wrong, and it
// satisfies at least one of the Lemma R systems W2 built for that ball (named in the output).
// Exit 0: the control behaved as PREREG-6 requires. Exit 1: it did not. Exit 2: no verdict.

const fs = require('fs');
const R = require('./rat');
const LR = require('./lemma-r');
const W2 = require('./w2');

function main(argv) {
  const args = argv.slice(2);
  const file = args.find((x) => !x.startsWith('--'));
  const ji = args.indexOf('--json');
  const raw = JSON.parse(fs.readFileSync(file, 'utf8'));
  let cand, out;
  try { cand = W2.readCandidate(raw); out = W2.check(cand); } catch (e) {
    console.log(`${raw.control} ${file}: W2 NO VERDICT (${e.message}) -> NOT FIRED`);
    return 2;
  }
  const lines = [];
  let ok = out.verdict === raw.expect;
  lines.push(`${raw.control} [${raw.name}] expect ${raw.expect}, W2 ${out.verdict} (${out.systems} systems, ${out.feasibleCount} feasible) -> ${ok ? 'AS REQUIRED' : 'WRONG'}`);
  if (out.verdict === 'REJECT') {
    const f = out.firstFeasible;
    lines.push(`   W2 names [${f.id}] y=(${f.point.join(', ')}): h=${f.evaluation.h}, output G(${f.evaluation.l})=${f.evaluation.out}, parity ${f.evaluation.parity}`);
  }
  const handOut = [];
  for (const hp of raw.hand || []) {
    const b = hp.ball.split('').map(Number);
    const y = hp.y.map(R.parse);
    const p = LR.parity(b);
    const ev = LR.evalCircuit(cand, y);
    const inBall = LR.inBall(cand, b, y);
    const wrong = R.cmp(ev.out, R.Q(p)) !== 0;
    const hits = LR.buildSystems(cand).filter((s) => s.ball.join('') === hp.ball && LR.satisfies(s.ineqs, y)).map((s) => s.id);
    const good = inBall && wrong && hits.length > 0;
    ok = ok && good;
    handOut.push({ ball: hp.ball, y: hp.y, inBall, g: R.str(ev.g), h: R.str(ev.h), l: R.str(ev.l), out: R.str(ev.out), parity: p, wrong, systems: hits, ok: good });
    lines.push(`   hand point ball ${hp.ball} y=(${hp.y.join(', ')}): in ball ${inBall}, h=${R.str(ev.h)}, output G(${R.str(ev.l)})=${R.str(ev.out)}, parity ${p}, ` +
      `wrong ${wrong}; lies in W2 system ${hits.length ? hits.map((x) => `[${x}]`).join(' ') : 'NONE'} -> ${good ? 'checked' : 'FAILED'}`);
  }
  lines.push(`   ${raw.control} ${ok ? 'FIRED' : 'NOT FIRED'}`);
  console.log(lines.join('\n'));
  if (ji >= 0 && args[ji + 1]) {
    fs.writeFileSync(args[ji + 1], JSON.stringify({ checker: 'W2', control: raw.control, name: raw.name, expect: raw.expect,
      candidate: W2.candidateEcho(cand), fired: ok, hand: handOut, ...out }, null, 1) + '\n');
  }
  return ok ? 0 : 1;
}

process.exitCode = main(process.argv);
