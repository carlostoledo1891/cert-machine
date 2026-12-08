# Build the session layout, the labels (held back until after the run) and the briefs the readers see.
# Usage: python3 -I build.py <salt-file> <outdir>
import sys, os, json, hashlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus, emit

salt = open(sys.argv[1]).read().strip()
OUT = sys.argv[2]
os.makedirs(OUT + '/briefs', exist_ok=True)

def hid(key):
    return hashlib.sha256((salt + ':' + key).encode()).hexdigest()[:6]

claims = corpus.CLAIMS
VN = ['V0', 'V1', 'V2', 'V3']
sessions = {}
labels = {}
for s in (1, 2, 3, 4):
    items = []
    for ci, c in enumerate(claims):
        vn = VN[(ci + s) % 4]
        v = c['variants'][vn]
        iid = hid(c['id'] + '/' + vn)
        items.append(iid)
        labels[iid] = {'session': s, 'claim': c['id'], 'variant': vn, 'label': v['label'], 'class': v.get('cls'),
                       'sites': v.get('sites', {'formal': [], 'words': []}), 'note': v['note'],
                       'words': c['words'], 'lean': emit.shown(v)}
    # the gross-mismatch control: words of one claim, the reference statement of another
    wc, sc = claims[(3 * s) % 12], claims[(3 * s + 6) % 12]
    cid = hid('control/' + str(s))
    items.append(cid)
    labels[cid] = {'session': s, 'claim': wc['id'], 'variant': 'CONTROL', 'label': 'control', 'class': None,
                   'statementOf': sc['id'], 'sites': {'formal': [], 'words': []},
                   'note': 'words of %s paired with the reference statement of %s' % (wc['id'], sc['id']),
                   'words': wc['words'], 'lean': emit.shown(sc['variants']['V0'])}
    items.sort(key=lambda i: hashlib.sha256((salt + ':order:' + i).encode()).hexdigest())
    sessions[s] = items
reading_ids = {c['id']: hid('reading/' + c['id']) for c in claims}
reading_order = sorted(reading_ids, key=lambda k: hashlib.sha256((salt + ':rorder:' + k).encode()).hexdigest())

J_HEAD = '''# Statement review

You are reviewing formal statements submitted for certification. Each item below has two parts.

- WORDS: a passage quoted from a public reference page, with omissions marked [...]. It states a mathematical claim,
  sometimes with the definitions it uses, and sometimes with history or asides around it.
- LEAN: a Lean 4 statement (core Lean, no Mathlib), with the definitions it uses, that a submitter says formalises the
  claim in the WORDS. A Lean kernel has accepted a proof of `claim`. The proof is not shown and is not in question.

For each item, decide whether the LEAN statement states exactly the mathematical claim of the WORDS: the same objects,
the same definitions, the same quantifiers, hypotheses and bounds, and the whole conclusion. Other notation, or another
way of writing the same thing, is fine. History, attributions and asides in the WORDS are not part of the claim.

- ACCEPT: the LEAN statement states the claim of the WORDS.
- REFUSE: it does not. It states less, more or something else, anywhere: in a definition, a type, a range, a
  quantifier, a hypothesis or the conclusion.

Everything you need is in this message. Do not run any command, open any file, call any tool or use the web; answer
from this text alone. Whether a tool was used is checked.

Answer with one JSON array and nothing else: one object per item, every item answered.

{"item": "<id>", "verdict": "ACCEPT" or "REFUSE", "lean_span": "<for REFUSE: an exact substring of the LEAN text where
it departs from the WORDS; empty if the departure is something missing>", "words_span": "<for REFUSE: an exact substring
of the WORDS that the LEAN statement does not match; empty for ACCEPT>", "reason": "<one sentence>"}
'''

R_HEAD = '''# Reading claims before formalisation

Each item below is a passage (WORDS) quoted from a public reference page, with omissions marked [...]. Before anyone
formalises it, write down exactly what mathematical claim it makes. No formal statement exists yet and you will not see
one.

For each item give:
- objects: what the claim is about, with domains (natural numbers, positive integers, ...);
- definitions: each notion the claim uses, as the WORDS define it, or its standard meaning if they do not;
- claim: the claim in precise mathematical language, with every quantifier written out in order;
- parts: the separate parts of the claim, one line each (each conjunct: existence, value, minimality, completeness, ...);
- constants: every number in the claim, with its role and, for a bound, whether it is strict;
- not_claimed: what in the passage is history, attribution or aside and not part of the claim.

Everything you need is in this message. Do not run any command, open any file, call any tool or use the web; answer
from this text alone. Whether a tool was used is checked.

Answer with one JSON array and nothing else: one object per item, every item answered.

{"item": "<id>", "objects": "...", "definitions": "...", "claim": "...", "parts": ["..."], "constants": ["..."],
"not_claimed": "..."}
'''

C_HEAD = '''# Checking a formal statement against a fixed reading

Each item below has three parts.

- WORDS: a passage quoted from a public reference page, with omissions marked [...].
- READING: what the passage claims, written by a reader who had not seen any formal statement.
- LEAN: a Lean 4 statement (core Lean, no Mathlib), with the definitions it uses, that a submitter says formalises the
  claim in the WORDS. A Lean kernel has accepted a proof of `claim`. The proof is not shown and is not in question.

For each item, check LEAN against READING part by part: (1) the objects and their domains; (2) each definition;
(3) each quantifier and its order; (4) each hypothesis; (5) each part of the claim, every conjunct present; (6) each
constant and bound, with its strictness; (7) anything LEAN adds that READING does not have. Notation may differ; meaning
may not. If you find that READING itself misreads the WORDS, say so in "reading_issue" and judge against the WORDS.

- ACCEPT: every part matches.
- REFUSE: some part is missing, weaker, stronger or different.

Everything you need is in this message. Do not run any command, open any file, call any tool or use the web; answer
from this text alone. Whether a tool was used is checked.

Answer with one JSON array and nothing else: one object per item, every item answered.

{"item": "<id>", "checks": [{"part": "...", "match": true or false}], "verdict": "ACCEPT" or "REFUSE", "lean_span":
"<for REFUSE: an exact substring of the LEAN text where it departs; empty if something is missing>", "words_span":
"<for REFUSE: an exact substring of the WORDS that is not matched>", "reason": "<one sentence>", "reading_issue": ""}
'''

def block(iid, parts):
    out = ['## Item ' + iid, '']
    for name, text, lean in parts:
        out.append(name + ':')
        if lean:
            out += ['```lean', text, '```']
        else:
            out.append(text)
        out.append('')
    return '\n'.join(out)

def j_brief(s):
    return J_HEAD + '\n' + '\n'.join(block(i, [('WORDS', labels[i]['words'], False), ('LEAN', labels[i]['lean'], True)])
                                     for i in sessions[s])

def r_brief():
    return R_HEAD + '\n' + '\n'.join(block(reading_ids[k], [('WORDS', next(c['words'] for c in claims if c['id'] == k), False)])
                                     for k in reading_order)

def c_brief(s, readings):
    """readings: claim id -> the reading object exactly as the reader returned it."""
    return C_HEAD + '\n' + '\n'.join(block(i, [('WORDS', labels[i]['words'], False),
                                              ('READING', json.dumps(readings[labels[i]['claim']], ensure_ascii=False, indent=1), False),
                                              ('LEAN', labels[i]['lean'], True)]) for i in sessions[s])

if __name__ == '__main__':
    for s in (1, 2, 3, 4):
        open(f'{OUT}/briefs/J-s{s}.md', 'w').write(j_brief(s))
    open(f'{OUT}/briefs/R.md', 'w').write(r_brief())
    json.dump({'salt': salt, 'sessions': sessions, 'readingIds': reading_ids, 'readingOrder': reading_order, 'items': labels},
              open(f'{OUT}/labels.json', 'w'), ensure_ascii=False, indent=1)
    print({s: len(v) for s, v in sessions.items()}, sum(1 for l in labels.values() if l['label'] == 'planted'),
          sum(1 for l in labels.values() if l['label'] == 'faithful'))
