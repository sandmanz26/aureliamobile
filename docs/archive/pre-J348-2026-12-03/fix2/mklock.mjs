import fs from 'node:fs'
const src = fs.readFileSync('/home/user/aureliamobile/src/demo/siteLock.ts', 'utf8')
const lits = [...src.matchAll(/(['"`])([^'"`\n]{3,80})\1/g)].map((m) => m[2])
const key = lits.find((l) => /^aurelia\./.test(l) && /lock|unlock|site/i.test(l)) ?? ''
fs.writeFileSync(process.argv[2], JSON.stringify({ key, cands: [...new Set(lits)] }))
console.log('key found:', Boolean(key), 'cands:', new Set(lits).size)
