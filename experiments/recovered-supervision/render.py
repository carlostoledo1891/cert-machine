"""Build the house LaTeX note with the archived measurements and an offline replay."""
from datetime import datetime, timezone
from io import BytesIO
import json
import os
import re
from pathlib import Path
import shutil
import subprocess
from tempfile import TemporaryDirectory
import zipfile

from pypdf import PdfReader, PdfWriter

from data import GRID, HERE, ROOT, api, endpoints, verify


def load(name):
    return json.loads((HERE / name).read_bytes())


def facts():
    result, diag, fit = map(load, ('results.json', 'diagnostic.json', 'fit.json'))
    pool = load('labels.json')
    archive = json.loads((ROOT / 'corpus/verify-gym/interval-recovery.json').read_bytes())
    rows = pool['rows']
    whole, mixed = [result['by_arm'][k] for k in ('whole', 'mixed')]
    base, bisect = [result['by_name'][k] for k in ('base', 'bisection')]
    dw, dm = [diag['fresh']['by_arm'][k] for k in ('whole', 'mixed')]
    tw, tm = [diag['training']['by_arm'][k] for k in ('whole', 'mixed')]
    assert tw['attempts'] == tm['attempts'] and tw['useful'] == tm['useful'] == 0
    assert bisect['useful'] == bisect['attempts'] == result['tasks']
    assert whole['attempts'] == mixed['attempts'] and mixed['useful'] - whole['useful'] == 1
    assert result['delta_useful_ci'][0] < 0 < result['delta_useful_ci'][1]
    records = fit['records']
    budget = records[0]
    assert all(all(r[k] == budget[k] for k in ('examples', 'nonpadding_tokens', 'target_tokens', 'steps')) for r in records)
    example = next(r for r in rows if r['task'] == 'kroot/heldout/11')
    t = next(t for t in api.heldout() if t['id'] == example['task'])
    assert t['instance']['k'] == 7
    gains = [verify(t, *endpoints(t, example[k]['digits']))['progress'] for k in ('alternate', 'recovered')]
    assert gains[0] == gains[1] > 0
    def pair(k):
        d = example[k]['digits']
        return d[:4] + '|' + d[4:]
    def family_hits(arm):
        counts = [str(result['by_family'][f][arm]['useful']) for f in ('kroot', 'poly', 'xx')]
        return ', '.join(counts[:2]) + ' and ' + counts[2]
    outcomes = [('Whole answers', whole), ('Whole and recovered answers', mixed),
                ('Unadapted model', base), ('Bisection with verifier access', bisect)]
    outcome_rows = '\n'.join(f"{name} & {r['attempts']} & {r['certified']} & {r['useful']}" + r' \\'
                             for name, r in outcomes)
    pairs = list(result['pairs_by_seed'].values())
    seed_count = len(pairs)
    family_sizes = {r['whole']['attempts'] // seed_count for r in result['by_family'].values()}
    assert len(family_sizes) == 1
    # DRAWS is part of the hashed scoring code. Read the literal without importing NumPy.
    draws = int(re.search(r'^DRAWS\s*=\s*(\d+)$', (HERE / 'score.py').read_text(), re.M)[1])
    assert whole['statuses']['REFUTED'] == mixed['statuses']['REFUTED']
    low, high = result['delta_useful_ci']
    values = dict(ArmN=whole['attempts'], FreshN=result['tasks'], SeedN=seed_count,
                  MixedHit=mixed['useful'], WholeHit=whole['useful'], DeltaPP=f"{100*result['delta_useful']:+.2f}",
                  LowPP=f'{100*low:+.2f}', HighPP=f'{100*high:+.2f}', OutcomeRows=outcome_rows,
                  WholeEqual=dw['equal'], WholeReverse=dw['reversed'], MixedEqual=dm['equal'],
                  MixedReverse=dm['reversed'], WholeFalse=whole['statuses']['REFUTED'],
                  WholeScore=f"{whole['mean_score']:.5f}", MixedScore=f"{mixed['mean_score']:.5f}", TrainHit=tw['useful'], TrainAttempts=tw['attempts'],
                  ArchiveN=sum(archive['sample_status'].values()), Teachers=len(archive['by_model']), TrainN=len(rows),
                  Matches=sum(bool(r['recovered']) for r in rows),
                  NoHit=sum(bool(r['recovered'] and r['recovered']['source'][3]) for r in rows),
                  ExampleN=t['instance']['n'], StartLo=t['lo0'], StartHi=t['hi0'], Grid=GRID, ExGain=gains[0],
                  SharedEx=pair('shared'), WholeEx=pair('alternate'), MixedEx=pair('recovered'),
                  Labels=pool['checked_grid_labels'], Rank=fit['rank'], Params=fit['trainable_parameters'],
                  Examples=budget['examples'], Tokens=budget['nonpadding_tokens'], Digits=budget['target_tokens'],
                  Steps=budget['steps'], FamilyN=family_sizes.pop(), WholeFamilies=family_hits('whole'),
                  MixedFamilies=family_hits('mixed'), Wins=sum(p['win'] for p in pairs),
                  Losses=sum(p['loss'] for p in pairs), Ties=sum(p['tie'] for p in pairs), Draws=draws)
    return '\n'.join(r'\newcommand{\%s}{%s}' % (k, f'{v:,}' if type(v) is int else v) for k,v in values.items())


def attachment():
    files = [HERE / name for name in (*load('lock.json')['files'], 'README.md', 'replay.py', 'lock.json',
            'adapters.npz', 'fit.json', 'predictions.json', 'results.json', 'training-predictions.json',
            'diagnostic.py', 'diagnostic.json', 'refit-check.json')]
    env = ROOT / 'environments/verify_gym'
    files.extend([ROOT / 'LICENSE', env / 'check.js', env / 'crosscheck.py'])
    files.extend(env / 'verify_gym' / name for name in ('__init__.py', 'api.py', 'exact.py', 'families.py',
                 'policies.py', 'rollouts.py', 'task.py', 'forgeries.py', 'curriculum.json', 'heldout-v0.json'))
    buffer = BytesIO()
    with zipfile.ZipFile(buffer, 'w') as archive:
        for path in sorted(files):
            member = zipfile.ZipInfo(path.relative_to(ROOT).as_posix())
            member.compress_type = zipfile.ZIP_DEFLATED
            archive.writestr(member, path.read_bytes())
    return buffer.getvalue()


if __name__ == '__main__':
    with TemporaryDirectory() as folder:
        work = Path(folder)
        shutil.copy(ROOT / 'paper/tex/certmachine.sty', work)
        shutil.copy(HERE / 'report.tex', work)
        (work / 'facts.tex').write_text(facts())
        date = datetime(2026, 12, 4, tzinfo=timezone.utc)
        env = dict(os.environ, SOURCE_DATE_EPOCH=str(int(date.timestamp())))
        subprocess.run(['tectonic', 'report.tex'], cwd=work, env=env, check=True)
        doc = PdfWriter(clone_from=PdfReader(work / 'report.pdf'))
        doc.add_attachment('recovered-replay.zip', attachment())
        doc.write(HERE / 'recovered-supervision.pdf')
