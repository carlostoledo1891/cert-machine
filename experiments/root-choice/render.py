"""Render the record-driven paper, standalone figure and portable replay attachment."""
import io
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import zipfile

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.ticker import PercentFormatter
from pypdf import PdfReader, PdfWriter
from benchmark import BANDS, ENV, HERE, ROOT, cells, read

METHODS = [('base','Base model'), ('trained','Trained model'), ('hidden','Question hidden'),
           ('rounded','Rounded boundary'), ('oracle','Exact boundary')]


def chart(record, work):
    held = record['by_split']['test']
    register = json.loads((ROOT/'kits/warrant-mpl/warrant_mpl/register.json').read_text())['tokens']
    ink = {name: entry['hex'] for name,entry in register.items()}
    fig, ax = plt.subplots(figsize=(7.1,3.4))
    fig.subplots_adjust(left=.12,right=.97,top=.76,bottom=.24)
    fig.text(.055,.95,'Square-root choices by distance from the boundary',fontsize=15,weight='bold',va='top')
    fig.text(.055,.84,'Share of held-out pairs correct for both roots in both option orders',fontsize=10)
    colors = (ink['ink'],ink['ink-3'])
    for (key,label),color,marker,offset in zip([METHODS[1],METHODS[3]],colors,['o','s'],[-.04,.04]):
        vals=[held[band][key] for band in BANDS]
        x=[i+offset for i in range(3)]
        y=[s['choice_pairs']/s['pairs'] for s in vals]
        ax.plot(x,y,color=color,marker=marker,linestyle='none',markersize=7,label=label,clip_on=False)
        for i,rate,s in zip(x,y,vals):
            dy=-14 if rate>.88 else 8
            ax.annotate(f"{s['choice_pairs']}/{s['pairs']}",(i,rate),xytext=(0,dy),
                        textcoords='offset points',ha='center',size=9,color=color)
    ax.set(xlim=(-.24,2.24),ylim=(-.02,1.04),yticks=[0,.25,.5,.75,1],
           xticks=[0,1,2],xticklabels=['Near\n0–0.025','Middle\n0.035–0.060','Far\n0.072–0.098'])
    ax.set_xlabel('Root distance from the dividing boundary',labelpad=5)
    ax.yaxis.set_major_formatter(PercentFormatter(1,decimals=0))
    ax.spines[['left','right','top']].set_visible(False)
    ax.spines['bottom'].set_color(ink['guide'])
    ax.tick_params(length=0,pad=5)
    ax.grid(axis='y',color=ink['grid'],lw=.7)
    ax.set_axisbelow(True)
    ax.legend(loc='center left',bbox_to_anchor=(.54,.43),frameon=True,facecolor='white',edgecolor='none',fontsize=9)
    fig.savefig(work/'figure.pdf',metadata={'Title':'Paired square-root recognition by distance'})
    fig.savefig(HERE/'root-choice.png',dpi=230,facecolor='white')
    plt.close(fig)


def facts(record):
    splits=record['by_split']
    held=splits['test']['all']
    tr,base=held['trained'],held['base']
    ci=record['strict_ci']
    sample=next(r for r in read('tasks.json') if r['split']=='test')
    lower,upper=cells(sample)
    predictions=read('predictions.json')['answers'][sample['id']]
    fit=read('fit.json')
    diagnostic=read('diagnostic.json')
    post=diagnostic['heldout']
    def table_rows():
        for arm,label in METHODS:
            r=held[arm]
            writer=r.get('written_pairs','---')
            yield f"{label} & {r['presentations']}/{4*r['pairs']} & {r['choice_pairs']}/{r['pairs']} & {writer}" + r' \\'
    def selection(s):
        r=splits[s]['all']['trained']
        return f"{r['choice_pairs']}/{r['pairs']}"
    assert tr['choice_pairs']==base['choice_pairs']==0 and ci==[0.,0.]
    assert predictions['trained']['choice']=='ABAB' and sample['ns'][1]-sample['ns'][0]==2
    assert post['pairs_passing_with_identical_writes']==tr['written_pairs']==2
    assert held['oracle']['choice_pairs']==tr['pairs']
    d=dict(TestPairs=tr['pairs'], TrAcc=f"{100*tr['presentations']/(4*tr['pairs']):.1f}",
           TotalRoots=2*tr['pairs'], WriteHits=tr['written_pairs'], WriteRoots=tr['written_roots'],
           Rows='\n'.join(table_rows()), ExN=str(sample['ns'][0]), ExM=str(sample['ns'][1]),
           ExLo=lower[0], ExMid=lower[1], ExHi=upper[1], ExAnswer=predictions['trained']['choice'],
           TrainStrict=selection('train'), DevStrict=selection('dev'), Params=fit['trainable'], Steps=fit['steps'],
           Clusters=record['cluster_count'], Labels=record['candidate_grades'], WrittenGrades=record['distinct_written_grades'],
           FixedA=post['always_A']+post['always_B'], SameWrites=post['identical_writes'],
           FixedPairs=post['fixed_pairs'], FixedRoots=post['fixed_roots'],
           FixedLo=diagnostic['fixed_fractional_bounds'][0], FixedHi=diagnostic['fixed_fractional_bounds'][1],
           Rounded=held['rounded']['choice_pairs'])
    return '\n'.join(r'\newcommand{\%s}{%s}'%(k,format(v,',') if type(v) is int else v) for k,v in d.items())


def bundle():
    names=['README.md','PREREG.md','benchmark.py','student.py','score.py','requirements.txt','tasks.json',
           'lock.json','weights.npz','fit.json','predictions.json','results.json','diagnostic.py','diagnostic.json']
    paths=[HERE/n for n in names]+[ROOT/'LICENSE',ENV/'crosscheck.py',ENV/'check.js']
    for n in ('__init__.py','api.py','exact.py','task.py','families.py','forgeries.py','policies.py'):
        paths.append(ENV/'verify_gym'/n)
    data=io.BytesIO()
    with zipfile.ZipFile(data,'w') as z:
        for p in sorted(paths):
            info=zipfile.ZipInfo(p.relative_to(ROOT).as_posix())
            info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,p.read_bytes())
    return data.getvalue()


if __name__=='__main__':
    os.environ['SOURCE_DATE_EPOCH']='1796342400'
    record=read('results.json')
    with TemporaryDirectory() as folder:
        work=Path(folder)
        chart(record,work)
        (work/'facts.tex').write_text(facts(record))
        shutil.copy(HERE/'report.tex',work)
        shutil.copy(ROOT/'paper/tex/certmachine.sty',work)
        subprocess.run(['tectonic','report.tex'],cwd=work,check=True)
        doc=PdfWriter(clone_from=PdfReader(work/'report.pdf'))
        doc.add_attachment('root-choice-replay.zip',bundle())
        doc.write(HERE/'root-choice.pdf')
