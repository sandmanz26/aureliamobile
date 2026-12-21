import re, subprocess
out=subprocess.run(['npx','tsc','-b'],capture_output=True,text=True).stdout
fixes={}
for m in re.finditer(r"^(src/\S+?)\((\d+),(\d+)\): error TS(6133|6192|6196): (?:'([^']+)')?",out,re.M):
    f,l,c,code,name=m.groups(); fixes.setdefault(f,[]).append((int(l),code,name))
for f,items in fixes.items():
    L=open(f).read().split('\n')
    for l,code,name in sorted(items,reverse=True):
        line=L[l-1]
        if not line.startswith('import'): print('SKIP',f,l,name,line[:80]); continue
        if code=='6192': L[l-1]=None; continue
        m=re.match(r"import (type )?\{([^}]*)\} from (.*)",line)
        if m:
            parts=[p.strip() for p in m.group(2).split(',') if p.strip()]
            parts=[p for p in parts if re.sub(r'^type ','',p).split(' as ')[-1].strip()!=name]
            L[l-1]=f"import {m.group(1) or ''}{{ {', '.join(parts)} }} from {m.group(3)}" if parts else None
        elif re.match(rf"import {re.escape(name)} from",line): L[l-1]=None
        else:
            m=re.match(r"import (\w+), \{([^}]*)\} from (.*)",line)
            if m and m.group(1)==name: L[l-1]=f"import {{{m.group(2)}}} from {m.group(3)}"
            elif m:
                parts=[p.strip() for p in m.group(2).split(',') if p.strip() and p.strip().split(' as ')[-1]!=name]
                L[l-1]=f"import {m.group(1)}, {{ {', '.join(parts)} }} from {m.group(3)}" if parts else f"import {m.group(1)} from {m.group(3)}"
            else: print('SKIP',f,l,name,line[:80])
    open(f,'w').write('\n'.join(x for x in L if x is not None))
print(out.count('error'))
