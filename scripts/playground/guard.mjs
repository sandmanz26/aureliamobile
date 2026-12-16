// Playground guard: the business owner's branch may change the interface only.
// Every file outside the UI allowlist is pinned by hash in locked.json; if one is
// edited, added or deleted, this exits 1 and the Vercel build stops.
//   node scripts/playground/guard.mjs           check (run by the Vercel build command)
//   node scripts/playground/guard.mjs --write   regenerate (product owner's side only)
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

const ROOT = process.cwd()
const MANIFEST = 'scripts/playground/locked.json'
const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'dist-playground', '.vercel', '.claude'])
const LOCKED_SRC = ['src/admin/', 'src/demo/', 'src/auth/', 'src/brain/', 'src/api/', 'src/lib/',
  'src/simulator/', 'src/guides/', 'src/designsystem/', 'src/test/', 'src/v14/proto/', 'src/versions/', 'src/playground/']
const IMG = /\.(png|jpe?g|webp|avif|gif|svg)$/i

export function isEditable(p) {
  if (p === 'docs/PLAYGROUND-LOG.md' || p === 'docs/PLAYGROUND-FEEDBACK.md') return true
  if (p.startsWith('public/') && IMG.test(p)) return true
  if (p.startsWith('src/assets/') && IMG.test(p)) return true
  if (['src/index.css', 'src/styles/versions.css', 'src/styles/motion.css'].includes(p)) return true
  if (p.startsWith('src/') && p.endsWith('.tsx')) {
    if (/\.test\.tsx$/.test(p) || p === 'src/App.tsx' || p === 'src/main.tsx') return false
    return !LOCKED_SRC.some((d) => p.startsWith(d))
  }
  return false
}

function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue
    const abs = join(dir, name)
    const st = statSync(abs)
    if (st.isDirectory()) walk(abs, out)
    else out.push(relative(ROOT, abs).split(sep).join('/'))
  }
  return out
}

const hash = (p) => createHash('sha256').update(readFileSync(join(ROOT, p))).digest('hex')
const locked = walk(ROOT, []).filter((p) => p !== MANIFEST && !isEditable(p)).sort()

if (process.argv.includes('--write')) {
  writeFileSync(MANIFEST, JSON.stringify(Object.fromEntries(locked.map((p) => [p, hash(p)])), null, 0) + '\n')
  console.log(`playground guard: pinned ${locked.length} files`)
  process.exit(0)
}

if (!existsSync(MANIFEST)) { console.error('playground guard: locked.json missing'); process.exit(1) }
const pinned = JSON.parse(readFileSync(MANIFEST, 'utf8'))
const problems = []
for (const p of locked) {
  if (!(p in pinned)) problems.push(`added outside the interface: ${p}`)
  else if (pinned[p] !== hash(p)) problems.push(`changed outside the interface: ${p}`)
}
const present = new Set(locked)
for (const p of Object.keys(pinned)) if (!present.has(p)) problems.push(`deleted outside the interface: ${p}`)
if (problems.length) {
  console.error('playground guard: only interface files may change on this branch.\n' + problems.slice(0, 40).join('\n'))
  process.exit(1)
}
console.log(`playground guard: ok (${locked.length} locked files unchanged)`)
