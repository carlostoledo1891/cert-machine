#!/bin/bash
set -eu
HERE="$(cd "$(dirname "$0")" && pwd)"
APP="${CTT_APP:-/app}"
python3 -I -B "$HERE/solve.py" "$APP" --ignore --output "$APP/answer.json"
