import re
import sys
root = sys.argv[1]
PAT = re.compile(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/web_app\n', re.S)


def resolve(path, choose):
    p = root + '/' + path
    s = open(p).read()
    n = [0]

    def f(m):
        n[0] += 1
        return choose(n[0], m.group(1), m.group(2))
    s = PAT.sub(f, s)
    assert '<<<<<<<' not in s and '>>>>>>>' not in s, path
    open(p, 'w').write(s)


both_theirs_first = lambda i, ours, theirs: theirs + ours
both_ours_first = lambda i, ours, theirs: ours + theirs

resolve('docs/UPDATE-LOG.md', both_theirs_first)
resolve('docs/WORK-JOURNAL.md', both_theirs_first)
resolve('docs/CHANGE-LOG.md', lambda i, o, t: o + '\n' + t if not o.endswith('\n\n') else o + t)


def know(i, o, t):
    if i == 1:
        return o
    return o + t


resolve('docs/AI-KNOWLEDGE.md', know)


def handoff(i, o, t):
    if i == 1:
        # ours: State, Latest, Previous J318. theirs: State J319, Latest J319.
        theirs_latest = t[t.index('Latest (J319 / U230, 9 Dec):'):]
        theirs_prev = 'Previous ' + theirs_latest[len('Latest '):]
        k = o.index('Previous (J318 / U229')
        return o[:k] + theirs_prev.rstrip('\n') + '\n\n' + o[k:]
    if i == 2:
        return o.replace('AKP readiness on the Dashboard; ', 'AKP readiness on the Dashboard; U230/J319: v8 For you as a real 3-4 card stack; ', 1)
    return t + o


resolve('docs/HANDOFF.md', handoff)
