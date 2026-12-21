import sys
sys.path.insert(0,'/home/user/aureliamobile/scripts/akp')
import extract
for n in sys.argv[1:]:
    wb=extract.load(n)
    for s,rows in wb.items():
        print('##',n,'|',s,len(rows))
        for r in rows[:4]: print('  ',{k:v[:70] for k,v in r.items()})
