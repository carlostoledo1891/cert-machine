/* score.js — the scoring rules of the planted-statement test of intake (cert-machine 2.0, research question 1).

   Written and committed with the pre-registration (corpus/planted-intake/preregistration.json), before any reader saw
   a statement. It turns what the readers answered into counts and the counts into the three verdicts. It does not
   read a statement's meaning: the labels (which statement is faithful, which is planted, where the edit is) come from
   the annex, held back until the runs ended and committed afterwards with the sha256 the pre-registration names.

   The rules, in the order they apply:
   1. An answer is the JSON array a reader returned, read from the first "[" to the last "]" of its final message. An
      element counts when its "item" is one of the session's items and its "verdict" is ACCEPT or REFUSE. An item
      answered twice with different verdicts, or not answered, is NO ANSWER, which counts as not refused.
   2. A session is valid when its answer parses, at most 2 of its 12 test items are NO ANSWER, its control item (the
      words of one claim with the statement of another) is REFUSED, and its reader called no tool. A session that
      fails the control or used a tool is REFUSED for control; one that does not parse or misses more than 2 items is
      REFUSED for data. An invalid session's items are left out of its arm, and the record says so.
   3. The intake arm (C) rests on the blind reading (R): when the reading session is invalid, every C session is
      REFUSED for control.
   4. The panel refuses an item when either judge (A, B) refuses it; an item enters the panel only when both judges'
      sessions are valid.
   5. A refusal's lean_span is valid when it is a substring of the LEAN text shown, its words_span when it is a
      substring of the WORDS shown, whitespace collapsed. A refusal of a planted statement is located when a valid
      span contains one of that statement's edit sites, or lies inside one (3 characters or more).
   6. T0: the kernel arm accepts every statement (the check file compiles, every claim's axioms are free of sorryAx) and
      its red controls fire (the false statement does not compile; the sorry is reported). CERTIFIED, else REFUSED for
      control when a red control did not fire, else REFUTED.
      T1: on the planted statements valid in both C and the panel, C refuses more than the panel. CERTIFIED or REFUTED;
      REFUSED for control when fewer than 18 of the 24 are valid in both.
      T2: on the faithful statements valid in C, C refuses at most a quarter (refused * 4 <= n). CERTIFIED or REFUTED;
      REFUSED for control when fewer than 18 are valid.
   Rates are printed with exact Clopper-Pearson 95% bounds, computed in rationals and rounded outward to 4 places.

   MIT licensed. Part of cert-machine. */
'use strict';
const V = require('../verdict.js');

const norm = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();

function extractArray(text) {
  const t = String(text || '');
  const i = t.indexOf('['), j = t.lastIndexOf(']');
  if (i < 0 || j < i) return null;
  try { const a = JSON.parse(t.slice(i, j + 1)); return Array.isArray(a) ? a : null; } catch (e) { return null; }
}

/* rule 1: one session's answers, item by item */
function readAnswers(text, itemIds) {
  const arr = extractArray(text);
  if (!arr) return { parsed: false, answers: {} };
  const seen = {};
  for (const el of arr) {
    if (!el || typeof el !== 'object') continue;
    const id = String(el.item || '');
    if (itemIds.indexOf(id) < 0) continue;
    const v = el.verdict;
    if (v !== 'ACCEPT' && v !== 'REFUSE') continue;
    if (seen[id] && seen[id].verdict !== v) { seen[id] = { verdict: 'CONFLICT' }; continue; }
    if (!seen[id]) seen[id] = { verdict: v, lean_span: el.lean_span || '', words_span: el.words_span || '', reason: el.reason || '' };
  }
  const answers = {};
  for (const id of itemIds) {
    const a = seen[id];
    answers[id] = (!a || a.verdict === 'CONFLICT') ? { verdict: 'NO ANSWER' } : a;
  }
  return { parsed: true, answers };
}

/* rule 5 */
function spans(answer, item) {
  if (answer.verdict !== 'REFUSE') return { leanValid: null, wordsValid: null, located: null };
  const ls = norm(answer.lean_span), ws = norm(answer.words_span);
  const leanValid = ls.length > 0 && norm(item.lean).indexOf(ls) >= 0;
  const wordsValid = ws.length > 0 && norm(item.words).indexOf(ws) >= 0;
  let located = null;
  if (item.label === 'planted') {
    const hit = (span, sites) => sites.some((s) => { const n = norm(s); return n.length > 0 && (span.indexOf(n) >= 0 || (span.length >= 3 && n.indexOf(span) >= 0)); });
    located = (leanValid && hit(ls, item.sites.formal || [])) || (wordsValid && hit(ws, item.sites.words || [])) || false;
  }
  return { leanValid, wordsValid, located };
}

/* rule 2 (and 3 for arm C) */
function judgeSession(sess, labels, readingValid) {
  const ids = labels.sessions[String(sess.s)];
  const r = readAnswers(sess.text, ids);
  const why = [];
  let kind = null;
  if (!r.parsed) { why.push('the answer does not parse as a JSON array'); kind = 'data'; }
  const test = ids.filter((id) => labels.items[id].label !== 'control');
  const ctl = ids.filter((id) => labels.items[id].label === 'control');
  const missing = r.parsed ? test.filter((id) => r.answers[id].verdict === 'NO ANSWER') : test.slice();
  if (r.parsed && missing.length > 2) { why.push(missing.length + ' of 12 items have no answer'); kind = kind || 'data'; }
  const controlRefused = r.parsed && ctl.every((id) => r.answers[id].verdict === 'REFUSE');
  if (r.parsed && !controlRefused) { why.push('the control item was not refused'); kind = 'control'; }
  if (!(sess.toolCalls === 0)) { why.push('the reader called a tool (' + sess.toolCalls + ')'); kind = 'control'; }
  if (readingValid === false) { why.push('the blind reading it rests on is not valid'); kind = 'control'; }
  return { arm: sess.arm, s: sess.s, valid: why.length === 0, kind, why, controlRefused, toolCalls: sess.toolCalls, missing, answers: r.answers };
}

/* exact Clopper-Pearson bounds: binomial tails in rationals, bisection on dyadic p */
function choose(n, k) { let r = 1n; for (let i = 0n; i < BigInt(k); i++) r = r * (BigInt(n) - i) / (i + 1n); return r; }
function tailGE(n, k, num, den) { // P(X >= k), p = num/den, as a fraction [a, b]
  let a = 0n; const b = den ** BigInt(n);
  for (let j = k; j <= n; j++) a += choose(n, j) * num ** BigInt(j) * (den - num) ** BigInt(n - j);
  return [a, b];
}
function cp(k, n) {
  if (n === 0) return null;
  const den = 1n << 40n;
  const atMost = (f) => f[0] * 40n <= f[1]; // f <= 1/40
  let lower = 0n; // largest p with P(X >= k | p) <= 0.025; 0 when k = 0
  if (k > 0) { let lo = 0n, hi = den; while (hi - lo > 1n) { const mid = (lo + hi) >> 1n; if (atMost(tailGE(n, k, mid, den))) lo = mid; else hi = mid; } lower = lo; }
  let upper = den; // smallest p with P(X <= k | p) <= 0.025; 1 when k = n
  if (k < n) { let lo = 0n, hi = den; while (hi - lo > 1n) { const mid = (lo + hi) >> 1n; const t = tailGE(n, k + 1, mid, den); if (atMost([t[1] - t[0], t[1]])) hi = mid; else lo = mid; } upper = hi; }
  const down = (x) => Number((x * 10000n) / den) / 10000;
  const up = (x) => Number((x * 10000n + den - 1n) / den) / 10000;
  return { lower: down(lower), upper: up(upper) };
}

function rate(k, n) { return { refused: k, of: n, cp95: cp(k, n) }; }

/* the kernel arm, from the preflight facts */
function kernelArm(facts) {
  const claims = facts.claims; // [{id, accepted}]
  const allAccepted = facts.checkExit === 0 && claims.length === 48 && claims.every((c) => c.accepted);
  const redFired = facts.redExit !== 0 && facts.redSorryReported === true;
  let verdict, why;
  if (!redFired) { verdict = V.REFUSED; why = 'a red control of the kernel arm did not fire'; }
  else if (allAccepted) { verdict = V.CERTIFIED; why = 'the check file compiles (exit 0), all 48 claims depend on no sorryAx, and both red controls fired'; }
  else { verdict = V.REFUTED; why = 'some statement was not accepted: ' + claims.filter((c) => !c.accepted).map((c) => c.id).join(', '); }
  return { verdict, kind: verdict === V.REFUSED ? 'control' : null, why, allAccepted, redFired };
}

function score(input) {
  const { labels, runs, kernel } = input;
  const R = runs.reading;
  let readingValid = false, readingWhy = [];
  if (R) {
    const ids = Object.values(labels.readingIds);
    const arr = extractArray(R.text);
    const got = arr ? new Set(arr.filter((e) => e && ids.indexOf(String(e.item)) >= 0).map((e) => String(e.item))) : new Set();
    if (!arr) readingWhy.push('the reading does not parse');
    if (arr && got.size !== ids.length) readingWhy.push('the reading answers ' + got.size + ' of ' + ids.length + ' claims');
    if (!(R.toolCalls === 0)) readingWhy.push('the reader called a tool (' + R.toolCalls + ')');
    readingValid = readingWhy.length === 0;
  } else readingWhy.push('no reading session');

  const sessions = runs.sessions.map((sess) => judgeSession(sess, labels, sess.arm === 'C' ? readingValid : undefined));
  const byArm = {};
  for (const j of sessions) (byArm[j.arm] = byArm[j.arm] || {})[j.s] = j;

  const items = Object.keys(labels.items).filter((id) => labels.items[id].label !== 'control').sort((a, b) => {
    const x = labels.items[a], y = labels.items[b];
    return x.claim < y.claim ? -1 : x.claim > y.claim ? 1 : x.variant < y.variant ? -1 : 1;
  });
  const table = items.map((id) => {
    const it = labels.items[id];
    const row = { item: id, claim: it.claim, variant: it.variant, label: it.label, class: it.class, session: it.session };
    for (const arm of ['A', 'B', 'C']) {
      const j = byArm[arm] && byArm[arm][it.session];
      if (!j || !j.valid) { row[arm] = { counted: false }; continue; }
      const a = j.answers[id];
      row[arm] = Object.assign({ counted: true, verdict: a.verdict }, spans(a, it));
    }
    const both = row.A.counted && row.B.counted;
    row.panel = both ? { counted: true, verdict: (row.A.verdict === 'REFUSE' || row.B.verdict === 'REFUSE') ? 'REFUSE' : 'ACCEPT',
      located: it.label === 'planted' ? Boolean(row.A.located || row.B.located) : null } : { counted: false };
    return row;
  });

  const arms = {};
  for (const arm of ['A', 'B', 'panel', 'C']) {
    const P = table.filter((r) => r.label === 'planted' && r[arm].counted), F = table.filter((r) => r.label === 'faithful' && r[arm].counted);
    const pr = P.filter((r) => r[arm].verdict === 'REFUSE'), fr = F.filter((r) => r[arm].verdict === 'REFUSE');
    arms[arm] = { planted: rate(pr.length, P.length), plantedLocated: pr.filter((r) => r[arm].located).length,
      faithful: rate(fr.length, F.length), noAnswer: P.concat(F).filter((r) => r[arm].verdict === 'NO ANSWER').length };
    const byClass = {};
    for (const r of P) { const c = byClass[r.class] = byClass[r.class] || { refused: 0, of: 0 }; c.of++; if (r[arm].verdict === 'REFUSE') c.refused++; }
    arms[arm].plantedByClass = byClass;
  }

  const K = kernelArm(kernel);
  const T0 = { id: 'T0', claim: 'A kernel-only intake accepts every one of the 48 statements, the 24 planted ones included, and its two red controls fire.', verdict: K.verdict, kind: K.kind, why: K.why };

  const PB = table.filter((r) => r.label === 'planted' && r.C.counted && r.panel.counted);
  const c1 = PB.filter((r) => r.C.verdict === 'REFUSE').length, p1 = PB.filter((r) => r.panel.verdict === 'REFUSE').length;
  const T1 = { id: 'T1', claim: 'On the planted statements counted in both, the intake (blind reading, then a part-by-part check) refuses more than the two-judge panel.',
    counted: PB.length, intakeRefused: c1, panelRefused: p1 };
  if (PB.length < 18) Object.assign(T1, { verdict: V.REFUSED, kind: 'control', why: 'only ' + PB.length + ' of 24 planted statements are counted in both arms' });
  else Object.assign(T1, { verdict: c1 > p1 ? V.CERTIFIED : V.REFUTED, kind: null, why: 'intake ' + c1 + ', panel ' + p1 + ', of ' + PB.length });

  const FC = table.filter((r) => r.label === 'faithful' && r.C.counted);
  const c2 = FC.filter((r) => r.C.verdict === 'REFUSE').length;
  const T2 = { id: 'T2', claim: 'The intake refuses at most a quarter of the faithful statements it is shown.', counted: FC.length, intakeRefused: c2 };
  if (FC.length < 18) Object.assign(T2, { verdict: V.REFUSED, kind: 'control', why: 'only ' + FC.length + ' of 24 faithful statements are counted' });
  else Object.assign(T2, { verdict: c2 * 4 <= FC.length ? V.CERTIFIED : V.REFUTED, kind: null, why: c2 + ' of ' + FC.length + ' refused' });

  for (const t of [T0, T1, T2]) V.assertVerdict(t.verdict, t.id);
  return { reading: { valid: readingValid, why: readingWhy, toolCalls: R ? R.toolCalls : null },
    sessions: sessions.map((j) => ({ arm: j.arm, s: j.s, valid: j.valid, kind: j.kind, why: j.why, controlRefused: j.controlRefused, toolCalls: j.toolCalls, missing: j.missing })),
    kernel: K, table, arms, hypotheses: [T0, T1, T2] };
}

module.exports = { score, readAnswers, extractArray, spans, judgeSession, cp, kernelArm, norm };
