#!/usr/bin/env node
/* read_nanoda.mjs: method "nanoda" of the nielsen-semita-pnp lane (tools/record-lane-v3.js, plan
   corpus/nielsen-semita-pnp/lane.plan.json). It decides nothing itself: the decision is the kernels', run by
   Comparator on the pod (tools/runpod-nielsen-pnp.sh). It reports, from the facts imported from the pod, what the
   nanoda kernel said, with lane B, the attempts, the axiom census, the two red controls and lane F's table. Its
   sibling read_lean.py reports Lean's own kernel from the same facts, through separately written code.
   K.negationProved is always false: nothing in this lane can prove the negation of lane K's statement, so the
   registered failure of items K1 and A1 cannot be met, and an item that does not hold is REFUSED, never REFUTED.

   usage: node instruments/nielsen-pnp/read_nanoda.mjs <run folder> <reading.md>                               MIT */
import fs from 'node:fs';
import path from 'node:path';

const [run, readingFile] = process.argv.slice(2);
const LINE = 'nanoda kernel accepts the solution';
const at = (rel) => path.join(run, rel);
const read = (rel) => fs.readFileSync(at(rel), 'utf8');
const int = (rel) => Number.parseInt(read(rel).trim(), 10);
const res = (ch) => JSON.parse(read(ch + '/result.json'));
const digests = (n) => Object.fromEntries(read('_audit-files-attempt' + n + '.sha256').split('\n').filter((l) => l.trim())
  .map((l) => { const m = l.match(/^([0-9a-f]{64})\s+(.+)$/); return [m[2], m[1]]; }));
const sorted = (o) => Array.isArray(o) ? o.map(sorted) : (o && typeof o === 'object')
  ? Object.fromEntries(Object.keys(o).sort().map((k) => [k, sorted(o[k])])) : o;

let n = 0;
while (fs.existsSync(at('_audit-sha-attempt' + (n + 1) + '.txt'))) n++;
const builtAt = [];
for (let a = 1; a <= n; a++) if (fs.existsSync(at('_solution-attempt' + a + '.exit')) && int('_solution-attempt' + a + '.exit') === 0) builtAt.push(a);
const others = (a) => JSON.stringify(Object.entries(digests(a)).filter(([k]) => k !== 'AuditHypothesesIff.lean').sort());
let unchanged = true;
for (let a = 2; a <= n; a++) if (others(a) !== others(1)) unchanged = false;

const K = res('HypothesesIff');
const cfgLine = K.env.find((l) => l.startsWith('config: '));
const cfg = JSON.parse(cfgLine.slice('config: '.length));
const theorem = cfg.theorem_names[0];
const used = builtAt.length ? builtAt[builtAt.length - 1] : n;

const census = {};
const log = read('_axioms/axioms.log');
for (const m of log.matchAll(/'([^']+)' depends on axioms: \[([^\]]*)\]/g)) census[m[1]] = m[2].split(',').map((s) => s.trim()).filter(Boolean).sort();
for (const m of log.matchAll(/'([^']+)' does not depend on any axioms/g)) census[m[1]] = [];

const p1 = res('PlantedNP'), p2 = res('NoAxioms');
const e1 = int('PlantedNP/exit.txt'), e2 = int('NoAxioms/exit.txt');
const mismatch = p1.errTail.some((l) => l.includes('Challenge and solution theorem statement do not match'));
const illegal = p2.errTail.some((l) => l.includes('Illegal axiom detected'));
const listsAxioms = (census[theorem] || []).length > 0;

const part = fs.readFileSync(readingFile, 'utf8').split('## The theorems that conclude PEqNP')[1].split('\n## ')[0];
const table = part.split('\n').filter((l) => l.startsWith('| `')).map((l) => {
  const c = l.trim().replace(/^\||\|$/g, '').split('|').map((s) => s.trim());
  return { theorem: c[0].replace(/`/g, ''), none: c[c.length - 1] === 'yes' };
});

const out = {
  method: 'nanoda',
  laneB: { claimSha256: read('_claim.sha256').trim(), buildExit: int('_claim-build.exit') },
  solution: { attempts: n, built: builtAt, otherFilesAsAttempt1: unchanged },
  statement: { theorem, challengeSha256: digests(used)['ComparatorChallenges/HypothesesIff.lean'] ?? null,
    permittedAxioms: [...cfg.permitted_axioms].sort(), enableNanoda: cfg.enable_nanoda },
  K: { exit: int('HypothesesIff/exit.txt'), okay: K.logTail.includes('Your solution is okay!'), negationProved: false },
  kernel: { name: 'nanoda', accepts: K.logTail.includes(LINE), line: K.logTail.includes(LINE) ? LINE : null },
  census,
  controls: {
    R1: { exit: e1, statementMismatch: mismatch, fired: e1 !== 0 && mismatch },
    R2: { exit: e2, illegalAxiom: illegal, censusListsAxioms: listsAxioms, asCensusPredicts: listsAxioms ? (e2 !== 0 && illegal) : e2 === 0 },
  },
  reading: { concludePEqNP: table.length, withNoHypothesis: table.filter((r) => r.none).length,
    hasUnconditional: table.some((r) => r.none), decidedByKernel: false, theorems: table.map((r) => r.theorem) },
};
console.log(JSON.stringify(sorted(out), null, 1));
