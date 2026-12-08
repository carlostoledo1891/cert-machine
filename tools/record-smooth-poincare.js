#!/usr/bin/env node
// The record of the two-kernel replay of OpenAI's Lean proof that the smooth Poincaré conjecture fails in dimension
// four (openai/math 231fff3d, OAI.Geometry.SmoothPoincare.smooth_dimension_four_false): certs/smooth-poincare.json.
//
//   node tools/record-smooth-poincare.js           read the pod run's files, decide, write the record
//   node tools/record-smooth-poincare.js --check   derive the record again from the same files, compare it with the
//                                                   record on disk, write nothing
//
// Nothing runs here: no Lean, no pod, no network. The inputs are the lane's committed files in corpus/smooth-poincare
// (the pre-registration, the census release.json, the pinned sources, the planted challenges, the statement reading)
// and the pod run in runs/runpod-83hn5yx59sl983 (per challenge exit.txt, seconds.txt, census.txt, env.txt and
// result.json; the full Comparator logs; the axiom census; the status). Every file read is re-hashed and pinned.
// Each fact is read from the run's own files: the facts of one Comparator run are derived here from exit.txt and the
// full logs, and must equal the result.json the pod wrote from them. What one Comparator run says is decided by
// tools/comparator-verdict.js, the rule shared with the openai/math and AlphaProof Nexus lanes; the lane words are
// the pre-registration's (corpus/smooth-poincare/preregistration.json, "verdicts").
//
// A fact that fails gives a record with the word the pre-registration has for that case (NOT ACCEPTED, REFUSED
// (resources), CERTIFIED by one kernel and REFUSED (resources) for the second), or REFUSED where it has none. The
// writer stops without a record only when an input is missing or corrupt: a file that is absent, is not JSON or does
// not have its pinned sha256, or a result.json that is not what the logs give.
//
// exit status: 0 the record was written, or the check holds · 1 --check found a difference · 2 an input is missing
// or corrupt
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const { accepts, rejects, decide } = require('./comparator-verdict.js');

const ROOT = path.resolve(__dirname, '..');
const LANE = 'corpus/smooth-poincare';
const POD = '83hn5yx59sl983';
const RUN = LANE + '/runs/runpod-' + POD;
const OUT = path.join(ROOT, 'certs', 'smooth-poincare.json');
const CHECK = process.argv.includes('--check');
const THEOREM = 'OAI.Geometry.SmoothPoincare.smooth_dimension_four_false';
const STANDARD = ['propext', 'Quot.sound', 'Classical.choice'];
const WALL_CAP_HOURS = 8;

// what the files of the run cannot say: two readings of the RunPod account, neither re-derived by --check.
//  SESSION  by the session that ran the pod (8 Dec 2026): the pod's creation, its deletion, the balance before and after.
//  BILLING  by the session that wrote this record, after the deletion: the provider's billing history for the pod and
//           the account's pod list. The billing is complete where the second balance reading was not, so the spend
//           is the billed total (US$ 0.53), and the balance difference (US$ 0.47) is kept beside it as it was reported.
const SESSION = { podCreated: '2026-12-08T12:50:23Z', podDeleted: 'after the import, in the same session', balanceBeforeCents: 6011, balanceAfterCents: 5964 };
const BILLING = {
  read: 'from the provider\'s billing history and pod list, shortly before 2026-12-08T14:35:32Z',
  pod: '83hn5yx59sl983',
  hours: [
    { hour: '2026-12-08T12:00:00Z', timeBilledMs: 447126, totalAmount: 0.09314853616524488 },
    { hour: '2026-12-08T13:00:00Z', timeBilledMs: 2086773, totalAmount: 0.4370458188932389 },
  ],
  cpuAmount: 0.5180415771901608, diskAmount: 0.012152777868323028, totalAmount: 0.5301943550584838, diskSpaceBilledGb: 150,
  podsInTheAccountAfterwards: 0, balanceAfterwards: 59.5789493492,
};

// ---------------------------------------------------------------------------------------------- reading and pinning
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const pins = {};
const inputError = (msg) => { console.error('INPUT ERROR, no record written: ' + msg); process.exit(2); };
function bytes(rel) {
  let b;
  try { b = fs.readFileSync(path.join(ROOT, rel)); } catch (e) { return inputError('cannot read ' + rel + ' (' + (e.code || e.message) + ')'); }
  pins[rel] = sha(b);
  return b;
}
const text = (rel) => bytes(rel).toString('utf8');
function json(rel) { const t = text(rel); try { return JSON.parse(t); } catch (e) { return inputError(rel + ' is not JSON: ' + e.message); } }
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const sameSet = (a, b) => a.length === b.length && new Set(a).size === a.length && a.every((x) => b.includes(x));
// Python's str.splitlines(), which tools/openai-math-kernel-result.py used on the pod
const lines = (s) => { const a = s.split(/\r\n|[\n\r\v\f\x1c-\x1e\x85\u2028\u2029]/); if (a.length && a[a.length - 1] === '') a.pop(); return a; };
const intOf = (s) => (/^-?\d+$/.test(s.trim()) ? parseInt(s.trim(), 10) : null);
function walk(dir) {
  let names;
  try { names = fs.readdirSync(path.join(ROOT, dir), { withFileTypes: true }); } catch (e) { return inputError('cannot list ' + dir); }
  return names.filter((d) => d.name !== '.DS_Store').sort((a, b) => (a.name < b.name ? -1 : 1))
    .flatMap((d) => (d.isDirectory() ? walk(dir + '/' + d.name) : [dir + '/' + d.name]));
}

const pre = json(LANE + '/preregistration.json');
const rel = json(LANE + '/release.json');
const prov = json(LANE + '/PROVENANCE.json');
const reading = text(LANE + '/reading.md');
for (const f of prov.files) {
  bytes(LANE + '/' + f.file);
  if (pins[LANE + '/' + f.file] !== f.sha256) inputError(LANE + '/' + f.file + ' does not have the sha256 PROVENANCE.json pins');
}
const runFiles = walk(RUN);
for (const f of runFiles) bytes(f);
const script = text('tools/runpod-smooth-poincare.sh');
const issue44 = text('corpus/openai-math/nanoda/issue44.patch');
for (const f of ['tools/openai-math-kernel-result.py', 'tools/import-runpod-smooth-poincare.js', 'tools/comparator-verdict.js', 'tools/record-smooth-poincare.js']) bytes(f);

// the logs against their own list (a file cannot carry its own hash: the list's line for itself is kept, not checked)
const LOGS = RUN + '/logs/';
const sums = { checked: [], ownLine: null };
for (const line of text(LOGS + 'SHA256SUMS').split('\n').filter(Boolean)) {
  const m = /^([0-9a-f]{64}) {2}\.\/(.+)$/.exec(line);
  if (!m) inputError('logs/SHA256SUMS has a line that is not "<sha256>  ./<file>"');
  if (m[2] === 'SHA256SUMS') { sums.ownLine = m[1]; continue; }
  if (pins[LOGS + m[2]] !== m[1]) inputError('logs/' + m[2] + ' is absent or does not have the sha256 of its SHA256SUMS line');
  sums.checked.push(m[2]);
}
const logsNotListed = runFiles.filter((f) => f.startsWith(LOGS) && f !== LOGS + 'SHA256SUMS' && !sums.checked.includes(f.slice(LOGS.length)));
if (logsNotListed.length) inputError('not listed in logs/SHA256SUMS: ' + logsNotListed.join(', '));

// ------------------------------------------------------------------------------------- the facts of the pod's run
const status = json(RUN + '/_status.json');
const done = text(RUN + '/_done').trim();
const TIME_LINES = ['Command being timed', 'User time', 'System time', 'Percent of CPU', 'Elapsed', 'Average', 'Maximum resident', 'Major', 'Minor', 'Voluntary', 'Involuntary', 'Swaps', 'File system', 'Socket', 'Signals', 'Page size', 'Exit status'];

function comparatorRun(ch) {
  const log = text(LOGS + ch + '/comparator.log'), err = text(LOGS + ch + '/comparator.err');
  const both = log + '\n' + err;
  const rss = /Maximum resident set size \(kbytes\): (\d+)/.exec(err);
  // the same derivation as tools/openai-math-kernel-result.py, from the same files
  const fact = {
    challenge: ch,
    ran: true,
    exit: intOf(text(RUN + '/' + ch + '/exit.txt')),
    seconds: intOf(text(RUN + '/' + ch + '/seconds.txt')),
    cacheSeconds: null,
    okay: both.includes('Your solution is okay!'),
    kernels: [...new Set(both.match(/^.*kernel (?:accepts|rejects).*$/gm) || [])].sort(),
    buildJobs: [...log.matchAll(/Build completed successfully \((\d+) jobs\)/g)].map((m) => Number(m[1])),
    maxRssKB: rss ? Number(rss[1]) : null,
    env: lines(text(RUN + '/' + ch + '/env.txt').trim()),
    logTail: lines(log).filter((l) => l.trim()).slice(-25),
    errTail: lines(err).filter((l) => l.trim() && !TIME_LINES.some((p) => l.trimStart().startsWith(p))).slice(-25),
  };
  const served = json(RUN + '/' + ch + '/result.json');
  for (const k of Object.keys(fact)) if (!same(fact[k], served[k])) inputError(ch + '/result.json is not what exit.txt, seconds.txt, env.txt and the logs give (field ' + k + ')');
  if (status[ch] !== 'done (exit ' + fact.exit + ')') inputError('_status.json says "' + status[ch] + '" for ' + ch + ', exit.txt says ' + fact.exit);
  const timed = /^\s*Exit status: (-?\d+)\s*$/m.exec(err);
  if (timed && Number(timed[1]) !== fact.exit) inputError(ch + ': /usr/bin/time reports exit ' + timed[1] + ', exit.txt says ' + fact.exit);
  const censusLine = text(RUN + '/' + ch + '/census.txt').trim();
  const cm = /^census bytes match; nanoda (on|off); permitted axioms \[(.*)\]$/.exec(censusLine);
  return {
    fact,
    exception: lines(err).find((l) => /^uncaught exception: /.test(l)) || null,
    ranNanoda: /^Running nanoda kernel on solution/m.test(log),
    census: { line: censusLine, bytesMatch: !!cm, nanoda: cm ? cm[1] : null, permittedAxioms: cm ? [...cm[2].matchAll(/'([^']+)'/g)].map((m) => m[1]) : null },
  };
}

const relCh = Object.fromEntries(rel.challenges.map((c) => [c.name, c]));
const CHALLENGES = ['SmoothPoincare', 'AuditPlantedFive', 'AuditSameStatement'];
for (const c of CHALLENGES) if (!relCh[c]) inputError('release.json has no challenge ' + c);
const challenges = Object.fromEntries(CHALLENGES.map((c) => [c, comparatorRun(c)]));

// lane A's file: the last line Lean printed for `#print axioms`
const axLine = lines(text(RUN + '/_axioms/axioms.log')).filter((l) => l.trim()).pop() || '';
const axSome = /^'(.+)' depends on axioms: \[(.*)\]$/.exec(axLine), axNone = /^'(.+)' does not depend on any axioms$/.exec(axLine);
const axioms = {
  exit: intOf(text(RUN + '/_axioms/exit.txt')),
  seconds: intOf(text(RUN + '/_axioms/seconds.txt')),
  line: axLine,
  theorem: (axSome || axNone || [])[1] || null,
  names: axSome ? axSome[2].split(',').map((s) => s.trim()).filter(Boolean) : axNone ? [] : null,
};
if (status._axioms !== 'done (exit ' + axioms.exit + ')') inputError('_status.json says "' + status._axioms + '" for the axiom census, exit.txt says ' + axioms.exit);

// ------------------------------------------------------------------- the census, re-done on this machine's bytes
const SRC = LANE + '/sources/', PL = LANE + '/planted/';
const pinOf = (name) => (new RegExp('^' + name + '=([^\\s"]+)$', 'm').exec(script) || [])[1] || null;
const scriptPins = { MATH_PIN: pinOf('MATH_PIN'), LEAN_TOOLCHAIN: pinOf('LEAN_TOOLCHAIN'), COMPARATOR_PIN: pinOf('COMPARATOR_PIN'), LEAN4EXPORT_PIN: pinOf('LEAN4EXPORT_PIN'),
  LANDRUN_PIN: pinOf('LANDRUN_PIN'), NANODA_PIN: pinOf('NANODA_PIN'), ISSUE44_SHA256: pinOf('ISSUE44_SHA256'), NANODA_BUILD: (/NANODA_BUILD="\$\{NANODA_BUILD:-([^}]+)\}"/.exec(script) || [])[1] || null };
const releaseConfig = json(SRC + 'SmoothPoincare.json');
const manifest = json(SRC + 'lake-manifest.json');
const statement = text(SRC + 'SmoothPoincare.lean');
const mathlibPin = (/[0-9a-f]{40}/.exec(pre.pins.mathlib) || [])[0] || null;
const here = [];
const hold = (what, holds, seen) => here.push(Object.assign({ what, holds: !!holds }, seen === undefined ? {} : { seen }));
hold('the release\'s statement has the sha256 that the pre-registration and release.json pin', pins[SRC + 'SmoothPoincare.lean'] === pre.pins.statementSha256 && pre.pins.statementSha256 === relCh.SmoothPoincare.statementSha256, pins[SRC + 'SmoothPoincare.lean']);
hold('the release\'s Comparator config has the sha256 that the pre-registration and release.json pin', pins[SRC + 'SmoothPoincare.json'] === pre.pins.configSha256 && pre.pins.configSha256 === relCh.SmoothPoincare.configSha256, pins[SRC + 'SmoothPoincare.json']);
hold('the two planted challenges and the axiom file have the sha256 release.json pins',
  ['AuditPlantedFive', 'AuditSameStatement'].every((c) => pins[PL + c + '.lean'] === relCh[c].statementSha256 && pins[PL + c + '.json'] === relCh[c].configSha256) && pins[PL + 'AuditAxioms.lean'] === rel.axiomCensus.sha256);
hold('one commit throughout: the pre-registration, release.json, the pod script and every openai/math file in PROVENANCE.json',
  rel.commit === pre.pins.commit && scriptPins.MATH_PIN === rel.commit && prov.files.filter((f) => /openai\/math$/.test(f.repository || '')).every((f) => f.commit === rel.commit), rel.commit);
hold('one Lean toolchain: the pre-registration, release.json, the pod script and the release\'s lean-toolchain file',
  rel.leanToolchain === pre.pins.leanToolchain && scriptPins.LEAN_TOOLCHAIN === rel.leanToolchain && text(SRC + 'lean-toolchain').trim() === rel.leanToolchain, rel.leanToolchain);
hold('release.json lists the revisions of the release\'s lake-manifest.json, package for package, and Mathlib at the pre-registered revision',
  same(rel.dependencies.map((d) => d.name + ' ' + d.rev).sort(), manifest.packages.map((p) => p.name + ' ' + p.rev).sort()) && (rel.dependencies.find((d) => d.name === 'mathlib') || {}).rev === mathlibPin,
  { packages: manifest.packages.length, mathlib: mathlibPin });
hold('the release\'s statement file imports Mathlib and nothing else', same(statement.split('\n').filter((l) => /^\s*(public\s+)?import\s/.test(l)), ['import Mathlib']));
hold('the release\'s config names the one theorem, no definition holes, the three standard axioms, and sets enable_nanoda false',
  same(releaseConfig.theorem_names, [THEOREM]) && same(releaseConfig.definition_names, []) && same(releaseConfig.permitted_axioms, STANDARD) && releaseConfig.enable_nanoda === false && releaseConfig.solution_module === 'OAI.Geometry.SmoothPoincare');
hold('the pod script pins the tools the pre-registration names (Comparator, lean4export, landrun, nanoda_lib)',
  ['Comparator', 'lean4export', 'landrun', 'nanoda_lib'].every((t, i) => { const short = (new RegExp(t + ' ([0-9a-f]{8})').exec(pre.pins.tools) || [])[1]; const full = [scriptPins.COMPARATOR_PIN, scriptPins.LEAN4EXPORT_PIN, scriptPins.LANDRUN_PIN, scriptPins.NANODA_PIN][i]; return !!short && !!full && full.startsWith(short); }));

// the planted challenges are what lane R registered
const five = text(PL + 'AuditPlantedFive.lean').split('\n'), four = statement.split('\n');
const changed = four.length === five.length ? four.map((l, i) => [l, five[i]]).filter(([a, b]) => a !== b) : null;
const without = (o, k) => Object.fromEntries(Object.entries(o).filter(([key]) => key !== k));
const cfg5 = json(PL + 'AuditPlantedFive.json'), cfgSame = json(PL + 'AuditSameStatement.json');
const planted = {
  R1: {
    statementDiffersInOneLine: !!changed && changed.length === 1 && changed[0][0].includes('¬ SmoothConjectureFor.{u} 4') && changed[0][1] === changed[0][0].replace('SmoothConjectureFor.{u} 4', 'SmoothConjectureFor.{u} 5'),
    changedLine: changed && changed.length === 1 ? { release: changed[0][0].trim(), planted: changed[0][1].trim() } : null,
    configDiffersOnlyInTheChallengeModule: same(without(cfg5, 'challenge_module'), without(releaseConfig, 'challenge_module')) && cfg5.challenge_module === 'ComparatorChallenges.AuditPlantedFive',
  },
  R2: {
    statementIsTheReleasesByteForByte: pins[PL + 'AuditSameStatement.lean'] === pins[SRC + 'SmoothPoincare.lean'],
    configDiffersOnlyInTheChallengeModuleAndClassicalChoice: same(without(without(cfgSame, 'challenge_module'), 'permitted_axioms'), without(without(releaseConfig, 'challenge_module'), 'permitted_axioms'))
      && cfgSame.challenge_module === 'ComparatorChallenges.AuditSameStatement' && same(cfgSame.permitted_axioms, releaseConfig.permitted_axioms.filter((a) => a !== 'Classical.choice')),
  },
};
planted.R1.asRegistered = planted.R1.statementDiffersInOneLine && planted.R1.configDiffersOnlyInTheChallengeModule;
planted.R2.asRegistered = planted.R2.statementIsTheReleasesByteForByte && planted.R2.configDiffersOnlyInTheChallengeModuleAndClassicalChoice;
// what the pod's census printed against what the configs say
for (const c of CHALLENGES) {
  const cfg = c === 'SmoothPoincare' ? releaseConfig : c === 'AuditPlantedFive' ? cfg5 : cfgSame;
  hold(c + ': the pod\'s census prints the config\'s permitted axioms and the nanoda setting release.json asks for',
    challenges[c].census.bytesMatch && same(challenges[c].census.permittedAxioms, cfg.permitted_axioms) && challenges[c].census.nanoda === (relCh[c].auditNanoda ? 'on' : 'off'), challenges[c].census.line);
}

// the bytes the pod fetched, at the commit it fetched them from (git objects of this clone; no network)
const AUDIT = status._audit;
const FETCHED = ['tools/runpod-smooth-poincare.sh', 'tools/openai-math-kernel-result.py', 'corpus/openai-math/nanoda/issue44.patch', LANE + '/release.json',
  PL + 'AuditPlantedFive.lean', PL + 'AuditPlantedFive.json', PL + 'AuditSameStatement.lean', PL + 'AuditSameStatement.json', PL + 'AuditAxioms.lean'];
const BEFORE = [LANE + '/preregistration.json', LANE + '/reading.md'];
function blobSha(file) {
  if (!/^[0-9a-f]{40}$/.test(AUDIT || '')) return null;
  try { return sha(execFileSync('git', ['cat-file', 'blob', AUDIT + ':' + file], { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 })); } catch (e) { return null; }
}
let atAudit = Object.fromEntries(FETCHED.concat(BEFORE).map((f) => [f, blobSha(f)]));
let gitNote = null;
if (Object.values(atAudit).every((v) => v === null)) {
  // no git history here (an archive of the tree): a missing input when writing; when checking, the record's own
  // values stand in and the comparison with the bytes on disk is still made
  if (!CHECK || !fs.existsSync(OUT)) inputError('git cannot read commit ' + AUDIT + ' in this clone: the bytes the pod fetched cannot be compared');
  const kept = JSON.parse(fs.readFileSync(OUT, 'utf8')).run.filesAtThePodsCommit;
  atAudit = Object.fromEntries(kept.fetchedByThePod.concat(kept.committedBeforeTheRun).map((r) => [r.file, r.sha256AtThatCommit]));
  gitNote = 'git history is absent here: the sha256 of each file at ' + String(AUDIT).slice(0, 8) + ' is taken from the record, and compared with the bytes on disk';
}
const atCommit = (f) => ({ file: f, sha256AtThatCommit: atAudit[f] || null, sameAsOnDisk: !!atAudit[f] && atAudit[f] === pins[f] });
const podFiles = { commit: AUDIT, fetchedByThePod: FETCHED.map(atCommit), committedBeforeTheRun: BEFORE.map(atCommit) };

// the tools as built, the build, the machine
const mainEnv = challenges.SmoothPoincare.fact.env;
const envOf = (key) => { const l = mainEnv.find((x) => x.startsWith(key + ':')); return l === undefined ? null : l.slice(key.length + 1).trim(); };
const leanLine = mainEnv.find((l) => /^Lean \(version /.test(l)) || null;
const nanodaPatch = text(RUN + '/_nanoda.patch');
const patchHead = nanodaPatch.endsWith(issue44) ? nanodaPatch.slice(0, nanodaPatch.length - issue44.length) : null;
const headChanges = patchHead === null ? null : patchHead.split('\n').filter((l) => /^[-+]/.test(l) && !/^(---|\+\+\+) /.test(l));
const mainErr = text(LOGS + 'SmoothPoincare/comparator.err'), mainLog = text(LOGS + 'SmoothPoincare/comparator.log');
const localChanges = [...new Set([...mainErr.matchAll(/^warning: ([^:]+): repository '[^']*' has local changes$/gm)].map((m) => m[1]))];
const countOf = (re, file) => { const m = re.exec(text(file)); return m ? Number(m[1]) : null; };
const built = [...mainLog.matchAll(/^\S+ \[\d+\/\d+\] Built (\S+)/gm)].map((m) => m[1]);
const tools = {
  lean: { line: leanLine, isThePinnedToolchain: !!leanLine && leanLine.includes('version ' + String(rel.leanToolchain).replace(/^.*:v/, '') + ',') },
  lean4export: { pin: scriptPins.LEAN4EXPORT_PIN, echoedByTheRun: envOf('lean4export rev'), same: envOf('lean4export rev') === scriptPins.LEAN4EXPORT_PIN },
  comparator: { pin: scriptPins.COMPARATOR_PIN, echoedByTheRun: null, note: 'the run prints no Comparator revision; the pod script checks the pin out under bash -e and stops if that fails' },
  landrun: { pin: scriptPins.LANDRUN_PIN, echoedByTheRun: null, note: 'not echoed by the run; checked out by the pod script' },
  nanoda: {
    pin: scriptPins.NANODA_PIN, build: envOf('nanoda build'), buildIsThePreRegisteredOne: envOf('nanoda build') === 'issue44-stack1g' && status._nanodaBuild === 'issue44-stack1g' && scriptPins.NANODA_BUILD === 'issue44-stack1g',
    issue44PatchSha256: pins['corpus/openai-math/nanoda/issue44.patch'], issue44PatchIsTheOneThePodScriptPins: pins['corpus/openai-math/nanoda/issue44.patch'] === scriptPins.ISSUE44_SHA256,
    diffAsBuilt: { file: RUN + '/_nanoda.patch', endsWithTheIssue44PatchByteForByte: patchHead !== null, otherChangedLines: headChanges,
      isTheStackLineAndThePatchOnly: same(headChanges, ['-pub(crate) const STACK_SIZE: usize = 16_777_216;', '+pub(crate) const STACK_SIZE: usize = 1_073_741_824;']) && (patchHead.match(/^diff --git /gm) || []).length === 1 && /^diff --git a\/src\/lib\.rs b\/src\/lib\.rs$/m.test(patchHead) },
  },
};
hold('the tools as the run reports them: Lean at the pinned toolchain, lean4export at its pin, nanoda built as pre-registered (pin, nanoda_lib#44 patch, 1 GiB stack), the patch the pod script pins',
  tools.lean.isThePinnedToolchain && tools.lean4export.same && tools.nanoda.buildIsThePreRegisteredOne && tools.nanoda.issue44PatchIsTheOneThePodScriptPins && tools.nanoda.diffAsBuilt.isTheStackLineAndThePatchOnly);
hold('the three challenges ran in one environment (their env.txt agree)', CHALLENGES.every((c) => same(challenges[c].fact.env, mainEnv)));
hold('the files the pod fetched are, at the commit it fetched them from, the bytes pinned here', podFiles.fetchedByThePod.every((r) => r.sameAsOnDisk), AUDIT);
hold('the release\'s tracked lean/ tree was unchanged after lake update (_release-changes.txt is empty)', text(RUN + '/_release-changes.txt') === '');

const started = Date.parse(status._started), ended = Date.parse(done), registered = Date.parse(pre.registered);
const elapsedSeconds = Number.isFinite(started) && Number.isFinite(ended) ? Math.round((ended - started) / 1000) : null;
const preregisteredBeforeTheRun = Number.isFinite(registered) && Number.isFinite(started) && registered < started && podFiles.committedBeforeTheRun.every((r) => r.sameAsOnDisk);
hold('the pre-registration and the reading precede the run: the registration time is before the pod\'s start, and both files are, at the commit the pod fetched its script from, the bytes pinned here', preregisteredBeforeTheRun, { registered: pre.registered, podStarted: status._started });

const F = {
  phase: status._phase,
  withinWallCap: elapsedSeconds !== null && elapsedSeconds >= 0 && elapsedSeconds <= WALL_CAP_HOURS * 3600,
  hereFailures: here.filter((h) => !h.holds).map((h) => h.what),
  challenges, axioms, planted,
};

// ------------------------------------------------------------------------------------------------------ the rule
// A pure function of the facts, so the controls below can run it on facts changed in memory.
function decideLanes(G) {
  const main = G.challenges.SmoothPoincare, c1 = G.challenges.AuditPlantedFive, c2 = G.challenges.AuditSameStatement;
  // lane A: the axiom census
  const names = G.axioms.names;
  const A = {
    ran: G.axioms.exit === 0 && names !== null && G.axioms.theorem === THEOREM,
    printed: G.axioms.line,
    axioms: names,
    exactlyThePermittedThree: names !== null && sameSet(names, STANDARD),
    usesClassicalChoice: names !== null && names.includes('Classical.choice'),
  };
  if (!A.ran) { A.exactlyThePermittedThree = false; A.usesClassicalChoice = false; }
  // lane R: the two planted challenges through the same Comparator
  const w1 = decide(c1.fact), w2 = decide(c2.fact);
  const no = (c, w, re) => c.fact.ran && c.fact.exit !== 0 && !c.fact.okay && c.fact.kernels.length === 0 && w.word === 'REFUTED?' && re.test(w.why || '');
  const R1 = { comparatorExit: c1.fact.exit, comparatorSays: c1.exception, mustBeRefused: true, refused: no(c1, w1, /Challenge and solution theorem statement do not match/),
    challengeIsAsRegistered: G.planted.R1.asRegistered, censusBytesMatch: c1.census.bytesMatch };
  R1.fired = R1.refused && R1.challengeIsAsRegistered && R1.censusBytesMatch;
  const R2 = { comparatorExit: c2.fact.exit, comparatorSays: c2.exception, mustBeRefused: A.usesClassicalChoice, refused: no(c2, w2, /Illegal axiom detected: 'Classical\.choice'/),
    challengeIsAsRegistered: G.planted.R2.asRegistered, censusBytesMatch: c2.census.bytesMatch };
  R2.fired = R2.mustBeRefused ? R2.refused && R2.challengeIsAsRegistered && R2.censusBytesMatch : null;
  const R = { R1, R2, everyRequiredControlFired: R1.fired && R2.fired !== false };
  // lane K: the pre-registered words
  const w = decide(main.fact);
  const lean = accepts(main.fact, 'Lean default'), nanoda = accepts(main.fact, 'nanoda');
  const K = { comparatorExit: main.fact.exit, comparatorSaysOkay: main.fact.okay, kernelLines: main.fact.kernels, leanKernelAccepts: lean, nanodaAccepts: nanoda, nanodaForcedOn: main.census.nanoda === 'on' && main.ranNanoda,
    censusBytesMatchOnThePod: Object.values(G.challenges).every((c) => c.census.bytesMatch), everyCheckOnThisMachineHolds: G.hereFailures.length === 0, R1Refused: R1.fired };
  if (w.word === 'REFUTED?') {
    K.verdict = 'NOT ACCEPTED'; K.preRegisteredWord = true; K.why = ['Comparator rejects the release\'s challenge: ' + w.why];
  } else if (w.word === 'CERTIFIED' && !G.withinWallCap) {
    K.verdict = 'REFUSED (resources)'; K.preRegisteredWord = true; K.stage = 'the wall cap'; K.why = ['Comparator accepts, but the run did not finish inside the wall cap of ' + WALL_CAP_HOURS + ' hours'];
  } else if (w.word === 'CERTIFIED') {
    const short = [];
    if (!K.nanodaForcedOn) short.push('the run does not show nanoda forced on for the release\'s challenge (census.txt: "' + main.census.line + '")');
    if (!R1.fired) short.push('R1 is not refused as registered (exit ' + c1.fact.exit + (c1.exception ? '; ' + c1.exception : '') + ')');
    for (const [name, c] of Object.entries(G.challenges)) if (!c.census.bytesMatch) short.push('the pod\'s census does not say the bytes of ' + name + ' match: "' + c.census.line + '"');
    for (const f of G.hereFailures) short.push('not so on this machine: ' + f);
    if (G.phase !== 'complete') short.push('the pod\'s status is "' + G.phase + '", not complete');
    if (short.length) { K.verdict = 'REFUSED'; K.preRegisteredWord = false; K.why = short; }
    else { K.verdict = 'CERTIFIED'; K.preRegisteredWord = true; K.why = ['Comparator exit 0 and "Your solution is okay!" on the release\'s challenge with nanoda forced on; Lean\'s kernel and nanoda both print that they accept the solution; R1 is refused; the census bytes match on the pod and on this machine']; }
  } else if (lean && !nanoda && rejects(main.fact).length === 0) {
    K.verdict = 'CERTIFIED by one kernel and REFUSED (resources) for the second'; K.preRegisteredWord = true; K.why = ['Lean\'s kernel accepts; nanoda printed no verdict (' + w.why + ')'];
  } else {
    K.verdict = 'REFUSED (resources)'; K.preRegisteredWord = true; K.stage = w.stage;
    K.why = ['did not finish, at: ' + w.stage + '; Comparator exit ' + main.fact.exit + '; the log ends "' + (main.fact.logTail[main.fact.logTail.length - 1] || '') + '"'];
  }
  return { K, A, R };
}
const L = decideLanes(F);

// Controls on this writer's rule. They do not start from the run: they start from a fixture, the facts of an accepted
// run as Comparator prints them, so that they say the same thing whatever the run was. Each changes the fixture in
// memory and names the word the rule must then give.
const okFact = () => ({ ran: true, exit: 0, okay: true, kernels: ['Lean default kernel accepts the solution', 'nanoda kernel accepts the solution'],
  logTail: ['Build completed successfully (6440 jobs).', 'Exporting #[' + THEOREM + ', propext, Quot.sound, Classical.choice] from OAI.Geometry.SmoothPoincare', 'Running nanoda kernel on solution',
    'nanoda kernel accepts the solution', 'Running Lean default kernel on solution.', 'Lean default kernel accepts the solution', 'Your solution is okay!'], errTail: [] });
const noFact = (words) => ({ ran: true, exit: 1, okay: false, kernels: [], logTail: ['Build completed successfully (6440 jobs).', 'Exporting #[' + THEOREM + ', propext, Quot.sound] from OAI.Geometry.SmoothPoincare'],
  errTail: ['uncaught exception: ' + words, 'Command exited with non-zero status 1'] });
const fixtureRun = (fact, nanoda, permitted) => ({ fact, exception: fact.errTail.find((l) => /^uncaught exception: /.test(l)) || null, ranNanoda: nanoda === 'on',
  census: { line: 'census bytes match; nanoda ' + nanoda + '; permitted axioms (fixture)', bytesMatch: true, nanoda, permittedAxioms: permitted } });
const fixture = () => ({
  phase: 'complete', withinWallCap: true, hereFailures: [],
  challenges: {
    SmoothPoincare: fixtureRun(okFact(), 'on', STANDARD),
    AuditPlantedFive: fixtureRun(noFact('Challenge and solution theorem statement do not match: \'' + THEOREM + '\''), 'off', STANDARD),
    AuditSameStatement: fixtureRun(noFact('Illegal axiom detected: \'Classical.choice\''), 'off', ['propext', 'Quot.sound']),
  },
  axioms: { exit: 0, seconds: 1, line: '\'' + THEOREM + '\' depends on axioms: [propext, Classical.choice, Quot.sound]', theorem: THEOREM, names: ['propext', 'Classical.choice', 'Quot.sound'] },
  planted: { R1: { asRegistered: true }, R2: { asRegistered: true } },
});
const mainFact = (G) => G.challenges.SmoothPoincare.fact;
const accept = (G, name) => { G.challenges[name].fact = okFact(); G.challenges[name].exception = null; };
const RULE_CONTROLS = [
  ['nothing: the fixture as it is, an accepted run with both controls refused', () => {},
    'lane K is CERTIFIED, R1 and R2 fired, the axioms are exactly the permitted three', (X) => X.K.verdict === 'CERTIFIED' && X.R.R1.fired === true && X.R.R2.fired === true && X.A.exactlyThePermittedThree === true],
  ['Comparator rejects the release\'s challenge with a statement mismatch', (G) => { G.challenges.SmoothPoincare.fact = noFact('Challenge and solution theorem statement do not match: \'' + THEOREM + '\''); },
    'lane K is NOT ACCEPTED', (X) => X.K.verdict === 'NOT ACCEPTED'],
  ['a kernel rejects the solution', (G) => { const f = mainFact(G); f.exit = 1; f.okay = false; f.kernels = ['nanoda kernel rejects the solution']; f.logTail = f.logTail.slice(0, 3).concat(f.kernels); },
    'lane K is NOT ACCEPTED', (X) => X.K.verdict === 'NOT ACCEPTED'],
  ['nanoda prints no acceptance and Lean\'s kernel does', (G) => { const f = mainFact(G); f.kernels = f.kernels.filter((l) => !/nanoda/.test(l)); f.logTail = f.logTail.filter((l) => l !== 'nanoda kernel accepts the solution'); },
    'lane K is CERTIFIED by one kernel and REFUSED (resources) for the second', (X) => X.K.verdict === 'CERTIFIED by one kernel and REFUSED (resources) for the second'],
  ['the release\'s challenge is killed during the replay (exit 137, no kernel line, no okay)', (G) => { const f = mainFact(G); f.exit = 137; f.okay = false; f.kernels = []; f.logTail = f.logTail.slice(0, 3); },
    'lane K is REFUSED (resources), at the export or replay', (X) => X.K.verdict === 'REFUSED (resources)' && X.K.stage === 'export or replay'],
  ['the release\'s challenge dies in the build (exit 1, no export)', (G) => { const f = mainFact(G); f.exit = 1; f.okay = false; f.kernels = []; f.logTail = ['Building OAI.Geometry.SmoothPoincare', 'error: build failed']; },
    'lane K is REFUSED (resources), at the build', (X) => X.K.verdict === 'REFUSED (resources)' && X.K.stage === 'build'],
  ['R1 is accepted (the planted statement goes through)', (G) => accept(G, 'AuditPlantedFive'),
    'R1 did not fire and lane K is REFUSED', (X) => X.R.R1.fired === false && X.K.verdict === 'REFUSED'],
  ['R1 fails for another reason than the statement (a build error, exit 1)', (G) => { const c = G.challenges.AuditPlantedFive; c.exception = null; c.fact.logTail = ['Building ComparatorChallenges.AuditPlantedFive', 'error: build failed']; c.fact.errTail = ['Command exited with non-zero status 1']; },
    'R1 did not fire and lane K is REFUSED', (X) => X.R.R1.fired === false && X.K.verdict === 'REFUSED'],
  ['the planted R1 statement is not the registered one', (G) => { G.planted.R1.asRegistered = false; },
    'R1 did not fire and lane K is REFUSED', (X) => X.R.R1.fired === false && X.K.verdict === 'REFUSED'],
  ['the pod\'s census reports different bytes for the release\'s challenge', (G) => { G.challenges.SmoothPoincare.census = { line: 'AssertionError: statement bytes differ from the census', bytesMatch: false, nanoda: null, permittedAxioms: null }; },
    'lane K is REFUSED', (X) => X.K.verdict === 'REFUSED'],
  ['a pinned hash does not match on this machine', (G) => { G.hereFailures = ['the release\'s statement has the sha256 that the pre-registration and release.json pin']; },
    'lane K is REFUSED', (X) => X.K.verdict === 'REFUSED'],
  ['the census says nanoda was off for the release\'s challenge', (G) => { G.challenges.SmoothPoincare.census.nanoda = 'off'; },
    'lane K is REFUSED', (X) => X.K.verdict === 'REFUSED'],
  ['the run is longer than the wall cap', (G) => { G.withinWallCap = false; },
    'lane K is REFUSED (resources), naming the wall cap', (X) => X.K.verdict === 'REFUSED (resources)' && X.K.stage === 'the wall cap'],
  ['Lean prints a fourth axiom (sorryAx)', (G) => { G.axioms.names.push('sorryAx'); },
    'lane A does not report exactly the permitted three', (X) => X.A.exactlyThePermittedThree === false],
  ['R2 is accepted although the census prints Classical.choice', (G) => accept(G, 'AuditSameStatement'),
    'R2 must be refused and did not fire', (X) => X.R.R2.mustBeRefused === true && X.R.R2.fired === false && X.R.everyRequiredControlFired === false],
  ['the census prints no Classical.choice and R2 is accepted', (G) => { G.axioms.names = ['propext', 'Quot.sound']; accept(G, 'AuditSameStatement'); },
    'R2 is not required and is recorded as not required', (X) => X.R.R2.mustBeRefused === false && X.R.R2.fired === null],
];
const ruleControls = RULE_CONTROLS.map(([change, mutate, mustGive, test]) => {
  const G = fixture();
  mutate(G);
  const X = decideLanes(G);
  return { fixtureChangedInMemory: change, theRuleMustGive: mustGive, itGave: { K: X.K.verdict, stage: X.K.stage || null, R1Fired: X.R.R1.fired, R2Fired: X.R.R2.fired, axiomsExactlyThePermittedThree: X.A.exactlyThePermittedThree }, fired: !!test(X) };
});
const deaf = ruleControls.filter((c) => !c.fired);
if (deaf.length) { L.K.verdict = 'REFUSED'; L.K.preRegisteredWord = false; L.K.why = deaf.map((c) => 'a control on this writer\'s rule did not fire: ' + c.fixtureChangedInMemory); }

// --------------------------------------------------------------------------------------------- lane F, the reading
const READ_FOR = [['T2', /T2Space/], ['ChartedSpace', /ChartedSpace/], ['IsManifold (𝓡 n) ∞', /IsManifold \(𝓡 n\) ∞/], ['≃ₕ', /≃ₕ/], ['≃ₘ⟮𝓡 n, 𝓡 n⟯', /≃ₘ⟮𝓡 n, 𝓡 n⟯/], ['the universe', /universe/],
  ['Mathlib\'s ContinuousMap.HomotopyEquiv.NonemptyDiffeomorphSphere', /ContinuousMap\.HomotopyEquiv\.NonemptyDiffeomorphSphere/], ['the witness\'s definition OAI.Yamabe.ExoticFourSphere', /ExoticFourSphere/]];
const sections = Object.fromEntries(reading.split(/^## /m).slice(1).map((s) => { const i = s.indexOf('\n'); return [s.slice(0, i).trim(), s.slice(i + 1).trim().replace(/\s*\n\s*/g, ' ')]; }));
const laneF = {
  what: pre.lanes.F,
  byHand: true,
  decidedByAMachine: false,
  file: LANE + '/reading.md',
  sha256: pins[LANE + '/reading.md'],
  writtenLine: (/^Written [^.]*\./m.exec(reading) || [null])[0],
  namesEachRegisteredItem: Object.fromEntries(READ_FOR.map(([k, re]) => [k, re.test(reading)])),
  conclusion: sections['Reading so far'] || null,
  outcome: null,
};
laneF.outcome = laneF.conclusion === null ? 'the reading has no conclusion section'
  : Object.values(laneF.namesEachRegisteredItem).every(Boolean) ? 'READ: one reading by hand, written before the run; it names every item the pre-registration lists; its conclusion is quoted, and it is a reading, not a certificate'
    : 'READ, incomplete: the reading does not name ' + Object.entries(laneF.namesEachRegisteredItem).filter(([, v]) => !v).map(([k]) => k).join(', ');

// ---------------------------------------------------------------------------------------------------- the record
const balanceCents = SESSION.balanceBeforeCents - SESSION.balanceAfterCents;
const usd = (c) => (c / 100).toFixed(2);
if (POD !== BILLING.pod) inputError('the billing constants are for pod ' + BILLING.pod + ', the run is pod ' + POD);
const billedMs = BILLING.hours.reduce((t, h) => t + h.timeBilledMs, 0);
const registeredRate = (/US\$ ([\d.]+) an hour/.exec(pre.where) || [])[1] || null;
const billedRate = (BILLING.cpuAmount / (billedMs / 3600000)).toFixed(3);
const expectationOutcome = {
  'the release\'s build and Comparator finish on the pod': F.phase === 'complete' && F.withinWallCap && (challenges.SmoothPoincare.fact.okay || challenges.SmoothPoincare.exception !== null),
  'Lean\'s kernel accepts': L.K.leanKernelAccepts,
  'nanoda accepts (given the export finishes)': L.K.nanodaAccepts,
  'the axioms are exactly propext, Quot.sound and Classical.choice': L.A.exactlyThePermittedThree,
  'R1 refused': L.R.R1.refused,
  'R2 refused': L.R.R2.refused,
  'spend under US$ 5': BILLING.totalAmount < 5,
};
const kNames = { lean: 'Lean\'s kernel (' + (tools.lean.line || 'version not printed') + ')', nanoda: 'nanoda (nanoda_lib ' + String(scriptPins.NANODA_PIN).slice(0, 8) + ', build ' + tools.nanoda.build + ': the nanoda_lib#44 patch and a 1 GiB stack)' };
const record = {
  what: 'A replay, through Comparator with two kernels, of OpenAI\'s Lean proof that the smooth Poincaré conjecture fails in dimension four (openai/math at 231fff3d): the release\'s own challenge with nanoda forced on, two planted challenges that must be refused, an axiom census and a statement reading by hand. Decided from the files of one RunPod run by the pre-registered rule. Written by tools/record-smooth-poincare.js; nothing is run to write or check it.',
  claim: pre.claim,
  preregistered: pre.registered,
  preregisteredBeforeTheRun,
  verdictRule: pre.verdicts,
  verdicts: {
    K: L.K.verdict,
    A: L.A.ran ? 'RECORDED: ' + L.A.axioms.join(', ') + (L.A.exactlyThePermittedThree ? ' — exactly the three permitted axioms' : ' — NOT exactly the three permitted axioms') : 'NOT RECORDED: the census did not print the theorem\'s axioms',
    R: 'R1 ' + (L.R.R1.fired ? 'FIRED (refused: statement mismatch)' : 'DID NOT FIRE') + '; R2 ' + (L.R.R2.fired === null ? 'NOT REQUIRED (the census shows no Classical.choice); ' + (L.R.R2.refused ? 'refused' : 'not refused') : L.R.R2.fired ? 'FIRED (refused: Classical.choice not permitted)' : 'DID NOT FIRE'),
    F: laneF.outcome,
    note: 'the pre-registration words a verdict for lane K only; lanes A, R and F are recorded as it describes them (a census, two controls that must be refused, a reading by hand)',
  },
  lanes: {
    K: Object.assign({ what: pre.lanes.K, rule: pre.verdicts }, L.K, {
      kernels: [{ kernel: kNames.lean, accepts: L.K.leanKernelAccepts }, { kernel: kNames.nanoda, accepts: L.K.nanodaAccepts }],
      comparatorSeconds: challenges.SmoothPoincare.fact.seconds, maxRssKB: challenges.SmoothPoincare.fact.maxRssKB, buildJobs: challenges.SmoothPoincare.fact.buildJobs,
      census: challenges.SmoothPoincare.census.line,
    }),
    A: Object.assign({ what: pre.lanes.A, file: PL + 'AuditAxioms.lean', leanExit: axioms.exit, seconds: axioms.seconds }, L.A),
    R: {
      what: pre.lanes.R,
      R1: Object.assign({ challenge: 'AuditPlantedFive', planted: planted.R1, census: challenges.AuditPlantedFive.census.line }, L.R.R1),
      R2: Object.assign({ challenge: 'AuditSameStatement', planted: planted.R2, census: challenges.AuditSameStatement.census.line }, L.R.R2),
      everyRequiredControlFired: L.R.everyRequiredControlFired,
      theCensusStep: 'the pod\'s census step printed "census bytes match" for all three challenges; no challenge with changed bytes was sent through it on the pod, so its refusal was not exercised there. This writer re-does the comparison on the pinned bytes and its rule is tested on changed facts (ruleControls).',
    },
    F: laneF,
  },
  expectations: Object.entries(pre.expectations).map(([statement, probability]) => ({ statement, probability, outcome: statement in expectationOutcome ? !!expectationOutcome[statement] : null })),
  run: {
    pod: 'runpod-' + POD,
    registeredAs: pre.where,
    machineAsThePodReports: status._machine,
    auditCommitThePodFetchedFrom: AUDIT,
    started: status._started,
    done,
    elapsedSeconds,
    wallCapHours: WALL_CAP_HOURS,
    phase: status._phase,
    challenges: CHALLENGES.map((c) => ({ name: c, origin: relCh[c].origin, exit: challenges[c].fact.exit, seconds: challenges[c].fact.seconds, okay: challenges[c].fact.okay, kernelLines: challenges[c].fact.kernels,
      comparatorSays: challenges[c].exception, ranNanoda: challenges[c].ranNanoda, census: challenges[c].census, sharedRule: decide(challenges[c].fact) })),
    tools,
    build: {
      mathlibCache: { filesDecompressedDuringLakeUpdate: countOf(/^Decompressed (\d+) file\(s\)/m, LOGS + '_lake-update.log'), filesAlreadyDecompressedAtCacheGet: countOf(/^Already decompressed (\d+) file\(s\)/m, LOGS + '_cache.log') },
      modulesBuiltOnThePod: { OAI: built.filter((m) => m.startsWith('OAI.')).length, Mathlib: built.filter((m) => m.startsWith('Mathlib.') || m === 'Mathlib').length, other: built.filter((m) => !m.startsWith('OAI.') && !m.startsWith('Mathlib')) },
      packagesLakeReportsWithLocalChanges: localChanges,
      mathlibAmongThem: localChanges.includes('mathlib'),
      note: 'the release\'s lakefile applies its own compatibility patches to dependencies (the pre-registration counted 27, Mathlib not among them); Lake reports ' + localChanges.length + ' packages with local changes',
    },
    sandbox: { lsmListThePodCouldRead: envOf('landlock'), note: 'env.txt\'s "landlock:" line is the kernel\'s LSM list; it is empty and _status.json says unreadable, so whether landrun\'s Landlock isolation was in force on the pod is not known' },
    filesAtThePodsCommit: podFiles,
    logs: { listedAndVerified: sums.checked, ownLineInTheList: sums.ownLine, ownLineNote: 'logs/SHA256SUMS lists a sha256 for itself that is not the sha256 of the file (' + pins[LOGS + 'SHA256SUMS'] + '); no file can carry its own hash, and the line is not checked' },
    reportedByTheSession: {
      note: 'not in the run\'s files and not re-derived by --check: two readings of the RunPod account',
      podCreated: SESSION.podCreated, podDeleted: SESSION.podDeleted,
      spendUSD: BILLING.totalAmount.toFixed(2), ceilingUSD: '10.00',
      byTheProvidersBilling: {
        read: BILLING.read, by: 'the session that wrote this record',
        hours: BILLING.hours, cpuAmount: BILLING.cpuAmount, diskAmount: BILLING.diskAmount, totalAmount: BILLING.totalAmount, diskSpaceBilledGb: BILLING.diskSpaceBilledGb,
        secondsBilled: Math.round(billedMs / 1000), cpuRateUSDPerHour: billedRate, registeredRateUSDPerHour: registeredRate, rateIsTheRegisteredOne: registeredRate !== null && Number(registeredRate).toFixed(3) === billedRate,
        podsInTheAccountAfterwards: BILLING.podsInTheAccountAfterwards, balanceAfterwardsUSD: BILLING.balanceAfterwards.toFixed(2),
      },
      byAccountBalance: {
        by: 'the session that ran the pod', balanceBeforeUSD: usd(SESSION.balanceBeforeCents), balanceAfterUSD: usd(SESSION.balanceAfterCents), differenceUSD: usd(balanceCents),
        note: 'the billing history gives US$ ' + BILLING.totalAmount.toFixed(2) + ' and the balance read after it is ' + BILLING.balanceAfterwards.toFixed(2) + (Math.abs(SESSION.balanceBeforeCents / 100 - BILLING.totalAmount - BILLING.balanceAfterwards) < 0.01
          ? ', which is ' + usd(SESSION.balanceBeforeCents) + ' less the billed total: the ' + usd(SESSION.balanceAfterCents) + ' reading was taken before the provider had billed all of the pod\'s time (inferred from these numbers, not observed)'
          : '; the three numbers do not reconcile to a cent'),
      },
    },
  },
  censusOnThisMachine: here,
  ruleControls: { note: 'controls on this writer\'s rule, run at every write and check. They start from a fixture (the facts of an accepted run as Comparator prints them), not from this run; each changes the fixture in memory and the rule must give the stated word. They are not the pre-registration\'s red controls, which are lane R.', controls: ruleControls },
  notDecided: [
    pre.notDecided,
    'The mathematics is not re-proved or read for sense: the proof is replayed, which says the Lean proof term checks against the statement under Mathlib\'s definitions and the three axioms.',
    'One run on one machine; the acceptance was not repeated.',
    'Kernels and checkers not run: no third checker (lean4lean, for one) and no lean4checker --fresh, which the scouting row had named as a next step and the pre-registration did not take up.',
    'Mathlib was not rebuilt from source on the pod: its compiled files came from Mathlib\'s cache, and the pod built the release\'s own modules. What the kernels replay is the export lean4export makes of the theorem and what it depends on; the export was not kept and was not inspected here.',
    'nanoda here is nanoda_lib at its pin with a third party\'s patch (ammkrn/nanoda_lib#44) and a 1 GiB stack, as pre-registered: that patch is part of what is trusted.',
    'Comparator\'s and landrun\'s revisions are the pod script\'s pins; the run does not echo them. Whether the Landlock sandbox was in force is not known (see run.sandbox).',
    'The challenge is the release\'s own file. It imports Mathlib only, and no challenge was written here from Mathlib alone. The statement was read against Mathlib\'s form, not against formal-conjectures\' statement, from which the file says it is adapted.',
    'Lane F is one reading by hand by the session that ran the lane; no second reader. Its summary line calls the statement "a little stronger than Mathlib\'s": read with its second section, the stronger one is the theorem proved (it needs a Hausdorff witness, in every universe); the conjecture it refutes carries the extra hypothesis and is the weaker one.',
    'The checkers are as old as their pins. Lean is 4.34.1, the release\'s toolchain. nanoda_lib is at its pre-registered commit of 22 September 2026; on 8 December 2026 its upstream stood 39 commits ahead (11 October to 30 November 2026, the latest a fix that requires auxiliary constructors to be unique when nested inductive types are checked), and the replay was not repeated on a current nanoda. The standalone Comparator used here is archived upstream: its README says it was merged into Lean 4.35.0 (published 12 October 2026) as lake comparator, which this release\'s toolchain predates.',
    'The release\'s lakefile patches dependencies before the build (' + localChanges.length + ' packages carry local changes on the pod; Mathlib is not one). The patches were not read here.',
  ],
  notRun: pre.notRun,
  replayCommand: 'node tools/record-smooth-poincare.js --check',
  pins,
};

// ---------------------------------------------------------------------------------------------- write, or compare
const rel_ = (p) => path.relative(ROOT, p);
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === 'object' && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((key) => [key, x[key]])) : x));
function diff(a, b, at, out) {
  if (out.length > 20) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], at + '/' + k, out);
  } else if (canon(a) !== canon(b)) out.push(at + ': ' + JSON.stringify(a) + ' vs ' + JSON.stringify(b));
  return out;
}
const line = 'lane K ' + record.verdicts.K + '; A ' + record.verdicts.A + '; ' + record.verdicts.R + '; F ' + (laneF.conclusion === null ? 'no conclusion' : 'read by hand') + '; ' +
  ruleControls.filter((c) => c.fired).length + ' of ' + ruleControls.length + ' rule controls fired; ' + Object.keys(pins).length + ' files pinned';
if (CHECK) {
  if (!fs.existsSync(OUT)) { console.error('REFUSED: ' + rel_(OUT) + ' does not exist'); process.exit(1); }
  let kept;
  try { kept = JSON.parse(fs.readFileSync(OUT, 'utf8')); } catch (e) { inputError(rel_(OUT) + ' is not JSON'); }
  const d = diff(JSON.parse(JSON.stringify(record)), kept, '', []);
  if (d.length) { console.error('REFUSED: the record on disk differs from the one the files give:\n  ' + d.join('\n  ')); process.exit(1); }
  if (gitNote) console.log('note: ' + gitNote);
  console.log('ok: ' + rel_(OUT) + ' re-derived from the run\'s files — ' + line);
} else {
  fs.writeFileSync(OUT, JSON.stringify(record, null, 1) + '\n');
  console.log('wrote ' + rel_(OUT) + ': ' + line);
}
