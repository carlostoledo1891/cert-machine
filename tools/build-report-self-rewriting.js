#!/usr/bin/env node
/* build-report-self-rewriting.js — reports/self-rewriting.html: the audit of "Language Models Can Rewrite Their Own
   Weights" (Fan et al., arXiv 2611.21885 v2, November 2026), Stages 1 and 3, written up on the operator's word of
   10 December 2026 ("Prepare the qwen page … choose the best angle").

   THE ANGLE. The paper says the 27B model's edit (session 8: time-step bias +0.5 in all 48 linear-attention layers)
   "aim[s] at what the model diagnosed in itself, answers that run out of tokens before they end". Stage 3 re-ran the
   rebuilt edit on 490 problems of our own draw. The page shows, problem by problem, where the certified gain comes
   from: split by whether each answer finished before and after the edit. On the strict count every net point is an
   answer that used to run out of tokens and now finishes; among problems both versions finish, the edit gains 3 and
   loses 3. The same split for the model card's settings (no edit) shows four to five times the net gain.

   Every number is read from certs/qwen-self-rewriting-stage3.json (re-derived first by tools/qwen-stage3-check.py) and
   certs/qwen-self-rewriting-stage1.json (the edit's bytes; the paper's printed numbers, as computed rows). The split is
   computed here from the record's per-problem verdicts and gated against the record's own up/down counts, under both
   graders, with a red control. Nothing of the authors' was run; they released no file.

   usage: node tools/build-report-self-rewriting.js                                                                MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const CH = require(path.join(ROOT, 'design', 'charts.js'));
const OG = require(path.join(ROOT, 'tools', 'build-og-report.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const die = (m) => { console.error('SELF-REWRITING REPORT REFUSED: ' + m); process.exit(1); };

/* ---- the record re-derives before a word is written ---- */
{
  const r = cp.spawnSync('python3', ['-I', 'tools/qwen-stage3-check.py', '--check'], { cwd: ROOT, encoding: 'utf8' });
  if (r.status !== 0) die('the Stage 3 record does not re-derive: ' + String(r.stdout || r.stderr).trim());
}
const REC3 = 'certs/qwen-self-rewriting-stage3.json', REC1 = 'certs/qwen-self-rewriting-stage1.json';
const J = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
const S3 = J(REC3), S1 = J(REC1);
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const PAPER = 'https://arxiv.org/abs/2611.21885v2';
const e = C.esc;
const m = (s) => '<span class="m">' + C.esc(s) + '</span>';
const a = (href, text) => '<a href="' + C.escAttr(href) + '">' + C.esc(text) + '</a>';
const rec = (rel, label) => a(GH + rel, label || rel);
const num = (n) => Number(n).toLocaleString('en-US');
const pct = (k, n, d = 1) => (100 * k / n).toFixed(d);

/* ---- what the prose says, checked against the records ---- */
const R = S3.rows, V = Object.fromEntries(Object.entries(R).map(([k, r]) => [k, r.verdict]));
const WANT = { A1: 'COMPUTED', B1: 'CERTIFIED', B2: 'COMPUTED', B3: 'COMPUTED', C1: 'CERTIFIED', C2: 'REFUTED', C3: 'COMPUTED', M1: 'COMPUTED', L1: 'COMPUTED' };
for (const [k, v] of Object.entries(WANT)) if (V[k] !== v) die(k + ' is ' + V[k] + ', the page says ' + v);
if (!/^mostly a settings effect$/.test(R.C3.band)) die('C3 is not read "mostly a settings effect"');
if (!/^lands on the paper/.test(R.A1.reading_accuracy) || !/^lands on the paper/.test(R.A1.reading_cut)) die('A1 no longer lands on the paper');
if (!/^consistent with the paper/.test(R.B2.reading)) die('B2 is no longer read consistent with +6.6');
for (const s of ['P1', 'P2']) if (!S3.integrity[s] || S3.integrity[s].passed !== true) die('integrity ' + s + ' did not pass');
const P2 = S3.integrity.P2.values;
if (!(P2.edit.tensors === 48 && P2.edit.entries === 2304 && P2.edit.equals_stage1_spec && P2.second_reader.differ_exactly_the_48)) die('the edit on the pod is not the 48 tensors of Stage 1');
const row1 = (id) => S1.rows.find((r) => r.id === id) || die('Stage 1 has no row ' + id);
const E4 = row1('E4'), A4 = row1('A4');
if (E4.verdict !== 'CERTIFIED' || E4.values.entries !== 2304 || E4.values.constant !== '1/2' || E4.values.entries_where_readings_differ !== 0) die('Stage 1 E4 is not the edit the page describes');
const A4P = (lab) => A4.values.pairs.find((p) => p.label.startsWith(lab)) || die('A4 has no pair ' + lab);
const PB = A4P('base model'), P8 = A4P('session 8');
if (!(PB.correct === '57.2' && PB.out_of_tokens === '33.6' && P8.correct === '63.8' && P8.out_of_tokens === '26.1')) die('the paper’s printed numbers in A4 are not the ones quoted');
const fin = (p) => (100 * Number(p.from_printed_values_dec[0])).toFixed(1);

/* ---- the split: per problem, where each newly right or newly wrong answer lies ----
   floor reading (a REFUSED answer counts wrong); 'stop' = the answer finished, 'length' = it ran out of tokens */
const P = S3.per_problem;
const ids = Object.keys(P.A).sort();
for (const arm of ['B', 'C']) if (Object.keys(P[arm]).sort().join() !== ids.join()) die('arm ' + arm + ' does not hold the same 490 problems');
if (ids.length !== 490) die('the draw is not 490 problems');
const CLS = ['cut, now finishes', 'finished, now cut', 'finished both times', 'cut both times'];
function split(PP, X, Y, g, ceiling) {
  const ok = (v) => v[g] === 'CORRECT' || (ceiling && v[g] === 'REFUSED');
  const t = Object.fromEntries(CLS.map((c) => [c, { up: 0, down: 0 }]));
  for (const k of Object.keys(PP[X])) {
    const x = PP[X][k], y = PP[Y][k];
    if (!['stop', 'length'].includes(x.finish) || !['stop', 'length'].includes(y.finish)) throw new Error(k + ': a finish reason the page does not know');
    const fx = x.finish === 'stop', fy = y.finish === 'stop';
    const c = fx && fy ? CLS[2] : fy ? CLS[0] : fx ? CLS[1] : CLS[3];
    if (!ok(x) && ok(y)) t[c].up++;
    if (ok(x) && !ok(y)) t[c].down++;
  }
  return t;
}
const tot = (t) => CLS.reduce((s, c) => ({ up: s.up + t[c].up, down: s.down + t[c].down }), { up: 0, down: 0 });
function gateSplit(PP) {
  const out = {};
  for (const [Y, row] of [['B', 'B1'], ['C', 'C1']]) {
    for (const g of ['py', 'js']) for (const ce of [false, true]) {
      const t = split(PP, 'A', Y, g, ce), s = tot(t), w = R[row].ways[g + (ce ? '_ceiling' : '_floor')];
      if (s.up !== w.up || s.down !== w.down) throw new Error(row + ' ' + g + (ce ? ' ceiling' : ' floor') + ': the split sums to +' + s.up + ' −' + s.down + ', the record says +' + w.up + ' −' + w.down);
      if (t[CLS[3]].up || t[CLS[3]].down) throw new Error(row + ': an answer cut off both times changed its verdict');
    }
    const f = split(PP, 'A', Y, 'py', false);
    if (JSON.stringify(f) !== JSON.stringify(split(PP, 'A', Y, 'js', false))) throw new Error(row + ': the two graders split differently');
    out[Y] = { floor: f, ceiling: split(PP, 'A', Y, 'py', true) };
  }
  return out;
}
let SP;
try { SP = gateSplit(P); } catch (err) { die(err.message); }
{ /* red control: one answer of arm B planted as finished-and-right where it ran out of tokens must be caught */
  const PL = JSON.parse(JSON.stringify(P));
  const k = ids.find((i) => PL.B[i].finish === 'length' && PL.A[i].py !== 'CORRECT');
  PL.B[k].finish = 'stop'; PL.B[k].py = 'CORRECT'; PL.B[k].js = 'CORRECT';
  let caught = false; try { gateSplit(PL); } catch (err) { caught = true; }
  if (!caught) die('red control: a planted answer in arm B was not caught by the split’s gate');
}
const FB = SP.B.floor, FC = SP.C.floor, CB = SP.B.ceiling;
const netB = tot(FB).up - tot(FB).down, netC = tot(FC).up - tot(FC).down, netBc = tot(CB).up - tot(CB).down;
const bothB = FB[CLS[2]].up - FB[CLS[2]].down, bothBc = CB[CLS[2]].up - CB[CLS[2]].down;
if (bothB !== 0) die('on the strict count the edit no longer nets zero on answers both versions finish (' + bothB + ')');
if (FC[CLS[1]].down !== 0) die('the card arm now loses an answer to the token limit');

/* ---- per arm: where the 490 answers end ---- */
function ends(arm) {
  const o = { right: 0, wrong: 0, refused: 0, cut: 0 };
  for (const k of ids) { const v = P[arm][k]; if (v.finish === 'length') o.cut++; else if (v.py === 'CORRECT') o.right++; else if (v.py === 'WRONG') o.wrong++; else o.refused++; }
  return o;
}
const EA = ends('A'), EB = ends('B'), EC = ends('C');
const L1 = R.L1.lengths_and_looping;
for (const [arm, E] of [['A', EA], ['B', EB], ['C', EC]]) {
  if (Math.abs(E.cut / 490 - Number(L1[arm].cut_share)) > 5e-5) die(arm + ': the cut count does not give the record’s cut share');
}
if (Math.abs(EA.right / 490 - Number(R.A1.accuracy_floor_py)) > 5e-5) die('A’s right answers do not give A1');
if (EB.right - EA.right !== netB || EC.right - EA.right !== netC) die('the right answers per arm do not give the nets of the split');
const bw = R.B1.ways.py_floor, bc = R.B1.ways.py_ceiling, cw = R.C1.ways.py_floor, c2 = R.C2.ways.py_floor;
/* points from an exact difference over 490 ("17/490"), so a printed tenth never rests on a binary rounding */
const pts = (w) => { const [n, d] = String(w.delta_exact).split('/').map(Number); if (!(d > 0)) die('no exact delta'); return Math.abs(100 * n / d).toFixed(1); };
const ratio = Number(R.C3.recovered_share);
if (!(ratio > 4 && ratio < 5)) die('the card arm’s net is no longer four to five times the edit’s');
const fx = (s) => Number(s).toFixed(1);

/* ---- the hero: where each newly right and newly wrong answer lies, for the edit and for the card's settings ----
   all four counts per row are decided (two graders, exact); newly right to the right of the axis, newly wrong to the
   left, each with its signed count, so neither side rests on its tone. */
const PANELS = [
  { t: 'The model’s own edit, at the paper’s settings', net: netB, s: FB, k: 'edit' },
  { t: 'No edit, Qwen’s recommended settings', net: netC, s: FC, k: 'card' }];
const ROWLAB = { [CLS[0]]: 'ran out of tokens before, finishes now', [CLS[1]]: 'finished before, runs out now', [CLS[2]]: 'finished both times' };
const SHOW = [CLS[0], CLS[1], CLS[2]];
const MAXV = Math.max(...PANELS.flatMap((p) => SHOW.flatMap((c) => [p.s[c].up, p.s[c].down])));
const altHero = 'Two panels of 490 math problems, each answer graded exactly. The model’s own edit: ' + SHOW.map((c) => ROWLAB[c] + ', ' + FB[c].up + ' newly right and ' + FB[c].down + ' newly wrong').join('; ')
  + '; net ' + netB + '. No edit, Qwen’s recommended settings: ' + SHOW.map((c) => ROWLAB[c] + ', ' + FC[c].up + ' newly right and ' + FC[c].down + ' newly wrong').join('; ') + '; net ' + netC + '.';
const bar = (x, y, wpx, h, fill, head, val) => '    <rect ' + CH.hit('x="' + x.toFixed(1) + '" y="' + y + '" width="' + Math.max(0, wpx).toFixed(1) + '" height="' + h + '" rx="3" fill="' + fill + '"', head, val).trim() + '/>';
function hero(w, narrow) {
  const o = [];
  const RIGHT = 'var(--ink)', LEFT = 'var(--ink-3)', bh = narrow ? 14 : 18;
  let y = 18;
  const cx = narrow ? 128 : 470, sc = (narrow ? 196 : 330) / MAXV, labX = narrow ? 8 : 8;
  const body = [];
  for (const p of PANELS) {
    const netT = 'net ' + (p.net >= 0 ? '+' : '−') + Math.abs(p.net) + ' of 490';
    body.push(CH.txt(labX, y, p.t, 't-ax', 'start'));
    if (narrow) { y += 16; body.push(CH.txt(labX, y, netT, 't-lab', 'start')); } else body.push(CH.txt(w - 8, y, netT, 't-ax', 'end'));
    y += narrow ? 6 : 12;
    const top = y;
    for (const c of SHOW) {
      const up = p.s[c].up, dn = p.s[c].down;
      if (narrow) { y += 18; body.push(CH.txt(labX, y, ROWLAB[c], 't-lab', 'start')); y += 6; } else y += 8;
      const yy = y;
      if (!narrow) body.push(CH.txt(labX, yy + bh - 4, ROWLAB[c], 't-lab', 'start'));
      const head = p.t + ' · ' + ROWLAB[c];
      if (up) body.push(bar(cx + 1, yy, up * sc, bh, RIGHT, head, up + ' problems newly right'));
      body.push(CH.txt(cx + 1 + up * sc + 6, yy + bh - 4, up ? '+' + up : '0', 't-ax', 'start'));
      if (dn) body.push(bar(cx - 1 - dn * sc, yy, dn * sc, bh, LEFT, head, dn + ' problems newly wrong'));
      body.push(CH.txt(cx - 1 - dn * sc - 6, yy + bh - 4, dn ? '−' + dn : '0', 't-ax', 'end'));
      y += bh;
    }
    body.push('    <line x1="' + cx + '" y1="' + (top + 2) + '" x2="' + cx + '" y2="' + (y + 4) + '" stroke="' + CH.AXIS + '" stroke-width="1"/>');
    y += 30;
  }
  body.push(CH.txt(cx - 8, y - 8, '← newly wrong', 't-lab', 'end'));
  body.push(CH.txt(cx + 8, y - 8, 'newly right →', 't-lab', 'start'));
  o.push(CH.open({ w, h: y + 2, alt: altHero }), ...body, CH.close);
  return o.join('\n');
}
const HERO = C.figure({ hero: true, svgRaw: hero(900, false), svgNarrowRaw: hero(380, true), record: REC3,
  stop: 'the split, re-counted from the record’s 1,470 graded answers, does not sum to the record’s own counts of newly right and newly wrong answers under both graders and both readings, the two graders split differently, or the edit no longer nets zero on answers both versions finish',
  caption: 'Each bar counts problems, of 490, whose answer changed between the base model at the paper’s settings and the arm named above it: to the right, newly right; to the left, newly wrong; each row by whether the answer ran out of tokens. '
    + 'With its own edit the model gains ' + FB[CLS[0]].up + ' answers that now finish and loses ' + FB[CLS[1]].down + ' that now run out; where both versions finish it gains ' + FB[CLS[2]].up + ' and loses ' + FB[CLS[2]].down + '. Strict count: an answer the graders refuse is counted wrong.' });

/* ---- where the 490 answers of each arm end ---- */
function figEnds() {
  const ARMS = [['A', 'base, paper’s settings', EA], ['B', 'its own edit, same settings', EB], ['C', 'no edit, Qwen’s settings', EC]];
  const rows = ARMS.map(([k, lab, E]) => {
    let x = 0; const seg = (n, token, kk, hatch) => { const s = { x0: x, x1: x + n, token, k: k + ' · ' + kk, v: n + ' of 490', hatch }; x += n; return s; };
    return { k: k + ' · ' + lab, segs: [seg(E.right, 'var(--ink)', 'right'), seg(E.wrong, 'var(--ink-3)', 'finished, wrong'), seg(E.refused, 'var(--ink-3)', 'finished, refused by both graders', true), seg(E.cut, 'var(--ink-5)', 'ran out of tokens')] };
  });
  const svg = CH.segments({ w: 900, rows, x0: 0, x1: 490, padL: 250, xTicks: [0, 100, 200, 300, 400, 490].map((v) => ({ v, t: String(v) })), xLabel: 'answers, of 490 problems, one answer each',
    keys: [{ token: 'var(--ink)', t: 'right' }, { token: 'var(--ink-3)', t: 'finished, wrong' }, { kind: 'hatch', token: 'var(--ink-3)', t: 'finished, refused (counted wrong)' }, { token: 'var(--ink-5)', t: 'ran out of tokens' }],
    alt: 'Three stacked bars of 490 answers. ' + ARMS.map(([k, lab, E]) => k + ', ' + lab + ': ' + E.right + ' right, ' + E.wrong + ' wrong, ' + E.refused + ' refused, ' + E.cut + ' ran out of tokens').join('. ') + '.' });
  return C.figure({ svgRaw: svg, record: REC3, stop: 'an arm’s count of answers that ran out of tokens does not give the record’s cut share, or its right answers do not give the record’s accuracy and the split’s net',
    caption: 'Where the 490 answers of each arm end. The edit moves ' + (EA.cut - EB.cut) + ' answers out of the token limit; Qwen’s settings move ' + (EA.cut - EC.cut) + '. The limit is 16,384 tokens for A and B and 32,768 for C.' });
}

/* ---- the page ---- */
const TITLE = 'A model rewrote its own weights. Its whole gain is answers that no longer run out of tokens.';
const O = [];
O.push(C.header({
  eyebrow: 'cert-machine · audit · generated from the records',
  title: TITLE,
  deck: 'In November 2026 Jiajun Fan and ten co-authors reported that Qwen3.5-27B, working on its own weights, found an edit that made it 6.6 points more accurate on 490 unseen math problems. '
    + 'They released no file, so I rebuilt the edit from the paper’s description and ran it on 490 problems of my own draw, graded by two exact graders. '
    + 'The gain is real: +' + pts(bw) + ' points, certified. On the strict count, all of it comes from answers that no longer run out of tokens, the failure the model diagnosed in itself. '
    + 'With no edit at all, the settings Qwen recommends for this model gain ' + fx(ratio) + ' times as much.'
}));
O.push(HERO);
O.push('<div class="col">' + W.legendHtml({ compact: true, from: [W.DECIDED, W.REFUSED] }) + '</div>');
O.push(C.tldr({
  findingRaw: e('The rebuilt edit makes the model more accurate on our 490 problems, under both graders and both ways of counting a refused answer: ' + pct(EA.right, 490) + '% to ' + pct(EB.right, 490) + '%, p = ' + Number(bw.p_greater_dec).toFixed(3) + ' one-sided. '
    + 'Split problem by problem, the ' + netB + ' net problems it gains are ' + FB[CLS[0]].up + ' answers that used to run out of tokens and now finish right, less ' + FB[CLS[1]].down + ' right answers that now run out. Where both versions finish, it gains ' + FB[CLS[2]].up + ' and loses ' + FB[CLS[2]].down + '. '
    + 'Among finished answers it is right ' + pct(Number(R.B3.accuracy_among_finished_py.B), 1) + '% of the time against ' + pct(Number(R.B3.accuracy_among_finished_py.A), 1) + '%. The edit makes the model finish, not reason better, which is what the paper says it was written to do.'),
  mechanismRaw: e('Session 8’s edit adds 0.5 to the time-step bias of every one of the 48 linear-attention layers (2,304 numbers in a model of 27 billion). The paper’s account: these layers then decay faster, so long reasoning gets stuck less. '
    + 'Qwen’s model card recommends other settings for thinking mode (temperature 1.0, a presence penalty of 1.5) and a longer budget. With those and 32,768 tokens, and no edit, ' + (EA.cut - EC.cut) + ' more answers finish and the model gains ' + netC + ' problems net.'),
  checkRaw: m('python3 -I tools/qwen-stage3-check.py --check') + e(' re-derives the record from the 1,470 published answers, regrades them with both graders and recomputes every exact p; ') + m('node tools/build-report-self-rewriting.js') + e(' recounts the split.')
}));
O.push(C.stats([
  { k: 'gain from the model’s own edit', v: '+' + pts(bw) + ' points', n: 'certified; 95% interval ' + R.B2.ci95_points[0] + ' to ' + R.B2.ci95_points[1] + '; the paper: +6.6' },
  { k: 'net gain where both versions finish', v: String(bothB), n: FB[CLS[2]].up + ' newly right, ' + FB[CLS[2]].down + ' newly wrong (strict count)' },
  { k: 'answers that run out of tokens', v: pct(EA.cut, 490) + '% → ' + pct(EB.cut, 490) + '%', n: 'the paper: 33.6% → 26.1%' },
  { k: 'no edit, Qwen’s settings', v: '+' + pts(cw) + ' points', n: 'certified; against it the edit loses (row C2)' }
]));
O.push(C.scope('The paper, its method and its edit are the work of Jiajun Fan and his ten co-authors. The rebuild of the edit, the run, the graders and this record are mine, made with Claude (Anthropic). I sent these results to the authors before publishing them.'));

O.push('<div class="col">' + C.pRaw(a('/paper/self-rewriting.pdf', 'The research note (PDF, six pages)') + e(': the method, the tables and every limit in full.')) + '</div>');
O.push(C.section({
  lab: 'first, the limits', title: 'What this does not show', id: 'limits',
  bodyRaw: C.plainList([
    { b: 'Not the authors’ edit.', text: 'They released no checkpoint, code, problem list or answer. The edit run here is rebuilt from the paper’s one-line description; the paper fully specifies it, and two programs that share no code write identical bytes (Stage 1).' },
    { b: 'Not the paper’s 490 problems.', text: 'Its held-out split is unpublished. These are 490 problems of my own fixed draw from the same public pool (DeepScaleR), restricted to answers the graders can read exactly: numbers, surds, multiples of π, angles, complex numbers, about 88% of the pool.' },
    { b: 'One answer per problem, not eight.', text: 'A paired change has a standard error of about 1.8 points here. The edit’s gain, +' + pts(bw) + ' with an interval of ' + R.B2.ci95_points[0] + ' to ' + R.B2.ci95_points[1] + ', is consistent with the paper’s +6.6 and decided in its direction only.' },
    { b: 'The card arm is a different setup, on purpose.', text: 'The paper fixes its answer settings in advance and asks whether a model can fix a cause of its own errors by changing its weights at those settings. Arm C changes the settings and leaves the weights alone. It does not test the paper’s claim; it shows what the same failure costs to fix from the outside. It changes three things at once (temperature, presence penalty, budget), so which of them does the work is not decided.' },
    { b: 'Not the card’s full budget.', text: 'The card suggests 81,920 tokens for competition math; C ran at 32,768, the most the budget allowed. Answers that needed more count as out of tokens.' },
    { b: 'Not run: the edit at the card’s settings.', text: 'Whether the edit adds anything on top of Qwen’s settings is open. It is one more arm on the same 490 problems.' },
    { b: 'Not reproducible to the token.', text: 'The paper says so too: two runs with the same seeds part ways. A re-run would change some answers.' },
    { b: 'Nothing about the other claims.', text: 'The sessions, the repair of a damaged copy, the image tasks and the smaller models are not checked: none of their files is public.' }
  ])
}));

O.push(C.section({
  lab: 'the claim', title: 'What the paper says', id: 'claim',
  bodyRaw: C.pRaw(e('“Language Models Can Rewrite Their Own Weights” (') + a(PAPER, 'arXiv 2611.21885 v2') + e(') gives Qwen3.5-27B its own weights, a GPU and a few hours. In its eighth session it submits one change: the time-step bias of all 48 linear-attention layers raised by 0.5. On 490 held-out problems, eight answers each, accuracy goes from 57.2% to 63.8%. The paper says what the edit is for:'))
    + C.quote({ text: 'Both edits aim at what the model diagnosed in itself, answers that run out of tokens before they end: fewer of them run out with the edit (33.6% of the base model’s answers against 26.1% for session 8 and 28.8% for session 2).', cite: 'Fan et al., Appendix E.9' })
    + C.pRaw(e('Its related work sets the edit apart from settings that act on the output:'))
    + C.quote({ text: 'Decoding-time controls set the length of thinking, ending it at a budget or extending it; they act on the output and leave the network unchanged.', cite: 'Fan et al., related work' })
    + C.pRaw(e('The paper’s own numbers already point the same way. If every answer that ran out of tokens is wrong, the base model is right on ' + fin(PB) + '% of the answers it finishes and the edited model on ' + fin(P8) + '% (Stage 1 computes this from the printed values, with the rounding interval of each).'))
}));

O.push(C.section({
  lab: 'what was decided', title: 'Nine rows, pre-registered before any answer existed', id: 'rows', wide: true,
  bodyRaw: C.table({ cols: [{ h: '' }, { h: 'question' }, { h: 'result' }, { h: 'verdict' }], rows: [
    ['A1', 'Does our setup land where the paper’s does?', 'base ' + pct(EA.right, 490) + '% (95%: ' + pct(Number(R.A1.cp95[0]), 1) + '–' + pct(Number(R.A1.cp95[1]), 1) + '), the paper’s 57.2 inside; ' + pct(EA.cut, 490) + '% out of tokens, the paper’s 33.6 inside', { raw: C.tag('COMPUTED') }],
    ['B1', 'Does the rebuilt edit make the model more accurate?', '+' + bw.up + ' −' + bw.down + ' problems strict, +' + bc.up + ' −' + bc.down + ' generous; p ' + Number(bw.p_greater_dec).toFixed(3) + ' and ' + Number(bc.p_greater_dec).toFixed(4), { raw: C.tag('CERTIFIED') }],
    ['B2', 'How large is the gain?', '+' + pts(bw) + ' points (95%: ' + R.B2.ci95_points[0] + ' to ' + R.B2.ci95_points[1] + '), consistent with +6.6', { raw: C.tag('COMPUTED') }],
    ['B3', 'Is the gain the share that finishes?', 'out of tokens ' + pct(EA.cut, 490) + '% → ' + pct(EB.cut, 490) + '%; right among finished ' + pct(Number(R.B3.accuracy_among_finished_py.A), 1) + '% → ' + pct(Number(R.B3.accuracy_among_finished_py.B), 1) + '%', { raw: C.tag('COMPUTED') }],
    ['C1', 'Do Qwen’s settings alone beat the paper’s?', '+' + cw.up + ' −' + cw.down + ' problems, +' + pts(cw) + ' points', { raw: C.tag('CERTIFIED') }],
    ['C2', 'Does the edit beat no edit at Qwen’s settings?', 'no: the no-edit arm leads by ' + pts(c2) + ' points (+' + c2.down + ' −' + c2.up + ')', { raw: C.tag('REFUTED') }],
    ['C3', 'How much of the gain do Qwen’s settings recover?', fx(ratio) + ' times the edit’s gain: “mostly a settings effect” by the registered band', { raw: C.tag('COMPUTED') }],
    ['M1', 'The paper’s grader (Math-Verify), beside ours', ['A', 'B', 'C'].map((k) => k + ' ' + pct(Number(R.M1.math_verify[k].accuracy), 1) + '%').join(', ') + '; it decides nothing here', { raw: C.tag('COMPUTED') }],
    ['L1', 'Lengths and loops', 'answers stuck repeating: ' + ['A', 'B', 'C'].map((k) => k + ' ' + L1[k].looping).join(', ') + '; thinking never closed: ' + ['A', 'B', 'C'].map((k) => k + ' ' + L1[k].thinking_never_closed).join(', '), { raw: C.tag('COMPUTED') }]] })
    + figEnds()
    + C.pRaw(e('Strict and generous are the two pre-registered ways to count an answer both graders refuse to read (an expression where a number is asked, say): wrong, or right. A row is decided only if it holds under both graders and both counts. On the generous count the edit nets ' + netBc + ' problems, ' + (netBc - bothBc) + ' of them from answers that now finish.'))
    + C.pRaw(e('One side effect: with the edit, more answers get stuck repeating themselves (' + L1.A.looping + ' to ' + L1.B.looping + ') even as fewer run out of tokens. Under Qwen’s settings none does.'))
}));

O.push(C.section({
  lab: 'the method', title: 'How it was run', id: 'method',
  bodyRaw: C.plainList([
    { b: 'The edit, from its bytes.', text: 'Stage 1 read the public Qwen3.5-27B weights at one pinned commit and wrote the edit twice, in Python and in JavaScript, with no shared code: 48 tensors, 2,304 entries, each the bfloat16 rounding of x + 1/2. The bytes are identical. On the rented GPU a third reader confirmed that exactly those 48 tensors differ from the base.' },
    { b: 'Sealed first.', text: 'The questions, the thresholds, the problems, the settings and the stop rule were committed before any GPU was rented. One amendment came after the run and is disclosed: the recorder accepts a log the runner appends two lines to after sealing it; no row changed.' },
    { b: 'Three arms, one GPU.', text: 'One rented H200 on 28 November 2026, vLLM 0.33.0, the same 490 prompts and seeds in every arm: A the base at the paper’s settings (temperature 0.6, top-k 20, top-p 0.95, 16,384 tokens), B the edit at the same settings, C the base at Qwen’s thinking-mode settings with 32,768 tokens.' },
    { b: 'Graded exactly, twice.', text: 'Two graders, in Python and JavaScript, share no code. Each reads the last boxed answer, turns it and the reference into an exact object, and says right, wrong or refused. Every p-value is an exact rational, computed two ways that must agree.' },
    { b: 'Nothing of theirs was run.', text: 'The authors released no code. No connection to them beyond sending these results before publication.' }
  ])
}));

O.push(C.section({
  lab: 'check it yourself', title: 'How to replay it', id: 'rerun',
  bodyRaw: C.plainList([
    { b: 'The paper.', raw: a('/paper/self-rewriting.pdf', 'A six-page research note (PDF)') + e(' with the method, both tables and the limits in full; every number in it is generated from the same records.') },
    { b: 'The record.', raw: m('python3 -I tools/qwen-stage3-check.py --check') + e(' re-derives ') + rec(REC3) + e(' from the published answers in ') + rec('corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax', 'the run folder') + e(' (1,470 answers, every token).') },
    { b: 'The edit.', raw: rec(REC1, 'The Stage 1 record') + e(' and its two deciders; the edit’s specification is ') + rec('corpus/qwen-self-rewriting/runs/stage1/py/session8-edit-spec.json', 'one JSON file') + e('.') },
    { b: 'The plan.', raw: rec('notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md', 'The pre-registration') + e(', with its amendments.') }
  ])
}));

O.push(C.section({
  lab: 'credits', title: 'Whose work this rests on', id: 'credits',
  bodyRaw: C.plainList([
    { b: 'The paper and the edit.', raw: e('Jiajun Fan, Neil He, Changyi Yang, Andy Mao, Xi Zhu, Chaoran Cheng, Kaiqu Liang, Shuaike Shen, Zetian Li, Ruihan Guo and Ge Liu, ') + a(PAPER, '“Language Models Can Rewrite Their Own Weights”') + e('.') },
    { b: 'The model.', text: 'Qwen3.5-27B and its model card, by the Qwen team (Apache-2.0).' },
    { b: 'The problems.', text: 'DeepScaleR-Preview-Dataset, by Agentica (MIT).' },
    { b: 'The tools.', text: 'vLLM; Math-Verify, by Hugging Face, run beside the graders as a reading.' }
  ])
}));

const foot = '<p>' + e('Generated by tools/build-report-self-rewriting.js from ' + REC3 + ' (re-derived at build) and ' + REC1 + '. I did this with Claude (Anthropic), which wrote the rebuild of the edit, the run, the graders and the record under my direction. Published, not peer-reviewed, not independently re-run. MIT.') + '</p>';
const ogReceipt = path.join(ROOT, 'design', 'assets', 'og-self-rewriting.json');
const og = fs.existsSync(ogReceipt) ? { image: '/og-self-rewriting.png', alt: OG.alt('self-rewriting') } : undefined;
fs.mkdirSync(path.join(ROOT, 'reports'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'reports', 'self-rewriting.html'),
  TPL.render({ title: TITLE + ' · cert-machine', bodyRaw: O.join('\n\n') + CH.script(), footRaw: foot, path: '/reports/self-rewriting.html', og,
    desc: 'Qwen3.5-27B’s edit to its own weights, rebuilt from the paper and re-run on 490 problems with two exact graders: the gain is certified (+' + pts(bw) + ' points) and, on the strict count, all of it comes from answers that no longer run out of tokens; with no edit, Qwen’s recommended settings gain ' + fx(ratio) + ' times as much.' }));
console.log('reports/self-rewriting.html written · B1 ' + V.B1 + ' (+' + bw.up + ' −' + bw.down + ') · split: cut→finished +' + FB[CLS[0]].up + ', finished→cut −' + FB[CLS[1]].down + ', both finished +' + FB[CLS[2]].up + ' −' + FB[CLS[2]].down + ' · C3 ' + fx(ratio) + '×');
