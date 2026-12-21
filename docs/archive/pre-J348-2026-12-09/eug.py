import sys
p = sys.argv[1] + '/docs/briefs/EUGENE-CONTEXT.md'
s = open(p).read()
a = '| A55 | "Each update NEEDs to satisfy business targets" | chat 25 Nov 22.46 (audit T9) | open: a process rule to write down (every update names the MVP metric it targets) |'
assert a in s
s = s.replace(a, '| A55 | "Each update NEEDs to satisfy business targets" | chat 25 Nov 22.46 (audit T9) | done as a process rule (U249, J338): every update names the goal it moves from the product goals tree, its baseline and a "done when"; written in AI-KNOWLEDGE; What\'s next shows it per feature (staging) |')
a = '| A20 | The 10 metrics approved and shown | row 31 | open (O46) |'
assert a in s
s = s.replace(a, '| A20 | The 10 metrics approved and shown | row 31 | partial (U249, J338): all ten placed in the product goals tree on staging (eight on a goal, two kept as diagnostics); approval still open (O46) |')
a = '| agreed this week (task 5, 2h) |'
i = s.index('| A96 |')
j = s.index('\n', i)
row = s[i:j]
assert row.endswith(a), row[-80:]
s = s[:i] + row[:-len(a)] + '| partial (U249, J338): features carry a goal, baseline, expected uplift and "done when" (What\'s next feature report, staging); version notes not yet wired |' + s[j:]
open(p, 'w').write(s)
print('ok')
