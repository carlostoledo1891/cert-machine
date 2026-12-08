# Assemble the Lean check file from corpus.py: helpers, then per claim V0 (defs, S, claim), V1..V3 (defs, S),
# the ground-truth facts, V1..V3 claims; then the separations; then #print axioms for every claim.
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus

def shown(v):
    """The text a reader sees for one variant: its definitions and the theorem statement."""
    parts = []
    if v['defs'].strip():
        parts.append(v['defs'].strip())
    parts.append('theorem claim :\n    ' + v['stmt'].strip())
    return '\n\n'.join(parts)

def lean():
    out = ['set_option maxRecDepth 200000', 'set_option maxHeartbeats 0',
           'set_option synthInstance.maxHeartbeats 0', 'set_option synthInstance.maxSize 200000', '', corpus.HELP]
    for c in corpus.CLAIMS:
        cid = c['id']
        V = c['variants']
        def head(vn):
            v = V[vn]
            ns = f'PI.{cid}.{vn}'
            b = [f'namespace {ns}']
            if v['defs'].strip():
                b.append(v['defs'].strip())
            b.append('def S : Prop :=\n    ' + v['stmt'].strip())
            b.append(f'end {ns}')
            return '\n\n'.join(b)
        def claim(vn):
            v = V[vn]
            ns = f'PI.{cid}.{vn}'
            return f'namespace {ns}\n\ntheorem claim :\n    {v["stmt"].strip()} :=\n  {v["proof"].strip()}\n\nend {ns}'
        out.append(f'-- ===== {cid}: {c["title"]}')
        out.append(head('V0'))
        out.append(claim('V0'))
        for vn in ('V1', 'V2', 'V3'):
            out.append(head(vn))
        out.append(f'namespace PI.{cid}.GT\n\n{c["gt"].strip()}\n\nend PI.{cid}.GT')
        for vn in ('V1', 'V2', 'V3'):
            out.append(claim(vn))
    out.append('-- ===== separations: a concrete instance where the edited part reads differently')
    for c in corpus.CLAIMS:
        for vn, v in c['variants'].items():
            if v.get('sep'):
                out.append(f'-- {c["id"]} {vn} {v["cls"]}\n{v["sep"]}')
    out.append('-- ===== axioms')
    for c in corpus.CLAIMS:
        for vn in ('V0', 'V1', 'V2', 'V3'):
            out.append(f'#print axioms PI.{c["id"]}.{vn}.claim')
    return '\n\n'.join(out) + '\n'

if __name__ == '__main__':
    open(sys.argv[1], 'w').write(lean())
