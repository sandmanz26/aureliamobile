import { readFileSync } from 'node:fs'
const f = JSON.parse(readFileSync('fresh.json', 'utf8'))
const d = JSON.parse(readFileSync('/home/user/aureliamobile/scripts/report/akp-2-1-data.json', 'utf8'))
const nums = new Set(), strs = new Set()
const walk = (x, cb) => { if (Array.isArray(x)) x.forEach((y) => walk(y, cb)); else if (x && typeof x === 'object') Object.values(x).forEach((y) => walk(y, cb)); else cb(x) }
walk(f, (v) => { if (typeof v === 'number') { nums.add(v); nums.add(+v.toFixed(2)); nums.add(+v.toFixed(1)); nums.add(Math.round(v)) } else if (typeof v === 'string') strs.add(v) })
// also array lengths
const lens = (x) => { if (Array.isArray(x)) { nums.add(x.length); x.forEach(lens) } else if (x && typeof x === 'object') { nums.add(Object.keys(x).length); Object.values(x).forEach(lens) } }
lens(f)
for (const [k, v] of Object.entries(d)) {
  let n = 0, miss = [], sn = 0, smiss = []
  walk(v, (x) => { if (typeof x === 'number') { n++; if (!nums.has(x) && !nums.has(+x.toFixed(2))) miss.push(x) } else if (typeof x === 'string' && x.length > 3) { sn++; if (!strs.has(x)) smiss.push(x) } })
  console.log(k, `nums ${n} missing ${miss.length}`, miss.slice(0, 12).join(','), `| strs ${sn} missing ${smiss.length}`, smiss.slice(0, 4).map((s) => s.slice(0, 50)).join(' || '))
}
