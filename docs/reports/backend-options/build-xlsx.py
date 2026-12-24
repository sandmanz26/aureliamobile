# Writes aurelia-backend-options.xlsx from variables.json with live formulas, then recalculates it with LibreOffice.
import json, os, re, subprocess, tempfile, shutil
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
here = os.path.dirname(os.path.abspath(__file__)); d = json.load(open(os.path.join(here, 'variables.json')))
wb = Workbook(); F = 'Arial'; E2, E0, U4 = '€#,##0.00', '€#,##0', '€#,##0.000'
fill = lambda c: PatternFill('solid', fgColor=c); line = Border(bottom=Side(style='thin', color='E9DECC'))
def t(ws, r, c, v, bold=False, size=10, color='2B1A0B', h=None, fmt=None, bg=None):
    x = ws.cell(r, c, v); x.font = Font(name=F, size=size, bold=bold, color=color); x.alignment = Alignment(wrap_text=True, vertical='center', horizontal=h)
    if fmt: x.number_format = fmt
    if bg: x.fill = fill(bg)
    return x
def heads(ws, r, names):
    for c, n in enumerate(names, 1): t(ws, r, c, n, True, 11, 'FFFFFF', bg='331B04')
cp = wb.active; cp.title = 'Compare'; ip = wb.create_sheet('Inputs'); ca = wb.create_sheet('Calculation')
for ws in (cp, ip, ca): ws.sheet_view.showGridLines = False; ws.page_setup.orientation = 'landscape'; ws.page_setup.fitToWidth = 1; ws.page_setup.fitToHeight = 0; ws.sheet_properties.pageSetUpPr.fitToPage = True
# Inputs
for c, w in zip('ABCDEF', (44, 11, 14, 12, 62, 60)): ip.column_dimensions[c].width = w
heads(ip, 1, ['Change the yellow cells', 'Unit', 'Value', 'Source', 'Note', 'Link']); ip.freeze_panes = 'A2'
at, r = {}, 2
for g in d['groups']:
    for c in range(1, 7): ip.cell(r, c).fill = fill('FFE9B0')
    t(ip, r, 1, g['name'], True, 11, bg='FFE9B0'); r += 1
    for id_, label, unit, val, st, note, url in g['rows']:
        at[id_] = r; t(ip, r, 1, label); t(ip, r, 2, unit)
        t(ip, r, 3, val, color='0000FF', h='right', bg='FFFF99', fmt='0%' if unit == '%' else E2 if unit == 'EUR' else '$#,##0.00##' if unit == 'USD' else '#,##0.##' if val % 1 else '#,##0')
        t(ip, r, 4, st); t(ip, r, 5, note)
        if url: t(ip, r, 6, url, color='0563C1').hyperlink = url
        for c in range(1, 7): ip.cell(r, c).border = line
        r += 1
# Calculation (same ids and order as model.mjs)
steps = [('build', 'Developer: hours x rate', '{hours}*{rate}', E0), ('buf', 'Buffer', '[build]*{buffer}', E0), ('hire', 'Hiring, in total', '[build]+[buf]', E0),
 ('reply', 'One AI reply', '({tin}*{pin}+{tout}*{pout})/1000000/{fx}', U4), ('nreplies', 'AI replies at the retreat', '{people}*{days}*{replies}', '#,##0'), ('claude', 'Claude: retreat + testing', '([nreplies]+{test})*[reply]', E0),
 ('recs', 'Recordings to make when shared', '{plans}*{days}*{ch}', '#,##0'), ('sessions', 'Chapters listened to', '{people}*{days}*{ch}', '#,##0'), ('credits', 'Higgsfield credits, shared recordings', '([recs]*({voice}+{pic})+{tracks}*{track})*{tries}', '#,##0'), ('higgs', 'Higgsfield', 'ROUNDUP([credits]/{block},0)*{month}/{fx}', E0),
 ('host', 'Vercel and database, one month', '({vercel}+{db})/{fx}', E0), ('use', 'Claude + Higgsfield + Vercel', '[claude]+[higgs]+[host]', E0), ('a', 'A: hire a developer, total', '[hire]+[use]', E0), ('b', 'B: our mini backend, total', '[use]', E0), ('diff', 'Difference', '[a]-[b]', E0),
 ('creditsNew', 'Credits, everything new for each person', '[sessions]*({voice}+{pic}+{music})*{tries}', '#,##0'), ('higgsNew', 'Higgsfield, everything new for each person', 'ROUNDUP([creditsNew]/{block},0)*{month}/{fx}', E0), ('useNew', 'Use, everything new for each person', '[claude]+[higgsNew]+[host]', E0), ('perPerson', 'Use per person, shared recordings', '[use]/{people}', E2),
 ('aw', 'A: weeks', '{hours}*(1+{buffer})/{week}', '0.0'), ('bw', 'B: weeks', '{own}*(1+{buffer})', '0.0')]
ca.column_dimensions['A'].width = 52; ca.column_dimensions['B'].width = 16; heads(ca, 1, ['Step', 'Result'])
pos = {s[0]: i for i, s in enumerate(steps, 2)}
for id_, label, f, fmt in steps:
    g = re.sub(r'\[(\w+)\]', lambda m: f'B{pos[m[1]]}', re.sub(r'\{(\w+)\}', lambda m: f'Inputs!C{at[m[1]]}', f))
    t(ca, pos[id_], 1, label); t(ca, pos[id_], 2, '=' + g, h='right', fmt=fmt)
    for c in (1, 2): ca.cell(pos[id_], c).border = line
# Compare
for c, w in zip('ABC', (46, 26, 26)): cp.column_dimensions[c].width = w
t(cp, 1, 1, 'Two ways to get the backend for our user test', True, 15).alignment = Alignment(wrap_text=False)
heads(cp, 3, ['In euro', 'A · Hire a developer', 'B · Our mini backend'])
K = lambda k: f'=Calculation!B{pos[k]}'
table = [('Developer', K('build'), 0, E0), ('Buffer for errors and changes', K('buf'), 0, E0), ('Claude', K('claude'), K('claude'), E0), ('Higgsfield', K('higgs'), K('higgs'), E0), ('Vercel and database', K('host'), K('host'), E0), ('Total', K('a'), K('b'), E0), ('Weeks until it is ready to test', K('aw'), K('bw'), '0.0')]
for i, (n, a, b, f) in enumerate(table, 4):
    big = n == 'Total'
    for c, x in enumerate((n, a, b), 1):
        y = t(cp, i, c, x, big, 12 if big else 10, h=None if c == 1 else 'right', fmt=f if c > 1 else None, bg='FFE9B0' if big else None); y.border = line
t(cp, 12, 1, 'Difference in price', True); t(cp, 12, 2, K('diff'), True, h='right', fmt=E0)
t(cp, 14, 1, 'The retreat: use only', True, 11, bg='FFE9B0'); t(cp, 15, 1, 'Shared recordings (in the total above)'); t(cp, 15, 2, K('use'), h='right', fmt=E0); t(cp, 16, 1, 'Everything new for each person'); t(cp, 16, 2, K('useNew'), h='right', fmt=E0); t(cp, 17, 1, 'Per person, shared recordings'); t(cp, 17, 2, K('perPerson'), h='right', fmt=E2)
t(cp, 19, 1, 'Change the yellow cells on the sheet "Inputs"; everything here follows. Our own hours and the AI tool we build with are not counted.', color='6B5A49'); cp.merge_cells('A19:C19'); cp.row_dimensions[19].height = 32
out = os.path.join(here, 'aurelia-backend-options.xlsx'); tmp = tempfile.mkdtemp(); src = os.path.join(tmp, 'aurelia-backend-options.xlsx'); wb.save(src)
subprocess.run(['soffice', '--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', os.path.join(tmp, 'o'), src], check=True, capture_output=True, timeout=100)
shutil.copy(os.path.join(tmp, 'o', 'aurelia-backend-options.xlsx'), out); print('ok')
