import re, sys
for p in sys.argv[1:]:
    s = open(p).read()
    s = re.sub(r'<<<<<<< [^\n]*\n(.*?)=======\n(.*?)>>>>>>> [^\n]*\n', lambda m: m.group(1) + m.group(2), s, flags=re.S)
    open(p, 'w').write(s)
    for key in ['**State as of', '**Numbering as of', '**Covers up to']:
        lines = [l for l in s.split('\n') if l.startswith(key)]
        if lines: print(p, key, len(lines), [l[:90] for l in lines])
