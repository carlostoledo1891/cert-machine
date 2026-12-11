"""The confirmation's test images (DEV-PROTOCOL-R2 section 3), and the dry run's synthetic stand-ins. Standard library only.

Real mode: the two official files t10k-images-idx3-ubyte.gz and t10k-labels-idx1-ubyte.gz in corpus/neuron-network-r2/
data/, each checked against its sha256 in pilot/data-pins.json BEFORE a byte of it is decompressed. Nothing else is
read in real mode. This module is called on real files only by run_confirm.py after the seal guard has passed.

Dry mode (run_confirm.py dry): synthetic files written by the dry run into its own attempt folder, with their own pins
file. Dry mode refuses (a) any file whose name starts with "t10k", (b) any folder that is, or is inside, the real data
folder, and (c) the real pins file. So a dry run cannot open a test file, by construction.

Also: the order-file validator (red control 13's second half): an order is a permutation of 0..n-1, so a validation
index placed among the test indices (out of range, or a repeat) is refused.
"""
import gzip
import hashlib
import json
import os
import struct

HERE = os.path.dirname(os.path.abspath(__file__))
R2 = os.path.dirname(HERE)
REAL_DATA = os.path.join(R2, "data")
REAL_PINS = os.path.join(R2, "pilot", "data-pins.json")
REAL_IMAGES = "t10k-images-idx3-ubyte.gz"
REAL_LABELS = "t10k-labels-idx1-ubyte.gz"
N_TEST = 10000
DRY_IMAGES = "synthetic-images-idx3-ubyte.gz"
DRY_LABELS = "synthetic-labels-idx1-ubyte.gz"


class DataRefused(Exception):
    """REFUSED (data)."""


def sha256_bytes(b):
    return hashlib.sha256(b).hexdigest()


def _pins(path):
    with open(path) as f:
        return {e["file"]: e for e in json.load(f)["files"]}


def _inside(path, folder):
    p, d = os.path.realpath(path), os.path.realpath(folder)
    return p == d or p.startswith(d + os.sep)


def _read(data_dir, pins_path, name, dry):
    if dry:
        if name.startswith("t10k") or _inside(data_dir, REAL_DATA) or \
                os.path.realpath(pins_path) == os.path.realpath(REAL_PINS):
            raise DataRefused("dry mode reads synthetic files only, not " + name)
    else:
        if name not in (REAL_IMAGES, REAL_LABELS) or os.path.realpath(data_dir) != os.path.realpath(REAL_DATA) \
                or os.path.realpath(pins_path) != os.path.realpath(REAL_PINS):
            raise DataRefused("real mode reads the two pinned test files only")
    pins = _pins(pins_path)
    if name not in pins:
        raise DataRefused("no pin for " + name)
    with open(os.path.join(data_dir, name), "rb") as f:
        raw = f.read()
    got = sha256_bytes(raw)
    if got != pins[name]["sha256"]:
        raise DataRefused("sha256 mismatch for %s: %s, pinned %s" % (name, got, pins[name]["sha256"]))
    return raw


def load(data_dir, pins_path, dry, n_expected=None):
    """Returns {"pixels": bytes (n x 784, row-major), "labels": [int], "n": n, "raw_images": decompressed IDX bytes,
    "raw_labels": ..., "sha256": {...}} after every pin and header check."""
    iname, lname = (DRY_IMAGES, DRY_LABELS) if dry else (REAL_IMAGES, REAL_LABELS)
    n_expected = n_expected if dry else N_TEST
    gi = _read(data_dir, pins_path, iname, dry)
    gl = _read(data_dir, pins_path, lname, dry)
    bi, bl = gzip.decompress(gi), gzip.decompress(gl)
    magic, n, r, c = struct.unpack(">IIII", bi[:16])
    if magic != 2051 or r != 28 or c != 28 or len(bi) != 16 + n * 784 or (n_expected is not None and n != n_expected):
        raise DataRefused("image header: magic %d, count %d, %dx%d, length %d" % (magic, n, r, c, len(bi)))
    magic, m = struct.unpack(">II", bl[:8])
    if magic != 2049 or m != n or len(bl) != 8 + m:
        raise DataRefused("label header: magic %d, count %d, length %d" % (magic, m, len(bl)))
    labels = list(bl[8:])
    if any(v > 9 for v in labels):
        raise DataRefused("a label is outside 0..9")
    return {"pixels": bi[16:], "labels": labels, "n": n, "raw_images": bi, "raw_labels": bl,
            "sha256": {"images_gz": sha256_bytes(gi), "labels_gz": sha256_bytes(gl),
                       "images_raw": sha256_bytes(bi), "labels_raw": sha256_bytes(bl)},
            "files": [iname, lname]}


def write_synthetic(folder, pixel_rows, labels):
    """Dry run only: write synthetic IDX files (gzip, mtime 0) and their pins file. Returns the pins path."""
    if _inside(folder, REAL_DATA):
        raise DataRefused("synthetic files may not be written into the real data folder")
    os.makedirs(folder, exist_ok=True)
    n = len(pixel_rows)
    bi = struct.pack(">IIII", 2051, n, 28, 28) + b"".join(bytes(r) for r in pixel_rows)
    bl = struct.pack(">II", 2049, n) + bytes(labels)
    files = []
    for name, raw in ((DRY_IMAGES, bi), (DRY_LABELS, bl)):
        gz = gzip.compress(raw, mtime=0)
        with open(os.path.join(folder, name), "wb") as f:
            f.write(gz)
        files.append({"file": name, "role": "synthetic (dry run)", "bytes": len(gz), "sha256": sha256_bytes(gz)})
    pins = os.path.join(folder, "pins.json")
    with open(pins, "w") as f:
        json.dump({"what": "dry run: synthetic IDX files, not Fashion-MNIST", "files": files}, f, indent=1)
    return pins


def check_order(order, n):
    """Red control 13 (second half): the verification order must be a permutation of 0..n-1."""
    if not isinstance(order, list) or len(order) != n:
        raise DataRefused("order has %s entries, not %d" % (len(order) if isinstance(order, list) else "?", n))
    seen = set()
    for i in order:
        if not (isinstance(i, int) and not isinstance(i, bool) and 0 <= i < n):
            raise DataRefused("order entry %r is not a test index in 0..%d" % (i, n - 1))
        if i in seen:
            raise DataRefused("order entry %d repeats" % i)
        seen.add(i)
    return True
