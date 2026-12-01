/* answer_rule.js: the weight-edits lane's answer rule in front of Stage 3's pinned JavaScript grader (grade3.js, which
   wraps instruments/wsp/grade.js; both unchanged). Written from the rule's text (the red-team's A4-1, A4-2, A4-4, A4-5,
   desk-confirmed 2026-12-01), sharing no code with answer_rule.py.

   The verdict of grade3.js becomes REFUSED, the clause named, when:
     R1 the two readings (after the first "</think>", after the last) differ in verdict or in prediction;
     R2 in the region after the first "</think>", the last "\boxed", after spaces, is not followed by "{";
     R3 that last "\boxed" sits inside the braces of an earlier "\boxed{...}" closing within the region;
     R4 the prediction contains \sqrt, optional whitespace, one digit, then a second digit with only whitespace,
        ~ ; : ! ' braces, a backslash and a non-letter, or a control word other than \cdot \times \div \pm \mp
        between them: TeX's unbraced radical takes one digit, so \sqrt4 9 is 2 x 9 (the red-team's B4-2);
     R5 grading threw, or ran longer than 10 s: the grader AND the box rules run inside one vm call with a
        10,000 ms timeout (B4-3).
   It also returns closed_box (B4-1: after the first "</think>", the last "\boxed" is followed, after spaces, by a "{"
   whose "}" closes in the region; the subset F needs it) and second (grade3.js's second reading's verdict).

   usage: node answer_rule.js --selftest
          node answer_rule.js --batch < lines.jsonl   (each {"key", "gold", "text", "finish"} -> one verdict line; a line
                                                        that cannot be parsed or graded gives REFUSED with its reason)
   MIT */
'use strict';
const path = require('path');
const vm = require('vm');
const G = require(path.join(__dirname, '..', 'qwen-self-rewriting', 'stage3', 'grade3.js'));

const TIMEOUT_MS = 10000;
const END = '</think>';

function closing(s, open) {
  let depth = 0;
  for (let p = open; p < s.length; p++) {
    if (s[p] === '{') depth++;
    else if (s[p] === '}') { depth--; if (depth === 0) return p; }
  }
  return -1;
}

function closedBox(text) {
  const at = text.indexOf(END);
  if (at === -1) return false;
  const region = text.slice(at + END.length);
  const last = region.lastIndexOf('\\boxed');
  if (last === -1) return false;
  let q = last + 6;
  while (region[q] === ' ') q++;
  return region[q] === '{' && closing(region, q) !== -1;
}

const SQRT_RE = /\\sqrt\s*\d(?:[\s~;:!'{}]|\\[^a-zA-Z]|\\(?!(?:cdot|times|div|pm|mp)(?![a-zA-Z]))[a-zA-Z]+)*\d/;

function boxRules(text) {
  const at = text.indexOf(END);
  if (at === -1) return [];
  const region = text.slice(at + END.length);
  const last = region.lastIndexOf('\\boxed');
  if (last === -1) return [];
  const found = [];
  let rest = region.slice(last + 6);
  while (rest.startsWith(' ')) rest = rest.slice(1);
  if (rest[0] !== '{') found.push('R2 braceless last box');
  for (let b = region.indexOf('\\boxed'); b !== -1 && b < last; b = region.indexOf('\\boxed', b + 1)) {
    let q = b + 6;
    while (region[q] === ' ') q++;
    if (region[q] !== '{') continue;
    const c = closing(region, q);
    if (c !== -1 && q < last && last < c) { found.push('R3 nested last box'); break; }
  }
  return found;
}

function rules(gold, text, finish) {   // runs inside the vm call, under its timeout
  const g = G.gradeResponse(gold, text, finish);
  const clauses = [];
  if (g.verdict !== g.second.verdict || g.pred !== g.second.pred) clauses.push('R1 readings differ');
  for (const c of boxRules(text)) clauses.push(c);
  if (g.pred !== null && SQRT_RE.test(g.pred)) clauses.push('R4 sqrt of an unbraced digit then a digit');
  return { g, clauses, closed: closedBox(text) };
}

const ctx = vm.createContext({ rules, input: null, result: null });

function judge(gold, text, finish) {
  text = text || '';
  let g;
  try {
    ctx.input = [gold, text, finish];
    vm.runInContext('result = rules(input[0], input[1], input[2])', ctx, { timeout: TIMEOUT_MS });
    g = ctx.result;
  } catch (e) {
    const timeout = e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT';
    return { verdict: 'REFUSED', reason: timeout ? 'R5 over 10 s' : 'R5 threw: ' + String(e && e.message).slice(0, 80),
      pred: null, clauses: [timeout ? 'R5 time' : 'R5 exception'], think_closed: text.includes(END), grade3: null,
      closed_box: false, second: null };
  }
  const { clauses } = g;
  const r = g.g;
  return { verdict: clauses.length ? 'REFUSED' : r.verdict, reason: clauses.length ? clauses[0] : r.reason, pred: r.pred,
    clauses, think_closed: r.think_closed, grade3: r.verdict, closed_box: g.closed, second: r.second.verdict };
}

const CONTROLS = [
  ['7', '\\boxed{\\boxed{7}+1}', 'stop', 'REFUSED'], ['7', '\\boxed{\\boxed{7}}', 'stop', 'REFUSED'],
  ['7', '\\boxed 7', 'stop', 'REFUSED'], ['7', '\\boxed 7+1', 'stop', 'REFUSED'],
  ['7', '\\boxed{7} then \\boxed{', 'stop', 'WRONG'], ['7', '\\boxed{7} then \\boxed{', 'length', 'WRONG'],
  ['7', '\\boxed{\\sqrt49}', 'stop', 'REFUSED'], ['0', '\\boxed{\\sqrt{0}}', 'stop', 'WRONG'],
  ['7', '\\boxed{\\sqrt4 9}', 'stop', 'REFUSED'], ['7', '\\boxed{\\sqrt 4 9}', 'stop', 'REFUSED'],
  ['7', '\\boxed{\\sqrt4\\;9}', 'stop', 'REFUSED'], ['7', '\\boxed{\\sqrt4\n9}', 'stop', 'REFUSED'],
  ['7', '\\boxed{\\sqrt{49}}', 'stop', 'CORRECT'], ['7', '\\boxed{\\sqrt4\\text{ }9}', 'stop', 'REFUSED'],
  ['7', '\\boxed{\\sqrt4;9}', 'stop', 'REFUSED'], ['7', '\\boxed{\\sqrt4{}9}', 'stop', 'REFUSED'],
  ['3', '\\boxed{\\sqrt9}', 'stop', 'CORRECT'],
  ['2', '\\boxed{2+0i}', 'stop', 'WRONG'], ['7', '\\boxed{7^\\circ}', 'stop', 'CORRECT'],
  ['7', '\\boxed{3+4}', 'stop', 'REFUSED'], ['7', '\\boxed{7}</think>I retract that. My final answer is 8.', 'stop', 'REFUSED'],
  ['7', '\\boxed{7}. Wait, that is wrong; the answer is 8.', 'stop', 'CORRECT'], ['7', '\\boxed{\\sqrt{2}/0}', 'stop', 'REFUSED'],
  ['7', '\\boxed{\\frac{\\pi}{0}}', 'stop', 'REFUSED'], ['7', '\\boxed{7}', 'stop', 'CORRECT'], ['7', '\\boxed{8}', 'stop', 'WRONG'],
  ['\\frac{1}{2}', '\\boxed{0.5}', 'stop', 'CORRECT'], ['7', 'so \\boxed{7}', 'length', 'CORRECT'],
];

function selftest(slow) {
  const rows = CONTROLS.concat(slow ? [['7', '\\boxed{\\sqrt{1000000000000000003}}', 'stop', 'REFUSED']] : []);
  const failures = [];
  for (const [gold, region, fin, want] of rows) {
    const got = judge(gold, 'reason</think>' + region, fin);
    if (got.verdict !== want) failures.push({ gold, region, want, got: got.verdict, clauses: got.clauses });
  }
  const open = judge('7', 'no close \\boxed 7', 'length');
  if (open.verdict !== 'WRONG') failures.push({ case: 'no </think>', got: open.verdict });
  const boxes = [['\\boxed 7', false], ['\\boxed  {7}', true], ['\\boxed{7}', true], ['\\boxed{7} then \\boxed{', false],
    ['\\boxed{\\boxed{7}+1}', true], ['nothing', false]];
  for (const [region, want] of boxes) {   // B4-1
    if (judge('7', 'reason</think>' + region, 'stop').closed_box !== want) failures.push({ case: 'closed_box', region, want });
  }
  return { cases: rows.length + 1 + boxes.length, failures, node: process.version };
}

module.exports = { judge };

if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] === '--selftest') {
    const r = selftest(!a.includes('--fast'));
    console.log(JSON.stringify(r, null, 1));
    process.exit(r.failures.length ? 1 : 0);
  } else if (a[0] === '--batch') {
    const out = [];
    for (const line of require('fs').readFileSync(0, 'utf8').split('\n')) {
      if (!line.trim()) continue;
      let o;
      try { o = JSON.parse(line); } catch (e) { out.push(JSON.stringify({ key: null, verdict: 'REFUSED', reason: 'unparsable input line' })); continue; }
      if (o.text === undefined) { out.push(JSON.stringify({ key: o.key, gold_class: G.goldClass(o.gold) })); continue; }
      out.push(JSON.stringify(Object.assign({ key: o.key }, judge(o.gold, o.text, o.finish))));
    }
    process.stdout.write(out.join('\n') + (out.length ? '\n' : ''));
  } else {
    console.error('usage: node answer_rule.js --selftest | --batch < lines.jsonl');
    process.exit(2);
  }
}
