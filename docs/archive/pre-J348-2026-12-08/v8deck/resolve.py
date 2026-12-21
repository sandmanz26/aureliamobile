import re, sys
R = sys.argv[1]
MY = 'v8 "For you" is a fanned deck of collectible flip cards on a dark grain panel and "Your journey" follows the Wrapped reference (grain bands, huge number, Next ↓, Share this story), staging only; roast and gaps in `docs/research/v8-wrapped-roast.md`.'
pat = re.compile(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/web_app\n', re.S)

def fix(ours, theirs):
    if 'Covers up to' in ours:
        return ours
    if 'State as of' in ours:
        state = ours.split('\n')[0]
        tl = [l for l in theirs.split('\n') if l.startswith('Latest (')][0]
        return f"{state}\n\nLatest (J317 / U228, 8 Dec): {MY} Before that {tl[len('Latest '):]}\n"
    if 'Numbering as of' in ours:
        return theirs.replace('last U = **U227**, last J = **J316** (', 'last U = **U228**, last J = **J317** (U228/J317: v8 For you as collectible flip cards, Wrapped-style story; ')
    if ours.startswith('### '):
        return ours + theirs
    return theirs + ours

for p in ['AI-KNOWLEDGE.md', 'CHANGE-LOG.md', 'HANDOFF.md', 'UPDATE-LOG.md', 'WORK-JOURNAL.md']:
    f = f'{R}/docs/{p}'
    s = open(f).read()
    s = pat.sub(lambda m: fix(m.group(1), m.group(2)), s)
    assert '<<<<<<<' not in s and '>>>>>>>' not in s, p
    open(f, 'w').write(s)
