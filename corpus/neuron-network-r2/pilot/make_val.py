"""The validation split of network round 2 (PREREG-R2 draft, Data; the coordinator's way (a), 2026-12-11).

Rule, stated before it runs: read the TRAINING label file only (sha256-pinned, header checked). For each class
c = 0..9, take the training indices of class c in file order and draw
    random.Random(20261212 + c).sample(those indices, 500)
(Python 3.12's random module). The validation set is the union of the ten draws, sorted ascending: 5,000 indices into
train-images-idx3-ubyte.gz. Training uses the other 55,000 rows. No test file is opened.

Writes pilot/val-index.json and pilot/val-index.sha256 (its sha256). The time is passed in by the caller, read from
date -u in the same command (D9). Refuses to overwrite an existing val-index.json.
Usage: make_val.py <utc-time>
"""

import json
import os
import random
import sys

import fmnist

SPLIT_SEED = 20261212
PER_CLASS = 500


def main():
    now = sys.argv[1]
    if os.path.exists(fmnist.VAL_INDEX):
        sys.exit("val-index.json exists; a new split would be a new file, not an overwrite")
    labels = fmnist.train_labels()
    imgs = fmnist.train_images()                    # header and count check only (60,000 x 28 x 28)
    counts = [labels.count(c) for c in range(10)]
    val = []
    for c in range(10):
        idx_c = [i for i, v in enumerate(labels) if v == c]
        val.extend(random.Random(SPLIT_SEED + c).sample(idx_c, PER_CLASS))
    val.sort()
    assert len(set(val)) == 5000
    obj = {
        "what": "the validation split of network round 2: 5,000 indices (0-based rows) into the training file, "
                "stratified 500 per class; training uses the other 55,000 rows",
        "file": fmnist.TRAIN_IMAGES,
        "file_sha256": fmnist.pinned_sha(fmnist.TRAIN_IMAGES),
        "labels_file": fmnist.TRAIN_LABELS,
        "labels_file_sha256": fmnist.pinned_sha(fmnist.TRAIN_LABELS),
        "rule": "for c in 0..9: random.Random(20261212 + c).sample(training indices of class c in file order, 500); "
                "union sorted ascending (Python %d.%d.%d)" % sys.version_info[:3],
        "split_seed": SPLIT_SEED,
        "headers_checked": {"labels": "magic 2049, count 60000", "images": "magic 2051, count 60000, 28 x 28",
                            "image_bytes": len(imgs)},
        "train_class_counts": counts,
        "validation_class_counts": [sum(1 for i in val if labels[i] == c) for c in range(10)],
        "written": now,
        "validation": val,
    }
    body = (json.dumps(obj, separators=(",", ":")) + "\n").encode()
    with open(fmnist.VAL_INDEX, "wb") as f:
        f.write(body)
    h = fmnist.sha256_bytes(body)
    with open(fmnist.VAL_INDEX_SHA, "w") as f:
        f.write("%s  val-index.json\n" % h)
    print("val-index.json", h, "class counts", counts, obj["validation_class_counts"])


if __name__ == "__main__":
    main()
