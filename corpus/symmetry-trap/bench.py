"""Deterministic engineering measurements. One visit is one call of search()."""
from cases import BANK,instance
from solve import complete
from certify import validated, require, mapped
from statistics import median
import csv, sys
def measure():
    writer=csv.writer(sys.stdout,lineterminator='\n')
    writer.writerow(['puzzle','seed','support','neutral','trap_proof','trap_then_free'])
    for item in BANK:
        for seed in range(10):
            g,cues=instance(item,seed)
            counts={}
            for arm,p in cues.items():
                answer,counts[arm]=complete(g,p)
                if arm=='trap':
                    require(answer is None,'unexpected invariant completion')
                else:
                    blocks,left=validated(answer)
                    require(not left and all(tuple(t) in blocks for t in g),'wrong completion')
                    if p:require({mapped(t,p) for t in blocks}==blocks,'wrong action')
            writer.writerow([item['id'],seed,counts['support'],counts['neutral'],counts['trap'],
                             counts['trap']+counts['neutral']])
            sys.stdout.flush()
if __name__=='__main__':measure()
