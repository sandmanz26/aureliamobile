import json,os,collections
R='/home/user/aureliamobile/.claude/worktrees/agent-a0e20ef8ef39bb33e/docs/archive'
it=json.load(open('inv3.json'))
files=[];regen=collections.OrderedDict()
for i in it:
    if i['status']=='regenerable':
        p=i['path'].split('/'); key='/'.join(p[:2]) if len(p)>2 else p[0]
        # group at the build root level
        for d in ('dist','dist-prod','prod','app','node_modules','assets'):
            if d in p[:-1]: key='/'.join(p[:p.index(d)+1]); break
        g=regen.setdefault(key,{'folder':key,'files':0,'bytes':0,'how':i['how'],'request':i['request']}); g['files']+=1; g['bytes']+=i['size']
    else:
        files.append({k:i[k] for k in ('path','size','mtime','status','request','sha256','repo_path','of','git_blob','how','reason','archived_as','archived_size') if k in i})
tot=collections.Counter();cnt=collections.Counter()
for i in it: tot[i['status']]+=i['size']; cnt[i['status']]+=1
summ={'scratchpad':'session scratchpad of the 2026-12 work (path not stable; it is cleared with the session)','inventoried':'2026-12-21 (J455 / U348)','totals':{k:{'files':cnt[k],'bytes':tot[k]} for k in cnt},'archived_bytes':sum(f.get('archived_size',0) for f in files)}
json.dump({'summary':summ,'files':files,'regenerable_groups':list(regen.values())},open(R+'/inventory.json','w'),indent=1)
# per top folder table
tops=collections.OrderedDict()
for i in it:
    t=i['path'].split('/')[0] if '/' in i['path'] else '(loose files)'
    g=tops.setdefault(t,collections.Counter()); g['n']+=1; g['b']+=i['size']; g[i['status']]+=1
    g.setdefault('req',set()) if False else None
    tops.setdefault(t+'#req',set()).add(i['request'])
    if i.get('archived_size'): g['ab']+=i['archived_size']
def mb(b): return f"{b/2**20:.1f}"
L=[]
L.append('| Folder | Files | Size MB | Saved (MB in repo) | Already in repo | In git history | Regenerable | Duplicate | Skipped | Request(s) |')
L.append('| --- | --: | --: | --: | --: | --: | --: | --: | --: | --- |')
for t,g in tops.items():
    if t.endswith('#req'): continue
    rq=sorted(tops[t+'#req']); rq=', '.join(rq) if len(rq)<=3 else f"{len(rq)} requests by date, see inventory.json"
    L.append(f"| `{t}` | {g['n']} | {mb(g['b'])} | {g['save']} ({mb(g['ab'])}) | {g['in-repo']} | {g['in-git-history']} | {g['regenerable']} | {g['duplicate']} | {g['skipped']} | {rq} |")
open('table.md','w').write('\n'.join(L))
R2=['| Folder | Files | MB | How to regenerate |','| --- | --: | --: | --- |']
agg=collections.OrderedDict()
for g in regen.values():
    k=g['folder'].split('/')[0] if g['folder'].split('/')[0] in('j422-clean','pg','idx','si','j422-dist','dist') else g['folder']
    a=agg.setdefault(k,{'files':0,'bytes':0,'how':g['how']}); a['files']+=g['files']; a['bytes']+=g['bytes']
for k,a in agg.items(): R2.append(f"| `{k}` | {a['files']} | {mb(a['bytes'])} | {a['how']} |")
open('regen.md','w').write('\n'.join(R2))
sk=['| File | Reason |','| --- | --- |']+[f"| `{f['path']}` | {f['reason']} |" for f in files if f['status']=='skipped']
open('skip.md','w').write('\n'.join(sk))
print(summ); print(len(R2))
