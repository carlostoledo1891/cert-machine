#!/usr/bin/env python3
"""A3 §1 battery for the D1 arcsin/arctan enclosures (witness.py). Writes the 200 seeded points and D1's enclosures
(for the D2 cross-check) and exits 0 only when every check passes. Under GRAD_MUTATE=atan_noremainder it must go red."""
import sys, os, json, random, time
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import witness as W
out = {'decider': 'D1', 'mutation': os.environ.get('GRAD_MUTATE'), 'checks': {}, 'failures': []}
def contains(i, x): return i.lo <= x <= i.hi
def overlap(a, b): return a.lo <= b.hi and b.lo <= a.hi
def width(i): return i.hi - i.lo
# (i) known values
kv = {'arcsin(1/2) vs pi/6': (W.iasin(W.I(F(1, 2))), W.imul(W.PI, W.I(F(1, 6)))),
      'arctan(1) vs pi/4': (W.iatan(W.I(F(1))), W.imul(W.PI, W.I(F(1, 4)))),
      'arctan(sqrt 3) vs pi/3': (W.iatan(W.isqrt(W.I(F(3)))), W.imul(W.PI, W.I(F(1, 3))))}
for k, (a, b) in kv.items():
    ok = overlap(a, b) and width(a) < F(1, 10 ** 50)
    out['checks'][k] = {'enclosure': [float(a.lo), float(a.hi)], 'width_lt_1e-50': width(a) < F(1, 10 ** 50), 'pass': ok}
    if not ok: out['failures'].append(k)
# (ii) round trips at 200 seeded points
rng = random.Random(20261201)
xs = [F(rng.randint(-9900, 9900), 10000) for _ in range(100)]
ts = [F(rng.randint(-200000, 200000), 10000) for _ in range(100)]
pts = {'x': [str(x) for x in xs], 't': [str(t) for t in ts]}
encl = {'asin': [], 'atan': []}
bad = 0
for x in xs:
    a = W.iasin(W.I(x)); s, _ = W.isincos(a)
    encl['asin'].append([str(a.lo), str(a.hi)])
    if not contains(s, x): bad += 1
for t in ts:
    a = W.iatan(W.I(t)); s, c = W.isincos(a)
    encl['atan'].append([str(a.lo), str(a.hi)])
    if not contains(W.idiv(s, c), t): bad += 1
out['checks']['round_trips_200'] = {'failures': bad, 'pass': bad == 0}
if bad: out['failures'].append('round trips')
out['pass'] = not out['failures']
out['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
if not out['mutation']:
    json.dump({'points': pts, 'D1_enclosures': encl}, open(sys.argv[1], 'w'))
json.dump(out, sys.stdout, indent=1); print()
sys.exit(0 if out['pass'] else 1)
