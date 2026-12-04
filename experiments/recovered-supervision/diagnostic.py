"""Post-hoc check of ordering and in-sample generation with the sealed adapters."""
import argparse
from collections import Counter
import json
from pathlib import Path

from data import HERE, api, check_pairs, endpoints, hash_bytes, save, verify


def read(name):
    return json.loads((HERE / name).read_text())


def generate(model_directory):
    import mlx.core as mx
    import numpy as np
    from student import ARMS, Decoder, RANK, SEEDS, verify_lock

    lock = verify_lock()
    dec = Decoder(model_directory, lock)
    fit = read('fit.json')
    assert hash_bytes((HERE / 'adapters.npz').read_bytes()) == fit['adapters_sha256']
    heads = [('base', mx.zeros((dec.w.shape[1], RANK)), mx.zeros((RANK, 10)))]
    with np.load(HERE / 'adapters.npz', allow_pickle=False) as weights:
        for seed in SEEDS:
            for arm in ARMS:
                name = f'{arm}_{seed}'
                heads.append((name, mx.array(weights[name + '_a']), mx.array(weights[name + '_b'])))
    save(HERE / 'training-predictions.json', dict(adapters_sha256=fit['adapters_sha256'],
         labels_sha256=lock['files']['labels.json'], answers=dec.generate(api.heldout(), heads)))


def describe(tasks, record, labels=None):
    assert set(record['answers']) == {t['id'] for t in tasks}
    results = {}
    pairs = {}
    for task in tasks:
        tid = task['id']
        for name, digits in record['answers'][tid].items():
            arm = name.split('_')[0]
            counts = results.setdefault(arm, Counter())
            counts['attempts'] += 1
            lo, hi = endpoints(task, digits)
            pairs[tid, lo, hi] = (task, lo, hi)
            grade = verify(task, lo, hi)
            counts['useful'] += int(grade['progress'] > 0)
            counts['equal'] += int(digits[:4] == digits[4:])
            counts['reversed'] += int(digits[:4] > digits[4:])
            counts['ordered'] += int(digits[:4] < digits[4:])
            if labels and arm != 'base':
                row = labels[tid]
                other = (row['recovered'] if arm == 'mixed' else None) or row['alternate']
                counts['matched_either_training_label'] += int(digits in
                    (row['shared']['digits'], other['digits']))
    for c in results.values():
        assert c['equal'] + c['reversed'] + c['ordered'] == c['attempts']
    return dict(by_arm=results, distinct_grades_checked=check_pairs(pairs.values()))


def summarize():
    labels = {r['task']: r for r in read('labels.json')['rows']}
    train = read('training-predictions.json')
    fresh = read('predictions.json')
    assert train['adapters_sha256'] == fresh['adapters_sha256'] == read('fit.json')['adapters_sha256']
    assert train['labels_sha256'] == hash_bytes((HERE / 'labels.json').read_bytes())
    train_summary = describe(api.heldout(), train, labels)
    fresh_summary = describe(read('fresh.json'), fresh)
    for arm, data in read('results.json')['by_arm'].items():
        counts = fresh_summary['by_arm'][arm]
        assert counts['useful'] == data['useful']
        assert counts['equal'] + counts['reversed'] == data['statuses']['MALFORMED']
    save(HERE / 'diagnostic.json', dict(training=train_summary, fresh=fresh_summary,
         training_predictions_sha256=hash_bytes((HERE / 'training-predictions.json').read_bytes()),
         predictions_sha256=hash_bytes((HERE / 'predictions.json').read_bytes())))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--generate', type=Path, metavar='MODEL_DIR')
    args = parser.parse_args()
    if args.generate:
        generate(args.generate)
    else:
        summarize()
