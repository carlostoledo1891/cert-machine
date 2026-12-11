// SPDX-License-Identifier: MIT
const absolute = x => x < 0n ? -x : x;
function gcd(a, b) {
  a = absolute(a);
  b = absolute(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export function floor(n, d) {
  if (d <= 0n) throw new Error('Expected a positive divisor');
  return n / d - (n % d < 0n ? 1n : 0n);
}
export const ceil = (n, d) => -floor(-n, d);

export class Q {
  constructor(n, d = 1n) {
    if (d === 0n) throw new Error('Zero denominator');
    const g = gcd(n, d) * (d < 0n ? -1n : 1n);
    this.n = n / g;
    this.d = d / g;
  }
  add(b) { return new Q(this.n*b.d + b.n*this.d, this.d*b.d); }
  sub(b) { return new Q(this.n*b.d - b.n*this.d, this.d*b.d); }
  mul(b) { return new Q(this.n*b.n, this.d*b.d); }
  div(b) { return new Q(this.n*b.d, this.d*b.n); }
  inv() { return new Q(this.d, this.n); }
  abs() { return new Q(absolute(this.n), this.d); }
  cmp(b) {
    const diff = this.n*b.d - b.n*this.d;
    return diff < 0n ? -1 : diff > 0n ? 1 : 0;
  }
  integer() {
    if (this.d !== 1n || absolute(this.n) > 9007199254740991n) throw new Error('Expected an exact safe integer');
    return Number(this.n);
  }
  // Finite decimals are printed in full. For repeating decimals the fraction
  // remains authoritative, with a separately labeled 32-place truncation.
  toJSON() {
    let rest = this.d, twos = 0, fives = 0;
    while (rest % 2n === 0n) { rest /= 2n; twos++; }
    while (rest % 5n === 0n) { rest /= 5n; fives++; }
    const places = rest === 1n ? Math.max(twos,fives) : 32;
    const magnitude = absolute(this.n) * 10n**BigInt(places) / this.d;
    const digits = magnitude.toString().padStart(places + 1, '0');
    const decimal = (this.n < 0n ? '-' : '') + (places ? digits.slice(0,-places)+'.'+digits.slice(-places) : digits);
    return {decimal, decimalPlaces: places, decimalExact: rest === 1n, fraction: this.n+'/'+this.d};
  }
}
export const ZERO = new Q(0n), ONE = new Q(1n), PICO = new Q(10n**12n);
export function decimal(s) {
  const match = /^(-?)(\d+)(?:\.(\d+))?(?:[eE]([+-]?\d+))?$/.exec(s);
  if (!match) throw new Error('Invalid decimal literal');
  const [, sign, whole, frac = '', exp = '0'] = match;
  const places = BigInt(frac.length) - BigInt(exp);
  const n = BigInt(sign + whole + frac);
  return places >= 0n ? new Q(n,10n**places) : new Q(n*10n**(-places));
}
export function jsonWithNumberText(source) {
  // Match a whole JSON string before considering a numeric token.
  const tokens = /"(?:\\[\s\S]|[^"\\])*"|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/g;
  return JSON.parse(source.replace(tokens, token => token[0] === '"' ? token : JSON.stringify(token)));
}
function timesTwoPower(n, power) {
  return power < 0n ? new Q(n, 1n << -power) : new Q(n << power);
}
function unpack(bits, mantissa, expWidth) {
  const expMask = (1n << expWidth) - 1n;
  const exp = (bits >> mantissa) & expMask;
  if (exp === expMask) throw new Error('Non-finite stored value');
  const bias = expMask >> 1n;
  const significand = (bits & ((1n << mantissa)-1n)) + (exp ? 1n << mantissa : 0n);
  const sign = bits >> (expWidth+mantissa) ? -1n : 1n;
  return timesTwoPower(sign*significand,(exp || 1n)-bias-mantissa);
}
const view = new DataView(new ArrayBuffer(8));
export const from32 = word => unpack(BigInt(word),23n,8n);
export const from64Bits = bits => unpack(bits,52n,11n);
export function bits64(value) {
  view.setFloat64(0,value);
  return view.getBigUint64(0);
}
export const from64 = value => from64Bits(bits64(value));
export function binary64(q) {
  if (q.n === 0n) return ZERO;
  const n = absolute(q.n), d = q.d;
  let e = BigInt(n.toString(2).length - d.toString(2).length);
  if (e < 0n ? (n << -e) < d : n < (d << e)) e--;
  const shift = (e < -1022n ? -1022n : e) - 52n;
  const top = shift < 0n ? n << -shift : n;
  const bottom = shift > 0n ? d << shift : d;
  let integral = top / bottom;
  const doubled = (top % bottom)*2n;
  if (doubled > bottom || (doubled === bottom && (integral & 1n))) integral++;
  if (e > 1023n || (shift === 971n && integral === 1n<<53n)) throw new Error('Binary64 overflow');
  return timesTwoPower(q.n < 0n ? -integral : integral,shift);
}
