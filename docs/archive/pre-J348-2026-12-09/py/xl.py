import zipfile, sys
import xml.etree.ElementTree as ET
ns = {'m': 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', 'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
path = sys.argv[1]
want = sys.argv[2] if len(sys.argv) > 2 else None
maxr = int(sys.argv[3]) if len(sys.argv) > 3 else 30
z = zipfile.ZipFile(path)
ss = []
if 'xl/sharedStrings.xml' in z.namelist():
    for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall('m:si', ns):
        ss.append(''.join(t.text or '' for t in si.iter('{%s}t' % ns['m'])))
wb = ET.fromstring(z.read('xl/workbook.xml'))
rels = ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))
rmap = {r.get('Id'): r.get('Target') for r in rels}
for s in wb.find('m:sheets', ns):
    name = s.get('name')
    rid = s.get('{%s}id' % ns['r'])
    tgt = rmap[rid]
    tgt = tgt if tgt.startswith('xl/') else 'xl/' + tgt.lstrip('/')
    root = ET.fromstring(z.read(tgt))
    rows = root.findall('.//m:sheetData/m:row', ns)
    print('==', name, len(rows))
    if want and name != want:
        continue
    for row in rows[:maxr]:
        vals = []
        for c in row.findall('m:c', ns):
            v = c.find('m:v', ns)
            t = c.get('t')
            if v is None:
                is_ = c.find('m:is', ns)
                val = ''.join(x.text or '' for x in is_.iter('{%s}t' % ns['m'])) if is_ is not None else ''
            else:
                val = ss[int(v.text)] if t == 's' else v.text
            if val:
                vals.append(c.get('r') + '=' + val[:200])
        if vals:
            print(' | '.join(vals))
