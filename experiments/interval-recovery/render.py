"""Render the report and its X figure from results.json. Requires reportlab and pdftoppm."""
from decimal import Decimal, localcontext
from io import BytesIO
import zipfile
from pypdf import PdfReader, PdfWriter
from fractions import Fraction
from pathlib import Path
from tempfile import TemporaryDirectory
import json
import subprocess

import reportlab
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph

HERE = Path(__file__).resolve().parent
DATA = json.loads((HERE/'results.json').read_text())
A = DATA['all']
EX = DATA['example']
COMMIT = 'e707a7c4bca23a6ea61c8d6b75231f3980b39027'
SRC = 'https://github.com/carlostoledo1891/cert-machine'
BASE = SRC+'/tree/'+COMMIT+'/'
FONTDIR = Path(reportlab.__file__).parent/'fonts'
for name, filename in [('Body','Vera.ttf'),('Heavy','VeraBd.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(FONTDIR/filename)))
INK, SOFT, LINE, TINT, TEAL = '#172523','#435452','#B9C6C1','#EAF2EF','#075E50'
LIGHT = '#F6F8F6'
W,H = 630,816
M = 47
WIDTH = W-2*M
NAMES = {'deepseek-v4-pro':'DeepSeek V4 Pro','deepseek-v4.1-flash':'DeepSeek V4.1 Flash',
         'gemma-4-26b-a4b-it':'Gemma 4 26B A4B IT','qwen3.5-9b':'Qwen3.5 9B',
         'qwen3.5-35b-a3b':'Qwen3.5 35B A3B','gpt-oss-20b':'gpt-oss 20B','gpt-oss-120b':'gpt-oss 120B'}
FAMILIES = {'kroot':'Nth roots of integers','poly':'Polynomial roots','xx':'Roots of x to the x'}


def pct(v): return f'{v*100:.1f}%'
def score(r,k): return f"{float(Fraction(r[k]['mean_score'])):.3f}"
def avg(r,k): return float(Fraction(r[k]['mean_score']))
def dec(v):
    v = Fraction(v)
    return format(Decimal(v.numerator)/Decimal(v.denominator),'f')
def shade(c,s): c.setFillColor(colors.HexColor(s))
def tx(c,x,t,s,size=10,font='Body',col=INK,align='left'):
    shade(c,col)
    c.setFont(font,size)
    getattr(c,{'left':'drawString','right':'drawRightString','center':'drawCentredString'}[align])(x,H-t,s)
def rule(c,x,y,end,col=LINE,weight=.65):
    c.setStrokeColor(colors.HexColor(col));c.setLineWidth(weight);c.line(x,H-y,end,H-y)
def box(c,x,t,w,h,col):
    shade(c,col);c.rect(x,H-t-h,w,h,fill=1,stroke=0)
def para(c,x,t,w,s,size=10.5,leading=16,col=INK):
    style=ParagraphStyle('p',fontName='Body',fontSize=size,leading=leading,
                         textColor=colors.HexColor(col),alignment=TA_LEFT,splitLongWords=False)
    p=Paragraph(s,style); _,ph=p.wrap(w,H)
    p.drawOn(c,x,H-t-ph)
    return t+ph
def h2(c,t,s): tx(c,M,t,s,21,'Times-Bold')
def subtitle(c,t,s): tx(c,M,t,s,11,'Heavy',TEAL)
def link(c,t,label,url,x=M,size=9.5):
    tx(c,x,t,label,size,'Body',TEAL)
    width=pdfmetrics.stringWidth(label,'Body',size)
    rule(c,x,t+2,x+width,LINE,.5); c.linkURL(url,(x,H-t-3,x+width,H-t+size),relative=0,thickness=0)
def paper_page(c,n,section):
    box(c,0,0,W,H,'#FFFFFF')
    tx(c,M,30,'CARLOS TOLEDO   /   CERT-MACHINE',8,'Heavy',SOFT)
    tx(c,W-M,30,section.upper(),8,'Body',SOFT,'right');rule(c,M,41,W-M)
    rule(c,M,769,W-M)
    tx(c,M,789,'Verify Gym   /   Retrospective study   /   3 December 2026',8,'Body',SOFT)
    tx(c,W-M,789,f'{n} / 4',8,'Heavy',SOFT,'right')
def table(c,t,heads,rows,widths,align_right=None,rowh=24):
    xs=[M]
    for w in widths: xs.append(xs[-1]+w)
    assert abs(xs[-1]-(W-M))<.01
    align_right=set(range(1,len(heads))) if align_right is None else align_right
    box(c,M,t,WIDTH,23,TINT)
    for j,h in enumerate(heads):
        right=j in align_right
        tx(c,xs[j+1]-8 if right else xs[j]+8,t+15,h,8,'Heavy',SOFT,'right' if right else 'left')
    y=t+23
    for i,row in enumerate(rows):
        for j,v in enumerate(row):
            right=j in align_right
            tx(c,xs[j+1]-8 if right else xs[j]+8,y+rowh*.65,str(v),9.4,'Body',INK,'right' if right else 'left')
        y+=rowh;rule(c,M,y,W-M)
    return y
def source_bounds():
    # Ascending by numeric location; original rational expressions stay in results.json.
    return sorted([(Fraction(r['lo']), Fraction(r['hi'])) for r in EX['sources']])
def numberline(c,x,t,w):
    a,b=source_bounds()
    minv,maxv=a[0],b[1]
    lx=x+117; rx=x+w-17
    def project(v):return lx+float((v-minv)/(maxv-minv))*(rx-lx)
    with localcontext() as ctx:
        ctx.prec=40
        root=Decimal(78)
        for _ in range(8):root=(2*root+Decimal(EX['instance']['n'])/root**2)/3
    rootx=project(Fraction(root))
    c.setDash(2,3);c.setStrokeColor(colors.HexColor(SOFT));c.setLineWidth(.7)
    c.line(rootx,H-t-14,rootx,H-t-105);c.setDash()
    tx(c,rootx,t+9,'cube root',8.5,'Heavy',SOFT,'center')
    def span(y,lo,hi,accepted):
        col=TEAL if accepted else SOFT
        xa,xb=project(lo),project(hi)
        rule(c,xa,y,xb,col,3 if accepted else 1.6)
        c.setLineWidth(1.4);c.setStrokeColor(colors.HexColor(col));shade(c,'#FFFFFF')
        for pos in (xa,xb):c.circle(pos,H-y,3.2,fill=1,stroke=1)
    for label,yy,pair,ok in [('Too low',36,a,False),('Too high',65,b,False),('Recovered',98,(minv,maxv),True)]:
        tx(c,x,t+yy+3,label,10,'Heavy' if ok else 'Body',TEAL if ok else SOFT)
        span(t+yy,pair[0],pair[1],ok)
    tx(c,lx,t+119,dec(minv),8.5,'Body',SOFT,'center')
    tx(c,rx,t+119,dec(maxv),8.5,'Body',SOFT,'center')


def first(c):
    paper_page(c,1,'Finding')
    tx(c,M,94,'What two wrong answers can prove',32,'Times-Bold')
    tx(c,M,123,'Recovering exact bounds from rejected model outputs',15,'Body',SOFT)
    para(c,M,151,WIDTH,
         "A model can miss a number by giving a range that lies entirely below it. A second attempt can miss on the high side. Each answer earns zero in Verify Gym. Together they can put the number inside a range that neither answer proposed.",12,18)
    box(c,M,232,WIDTH,95,TINT)
    tx(c,M+15,280,f"{A['recovered']} / {A['no_hit']}",32,'Times-Bold',TEAL)
    tx(c,M+16,307,'model–problem groups',9,'Body',SOFT)
    para(c,M+169,245,WIDTH-184,"Among groups where none of eight replies gave a verified interval, two refuted replies supplied a lower and an upper bound that earned positive precision credit.",10.8,16)
    h2(c,370,'One cube root, eight attempts')
    s=source_bounds()
    para(c,M,385,WIDTH,f"Gemma 4 was asked for the cube root of {EX['instance']['n']:,}. It returned ({dec(s[0][0])}, {dec(s[0][1])}) in one attempt and ({dec(s[1][0])}, {dec(s[1][1])}) in another. Both endpoints of the first interval cube to less than the target. Both endpoints of the second cube to more.")
    numberline(c,M+12,457,WIDTH-24)
    lo,hi=map(dec,EX['join'])
    tx(c,M,620,f'{lo}  <  cube root of {EX["instance"]["n"]:,}  <  {hi}',17,'Times-Bold',TEAL)
    para(c,M,639,WIDTH,f"The outer endpoints give a width of {dec(Fraction(hi)-Fraction(lo))}, inside the starting interval of {EX['original'][0]} to {EX['original'][1]}. Seven replies were refuted and one was malformed. The dashed line marks the root for illustration.")
    link(c,734,'Archived Gemma responses, including kroot/heldout/32',BASE+'corpus/verify-gym/runs/gemma-4-26b-a4b-it')
    c.showPage()


def second(c):
    paper_page(c,2,'Comparisons')
    tx(c,M,87,'What the verifier kept',29,'Times-Bold')
    para(c,M,105,WIDTH,"Each task gives a starting interval. Each model gets eight attempts. A lower bound and an upper bound are separate, strict mathematical claims. Once the checker has accepted a collection of lower bounds, their maximum is also a lower bound. The minimum of the accepted upper bounds works the same way.",10.8,16)
    subtitle(c,196,'One group produces at most one interval')
    labels=[('whole','Best complete answer'),('accepted','Intersect complete verified answers'),
            ('refuted','Pool sides from refuted answers only'),('pooled','Pool sides from verified + refuted answers'),
            ('reoriented','Also test false sides in reverse'),('hull','Widest span, chosen without a verifier'),
            ('bisect16','Exact bisection, up to 16 steps')]
    table(c,210,['Method','Verified','Positive score','Mean score'],
          [[name,A[k]['certified'],A[k]['positive'],score(A,k)] for k,name in labels],[278,80,95,83])
    para(c,M,417,WIDTH,"Counts are out of 840 groups. A verified interval earns positive credit only when its width crosses another decimal precision threshold beyond the starting interval. Mean score includes zeros for missing, invalid and zero-progress answers.",9.5,14,SOFT)
    h2(c,487,'How much came from the rejected answers?')
    para(c,M,503,WIDTH,f"Intersecting only complete verified answers gave a mean score of {score(A,'accepted')}. Allowing verified sides from rejected answers raised it to {score(A,'pooled')}. The extra information increased the score on {A['pool_beats_accepted']} groups. Even with every successful answer discarded, two refuted answers still earned positive credit in {A['refuted']['positive']} groups.")
    h2(c,601,'Could a simpler method do it?')
    para(c,M,616,WIDTH,f"Taking the smallest proposed lower endpoint and largest upper endpoint gave {A['hull']['certified']} valid intervals, with {A['hull']['positive']} earning credit. That wide span let {A['hull_false']} false intervals through. Retesting rejected endpoints in the opposite direction gave a stronger model-based comparator ({score(A,'reoriented')}). Equality cannot pass either strict test.")
    para(c,M,692,WIDTH,f"Exact bisection from the prompt alone averaged {score(A,'bisect16')}. It requests up to 16 midpoint decisions, the maximum number of proposed sides in eight well-formed replies. The methods have different costs and patterns of verifier access.")
    c.showPage()


def third(c):
    paper_page(c,3,'Where it worked')
    tx(c,M,87,'Where the recoveries came from',28,'Times-Bold')
    para(c,M,105,WIDTH,"Each model saw the same 120 tasks. A miss means none of its eight attempts yielded an eligible verified interval. Recovery requires positive precision credit using only sides supplied by refuted replies. A dash means there were no misses to recover.",10.6,15.5)
    subtitle(c,175,'Seven models on the same prompts')
    models=DATA['by_model']
    table(c,188,['Model','Misses','Recovered','Best whole','Pooled'],
          [[label,models[m]['no_hit'],models[m]['recovered'] if models[m]['no_hit'] else '–',
            score(models[m],'whole'),score(models[m],'pooled')] for m,label in NAMES.items()],
          [213,61,85,93,84],rowh=22)
    subtitle(c,399,'Three task families, 40 prompts each')
    families=DATA['by_family']
    table(c,411,['Family','Misses','Recovered','Best whole','Pooled'],
          [[label,families[f]['no_hit'],families[f]['recovered'],score(families[f],'whole'),score(families[f],'pooled')]
           for f,label in FAMILIES.items()], [213,61,85,93,84],rowh=22)
    b=DATA['bootstrap']
    para(c,M,518,WIDTH,f"The {A['no_hit']} misses occurred on {A['distinct_no_hit']} distinct problems. Recovery succeeded on {A['recovered']} model–problem groups spanning {A['distinct_recovered']} problems. Another {A['no_hit_refuted_bracket']-A['recovered']} groups produced a verified interval below the first scoring threshold. The remaining {A['no_hit']-A['no_hit_refuted_bracket']} lacked a certified side. In the stricter subset where every one of the eight replies was refuted, {A['eight_refuted_recovered']} of {A['eight_refuted']} groups recovered.")
    h2(c,629,'Sensitivity to the choice of problems')
    para(c,M,645,WIDTH,f"Recoveries from a complete miss account for {pct(A['recovered']/A['groups'])} of all groups. Among misses the rate was {pct(A['recovered']/A['no_hit'])} (task-clustered 95% bootstrap interval {pct(b['recovery'][0])} to {pct(b['recovery'][1])}). Pooling added {avg(A,'pooled')-avg(A,'whole'):.3f} mean score over best whole (interval {b['score_gain'][0]:.3f} to {b['score_gain'][1]:.3f}). We resampled tasks within each family 10,000 times, keeping all seven model rows together. These are descriptive intervals for this task mix and these recorded attempts.")
    c.showPage()


def fourth(c):
    paper_page(c,4,'Methods and sources')
    tx(c,M,87,'What the replay establishes',28,'Times-Bold')
    subtitle(c,121,'Inputs and decisions')
    st=DATA['sample_status']
    para(c,M,134,WIDTH,f"Seven open-weight models produced {sum(st.values()):,} replies on 31 October 2026, with temperature 1, top-p 1, no tools and a 16,384-token limit. Five used thinking off and two gpt-oss models used low reasoning effort. The replay counted {st['TRUNCATED']} cut-offs, {st['MALFORMED']} malformed returns and {st['REFUSED']} the checker could not decide. The eligible pool held {st['CERTIFIED']:,} verified and {st['REFUTED']:,} refuted complete proposals.")
    para(c,M,220,WIDTH,"Integer powers decide bounds for nth roots and x^x = N. Polynomial signs decide bounds on an isolated root. For a verified width w, precision is max(0, floor(−log10(w))), evaluated by integer comparisons. Subtract the starting precision, floor at zero, cap the gain, and divide by the family cap (8 for x^x = N, 20 otherwise).")
    subtitle(c,309,'Audit trail')
    para(c,M,321,WIDTH,f"The replay verifies the held-out task hash and each decompressed log hash. Python extracts the final endpoint strings. Python and a separately written JavaScript checker then agree on verdict, both side labels, precision and progress for {DATA['checks']['distinct_endpoint_pairs']:,} distinct task-and-endpoint pairs. The complete-answer baseline reproduces the published counts and exact mean score for each model.")
    subtitle(c,410,'How far the finding travels')
    para(c,M,422,WIDTH,"The original model runs preceded this analysis. We selected the recombination method and the cube-root illustration after inspecting the archive. The validity of combining sound strict bounds follows from order alone. The empirical finding is how often these models supplied complementary bounds with useful precision. Other output types need their own rule for compatibility. Downstream learning and performance on fresh tasks remain open questions.")
    subtitle(c,526,'Related work')
    para(c,M,538,WIDTH,"Cobbe et al. rank complete math solutions with a learned verifier. Jiang et al. fuse outputs through a learned generator. Guo et al. revise failed reasoning with a gold answer as an anchor. Yamashita et al. train on partial comparisons from multiple verifiers. Here the final interval is made from two already-generated strings and checked by integer arithmetic.",9.7,14)
    link(c,615,'Cobbe et al. (2021) · Training Verifiers', 'https://arxiv.org/abs/2110.14168',size=8.7)
    link(c,615,'Jiang et al. (2023) · LLM-Blender','https://aclanthology.org/2023.acl-long.792/',x=330,size=8.7)
    link(c,634,'Guo et al. (2026) · LatentRevise','https://arxiv.org/abs/2606.29938',size=8.7)
    link(c,634,'Yamashita et al. (2026) · Pareto rankings','https://arxiv.org/abs/2611.19064',x=330,size=8.7)
    subtitle(c,671,'Reproduce the analysis')
    tx(c,M,695,'python3 experiments/interval-recovery/replay.py',11,'Courier')
    para(c,M,705,WIDTH,"The attached interval-replay.zip includes the script, all 840 group outcomes and checkout instructions. Requires Python 3.9+ and Node. Analysis and figures prepared with Codex.",8.8,13,SOFT)
    link(c,750,'Pinned model outputs',BASE+'corpus/verify-gym/runs',size=8.7)
    link(c,750,'Task definitions and checkers',BASE+'environments/verify_gym',x=218,size=8.7)
    link(c,750,'Original best-of-eight record',BASE.replace('/tree/','/blob/')+'certs/verify-gym-filter.json',x=409,size=8.7)
    c.showPage()


def social():
    # Render the same vector figure at X-card dimensions. Top-based text helpers use the paper height.
    with TemporaryDirectory() as temp:
        pdf=Path(temp)/'card.pdf'
        cw,ch=750,435
        c=Canvas(str(pdf),pagesize=(cw,ch),invariant=1)
        c.translate(0,ch-H)
        box(c,0,0,cw,ch,'#FFFFFF')
        tx(c,34,34,'VERIFY GYM   /   CARLOS TOLEDO',10,'Heavy',TEAL)
        tx(c,34,85,'Two wrong answers bracket a cube root',30,'Times-Bold')
        groups=A['no_hit']
        ab=source_bounds()
        tx(c,34,117,f"Gemma’s two guesses for the cube root of {EX['instance']['n']:,}",13,'Body',SOFT)
        tx(c,34,154,f'Too low      ({dec(ab[0][0])}, {dec(ab[0][1])})',12,'Heavy')
        tx(c,387,154,f'Too high      ({dec(ab[1][0])}, {dec(ab[1][1])})',12,'Heavy')
        numberline(c,47,181,638)
        box(c,0,326,cw,109,TINT)
        tx(c,34,365,f"{A['recovered']} of {groups}",24,'Times-Bold',TEAL)
        para(c,185,341,524,"model–problem groups with no verified answer in eight attempts yielded a tighter, verified interval using sides from two refuted answers.",12.1,17)
        tx(c,34,416,'7 models   ·   120 problems   ·   6,720 archived replies',10,'Body',SOFT)
        c.showPage();c.save()
        subprocess.run(['pdftoppm','-singlefile','-png','-r','144',str(pdf),str(HERE/'x-figure')],check=True)


def attach_replay(path):
    content = BytesIO()
    with zipfile.ZipFile(content, 'w') as bundle:
        for name in ('README.md','replay.py','results.json'):
            info = zipfile.ZipInfo('experiments/interval-recovery/'+name)
            info.compress_type = zipfile.ZIP_DEFLATED
            bundle.writestr(info, (HERE/name).read_bytes())
    reader = PdfReader(BytesIO(path.read_bytes()))
    writer = PdfWriter(clone_from=reader)
    writer.add_metadata({'/CreationDate': 'D:20261203230252Z', '/ModDate': 'D:20261203230252Z',
                         '/Creator': 'cert-machine / interval-recovery'})
    writer.add_attachment('interval-replay.zip',content.getvalue())
    with path.open('wb') as f:
        writer.write(f)


if __name__=='__main__':
    c=Canvas(str(HERE/'interval-recovery.pdf'),pagesize=(W,H),invariant=1)
    c.setTitle('What two wrong answers can prove')
    c.setAuthor('Carlos Toledo')
    c.setSubject('Exact interval recovery from rejected Verify Gym outputs')
    for page in (first,second,third,fourth): page(c)
    c.save()
    attach_replay(HERE/'interval-recovery.pdf')
    social()
