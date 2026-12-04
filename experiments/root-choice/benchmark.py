"""Generate and independently grade the paired square-root benchmark."""
from fractions import Fraction
import hashlib
import json
from pathlib import Path
import sys

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
ENV = ROOT / 'environments/verify_gym'
sys.path.insert(0, str(ENV))
import crosscheck
from verify_gym import exact

BANDS = {'near': (0, 25), 'middle': (35, 60), 'far': (72, 98)}
SEED = 'root-choice-v1'
WIDTH = 10  # hundredths


def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f, 'sha256').hexdigest()


def dump(path, value):
    path.write_text(json.dumps(value, sort_keys=True, separators=(',', ':'), allow_nan=False) + '\n')


def read(name):
    return json.loads((HERE / name).read_bytes())


def key(*parts):
    return hashlib.sha256('|'.join(map(str, (SEED, *parts))).encode()).digest()


def tasks():
    bases = sorted(range(40, 100), key=lambda m: key('split', m))
    rows = []
    used = set()
    for i, m in enumerate(bases):
        split = 'train' if i < 36 else 'dev' if i < 44 else 'test'
        for slot, center in enumerate((14, 38, 62, 86)):
            c = center + int.from_bytes(key('center', m, slot)[:4], 'big') % 5 - 2
            for band, (a, b) in BANDS.items():
                ns = []
                for side, (lo, hi) in enumerate(((-b, -a), (a, b))):
                    # Strictly inside the distance band; no floating point.
                    low = (1000*m + 10*c + lo)**2
                    high = (1000*m + 10*c + hi)**2
                    integers = range(low//10**6 + 1, (high-1)//10**6 + 1)
                    n = min(integers, key=lambda n: key('n', m, slot, band, side, n))
                    assert n not in used and m*m < n < (m+1)**2
                    used.add(n)
                    ns.append(n)
                rows.append(dict(id=f'{m}-{slot}-{band}', split=split, m=m, c=c, band=band, ns=ns))
    return rows


def cells(row):
    m, c = row['m'], row['c']
    return [(f'{m}.{lo:02}', f'{m}.{hi:02}') for lo, hi in ((c-WIDTH,c),(c,c+WIDTH))]


def choice_question(row, n, reverse=False, blind=False):
    a, b = cells(row)[::(-1 if reverse else 1)]
    value = '????' if blind else str(n)
    return (f'Which open interval contains the positive square root of {value}?\n'
            f'A: ({a[0]}, {a[1]})\nB: ({b[0]}, {b[1]})\nAnswer A or B:')


def writing_question(row, n):
    m = row['m']
    return (f'The positive square root of {n} lies between {m} and {m+1}. '
            f'Write lower and upper bounds at most 0.10 apart. Both begin with {m}. '
            'Give their two fractional digits each, lower|upper:')


def target_digits(row, side):
    lo, hi = cells(row)[side]
    return lo[-2:] + hi[-2:]


def grade(n, lo, hi):
    return exact.grade_endpoints('kroot', {'k':2,'n':n}, lo, hi, 10**30, 20, 0)


def verify_grades(cases):
    cases = list(dict.fromkeys(cases))
    items, py = [], {}
    for i, (n, lo, hi) in enumerate(cases):
        row = dict(family='kroot', instance={'k':2, 'n':n}, limit_digits=30, cap=20, d0=0)
        items.append(crosscheck.item(str(i), row, lo, hi))
        py[str(i)] = grade(n, lo, hi)
    count, bad = crosscheck.compare(py, items)
    assert count == len(cases) and not bad, bad[:1]
    return {case:py[str(i)]['verdict'] for i, case in enumerate(cases)}


def check_grid(rows):
    cases = [(n, *cell) for r in rows for n in r['ns'] for cell in cells(r)]
    verdicts = verify_grades(cases)
    for r in rows:
        for side, n in enumerate(r['ns']):
            for j, cell in enumerate(cells(r)):
                want = exact.CERTIFIED if j == side else exact.REFUTED
                assert verdicts[(n, *cell)] == want
                assert Fraction(cell[1]) - Fraction(cell[0]) == Fraction(1, 10)
    assert len(cases) == len(verdicts)
    return len(cases)


def frozen():
    lock = read('lock.json')
    for name, sha in lock['inputs'].items():
        assert digest(ROOT/name) == sha, name
    return lock


if __name__ == '__main__':
    rows = tasks()
    print('Verified candidate cases', check_grid(rows))
    dump(HERE/'tasks.json', rows)
