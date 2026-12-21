import re, sys
from collections import Counter

md = open('docs/briefs/EUGENE-CONTEXT.md').read()
start = md.index('## 0.')
end = md.index('\n## ', start + 5)
rows = []
for line in md[start:end].split('\n'):
    m = re.match(r'^\|\s*(A\d+)\s*\|(.*)\|(.*)\|(.*)\|\s*$', line)
    if m:
        rows.append((int(m.group(1)[1:]), m.group(1), m.group(2).strip(), m.group(3).strip(), m.group(4).strip()))
rows.sort()


def clean(s, n):
    s = s.replace('`', '').replace('**', '').replace('|', '/')
    s = re.sub(r"Eugene[’']s", 'the business owner’s', s)
    s = s.replace('Eugene', 'the business owner')
    s = re.sub(r"Hus+e?in[’']s", "a designer’s", s)
    s = re.sub(r'Hus+e?in', 'a designer', s)
    s = s.replace('Justine', 'the retreat host').replace('Deeksha', 'the pillars sheet')
    if len(s) > n:
        s = s[:n].rsplit(' ', 1)[0].rstrip(',;:.(') + ' …'
    return s


def cat(t):
    t = t.lower()
    if t.startswith('done'):
        return 'done'
    if re.match(r'(partial|partly|drafted)', t):
        return 'partial'
    if re.search(r'on staging|production', t):
        return 'on staging or production'
    if 'parked' in t:
        return 'parked'
    if re.search(r'waiting|needs permission', t):
        return 'waiting'
    if re.search(r'planned|agreed', t):
        return 'planned or agreed'
    if re.search(r'received|saved', t):
        return 'received'
    return 'open'


out = []
for n, i, a, f, s in rows:
    out.append(f'| {i} | {clean(a, 120)} | {clean(s, 210)} |')
open(sys.argv[1], 'w').write('\n'.join(out) + '\n')
print(len(rows), Counter(cat(r[4]) for r in rows))
