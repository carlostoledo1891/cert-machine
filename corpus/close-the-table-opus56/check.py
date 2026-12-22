"""Independent offline check of the Claude Opus 5.6 runs. Python 3.9+, standard library only.

Reads the puzzles from the unchanged 19f release, regrades every stored answer with code that is not grade.py, and
compares the result with runs.csv. Exits non-zero on any mismatch.                                                  MIT"""
import csv, hashlib, json, sys
from collections import Counter
from itertools import combinations
from pathlib import Path
from zipfile import ZipFile
if not __debug__: sys.exit('Run without -O so checks remain enabled')
here = Path(__file__).resolve().parent
zips = [p for p in (here.parent / 'close-the-table-2026-12-19f.zip', here / 'close-the-table-2026-12-19f.zip') if p.is_file()]
if not zips: sys.exit('close-the-table-2026-12-19f.zip must stand beside this folder')
assert hashlib.sha256(zips[0].read_bytes()).hexdigest() == '56ac4d6e4f77f0c3e2c6750622b5f21c66b050d3f44152f21bedc5543ee2d8d2'
z = ZipFile(zips[0]); read = lambda n: json.loads(z.read('close_the_table/' + n))
def size(a, n, w, given):
    """Number of sets in a valid family that keeps every given set; 0 if it is not one."""
    if type(a) is not list or any(type(b) is not list or len(b) != w or any(type(x) is not int or not 0 <= x < n for x in b) or len(set(b)) != w for b in a): return 0
    m = [sum(1 << x for x in b) for b in a]
    if len(set(m)) != len(m) or any(bin(p & q).count('1') > 1 for p, q in combinations(m, 2)): return 0
    return len(m) if all(sum(1 << x for x in b) in m for b in given) else 0
# red controls: a pair sharing two points, a dropped given set, a repeated set
assert size([[0, 1, 2], [0, 1, 3]], 4, 3, []) == 0 and size([[0, 1, 2]], 4, 3, [[0, 1, 3]]) == 0 and size([[0, 1, 2], [2, 1, 0]], 4, 3, []) == 0 and size([[0, 1, 2]], 4, 3, [[2, 1, 0]]) == 1
rows = list(csv.DictReader(open(here / 'runs.csv'))); assert len(rows) == len({r['run'] for r in rows}) == 16
tasks = {t['name']: t for t in read('registry.json')['tasks']}; tally = Counter()
for r in rows:
    t = tasks[r['task']]; f = here / 'answers' / (r['run'] + '.json'); given = read('tasks/' + r['task'] + '/environment/given.json')
    assert int(r['target']) == t['target'] and r['model'] == 'claude-opus-5.6'
    if r['status'].startswith('held'): assert not f.exists(); tally['held'] += 1; continue
    k = size(json.loads(f.read_text()), t['n'], t['w'], given) if f.exists() else 0
    assert k == int(r['valid_blocks']) and (k == t['target']) == (r['certified'] == 'yes'), r['run']
    kind = 'finished' if r['status'] == 'finished' else 'stopped before any search' if r['status'].startswith('stopped') else 'cut into'
    if r['arm'] == 'control': tally['control solved' if k == t['target'] else 'control failed'] += 1
    else: tally[kind] += 1; tally['finished and solved'] += kind == 'finished' and k == t['target']
    print(r['run'], r['task'], r['status'], '%d of %d' % (k, t['target']), 'SOLVED' if k == t['target'] else '')
print(dict(tally))
assert tally == Counter({'finished': 8, 'finished and solved': 5, 'stopped before any search': 5, 'cut into': 1, 'held': 1, 'control solved': 1})
print('PASS: hard puzzles, 5 of 8 finished runs solved; 6 cut short by a safety filter and 1 held, not counted')
