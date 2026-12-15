"""Count the named axioms in the transitive term export of A39.optimum_21."""
import json
import sys
import re
from collections import Counter
names = {0: ''}
axioms = []
target = 'A39.optimum_21'
hits = 0
counts = Counter()
for line in sys.stdin.buffer:
    # Expression nodes are irrelevant to this inventory and can be very large.
    if b'"ie":' in line or b'"il":' in line:
        continue
    node = json.loads(line)
    if 'in' in node:
        suffix = node.get('str',node.get('num'))
        start = names[suffix['pre']]
        part = str(suffix.get('str',suffix.get('i')))
        names[node['in']] = start + ('.' if start else '') + part
    elif 'axiom' in node:
        axioms.append(names[node['axiom']['name']])
    elif 'thm' in node:
        name = names[node['thm']['name']]
        hits += int(name == target)
        counts['theorems'] += 1
        if re.fullmatch(r'Data21\.b[0-6]_[0-9]+', name):
            counts['search certificates'] += 1
        if name.startswith('Data21.map') and name[10:].isdigit():
            counts['input groups'] += 1
    elif 'meta' in node:
        print('Lean', node['meta']['lean']['version'])
print('Root theorem',target,'occurrences',hits)
for k,v in sorted(counts.items()): print(k,v)
print('Axioms',', '.join(sorted(axioms)))
if counts['input groups'] != 48 or counts['search certificates'] != 639:
    raise SystemExit('Unexpected certificate count')
if hits != 1 or sorted(axioms) != ['Classical.choice','Quot.sound','propext']:
    raise SystemExit('Unexpected root or axiom inventory')
