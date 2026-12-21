import sys,collections
sys.path.insert(0,'/home/user/aureliamobile/scripts/akp')
import extract
wb=extract.load('2026-12-03-pathatlas-cnn.xlsx')
cm=wb['Category <> Methods']
print([ (i,r.get('E')) for i,r in enumerate(cm) if r.get('E')])
c=collections.Counter(r.get('B') for r in cm[1:]); print('dupe methods',[k for k,v in c.items() if v>1][:20], sum(v-1 for v in c.values() if v>1))
print('no name', sum(1 for r in cm[1:] if not r.get('B')))
mt=wb['Methods <> Techniques']
c=collections.Counter(r.get('C') for r in mt[1:]); print('dupe techs', sum(v-1 for v in c.values() if v>1))
print([r for r in mt if r.get('F')][:2])
cf=wb['Cat <> Frameworks']; c=collections.Counter(r.get('B') for r in cf[1:]); print('dupe fw', sum(v-1 for v in c.values() if v>1))
sv={r.get('C') for r in wb['SubCategoryView'][1:]}; print('sv in cf', len(sv & set(c)))
