// prints unreachable files under src (non-test) from src/main.tsx
import { readFileSync, existsSync, statSync } from 'node:fs'
import { execSync } from 'node:child_process'
import { dirname, resolve, relative } from 'node:path'
const root = process.cwd()
const all = execSync("find src -type f", { encoding: 'utf8' }).trim().split('\n')
const exts = ['', '.ts', '.tsx', '.js', '.mjs', '/index.ts', '/index.tsx']
function res(from, spec) {
  if (!spec.startsWith('.')) return null
  const base = resolve(dirname(from), spec.split('?')[0])
  for (const e of exts) { const p = base + e; if (existsSync(p) && statSync(p).isFile()) return relative(root, p) }
  return null
}
const seen = new Set(); const stack = ['src/main.tsx']
const re = /(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|import\s+['"]([^'"]+)['"]|new URL\(\s*['"]([^'"]+)['"]|@import\s+['"]([^'"]+)['"]/g
while (stack.length) {
  const f = stack.pop(); if (seen.has(f)) continue; seen.add(f)
  if (!/\.(tsx?|jsx?|mjs|css)$/.test(f)) continue
  const s = readFileSync(f, 'utf8'); let m
  while ((m = re.exec(s))) { const spec = m[1] || m[2] || m[3] || m[4] || m[5]; const r = res(f, spec); if (r) stack.push(r) }
  // import.meta.glob
  for (const g of s.matchAll(/import\.meta\.glob\(\s*\[?\s*['"]([^'"]+)['"]/g)) console.error('GLOB in', f, g[1])
}
for (const f of all) if (!seen.has(f) && !/\.test\.tsx?$/.test(f) && !f.startsWith('src/test/')) console.log(f)
