#!/usr/bin/env node
/* build-vyper-reading-page.js — site/vyper-compiler-reading/index.html: the vyper-hol reading as a page.

   On 30 Nov 2026 Sequent announced a machine-checked correctness proof of the Vyper compiler in HOL4
   (verifereum/vyper-hol) and published a dossier of its headline statements. The reading sets sentences of the
   announcement beside the theorem statements at the commit the dossier names: two readers of two model families, one
   word a clause. It is a reading: nothing of the repository was built or run, so no row says a theorem is proved, and
   a stronger wording in the post is a finding about wording, not an error in the proof. An audit page leads with the
   gaps.

   EVERY NUMBER, WORD AND VERDICT ON THE PAGE IS READ from certs/vyper-hol-reading.json, written by
   instruments/vyper-reading/record.py. This builder reads nothing else into the page and computes nothing. It refuses
   when the record does not re-derive (record.py --check), when the record's counts are not its rows', when a
   timestamp proof beside the lane's seals no longer reads as pending (the page says "pending"; tools/lane-seals.js
   holds the one parser), or when the page's own words would say more than the record: that a theorem is false or
   the proof wrong, any priority, a hash above the method section, a commit other than the pinned one of the
   repository that was read.

   Tables and text only: no figure, no mark of the grammar, no stylesheet of its own.

   UNLISTED: linked from no page, in no sitemap and no series; the sync keeps its folder (the keep list of the site
   build) and does not write it.

   usage: python3 -I instruments/vyper-reading/record.py && node tools/build-vyper-reading-page.js, then `make page`.   MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const SEALS = require(path.join(ROOT, 'tools', 'lane-seals.js'));
const OUTDIR = path.join(ROOT, 'site', 'vyper-compiler-reading');
const die = (m) => { console.error('VYPER READING PAGE REFUSED: ' + m); process.exit(1); };
const need = (ok, m) => { if (!ok) die(m); };
const esc = C.esc, ea = C.escAttr;
const REC = 'certs/vyper-hol-reading.json';
const chk = cp.spawnSync('python3', ['-I', path.join(ROOT, 'instruments', 'vyper-reading', 'record.py'), '--check'], { cwd: ROOT, encoding: 'utf8' });
need(chk.status === 0, 'the record does not re-derive: ' + ((chk.stderr || '') + (chk.stdout || '')).trim());
const D = JSON.parse(fs.readFileSync(path.join(ROOT, REC), 'utf8'));
const N = (x) => Number(x).toLocaleString('en-US');
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const word = (n) => WORDS[n] || N(n);
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (iso) => { const d = new Date(iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const hm = (iso) => { const d = new Date(iso); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' UTC'; };
const hexwrap = (h) => esc(h).replace(/([0-9a-f]{16})(?=[0-9a-f])/g, '$1<wbr>');
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const link = (rel, text) => '<a href="' + ea(GH + rel) + '">' + (text ? esc(text) : '<span class="m">' + C.breakable(rel) + '</span>') + '</a>';
const nb = (s) => esc(s).replace(/-/g, '\u2011');                 /* a verdict word or an id never breaks at its hyphens */
const rich = (s) => esc(s).replace(/`([^`]+)`/g, '<span class="m">$1</span>');   /* the record's own code spans */
const list = (a) => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
const stampTime = (s) => { const m = /^(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ) /.exec(s); need(m, 'a seal line does not begin with its time: ' + s); return m[1]; };

/* ---------------------------------------------------------------- what the page says, held against the record */
const FR = D.fid_row, AM = FR.under_A2_and_A3, CL = D.clauses, BK = D.bookkeeping, CT = D.controls, TH = D.third_readings;
const FI = D.findings.slice().sort((a, b) => a.rank - b.rank);
const VW = Object.keys(D.verdict_words);
need(AM && typeof FR.as_sealed_with_A1 === 'string' && FR.as_sealed_with_A1_why, 'the record no longer prints the row both as sealed (with A1) and under A2 and A3');
need(CL.length === AM.of && CL.filter((c) => c.same_word).length === AM.same_word_on, 'the counts of clauses are not the clauses’');
const DIFF = CL.filter((c) => !c.same_word);
need(DIFF.map((c) => c.id).join() === AM.different_words_on.join() && DIFF.every((c) => c.third), 'the clauses with different words are not the ones the record names, or one has no third reading');
const TALLY = {};
for (const c of CL) TALLY[c.word] = (TALLY[c.word] || 0) + 1;
need(Object.keys(AM.words).length === Object.keys(TALLY).length && Object.keys(TALLY).every((w) => TALLY[w] === AM.words[w]), 'the counts of words are not the clauses’ words');
need(CL.every((c) => (VW.includes(c.word) || c.word === 'REFUSED') && VW.includes(c.words.claude) && VW.includes(c.words.gpt)), 'a clause carries a word the record does not define');
need(FR.as_sealed_with_A1 === 'REFUSED' && AM.both_readers_admitted === true, 'the page says the row is REFUSED as sealed and both readers are admitted under A2; the record does not');
/* the record's "first reader" is the Claude reader and its "second reader" the gpt one: its own seal lines say so */
const READERS = [{ key: 'claude', ord: 'first' }, { key: 'gpt', ord: 'second' }];
need(Object.keys(D.readers).join() === READERS.map((r) => r.key).join() && READERS.every((r) => D.readers[r.key].sealed.includes('the ' + r.ord + ' reader')), 'the record’s first and second readers are not the ones the page names');
const SHORT = {};
for (const r of READERS) {
  SHORT[r.key] = D.readers[r.key].model.split(' (')[0];
  for (const src of [D.readers[r.key].sealed, CT.readings[r.key].sealed, TH[r.key].sealed]) need(SHORT[r.key].split(' ').every((t) => src.includes(t)), 'a reading of the ' + r.ord + ' family is not by ' + SHORT[r.key] + ' in the record');
}
const CG = CT.readings.gpt, CC = CT.readings.claude;
need(CC.passes_as_sealed && CC.passes_under_A2 && !CG.passes_as_sealed && CG.passes_under_A2 && CG.P1 === CC.P1 && CG.P2 !== CC.P2 && FR.as_sealed_with_A1_why.includes(CG.P2),
  'the page says the second reader’s control differs on one planted sentence and passes only under A2; the record does not');
need(/amendment A2/.test(CT.planted.P2), 'the record no longer names amendment A2 on the second planted sentence');
const PLANT = Object.keys(CT.planted).map((id) => { const m = /^(.*?)\s*\(expected ([^)]*)\)$/.exec(CT.planted[id]); need(m, 'a planted sentence does not state its expected word: ' + id); return { id, what: m[1], expected: m[2] }; });
const REFUSED = CL.filter((c) => c.word === 'REFUSED'), SETTLED = DIFF.filter((c) => c.word !== 'REFUSED');
need(REFUSED.length === 1 && REFUSED[0].why && REFUSED[0].third.claude !== REFUSED[0].third.gpt && /amendment A3/.test(REFUSED[0].why), 'the page says one clause is REFUSED because its two third readings differ (A3); the record does not');
need(SETTLED.length === 1 && SETTLED[0].third.claude === SETTLED[0].third.gpt && SETTLED[0].word === SETTLED[0].third.gpt && SETTLED[0].readers_on_each_word, 'the page says one clause took the word both third readings gave; the record does not');
need(DIFF.every((c) => TH.claude.words[c.id] === c.third.claude && TH.gpt.words[c.id] === c.third.gpt), 'a third reading’s word in a clause is not the third reader’s');
need(FI.every((f, i) => f.rank === i + 1 && f.gap && f.would_close && f.clauses.length && f.clauses.every((id) => CL.some((c) => c.id === id))), 'the gap list is not ranked from one, or a gap names a clause that is not read');
const B1 = BK.B1, B2 = BK.B2, B3 = BK.B3, B4 = BK.B4;
const PRS = B3.rows.filter((r) => r.kind === 'pull request'), ISSUES = B3.rows.filter((r) => r.kind === 'issue');
need(B3.rows.length === B3.of && B3.rows.filter((r) => r.exists).length === B3.exist && PRS.length === B3.pull_requests && PRS.length + ISSUES.length === B3.of
  && PRS.filter((r) => r.merged_at).length === B3.merged && B3.rows.filter((r) => r.state === 'open').map((r) => r.number).join() === B3.open.join(), 'the counts of upstream numbers are not the rows’');
need(Object.values(B2.by_directory).reduce((a, b) => a + b, 0) === B2.hex_files, 'the .hex files by directory do not sum to their total');
need(Object.values(B4).every((a) => a.length === 1), 'the page says each theorem name is found once at the pin; the record does not');
const POSTDAY = (/announcement of (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(D.what) || die('the record no longer dates the announcement'))[1];
const WHO = D.claim_maker.split(',')[0];
const POST_URL = (/the post (https:\/\/[^\s;)]+)/.exec(D.claim_maker) || die('the record no longer gives the post’s address'))[1];
const DOSSIER_URL = (/the dossier (https:\/\/[^\s;)]+)/.exec(D.claim_maker) || die('the record no longer gives the dossier’s address'))[1];
need(D.what.includes(WHO) && D.claim_maker.includes(D.pin.repository), 'the record names the claim-maker or its repository in two ways');
const LANE = path.dirname(D.rules.preregistration) + '/';
/* the page says the stamps are pending: every proof beside the lane's seals must still read so */
{
  const dir = path.join(ROOT, LANE), proofs = fs.readdirSync(dir).filter((f) => f.endsWith('.ots'));
  need(proofs.length > 0, 'no timestamp proof stands beside the lane’s seals');
  for (const f of proofs) need(SEALS.ots(fs.readFileSync(path.join(dir, f)), die).state === 'pending', 'the page says the stamps are pending and ' + LANE + f + ' no longer reads so: rewrite the sentence on the stamps');
}

/* ---------------------------------------------------------------- the page */
const TITLE = 'What does the Vyper compiler proof say, and what does the announcement say?';
const NR = READERS.length;
const B = [];
B.push(C.header({
  eyebrow: 'cert-machine · audit · a reading',
  title: TITLE,
  deck: 'On ' + POSTDAY + ', ' + WHO + ' announced a machine-checked correctness proof of the Vyper compiler in HOL4. ' + Cap(word(NR)) + ' readers, each an AI model of a different family, read ' + word(CL.length)
    + ' sentences of the announcement against the theorem statements, at the commit that ' + WHO + '’s own dossier names. This page sets the post’s words beside the statements.'
}));
B.push('<div class="col">' + C.scope('A reading, shown from its record as written on ' + day(D.generated_utc) + '. Nothing of the repository was built or run, so no row here says that a theorem is proved. '
  + 'Where the post’s wording is stronger than a statement, that is a finding about the wording and not an error in the proof. '
  + 'The dossier states the limits of the result itself, in a section titled “What the theorems do not cover”, and the post is compared with it: several of the gaps below note that the dossier already says what the post leaves out. Unrefereed.') + '</div>');

/* c. the result: both outcomes, in one table */
const tallyWords = Object.keys(AM.words).sort((a, b) => AM.words[b] - AM.words[a]);
B.push(C.section({ lab: 'the result', title: 'The outcome under the rules as sealed, and under the amended rules', id: 'result', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('The rules were sealed before any reading, and amendments followed, each dated. The record prints the outcome for the ' + word(CL.length) + ' clauses both ways, and so does this page.') + '</div>'
    + C.table({ cols: [{ h: 'rules' }, { h: 'outcome' }, { h: 'what it rests on' }],
      rows: [
        ['As first sealed, with amendment A1', { raw: '<b>' + nb(FR.as_sealed_with_A1) + '</b>' }, Cap(FR.as_sealed_with_A1_why) + '.'],
        ['With amendments A2 and A3', { raw: tallyWords.map((w, i) => '<b>' + nb(w) + '</b> on ' + N(AM.words[w]) + (i === 0 ? ' clauses' : '')).join(', ') },
          'Both readers admitted. They gave the same word on ' + N(AM.same_word_on) + ' of ' + N(AM.of) + ' clauses; ' + list(AM.different_words_on) + ' went to third readings.']] })
    + '<div class="col">'
    + C.pRaw('<b>Why there are two outcomes.</b> Before the real readings were compared, each kind of reader was given a control: sentences planted in a copy of the post, each with an expected word. Amendment A1 added the control for the second reader’s kind, before either real reading was returned. On the planted true sentence the second reader’s control returned '
      + nb(CG.P2) + ', where the sealed rule accepted only ' + nb(CC.P2) + '. Under the rules as sealed that reader is not admitted, and the row of ' + word(CL.length) + ' clauses is ' + nb(FR.as_sealed_with_A1) + '. That outcome stands in the record.')
    + C.pRaw('<b>Amendment A2.</b> The expected word for that control was the audit’s own design error: under the sealed definitions, ' + nb(CG.P2) + ' is a correct word for a true sentence that is less specific than the theorem. Amendment A2 accepts either word there. '
      + 'It was written after that control’s outcome was known and before any real reading was read, and it changes the scoring in the direction that admits the reader. That is why the sealed outcome is printed beside the amended one.')
    + C.pRaw('<b>Amendment A3.</b> On the ' + word(DIFF.length) + ' clauses where the readers gave different words, one fresh reader of each model family read the clause again. A clause takes a word only if both third readings give the same one; otherwise it is REFUSED.')
    + '</div>' }));

/* d. the gap list, in rank order */
B.push(C.section({ lab: 'what the reading found', title: Cap(word(FI.length)) + ' gaps, in rank order', id: 'gaps',
  bodyRaw: C.pRaw('Nothing was found false: no gap below says that a theorem is false, and none is an error in the proof. Each is a place where the post’s wording says more than the statements or the files at the pinned commit do, or where the reading could not settle a clause. '
      + 'Each entry gives the gap, what would close it, and the clauses it belongs to; the clauses are in the table that follows.')
    + C.plainList(FI.map((f) => ({ b: f.rank + '. ' + f.id + ' (' + (f.clauses.length === 1 ? 'clause ' : 'clauses ') + f.clauses.join(', ') + ').', raw: rich(f.gap) + ' <b>What would close it:</b> ' + rich(f.would_close) }))) }));

/* e. the clauses */
const F2 = REFUSED[0], F10 = SETTLED[0];
const agreeN = F10.readers_on_each_word[F10.word], allN = Object.values(F10.readers_on_each_word).reduce((a, b) => a + b, 0);
B.push(C.section({ lab: 'clause by clause', title: 'The ' + word(CL.length) + ' clauses and the readers’ words', id: 'clauses', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('Each clause is a sentence or a phrase of <a href="' + ea(POST_URL) + '">the post</a>, quoted; the number in brackets is its line in the text copy of the post that the readers were given. The first reader is ' + esc(D.readers.claude.model) + '; the second is ' + esc(D.readers.gpt.model)
      + '. Each saw only its brief, the post, <a href="' + ea(DOSSIER_URL) + '">the dossier</a> and the files at the pinned commit, and neither saw the other’s reading.') + '</div>'
    + C.table({ cols: [{ h: 'id' }, { h: 'the clause, in the post’s words' }, { h: 'first reader' }, { h: 'second reader' }, { h: 'final word' }],
      rows: CL.map((c) => [{ raw: '<b>' + esc(c.id) + '</b>' }, c.clause, { raw: nb(c.words.claude) }, { raw: nb(c.words.gpt) }, { raw: '<b>' + nb(c.word) + '</b>' }]) })
    + '<div class="col">' + C.pRaw('<b>The ' + word(DIFF.length) + ' clauses with third readings.</b> The third readers were a fresh ' + esc(SHORT.claude) + ' agent and a fresh ' + esc(SHORT.gpt) + ' run, each given the brief cut down to these clauses.') + '</div>'
    + C.table({ cols: [{ h: 'id' }, { h: 'first reader' }, { h: 'second reader' }, { h: 'third reading, ' + SHORT.claude }, { h: 'third reading, ' + SHORT.gpt }, { h: 'final word' }],
      rows: DIFF.map((c) => [{ raw: '<b>' + esc(c.id) + '</b>' }, { raw: nb(c.words.claude) }, { raw: nb(c.words.gpt) }, { raw: nb(c.third.claude) }, { raw: nb(c.third.gpt) }, { raw: '<b>' + nb(c.word) + '</b>' }]) })
    + '<div class="col">'
    + C.pRaw('<b>' + esc(F2.id) + ' is ' + nb(F2.word) + '.</b> In the record’s words: ' + esc(F2.why) + '. Entry ' + esc(FI.find((f) => f.clauses.includes(F2.id)).id) + ' of the gap list says what the readings agree on and what only a build would settle.')
    + C.pRaw('<b>' + esc(F10.id) + ' takes ' + nb(F10.word) + '.</b> Both third readings gave that word, so ' + word(agreeN) + ' of ' + word(allN) + ' readers did.')
    + '</div>' }));

/* f. the mechanical rows */
const postLoc = (a) => a.map((s) => C.breakable(s)).join(', ');
const b3state = (r) => (r.kind === 'pull request' ? (r.merged_at ? 'merged ' + day(r.merged_at) : r.state) : r.state + (r.closed_at ? ' ' + day(r.closed_at) : ''));
B.push(C.section({ lab: 'counted, not judged', title: 'The post’s counts, numbers and names beside the files', id: 'counts', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('These rows are mechanical: counts made at the pinned commit by a script that opens files and counts lines, and states read from GitHub. They carry no verdict word.')
      + C.pRaw('<b>B1 · the size of the proof.</b> The post’s counting rule is not known, so a difference is reported here and not judged.') + '</div>'
    + C.table({ cols: [{ h: 'what' }, { h: 'the post prints' }, { h: 'counted at the pin' }, { h: 'what was counted' }],
      rows: [
        ['lines of HOL4', B1.post.lines_millions + ' million', N(B1.script_lines), 'lines in the files named *Script.sml'],
        ['theories', N(B1.post.theories), N(B1.script_files), 'files named *Script.sml'],
        ['theorems', N(B1.post.theorems), N(B1.theorem_lines), 'lines in those files that begin with “Theorem ”'],
        ['definitions', N(B1.post.definitions), N(B1.definition_lines), 'lines in those files that begin with “Definition ”']] })
    + '<div class="col">' + C.pRaw('<b>B2 · the test fixtures.</b> The post says the work was validated across ' + N(B2.post) + ' compiled test fixtures. The files named *.hex at the pin are counted beside that number; whether they are what the post counts is not known.') + '</div>'
    + C.table({ cols: [{ h: 'what' }, { h: 'count' }],
      rows: [['compiled test fixtures, as the post prints', N(B2.post)], ['*.hex files at the pin', N(B2.hex_files)]]
        .concat(Object.keys(B2.by_directory).map((d) => [{ raw: 'of which under <span class="m">' + esc(d) + '/</span>' }, N(B2.by_directory[d])])) })
    + '<div class="col">' + C.pRaw('<b>B3 · the upstream numbers.</b> The post cites ' + word(B3.of) + ' numbers of the upstream compiler’s repository. As read from GitHub on ' + day(B3.read_at) + ': ' + (B3.exist === B3.of ? 'all ' + word(B3.of) + ' exist' : word(B3.exist) + ' of ' + word(B3.of) + ' exist') + '; '
      + word(B3.pull_requests) + ' are pull requests and ' + word(ISSUES.length) + ' ' + (ISSUES.length === 1 ? 'is an issue' : 'are issues') + '; ' + word(B3.merged) + ' of the pull requests are merged; '
      + (B3.open.length ? list(B3.open.map((n) => '#' + n)) + ' ' + (B3.open.length === 1 ? 'is' : 'are') + ' open.' : 'none is open.')) + '</div>'
    + C.table({ cols: [{ h: 'number' }, { h: 'kind' }, { h: 'title' }, { h: 'state' }],
      rows: B3.rows.map((r) => [{ raw: '<b>#' + esc(r.number) + '</b>' }, r.kind, { raw: rich(r.title) }, b3state(r)]) })
    + '<div class="col">' + C.pRaw('<b>B4 · the theorem names.</b> Each of the ' + word(Object.keys(B4).length) + ' theorem names the post gives is found at the pin, once.') + '</div>'
    + C.table({ cols: [{ h: 'theorem' }, { h: 'file and line at the pin' }],
      rows: Object.keys(B4).map((n) => [{ raw: C.breakable(n) }, { raw: postLoc(B4[n]) }]) }) }));

/* g. not decided */
B.push(C.section({ lab: 'limits', title: 'What the reading does not decide', id: 'not-decided',
  bodyRaw: C.plainList(D.not_decided.map((t) => ({ text: Cap(t) + '.' }))) }));

/* h. how it was done: the one section that prints hashes */
const DOCS = [
  { what: 'the ' + READERS[0].ord + ' reading', by: SHORT.claude, r: D.readers.claude },
  { what: 'the ' + READERS[1].ord + ' reading', by: SHORT.gpt, r: D.readers.gpt },
  { what: 'the control reading', by: SHORT.claude, r: CC },
  { what: 'the control reading', by: SHORT.gpt, r: CG },
  { what: 'the third reading of ' + list(DIFF.map((c) => c.id)), by: SHORT.claude, r: TH.claude },
  { what: 'the third reading of ' + list(DIFF.map((c) => c.id)), by: SHORT.gpt, r: TH.gpt }];
need(DOCS.every((d) => fs.existsSync(path.join(ROOT, LANE + d.r.doc)) && /^[0-9a-f]{64}$/.test(d.r.sha256)), 'a reader’s document named by the record is gone, or carries no sha256');
const yes = (b) => (b ? 'passes' : 'does not pass');
const EV = D.evidence_check;
B.push(C.section({ lab: 'method', title: 'How it was done', id: 'method', wide: true,
  bodyRaw: '<div class="col">'
    + C.pRaw('Every number and word on this page is read from ' + link(REC) + ', written on ' + day(D.generated_utc) + '. The rules are ' + link(D.rules.preregistration) + ', sealed at ' + hm(stampTime(D.rules.sealed)) + ' on ' + day(stampTime(D.rules.sealed))
      + ' before any reading; the amendments and dated notes are ' + link(D.rules.amendments) + ' (sha256 ' + hexwrap(D.rules.amendments_sha256) + ').')
    + C.pRaw('<b>What was read.</b> The statements in <a href="' + ea('https://github.com/' + D.pin.repository + '/tree/' + D.pin.commit) + '">' + esc(D.pin.repository) + '</a> at commit <span class="m">' + hexwrap(D.pin.commit) + '</span> (licence ' + esc(D.pin.licence)
      + '), the commit the dossier names, from a clone read as text. The post as read has sha256 ' + hexwrap(D.pin.post_sha256) + '.')
    + C.pRaw('<b>The readers and their documents.</b> The first reader: ' + esc(D.readers.claude.model) + '. The second reader: ' + esc(D.readers.gpt.model) + '. Each document’s sha256 was committed, with an OpenTimestamps stamp, before the document was compared with any other; the time in the table is the one its seal carries, and the documents are in <span class="m">' + C.breakable(LANE) + '</span>. '
      + 'The stamps are still pending: each proof shows that a calendar server received the digest, and none holds a Bitcoin block.')
    + '</div>'
    + C.table({ cols: [{ h: 'document' }, { h: 'reader' }, { h: 'sealed' }, { h: 'sha256' }],
      rows: DOCS.map((d) => [{ raw: esc(Cap(d.what)) + '<br><a href="' + ea(GH + LANE + d.r.doc) + '"><span class="m">' + C.breakable(d.r.doc) + '</span></a>' }, { raw: nb(d.by) }, hm(stampTime(d.r.sealed)) + ', ' + day(stampTime(d.r.sealed)), { raw: hexwrap(d.r.sha256) }]) })
    + '<div class="col">' + C.pRaw('<b>The controls.</b> A reader of each family read a copy of the post with ' + word(PLANT.length) + ' planted sentences among real ones. A control tests that a reader calls an overstated sentence ' + nb(PLANT[0].expected)
      + ' and does not call a true one so.') + '</div>'
    + C.table({ cols: [{ h: 'planted' }, { h: 'what the sentence says' }, { h: 'expected word' }, { h: SHORT.claude }, { h: SHORT.gpt }],
      rows: PLANT.map((p) => [{ raw: '<b>' + esc(p.id) + '</b>' }, Cap(p.what), { raw: nb(p.expected) }, { raw: nb(CC[p.id]) }, { raw: nb(CG[p.id]) }])
        .concat([[{ raw: '<b>as sealed</b>' }, 'The control under the rule as sealed', '', yes(CC.passes_as_sealed), yes(CG.passes_as_sealed)],
          [{ raw: '<b>under A2</b>' }, 'The control under amendment A2', '', yes(CC.passes_under_A2), yes(CG.passes_under_A2)]]) })
    + '<div class="col">' + C.pRaw('<b>The gap list’s evidence.</b> ' + (EV.state === 'CHECKED'
        ? 'Each gap rests on lines of the files at the pin: a path, a range of lines and the words found there. When the record was written, all ' + N(EV.evidence_lines) + ' evidence lines were checked again against a clone at that commit.'
        : 'Each gap rests on lines of the files at the pin. The clone was not on the machine when the record was written, so the evidence lines were not checked again: ' + esc(EV.why || EV.state) + '.'))
      + C.pRaw('<b>The words.</b> A reader gives each clause exactly one of ' + word(VW.length) + ' words.') + '</div>'
    + C.table({ cols: [{ h: 'word' }, { h: 'what it means' }], rows: VW.map((w) => [{ raw: '<b>' + nb(w) + '</b>' }, Cap(D.verdict_words[w]) + '.']) })
    + '<div class="col">' + C.pRaw('REFUSED is not a reader’s word: it is what the rules give a clause, or the row as a whole, when they yield no word for it. It says nothing about the proof.')
      + C.pRaw('Re-derive the record from the documents and their seals: ' + C.m('python3 -I instruments/vyper-reading/record.py --check') + '.') + '</div>' }));

const DESC = WHO + '’s announcement of ' + POSTDAY + ' of a machine-checked proof of the Vyper compiler in HOL4, read sentence by sentence against the theorem statements by ' + word(NR) + ' AI readers: ' + word(CL.length) + ' clauses, '
  + word(FI.length) + ' gaps between the post’s wording and the statements, nothing found false, nothing built or run.';
const html = TPL.render({
  title: 'The Vyper compiler proof and its announcement, read clause by clause · cert-machine', bodyRaw: B.join('\n\n'), path: '/vyper-compiler-reading/', lang: 'en',
  footRaw: '<p>Built by tools/build-vyper-reading-page.js from certs/vyper-hol-reading.json. The reading by Carlos Toledo with Claude agents (Anthropic) and gpt-6.2-astra (OpenAI). Unrefereed.</p>',
  desc: DESC
});

/* the words never say more than the record */
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<wbr>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const body = B.join('\n\n'), visible = text(body);
let ours = visible;                                              /* the page's words less the record's quotations of the post */
for (const t of D.not_decided.concat(CL.map((c) => c.clause), FI.map((f) => f.gap))) ours = ours.split(text(esc(Cap(t)))).join(' ').split(text(esc(t))).join(' ');
const DENIAL = 'no gap below says that a theorem is false';     /* the one place the words stand, denied */
need(visible.split(DENIAL).length === 2 && /Nothing was found false/.test(visible), 'the page no longer says, once, that nothing was found false');
need(!/\b(theorems?|proofs?|statements?|compiler) (is|are) (false|wrong|unsound|mistaken|in error|incorrect)\b/i.test(visible.split(DENIAL).join(' ')), 'the page says a theorem is false or the proof wrong');
need(!/\b(the )?first (to|independent|audit|outside|external|check|ever|one to)\b|\bfor the first time\b|\bnobody (else )?has\b|\bmost complete\b/i.test(ours), 'the page claims priority');
need(!/timestamped in Bitcoin/i.test(visible), 'the page says “timestamped in Bitcoin” while the stamps are pending');
need(!/\boperator\b|\bcontrol room\b|\bthe desk\b|\bhandoff\b/i.test(visible), 'a word of the workshop reached the page');
need(!/\b(?:TODO|undefined|NaN|null)\b/.test(visible), 'a placeholder reached the page');
/* hashes: none above the method section; the only commit on the page is the pinned one of the repository that was read */
const surface = text(body.slice(0, body.indexOf('id="method"')));
need(body.indexOf('id="method"') > 0 && !/\b(?=[0-9a-f]*[a-f])[0-9a-f]{12,64}\b/.test(surface), 'a hash is printed above the method section');
need((visible.match(/\b[0-9a-f]{40}\b/g) || []).every((h) => h === D.pin.commit), 'a commit other than the pinned one is printed');
need(!/href="[^"]*\/(?:commit|tree|blob)\/[0-9a-f]{7,40}[/"]/.test(body.split('https://github.com/' + D.pin.repository + '/tree/' + D.pin.commit).join('')), 'a commit link other than the pinned repository’s is on the page');
need(!/<svg|<figure|<canvas/.test(body) && !/class="w-/.test(body), 'a figure or a mark of the grammar reached a page of tables');

fs.mkdirSync(OUTDIR, { recursive: true });
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
console.log('site/vyper-compiler-reading/index.html written: ' + CL.length + ' clauses (' + tallyWords.map((w) => w + ' ' + AM.words[w]).join(', ') + '); as sealed ' + FR.as_sealed_with_A1 + '; ' + FI.length + ' gaps; record of ' + D.generated_utc);
