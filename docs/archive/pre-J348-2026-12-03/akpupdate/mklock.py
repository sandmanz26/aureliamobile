import re,json,sys
s=open('/home/user/aureliamobile/src/demo/siteLock.ts').read()
lits=re.findall(r"'([^'\n]{2,80})'|\"([^\"\n]{2,80})\"|`([^`\n$]{2,80})`",s)
lits=[a or b or c for a,b,c in lits]
keys=[l for l in lits if l.startswith('aurelia.')]
json.dump({'key':keys[0] if keys else '', 'keys':keys, 'cands':[l for l in lits if l not in keys]}, open(sys.argv[1],'w'))
print('keys',len(keys),'cands',len(lits)-len(keys))
