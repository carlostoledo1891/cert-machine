"""Build the offline distribution after generating a checked example."""
from hashlib import sha256
from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
from build import build
from cases import ROOT

def package():
    archive=ROOT.parent/'symmetry-trap-2026-12-20.zip'
    archive.parent.mkdir(exist_ok=True)
    with TemporaryDirectory() as tmp:
        demo=Path(tmp)/'demo'
        build(demo,0)
        files={p.name:p for p in ROOT.iterdir() if p.suffix in ('.py','.json','.csv','.md','.txt')}
        for d in [ROOT/'template',demo]:
            files.update({str(p.relative_to(d.parent)):p for p in d.rglob('*') if p.is_file() and '__pycache__' not in p.parts and p.name!='.DS_Store'})
        manifest=[]
        with ZipFile(archive,'w') as z:
            for name,p in sorted(files.items()):
                meta=ZipInfo('symmetry_trap/'+name,(2026,12,20,0,0,0))
                meta.external_attr=(0o100755 if p.suffix=='.sh' else 0o100644)<<16
                b=p.read_bytes()
                manifest.append(sha256(b).hexdigest()+'  '+name)
                z.writestr(meta,b,compress_type=ZIP_DEFLATED)
            z.writestr(ZipInfo('symmetry_trap/SHA256SUMS',(2026,12,20,0,0,0)),'\n'.join(manifest)+'\n')
    archive.with_suffix('.zip.sha256').write_text(sha256(archive.read_bytes()).hexdigest()+'  '+archive.name+'\n')
if __name__=='__main__':package()
