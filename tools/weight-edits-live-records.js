#!/usr/bin/env node
/* weight-edits-live-records.js — the record of /weight-edits/ (corpus/weight-edits-live/state.json), written from the
   lane's own files.

   The page /weight-edits/ is the lane page of the weight-edit search: a pre-registered search for small edits to the
   weights of Qwen3.5-27B, in which we are the claimant. Its builder (tools/build-weight-edits-live.js) reads only
   corpus/weight-edits-live/. This file writes that record and refuses when a source no longer says what the record
   states:
     notes/weight-edits-2026-11-29/PREREG-sealed-<day>.md the rules as sealed, byte for byte: every threshold, cap,
                                                         ceiling and quoted sentence is read from them by a needle
                                                         that must still stand; PREREG-draft.md must begin with them
     …/PREREG-draft.md, "## Amendments"                  the amendments (A1, A2, …), appended after the sealed bytes:
                                                         each is put in plain words here, on needles of its own text
     the three kinds of .ots proof beside them           PREREG-sealed-<day>.md.ots (the rules as sealed),
                                                         PREREG-with-A<k>-<day>.md.ots (the file up to amendment k: a
                                                         head of today's file, re-hashed) and PREREG-draft.md.ots (the
                                                         file as it stands). Each is read as it stands in its file:
                                                         the digest, the calendars, or a Bitcoin block once upgraded
     corpus/weight-edits/CODE.sha256                     the code list: its own hash against the one the rules name,
                                                         and every listed file re-hashed
     instruments/weight-edits/self-proposer-prompt.md    the template text's hash against the one the rules name
     corpus/weight-edits/dev.json                        the practice draw: its three set files re-hashed
     corpus/weight-edits/ROUND1-SLOTS.json, candidates/  agent round 1: the proposals, the admissions, the queue. A
                                                         candidate's identity and keys are read from ROUND1-SLOTS.json
                                                         only (amendment A2); its file is checked by its terms and,
                                                         for a slot, by its bytes (the proposer's own)
     corpus/weight-edits/SEALED.json (+ .ots, .tar.enc)  the two sealed test sets: hashes and counts, the packages
                                                         re-hashed; nothing is opened
     corpus/weight-edits/sessions/<id>.json, runs/<id>/  a session on its rented machine: running, ended and billed, or
                                                         refused (see "the run folders" below). Read from a run folder:
                                                         the phase, the clocks, each run's status word and the client's
                                                         count of finished answers. Never a grade, a verdict, a token
                                                         count or a byte of an answer
     notes/weight-edits-2026-11-29/RED-TEAM-ANSWERS.md   the two red-team rounds: one answer row per finding, counted
     instruments/weight-edits/cost.py                    the five session ceilings, against the rules' table
   FILES THAT DO NOT EXIST YET are read when they appear and leave their stage "not started" until then:
     certs/weight-edits-dev.json (sessions 1a, 1b, 1c), corpus/weight-edits/FINALISTS.json (the freeze),
     corpus/weight-edits/test-N-unlock.json, certs/weight-edits-test.json (sessions 2 and 3, the replay) and
     corpus/weight-edits/spend.json (what was billed: { pods: [{ usd, session, pod }] }, written by the desk when a
     machine is deleted).
   A RUNNING SESSION: the record is a snapshot. --check passes a record that is this build's but for the runs block
   and the minute it reads up to, when the folder is at or past it (see standing()); the builder can therefore run
   between two pulls without rewriting the record, and a refresh is this file run again.
   Nothing here reads a result of any earlier lane: the paper is named by its title and arXiv number only.

   usage: node tools/weight-edits-live-records.js            write state.json
          node tools/weight-edits-live-records.js --print    print it and write nothing
          node tools/weight-edits-live-records.js --check    recompute it and refuse on any difference
          node tools/weight-edits-live-records.js --log "what changed"   append a dated entry to page-log.json    MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const LS = require(path.join(ROOT, 'tools', 'lane-seals.js'));
const NOTES = 'notes/weight-edits-2026-11-29/';
const CW = 'corpus/weight-edits/';
const INST = 'instruments/weight-edits/';
const OUT = 'corpus/weight-edits-live/';
const die = (m) => { console.error('WEIGHT-EDITS RECORDS REFUSED: ' + m); process.exit(1); };
const need = (ok, m) => { if (!ok) die(m); };
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const abs = (rel) => path.join(ROOT, rel);
const has = (rel) => fs.existsSync(abs(rel));
const rd = (rel) => { need(has(rel), 'a source is gone: ' + rel); return fs.readFileSync(abs(rel)); };
const rdj = (rel) => { try { return JSON.parse(rd(rel).toString('utf8')); } catch (e) { return die(rel + ' is not JSON: ' + e.message); } };
/* a file of a run folder, which the desk's pull may be rewriting at this instant: read again before calling it broken */
const rdjLive = (rel) => {
  for (let i = 0; i < 8; i++) {
    try { return JSON.parse(fs.readFileSync(abs(rel), 'utf8')); } catch (e) { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250); }
  }
  return die(rel + ' did not read as JSON in eight tries over two seconds');
};
const J = (o) => JSON.stringify(o, null, 1) + '\n';
const flat = (s) => String(s).replace(/\s+/g, ' ').trim();
const unmd = (s) => String(s).replace(/\*\*/g, '').replace(/`/g, '');
const int = (s) => Number(String(s).replace(/,/g, ''));
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n) => WORDS[n] || String(n);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayWords = (iso) => { const d = new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const hm = (iso) => { const d = new Date(iso); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' UTC'; };

/* words a public sentence of this page never carries, checked on everything this file quotes from the rules */
const BANNED = [/\bfirst\b/i, /\boperator\b/i, /\bStage [13]\b/, /\breplicat/i, /\bmost complete\b/i];
const clean = (s, where) => { for (const re of BANNED) need(!re.test(s), where + ' carries a word the page never says (' + re + '): cut it with a declared elision'); return s; };

/* the pending attestations of an .ots file: each calendar's address and the clock value the calendar put in front of
   our digest when it received it (the last two operations before a pending attestation are "prepend <4-byte time>"
   and "append <8 bytes>"). The time is the calendar's own word, not Bitcoin's. */
function pendings(buf) {
  const TAG = Buffer.from('83dfe30d2ef90c8e', 'hex'), out = [];
  for (let i = buf.indexOf(TAG); i >= 0; i = buf.indexOf(TAG, i + 8)) {
    let j = i + 8;
    const vu = () => { let v = 0, s = 0, b; do { b = buf[j++]; v += (b & 0x7f) * 2 ** s; s += 7; } while (b & 0x80); return v; };
    vu();
    const ulen = vu(), uri = buf.subarray(j, j + ulen).toString('utf8');
    let t = null;
    if (i >= 17 && buf[i - 1] === 0x00 && buf[i - 11] === 0xf0 && buf[i - 10] === 0x08 && buf[i - 17] === 0xf1 && buf[i - 16] === 0x04) t = buf.readUInt32BE(i - 15);
    out.push({ uri, t });
  }
  return out;
}
/* one .ots proof read as it stands in its file: what it stamps, where it was sent, what it attests today */
function stampOf(otsRel, fileSha) {
  const buf = rd(otsRel), o = LS.ots(buf, die), pend = pendings(buf);
  need(o.state !== 'unknown', otsRel + ' holds no attestation');
  const times = pend.map((p) => p.t);
  const submitted = pend.length && times.every((t) => Number.isInteger(t)) ? new Date(Math.min(...times) * 1000).toISOString().replace('.000Z', 'Z') : null;
  return { file: otsRel, digest: o.digest, stamps_file_as_it_stands: o.digest === fileSha, state: o.state, bitcoin_block: o.block,
    calendars: pend.map((p) => p.uri.replace(/^https?:\/\//, '')), calendars_n: pend.length, submitted_utc: submitted };
}
/* the same words for a row's title and for its note, so the two cannot say different things */
function stampWords(st) {
  if (st.state === 'bitcoin') return 'the timestamp proof names Bitcoin block ' + st.bitcoin_block;
  return 'timestamp submitted' + (st.submitted_utc ? ' on ' + dayWords(st.submitted_utc) : '') + '; Bitcoin confirmation pending';
}

/* a markdown table row of the rules, by the text of its leading cell */
function rowOf(P, lead) {
  const line = P.split('\n').find((l) => l.startsWith('| ' + lead + ' |') || l.startsWith('| ' + lead + ' "'));
  need(line, 'the rules no longer hold the table row "' + lead + '"');
  return line.replace(/^\|\s*/, '').replace(/\s*\|\s*$/, '').split(/\s+\|\s+/);
}
/* a quoted cell: declared elisions (each must still be there), markdown marks off, the banned words refused */
function quote(cell, cuts, where) {
  let s = cell;
  for (const [from, to] of cuts || []) { need(s.includes(from), where + ': the text an elision cuts is gone: ' + from); s = s.replace(from, to); }
  return clean(flat(unmd(s)), where);
}

/* an edit's terms in plain words */
const signed = (v) => (String(v).startsWith('-') ? '−' + String(v).slice(1) : '+' + v);
const GROUP = (g, lin) => {
  if (g === 'ALL') return 'all ' + lin + ' linear-attention layers';
  if (/^H[12]$/.test(g)) return 'the linear-attention layers of the ' + (g === 'H1' ? 'lower' : 'upper') + ' half of the model';
  if (/^Q[1-4]$/.test(g)) return 'the linear-attention layers of quarter ' + g.slice(1) + ' of the model';
  if (/^L\d+$/.test(g)) return 'layer ' + g.slice(1);
  return 'layer group ' + g;
};
const NORM = { final_norm: 'the final norm', input_layernorm: 'the input norms', post_attention_layernorm: 'the post-attention norms', q_norm: 'the query norms', k_norm: 'the key norms', 'linear_attn.norm': 'the linear-attention norms' };
function termTitle(t) {
  if (t.op === 'dt_shift') return 'dt_bias ' + signed(t.value);
  if (t.op === 'alog_shift') return 'A_log ' + signed(t.value);
  if (t.op === 'gain_scale') return (t.target === 'final_norm' ? 'final norm' : t.target) + ' ×' + t.value;
  return [t.op, t.target, t.group, t.value].filter(Boolean).join(' ');
}
function termPlain(t, lin) {
  const neg = String(t.value).startsWith('-'), mag = String(t.value).replace(/^-/, '');
  if (t.op === 'dt_shift') return (neg ? 'subtracts ' : 'adds ') + mag + (neg ? ' from' : ' to') + ' every entry of dt_bias, a small bias tensor, in ' + GROUP(t.group, lin);
  if (t.op === 'alog_shift') return (neg ? 'subtracts ' : 'adds ') + mag + (neg ? ' from' : ' to') + ' every entry of A_log, a small per-layer tensor, in ' + GROUP(t.group, lin);
  if (t.op === 'gain_scale') return 'multiplies the gain of ' + (NORM[t.target] || t.target) + (t.target === 'final_norm' ? '' : ' in ' + GROUP(t.group, lin)) + ' by ' + t.value;
  return 'applies ' + termTitle(t);
}
const termSpec = (t) => [t.op, t.target, t.group, t.op === 'gain_scale' ? '×' + t.value : signed(t.value)].filter(Boolean).join(' ');
const PROPOSER = { claude: 'Claude', astra: 'GPT-6.2 Astra', reference: 'the paper', self: 'Qwen3.5-27B itself' };

function build() {
  /* ------------------------------------------------------------ the rules and their stamp */
  /* THREE KINDS OF PROOF (2 Dec 2026). The rules as sealed are kept byte for byte in PREREG-sealed-<day>.md with the
     proof made that day. Every amendment is appended to PREREG-draft.md and the file is stamped again; the proof of
     the file as it stood before the newest amendment is kept as PREREG-with-A<k>-<day>.md.ots, with no .md of its
     own: its bytes are a head of today's file, and that is what is re-hashed here. PREREG-draft.md.ots stamps the
     file as it stands. */
  const preRel = NOTES + 'PREREG-draft.md', preBuf = rd(preRel), preSha = sha(preBuf);
  const noteFiles = fs.readdirSync(abs(NOTES));
  const sealedNames = noteFiles.filter((f) => /^PREREG-sealed-\d{4}-\d\d-\d\d\.md$/.test(f));
  need(sealedNames.length === 1, NOTES + ' does not hold exactly one PREREG-sealed-<day>.md');
  const sealedRel = NOTES + sealedNames[0], sealedBuf = rd(sealedRel);
  const stamp0 = stampOf(sealedRel + '.ots', sha(sealedBuf));
  need(stamp0.stamps_file_as_it_stands, sealedRel + '.ots does not stamp ' + sealedRel + ' as it stands');
  const headLen = LS.headHashing(preBuf, stamp0.digest);
  need(headLen === sealedBuf.length, 'the rules no longer begin with the bytes sealed in ' + sealedRel);
  const P = preBuf.subarray(0, headLen).toString('utf8'), TAIL = preBuf.subarray(headLen).toString('utf8');
  const PF = flat(unmd(P));
  const says = (s, what) => { need(PF.includes(flat(unmd(s))), 'the rules no longer say (' + what + '): ' + s); return flat(unmd(s)); };
  /* the amendments: "### A<k> (<day> <hh:mm> UTC, <when>): <what>" sections after "## Amendments", in order */
  need(!TAIL.trim() || /^\s*## Amendments\n/.test(TAIL), 'the text after the sealed rules does not open with "## Amendments"');
  const AM = [];
  { const re = /^### (A(\d+)) \((\d{4}-\d\d-\d\d) (\d\d:\d\d) UTC, ([^)]*)\): (.+)$/gm; let m;
    while ((m = re.exec(TAIL))) AM.push({ id: m[1], k: Number(m[2]), at_utc: m[3] + 'T' + m[4] + ':00Z', when: m[5], heading: m[6], from: m.index });
    AM.forEach((a, i) => { need(a.k === i + 1, 'the amendments are not A1, A2, … in order'); const to = i + 1 < AM.length ? AM[i + 1].from : TAIL.length;
      a.body = TAIL.slice(a.from, to); a.start = headLen + Buffer.byteLength(TAIL.slice(0, a.from)); a.end = headLen + Buffer.byteLength(TAIL.slice(0, to)); });
    need((TAIL.match(/^### /gm) || []).length === AM.length, 'a section under "## Amendments" is not headed "### A<k> (<day> <hh:mm> UTC, …): …"'); }
  /* the proof of the file as it stands, and the proofs kept from before each later amendment */
  const stampNow = stampOf(preRel + '.ots', preSha);
  need(stampNow.stamps_file_as_it_stands, preRel + '.ots does not stamp the rules as they stand: an amendment is stamped in the commit that adds it');
  const midStamps = noteFiles.map((f) => /^PREREG-with-A(\d+)-\d{4}-\d\d-\d\d\.md\.ots$/.exec(f)).filter(Boolean).map((m) => {
    const k = Number(m[1]), rel = NOTES + m[0], a = AM[k - 1];
    need(a && k < AM.length, rel + ' names an amendment that is not followed by a later one in the rules');
    const hl = LS.headHashing(preBuf, LS.ots(rd(rel), die).digest);
    need(hl > a.start && hl <= a.end, rel + ' does not stamp a head of ' + preRel + ' that ends inside amendment ' + a.id + ' and before the next one');
    const st = stampOf(rel, sha(preBuf.subarray(0, hl)));
    return { k, id: a.id, rel, stamp: st, head_bytes: hl };
  }).sort((x, y) => x.k - y.k);
  need(midStamps.length === Math.max(0, AM.length - 1) && midStamps.every((s, i) => s.k === i + 1), 'the proofs kept from before each later amendment are not one per earlier amendment');
  /* the stamp that covers amendment k: the proof kept when amendment k+1 was added, or the proof of the file as it stands */
  const stampOfAm = (k) => (k < AM.length ? midStamps[k - 1].stamp : stampNow);
  const sl =/^\*\*Sealed (\d{4}-\d\d-\d\d) ~(\d\d:\d\d) UTC\*\* by the commit that adds this line, with the code listed in `corpus\/weight-edits\/CODE\.sha256` \(sha256 ([0-9a-f]{64})\), the self-proposer template \(sha256 ([0-9a-f]{64})\) and the public dev draw \(`corpus\/weight-edits\/dev\.json`\), and stamped by OpenTimestamps \(`PREREG-draft\.md\.ots`\)\./m.exec(P);
  need(sl, 'the rules’ sealing line is not the one this file reads');
  const [, sealedDay, , codeShaRule, tplShaRule] = sl;
  says('At sealing: no candidate exists beyond R0, no test set is drawn, no pod has been created for this lane.', 'the state at sealing');
  need(!stamp0.submitted_utc || Math.abs(Date.parse(stamp0.submitted_utc) - Date.parse(sealedDay + 'T12:00:00Z')) < 36 * 3600e3, 'the calendars’ clock (' + stamp0.submitted_utc + ') is not the rules’ sealing day (' + sealedDay + ')');

  /* ------------------------------------------------------------ the code list, the template, the practice draw */
  const codeRel = CW + 'CODE.sha256', codeBuf = rd(codeRel);
  const codeLines = codeBuf.toString('utf8').split('\n').filter(Boolean).map((l) => /^([0-9a-f]{64})  (\S+)$/.exec(l) || die(codeRel + ': a line is not "<sha256>  <path>"'));
  const codeChanged = codeLines.filter((m) => !has(m[2]) || sha(rd(m[2])) !== m[1]).map((m) => m[2]);
  const codeOk = sha(codeBuf) === codeShaRule && codeChanged.length === 0;
  const tplRel = INST + 'self-proposer-prompt.md', tl = rd(tplRel).toString('utf8').split('\n');
  const ti = tl.indexOf('<<<TEMPLATE'), tj = tl.indexOf('TEMPLATE>>>');
  need(ti >= 0 && tj > ti, tplRel + ' has no <<<TEMPLATE … TEMPLATE>>> block');
  const tplSha = sha(tl.slice(ti + 1, tj).join('\n') + '\n'), tplOk = tplSha === tplShaRule;
  const devRel = CW + 'dev.json', DEV = rdj(devRel);
  for (const k of ['dev-A', 'dev-B', 'math500']) need(DEV.sets && DEV.sets[k] && Number.isInteger(DEV.sets[k].n) && sha(rd(DEV.sets[k].file)) === DEV.sets[k].file_sha256, devRel + ': the set ' + k + ' no longer hashes to its recorded value');
  need(DEV.salt === 'weight-edits-dev|2026-11-29|' && says('the Stage 3 rule with the PUBLIC salt `weight-edits-dev\\|2026-11-29\\|`', 'the practice draw’s public salt'), devRel + ': the public salt is not the rules’');
  const drawLine = codeLines.find((m) => m[2] === INST + 'draw_sets.py');
  need(drawLine && drawLine[1] === DEV.script_sha256, devRel + ' was not written by the draw script the code list holds');
  const NA = DEV.sets['dev-A'].n, NB = DEV.sets['dev-B'].n, NM = DEV.sets.math500.n;

  /* ------------------------------------------------------------ the two claims and their bars, from the rules' tables */
  const cond = (id, cuts) => { const c = rowOf(P, '**' + id + '**'); need(c.length === 3, 'the row ' + id + ' is not three cells'); return { id, condition: quote(c[1], null, id), passes_iff: quote(c[2], cuts, id) }; };
  const W = [
    cond('W-a', [[', as Stage 3\'s G2', ' […]']]),
    cond('W-b', [[' (finish reason `stop`, thinking closed, and the answer rule\'s closed braced box: the last `\\boxed` after the first `</think>` followed by `{` whose `}` closes)', ' […]']]),
    cond('W-c1'), cond('W-c2'),
    cond('W-d', [['Stage 3, ', '[…] ']])];
  const E = ['E-a', 'E-b', 'E-c', 'E-d', 'E-e'].map((id) => cond(id));
  const w1 = rowOf(P, 'W1'), w2 = rowOf(P, 'W2');
  need(w1.length === 4 && w2.length === 4, 'the verdict rows W1 and W2 are not four cells');
  const P1 = P.replace(/\s+/g, ' ');   /* prose wraps its lines; a table row is one line and is read from P */
  const num = (re, where) => { const m = re.exec(P) || re.exec(P1); need(m, 'the rules no longer give ' + where); return m[1]; };
  const B = {
    test_n: int(num(/\| \*\*W-a\*\* \| the edit beats the base at S82 on the sealed test-1 set \(n = ([\d,]+)\)/, 'test-1’s size in W-a')),
    gain_points: num(/acc\(base\) ≥ \*\*\+([\d.]+) points\*\*/, 'W-a’s margin'),
    level_look: num(/is \*\*< 0\.05 \/ 5 = ([\d.]+)\*\* AND δ_worst ≥ 0/, 'W-a’s level'),
    level_check: num(/\| \*\*W-c1\*\* \|[^\n]*δ > 0 AND exact one-sided p < \*\*([\d.]+)\*\*/, 'W-c1’s level'),
    ratio: num(/over all 1,000 problems is \*\*≤ ([\d.]+)\*\*/, 'E-b’s ratio'),
    looks: int(num(/There are at most (\d+) looks on test-1: up to 4 W1 looks \(3 agent, 1 self\) and 1 W2 look/, 'the looks on test-1')),
    max_tokens: int(num(/max_tokens ([\d,]+) \(the card's\s+thinking line and its competition-maths length/, 'the answer length of the bar’s settings')),
    grader_drift_percent: int(num(/differ on more than (\d+)% of one arm's answers on one set, the finalist is REFUSED for grader drift\. Math-Verify/, 'the grader-drift rule')),
    replay_days: int(num(/Each has (\d+) days\s+from the invitation/, 'the replayer’s window')),
    fallback: num(/(A fallback replaces the authors only if the authors decline or deliver nothing in\s+time)\./, 'the fallback replayer’s rule') && true,
    family_level: num(/P\(at least one false CERTIFIED\) ≤ ([\d.]+)/, 'the level over all looks'),
  };
  need(int(num(/\| test-1 \| ([\d,]+) \|/, 'test-1’s size')) === B.test_n && int(num(/\| test-2 \| ([\d,]+) \|/, 'test-2’s size')) === B.test_n, 'the two sealed sets are not the size W-a names');
  need(int(num(/on MATH-500's (\d+) eligible problems at S82, the base does not beat the edit/, 'MATH-500’s eligible count in W-c2')) === NM, 'MATH-500’s eligible count in the rules is not the practice record’s');
  need(B.level_look === '0.01' && B.level_check === '0.05' && B.family_level === '0.05' && B.looks === 5, 'the levels are not 0.05 over five looks');
  const caps = {
    agent: int(num(/\| screened on dev-A \(245\) \| ≤ (\d+), R0 included/, 'the agent arm’s cap')),
    agent_round1: int(num(/R0 included \(R0 \+ (\d+) in round 1, \d+ in round 2\)/, 'round 1’s slots')),
    agent_round2: int(num(/R0 included \(R0 \+ \d+ in round 1, (\d+) in round 2\)/, 'round 2’s slots')),
    self: int(num(/in round 2\) \| ≤ (\d+) \(3 in round S1, 2 in round S2\)/, 'the self arm’s cap')),
    confirmed_agent: int(num(/\| confirmed on dev-B \(245\) \| the top (\d+) \| the top 1 \|/, 'the confirmations')),
    finalists_agent: int(num(/\| finalists \(each looked at once on test-1\) \| ≤ (\d+) \| ≤ 1, its best \|/, 'the finalists')),
    finalists_self: 1, efficiency: 1,
    all: int(num(/at most (\d+) candidates of\s+family F0 \(10 in the agent arm, R0 included, and 5 proposed by the model itself\)/, 'the cap on candidates')),
    proposals_per_agent_round1: int(num(/Each proposer reads only the Stage 3 records and proposes up to (\d+) candidates,/, 'round 1’s proposals per agent')),
  };
  need(caps.agent + caps.self === caps.all && 1 + caps.agent_round1 + caps.agent_round2 === caps.agent, 'the caps do not add up');
  need(NA === 245 && NB === 245, 'the practice halves are not the 245 the rules’ tables name');
  const LIN = int(num(/`dt_shift`: `linear_attn\.dt_bias` \(BF16; the (\d+) linear-attention layers\)/, 'the count of linear-attention layers'));
  need(new RegExp('`alog_shift`: `linear_attn\\.A_log` \\(F32; the ' + LIN + ' linear-attention layers\\)').test(P), 'A_log is not in the same ' + LIN + ' layers');
  const R0_TENSORS = int(num(/resolves it to exactly Stage 1's (\d+) tensors/, 'R0’s tensors'));
  const TOUCHABLE = int(num(/All (\d+) touched tensors live in shard 11/, 'the count of tensors the family can touch'));

  /* ------------------------------------------------------------ the paper, by title and number only */
  const arxiv = num(/The authors of arXiv (\d{4}\.\d{5}) are told only after/, 'the paper’s arXiv number');
  const tm = /"([^"]+)" \(arXiv (\d{4}\.\d{5})/.exec(rdj('corpus/qwen-self-rewriting/claims.json').what || '');
  need(tm && tm[2] === arxiv && rdj('corpus/qwen-self-rewriting/PINS.json').paper.arxiv === arxiv, 'the pinned paper is not the one the rules name (arXiv ' + arxiv + ')');
  const paper = { title: tm[1], arxiv };

  /* ------------------------------------------------------------ agent round 1: proposals, admissions, the queue */
  const r1Rel = CW + 'ROUND1-SLOTS.json', R1 = rdj(r1Rel);
  need(Array.isArray(R1.slots) && R1.slots.length === caps.agent_round1 && R1.skipped.length === 0, r1Rel + ' does not hold round 1’s ' + caps.agent_round1 + ' slots');
  need(R1.slots.every((s, i) => s.slot === i + 1 && s.proposer === (i % 2 ? 'astra' : 'claude')), r1Rel + ': the slots do not alternate Claude, Astra');
  need(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(R1.utc), r1Rel + ': no UTC time');
  const props = {};
  for (const who of ['claude', 'astra']) {
    const rel = NOTES + 'round1/' + who + '/work/proposals.json';
    need(sha(rd(rel)) === R1.proposals_sha256[who], rel + ' no longer hashes to the value ' + r1Rel + ' holds');
    const list = rdj(rel);
    need(Array.isArray(list) && list.length >= 1 && list.length <= caps.proposals_per_agent_round1, rel + ' does not hold between 1 and ' + caps.proposals_per_agent_round1 + ' proposals');
    props[who] = list.map((p) => {
      const ck = [NOTES + 'round1/' + who + '/work/' + p.id + '.check.json', NOTES + 'round1/' + who + '/work/' + p.id + '.check.txt'].find(has);
      need(ck, 'no admission check beside the proposal ' + p.id);
      const c = rdj(ck);
      return { id: p.id, verdict: c.verdict, tensors: c.tensors, identity: c.identity };
    });
  }
  const allProps = props.claude.concat(props.astra);
  const proposed = allProps.length, admitted = allProps.filter((p) => p.verdict === 'ADMITTED').length;
  /* A candidate's file holds the proposer's spec and nothing of the desk's (amendment A2): its identity, effect key
     and bytes key are read from ROUND1-SLOTS.json only. The file is checked by its terms, and a slot's file by its
     bytes too: they are the proposer's own (file_sha256). */
  const item = (c, slot) => {
    const candRel = CW + 'candidates/' + c.identity + '.json';
    const cand = rdj(candRel);
    need(/^[0-9a-f]{64}$/.test(c.identity) && /^[0-9a-f]{64}$/.test(c.effect_key) && /^[0-9a-f]{64}$/.test(c.bytes_key), r1Rel + ': ' + c.id + ' lacks an identity, an effect key or a bytes key');
    need(cand.id === c.id && JSON.stringify(cand.terms) === JSON.stringify(c.terms) && cand.family === 'F0' && cand.model && cand.model.repo === 'Qwen/Qwen3.5-27B',
      candRel + ' is not the candidate ' + r1Rel + ' names (its id, terms, family or model differ)');
    need(!c.file_sha256 || sha(rd(candRel)) === c.file_sha256, candRel + ' is not byte for byte the proposer’s file ' + r1Rel + ' records (file_sha256)');
    return { terms: c.terms, title: c.terms.map(termTitle).join(' and '), spec: c.terms.map(termSpec).join(' ; '),
      plain: c.terms.map((t) => termPlain(t, LIN)).join(', and '), identity: c.identity, effect_key: c.effect_key, bytes_key: c.bytes_key, file: candRel, slot };
  };
  need(R1.R0 && R1.R0.id === 'R0' && R1.R0.terms.length === 1 && R1.R0.terms[0].op === 'dt_shift' && R1.R0.terms[0].group === 'ALL' && R1.R0.terms[0].value === '1/2'
    && says('`dt_shift ALL +1/2`', 'R0’s edit'), 'R0 is not the edit the rules name');
  const queue = [{ id: 'base', kind: 'base', slot: null, proposer: null, proposer_name: null, title: 'The unedited model', spec: null, tensors: 0, identity: null, effect_key: null, bytes_key: null, file: null,
    plain: 'Qwen3.5-27B as published. Every edit is compared with it problem by problem, on the same problems and the same random seeds.' }];
  queue.push(Object.assign({ id: 'R0', kind: 'reference', proposer: 'reference', proposer_name: PROPOSER.reference, tensors: R0_TENSORS }, item(R1.R0, null)));
  for (const s of R1.slots) {
    need(sha(rd(s.file)) === s.file_sha256, s.file + ' no longer hashes to the value ' + r1Rel + ' holds');
    const p = allProps.find((x) => x.id === s.id);
    need(p && p.verdict === 'ADMITTED' && p.identity === s.identity && PROPOSER[s.proposer], 'slot ' + s.slot + ' (' + s.id + ') is not an admitted proposal of round 1');
    queue.push(Object.assign({ id: s.id, kind: 'agent', proposer: s.proposer, proposer_name: PROPOSER[s.proposer], rank: s.rank, tensors: p.tensors }, item(s, s.slot)));
  }
  need(R0_TENSORS === LIN, 'R0 does not touch one tensor in each of the ' + LIN + ' linear-attention layers');
  need(JSON.stringify(R1.session_1a_queue.map((x) => x.replace(/ \(.*$/, ''))) === JSON.stringify(queue.map((q) => q.id)), r1Rel + ': session 1a’s queue is not base, R0 and the slots in order');
  const round1 = { at_utc: R1.utc, proposed, admitted, queued: R1.slots.length, not_queued: proposed - R1.slots.length,
    proposers: ['claude', 'astra'].map((w) => ({ id: w, name: PROPOSER[w], proposed: props[w].length, admitted: props[w].filter((p) => p.verdict === 'ADMITTED').length, queued: R1.slots.filter((s) => s.proposer === w).length })),
    same_weights_pairs: (R1.equal_effect_groups || []).length, queue_length: queue.length, file: r1Rel };

  /* ------------------------------------------------------------ files that may not exist yet */
  const SEALED = has(CW + 'SEALED.json') ? rdj(CW + 'SEALED.json') : null;
  const pk = (n) => (SEALED && SEALED.packages && SEALED.packages[n]) || null;
  const drawn = (n) => { const p = pk(n); return !!(p && !SEALED.dry_run && has(CW + p.ciphertext) && sha(rd(CW + p.ciphertext)) === p.ciphertext_sha256 && p.n === B.test_n); };
  need(!SEALED || (drawn('test-1') && drawn('test-2')), CW + 'SEALED.json exists and a package is missing, a dry run, not ' + B.test_n + ' problems, or not the ciphertext it names');
  const sealedStamp = SEALED && has(CW + 'SEALED.json.ots') ? stampOf(CW + 'SEALED.json.ots', sha(rd(CW + 'SEALED.json'))) : null;
  const unlocked = (n) => has(CW + n + '-unlock.json');
  const DEVREC = has('certs/weight-edits-dev.json') ? rdj('certs/weight-edits-dev.json') : null;
  const devS = (k) => !!(DEVREC && DEVREC.sessions && Object.prototype.hasOwnProperty.call(DEVREC.sessions, k));
  const FIN = has(CW + 'FINALISTS.json') ? rdj(CW + 'FINALISTS.json') : null;
  const finStamp = FIN && has(CW + 'FINALISTS.json.ots') ? stampOf(CW + 'FINALISTS.json.ots', sha(rd(CW + 'FINALISTS.json'))) : null;
  const TEST = has('certs/weight-edits-test.json') ? rdj('certs/weight-edits-test.json') : null;
  const rows = TEST && TEST.rows ? Object.entries(TEST.rows) : [];
  const verdictsOf = (k) => rows.filter(([, r]) => r[k] && r[k].verdict).map(([lab, r]) => ({ label: lab, verdict: r[k].verdict }));
  const qual = TEST && TEST.session_3_qualifies ? TEST.session_3_qualifies.order || [] : null;
  /* the sealed test's rows as certs/weight-edits-test.json states them, one per look. Nothing is computed here but the
     percentage of tokens saved, by the rules' own rounding (down); every count must be the same under both graders,
     or the page states none. A verdict of REFUSED carries the one condition the record names ("did not pass: W-a"). */
  const TREC = 'certs/weight-edits-test.json';
  const outcomeRows = rows.map(([lab, r]) => {
    const claim = r.W1 ? 'W1' : r.W2 ? 'W2' : null, V0 = claim && r[claim], w = r.ways && r.ways['test-1'], c = r.counts && r.counts['test-1'], L = r.lengths && r.lengths['test-1'] && r.lengths['test-1'].tokens;
    const conds = r.conditions_W2 || r.conditions || {}, drift = (conds['W-d'] || conds['E-c'] || {}).G1_grader_drift;
    need(V0 && w && c && L && drift && r.integrity && Array.isArray(r.integrity.failed), TREC + ': the row of ' + lab + ' is not the row this file reads');
    for (const k of ['adverse', 'reverse']) need(['up', 'down', 'delta_points', 'H'].every((f) => w['py_' + k][f] === w['js_' + k][f]), TREC + ': the two graders do not give the same ' + k + ' reading for ' + lab);
    for (const arm of ['base', 'edit']) need(c[arm].py.verdicts.CORRECT === c[arm].js.verdicts.CORRECT, TREC + ': the two graders do not count the same correct answers for ' + lab + ' (' + arm + ')');
    const m = /^did not pass: ([A-Z]-[a-z]\d?)$/.exec(V0.why || '');
    need(V0.verdict !== 'REFUSED' || m, TREC + ': the row of ' + lab + ' is REFUSED for a reason this file has no words for: ' + V0.why);
    need(Number.isInteger(L.sum_base) && Number.isInteger(L.sum_edit) && L.sum_base > 0 && L.counts_valid === true, TREC + ': the token counts of ' + lab + ' are not the counts this file reads');
    return { id: lab, claim, verdict: V0.verdict, failed_condition: m ? m[1] : null, integrity_failed: r.integrity.failed.length,
      correct_base: c.base.py.verdicts.CORRECT, correct_edit: c.edit.py.verdicts.CORRECT,
      adverse_up: w.py_adverse.up, adverse_down: w.py_adverse.down, adverse_points: w.py_adverse.delta_points,
      reverse_up: w.py_reverse.up, reverse_down: w.py_reverse.down, reverse_points: w.py_reverse.delta_points, undecided_pairs: w.py_adverse.H,
      graders_differ: Object.values(drift).reduce((x, d) => x + d.differ, 0),
      tokens_base: L.sum_base, tokens_edit: L.sum_edit, fewer_tokens_percent: Number((100n * BigInt(L.sum_base - L.sum_edit)) / BigInt(L.sum_base)) };
  });
  need(!TEST || (outcomeRows.length > 0 && outcomeRows.every((x) => x.correct_base === outcomeRows[0].correct_base && x.tokens_base === outcomeRows[0].tokens_base)), TREC + ': the looks are not paired with one run of the unedited model');
  const outcomeChecks = !TEST ? null : { G0: !!(TEST.G0 && TEST.G0.passed), G2: !!(TEST.G2 && TEST.G2.passed), G2_compared: TEST.G2 ? TEST.G2.compared : null,
    integrity_failed: outcomeRows.reduce((x, r) => x + r.integrity_failed, 0), graders_differ: outcomeRows.reduce((x, r) => x + r.graders_differ, 0) };
  /* a session's run folder is corpus/weight-edits/runs/<session>/ (the desk's pull log lies beside the folders) */
  const runIds = has(CW + 'runs') ? fs.readdirSync(abs(CW + 'runs'), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('.')).map((d) => d.name).sort() : [];
  /* what was billed: corpus/weight-edits/spend.json, once the desk writes it ({ pods: [{ usd, session?, pod? }] }) */
  let spend = { file: null, pods: 0, spent_usd: 0, by_session: {} };
  if (has(CW + 'spend.json')) {
    const SP = rdj(CW + 'spend.json'), list = Array.isArray(SP) ? SP : SP.pods;
    need(Array.isArray(list) && list.every((p) => p && typeof p.usd === 'number' && p.usd >= 0), CW + 'spend.json is not { pods: [{ usd, session }] }: teach this file its shape before the page states a spend');
    const by = {};
    for (const p of list) if (p.session) by[p.session] = Math.round(((by[p.session] || 0) + p.usd) * 100) / 100;
    spend = { file: CW + 'spend.json', pods: list.length, spent_usd: Math.round(list.reduce((a, p) => a + p.usd, 0) * 100) / 100, by_session: by };
  }

  /* ------------------------------------------------------------ the sessions and their ceilings */
  const sessRow = (id) => {
    const m = new RegExp('^\\| ' + id + ' \\| (.+?) \\| ([\\d.]+) \\| ([\\d.]+) \\| \\*\\*US\\$(\\d+)\\*\\*(.*?) \\|$', 'm').exec(P);
    need(m, 'the rules’ session table has no row ' + id);
    return { hours: m[2], estimate_usd: m[3], ceiling_usd: Number(m[4]) };
  };
  /* a ceiling that an amendment states again: session 2's, which the rules require to be re-costed from session 1b's
     timing before its machine is created. Amendment A4's own sentence gives it, in place of the sealed figure. The
     sealed table's figure stays the session's sealed ceiling (ceiling_usd), and the rules' totals are sums of those;
     the ceiling the machine runs under is ceiling_now_usd, the one its manifest must carry. */
  const ceilingNow = (id) => {
    const sealed = sessRow(id).ceiling_usd, a = id === '2' ? AM.find((x) => x.id === 'A4') : null;
    if (!a) return { usd: sealed, by: null };
    const m = /The ceiling:\* US\$(\d+) \([^)]*\), in place of the sealed US\$(\d+)\./.exec(flat(unmd(a.body)));
    need(m && Number(m[2]) === sealed && Number(m[1]) <= sealed, 'amendment ' + a.id + ' does not state session ' + id + '’s ceiling in place of the sealed US$' + sealed);
    return { usd: Number(m[1]), by: a.id };
  };
  const SESS_WHAT = {
    '1a': 'The unedited model on all ' + (NA + NB) + ' practice problems; the paper’s edit and the ' + word(caps.agent_round1) + ' round-1 edits on ' + NA + ' of them.',
    '1b': word(caps.agent_round2)[0].toUpperCase() + word(caps.agent_round2).slice(1) + ' round-2 edits on ' + NA + ' practice problems; the best ' + word(caps.confirmed_agent) + ' agent edits on the other ' + NB + '; one timing run of the unedited model at the test’s settings.',
    '1c': 'The model proposes edits to its own weights, in two rounds; up to ' + word(caps.self) + ' of them on ' + NA + ' practice problems; its best on the other ' + NB + '.',
    2: 'Sealed set 1, ' + B.test_n.toLocaleString('en-US') + ' problems: the unedited model and up to ' + word(B.looks) + ' finalists.',
    3: 'Sealed set 2 and MATH-500’s ' + NM + ' problems: the unedited model and each finalist that passed on sealed set 1.',
  };
  const sessDone = { '1a': devS('1a'), '1b': devS('1b'), '1c': devS('1c'), 2: !!TEST, 3: !!(TEST && TEST.integrity && TEST.integrity.session_3) };

  /* ------------------------------------------------------------ the run folders: a session on its rented machine
     THREE STATES of a session's folder corpus/weight-edits/runs/<id>/, which the desk's pull rewrites every 5 minutes
     while the machine runs:
       running   the folder exists, its _status.json phase is neither "complete" nor "FAILED…", its deadline + 900 s
                 has not passed, and spend.json holds no row for the session. Nothing is billed yet: the page shows
                 the ceiling and never a dollar figure for it.
       ended     spend.json holds the session's row (the desk writes it when the machine is deleted).
       REFUSED   the phase reads complete or FAILED, or the deadline + 900 s has passed, and no spend row exists: the
                 machine is gone or going and the page would state a spend it cannot read.
     What is read from a run folder: the phase, the clock values and the price of _status.json; each arm's status
     word in arms/<label>/outcome.json; and how many answers the machine's client had counted (meta.json's "answers"
     once a set is finished, else the last "done" of metrics.jsonl). NOTHING ELSE: no verdict, no grade, no token
     count, and no byte of any responses.jsonl. A count of answers says nothing about whether one is correct.
     A file the folder gains later (a new arm, a new log) changes nothing here but these counts. */
  const SETN = { 'dev-A': NA, 'dev-B': NB, 'test-1': B.test_n, 'test-2': B.test_n, math500: NM, 'math500-423': NM };
  const isoOf = (epoch) => new Date(Math.round(Number(epoch)) * 1000).toISOString().replace('.000Z', 'Z');
  const armName = (label) => (label === 'base' ? 'the unedited model' : label === 'R0' ? 'R0, the paper’s edit' : 'the edit ' + label);
  const ARM_WORDS = { queued: 'queued', started: 'started', building: 'building the edited weights', loading: 'loading the model', generating: 'generating answers', finished: 'finished generating',
    incomplete: 'stopped before every answer was in', 'not run': 'not run in this session', refused: 'stopped by an integrity check before generating', duplicate: 'not run: it makes the same weights as another edit' };
  const phaseOf = (phase) => {
    if (phase === null) return { current: null, step: null, words: 'the machine has not answered the desk yet' };
    if (phase === 'setup') return { current: null, step: 'setup', words: 'setting up, before any run' };
    if (phase === 'complete') return { current: null, step: 'complete', words: 'the session ran to its end' };
    if (/^FAILED/.test(phase)) return { current: null, step: 'failed', words: 'the session stopped on a failure before its end' };
    const m = /^arm ([^:]+): (building|starting the server|generating|finished)\b/.exec(phase);
    if (m) { const step = { building: 'building', 'starting the server': 'loading', generating: 'generating', finished: 'finished' }[m[2]];
      return { current: m[1], step, words: { building: 'building the edited weights of ' + armName(m[1]), loading: 'loading the model for the run of ' + armName(m[1]), generating: armName(m[1]) + ' is generating answers',
        finished: armName(m[1]) + ' has finished generating, and the next run has not started' }[step] }; }
    return { current: null, step: 'other', words: 'running a step between two runs' };
  };
  const lastDone = (rel) => {   /* the last whole line of a metrics.jsonl: the client's own count of finished answers */
    const lines = rd(rel).toString('utf8').split('\n').filter((l) => l.trim());
    for (let i = lines.length - 1; i >= 0; i--) { try { const d = JSON.parse(lines[i]).done; if (Number.isInteger(d) && d >= 0) return d; } catch (e) { /* a line cut by a pull */ } }
    return 0;
  };
  const runOf = (id) => {
    const dir = CW + 'runs/' + id + '/', manRel = CW + 'sessions/' + id + '.json';
    need(has(manRel), 'a run folder exists for session ' + id + ' and its manifest ' + manRel + ' does not');
    const MAN = rdj(manRel), sr = { ceiling_usd: ceilingNow(id).usd };
    need(MAN.session === id && MAN.cap_usd === sr.ceiling_usd && Array.isArray(MAN.steps), manRel + ': its session, its ceiling (against the rules’ table, or the amendment that states it again) or its steps are not what this file reads');
    const STAT = has(dir + '_status.json') ? rdjLive(dir + '_status.json') : null;
    const STATE = has(dir + '_state.json') ? rdjLive(dir + '_state.json') : null;
    need(!STATE || STATE.manifest_sha256 === sha(rd(manRel)), dir + '_state.json: the machine did not run the manifest ' + manRel + ' as it stands');
    need(!STAT || (STAT.manifest === manRel && Number.isFinite(STAT.pod_start) && Number.isFinite(STAT.deadline) && typeof STAT.price === 'number'), dir + '_status.json is not the status this file reads');
    const phase = STAT ? String(STAT.phase) : null, ph = phaseOf(phase);
    const billed = Object.prototype.hasOwnProperty.call(spend.by_session, id);
    const over = ph.step === 'complete' || ph.step === 'failed', late = !!STAT && Date.now() / 1000 > STAT.deadline + 900;
    need(billed || !(over || late), 'session ' + id + ' has ended (' + (over ? 'its phase reads “' + phase + '”' : 'its deadline plus 900 s has passed') + ') and ' + CW
      + 'spend.json holds no row for it: the page states no spend it cannot read. The desk writes the row when the machine is deleted');
    const arms = MAN.steps.filter((s) => s.type === 'arm').map((s) => {
      const d = dir + 'arms/' + s.label + '/', OC = has(d + 'outcome.json') ? rdjLive(d + 'outcome.json') : null, st = OC ? String(OC.status) : null;
      const cur = !billed && ph.current === s.label;
      const state0 = st === null ? 'queued' : st === 'done' ? 'finished' : st === 'incomplete' ? 'incomplete' : st === 'not_run' || st === 'server_failed' ? 'not run' : st === 'duplicate' ? 'duplicate'
        : /^refused_/.test(st) ? 'refused' : st === 'started' ? (cur && ph.step !== 'finished' ? ph.step : cur ? 'finished' : 'started') : 'started';
      /* once the machine is gone, a run with no outcome did not run, and one that only started did not get every answer in */
      const state = billed && state0 === 'queued' ? 'not run' : billed && ['started', 'building', 'loading', 'generating'].includes(state0) ? 'incomplete' : state0;
      /* a set whose size this file does not know leaves the arm's size unstated (null), never guessed */
      const problems = s.sets.every((k) => Number.isInteger(SETN[k])) ? s.sets.reduce((a, k) => a + SETN[k], 0) : null;
      /* the client's count, set by set; a set with no count in the desk's copy yet adds nothing, and an arm with none at all states none (null), not zero */
      const counts = s.sets.map((k) => {
        const M = has(d + k + '/meta.json') ? rdjLive(d + k + '/meta.json') : null;
        const n = M && M.finished && Number.isInteger(M.answers) ? M.answers : has(d + k + '/metrics.jsonl') ? lastDone(d + k + '/metrics.jsonl') : null;
        need(n === null || !Number.isInteger(SETN[k]) || n <= SETN[k], d + k + ': more answers counted than the set has problems');
        return n; });
      const answers = counts.every((n) => n === null) ? null : counts.reduce((a, n) => a + (n || 0), 0);
      return { id: s.label, name: armName(s.label), sets: s.sets, settings: s.settings, problems, state, state_words: ARM_WORDS[state], answers };
    });
    const watchRel = CW + 'runs/watch-' + id + '.log';
    const pulls = has(watchRel) ? (rd(watchRel).toString('utf8').match(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ(?= pod \S+ phase: )/gm) || []) : [];
    const IDX = has(dir + '_index.json') ? rdjLive(dir + '_index.json') : null;
    const read_utc = pulls.length ? pulls[pulls.length - 1] : IDX && typeof IDX.utc === 'string' ? IDX.utc : STAT && typeof STAT.updated === 'string' ? STAT.updated : null;
    return { id, state: billed ? 'ended' : 'running', manifest: manRel, ceiling_usd: sr.ceiling_usd,
      price_usd_per_hour: STAT ? STAT.price : null, started_utc: STAT ? isoOf(STAT.pod_start) : null, deadline_utc: STAT ? isoOf(STAT.deadline) : null,
      read_utc, phase, phase_words: clean(ph.words, 'a phase in words'), current: billed ? null : ph.current,
      arms, arms_n: arms.length, arms_finished: arms.filter((a) => a.state === 'finished').length,
      problems: arms.every((x) => x.problems !== null) ? arms.reduce((a, x) => a + x.problems, 0) : null, answers: arms.reduce((a, x) => a + (x.answers || 0), 0), arms_counted: arms.filter((x) => x.answers !== null).length };
  };
  const runs = runIds.map(runOf);
  const runById = Object.fromEntries(runs.map((r) => [r.id, r]));
  const isRunning = (id) => !!(runById[id] && runById[id].state === 'running');
  const hasRun = (id) => !!runById[id] || Object.prototype.hasOwnProperty.call(spend.by_session, id);
  for (const id of ['1a', '1b', '1c', '2', '3']) need(!(isRunning(id) && sessDone[id]), 'session ' + id + ' reads as running and as recorded');
  need(runIds.every((id) => ['1a', '1b', '1c', '2', '3'].includes(id)), 'a run folder is named for no session of the rules: ' + runIds.join(', '));
  const sessions = ['1a', '1b', '1c', '2', '3'].map((id) => Object.assign({ id, what: SESS_WHAT[id] }, sessRow(id), { ceiling_now_usd: ceilingNow(id).usd, ceiling_restated_by: ceilingNow(id).by },
    { state: sessDone[id] ? 'recorded' : isRunning(id) ? 'running' : hasRun(id) ? 'ran, not recorded yet' : 'not run', spent_usd: Object.prototype.hasOwnProperty.call(spend.by_session, id) ? spend.by_session[id] : null }));
  const ceil = sessions.map((s) => s.ceiling_usd);
  const costSrc = rd(INST + 'cost.py').toString('utf8');
  need(costSrc.includes(ceil.join(' + ') + ','), INST + 'cost.py does not sum the five ceilings the rules’ table gives (' + ceil.join(' + ') + ')');
  const further = int(num(/\*\*US\$57\*\* \(\+US\$(\d+) each\)/, 'the ceiling of each further finalist in session 3'));
  const budget = {
    dev_stage_ceiling_usd: int(num(/The dev stage \(1a \+ 1b \+ 1c\) costs at most \*\*US\$(\d+)\*\*\./, 'the practice stage’s ceiling')),
    program_ceiling_usd: int(num(/costs at most about \*\*US\$(\d+)\*\*; each further finalist/, 'the program’s ceiling')),
    program_all_five_usd: int(num(/so about US\$(\d+) if all five do/, 'the program’s ceiling with five finalists')),
    per_further_finalist_usd: further,
    spent_usd: spend.spent_usd, machines_recorded: spend.pods, spend_file: spend.file, runs_recorded: runs.length, running: runs.filter((r) => r.state === 'running').length,
    spend_note: (spend.file ? 'the sum of the billed charges in ' + spend.file : runs.length ? 'no charge has been billed yet' : 'no spend file and no run folder exist: no rented machine is recorded for this lane')
      + (runs.some((r) => r.state === 'running') ? '; a rented machine is running, and its charge is recorded when it is deleted' : ''),
  };
  need(budget.dev_stage_ceiling_usd === ceil[0] + ceil[1] + ceil[2] && budget.program_ceiling_usd === ceil.reduce((a, b) => a + b, 0) && budget.program_all_five_usd === budget.program_ceiling_usd + (B.looks - 1) * further,
    'the rules’ totals are not the sums of the session ceilings');

  /* ------------------------------------------------------------ what is sealed: one row per sealed thing */
  const stampNote = (st, subj = 'Its OpenTimestamps proof') => (st.state === 'bitcoin'
    ? subj + ' names Bitcoin block ' + st.bitcoin_block + '. The block’s own time is not read here.'
    : subj + ' was submitted to ' + word(st.calendars_n) + ' calendar servers' + (st.submitted_utc ? ' at ' + hm(st.submitted_utc) + ' on ' + dayWords(st.submitted_utc) + ', by the calendars’ own clocks' : '')
      + '. The proof file holds no Bitcoin block yet, so today it shows only that the calendars received the file’s hash. Bitcoin confirmation: pending.');
  const listWords = (xs) => (xs.length <= 1 ? xs.join('') : xs.slice(0, -1).join(', ') + ' and ' + xs[xs.length - 1]);
  const amWords = (k) => 'amendment' + (k === 1 ? ' ' : 's ') + listWords(AM.slice(0, k).map((a) => a.id));
  const firstRun = runs.map((r) => r.started_utc).filter(Boolean).sort()[0] || null;
  says('Each unlock decrypts one package only: test-1 after the freeze, test-2 after test-1\'s rows are recorded.', 'the order of the unlocks');
  need(!SEALED || /each set and its salt form one package, encrypted with its own passphrase/.test(SEALED.what || ''), CW + 'SEALED.json no longer says each set is a package under its own passphrase');
  need(!SEALED || (typeof SEALED.sealed_utc === 'string' && !Number.isNaN(Date.parse(SEALED.sealed_utc))), CW + 'SEALED.json gives no time of the draw');
  const sealed = [
    { id: 'rules', state: 'sealed', what: 'The rules as sealed',
      title: 'The rules as sealed on ' + dayWords(sealedDay) + ' by a public commit: ' + stampWords(stamp0),
      note: 'Kept byte for byte in a file of their own, and the rules file of today still begins with the same bytes' + (AM.length ? '; ' + word(AM.length) + ' dated amendment' + (AM.length === 1 ? ' follows' : 's follow') + ' them there' : '') + '. '
        + stampNote(stamp0) + ' The file states that, at sealing, no edit beyond the paper’s existed, no test set was drawn and no machine had been rented.',
      file: sealedRel, sha256: stamp0.digest, stamp: stamp0 },
  ].concat(midStamps.map((s) => ({ id: 'rules-with-' + s.id, state: 'stamped', what: 'The rules with ' + amWords(s.k),
    title: 'The rules with ' + amWords(s.k) + ': ' + stampWords(s.stamp),
    note: 'This proof stamps the rules file up to the end of amendment ' + s.id + ': the sealed rules followed by ' + amWords(s.k) + '. No separate copy of those bytes is kept; the head of today’s rules file that ends there hashes to the proof’s digest. ' + stampNote(s.stamp, 'The proof'),
    file: s.rel, sha256: s.stamp.digest, stamp: s.stamp })), AM.length ? [{ id: 'rules-current', state: 'stamped', what: 'The rules as they stand',
    title: 'The rules as they stand today, with ' + amWords(AM.length) + ': ' + stampWords(stampNow),
    note: 'The rules file as it stands hashes to the digest in its OpenTimestamps proof. ' + stampNote(stampNow, 'The proof'),
    file: preRel, sha256: preSha, stamp: stampNow }] : [], [
    { id: 'code', state: codeOk ? 'sealed' : 'changed', what: 'The code',
      title: codeOk ? 'The code: ' + codeLines.length + ' files listed by hash; the list’s own hash is written in the rules' : 'The code: the list no longer matches the hash written in the rules',
      note: codeOk ? 'All ' + codeLines.length + ' listed files hash to their listed values today, and the list hashes to the value in the rules’ sealing line. The stamp covers the list through that line; the list has no stamp of its own.'
        : 'The list’s hash is ' + (sha(codeBuf) === codeShaRule ? 'still the rules’' : 'not the one in the rules’ sealing line') + '; ' + codeChanged.length + ' listed file(s) no longer hash to their listed values. An amendment must say why.',
      file: codeRel, sha256: sha(codeBuf), files: codeLines.length, files_unchanged: codeLines.length - codeChanged.length, stamp: null },
    { id: 'template', state: tplOk ? 'sealed' : 'changed', what: 'The model’s own prompt',
      title: tplOk ? 'The prompt the model gets when it proposes edits to itself: its hash is written in the rules' : 'The prompt template no longer matches the hash written in the rules',
      note: tplOk ? 'The template’s text hashes to the value in the rules’ sealing line, so its wording was fixed before the model was asked anything. The stamp covers it through that line.' : 'The template’s text hashes to another value than the rules’ sealing line holds. An amendment must say why.',
      file: tplRel, sha256: tplSha, stamp: null },
    { id: 'practice', state: 'sealed', what: 'The practice problems',
      title: 'The practice problems: ' + (NA + NB) + ' drawn with a public salt and committed with the rules; the rules name the file, not its hash',
      note: 'Two halves of ' + NA + ' and ' + NB + ' problems, and MATH-500’s ' + NM + ' eligible problems; the three files hash to the values the draw’s record holds. What fixes this record is the public commit that sealed the rules. The rules’ sealing line names the file without a hash, so the stamp does not cover its bytes.',
      file: devRel, sha256: sha(rd(devRel)), stamp: null },
  ]).concat(['test-1', 'test-2'].map((n, i) => {
    const p = pk(n), nm = 'Sealed test set ' + (i + 1);
    if (!p) return { id: n, state: 'not drawn yet', what: nm, title: nm + ': not drawn yet',
      note: 'Not drawn yet. It will be ' + B.test_n.toLocaleString('en-US') + ' problems drawn with a secret random salt, encrypted before anything is written to disk, and published only as hashes until its unlock' + (i ? ', after sealed set 1’s results are recorded.' : ', after the finalists are frozen.'),
      file: null, sha256: null, stamp: null };
    const st = sealedStamp, open = unlocked(n), at = SEALED.sealed_utc;
    /* amendment A1's clause, in the order the records give: the salt was fixed after A1 and before any machine of the lane started */
    const a1 = AM[0] || null, afterA1 = !!a1 && Date.parse(a1.at_utc) < Date.parse(at), beforeRuns = !firstRun || Date.parse(at) < Date.parse(firstRun);
    const order = !beforeRuns ? '' : ' By these records the draw came ' + (afterA1 ? 'after amendment ' + a1.id + ' (' + hm(a1.at_utc) + ') and ' : '')
      + (firstRun ? 'before the start of the lane’s earliest rented machine (' + hm(firstRun) + ' on ' + dayWords(firstRun) + ')' : 'while no rented machine is recorded for this lane')
      + ': the salt was fixed before any edit was evaluated and before any test answer. Only our custody excludes a run made elsewhere and not recorded.';
    return { id: n, state: open ? 'unlocked' : 'sealed', what: nm,
      title: nm + ': ' + (open ? 'drawn, sealed, and now unlocked and public' : 'drawn and encrypted on ' + dayWords(at) + ', not opened; only its hashes are public') + (st ? '; ' + stampWords(st) : '; no timestamp proof beside its record yet'),
      note: (i === 0
        ? p.n.toLocaleString('en-US') + ' problems. The record of the draw gives its time as ' + hm(at) + ' on ' + dayWords(at) + ' and holds hashes and counts only: no problem, no class mix, no salt. The encrypted package in the repository hashes to the value the record holds. '
          + (st ? stampNote(st, 'The record’s OpenTimestamps proof') : 'The record has no timestamp proof beside it yet.') + order + (open ? '' : ' The package is opened only after the finalists are frozen.')
        : p.n.toLocaleString('en-US') + ' problems, in the same record as set 1 and under the same timestamp proof' + (st ? (st.state === 'bitcoin' ? ', which names Bitcoin block ' + st.bitcoin_block : ' (Bitcoin confirmation: pending)') : ', which does not exist yet')
          + '. It is a package of its own, encrypted under its own passphrase, and it hashes to the value the record holds.' + (open ? '' : ' It is opened only after set 1’s results are recorded.'))
        + (open ? ' Its unlock record lists every file published at the unlock.' : ''),
      file: CW + p.ciphertext, sha256: p.ciphertext_sha256, stamp: st };
  }));
  for (const r of sealed) { clean(r.title, 'a sealed row’s title'); clean(r.note, 'a sealed row’s note'); }
  const sealed_counts = { all: sealed.length, sealed: sealed.filter((r) => r.state === 'sealed' || r.state === 'unlocked').length, stamped: sealed.filter((r) => r.state === 'stamped').length, not_drawn: sealed.filter((r) => r.state === 'not drawn yet').length, changed: sealed.filter((r) => r.state === 'changed').length };

  /* ------------------------------------------------------------ the stages and their standing today */
  const anyX = verdictsOf('X1').concat(verdictsOf('X2')).some((v) => v.verdict === 'CERTIFIED' || v.verdict === 'REFUTED');
  const ended = qual !== null && qual.length === 0;   /* sealed set 1 is recorded and no finalist goes on */
  /* a session on its machine, in words that do not move with each pull (the moving part is the runs block) */
  const runWords = (id) => { const r = runById[id]; return 'one rented GPU' + (r.started_utc ? ', started at ' + hm(r.started_utc) + ' on ' + dayWords(r.started_utc) : '')
    + (r.deadline_utc ? '; it stops itself by ' + hm(r.deadline_utc) + ' on ' + dayWords(r.deadline_utc) + ' at the latest' : '') + '. Nothing it produces is graded until the session has ended'; };
  const sessWaits = (id, before) => (hasRun(id) ? 'its record: the machine is deleted and its charge recorded; the answers are graded at the desk, then the session’s record is written' : before);
  const ST = [
    { id: 'propose', band: 'paper', title: 'Propose', kind: 'computed', kind_why: 'a proposal is a claim an AI agent made; nothing has decided it',
      done: proposed > 0, tile: proposed + ' edits, ' + round1.proposers.length + ' AI agents',
      plain: 'Two AI agents, Claude and GPT-6.2 Astra, each proposed up to ' + word(caps.proposals_per_agent_round1) + ' edits from the declared family, working from the same brief. Round 1 gave ' + word(proposed) + '. A second agent round and two rounds by the model itself come later.',
      waits: 'the agents’ proposals', evidence: [r1Rel, NOTES + 'round1/claude/work/proposals.json', NOTES + 'round1/astra/work/proposals.json'] },
    { id: 'admit', band: 'paper', title: 'Admit', kind: 'decided', kind_why: 'the family check answers ADMITTED or REFUSED for any input, by exact rules',
      done: proposed > 0 && allProps.every((p) => p.verdict === 'ADMITTED' || p.verdict === 'REFUSED'), tile: admitted + ' of ' + proposed + ' in the family',
      plain: 'A checker answers ADMITTED or REFUSED for every proposal: only shifts and scalings of a few small tensors, with values from a fixed grid, are inside the family. ' + (admitted === proposed ? 'All ' + word(proposed) + ' were admitted.' : word(admitted) + ' of ' + word(proposed) + ' were admitted.'),
      waits: 'the family check', evidence: [r1Rel] },
    { id: 'queue', band: 'paper', title: 'Queue', kind: 'chosen', kind_why: 'the slots are filled by a fixed alternation, not by any measurement',
      done: R1.slots.length === caps.agent_round1, tile: R1.slots.length + ' edits + base + R0',
      plain: 'Slots are filled by a fixed rule, alternating between the two agents in the order each ranked its own proposals, never by judgement. ' + word(R1.slots.length)[0].toUpperCase() + word(R1.slots.length).slice(1) + ' edits are queued beside the unedited model and R0, the edit published in the paper.',
      waits: 'the slot rule', evidence: [r1Rel] },
    { id: 'screen-1a', band: 'practice', session: '1a', title: 'Practice run 1a', kind: 'computed', kind_why: 'practice numbers are computed and decide nothing',
      done: sessDone['1a'], running: isRunning('1a'), tile: queue.length + ' runs, cap US$' + ceil[0],
      plain: 'The queue runs on ' + NA + ' public practice problems, on one rented GPU; the unedited model answers all ' + (NA + NB) + '. Practice numbers only choose which edits go on; none of them is ever reported as a gain.',
      waits: !SEALED ? 'the two sealed test sets, which are not drawn yet: their hashes are committed before any machine is rented'
        : sessWaits('1a', 'its rented machine: the test sets are sealed and nothing of the session is recorded yet'),
      evidence: ['certs/weight-edits-dev.json'] },
    { id: 'screen-1b', band: 'practice', session: '1b', title: 'Practice run 1b', kind: 'computed', kind_why: 'practice numbers are computed and decide nothing',
      done: sessDone['1b'], running: isRunning('1b'), tile: 'round 2, cap US$' + ceil[1],
      plain: 'The agents read round 1’s practice results and propose again; ' + word(caps.agent_round2) + ' more edits are queued. Those run on the same ' + NA + ' problems, and the best ' + word(caps.confirmed_agent) + ' agent edits run on the other ' + NB + '.',
      waits: sessWaits('1b', 'the agents’ second round of proposals, then its rented machine'), evidence: ['certs/weight-edits-dev.json'] },
    { id: 'screen-1c', band: 'practice', session: '1c', title: 'Practice run 1c', kind: 'computed', kind_why: 'practice numbers are computed and decide nothing',
      done: sessDone['1c'], running: isRunning('1c'), tile: 'self-edits, cap US$' + ceil[2],
      plain: 'The unedited model is shown the same practice results and proposes edits to its own weights, in two rounds. Up to ' + word(caps.self) + ' of them are screened like any other edit.',
      waits: sessWaits('1c', 'the agents’ second round of proposals, committed before it starts, then its rented machine'), evidence: ['certs/weight-edits-dev.json'] },
    { id: 'freeze', band: 'practice', title: 'Freeze finalists', kind: 'chosen', kind_why: 'the finalists are picked by a fixed rule on practice numbers, which decide nothing',
      done: !!FIN, tile: 'at most ' + B.looks + ' finalists',
      plain: 'A fixed rule picks at most ' + word(caps.finalists_agent) + ' agent edits and ' + word(caps.finalists_self) + ' of the model’s own for the accuracy claim, and at most ' + word(caps.efficiency) + ' edit for the token claim. The list is committed and stamped before any sealed problem is opened, and is never changed.',
      waits: 'the finalists’ list, committed and stamped', evidence: [CW + 'FINALISTS.json'] },
    { id: 'test', band: 'test', session: '2', title: 'Sealed set 1', kind: 'decided', kind_why: 'exact tests on sealed problems, by two graders that share no code',
      done: !!TEST, running: isRunning('2'), tile: 'session 2, cap US$' + ceilingNow('2').usd,
      plain: 'Sealed set 1 is unlocked and each finalist is compared with the unedited model once, on ' + B.test_n.toLocaleString('en-US') + ' problems nobody has seen. This is where the two claims are decided.',
      waits: sessWaits('2', unlocked('test-1') ? 'its rented machine and its record: sealed set 1 is unlocked' : 'the unlock of sealed set 1, then its rented machine'), evidence: ['certs/weight-edits-test.json'] },
    { id: 'confirm', band: 'test', session: '3', title: 'Sealed set 2', kind: 'decided', kind_why: 'exact tests on a second sealed draw and on a second benchmark',
      done: sessDone[3], running: isRunning('3'), tile: 'session 3, cap US$' + ceil[4],
      plain: 'A finalist that passed on set 1 must hold on a second sealed set of ' + B.test_n.toLocaleString('en-US') + ' problems and show no significant loss on MATH-500’s ' + NM + ' problems.',
      waits: sessWaits('3', 'the unlock of sealed set 2, then its rented machine'), evidence: ['certs/weight-edits-test.json'] },
    { id: 'replay', band: 'test', title: 'Outside replay', kind: 'decided', kind_why: 'an outside party’s own answers, graded by the same two graders with exact tests',
      done: anyX, tile: 'on their own machines',
      /* the fallback replayer is whoever FINALISTS.json names second; the freeze of 3 Dec names nobody (amendment A4) */
      plain: 'The paper’s authors are invited to run the frozen edit and the unedited model on the same problems and seeds, on their own machines. Each invited party has ' + B.replay_days + ' days; '
        + (FIN && !(FIN.replayer_order || []).slice(1).some(Boolean)
          ? 'no other replayer is named in the frozen list, so if the authors decline or deliver nothing in time, no replay exists. '
          : 'if the authors decline or deliver nothing in time, one named outside replayer is asked. ')
        + 'Until a replay agrees, the words are “passes our bar, not yet replayed”.',
      waits: 'an outside party’s own run of the frozen edit', evidence: ['certs/weight-edits-test.json'] },
  ];
  let seenOpen = false;
  const stages = ST.map((s, i) => {
    let state, waits_on = null, runs_on = null;
    if (s.done) state = 'done';
    else if (ended && (s.id === 'confirm' || s.id === 'replay')) state = 'not needed';
    else if (s.running) { state = 'running'; runs_on = runWords(s.session); seenOpen = true; }
    else if (!seenOpen) { state = 'waiting'; waits_on = s.waits; seenOpen = true; } else state = 'not started';
    need(state !== 'done' || s.evidence.every(has), 'the stage ' + s.id + ' reads as done and a file that records it is missing');
    return { id: s.id, n: i + 1, band: s.band, session: s.session || null, title: s.title, tile: s.tile, plain: clean(s.plain, 'the stage ' + s.id), kind: s.kind, kind_why: s.kind_why,
      state, waits_on: waits_on ? clean(waits_on, 'what ' + s.id + ' waits on') : null, runs_on: runs_on ? clean(runs_on, 'what ' + s.id + ' runs on') : null, evidence: s.evidence };
  });
  need(stages.every((s, i) => s.state !== 'done' || stages.slice(0, i).every((t) => t.state === 'done' || (s.id === 'screen-1c' && t.id === 'screen-1b')) || s.band === 'paper'),
    'a stage reads as done before an earlier one: ' + stages.map((s) => s.id + ' ' + s.state).join(', '));
  const cnt = (st) => stages.filter((s) => s.state === st).length;
  const nowS = stages.find((s) => s.state === 'running') || stages.find((s) => s.state === 'waiting') || null;
  const now = nowS ? { stage: nowS.id, n: nowS.n, title: nowS.title, state: nowS.state, waits_on: nowS.waits_on, runs_on: nowS.runs_on } : { stage: 'closed', n: null, title: 'Every stage is recorded or not needed', state: 'done', waits_on: null, runs_on: null };

  /* ------------------------------------------------------------ the endings */
  const w1v = verdictsOf('W1'), w2v = verdictsOf('W2');
  const reached = !TEST ? null : w1v.some((v) => v.verdict === 'CERTIFIED') ? 'accuracy' : w2v.some((v) => v.verdict === 'CERTIFIED') ? 'tokens' : 'null';
  const words = {
    w1_label: quote(w1[0].replace(/^W1 /, ''), null, 'W1’s label').replace(/^"|"$/g, ''),
    w2_label: quote(w2[0].replace(/^W2 /, ''), null, 'W2’s label').replace(/^"|"$/g, ''),
    w1_passed: says('W1 CERTIFIED and X1 not yet: "passes our bar, not yet replayed".', 'W1’s public words').replace(/^.*: "|"\.$/g, ''),
    w1_replayed: says('Both CERTIFIED: "works", with the settings, the model and the gaps above in the same sentence.', 'the word "works"') && 'works',
    not_passed: says('Anything else: "did not pass", with the failed condition named.', 'the words for a miss') && 'did not pass',
    w2_passed: says('"N% fewer tokens on our 1,000 test problems, with no significant loss of accuracy, at these settings; not yet replayed"', 'W2’s public words').replace(/^"|"$/g, ''),
    w2_never: says('Never "as accurate". Never "cheaper" or "faster".', 'the words W2 never uses'),
    null_published: says('Every finalist\'s test-1 row is published with its verdict and numbers, and so is every dev-screened candidate. No result is dropped. "Did not pass" is a result.', 'the published null'),
    null_meaning: says('"Did not pass" means "not shown at this size". It never means "no effect".', 'what a miss means'),
    records_pushed: says('Every record is pushed whatever it says.', 'the push rule'),
    claimant: says('Every rule below is written so that someone who does not trust us can check what we did', 'the claimant’s sentence') + '.',
    n_rule: says('rounded down, never up', 'how N is rounded'),
    totals_exclude: says('They exclude failed or replacement pods, raised ceilings and any replay we pay for', 'what the totals leave out'),
    session2_restated: says('Session 2 is re-costed by `cost.py` from 1b\'s measured S82 calibration', 'session 2’s re-costing'),
    reads_finalists: says('reads FINALISTS.json before test-1 is unlocked', 'the second reading before the unlock'),
    no_dev_gain: says('No dev number is ever reported as a gain.', 'the practice numbers’ standing'),
    w1_refuted: quote(w1[2], null, 'W1’s REFUTED rule'), w2_refuted: quote(w2[2], null, 'W2’s REFUTED rule'),
  };
  for (const [k, v] of Object.entries(words)) clean(v, 'the rules’ words (' + k + ')');
  const NC = [
    ['Only one model, one revision, one engine.', 'An edit that passes here is not shown to work under another engine, another dtype (fp8, int4), another GPU, or another revision of the base.'],
    ['Only mathematics with numeric answers.', 'An edit that passes is "better at these maths problems at these settings". It is not shown to be "a better model".'],
    ['A search that finds nothing proves nothing about edits in general.', 'It shows that at most 15 candidates of family F0 (10 in the agent arm, R0 included, and 5 proposed by the model itself) did not clear the bar.'],
    ['This is not a test of the paper.', 'It does not ask whether a model can diagnose itself. It asks whether any edit in a declared family beats the unedited base at the model card\'s recommended settings, held fixed.'],
    ['The second claim (W2) counts tokens, not money or time.', '"N% fewer tokens" is never written as "N% cheaper" or "N% faster".'],
    ['"No significant loss" is not "as accurate".', 'W2\'s accuracy conditions are checks for harm.'],
    ['The dev set is open, and the proposers are not blind to it.', 'Only the sealed test decides anything.'],
    ['Contamination is not excluded.', 'Qwen3.5 may have been trained on DeepScaleR or MATH-500; the comparison is paired, but an edit can change how much memorised material is recalled, so a gain is a gain on these public problems.'],
    ['One proposer shares a model family with the desk.', 'Claude is a proposer, and Claude also runs the desk. Astra is from another family. The judge is code (two graders that share no code, exact tests), not a model.'],
    ['Custody is ours.', 'Nothing here proves that we did not look at a test set early, draw a set more than once and keep one, run a pod we did not record, or run the model elsewhere (another provider, another machine).'],
  ].map(([lead, text]) => ({ lead: clean(says('**' + lead + '**', 'a limit’s lead'), 'a limit’s lead'), text: clean(says(text, 'a limit'), 'a limit') }));

  /* ------------------------------------------------------------ who checked the rules */
  const rtRel = NOTES + 'RED-TEAM-ANSWERS.md', RT = rd(rtRel).toString('utf8');
  const sec1 = RT.slice(RT.indexOf('## One row per finding'), RT.indexOf('## The BLOCKER and MAJOR findings')), sec2 = RT.slice(RT.indexOf('## Round 2'));
  const rows1 = (sec1.match(/^\| A\d+-\d+ \|/gm) || []).length, rows2 = (sec2.match(/^\| B\d+-\d+ \|/gm) || []).length;
  const f1 = /The report: GPT-6\.2 Astra, (\d+ \w+ \d{4}), (\d+) findings/.exec(RT), f2 = /REPORT-2\.md` \((\d+) new findings/.exec(RT);
  const dv = /Desk verdicts: (\d+) CONFIRMED, (\d+) PARTLY, (\d+) NOT CONFIRMED/.exec(RT);
  need(f1 && f2 && dv && rows1 === Number(f1[2]) && rows2 === Number(f2[1]) && Number(dv[1]) + Number(dv[2]) + Number(dv[3]) === rows1,
    rtRel + ': the answer rows (' + rows1 + ', ' + rows2 + ') are not one per finding of the two rounds');
  need(new RegExp('Red-teamed by GPT-6\\.2 Astra on 1 Dec 2026 \\(' + f1[2] + ' findings').test(P), 'the rules do not name the red-team’s ' + f1[2] + ' findings');
  const sealedAfter = /It is sealed with these rules after the Astra red-team|sealed with these rules after the Astra red-team/.test(PF);
  need(sealedAfter, 'the rules no longer say the template was sealed after the red-team');
  const redteam = { reader: 'GPT-6.2 Astra', on: f1[1],
    rounds: [
      { n: 1, findings: rows1, answered: rows1, confirmed: Number(dv[1]), partly: Number(dv[2]), not_confirmed: Number(dv[3]), report: NOTES + 'astra-redteam/work/REPORT.md' },
      { n: 2, findings: rows2, answered: rows2, report: NOTES + 'astra-redteam/work/REPORT-2.md' }],
    findings: rows1 + rows2, answers: rtRel, before: NOTES + 'PREREG-draft-v1-before-redteam.md',
    checks: ['V1-areas-1-2.md', 'V2-areas-3-4-7-8.md', 'V3-areas-5-6-9.md', 'R2-rules.md', 'R2-code-fixes.md'].map((f) => NOTES + 'astra-redteam/desk/' + f) };
  for (const f of [redteam.rounds[0].report, redteam.rounds[1].report, redteam.before].concat(redteam.checks)) need(has(f), 'a red-team file is gone: ' + f);

  /* ------------------------------------------------------------ the amendments, in plain words
     Each sentence is ours and stands on needles that must still be in that amendment's own text (whitespace, bold and
     code marks ignored). An amendment this file has no words for yet is listed by its number and time, with the rules
     as the place to read it: the page never paraphrases what nobody has checked against the text. */
  const AMPLAIN = {
    A1: { title: 'Edits had been proposed before the test sets’ salt was fixed', parts: [
      ['The rules said that the sealed sets’ timestamp would prove the salt was fixed before any edit other than the paper’s existed.',
        'proves the salt was fixed before any candidate other than R0 existed and before any test answer'],
      ['That did not hold. The twelve edits of agent round 1 were proposed and committed on 1 December, as definitions only and at no cost, before the sealed draw was made.',
        'Agent round 1 was run at US$0', 'twelve candidate definitions', 'The sealed draw had not been made then', 'exist as definitions only'],
      ['What holds instead, for every public sentence about this lane: the salt was fixed before any edit was evaluated and before any test answer.',
        'the timestamp proves the salt was fixed before any candidate was EVALUATED and before any test answer'],
      ['What it weakens: whoever draws the sets could now also have read the twelve definitions. A definition carries no result on any problem, and our custody is still the only thing that excludes a chosen draw.',
        '"What is public" now also includes the terms of the twelve round-1 definitions', 'A definition carries no result on any problem', 'still the only thing that excludes a chosen draw'],
      ['The bar, the levels, the sets’ construction, the ceilings and the code are unchanged. The error was the desk’s.',
        'the bar, the levels, the readings, the sets\' construction, the order of the looks, the ceilings, the code', 'The error is the desk\'s.']] },
    A2: { title: 'The edit files as the machine reads them, and where the account balance is read', parts: [
      ['On 1 December the desk wrote the six files of session 1a’s queue with four fields of its own beside each proposer’s edit. The admission check refuses a file with an unknown field, so the rented machine would have refused all six edits.',
        'Beside each proposer\'s spec it added four fields of its own', 'refuses a spec with an unknown field', 'would have refused all six candidates at the build'],
      ['The desk found it on 2 December, before any machine was rented. Each of the five slots’ files is now the proposer’s own file, byte for byte, and the file of the paper’s edit is the 1 December file without the four fields. Every edit’s terms, identity and keys are unchanged, and so is the code. The error was the desk’s.',
        'The desk found it on 2 December, before any pod', 'is now the proposer\'s own file, byte for byte', 'R0\'s file is the 1 December file without the four fields', 'every candidate\'s terms, identity, effect key and bytes key', 'CODE.sha256 is unchanged', 'The error is the desk\'s'],
      ['Session 1a’s list of earlier proposals is empty: nothing was screened before it, and the slot rule had already left out the one proposal that makes the same weights as another.',
        'Its screened and proposals lists are empty', 'Nothing was screened before 1a', 'The slot rule already left out round 1\'s equal-effect proposal'],
      ['The rules say the desk reads the account balance at every pull, every 5 minutes. The desk’s pull loop holds no credential of the provider, so the balance is read each time the loop hands back: when the run in progress changes, and at least every 30 minutes. The threshold is unchanged, and so is the machine’s own deadline, which holds the ceiling whatever the desk does.',
        'the desk reads the RunPod balance at every pull, every 5 minutes', 'holds no RunPod credential', 'when the arm in the pod\'s phase changes, and at least every 30 minutes', 'The threshold is unchanged', 'and so is the pod\'s own deadline, which holds the ceiling whatever the desk does'],
      ['Before the machine was rented, the session’s own script ran at the desk from start to seal on the session’s real list of runs, against stand-ins and at no cost. That says nothing about the engine or the host, which run only on the rented machine.',
        'ran at the desk from start to seal on session 1a\'s real manifest, against stand-ins', 'What was checked before the create, at US$0', 'This proves nothing about the engine, torch or the host']] },
    A3: { title: 'How a slot is filled when both agents propose the same edit, and the hourly price', parts: [
      ['In round 2 both agents ranked the same edit. The rule’s sentence on filling slots can be read two ways at that point: slots 1 to 3 are the same either way, and slot 4 differs.',
        'In round 2 both proposers ranked the same edit', 'The sentence admits two readings at that point', 'Slots 1 to 3 are the same; slot 4 differs'],
      ['The reading applied keeps the slots alternating between the two agents: a duplicate’s slot goes to the same agent’s next edit, which gives each agent two slots. The desk that applies the rule is itself a Claude, and of the two readings it took the one that does not favour Claude’s list. It decided this after both agents had reported and before any second-round edit was evaluated.',
        'the slots alternate between the two proposers', 'two slots for each proposer', 'the desk that applies the rule is itself a Claude: of two readings it takes the one that does not favour Claude\'s list', 'after both proposers had reported and before any round-2 candidate was evaluated'],
      ['The provider bills the machine’s disk beside the listed GPU price, so a deadline computed from the listed price could let the bill pass a ceiling by about 0.4%. From session 1b on, the deadline is computed from the listed price plus the disk’s hourly charge. The ceilings are unchanged and now hold in billed dollars.',
        'RunPod bills the pod\'s 160 GB of container disk beside the catalog\'s GPU price', 'by about 0.4%', 'PRICE_PER_HOUR is the catalog price plus the disk\'s hourly charge', 'are unchanged and now hold in billed dollars'],
      ['Session 1b’s list of earlier proposals is empty for the reason given for session 1a: an edit proposed in round 1 and not screened may be proposed again. Its list of screened edits holds the six of session 1a, and a duplicate of one of those is refused.',
        'Session 1b\'s manifest names no earlier proposal', 'and not screened may be proposed again in round 2', 'holds the six candidates of session 1a', 'duplicates of those are refused'],
      ['Before the machine was rented, session 1b’s list of runs ran at the desk from start to seal against the same stand-ins, at no cost. The stand-in’s answers are not the model’s, so this says nothing about any edit.',
        'Session 1b\'s manifest ran at the desk from start to seal', 'answers are not the model\'s', 'this says nothing about any edit']] },
    A4: { title: 'No outside replayer is named, and session 2’s ceiling', parts: [
      ['The rules ask for a replayer order fixed before the sealed test is unlocked: the paper’s authors, then one named outside replayer as a fallback. We decided on 3 December not to name an outside replayer; the frozen list carries the paper’s authors and no second name.',
        'the paper\'s authors, then one named outside replayer', 'The operator decided on 3 December 2026 not to name an outside replayer', 'FINALISTS.json is frozen with the replayer order "the paper\'s authors" and no second name'],
      ['It weakens only our own claim. There is no fallback: a result can be called replayed only on a replay by the paper’s authors. If they decline or deliver nothing in their 30 days, no replay exists, the words stay “passes our bar, not yet replayed”, and the word “works” is not used.',
        'it weakens only our own claim', 'There is no fallback', 'can be CERTIFIED only by a replay from the paper\'s authors', 'the word "works" is not used'],
      ['The rules require the ceiling of session 2, the session that runs sealed set 1, to be re-stated from a measured run before the session is rented. Measured: the unedited model answered 245 practice problems at the judging length in 2,985.2 seconds, with none cut.',
        'session 2 is re-costed from session 1b\'s measured S82 calibration', '245 answers in 2,985.2 s, none cut at 81,920 tokens'],
      ['The session holds four runs of 1,000 problems: the unedited model and the three frozen edits, three looks at the sealed problems in all. The level of each look is not moved because fewer looks are used. Its ceiling is US$51, in place of the sealed US$110.',
        'Four arms, three looks on test-1', 'the level per look is not moved because fewer looks are used', 'US$51', 'in place of the sealed US$110']] },
    A5: { title: 'What the second reader found in the frozen list', parts: [
      ['Before sealed set 1 was unlocked, a reader from another model family, GPT-6.2 Astra, read the frozen list of finalists, as the rules require. It graded all 5,390 practice answers again with both graders and derived the same finalists, the same order and the same looks. It reported 18 findings, two of them blockers. Each has an answer, and this amendment states what they change. No finalist, order, look, level or set changes.',
        'A reader from another model family (GPT-6.2 Astra) read FINALISTS.json on 3 December', '18 findings (2 blockers, 6 major, 8 minor, 2 notes)', 'It re-graded all 5,390 practice answers with both graders', 'they are as frozen', 'Nothing here changes a finalist, the order, a look, a level or a set'],
      ['Two sentences of the rules on session 3 could not both hold, and the session’s planner would have accepted a list holding only some of the edits that passed on sealed set 1. With set 1’s results in hand, the desk could then have chosen how many to fund. From now on session 3 runs every edit that passed on set 1, in the frozen order, with the whole list funded when its machine is rented. If the money is short it waits for money; it never runs a part of the list.',
        'The two sentences cannot both hold', 'With test-1\'s results in hand the desk could choose how many qualifiers to fund', 'Session 3 is created only with a manifest whose queue is the complete list of test-1\'s qualifiers', 'it never runs a part of the queue'],
      ['The rules’ rows for a replay call it refuted when the unedited model is ahead at the row’s level. The frozen recorder also asks that the pairs no grader could decide cannot close the gap. The recorder’s rule holds, as the reader recommended. It makes a refuted replay harder to reach, which is in our favour. So whenever only that second condition keeps a replay from being called refuted, the public sentence says so, with the replay’s p-value and the number of undecided pairs.',
        'It asks δ_best < 0 in X1 and X2 as well', 'the recorder\'s rule, in X1 and X2 as in W1 and W2', 'This makes REFUTED harder to reach, which is in our favour', 'the public sentence says so in words, with the replay\'s p and the number of undecided pairs'],
      ['The agents of round 2 were given more than the rules list. Both briefs also listed the twelve round-1 proposals, the six that had not been run included, and said one of those could be proposed again; and five of the six result packets carried the proposer’s own reasoning. Both agents then ranked the same round-1 edit that had not been run, and it is the frozen finalist of the token claim. What the extra inputs changed cannot be recovered.',
        'Both round-2 briefs also listed the twelve round-1 proposals by their ranked ids, the six that were not screened included', 'said an unscreened one could be proposed again', 'five of the six packets carry the proposer\'s own rationale', 'it is claude-r2-1, the efficiency finalist', 'What the extra inputs changed cannot be recovered'],
      ['Session 2’s launch was fixed before the unlock. Its list of runs was committed, and after the unlock the file of problems the machine receives must hash to the value in the sealed record, or no machine is rented. A run counts as started from the moment the machine’s planner names it as the next action: the earliest moment the records show, and the least favourable to us. The desk may delete the machine only before the unedited model’s run has started in that sense. After it, session 2 is spent whatever happens, and no second machine runs on sealed set 1.',
        'Its manifest is committed now', 'after the unlock its bytes must hash to SEALED.json\'s pin, or nothing is created', 'when the pod\'s planner has returned it as the next action', 'That is the earliest moment the records show, and the least favourable to us', 'The desk may delete the pod only before the base arm has started in this sense', 'no second pod runs on test-1'],
      ['The machine’s start command raises its limit of open files before the session’s own script starts. The client opens one connection per problem, 1,000 at once, and a container’s default limit can be 1,024. The start command is outside the sealed code, and nothing the machine runs changes.',
        'prefixed with ulimit -Sn "$(ulimit -Hn)" 2>/dev/null;', 'opens one connection per problem, 1,000 at once', 'a container\'s default soft limit of open files can be 1,024', 'The start command is outside the sealed code; nothing the pod runs changes'],
      ['Amendment A4 said that naming no outside replayer weakens only our own claim. That is wrong in one respect: without a fallback there is also no second party whose replay could refute a result if the paper’s authors do not run one. The rest of A4 stands.',
        'That is wrong in one respect: without a fallback there is also no second party whose replay could refute a result if the authors do not run one', 'The rest of A4 stands'],
      ['Amendment A2 promised a read of the account balance at least every 30 minutes while a machine runs. The practice sessions’ logs show longer gaps, up to about 41 minutes. No stop was missed, and every session ended under its ceiling. In the test sessions the desk asks nothing that holds its pull loop while a machine runs.',
        'A2 promised a read at each hand-back and at least every 30 minutes', '38 min 12 s and 40 min 54 s in session 1b', 'No stop was missed', 'every session ended under its ceiling', 'asks the operator nothing that holds the loop while a pod runs'],
      ['Who passed on sealed set 1 is read from one committed record. It is committed before sealed set 2 is unlocked, session 3’s amendment pins it by its hash, and session 3’s list is that record’s list. If the recorder is run again later, the record as committed is kept beside the later one, and both are published.',
        'The test-1 record is committed before test-2 is unlocked, and session 3\'s amendment pins it by sha256', 'Session 3\'s queue is that record\'s list', 'the test-1 record as committed is kept beside any later one, and both are published'],
      ['Smaller corrections, each with its answer in the rules. Amendment A3 called US$19.33 session 1a’s bill; that figure was read while the provider’s billing was settling, and the settled bill is US$19.55. One round of the model’s own proposals held 11 duplicates among its 24 admitted items, not the 10 its record counts; no slot changes. Before any test answer is graded, the desk runs both graders’ full controls and keeps their outputs.',
        'That was two balance reads while the billing was settling; the settled bill is US$19.55', '11 duplicates among its 24 admitted items, not the 10 its record counts', 'No slot changes', 'Before any test answer is graded, the desk runs both graders\' full controls (the slow case included) and the known G2 vector, and keeps their outputs']] },
  };
  const hms = (iso) => { const d = new Date(iso); return [d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds()].map((x) => String(x).padStart(2, '0')).join(':') + ' UTC'; };
  const amendments = AM.map((a) => {
    const body = flat(unmd(a.body)), W0 = AMPLAIN[a.id] || null, st = stampOfAm(a.k);
    const parts = W0 ? W0.parts.map(([sentence, ...needles]) => { for (const n of needles) need(body.includes(flat(unmd(n))), 'amendment ' + a.id + ' no longer says: ' + n); return clean(sentence, 'amendment ' + a.id + ' in plain words'); }) : null;
    /* what the amendment's own heading says it came before, checked on the clocks the records give */
    const cal = st.submitted_utc, sess = /before session (\w+)'s pod is created/.exec(a.when), run = sess && runById[sess[1]];
    const before = !cal ? '' : /before the sealed draw/.test(a.when) && SEALED && Date.parse(cal) < Date.parse(SEALED.sealed_utc) ? ', before the time the sealed draw’s record gives (' + hms(SEALED.sealed_utc) + ')'
      : run && run.started_utc && Date.parse(cal) < Date.parse(run.started_utc) ? ', before the recorded start of session ' + run.id + '’s machine (' + hms(run.started_utc) + ')' : '';
    const stamp_words = st.state === 'bitcoin' ? 'The rules with this amendment are stamped; the proof names Bitcoin block ' + st.bitcoin_block + '.'
      : 'The rules with this amendment were stamped again' + (cal ? ': the calendar servers received their hash at ' + hms(cal) + ' on ' + dayWords(cal) + ', by their own clocks' + before : '') + '. Bitcoin confirmation: pending.';
    return { id: a.id, at_utc: a.at_utc, title: W0 ? clean(W0.title, 'an amendment’s title') : null, parts, stamp_words: clean(stamp_words, 'an amendment’s stamp'), stamped_before: before !== '', stamp_file: st.file, file: preRel };
  });

  /* ------------------------------------------------------------ the clocks of the records, the sources */
  const okT = (t) => typeof t === 'string' && !Number.isNaN(Date.parse(t));
  const stamps = [stamp0, stampNow, sealedStamp, finStamp].concat(midStamps.map((x) => x.stamp)).filter(Boolean);
  /* the newest event that changes what the page says in words (a seal, an amendment, a round, a machine's start, a record) */
  const events = [R1.utc, SEALED && SEALED.sealed_utc, DEVREC && DEVREC.generated_utc, TEST && TEST.generated_utc].concat(stamps.map((x) => x.submitted_utc), AM.map((a) => a.at_utc), runs.map((r) => r.started_utc)).filter(okT).sort();
  /* the minute up to which the records are read: the newest event, or the desk's newest copy of a run folder */
  const as_of = events.concat(runs.map((r) => r.read_utc).filter(okT)).sort().pop();
  const SOURCES = [sealedRel, sealedRel + '.ots'].concat(midStamps.map((x) => x.rel), [preRel, preRel + '.ots', codeRel, tplRel, devRel, r1Rel, rtRel, INST + 'cost.py', INST + 'README.md'])
    .concat([CW + 'SEALED.json', CW + 'SEALED.json.ots', CW + 'FINALISTS.json', 'certs/weight-edits-dev.json', 'certs/weight-edits-test.json', CW + 'spend.json'].filter(has), runs.map((r) => r.manifest));

  return { 'state.json': {
    what: 'The state of the weight-edit lane as its page /weight-edits/ shows it, written by tools/weight-edits-live-records.js from the lane’s own files: the sealed rules and their timestamp proof, the code list, the practice draw, agent round 1 and its queue, the red-team’s answers, and every later record once it exists.',
    model: { repo: 'Qwen/Qwen3.5-27B', name: 'Qwen3.5-27B' }, paper, family: { id: 'F0', touchable_tensors: TOUCHABLE, linear_attention_layers: LIN },
    sealed_on: sealedDay, newest_event_utc: events[events.length - 1], as_of, now,
    counts: { stages: stages.length, done: cnt('done'), running: cnt('running'), waiting: cnt('waiting'), not_started: cnt('not started'), not_needed: cnt('not needed'),
      sessions: sessions.length, sessions_recorded: sessions.filter((s) => s.state === 'recorded').length, sessions_running: sessions.filter((s) => s.state === 'running').length },
    sealed, sealed_counts, bar: Object.assign({ W1: { conditions: W, refuted_iff: words.w1_refuted }, W2: { conditions: E, refuted_iff: words.w2_refuted } }, B), caps,
    sets: { practice_a: NA, practice_b: NB, practice: NA + NB, test_1: B.test_n, test_2: B.test_n, math500: NM },
    stages, round1, queue, sessions, runs, budget, words, outcome: { reached, w1: w1v, w2: w2v, record: TEST ? TREC : null, recorded_utc: TEST ? TEST.generated_utc : null, n: TEST ? B.test_n : null, correct_base: outcomeRows.length ? outcomeRows[0].correct_base : null, rows: outcomeRows, checks: outcomeChecks, qualifies: qual }, not_claimed: NC, redteam, amendments,
    sources: SOURCES.map((f) => ({ file: f, sha256_12: sha(rd(f)).slice(0, 12) })),
  } };
}

const argv = process.argv.slice(2);
const recs = build();
const S = recs['state.json'];
const summary = () => S.counts.done + ' of ' + S.counts.stages + ' stages done, ' + (S.now.state === 'done' ? 'closed' : S.now.stage + ' ' + S.now.state) + '; ' + S.sealed_counts.sealed + ' of ' + S.sealed_counts.all + ' sealed rows sealed, '
  + S.sealed_counts.stamped + ' stamped; ' + S.round1.proposed + ' proposed, ' + S.round1.admitted + ' admitted, ' + S.round1.queued + ' queued; ' + S.amendments.length + ' amendment(s); US$' + S.budget.spent_usd + ' billed, ' + S.budget.running
  + ' machine(s) running' + S.runs.map((r) => '; session ' + r.id + ' ' + r.state + (r.state === 'running' ? ' (' + r.phase + '; ' + r.arms_finished + ' of ' + r.arms_n + ' runs finished, ' + r.answers + ' answers counted in ' + r.arms_counted + ' run(s))' : '')).join('') + '; as of ' + S.as_of;
/* A RUNNING SESSION MOVES WITH EVERY PULL, and the record is a snapshot of it. The record on disk still stands when
   it is this build's but for the runs block and the minute it reads up to, and the folder is at or past the record:
   the same sessions in the same state on the same machine, no pull older, no count of answers lower. A session that
   has ended since, or any other difference, does not pass. */
function standing(txt) {
  if (txt === J(S)) return 'equal';
  let old; try { old = JSON.parse(txt); } catch (e) { return null; }
  const past = Array.isArray(old.runs) && old.runs.length === S.runs.length && old.runs.every((o, i) => { const f = S.runs[i];
    return o.id === f.id && o.state === f.state && o.state === 'running' && o.started_utc === f.started_utc && o.deadline_utc === f.deadline_utc && (!o.read_utc || (!!f.read_utc && o.read_utc <= f.read_utc))
      && o.arms.length === f.arms.length && o.arms.every((a, j) => a.id === f.arms[j].id && (a.answers || 0) <= (f.arms[j].answers || 0)); });
  return past && J(Object.assign({}, S, { runs: old.runs, as_of: old.as_of })) === txt ? 'a snapshot the run folder has moved past' : null;
}
if (argv[0] === '--print') { process.stdout.write(J(S)); console.error(summary()); process.exit(0); }
if (argv[0] === '--log') {
  const what = argv.slice(1).join(' ').trim();
  need(what, 'a log entry says what changed');
  clean(what, 'a log entry');
  const sp = abs(OUT + 'state.json');
  need(fs.existsSync(sp) && standing(fs.readFileSync(sp, 'utf8')), OUT + 'state.json is not the lane’s state as it stands: write it before logging (node tools/weight-edits-live-records.js)');
  const f = abs(OUT + 'page-log.json');
  const L = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : { what: 'The public change log of /weight-edits/: one dated entry per change of the page or of the lane’s state. The builder refuses when the newest entry’s state is not the record’s.', entries: [] };
  L.entries.push({ at: new Date().toISOString().slice(0, 16) + 'Z', stage: S.now.stage, done: S.counts.done, running: S.counts.running, sealed: S.sealed_counts.sealed, spent_usd: S.budget.spent_usd, what });
  fs.writeFileSync(f, J(L));
  console.log('page-log.json: entry ' + L.entries.length + ' at ' + L.entries[L.entries.length - 1].at);
  process.exit(0);
}
if (argv.includes('--check')) {
  const p = abs(OUT + 'state.json'), how = fs.existsSync(p) ? standing(fs.readFileSync(p, 'utf8')) : null;
  if (!how) die(OUT + 'state.json differs from its sources: node tools/weight-edits-live-records.js');
  console.log(OUT + 'state.json re-derived: ' + how + (how === 'equal' ? '' : ' (the record reads the run up to ' + JSON.parse(fs.readFileSync(p, 'utf8')).as_of + ', the folder is now at ' + S.as_of + ')'));
  process.exit(0);
}
fs.mkdirSync(abs(OUT), { recursive: true });
for (const [f, o] of Object.entries(recs)) fs.writeFileSync(abs(OUT + f), J(o));
console.log(OUT + 'state.json written: ' + summary());
