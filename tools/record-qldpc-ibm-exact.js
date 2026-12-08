#!/usr/bin/env node
/* record-qldpc-ibm-exact.js — phase 5 of the quantum-code audit: IBM Research's quantum codes whose distance IBM's own
   files mark EXACT, each re-decided at proof level. Read back from the facts in corpus/qldpc-ibm-exact/. Writes
   certs/qldpc-ibm-exact.json; `--check` re-derives it from the same facts and refuses on any difference.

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
                                                      and compared); this tool re-runs it on a sample of three codes
     results.json, cost.json, seals.txt, prior-art.tsv

   usage: node tools/record-qldpc-ibm-exact.js [--check]                                                           MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'certs', 'qldpc-ibm-exact.json');
const CORP = path.join(ROOT, 'corpus', 'qldpc-ibm-exact');
const die = (m) => { console.error('record-qldpc-ibm-exact: ' + m); process.exit(1); };
const need = (c, m) => { if (!c) die(m); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const rd = (rel) => { const p = path.join(CORP, rel); if (!fs.existsSync(p)) die('missing fact ' + rel); return fs.readFileSync(p, 'utf8'); };
const js = (rel) => JSON.parse(rd(rel));

/* 0 · the copies are the bytes the provenance file names, and nothing else is in the folder */
const PROV = js('PROVENANCE.json');
for (const f of PROV.files) {
  const p = path.join(ROOT, f.path);
  need(fs.existsSync(p), 'a copied fact is gone: ' + f.path);
  need(sha(fs.readFileSync(p)) === f.sha256, 'a copied fact no longer has the bytes PROVENANCE.json names: ' + f.path);
}
const listed = new Set(PROV.files.map((f) => f.path).concat(['corpus/qldpc-ibm-exact/PROVENANCE.json']));
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.relative(ROOT, path.join(d, e.name))]);
for (const f of walk(CORP)) need(listed.has(f.split(path.sep).join('/')), 'a file in the corpus folder is not in PROVENANCE.json: ' + f);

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
need(rep.stdout === rd('replay-output.txt'), 'replay.py no longer prints corpus/qldpc-ibm-exact/replay-output.txt byte for byte');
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

/* 3 · the CNF replay over every code (pinned output) and a re-run on three codes */
const CN = rd('replay-cnf-output.txt').split('\n').filter(Boolean);
need(CN[CN.length - 1] === 'replay  PASS' && !CN.some((l) => l.startsWith('FAIL')), 'the pinned CNF replay does not pass');
const cnfOk = CN.filter((l) => /^ok    \S+: the CNF re-written by encode(_p)?\.py is the one whose LRAT proof both checkers accepted/.test(l)).length;
const anchorsOk = CN.filter((l) => /^ok    p5_C\d+: ANCHORS OK: /.test(l)).length;
const skipped = CN.filter((l) => /^skip    /.test(l)).length;
const lowerCert = RES.reduce((a, c) => a + c.lower.filter((x) => /^CERTIFIED/.test(x.verdict)).length, 0);
need(cnfOk === lowerCert && anchorsOk === 376, 'the CNF replay covers ' + cnfOk + ' of ' + lowerCert + ' certified lower-bound CNFs and ' + anchorsOk + ' of 376 anchor sets');
const SAMPLE = ['p5_C02343', 'p5_C00328', 'p5_C02095'];
const rc = cp.spawnSync('python3', ['-I', path.join(CORP, 'replay.py'), '--cnf', ...SAMPLE], { encoding: 'utf8', maxBuffer: 64 << 20 });
need(rc.status === 0, 'replay.py --cnf on the sample did not exit 0');
const tail = rc.stdout.split('\n').filter((l) => SAMPLE.some((s) => l.includes(s + ':') || l.includes(s + '_')) && /^(ok|FAIL|skip)/.test(l));
need(tail.length >= 9 && tail.every((l) => CN.includes(l)), 'the sample CNF replay no longer prints the pinned lines');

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

/* 5 · the cost of the three launches */
const CO = js('cost.json');
need(CO.stageA.codes === 18 && CO.pod.codes === 360 && CO.rerunA2.codes === RES.filter((c) => c.stage === 'B, rerun after amendment A2').length, 'the launches do not cover the population as staged');
need(CO.pod.spendUsd > 0 && CO.pod.spendUsd <= CO.pod.ceilingUsd && Math.abs(CO.pod.balanceUsd.before - CO.pod.balanceUsd.after - CO.pod.spendUsd) < 0.01, 'the pod spend and its balance reads disagree');
const cost = { stageA: CO.stageA, pod: CO.pod, rerunA2: CO.rerunA2,
  cpuS: Math.round((CO.stageA.cpuS + CO.pod.cpuS + CO.rerunA2.cpuS) * 10) / 10, spendUsd: CO.pod.spendUsd,
  centsPerCertified: Math.round(CO.pod.spendUsd * 100 / nCert * 100) / 100 };

/* 6 · the rules came first */
const SL = rd('seals.txt');
const sealed = (re) => { const m = SL.match(re); need(m, 'the seal extract lost a line: ' + re); return m[1]; };
const seal = {
  rulesSha256: sealed(/^PREREG-P5\.md sha256 ([0-9a-f]{64})$/m), rulesSealed: sealed(/^PREREG-P5\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  a1Sha256: sealed(/^AMENDMENTS N13 \(PREREG-P5 amendment A1, the pod launch\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m),
  a1Sealed: sealed(/^AMENDMENTS N13 \(PREREG-P5 amendment A1, the pod launch\): AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m),
  a2Sha256: sealed(/^AMENDMENTS N14 \(PREREG-P5 amendment A2, the Mac rerun of 31 codes\): AMENDMENTS\.md sha256 ([0-9a-f]{64})$/m),
  a2Sealed: sealed(/^AMENDMENTS N14 \(PREREG-P5 amendment A2, the Mac rerun of 31 codes\): AMENDMENTS\.md sha256 [0-9a-f]{64}\nsealed (\S+Z) \(date -u\)$/m) };
need(seal.rulesSealed < CO.stageA.start && seal.a1Sealed < CO.pod.start && seal.a2Sealed < CO.rerunA2.start, 'a launch started before its rules were sealed');
for (const c of RES) {
  const s = c.stage === 'A' ? seal.rulesSealed : c.stage === 'B, rerun after amendment A2' ? seal.a2Sealed : seal.a1Sealed;
  need(c.started > s, c.name + ' started before the rules it ran under were sealed');
}

/* 7 · prior art: searched sources, never a first */
const PA = rd('prior-art.tsv').split('\n').filter(Boolean).map((l) => l.split('\t'));
const res = PA.find((r) => r[0] === 'RESULT (as of 8 December 2026)');
need(res && /nothing here is claimed as a first/.test(res[1]) && /no earlier proof-level certificate was found in the sources read/.test(res[1]), 'the prior-art record no longer says what the page says');
const priorArt = { result: res[1], searched: PA.slice(1).filter((r) => r !== res).map((r) => ({ source: r[0], holds: r[1], asRead: r[2] })) };

const verdicts = { claimsRefuted: 0, codesCertified: nCert, codesRefused: RES.length - nCert };
const record = {
  what: 'Phase 5 of an audit of IBM Research’s AI-found quantum codes: every code whose distance IBM’s own files mark EXACT (376 codes, ' + ROWS.length + ' claim rows), each re-decided at proof level under rules sealed before each launch. Re-derived from the facts in corpus/qldpc-ibm-exact by tools/record-qldpc-ibm-exact.js.',
  undecided: 'The codes and their rows are IBM Research’s. ' + (RES.length - nCert) + ' of the 376 codes are not decided here (REFUSED, each with its cause); a REFUSED code is neither confirmed nor refuted.',
  verdicts, totals, stages, byStratum, refused, refusedCodes, papers: Object.entries(PAPERS).map(([k, v]) => Object.assign({ key: k, rows: rowsByPaper[k] || 0 }, v)),
  replay: { rows: +rRows[1], codes: +rCodes[1], witnesses: +rWit[1], redControls: reds, cnfReWritten: cnfOk, anchorSets: anchorsOk, cnfSkipped: skipped, sample: SAMPLE },
  lratCheckCaveat: 'lrat-check accepts a planted bad proof (an unhinted empty clause) that cake_lpr refuses (drat-trim issue #42); every lower-bound proof here was accepted by both.',
  seal, priorArt, cost,
  ibm: { repository: 'https://github.com/qiskit-community/qcode-discovery', commit: COMMIT, files: SRC.map((s) => ({ file: s[0], sha256: s[1] })) },
  replayCommand: 'python3 -I corpus/qldpc-ibm-exact/replay.py',
  provenance: { file: 'corpus/qldpc-ibm-exact/PROVENANCE.json', files: PROV.files.length, sourceCommit: PROV.sourceCommit }
};
const text = JSON.stringify(record, null, 1) + '\n';
const say = totals.codes + ' codes · ' + nCert + ' CERTIFIED · ' + (RES.length - nCert) + ' REFUSED · 0 REFUTED · replay ' + RL.length + ' lines, ' + reds.length + ' red controls · ' + cnfOk + ' CNFs re-written';
if (process.argv.includes('--check')) {
  need(fs.existsSync(OUT), 'certs/qldpc-ibm-exact.json is missing');
  need(fs.readFileSync(OUT, 'utf8') === text, 'certs/qldpc-ibm-exact.json is not what the facts give');
  console.log('record-qldpc-ibm-exact --check: PASS · ' + say);
} else {
  fs.writeFileSync(OUT, text);
  console.log('certs/qldpc-ibm-exact.json written · ' + say);
}
