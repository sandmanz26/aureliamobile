import sys
sys.path.insert(0,'/home/user/aureliamobile/scripts/akp')
import extract
wb=extract.load('2026-12-03-pathatlas-cnn.xlsx')
for s in ['Category','Techniques <> CategoryFramework','SubCategoryView']:
    print('##',s)
    for r in wb[s]: print({k:v[:50] for k,v in r.items()})
cm=wb['Category <> Methods']
print('methods cats', [ (r.get('A'),r.get('E')) for r in cm if r.get('A')])
print('method id pattern sample', [r.get('E') for r in cm][-5:], len({r.get('E') for r in cm}), len({r.get('B') for r in cm}))
mt=wb['Methods <> Techniques']
print('mt cats', sorted({r.get('A') for r in mt}))
print('mt methods', len({r.get('B') for r in mt}), 'techs', len({r.get('C') for r in mt}), 'outline', sum(1 for r in mt if r.get('F')))
mnames={r.get('B') for r in cm}
print('mt methods not in cm', [m for m in {r.get('B') for r in mt} if m not in mnames])
cf=wb['Cat <> Frameworks']
print('cf cats', [r.get('A') for r in cf if r.get('A')], len({r.get('B') for r in cf}))
print([r for r in cf if set(r)-{'A','B','C','D','E','F','G'}][:3])
print(cf[-3:])
print('cats in CSE', [r.get('B') for r in wb['CategoryScriptEnhancements']])
