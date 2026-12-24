// The recalculated workbook and the PDF's model must give the same numbers. Usage: node check.mjs
import { execFileSync } from 'node:child_process'
import { o } from './model.mjs'
const py = `import json,openpyxl;b=openpyxl.load_workbook('aurelia-backend-options.xlsx',data_only=True);w=b['Calculation'];e=[c.coordinate for s in b for r in s.iter_rows() for c in r if isinstance(c.value,str) and c.value.startswith('#')];print(json.dumps([[w.cell(r,2).value for r in range(2,w.max_row+1)],e]))`
const [got, errors] = JSON.parse(execFileSync('/usr/bin/python3', ['-c', py], { cwd: new URL('.', import.meta.url).pathname }))
const ids = ['build', 'buf', 'hire', 'reply', 'nreplies', 'claude', 'recs', 'sessions', 'credits', 'higgs', 'host', 'use', 'a', 'b', 'diff', 'creditsNew', 'higgsNew', 'useNew', 'perPerson', 'aw', 'bw']
const bad = ids.filter((k, i) => typeof got[i] !== 'number' || Math.abs(got[i] - o[k]) > 1e-6 * Math.max(1, Math.abs(o[k])))
console.log(bad.length || errors.length || got.length !== ids.length ? `PROBLEM ${bad} ${errors}` : `agree on ${ids.length} numbers, no errors`)
process.exit(bad.length || errors.length ? 1 : 0)
