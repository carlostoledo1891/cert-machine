"""Symmetry of the hidden families and of the solved answers, measured with nauty (dreadnaut must be on PATH).

For each finish task with a solved run on a rented machine: the order of the automorphism group of the hidden family
(the reference solution's answer) and of each solved answer, whether the answer is the hidden family itself, and whether
it is isomorphic to it. Families are compared as point-block incidence graphs with points and blocks coloured apart.
Two red controls run first: a relabelled, reordered copy must test isomorphic, and the identity must not be the only
automorphism of a 4-cycle (nauty must report 8). Writes results/symmetry.csv.

usage: python3 solver/symmetry.py        (from the package root)                                                  MIT"""
import csv, json, os, random, re, subprocess, sys, tempfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def graph(n, blocks):
    N = n + len(blocks)
    g = '\n'.join(['n=%d g' % N] + ['%d: %s;' % (n + b, ' '.join(map(str, sorted(B)))) for b, B in enumerate(blocks)]) + '\n.\n'
    return g, 'f=[0:%d|%d:%d]' % (n - 1, n, N - 1)

def nauty(cmd):
    return subprocess.run(['dreadnaut'], input=cmd, capture_output=True, text=True, check=True).stdout

def aut(n, blocks):
    g, f = graph(n, blocks)
    m = re.search(r'grpsize=([0-9.e+]+)', nauty(g + f + ' x\nq\n'))
    if not m: sys.exit('nauty gave no group size')
    return int(float(m.group(1)))

def iso(n, X, Y):
    gx, fx = graph(n, X); gy, fy = graph(n, Y)
    out = nauty(gx + fx + ' c x @\n' + gy + fy + ' c x ##\nq\n')
    if "h and h' are identical" in out: return True
    if "h and h' are different" in out: return False
    sys.exit('nauty comparison unreadable')

def hidden(task):
    with tempfile.TemporaryDirectory() as app:
        d = os.path.join(ROOT, 'tasks', task, 'solution')
        subprocess.run([sys.executable, '-I', os.path.join(d, 'solve.py')], cwd=d, check=True, capture_output=True, env={**os.environ, 'CTT_APP': app})
        return json.load(open(os.path.join(app, 'answer.json')))

# red controls
if int(float(re.search(r'grpsize=([0-9.e+]+)', nauty('n=4 g\n0:1;1:2;2:3;3:0;\n.\nx\nq\n')).group(1))) != 8: sys.exit('control: a 4-cycle should have 8 automorphisms')
H = hidden('finish-64-15'); p = list(range(64)); random.Random(1).shuffle(p)
if not iso(64, H, random.Random(2).sample([[p[x] for x in b] for b in H], len(H))): sys.exit('control: a relabelled copy did not test isomorphic')

rows = []
runs = [r for r in csv.DictReader(open(os.path.join(ROOT, 'results', 'pod_runs.csv'))) if r['certified'] == 'yes' and r['task'].startswith('finish-')]
for r in runs:
    task = r['task']; n = int(task.split('-')[1])
    H = hidden(task); A = json.load(open(os.path.join(ROOT, 'results', 'answers', r['run'] + '.json')))
    rows.append(dict(task=task, run=r['run'], model=r['model'], hidden_aut_order=aut(n, H), answer_aut_order=aut(n, A),
        same_family_as_hidden='yes' if set(map(frozenset, A)) == set(map(frozenset, H)) else 'no',
        isomorphic_to_hidden='yes' if iso(n, A, H) else 'no', sets_shared_with_hidden=len(set(map(frozenset, A)) & set(map(frozenset, H)))))
with open(os.path.join(ROOT, 'results', 'symmetry.csv'), 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print('controls fired as expected; %d solved finish answers measured -> results/symmetry.csv' % len(rows))
