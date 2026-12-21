import zipfile,sys
from xml.etree import ElementTree as ET
M='http://schemas.openxmlformats.org/spreadsheetml/2006/main'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
ns={'m':M}
for f in sys.argv[1:]:
  z=zipfile.ZipFile(f)
  wb=ET.fromstring(z.read('xl/workbook.xml'))
  rels=ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
  rm={r.get('Id'):r.get('Target') for r in rels}
  ss=[]
  if 'xl/sharedStrings.xml' in z.namelist():
    for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns):
      ss.append(''.join(t.text or '' for t in si.iter('{%s}t'%M)))
  print('==',f.split('/')[-1])
  for s in wb.find('m:sheets',ns):
    t=rm[s.get('{%s}id'%R)].lstrip('/'); t=t if t.startswith('xl/') else 'xl/'+t
    root=ET.fromstring(z.read(t))
    n=0;first=''
    for r in root.findall('.//m:sheetData/m:row',ns):
      vals=[]
      for c in r.findall('m:c',ns):
        v=c.find('m:v',ns)
        if c.get('t')=='s' and v is not None: vals.append(ss[int(v.text)])
        elif c.get('t')=='inlineStr': vals.append(''.join(x.text or '' for x in c.iter('{%s}t'%M)))
        elif v is not None: vals.append(v.text)
      if any(x.strip() for x in vals):
        n+=1
        if not first: first=' | '.join(vals)[:80]
    print(f"  {s.get('name')!r}: {n} rows; {first}")
