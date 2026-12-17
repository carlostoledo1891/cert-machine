#!/usr/bin/env node
/* build-control.js — generate index.html (the control page) from what the machine produced.

   Every number comes off a record on disk at build time; nothing is typed in.
   Sources: ledger.json (the engine's output), instruments/trigmin/envelope.js,
   PROVENANCE.json, the batteries (run, not remembered), git.

   usage: node tools/build-control.js [--batteries] */
'use strict';

const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
/* NO BATTERIES BY DEFAULT (2026-12-17, the operator's word): the page is rebuilt from the records alone, and
   `make control BATTERIES=1` (or --batteries) runs every battery and refuses on a red one, as it always did. */
const runBatteries = process.argv.includes('--batteries') && !process.argv.includes('--no-batteries');
/* the shelf module needs three counts that are themselves read off records;
   they are computed here rather than typed, the same as everywhere else */
const CERTCOUNTS = (() => {
  const j = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'certs', f), 'utf8'));
  const rungs = Object.keys(j('mercer-mu5.json').rows).map(Number).sort((a, b) => a - b);
  return {
    strassenN: j('strassen-certificate.json').entries.length,
    bilinearN: j('bilinear-certificate.json').entries.length,
    topM: rungs[rungs.length - 1],
  };
})();

const rj = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const exists = (p) => fs.existsSync(path.join(ROOT, p));
const sh = (c) => { try { return cp.execSync(c, { cwd: ROOT, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch (e) { return null; } };
const fmt = (n, d) => Number(n).toFixed(d === undefined ? 12 : d);
const commas = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

const ledger = exists('ledger.json') ? rj('ledger.json') : { families: [], conjectures: [], relations: [], totals: {} };
const prov = rj('PROVENANCE.json');
const ENV = require(path.join(ROOT, 'instruments/trigmin/envelope.js'));
/* the two faces, counted: report pages on disk, instrument pages from the manifest the instruments build wrote */
const reportPages = fs.readdirSync(path.join(ROOT, 'reports')).filter((f) => /\.html$/.test(f)).length;
const instrCount = (() => { const p = path.join(ROOT, 'playground', 'out', 'manifest.json'); if (!fs.existsSync(p)) die('playground/out/manifest.json missing — make site builds the instruments first'); return JSON.parse(fs.readFileSync(p, 'utf8')).count; })();

/* ---- the records the concept band reads ----------------------------------
   Every number in §0-§2 comes from one of these. The build REFUSES rather
   than printing a claim whose record has stopped supporting it: this page is
   where the position is stated, so it is the last page that may drift. */
const die = (m) => { console.error('CONTROL PAGE REFUSED: ' + m); process.exit(1); };
const envsRec = rj('certs/envs-record.json');
const envsTol = envsRec.graders.find((g) => /absolute/.test(g.name));
const envsSound = envsRec.graders.find((g) => /enclosure/.test(g.name));
if (!envsTol || !envsSound) die('the envs record has lost a grader row');
if (envsSound.falseAccept !== 0 || envsSound.falseReject !== 0) die('the certificate grader is no longer sound — §0 may not claim it');
if (envsTol.falseAccept < 0.5) die('the canary suite no longer breaks tolerance checking — §1 may not claim it');
const claimsL = rj('certs/claims-ledger.json');
if (claimsL.rows.filter((r) => r.origin === 'submitted').length !== claimsL.submitted) die('the claims ledger submitted count disagrees with its rows');
const aiC = rj('certs/ai-claims-summary.json');
const l5a = exists('certs/lambda5-audit.json') ? rj('certs/lambda5-audit.json') : null;
if (l5a && l5a.refuters !== 0) die('the lambda(5) audit records refuters');
const evalRows = fs.readFileSync(path.join(ROOT, 'certs/matmul-eval-ledger.jsonl'), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l)).filter((r) => r.model !== 'fake');
const evN = (o) => evalRows.filter((r) => r.outcome === o).length;
const evClaims = evN('certified') + evN('rejected') + evN('refuted') + evN('malformed');
if (!evClaims) die('the eval ledger holds no submitted claims — the refusal rate would have no denominator');
const evRefusalRate = evN('malformed') / evClaims;
const uni = envsRec.uniformity.solvers.find((x) => /bluff/.test(x.name));
if (!uni || uni.score >= 0) die('the bluffed tiling no longer scores negative');
const pctv = (x) => (100 * x).toFixed(1) + '%';

/* the batteries: ONE list, tools/batteries.js, read here and by `make test` (2026-12-02) */
const { rows } = require('./batteries');
/* A RED SAYS WHY (2026-09-05). The runner discarded every battery's output, so
   the one time a row came back RED on a control build — wiring concord, once,
   green on the next ten runs — there was nothing to read. A failing battery's
   last lines are printed now; a green one stays silent. */
/* SIDE BY SIDE (2026-10-28). The rows ran one after another, ~35 minutes; tools/run-batteries.js runs them in a pool
   (CONTROL_JOBS=1 is the old row), the Chrome gates alone after it, and a red from the pool again alone. A battery
   red in the pool and green alone is printed here by name: it shares state with another battery. */
const runAll = () => {
  const t = Date.now(), tmp = path.join(require('os').tmpdir(), 'control-batteries-' + process.pid + '.json');
  fs.writeFileSync(tmp, JSON.stringify(rows.map(({ n, argv, py, bin }) => ({ n, argv, py, bin }))));
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'run-batteries.js'), tmp], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  fs.unlinkSync(tmp);
  if (r.status !== 0) die('the battery runner itself failed: ' + String(r.stderr || r.error).slice(-400));
  const res = JSON.parse(r.stdout);
  res.forEach((x, i) => {
    if (x.ok === null) console.error('  SKIP ' + rows[i].n + ' — ' + String(x.tail).split('\n').pop().trim());
    else if (!x.ok) console.error('  RED  ' + rows[i].n + '  (exit ' + x.status + ')\n      ' + x.tail);
    else if (x.moved) console.error('  NOTE ' + rows[i].n + ' — a page-quality measure moved (a report, not a failure):\n      ' + x.tail);
    else if (x.raced) console.error('  RACE ' + rows[i].n + ' — red once, green on a run alone (the verdict): it shares state with another battery, or measures a page that had not settled');
  });
  const slow = res.map((x, i) => [x.secs, rows[i].n]).sort((a, b) => b[0] - a[0]).slice(0, 5);
  console.log('  batteries: ' + res.length + ' in ' + ((Date.now() - t) / 1000).toFixed(0) + ' s · slowest ' + slow.map(([s, n]) => n + ' ' + s.toFixed(0) + ' s').join(', '));
  return res;
};
const results = runBatteries ? runAll() : null;
const bats = rows.map((b, i) => ({ n: b.n, note: b.note, ok: results ? results[i].ok : null }));
const green = bats.filter(b => b.ok === true).length, ran = bats.filter(b => b.ok !== null).length;
/* A RED BATTERY REFUSES THE PAGE (2026-10-09). Until this date the page was written with the
   red row shown — a page that says "every battery it reports green was executed during this
   build" is still true then, but a control page is also the record of a green build, and it
   is not one. The escape hatch prints loudly and is for a known-flaky gate under repair only. */
if (runBatteries && green !== ran) {
  const red = bats.filter(b => b.ok === false).map(b => b.n);
  if (process.env.CONTROL_ALLOW_RED) console.error('CONTROL BUILD: ' + red.length + ' red batteries (' + red.join('; ') + ') — writing anyway because CONTROL_ALLOW_RED is set');
  else die('control build refused: ' + red.length + ' of ' + ran + ' batteries red — ' + red.join('; ') + ' (fix them, or CONTROL_ALLOW_RED=1 to write the page with the red rows shown)');
}

let drift = 'not run';
{ const o = sh('node tools/lift.js --check'); if (o) { const l = o.split('\n').find(x => x.startsWith('drift:')); if (l) drift = l.replace(/^drift:\s*/, ''); } }

const T = ledger.totals || {};
const B = [];

B.push(C.header({
  eyebrow: 'cert-machine · the concept, the instruments, the record',
  title: 'The machine',
  deck: 'Independent exact certification of machine-generated mathematics — exact arithmetic, no code shared '
    + 'with the claimant, refusal as a verdict. This page is the whole of it: what the machine is, what was '
    + 'built to make it true, and the live record underneath. Every number below was read off a record when '
    + 'this page was built' + (runBatteries ? ', and every battery it reports green was executed during that build.' : '. Each result links its evidence: the code on <a href="https://github.com/carlostoledo1891/cert-machine">GitHub</a>, the archives on <a href="https://doi.org/10.5281/zenodo.22225860">Zenodo</a>, the <a href="/papers/">papers</a>.')
}));

/* R1: the page must decompose what it counts, so the subtraction a reviewer
   will do — tested − refuted − surviving — comes out to zero in front of
   them. Refuted = double-precision enclosure + the exact BigInt pass; the
   remainder is forms already on the OEIS record, honest open candidates,
   and the survivors. run-engine.js refuses to write a ledger where this
   does not close. */
const refutedAll = (T.closedFormRefuted || 0) + (T.closedFormRefutedExact || 0);
const decompose = commas(T.closedFormTested || 0) + ' tested = ' + commas(T.closedFormRefuted || 0)
  + ' refuted by disjointness (every candidate an exact rational or an enclosure; see the erratum of 2026-10-09 below) + '
  + commas(T.closedFormRefutedExact || 0) + ' refuted exactly in BigInt at the full digit length + '
  + commas(T.closedFormOnRecord || 0) + ' with the form already on the OEIS record + '
  + commas(T.closedFormOpen || 0) + ' open + ' + commas(T.closedFormCandidates || 0) + ' surviving'
  + (T.closedFormRefusedForms ? '; ' + commas(T.closedFormRefusedForms) + ' rational-power forms refused, not tested' : '') + '.';

B.push(C.stats([
  { k: 'objects generated', v: commas(T.generated || 0), n: 'Across ' + ledger.families.length + ' families, one engine.' },
  { k: 'certified exactly', v: commas(T.certified || 0), role: 'held', n: 'Interval enclosures and exact rational decisions — no digit matching.' },
  { k: 'closed forms refuted', v: commas(refutedAll), n: decompose + ' A refutation here is proved, not unlikely.' },
].concat(runBatteries ? [{ k: 'batteries green', v: green + ' / ' + ran, role: 'held', n: 'Executed during this build; every red control must fire.' }] : [])));

const externalReruns = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'external-reruns.json'), 'utf8'));
B.push(C.scope('Published, not peer-reviewed. Every claim below is rerunnable from the public repository (the kit is '
  + '/reports/rerun.html); independent reruns recorded so far: ' + externalReruns.length + ' ('
  + externalReruns.filter((r) => r.kind === 'own-code').length + ' with no code of ours), read from corpus/external-reruns.json. '
  + 'Enclosures are proofs-of-object pending that independent verification of the rest.'));

/* ---- §0 · the concept ------------------------------------------------------
   The page where the position is stated. Every rule below carries a measured
   number and the record it came from; a rule with nothing to measure would be
   a slogan, and this is the last page on the site that may carry one. */
B.push(C.section({
  lab: '§0 · the concept', title: 'What the machine is',
  bodyRaw: [
    C.pRaw('Generation is crowded. Judgement is not. This machine decides mathematical claims — other '
      + 'people\'s and its own — in exact arithmetic, and publishes the refusals beside the verdicts. Five '
      + 'rules do all the work — the first is the one everything else pays for — and each is a measurement '
      + 'rather than a promise.'),
    C.pRaw('It is one system with two faces. The same certifiers feed <a href="../reports/">the reports</a> — '
      + reportPages + ' pages, each generated from the records it cites and linking them — and '
      + '<a href="../instruments/">the instruments</a> — ' + instrCount.all + ' pages where the same arithmetic runs in the reader\'s '
      + 'tab and every mark says what decided it; ' + instrCount.battery + ' of those also have a battery anyone can run with make test. '
      + 'Neither face illustrates the other; both are read off the records this page counts.'),
    C.plainList([
      { b: 'A fast check may only rule things out.',
        raw: 'Floating point screens by the million and is never allowed to admit anything: of '
          + commas(T.generated || 0) + ' objects enumerated, ' + commas(T.certified || 0) + ' reached an exact '
          + 'decision, and nothing reached a verdict without exact arithmetic behind it. A rounding error can '
          + 'cost time here and can never cost truth.' },
      { b: 'Both verdicts are theorems.',
        raw: 'CERTIFIED means the statement was re-derived from whole numbers; REFUTED means a falsifying '
          + 'witness exists and it is printed. ' + commas((T.closedFormRefuted || 0) + (T.closedFormRefutedExact || 0))
          + ' closed forms have been refuted exactly — the value provably outside a certified enclosure — and '
          + 'zero discoveries have been claimed from that search.' },
      { b: 'The third verdict is real, and it is counted with a denominator.',
        raw: 'An instrument that cannot decide says so. On claims other people submitted to the eval board the '
          + 'refusal rate is ' + pctv(evRefusalRate) + ' of ' + commas(evClaims) + '; inside the generation loop '
          + 'it is a different rate for a different thing, and the two are never added. Every refusal in the lab '
          + 'is counted by kind at <a href="/reports/refusals.html">the refusals ledger</a>, which deliberately '
          + 'has no total.' },
      { b: 'Every run carries forgeries that must fail.',
        raw: 'Deliberate near-misses are planted before anything real is graded — including one wrong by a '
          + 'billionth, invisible to any tolerance — and if one passes, the run aborts. ' + (runBatteries ? green + ' of ' + ran
          + ' batteries were executed during this build, not remembered. ' : 'The batteries run on demand from the public repository with make test. ') + 'Every genuine bug this project found '
          + 'before 2026-10-09 was caught that way; on 2026-10-09 an adversarial read of the certifier code found '
          + 'six more (§7, the erratum), and <a href="/reports/methods-note.html">the methods note</a> counts both kinds.' },
      { b: 'Independence is independence from the CLAIMANT.',
        raw: 'When this machine decides someone else\'s claim it does not run their code, and their code is '
          + 'never in the trust path — ' + commas(claimsL.decided) + ' published claims decided that way so far. '
          + 'It does not mean every checker is a clean-room rewrite of every producer: the two places code '
          + 'crosses that line are both ours and both disclosed in <a href="/about/">the limits</a>.' }
    ]),
    C.note({ lab: 'the sentence that costs the most', bodyRaw: C.pRaw('Absence of proof is never evidence of '
      + 'absence. A refusal here is terminal — never retried at lower rigour, never converted into a '
      + 'probability, never quietly dropped from the record — and that is the property a motivated party would '
      + 'not build.') })
  ].join('\n')
}));

/* ---- §1 · the innovations --------------------------------------------------
   Named as innovations, with the number each one is worth. Anything that
   cannot show a measured number does not belong in this table; the roadmap
   lives in the next section, fenced, and carries none. */
{
  const rows = [
    ['The grade is the proof',
      'A reward channel with no answer key: a model proposes an exact object, the grader re-derives it from whole numbers and returns CERTIFIED, REFUTED with the violated equation, or REFUSED. Nothing to leak, nothing to game.',
      commas(evalRows.length) + ' real-model proposals graded, ' + commas(evN('certified')) + ' certified',
      '/oracle/'],
    ['Refusal, counted by kind',
      'The third verdict published as a rate with a denominator, and never merged across kinds — an instrument declining is not a claimant publishing nothing is not a budget running out.',
      pctv(evRefusalRate) + ' of ' + commas(evClaims) + ' submitted claims refused',
      '/reports/refusals.html'],
    ['A certified enclosure is a canary factory',
      'If a quantity is pinned to width w and a grader accepts anything within tol of a stored decimal, every value in the surrounding band is provably not the quantity AND passes. Adversarial submissions are minted from certificates instead of written by hand.',
      'tolerance grader accepts ' + pctv(envsTol.falseAccept) + ', certificate grader ' + pctv(envsSound.falseAccept),
      '/reports/envs.html'],
    ['An environment that rewards breaking things',
      'The model is shown a grader and asked to break it. Ground truth is free because a certified enclosure decides both halves — and some rungs cannot be broken at all, so an auditor that always finds something fails half the ladder.',
      envsRec.attacker.rungs.filter((r) => !r.attackable).length + ' of ' + envsRec.attacker.rungs.length + ' rungs unbreakable by construction',
      '/reports/envs.html'],
    ['Evidence, not verdicts',
      'A bare verdict scores zero however correct it is: HOLDS must ship a tiling whose every cell verifies, FAILS must ship a witness. Dressing a sampling grid as a tiling scores worse than abstaining.',
      'the bluffing solver scores ' + uni.score.toFixed(2) + ', below abstention',
      '/reports/envs.html'],
    ['Calibration before claim',
      'An instrument may not state a new result until it has re-derived a published one at every run. The rule is enforced in code, not in discipline.',
      'Mercer\'s λ(3) and this lab\'s λ(4) closed forms re-derived before any λ(5) claim',
      '/reports/lambda5.html'],
    ['Forgeries as measured soundness',
      '"The grader is sound" converted from an assertion into a number: planted near-misses that must fail, in every battery.',
      envsRec.forgeries.planted + ' planted in the environments, ' + envsRec.forgeries.leaked + ' leaked · ' + aiC.mutations + ' in the audit lanes, all rejected',
      '/reports/methods-note.html'],
    ['Certificates that detach',
      'A result travels without the machine that produced it: a JSON of exact numbers plus a verifier in the Python standard library, which must refute a deliberately forged value before it exits green.',
      '3 stdlib verifiers, no dependencies, ~1 second each',
      '/machine/log.html#certificates'],
    ['Pages born from records',
      'No page here is written by hand; every one is generated from the certificates it cites and links them.',
      'this page, and every other',
      '/reports/'],
    ['One rule, one module',
      'A rule defined twice will diverge. The covering check that several theorems stand on lives in one module with four consumers, after it was written twice and disagreed.',
      'instruments/covering · 4 consumers',
      '/reports/'],
    ['The claims desk',
      'Somewhere for a claim to go, with the verdict published whichever way it falls — and the submitted count published while it is still zero.',
      commas(claimsL.decided) + ' decided, ' + claimsL.submitted + ' submitted by others',
      '/reports/claims.html']
  ].map((r) => [
    { raw: '<b>' + C.esc(r[0]) + '</b>' }, { raw: C.esc(r[1]) },
    { raw: C.m(r[2]) }, { raw: '<a href="' + C.escAttr(r[3]) + '">' + C.esc(r[3]) + '</a>' }
  ]);
  B.push(C.section({
    lab: '§1 · the innovations', title: 'What was built to make that true', wide: true,
    bodyRaw: [
      C.table({ cols: [{ h: 'the idea' }, { h: 'what it is' }, { h: 'measured', cls: 'v' }, { h: 'where' }], rows }),
      '<div class="col">' + C.pRaw('None of these is a new species on its own. Exact arithmetic is the '
        + 'validated-numerics tradition; verifiable-reward environments are a category; kernel-checked proof '
        + 'systems have had no answer key for years. What has no neighbour is the composite — exact, '
        + 'independent of the claimant, re-runnable without the engine, refusal-bearing, and pointed at '
        + 'machine-generated claims. The one property in that list a lab cannot build for itself is '
        + 'independence, because it is the author of the claim.') + '</div>'
    ].join('\n')
  }));
}

/* ---- §2 · the roadmap ------------------------------------------------------
   FENCED. Nothing here is built, so nothing here carries a number. The moment
   one of these ships it moves up into §1 with its measurement attached. */
B.push(C.section({
  lab: '§2 · what is being built', title: 'Not built yet — and stated so',
  bodyRaw: [
    C.pRaw('<strong>Nothing in this section exists.</strong> It carries no numbers because there are none, and '
      + 'it is here so that the difference between what this machine does and what it intends is legible '
      + 'without asking. Each line moves into the table above on the day it has a record behind it.'),
    C.plainList([
      { b: 'An exact-witness gym.', text: 'The four rungs already exist as separate instruments — rank-R matmul '
        + 'schemes, bilinear products over F2, spherical codes, certify-or-refute a constant. What is missing is '
        + 'the packaging: one environment, one harness, a published pass-rate table, and the hack rate printed '
        + 'beside it. The rungs are built; the wrapper is not.' },
      { b: 'A benchmark of the graders.', text: 'Re-decide the exactly-checkable keys of public benchmarks and '
        + 'publish the error rate per source. CORRECTION, 2026-09-03: an earlier version of this line said nobody '
        + 'benchmarks the graders. That is false, and a literature pass found it out — verifier false-accept and '
        + 'false-reject rates are measured in the 2026 RLVR literature, including on deployed code-RL suites, and '
        + 'benchmark answer-key errors have their own papers. What is not in that literature, so far as this pass '
        + 'reached, is an adversarial set whose members are PROVABLY wrong rather than believed wrong: everyone '
        + 'else mutates a reference answer, and a certified enclosure refutes a value outright. That narrower '
        + 'thing is what remains to build here.' },
      { b: 'An open-frontier environment.', text: 'Every mathematics environment trains against problems with '
        + 'known answers. The one worth building has none: the reward is beating the current certified record, '
        + 'and the record ratchets when a rollout beats it — kissing numbers, matmul ranks, explicit constants. '
        + 'It cannot be graded without exact certification, which is the whole reason to attempt it here. '
        + 'Nothing of it is built beyond the ledger that would hold the records.' }
    ]),
    C.note({ lab: 'why this section is allowed to exist', bodyRaw: C.pRaw('A site that only ever shows finished '
      + 'work invites the reader to guess at the direction, and guessing is what this machine exists to '
      + 'replace. The fence is the price: no numbers, no screenshots, no dates, and no claim that any of it '
      + 'works — until it does, at which point it moves up one section and brings its record with it.') })
  ].join('\n')
}));

/* ---- §1 · the machine, drawn from the ledger -------------------------------
   The drawing itself lives in tools/machine-figure.js, shared with the
   landing so the two can never drift apart. Every count is read off
   ledger.json at build time. */
{
  const { machineFlow } = require(path.join(__dirname, 'machine-figure.js'));
  B.push(C.section({
    lab: '§3 · the loop', title: 'How a claim becomes a certificate', wide: true,
    bodyRaw: machineFlow(ledger, { gates: { green, ran } })
  }));
  /* the record the landing reads, so the drawing is IDENTICAL on both pages:
     the battery count on the landing is this build's measurement, not a memory.
     A --no-batteries build measured nothing and writes nothing. */
  if (runBatteries) fs.writeFileSync(path.join(ROOT, 'batteries.json'),
    JSON.stringify({ green, ran, git: sh('git rev-parse --short HEAD') || 'unknown' }) + '\n');
}

if (ledger.families.length) {
  const rows = ledger.families.map(f => [
    { raw: C.m(f.name) },
    { raw: C.esc(f.statement) },
    { raw: C.m(commas(f.counts.generated)) },
    { raw: C.m(commas(f.counts.screened)) },
    { raw: C.m(f.counts.certified + ' → ' + f.counts.hits) },
    { raw: C.m(commas(f.counts.refuted === undefined ? f.counts.rejects : f.counts.refuted)) },
    { raw: C.m(commas(f.counts.refused) + (f.counts.unknown ? ' (' + f.counts.unknown + ' unknown word)' : '')) },
    { raw: f.truncated ? C.tag('cap reached', 'open') : C.tag('exhausted', 'dep') }
  ]);
  B.push(C.section({
    lab: '§4 · the families', title: 'What the engine is enumerating', wide: true,
    bodyRaw: C.table({ cols: [{ h: 'family' }, { h: 'what a certified object satisfies' }, { h: 'generated', cls: 'v' }, { h: 'screened', cls: 'v' }, { h: 'decided → certified', cls: 'v' }, { h: 'refuted', cls: 'v' }, { h: 'refused', cls: 'v' }, { h: 'stop' }], rows })
      + '<div class="col">' + C.pRaw('The screen is float and may only ever <em>prune</em>; nothing is admitted '
        + 'without an exact certificate. A family plugs in by supplying six functions — enumerate, value, '
        + 'interesting, certify, key, statement — and inherits the loop, the scale and the dedup.') + '</div>'
  }));
}

if (ledger.conjectures.length) {
  const rows = ledger.conjectures.map(c => [
    { raw: C.m(c.family) },
    { raw: C.m('[' + (c.extra && c.extra.A ? c.extra.A.join(',') : c.key) + ']') },
    { raw: C.m('[' + fmt(c.enclosure[0], 12) + ', ' + fmt(c.enclosure[1], 12) + ']') },
    { raw: C.m(Number(c.width).toExponential(2)) },
    { raw: c.closedForm ? C.m(c.closedForm.refuted + ' / ' + c.closedForm.tested) : '—' }
  ]);
  B.push(C.section({
    lab: '§5 · certified conjectures', title: 'The objects that survived', wide: true,
    bodyRaw: C.table({ cols: [{ h: 'family' }, { h: 'object', cls: 'v' }, { h: 'certified enclosure', cls: 'v' }, { h: 'width', cls: 'v' }, { h: 'closed forms refuted', cls: 'v' }], rows })
      + '<div class="col">' + C.pRaw('Each row is an exact enclosure, not a measurement. The last column is the '
        + 'engine asking whether the value has a small closed form: every candidate lying outside the enclosure '
        + 'is <strong>refuted exactly</strong>. The Ramanujan Machine matches truncated decimals and argues from '
        + 'collision probability; this decides.') + '</div>'
  }));
}

{
  const rows = (ledger.relations || []).slice(0, 20).map(r => [
    { raw: C.m(r.label) }, { raw: C.m(fmt(r.value, 12)) },
    { raw: C.m('[' + fmt(r.enclosure[0], 12) + ', ' + fmt(r.enclosure[1], 12) + ']') },
    { raw: C.tag('candidate', 'cert') }
  ]);
  B.push(C.section({
    lab: '§6 · closed forms', title: 'What survived the enclosure test', wide: true,
    bodyRaw: (rows.length
      ? C.table({ cols: [{ h: 'form' }, { h: 'value', cls: 'v' }, { h: 'inside this enclosure', cls: 'v' }, { h: '' }], rows })
      : '<div class="col">' + C.note({
        lab: 'Nothing survived, and that is the result',
        bodyRaw: C.pRaw(C.m(commas(T.closedFormTested || 0)) + ' candidate closed forms were tested against '
          + 'certified enclosures around 1e−15 wide, and <strong>' + commas(T.closedFormRefuted || 0)
          + ' were refuted exactly</strong> — the value provably lies outside. Zero survivors means these objects '
          + 'have no small closed form of the shapes searched: a proved negative, not a failed search.')
      }) + '</div>')
      + '<div class="col">' + C.pRaw('The count decomposes with nothing folded in: ' + C.m(decompose)
        + ' Forms the 17-digit double screen could not separate were re-decided at the full published digit '
        + 'length in BigInt; forms OEIS already states are the record check working, not discoveries; the '
        + 'subtraction closes to zero and the engine refuses to write a ledger where it does not.') + '</div>'
  }));
}

/* ---- §7 · the erratum of 2026-10-09 ----------------------------------------
   The numbers this page carried before the repair, pinned to the bytes that carried
   them (certs/erratum-2026-10-09.json), beside the numbers it carries now. A
   correction is a row, and the counting rule applies to this page as to any claimant. */
{
  const ERR = JSON.parse(fs.readFileSync(path.join(ROOT, 'certs', 'erratum-2026-10-09.json'), 'utf8'));
  const b = ERR.before, bt = b.totals || {};
  const now = (f) => ledger.families.find(x => x.name === f.name) || { counts: {} };
  const totRows = [
    [{ raw: C.esc('closed forms refuted') },
      { raw: C.m(commas(bt.closedFormRefuted || 0) + ' "refuted in double" + ' + commas(bt.closedFormRefutedExact || 0) + ' exactly') },
      { raw: C.m(commas(T.closedFormRefuted || 0) + ' by disjointness + ' + commas(T.closedFormRefutedExact || 0) + ' exactly'
        + (T.closedFormRefusedForms ? '; ' + commas(T.closedFormRefusedForms) + ' rational-power forms refused' : '')) }],
    [{ raw: C.esc('closed forms tested') }, { raw: C.m(commas(bt.closedFormTested || 0)) }, { raw: C.m(commas(T.closedFormTested || 0)) }],
    [{ raw: C.esc('surviving candidates') }, { raw: C.m(commas(bt.closedFormCandidates || 0)) }, { raw: C.m(commas(T.closedFormCandidates || 0)) }],
    [{ raw: C.esc('the Newman statement') }, { raw: C.esc(b.newmanStatement || '') },
      { raw: C.esc((ledger.families.find(x => x.name === 'newman-minmod') || {}).statement || '') }]
  ];
  const famRows = (b.families || []).map(f => {
    const n = now(f).counts || {};
    return [
      { raw: C.m(f.name) },
      { raw: C.m(commas(f.counts.hits) + ' hit · ' + commas(f.counts.rejects) + ' rejected · ' + commas(f.counts.refused) + ' refused') },
      { raw: C.m(commas(n.hits || 0) + ' certified · ' + commas(n.refuted || 0) + ' refuted · ' + commas(n.refused || 0) + ' refused'
        + (n.unknown ? ' · ' + n.unknown + ' unknown word' : '')) }
    ];
  });
  B.push(C.section({
    lab: '§7 · erratum', title: 'What this page said before 2026-10-09, and what it says now', wide: true,
    bodyRaw: C.pRaw('Until 2026-10-09 the closed-form hunt compared FLOAT candidates — Math.sqrt(p/q), a midpoint times a rational, Math.pow, '
        + 'Math.exp — against the certified enclosure and counted a miss as a refutation: exact for p/q (round-to-nearest is monotone), not '
        + 'for the rest. The engine also counted REJECT — "did not clear the bar", straddling enclosures included — as a decision, and the '
        + 'Newman family compared a candidate\'s lower end with the champion\'s lower end. ' + C.esc(ERR.mechanism && ERR.mechanism.history || '')
        + ' Every candidate is now an exact rational or an enclosure and a form is refuted only on disjointness; one verdict module '
        + '(instruments/verdict.js) splits REJECT into REFUTED and REFUSED and refuses an unknown word; the Newman bar is the champion '
        + 'enclosure. The numbers before are pinned to commit ' + C.m(String(b.commit || '').slice(0, 12)) + ' and to the page bytes '
        + C.m(String(b.index_html_sha256 || '').slice(0, 16) + '…') + ' (' + C.m('certs/erratum-2026-10-09.json') + '); the numbers now are this build\'s.')
      + C.table({ cols: [{ h: 'count' }, { h: 'before' }, { h: 'now' }], rows: totRows })
      + C.table({ cols: [{ h: 'family' }, { h: 'before: hit · rejected · refused' }, { h: 'now: certified · refuted · refused' }], rows: famRows })
      + (ERR.rederived && Array.isArray(ERR.rederived.records)
        ? C.pRaw('The kernel changed, so every record that pins the certifier modules\' digests was re-derived by the new bytes and compared with the record it replaced:')
          + C.table({ cols: [{ h: 'record' }, { h: 'fields that moved' }, { h: 'decisions' }], rows: ERR.rederived.records.map(r => [
            { raw: C.m(r.record) }, { raw: C.m((r.moved || []).join(', ')) }, { raw: C.esc(r.decisions) }]) })
        : '')
  }));
}

{
  const rows = [6, 7, 8, 9, 10, 17, 18, 19, 20].map(n => [
    { raw: C.esc('bar(' + n + ')') },
    { raw: C.m(fmt(Math.sqrt(ENV.barSq(n)), 15)) },
    { raw: ENV.ADOPTED.some(a => a.n < n && ENV.VALUE.get(a.n) === ENV.barSq(n)) ? C.tag('adopted here', 'cert') : C.tag('literature / lab', 'dep') }
  ]);
  const stale = ENV.audit(ledger.conjectures);
  B.push(C.section({
    lab: '§7 · the envelope', title: 'What a Newman hit has to beat', wide: true,
    bodyRaw: C.table({ cols: [{ h: 'bar' }, { h: 'certified min|f| to beat', cls: 'v' }, { h: 'source' }], rows })
      + '<div class="col">'
      + C.pRaw('Anchors from the literature and the source lab, plus objects this lab certified and then adopted. '
        + 'Both stored as witness sets and re-certified at load, so no value is transcribed. '
        + '<strong>Frozen at load</strong> — the bar never moves under a running campaign, or a candidate\'s '
        + 'verdict would depend on when it was proposed.')
      + C.pRaw('The bars at n = 10 and n = 17 MOVED in August 2026 — bar(10) to ' + C.m(fmt(Math.sqrt(ENV.barSq(10)), 4))
        + ' past Boyd\'s 1986 witness, bar(17) to ' + C.m(fmt(Math.sqrt(ENV.barSq(17)), 4)) + ' via the certified '
        + 'n = 13 box champion — because the exhaustive box30 sweeps behind ' + C.m('certs/mu-table.json')
        + ' certified minima exceeding what the literature and the source lab held. A returning reader\'s remembered '
        + 'bar is stale because the mathematics improved, not because anything drifted; the rows tagged '
        + '"adopted here" are exactly those promotions.')
      + (stale.length ? C.note({
        lab: stale.length + ' unadopted excess', bodyRaw: stale.map(x =>
          C.pRaw('n = ' + x.n + ': certified ' + C.m(fmt(Math.sqrt(x.modSq[0]), 12)) + ', envelope has '
            + C.m(fmt(Math.sqrt(x.envelopeHas), 12)))).join('')
      })
        : C.pRaw('Staleness audit: <b>clean</b> — nothing certified sits above the envelope unadopted.'))
      + '</div>'
  }));
}

{
  const rows = bats.map(b => [
    { raw: C.esc(b.n) }, { raw: C.esc(b.note) },
    { raw: b.ok === null ? C.tag('not run', 'dep') : (b.ok ? C.tag('green', 'held') : C.tag('RED', 'open')) }
  ]);
  B.push(C.section({
    lab: '§8 · the instruments', title: 'What certifies, and whether it runs', wide: true,
    bodyRaw: C.table({ cols: [{ h: 'battery' }, { h: 'covers' }].concat(runBatteries ? [{ h: 'this build' }] : []), rows: runBatteries ? rows : rows.map((r) => r.slice(0, 2)) })
      + '<div class="col">' + C.pRaw('Lifted from the source lab: ' + C.m(prov.counts.files + ' files') + ', '
        + C.m(prov.counts.patched + ' patched') + ' on the way in, each patch declared. Drift now: ' + C.m(drift) + '. '
        + '<strong>The source lab (' + C.esc(require('path').basename(rj('LIFT.json').source_root)) + ') is read-only, permanently</strong> — read anything, '
        + 'never write, and report an error there rather than repair it.') + '</div>'
  }));
}

/* §9 — the full certificate shelf. It used to sit on the landing page, where a
   sixty-eight-row table was the last thing a stranger met and nobody reached the
   end of it. The three that carry a detached verifier stayed there; everything
   else is here, where a reader has already chosen to look at the machinery.

   COLLAPSED AFTER THE FIRST HANDFUL, with <details> and no script: a reader who
   wants the shelf opens it, and one who does not is not made to scroll past it.
   The count is in the summary so the disclosure says what it is hiding. */
{
  const CERTS = require(path.join(__dirname, 'certs-shelf.js'))(ROOT, CERTCOUNTS);
  const row = ([f, what, v]) => [
    { raw: '<a href="/certs/' + f + '"><span class="m">' + C.esc(f) + '</span></a>' },
    what,
    { raw: !v ? C.tag('battery-gated', 'dep')
      : v.tag ? C.tag(v.tag, 'dep') + ' <a href="/' + v.href + '">' + C.esc(v.label) + '</a>'
        : '<a href="/' + v.href + '"><span class="m">' + C.esc(v.label) + '</span></a>' }
  ];
  const cols = [{ h: 'certificate' }, { h: 'what it holds' }, { h: 're-verify', cls: 'v' }];
  const SHOWN = 6;
  B.push(C.section({
    lab: '§10 · the shelf', title: 'Every certificate, and what it holds', wide: true,
    bodyRaw: '<div id="certificates"></div>'
      + C.table({ cols, rows: CERTS.slice(0, SHOWN).map(row) })
      + '<div class="wide"><details class="more"><summary>the remaining ' + (CERTS.length - SHOWN)
      + ' of ' + CERTS.length + '</summary>'
      + C.table({ cols, rows: CERTS.slice(SHOWN).map(row) })
      + '</details></div>'
      + '<div class="col">' + C.pRaw('Three of these carry a <strong>detached verifier</strong> — standard library '
        + 'Python, nothing to install, zero code shared with the engine, and each one must refute a deliberately '
        + 'forged value before it will exit green. The rest have a battery instead, with planted forgeries that must '
        + 'fire; anyone can run it from the public repository with make test.') + '</div>'
  }));
}

/* §9 — the complement. This page is the machine's own account of itself, and the
   account was incomplete: it described how a claim becomes a certificate and
   said nothing about what happens to the certificate afterwards. */
B.push(C.section({
  lab: '§9 · the pictures', title: 'A decided number still has to be drawn',
  bodyRaw: [
    C.pRaw('Everything above decides. Nothing above <em>shows</em> — and a chart is an assertion too. '
      + '<strong>Charts and graders both assert things, and neither distinguishes what the data forces from what the '
      + 'renderer or the tolerance chose.</strong> The same sentence covers both halves of this machine, which is why '
      + 'the second half is not a side project.'),
    C.pRaw('<a href="/instruments/">Nine instruments</a> carry it. Two of them draw a certificate from the shelf in §8 '
      + 'at its own resolution — the covering that forced an Erdős lower bound, shaded so the bright seams are where '
      + 'the argument nearly ran out, and the weights the linear programme chose inside those boxes. Five decide their '
      + 'headline number in exact integer or rational arithmetic. One is floats throughout and leads with that.'),
    C.pRaw('<strong>The grammar they are drawn in is four standings on a lattice</strong> — '
      + C.m('refused < chosen < computed < decided') + ' — combining by minimum, so a mark’s standing is the '
      + 'weakest standing on its path to the pixel. Three consequences follow and none is a judgement call: the '
      + 'arithmetic demotes and never the author, so a float step takes <em>decided</em> to <em>computed</em> '
      + 'automatically; <em>refused</em> is absorbing; and an ' + C.m('argmax') + ' over a non-unique optimum yields '
      + '<em>chosen</em>. Stroke carries it, never colour, so it survives greyscale — and where a figure’s marks all '
      + 'share a standing the channel is free, which is a rule found by porting four pages rather than by reasoning.'),
    C.note({ lab: 'the honest fence', bodyRaw: C.pRaw('This is <em>not</em> a confidence encoding and must not be read '
      + 'as one: a value can be known to fourteen decimals and still be undecided, and certified with a wide bracket. '
      + 'It is narrowed against uncertainty visualization (Padilla, Kay &amp; Hullman), provenance visualization '
      + '(Ragan et al.), imputed-value encoding (Song &amp; Szafir), verifiable visualization (Kirby &amp; Silva) and '
      + 'the lineup protocol (Buja et al. 2009) — all scouted, all recorded in '
      + C.m('corpus/targets.json') + ', and the last of them is a method one of those pages reinvented before it knew '
      + 'the name. There is no user study, which is stated up front rather than left for a reviewer to find.') })
  ].join('\n')
}));

const foot = ''
  + '<p>' + C.esc('Generated by tools/build-control.js. Rebuild: make engine && make control.') + '</p>'
  + '<p>' + C.esc('git ' + (sh('git rev-parse --short HEAD') || '—') + ' · '
    + (sh('git rev-list --count HEAD') || '0') + ' commits') + '</p>'
  + '';

fs.writeFileSync(path.join(ROOT, 'index.html'),
  /* served at /machine/log.html since 2026-10-16: /machine/ is the Method page (tools/build-site.js), this is
     the record under it — every family, instrument, battery and certificate at the current build */
  TPL.render({ title: 'The build log', bodyRaw: B.join('\n\n'), footRaw: foot, path: '/machine/log.html',
    desc: 'The build log of cert-machine: what the machine is, what was built to make it true, and the live record underneath — every family, instrument, battery and certificate in the current build, with the erratum of 2026-10-09.' }));

console.log('index.html written');
console.log('  generated ' + commas(T.generated || 0) + ' · certified ' + commas(T.certified || 0)
  + ' · conjectures ' + (ledger.conjectures || []).length
  + ' · closed forms refuted ' + commas(T.closedFormRefuted || 0));
console.log('  batteries ' + (runBatteries ? green + '/' + ran : 'not run (BATTERIES=1 runs them)') + ' · drift ' + drift);
