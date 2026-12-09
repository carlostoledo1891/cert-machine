#!/usr/bin/env node
/* record-qldpc-ibm-exact-376.js — phase 5 of the quantum-code audit, complete: IBM Research's quantum codes whose
   distance IBM's own files mark EXACT, each re-decided at proof level, with the six codes decided on 9 December 2026.
   Read back from the facts in corpus/qldpc-ibm-exact-376/. Writes certs/qldpc-ibm-exact-376.json; `--check` re-derives
   it from the same facts and refuses on any difference.

   SUPERSEDES, DOES NOT EDIT: certs/qldpc-ibm-exact.json (8 December, 370 of 376) and its folder corpus/qldpc-ibm-exact
   stay as they were, with their own writer (tools/record-qldpc-ibm-exact.js) and battery row. This tool is that writer
   with these changes: the new folder; a fourth launch (one rented machine, amendments A4 and A5) in the cost and the
   stages; the seals of amendments A3+A4 (N15, N16) and A5 (N17), each before the launch it governs; the one note written
   after the outcomes (N18, finishing a pull at home); and a pointer to the record it supersedes, by sha256.

   THE CODES ARE NOT OURS: the codes, their rows and the distances they list are IBM Research's (qcode-discovery,
   arXiv:2606.02418 and arXiv:2610.06623). What this record holds, per code: the verdict of the sealed runs (CERTIFIED
   when the claimed distance d is proved: no nontrivial logical of weight d - 1 at any orbit representative, each LRAT
   proof accepted by lrat-check and by cake_lpr, and a logical of weight d replayed; REFUSED, with its cause, otherwise),
   and what anyone can replay without our runs.

   The facts (PROVENANCE.json pins each by sha256, and this tool refuses a copy that moved):
     ibm/rows.jsonl, ibm/sources.tsv, ibm/NOTICE.md   IBM's rows, read as data, and the files they come from
     codes/*.json, autom/*.json                       the sealed code files and each run's automorphism record
     encode.py, encode_p.py, autom_verify.py          the CNF generators and the anchor check the runs used, unchanged
     replay.py, replay-output.txt                     the standalone exact replay; this tool runs it (python3 -I, about
                                                      two seconds) and requires its output byte for byte
     replay-cnf-output.txt                            replay.py --cnf over every code (every lower-bound CNF re-written
                                                      and compared); this tool re-runs it on a sample of four codes
     results.json, cost.json, seals.txt, prior-art.tsv

   usage: node tools/record-qldpc-ibm-exact-376.js [--check]                                                       MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'certs', 'qldpc-ibm-exact-376.json');
const REL = 'corpus/qldpc-ibm-exact-376';
const CORP = path.join(ROOT, REL);
const PRIOR = 'certs/qldpc-ibm-exact.json';
const die = (m) => { console.error('record-qldpc-ibm-exact-376: ' + m); process.exit(1); };
const need = (c, m) => { if (!c) die(m); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const rd = (rel) => { const p = path.join(CORP, rel); if (!fs.existsSync(p)) die('missing fact ' + rel); return fs.readFileSync(p, 'utf8'); };
const js = (rel) => JSON.parse(rd(rel));

/* 0 · the copies are the bytes the provenance file names, and nothing else is in the folder */
const PROV = js('PROVENANCE.json');
for (const f of PROV.files) {
  need(f.path.startsWith(REL + '/'), 'a provenance entry outside the folder: ' + f.path);
  const p = path.join(ROOT, f.path);
  need(fs.existsSync(p), 'a copied fact is gone: ' + f.path);
  need(sha(fs.readFileSync(p)) === f.sha256, 'a copied fact no longer has the bytes PROVENANCE.json names: ' + f.path);
}
const listed = new Set(PROV.files.map((f) => f.path).concat([REL + '/PROVENANCE.json']));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(ROOT, path.join(d, e.name))]);
for (const f of walk(CORP)) need(listed.has(f.split(path.sep).join('/')), 'a file in the corpus folder is not in PROVENANCE.json: ' + f);

/* 0b · the record this one supersedes is still there, unchanged in what it says */
need(fs.existsSync(path.join(ROOT, PRIOR)), PRIOR + ' is gone: this record supersedes it and does not replace it');
const PRB = fs.readFileSync(path.join(ROOT, PRIOR));
const PR = JSON.parse(PRB.toString('utf8'));
need(PROV.supersedes && PROV.supersedes.folder === 'corpus/qldpc-ibm-exact' && sha(fs.readFileSync(path.join(ROOT, 'corpus', 'qldpc-ibm-exact', 'PROVENANCE.json'))) === PROV.supersedes.provenanceSha256,
  'the folder this one supersedes no longer has the PROVENANCE.json it names');

/* 1 · the codes and their claims */
const RES = js('results.json').codes;
const ROWS = rd('ibm/rows.jsonl').split('\n').filter(Boolean).map((l) => JSON.parse(l));
const SRC = rd('ibm/sources.tsv').split('\n').filter(Boolean).slice(1).map((l) => l.split('\t'));
const COMMIT = 'da9178fd65ffc2eec3dab46089f9879eb02d4b23';
need(SRC.length > 0 && SRC.every((s) => s[2] === COMMIT && /^[0-9a-f]{64}$/.test(s[1])), 'the IBM sources are not all pinned at ' + COMMIT);
need(RES.length === 376 && new Set(RES.map((c) => c.name)).size === 376, 'the population is not 376 distinct codes');
need(ROWS.length === RES.reduce((a, c) => a + c.claims.length, 0), 'the claim rows and the codes\' claims disagree');
const PAPERS = { 'ibm-2606.02418': { arxiv: '2606.02418', title: 'Evolutionary Discovery of Bivariate Bicycle Codes with LLM-Guided Search', authors: ['Juan Cruz-Benito', 'Andrew W. Cross', 'David Kremer', 'Ismael Faro'] },
  'ibm-2610.06623': { arxiv: '2610.06623', title: 'Large Language Model-Guided Discovery of Weight-Five Bivariate Bicycle Codes', authors: ['Juan Cruz-Benito'] } };
const rowsByPaper = {};
for (const r of ROWS) { need(r.paper in PAPERS, 'a row from an unnamed source: ' + r.paper); rowsByPaper[r.paper] = (rowsByPaper[r.paper] || 0) + 1; }

/* 2 · the replay: run it, and require its output byte for byte */
const rep = cp.spawnSync('python3', ['-I', path.join(CORP, 'replay.py')], { encoding: 'utf8', maxBuffer: 64 << 20 });
need(rep.status === 0, 'replay.py did not exit 0:\n' + (rep.stdout || '').slice(-2000) + (rep.stderr || ''));
need(rep.stdout === rd('replay-output.txt'), 'replay.py no longer prints ' + REL + '/replay-output.txt byte for byte');
const RL = rep.stdout.split('\n').filter(Boolean);
need(!RL.some((l) => l.startsWith('FAIL')) && RL[RL.length - 1] === 'replay  PASS', 'the replay does not pass');
const nCert = RES.filter((c) => c.certified).length;
const grab = (re) => { const l = RL.find((x) => re.test(x)); need(l, 'the replay lost a line: ' + re); return l.match(re); };
const rRows = grab(/^ok    (\d+) of (\d+) claim rows EXACT by their own fields and equal to their code$/);
const rCodes = grab(/^ok    (\d+) of (\d+) codes: rows, sealed code file, commuting generators, k$/);
const rWit = grab(/^ok    (\d+) of (\d+) CERTIFIED codes: the witness is a nontrivial logical of the claimed weight$/);
need(+rRows[1] === ROWS.length && +rRows[2] === ROWS.length && +rCodes[1] === 376 && +rWit[1] === nCert && +rWit[2] === nCert, 'the replay counts and the results disagree');
const reds = RL.filter((l) => /^ok    red control: /.test(l)).map((l) => l.replace(/^ok    red control: /, ''));
need(reds.length >= 7, 'fewer than seven red controls in the replay');

/* 3 · the CNF replay over every code (pinned output) and a re-run on four codes, one of them a d = 12 code of 9 December */
const CN = rd('replay-cnf-output.txt').split('\n').filter(Boolean);
need(CN[CN.length - 1] === 'replay  PASS' && !CN.some((l) => l.startsWith('FAIL')), 'the pinned CNF replay does not pass');
const cnfOk = CN.filter((l) => /^ok    \S+: the CNF re-written by encode(_p)?\.py is the one whose LRAT proof both checkers accepted/.test(l)).length;
const anchorsOk = CN.filter((l) => /^ok    p5_C\d+: ANCHORS OK: /.test(l)).length;
const skipped = CN.filter((l) => /^skip    /.test(l)).length;
const lowerCert = RES.reduce((a, c) => a + c.lower.filter((x) => /^CERTIFIED/.test(x.verdict)).length, 0);
need(cnfOk === lowerCert && anchorsOk === 376, 'the CNF replay covers ' + cnfOk + ' of ' + lowerCert + ' certified lower-bound CNFs and ' + anchorsOk + ' of 376 anchor sets');
const SAMPLE = ['p5_C02343', 'p5_C00328', 'p5_C02095', 'p5_C02369'];
const rc = cp.spawnSync('python3', ['-I', path.join(CORP, 'replay.py'), '--cnf', ...SAMPLE], { encoding: 'utf8', maxBuffer: 64 << 20 });
need(rc.status === 0, 'replay.py --cnf on the sample did not exit 0');
const tail = rc.stdout.split('\n').filter((l) => SAMPLE.some((s) => l.includes(s + ':') || l.includes(s + '_')) && /^(ok|FAIL|skip)/.test(l));
need(tail.length >= 12 && tail.every((l) => CN.includes(l)), 'the sample CNF replay no longer prints the pinned lines');

/* 4 · the verdicts, per code and per stratum */
for (const c of RES) {
  need(c.certified === /^CERTIFIED \(d = \d+\)$/.test(c.verdict), c.name + ': its verdict word and flag disagree');
  if (c.certified) {
    need(c.verdict === 'CERTIFIED (d = ' + c.claimedD + ')' && c.controlsAllFired === true && c.witnesses.length > 0, c.name + ': a certified code without its claimed d, its controls or a witness');
    need(c.lower.length > 0 && c.lower.every((x) => /^CERTIFIED \(UNSAT, both checkers\)/.test(x.verdict) && x.t === c.claimedD - 1 && x.lratCheck.rc === 0 && x.cakeLpr.rc === 0 && x.proof && /^[0-9a-f]{64}$/.test(x.proof.sha256)), c.name + ': a lower-bound instance not accepted by both checkers at t = d - 1');
  } else need(/^REFUSED/.test(c.verdict) && c.cause, c.name + ': a refusal without its cause');
}
need(!RES.some((c) => /^REFUTED/.test(c.verdict)), 'a REFUTED verdict: this record would misstate it');
const key = (c) => c.kind + ' ' + c.n + ' ' + c.claimedD;
const strata = {};
for (const c of RES) {
  const s = strata[key(c)] = strata[key(c)] || { kind: c.kind, n: c.n, claimedD: c.claimedD, codes: 0, certified: 0, refused: 0, largestCertifiedProofBytes: 0, cpuS: 0 };
  s.codes++; s.cpuS = Math.round((s.cpuS + c.cpuS) * 100) / 100;
  if (c.certified) { s.certified++; s.largestCertifiedProofBytes = Math.max(s.largestCertifiedProofBytes, ...c.lower.map((x) => x.proof.bytes)); } else s.refused++;
}
const byStratum = Object.values(strata).sort((a, b) => a.claimedD - b.claimedD || (a.kind < b.kind ? -1 : a.kind > b.kind ? 1 : 0) || a.n - b.n);
const causes = {};
for (const c of RES.filter((x) => !x.certified)) (causes[c.cause] = causes[c.cause] || []).push(c.name);
const refused = Object.entries(causes).map(([cause, names]) => ({ cause, codes: names.length, names }));
const rowOf = {};
for (const r of ROWS) (rowOf[r.code] = rowOf[r.code] || []).push({ file: r.file, row: r.row });
const refusedCodes = RES.filter((c) => !c.certified).map((c) => ({ name: c.name, kind: c.kind, n: c.n, k: c.k, claimedD: c.claimedD, cause: c.cause, rows: rowOf[c.name],
  upperWeight: c.witnesses.length ? c.claimedD : null, lowerNotDecided: c.lower.filter((x) => !/^CERTIFIED/.test(x.verdict)).map((x) => ({ t: x.t, anchor: x.anchor, verdict: x.verdict })) }));
const totals = { codes: RES.length, claimRows: ROWS.length, certified: nCert, refused: RES.length - nCert, refuted: 0,
  claimRowsCertified: RES.filter((c) => c.certified).reduce((a, c) => a + c.claims.length, 0),
  lowerProofs: lowerCert, lowerProofBytes: RES.reduce((a, c) => a + c.lower.filter((x) => /^CERTIFIED/.test(x.verdict)).reduce((b, x) => b + x.proof.bytes, 0), 0),
  bb: RES.filter((c) => c.kind === 'bb').length, pbb: RES.filter((c) => c.kind === 'pbb').length,
  dMin: Math.min(...RES.map((c) => c.claimedD)), dMax: Math.max(...RES.map((c) => c.claimedD)) };
const stages = {};
for (const c of RES) stages[c.stage] = (stages[c.stage] || 0) + 1;

/* 4b · what moved since the record this one supersedes: per code, its verdict then and now */
const prior = { record: PRIOR, sha256: sha(PRB), certified: PR.totals.certified, refused: PR.totals.refused, refuted: PR.totals.refuted };
const wasRefused = new Map(PR.refusedCodes.map((c) => [c.name, c.cause]));
const moved = RES.filter((c) => wasRefused.has(c.name)).map((c) => ({ name: c.name, kind: c.kind, n: c.n, k: c.k, claimedD: c.claimedD, was: 'REFUSED: ' + wasRefused.get(c.name), now: c.verdict, stage: c.stage,
  rows: rowOf[c.name], lowerProofs: c.lower.length, smallestProofBytes: Math.min(...c.lower.map((x) => x.proof.bytes)), largestProofBytes: Math.max(...c.lower.map((x) => x.proof.bytes)) }));
need(moved.length === wasRefused.size && moved.every((c) => /^CERTIFIED/.test(c.now)), 'a code refused on 8 December is missing or still not certified');
need(RES.filter((c) => !wasRefused.has(c.name)).every((c) => c.certified), 'a code certified on 8 December is not certified now');
prior.moved = moved;

/* 5 · the cost of the four launches */
const CO = js('cost.json');
const A2 = 'B, rerun after amendment A2', A4 = 'B, rerun on a second pod after amendment A4', A5 = 'B, rerun on a second pod after amendments A3 and A5';
const nStage = (s) => RES.filter((c) => c.stage === s).length;
const R4 = CO.rerunA4A5;
need(CO.stageA.codes === 18 && CO.pod.codes === 360 && CO.rerunA2.codes === nStage(A2) && R4 && R4.codes === 6 && R4.a4.codes === nStage(A4) && R4.a5.codes === nStage(A5) && R4.a4.codes + R4.a5.codes === R4.codes,
  'the launches do not cover the population as staged');
need(moved.every((c) => c.stage === A4 || c.stage === A5) && nStage(A4) + nStage(A5) === moved.length, 'the codes of the fourth launch are not the codes refused on 8 December');
need(CO.pod.spendUsd > 0 && CO.pod.spendUsd <= CO.pod.ceilingUsd && Math.abs(CO.pod.balanceUsd.before - CO.pod.balanceUsd.after - CO.pod.spendUsd) < 0.01, 'the pod spend and its balance reads disagree');
need(R4.spendUsd > 0 && R4.spendUsd <= R4.ceilingUsd && Math.abs(R4.upS / 3600 * R4.usdPerHour - R4.spendUsd) < 0.01, 'the second pod\'s spend is not its up time at its hourly rate, or passes its ceiling');
need(R4.created < R4.a4.start && R4.a4.end <= R4.a5.start && R4.a5.end < R4.deleted, 'the second pod\'s launches are not inside its life');
const cost = { stageA: CO.stageA, pod: CO.pod, rerunA2: CO.rerunA2, rerunA4A5: R4,
  cpuS: Math.round((CO.stageA.cpuS + CO.pod.cpuS + CO.rerunA2.cpuS + R4.cpuS) * 10) / 10, spendUsd: Math.round((CO.pod.spendUsd + R4.spendUsd) * 100) / 100,
  centsPerCertified: Math.round((CO.pod.spendUsd + R4.spendUsd) * 100 / nCert * 100) / 100 };

/* 6 · the rules came first */
const SL = rd('seals.txt');
const sealed = (re) => { const m = SL.match(re); need(m, 'the seal extract lost a line: ' + re); return m[1]; };
const seal = {
  rulesSha256: sealed(/^PREREG-P5\.md sha256 ([0-9a-f]{64})$/m), rulesSealed: sealed(/^PREREG-P5\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  a1Sha256: sealed(/^AMENDMENTS N13 \(PREREG-P5 amendment A1, the pod launch\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m),
  a1Sealed: sealed(/^AMENDMENTS N13 \(PREREG-P5 amendment A1, the pod launch\): AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  a2Sha256: sealed(/^AMENDMENTS N14 \(PREREG-P5 amendment A2, the Mac rerun of 31 codes\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m),
  a2Sealed: sealed(/^AMENDMENTS N14 \(PREREG-P5 amendment A2, the Mac rerun of 31 codes\): AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  a3a4Sha256: sealed(/^AMENDMENTS N15 \(PREREG-P5 amendment A3, the Mac rerun of 3 codes\) and N16 \(PREREG-P5 amendment A4, the pod rerun of 3 codes\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m),
  a3a4Sealed: sealed(/^AMENDMENTS N15 \(PREREG-P5 amendment A3, the Mac rerun of 3 codes\) and N16 \(PREREG-P5 amendment A4, the pod rerun of 3 codes\): AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  a5Sha256: sealed(/^AMENDMENTS N17 \(PREREG-P5 amendment A5, N15's 3 codes on the pod after N16's launch\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m),
  a5Sealed: sealed(/^AMENDMENTS N17 \(PREREG-P5 amendment A5, N15's 3 codes on the pod after N16's launch\): AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m) };
need(seal.rulesSealed < CO.stageA.start && seal.a1Sealed < CO.pod.start && seal.a2Sealed < CO.rerunA2.start && seal.a3a4Sealed < R4.a4.start && seal.a5Sealed < R4.a5.start,
  'a launch started before its rules were sealed');
for (const c of RES) {
  const s = c.stage === 'A' ? seal.rulesSealed : c.stage === A2 ? seal.a2Sealed : c.stage === A4 ? seal.a3a4Sealed : c.stage === A5 ? seal.a5Sealed : seal.a1Sealed;
  need(c.started > s, c.name + ' started before the rules it ran under were sealed');
}
/* what was seen before amendment A3 was written, and the one note written after every outcome (neither is in seals.txt:
   both are stated in the private working repository's AMENDMENTS.md, N15 section 1 and N18; held here as text) */
const afterSeen = [
  { note: 'N15 (amendment A3)', when: 'written 2026-12-08, sealed ' + seal.a3a4Sealed + ', before the rerun', text: 'It widened the rule that picks the wrong code for the wrong-code control, for the three codes the sealed rule gave none. When it was written, the launch records already showed that both checkers had accepted every lower-bound proof of these three codes and that every other control of theirs had fired.' },
  { note: 'N18', when: 'written 2026-12-09, after every outcome of both reruns was seen; not a run, so not sealed', text: 'When the records of the last three codes were copied home from the rented machine, a check of mine took four encoding maps (.json files in the list of digests) for run records and stopped before its last step. Every file was home, with the digest the rented machine had listed. The last step was finished at home with that check corrected. It changes no rule that decided any code.' } ];

/* 7 · prior art: searched sources, never a first */
const PA = rd('prior-art.tsv').split('\n').filter(Boolean).map((l) => l.split('\t'));
const res = PA.find((r) => r[0] === 'RESULT (as of 8 December 2026)');
need(res && /nothing here is claimed as a first/.test(res[1]) && /no earlier proof-level certificate was found in the sources read/.test(res[1]), 'the prior-art record no longer says what the page says');
const priorArt = { result: res[1], searched: PA.slice(1).filter((r) => r !== res).map((r) => ({ source: r[0], holds: r[1], asRead: r[2] })) };

const verdicts = { claimsRefuted: 0, codesCertified: nCert, codesRefused: RES.length - nCert };
const record = {
  what: 'Phase 5 of an audit of IBM Research’s AI-found quantum codes, complete: every code whose distance IBM’s own files mark EXACT (376 codes, ' + ROWS.length + ' claim rows), each re-decided at proof level under rules sealed before each launch. Supersedes ' + PRIOR + ' (8 December 2026, ' + prior.certified + ' of 376), which stays as it was. Re-derived from the facts in ' + REL + ' by tools/record-qldpc-ibm-exact-376.js.',
  undecided: 'The codes and their rows are IBM Research’s. ' + (RES.length - nCert === 0 ? 'Every one of the 376 codes is decided here; none is REFUTED.' : (RES.length - nCert) + ' of the 376 codes are not decided here (REFUSED, each with its cause); a REFUSED code is neither confirmed nor refuted.'),
  verdicts, totals, stages, byStratum, refused, refusedCodes, prior, papers: Object.entries(PAPERS).map(([k, v]) => Object.assign({ key: k, rows: rowsByPaper[k] || 0 }, v)),
  replay: { rows: +rRows[1], codes: +rCodes[1], witnesses: +rWit[1], redControls: reds, cnfReWritten: cnfOk, anchorSets: anchorsOk, cnfSkipped: skipped, sample: SAMPLE },
  lratCheckCaveat: 'lrat-check accepts a planted bad proof (an unhinted empty clause) that cake_lpr refuses (drat-trim issue #42); every lower-bound proof here was accepted by both.',
  seal, afterSeen, priorArt, cost,
  ibm: { repository: 'https://github.com/qiskit-community/qcode-discovery', commit: COMMIT, files: SRC.map((s) => ({ file: s[0], sha256: s[1] })) },
  replayCommand: 'python3 -I ' + REL + '/replay.py',
  provenance: { file: REL + '/PROVENANCE.json', files: PROV.files.length, sourceCommit: PROV.sourceCommit, notCopied: PROV.notCopied }
};
const text = JSON.stringify(record, null, 1) + '\n';
const say = totals.codes + ' codes · ' + nCert + ' CERTIFIED · ' + (RES.length - nCert) + ' REFUSED · 0 REFUTED · ' + moved.length + ' moved since ' + PRIOR + ' · replay ' + RL.length + ' lines, ' + reds.length + ' red controls · ' + cnfOk + ' CNFs re-written';
if (process.argv.includes('--check')) {
  need(fs.existsSync(OUT), 'certs/qldpc-ibm-exact-376.json is missing');
  need(fs.readFileSync(OUT, 'utf8') === text, 'certs/qldpc-ibm-exact-376.json is not what the facts give');
  console.log('record-qldpc-ibm-exact-376 --check: PASS · ' + say);
} else {
  fs.writeFileSync(OUT, text);
  console.log('certs/qldpc-ibm-exact-376.json written · ' + say);
}
