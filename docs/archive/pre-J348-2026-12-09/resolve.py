import re
R='/home/user/aureliamobile/.claude/worktrees/agent-a6df32b7145b50ae1/docs/'
pat=re.compile(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/web_app\n', re.S)

def resolve(path, fn):
    s=open(R+path).read()
    s=pat.sub(lambda m: fn(m.group(1), m.group(2)), s)
    assert '<<<<<<<' not in s
    open(R+path,'w').write(s)

# tables: theirs (U238/J327) first, then ours
for p in ['UPDATE-LOG.md','WORK-JOURNAL.md']:
    resolve(p, lambda o,t: t+o)
resolve('CHANGE-LOG.md', lambda o,t: o+t)

def ak(o,t):
    if 'Covers up to' in o: return o
    return o+t
resolve('AI-KNOWLEDGE.md', ak)

def ho(o,t):
    if 'State as of' in o:
        theirs_latest=[l for l in t.split('\n') if l.startswith('**Latest (J327')][0]
        before=theirs_latest.replace('**Latest (J327 / U238, 9 Dec, staging only):**','**Before that (J327 / U238, 9 Dec, staging only):**',1)
        return o.replace('**Before that (J326 / U237', before+'\n\n**Before that (J326 / U237',1)
    if 'Numbering as of' in o:
        return o.replace('AKP 3.0 better than before; ','AKP 3.0 better than before; U238/J327: Wellness simulator; ',1)
    return t+o
resolve('HANDOFF.md', ho)
print('ok')
