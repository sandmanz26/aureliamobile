import sys
R = sys.argv[1] + '/docs/'
def drop(p, prefix):
    L = open(R + p).read().split('\n')
    i = [k for k, l in enumerate(L) if l.startswith(prefix)]
    assert len(i) == 1, (p, prefix)
    del L[i[0]]
    open(R + p, 'w').write('\n'.join(L))
drop('AI-KNOWLEDGE.md', '**Covers up to J311**')
drop('HANDOFF.md', '**State as of J311 / U222**')
drop('HANDOFF.md', '**Numbering as of 8 Dec 2026:** last U = **U222**')
s = open(R + 'HANDOFF.md').read()
s = s.replace('last U = **U223**, last J = **J312** (U223/J312:', 'last U = **U223**, last J = **J312** (U222/J311: design v8 on staging (cards, simple copy, metric targets); U223/J312:', 1)
open(R + 'HANDOFF.md', 'w').write(s)
