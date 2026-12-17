#!/usr/bin/env node
/* check-rules.js — THE RULEBOOK, held to its one source.
   tools/ · cert-machine · 2026-12-08

   WHY. On 8 December 2026 a census found 3,889 rule-like lines in sixteen kinds of place: CLAUDE.md, the session
   guides, HANDOFF and its archives, lane documents, and comments in 463 code files. Nobody could say which of them
   still bound. rules/rules.json is now the one place a rule lives. This tool renders the full rulebook and a short
   guide for daily work from the same source.

   FACTS (exit 1):
     · the file's shape: ids unique and of their tier, every rule has a sentence, a reason and exactly one check;
     · a check that names a battery names a row of tools/batteries.js; one that names a tool or a specification
       names a file that exists;
     · RULES.md is byte for byte the rendering of the file;
     · CLAUDE.md carries the generated block between its two markers, byte for byte;
     · five red controls fire (a duplicate id, a rule without a reason, an unknown battery, a block that differs,
       an invariant moved from a battery to a procedure that must appear in the debt list).
   REPORTED, never a failure: the debt, which is the INVARIANT rules held only by a procedure. RULES.md lists them
   and this tool prints them, so the list cannot grow unseen.
   MEASURES (exit 3, a report that never blocks, tools/lib/verdict.js):
     · more rules than the budget the file sets for itself;
     · rules whose last review is older than the file's own review period.

   usage: node tools/check-rules.js            check; 0 holds · 1 a fact failed · 3 only a measure moved
          node tools/check-rules.js --write    write RULES.md and the CLAUDE.md block from rules/rules.json, then check
          node tools/check-rules.js --list     print the rules, one line each                                        */
'use strict';
const fs = require('fs');
const path = require('path');
const V = require('./lib/verdict');
const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'rules', 'rules.json');
const OUT = path.join(ROOT, 'RULES.md');
const CLAUDE = path.join(ROOT, 'CLAUDE.md');
const BEGIN = '<!-- rules:begin · generated from rules/rules.json by `node tools/check-rules.js --write`; edit the JSON, never this block -->';
const END = '<!-- rules:end -->';
const TIERS = ['INVARIANT', 'RESERVED', 'DEFAULT', 'HOUSE'];
const LETTER = { INVARIANT: 'I', RESERVED: 'R', DEFAULT: 'D', HOUSE: 'H' };
const STATUS = ['kept', 'changed', 'new'];

/* ── the shape of the file: returns the list of faults (empty when it holds) ─────────────────────────────────── */
function validate(d, batteryNames, exists) {
  const bad = [];
  if (d.format !== 1) bad.push('format is not 1');
  for (const k of ['title', 'version', 'adopted']) if (typeof d[k] !== 'string' || !d[k]) bad.push('missing ' + k);
  if (!Number.isInteger(d.budget) || !Number.isInteger(d.reviewAfterDays)) bad.push('budget and reviewAfterDays must be integers');
  if (!Array.isArray(d.how) || !d.how.length) bad.push('how is empty');
  for (const t of TIERS) if (!d.tiers || typeof d.tiers[t] !== 'string') bad.push('tier ' + t + ' has no description');
  const seen = new Set();
  const count = { I: 0, R: 0, D: 0, H: 0 };
  for (const r of d.rules || []) {
    const at = 'rule ' + (r.id || '?');
    if (!TIERS.includes(r.tier)) { bad.push(at + ': unknown tier'); continue; }
    const L = LETTER[r.tier];
    /* ids rise inside a tier; a retired id leaves its gap, so a surviving rule keeps its name (2.0, 2026-12-17) */
    const n = typeof r.id === 'string' && r.id[0] === L ? Number(r.id.slice(1)) : NaN;
    if (!Number.isInteger(n) || n <= count[L]) bad.push(at + ': expected an id ' + L + '<n> above ' + L + count[L] + ' (ids rise inside a tier)');
    else count[L] = n;
    if (seen.has(r.id)) bad.push(at + ': duplicate id');
    seen.add(r.id);
    if (typeof r.name !== 'string' || !r.name) bad.push(at + ': no name');
    if (typeof r.rule !== 'string' || r.rule.length < 20) bad.push(at + ': no sentence');
    else if (r.rule.length > 260) bad.push(at + ': the sentence is ' + r.rule.length + ' characters (at most 260)');
    if (typeof r.why !== 'string' || r.why.length < 10) bad.push(at + ': no reason');
    if (!STATUS.includes(r.status)) bad.push(at + ': status must be one of ' + STATUS.join(', '));
    if (typeof r.origin !== 'string' || !r.origin) bad.push(at + ': no origin');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.reviewed || '')) bad.push(at + ': reviewed is not a date');
    const c = r.check || {};
    const kinds = ['battery', 'tool', 'how'].filter((k) => typeof c[k] === 'string' && c[k]);
    if (kinds.length !== 1) bad.push(at + ': a check names exactly one of battery, tool, how');
    else if (kinds[0] === 'battery' && !batteryNames.has(c.battery)) bad.push(at + ': no battery named "' + c.battery + '" in tools/batteries.js');
    else if (kinds[0] === 'tool' && !exists(c.tool)) bad.push(at + ': no file ' + c.tool);
  }
  if (!(d.rules || []).length) bad.push('no rules');
  for (const s of d.specs || []) if (!exists(s.path)) bad.push('specification not found: ' + s.path);
  for (const c of d.changed || []) {
    /* a change entry may name a rule retired since: history stays, and the retired list names it */
    const retiredIds = new Set((d.retired || []).map((x) => (String(x.was).match(/^([IRDH]\d+) · /) || [])[1]).filter(Boolean));
    for (const id of c.ids || []) if (!seen.has(id) && !retiredIds.has(id)) bad.push('changed: unknown rule ' + id);
    for (const k of ['was', 'now', 'why']) if (!c[k]) bad.push('changed: an entry has no ' + k);
  }
  for (const c of d.retired || []) for (const k of ['was', 'where', 'why']) if (!c[k]) bad.push('retired: an entry has no ' + k);
  for (const v of d.revisions || []) for (const k of ['version', 'date', 'what', 'why']) if (!v[k]) bad.push('revisions: an entry has no ' + k);
  return bad;
}

/* ── the two renderings ───────────────────────────────────────────────────────────────────────────────────────── */
const checkText = (c) => (c.battery ? 'battery “' + c.battery + '”' : c.tool ? '`' + c.tool + '`' : c.how);
/* what holds a rule: a machine (a battery or a tool) or a procedure somebody follows */
const heldBy = (c) => (c.battery || c.tool ? 'machine' : 'procedure');
/* the debt: INVARIANT rules that only a procedure holds */
const debtOf = (d) => d.rules.filter((r) => r.tier === 'INVARIANT' && heldBy(r.check) === 'procedure').map((r) => r.id);
const cell = (s) => String(s).replace(/\|/g, '\\|');

function renderRules(d) {
  const L = [];
  L.push('# ' + d.title, '');
  L.push('Version ' + d.version + ', adopted ' + d.adopted + '. Generated from `rules/rules.json` by `node tools/check-rules.js --write`;');
  L.push('edit the JSON, never this file. ' + d.rules.length + ' rules, budget ' + d.budget + '.', '');
  L.push('## How the rulebook works', '');
  d.how.forEach((h, i) => L.push((i + 1) + '. ' + h));
  L.push('');
  for (const t of TIERS) {
    const rows = d.rules.filter((r) => r.tier === t);
    L.push('## ' + t + ' (' + rows.length + ')', '', d.tiers[t], '');
    if (t === 'INVARIANT') {
      const debt = debtOf(d);
      L.push('Held by a battery or a tool: ' + (rows.length - debt.length) + ' of ' + rows.length + '. Held only by a procedure, which is debt until a battery or a tool');
      L.push('holds the rule: ' + (debt.length ? debt.join(', ') : 'none') + '.', '');
    }
    L.push('| | Rule | Why | Check | Held by |', '|---|---|---|---|---|');
    for (const r of rows) L.push('| **' + r.id + '** ' + cell(r.name) + (r.status === 'kept' ? '' : ' · *' + r.status + '*') + ' | ' + cell(r.rule) + ' | ' + cell(r.why) + ' | ' + cell(checkText(r.check)) + ' | ' + heldBy(r.check) + ' |');
    L.push('');
  }
  L.push('## Where a route keeps its own mechanisms', '');
  for (const s of d.specs) L.push('- `' + s.path + '`: ' + s.covers);
  L.push('', '## What changed from the 1.x texts (' + d.changed.length + ')', '');
  L.push('| Rule | Was | Now | Why |', '|---|---|---|---|');
  for (const c of d.changed) L.push('| ' + c.ids.join(', ') + ' | ' + cell(c.was) + ' | ' + cell(c.now) + ' | ' + cell(c.why) + ' |');
  L.push('', '## Retired (' + d.retired.length + ')', '');
  L.push('| Was | Where it lived | Why it is not a rule |', '|---|---|---|');
  for (const c of d.retired) L.push('| ' + cell(c.was) + ' | ' + cell(c.where) + ' | ' + cell(c.why) + ' |');
  if ((d.revisions || []).length) {
    L.push('', '## Revisions of the rulebook itself', '');
    L.push('| Version | Date | What changed | Why |', '|---|---|---|---|');
    for (const v of d.revisions) L.push('| ' + cell(v.version) + ' | ' + cell(v.date) + ' | ' + cell(v.what) + ' | ' + cell(v.why) + ' |');
  }
  L.push('');
  return L.join('\n');
}

function renderBlock(d) {
  // Keep the day-to-day guide short. The full rulebook is still checked byte for byte.
  const L = [BEGIN, '', '## Working rules', '',
    'See [RULES.md](RULES.md) for all ' + d.rules.length + ' rules, their scope and their checks.', ''];
  for (const id of ['I1', 'I2', 'I5', 'R2', 'D15']) {
    const r = d.rules.find((row) => row.id === id);
    if (r) L.push('- **' + r.id + '** ' + r.rule);
  }
  L.push('', END);
  return L.join('\n');
}

/* the block as CLAUDE.md holds it now (null when a marker is missing or they are out of order) */
function blockOf(text) {
  const a = text.indexOf(BEGIN), b = text.indexOf(END);
  return a < 0 || b < a ? null : text.slice(a, b + END.length);
}

/* ── run ──────────────────────────────────────────────────────────────────────────────────────────────────────── */
function main() {
  const args = process.argv.slice(2);
  const d = JSON.parse(fs.readFileSync(SRC, 'utf8'));
  const batteryNames = new Set(require('./batteries').rows.map((r) => r.n));
  const exists = (rel) => fs.existsSync(path.join(ROOT, rel));
  let failed = 0, moved = 0;
  const ok = (m) => console.log('  ok    ' + m);
  const fail = (m) => { failed++; console.log('  FAIL  ' + m); };
  const note = (m) => { moved++; console.log('  note  ' + m); };

  if (args.includes('--list')) { for (const r of d.rules) console.log(r.id.padEnd(4) + r.tier.padEnd(10) + r.rule); return; }

  const faults = validate(d, batteryNames, exists);
  if (faults.length) faults.forEach(fail);
  else ok(d.rules.length + ' rules (' + TIERS.map((t) => d.rules.filter((r) => r.tier === t).length + ' ' + t).join(', ') + '): ids in order, each with a sentence, a reason and one check');

  if (args.includes('--write') && !faults.length) {
    fs.writeFileSync(OUT, renderRules(d));
    const text = fs.readFileSync(CLAUDE, 'utf8');
    const old = blockOf(text);
    if (old === null) fail('CLAUDE.md has no rules:begin / rules:end markers to write between');
    else if (old !== renderBlock(d)) fs.writeFileSync(CLAUDE, text.replace(old, () => renderBlock(d)));
  }

  if (!faults.length) {
    const onDisk = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : null;
    if (onDisk === renderRules(d)) ok('RULES.md is the rendering of rules/rules.json'); else fail('RULES.md differs from the rendering of rules/rules.json (run with --write)');
    const block = blockOf(fs.readFileSync(CLAUDE, 'utf8'));
    if (block === renderBlock(d)) ok('CLAUDE.md carries the generated block'); else fail(block === null ? 'CLAUDE.md has no rules block' : 'the rules block of CLAUDE.md differs from rules/rules.json (run with --write)');
  }

  /* red controls: each plants one fault in a copy and must see it refused */
  const copy = () => JSON.parse(JSON.stringify(d));
  const controls = [
    ['a duplicate id is refused', () => { const c = copy(); c.rules[1].id = c.rules[0].id; return validate(c, batteryNames, exists).length > 0; }],
    ['a rule without a reason is refused', () => { const c = copy(); c.rules[0].why = ''; return validate(c, batteryNames, exists).some((m) => /no reason/.test(m)); }],
    ['a check naming an unknown battery is refused', () => { const c = copy(); c.rules[0].check = { battery: 'no such battery' }; return validate(c, batteryNames, exists).some((m) => /no battery named/.test(m)); }],
    ['a changed sentence makes the CLAUDE.md block differ', () => { const c = copy(); c.rules[0].rule += ' Or not.'; return renderBlock(c) !== renderBlock(d) && renderRules(c) !== renderRules(d); }],
    ['an invariant moved from a battery to a procedure joins the debt list', () => {
      const c = copy(); const r = c.rules.find((x) => x.tier === 'INVARIANT' && heldBy(x.check) === 'machine');
      if (!r) return false;
      r.check = { how: 'by reading' };
      return debtOf(c).includes(r.id) && !debtOf(d).includes(r.id) && renderRules(c) !== renderRules(d);
    }],
  ];
  let fired = 0;
  for (const [name, run] of controls) { if (run()) fired++; else fail('red control did not fire: ' + name); }
  if (fired === controls.length) ok(fired + ' red controls fired');

  /* the debt: reported on every run, never a failure and never a measure that moves the exit status */
  if (!faults.length) {
    const inv = d.rules.filter((r) => r.tier === 'INVARIANT'), debt = debtOf(d);
    console.log('  debt  ' + (inv.length - debt.length) + ' of ' + inv.length + ' INVARIANT rules are held by a battery or a tool; held only by a procedure: ' + (debt.length ? debt.join(' ') : 'none'));
  }

  /* measures */
  if (d.rules.length > d.budget) note(d.rules.length + ' rules, over the budget of ' + d.budget + ': review (merge, retire, or raise the budget with a written reason)');
  const day = 86400000, now = Date.now();
  const stale = d.rules.filter((r) => (now - Date.parse(r.reviewed + 'T00:00:00Z')) / day > d.reviewAfterDays);
  if (stale.length) note(stale.length + ' rules not reviewed for ' + d.reviewAfterDays + ' days, keep or retire: ' + stale.map((r) => r.id).join(' '));

  console.log(failed ? 'rules: ' + failed + ' failed' : moved ? 'rules: holds, ' + moved + ' to look at' : 'rules: holds');
  V.exit(failed, moved);
}

if (require.main === module) main();
module.exports = { validate, renderRules, renderBlock, heldBy, debtOf };
