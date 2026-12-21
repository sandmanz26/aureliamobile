import re, sys
V='(?:v9|v10|v11|v12|v15)'
for p in sys.argv[1:]:
    s=open(p).read(); o=s
    s=re.sub(r"(?m)^[ \t]*const "+V+r" = (?:useV(?:9|10|11|12|15)\(\)|isV9Branch\(ui\) && RELEASES\.uiV9)\n","",s)
    # ternary with literal true-branch
    s=re.sub(r"\b"+V+r"\s*\?\s*('[^'\n]*'|`[^`]*`|\"[^\"\n]*\"|-?\d+|null|undefined|true|false|[A-Z_0-9]+|\w+)\s*:\s*","",s)
    s=re.sub(r"!"+V+r"\s*&&\s*","",s)
    s=re.sub(r"\s*&&\s*!"+V+r"\b","",s)
    open(p,'w').write(s)
    left=[ (i+1,l.strip()[:160]) for i,l in enumerate(s.split('\n')) if re.search(r"\b"+V+r"\b|V(?:10|11|12|15)\b|useV(?:9|10|11|12|15)\b|isV9Branch", l) and not l.strip().startswith(('//','*','/*','{/*'))]
    print('==',p, 'changed' if s!=o else ''); [print(' ',a,b) for a,b in left]
