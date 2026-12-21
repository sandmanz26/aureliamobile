import zipfile,re,sys
import xml.etree.ElementTree as ET
ns={'m':'http://schemas.openxmlformats.org/spreadsheetml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
z=zipfile.ZipFile(sys.argv[1])
ss=[]
if 'xl/sharedStrings.xml' in z.namelist():
  for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si',ns):
    ss.append(''.join(t.text or '' for t in si.iter('{%s}t'%ns['m'])))
wb=ET.fromstring(z.read('xl/workbook.xml'))
rels=ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
rmap={r.get('Id'):r.get('Target') for r in rels}
want=sys.argv[2] if len(sys.argv)>2 else None
for s in wb.find('m:sheets',ns):
  name=s.get('name'); t=rmap[s.get('{%s}id'%ns['r'])]
  path='xl/'+t.lstrip('/').replace('xl/','')
  root=ET.fromstring(z.read(path))
  rows=root.findall('.//m:row',ns)
  print('=== SHEET',name,len(rows))
  if want is None or want not in name: continue
  for r in rows:
    vals=[]
    for c in r.findall('m:c',ns):
      ty=c.get('t'); v=c.find('m:v',ns)
      if ty=='s': val=ss[int(v.text)]
      elif ty=='inlineStr': val=''.join(x.text or '' for x in c.iter('{%s}t'%ns['m']))
      else: val=v.text if v is not None else ''
      if val: vals.append(f"{c.get('r')}={val}")
    if vals: print(' | '.join(vals))
