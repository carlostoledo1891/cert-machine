"""Symmetry of the finish answers Claude Opus 5.6 found, measured with nauty (dreadnaut must be on PATH).

For each solved run: the order of the automorphism group of the hidden family and of the answer, whether the answer is
the hidden family itself, whether it is isomorphic to it, and whether it is isomorphic to GPT-6.3 Astra's answer to the
same task. Families are compared as point-block incidence graphs, points and blocks coloured apart. Two controls run
first. Writes symmetry.csv beside this file.

usage: python3 symmetry.py <path to the unpacked close_the_table package>                                          MIT"""
import csv, json, os, random, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(sys.argv[1])

def graph(n, blocks):
    g = '\n'.join(['n=%d g' % (n + len(blocks))] + ['%d: %s;' % (n + b, ' '.join(map(str, sorted(B)))) for b, B in enumerate(blocks)]) + '\n.\n'
    return g, 'f=[0:%d|%d:%d]' % (n - 1, n, n + len(blocks) - 1)
def nauty(cmd): return subprocess.run(['dreadnaut'], input=cmd, capture_output=True, text=True, check=True).stdout
def aut(n, blocks):
    g, f = graph(n, blocks); return int(float(re.search(r'grpsize=([0-9.e+]+)', nauty(g + f + ' x\nq\n')).group(1)))
def iso(n, X, Y):
    gx, fx = graph(n, X); gy, fy = graph(n, Y); out = nauty(gx + fx + ' c x @\n' + gy + fy + ' c x ##\nq\n')
    if "h and h' are identical" in out: return 'yes'
    if "h and h' are different" in out: return 'no'
    sys.exit('nauty comparison unreadable')
def hidden(task):
    with tempfile.TemporaryDirectory() as app:
        d = os.path.join(ROOT, 'tasks', task, 'solution')
        subprocess.run([sys.executable, '-I', os.path.join(d, 'solve.py')], cwd=d, check=True, capture_output=True, env={**os.environ, 'CTT_APP': app})
        return json.load(open(os.path.join(app, 'answer.json')))

if int(float(re.search(r'grpsize=([0-9.e+]+)', nauty('n=4 g\n0:1;1:2;2:3;3:0;\n.\nx\nq\n')).group(1))) != 8: sys.exit('control: a 4-cycle should have 8 automorphisms')
H = hidden('finish-64-15'); p = list(range(64)); random.Random(1).shuffle(p); C = [[p[x] for x in b] for b in H]
if iso(64, H, C) != 'yes': sys.exit('control: a relabelled copy did not test isomorphic')

gpt = {r['task']: r['run'] for r in csv.DictReader(open(os.path.join(ROOT, 'results', 'pod_runs.csv'))) if r['model'] == 'gpt-6.3-astra' and r['certified'] == 'yes'}
rows = []
for r in csv.DictReader(open(os.path.join(HERE, 'runs.csv'))):
    if r['certified'] != 'yes': continue
    n = int(r['task'].split('-')[1]); H = hidden(r['task']); A = json.load(open(os.path.join(HERE, 'answers', r['run'] + '.json')))
    G = json.load(open(os.path.join(ROOT, 'results', 'answers', gpt[r['task']] + '.json'))); fs = lambda X: set(map(frozenset, X))
    rows.append(dict(task=r['task'], run=r['run'], hidden_aut_order=aut(n, H), answer_aut_order=aut(n, A), same_family_as_hidden='yes' if fs(A) == fs(H) else 'no',
        isomorphic_to_hidden=iso(n, A, H), isomorphic_to_gpt_answer=iso(n, A, G), same_family_as_gpt_answer='yes' if fs(A) == fs(G) else 'no'))
with open(os.path.join(HERE, 'symmetry.csv'), 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=list(rows[0])); w.writeheader(); w.writerows(rows)
print('controls fired as expected; %d solved answers measured' % len(rows))
