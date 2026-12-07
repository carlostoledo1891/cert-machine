"""Package the public synthetic study with fixed metadata and a member manifest."""
import hashlib
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent
FILES = ("README.md", "PROTOCOL.md", "study.py", "decider.js", "agent_batch.py",
         "summary.json", "cases.jsonl", "model-pin.json", "model-result.json",
         "model-replies.json", "model-runtime.json", "instrument.js", "package.py")


def package():
    contents = {name: (ROOT / name).read_bytes() for name in FILES}
    manifest = [f"{hashlib.sha256(data).hexdigest()}  {name}\n"
                for name, data in sorted(contents.items())]
    contents["SHA256SUMS"] = "".join(manifest).encode()
    with zipfile.ZipFile(ROOT / "release-v1.zip", "w") as archive:
        for name, data in sorted(contents.items()):
            info = zipfile.ZipInfo(name, date_time=(2026, 12, 7, 0, 0, 0))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)


if __name__ == "__main__":
    package()
