'use strict';
/* tools/lib/recorder.js — THE LANE RECORDER (cert-machine 2.0, pilot 1, 8 December 2026).

   WHY. Each 1.x record writer carries its own copy of five steps: run the deciders, compare each run with its kept
   output, compare the deciders with each other, read the controls, write the record. The newest of them exits
   without a record when its two deciders disagree, which is when a refusal is owed (rule I3). This module does the
   five steps for any lane whose plan it can read, and it can always write the refusal.

   THE CONTRACT is instruments/recorder/CONTRACT.md: the plan's fields, the eleven ordered rules that give an item
   its verdict, what each verdict carries, and what --check does. This file implements that text and nothing else.

   WHAT IT IS NOT. It does not decide: the deciders decide, the plan says how their outputs combine, and this module
   applies the plan with exact comparisons of JSON values. It runs no claimant's program (rule I10).

   SECOND VERSION, the same day. The first version passed its pre-registered tests and its author's battery. A
   reader with no part in writing it was then given the contract and the code, and found seventeen faults and one
   silence of the contract: places
   where a plan the loader accepted could reach CERTIFIED on one method or with a control unread, numbers past 2^53
   compared after rounding, an altered record that still passed --check, and paths that could leave the repository.
   This version closes them. The first version's bytes and the list are kept in corpus/recorder-pilot/attempt-1/.
   Where the contract is silent this file takes the stricter reading, and each such place is marked STRICTER below.

   exports: loadPlan, validate, record(planFile) -> the record object, check(recordFile, opts) -> { failures },
            and the pieces the battery tests (get, holds, diff, stable, assess, inexactNumber, unstamp).            */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const V = require('../../instruments/verdict');

const ROOT = path.resolve(__dirname, '..', '..');
const PLAN_FORMAT = 'cert-machine lane plan 2';
const RECORD_FORMAT = 'cert-machine lane record 2';
const KINDS = ['resources', 'statement', 'data', 'control', 'fidelity'];
const MODULES = ['tools/lib/recorder.js', 'tools/record-lane.js', 'instruments/verdict.js'];

class PlanError extends Error {}

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const abs = (rel) => path.join(ROOT, rel);
const shaFile = (rel) => sha256(fs.readFileSync(abs(rel)));
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

/* a value with its keys sorted and the volatile keys dropped: the only form two values are compared in */
function stable(v, volatile) {
  if (Array.isArray(v)) return v.map((x) => stable(x, volatile));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) if (!volatile.has(k)) o[k] = stable(v[k], volatile);
    return o;
  }
  return v;
}
const NONE = new Set();
const canon = (v, volatile) => JSON.stringify(stable(v, volatile || NONE));
const show = (v) => { const t = JSON.stringify(v); return t === undefined ? 'absent' : t.length > 200 ? t.slice(0, 200) + '...' : t; };

/* where two values differ, as pointers; at most 20 are listed */
function diff(a, b, volatile, at, out) {
  at = at || ''; out = out || [];
  if (out.length >= 20) return out;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    const keys = Array.isArray(a) ? Array.from({ length: Math.max(a.length, b.length) }, (_, i) => i) : [...new Set([...Object.keys(a), ...Object.keys(b)])].sort();
    for (const k of keys) if (!volatile.has(String(k))) diff(a[k], b[k], volatile, at + '/' + String(k).replace(/~/g, '~0').replace(/\//g, '~1'), out);
  } else if (canon(a, volatile) !== canon(b, volatile)) out.push(at + ': ' + show(a) + ' vs ' + show(b));
  return out;
}

/* The first number in a JSON text that a double cannot carry exactly: an integer past 2^53 in any spelling, or a
   value out of range. JSON.parse rounds such a number without a word, and two different integers then compare
   equal. Non-integers are read as doubles: a plan should not ask two methods to agree on one. null when all fit. */
function inexactNumber(text) {
  const n = text.length;
  let i = 0;
  while (i < n) {
    const c = text[i];
    if (c === '"') { i++; while (i < n && text[i] !== '"') i += text[i] === '\\' ? 2 : 1; i++; continue; }
    if (c === '-' || (c >= '0' && c <= '9')) {
      let j = i + 1;
      while (j < n && '0123456789eE+-.'.includes(text[j])) j++;
      const tok = text.slice(i, j), v = Number(tok);
      i = j;
      if (!Number.isFinite(v)) return tok;
      if (Number.isInteger(v) && !Number.isSafeInteger(v)) return tok;
      if (v === 0 && /[1-9]/.test(tok.split(/[eE]/)[0])) return tok;         // a value below the smallest double
      continue;
    }
    i++;
  }
  return null;
}
/* a JSON file read exactly: { value } or { fault } */
function readExact(rel) {
  let text;
  try { text = fs.readFileSync(abs(rel), 'utf8'); } catch (e) { return { fault: 'cannot be read (' + (e.code || e.message) + ')' }; }
  let value;
  try { value = JSON.parse(text); } catch (e) { return { fault: 'is not JSON' }; }
  const bad = inexactNumber(text);
  if (bad) return { fault: 'holds the number ' + bad.slice(0, 40) + ', which a double cannot carry exactly' };
  return { value };
}

/* a JSON pointer (RFC 6901) into a value; undefined when the path does not exist */
const isPointer = (p) => typeof p === 'string' && (p === '' || p[0] === '/');
function get(value, pointer) {
  if (pointer === '') return value;
  if (!isPointer(pointer)) throw new PlanError('not a JSON pointer: ' + JSON.stringify(pointer));
  let v = value;
  for (const raw of pointer.slice(1).split('/')) {
    if (v === null || typeof v !== 'object') return undefined;
    const k = raw.replace(/~1/g, '/').replace(/~0/g, '~');
    if (!own(v, k)) return undefined;
    v = v[k];
  }
  return v;
}

/* a condition of the plan against one value: [pointer, '=', x], [pointer, '!=', x], { all: [...] }, { any: [...] }.
   An absent value equals nothing, so '=' is false on it and '!=' is false on it too: absence never satisfies. */
function holds(cond, value) {
  if (Array.isArray(cond)) {
    const [pointer, op, expected] = cond;
    if (cond.length !== 3 || (op !== '=' && op !== '!=')) throw new PlanError('a condition is [pointer, "=" or "!=", value]: ' + JSON.stringify(cond));
    const got = get(value, pointer);
    if (got === undefined) return false;
    const same = canon(got) === canon(expected);
    return op === '=' ? same : !same;
  }
  if (cond && Array.isArray(cond.all)) return cond.all.every((c) => holds(c, value));
  if (cond && Array.isArray(cond.any)) return cond.any.some((c) => holds(c, value));
  throw new PlanError('not a condition: ' + JSON.stringify(cond));
}

/* ── the plan ─────────────────────────────────────────────────────────────────────────────────────────────────── */
/* a path a plan or a record names: relative, and inside the repository */
function inside(rel, what) {
  if (typeof rel !== 'string' || !rel || path.isAbsolute(rel)) throw new PlanError(what + ' must be a path relative to the repository: ' + JSON.stringify(rel));
  const r = path.relative(ROOT, path.resolve(ROOT, rel));
  if (!r || r.split(path.sep)[0] === '..' || path.isAbsolute(r)) throw new PlanError(what + ' is outside the repository: ' + rel);
  return r;
}
const KEYS = {
  plan: ['format', 'laneId', 'route', 'what', 'record', 'sealed', 'inputs', 'volatile', 'methods', 'controls', 'items', 'composed', 'revisions', 'notDecided'],
  method: ['run', 'capSeconds', 'code', 'kept', 'exposure'],
  control: ['id', 'what', 'blocking', 'fires'],
  item: ['id', 'statement', 'at', 'bind', 'agree', 'holds', 'fails', 'keep', 'keepAs', 'witness', 'required'],
  composed: ['id', 'statement', 'refutedIfAnyCertified'],
  revision: ['revision', 'standing', 'amendment', 'amendments', 'controls', 'items'],
};

/* the shape of a plan, and of the plan as each revision reads it. STRICTER than the contract's table in four
   places, each of which closed a way to a verdict the eleven rules do not give: a key the table does not name is
   an error; a plan has at least two methods and every item is read in every one of them; a control has a condition
   for every method; an item names a witness field or a field to print. */
function validate(plan, rel) {
  const need = (ok, what) => { if (!ok) throw new PlanError(rel + ': ' + what); };
  const known = (o, kind, what) => { const extra = Object.keys(o).filter((k) => !KEYS[kind].includes(k)); need(!extra.length, what + ' has a key the contract does not name: ' + extra.join(', ')); };
  const obj = (o) => o && typeof o === 'object' && !Array.isArray(o);
  need(obj(plan), 'the plan is not an object');
  need(plan.format === PLAN_FORMAT, 'format is not "' + PLAN_FORMAT + '"');
  known(plan, 'plan', 'the plan');
  for (const k of ['laneId', 'route', 'what']) need(typeof plan[k] === 'string' && plan[k], 'missing ' + k);
  inside(plan.record, rel + ': the record');
  need(obj(plan.methods), 'no methods');
  const names = Object.keys(plan.methods);
  need(names.length >= 2, 'a plan needs at least two methods: one method alone decides nothing');
  need(!names.includes('all') && !names.includes('any'), 'a method cannot be named "all" or "any"');
  const everyMethod = (o) => obj(o) && Object.keys(o).length === names.length && names.every((n) => own(o, n));
  for (const [name, m] of Object.entries(plan.methods)) {
    need(obj(m), 'method ' + name + ' is not an object'); known(m, 'method', 'method ' + name);
    need(Array.isArray(m.run) && m.run.length >= 1 && m.run.every((a) => typeof a === 'string'), 'method ' + name + ' has no run command');
    need(Number.isFinite(m.capSeconds) && m.capSeconds >= 0.001, 'method ' + name + ' needs capSeconds of at least 0.001');
    need(Array.isArray(m.code) && m.code.length >= 1, 'method ' + name + ' lists no code file');
    for (const c of m.code) inside(c, rel + ': a code file of method ' + name);
    if (m.kept !== undefined) inside(m.kept, rel + ': the kept output of method ' + name);
  }
  need(plan.volatile === undefined || (Array.isArray(plan.volatile) && plan.volatile.every((k) => typeof k === 'string')), 'volatile is a list of keys');
  for (const i of plan.inputs || []) inside(typeof i === 'string' ? i : (i || {}).path, rel + ': an input');
  const cond = (c, what) => {
    if (Array.isArray(c)) return need(c.length === 3 && isPointer(c[0]) && (c[1] === '=' || c[1] === '!='), what + ': a condition is [pointer, "=" or "!=", value]');
    need(obj(c) && Object.keys(c).length === 1 && (Array.isArray(c.all) || Array.isArray(c.any)), what + ': not a condition');
    for (const x of c.all || c.any) cond(x, what);
  };
  /* written once for every method, or once per method when their outputs name things differently */
  const condOrPerMethod = (c, what) => { if (obj(c) && !own(c, 'all') && !own(c, 'any')) { need(everyMethod(c), what + ': a condition per method names every method'); for (const n of names) cond(c[n], what); } else cond(c, what); };
  const pointers = (l, what) => need(l === undefined || (Array.isArray(l) && l.every(isPointer)), what + ' is a list of JSON pointers');
  const control = (c) => {
    need(obj(c) && typeof c.id === 'string' && c.id, 'a control has no id'); known(c, 'control', 'control ' + c.id);
    need(typeof c.what === 'string' && c.what, 'control ' + c.id + ' does not say what it is');
    need(c.blocking === undefined || typeof c.blocking === 'boolean', 'control ' + c.id + ': blocking is true or false');
    need(everyMethod(c.fires), 'control ' + c.id + ' needs a condition under which it has fired for every method');
    for (const n of names) cond(c.fires[n], 'control ' + c.id + ' in ' + n);
  };
  const item = (it) => {
    need(obj(it) && typeof it.id === 'string' && it.id, 'an item has no id'); known(it, 'item', 'item ' + it.id);
    need(obj(it.statement) && typeof it.statement.text === 'string' && it.statement.text && it.statement.source, 'item ' + it.id + ' has no statement with its source');
    need(everyMethod(it.at) && names.every((n) => isPointer(it.at[n])), 'item ' + it.id + ': "at" says where every method reports it');
    need(it.bind === undefined || Array.isArray(it.bind), 'item ' + it.id + ': bind is a list');
    for (const b of it.bind || []) need(Array.isArray(b) && b.length === 3 && isPointer(b[0]) && b[1] === '=', 'item ' + it.id + ': a binding is [pointer, "=", value]');
    pointers(it.agree, 'item ' + it.id + ': agree'); pointers(it.keep, 'item ' + it.id + ': keep'); pointers(it.witness, 'item ' + it.id + ': witness');
    need(it.holds !== undefined && it.fails !== undefined, 'item ' + it.id + ' needs both a holds and a fails condition');
    condOrPerMethod(it.holds, 'item ' + it.id + ', holds'); condOrPerMethod(it.fails, 'item ' + it.id + ', fails');
    need(it.keepAs === undefined || (obj(it.keepAs) && Object.values(it.keepAs).every((w) => everyMethod(w) && names.every((n) => isPointer(w[n])))), 'item ' + it.id + ': keepAs names a pointer for every method');
    need((it.witness || []).length + (it.keep || []).length + Object.keys(it.keepAs || {}).length >= 1, 'item ' + it.id + ' names no witness field and no field to print: a refutation of it would carry nothing');
    need(it.required === undefined || typeof it.required === 'boolean', 'item ' + it.id + ': required is true or false');
  };
  const unique = (list, what) => { const ids = list.map((x) => x && x.id); need(new Set(ids).size === ids.length, what + ' repeat an id'); };
  need(Array.isArray(plan.items) && plan.items.length >= 1, 'no items');
  need(plan.controls === undefined || Array.isArray(plan.controls), 'controls is a list');
  plan.items.forEach(item); (plan.controls || []).forEach(control);
  unique(plan.items, 'the items'); unique(plan.controls || [], 'the controls');
  for (const c of plan.composed || []) {
    need(obj(c) && typeof c.id === 'string' && c.id && typeof c.statement === 'string' && c.statement, 'a composed claim needs an id and a statement'); known(c, 'composed', 'composed claim ' + c.id);
    need(Array.isArray(c.refutedIfAnyCertified) && c.refutedIfAnyCertified.length >= 1 && c.refutedIfAnyCertified.every((id) => plan.items.some((it) => it.id === id)), 'composed claim ' + c.id + ' must list items of this plan');
  }
  const revs = plan.revisions === undefined ? [{ revision: 1, standing: 'as registered' }] : plan.revisions;
  need(Array.isArray(revs) && revs.length >= 1, 'a plan has at least one revision, the plan as sealed');
  revs.forEach((r, i) => {
    need(obj(r) && r.revision === i + 1 && typeof r.standing === 'string' && r.standing, 'revisions are numbered from 1 in order, each with its standing');
    /* the contract: a revision that changes a method cannot be assessed as sealed, and the record says so in words.
       So a revision carries no methods: such a plan starts at the revision it can assess and says why in its standing. */
    known(r, 'revision', 'revision ' + r.revision);
    for (const a of r.amendments || (r.amendment ? [r.amendment] : [])) { need(obj(a) && typeof a.id === 'string' && a.id, 'revision ' + r.revision + ': an amendment needs its file and its id'); inside(a.file, rel + ': an amendments file'); }
    for (const [kind, list] of [['controls', plan.controls || []], ['items', plan.items]]) {
      need(r[kind] === undefined || obj(r[kind]), 'revision ' + r.revision + ': ' + kind + ' maps an id to the fields it changes');
      for (const [id, over] of Object.entries(r[kind] || {})) {
        need(list.some((x) => x.id === id), 'revision ' + r.revision + ' changes an unknown ' + kind.slice(0, -1) + ' ' + id);
        need(obj(over) && !own(over, 'id'), 'revision ' + r.revision + ': the change to ' + id + ' is a set of fields, and it cannot rename it');
      }
    }
    /* the plan as this revision reads it is held to the same shape as the plan as sealed */
    const at = planAt({ plan, revisions: revs }, r.revision);
    at.items.forEach(item); at.controls.forEach(control);
  });
  return revs;
}

function loadPlan(planFile) {
  const rel = inside(path.relative(ROOT, path.resolve(ROOT, planFile)), 'the plan');
  const read = readExact(rel);
  if (read.fault) throw new PlanError('the plan ' + rel + ' ' + read.fault);
  const revisions = validate(read.value, rel);
  return { plan: read.value, file: rel, sha256: shaFile(rel), revisions, volatile: new Set(read.value.volatile || []) };
}

/* the plan as one revision reads it: later revisions replace a control's or an item's fields by id */
function planAt(loaded, revision) {
  const controls = (loaded.plan.controls || []).map((c) => Object.assign({}, c));
  const items = loaded.plan.items.map((it) => Object.assign({}, it));
  for (const r of loaded.revisions.filter((x) => x.revision <= revision)) {
    for (const [id, over] of Object.entries(r.controls || {})) {
      const c = controls.find((x) => x.id === id);
      if (!c) throw new PlanError('revision ' + r.revision + ' changes an unknown control ' + id);
      Object.assign(c, over);
    }
    for (const [id, over] of Object.entries(r.items || {})) {
      const it = items.find((x) => x.id === id);
      if (!it) throw new PlanError('revision ' + r.revision + ' changes an unknown item ' + id);
      Object.assign(it, over);
    }
  }
  return { controls, items };
}

/* ── one method, one receipt ──────────────────────────────────────────────────────────────────────────────────── */
function sealReceipt(r) { const o = Object.assign({}, r); delete o.receiptSha256; r.receiptSha256 = sha256(canon(o)); return r; }

function runMethod(loaded, name) {
  const m = loaded.plan.methods[name];
  const t0 = Date.now();
  /* a timeout of 0 means no timeout to Node, so the cap is never rounded down to it */
  const r = spawnSync(m.run[0], m.run.slice(1), { cwd: ROOT, maxBuffer: 256 << 20, timeout: Math.max(1, Math.ceil(m.capSeconds * 1000)), killSignal: 'SIGKILL', stdio: ['ignore', 'pipe', 'pipe'] });
  const seconds = (Date.now() - t0) / 1000;
  const receipt = { method: name, argv: m.run, capSeconds: m.capSeconds };
  if (r.error && r.error.code === 'ENOENT') throw new PlanError('method ' + name + ': command not found: ' + m.run[0]);
  if (r.error && r.error.code === 'ETIMEDOUT') return { receipt: sealReceipt(Object.assign(receipt, { ended: 'cap met', elapsedSeconds: seconds })), seconds };
  const tail = (r.stderr || Buffer.alloc(0)).toString('utf8').slice(-400);
  const none = (exit, reason) => ({ receipt: sealReceipt(Object.assign(receipt, { ended: 'no result', exit, signal: r.signal || null, reason })), seconds, stderrTail: tail });
  if (r.error || r.status !== 0) return none(r.status, r.error ? String(r.error.code || r.error.message) : 'exit status ' + r.status);
  const text = r.stdout.toString('utf8');
  let result;
  try { result = JSON.parse(text); } catch (e) { return none(0, 'the output is not JSON'); }
  const bad = inexactNumber(text);
  if (bad) return none(0, 'the output holds the number ' + bad.slice(0, 40) + ', which a double cannot carry exactly: a method prints such a number as a string');
  return { receipt: sealReceipt(Object.assign(receipt, { ended: 'finished', outputSha256: sha256(canon(result, loaded.volatile)) })), seconds, result };
}

/* a receipt read back from a record: is it the receipt of a cap met under this plan, unaltered? */
function capReceiptFaults(loaded, name, receipt) {
  const m = loaded.plan.methods[name], bad = [];
  if (!receipt || receipt.ended !== 'cap met') return ['not a receipt of a cap met'];
  const o = Object.assign({}, receipt); delete o.receiptSha256;
  if (sha256(canon(o)) !== receipt.receiptSha256) bad.push('the receipt of method ' + name + ' does not hash as written');
  if (receipt.capSeconds !== m.capSeconds) bad.push('the receipt of method ' + name + ' names a cap of ' + receipt.capSeconds + ' s, the plan says ' + m.capSeconds + ' s');
  if (!(receipt.elapsedSeconds >= m.capSeconds)) bad.push('the receipt of method ' + name + ' says it ended after ' + receipt.elapsedSeconds + ' s, before its cap');
  if (canon(receipt.argv) !== canon(m.run)) bad.push('the receipt of method ' + name + ' names another command than the plan');
  return bad;
}

const condOf = (c, n) => (c && !Array.isArray(c) && !own(c, 'all') && !own(c, 'any') ? c[n] : c);
const orNull = (v) => (v === undefined ? null : v);

/* ── the eleven rules ─────────────────────────────────────────────────────────────────────────────────────────── */
/* runs[n] = { receipt, result? }; kept[n] = the kept output of method n as read, or undefined when it has none or
   it could not be read (a kept output that could not be read is already among the data faults). */
function assess(loaded, revision, runs, dataFaults, kept) {
  kept = kept || {};
  const { controls, items } = planAt(loaded, revision);
  const ms = Object.keys(loaded.plan.methods);                 // every item is read in every method
  const done = ms.filter((n) => runs[n].result !== undefined);
  const ready = done.length === ms.length;
  const moved = {};
  for (const n of done) moved[n] = kept[n] === undefined ? null : diff(runs[n].result, kept[n], loaded.volatile);
  const controlRows = controls.map((c) => {
    const fired = {};
    for (const n of ms) fired[n] = runs[n].result === undefined ? null : holds(c.fires[n], runs[n].result);
    return { id: c.id, what: c.what, blocking: c.blocking !== false, fired };
  });
  const out = [];
  for (const it of items) {
    const reasons = [];                                        // [rule, kind, sentence], every one that applies
    for (const f of dataFaults) reasons.push([1, 'data', f]);
    for (const n of ms) {
      const rc = runs[n].receipt;
      if (rc.ended === 'cap met') reasons.push([2, 'resources', 'method ' + n + ' met its cap of ' + rc.capSeconds + ' s and gave no result']);
      else if (rc.ended !== 'finished') reasons.push([3, 'control', 'method ' + n + ' ended without a result (' + rc.reason + ')']);
      else if (moved[n] && moved[n].length) reasons.push([4, 'control', 'the fresh run of method ' + n + ' differs from its kept output ' + loaded.plan.methods[n].kept + ' at ' + moved[n].slice(0, 4).join('; ')]);
    }
    /* rules 5, 6 and 10 are read on every method that gave a result, also when another one did not */
    const base = {}, disagreements = [];
    for (const n of done) base[n] = get(runs[n].result, it.at[n]);
    for (const cond of it.bind || []) for (const n of done) if (!holds(cond, base[n])) reasons.push([5, 'statement', 'method ' + n + ' reports ' + cond[0] + ' = ' + show(get(base[n], cond[0])) + ', the claim binds it to ' + show(cond[2])]);
    if (done.length >= 2) for (const p of it.agree || []) {
      const vals = done.map((n) => get(base[n], p));
      const both = Object.fromEntries(done.map((n, i) => [n, orNull(vals[i])]));
      /* STRICTER: a field no method reports is an agreement about nothing, and a misspelt pointer would pass as one */
      if (vals.every((v) => v === undefined)) { disagreements.push({ at: p, values: both, absent: true }); reasons.push([6, 'control', 'no method reports ' + p + ', a field the methods must agree on: the agreement would be empty']); }
      else if (vals.some((v) => canon(v) !== canon(vals[0]))) { disagreements.push({ at: p, values: both }); reasons.push([6, 'control', 'the methods disagree on ' + p + ': ' + done.map((n, i) => show(vals[i]) + ' (' + n + ')').join(' vs ')]); }
    }
    for (const c of controlRows) {
      if (!c.blocking) continue;
      const down = ms.filter((n) => c.fired[n] === false), unread = ms.filter((n) => c.fired[n] === null);
      if (down.length) reasons.push([7, 'control', 'control ' + c.id + ' did not fire in ' + down.join(' and ') + ': ' + c.what]);
      if (unread.length) reasons.push([7, 'control', 'control ' + c.id + ' has no reading in ' + unread.join(' and ') + ', which gave no result: ' + c.what]);
    }
    /* what each method says of the item. A method fails it as registered only when it also gives a witness: a value
       that is not null in one of the item's witness fields (when the plan names none, the decided values serve). */
    const wf = it.witness || [];
    const state = {};
    for (const n of done) {
      const h = holds(condOf(it.holds, n), base[n]), f = holds(condOf(it.fails, n), base[n]);
      const witnessed = !wf.length || wf.some((p) => { const v = get(base[n], p); return v !== undefined && v !== null; });
      state[n] = h && f ? 'both' : h ? 'holds' : f ? (witnessed ? 'fails' : 'fails without a witness') : 'neither';
    }
    const allHold = ready && ms.every((n) => state[n] === 'holds'), allFail = ready && ms.every((n) => state[n] === 'fails');
    if (done.length >= 2 && done.some((n) => state[n] !== state[done[0]])) reasons.push([10, 'control', 'the methods differ on whether the item holds: ' + done.map((n) => state[n] + ' (' + n + ')').join(' vs ')]);
    else if (ready && !allHold && !allFail) reasons.push([11, 'statement', {
      both: 'the decided values fit both the item as registered and its registered failure',
      neither: 'the decided values fit neither the item as registered nor its registered failure',
      'fails without a witness': 'every method says the item fails and none gives a witness in ' + wf.join(', ') + ': a failure with no witness is not the registered failure',
    }[state[ms[0]]]]);
    const decided = {};
    if (ready) {
      for (const p of it.keep || []) {
        const vals = ms.map((n) => get(base[n], p));
        decided[p] = vals.every((v) => canon(v) === canon(vals[0])) ? orNull(vals[0]) : Object.fromEntries(ms.map((n, i) => [n, orNull(vals[i])]));
      }
      /* a value the methods name differently: printed per method, under one name */
      for (const [name, where] of Object.entries(it.keepAs || {})) decided[name] = Object.fromEntries(ms.map((n) => [n, orNull(get(base[n], where[n]))]));
    }
    reasons.sort((a, b) => a[0] - b[0]);
    const row = {
      id: it.id, required: it.required !== false,
      statement: { text: it.statement.text, source: it.statement.source, sha256: sha256(canon(it.statement)) },
      policySha256: sha256(canon({ at: it.at, bind: it.bind || [], agree: it.agree || [], holds: it.holds, fails: it.fails, keep: it.keep || [], keepAs: it.keepAs || {}, witness: wf })),
      methods: ms,
    };
    if (reasons.length) {
      row.verdict = V.REFUSED; row.kind = reasons[0][1]; row.rule = reasons[0][0];
      row.why = reasons.map((r) => r[2]);
      if (disagreements.length) row.disagreements = disagreements;
    } else if (allHold) {
      row.verdict = V.CERTIFIED; row.rule = 8;
    } else if (allFail) {
      row.verdict = V.REFUTED; row.rule = 9;
      if (wf.length) row.witness = Object.fromEntries(wf.map((p) => { const vals = ms.map((n) => get(base[n], p)); return [p, vals.every((v) => canon(v) === canon(vals[0])) ? orNull(vals[0]) : Object.fromEntries(ms.map((n, i) => [n, orNull(vals[i])]))]; }));
      else { row.witness = decided; row.witnessIs = 'the decided values: the plan names no witness field for this item'; }
    } else throw new Error('recorder: item ' + it.id + ' reached no rule');   // every case above gives a reason or a verdict
    V.assertVerdict(row.verdict, 'the recorder');
    if (row.kind && !KINDS.includes(row.kind)) throw new Error('recorder: unknown refusal kind ' + row.kind);
    if (ready) row.decided = decided;
    out.push(row);
  }
  /* claims that follow from the items, each with its own row */
  const composed = (loaded.plan.composed || []).map((c) => {
    const by = c.refutedIfAnyCertified.filter((id) => (out.find((r) => r.id === id) || {}).verdict === V.CERTIFIED);
    const row = { id: c.id, statement: c.statement, rule: 'REFUTED when at least one of ' + c.refutedIfAnyCertified.join(', ') + ' is CERTIFIED' };
    if (by.length) { row.verdict = V.REFUTED; row.by = by; }
    else { row.verdict = V.REFUSED; row.kind = (out.find((r) => r.verdict === V.REFUSED) || {}).kind || 'statement'; row.why = ['not decided here: none of the listed items is CERTIFIED']; }
    return row;
  });
  const count = (w) => out.filter((r) => r.verdict === w).length;
  const byKind = {};
  for (const r of out) if (r.verdict === V.REFUSED) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
  return { items: out, controls: controlRows, composed, verdicts: { certified: count(V.CERTIFIED), refuted: count(V.REFUTED), refused: count(V.REFUSED), refusedByKind: byKind } };
}

/* ── the record ───────────────────────────────────────────────────────────────────────────────────────────────── */
const amendmentsOf = (r) => r.amendments || (r.amendment ? [r.amendment] : []);
function pinsOf(loaded) {
  const files = new Set([loaded.file, ...MODULES]);
  for (const i of loaded.plan.inputs || []) files.add(typeof i === 'string' ? i : i.path);
  for (const m of Object.values(loaded.plan.methods)) { for (const c of m.code) files.add(c); if (m.kept) files.add(m.kept); }
  for (const r of loaded.revisions) for (const a of amendmentsOf(r)) files.add(a.file);
  return [...files].sort();
}

/* build the record from the plan and one set of runs; `stamp` carries the times of this attempt */
function build(loaded, runs, stamp) {
  const dataFaults = [];
  const pins = {};
  for (const f of pinsOf(loaded)) {
    if (!fs.existsSync(abs(f))) { dataFaults.push('the pinned input ' + f + ' is missing'); pins[f] = null; continue; }
    pins[f] = shaFile(f);
  }
  for (const i of loaded.plan.inputs || []) if (typeof i === 'object' && i.sha256 && pins[i.path] !== i.sha256) dataFaults.push('the input ' + i.path + ' does not have the sha256 the plan states');
  /* a kept output or an amendments file that is missing or cannot be read exactly is a data fault (rule 1), never a crash */
  const kept = {}, methods = {};
  for (const [n, m] of Object.entries(loaded.plan.methods)) {
    const run = runs[n];
    methods[n] = { receipt: run.receipt, seconds: run.seconds, code: m.code, exposure: m.exposure || 'not stated' };
    if (m.kept) {
      let state = 'the kept output is missing';
      if (pins[m.kept] !== null) {
        const read = readExact(m.kept);
        if (read.fault) { dataFaults.push('the kept output ' + m.kept + ' ' + read.fault); state = 'the kept output could not be read'; }
        else { kept[n] = read.value; state = run.result === undefined ? 'no fresh result to compare' : diff(run.result, read.value, loaded.volatile).length ? 'differs' : 'equal outside the volatile keys'; }
      }
      methods[n].keptOutput = { file: m.kept, fresh: state };
    }
    if (run.stderrTail) methods[n].stderrTail = run.stderrTail;
  }
  const amendment = (ref) => {
    if (pins[ref.file] === null) return { file: ref.file, id: ref.id, missing: true };
    const read = readExact(ref.file);
    if (read.fault) { dataFaults.push('the amendments file ' + ref.file + ' ' + read.fault); return { file: ref.file, id: ref.id, missing: true }; }
    const a = (read.value.amendments || []).find((x) => x.id === ref.id);
    if (!a) throw new PlanError(ref.file + ' has no amendment ' + ref.id);
    return { file: ref.file, id: a.id, written: a.written || null, relativeToResults: a.relativeToResults || 'not stated by the amendment', change: a.change || null };
  };
  const amendments = loaded.revisions.map((r) => amendmentsOf(r).map(amendment));   // before the rules: a fault found here refuses every item
  const outcomes = loaded.revisions.map((r, i) => Object.assign({ revision: r.revision, standing: r.standing, amendments: amendments[i] }, assess(loaded, r.revision, runs, dataFaults, kept)));
  return {
    format: RECORD_FORMAT,
    what: loaded.plan.what,
    laneId: loaded.plan.laneId, route: loaded.plan.route,
    plan: { file: loaded.file, sha256: loaded.sha256, sealed: loaded.plan.sealed || null, revisions: loaded.revisions.length,
      bothOutcomes: loaded.revisions.length > 1 ? 'the plan has ' + loaded.revisions.length + ' revisions; the outcome under each is printed, the plan as sealed first' : null },
    attempt: { started: stamp.started, finished: stamp.finished, methods },
    outcomes,
    notDecided: loaded.plan.notDecided || [],
    contract: 'instruments/recorder/CONTRACT.md',
    replayCommand: 'node tools/record-lane.js --check ' + loaded.plan.record,
    pins,
  };
}

/* run every method and write nothing: the record object */
function record(planFile) {
  const loaded = loadPlan(planFile);
  const started = new Date().toISOString();
  const runs = {};
  for (const n of Object.keys(loaded.plan.methods)) runs[n] = runMethod(loaded, n);
  return { loaded, record: build(loaded, runs, { started, finished: new Date().toISOString() }) };
}

/* a record without the stamps of its own attempt, each named by its exact place. A key of the same name anywhere
   else, in a decided value for one, is compared like every other field. */
function unstamp(rec) {
  const o = JSON.parse(JSON.stringify(rec));
  if (o.attempt && typeof o.attempt === 'object') {
    delete o.attempt.started; delete o.attempt.finished;
    for (const m of Object.values(o.attempt.methods || {})) if (m && typeof m === 'object') { delete m.seconds; delete m.stderrTail; }
  }
  return o;
}

/* Is the record on disk intact? It is read where its plan writes it (a copy elsewhere is checked with copy: true),
   its plan and its pins are files of this repository, and then: pins, re-derivation, and for a method that met its
   cap the receipt instead of a second run to the cap. */
function check(recordFile, opts) {
  const failures = [];
  const file = path.resolve(ROOT, recordFile);
  let rec;
  try { rec = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return { failures: ['cannot read the record: ' + e.message] }; }
  if (!rec || rec.format !== RECORD_FORMAT || !rec.plan || !rec.pins || !rec.attempt) return { failures: ['not a "' + RECORD_FORMAT + '"'] };
  let loaded;
  try {
    /* nothing is run for a record that names a plan or a pin outside the repository, or that sits in another record's place */
    for (const f of Object.keys(rec.pins)) inside(f, 'a pin of the record');
    loaded = loadPlan(inside(rec.plan.file, 'the plan the record names'));
  } catch (e) { if (!(e instanceof PlanError)) throw e; return { failures: [e.message], record: rec }; }
  if (!(opts && opts.copy) && path.resolve(ROOT, loaded.plan.record) !== file) return { failures: ['this file is not where its plan writes its record (' + loaded.plan.record + '): a record is checked in its place, and a copy of one with --copy'], record: rec };
  for (const [f, h] of Object.entries(rec.pins)) {
    if (h === null) continue;                                  // recorded as missing; the re-derivation must find it missing too
    if (!fs.existsSync(abs(f))) failures.push('pinned file missing: ' + f);
    else if (shaFile(f) !== h) failures.push('pin mismatch: ' + f + ' no longer has the sha256 the record pins');
  }
  const runs = {}, notRun = [];
  for (const n of Object.keys(loaded.plan.methods)) {
    const was = ((rec.attempt.methods || {})[n] || {}).receipt;
    if (was && was.ended === 'cap met') {
      failures.push(...capReceiptFaults(loaded, n, was));
      runs[n] = { receipt: was, seconds: null };
      notRun.push(n);
    } else runs[n] = runMethod(loaded, n);
  }
  let fresh;
  try { fresh = build(loaded, runs, { started: null, finished: null }); } catch (e) { if (!(e instanceof PlanError)) throw e; return { failures: failures.concat(e.message), record: rec }; }
  for (const x of diff(unstamp(fresh), unstamp(rec), NONE)) failures.push('the record differs from its re-derivation at ' + x);
  return { failures, record: rec, checkedByReceipt: notRun };
}

module.exports = { ROOT, PLAN_FORMAT, RECORD_FORMAT, KINDS, MODULES, PlanError, sha256, stable, canon, diff, get, holds, inexactNumber, inside, validate, loadPlan, planAt, assess, build, record, check, unstamp };
