'use strict';
// instruments/gaia-bh/decide.js: the JavaScript decider of the Gaia DR4 black-hole audit.
//
// Written from corpus/gaia-dr4-bh/PREREG.md and instruments/gaia-bh/SPEC.md alone; it shares no code with
// decide.py. Standard library only. Every number is an exact BigInt rational: no Number takes part in a
// comparison or a verdict (counts and signs are BigInt too, and are printed as JSON integers).
//
//   node instruments/gaia-bh/decide.js      writes corpus/gaia-dr4-bh/out/decide-js.json
//
// Checks: C1, C2, C3, C4 (R1-R4), C5 (K1-K3), C6 and the controls; by amendment A1 also C2's enclosure, C2s, C2x,
// C6a and the two corrected controls; by amendment A2 also C7 (the paper's Table 1, read from table1.json) and
// its red control.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const PULLS = path.join(ROOT, 'corpus', 'gaia-dr4-bh', 'pulls');
const OUT_DIR = path.join(ROOT, 'corpus', 'gaia-dr4-bh', 'out');
const OUT_FILE = path.join(OUT_DIR, 'decide-js.json');
const TABLE1_FILE = path.join(ROOT, 'corpus', 'gaia-dr4-bh', 'table1.json');

// ---------------------------------------------------------------- exact rationals

function gcd(a, b) {
  if (a < 0n) a = -a;
  if (b < 0n) b = -b;
  while (b !== 0n) { const t = a % b; a = b; b = t; }
  return a;
}

// A rational is { n, d } with d > 0 and gcd(n, d) = 1.
function rat(n, d) {
  if (d === undefined) d = 1n;
  if (d === 0n) throw new Error('rational with a zero denominator');
  if (d < 0n) { n = -n; d = -d; }
  const g = gcd(n, d);
  if (g > 1n) { n /= g; d /= g; }
  return { n, d };
}
const add = (a, b) => rat(a.n * b.d + b.n * a.d, a.d * b.d);
const sub = (a, b) => rat(a.n * b.d - b.n * a.d, a.d * b.d);
const mul = (a, b) => rat(a.n * b.n, a.d * b.d);
const div = (a, b) => rat(a.n * b.d, a.d * b.n);
const isZero = (a) => a.n === 0n;
// sign of a as a BigInt: -1n, 0n or 1n
const sgn = (a) => (a.n > 0n ? 1n : a.n < 0n ? -1n : 0n);
// compare a with b: -1n, 0n or 1n
function cmp(a, b) {
  const l = a.n * b.d, r = b.n * a.d;
  return l > r ? 1n : l < r ? -1n : 0n;
}
const gt = (a, b) => cmp(a, b) === 1n;
const lt = (a, b) => cmp(a, b) === -1n;
const le = (a, b) => cmp(a, b) !== 1n;
const eq = (a, b) => cmp(a, b) === 0n;
const cube = (a) => mul(mul(a, a), a);
const sq = (a) => mul(a, a);
const ratStr = (a) => a.n.toString() + '/' + a.d.toString();

// An exact decimal: optional sign, digits with an optional point, optional exponent. Anything else is not a number.
const DECIMAL = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/;

function splitDecimal(text) {
  const m = DECIMAL.exec(text.trim());
  if (!m) return null;
  const intDigits = m[2];
  const fracDigits = m[3] === undefined ? '' : m[3];
  if (intDigits === '' && fracDigits === '') return null;
  return { negative: m[1] === '-', intDigits, fracDigits, hasPoint: m[3] !== undefined, exp: m[4] };
}

function parseDecimal(text) {
  const p = splitDecimal(text);
  if (p === null) return null;
  let mant = BigInt(p.intDigits + p.fracDigits);
  if (p.negative) mant = -mant;
  const scale = BigInt(p.fracDigits.length) - (p.exp === undefined ? 0n : BigInt(p.exp));
  if (scale >= 0n) return rat(mant, 10n ** scale);
  return rat(mant * 10n ** (-scale), 1n);
}

// One unit added to the last printed digit of a decimal, as a decimal string (the exponent is kept).
function bumpLastDigit(text) {
  const p = splitDecimal(text);
  if (p === null) return null;
  let mant = BigInt(p.intDigits + p.fracDigits);
  if (p.negative) mant = -mant;
  mant += 1n;
  const negative = mant < 0n;
  const digits = (negative ? -mant : mant).toString().padStart(p.fracDigits.length + 1, '0');
  const cut = digits.length - p.fracDigits.length;
  let out = (negative ? '-' : '') + digits.slice(0, cut);
  if (p.fracDigits.length > 0) out += '.' + digits.slice(cut);
  if (p.exp !== undefined) out += 'E' + p.exp;
  return out;
}

const dec = (text) => {
  const r = parseDecimal(text);
  if (r === null) throw new Error('not a decimal: ' + text);
  return r;
};

// ---------------------------------------------------------------- CSV (RFC 4180)

function parseCsv(text, label) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const records = [];
  let record = [];
  let field = '';
  let inQuotes = false;
  let fieldWasQuoted = false;
  let i = 0;
  const n = text.length;
  const endField = () => { record.push(field); field = ''; fieldWasQuoted = false; };
  const endRecord = () => { endField(); records.push(record); record = []; };
  while (i < n) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (i + 1 < n && text[i + 1] === '"') { field += '"'; i += 2; continue; }
        inQuotes = false; i += 1; continue;
      }
      field += c; i += 1; continue;
    }
    if (c === '"') {
      if (field !== '' || fieldWasQuoted) throw new Error(label + ': a quote inside an unquoted field, at offset ' + i);
      inQuotes = true; fieldWasQuoted = true; i += 1; continue;
    }
    if (c === ',') { endField(); i += 1; continue; }
    if (c === '\r') {
      if (i + 1 < n && text[i + 1] === '\n') i += 1;
      endRecord(); i += 1; continue;
    }
    if (c === '\n') { endRecord(); i += 1; continue; }
    if (fieldWasQuoted) throw new Error(label + ': text after a closing quote, at offset ' + i);
    field += c; i += 1;
  }
  if (inQuotes) throw new Error(label + ': an unclosed quote');
  // the last record, when the file does not end with a line break
  if (field !== '' || fieldWasQuoted || record.length > 0) endRecord();
  return records;
}

function readTable(name) {
  const file = path.join(PULLS, name);
  const records = parseCsv(fs.readFileSync(file, 'utf8'), name);
  if (records.length === 0) throw new Error(name + ': no header row');
  const header = records[0].map((h) => h.trim());
  const seen = new Set();
  for (const h of header) {
    if (seen.has(h)) throw new Error(name + ': the column ' + h + ' appears twice');
    seen.add(h);
  }
  const rows = [];
  for (let r = 1; r < records.length; r += 1) {
    const rec = records[r];
    if (rec.length !== header.length) {
      throw new Error(name + ': record ' + r + ' has ' + rec.length + ' fields, the header has ' + header.length);
    }
    const row = {};
    for (let k = 0; k < header.length; k += 1) row[header[k]] = rec[k];
    rows.push(row);
  }
  return { header, rows };
}

// ---------------------------------------------------------------- reading a row

// A cell as a trimmed string ('' is a missing value). A planted rational prints as its fraction.
function cell(row, col) {
  const v = row[col];
  if (v === undefined) throw new Error('no such column: ' + col);
  if (typeof v !== 'string') return ratStr(v);
  return v.trim();
}

// A cell as a rational, or null when it is empty or is not a decimal. A control may plant a rational directly.
function num(row, col) {
  const v = row[col];
  if (v === undefined) throw new Error('no such column: ' + col);
  if (typeof v !== 'string') return v;
  return parseDecimal(v);
}

const ONE = rat(1n), TWO = rat(2n), THREE = rat(3n), FIVE = rat(5n);
const YEAR = dec('365.25');
const E_LIMIT = dec('0.98');
const ASTRO_TYPES = new Set(['Orbital', 'AstroSpectroSB1']);

const idOf = (row) => cell(row, 'gaia_black_hole_candidate_id');
const typeOf = (row) => cell(row, 'solution_type');
const hasAstroType = (row) => ASTRO_TYPES.has(typeOf(row));

// The confidence level as 1n, 2n or 3n; null for anything else.
function levelOf(row) {
  const v = num(row, 'confidence_level');
  if (v === null) return null;
  if (eq(v, ONE)) return 1n;
  if (eq(v, TWO)) return 2n;
  if (eq(v, THREE)) return 3n;
  return null;
}

const byString = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---------------------------------------------------------------- C1, the mass function

// f = (a0 / (parallax - bias))^3 / (P / 365.25)^2, or null when a field is missing or a divisor is zero.
function massFunction(a0, parallax, bias, period) {
  if (a0 === null || parallax === null || bias === null || period === null) return null;
  const corrected = sub(parallax, bias);
  if (isZero(corrected) || isZero(period)) return null;
  const years = div(period, YEAR);
  return div(cube(div(a0, corrected)), sq(years));
}

function withinClosed(x, lower, upper) {
  return le(lower, x) && le(x, upper);
}

function decideC1(row) {
  const f = massFunction(num(row, 'semi_major_axis'), num(row, 'parallax'),
    num(row, 'tentative_parallax_bias'), num(row, 'period'));
  const lower = num(row, 'mass_function_astro_lower');
  const upper = num(row, 'mass_function_astro_upper');
  if (f === null || lower === null || upper === null) {
    return { verdict: 'REFUSED', f: f === null ? null : ratStr(f) };
  }
  return { verdict: withinClosed(f, lower, upper) ? 'CERTIFIED' : 'REFUTED', f: ratStr(f) };
}

// ---------------------------------------------------------------- C2, the dark companion's mass

// sign of m2^3 - f (m1 + m2)^2
function darkSign(m2, f, m1) {
  if (m2 === null || f === null || m1 === null) return null;
  return sgn(sub(cube(m2), mul(f, sq(add(m1, m2)))));
}

// C2 over the bounds of one mass function: the astrometric one (C2) or the spectroscopic one (C2s, amendment A1).
function decideC2(row, lowerCol, upperCol) {
  const m2 = num(row, 'm2');
  const signLow = darkSign(m2, num(row, lowerCol), num(row, 'm1_lower'));
  const signHigh = darkSign(m2, num(row, upperCol), num(row, 'm1_upper'));
  let verdict;
  if (signLow === null || signHigh === null) verdict = 'REFUSED';
  else verdict = (signLow >= 0n && signHigh <= 0n) ? 'CERTIFIED' : 'REFUTED';
  return { verdict, sign_low: signLow, sign_high: signHigh };
}
const C2_ASTRO = ['mass_function_astro_lower', 'mass_function_astro_upper'];
const C2_SPECTRO = ['mass_function_spectro_lower', 'mass_function_spectro_upper'];

// ---- amendment A1: the enclosure of M2 at six decimals, rounded outward, by exact bisection on integers k

const MILLION = 1000000n;
// sign of (k/10^6)^3 - f (m1 + k/10^6)^2
const signAt = (k, f, m1) => darkSign(rat(k, MILLION), f, m1);
const sixDecimals = (k) => {
  const digits = k.toString().padStart(7, '0');
  return digits.slice(0, digits.length - 6) + '.' + digits.slice(digits.length - 6);
};

// The bisection needs the sign to change once on k >= 0, which holds when f >= 0 and m1 >= 0.
function needsOneCrossing(f, m1, id) {
  if (sgn(f) < 0n || sgn(m1) < 0n) {
    throw new Error(id + ': a negative mass function or m1 bound; the enclosure is not defined by one crossing');
  }
}

// the largest integer k >= 0 at which the sign is <= 0
function enclosureLower(f, m1, id) {
  needsOneCrossing(f, m1, id);
  let lo = 0n, hi = 1n;                          // the sign at 0 is that of -f m1^2, which is <= 0
  while (signAt(hi, f, m1) <= 0n) { lo = hi; hi *= 2n; }
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (signAt(mid, f, m1) <= 0n) lo = mid; else hi = mid;
  }
  return lo;
}

// the smallest integer k >= 0 at which the sign is >= 0
function enclosureUpper(f, m1, id) {
  needsOneCrossing(f, m1, id);
  if (signAt(0n, f, m1) >= 0n) return 0n;
  let lo = 0n, hi = 1n;
  while (signAt(hi, f, m1) < 0n) { lo = hi; hi *= 2n; }
  while (hi - lo > 1n) {
    const mid = (lo + hi) / 2n;
    if (signAt(mid, f, m1) >= 0n) hi = mid; else lo = mid;
  }
  return hi;
}

// C2 or C2s with its enclosure (null when the verdict is REFUSED)
function decideC2WithEnclosure(row, cols) {
  const result = decideC2(row, cols[0], cols[1]);
  result.enclosure = null;
  if (result.verdict !== 'REFUSED') {
    const id = idOf(row);
    result.enclosure = [
      sixDecimals(enclosureLower(num(row, cols[0]), num(row, 'm1_lower'), id)),
      sixDecimals(enclosureUpper(num(row, cols[1]), num(row, 'm1_upper'), id)),
    ];
  }
  return result;
}

// ---- amendment A1, C2x: the astrometric and the spectroscopic interval of an AstroSpectroSB1 row
function decideC2x(row) {
  const aLower = num(row, C2_ASTRO[0]), aUpper = num(row, C2_ASTRO[1]);
  const sLower = num(row, C2_SPECTRO[0]), sUpper = num(row, C2_SPECTRO[1]);
  if (aLower === null || aUpper === null || sLower === null || sUpper === null) {
    return { verdict: 'REFUSED', higher: null };
  }
  if (gt(aLower, sUpper)) return { verdict: 'REFUTED', higher: 'astro' };
  if (gt(sLower, aUpper)) return { verdict: 'REFUTED', higher: 'spectro' };
  return { verdict: 'CERTIFIED', higher: null };
}

// ---------------------------------------------------------------- C3, the abstract's sentence

// A statement over the corners of a box: CERTIFIED iff it holds at every corner, REFUTED iff at none.
function overCorners(holdsAt) {
  let held = 0n, failed = 0n;
  for (const h of holdsAt) { if (h) held += 1n; else failed += 1n; }
  if (failed === 0n) return 'CERTIFIED';
  if (held === 0n) return 'REFUTED';
  return 'REFUSED';
}

function decideC3(row) {
  const m2 = num(row, 'm2'), m2Lower = num(row, 'm2_lower'), m2Upper = num(row, 'm2_upper');
  const m1 = num(row, 'm1'), m1Lower = num(row, 'm1_lower'), m1Upper = num(row, 'm1_upper');
  let s5 = 'REFUSED', s2 = 'REFUSED';
  if (m2Lower !== null && m2Upper !== null) {
    s5 = overCorners([gt(m2Lower, FIVE), gt(m2Upper, FIVE)]);
    if (m1Lower !== null && m1Upper !== null) {
      const twice = (m) => mul(TWO, m);
      s2 = overCorners([
        gt(m2Lower, twice(m1Lower)), gt(m2Lower, twice(m1Upper)),
        gt(m2Upper, twice(m1Lower)), gt(m2Upper, twice(m1Upper)),
      ]);
    }
  }
  return {
    S5: s5,
    S2: s2,
    S5_central: m2 === null ? null : gt(m2, FIVE),
    S2_central: (m2 === null || m1 === null) ? null : gt(m2, mul(TWO, m1)),
  };
}

// ---------------------------------------------------------------- C4, the paper's rules

function rule(rows, breaks) {
  const breaking = rows.filter(breaks).map(idOf).sort(byString);
  return { verdict: breaking.length === 0 ? 'CERTIFIED' : 'REFUTED', breaking };
}

function breaksR1(row) {
  if (!hasAstroType(row)) return false;
  const f = num(row, 'mass_function_astro');
  return f !== null && le(f, TWO);
}

function makeBreaksR2(spuriousBySource) {
  return (row) => {
    const level = levelOf(row);
    if (level !== 1n && level !== 2n) return false;
    const period = num(row, 'period');
    if (period === null || !lt(period, YEAR)) return false;
    const matches = spuriousBySource.get(cell(row, 'source_id')) || [];
    for (const s of matches) {
      const ratio = num(s, 'astro_scanangle_ampl35_over_error');
      if (ratio !== null && gt(ratio, FIVE)) return true;
    }
    return false;
  };
}

function breaksR3(row) {
  if (typeOf(row) !== 'AstroSpectroSB1') return false;
  const level = levelOf(row);
  if (level !== 1n && level !== 2n) return false;
  const e = num(row, 'eccentricity');
  return e !== null && gt(e, E_LIMIT);
}

function breaksR4(row) {
  const level = levelOf(row);
  const reason = cell(row, 'refute_reason');
  if (level === 3n) return reason === '';
  if (level === 1n || level === 2n) return reason !== '';
  return false;
}

// ---------------------------------------------------------------- C5, the counts

function decideC5(rows) {
  const levels = [0n, 0n, 0n];
  const byType = {};
  let total = 0n;
  for (const row of rows) {
    total += 1n;
    const level = levelOf(row);
    if (level === null) continue;
    const slot = level === 1n ? 0 : level === 2n ? 1 : 2;   // an array index, not a value
    levels[slot] += 1n;
    const type = typeOf(row);
    if (!Object.prototype.hasOwnProperty.call(byType, type)) byType[type] = [0n, 0n, 0n];
    byType[type][slot] += 1n;
  }
  const [n1, n2, n3] = levels;
  let hundred = 'none';
  if (n2 === 100n) hundred = 'level2';
  else if (n3 === 100n) hundred = 'level3';
  else if (n2 + n3 === 100n) hundred = 'level2+level3';
  return {
    K1: { verdict: (total === 126n && n1 === 26n) ? 'CERTIFIED' : 'REFUTED', rows: total, level1: n1 },
    K2: { verdict: (n1 === 26n && n2 === 28n && n3 === 72n) ? 'CERTIFIED' : 'REFUTED', levels, by_type: byType },
    K3: { verdict_23: (n1 - 3n === 23n) ? 'CERTIFIED' : 'REFUTED', hundred_equals: hundred },
  };
}

// ---------------------------------------------------------------- C6, the copy

const isCopied = (row) => cell(row, 'special_solution_flag') === 'false';

function cellsAgree(a, b) {
  const ta = a.trim(), tb = b.trim();
  if (ta === '' && tb === '') return true;
  const ra = parseDecimal(ta), rb = parseDecimal(tb);
  if (ra !== null && rb !== null) return eq(ra, rb);
  return ta === tb;
}

// The orbit tables in the order they are searched, each indexed by source_id and solution_type.
function indexOrbits(tables) {
  return tables.map((table) => {
    const index = new Map();
    for (const row of table.rows) {
      const key = JSON.stringify([cell(row, 'source_id'), cell(row, 'solution_type')]);
      if (!index.has(key)) index.set(key, []);
      index.get(key).push(row);
    }
    return { header: table.header, index };
  });
}

function decideC6(row, bhHeader, orbits) {
  const key = JSON.stringify([cell(row, 'source_id'), typeOf(row)]);
  for (const orbit of orbits) {
    const matches = orbit.index.get(key);
    if (!matches || matches.length === 0) continue;
    const inOrbit = new Set(orbit.header);
    const shared = bhHeader.filter((c) => inOrbit.has(c) && c !== 'source_id' && c !== 'solution_type');
    // More than one orbit row for the same key: the row agrees if it is a copy of any of them; otherwise the
    // fields that differ are those of the first.
    let first = null;
    for (const candidate of matches) {
      const differ = shared.filter((c) => !cellsAgree(cell(row, c), cell(candidate, c))).sort(byString);
      if (differ.length === 0) return { verdict: 'CERTIFIED', differ: [] };
      if (first === null) first = differ;
    }
    return { verdict: 'REFUTED', differ: first };
  }
  return { verdict: 'REFUSED', differ: [] };
}

// Amendment A1, C6a: C6 over the columns that both tables print for the row.
function compareAsPrinted(row, candidate, shared) {
  const differ = [], onlyInBh = [], onlyInOrbit = [];
  for (const c of shared) {
    const a = cell(row, c), b = cell(candidate, c);
    if (a === '' && b === '') continue;
    if (b === '') onlyInBh.push(c);
    else if (a === '') onlyInOrbit.push(c);
    else if (!cellsAgree(a, b)) differ.push(c);
  }
  return {
    verdict: differ.length === 0 ? 'CERTIFIED' : 'REFUTED',
    differ: differ.sort(byString),
    only_in_bh: onlyInBh.sort(byString),
    only_in_orbit: onlyInOrbit.sort(byString),
  };
}

function decideC6a(row, bhHeader, orbits) {
  const key = JSON.stringify([cell(row, 'source_id'), typeOf(row)]);
  for (const orbit of orbits) {
    const matches = orbit.index.get(key);
    if (!matches || matches.length === 0) continue;
    const inOrbit = new Set(orbit.header);
    const shared = bhHeader.filter((c) => inOrbit.has(c) && c !== 'source_id' && c !== 'solution_type');
    // As in C6: with more than one orbit row for the key, the first one the row agrees with, else the first.
    let first = null;
    for (const candidate of matches) {
      const result = compareAsPrinted(row, candidate, shared);
      if (result.verdict === 'CERTIFIED') return result;
      if (first === null) first = result;
    }
    return first;
  }
  return { verdict: 'REFUSED', differ: [], only_in_bh: [], only_in_orbit: [] };
}

// ---------------------------------------------------------------- C7, the paper's Table 1 (amendment A2)

// A cell with every whitespace character, U+200B, U+2061 and U+2062 deleted and U+2212 read as "-".
function normaliseCell(text) {
  if (typeof text !== 'string') return null;
  return text.replace(/[\s\u001c-\u001f\u0085​⁡⁢]/g, '').replace(/−/g, '-');
}

const T1_N = '[0-9]+(?:\\.[0-9]+)?';
const T1_PM = new RegExp('^(' + T1_N + ')\\u00b1(' + T1_N + ')$');
const T1_BRACKET = new RegExp('^(' + T1_N + ')\\((' + T1_N + ')\\)$');
const T1_ASYM = new RegExp('^(' + T1_N + ')-(' + T1_N + ')\\+(' + T1_N + ')$');

// A printed number: its exact value and its unit u = 10^(-d), d the digits after its point.
function printedNumber(text) {
  const point = text.indexOf('.');
  const decimals = point < 0 ? 0n : BigInt(text.length - point - 1);   // a count of characters
  return { text, value: dec(text), unit: rat(1n, 10n ** decimals) };
}

// One of the three forms, or null: { form, a, b } for A±B and A(B), { form, a, m, p } for A-M+P.
function parseTableCell(text) {
  const t = normaliseCell(text);
  if (t === null) return null;
  let m = T1_PM.exec(t);
  if (m) return { form: 'pm', a: printedNumber(m[1]), b: printedNumber(m[2]) };
  m = T1_BRACKET.exec(t);
  if (m) {
    // B counts units of A's last digit: the error is B u(d_A) and has d_A decimals
    const a = printedNumber(m[1]);
    return { form: 'bracket', a, b: { text: m[2], value: mul(dec(m[2]), a.unit), unit: a.unit } };
  }
  m = T1_ASYM.exec(t);
  if (m) return { form: 'asym', a: printedNumber(m[1]), m: printedNumber(m[2]), p: printedNumber(m[3]) };
  return null;
}

const absDiff = (a, b) => { const d = sub(a, b); return sgn(d) < 0n ? sub(b, a) : d; };
const HALF = rat(1n, 2n);
const SEVEN_UAS = rat(7n, 1000n);

// CERTIFIED iff |archive - printed| <= tolerance; REFUSED when either side is missing.
function withinVerdict(archive, printed, tolerance) {
  if (archive === null || printed === null) return 'REFUSED';
  return le(absDiff(archive, printed.value), tolerance) ? 'CERTIFIED' : 'REFUTED';
}

// The archive's side of each quantity; every reader returns a rational or null.
function difference(row, a, b) {
  const x = num(row, a), y = num(row, b);
  return (x === null || y === null) ? null : sub(x, y);
}
const T1_QUANTITIES = [
  { key: 'parallax_corr', central: (r) => difference(r, 'parallax', 'tentative_parallax_bias'), error: 'parallax_error' },
  { key: 'period', central: (r) => num(r, 'period'), error: 'period_error' },
  { key: 'a0', central: (r) => num(r, 'semi_major_axis'), error: 'semi_major_axis_error' },
  { key: 'eccentricity', central: (r) => num(r, 'eccentricity'), error: 'eccentricity_error' },
  { key: 'm1', central: (r) => num(r, 'm1'), lower: 'm1_lower', upper: 'm1_upper' },
  { key: 'm2', central: (r) => num(r, 'm2'), lower: 'm2_lower', upper: 'm2_upper' },
];

// One quantity of one table row against the archive row (null when the archive has no row for the source).
function decideT1Quantity(q, cellText, archiveRow) {
  const parsed = parseTableCell(cellText);
  const result = {};
  const central = archiveRow === null ? null : q.central(archiveRow);
  result.central = parsed === null ? 'REFUSED' : withinVerdict(central, parsed.a, mul(parsed.a.unit, HALF));
  if (q.error !== undefined) {
    const symmetric = parsed !== null && (parsed.form === 'pm' || parsed.form === 'bracket');
    const error = archiveRow === null ? null : num(archiveRow, q.error);
    result.error = symmetric ? withinVerdict(error, parsed.b, mul(parsed.b.unit, HALF)) : 'REFUSED';
    if (q.key === 'parallax_corr') {
      result.error_with_7uas = null;
      if (result.error !== 'REFUSED') {
        const h = mul(parsed.b.unit, HALF);
        let lo = sub(parsed.b.value, h);
        if (sgn(lo) < 0n) lo = rat(0n);
        const hi = add(parsed.b.value, h);
        const combined = add(sq(error), sq(SEVEN_UAS));
        result.error_with_7uas = le(sq(lo), combined) && le(combined, sq(hi));
      }
    }
  } else {
    const asym = parsed !== null && parsed.form === 'asym';
    const minus = archiveRow === null ? null : difference(archiveRow, q.key, q.lower);
    const plus = archiveRow === null ? null : difference(archiveRow, q.upper, q.key);
    result.minus = asym ? withinVerdict(minus, parsed.m, parsed.m.unit) : 'REFUSED';
    result.plus = asym ? withinVerdict(plus, parsed.p, parsed.p.unit) : 'REFUSED';
  }
  return result;
}

const TYPE_LETTERS = { Orbital: 'O', AstroSpectroSB1: 'A', SB1: 'S' };
const letterOf = (type) => (Object.prototype.hasOwnProperty.call(TYPE_LETTERS, type) ? TYPE_LETTERS[type] : 'X');
const letterString = (letters) => Array.from(new Set(letters)).sort(byString).join(',');

function decideT1Row(tableRow, bhBySource, orbitTypesBySource) {
  const source = String(tableRow.source_id).trim();
  const archiveRow = bhBySource.has(source) ? bhBySource.get(source) : null;
  const cells = tableRow.cells || {};
  const entry = {
    id: archiveRow === null ? null : idOf(archiveRow),
    name_matches: archiveRow === null ? null : cell(archiveRow, 'gaia_black_hole_name') === 'Gaia-' + tableRow.name,
  };
  for (const q of T1_QUANTITIES) entry[q.key] = decideT1Quantity(q, cells[q.key], archiveRow);
  const tableLetters = letterString(String(tableRow.type).split(',').map((s) => s.trim()).filter((s) => s !== ''));
  const archiveLetters = letterString((orbitTypesBySource.get(source) || []).map(letterOf));
  entry.type = {
    verdict: tableLetters === archiveLetters ? 'CERTIFIED' : 'REFUTED',
    table: tableLetters,
    archive: archiveLetters,
  };
  return entry;
}

// A copy of a table row whose cell has one unit added to the last digit of A (never written back).
function withBumpedA(tableRow, column) {
  const cells = Object.assign({}, tableRow.cells);
  const parsed = parseTableCell(cells[column]);
  if (parsed !== null) {
    const t = normaliseCell(cells[column]);
    cells[column] = bumpLastDigit(parsed.a.text) + t.slice(parsed.a.text.length);
  }
  return Object.assign({}, tableRow, { cells });
}

// ---------------------------------------------------------------- the controls

// Gaia BH1 by hand, the values printed in PREREG.md.
function greenBH1() {
  const f = massFunction(dec('2.650966648724709'), dec('2.059665567724631'),
    dec('-0.05384551524471551'), dec('185.4246044954436'));
  if (f === null) return 'REFUSED';
  return withinClosed(f, dec('7.40835'), dec('7.9132733')) ? 'CERTIFIED' : 'REFUTED';
}

// A copy of a row with one column multiplied by a rational (never written back).
function scaled(row, col, factor) {
  const copy = Object.assign({}, row);
  const v = num(row, col);
  if (v !== null) copy[col] = mul(v, factor);
  return copy;
}

function replaced(row, col, text) {
  const copy = Object.assign({}, row);
  copy[col] = text;
  return copy;
}

function smallestId(rows) {
  let best = null;
  for (const row of rows) if (best === null || idOf(row) < idOf(best)) best = row;
  return best;
}

// ---------------------------------------------------------------- output: JSON with sorted keys

function toJson(value, depth) {
  const pad = ' '.repeat(depth + 1), close = ' '.repeat(depth);
  if (value === null) return 'null';
  if (typeof value === 'bigint') return value.toString();
  if (typeof value === 'boolean') return value ? 'true' : 'false';
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    return '[\n' + value.map((v) => pad + toJson(v, depth + 1)).join(',\n') + '\n' + close + ']';
  }
  if (typeof value === 'object') {
    const keys = Object.keys(value).sort(byString);
    if (keys.length === 0) return '{}';
    return '{\n' + keys.map((k) => pad + JSON.stringify(k) + ': ' + toJson(value[k], depth + 1)).join(',\n') +
      '\n' + close + '}';
  }
  throw new Error('a value that is not allowed in the output: ' + typeof value);
}

// ---------------------------------------------------------------- main

function tally(verdicts) {
  const t = { CERTIFIED: 0n, REFUTED: 0n, REFUSED: 0n };
  for (const v of verdicts) t[v] += 1n;
  return 'CERTIFIED ' + t.CERTIFIED + ', REFUTED ' + t.REFUTED + ', REFUSED ' + t.REFUSED;
}

function main() {
  const bh = readTable('bh_two_body_orbit.csv');
  const nss = readTable('nss_two_body_orbit.csv');
  const supp = readTable('nss_two_body_orbit_supp.csv');
  const spurious = readTable('spurious_signal.csv');

  const ids = new Set();
  for (const row of bh.rows) {
    const id = idOf(row);
    if (id === '') throw new Error('a row of bh_two_body_orbit has no id');
    if (ids.has(id)) throw new Error('the id ' + id + ' appears twice');
    ids.add(id);
  }

  const spuriousBySource = new Map();
  for (const row of spurious.rows) {
    const key = cell(row, 'source_id');
    if (!spuriousBySource.has(key)) spuriousBySource.set(key, []);
    spuriousBySource.get(key).push(row);
  }
  const orbits = indexOrbits([nss, supp]);
  const breaksR2 = makeBreaksR2(spuriousBySource);

  const out = { C1: {}, C2: {}, C2s: {}, C2x: {}, C3: {}, C4: {}, C5: {}, C6: {}, C6a: {}, C7: {}, controls: {} };

  for (const row of bh.rows) {
    const id = idOf(row);
    const recomputed = cell(row, 'm2_ref') === 'recomputed';
    if (hasAstroType(row)) {
      out.C1[id] = decideC1(row);
      if (recomputed) out.C2[id] = decideC2WithEnclosure(row, C2_ASTRO);
    }
    if (typeOf(row) === 'AstroSpectroSB1') {
      if (recomputed) out.C2s[id] = decideC2WithEnclosure(row, C2_SPECTRO);
      out.C2x[id] = decideC2x(row);
    }
    if (levelOf(row) === 1n) out.C3[id] = decideC3(row);
    if (isCopied(row)) {
      out.C6[id] = decideC6(row, bh.header, orbits);
      out.C6a[id] = decideC6a(row, bh.header, orbits);
    }
  }

  out.C4 = {
    R1: rule(bh.rows, breaksR1),
    R2: rule(bh.rows, breaksR2),
    R3: rule(bh.rows, breaksR3),
    R4: rule(bh.rows, breaksR4),
  };
  out.C5 = decideC5(bh.rows);

  // red a0: C1 again with every semi_major_axis x 9/10, over the rows C1 decided
  const nineTenths = rat(9n, 10n);
  let a0Of = 0n, a0Refuted = 0n;
  for (const row of bh.rows) {
    const id = idOf(row);
    if (!out.C1[id] || out.C1[id].verdict === 'REFUSED') continue;
    a0Of += 1n;
    if (decideC1(scaled(row, 'semi_major_axis', nineTenths)).verdict === 'REFUTED') a0Refuted += 1n;
  }

  // red m2: C2 again with every m2 x 6/5, over the rows C2 decided
  const sixFifths = rat(6n, 5n);
  // (amendment A1) certified_before: the rows C2 certified; flipped: of those, the rows the plant turns to REFUTED
  let m2Of = 0n, m2Refuted = 0n, m2CertifiedBefore = 0n, m2Flipped = 0n;
  for (const row of bh.rows) {
    const id = idOf(row);
    if (!out.C2[id] || out.C2[id].verdict === 'REFUSED') continue;
    m2Of += 1n;
    const planted = decideC2(scaled(row, 'm2', sixFifths), C2_ASTRO[0], C2_ASTRO[1]).verdict;
    if (planted === 'REFUTED') m2Refuted += 1n;
    if (out.C2[id].verdict === 'CERTIFIED') {
      m2CertifiedBefore += 1n;
      if (planted === 'REFUTED') m2Flipped += 1n;
    }
  }

  // red e: the level-1 AstroSpectroSB1 row with the smallest id gets eccentricity 0.99
  // (amendment A1) planted_id_breaks: whether that row's id is in R3's breaking list under the plant
  const eTarget = smallestId(bh.rows.filter((r) => levelOf(r) === 1n && typeOf(r) === 'AstroSpectroSB1'));
  const eRows = bh.rows.map((r) => (r === eTarget ? replaced(r, 'eccentricity', '0.99') : r));
  const eRule = rule(eRows, breaksR3);
  const redE = {
    id: eTarget === null ? null : idOf(eTarget),
    R3: eRule.verdict,
    planted_id_breaks: eTarget !== null && eRule.breaking.includes(idOf(eTarget)),
  };

  // red period: the smallest id with special_solution_flag false gets one unit on the last digit of its period
  const pTarget = smallestId(bh.rows.filter(isCopied));
  let redPeriod = { id: null, C6: 'REFUSED' };
  if (pTarget !== null) {
    const bumped = bumpLastDigit(cell(pTarget, 'period'));
    const planted = bumped === null ? pTarget : replaced(pTarget, 'period', bumped);
    redPeriod = { id: idOf(pTarget), C6: decideC6(planted, bh.header, orbits).verdict };
  }

  // C7 (amendment A2): the paper's Table 1 against the archive
  const table1 = JSON.parse(fs.readFileSync(TABLE1_FILE, 'utf8'));
  const bhBySource = new Map();
  for (const row of bh.rows) {
    const source = cell(row, 'source_id');
    if (bhBySource.has(source)) throw new Error('the source ' + source + ' has two rows in bh_two_body_orbit');
    bhBySource.set(source, row);
  }
  const orbitTypesBySource = new Map();
  for (const table of [nss, supp]) {
    for (const row of table.rows) {
      const source = cell(row, 'source_id');
      if (!orbitTypesBySource.has(source)) orbitTypesBySource.set(source, []);
      orbitTypesBySource.get(source).push(cell(row, 'solution_type'));
    }
  }
  out.C7 = {};
  for (const tableRow of table1.rows) {
    if (typeof tableRow.name !== 'string' || tableRow.name === '') throw new Error('a row of table1.json has no name');
    if (Object.prototype.hasOwnProperty.call(out.C7, tableRow.name)) {
      throw new Error('the name ' + tableRow.name + ' appears twice in table1.json');
    }
    out.C7[tableRow.name] = decideT1Row(tableRow, bhBySource, orbitTypesBySource);
  }

  // red table1: BH1's period cell with one unit added to the last digit of A
  const t1Target = table1.rows.find((r) => r.name === 'BH1');
  let redTable1 = { name: 'BH1', period_central: 'REFUSED' };
  if (t1Target !== undefined) {
    const planted = decideT1Row(withBumpedA(t1Target, 'period'), bhBySource, orbitTypesBySource);
    redTable1 = { name: 'BH1', period_central: planted.period.central };
  }

  out.controls = {
    red_table1: redTable1,
    green_BH1: greenBH1(),
    red_a0: { refuted: a0Refuted, of: a0Of },
    red_m2: { refuted: m2Refuted, of: m2Of, certified_before: m2CertifiedBefore, flipped: m2Flipped },
    red_e: redE,
    red_period: redPeriod,
  };

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_FILE, toJson(out, 0) + '\n');

  const values = (o) => Object.keys(o).sort(byString).map((k) => o[k]);
  const lines = [
    'wrote ' + path.relative(ROOT, OUT_FILE),
    'C1     ' + tally(values(out.C1).map((r) => r.verdict)) + '  (' + values(out.C1).length + ' rows)',
    'C2     ' + tally(values(out.C2).map((r) => r.verdict)) + '  (' + values(out.C2).length + ' rows)',
    'C3 S5  ' + tally(values(out.C3).map((r) => r.S5)) + '  (' + values(out.C3).length + ' rows)',
    'C3 S2  ' + tally(values(out.C3).map((r) => r.S2)),
    'C6     ' + tally(values(out.C6).map((r) => r.verdict)) + '  (' + values(out.C6).length + ' rows)',
    'C2s    ' + tally(values(out.C2s).map((r) => r.verdict)) + '  (' + values(out.C2s).length + ' rows)',
    'C2x    ' + tally(values(out.C2x).map((r) => r.verdict)) + '  (' + values(out.C2x).length + ' rows)',
    'C6a    ' + tally(values(out.C6a).map((r) => r.verdict)) + '  (' + values(out.C6a).length + ' rows)',
  ];
  for (const k of ['R1', 'R2', 'R3', 'R4']) {
    lines.push('C4 ' + k + '  ' + out.C4[k].verdict + '  [' + out.C4[k].breaking.join(', ') + ']');
  }
  for (const k of ['central', 'error', 'minus', 'plus']) {
    const verdicts = [];
    for (const entry of values(out.C7)) {
      for (const q of T1_QUANTITIES) if (entry[q.key][k] !== undefined) verdicts.push(entry[q.key][k]);
    }
    lines.push('C7 ' + k.padEnd(8) + tally(verdicts) + '  (' + verdicts.length + ' cells)');
  }
  lines.push('C7 type    ' + tally(values(out.C7).map((e) => e.type.verdict)) + '  (' + values(out.C7).length + ' rows)');
  process.stdout.write(lines.join('\n') + '\n');
}

main();
