R = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/'
p = R + 'docs/HANDOFF.md'
lines = open(p).read().split('\n')
out = []
theirs_num = None
for l in lines:
    if l.startswith('**State as of J304 / U217**'):
        continue
    if l.startswith('**Numbering as of 5 Dec 2026:** last U = **U217**'):
        theirs_num = l
        continue
    out.append(l)
s = '\n'.join(out)
mine_start = '**Numbering as of 5 Dec 2026:** last U = **U218**, last J = **J305** ('
i = s.index(mine_start)
j = s.index('\n', i)
head = '**Numbering as of 5 Dec 2026:** last U = **U217**, last J = **J304** ('
assert theirs_num.startswith(head)
new = mine_start + 'U218/J305: AKP Explorer on staging (A37); ' + theirs_num[len(head):]
s = s[:i] + new + s[j:]
open(p, 'w').write(s)
p = R + 'docs/AI-KNOWLEDGE.md'
s = open(p).read().replace('**Covers up to J304** · updated 5 Dec 2026\n', '', 1)
open(p, 'w').write(s)
