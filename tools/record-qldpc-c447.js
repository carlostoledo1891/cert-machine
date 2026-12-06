#!/usr/bin/env node
/* record-qldpc-c447.js — the distance of IBM Research's PBB [[360,12]] code c447dcb2d101746f (qcode-discovery,
   Campaign 7 catalogue), read back from the facts in corpus/qldpc-c447/. Writes certs/qldpc-c447.json; `--check`
   re-derives it from the same facts and refuses on any difference.

   THE CODE IS NOT OURS: the code, its catalogue line and the distance 24 it lists are IBM Research's (Cruz-Benito,
   Cross, Kremer, Faro; arXiv:2606.02418). What this record holds: a logical operator of weight 20 (so d <= 20), a
   lower bound d >= 13 from two LRAT proofs each accepted by lrat-check and by cake_lpr, and what stays open (the exact
   distance).

   The facts (PROVENANCE.json pins each by sha256, and this tool refuses a copy that moved):
     ibm/c447-line.jsonl, ibm/readme-row.md   IBM's bytes at da9178fd, unmodified
     logical-w20.json                         the weight-20 operator
     replay.py, replay-output.txt             the standalone exact replay; this tool runs it (python3 -I, standard
                                              library, about a second) and requires its output byte for byte
     encode_p.py                              the CNF generator the runs used; the replay re-writes both t = 12 CNFs
     lower-bound.json                         the runs: the ladder t = 9 … 13, the upper search, controls, cost
     prior-art.tsv, seal-p4.txt, issue-22.json

   usage: node tools/record-qldpc-c447.js [--check]                                                                MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'certs', 'qldpc-c447.json');
const CORP = path.join(ROOT, 'corpus', 'qldpc-c447');
const die = (m) => { console.error('record-qldpc-c447: ' + m); process.exit(1); };
const need = (c, m) => { if (!c) die(m); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const rd = (rel) => { const p = path.join(CORP, rel); if (!fs.existsSync(p)) die('missing fact ' + rel); return fs.readFileSync(p, 'utf8'); };
const js = (rel) => JSON.parse(rd(rel));

/* 0 · the copies are the bytes the provenance file names */
const PROV = js('PROVENANCE.json');
for (const f of PROV.files) {
  const p = path.join(ROOT, f.path);
  need(fs.existsSync(p), 'a copied fact is gone: ' + f.path);
  need(sha(fs.readFileSync(p)) === f.sha256, 'a copied fact no longer has the bytes PROVENANCE.json names: ' + f.path);
}

/* 1 · what the catalogue says, read from IBM's line */
const COMMIT = 'da9178fd65ffc2eec3dab46089f9879eb02d4b23';
const FILE_SHA = 'c0197f0cb5e03bfc94215555ed0fbfefaa72d1c0e3fb89a31fc5045c5f7e25ba';
const line = rd('ibm/c447-line.jsonl');
const I = JSON.parse(line);
need(I.bliss_hash === 'c447dcb2d101746f' && I.n === 360 && I.k === 12 && I.ell === 30 && I.m === 6, 'the copied line is not the [[360,12]] code c447dcb2d101746f');
const FIELDS = ['n', 'k', 'd', 'fom', 'd_method', 'd_milp', 'd_bposd', 'milp_exact', 'd_is_exact', 'd_is_upper_bound', 'trust_level', 'publication_quality'];
const catalogue = {
  repository: 'https://github.com/qiskit-community/qcode-discovery', commit: COMMIT,
  file: 'results/campaign7_publication_merged.jsonl', line: 16, fileSha256: FILE_SHA, lineSha256: sha(line),
  url: 'https://github.com/qiskit-community/qcode-discovery/blob/' + COMMIT + '/results/campaign7_publication_merged.jsonl#L16',
  fields: Object.fromEntries(FIELDS.map((k) => [k, I[k]])),
  polynomials: { A: I.A_terms, B: I.B_terms, C: I.C_terms, D: I.D_terms },
  readmeRow: rd('ibm/readme-row.md').trim(),
  readmeUrl: 'https://github.com/qiskit-community/qcode-discovery/blob/' + COMMIT + '/paper/2606.02418/README.md#L28',
  paper: { title: 'Evolutionary Discovery of Bivariate Bicycle Codes with LLM-Guided Search', url: 'https://arxiv.org/abs/2606.02418',
    authors: ['Juan Cruz-Benito', 'Andrew W. Cross', 'David Kremer', 'Ismael Faro'], affiliation: 'IBM Research' }
};
need(I.d === 24 && I.fom === 19.2 && I.trust_level === 'TRUSTED' && I.milp_exact === false && I.d_is_upper_bound === true && I.d_method === 'milp+bposd', 'the catalogue line no longer says d = 24, TRUSTED, milp+bposd, milp_exact false, an upper bound, FOM 19.2');
need(/\[\[360,12,≤24\]\].*≤19\.2.*Highest trusted PBB FOM/.test(catalogue.readmeRow), 'the README row is not the one that names this code');

/* 2 · the replay: run it, and require its output byte for byte */
const rep = cp.spawnSync('python3', ['-I', path.join(CORP, 'replay.py'), '--cnf'], { encoding: 'utf8' });
need(rep.status === 0, 'replay.py --cnf did not exit 0:\n' + (rep.stdout || '') + (rep.stderr || ''));
need(rep.stdout === rd('replay-output.txt'), 'replay.py --cnf no longer prints corpus/qldpc-c447/replay-output.txt byte for byte');
const RL = rep.stdout.split('\n').filter(Boolean);
const oks = RL.filter((l) => l.startsWith('ok    ')), reds = oks.filter((l) => /red control/.test(l));
need(!RL.some((l) => l.startsWith('FAIL')) && /^replay  PASS/.test(RL[RL.length - 1]), 'the replay does not pass');
need(RL.some((l) => /^ok    GF\(2\) rank of the generators 348, so k = 12/.test(l)) && RL.some((l) => /^ok    the 360 generators commute pairwise/.test(l)), 'the replay no longer finds 360 commuting generators and k = 12');
need(RL.some((l) => /^ok    it commutes with all 360 generators$/.test(l)) && RL.some((l) => /^ok    it is not in the stabilizer group/.test(l)), 'the replay no longer finds the operator a nontrivial logical');
need(RL.filter((l) => /^ok    the translation by/.test(l)).length === 2, 'the replay no longer checks the two translations');

/* 3 · the upper end */
const W = js('logical-w20.json');
need(W.weight === 20 && W.X.length === 0 && W.Z.length === 20 && new Set(W.Z).size === 20 && W.Z.every((q) => Number.isInteger(q) && q >= 0 && q < 360), 'the operator is not 20 distinct Z positions');
const upper = { dAtMost: W.weight, type: 'Z', support: W.Z, found: W.found, replay: { checks: oks.length - reds.length, redControls: reds.length } };

/* 4 · the lower end, from the run records */
const LB = js('lower-bound.json');
const lad = LB.ladder;
const cert = (r) => r.verdict === 'CERTIFIED (UNSAT, both checkers)' && r.solver.rc === 20 && r.solver.status.join() === 's UNSATISFIABLE'
  && r.lrat_check.rc === 0 && r.cake_lpr.rc === 0 && r.hashes_unchanged.before_lrat_check && r.hashes_unchanged.before_cake_lpr && r.hashes_unchanged.after
  && r.proof.bytes > 0 && /^[0-9a-f]{64}$/.test(r.proof.sha256) && /^TRANSLATION OK: /.test(r.cnf_meaning_check);
const at = (t, a) => lad.find((r) => r.t === t && r.anchor === a);
const ANCH = [0, 180];
need(/2 orbits of sizes \[180, 180\]; representatives \[0, 180\]/.test(LB.anchors.line) && LB.anchors.group_order === 180 && LB.anchors.non_translation_elements.length === 0, 'the anchor record no longer gives two orbits with representatives 0 and 180');
need(RL.some((l) => /two orbits, \{0\.\.179\} and \{180\.\.359\}; representatives 0 and 180/.test(l)), 'the replay no longer states the two orbits');
let tMax = 0;
for (let t = 1; t < 30; t++) { if (ANCH.every((a) => at(t, a) && cert(at(t, a)))) tMax = t; }
need(tMax === 12, 'the largest t certified at both anchors is ' + tMax + ', not 12');
const T12 = ANCH.map((a) => at(12, a));
for (const r of T12) need(RL.some((l) => l.includes('anchor ' + r.anchor + ' written from the record is the one whose LRAT proof both checkers accepted (sha256 ' + r.cnf.sha256.slice(0, 16))), 'the replay does not re-write the t = 12 CNF at anchor ' + r.anchor);
const stop = at(13, 0);
need(stop && /^REFUSED \(proof cap /.test(stop.verdict) && stop.partial_proof.bytes >= stop.proof_cap_bytes && /^not run/.test(at(13, 180).verdict), 'the ladder no longer stops at t = 13 on the proof cap');
need(LB.verdict.lower.d_ge === tMax + 1 && LB.verdict.upper.d_le === W.weight && LB.verdict.upper.witness === W.found.run_tag, 'the run verdict and the facts disagree');
const C = LB.controls, PC = C.proof_controls;
need(Object.entries(C).filter(([k]) => k !== 'proof_controls').every(([, v]) => v === true) && Object.values(PC).every((v) => v === true), 'a control of the runs did not fire');
need(LB.lrat_check_accepts_unhinted_empty_clause === true, 'the lrat-check caveat moved: re-read the controls');
/* each control of the runs, in words; an unnamed key refuses */
const CW = { struct: 'the structure gate (commutation and k) on the code', autom_red: 'a red control of the automorphism search', autom_tamper: 'a tampered permutation, refused',
  anchors_verified: 'the anchors re-verified by rank', translation_red: 'red controls of the CNF meaning check', replay_selftest: 'the decoder replay’s self-test',
  watchdog: 'the watchdogs on the solver, proof-size and disk caps', node_replay_self: 'a second replay, in Node, and its self-test', corrupted_witness_rejected: 'a corrupted witness, rejected' };
const PW = { target_is_certified: null, truncate: 'a truncated proof, refused by both checkers', unhintlemma: 'a proof with an unhinted lemma, refused by both', swapcnf: 'a proof checked against another CNF, refused by both',
  swapcnf_is_decoded_sat_cnf: null, unhintempty_cake_rejects: 'a proof with an unhinted empty clause, refused by cake_lpr (lrat-check accepts it: drat-trim issue #42)', tamper: 'a tampered proof, refused by its hash before any checker' };
for (const k of Object.keys(C)) need(k === 'proof_controls' || k in CW, 'an unnamed control of the runs: ' + k);
for (const k of Object.keys(PC)) need(k in PW, 'an unnamed proof control: ' + k);
const runControls = { proof: Object.keys(PC).filter((k) => PW[k]).map((k) => PW[k]), other: Object.keys(C).filter((k) => k in CW).map((k) => CW[k]), onProof: 'the t = 9 proof at anchor 0' };
const row = (r) => ({ t: r.t, anchor: r.anchor, verdict: r.verdict.replace(/ \(.*$/, ''), why: (r.verdict.match(/\((.*)\)/) || [])[1] || r.verdict.replace(/^not run \((.*)\)$/, '$1'),
  solverCpuS: r.solver ? r.solver.cpu_s : null, proofBytes: r.proof ? r.proof.bytes : r.partial_proof ? r.partial_proof.bytes : null,
  proofSha256: r.proof ? r.proof.sha256 : r.partial_proof ? r.partial_proof.sha256 : null, lratCheckCpuS: r.lrat_check ? r.lrat_check.cpu_s : null,
  cakeLprCpuS: r.cake_lpr ? r.cake_lpr.cpu_s : null, kept: r.kept || null });
const lower = {
  dAtLeast: tMax + 1, t: tMax, anchors: ANCH,
  symmetry: { groupOrder: LB.anchors.group_order, onlyTranslations: LB.anchors.non_translation_elements.length === 0, orbits: 2, representatives: ANCH },
  statement: 'a nontrivial logical operator of weight at most t whose support contains the anchor qubit exists',
  instances: T12.map((r) => ({ anchor: r.anchor, cnf: r.cnf, cnfMeaning: r.cnf_meaning_check, solverCpuS: r.solver.cpu_s, solverWallS: r.solver.wall_s,
    proofBytes: r.proof.bytes, proofSha256: r.proof.sha256, lratCheckCpuS: r.lrat_check.cpu_s, cakeLprCpuS: r.cake_lpr.cpu_s, cakeLprPeakBytes: r.cake_lpr.peak_rss_bytes, started: r.started_utc, ended: r.ended_utc })),
  ladder: lad.map(row),
  stoppedAt: { t: 13, anchor: 0, capBytes: stop.proof_cap_bytes, partialBytes: stop.partial_proof.bytes, afterWallS: stop.solver.wall_s },
  proofsKept: 'both t = 12 proofs are kept, compressed, outside the repository: available on request'
};
const upperSearch = LB.upper_search.map((r) => ({ t: r.t, anchor: r.anchor, verdict: r.verdict, cpuS: r.solver.cpu_s, wallS: r.solver.wall_s }));
need(upperSearch.length === 3 && upperSearch.every((r) => /^REFUSED/.test(r.verdict) && r.t === 19), 'the upper search below 20 is no longer three refusals at t = 19');

/* 5 · the rules came first: the seal of the run's rules, before the first ladder instance */
const SL = rd('seal-p4.txt');
const sealed = (re) => { const m = SL.match(re); need(m, 'the seal extract lost a line'); return m[1]; };
const seal = { rulesSha256: sealed(/^PREREG-P4\.md sha256 ([0-9a-f]{64})$/m), rulesSealed: sealed(/^PREREG-P4\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  amendmentSha256: sealed(/^AMENDMENTS N10 \(PREREG-P4 attempt 2\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m), amendmentSealed: sealed(/AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m) };
const firstRun = lad.filter((r) => r.started_utc).map((r) => r.started_utc).sort()[0], lastRun = lad.filter((r) => r.ended_utc).map((r) => r.ended_utc).sort().slice(-1)[0];
need(seal.rulesSealed < seal.amendmentSealed && seal.amendmentSealed < firstRun, 'a ladder instance started before the rules were sealed');
seal.firstLadderRun = firstRun; seal.lastLadderRun = lastRun;

/* 6 · prior art (searched sources, never a first) and the issue */
const PA = rd('prior-art.tsv').split('\n').filter(Boolean).map((l) => l.split('\t'));
const res = PA.find((c) => c[0] === 'RESULT (as of 2026-12-05)');
need(res && /^No published operator of weight below 20, no statement of the exact distance and no lower bound for c447dcb2d101746f found in the searched sources as of 2026-12-05\./.test(res[3]) && /Nothing is claimed as a first/.test(res[3]), 'the prior-art record no longer says what the page says');
const priorArt = {
  sentence: 'no published operator of weight below 20, exact distance or lower bound for this code was found in the searched sources as of 2026-12-05',
  searched: PA.slice(1).filter((c) => c[0] !== res[0]).map((c) => ({ at: c[0], kind: c[1], what: c[2] })),
  fetched: (() => { const ts = PA.slice(1).map((c) => c[0]).filter((x) => /^2026-12-05T\d\d:\d\d:\d\dZ/.test(x)).map((x) => x.slice(11, 19)).sort(); need(ts.length >= 4, 'the search record lost its times'); return ts[0] + ' to ' + ts[ts.length - 1] + ' UTC on 5 December 2026'; })()
};
const ISS = js('issue-22.json');
need(ISS.number === 22 && ISS.author === 'carlostoledo1891' && ISS.body_equals_draft === true && /issues\/22$/.test(ISS.url), 'the issue record is not the posted issue');
const issue = { url: ISS.url, title: ISS.title, created: ISS.created_at };

/* 7 · the cost, from the run records */
const K = LB.cpu_s;
const cost = { machine: LB.machine, spendUsd: LB.spend_usd, wallS: LB.wall_s, ladderSolverCpuS: K.ladder_solver, ladderCheckersCpuS: Math.round((K.ladder_lrat_check + K.ladder_cake_lpr) * 100) / 100,
  upperSearchCpuS: Math.round((K.upper_solver + K.w_solver) * 100) / 100, witnessSolverCpuS: W.found.solver_seconds, cpuIs: LB.cpu_s_is };
need(cost.spendUsd === 0 && cost.wallS > 0, 'the cost record moved');
const tools = { solver: LB.tools.solver, checkers: LB.tools.checkers, sha256: LB.tools.sha256 };

const interval = { lower: lower.dAtLeast, upper: upper.dAtMost };
need(interval.lower === 13 && interval.upper === 20, 'the interval is not 13 to 20');
/* kd²/n at d = 20, exact: 12·400/360 = 40/3 */
const g = (a, b) => (b ? g(b, a % b) : a), num = I.k * interval.upper ** 2, den = I.n, gg = g(num, den);
const fomAtMost = (num / gg) + '/' + (den / gg);
need(fomAtMost === '40/3', 'kd²/n at d = 20 is not 40/3');
const verdicts = { catalogueDistance24: 'REFUTED', lowerBound13: 'CERTIFIED', exactDistance: 'REFUSED' };
const record = {
  what: 'The distance of IBM Research’s PBB [[360,12]] code c447dcb2d101746f (qcode-discovery, Campaign 7 catalogue): 13 ≤ d ≤ 20 as of 2026-12-05. Re-derived from the facts in corpus/qldpc-c447 by tools/record-qldpc-c447.js.',
  undecided: 'The code and its catalogue line are IBM Research’s. The exact distance is not decided: no logical of weight 13 to 19 was found or excluded (the lower ladder stopped at t = 13 on a 10 GiB proof cap; the upper search at weight 19 found nothing in 1,800 s at each anchor, which excludes nothing).',
  verdicts, interval, fomAtMost, catalogue, upper, lower, upperSearch,
  controls: { replay: reds.map((l) => l.replace(/^ok    red control: /, '')), runs: runControls },
  lratCheckCaveat: 'lrat-check accepted one planted bad proof (an unhinted empty clause) that cake_lpr refused; every lower-bound proof here was accepted by both.',
  seal, priorArt, issue, cost, tools,
  replayCommand: 'python3 -I corpus/qldpc-c447/replay.py --cnf',
  provenance: { file: 'corpus/qldpc-c447/PROVENANCE.json', files: PROV.files.length, sourceCommit: PROV.sourceCommit }
};
const text = JSON.stringify(record, null, 1) + '\n';
const say = Object.entries(verdicts).map(([k, v]) => k + ' ' + v).join(' · ') + ' · ' + interval.lower + ' ≤ d ≤ ' + interval.upper + ' · replay ' + upper.replay.checks + ' checks, ' + upper.replay.redControls + ' red controls fired';
if (process.argv.includes('--check')) {
  need(fs.existsSync(OUT), 'certs/qldpc-c447.json is missing');
  need(fs.readFileSync(OUT, 'utf8') === text, 'certs/qldpc-c447.json is not what the facts give');
  console.log('record-qldpc-c447 --check: PASS · ' + say);
} else {
  fs.writeFileSync(OUT, text);
  console.log('certs/qldpc-c447.json written · ' + say);
}
