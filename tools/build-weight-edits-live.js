#!/usr/bin/env node
/* build-weight-edits-live.js — site/weight-edits/index.html: the weight-edit lane, in the open.

   A pre-registered search for small edits to the weights of Qwen3.5-27B that make it answer more maths problems
   correctly, or as many with fewer tokens. Here we are the claimant. The page lets a reader who has never seen the lane
   understand what is tested, how, what has happened so far and what can come out: a status strip, the two claims with
   their bars (the exact conditions one click down, quoted from the rules), ONE figure of the pipeline in the house
   grammar with each stage's standing today, the edits in the queue, what is sealed, the budget, the possible endings,
   who checked the rules, the change log and the deviations.

   EVERY NUMBER AND EVERY STATE IS READ from corpus/weight-edits-live/state.json, written from the lane's own files by
   tools/weight-edits-live-records.js (which refuses when a source no longer says what the record states). This
   builder reads nothing else, runs that script's --check first, and refuses when the record disagrees with itself,
   when the newest page-log entry is not the record's state, or when the page's own words would say what the lane's
   rules for public text forbid (a priority claim, a result of another lane, a person's name, a commit).

   A RUNNING SESSION (2 Dec 2026): while a session's machine runs, the record carries a snapshot of its run folder (the
   step it is at, each run's status word, the client's count of finished answers) and the page shows it in the queue's
   cards, dated by the desk's last copy. No grade, no verdict, no token count and no answer text is read or shown; a
   running session shows its ceiling and its hourly price, never a spend. The page says it reads its records "up to"
   the record's own newest clock (state.json's as_of), not the wall clock of the build.

   UNLISTED: linked from no page, in no sitemap and no series; the sync keeps its folder (the keep list of the site
   sync script) and does not write it. Not on design/marketing.js's list: its one figure prints its record line and
   its stop sentence like any report's.

   usage: node tools/weight-edits-live-records.js && node tools/weight-edits-live-records.js --log "what changed"
          node tools/build-weight-edits-live.js, then `make page` (the sync and the page gates)                    MIT */
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const crypto = require('crypto');
const ROOT = path.resolve(__dirname, '..');
const C = require(path.join(ROOT, 'design', 'components.js'));
const TPL = require(path.join(ROOT, 'design', 'template.js'));
const W = require(path.join(ROOT, 'playground', 'warrant.js'));
const OUTDIR = path.join(ROOT, 'site', 'weight-edits');
const die = (m) => { console.error('WEIGHT-EDITS PAGE REFUSED: ' + m); process.exit(1); };
const need = (ok, m) => { if (!ok) die(m); };
const esc = C.esc, ea = C.escAttr;
const DIR = 'corpus/weight-edits-live/', REC = DIR + 'state.json';
const chk = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'weight-edits-live-records.js'), '--check'], { cwd: ROOT, encoding: 'utf8' });
need(chk.status === 0, 'the record does not re-derive from the lane’s files: ' + ((chk.stderr || '') + (chk.stdout || '')).trim());
const J = (f) => { const p = path.join(ROOT, DIR + f); need(fs.existsSync(p), 'a record is gone: ' + DIR + f); return JSON.parse(fs.readFileSync(p, 'utf8')); };
const sha12 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex').slice(0, 12);
const S = J('state.json'), PL = J('page-log.json');
const N = (x) => Number(x).toLocaleString('en-US');
const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const word = (n) => WORDS[n] || N(n);
const Cap = (s) => s[0].toUpperCase() + s.slice(1);
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const hm = (iso) => { const d = new Date(iso); return String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0') + ' UTC'; };
const day = (iso) => { const d = new Date(iso.length === 10 ? iso + 'T00:00:00Z' : iso); return d.getUTCDate() + ' ' + MON[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); };
const hexwrap = (h) => esc(h).replace(/([0-9a-f]{16})(?=[0-9a-f])/g, '$1<wbr>');
const GH = 'https://github.com/carlostoledo1891/cert-machine/blob/main/';
const link = (rel, text) => '<a href="' + ea(GH + rel) + '">' + (text ? esc(text) : '<span class="m">' + C.breakable(rel) + '</span>') + '</a>';
/* a number, read from its cell of the record: the address goes into the span and tools/check-marks.js reads it back */
const V = (ptr, standing = W.DECIDED, fmt = 'int') => W.val({ rec: { path: REC, ptr }, standing, fmt });
const CH = (ptr, fmt = 'int') => V(ptr, W.CHOSEN, fmt);   /* a number we fixed in advance: a threshold, a size, a ceiling */

/* ---------------------------------------------------------------- the record agrees with itself */
const ST = S.stages, STATES = ['done', 'running', 'waiting', 'not started', 'not needed'], KINDS = { decided: W.DECIDED, computed: W.COMPUTED, chosen: W.CHOSEN };
need(ST.length === S.counts.stages && ST.every((s) => STATES.includes(s.state) && KINDS[s.kind] !== undefined), 'a stage has an unknown state or kind');
need(ST.filter((s) => s.state === 'done').length === S.counts.done && ST.filter((s) => s.state === 'waiting').length === S.counts.waiting && ST.filter((s) => s.state === 'running').length === S.counts.running
  && ST.filter((s) => s.state === 'not started').length === S.counts.not_started && ST.filter((s) => s.state === 'not needed').length === S.counts.not_needed, 'the counts of stages are not the stages’');
need(S.counts.waiting <= 1 && ST.every((s) => s.state !== 'waiting' || s.waits_on), 'more than one stage waits, or one waits on nothing named');
/* a stage is drawn as running only while its session's run folder says so, and a running session has no bill and no result */
const RUNS = S.runs, LIVE = RUNS.filter((r) => r.state === 'running');
need(ST.every((s) => s.state !== 'running' || (s.runs_on && LIVE.some((r) => r.id === s.session))) && LIVE.length === S.counts.running && LIVE.length === S.budget.running && LIVE.length === S.counts.sessions_running, 'a stage runs with no running session behind it, or the counts of running sessions differ');
need(LIVE.every((r) => S.sessions.find((x) => x.id === r.id).spent_usd === null && r.arms.length === r.arms_n && r.arms.filter((a) => a.state === 'finished').length === r.arms_finished
  && r.arms.reduce((a, x) => a + (x.answers || 0), 0) === r.answers && r.arms.filter((a) => a.answers !== null).length === r.arms_counted && r.arms.every((a) => a.problems === null || (a.answers || 0) <= a.problems)), 'a running session carries a bill, or its counts are not its runs’');
need(ST.every((s) => s.state !== 'done' || s.evidence.every((f) => fs.existsSync(path.join(ROOT, f)))), 'a stage is drawn as done while a file that records it is missing');
need(S.sealed.length === S.sealed_counts.all && S.sealed.filter((r) => r.state === 'sealed' || r.state === 'unlocked').length === S.sealed_counts.sealed
  && S.sealed.filter((r) => r.state === 'not drawn yet').length === S.sealed_counts.not_drawn && S.sealed.filter((r) => r.state === 'stamped').length === S.sealed_counts.stamped, 'the counts of sealed rows are not the rows’');
need(S.queue.length === S.round1.queue_length && S.queue[0].id === 'base' && S.queue[1].id === 'R0' && S.queue.filter((q) => q.kind === 'agent').length === S.round1.queued, 'the queue is not the unedited model, R0 and round 1’s slots');
need(S.round1.proposers.reduce((a, p) => a + p.proposed, 0) === S.round1.proposed && S.round1.admitted <= S.round1.proposed, 'round 1’s counts do not add up');
need(S.sessions.length === S.counts.sessions && S.sessions.reduce((a, s) => a + s.ceiling_usd, 0) === S.budget.program_ceiling_usd, 'the session ceilings do not sum to the program’s');
need(S.budget.spent_usd <= S.budget.program_all_five_usd, 'the recorded spend is above every ceiling the rules state');
const NOTHING_RAN = S.counts.sessions_recorded === 0 && S.budget.runs_recorded === 0 && S.budget.machines_recorded === 0;
need(!NOTHING_RAN || (S.budget.spent_usd === 0 && S.outcome.reached === null), 'no session is recorded, yet a spend or an outcome is');
const RULES = S.sealed.find((r) => r.id === 'rules'), T1 = S.sealed.find((r) => r.id === 'test-1'), T2 = S.sealed.find((r) => r.id === 'test-2');
need(RULES && RULES.stamp && T1 && T2, 'the sealed rows do not hold the rules and the two test sets');
/* a row's title never says more than its own note: a Bitcoin block or "pending" stands in both or in neither */
for (const r of S.sealed) {
  need(/pending/.test(r.title) === /Bitcoin confirmation: pending/.test(r.note) || !r.stamp, 'the sealed row ' + r.id + ' says “pending” in its title or its note and not in both');
  need(/Bitcoin block \d+/.test(r.title) === /Bitcoin block \d+/.test(r.note), 'the sealed row ' + r.id + ' names a Bitcoin block in its title or its note and not in both');
  need(!/Bitcoin block \d+/.test(r.title) || (r.stamp && r.stamp.state === 'bitcoin'), 'the sealed row ' + r.id + ' names a Bitcoin block its proof file does not hold');
}
const NEWEST = PL.entries[PL.entries.length - 1];
need(NEWEST && NEWEST.stage === S.now.stage && NEWEST.done === S.counts.done && (NEWEST.running || 0) === S.counts.running && NEWEST.sealed === S.sealed_counts.sealed && NEWEST.spent_usd === S.budget.spent_usd,
  'the newest page-log entry is not the record’s state (' + S.now.stage + ', ' + S.counts.done + ' done, ' + S.counts.running + ' running, ' + S.sealed_counts.sealed + ' sealed, US$' + S.budget.spent_usd + '): add one with node tools/weight-edits-live-records.js --log "…"');
/* the minute the page says it reads its records up to is the records' own: the newest of their clocks */
need(typeof S.as_of === 'string' && Date.parse(S.as_of) >= Date.parse(S.newest_event_utc), 'the record reads up to a minute before its own newest event');
const ASOF = hm(S.as_of) + ' on ' + day(S.as_of);
need(Date.parse(NEWEST.at) >= Date.parse(S.newest_event_utc) - 60000, 'the newest page-log entry is older than the record’s newest event');

/* ---------------------------------------------------------------- states: a word and a shape, never colour alone */
const STATE_KIND = { done: 'held', running: 'open', waiting: 'open', 'not started': 'dep', 'not needed': 'dep' };
const LINE = { decided: 'solid', computed: 'dashed', chosen: 'dotted' };
function glyph(st, cx, cy) {
  if (st === 'done') return '<path d="M' + (cx - 6) + ' ' + cy + ' l4 4 l8 -8" fill="none" stroke="var(--ink)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
  if (st === 'running') return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="var(--ink)"/>';
  if (st === 'waiting') return '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="none" stroke="var(--ink)" stroke-width="1.6"/>';
  return '';
}
const ICON = (st) => '<svg class="ic" viewBox="0 0 22 18" width="22" height="18" aria-hidden="true">'
  + (glyph(st, 11, 9) || '<rect x="4" y="3" width="14" height="12" rx="2" fill="none" stroke="var(--ink-4)" stroke-width="1"/>') + '</svg>';
const stateTag = (st) => C.tag(st.toUpperCase(), STATE_KIND[st]);

/* ---------------------------------------------------------------- THE FIGURE: the pipeline, each stage with its standing today */
const BANDS = [
  { id: 'paper', name: 'On paper', notes: ['no rented machine'] },
  { id: 'practice', name: 'Practice', notes: [N(S.sets.practice) + ' public problems', 'decides nothing'] },
  { id: 'test', name: 'The test', notes: ['sealed problems', 'decides the claims'] }];
need(ST.every((s) => BANDS.some((b) => b.id === s.band)), 'a stage is in no band of the figure');
function pipeSvg(narrow) {
  const hid = narrow ? 'we-hatch-n' : 'we-hatch-w', W0 = narrow ? 360 : 1000;
  const bands = BANDS.map((b) => Object.assign({}, b, { rows: ST.filter((s) => s.band === b.id) }));
  const pos = {}, o = [], LBL = 178, TW = 186, GX = 20, TH = narrow ? 62 : 78, GY = 34, G = 10;
  let H;
  if (!narrow) {
    let y = 8;
    for (const b of bands) { b.y = y; b.rows.forEach((s, i) => { pos[s.id] = { x: LBL + i * (TW + GX), y, w: TW, h: TH }; }); y += TH + GY; }
    H = y - GY + 8;
  } else {
    let y = 0;
    for (const b of bands) { b.y = y; y += 26; b.rows.forEach((s) => { pos[s.id] = { x: 1, y, w: W0 - 2, h: TH }; y += TH + G; }); y += 8; }
    H = y - G - 8 + 2;
  }
  need(Object.values(pos).every((p) => p.x >= 1 && p.x + p.w <= W0 - 1), 'a tile leaves the figure');
  o.push('<svg viewBox="0 0 ' + W0 + ' ' + H + '" role="img" class="we-svg" aria-label="' + ea('The lane as ' + word(ST.length) + ' stages in three bands: ' + ST.map((s) => s.n + ', ' + s.title + ', ' + s.state).join('; ')
    + '. The list below the figure says each in words.') + '">');
  o.push('<defs><pattern id="' + hid + '" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="var(--ink-5)" stroke-width="1"/></pattern></defs>');
  const arrow = (d, hx, hy, dir) => '<path d="' + d + '" fill="none" stroke="var(--ink-4)" stroke-width="1.2"/>'
    + '<path d="' + (dir === 'r' ? 'M' + (hx - 5) + ' ' + (hy - 4) + ' L' + hx + ' ' + hy + ' L' + (hx - 5) + ' ' + (hy + 4) : 'M' + (hx - 4) + ' ' + (hy - 5) + ' L' + hx + ' ' + hy + ' L' + (hx + 4) + ' ' + (hy - 5)) + '" fill="none" stroke="var(--ink-4)" stroke-width="1.2"/>';
  bands.forEach((b, bi) => {
    if (narrow) o.push('<text x="1" y="' + (b.y + 16) + '" class="t-note">' + esc((b.name + ' · ' + b.notes.join(', ')).toUpperCase()) + '</text>');
    else {
      o.push('<text x="0" y="' + (b.y + 26) + '" class="t-lab">' + esc(b.name) + '</text>');
      b.notes.forEach((t, i) => o.push('<text x="0" y="' + (b.y + 45 + i * 16) + '" class="t-note">' + esc(t) + '</text>'));
    }
    b.rows.forEach((s, i) => {
      const p = pos[s.id], nx = b.rows[i + 1] && pos[b.rows[i + 1].id];
      if (nx && !narrow) o.push(arrow('M' + (p.x + p.w + 3) + ' ' + (p.y + p.h / 2) + ' H' + (nx.x - 3), nx.x - 3, p.y + p.h / 2, 'r'));
      if (nx && narrow) o.push('<path d="M24 ' + (p.y + p.h + 1) + ' V' + (nx.y - 1) + '" fill="none" stroke="var(--ink-4)" stroke-width="1.2"/>');
      const nb = !nx && bands[bi + 1] && bands[bi + 1].rows[0] && pos[bands[bi + 1].rows[0].id];
      if (nb && !narrow) { const my = p.y + p.h + GY / 2; o.push(arrow('M' + (p.x + p.w / 2) + ' ' + (p.y + p.h + 3) + ' V' + my + ' H' + (nb.x + nb.w / 2) + ' V' + (nb.y - 3), nb.x + nb.w / 2, nb.y - 3, 'd')); }
    });
  });
  for (const s of ST) {
    const p = pos[s.id], done = s.state === 'done', rec = { path: REC, ptr: '/stages[id=' + s.id + ']/state' };
    const box = 'x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="5"';
    const more = s.waits_on ? 'waits on ' + s.waits_on : s.runs_on ? 'on ' + s.runs_on : '';
    o.push('<g class="we-t" tabindex="0" aria-label="' + ea(s.n + ', ' + s.title + ': ' + s.state + (more ? ', ' + more : '')) + '"><title>' + esc(s.title + ' · ' + s.state + (more ? ' · ' + more : '')) + '</title>');
    /* a stage with a record takes the line of what its output rests on; a stage with none has no mark: the void */
    if (done) o.push('<rect ' + box + ' fill="var(--surface2)"/><rect ' + box + ' ' + W.attrs(KINDS[s.kind], { width: 2, rec }) + '/>');
    else o.push('<rect ' + box + ' fill="var(--sunk)"/><rect ' + box + ' class="w-void" fill="url(#' + hid + ')" stroke="var(--rule-strong)" stroke-width="1" data-rec="' + ea(REC + '#' + rec.ptr) + '"/>');
    const tcls = s.state === 'not started' || s.state === 'not needed' ? 't-lab we-dim' : 't-lab', scls = done || s.state === 'waiting' || s.state === 'running' ? 't-key' : 't-warn';
    o.push('<text x="' + (p.x + (narrow ? 12 : 14)) + '" y="' + (p.y + 24) + '" class="' + tcls + '">' + esc(s.n + ' · ' + s.title) + '</text>');
    o.push('<text x="' + (p.x + (narrow ? 12 : 14)) + '" y="' + (p.y + (narrow ? 45 : 43)) + '" class="t-ax">' + esc(s.tile) + '</text>');
    if (narrow) o.push('<text x="' + (p.x + p.w - 30) + '" y="' + (p.y + 24) + '" text-anchor="end" class="' + scls + '">' + esc(s.state.toUpperCase()) + '</text>' + glyph(s.state, p.x + p.w - 16, p.y + 20));
    else o.push('<text x="' + (p.x + 14) + '" y="' + (p.y + 64) + '" class="' + scls + '">' + esc(s.state.toUpperCase()) + '</text>' + glyph(s.state, p.x + p.w - 20, p.y + 60));
    o.push('</g>');
  }
  o.push('</svg>');
  const svg = o.join('');
  /* the only dash patterns are the grammar's, written by playground/warrant.js on a mark that carries its standing */
  for (const m of svg.matchAll(/<[a-z]+\b[^>]*stroke-dasharray="[^"]*"[^>]*>/g)) need(/class="w-(computed|chosen)"/.test(m[0]), 'a dash pattern on a mark with no standing');
  return svg;
}
const WIDE = pipeSvg(false), NARROW = pipeSvg(true);
const HERO = C.figure({
  hero: true, svgRaw: WIDE, svgNarrowRaw: NARROW, record: REC,
  stop: 'a stage is drawn as done while a file that records it is missing, or the record does not re-derive from the lane’s files',
  captionRaw: 'The lane’s ' + word(ST.length) + ' stages, as the records stood at ' + esc(ASOF) + '. A tile’s outline says what the stage’s output rests on: solid, an exact decision; dashed, a claim or a computed number that decides nothing; dotted, a pick made by a fixed rule. A hatched tile has nothing recorded yet, so no mark is drawn for it. The tick, the dot, the ring and the words say the state without the line styles.'
});
const KEY = '<div class="wide we-key" aria-label="the states">' + STATES.filter((st) => ST.some((s) => s.state === st))
  .map((st) => '<span>' + ICON(st) + esc(st) + ' <span class="we-kn">' + N(ST.filter((s) => s.state === st).length) + '</span></span>').join('') + '</div>';
const LEGEND = '<div class="wide">' + W.legendHtml({ from: WIDE }) + '</div>';
const stageItem = (s) => '<li class="we-si"><span class="we-ss">' + ICON(s.state) + stateTag(s.state) + '</span>'
  + '<span class="we-stt"><span class="m">' + s.n + '</span> ' + esc(s.title) + '</span><span class="we-sn">' + esc(s.plain) + '</span>'
  + (s.waits_on ? '<span class="we-sw"><b>Waits on:</b> ' + esc(s.waits_on) + '.</span>' : '')
  + (s.runs_on ? '<span class="we-sw"><b>Running on</b> ' + esc(s.runs_on) + '.</span>' : '')
  + '<span class="we-sk">' + (s.state === 'done' ? 'Drawn ' : 'When it is recorded, drawn ') + LINE[s.kind] + ': ' + esc(s.kind_why) + '.</span></li>';
const STAGELIST = '<div class="wide"><div class="we-grid g3">' + BANDS.map((b) => '<article class="we-card"><div class="we-k">' + esc(b.notes.join(' · ')) + '</div><h3>' + esc(b.name) + '</h3><ul class="we-sl">'
  + ST.filter((s) => s.band === b.id).map(stageItem).join('') + '</ul></article>').join('') + '</div></div>';
const NOW = S.now.state === 'waiting' ? '<b>Today the lane waits at stage ' + ST.find((s) => s.id === S.now.stage).n + ', ' + esc(S.now.title) + '.</b> It waits on ' + esc(S.now.waits_on) + '.'
  : S.now.state === 'running' ? '<b>Today the lane is at stage ' + ST.find((s) => s.id === S.now.stage).n + ', ' + esc(S.now.title) + ', and it is running</b> on ' + esc(S.now.runs_on) + '.'
    : '<b>Every stage is recorded, or not needed.</b>';
const HOWSEC = '<section class="we-sec" id="how"><div class="col sec-head"><div class="lab">how it runs</div><h2>From a proposal to a claim, stage by stage</h2></div>'
  + '<div class="col">' + C.pRaw('An edit is proposed, checked against the declared family, screened on public practice problems, and frozen as a finalist before any sealed problem is opened. Only then is it tested, once. ' + NOW) + '</div>'
  + HERO + KEY + LEGEND + STAGELIST + '</section>';

/* ---------------------------------------------------------------- the header and the status strip */
const TITLE = 'Can a small edit make an open AI model better at maths?';
const HEADER = C.header({ eyebrow: 'cert-machine · a search, in the open', title: TITLE,
  deck: S.outcome.reached === 'null'
    ? 'We looked for small changes to the weights of ' + S.model.name + ', an open model, that make it answer more maths problems correctly, or as many with fewer tokens. The claim would have been ours, so the rules, the code and the test problems were sealed before anything ran. On the sealed test no edit passed.'
    : 'We are looking for small changes to the weights of ' + S.model.name + ', an open model, that make it answer more maths problems correctly, or as many with fewer tokens. This time the claim would be ours. So the rules, the code and the test problems are sealed before anything runs, and an outside party replays any result before we say it works.' })
  + '<div class="col">' + C.scope('A lane page, rebuilt from its records; this build reads them up to ' + ASOF + '.' + (NOTHING_RAN ? ' Nothing has run on any model yet.' : LIVE.length ? ' A practice session is running, and nothing it produces is graded yet.' : '')
    + ' Nothing on this page is refereed. Its change log at the foot says what changed.') + '</div>';
need(S.sealed_counts.not_drawn === 0 || S.sealed_counts.not_drawn === 2, 'one test set is drawn and the other is not');
const testsWord = S.sealed_counts.not_drawn === 2 ? 'Not drawn yet' : T2.state === 'unlocked' ? 'Both unlocked' : T1.state === 'unlocked' ? 'Set 1 unlocked' : 'Sealed';
const AMS = S.amendments, amN = AMS.length ? word(AMS.length) + ' amendment' + (AMS.length === 1 ? '' : 's') + ' since' : 'no amendment since';
/* money: a billed charge is a figure from the spend record; a running machine has a ceiling and a price, and no figure of its own */
const liveWords = LIVE.map((r) => 'session ' + r.id).join(' and ');
const BILLED = S.budget.spend_file !== null;
const STATS = C.stats([
  { k: 'the rules', v: RULES.state === 'sealed' ? 'Sealed' : Cap(RULES.state), n: 'on ' + day(S.sealed_on) + '; ' + amN + (RULES.stamp.state === 'bitcoin' ? '; the timestamp proof names a Bitcoin block' : '; the timestamp’s Bitcoin confirmation is pending') },
  { k: 'the test problems', v: testsWord, nRaw: 'two sets of ' + CH('/sets/test_1') + ' problems each' + (T1.state === 'sealed' ? ', drawn and not opened' : '') },
  { k: 'sessions recorded', vRaw: V('/counts/sessions_recorded') + ' of ' + CH('/counts/sessions'), n: LIVE.length ? liveWords + ' is running now on a rented GPU' : NOTHING_RAN ? 'no rented machine is recorded for this lane' : 'sessions on a rented GPU with their record written' },
  BILLED ? { k: 'billed so far', vRaw: 'US$' + V('/budget/spent_usd', W.COMPUTED, 'raw'), nRaw: (LIVE.length ? 'a machine is running and not billed yet; ' : '') + 'the ceiling is about US$' + CH('/budget/program_ceiling_usd') }
    : { k: 'billed so far', v: LIVE.length ? 'Nothing yet' : 'Nothing', nRaw: (LIVE.length ? 'a machine is running under a ceiling of US$' + CH('/runs[id=' + LIVE[0].id + ']/ceiling_usd') + '; ' : '') + 'the whole program’s ceiling is about US$' + CH('/budget/program_ceiling_usd') }]);
const NO_RESULT = S.outcome.reached === null;   /* no record of the sealed test exists: practice records decide nothing */
const LEAD = '<div class="col"><div class="note ne"><span class="lab">before anything else</span>' + C.plainList([
  NO_RESULT ? { b: 'No result exists yet.', text: (NOTHING_RAN ? 'Nothing has run on any model.' : LIVE.length ? Cap(liveWords) + ' is generating answers on ' + (LIVE.every((r) => /^1/.test(r.id)) ? 'practice problems' : 'the sealed test problems') + ', and nothing is graded until it has ended.'
      : S.counts.sessions_recorded ? 'The practice sessions recorded so far only choose which edits go on. In the rules’ words: “' + S.words.no_dev_gain + '”' : 'A practice session has run and its answers are not graded yet.') + ' No number on this page says what any edit does.' }
    : S.outcome.reached === 'null' ? { b: 'No edit passed.', raw: 'On the ' + CH('/outcome/n') + ' sealed problems, none of the ' + word(S.outcome.rows.length) + ' frozen edits passed its bar' + (S.outcome.rows.some((r) => r.verdict === 'REFUTED') ? '' : ', and none was refuted')
        + '. The rules’ words for this are “' + esc(S.words.not_passed) + '”, and they say what the words mean: ' + esc(S.words.null_meaning) + ' The numbers are under <a href="#outcome">what the sealed test showed</a>.' }
    : { b: 'Read the state, not a headline.', text: 'What has run and what it showed is in the stages and the endings below, each read from its record.' },
  { b: 'This time the claim would be ours.', raw: 'The rules say of themselves: “' + esc(S.words.claimant) + '” An outside party replays any result before the word “' + esc(S.words.w1_replayed) + '” is used.' },
  { b: 'Practice numbers decide nothing.', text: 'Edits are screened on public practice problems that the proposers can read. Only the sealed problems decide, and each finalist is looked at there once.' }]
  .concat(AMS.length ? [{ b: 'The rules have been amended ' + (AMS.length === 1 ? 'once' : AMS.length === 2 ? 'twice' : word(AMS.length) + ' times') + ' since they were sealed.',
    raw: (AMS.every((a) => a.stamped_before) ? 'Each amendment was stamped before the step it changes. ' : '') + 'What went wrong, what changed and what it weakens is set out in plain words under <a href="#deviations">deviations</a>.' }] : [])) + '</div></div>';

/* ---------------------------------------------------------------- what we are testing */
const B = '/bar/';
const condList = (rows) => '<ul class="we-cond">' + rows.map((c) => '<li><span class="we-ci"><span class="m">' + esc(c.id) + '</span> ' + esc(c.condition) + '</span><span class="we-cp"><b>Passes iff</b> ' + esc(c.passes_iff) + '</span></li>').join('') + '</ul>';
const RULES_DETAILS = '<div class="wide"><details class="more" id="rules-exact"><summary>The exact conditions, quoted from the rules</summary><div class="col">'
  + C.pRaw('Quoted from ' + link(RULES.file, 'the sealed rules') + '. In them, the base is the unedited model; S82 is the model card’s recommended settings with answers of up to ' + CH(B + 'max_tokens') + ' tokens; test-1 and test-2 are the two sealed sets; δ is the edit’s accuracy minus the base’s; R is the edit’s total tokens over the base’s; COMPUTED marks a number that is recorded and decides nothing. “[…]” marks words left out of a quotation.')
  + '<h3>Claim 1 (W1): “' + esc(S.words.w1_label) + '”</h3>' + condList(S.bar.W1.conditions)
  + C.pRaw('W1 is CERTIFIED only if all ' + word(S.bar.W1.conditions.length) + ' hold. It is REFUTED iff ' + esc(S.bar.W1.refuted_iff) + '. Anything else is REFUSED, and the record names the condition that failed.')
  + '<h3>Claim 2 (W2): “' + esc(S.words.w2_label) + '”</h3>' + condList(S.bar.W2.conditions)
  + C.pRaw('W2 is CERTIFIED only if all ' + word(S.bar.W2.conditions.length) + ' hold. It is REFUTED iff ' + esc(S.bar.W2.refuted_iff) + '. Anything else is REFUSED, and the record names the condition that failed.')
  + '</div></details></div>';
const CLAIMS = '<div class="wide"><div class="we-grid g2">'
  + '<article class="we-card"><div class="we-k">claim 1</div><h3>More correct answers</h3>'
  + '<p>On ' + CH('/sets/test_1') + ' sealed problems, the edited model must beat the unedited one by at least ' + CH(B + 'gain_points', 'raw') + ' points of accuracy, in an exact test at the ' + CH(B + 'level_look', 'raw') + ' level.</p>'
  + '<p>The gain must not come only from answers the unedited model left unfinished. It must hold on a second sealed set of ' + CH('/sets/test_2') + ' problems, with no significant loss on a second benchmark of ' + V('/sets/math500') + ' problems. Two graders that share no code must both say so.</p>'
  + '<p class="we-say">If it passes, the words are “' + esc(S.words.w1_passed) + '”.</p></article>'
  + '<article class="we-card"><div class="we-k">claim 2</div><h3>Fewer tokens, no significant loss of accuracy</h3>'
  + '<p>On the same sealed problems, the edited model’s answers must be shorter on significantly more problems than longer (an exact test at the ' + CH(B + 'level_look', 'raw') + ' level) and use at most ' + CH(B + 'ratio', 'raw') + ' of the unedited model’s tokens in total, with the saving visible in the bytes of the text too.</p>'
  + '<p>Accuracy must show no significant loss on either sealed set or on the second benchmark, and the answers must be shorter again on the second set. At most ' + word(S.caps.efficiency) + ' edit is tested for this claim.</p>'
  + '<p class="we-say">If it passes, the words are “' + esc(S.words.w2_passed) + '”.</p></article></div></div>';
const TESTING = '<section class="we-sec" id="claims"><div class="col sec-head"><div class="lab">what we are testing</div><h2>Two claims, each with its bar fixed in advance</h2></div>'
  + '<div class="col">' + C.pRaw('Our own graders judge, at the settings the model’s card recommends, on test problems sealed before any run. At most ' + CH(B + 'looks') + ' looks at the sealed problems are allowed in all, each at the ' + CH(B + 'level_look', 'raw') + ' level, so the chance of any false pass is at most ' + CH(B + 'family_level', 'raw') + '.') + '</div>'
  + CLAIMS + RULES_DETAILS + '</section>';

/* ---------------------------------------------------------------- the edits in the queue */
const qk = (q) => q.kind === 'base' ? 'the baseline' : q.kind === 'reference' ? 'R0 · the reference · from the paper' : 'slot ' + q.slot + ' · proposed by ' + q.proposer_name;
const qp = (q) => q.kind === 'base' ? esc(q.plain)
  : q.kind === 'reference' ? 'The edit published in the paper “' + esc(S.paper.title) + '” (arXiv ' + esc(S.paper.arxiv) + '): it ' + esc(q.plain) + '. It is always screened.'
    : esc(Cap(q.plain)) + '.';
/* a run of the queue on its machine: a word, a shape and a count of answers. Never a grade: nothing here is derived from an answer's text */
const ARM_ICON = { finished: 'done', generating: 'running', loading: 'running', building: 'running', started: 'running' };
const armOf = (q) => { for (const r of RUNS) { const a = r.arms.find((x) => x.id === q.id); if (a) return { r, a }; } return null; };
const armLine = (q) => { const x = armOf(q); if (!x) return '';
  const ptr = '/runs[id=' + x.r.id + ']/arms[id=' + x.a.id + ']';
  return '<p class="we-run">' + ICON(ARM_ICON[x.a.state] || 'not started') + C.tag(x.a.state_words.toUpperCase(), x.a.state === 'finished' ? 'held' : ARM_ICON[x.a.state] ? 'open' : 'dep')
    + (x.a.answers !== null ? '<span>' + V(ptr + '/answers', W.COMPUTED) + (x.a.problems === null ? '' : ' of ' + CH(ptr + '/problems')) + ' answers counted</span>'
      : x.a.state === 'queued' ? (x.a.problems === null ? '' : '<span>' + CH(ptr + '/problems') + ' problems to answer</span>') : '<span>no count of answers in the desk’s copy yet</span>') + '</p>'; };
const QUEUE_CARDS = '<div class="wide"><div class="we-grid g3">' + S.queue.map((q) => '<article class="we-card"><div class="we-k">' + esc(qk(q)) + '</div><h3>' + esc(q.title) + '</h3><p>' + qp(q) + '</p>'
  + (q.spec ? '<p class="we-spec"><span class="m">' + esc(q.spec) + '</span> · ' + V('/queue[id=' + q.id + ']/tensors') + ' tensors</p>' : '') + armLine(q) + '</article>').join('') + '</div></div>';
need(RUNS.every((r) => r.id !== '1a' || r.arms.every((a) => S.queue.some((q) => q.id === a.id))), 'session 1a ran something that is not in the queue the page shows');
const runPara = (r) => { const ptr = '/runs[id=' + r.id + ']';
  return r.state === 'running'
    ? '<b>Session ' + esc(r.id) + ' is running these ' + word(r.arms_n) + ' now</b>, one after the other, on one rented GPU' + (r.price_usd_per_hour === null ? '' : ' at US$' + V(ptr + '/price_usd_per_hour', W.COMPUTED, 'raw') + ' per hour') + ', under a ceiling of US$' + CH(ptr + '/ceiling_usd')
      + '. ' + (r.read_utc ? 'When the desk last copied its folder, at ' + esc(hm(r.read_utc)) + ' on ' + esc(day(r.read_utc)) + ', ' : 'At the last reading, ') + esc(r.phase_words) + ': ' + V(ptr + '/arms_finished', W.COMPUTED) + ' of ' + CH(ptr + '/arms_n') + ' runs had finished generating, and '
      + (r.arms_counted ? V(ptr + '/answers', W.COMPUTED) + (r.problems === null ? '' : ' of ' + CH(ptr + '/problems')) + ' answers were counted' : 'no count of finished answers had reached the desk’s copy') + '. <b>Answers are counted here, never graded.</b> No number below says whether an answer is correct, and nothing is graded until the session has ended. A file still being written is copied only when a copy catches it whole, so a count can trail the machine.'
    : '<b>Session ' + esc(r.id) + ' has run these ' + word(r.arms_n) + '</b> on one rented GPU: ' + V(ptr + '/arms_finished', W.COMPUTED) + ' of ' + CH(ptr + '/arms_n') + ' runs finished generating, with ' + V(ptr + '/answers', W.COMPUTED) + (r.problems === null ? '' : ' of ' + CH(ptr + '/problems'))
      + ' answers counted. A count of answers says nothing about whether one is correct: ' + (S.sessions.find((x) => x.id === r.id).state === 'recorded' ? 'the grades are in the session’s record.' : 'the answers are not graded yet.'); };
const RUN1A = RUNS.find((r) => r.id === '1a');
/* NO LINK TO A CANDIDATE'S OWN FILE (2 Dec 2026). corpus/weight-edits/candidates/<identity>.json is the proposer's file
   byte for byte and carries its rationale; two of round 1's rationales quote numbers of another lane's records, which
   this page never states. The hashes identify each edit; ROUND1-SLOTS.json (terms and keys, no rationale) is linked. */
const QUEUE_HASHES = '<div class="wide"><details class="more"><summary>The identity of each edit, as hashes</summary><div class="col">'
  + C.pRaw('The identity is the sha256 of an edit’s canonical description. The effect key and the bytes key identify what it does to the weights, so two descriptions of the same change count once.')
  + '<ul class="we-hl">' + S.queue.filter((q) => q.identity).map((q) => '<li><b>' + esc(q.id) + '</b><br>identity <span class="hx">' + hexwrap(q.identity) + '</span><br>effect key <span class="hx">' + hexwrap(q.effect_key)
    + '</span><br>bytes key <span class="hx">' + hexwrap(q.bytes_key) + '</span></li>').join('') + '</ul>'
  + C.pRaw('All of round 1: ' + link(S.round1.file) + '. Every proposal and the reason its proposer gave are kept there and in the folder beside the rules, whether queued or not.') + '</div></details></div>';
const [PC, PA] = S.round1.proposers;
const QUEUE = '<section class="we-sec" id="queue"><div class="col sec-head"><div class="lab">the edits in the queue</div><h2>' + Cap(word(S.queue.length)) + ' runs: the unedited model, the paper’s edit and ' + word(S.round1.queued) + ' proposals</h2></div>'
  + '<div class="col">' + C.pRaw('An edit may shift or scale some of ' + V('/family/touchable_tensors') + ' small tensors (dt_bias and A_log in the linear-attention layers, and the gains of the norms) by a value from a fixed grid. It never touches a weight matrix. In round 1, ' + esc(PC.name) + ' proposed ' + V('/round1/proposers[id=' + PC.id + ']/proposed') + ' edits and ' + esc(PA.name) + ' ' + V('/round1/proposers[id=' + PA.id + ']/proposed')
    + '. The family check admitted ' + V('/round1/admitted') + ' of the ' + V('/round1/proposed') + ', and ' + V('/round1/queued') + ' fill the round’s slots.'
    + (S.round1.same_weights_pairs ? ' ' + Cap(word(S.round1.same_weights_pairs)) + ' pair of proposals makes the same weights and counts once.' : '')
    + ' Still to come: ' + CH('/caps/agent_round2') + ' more from the agents, and up to ' + CH('/caps/self') + ' proposed by the model itself.') + (RUN1A ? C.pRaw(runPara(RUN1A)) : '') + '</div>'
  + QUEUE_CARDS + QUEUE_HASHES + '</section>';

/* ---------------------------------------------------------------- what is sealed */
const SEAL_KIND = { sealed: 'held', stamped: 'held', unlocked: 'held', 'not drawn yet': 'dep', changed: 'open' };
const sealTag = (r) => C.tag(r.state.toUpperCase(), SEAL_KIND[r.state] || 'dep');
const SEALED = '<section class="we-sec" id="sealed"><div class="col sec-head"><div class="lab">what is sealed</div><h2>Fixed before any run, and how you can tell</h2></div>'
  + '<div class="col">' + C.pRaw('A seal here is a hash committed in public before the thing it fixes is used; the rules, each amendment to them and the record of the test sets carry a timestamp proof as well. Each row says only what its file shows today.')
  + '<ul class="we-seal">' + S.sealed.map((r) => '<li>' + sealTag(r) + '<b>' + esc(r.title) + '</b></li>').join('') + '</ul></div>'
  + '<div class="wide"><details class="more" id="sealed-how"><summary>How you can tell, row by row</summary><div class="col"><ul class="we-seal">'
  + S.sealed.map((r) => '<li><b>' + esc(r.what) + '</b><span>' + esc(r.note) + '</span>' + (r.file ? '<span class="we-st">' + link(r.file) + '</span>' : '') + '</li>').join('') + '</ul></div></details></div></section>';

/* ---------------------------------------------------------------- the budget */
const BUDGET = C.section({ lab: 'the budget', title: 'A ceiling for every session, set in advance', id: 'budget',
  bodyRaw: C.pRaw('Each session is one rented GPU with a ceiling: the machine is set to delete itself at the deadline its ceiling gives. '
      + (BILLED ? 'Billed so far: US$' + V('/budget/spent_usd', W.COMPUTED, 'raw') + ', ' + esc(S.budget.spend_note) + '.' : 'Billed so far: nothing (' + esc(S.budget.spend_note) + ').')
      + LIVE.map((r) => ' Session ' + esc(r.id) + '’s machine' + (r.started_utc ? ' started at ' + esc(hm(r.started_utc)) + ' on ' + esc(day(r.started_utc)) : ' is running') + (r.deadline_utc ? ' and stops itself by ' + esc(hm(r.deadline_utc)) + ' on ' + esc(day(r.deadline_utc)) + ' at the latest' : '')
        + ', so that it cannot pass its ceiling of US$' + CH('/runs[id=' + r.id + ']/ceiling_usd') + '.').join(''))
    /* the ceiling and the bill come before the long cell: on a phone the table scrolls in its own box, and the money stays in view */
    + C.table({ cols: [{ h: 'session' }, { h: 'ceiling' }, { h: 'billed' }, { h: 'what runs' }],
      rows: S.sessions.map((s) => [{ raw: '<b>' + esc(s.id) + '</b>' }, { raw: s.ceiling_restated_by
        ? 'US$' + CH('/sessions[id=' + s.id + ']/ceiling_now_usd') + ', stated again by amendment ' + esc(s.ceiling_restated_by) + '; sealed at US$' + CH('/sessions[id=' + s.id + ']/ceiling_usd')
        : 'US$' + CH('/sessions[id=' + s.id + ']/ceiling_usd') },
        s.spent_usd === null ? (s.state === 'running' ? 'running; not billed yet' : s.state === 'not run' ? 'not run' : 'not itemised') : { raw: 'US$' + V('/sessions[id=' + s.id + ']/spent_usd', W.COMPUTED, 'raw') }, s.what]) })
    + C.pRaw('The three practice sessions together: at most US$' + CH('/budget/dev_stage_ceiling_usd') + '. The whole program, if one finalist reaches session 3: at most about US$' + CH('/budget/program_ceiling_usd') + '. Each further finalist that reaches it adds about US$' + CH('/budget/per_further_finalist_usd')
      + ', so about US$' + CH('/budget/program_all_five_usd') + ' if all ' + word(S.bar.looks) + ' do. These are sums of the ceilings as sealed: they leave out failed or replacement machines, raised ceilings and any replay we pay for. '
      + (S.sessions.some((s) => s.ceiling_restated_by) ? S.sessions.filter((s) => s.ceiling_restated_by).map((s) => 'Session ' + esc(s.id) + '’s ceiling was stated again from session 1b’s measured timing before its machine was created: US$'
        + CH('/sessions[id=' + s.id + ']/ceiling_now_usd') + ' in place of US$' + CH('/sessions[id=' + s.id + ']/ceiling_usd') + ' (amendment ' + esc(s.ceiling_restated_by) + ').').join(' ')
        : 'Session 2’s ceiling is stated again from session 1b’s measured timing before that machine is created.')) });

/* ---------------------------------------------------------------- what can come out */
const END = [
  { key: 'accuracy', k: 'ending A', t: 'An edit answers more problems correctly',
    raw: 'The words would be “' + esc(S.words.w1_passed) + '”. The deliverable is a claim with its sealed evidence: the rules, the code, every answer of both models on the sealed problems and both graders’ verdicts, with an invitation to the paper’s authors to replay it on their own machines. Only when a replay agrees do the rules allow the word “' + esc(S.words.w1_replayed) + '”.' },
  { key: 'tokens', k: 'ending B', t: 'Only the token claim passes',
    raw: 'The words would be “' + esc(S.words.w2_passed) + '”, with N read from the sealed test and rounded down. The same evidence and the same invitation come with it. The rules’ own limit on the words: ' + esc(S.words.w2_never) },
  { key: 'null', k: 'ending C', t: 'Nothing passes',
    raw: 'A published null: the full ledger of every edit tried, with its numbers, and for each finalist the condition that failed. The words are “' + esc(S.words.not_passed) + '”, and the rules say what they mean: ' + esc(S.words.null_meaning) + ' If the unedited model beats an edit on the sealed problems by the same exact test, the ledger says that too.' }];
const ENDINGS = '<div class="wide"><div class="we-grid g3">' + END.map((e) => '<article class="we-card' + (S.outcome.reached === e.key ? ' we-on' : '') + '"><div class="we-k">' + esc(e.k) + (S.outcome.reached === e.key ? ' · ' + stateTag('done') : '') + '</div><h3>' + esc(e.t) + '</h3><p>' + e.raw + '</p></article>').join('') + '</div></div>';
const OUTCOMES = '<section class="we-sec" id="endings"><div class="col sec-head"><div class="lab">what can come out</div><h2>Three endings, each one a deliverable</h2></div>'
  + '<div class="col">' + C.pRaw((S.outcome.reached === null ? 'None of them has happened. ' : '') + 'Whichever it is, it is published: “' + esc(S.words.records_pushed) + '”') + '</div>' + ENDINGS
  + '<div class="col we-gap"><h3 id="not-claimed">What this page does not claim</h3>' + C.pRaw('Each line is the rules’ own sentence. In them, “dev” means the practice problems, a “pod” is a rented machine, “the desk” is the session that runs the checks, F0 is the family of edits and R0 is the paper’s edit.')
  + C.plainList(S.not_claimed.map((x) => ({ b: x.lead, text: x.text }))) + '</div></section>';

/* ---------------------------------------------------------------- who checked the rules */
const [R1, R2] = S.redteam.rounds;
const REDTEAM = C.section({ lab: 'who checked the rules', title: 'Two rounds of attack before the seal', id: 'red-team',
  bodyRaw: C.pRaw('Before the rules were sealed, a model from another family than the one that runs the checks, ' + esc(S.redteam.reader) + ', was asked to break them. It read them twice on ' + esc(S.redteam.on) + ': ' + V('/redteam/rounds/0/findings') + ' findings, then ' + V('/redteam/rounds/1/findings')
    + ' more on the revised text. Every one has an answer row that says what changed and where. Of round 1’s, ' + V('/redteam/rounds/0/confirmed') + ' were confirmed, ' + V('/redteam/rounds/0/partly') + ' partly and ' + V('/redteam/rounds/0/not_confirmed') + ' not. The same reader reads the finalists’ list before the sealed problems are opened.')
    + C.plainList([
      { b: 'Round 1, the report.', raw: link(R1.report) },
      { b: 'Round 2, the report.', raw: link(R2.report) },
      { b: 'The answers, one row per finding.', raw: link(S.redteam.answers) },
      { b: 'The rules as they stood before the red-team.', raw: link(S.redteam.before) },
      { b: 'The checks of each finding against its source.', raw: S.redteam.checks.map((f) => link(f)).join(', ') }])
    + C.pRaw('A red-team by a model is a reading, not a referee.') });

/* ---------------------------------------------------------------- one click down: the records */
const trustBody = [
  C.pRaw('<b>Every number and every state on this page is read from one record.</b> <span class="m">tools/weight-edits-live-records.js</span> writes <span class="m">' + esc(REC) + '</span> (sha256 <span class="hx">' + sha12(REC) + '</span>) from the lane’s own files and refuses when a source no longer says what the record states. This page is built from it by <span class="m">tools/build-weight-edits-live.js</span>, which re-derives it before every build.'),
  C.pRaw('<b>The sources</b>, in the cert-machine repository:'),
  C.table({ cols: [{ h: 'source' }, { h: 'sha256, 12 hex digits' }], rows: S.sources.map((s) => [{ raw: link(s.file) }, { raw: '<span class="hx">' + esc(s.sha256_12) + '</span>' }]) }),
  C.pRaw('<b>The seals, by hash.</b> ' + S.sealed.filter((r) => r.sha256).map((r) => esc(r.what) + ': <span class="m">' + C.breakable(r.file) + '</span>, sha256 <span class="hx">' + hexwrap(r.sha256) + '</span>').join('; ') + '.'),
  C.pRaw('<b>The timestamp proofs</b>, each read as it stands in its file. A pending attestation shows that a calendar server received the digest, by the calendar’s own clock, and nothing more; a proof says “Bitcoin” here only once its file holds a block.'),
  C.table({ cols: [{ h: 'what is stamped' }, { h: 'the digest in the proof' }, { h: 'what the proof holds today' }],
    rows: S.sealed.filter((r) => r.stamp).filter((r, i, a) => a.findIndex((x) => x.stamp.file === r.stamp.file) === i).map((r) => [{ raw: esc(r.id === 'test-1' ? 'The record of the two sealed test sets' : r.what) + '<br>' + link(r.stamp.file) },
      { raw: '<span class="hx">' + hexwrap(r.stamp.digest) + '</span>' },
      r.stamp.state === 'bitcoin' ? 'Bitcoin block ' + r.stamp.bitcoin_block : 'pending attestations at ' + r.stamp.calendars.join(', ') + '; no Bitcoin block']) }),
  C.pRaw('<b>What the build refuses.</b> The record is not written when: a threshold, a ceiling or a quoted sentence is no longer in the rules as sealed; the rules file no longer begins with the sealed bytes, or a proof no longer stamps the bytes its row names; a sentence of an amendment in plain words no longer stands on that amendment’s text; a file of round 1, or a queued edit’s file, no longer hashes to its recorded value; the answer rows are not one per finding; the session ceilings do not sum to the rules’ totals; a stage reads as done while a file that records it is missing; a session has ended and no billed charge is recorded for it. The page is not built when: the record does not re-derive; its counts are not its rows’; a sealed row says “pending” or names a block in its title and not in its note; a stage is drawn as running with no running session behind it; the newest change-log entry is not the record’s state; its own words name a person, another lane’s result or a commit.'),
  C.pRaw('<b>A running session is a snapshot.</b> While a machine runs, the desk copies its folder every few minutes. From that folder this page reads the step the machine is at, each run’s status word and the count of finished answers that the machine’s own client keeps. It reads no answer, no grade and no token count. The record is rewritten to refresh the snapshot; between two rewrites the build accepts the record only if the folder is at or past it.'),
  C.pRaw('<b>How to read a mark.</b> A plain number is counted from a file or decided exactly. A number underlined in dots is one we fixed in advance: a threshold, a size, a ceiling. A number underlined in dashes is one somebody printed and nothing here decided, such as a bill.'),
  W.legendHtml()];
const TRUST = C.section({ lab: 'one click down', title: 'The records behind this page', id: 'trust', wide: true,
  bodyRaw: '<div class="wide"><details class="more trust"><summary>The record, the sources, the hashes and the rules of the build</summary><div class="col">' + trustBody.join('\n') + '</div></details></div>' });

/* ---------------------------------------------------------------- the change log and the deviations */
const amItem = (a) => '<li id="dev-' + ea(a.id) + '"><b>' + esc(a.id) + ' · ' + esc(hm(a.at_utc)) + ' on ' + esc(day(a.at_utc)) + (a.title ? ' · ' + esc(a.title) : '') + '</b>'
  + (a.parts ? a.parts.map((t) => '<span>' + esc(t) + '</span>').join('') + '<span class="we-st">' + esc(a.stamp_words) + '</span>' : '<span>Not yet put into plain words on this page. Its own text is in the rules. ' + esc(a.stamp_words) + '</span>') + '</li>';
const CHANGES = C.section({ lab: 'changes', title: 'Changes to this page, and deviations from the rules', id: 'changes',
  bodyRaw: C.plainList(PL.entries.slice().reverse().map((e) => ({ b: e.at.replace('T', ' ').replace('Z', ' UTC') + '.', text: e.what + ' (At that time: ' + N(e.done) + ' stages done' + (e.running ? ', ' + N(e.running) + ' running' : '') + ', ' + N(e.sealed) + ' sealed rows sealed, US$' + e.spent_usd + ' billed.)' })))
    + '<h3 id="deviations">Deviations from the rules</h3>'
    + (AMS.length ? C.pRaw('A deviation here is an amendment: a dated section appended to the rules, which are then stamped again. The rules as sealed stay byte for byte in a file of their own. Each amendment is put in plain words below; its own text is at the end of ' + link(AMS[0].file, 'the rules') + '.')
      + '<ul class="we-seal we-dev">' + AMS.map(amItem).join('') + '</ul>' : C.pRaw('None. The rules file is byte for byte the one that was sealed.')) });

/* ---------------------------------------------------------------- the page */
/* ---------------------------------------------------------------- what the sealed test showed (only once its record exists)
   Every figure is read from the page's record, which reads certs/weight-edits-test.json: a count of answers both
   graders call correct, the pairs of the rules' two readings, the verdict and the one condition the record names.
   The token percentage of an edit whose token claim did not pass is COMPUTED and says so beside the number. */
const OC = S.outcome, OP = (id, k) => '/outcome/rows[id=' + id + ']/' + k;
const CLAIM_WORDS = { W1: 'more correct answers', W2: 'fewer tokens, no significant loss of accuracy' };
const COND_WORDS = { 'W-a': 'the edit must beat the unedited model by at least ' + S.bar.gain_points + ' points on these problems, in an exact test',
  'W-b': 'the gain must not come only from answers the unedited model left unfinished', 'E-a': 'the unedited model must not beat the edit (the check for harm)', 'E-b': 'the answers must be shorter on significantly more problems than longer',
  'E-c': 'the graders’ controls and the token counts must hold' };
const VERDICT_TAG = { CERTIFIED: ['PASSED', 'held'], REFUTED: ['REFUTED', 'open'], REFUSED: ['DID NOT PASS', 'dep'] };
const signedList = (k) => listAnd(OC.rows.map((r) => V(OP(r.id, k), W.DECIDED, 'raw')));
function listAnd(a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }
const OUTCOME = OC.reached === null ? '' : C.section({ lab: 'the result', title: 'What the sealed test showed', id: 'outcome', wide: true,
  bodyRaw: '<div class="col">' + C.pRaw('Session 2 ran the unedited model and the ' + word(OC.rows.length) + ' frozen edits on sealed set 1, ' + CH('/outcome/n') + ' problems each, every edit on the same problems and seeds as the unedited model. The unedited model answered '
      + V('/outcome/correct_base') + ' correctly.' + (OC.checks.integrity_failed === 0 && OC.checks.G0 && OC.checks.G2 ? ' Every integrity check of the session passed' + (OC.checks.graders_differ === 0 ? ', and the two graders, which share no code, gave the same verdict on every answer.' : '.') : ' An integrity check failed: the record says which.')) + '</div>'
    + C.table({ cols: [{ h: 'edit' }, { h: 'claim' }, { h: 'correct of ' + N(OC.n) }, { h: 'verdict' }, { h: 'pairs won / lost' }, { h: 'tokens' }, { h: 'the condition' }],
      rows: OC.rows.map((r) => [{ raw: '<b>' + esc(r.id).replace(/-/g, '\u2011') + '</b>' }, CLAIM_WORDS[r.claim], { raw: V(OP(r.id, 'correct_edit')) },
        { raw: C.tag(VERDICT_TAG[r.verdict][0], VERDICT_TAG[r.verdict][1]) },
        { raw: V(OP(r.id, 'adverse_up')) + ' / ' + V(OP(r.id, 'adverse_down')) },
        { raw: V(OP(r.id, 'fewer_tokens_percent'), W.COMPUTED) + '% fewer' },
        r.failed_condition ? r.failed_condition + ': ' + (COND_WORDS[r.failed_condition] || 'see the rules') : 'every condition on this set']) })
    + '<div class="col">'
    + C.pRaw('<b>How the pairs are counted.</b> A pair is one problem answered by the unedited model and by the edit. The rules fix a strict reading in advance: an answer that neither grader can decide counts as wrong for the edit and as right for the unedited model, and a pair where both are undecided is a tie. “Won” counts the pairs where only the edit is right under that reading, “lost” the pairs where only the unedited model is. Under it the edits stand at '
      + signedList('adverse_points') + ' points against the unedited model. Under the opposite reading, where an undecided answer counts for the edit, they stand at ' + signedList('reverse_points')
      + ' points' + (OC.rows.some((r) => r.verdict === 'REFUTED') ? '.' : ', so no edit is refuted: the rules call an edit refuted only when the unedited model is ahead under that reading too.'))
    + C.pRaw('<b>The tokens.</b> Each edit’s answers hold fewer tokens in total than the unedited model’s. For the edit tested on the token claim the check for harm did not pass, so its percentage is a computed figure and carries no claim; the other two were not tested on that claim at all.')
    + C.pRaw('<b>What follows, by the rules.</b> ' + (OC.qualifies.length ? Cap(listAnd(OC.qualifies.map(esc))) + ' qualif' + (OC.qualifies.length === 1 ? 'ies' : 'y') + ' for session 3.'
      : 'No edit qualifies for session 3, so it does not run and sealed set 2 stays sealed. The paper’s authors are invited to replay a result that passes the bar; there is none, so no replay is invited.')
      + ' The record is <code>' + esc(OC.record) + '</code>, written at ' + esc(hm(OC.recorded_utc)) + ' on ' + esc(day(OC.recorded_utc)) + ' after the session’s answers were committed; the answers are in <code>corpus/weight-edits/runs/2/</code>.')
    + '</div>' });
const body = [HEADER, STATS, LEAD, OUTCOME, TESTING, HOWSEC, QUEUE, SEALED, BUDGET, OUTCOMES, REDTEAM, TRUST, CHANGES].filter(Boolean).join('\n\n');
const STYLE = `
.we-sec .sec-head{margin-bottom:var(--s-5)}
.we-svg .we-t{outline:none}
.we-svg .we-t:focus-visible rect{stroke:var(--ink)}
.we-svg .we-dim{fill:var(--ink-3)}
.we-key{display:flex;flex-wrap:wrap;gap:var(--s-2) var(--s-5);margin:var(--s-3) 0 var(--s-4);font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-loose);text-transform:uppercase;color:var(--ink-3)}
.we-key>span{display:inline-flex;align-items:center;gap:var(--s-2)}
.we-kn{color:var(--ink-4);text-transform:none;letter-spacing:0}
.ic{display:inline-block;vertical-align:middle;flex:none}
.ne .plain li{padding:var(--s-2) 0}
.we-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:var(--s-4);margin-top:var(--s-5);align-items:start}
@media (min-width:900px){.we-grid.g2{grid-template-columns:repeat(2,minmax(0,1fr))}.we-grid.g3{grid-template-columns:repeat(3,minmax(0,1fr))}}
.we-card{background:var(--surface);border:1px solid var(--rule-strong);border-radius:var(--radius-m);padding:var(--s-5);min-width:0;display:flex;flex-direction:column;gap:var(--s-2)}
.we-card h3{margin:0}
.we-card p{margin:0;font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-2)}
.we-on{border-color:var(--ink)}
.we-k{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-2);font-family:var(--f-mono);font-size:var(--text-eyebrow);letter-spacing:var(--track-loose);text-transform:uppercase;color:var(--ink-3)}
.we-card p.we-say{border-left:2px solid var(--ink);padding-left:var(--s-3);color:var(--ink)}
.we-card p.we-spec{color:var(--ink-3);overflow-wrap:anywhere}
.we-sl,.we-cond,.we-seal,.we-hl{list-style:none;margin:0;padding:0;display:grid;gap:var(--s-3)}
.we-si,.we-cond li,.we-seal li{display:grid;gap:var(--s-1);border-top:1px solid var(--rule);padding-top:var(--s-3);min-width:0}
.we-ss{display:flex;align-items:center;gap:var(--s-2)}
.we-stt{color:var(--ink);line-height:var(--leading-snug)}
.we-sn,.we-sw,.we-cp,.we-seal span{font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-2)}
.we-sw b,.we-cp b{color:var(--ink);font-weight:var(--weight-medium)}
.we-sk{font-size:var(--text-eyebrow);line-height:var(--leading-snug);color:var(--ink-4)}
.we-ci{color:var(--ink);line-height:var(--leading-snug)}
.we-seal{margin-top:var(--s-4)}
.we-cond,.we-hl{margin-bottom:var(--s-4)}
.we-seal li{justify-items:start}
.we-seal b{color:var(--ink);font-weight:var(--weight-medium);line-height:var(--leading-snug)}
.we-seal .we-st{color:var(--ink-3)}
.we-dev li{gap:var(--s-2)}
.we-gap{margin-top:var(--s-7)}
.we-card p.we-run{display:flex;flex-wrap:wrap;align-items:center;gap:var(--s-2);margin-top:auto;padding-top:var(--s-3);border-top:1px solid var(--rule);color:var(--ink-2)}
.we-hl li{font-size:var(--text-small);line-height:var(--leading-body);color:var(--ink-2);border-top:1px solid var(--rule);padding-top:var(--s-3);overflow-wrap:anywhere}
.we-hl b{color:var(--ink)}
.hx{font-family:var(--f-mono);font-size:var(--text-small);overflow-wrap:anywhere}
.trust .col>p{color:var(--ink-2)}
`;
const html = TPL.render({
  title: TITLE, bodyRaw: body, path: '/weight-edits/', cssRaw: STYLE, lang: 'en',
  footRaw: '<p>Built by tools/build-weight-edits-live.js from the record in corpus/weight-edits-live/. The lane is run with Claude (Anthropic) and GPT-6.2 Astra (OpenAI, in Codex); the page built with Claude Fable 5.2. Unrefereed.</p>',
  desc: 'A pre-registered search, in the open, for small edits to the weights of Qwen3.5-27B that make it answer more maths problems correctly, or as many with fewer tokens: what is tested, how, what has happened so far and what can come out.'
});

/* ---------------------------------------------------------------- the page's own words keep the lane's rules for public text */
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '').replace(/<title>[\s\S]*?<\/title>/g, ' ').replace(/<wbr>/g, '').replace(/<[^>]+>/g, ' ')
  .replace(/&#39;/g, '\'').replace(/&quot;/g, '"').replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/\s+/g, ' ');
const ours = text(body);
need(!/\bfirst\b/i.test(ours), 'the page says “first”');
need(!/\bmost complete\b|\breplicat/i.test(ours), 'the page says “most complete” or a form of “replication” (the lane’s word is replay)');
need(!/\baudit/i.test(ours) && !/\bStage [13]\b/.test(ours), 'the page names another lane’s work: nothing of it is stated here, only the paper’s title');
need(!/\boperator\b|Carlos|Toledo/i.test(ours), 'the page names a person or uses the desk’s word for one');
need(!/\bcommit\s+[0-9a-f]{7,40}\b/i.test(ours) && !/href="[^"]*\/(?:commit|tree|blob)\/[0-9a-f]{7,40}[/"]/.test(body), 'a commit hash or a commit link on the page');
need(!/\b[0-9a-f]{64}\b/.test(text(body.replace(/<details[\s\S]*?<\/details>/g, ''))), 'an identity hash above the fold of a details element: hashes go one click down');
need(!/\b(?:TODO|undefined|NaN)\b/.test(ours), 'a placeholder reached the page');
need((body.match(/ data-hero>/g) || []).length === 1, 'the page does not hold exactly one hero figure');
fs.mkdirSync(OUTDIR, { recursive: true });
fs.writeFileSync(path.join(OUTDIR, 'index.html'), html);
console.log('site/weight-edits/index.html written: ' + S.counts.done + ' of ' + S.counts.stages + ' stages done, ' + (S.now.state === 'done' ? 'closed' : S.now.stage + ' ' + S.now.state) + '; ' + S.sealed_counts.sealed + ' of ' + S.sealed_counts.all
  + ' sealed rows sealed, ' + S.sealed_counts.stamped + ' stamped; ' + AMS.length + ' amendment(s); US$' + S.budget.spent_usd + ' billed, ' + LIVE.length + ' running; ' + PL.entries.length + ' change-log entr' + (PL.entries.length === 1 ? 'y' : 'ies') + '; as of ' + S.as_of);
