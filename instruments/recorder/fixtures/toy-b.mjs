// toy-b.mjs — toy decider B of the lane recorder's fixtures (cert-machine 2.0, pilot 1). Node, no dependencies.
//
// The same question as toy-a.py, written apart from it: is S a (v, k, lambda) difference set mod v? It tallies the
// differences in a Map keyed by residue and reads the tally back in increasing order of residue.
//
//   node instruments/recorder/fixtures/toy-b.mjs --v 13 --k 4 --lam 1 --set 0,1,3,9
//   --plant unordered   A PLANTED FAULT for the fixture of a disagreeing decider: each pair is counted once, not in
//                       both orders. The output does not say so; the plan that uses the flag does.
//   --sleep <seconds>   wait before answering: the fixture of a method that meets its cap
//   --no-control        leave the red control out: the fixture of a control that does not fire
const argv = process.argv.slice(2);
const arg = (name) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : undefined);
const t0 = Date.now();
const v = Number(arg('--v')), k = Number(arg('--k')), lam = Number(arg('--lam'));
const S = arg('--set').split(',').map((x) => ((Number(x) % v) + v) % v);
const unordered = arg('--plant') === 'unordered';

function judge(set) {
  const tally = new Map();
  let counted = 0;
  for (let i = 0; i < set.length; i++) for (let j = 0; j < set.length; j++) {
    if (i === j || (unordered && i < j)) continue;
    const d = (((set[i] - set[j]) % v) + v) % v;
    tally.set(d, (tally.get(d) || 0) + 1);
    counted++;
  }
  let bad = null;
  for (let d = 1; d < v && bad === null; d++) if ((tally.get(d) || 0) !== lam) bad = { d, count: tally.get(d) || 0 };
  const size = new Set(set).size;
  return { size, isDifferenceSet: size === k && bad === null, firstBadDifference: bad, differencesCounted: counted };
}

if (arg('--sleep')) Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, Number(arg('--sleep')) * 1000);
const out = { decider: 'B', claim: { v, k, lambda: lam, set: S }, result: judge(S) };
if (!argv.includes('--no-control')) {
  let outside = 0;
  while (S.includes(outside)) outside++;
  const M = S.slice(0, -1).concat([outside]);
  const r = judge(M);
  out.controls = { mutated: { fired: r.isDifferenceSet === false, detail: { set: M, firstBadDifference: r.firstBadDifference } } };
}
out.seconds = (Date.now() - t0) / 1000;
console.log(JSON.stringify(out));
