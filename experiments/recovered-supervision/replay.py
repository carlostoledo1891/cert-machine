"""Reproduce archived measurements in a temporary directory."""
import argparse
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


def bounded(script, arguments):
    import mlx.core as mx
    mib = 1024 ** 2
    mx.set_cache_limit(16 * mib)
    mx.set_memory_limit(800 * mib)
    mx.set_wired_limit(64 * mib)
    sys.path.insert(0, str(script.parent))
    sys.argv = [str(script), *arguments]
    runpy.run_path(str(script), run_name='__main__')


def replay(rebuild_inputs, model, refit):
    with TemporaryDirectory(prefix='recovered-supervision-') as scratch:
        root = Path(scratch)
        for name in ('certs', 'corpus', 'environments'):
            (root / name).symlink_to(ROOT / name, target_is_directory=True)
        study = root / 'experiments' / HERE.name
        study.mkdir(parents=True)
        lock = json.loads((HERE / 'lock.json').read_text())
        files = [*lock['files'], 'lock.json', 'diagnostic.py', 'adapters.npz', 'fit.json',
                 'predictions.json', 'training-predictions.json']
        for name in files:
            shutil.copyfile(HERE / name, study / name)
        env = dict(os.environ, PYTHONDONTWRITEBYTECODE='1', OPENBLAS_NUM_THREADS='1',
                   VECLIB_MAXIMUM_THREADS='1', OMP_NUM_THREADS='1', MKL_NUM_THREADS='1',
                   PYTHONHASHSEED='0', HF_HUB_OFFLINE='1', TOKENIZERS_PARALLELISM='false')

        def run(script, *args, bounded_memory=False):
            command = [sys.executable]
            if bounded_memory:
                command += [str(HERE / 'replay.py'), '--worker']
            subprocess.run([*command, str(study / script), *args], cwd=root, env=env, check=True)

        def compare(*names):
            for name in names:
                if (study / name).read_bytes() != (HERE / name).read_bytes():
                    raise RuntimeError(f'Replay differs from archived {name}')
                print(f'Matched {name}', flush=True)

        if rebuild_inputs or refit:
            run('data.py', 'freeze')
            run('data.py', 'train')
            compare('fresh.json', 'labels.json')
        if model:
            run('student.py', 'predict', model, bounded_memory=True)
            run('diagnostic.py', '--generate', model, bounded_memory=True)
            compare('predictions.json', 'training-predictions.json')
        run('score.py')
        run('diagnostic.py')
        compare('results.json', 'diagnostic.json')
        if refit:
            run('student.py', 'train', model, bounded_memory=True)
            run('student.py', 'predict', model, bounded_memory=True)
            run('diagnostic.py', '--generate', model, bounded_memory=True)
            run('score.py')
            run('diagnostic.py')
            print('Independent refit ' + json.dumps(compare_refit(study), sort_keys=True), flush=True)


def compare_refit(study):
    import numpy as np
    def records(filename):
        return [json.loads((d / filename).read_bytes()) for d in (HERE, study)]

    before, after = records('fit.json')
    keys = ('seed', 'arm', 'examples', 'steps', 'target_tokens', 'nonpadding_tokens', 'order_sha256')
    assert [[r[k] for k in keys] for r in before['records']] == [[r[k] for k in keys] for r in after['records']]
    with np.load(HERE / 'adapters.npz') as a, np.load(study / 'adapters.npz') as b:
        assert set(a.files) == set(b.files)
        maximum = max(float(np.max(np.abs(a[k] - b[k]))) for k in a.files)
    changes = {}
    for name in ('predictions.json', 'training-predictions.json'):
        a, b = [r['answers'] for r in records(name)]
        assert a.keys() == b.keys() and all(a[t].keys() == b[t].keys() for t in a)
        changes[name] = sum(a[t][model] != b[t][model] for t in a for model in a[t])
    old, new = records('results.json')
    return dict(archive_sha256=before['adapters_sha256'], refit_sha256=after['adapters_sha256'],
                maximum_absolute_weight_change=maximum, changed_answer_strings=changes,
                refit_hits={arm:r['useful'] for arm,r in new['by_arm'].items()},
                primary_result_equal=all(old[k] == new[k] for k in ('delta_useful', 'delta_useful_ci')),
                fitted_arms_equal=old['by_arm'] == new['by_arm'])


if __name__ == '__main__':
    if sys.argv[1:2] == ['--worker']:
        bounded(Path(sys.argv[2]), sys.argv[3:])
    else:
        parser = argparse.ArgumentParser(description=__doc__)
        parser.add_argument('--inputs', action='store_true', help='also rebuild the labels and fresh problems')
        parser.add_argument('--model-dir', type=Path, help='regenerate from the archived adapters using the pinned MLX model')
        parser.add_argument('--refit', action='store_true', help='also refit the adapters and measure numerical drift')
        args = parser.parse_args()
        if args.refit and not args.model_dir:
            parser.error('--refit requires --model-dir')
        replay(args.inputs, str(args.model_dir.resolve()) if args.model_dir else None, args.refit)
