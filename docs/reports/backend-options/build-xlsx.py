# Writes aurelia-backend-options.xlsx from variables.json with live formulas. Run with /usr/bin/python3, then recalculate.
import json, os
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import FormulaRule
here = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(here, 'variables.json')))
wb = Workbook()
F = 'Arial'
ESP, GOLD, PAPER, LINE = '331B04', 'F2B705', 'FFF7E6', 'E9DECC'
head = lambda c: (setattr(c, 'font', Font(name=F, bold=True, color='FFFFFF', size=11)), setattr(c, 'fill', PatternFill('solid', fgColor=ESP)), setattr(c, 'alignment', Alignment(wrap_text=True, vertical='center')))
band = PatternFill('solid', fgColor=PAPER)
line = Border(bottom=Side(style='thin', color=LINE))
def text(ws, r, c, v, **k):
    x = ws.cell(r, c, v); x.font = Font(name=F, size=k.get('size', 10), bold=k.get('bold', False), color=k.get('color', '2B1A0B'), underline=k.get('u')); x.alignment = Alignment(wrap_text=k.get('wrap', True), vertical='center', horizontal=k.get('h')); return x

# ---------- Read me
rm = wb.active; rm.title = 'Read me'; rm.sheet_view.showGridLines = False
rm.column_dimensions['A'].width = 26; rm.column_dimensions['B'].width = 95
text(rm, 1, 1, 'Aurelia: two ways to build the backend', size=16, bold=True, wrap=False)
for i, (a, b) in enumerate([
    ('What this is', 'Option A: hire a backend developer for 200 hours. Option B: our mini backend, built by an AI agent and checked by a hired reviewer. Both include the retreat: about 20 people for one week.'),
    ('How to use it', 'Go to "Inputs". Change only the yellow cells with blue numbers. "Results" and "Calculation" update by themselves.'),
    ('Low, middle, high', 'Three complete cases. To try your own case, change the Middle column. Example: a developer who asks Rp 250,000 an hour is 250000 / 18433 = 13.56 in the row "Backend developer, per hour".'),
    ('Colours', 'Blue on yellow = you may change it. Black = formula, do not type here.'),
    ('What the labels mean', 'checked = read on the supplier\'s own page or a live price quote on 24 December 2026. measured = from our simulation. estimate = ours, from the plan. guess = no source yet, ask for a real quote. given = in your request.'),
    ('Please note', 'This was prepared by the AI agent that would do the work in option B. Please let someone else read it too.')], 3):
    text(rm, i, 1, a, bold=True); text(rm, i, 2, b); rm.row_dimensions[i].height = 44

# ---------- Inputs
ws = wb.create_sheet('Inputs'); ws.sheet_view.showGridLines = False
for c, w in zip('ABCDEFGH', (46, 11, 12, 12, 12, 11, 62, 44)): ws.column_dimensions[c].width = w
for c, t in enumerate(['Input', 'Unit', 'Low', 'Middle', 'High', 'Status', 'Where it comes from', 'Link'], 1): head(ws.cell(1, c, t))
ws.freeze_panes = 'C2'; ws.row_dimensions[1].height = 22
at, r = {}, 2
for g in d['groups']:
    for c in range(1, 9): ws.cell(r, c).fill = PatternFill('solid', fgColor='FFE9B0')
    text(ws, r, 1, g['name'], bold=True, size=11); r += 1
    for id_, label, unit, lo, mi, hi, st, note, url in g['rows']:
        at[id_] = r
        text(ws, r, 1, label); text(ws, r, 2, unit)
        for c, v in zip((3, 4, 5), (lo, mi, hi)):
            x = text(ws, r, c, v, color='0000FF', h='right'); x.fill = PatternFill('solid', fgColor='FFFF99')
            x.number_format = '0%' if unit == '%' else ('$#,##0.00' if unit == 'USD' and v != int(v) else '$#,##0' if unit == 'USD' else '#,##0.##' if v != int(v) else '#,##0')
        text(ws, r, 6, st, bold=(st == 'guess'), color='B42318' if st == 'guess' else '2B1A0B')
        text(ws, r, 7, note)
        if url: x = text(ws, r, 8, url, color='0563C1', u='single'); x.hyperlink = url
        if len(note) > 75: ws.row_dimensions[r].height = 40
        for c in range(1, 9): ws.cell(r, c).border = line
        r += 1

# ---------- Calculation
cs = wb.create_sheet('Calculation'); cs.sheet_view.showGridLines = False
for c, w in zip('ABCDE', (56, 15, 15, 15, 60)): cs.column_dimensions[c].width = w
for c, t in enumerate(['Step', 'Low', 'Middle', 'High', 'How'], 1): head(cs.cell(1, c, t))
cs.freeze_panes = 'B2'
U, N, W, U3 = '$#,##0;($#,##0);-', '#,##0;(#,##0);-', '0', '$#,##0.0000'
steps = [
 ('#', 'Option A: hire a developer'),
 ('a_build', 'Developer', '{hours}*{rate}', U, 'hours x rate'),
 ('a_mgmt', 'Product owner time', '{a_po}*{po_rate}', U, ''),
 ('a_cont', 'Extra for surprises', '([a_build]+[a_mgmt])*{cont}', U, ''),
 ('a_one', 'Option A, building it', '[a_build]+[a_mgmt]+[a_cont]', U, '*'),
 ('#', 'Option B: mini backend + AI agent + reviewer'),
 ('b_sub', 'AI agent subscription', '{sub}*{sub_m}', U, ''),
 ('b_mgmt', 'Product owner time', '{b_po}*{po_rate}', U, ''),
 ('b_review', 'Hired reviewer', '{review}*{rate}', U, 'same hourly rate as option A'),
 ('b_cont', 'Extra for surprises', '([b_sub]+[b_mgmt]+[b_review])*{cont}', U, ''),
 ('b_one', 'Option B, building it', '[b_sub]+[b_mgmt]+[b_review]+[b_cont]', U, '*'),
 ('b_alone', 'For information: option B without a reviewer', '([b_sub]+[b_mgmt])*(1+{cont})', U, 'not recommended'),
 ('breakeven', 'Break-even developer rate, per hour', 'IF({hours}={review},0,([b_sub]+[b_mgmt]-[a_mgmt])/({hours}-{review}))', '$#,##0.00', 'below this rate, hiring is cheaper (the reviewer is paid the same rate)'),
 ('#', 'Needed by both'),
 ('s_clin', 'Clinical review', '{clin_h}*{clin_rate}', U, ''),
 ('shared', 'Clinical + legal + security test', '[s_clin]+{legal}+{sec}', U, '*'),
 ('#', 'The retreat'),
 ('reply', 'Claude, one reply', '({tin}*{pin}+{tout}*{pout})/1000000', U3, ''),
 ('chat', 'Claude, all replies', '{people}*{days}*{replies}*[reply]', U, ''),
 ('sessions', 'Chapters listened to', '{people}*{days}*{ch}', N, ''),
 ('recs', 'Recordings needed when shared', '{goals}*{days}*{ch}', N, 'plans x days x chapters a day, whatever the number of people'),
 ('host', 'Hosting and database', '({vercel}+{db})*{host_m}', U, ''),
 ('cr_shared', 'Credits, shared recordings', '[recs]*({chars}/1000*{cv}+{ci})*{redo}+{tracks}*{ct}*{redo}', N, 'voice + picture per recording, plus shared music'),
 ('cr_new', 'Credits, everything new per person', '[sessions]*({chars}/1000*{cv}+{cm}+{ci})*{redo}', N, 'voice + music + picture for every person, every chapter'),
 ('bl_shared', 'Ultra months to buy, shared', 'ROUNDUP([cr_shared]/{block},0)', N, 'whole blocks of credits'),
 ('bl_new', 'Ultra months to buy, new per person', 'ROUNDUP([cr_new]/{block},0)', N, ''),
 ('r_text', 'Recipe 1: text only', '[chat]+[host]', U, '*'),
 ('r_shared', 'Recipe 2: shared recordings', '[r_text]+[recs]*{script}+[bl_shared]*{pblock}', U, '*'),
 ('r_new', 'Recipe 3: everything new per person', '[r_text]+[sessions]*{script}+[bl_new]*{pblock}', U, '*'),
 ('#', 'All together, to the end of the retreat (recipe 2)'),
 ('a_total', 'Option A', '[a_one]+[shared]+[r_shared]', U, '*'),
 ('b_total', 'Option B', '[b_one]+[shared]+[r_shared]', U, '*'),
 ('saving', 'Option B costs less by', '[a_total]-[b_total]', U, ''),
 ('#', 'Every month after the retreat (without new content)'),
 ('a_month', 'Option A', '{ma}*{rate}+{vercel}+{db}', U, ''),
 ('b_month', 'Option B', '{sub}+{mb}*{rate}+{vercel}+{db}', U, ''),
 ('#', 'Weeks before real people can use it'),
 ('a_weeks', 'Option A', 'MAX({hire}+{wa},{ws})+{wt}+{wr}', W, 'reviews run beside hiring and building'),
 ('b_weeks', 'Option B', 'MAX({wb},{ws})+{wt}+{wr}', W, ''),
]
import re
pos, r = {}, 2
for s in steps:
    if s[0] != '#': pos[s[0]] = r
    r += 1
r = 2
for s in steps:
    if s[0] == '#':
        for c in range(1, 6): cs.cell(r, c).fill = PatternFill('solid', fgColor='FFE9B0')
        text(cs, r, 1, s[1], bold=True, size=11)
    else:
        _, label, f, fmt, how = s; big = how == '*'
        text(cs, r, 1, label, bold=big); text(cs, r, 5, '' if big else how, color='6B5A49')
        for c, (mine, inp) in enumerate((('B', 'C'), ('C', 'D'), ('D', 'E')), 2):
            g = re.sub(r'\{(\w+)\}', lambda m: f'Inputs!{inp}{at[m[1]]}', f); g = re.sub(r'\[(\w+)\]', lambda m: f'{mine}{pos[m[1]]}', g)
            x = text(cs, r, c, '=' + g, bold=big, h='right'); x.number_format = fmt
            if big: x.fill = band
        for c in range(1, 6): cs.cell(r, c).border = line
    r += 1

# ---------- Results
rs = wb.create_sheet('Results', 1); rs.sheet_view.showGridLines = False
for c, w in zip('ABCDEFG', (50, 15, 15, 15, 18, 18, 18)): rs.column_dimensions[c].width = w
text(rs, 1, 1, 'Results', size=16, bold=True, wrap=False)
for c, t in enumerate(['', 'Low', 'Middle', 'High', 'Low, rupiah', 'Middle, rupiah', 'High, rupiah'], 1): head(rs.cell(3, c, t))
r = 4
def put(label, id_, fmt=U, idr=True, bold=False):
    global r
    text(rs, r, 1, label, bold=bold)
    for c, col in zip((2, 3, 4), 'BCD'):
        x = text(rs, r, c, f'=Calculation!{col}{pos[id_]}', bold=bold, h='right', color='008000'); x.number_format = fmt
        if idr:
            y = text(rs, r, c + 3, f'={col}{r}*Inputs!{"CDE"[c-2]}{at["idr"]}', bold=bold, h='right'); y.number_format = '"Rp" #,##0'
    for c in range(1, 8):
        rs.cell(r, c).border = line
        if bold: rs.cell(r, c).fill = band
    r += 1
def sec(t):
    global r
    text(rs, r, 1, t, bold=True, size=11)
    for c in range(1, 8): rs.cell(r, c).fill = PatternFill('solid', fgColor='FFE9B0')
    r += 1
sec('Building it'); put('A · Hire a developer', 'a_one'); put('B · Mini backend + AI agent + reviewer', 'b_one'); put('Both · clinical, legal, security test', 'shared')
sec('The retreat, same for A and B'); put('1 · Text only', 'r_text'); put('2 · Shared recordings (recommended)', 'r_shared'); put('3 · Everything new per person', 'r_new')
sec('All together, to the end of the retreat'); put('A · Hire a developer', 'a_total', bold=True); put('B · Mini backend + AI agent + reviewer', 'b_total', bold=True); put('B costs less by', 'saving')
sec('Also good to know'); put('Break-even: below this hourly rate, hiring is cheaper', 'breakeven', '$#,##0.00'); put('Every month after, option A', 'a_month'); put('Every month after, option B', 'b_month')
sec('Weeks before real people can use it'); put('A · Hire a developer', 'a_weeks', '0', False); put('B · Mini backend + AI agent + reviewer', 'b_weeks', '0', False)
for s in (rm, ws, cs, rs): s.page_setup.orientation = 'landscape'; s.page_setup.fitToWidth = 1; s.page_setup.fitToHeight = 0; s.sheet_properties.pageSetUpPr.fitToPage = True
json.dump(pos, open('/tmp/pos.json', 'w'))
wb.save(os.path.join(here, 'aurelia-backend-options.xlsx')); print('ok')
