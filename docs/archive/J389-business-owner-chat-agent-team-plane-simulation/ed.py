import sys, re
def ed(p, pairs, regex=False):
    s=open(p).read()
    for a,b in pairs:
        if regex:
            n=len(re.findall(a,s,flags=re.S)); assert n==1,(p,a,n); s=re.sub(a,b,s,flags=re.S)
        else:
            assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
