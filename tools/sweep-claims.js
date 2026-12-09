#!/usr/bin/env node
/* sweep-claims.js — the per-session claim-surface sweep (S4).

   Fetches the surfaces this lab audits or has outreach standing on, diffs
   them against the last sweep, and REPORTS. A report, not a gate: exit 0
   always; acting on a finding is a session decision. No cron — run it at
   session start (the operator's standing instruction: fix causes, add no
   ceremony).

   Surfaces:
     1. Ramanujan Machine results page — a NEW sheet is new audit corpus
        for the registry (reports/rm-audit.html says it updates as sheets
        appear; this is the tool that notices).
     2. erdosproblems #852 thread — the posted C* correction sits in the
        moderation queue; the standing instruction is to snapshot the
        thread as evidence bytes when it becomes public.
     3. erdosproblems #510 thread — the lambda-table comment was posted by
        the operator 2026-08-26; same standing instruction (shout + snapshot)
        when it shows. It renders on /forum/thread/510, not on the problem
        page, which this watch read (and so could never match) until
        2026-10-06; the shout stops only when a snapshot pin exists.
     3b. erdosproblems #1 thread — the effective-disproof comment was posted
        by the operator 2026-09-16 and sits in moderation; same instruction,
        and Mathstodon is held until it is shown.
     3c. tadamcz/erdos1 issue #2 — posted 2026-09-16; a new comment there is
        a finding (gh api, no scraping).
     3d. erdosproblems #1186 thread + proof claims — the δ₃ partial claim, pasted
        by the operator; shout + snapshot when it shows.
     3e. gmDevi/zeta-7-21-lean issue #1 — our reply posted 2026-10-05; a new
        comment, or a new Zenodo version of Anand's preprint, is a finding.
     3f. the GitHub sends of 2026-10-05 → 12-06 (verifiers, METR, the re-run asks,
        the P1–P3 threads, nanoda, Bandeira, the three audits): a new comment on
        any of them is a finding. corpus/outreach.json is the public record of
        the same threads; a finding here updates its row.
     4. arXiv — recent entries mentioning the Ramanujan Machine (new
        proofs of audited rows, or new sheets' papers).

   State: corpus/claims-seen.json (what previous sweeps saw). First run
   seeds it and reports current status.

   usage: node tools/sweep-claims.js */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const STATE = path.join(ROOT, 'corpus', 'claims-seen.json');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { rmSheets: [], arxiv: [], erdos852Comments: null };
const fetchText = (url) => {
  try { return execFileSync('curl', ['-sL', '--max-time', '30', '-A', UA, url], { maxBuffer: 16 * 1024 * 1024 }).toString(); }
  catch (e) { return null; }
};
let findings = 0;
const say = (m) => { console.log(m); };
const finding = (m) => { findings++; console.log('!! ' + m); };

/* 1 · Ramanujan Machine results sheets */
{
  const html = fetchText('https://www.ramanujanmachine.com/idea/results/');
  if (!html) say('rm-results: fetch failed (transient; not a finding)');
  else {
    const pdfs = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+\.pdf)"/g)].map((m) => m[1]))].sort();
    const fresh = pdfs.filter((u) => !state.rmSheets.includes(u));
    if (state.rmSheets.length === 0) say('rm-results: seeded with ' + pdfs.length + ' sheet PDFs (first sweep)');
    else if (fresh.length) fresh.forEach((u) => finding('NEW RM SHEET: ' + u + ' — new audit corpus for the registry'));
    else say('rm-results: ' + pdfs.length + ' sheets, none new');
    state.rmSheets = pdfs;
  }
}

/* 2 · the #852 moderation queue (standing instruction) */
{
  const html = fetchText('https://www.erdosproblems.com/forum/discuss/852?cb=' + Math.floor(Math.random() * 1e9));
  if (!html) say('erdos852: fetch failed (transient)');
  else {
    const m = /(\d+)\s+comments?/.exec(html);
    const n = m ? Number(m[1]) : null;
    const corrected = /0\.07524038617830/.test(html);
    /* measured, not remembered: the shout stops only when a snapshot pin exists */
    const pins = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'sources', 'PINS.json'), 'utf8'));
    const snapshotted = Object.keys(pins).some((k) => /^erdos852_thread_correction-public/.test(k));
    if (corrected && !snapshotted) finding('erdos852: THE CORRECTION IS PUBLIC — snapshot the thread as evidence bytes beside the original pin NOW');
    else if (corrected) say('erdos852: correction PUBLIC, snapshot pinned — watch closed');
    else if (n !== null && state.erdos852Comments !== null && n !== state.erdos852Comments) {
      finding('erdos852: comment count moved ' + state.erdos852Comments + ' -> ' + n + ' (correction digits not visible yet) — read the thread');
    } else say('erdos852: ' + (n === null ? 'count unreadable' : n + ' comments') + ', correction still in the moderation queue');
    if (n !== null) state.erdos852Comments = n;
  }
}

/* 3 · the #510 comment (posted 2026-08-26). Comments render on /forum/thread/510; the problem page shows only
   "Comments (N)". This watch fetched https://www.erdosproblems.com/510 until 2026-10-06 and so could never match,
   while the comment stood public on the thread, signed "carlos_toledo — 21:32 on 26 Aug 2026". */
{
  const html = fetchText('https://www.erdosproblems.com/forum/thread/510?cb=' + Math.floor(Math.random() * 1e9));
  if (!html) say('erdos510: fetch failed (transient)');
  else {
    /* the signature is ours, both halves: the table's n=13 bound (12 ceiled decimals, stated nowhere else on the
       internet unless our comment or a copy is live) and the post's byline as the thread renders it */
    const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    const table = /2\.318232650153/.test(html);
    const byline = /carlos_toledo (?:—|&mdash;|&#8212;) 21:32 on 26 Aug 2026/.test(text);
    const visible = table && byline;
    /* measured, not remembered (the #852 rule): the shout stops only when a snapshot pin exists */
    const pins = JSON.parse(fs.readFileSync(path.join(ROOT, 'corpus', 'sources', 'PINS.json'), 'utf8'));
    const snapshotted = Object.keys(pins).some((k) => /^erdos510_thread_comment-public/.test(k));
    if (visible && !snapshotted) finding('erdos510: OUR LAMBDA-TABLE COMMENT IS PUBLIC on /forum/thread/510 — snapshot the thread as evidence bytes into corpus/sources/erdos510_thread_comment-public_<date>.html and pin it NOW');
    else if (visible) say('erdos510: comment PUBLIC, snapshot pinned — watch closed');
    else if (table || byline) finding('erdos510: half our signature on the thread (table ' + table + ', byline ' + byline + ') — read it');
    else say('erdos510: comment not visible on the thread (moderation queue, or removed) — read it');
    state.erdos510Visible = visible;
  }
}

/* 3b · the #1 moderation queue (comment posted by the operator 2026-09-16 ~11:25 -03; same standing instruction) */
{
  const html = fetchText('https://www.erdosproblems.com/forum/thread/1?cb=' + Math.floor(Math.random() * 1e9));
  if (!html) say('erdos1: fetch failed (transient)');
  else {
    /* the signature: the paper's URL, which no other comment on that thread carries */
    const visible = /carlostoledo\.co\/paper\/erdos1-explicit\.pdf/.test(html);
    const n = (html.match(/class="post depth-/g) || []).length;
    if (visible && !state.erdos1Visible) finding('erdos1: THE COMMENT IS PUBLIC — snapshot the thread as evidence bytes beside corpus/sources/erdos1/erdosproblems-1-forum-discuss_2026-09-15.html NOW, then Mathstodon may go (outreach/erdos1-mastodon.md)');
    else if (visible) say('erdos1: comment public (' + n + ' posts)');
    else if (state.erdos1Posts !== undefined && state.erdos1Posts !== null && n !== state.erdos1Posts) finding('erdos1: post count moved ' + state.erdos1Posts + ' -> ' + n + ' (our text not visible) — read the thread');
    else say('erdos1: comment not visible yet, still in the moderation queue (' + n + ' posts)');
    state.erdos1Visible = visible; state.erdos1Posts = n;
  }
}

/* 3c · the tadamcz/erdos1 issue (#2, posted 2026-09-16): a reply there is the other place the Erdős #1 send can move */
{
  let out = null;
  try { out = execFileSync('gh', ['api', 'repos/tadamcz/erdos1/issues/2', '--jq', '.comments|tostring'], { timeout: 30000 }).toString().trim(); } catch (e) { out = null; }
  if (out === null) say('erdos1-issue: gh api failed (transient)');
  else {
    const n = Number(out);
    if (state.erdos1IssueComments !== undefined && state.erdos1IssueComments !== null && n > state.erdos1IssueComments) finding('erdos1-issue: ' + (n - state.erdos1IssueComments) + ' NEW comment(s) on https://github.com/tadamcz/erdos1/issues/2 — read and answer (the operator sends)');
    else say('erdos1-issue: ' + n + ' comment(s) on tadamcz/erdos1#2' + (n ? '' : ', no reply yet'));
    state.erdos1IssueComments = n;
  }
}

/* 3d · the #1186 thread and proof claims (δ₃ = 117/2192): the partial proof claim is pasted by the operator
   (outreach/delta3-forum.md A); the signature is the paper's URL. When it shows, snapshot the thread beside
   corpus/sources/delta3/erdosproblems-1186-forum_2026-10-05.html — and only then may the teorth/erdosproblems
   note (C) and the k = 4 comment (D) go. */
for (const [key, url] of [['delta3Thread', 'https://www.erdosproblems.com/forum/thread/1186'],
  ['delta3Claims', 'https://www.erdosproblems.com/forum/thread/1186/proof-claims']]) {
  const html = fetchText(url + '?cb=' + Math.floor(Math.random() * 1e9));
  if (!html) { say('delta3 (' + key + '): fetch failed (transient)'); continue; }
  const visible = /carlostoledo\.co\/paper\/delta3\.pdf/.test(html);
  if (visible && !state[key + 'Visible']) finding('delta3: OUR TEXT IS PUBLIC on ' + url + ' — snapshot it into corpus/sources/delta3/ now; C (teorth note) and D (k = 4) may then go');
  else say('delta3 (' + key + '): ' + (visible ? 'our text public' : 'our text not visible (not posted yet, or in moderation)'));
  state[key + 'Visible'] = visible;
}

/* 3e · gmDevi/zeta-7-21-lean issue #1 (Anand's ζ(7)): our confirming reply posted 2026-10-05 (comment 6004122031);
   any later comment, or the author's v2 on Zenodo, is a finding to read against certs/zeta7-anand-audit.json */
{
  let out = null;
  try { out = execFileSync('gh', ['api', 'repos/gmDevi/zeta-7-21-lean/issues/1', '--jq', '[.comments, .state] | @tsv'], { timeout: 30000 }).toString().trim(); } catch (e) { out = null; }
  if (out === null) say('zeta7-issue: gh api failed (transient)');
  else {
    const [nStr, st] = out.split('\t'); const n = Number(nStr);
    if (state.zeta7IssueComments !== undefined && state.zeta7IssueComments !== null && n > state.zeta7IssueComments) finding('zeta7-issue: ' + (n - state.zeta7IssueComments) + ' NEW comment(s) on https://github.com/gmDevi/zeta-7-21-lean/issues/1 — read against the audit record (the operator answers)');
    else say('zeta7-issue: ' + n + ' comment(s), ' + st);
    state.zeta7IssueComments = n;
  }
  /* Zenodo answers a browser UA with HTML; ask for JSON plainly */
  let z = null;
  try { z = execFileSync('curl', ['-sL', '--max-time', '30', '-H', 'Accept: application/json', 'https://zenodo.org/api/records/22920911/versions?size=5'], { maxBuffer: 16 * 1024 * 1024 }).toString(); } catch (e) { z = null; }
  if (!z) say('zeta7: Zenodo fetch failed (transient)');
  if (z) {
    let nv = null; try { nv = JSON.parse(z).hits.total; } catch (e) { nv = null; }
    if (nv !== null && state.zeta7Versions !== undefined && nv > state.zeta7Versions) finding('zeta7: Anand posted a NEW VERSION on Zenodo (' + nv + ' versions) — re-audit before anything else is said');
    else if (nv !== null) say('zeta7: ' + nv + ' Zenodo version(s)');
    if (nv !== null) state.zeta7Versions = nv;
  }
}

/* 3f · the GitHub sends of 2026-10-05 (each posted on the operator's word): a new comment on any of them is a
   finding — read it, record a rerun through the `rerun` template if it is one, and answer only on the word */
for (const [repo, num, label] of [
  ['PrimeIntellect-ai/verifiers', 2775, 'verifiers legacy SandboxEnv'],
  ['METR/eval-analysis-public', 43, 'METR TH1.1 fits certified'],
  ['rainrzk/erdos510-lambda4-audit', 1, 'rerun R1 (rainrzk)'],
  ['vinid/einstein-arena', 64, 'rerun R3 (EinsteinArena #64)'],
  ['dualverse-ai/station_data_v2', 2, 'rerun R3 (Station)'],
  ['suvrit/count-ex-machina', 1, 'rerun R4 (Sra)'],
  ['ewang26/HorizonMath', 10, 'HorizonMath Ramsey certificate'],
  ['teorth/optimizationproblems', 216, 'PR #216 (3b/3c/71 replay)'],
  ['alexlegeartis/KissingNumbers', 2, 'Kravatskiy (K(18) checked)'],
  ['k-nic/Leech_lifting', 1, 'Takhanov–Yun (K(25), d31 points)'],
  ['teorth/erdosproblems', 179, '#179 (our #1038 correction)'],
  ['teorth/erdosproblems', 164, '#164 (Woett, the #290 bracket)'],
  ['teorth/optimizationproblems', 184, 'PR #184 (our C42 review; the C51 replay posted 2026-11-07, issuecomment-6707059155)'],
  ['AxiomMath/BGP212', 1, 'BGP212 #1 (the seven quoted premises read MISMATCH; opened 2026-11-12)'],
  ['AxiomMath/BGP212', 2, 'BGP212 #2 (is the Gap212Certificate witness published?; opened 2026-11-12; pruzze posted an independent witness 11-14)'],
  ['newton-physics/newton', 5418, 'Newton #5418 (SolverFeatherstone’s unread angular_damping, and the class description’s energy sentence; opened 2026-11-17)'],
  /* four threads read by hand until 2026-11-18 (added then; none had a reply) */
  ['anthropics/formal-math', 48, 'formal-math #48 (ours, 2026-11-12: the percolation replay and the bridge; our follow-up 11-13, issuecomment-6860180203: Conjecture 3 under which reading, continuity offered as a pull request)'],
  ['nitromannitol/percolation-after-anthropic', 1, 'percolation-after-anthropic #1 (ours, 2026-11-13: Bou-Rabee\'s Conjecture 1 against the printed sentence; two observations; the bridge files offered as a pull request)'],
  ['anadim/AdderBoard', 97, 'AdderBoard #97 (skyway1111\'s 5-parameter adder; our confirmation 2026-11-12, issuecomment-6830293069; the lane is dropped, reopened only on a reply)'],
  ['jasondavies/macmahon-min-universal-sets', 1, 'macmahon-min-universal-sets #1 (ours, 2026-11-03: Davies\'s classification replayed and certified twice)'],
  /* the multiplication audit's two threads (2026-11-18) */
  ['CrocSwap/integer-mult-bounds', 2411, 'integer-mult-bounds PR #2411 (platypii\'s request for an independent review; our review posted 2026-11-18, with a promise to name the declaration where the checkers\' memory grows)'],
  ['lockqueue/intmul', 1, 'lockqueue/intmul #1 (ours, 2026-11-18: the second-party replay of the Google/CMU proof and the joining theorem)'],
  ['leanprover/con-leche', 21, 'con-leche #21 (ours, 2026-11-18: memory past 100 GiB on one theorem of the community proof\'s export, named by its heartbeat)'],
  ['ammkrn/nanoda_lib', 85, 'nanoda_lib #85 (ours, 2026-11-18: memory past 100 GiB on the same export; no position printed)'],
  ['elliotglazer/diophantine-z-q', 3, 'ZQ #3 (our reproducibility report; closed by Glazer 11-07 with the Lean-PR invitation)'],
  ['elliotglazer/diophantine-z-q', 5, 'ZQ PR #5 (P0 infinite order, no hypotheses; opened 2026-11-07)'],
  ['elliotglazer/diophantine-z-q', 6, 'ZQ PR #6 (the frozen conclusion from eight hypotheses, stacked on #5; opened 2026-11-07)'],
  ['elliotglazer/diophantine-z-q', 8, 'ZQ PR #8 (Freer\'s conditional quartic; our stack review of #8-#16 posted 2026-11-09, pullrequestreview-5820763632)'],
  ['carlostoledo1891/cert-machine', 3, 'cert-machine #3 (claim form, maximusrufus; our verdict posted 2026-11-08)'],
  ['carlostoledo1891/cert-machine', 4, 'cert-machine #4 (claim form, maximusrufus; our verdict posted 2026-11-08)'],
  ['carlostoledo1891/cert-machine', 5, 'cert-machine #5 (claim form, maximusrufus; our verdict posted 2026-11-08)'],
  ['carlostoledo1891/cert-machine', 6, 'cert-machine #6 (claim form, maximusrufus; our verdict posted 2026-11-08)'],
  ['carlostoledo1891/cert-machine', 7, 'cert-machine #7 (claim form, maximusrufus, filed 2026-11-08: the zero-tolerance circles; CERTIFIED, our verdict posted 2026-11-08)'],
  ['google-deepmind/formal-conjectures', 7706, 'formal-conjectures PR #7706 (Erdős #174 Graham: our heptagon Lean linked by its author in 81b79068; the Palomar entry PALOMAR-2026-11-08-000001 given 11-08 for the link swap; waiting on a maintainer)'],
  ['wstrinz/spherical-ramsey', 1, 'spherical-ramsey #1 (the heptagon and A.3 in Lean; the minimality row offered; opened 2026-11-07)'],
  ['JD-Jones-ASES/six-concyclic-lean', 1, 'six-concyclic-lean #1 (the heptagon fails the criterion, in Lean; opened 2026-11-07)'],
  ['carlostoledo1891/heptagon-ramsey-lean', 1, 'heptagon-ramsey-lean #1 (A.3 checked, for Pálvölgyi, @domotorp; the Equation (2) remark; opened 2026-11-07)'],
  /* the sends of 2026-11-03 → 11-09 that were watched by hand until 2026-11-09 (the sweep counts comments, not reviews:
     #5297's own activity is a review, so read `gh api notifications` beside it) */
  ['leanprover/lean4', 16290, 'lean4 #16290 (Comparator on a 2.45 GB export; our cross-tab 11-08 and correction 11-09; the amendment-18 side-by-side result drafted 11-09)'],
  ['leanprover/con-leche', 17, 'con-leche #17 (both masters overflow their stacks on the Track B export; opened 2026-11-06)'],
  ['ammkrn/nanoda_lib', 82, 'nanoda_lib #82 (the num-bigint pow panic; our bisection 11-06, our reply 11-08)'],
  ['thinkthoughts/rpi-index', 1, 'rpi-index #1 (RPI-ETH-010 and -008 replayed; posted 2026-11-05)'],
  ['anthropics/formal-math', 36, 'formal-math #36 (the OpenAI ETH bridge theorem; posted 2026-11-05)'],
  ['cslib-community/cslib-frontier', 739, 'cslib-frontier #739 (the TM ⇒ RAM PRs offered; #2509/#2510 merged 11-06)'],
  ['RikiyaT/lm_understand-logs', 4, 'lm_understand-logs #4 (the MATH-500 re-run under Qwen\'s settings)'],
  ['google-deepmind/formal-conjectures', 7678, 'formal-conjectures PR #7678 (Stokes\'s four linked proofs; our lean-intake review posted 2026-11-10, issuecomment-6777423898)'],
  ['google-deepmind/formal-conjectures', 7660, 'formal-conjectures PR #7660 (Puri\'s 22 linked proofs; our review of four posted 2026-11-10, issuecomment-6777424638: MO 75792\'s statement changed on main)'],
  ['teorth/optimizationproblems', 360, 'optimizationproblems PR #360 (ours, 2026-11-11: an outside re-run paragraph on constants/88a.md for OpenAI\'s 186; not an asterisk removal)'],
  ['elliotglazer/diophantine-z-q', 23, 'Glazer #23 (Freer\'s published rows; our re-check posted 2026-11-11)'],
  ['flintlib/python-flint', 450, 'python-flint issue #450 (ours, 2026-11-11: released wheels carry the fmpz_poly_mul_SS wrong-result case fixed in flint#2790)'],
  ['google-deepmind/formal-conjectures', 5299, 'formal-conjectures PR #5299 (Gessel\'s Erdős #786(i) refutation; our lean-intake review posted 2026-11-09, issuecomment-6748286567; a rebased PR only on his yes or ~11-16)'],
  ['google-deepmind/formal-conjectures', 5297, 'formal-conjectures PR #5297 (Gessel\'s Erdős #488 refutation; our review 2026-11-07, pullrequestreview-5809293292; our rebased PR only on his yes or ~11-14)'],
  ['Oxelra-AI/Qiushi-Engine-Kissing-Number-Research', 1, 'Qiushi (K(25), K(27); d43/d45 ask)'],
  ['Omni-Scientist/Awesome-AI-Scientist', 5, 'Awesome-AI-Scientist PR #5'],
  ['subroy13/awesome-ai-proofs', 2, 'awesome-ai-proofs #2 (audit records)'],
  ['togethercomputer/EinsteinArena-new-SOTA', 14, 'Together circles row (#14)'],
  ['test-time-training/discover', 19, 'TTT-Discover #19 (overlap repair)'],
  ['snorin239/RamseyLean', 1, 'Norin RamseyLean #1 (Remark 17 G_AI)'],
  ['google-deepmind/formal-conjectures', 6874, 'formal-conjectures #6874 (hot spots)'],
  ['mo271/Zeta5', 3, 'Zeta5 #3 (the ζ(7) wall, measured)'],
  ['incrediblecrab/erdos-1186', 1, 'the #1186 tracker (δ₃, δ₄)'],
  ['google-deepmind/formal-conjectures', 6882, 'formal-conjectures #6882 (Erdős 1186)'],
  /* the sends of 2026-10-11 → 10-16 (added 2026-10-17; until then the October threads were watched by hand) */
  ['ammkrn/nanoda_lib', 44, 'nanoda #44 (the kernel patch measured)'],
  ['Oxelra-AI/Bandeira-0.2a-open-source', 1, 'Bandeira 0.2(a) #1 (the finite core re-decided)'],
  ...[6, 10, 12, 5].map((n) => ['google-deepmind/alphaevolve_repository_of_problems', n, 'AlphaEvolve problems #' + n]),
  ...[7304, 7305, 7306, 7308, 7330, 7310, 7320, 7321, 7322, 7337].map((n) => ['google-deepmind/formal-conjectures', n, 'formal-conjectures #' + n + ' (WOWII)']),
  ...[225, 221, 226, 210].map((n) => ['teorth/optimizationproblems', n, 'optimizationproblems PR #' + n]),
  ['teorth/optimizationproblems', 230, 'optimizationproblems PR #230 (the J2026 replay; merged 2026-10-18)'],
  ['teorth/optimizationproblems', 232, 'optimizationproblems PR #232 (the four C_1a/C_1b step functions replayed)'],
  ['teorth/optimizationproblems', 242, 'optimizationproblems PR #242 (C_82 and C_86: Pinho\'s certificates and the Épi construction replayed)'],
  ['teorth/optimizationproblems', 243, 'optimizationproblems PR #243 (C_1c and C_1d replayed; stacked on #232)'],
  ['google-deepmind/alphaproof-nexus-results', 4, 'alphaproof-nexus-results #4 (the replay and four OEIS notes)'],
  /* the sends of 2026-10-22 → 10-23 (added 2026-10-23) */
  ['anthropics/formal-math', 8, 'formal-math #8 (the law-file request, joined)'],
  ['anthropics/formal-math', 30, 'formal-math #30 (the ξ′ window and tail)'],
  ['teorth/optimizationproblems', 249, 'optimizationproblems PR #249 (C_31: Lueker h = 9, 10 replayed)'],
  ['google-deepmind/cryptids', 14, 'cryptids #14 (the finite layer re-checked; six notes)'],
  ['teorth/optimizationproblems', 257, 'optimizationproblems PR #257 (C_84b: the note\'s theorem, 1.9993*)'],
  ['teorth/optimizationproblems', 275, 'optimizationproblems PR #275 (C_84b: the ceiling rounded up)'],
  ['teorth/optimizationproblems', 277, 'optimizationproblems PR #277 (C_89b, the K5 graphon: our second-party confirmation)'],
  ['teorth/optimizationproblems', 246, 'optimizationproblems PR #246 (C_16, maximusrufus: our second-party confirmation)'],
  ['teorth/optimizationproblems', 255, 'optimizationproblems PR #255 (C_89, the K4 graphon: our second-party confirmation)'],
  ['teorth/optimizationproblems', 252, 'optimizationproblems PR #252 (C_17b; our R(3,33) re-decision)'],
  ['teorth/optimizationproblems', 279, 'optimizationproblems PR #279 (C_89c, the K6 graphon: our second-party confirmation)'],
  ['teorth/optimizationproblems', 276, 'optimizationproblems PR #276 (JeetuSK0808\'s, open 2026-11-12: the C_89 asterisks off the two rows replayed in #255, ours of 27 October one of the two [SK2026] replays; its description pinned as a credit, a merge would be a registry row)'],
  ['carlostoledo1891/cert-machine', 1, 'cert-machine #1 (maximusrufus: the N(6) re-run note we owe, the Ramsey graphs)'],
  /* the quantum-code threads of 2026-12-06 (added 2026-12-08) */
  ['qiskit-community/qcode-discovery', 22, 'qcode-discovery #22 (ours, 2026-12-06: c447, 13 ≤ d ≤ 20; our correction 01:07 UTC and catalogue follow-up 09:38 UTC)'],
  ['unitaryfoundation/qldpc-challenge', 8461, 'qldpc-challenge #8461 (ours, 2026-12-06: trivial certificates marking the other side exact, 7 entries)'],
  /* the 376 exact distances, all proved (added 2026-12-09) */
  ['qiskit-community/qcode-discovery', 24, 'qcode-discovery #24 (ours, 2026-12-09: all 376 distances marked exact hold at proof level)']]) {
  let out = null;
  try { out = execFileSync('gh', ['api', 'repos/' + repo + '/issues/' + num, '--jq', '[.comments, .state] | @tsv'], { timeout: 30000 }).toString().trim(); } catch (e) { out = null; }
  if (out === null) { say(label + ': gh api failed (transient)'); continue; }
  const [nStr, st] = out.split('\t'); const n = Number(nStr), key = 'gh:' + repo + '#' + num;
  if (state[key] !== undefined && state[key] !== null && n > state[key]) finding(label + ': ' + (n - state[key]) + ' NEW comment(s) on https://github.com/' + repo + '/issues/' + num);
  else say(label + ': ' + n + ' comment(s), ' + st);
  state[key] = n;
}

/* 3g · gist comments we posted (2026-10-05): a reply from the gist's author is a finding */
for (const [gist, label] of [['5368357cd781d7e5c676c9d68ad24d22', 'gist CoolRmal (check_cert.py 53-bit compare)'],
  ['08b4a43f6b6ca57178efabc220170ce8', 'gist Spacerat (the CHV map, courtesy)']]) {
  let out = null;
  try { out = execFileSync('gh', ['api', 'gists/' + gist, '--jq', '.comments'], { timeout: 30000 }).toString().trim(); } catch (e) { out = null; }
  if (out === null) { say(label + ': gh api failed (transient)'); continue; }
  const n = Number(out), key = 'gist:' + gist;
  if (state[key] !== undefined && state[key] !== null && n > state[key]) finding(label + ': ' + (n - state[key]) + ' NEW comment(s) — https://gist.github.com/' + gist);
  else say(label + ': ' + n + ' comment(s)');
  state[key] = n;
}

/* 4 · arXiv — Ramanujan Machine mentions */
{
  const xml = fetchText('http://export.arxiv.org/api/query?search_query=all:%22Ramanujan+Machine%22&sortBy=submittedDate&sortOrder=descending&max_results=15');
  if (!xml) say('arxiv: fetch failed (transient)');
  else {
    const ids = [...xml.matchAll(/<id>(http:\/\/arxiv\.org\/abs\/[^<]+)<\/id>/g)].map((m) => m[1]);
    const titles = [...xml.matchAll(/<title>([^<]+)<\/title>/g)].map((m) => m[1].trim()).slice(1); /* first <title> is the feed's */
    const fresh = ids.map((id, i) => ({ id, title: titles[i] || '' })).filter((e) => !state.arxiv.includes(e.id));
    if (state.arxiv.length === 0) say('arxiv: seeded with ' + ids.length + ' recent "Ramanujan Machine" entries (first sweep)');
    else if (fresh.length) fresh.forEach((e) => finding('NEW ARXIV: ' + e.id + ' — ' + e.title + ' (a proof of an audited row updates its registry status)'));
    else say('arxiv: nothing new mentioning the Ramanujan Machine');
    state.arxiv = [...new Set([...state.arxiv, ...ids])];
  }
}

state.lastSweep = new Date().toISOString();
fs.writeFileSync(STATE, JSON.stringify(state, null, 1) + '\n');
say((findings ? findings + ' finding(s) above' : 'no findings') + ' · state: corpus/claims-seen.json');
