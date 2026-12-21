import zipfile,sys,re,xml.etree.ElementTree as ET
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main'}
for f in sys.argv[1:]:
  z=zipfile.ZipFile(f); print('=====',f.split('/')[-1])
  ss=[]
  if 'xl/sharedStrings.xml' in z.namelist():
    for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns):
      ss.append(''.join(t.text or '' for t in si.iter('{%s}t'%ns['m'])))
  wb=ET.fromstring(z.read('xl/workbook.xml'))
  names=[s.get('name') for s in wb.find('m:sheets',ns)]
  sheets=sorted([n for n in z.namelist() if re.match(r'xl/worksheets/sheet\d+\.xml',n)],key=lambda x:int(re.findall(r'\d+',x)[0]))
  for nm,sh in zip(names,sheets):
    print('--- sheet',nm)
    for row in ET.fromstring(z.read(sh)).iter('{%s}row'%ns['m']):
      vals=[]
      for c in row.findall('m:c',ns):
        v=c.find('m:v',ns); t=c.get('t')
        if t=='s' and v is not None: vals.append(ss[int(v.text)])
        elif t=='inlineStr': vals.append(''.join(x.text or '' for x in c.iter('{%s}t'%ns['m'])))
        elif v is not None: vals.append(v.text)
      vals=[x.strip().replace('\n',' ')[:220] for x in vals if x and x.strip()]
      if vals: print(' | '.join(vals))
