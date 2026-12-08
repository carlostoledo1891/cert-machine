'use strict';
/* tools/lib/recorder-v3.js — THE LANE RECORDER, third version (cert-machine 2.0, 8 December 2026).

   WHY. Each 1.x record writer carries its own copy of five steps: run the deciders, compare each run with its kept
   output, compare the deciders with each other, read the controls, write the record. This module does the five
   steps for any lane whose plan it can read, and it can always write the refusal (rule I3).

   WHY A THIRD VERSION. The second version, tools/lib/recorder.js, is pinned by the records of pilot 1 and stays as
   it is (rule I6). A second reader with no part in writing it was given the contract and that code and nothing of
   its author's reasoning, and found twenty-one faults (corpus/recorder-pilot/read-2/read.json). Seven reached a
   wrong verdict: two outputs that differ under a key named __proto__ compared equal; a failure was REFUTED with an
   empty witness; a control whose condition was {"all": []} counted as fired without reading anything; a misspelt
   hash key switched rule 1 off; the replay helper rounded 1e999 to null before the exact check saw it; a method that
   wrote its own kept output was compared with itself; revision 1 could switch a blocking control off with no
   amendment. Two more let an altered record pass --check. This file closes every one of them. Each place is marked
   R2.n, for finding n of that read. Where this file is stricter than the contract of the second version, the
   contract of this version (instruments/recorder/CONTRACT-v3.md) says so.

   WHAT IT IS NOT. It does not decide: the deciders decide, the plan says how their outputs combine, and this module
   applies the plan with exact comparisons of JSON values. It runs no claimant's program (rule I10): a method runs
   node or python3 on one of its own code files, and the recorder does not sandbox what that file then does.

   exports: loadPlan, validate, record(planFile, opts) -> { loaded, record }, check(recordFile, opts), serialize,
            and the pieces the battery tests (parseExact, get, holds, diff, diffAll, stable, canon, assess, isWitness). */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const V = require('../../instruments/verdict');

const ROOT = path.resolve(__dirname, '..', '..');
const PLAN_FORMAT = 'cert-machine lane plan 2';          // the plan language is unchanged; its loader is stricter
const RECORD_FORMAT = 'cert-machine lane record 3';
const KINDS = ['resources', 'statement', 'data', 'control', 'fidelity'];
const CONTRACT = 'instruments/recorder/CONTRACT-v3.md';
const MODULES = ['tools/lib/recorder-v3.js', 'tools/record-lane-v3.js', 'instruments/verdict.js', CONTRACT];
/* R2.16: a name that a plain object already carries reads as present where it is absent */
const RESERVED = new Set(Object.getOwnPropertyNames(Object.prototype).concat(['__proto__']));
/* R2.10: a method runs one of these on one of its own code files; the flags are the only ones it may pass first */
const INTERPRETERS = { node: /^--(no-warnings|stack-size=\d+|max-old-space-size=\d+)$/, python3: /^-[IBEOSu]+$/ };
const ISO = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/;

class PlanError extends Error {}

const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
const abs = (rel) => path.join(ROOT, rel);
const own = (o, k) => o !== null && typeof o === 'object' && Object.prototype.hasOwnProperty.call(o, k);
const obj = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
const put = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: true, writable: true, configurable: true });
const at = (o, k) => (own(o, k) ? o[k] : undefined);
const iso = () => new Date().toISOString();
const esc = (k) => String(k).replace(/~/g, '~0').replace(/\//g, '~1');
const unesc = (k) => k.replace(/~1/g, '/').replace(/~0/g, '~');
const UTF8 = new TextDecoder('utf-8', { fatal: true });
const decode = (buf) => { try { return UTF8.decode(buf); } catch (e) { return null; } };

/* ── exact JSON ───────────────────────────────────────────────────────────────────────────────────────────────── */
/* A JSON text read exactly: { value } or { fault }. JSON.parse keeps the last of two equal keys, rounds an integer
   past 2^53 and turns 1e999 into Infinity, all without a word. This reader refuses a repeated key (R2.8) and a
   number a double cannot carry exactly, and it stores every key as data, __proto__ included (R2.1). Non-integers
   are read as doubles: a plan should not ask two methods to agree on one. */
const STR = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y;
const NUM = /-?(?:0|[1-9][0-9]*)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?/y;
class JsonFault extends Error {}
function parseExact(text) {
  if (typeof text !== 'string') return { fault: 'is not UTF-8 text' };
  let i = 0;
  const n = text.length;
  const ws = () => { while (i < n && (text[i] === ' ' || text[i] === '\n' || text[i] === '\r' || text[i] === '\t')) i++; };
  const bad = (what) => { throw new JsonFault('is not JSON (' + what + ' at character ' + i + ')'); };
  const str = () => { STR.lastIndex = i; const m = STR.exec(text); if (!m) bad('a malformed string'); i = STR.lastIndex; return JSON.parse(m[0]); };
  function value(depth) {
    if (depth > 1000) bad('nesting deeper than 1000');
    ws();
    const c = text[i];
    if (c === '{') {
      i++; const o = {}; const seen = new Set();
      ws(); if (text[i] === '}') { i++; return o; }
      for (;;) {
        ws(); if (text[i] !== '"') bad('a key expected');
        const k = str();
        if (seen.has(k)) throw new JsonFault('repeats the key ' + JSON.stringify(k).slice(0, 60) + ' in one object');
        seen.add(k);
        ws(); if (text[i] !== ':') bad('":" expected'); i++;
        put(o, k, value(depth + 1));
        ws(); if (text[i] === ',') { i++; continue; } if (text[i] === '}') { i++; return o; }
        bad('"," or "}" expected');
      }
    }
    if (c === '[') {
      i++; const a = [];
      ws(); if (text[i] === ']') { i++; return a; }
      for (;;) {
        a.push(value(depth + 1));
        ws(); if (text[i] === ',') { i++; continue; } if (text[i] === ']') { i++; return a; }
        bad('"," or "]" expected');
      }
    }
    if (c === '"') return str();
    if (text.startsWith('true', i)) { i += 4; return true; }
    if (text.startsWith('false', i)) { i += 5; return false; }
    if (text.startsWith('null', i)) { i += 4; return null; }
    NUM.lastIndex = i;
    const m = NUM.exec(text);
    if (!m) bad('a value expected');
    i = NUM.lastIndex;
    const tok = m[0], v = Number(tok);
    const inexact = !Number.isFinite(v) || (Number.isInteger(v) && !Number.isSafeInteger(v)) || (v === 0 && /[1-9]/.test(tok.split(/[eE]/)[0]));
    if (inexact) throw new JsonFault('holds the number ' + tok.slice(0, 40) + ', which a double cannot carry exactly');
    return v;
  }
  try {
    const v = value(0);
    ws(); if (i !== n) bad('text after the value');
    return { value: v };
  } catch (e) { if (e instanceof JsonFault) return { fault: e.message }; throw e; }
}
const serialize = (record) => JSON.stringify(record, null, 1) + '\n';

/* a value with its keys sorted and the volatile keys dropped: the only form two values are compared in.
   R2.1: each key is defined as data, so a key named __proto__ is kept and compared like any other. */
function stable(v, volatile) {
  if (Array.isArray(v)) return v.map((x) => stable(x, volatile));
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v).sort()) if (!volatile.has(k)) put(o, k, stable(v[k], volatile));
    return o;
  }
  return v;
}
const NONE = new Set();
const canon = (v, volatile) => JSON.stringify(stable(v, volatile || NONE));
const show = (v) => { const t = JSON.stringify(v); return t === undefined ? 'absent' : t.length > 200 ? t.slice(0, 200) + '...' : t; };

/* every place where two values differ, as { at, a, b }; a side that lacks the value has no a or b. R2.19: no cap. */
function diffAll(a, b, volatile, p, out) {
  p = p || ''; out = out || [];
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    if (Array.isArray(a)) for (let k = 0; k < Math.max(a.length, b.length); k++) diffAll(a[k], b[k], volatile, p + '/' + k, out);
    else for (const k of [...new Set([...Object.keys(a), ...Object.keys(b)])].sort()) if (!volatile.has(k)) diffAll(at(a, k), at(b, k), volatile, p + '/' + esc(k), out);
  } else if (canon(a, volatile) !== canon(b, volatile)) out.push({ at: p, a, b });
  return out;
}
const diff = (a, b, volatile) => diffAll(a, b, volatile || NONE).map((d) => d.at + ': ' + show(d.a) + ' vs ' + show(d.b));

/* a JSON pointer (RFC 6901) into a value; undefined when the path does not exist. R2.17: into a list, only an index
   below its length is a path; "length" is not one. */
const isPointer = (p) => typeof p === 'string' && (p === '' || p[0] === '/');
const segments = (p) => (p === '' ? [] : p.slice(1).split('/').map(unesc));
function get(value, pointer) {
  if (!isPointer(pointer)) throw new PlanError('not a JSON pointer: ' + JSON.stringify(pointer));
  let v = value;
  for (const k of segments(pointer)) {
    if (v === null || typeof v !== 'object') return undefined;
    if (Array.isArray(v)) { if (!/^(0|[1-9][0-9]*)$/.test(k) || Number(k) >= v.length) return undefined; v = v[Number(k)]; }
    else { if (!own(v, k)) return undefined; v = v[k]; }
  }
  return v;
}

/* a condition of the plan against one value: [pointer, '=', x], [pointer, '!=', x], { all: [...] }, { any: [...] }.
   An absent value equals nothing, so '=' is false on it and '!=' is false on it too: absence never satisfies.
   R2.3: an empty all or any reads nothing, and is an error here as in the loader. */
function holds(cond, value) {
  if (Array.isArray(cond)) {
    const [pointer, op, expected] = cond;
    if (cond.length !== 3 || (op !== '=' && op !== '!=')) throw new PlanError('a condition is [pointer, "=" or "!=", value]: ' + JSON.stringify(cond));
    const got = get(value, pointer);
    if (got === undefined) return false;
    const same = canon(got) === canon(expected);
    return op === '=' ? same : !same;
  }
  if (obj(cond) && Object.keys(cond).length === 1 && (Array.isArray(at(cond, 'all')) || Array.isArray(at(cond, 'any')))) {
    const parts = at(cond, 'all') || at(cond, 'any');
    if (!parts.length) throw new PlanError('an empty "all" or "any" reads nothing: ' + JSON.stringify(cond));
    return own(cond, 'all') ? parts.every((c) => holds(c, value)) : parts.some((c) => holds(c, value));
  }
  throw new PlanError('not a condition: ' + JSON.stringify(cond));
}
const condPointers = (c) => (Array.isArray(c) ? [c[0]] : (at(c, 'all') || at(c, 'any') || []).flatMap(condPointers));

/* R2.2: a witness is a value that says something: a number, or a string, list or object that is not empty.
   null, false, true, "", [] and {} are not witnesses. */
function isWitness(v) {
  if (typeof v === 'number') return true;
  if (typeof v === 'string' || Array.isArray(v)) return v.length > 0;
  if (obj(v)) return Object.keys(v).length > 0;
  return false;
}

/* ── the plan ─────────────────────────────────────────────────────────────────────────────────────────────────── */
/* a path a plan or a record names: relative, and inside the repository */
function inside(rel, what) {
  if (typeof rel !== 'string' || !rel || path.isAbsolute(rel)) throw new PlanError(what + ' must be a path relative to the repository: ' + JSON.stringify(rel));
  const r = path.relative(ROOT, path.resolve(ROOT, rel));
  if (!r || r.split(path.sep)[0] === '..' || path.isAbsolute(r)) throw new PlanError(what + ' is outside the repository: ' + rel);
  if (r.split(path.sep).includes('__proto__')) throw new PlanError(what + ' has a part named __proto__: ' + rel);
  return r;
}
/* R2.10: an argument that names a path outside the repository, as far as its spelling shows */
const outsideArg = (a) => /(^|[/=:,])\.\.([/]|$)/.test(a) || /(^|[=:,])[/~]/.test(a);
const KEYS = {
  plan: ['format', 'laneId', 'route', 'what', 'record', 'sealed', 'inputs', 'volatile', 'methods', 'controls', 'items', 'composed', 'revisions', 'notDecided'],
  input: ['path', 'sha256'],
  statement: ['text', 'source'],
  method: ['run', 'capSeconds', 'code', 'kept', 'exposure'],
  control: ['id', 'what', 'blocking', 'fires'],
  item: ['id', 'statement', 'at', 'bind', 'agree', 'holds', 'fails', 'keep', 'keepAs', 'witness', 'required'],
  composed: ['id', 'statement', 'refutedIfAnyCertified'],
  revision: ['revision', 'standing', 'amendment', 'amendments', 'controls', 'items'],
  amendment: ['file', 'id'],
};
/* the first place in a plan where a key is named __proto__, or null */
function protoKey(v, p) {
  p = p || '';
  if (Array.isArray(v)) { for (let i = 0; i < v.length; i++) { const f = protoKey(v[i], p + '/' + i); if (f) return f; } }
  else if (obj(v)) for (const k of Object.keys(v)) { if (k === '__proto__') return p + '/__proto__'; const f = protoKey(v[k], p + '/' + esc(k)); if (f) return f; }
  return null;
}
/* the decider file a method runs, after the interpreter's own flags, and the arguments after it */
function program(m) {
  const flag = INTERPRETERS[m.run[0]];
  if (!flag) return null;
  let i = 1;
  while (i < m.run.length && flag.test(m.run[i])) i++;
  return { file: m.run[i], args: m.run.slice(i + 1) };
}
const amendmentsOf = (r) => r.amendments || (r.amendment ? [r.amendment] : []);

/* the shape of a plan, and of the plan as each revision reads it. Stricter than the second version's loader where
   the second read found a way to a verdict the eleven rules do not give; each such place is marked. */
function validate(plan, rel) {
  const need = (ok, what) => { if (!ok) throw new PlanError(rel + ': ' + what); };
  const known = (o, kind, what) => { const extra = Object.keys(o).filter((k) => !KEYS[kind].includes(k)); need(!extra.length, what + ' has a key the contract does not name: ' + extra.join(', ')); };
  const name = (n, what) => need(typeof n === 'string' && n && !RESERVED.has(n), what + ' has no name, or a name every object already carries (' + JSON.stringify(n) + ')');   // R2.16
  need(obj(plan), 'the plan is not an object');
  need(plan.format === PLAN_FORMAT, 'format is not "' + PLAN_FORMAT + '"');
  const proto = protoKey(plan);
  need(!proto, 'a key is named __proto__ at ' + proto + ': no part of a plan may carry that name');                        // R2.1
  known(plan, 'plan', 'the plan');
  for (const k of ['laneId', 'route', 'what']) need(typeof plan[k] === 'string' && plan[k], 'missing ' + k);
  inside(plan.record, rel + ': the record');
  /* R2.7: the plan names the pre-registration it transcribes or is, and the record pins it */
  need(obj(plan.sealed) && typeof plan.sealed.file === 'string' && typeof plan.sealed.registered === 'string' && plan.sealed.registered,
    'sealed names the pre-registration: its file and its registered time');
  inside(plan.sealed.file, rel + ': the sealed pre-registration');
  need(obj(plan.methods), 'no methods');
  const names = Object.keys(plan.methods);
  need(names.length >= 2, 'a plan needs at least two methods: one method alone decides nothing');
  for (const n of names) { name(n, 'a method'); need(n !== 'all' && n !== 'any', 'a method cannot be named "all" or "any"'); }
  const everyMethod = (o) => obj(o) && Object.keys(o).length === names.length && names.every((n) => own(o, n));
  const programs = new Set();
  for (const [n, m] of Object.entries(plan.methods)) {
    need(obj(m), 'method ' + n + ' is not an object'); known(m, 'method', 'method ' + n);
    need(Array.isArray(m.run) && m.run.length >= 2 && m.run.every((a) => typeof a === 'string'), 'method ' + n + ' has no run command');
    need(Number.isFinite(m.capSeconds) && m.capSeconds >= 0.001, 'method ' + n + ' needs capSeconds of at least 0.001');
    need(Array.isArray(m.code) && m.code.length >= 1, 'method ' + n + ' lists no code file');
    for (const c of m.code) inside(c, rel + ': a code file of method ' + n);
    if (m.kept !== undefined) inside(m.kept, rel + ': the kept output of method ' + n);
    need(m.exposure === undefined || typeof m.exposure === 'string', 'method ' + n + ': exposure is a sentence');
    /* R2.10: the command runs one of the method's own code files, and names no path outside the repository */
    const pg = program(m);
    need(pg, 'method ' + n + ' runs ' + JSON.stringify(m.run[0]) + ': a method runs node or python3 on one of its own code files');
    need(typeof pg.file === 'string' && m.code.includes(pg.file), 'method ' + n + ': the file its command runs, ' + JSON.stringify(pg.file) + ', is not among its code files');
    for (const a of pg.args) need(!outsideArg(a), 'method ' + n + ': the argument ' + JSON.stringify(a) + ' names a path outside the repository');
    /* R2.21: the same command twice is one method */
    const sig = JSON.stringify([m.run[0], pg.file].concat(pg.args));
    need(!programs.has(sig), 'method ' + n + ' runs the same command as another method: one decider run twice decides nothing twice');
    programs.add(sig);
  }
  need(plan.volatile === undefined || (Array.isArray(plan.volatile) && plan.volatile.every((k) => typeof k === 'string' && k)), 'volatile is a list of keys');
  const vol = new Set(plan.volatile || []);
  need(plan.inputs === undefined || Array.isArray(plan.inputs), 'inputs is a list');
  for (const i of plan.inputs || []) {
    if (typeof i === 'string') { inside(i, rel + ': an input'); continue; }
    /* R2.4: an input object carries its path and, if it states one, a sha256 under that exact key */
    need(obj(i), 'an input is a path or { path, sha256 }'); known(i, 'input', 'an input');
    inside(i.path, rel + ': an input');
    need(i.sha256 === undefined || (typeof i.sha256 === 'string' && /^[0-9a-f]{64}$/.test(i.sha256)), 'the input ' + i.path + ' states a sha256 that is not 64 hexadecimal digits');
  }
  const cond = (c, what) => {
    if (Array.isArray(c)) return need(c.length === 3 && isPointer(c[0]) && (c[1] === '=' || c[1] === '!='), what + ': a condition is [pointer, "=" or "!=", value]');
    need(obj(c) && Object.keys(c).length === 1 && (Array.isArray(at(c, 'all')) || Array.isArray(at(c, 'any'))), what + ': not a condition');
    const parts = at(c, 'all') || at(c, 'any');
    need(parts.length >= 1, what + ': an empty "all" or "any" reads nothing, and would hold or fail without reading a field');    // R2.3
    for (const x of parts) cond(x, what);
  };
  const perMethod = (c) => obj(c) && !own(c, 'all') && !own(c, 'any');
  const condOrPerMethod = (c, what) => { if (perMethod(c)) { need(everyMethod(c), what + ': a condition per method names every method'); for (const n of names) cond(c[n], what); } else cond(c, what); };
  const pointers = (l, what) => need(l === undefined || (Array.isArray(l) && l.every(isPointer)), what + ' is a list of JSON pointers');
  /* R2.18: a field read through a volatile key would be decided on a value no comparison sees */
  const notVolatile = (p, what) => { const v = segments(p).find((s) => vol.has(s)); need(v === undefined, what + ' reads ' + p + ', which passes through the volatile key ' + JSON.stringify(v)); };
  const control = (c) => {
    need(obj(c) && typeof c.id === 'string' && c.id, 'a control has no id'); name(c.id, 'a control'); known(c, 'control', 'control ' + c.id);
    need(typeof c.what === 'string' && c.what, 'control ' + c.id + ' does not say what it is');
    need(c.blocking === undefined || typeof c.blocking === 'boolean', 'control ' + c.id + ': blocking is true or false');
    need(everyMethod(c.fires), 'control ' + c.id + ' needs a condition under which it has fired for every method');
    for (const n of names) { cond(c.fires[n], 'control ' + c.id + ' in ' + n); for (const p of condPointers(c.fires[n])) notVolatile(p, 'control ' + c.id); }
  };
  const item = (it) => {
    need(obj(it) && typeof it.id === 'string' && it.id, 'an item has no id'); name(it.id, 'an item'); known(it, 'item', 'item ' + it.id);
    need(obj(it.statement) && typeof it.statement.text === 'string' && it.statement.text && ((typeof it.statement.source === 'string' && it.statement.source) || (obj(it.statement.source) && Object.keys(it.statement.source).length)), 'item ' + it.id + ' has no statement with its source');
    known(it.statement, 'statement', 'the statement of item ' + it.id);
    need(everyMethod(it.at) && names.every((n) => isPointer(it.at[n])), 'item ' + it.id + ': "at" says where every method reports it');
    need(it.bind === undefined || Array.isArray(it.bind), 'item ' + it.id + ': bind is a list');
    for (const b of it.bind || []) need(Array.isArray(b) && b.length === 3 && isPointer(b[0]) && b[1] === '=', 'item ' + it.id + ': a binding is [pointer, "=", value]');
    pointers(it.agree, 'item ' + it.id + ': agree'); pointers(it.keep, 'item ' + it.id + ': keep'); pointers(it.witness, 'item ' + it.id + ': witness');
    need(it.holds !== undefined && it.fails !== undefined, 'item ' + it.id + ' needs both a holds and a fails condition');
    condOrPerMethod(it.holds, 'item ' + it.id + ', holds'); condOrPerMethod(it.fails, 'item ' + it.id + ', fails');
    need(it.keepAs === undefined || (obj(it.keepAs) && Object.values(it.keepAs).every((w) => everyMethod(w) && names.every((n) => isPointer(w[n])))), 'item ' + it.id + ': keepAs names a pointer for every method');
    for (const k of Object.keys(it.keepAs || {})) name(k, 'a value item ' + it.id + ' keeps');
    need((it.witness || []).length + (it.keep || []).length + Object.keys(it.keepAs || {}).length >= 1, 'item ' + it.id + ' names no witness field and no field to print: a refutation of it would carry nothing');
    need(it.required === undefined || typeof it.required === 'boolean', 'item ' + it.id + ': required is true or false');
    const read = [].concat((it.bind || []).map((b) => b[0]), it.agree || [], it.keep || [], it.witness || []);
    for (const c of [it.holds, it.fails]) for (const x of perMethod(c) ? names.map((n) => c[n]) : [c]) read.push(...condPointers(x));
    for (const w of Object.values(it.keepAs || {})) read.push(...names.map((n) => w[n]));
    for (const n of names) notVolatile(it.at[n], 'item ' + it.id);
    for (const p of read) notVolatile(p, 'item ' + it.id);
  };
  const unique = (list, what) => { const ids = list.map((x) => x && x.id); need(new Set(ids).size === ids.length, what + ' repeat an id'); };
  const blocking = (controls, what) => need(controls.some((c) => c.blocking !== false), what + ' has no blocking control: an item would be certified with no red control read (rule I9)');   // R2.3
  need(Array.isArray(plan.items) && plan.items.length >= 1, 'no items');
  need(plan.controls === undefined || Array.isArray(plan.controls), 'controls is a list');
  plan.items.forEach(item); (plan.controls || []).forEach(control);
  unique(plan.items, 'the items'); unique(plan.controls || [], 'the controls');
  need(plan.composed === undefined || Array.isArray(plan.composed), 'composed is a list');
  for (const c of plan.composed || []) {
    need(obj(c) && typeof c.id === 'string' && c.id && typeof c.statement === 'string' && c.statement, 'a composed claim needs an id and a statement'); name(c.id, 'a composed claim'); known(c, 'composed', 'composed claim ' + c.id);
    need(Array.isArray(c.refutedIfAnyCertified) && c.refutedIfAnyCertified.length >= 1 && c.refutedIfAnyCertified.every((id) => plan.items.some((it) => it.id === id)), 'composed claim ' + c.id + ' must list items of this plan');
  }
  need(plan.notDecided === undefined || (Array.isArray(plan.notDecided) && plan.notDecided.every((s) => typeof s === 'string')), 'notDecided is a list of sentences');
  const revs = plan.revisions === undefined ? [{ revision: 1, standing: 'as registered' }] : plan.revisions;
  need(Array.isArray(revs) && revs.length >= 1, 'a plan has at least one revision, the plan as sealed');
  revs.forEach((r, i) => {
    need(obj(r) && r.revision === i + 1 && typeof r.standing === 'string' && r.standing, 'revisions are numbered from 1 in order, each with its standing');
    known(r, 'revision', 'revision ' + r.revision);
    need(!(own(r, 'amendment') && own(r, 'amendments')), 'revision ' + r.revision + ' names amendment and amendments: one of them');
    need(r.amendments === undefined || Array.isArray(r.amendments), 'revision ' + r.revision + ': amendments is a list');
    for (const a of amendmentsOf(r)) { need(obj(a) && typeof a.id === 'string' && a.id, 'revision ' + r.revision + ': an amendment needs its file and its id'); known(a, 'amendment', 'an amendment of revision ' + r.revision); inside(a.file, rel + ': an amendments file'); }
    /* R2.7: revision 1 is the plan as sealed and changes nothing; every later revision names the amendment that
       changed it. A revision 1 that names an amendment says that a method was changed after the seal, so the plan
       as sealed cannot be assessed, and the record says so in words (R2.12). */
    if (r.revision === 1) need(r.controls === undefined && r.items === undefined, 'revision 1 is the plan as sealed and changes no control and no item: a change is a later revision with its amendment');
    else need(amendmentsOf(r).length >= 1, 'revision ' + r.revision + ' changes the plan and names no amendment');
    for (const [kind, list] of [['controls', plan.controls || []], ['items', plan.items]]) {
      need(r[kind] === undefined || obj(r[kind]), 'revision ' + r.revision + ': ' + kind + ' maps an id to the fields it changes');
      for (const [id, over] of Object.entries(r[kind] || {})) {
        need(list.some((x) => x.id === id), 'revision ' + r.revision + ' changes an unknown ' + kind.slice(0, -1) + ' ' + id);
        need(obj(over) && !own(over, 'id'), 'revision ' + r.revision + ': the change to ' + id + ' is a set of fields, and it cannot rename it');
        known(over, kind === 'controls' ? 'control' : 'item', 'revision ' + r.revision + ': the change to ' + id);
      }
    }
    /* the plan as this revision reads it is held to the same shape as the plan as sealed */
    const p = planAt({ plan, revisions: revs }, r.revision);
    p.items.forEach(item); p.controls.forEach(control);
    blocking(p.controls, 'revision ' + r.revision);
  });
  return revs;
}

/* a file read for a pin: { buf, sha } or { missing } or { fault }. R2.13: a directory, a link or an unreadable file is
   a fault of the data, never a crash. */
function readPinned(rel) {
  let st;
  try { st = fs.lstatSync(abs(rel)); } catch (e) { return e.code === 'ENOENT' ? { missing: true } : { fault: 'cannot be read (' + (e.code || e.message) + ')' }; }
  if (st.isSymbolicLink()) return { fault: 'is a symbolic link: a pin is of a file\'s own bytes' };
  if (!st.isFile()) return { fault: 'is not a regular file' };
  try { const buf = fs.readFileSync(abs(rel)); return { buf, sha: sha256(buf) }; } catch (e) { return { fault: 'cannot be read (' + (e.code || e.message) + ')' }; }
}

function loadPlan(planFile) {
  const rel = inside(path.relative(ROOT, path.resolve(ROOT, planFile)), 'the plan');
  const r = readPinned(rel);
  if (r.missing) throw new PlanError('the plan ' + rel + ' is missing');
  if (r.fault) throw new PlanError('the plan ' + rel + ' ' + r.fault);
  const read = parseExact(decode(r.buf));
  if (read.fault) throw new PlanError('the plan ' + rel + ' ' + read.fault);
  const revisions = validate(read.value, rel);
  return { plan: read.value, file: rel, sha256: r.sha, revisions, volatile: new Set(read.value.volatile || []) };
}

/* the plan as one revision reads it: later revisions replace a control's or an item's named fields by id */
function planAt(loaded, revision) {
  const pick = (o, keys) => { const c = {}; for (const k of keys) if (own(o, k)) c[k] = o[k]; return c; };
  const controls = (loaded.plan.controls || []).map((c) => pick(c, KEYS.control));
  const items = loaded.plan.items.map((it) => pick(it, KEYS.item));
  for (const r of loaded.revisions.filter((x) => x.revision <= revision)) {
    for (const [kind, list, keys] of [['controls', controls, KEYS.control], ['items', items, KEYS.item]]) {
      for (const [id, over] of Object.entries(r[kind] || {})) {
        const x = list.find((y) => y.id === id);
        if (!x) throw new PlanError('revision ' + r.revision + ' changes an unknown ' + kind.slice(0, -1) + ' ' + id);
        for (const k of keys) if (own(over, k)) x[k] = over[k];
      }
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
  const text = decode(r.stdout);
  if (text === null) return none(0, 'the output is not UTF-8');
  const read = parseExact(text);
  if (read.fault) return none(0, 'the output ' + read.fault + (/double/.test(read.fault) ? ': a method prints such a number as a string' : ''));
  return { receipt: sealReceipt(Object.assign(receipt, { ended: 'finished', outputSha256: sha256(canon(read.value, loaded.volatile)) })), seconds, result: read.value };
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

const perMethodCond = (c) => obj(c) && !own(c, 'all') && !own(c, 'any');
const condOf = (c, n) => (perMethodCond(c) ? c[n] : c);
const orNull = (v) => (v === undefined ? null : v);
/* values read at some pointers, with the pointers that were absent named apart from a value that is null */
function readAt(value, ptrs) {
  const values = {}, absent = [];
  for (const p of [...new Set(ptrs)]) { const v = get(value, p); if (v === undefined) absent.push(p); else put(values, p, v); }
  return absent.length ? { values, absent } : { values };
}

/* ── the eleven rules ─────────────────────────────────────────────────────────────────────────────────────────── */
/* runs[n] = { receipt, result? }; kept[n] = the kept output of method n as read before the methods ran, or undefined
   when it has none or it could not be read (a kept output that could not be read is already among the data faults). */
function assess(loaded, revision, runs, dataFaults, kept) {
  kept = kept || {};
  const { controls, items } = planAt(loaded, revision);
  const ms = Object.keys(loaded.plan.methods);                 // every item is read in every method
  const done = ms.filter((n) => runs[n].result !== undefined);
  const ready = done.length === ms.length;
  const moved = {};
  for (const n of done) moved[n] = kept[n] === undefined ? null : diffAll(runs[n].result, kept[n], loaded.volatile);
  const controlRows = controls.map((c) => {
    const fired = {};
    for (const n of ms) fired[n] = runs[n].result === undefined ? null : holds(c.fires[n], runs[n].result);
    return { id: c.id, what: c.what, blocking: c.blocking !== false, fired };
  });
  const out = [];
  for (const it of items) {
    const reasons = [];                                        // [rule, kind, sentence], every one that applies
    const disagreements = [];                                  // R2.19: every one, with both values
    for (const f of dataFaults) reasons.push([1, 'data', f]);
    for (const n of ms) {
      const rc = runs[n].receipt;
      if (rc.ended === 'cap met') reasons.push([2, 'resources', 'method ' + n + ' met its cap of ' + rc.capSeconds + ' s and gave no result']);
      else if (rc.ended !== 'finished') reasons.push([3, 'control', 'method ' + n + ' ended without a result (' + rc.reason + ')']);
      else if (moved[n] && moved[n].length) {
        const d = moved[n];
        reasons.push([4, 'control', 'the fresh run of method ' + n + ' differs from its kept output ' + loaded.plan.methods[n].kept + ' at ' + d.length + (d.length === 1 ? ' place' : ' places') + ': ' +
          d.slice(0, 4).map((x) => x.at + ': ' + show(x.a) + ' vs ' + show(x.b)).join('; ') + (d.length > 4 ? '; and ' + (d.length - 4) + ' more, every one in disagreements' : '')]);
        disagreements.push({ rule: 4, method: n, kept: loaded.plan.methods[n].kept, places: d.length, differences: d.map((x) => ({ at: x.at, fresh: x.a, kept: x.b })) });
      }
    }
    /* rules 5, 6 and 10 are read on every method that gave a result, also when another one did not */
    const base = {};
    for (const n of done) base[n] = get(runs[n].result, it.at[n]);
    for (const cond of it.bind || []) for (const n of done) if (!holds(cond, base[n])) {
      const got = get(base[n], cond[0]);
      reasons.push([5, 'statement', 'method ' + n + ' reports ' + cond[0] + ' = ' + show(got) + ', the claim binds it to ' + show(cond[2])]);
      disagreements.push({ rule: 5, method: n, at: cond[0], reported: got, claim: cond[2] });
    }
    if (done.length >= 2) for (const p of it.agree || []) {
      const r = {}; const vals = done.map((n) => get(base[n], p));
      done.forEach((n, i) => { r[n] = vals[i]; });
      const values = {}, absentIn = [];
      for (const n of done) { if (r[n] === undefined) absentIn.push(n); else values[n] = r[n]; }
      /* a field no method reports is an agreement about nothing, and a misspelt pointer would pass as one */
      if (vals.every((v) => v === undefined)) { disagreements.push({ rule: 6, at: p, values, absentIn }); reasons.push([6, 'control', 'no method reports ' + p + ', a field the methods must agree on: the agreement would be empty']); }
      else if (vals.some((v) => canon(v) !== canon(vals[0]))) {
        disagreements.push(absentIn.length ? { rule: 6, at: p, values, absentIn } : { rule: 6, at: p, values });
        reasons.push([6, 'control', 'the methods disagree on ' + p + ': ' + done.map((n, i) => show(vals[i]) + ' (' + n + ')').join(' vs ')]);
      }
    }
    for (const c of controlRows) {
      if (!c.blocking) continue;
      const down = ms.filter((n) => c.fired[n] === false), unread = ms.filter((n) => c.fired[n] === null);
      if (down.length) reasons.push([7, 'control', 'control ' + c.id + ' did not fire in ' + down.join(' and ') + ': ' + c.what]);
      if (unread.length) reasons.push([7, 'control', 'control ' + c.id + ' has no reading in ' + unread.join(' and ') + ', which gave no result: ' + c.what]);
    }
    /* what each method says of the item. A method fails it as registered only when it also gives a witness (R2.2):
       a value that says something in one of the item's witness fields, or, when the plan names none, in one of the
       values the item prints. */
    const wf = it.witness || [];
    const witnessPointers = (n) => (wf.length ? wf : (it.keep || []).concat(Object.values(it.keepAs || {}).map((w) => w[n])));
    const state = {};
    for (const n of done) {
      const h = holds(condOf(it.holds, n), base[n]), f = holds(condOf(it.fails, n), base[n]);
      const witnessed = witnessPointers(n).some((p) => isWitness(get(base[n], p)));
      state[n] = h && f ? 'both' : h ? 'holds' : f ? (witnessed ? 'fails' : 'fails without a witness') : 'neither';
    }
    const allHold = ready && ms.every((n) => state[n] === 'holds'), allFail = ready && ms.every((n) => state[n] === 'fails');
    if (done.length >= 2 && done.some((n) => state[n] !== state[done[0]])) {
      reasons.push([10, 'control', 'the methods differ on whether the item holds: ' + done.map((n) => state[n] + ' (' + n + ')').join(' vs ')]);
      const read = {};
      for (const n of done) read[n] = readAt(base[n], condPointers(condOf(it.holds, n)).concat(condPointers(condOf(it.fails, n)), witnessPointers(n)));
      disagreements.push({ rule: 10, states: Object.fromEntries(done.map((n) => [n, state[n]])), read });   // R2.19: the values the conditions read
    } else if (ready && !allHold && !allFail) reasons.push([11, 'statement', {
      both: 'the decided values fit both the item as registered and its registered failure',
      neither: 'the decided values fit neither the item as registered nor its registered failure',
      'fails without a witness': 'every method says the item fails and none gives a witness (a value that is not null, true, false or empty) in ' + (wf.length ? wf.join(', ') : 'the values the item prints') + ': a failure with no witness is not the registered failure',
    }[state[ms[0]]]]);
    const decided = {};
    if (ready) {
      for (const p of it.keep || []) {
        const vals = ms.map((n) => get(base[n], p));
        decided[p] = vals.every((v) => canon(v) === canon(vals[0])) ? orNull(vals[0]) : Object.fromEntries(ms.map((n, i) => [n, orNull(vals[i])]));
      }
      /* a value the methods name differently: printed per method, under one name */
      for (const [k, where] of Object.entries(it.keepAs || {})) decided[k] = Object.fromEntries(ms.map((n) => [n, orNull(get(base[n], where[n]))]));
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
  /* claims that follow from the items, each with its own row. R2.15: a refusal takes its kind from the items it
     lists, and only from them. */
  const composed = (loaded.plan.composed || []).map((c) => {
    const listed = c.refutedIfAnyCertified.map((id) => out.find((r) => r.id === id));
    const by = listed.filter((r) => r.verdict === V.CERTIFIED).map((r) => r.id);
    const row = { id: c.id, statement: c.statement, rule: 'REFUTED when at least one of ' + c.refutedIfAnyCertified.join(', ') + ' is CERTIFIED' };
    if (by.length) { row.verdict = V.REFUTED; row.by = by; return row; }
    const first = listed.find((r) => r.verdict === V.REFUSED);
    row.verdict = V.REFUSED; row.kind = first ? first.kind : 'statement';
    row.why = ['not decided here: none of the listed items is CERTIFIED'].concat(listed.map((r) => r.id + ' is ' + r.verdict + (r.kind ? ' for ' + r.kind : '')));
    if (!first) row.why.push('every listed item is REFUTED: none of them is the object the claim needs, so this plan does not decide the claim');
    return row;
  });
  const count = (w) => out.filter((r) => r.verdict === w).length;
  const byKind = {};
  for (const r of out) if (r.verdict === V.REFUSED) byKind[r.kind] = (byKind[r.kind] || 0) + 1;
  return { items: out, controls: controlRows, composed, verdicts: { certified: count(V.CERTIFIED), refuted: count(V.REFUTED), refused: count(V.REFUSED), refusedByKind: byKind } };
}

/* ── the record ───────────────────────────────────────────────────────────────────────────────────────────────── */
function pinsOf(loaded) {
  const files = new Set([loaded.file, ...MODULES, loaded.plan.sealed.file]);   // the sealed pre-registration is pinned too
  for (const i of loaded.plan.inputs || []) files.add(typeof i === 'string' ? i : i.path);
  for (const m of Object.values(loaded.plan.methods)) { for (const c of m.code) files.add(c); if (m.kept) files.add(m.kept); }
  for (const r of loaded.revisions) for (const a of amendmentsOf(r)) files.add(a.file);
  return [...files].map((f) => path.relative(ROOT, path.resolve(ROOT, f))).filter((f, i, l) => l.indexOf(f) === i).sort();
}

/* R2.6: every pinned file is hashed, and every kept output read, before any method runs */
function snapshot(loaded) {
  const pins = {}, bytes = {}, faults = [];
  for (const f of pinsOf(loaded)) {
    const r = readPinned(f);
    if (r.missing) { faults.push('the pinned input ' + f + ' is missing'); pins[f] = null; }
    else if (r.fault) { faults.push('the pinned input ' + f + ' ' + r.fault); pins[f] = null; }
    else { pins[f] = r.sha; bytes[f] = r.buf; }
  }
  for (const i of loaded.plan.inputs || []) if (obj(i) && i.sha256 !== undefined && pins[inside(i.path, 'an input')] !== i.sha256) faults.push('the input ' + i.path + ' does not have the sha256 the plan states');
  return { pins, bytes, faults };
}
/* and hashed again after the last one: a method that wrote a pinned file is caught here */
function changedSince(loaded, snap) {
  const out = [];
  for (const f of pinsOf(loaded)) { const r = readPinned(f); if ((r.sha || null) !== snap.pins[f]) out.push('the pinned file ' + f + ' changed while the methods ran'); }
  return out;
}

/* build the record from the plan, the files as they were before the run, and one set of runs */
function build(loaded, snap, runs, changed, stamp) {
  const dataFaults = snap.faults.concat(changed);
  const kept = {}, methods = {};
  for (const [n, m] of Object.entries(loaded.plan.methods)) {
    const run = runs[n];
    methods[n] = { receipt: run.receipt, seconds: run.seconds, code: m.code, exposure: m.exposure || 'not stated' };
    if (m.kept) {
      const f = path.relative(ROOT, path.resolve(ROOT, m.kept));
      let state = 'the kept output is missing or cannot be read';
      if (snap.pins[f] !== null) {
        const read = parseExact(decode(snap.bytes[f]));
        if (read.fault) { dataFaults.push('the kept output ' + m.kept + ' ' + read.fault); state = 'the kept output could not be read exactly'; }
        else { kept[n] = read.value; state = run.result === undefined ? 'no fresh result to compare' : diffAll(run.result, read.value, loaded.volatile).length ? 'differs' : 'equal outside the volatile keys'; }
      }
      methods[n].keptOutput = { file: m.kept, fresh: state };
    }
    if (run.stderrTail !== undefined) methods[n].stderrTail = run.stderrTail;
  }
  const amendment = (ref) => {
    const f = path.relative(ROOT, path.resolve(ROOT, ref.file));
    if (snap.pins[f] === null) return { file: ref.file, id: ref.id, missing: true };
    const read = parseExact(decode(snap.bytes[f]));
    if (read.fault) { dataFaults.push('the amendments file ' + ref.file + ' ' + read.fault); return { file: ref.file, id: ref.id, missing: true }; }
    const a = (Array.isArray(at(read.value, 'amendments')) ? read.value.amendments : []).find((x) => obj(x) && x.id === ref.id);
    if (!a) throw new PlanError(ref.file + ' has no amendment ' + ref.id);
    return { file: ref.file, id: a.id, written: a.written || null, relativeToResults: a.relativeToResults || 'not stated by the amendment', change: a.change || null };
  };
  const amendments = loaded.revisions.map((r) => amendmentsOf(r).map(amendment));   // before the rules: a fault found here refuses every item
  const first = loaded.revisions[0];
  /* R2.12: in words, whether the outcome of the plan as sealed is among the outcomes printed */
  const asSealed = amendmentsOf(first).length
    ? 'not assessed: revision 1 already carries ' + amendmentsOf(first).map((a) => a.id).join(' and ') + ', so a method was changed after the seal and the outcome of the plan as sealed cannot be computed from this plan. Revision 1 reads: ' + first.standing
    : 'revision 1 is the plan as sealed, and its outcome is printed first';
  const outcomes = loaded.revisions.map((r, i) => Object.assign({ revision: r.revision, standing: r.standing, plan: { file: loaded.file, sha256: loaded.sha256 }, amendments: amendments[i] }, assess(loaded, r.revision, runs, dataFaults, kept)));   // R2.20
  return {
    format: RECORD_FORMAT,
    what: loaded.plan.what,
    laneId: loaded.plan.laneId, route: loaded.plan.route,
    plan: { file: loaded.file, sha256: loaded.sha256, format: loaded.plan.format, sealed: loaded.plan.sealed, revisions: loaded.revisions.length, asSealed,
      outcomesPrinted: loaded.revisions.length > 1 ? 'the plan has ' + loaded.revisions.length + ' revisions; the outcome under each is printed, in order, revision 1 first' : null },
    attempt: { started: stamp.started, finished: stamp.finished, earlier: stamp.earlier || [], methods },
    outcomes,
    notDecided: loaded.plan.notDecided || [],
    contract: CONTRACT,
    replayCommand: 'node tools/record-lane-v3.js --check ' + loaded.plan.record,
    pins: snap.pins,
  };
}

/* run every method and write nothing: the record object. opts.earlier lists the earlier attempts of this plan. */
function record(planFile, opts) {
  const loaded = loadPlan(planFile);
  const started = iso();
  const snap = snapshot(loaded);
  const runs = {};
  for (const n of Object.keys(loaded.plan.methods)) runs[n] = runMethod(loaded, n);
  const changed = changedSince(loaded, snap);
  return { loaded, record: build(loaded, snap, runs, changed, { started, finished: iso(), earlier: (opts && opts.earlier) || [] }) };
}

/* R2.9: the stamps of the attempt are not compared with a re-derivation, so they are held to their form: times as
   the recorder writes them, in order; seconds that are times and fit inside the attempt; a cap met whose seconds
   are its receipt's; a stderr tail only where a method ended without a result. */
function stampFaults(loaded, rec) {
  const a = rec.attempt, bad = [];
  const names = Object.keys(loaded.plan.methods);
  const timed = typeof a.started === 'string' && ISO.test(a.started) && typeof a.finished === 'string' && ISO.test(a.finished);
  if (!timed) bad.push('the attempt\'s started and finished are not times as the recorder writes them');
  else if (Date.parse(a.started) > Date.parse(a.finished)) bad.push('the attempt finished before it started');
  if (!obj(a.methods)) return bad.concat('the record carries no methods');
  for (const n of Object.keys(a.methods)) if (!names.includes(n)) bad.push('the record carries a method ' + n + ' its plan does not name');
  let total = 0;
  for (const n of names) {
    const m = at(a.methods, n);
    if (!obj(m) || !obj(m.receipt)) { bad.push('the record carries no receipt for method ' + n); continue; }
    if (!(typeof m.seconds === 'number' && Number.isFinite(m.seconds) && m.seconds >= 0)) bad.push('method ' + n + ': its seconds are not a time');
    else total += m.seconds;
    if (m.receipt.ended === 'cap met' && m.seconds !== m.receipt.elapsedSeconds) bad.push('method ' + n + ' met its cap, and its seconds are not those of its receipt');
    if (own(m, 'stderrTail') && !(m.receipt.ended === 'no result' && typeof m.stderrTail === 'string' && m.stderrTail.length <= 400)) bad.push('method ' + n + ' carries a stderr tail, which only a method that ended without a result has');
  }
  if (timed && total > (Date.parse(a.finished) - Date.parse(a.started)) / 1000 + 0.01 * names.length) bad.push('the methods\' seconds add up to ' + total + ' s, more than the attempt lasted');
  return bad;
}
/* R2.14: every earlier attempt the record lists is a record of the same plan, kept with the bytes it names */
function earlierFaults(loaded, rec) {
  const e = rec.attempt.earlier, bad = [];
  if (!Array.isArray(e)) return ['the record does not list its earlier attempts'];
  for (const x of e) {
    if (!obj(x) || Object.keys(x).sort().join() !== 'file,sha256') { bad.push('an earlier attempt is listed as { file, sha256 }'); continue; }
    let f; try { f = inside(x.file, 'an earlier attempt'); } catch (err) { bad.push(err.message); continue; }
    const r = readPinned(f);
    if (r.missing || r.fault) { bad.push('the earlier attempt ' + x.file + (r.missing ? ' is missing' : ' ' + r.fault)); continue; }
    if (r.sha !== x.sha256) { bad.push('the earlier attempt ' + x.file + ' no longer has the sha256 the record lists'); continue; }
    const read = parseExact(decode(r.buf));
    if (read.fault || !obj(read.value) || read.value.format !== RECORD_FORMAT || !obj(read.value.plan) || read.value.plan.file !== loaded.file) bad.push('the earlier attempt ' + x.file + ' is not a record of ' + loaded.file);
  }
  return bad;
}

/* Is the record on disk intact? It is read exactly where its plan writes it (a copy elsewhere is checked with
   copy: true). Its pins and its stamps are checked first, and nothing is run when one of them does not hold
   (R2.11). Then every method the record says finished is run again, the record is rebuilt with the record's own
   stamps, and the two are compared byte for byte (R2.8): a repeated key or a number spelt another way fails. */
function check(recordFile, opts) {
  const file = path.resolve(ROOT, recordFile);
  let buf;
  try { buf = fs.readFileSync(file); } catch (e) { return { failures: ['cannot read the record: ' + (e.code || e.message)] }; }
  const text = decode(buf);
  const parsed = parseExact(text);
  if (parsed.fault) return { failures: ['the record ' + parsed.fault] };
  const rec = parsed.value;
  if (!obj(rec) || rec.format !== RECORD_FORMAT || !obj(rec.plan) || !obj(rec.pins) || !obj(rec.attempt)) return { failures: ['not a "' + RECORD_FORMAT + '"'] };
  let loaded;
  try {
    /* nothing is run for a record that names a plan or a pin outside the repository, or that sits in another record's place */
    for (const f of Object.keys(rec.pins)) inside(f, 'a pin of the record');
    loaded = loadPlan(inside(rec.plan.file, 'the plan the record names'));
  } catch (e) { if (!(e instanceof PlanError)) throw e; return { failures: [e.message], record: rec }; }
  if (!(opts && opts.copy) && path.resolve(ROOT, loaded.plan.record) !== file) return { failures: ['this file is not where its plan writes its record (' + loaded.plan.record + '): a record is checked in its place, and a copy of one with --copy'], record: rec };
  const failures = stampFaults(loaded, rec).concat(earlierFaults(loaded, rec));
  const snap = snapshot(loaded);
  for (const [f, h] of Object.entries(rec.pins)) {
    if (!own(snap.pins, f)) failures.push('the record pins ' + f + ', which its plan does not name');
    else if (snap.pins[f] !== h) failures.push(h === null ? 'the pinned file ' + f + ' was missing when the record was written and is there now' : snap.pins[f] === null ? 'pinned file missing or unreadable: ' + f : 'pin mismatch: ' + f + ' no longer has the sha256 the record pins');
  }
  for (const f of Object.keys(snap.pins)) if (!own(rec.pins, f)) failures.push('the plan names ' + f + ', which the record does not pin');
  if (failures.length) return { failures: failures.concat('nothing was run: a record whose pins or stamps do not hold is not re-derived'), record: rec };
  const runs = {}, notRun = [];
  for (const n of Object.keys(loaded.plan.methods)) {
    const was = rec.attempt.methods[n];
    if (was.receipt.ended === 'cap met') {
      failures.push(...capReceiptFaults(loaded, n, was.receipt));
      runs[n] = { receipt: was.receipt, seconds: was.seconds };
      notRun.push(n);
    } else {
      runs[n] = runMethod(loaded, n);
      runs[n].seconds = was.seconds;
      if (runs[n].stderrTail !== undefined && typeof was.stderrTail === 'string') runs[n].stderrTail = was.stderrTail;
    }
  }
  const changed = changedSince(loaded, snap);
  let fresh;
  try { fresh = build(loaded, snap, runs, changed, { started: rec.attempt.started, finished: rec.attempt.finished, earlier: rec.attempt.earlier }); } catch (e) { if (!(e instanceof PlanError)) throw e; return { failures: failures.concat(e.message), record: rec }; }
  if (serialize(fresh) !== text) {
    const d = diff(fresh, rec);
    if (d.length) for (const x of d) failures.push('the record differs from its re-derivation at ' + x);
    else failures.push('the record\'s bytes differ from its re-derivation, though every value reads the same: a repeated key, a number spelt another way, or spacing');
  }
  return { failures, record: rec, checkedByReceipt: notRun };
}

module.exports = { ROOT, PLAN_FORMAT, RECORD_FORMAT, KINDS, MODULES, CONTRACT, RESERVED, PlanError, sha256, parseExact, serialize, stable, canon, diff, diffAll, get, holds, isWitness, inside, validate, loadPlan, planAt, assess, build, snapshot, record, check, readPinned };
