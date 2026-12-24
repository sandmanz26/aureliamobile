// The workbook (recalculated) and the PDF's model must give the same numbers. Usage: node check.mjs
import { execFileSync } from 'node:child_process'
import { M, CASES } from './model.mjs'
const py = `import json,openpyxl;w=openpyxl.load_workbook('aurelia-backend-options.xlsx',data_only=True)['Calculation'];print(json.dumps([[w.cell(r,c).value for c in range(1,5)] for r in range(2,w.max_row+1)]))`
const got = JSON.parse(execFileSync('/usr/bin/python3', ['-c', py], { cwd: new URL('.', import.meta.url).pathname })).filter((r) => typeof r[1] === 'number')
const order = ['a_build','a_mgmt','a_cont','a_one','b_sub','b_mgmt','b_review','b_cont','b_one','b_alone','breakeven','s_clin','shared','reply','chat','sessions','recs','host','cr_shared','cr_new','bl_shared','bl_new','r_text','r_shared','r_new','a_total','b_total','saving','a_month','b_month','a_weeks','b_weeks']
if (got.length !== order.length) throw new Error(`rows ${got.length} vs ${order.length}`)
let bad = 0
order.forEach((id, i) => CASES.forEach((c, j) => { const a = got[i][j + 1], b = M[c].o[id]; if (Math.abs(a - b) > 1e-6 * Math.max(1, Math.abs(b))) { bad++; console.log('DIFF', id, c, a, b) } }))
console.log(bad ? `${bad} differences` : `workbook and PDF model agree on ${order.length * 3} numbers`)
process.exit(bad ? 1 : 0)
