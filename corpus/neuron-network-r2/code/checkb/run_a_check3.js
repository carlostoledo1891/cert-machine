#!/usr/bin/env node
'use strict';
// Checker B on side A's own outputs, through the adapter (orchestration and report only; the
// decisions are made by circuit_b.js, match_b.js, count_b.js and the frozen checker, unchanged).
//   node run_a_check3.js [CONTROLS_A_DIR] [OUTDIR]     defaults ../circ/controls-a, out-a
// For every check-3 item of every attempt in CONTROLS_A_DIR/attempt-*/check3/:
//   - B's standing per radius (circuit_b on the adapted robustness bundle) beside A's standing.json;
//   - B's class per match radius (match_b on the adapted match bundle) beside A's class;
//   - A's match items the adapter leaves unmapped (A's one-gate sections): each certificate checked
//     by the frozen checkCase, for information (B's class does not read them).
// Also: the frozen checker on A's other bundles (red-tampered-match, check4-dev-1), and the pseudo
// cells pipeline-dev-*/cell (the trained-run layout) through adapter, circuit_b, match_b and count_b.
// Classes are compared by this correspondence (A's word -> B's words): MATCH -> MATCH E1 | MATCH chain;
// ONE-GATE -> one-gate; OTHER -> robust, other structure; UNDECIDED or "not decided ..." -> NOT DECIDED.
// Exit 0 when every item was processed (disagreements are reported, not an exit status); 1 on an error.
const fs = require('fs');
const path = require('path');
const { adapt } = require('./adapt_a');
const circuitB = require('./circuit_b');
const matchB = require('./match_b');
const { decide } = require('./count_b');
const { checkCase } = require('./check');

const CA = path.resolve(__dirname, process.argv[2] || '../circ/controls-a');
const OUT = path.resolve(__dirname, process.argv[3] || 'out-a');
const INP = path.join(OUT, 'inputs');
fs.mkdirSync(INP, { recursive: true });
const HOME = process.env.HOME || '\u0000';
const rel = (p) => path.relative(__dirname, p);
const tilde = (s) => String(s).split(HOME).join('~');

function aWordToB(a) {
  if (a === 'MATCH') return ['MATCH E1', 'MATCH chain'];
  if (a === 'ONE-GATE') return ['one-gate'];
  if (a === 'OTHER') return ['robust, other structure'];
  if (a === 'UNDECIDED' || /^not decided/i.test(String(a))) return ['NOT DECIDED'];
  return [];
}
function bStanding(s) { return s ? s.standing + (s.kind ? ` (${s.kind})` : '') : null; }
function writeInput(obj, name) { const p = path.join(INP, name + '.json'); fs.writeFileSync(p, JSON.stringify(obj) + '\n'); return p; }

const rows = [], bundles = [], cells = [];
let errors = 0;

function doItem(att, item, idir) {
  const vdir = path.join(idir, 'verify'), exp = path.join(idir, 'run', 'export.json'), fitp = path.join(idir, 'run', 'fit.json');
  const tag = `${att}--${item}`;
  const aStand = fs.existsSync(path.join(vdir, 'standing.json')) ? JSON.parse(fs.readFileSync(path.join(vdir, 'standing.json'), 'utf8')) : null;
  const sIn = adapt({ verify: vdir, export: exp, fit: fitp });
  const sRec = circuitB.runFile(writeInput(sIn, tag + '--standing'));
  const radii = sRec.standings.map((s) => s.r);
  const standCmp = radii.map((r) => {
    const b = bStanding(sRec.standings.find((s) => s.r === r));
    const a = aStand && aStand.standings[r] ? aStand.standings[r].standing : null;
    return { r, b, a, agree: a === null ? null : a === b };
  });
  const base = { attempt: att, item, arm: sIn.arm, cell_r: sIn.r, export_file_bytes_identical: sIn.meta.export_file_bytes_identical, input_error: sRec.input_error || null, standings: standCmp, check2_b: sRec.check2, check2_a: aStand && aStand.check2 };
  const mdirs = fs.readdirSync(idir).filter((d) => d.startsWith('match-')).sort();
  const runs = mdirs.length ? mdirs.map((d) => ({ d, mdir: path.join(idir, d) })) : [{ d: null, mdir: null }];
  for (const { d, mdir } of runs) {
    const mIn = adapt({ verify: vdir, export: exp, fit: fitp, match: mdir || undefined });
    const m = matchB.runFile(writeInput(mIn, `${tag}--${d || 'nomatch'}`));
    const unm = (mIn.meta.a_unmapped || []).map((x) => {
      const r = checkCase(x.export_text, x.query, x.cert);
      return { id: x.id, kind: x.kind, a_verdict: x.cert && x.cert.verdict, b: r.result, reason: r.result === 'ACCEPT' ? undefined : r.reason };
    });
    const aCls = mIn.claimed ? mIn.claimed.class : null;
    const clsAgree = aCls === null ? null : aWordToB(aCls).includes(m.class);
    rows.push(Object.assign({}, base, {
      match_dir: d, r: m.r || mIn.r, b_class: m.class, b_result: m.result, b_detail: m.detail || null, b_gate_status: m.gate_status || null,
      b_reasons: m.reasons, vertex_functions: m.vertex_functions || null, a_class: aCls, class_agree: clsAgree,
      a_unmapped_checked: unm, mapped_gates: mIn.gates ? mIn.gates.map((g) => `${g.gate}:${g.balls.length}`) : [],
    }));
  }
  // Supplementary: an item A labels CHAIN-L whose wiring is outside the CHAIN mask, read as PAR-L.
  if (sRec.input_error && /CHAIN mask/.test(sRec.input_error)) {
    const armPar = sIn.arm.replace('CHAIN', 'PAR');
    for (const { d, mdir } of runs) {
      const mIn = adapt({ verify: vdir, export: exp, fit: fitp, match: mdir || undefined, arm: armPar });
      const m = matchB.runFile(writeInput(mIn, `${tag}--${d || 'nomatch'}--as-${armPar}`));
      const s = circuitB.runFile(writeInput(adapt({ verify: vdir, export: exp, fit: fitp, arm: armPar, r: sIn.r }), `${tag}--standing--as-${armPar}`));
      rows.push(Object.assign({}, base, {
        supplementary: `arm read as ${armPar} (A labels it ${sIn.arm}; its wiring is outside the CHAIN mask)`, arm: armPar, input_error: s.input_error || null,
        standings: s.standings.map((x) => ({ r: x.r, b: bStanding(x), a: aStand && aStand.standings[x.r] ? aStand.standings[x.r].standing : null })),
        check2_b: s.check2, match_dir: d, r: m.r, b_class: m.class, b_result: m.result, b_detail: m.detail || null, b_gate_status: m.gate_status || null,
        b_reasons: m.reasons, a_class: mIn.claimed ? mIn.claimed.class : null, class_agree: mIn.claimed ? aWordToB(mIn.claimed.class).includes(m.class) : null,
      }));
    }
  }
}

function doBundle(name, dir, stem) {
  const cs = fs.readFileSync(path.join(dir, `${stem}.cases.jsonl`), 'utf8').trim().split('\n').map(JSON.parse);
  const ks = fs.readFileSync(path.join(dir, `${stem}.certs.jsonl`), 'utf8').trim().split('\n').map(JSON.parse);
  const res = cs.map((c, i) => Object.assign({ id: c.id, a_verdict: ks[i].cert && ks[i].cert.verdict }, checkCase(c.export_text, c.query, ks[i].cert)));
  const count = {}; for (const r of res) count[r.result] = (count[r.result] || 0) + 1;
  bundles.push({ name, count, results: res });
}

function doCell(name, cdir) {
  const attDirs = fs.readdirSync(path.join(cdir, 'side-a')).filter((d) => d.startsWith('attempt-')).sort();
  for (const att of attDirs) {
    const fdir = path.join(cdir, 'side-a', att, 'fits');
    const recs = [], per = [];
    for (const f of fs.readdirSync(fdir).sort()) {
      const o = { verify: path.join(fdir, f, 'verify'), match: path.join(fdir, f, 'match'), export: path.join(cdir, 'runs', f, 'export.json'), fit: path.join(cdir, 'runs', f, 'fit.json') };
      const inp = adapt(o);
      inp.id = `${f}`; // the pseudo cell reuses fit_ids of hand items; the folder name is the seed's id here
      const p = writeInput(inp, `${name}--${att}--${f}`);
      const s = circuitB.runFile(p), m = matchB.runFile(p);
      recs.push(s);
      const aS = JSON.parse(fs.readFileSync(path.join(o.verify, 'standing.json'), 'utf8'));
      const at = s.standings.find((x) => x.r === inp.r);
      per.push({ fit: f, b_standing_at_r: bStanding(at), a_standing_at_r: aS.standings[inp.r] && aS.standings[inp.r].standing, b_class: m.class, b_result: m.result, a_class: inp.claimed && inp.claimed.class, b_reasons: m.reasons });
    }
    const ca = JSON.parse(fs.readFileSync(path.join(cdir, 'side-a', att, 'count-a.json'), 'utf8'));
    const d = decide(recs, { r: recs.length ? recs[0].r : '3/8', n: recs.length });
    const M = per.filter((x) => x.b_class === 'MATCH E1' || x.b_class === 'MATCH chain').length;
    cells.push({ name: `${name}/${att}`, fits: per, b_R: d.R, a_R: ca.R, b_M: M, a_M: ca.M, b_reading: d.reading, b_ci: d.ci && d.ci.interval_outward, a_ci: ca.R_interval && ca.R_interval.interval, b_problems: d.problems });
  }
}

for (const att of fs.readdirSync(CA).filter((d) => /^attempt-[0-9]+$/.test(d)).sort()) {
  const c3 = path.join(CA, att, 'check3');
  if (!fs.existsSync(c3)) continue;
  for (const item of fs.readdirSync(c3).sort()) {
    try { doItem(att, item, path.join(c3, item)); } catch (e) { errors++; rows.push({ attempt: att, item, error: e.message }); }
  }
  const rt = path.join(CA, att, 'red-tampered-match');
  if (fs.existsSync(rt)) { try { doBundle(`${att}/red-tampered-match`, rt, 'match'); } catch (e) { errors++; bundles.push({ name: `${att}/red-tampered-match`, error: e.message }); } }
}
for (const d of fs.readdirSync(CA).sort()) {
  const full = path.join(CA, d);
  if (/^check4-/.test(d)) { try { doBundle(d, full, 'check4'); } catch (e) { errors++; bundles.push({ name: d, error: e.message }); } }
  if (/^pipeline-dev-/.test(d) && fs.existsSync(path.join(full, 'cell', 'side-a'))) { try { doCell(d, path.join(full, 'cell')); } catch (e) { errors++; cells.push({ name: d, error: e.message }); } }
}

// Adapter checks. (1) Every adapted export text equals A's run/export.json bytes. (2) Red control: one
// byte changed in an adapted export text must make B refuse (the hashes no longer match).
const ident = rows.filter((r) => !r.error && !r.supplementary).map((r) => r.export_file_bytes_identical);
const adapterChecks = { export_bytes_identical: `${ident.filter((x) => x === true).length} of ${ident.length}` };
{
  const idir = path.join(CA, 'attempt-2', 'check3', 'item1-E1');
  if (fs.existsSync(idir)) {
    const inp = adapt({ verify: path.join(idir, 'verify'), export: path.join(idir, 'run', 'export.json'), fit: path.join(idir, 'run', 'fit.json') });
    inp.export_text = inp.export_text.replace('"c":"-1/2"', '"c":"-1/3"');
    inp.id = 'ADAPTER-RED-changed-byte';
    const s = circuitB.runFile(writeInput(inp, 'adapter-red-changed-byte'));
    adapterChecks.red_changed_byte = { standings: s.standings.map(bStanding), fired: s.standings.every((x) => x.standing === 'REFUSED' && x.kind === 'control') };
    if (!adapterChecks.red_changed_byte.fired) errors++;
  }
}
fs.writeFileSync(path.join(OUT, 'adapter-checks.json'), JSON.stringify(adapterChecks, null, 1) + '\n');
fs.writeFileSync(path.join(OUT, 'items.jsonl'), rows.map((r) => tilde(JSON.stringify(r))).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'bundles.jsonl'), bundles.map((r) => tilde(JSON.stringify(r))).join('\n') + '\n');
fs.writeFileSync(path.join(OUT, 'cells.jsonl'), cells.map((r) => tilde(JSON.stringify(r))).join('\n') + '\n');

const p = (s) => process.stdout.write(tilde(s) + '\n');
p(`B on side A's outputs (${rel(CA)}):`);
for (const r of rows) {
  if (r.error) { p(`ERROR ${r.attempt}/${r.item}: ${r.error}`); continue; }
  const sd = r.standings.filter((s) => s.agree === false).map((s) => `${s.r} B ${s.b} / A ${s.a}`);
  const st = r.standings.map((s) => `${s.r} ${s.b}`).join('; ');
  const un = (r.a_unmapped_checked || []).map((x) => `${x.kind} ${x.a_verdict} ${x.b}`).join(', ');
  p(`${r.attempt}/${r.item}${r.supplementary ? ' [' + r.supplementary + ']' : ''} (${r.arm}, match ${r.match_dir || '-'} r = ${r.r}):`);
  p(`    B standings: ${r.input_error ? 'input REJECTED: ' + r.input_error : st}; check 2 B ${r.check2_b} / A ${r.check2_a}`);
  if (sd.length) p(`    STANDING DISAGREEMENT: ${sd.join(' | ')}`);
  p(`    B class: ${r.b_class} [${r.b_result}] ${r.b_detail ? JSON.stringify(r.b_detail) : ''}; A class: ${r.a_class}; ${r.class_agree === false ? 'CLASS DISAGREEMENT' : (r.class_agree ? 'agree' : 'no A class')}`);
  p(`    B reasons: ${(r.b_reasons || []).join(' // ')}`);
  if (un) p(`    A's unmapped items, frozen checkCase: ${un}`);
}
for (const b of bundles) p(`bundle ${b.name}: ${b.error ? 'ERROR ' + b.error : JSON.stringify(b.count)} ${b.results ? b.results.filter((x) => x.result !== 'ACCEPT').map((x) => x.id + ': ' + x.reason).join(' | ') : ''}`);
for (const c of cells) {
  if (c.error) { p(`cell ${c.name}: ERROR ${c.error}`); continue; }
  p(`cell ${c.name}: B R = ${c.b_R}, A R = ${c.a_R}; B M = ${c.b_M}, A M = ${c.a_M}; B reading ${c.b_reading}; B CI ${c.b_ci && c.b_ci.join(' to ')}, A CI ${c.a_ci && c.a_ci.join(' to ')}`);
  for (const f of c.fits) p(`    ${f.fit}: B ${f.b_standing_at_r} / A ${f.a_standing_at_r}; B class ${f.b_class} [${f.b_result}] / A ${f.a_class}${f.b_result !== 'OK' ? ' :: ' + f.b_reasons.join(' // ') : ''}`);
}
p(`adapter: export bytes identical ${adapterChecks.export_bytes_identical}; red control (one byte changed): ${adapterChecks.red_changed_byte ? (adapterChecks.red_changed_byte.fired ? 'fired, every radius REFUSED (control)' : 'DID NOT FIRE') : 'not run'}`);
const nDis = rows.filter((r) => r.class_agree === false || (r.standings || []).some((s) => s.agree === false)).length;
p(`run_a_check3: ${rows.length} rows, ${nDis} with a disagreement, ${bundles.length} bundles, ${cells.length} cells, ${errors} error(s); exit ${errors ? 1 : 0}`);
process.exitCode = errors ? 1 : 0;
