"""Fashion-MNIST TRAINING files only, for the pilot of DEV-PROTOCOL-R2 section 7 (pure Python: gzip, struct, hashlib).

Every file is checked against its sha256 in pilot/data-pins.json before a byte of it is decompressed. The two test
files (t10k-*) are refused by name and never opened here: the pilot reads no test image or label (protocol section 7,
"may not"). The validation split is pilot/val-index.json, checked against the sha256 in pilot/val-index.sha256.
"""

import gzip
import hashlib
import json
import os
import struct

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.normpath(os.path.join(HERE, "..", "data"))
PINS = os.path.join(HERE, "data-pins.json")
TRAIN_IMAGES = "train-images-idx3-ubyte.gz"
TRAIN_LABELS = "train-labels-idx1-ubyte.gz"
VAL_INDEX = os.path.join(HERE, "val-index.json")
VAL_INDEX_SHA = os.path.join(HERE, "val-index.sha256")
N_TRAIN = 60000


class DataRefused(Exception):
    """REFUSED (data): a file does not match its pin, or a header is not what the format says."""


def sha256_bytes(b):
    return hashlib.sha256(b).hexdigest()


def pinned_sha(name):
    with open(PINS) as f:
        pins = json.load(f)
    for e in pins["files"]:
        if e["file"] == name:
            return e["sha256"]
    raise DataRefused("no pin for " + name)


def read_pinned(name, data_dir=DATA):
    if name.startswith("t10k"):
        raise DataRefused("the pilot reads no test file: " + name)
    if name not in (TRAIN_IMAGES, TRAIN_LABELS):
        raise DataRefused("not a training file: " + name)
    with open(os.path.join(data_dir, name), "rb") as f:
        raw = f.read()
    got, want = sha256_bytes(raw), pinned_sha(name)
    if got != want:
        raise DataRefused("sha256 mismatch for %s: %s, pinned %s" % (name, got, want))
    return gzip.decompress(raw)


def train_labels(data_dir=DATA):
    b = read_pinned(TRAIN_LABELS, data_dir)
    magic, n = struct.unpack(">II", b[:8])
    if magic != 2049 or n != N_TRAIN or len(b) != 8 + n:
        raise DataRefused("label header: magic %d, count %d, length %d" % (magic, n, len(b)))
    labels = list(b[8:])
    if any(v > 9 for v in labels):
        raise DataRefused("a label is outside 0..9")
    return labels


def train_images(data_dir=DATA):
    """Returns (bytes of 60,000 x 784 pixels, row-major), header checked."""
    b = read_pinned(TRAIN_IMAGES, data_dir)
    magic, n, r, c = struct.unpack(">IIII", b[:16])
    if magic != 2051 or n != N_TRAIN or r != 28 or c != 28 or len(b) != 16 + n * 784:
        raise DataRefused("image header: magic %d, count %d, %dx%d, length %d" % (magic, n, r, c, len(b)))
    return b[16:]


def val_index(path=VAL_INDEX, sha_path=VAL_INDEX_SHA):
    with open(path, "rb") as f:
        raw = f.read()
    with open(sha_path) as f:
        want = f.read().split()[0]
    if sha256_bytes(raw) != want:
        raise DataRefused("sha256 mismatch for val-index.json")
    obj = json.loads(raw)
    idx = obj["validation"]
    if obj.get("file") != TRAIN_IMAGES or len(idx) != 5000 or len(set(idx)) != 5000 or \
            any(not (0 <= i < N_TRAIN) for i in idx) or idx != sorted(idx):
        raise DataRefused("val-index.json does not index 5,000 distinct sorted rows of the training file")
    return idx


def split(path=VAL_INDEX, sha_path=VAL_INDEX_SHA):
    """(training rows, validation rows): the 55,000 rows not in the index, in file order, and the 5,000."""
    va = val_index(path, sha_path)
    s = set(va)
    return [i for i in range(N_TRAIN) if i not in s], va
