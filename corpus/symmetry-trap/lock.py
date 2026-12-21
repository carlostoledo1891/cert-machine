"""Check local experiment commitments. Never refresh the lock during replay."""
import hashlib,json
from pathlib import Path
root=Path(__file__).resolve().parent
files=['PROTOCOL.md','bank.json','solve.py','cases.py','grade.py','certify.py','baseline.csv','budget.py']
def digests():
    return {f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in files}
def check():
    if digests()!=json.loads((root/'LOCK.json').read_text()):
        raise ValueError('experiment input changed')
