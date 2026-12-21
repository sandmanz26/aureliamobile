p = 'src/styles/versions.css'
s = open(p).read()
a = s.index('/* U228 (J317): the Wrapped language.')
b = s.index('@keyframes v8-bar {')
new = open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/v8aur/aur.css').read()
s = s[:a] + new + s[b:]
# the old grain rule goes too: the constellation replaces it
g0 = s.index(":root[data-ui-version='8'] .v8-grain::after {")
g1 = s.index(":root[data-ui-version='8'] .v8-bar-fill {")
s = s[:g0] + s[g1:]
open(p, 'w').write(s)
