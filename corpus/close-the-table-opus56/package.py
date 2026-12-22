"""Build close-the-table-2026-12-22.zip: 19f and its independent checker unchanged, plus the Opus 5.6 runs."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED
from hashlib import sha256
here = Path(__file__).resolve().parent; corpus = here.parent; out = corpus / 'close-the-table-2026-12-22.zip'
files = [(corpus / 'close-the-table-2026-12-19f.zip', 'close-the-table-2026-12-19f.zip'), (corpus / 'close-the-table-review/recheck.py', 'recheck.py')]
files += [(f, 'opus56/' + f.relative_to(here).as_posix()) for f in sorted(here.rglob('*')) if f.is_file() and '__pycache__' not in f.parts and f.name not in ('.DS_Store', 'package.py')]
with ZipFile(out, 'w') as z:
    for f, name in files: z.writestr(ZipInfo(name, (2026, 12, 22, 0, 0, 0)), f.read_bytes(), compress_type=ZIP_DEFLATED)
out.with_suffix('.zip.sha256').write_text(sha256(out.read_bytes()).hexdigest() + '  ' + out.name + '\n')
