"""Extract the business owner's "Audience CNN" workbook (U194, J264).

Reads docs/briefs/2026-12-04-audience-cnn.xlsx (stdlib only: an .xlsx is a zip
of XML, shared and inline strings both handled) and writes
src/admin/data/generated/audienceSource.ts, which src/admin/data/audienceCnn.ts
builds from. Run from the repo root:

    python3 -I scripts/audience/extract.py

Nothing is invented here: every row keeps the sheet's own ID and wording, and
the numbers (Entropy Gain, Utility Index) are copied as they are. Mapping to our
personas, StateFlips and business segments happens in audienceCnn.ts, marked ours.
"""
import json
import os
import re
import zipfile
from xml.etree import ElementTree as ET

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(ROOT, 'docs', 'briefs', '2026-12-04-audience-cnn.xlsx')
OUT = os.path.join(ROOT, 'src', 'admin', 'data', 'generated', 'audienceSource.ts')
M = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
R = '{http://schemas.openxmlformats.org/officeDocument/2006/relationships}'


def sheets():
    z = zipfile.ZipFile(SRC)
    ss = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(M + 'si'):
            ss.append(''.join(t.text or '' for t in si.iter(M + 't')))
    rels = {r.get('Id'): r.get('Target') for r in ET.fromstring(z.read('xl/_rels/workbook.xml.rels'))}
    out = {}
    for s in ET.fromstring(z.read('xl/workbook.xml')).find(M + 'sheets'):
        t = rels[s.get(R + 'id')].lstrip('/')
        t = t if t.startswith('xl/') else 'xl/' + t
        rows = []
        for row in ET.fromstring(z.read(t)).iter(M + 'row'):
            cells = {}
            for c in row.findall(M + 'c'):
                col = re.match(r'[A-Z]+', c.get('r')).group(0)
                ty, v = c.get('t'), c.find(M + 'v')
                if ty == 's':
                    x = ss[int(v.text)]
                elif ty == 'inlineStr':
                    x = ''.join(tt.text or '' for tt in c.iter(M + 't'))
                else:
                    x = v.text if v is not None else ''
                x = (x or '').strip()
                if x:
                    cells[col] = x
            if cells:
                rows.append(cells)
        out[s.get('name').strip()] = rows
    return out


def num(x):
    return round(float(x), 2) if x else None


def opt(text):
    """'18-24 (Exploration phase), 25-35 (Career-focused)' -> [{label, note}]; commas inside () kept."""
    parts, depth, cur = [], 0, ''
    for ch in text:
        depth += ch == '('
        depth -= ch == ')'
        if ch == ',' and depth == 0:
            parts.append(cur)
            cur = ''
        else:
            cur += ch
    parts.append(cur)
    res = []
    for p in (p.strip() for p in parts):
        m = re.match(r'^(.*?)\s*\((.*)\)$', p)
        res.append({'label': m.group(1), 'note': m.group(2)} if m else {'label': p, 'note': ''})
    return [r for r in res if r['label']]


def main():
    s = sheets()
    segments = [
        {'id': r['A'], 'segment': r['B'], 'type': r['C'], 'description': r.get('D', ''), 'options': opt(r.get('E', '')),
         'wellness': r.get('F', ''), 'entropy': num(r.get('G')), 'utility': num(r.get('H'))}
        for r in s['Segments'][1:] if re.match(r'^[A-Z]\d{3}$', r.get('A', ''))
    ]
    # The Segments tab also carries a cultural-profile schema below the table (rows 37+).
    cultural = [
        {'field': r['A'], 'type': r.get('B', ''), 'description': r.get('C', ''), 'example': r.get('D', ''), 'key': r.get('E', '')}
        for r in s['Segments'] if r.get('A') and not re.match(r'^[A-Z]\d{3}$', r['A']) and r['A'] not in ('ID', 'Field Name')
    ]
    clusters = [
        {'id': r['A'], 'segment': r['B'], 'type': r['C'], 'name': r['D'], 'description': r.get('E', ''),
         'entropy': num(r.get('F')), 'utility': num(r.get('G'))}
        for r in s['PersonaClusters'][1:] if r.get('A', '').startswith('P')
    ]
    states = [
        {'cluster': r['A'], 'id': r['B'], 'name': r['C'], 'description': r.get('D', ''), 'entropy': num(r.get('E')), 'utility': num(r.get('F'))}
        for r in s['Behavioral States'][1:] if r.get('B')
    ]
    categories = [{'id': r['A'], 'name': r['B'], 'description': r.get('C', '')} for r in s['BS 2'][1:] if r.get('A')]
    onboarding = [
        {'id': r['A'], 'step': int(float(r['B'])), 'segment': r['C'], 'type': r['D'], 'prompt': r['E'].strip('“”"'),
         'options': [o.strip() for o in r.get('F', '').split(',') if o.strip()], 'connectedTo': r.get('G', '')}
        for r in s['OnUsers ( onboarding )'][1:] if r.get('A', '').startswith('O')
    ]
    scripts = [
        {'id': r['A'], 'segment': r['B'], 'type': r['C'], 'description': r.get('D', ''), 'example': r.get('E', ''), 'wellness': r.get('F', '')}
        for r in s['OnScripts ( example )'][1:] if re.match(r'^[A-Z]\d{3}$', r.get('A', ''))
    ]
    fields = [
        {'id': r['A'], 'segment': r.get('B', ''), 'type': r.get('C', ''), 'feature': r.get('D', ''), 'dataType': r.get('F', ''), 'ref': r.get('H', '')}
        for r in s['Sheet7'][1:] if r.get('A', '').startswith('D')
    ]
    db = [
        {'id': r['A'], 'kind': r.get('B', ''), 'value': r.get('C', ''), 'objectives': r.get('D', ''), 'techniques': r.get('E', ''),
         'impact': r.get('F', ''), 'score': num(r.get('G')), 'validated': r.get('H', '') == '✅'}
        for r in s['DB'][1:]
    ]
    notes = [' · '.join(r[k] for k in sorted(r, key=lambda c: (len(c), c))) for r in s['notes']]
    data = {'segments': segments, 'cultural': cultural, 'clusters': clusters, 'states': states, 'categories': categories,
            'onboarding': onboarding, 'scripts': scripts, 'fields': fields, 'db': db, 'notes': notes,
            'tabs': [{'name': k, 'rows': len(v)} for k, v in s.items()]}
    head = ('// GENERATED by scripts/audience/extract.py from docs/briefs/2026-12-04-audience-cnn.xlsx (U194).\n'
            '// Do not edit by hand: re-run the script. The business owner\'s rows, his IDs and wording.\n\n')
    with open(OUT, 'w') as f:
        f.write(head)
        for k, v in data.items():
            rows = ',\n'.join('  ' + json.dumps(x, ensure_ascii=False) for x in v)
            f.write(f'export const {k.upper()} = [\n{rows},\n] as const\n\n')
    print({k: len(v) for k, v in data.items()})


if __name__ == '__main__':
    main()
