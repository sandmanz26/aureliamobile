import sys
sys.path.insert(0,'/home/user/aureliamobile/scripts/akp')
import extract
wb=extract.load('2026-12-01-akp-brand-marketing.xlsx')
cp=wb['copy  paste']
for i,r in enumerate(cp):
    a=r.get('A','')
    if 'Step' in a[:12] or a.startswith('#') or a.startswith('🔁') or 'Stage' in a[:10] or 'Phase' in a[:8]: print(i, a[:100])
print(len(cp)); print(sorted(wb.keys()))
