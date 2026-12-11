"""Red control 13, data half (DEV-PROTOCOL-R2 section 10): one byte changed in a file must be refused by its sha256.

Works on copies in a scratch folder given as argv[1]; the pinned files are not touched.
 (a) val-index.json with one byte changed: fmnist.val_index refuses it (sha256).
 (b) train-labels-idx1-ubyte.gz with one byte changed: fmnist.read_pinned refuses it (sha256).
 (c) the unchanged copies load (the control is not refusing everything).
 (d) a val-index.json with an index moved outside the training file (60000), re-hashed so the sha256 passes: the
     structural check refuses it.
Prints one line per case; exit 0 iff (a), (b) and (d) are refused and (c) loads.
"""

import os
import shutil
import sys

import fmnist


def flip(path, pos):
    with open(path, "rb") as f:
        b = bytearray(f.read())
    b[pos] ^= 0x01
    with open(path, "wb") as f:
        f.write(bytes(b))


def refused(fn):
    try:
        fn()
        return False, "loaded"
    except fmnist.DataRefused as e:
        return True, str(e)


def main():
    d = sys.argv[1]
    os.makedirs(d, exist_ok=True)
    vi, vs = os.path.join(d, "val-index.json"), os.path.join(d, "val-index.sha256")
    shutil.copy(fmnist.VAL_INDEX, vi)
    shutil.copy(fmnist.VAL_INDEX_SHA, vs)
    shutil.copy(os.path.join(fmnist.DATA, fmnist.TRAIN_LABELS), os.path.join(d, fmnist.TRAIN_LABELS))
    ok = True
    c_ok, c_why = refused(lambda: (fmnist.val_index(vi, vs), fmnist.read_pinned(fmnist.TRAIN_LABELS, d)))
    print("(c) unchanged copies:", "REFUSED " + c_why if c_ok else "load")
    ok &= not c_ok
    flip(vi, 1000)
    a_ok, a_why = refused(lambda: fmnist.val_index(vi, vs))
    print("(a) val-index.json, byte 1000 flipped:", ("REFUSED: " if a_ok else "NOT REFUSED: ") + a_why)
    ok &= a_ok
    flip(os.path.join(d, fmnist.TRAIN_LABELS), 5000)
    b_ok, b_why = refused(lambda: fmnist.read_pinned(fmnist.TRAIN_LABELS, d))
    print("(b) train labels, byte 5000 flipped:", ("REFUSED: " if b_ok else "NOT REFUSED: ") + b_why)
    ok &= b_ok
    import json
    obj = json.load(open(fmnist.VAL_INDEX))
    obj["validation"][-1] = 60000
    body = (json.dumps(obj, separators=(",", ":")) + "\n").encode()
    open(vi, "wb").write(body)
    open(vs, "w").write(fmnist.sha256_bytes(body) + "  val-index.json\n")
    d_ok, d_why = refused(lambda: fmnist.val_index(vi, vs))
    print("(d) index 60000 planted, re-hashed:", ("REFUSED: " if d_ok else "NOT REFUSED: ") + d_why)
    ok &= d_ok
    print("fired" if ok else "DID NOT FIRE")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
