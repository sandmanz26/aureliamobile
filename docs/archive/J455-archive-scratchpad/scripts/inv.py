import os,hashlib,json,subprocess,sys,bisect,time
S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
R='/home/user/aureliamobile/.claude/worktrees/agent-a0e20ef8ef39bb33e'
def h(p):
    d=hashlib.sha256()
    with open(p,'rb') as f:
        for c in iter(lambda:f.read(1<<20),b''): d.update(c)
    return d.hexdigest()
repo={}; stems={}
for f in subprocess.check_output(['git','ls-files','-z'],cwd=R).decode().split('\0'):
    p=os.path.join(R,f)
    if f and os.path.isfile(p) and not os.path.islink(p):
        try: repo.setdefault(h(p),f)
        except: pass
        stems.setdefault(os.path.splitext(os.path.basename(f))[0],f)
J=[l.split(' ',1) for l in open(os.path.dirname(S)+'/jtimes.txt').read().split('\n') if l]
JT=[int(a) for a,b in J]; JN=[b for a,b in J]
def jfor(t):
    i=bisect.bisect_left(JT,t)
    return JN[i] if i<len(JN) else 'J455-archive-scratchpad'
WHOLE_REGEN={'j422-clean':'git worktree of web_app at the J422 commit (git archive <commit>)','pg':'checkout of web_app (git worktree add)','idx':'checkout of web_app (git worktree add)','j422-dist':'npm run build at the J422 commit','dist':'npm run build','si':'npm pack simple-icons@16.39.0','__pycache__':'python bytecode, regenerated on import'}
SAVE_EXT={'.png','.jpg','.jpeg','.webp','.pdf','.html','.css','.mjs','.py','.sh','.json','.csv','.md','.txt','.log','.ts','.tsx','.svg','.gif','.cjs','.js','.tsv','.patch','.diff'}
def regen(rel):
    parts=rel.split('/')
    if parts[0] in WHOLE_REGEN: return WHOLE_REGEN[parts[0]]
    for s in parts[:-1]:
        if s.startswith('dist') : return 'npm run build (vite output) at the commit of the request'
        if s in ('node_modules','.vite','.cache','test-results','playwright-report'): return 'npm install / tool cache'
        if s=='__pycache__': return 'python bytecode'
    if len(parts)>2 and parts[1]=='app' and parts[0] in('pgsite','pglook'): return 'npm run build (vite output) copied into the playground'
    if rel.endswith(('.tgz','trace.zip')): return 'npm pack / Playwright trace, rerun the script'
    return None
items=[];seen={}
tops={}
for root,ds,fs in os.walk(S):
    ds.sort()
    for n in sorted(fs):
        p=os.path.join(root,n); rel=os.path.relpath(p,S)
        if os.path.islink(p): continue
        sz=os.path.getsize(p); mt=int(os.path.getmtime(p))
        top=rel.split('/')[0]
        it={'path':rel,'size':sz,'mtime':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime(mt)),'_mt':mt}
        r=regen(rel)
        if r: it.update(status='regenerable',how=r)
        else:
            hh=h(p); it['sha256']=hh
            ext=os.path.splitext(n)[1].lower()
            if hh in repo: it.update(status='in-repo',repo_path=repo[hh])
            elif hh in seen: it.update(status='duplicate',of=seen[hh])
            elif ext not in SAVE_EXT: it.update(status='skipped',reason='not a document/image/script type ('+ext+')')
            else:
                seen[hh]=rel; it['status']='save'
                st=os.path.splitext(n)[0]
                if ext in('.png','.jpg','.jpeg') and st in stems and stems[st].endswith('.webp'): it['note']='a WebP of the same name is in the repo: '+stems[st]
        items.append(it); tops.setdefault(top,[]).append(it)
for top,its in tops.items():
    if len(its)==1 and its[0]['path']==top: j=jfor(its[0]['_mt'])
    else: j=jfor(max(i['_mt'] for i in its))
    for i in its: i['request']=j
for i in items: del i['_mt']
json.dump(items,open(sys.argv[1],'w'),indent=0)
from collections import Counter
c=Counter();s=Counter()
for i in items: c[i['status']]+=1; s[i['status']]+=i['size']
print(c,{k:v//1048576 for k,v in s.items()})
