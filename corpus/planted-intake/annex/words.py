# Pin the words: for each claim, the spans of the revision's wikitext they come from, by start and end markers.
import json, hashlib, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import corpus
W = sys.argv[1].rstrip('/') + '/'  # the folder of fetched revisions (API JSON), not kept: re-fetch by oldid
FILES = {'Collatz_conjecture': 'Collatz_conjecture', '1729_(number)': '1729__number_', '2,147,483,647': '2_147_483_647',
         'Amicable_numbers': 'Amicable_numbers', 'Fermat_number': 'Fermat_number', 'Diophantine_quadruple': 'Diophantine_quadruple',
         'Pythagorean_triple': 'Pythagorean_triple', 'Abundant_number': 'Abundant_number', 'Twin_prime': 'Twin_prime'}
SPANS = {
 'C01': [('Consider the following operation', 'triple it and add one.'), ('Now form a sequence by performing', 'as the input at the next.'),
         ("The sequence for {{math|''n'' {{=}} 27}}", 'before descending to 1.')],
 'C02': [("'''1729''' is the [[natural number]]", 'preceding 1730.'), ('It is the first [[nontrivial]]', 'in two different ways.'),
         ('but Ramanujan remarked that', 'in two different ways".')],
 'C03': [('By 1772, [[Leonhard Euler]] had proven that', 'is a [[prime number|prime]].')],
 'C04': [("In [[mathematics]], '''amicable numbers'''", '(see also [[divisor function]]).'), ('The smallest pair of amicable numbers is', '[[284 (number)|284]]).')],
 'C05': [("In [[mathematics]], a '''Fermat number'''", 'is a [[non-negative]] integer.'), ('Indeed, the first five Fermat numbers', 'are easily shown to be prime.')],
 'C06': [("Fermat's conjecture was refuted by", '641 \\times 6700417 </math>')],
 'C07': [("In [[number theory]], a '''diophantine", 'j \\le m.</math>'), ('The first Diophantine quadruple was found by', '\\{1,3, 8, 120\\}.</math>')],
 'C08': [("A '''Pythagorean triple''' consists of", "= ''c''{{sup|2}}}}."), ("A '''primitive Pythagorean triple''' is one", 'larger than 1).'),
         ('There are 16 primitive Pythagorean triples of numbers up to 100:', '(65, 72, 97)')],
 'C09': [("In [[number theory]], an '''abundant number'''", 'is greater than the number.'), ('The smallest odd abundant number is 945.', '945.')],
 'C10': [("A '''twin prime''' is a [[prime number]]", '{{nobr|{{math|(41, 43)}}.}}'), ('The first several twin prime pairs are', '(137, 139), ...}}')],
 'C11': [('Consider the following operation', 'triple it and add one.'), ('the smallest {{mvar|k}} such that', "'''total stopping time''' of {{mvar|n}}."),
         ('The starting value having the largest total stopping time while being', 'which has 118 steps')],
 'C12': [("A '''twin prime''' is a [[prime number]]", 'another prime number'), ('Five is the only prime that belongs to two pairs', 'is a multiple of 6.')],
}
out = []
for c in corpus.CLAIMS:
    f = FILES[c['source']]
    page = json.load(open(W + f + '.json'))['query']['pages'][0]
    rev = page['revisions'][0]
    text = rev['slots']['main']['content']
    spans = []
    for a, b in SPANS[c['id']]:
        assert text.count(a) >= 1, (c['id'], a)
        i = text.index(a)
        j = text.index(b, i) + len(b)
        assert j - i < 2500, (c['id'], a, j - i)
        s = text[i:j]
        spans.append({'start': i, 'end': j, 'sha256': hashlib.sha256(s.encode()).hexdigest(), 'text': s})
    out.append({'id': c['id'], 'title': c['title'], 'page': page['title'], 'revid': rev['revid'], 'revisionTime': rev['timestamp'],
                'permalink': 'https://en.wikipedia.org/w/index.php?oldid=%d' % rev['revid'],
                'wikitextSha256': hashlib.sha256(text.encode()).hexdigest(), 'spans': spans, 'words': c['words']})
json.dump({'what': 'The words of the twelve claims: the spans of each pinned Wikipedia revision they come from, and the text shown to readers (cleaned by the desk: markup removed, omissions marked [...]).',
           'licence': 'The quoted text is from English Wikipedia, CC BY-SA 4.0; each span names its page and revision.',
           'claims': out}, open(sys.argv[2], 'w'), ensure_ascii=False, indent=1)
for o in out:
    print(o['id'], o['page'], o['revid'], [len(s['text']) for s in o['spans']])
