import json,os,subprocess,sys
S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
R='/home/user/aureliamobile/.claude/worktrees/agent-a0e20ef8ef39bb33e'
it=json.load(open('inv.json'))
# build dirs: contain index.html and assets/
builds=set()
for root,ds,fs in os.walk(S):
    if 'assets' in ds and 'index.html' in fs: builds.add(os.path.relpath(root,S))
print('builds',sorted(builds))
cand=[i for i in it if i['status']=='save']
for i in cand:
    if any(i['path']==b or i['path'].startswith(b+'/') for b in builds if b!='.'):
        i['status']='regenerable'; i['how']='npm run build (vite output) at the commit of the request'; i.pop('sha256',None)
cand=[i for i in it if i['status']=='save']
p=subprocess.run(['git','hash-object','--stdin-paths'],input='\n'.join(S+'/'+i['path'] for i in cand),capture_output=True,text=True,cwd=R).stdout.split()
q=subprocess.run(['git','cat-file','--batch-check'],input='\n'.join(p),capture_output=True,text=True,cwd=R).stdout.splitlines()
for i,b,l in zip(cand,p,q):
    if 'missing' not in l: i['status']='in-git-history'; i['git_blob']=b; i['how']='git cat-file -p '+b
    elif 'note' in i: i['status']='in-repo'; i['repo_path']=i['note'].split(': ')[1]
json.dump(it,open('inv2.json','w'),indent=0)
from collections import Counter
c=Counter();s=Counter()
for i in it: c[i['status']]+=1; s[i['status']]+=i['size']
print(c,{k:v//2**20 for k,v in s.items()})
