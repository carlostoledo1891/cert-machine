#!/usr/bin/env python3
"""G-SRC: re-hash every entry of LeanCode/MODULES.tsv of lukasliehr/Grad-Conjecture at the pinned commit (our script;
their check_sources.py is not run), and re-observe issue #1's stale-surface finding by our own diff.
Usage: g_src.py CLONE_DIR"""
import sys, os, json, hashlib, subprocess, time, difflib
root = sys.argv[1]
head = subprocess.run(['git', '-C', root, 'rev-parse', 'HEAD'], capture_output=True, text=True).stdout.strip()
rows = [l.rstrip('\n').split('\t') for l in open(os.path.join(root, 'LeanCode', 'MODULES.tsv'))][1:]
bad, missing = [], []
for mod, path, h in rows:
    p = os.path.join(root, path)
    if not os.path.exists(p): missing.append(path); continue
    if hashlib.sha256(open(p, 'rb').read()).hexdigest() != h: bad.append(path)
lean_files = subprocess.run(['git', '-C', root, 'ls-files', '*.lean'], capture_output=True, text=True).stdout.split()
listed = {r[1] for r in rows}
unlisted = [f for f in lean_files if f not in listed]
# issue #1 (1): Showcase.lean after the documented renames vs the committed Comparator/Showcase_DefinitionSurface.lean
show = open(os.path.join(root, 'Showcase.lean')).read()
ren = show.replace('Grad.Showcase', 'Grad.ShowcaseSurface.Public').replace('Grad.MainTarget', 'Grad.ShowcaseSurface.MainTarget')
surf = open(os.path.join(root, 'Comparator', 'Showcase_DefinitionSurface.lean')).read()
diff = list(difflib.unified_diff(surf.splitlines(), ren.splitlines(), 'Showcase_DefinitionSurface.lean', 'Showcase.lean(renamed)', lineterm='', n=0))
def is_comment_line(l):
    t = l[1:].strip()
    return t == '' or t.startswith('--') or t.startswith('/-') or t.startswith('-/') or not any(ch in t for ch in ':=') or t.endswith('-/')
changed = [l for l in diff if (l.startswith('+') or l.startswith('-')) and not l.startswith('+++') and not l.startswith('---')]
rec = {'G-SRC': {'head': head, 'modules_listed': len(rows), 'hash_mismatches': bad, 'missing': missing,
       'lean_files_in_repo': len(lean_files), 'lean_files_not_in_MODULES': unlisted,
       'all_listed_hashes_match': not bad and not missing},
       'issue1_surface_diff': {'changed_lines': len(changed), 'diff': diff}}
rec['finished_utc'] = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())
json.dump(rec, sys.stdout, indent=1); print()
