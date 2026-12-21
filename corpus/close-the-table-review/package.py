"""Keep 19f unchanged inside the independent replay."""
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from hashlib import sha256
here=Path(__file__).resolve().parent
root=here.parents[1]
src=root/'corpus/close-the-table-2026-12-19f.zip'
out=root/'corpus/close-the-table-2026-12-20.zip'
with ZipFile(out, 'w') as z:
    for f in [src, here/'recheck.py']:
        z.writestr(ZipInfo(f.name,(2026,12,20,0,0,0)),f.read_bytes(),compress_type=ZIP_DEFLATED)
out.with_suffix('.zip.sha256').write_text(sha256(out.read_bytes()).hexdigest()+'  '+out.name+'\n')
