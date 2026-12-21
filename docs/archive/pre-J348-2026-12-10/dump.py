import sys
sys.path.insert(0, '/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad')
from ledger import *

j = parse_journal('docs/WORK-JOURNAL.md')
u = parse_updates('docs/UPDATE-LOG.md')
print(len(j), len(u))
for k in sorted(j):
    if int(k[1:]) >= 300:
        r = j[k]
        print(k, r['date'], r['kind'], '|', r['code'], '|', len(r['text']), '|', r['text'][:100])
print()
for k in sorted(u):
    if int(k[1:]) >= 210:
        print(k, u[k]['hash'], u[k]['date'], len(u[k]['body']), u[k]['body'][:80])
