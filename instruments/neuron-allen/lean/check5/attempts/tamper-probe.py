import json,sys
exec(open(sys.argv[2]).read().split("byname = ")[0].replace("src, dst = sys.argv[1], sys.argv[2]","src=sys.argv[1]"))
byname = {full(i): t for i, t in thm.items()}
T=byname['Neuron.TwoGate.E1']['type']
# path from root: print root forall nodes
e=T
for k in range(4):
    o=exprs[e][1]; print(exprs[e][0]+1, e, json.dumps(o)[:200]); e=o['forallE']['body']
def show(e,d=0):
    h,a=spine(e); return f"{cname(h) or exprs[h][1]}({', '.join(str(exprs[x][1].get('bvar', cname(x) or x)) for x in a)})"
cands=[]
for e,(n,o) in exprs.items():
    if 'app' not in o: continue
    h,a=spine(e)
    if cname(h) in ('LE.le','LT.lt') and len(a)==4 and cname(a[0])=='Real' and exprs[a[2]][1].get('bvar')==1:
        cands.append((n+1,e,cname(h),a[3],half(a[3]),ofnat(a[3],'Real')))
for c in sorted(cands)[:40]: print(c)
for node in (492133, 492132, 492131):
    print(node, sorted(nm for nm,t in byname.items() if node in walk(t['type'])))
