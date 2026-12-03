"""Typeset the technical report with the repository's LaTeX style and attach the replay."""
from datetime import date, datetime, timezone
from decimal import Decimal
from fractions import Fraction
from io import BytesIO
import json
import os
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import zipfile

from pypdf import PdfReader, PdfWriter

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
METHODS = {'whole': 'Best whole answer', 'accepted': 'Accepted answers only',
           'refuted': 'Rejected answers only', 'pooled': 'All verified sides',
           'hull': 'Blind outer range', 'reoriented': 'Recheck opposite directions',
           'bisect16': 'Exact bisection'}
MODELS = {'deepseek-v4-pro': 'DeepSeek V4 Pro', 'deepseek-v4.1-flash': 'DeepSeek V4.1 Flash',
          'gemma-4-26b-a4b-it': 'Gemma 4 26B A4B IT', 'gpt-oss-20b': 'gpt-oss 20B',
          'gpt-oss-120b': 'gpt-oss 120B', 'qwen3.5-35b-a3b': 'Qwen3.5 35B A3B',
          'qwen3.5-9b': 'Qwen3.5 9B'}
FAMILIES = {'kroot': 'Integer roots', 'poly': 'Polynomial roots', 'xx': r'Roots of $x^x=N$'}


def mean(group, key):
    return Fraction(group[key]['mean_score'])


def rounded(number):
    return f'{float(number):.3f}'


def exact_decimal(number):
    q = Fraction(number)
    out = format(Decimal(q.numerator) / Decimal(q.denominator), 'f')
    assert Fraction(out) == q
    return out


def percent(number):
    return f'{100*number:.1f}\\%'


def rows(values):
    return '\n'.join(' & '.join(map(str, row)) + r' \\' for row in values)


def facts():
    d = json.loads((HERE / 'results.json').read_bytes())
    s = json.loads((ROOT / 'certs/verify-gym-scorecard.json').read_bytes())
    a, b, e = d['all'], d['bootstrap'], d['example']
    models = s['models']
    dates = sorted({date.fromisoformat(m['date']) for m in models})
    assert all(m['sampling']['temperature'] == models[0]['sampling']['temperature'] and
               m['sampling']['top_p'] == models[0]['sampling']['top_p'] and
               m['sampling']['max_tokens'] == models[0]['sampling']['max_tokens'] and
               m['sampling']['tools'] == 'none' and m['samples_per_task'] == 8 for m in models)
    assert sum(m['sampling']['thinking'].startswith('off') for m in models) == 5
    assert sum(m['sampling']['thinking'].startswith('low') for m in models) == 2
    caps = {f['id']: f['cap'] for f in s['families']}
    assert caps['kroot'] == caps['poly'] and d['checks']['disagreements'] == 0
    lo = next(r for r in e['sources'] if r['sides'] == ['CERTIFIED', 'REFUTED'])
    hi = next(r for r in e['sources'] if r['sides'] == ['REFUTED', 'CERTIFIED'])
    left, right = map(Fraction, e['join'])
    n = e['instance']['n']
    assert e['instance']['k'] == 3 and left == Fraction(lo['lo']) and right == Fraction(hi['hi'])
    assert left**3 < n < right**3
    st = d['sample_status']
    def breakdown(groups, labels):
        return rows((label, groups[key]['no_hit'], groups[key]['recovered'] if groups[key]['no_hit'] else '--',
                     rounded(mean(groups[key], 'whole')), rounded(mean(groups[key], 'pooled'))) for key, label in labels.items())
    vals = dict(Models=len(models), Tasks=s['heldout']['n'], Shots=models[0]['samples_per_task'],
                PerFamily=s['heldout']['per_family'], Replies=count(sum(st.values())), Groups=a['groups'],
                Miss=a['no_hit'], Recovered=a['recovered'], Distinct=a['distinct_recovered'], DistinctMiss=a['distinct_no_hit'],
                Zero=a['no_hit_refuted_bracket']-a['recovered'], Missing=a['no_hit']-a['no_hit_refuted_bracket'],
                StrictRecovered=a['eight_refuted_recovered'], StrictTotal=a['eight_refuted'],
                ExampleN=count(n), StartLo=e['original'][0], StartHi=e['original'][1], Progress=e['progress'],
                LowLo=exact_decimal(lo['lo']), LowHi=exact_decimal(lo['hi']), HighLo=exact_decimal(hi['lo']),
                HighHi=exact_decimal(hi['hi']), JoinLo=exact_decimal(left), JoinHi=exact_decimal(right), Width=exact_decimal(right-left),
                WholeMean=rounded(mean(a,'whole')), PoolMean=rounded(mean(a,'pooled')), BisectMean=rounded(mean(a,'bisect16')),
                Gain=rounded(mean(a,'pooled')-mean(a,'whole')), Better=a['pool_beats_accepted'], HullFalse=a['hull_false'],
                Rate=percent(a['recovered']/a['no_hit']), OverallRate=percent(a['recovered']/a['groups']),
                RateLow=percent(b['recovery'][0]), RateHigh=percent(b['recovery'][1]), Draws=count(b['draws']),
                GainLow=rounded(b['score_gain'][0]), GainHigh=rounded(b['score_gain'][1]),
                RunDates=' and '.join(day.strftime('%d %B %Y').lstrip('0') for day in dates),
                Temperature=models[0]['sampling']['temperature'], TopP=models[0]['sampling']['top_p'],
                Tokens=count(models[0]['sampling']['max_tokens']), Pairs=count(d['checks']['distinct_endpoint_pairs']),
                XCap=caps['xx'], OtherCap=caps['kroot'], VerifiedReplies=count(st['CERTIFIED']), RefutedReplies=count(st['REFUTED']),
                Malformed=st['MALFORMED'], Cut=st['TRUNCATED'], Undecided=st['REFUSED'],
                ModelRows=breakdown(d['by_model'], MODELS), FamilyRows=breakdown(d['by_family'], FAMILIES),
                Methods=rows((label, a[key]['certified'], a[key]['positive'], rounded(mean(a,key))) for key,label in METHODS.items()))
    # The shared, linear coordinate scale is used only for placing marks on paper.
    for key, endpoint in [('PlotLoA', lo['lo']), ('PlotLoB', lo['hi']), ('PlotHiA', hi['lo']), ('PlotHiB', hi['hi'])]:
        vals[key] = f'{float(8 * (Fraction(endpoint) - left) / (right - left)):.6f}'
    return '\n'.join('\\newcommand{\\%s}{%s}' % (key, value) for key, value in vals.items())


def count(n):
    return f'{n:,}'


def main():
    with TemporaryDirectory() as tmp:
        work = Path(tmp)
        shutil.copy(ROOT / 'paper/tex/certmachine.sty', work)
        shutil.copy(HERE / 'report.tex', work)
        (work / 'facts.tex').write_text(facts())
        report_date = datetime(2026, 12, 3, tzinfo=timezone.utc)
        env = dict(os.environ, SOURCE_DATE_EPOCH=str(int(report_date.timestamp())))
        subprocess.run(['tectonic', 'report.tex'], cwd=work, env=env, check=True)
        bundle = BytesIO()
        with zipfile.ZipFile(bundle, 'w') as z:
            for name in ('README.md', 'replay.py', 'results.json'):
                info = zipfile.ZipInfo('experiments/interval-recovery/' + name)
                info.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(info, (HERE / name).read_bytes())
        doc = PdfWriter(clone_from=PdfReader(work / 'report.pdf'))
        doc.add_attachment('interval-replay.zip', bundle.getvalue())
        doc.write(HERE / 'interval-recovery.pdf')


if __name__ == '__main__':
    main()
