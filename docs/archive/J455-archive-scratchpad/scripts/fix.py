import json,shutil,os
S='/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad'
R='/home/user/aureliamobile/.claude/worktrees/agent-a0e20ef8ef39bb33e'
it=json.load(open('inv3.json'))
for i in it:
    if i['status']!='skipped': continue
    p=i['path']
    if p=='.pw': i['reason']='holds the site-lock password; never committed (a secret)'
    elif p.startswith('cnn/'): i['reason']='unzipped internals of docs/briefs/2026-12-03-pathatlas-cnn.xlsx (in the repo); regenerate with unzip'; i['status']='regenerable'; i['how']='unzip docs/briefs/2026-12-03-pathatlas-cnn.xlsx'
    elif p.endswith('.cpuprofile'): i['reason']='V8 CPU profiles from a one-off performance check (throwaway, machine-specific); rerun with node --cpu-prof'
    elif p in('vite.pid',) or p.endswith('.done'): i['reason']='process marker (pid / done flag), no content'
    else:
        rel='docs/archive/'+i['request']+'/'+p+('.txt' if not p.endswith('.mp4') else '')
        os.makedirs(os.path.dirname(R+'/'+rel),exist_ok=True); shutil.copy2(S+'/'+p,R+'/'+rel)
        i['status']='save'; i.pop('reason'); i['archived_as']=rel; i['archived_size']=os.path.getsize(R+'/'+rel)
json.dump(it,open('inv3.json','w'),indent=0)
