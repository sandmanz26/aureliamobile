import json,os,shutil,subprocess,gzip
from concurrent.futures import ThreadPoolExecutor
S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
R='/home/user/aureliamobile/.claude/worktrees/agent-a0e20ef8ef39bb33e'
it=json.load(open('inv2.json'))
def do(i):
    src=S+'/'+i['path']; rel='docs/archive/'+i['request']+'/'+i['path']
    b,e=os.path.splitext(rel); e=e.lower()
    if e=='.png': rel=b+'.webp'
    elif e=='.json' and i['size']>1<<20: rel=rel+'.gz'
    dst=R+'/'+rel; os.makedirs(os.path.dirname(dst),exist_ok=True)
    if e=='.png':
        r=subprocess.run(['convert',src,'-quality','80','-define','webp:method=4',dst],capture_output=True)
        if r.returncode: shutil.copy2(src,dst[:-5]+'.png'); rel=rel[:-5]+'.png'
    elif rel.endswith('.gz'):
        with open(src,'rb') as f, gzip.open(dst,'wb',9) as g: shutil.copyfileobj(f,g)
    else: shutil.copy2(src,dst)
    i['archived_as']=rel; i['archived_size']=os.path.getsize(R+'/'+rel)
todo=[i for i in it if i['status']=='save']
with ThreadPoolExecutor(8) as ex: list(ex.map(do,todo))
json.dump(it,open('inv3.json','w'),indent=0)
print(len(todo),sum(i['archived_size'] for i in todo)//2**20,'MB')
