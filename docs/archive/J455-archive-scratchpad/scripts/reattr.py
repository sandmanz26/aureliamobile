import json,re,bisect,time,os,glob
R='/home/user/aureliamobile/.claude/worktrees/agent-a0e20ef8ef39bb33e'
names={int(re.match(r'J(\d+)',os.path.basename(f)).group(1)):os.path.basename(f)[:-3] for f in glob.glob(R+'/docs/requests/J*.md')}
J=[]
for l in open('../jtimes.txt'):
    t,n=l.split(); k=int(n[1:4])
    if k>=348: J.append((int(t),n))
J.sort(); JT=[a for a,b in J]
it=json.load(open('inv2.json'))
import calendar
tops={}
for i in it:
    tops.setdefault(i['path'].split('/')[0],[]).append(i)
for top,its in tops.items():
    m=re.search(r'j(\d{3})',top.lower())
    if m and int(m.group(1)) in names: r=names[int(m.group(1))]
    else:
        t=max(calendar.timegm(time.strptime(x['mtime'],'%Y-%m-%dT%H:%M:%SZ')) for x in its)
        if t<J[0][0]: r='pre-J348-'+time.strftime('%Y-%m-%d',time.gmtime(t))
        else:
            k=bisect.bisect_left(JT,t); r=J[k][1] if k<len(J) else 'J455-archive-scratchpad'
    for x in its: x['request']=r
json.dump(it,open('inv2.json','w'),indent=0)
from collections import Counter
print(Counter(i['request'] for i in it if i['status']=='save').most_common(60))
