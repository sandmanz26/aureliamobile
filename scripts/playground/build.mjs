// Playground build (U288, J384): the real app, built to run from a folder inside
// the "Aurelia UI Playground" artifact. See publish-notes.md beside this file.
//
//   npm run build:playground            build + public files + bundled cover photos
//   npm run build:playground -- --skip-images
import { execSync } from 'node:child_process'
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'dist-playground'
const run = (cmd, env = {}) => execSync(cmd, { stdio: 'inherit', env: { ...process.env, ...env } })

rmSync(OUT, { recursive: true, force: true })
run('npx tsc -b')
run('npx vite build', { VITE_PLAYGROUND: '1' })

// Only the public files the v13/v14 consumer screens use (the full public/ is
// ~25 MB of wiki, landing and version screenshots the phone never opens).
for (const p of ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png', 'fonts', 'audio', 'media']) {
  cpSync(join('public', p), join(OUT, p), { recursive: true })
}

// Root-relative URLs the bundler left alone ("/fonts/..." in CSS and index.html)
// become relative, so the bundle works under any folder.
for (const f of readdirSync(join(OUT, 'assets')).filter((f) => f.endsWith('.css'))) {
  const p = join(OUT, 'assets', f)
  writeFileSync(p, readFileSync(p, 'utf8').replace(/url\((["']?)\/(?!\/)/g, 'url($1../'))
}
// The artifact store refuses text files holding U+FFFD (it reads them as broken
// text); a few wiki strings carry it on purpose. As an escape it means the same.
for (const f of readdirSync(join(OUT, 'assets')).filter((f) => f.endsWith('.js'))) {
  const p = join(OUT, 'assets', f)
  const src = readFileSync(p, 'utf8')
  let out = src.includes('\uFFFD') ? src.replaceAll('\uFFFD', '\\uFFFD') : src
  // Root-relative public paths in code ("/media/v13/...", "/audio/...") resolve against
  // the document, so "./" keeps them inside the bundle's folder before any request is made.
  out = out.replace(/(["'`])\/(audio|media|fonts|favicon[^"'`]*|apple-touch-icon\.png)(?=[/"'`])/g, '$1./$2')
  if (out !== src) writeFileSync(p, out)
}
const html = join(OUT, 'index.html')
writeFileSync(html, readFileSync(html, 'utf8').replace(/(href|src)="\/(?!\/)/g, '$1="./'))

if (!process.argv.includes('--skip-images')) run(`node scripts/playground/fetch-images.mjs ${OUT}`)
const count = (d) => readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? count(join(d, e.name)) : 1), 0)
console.log(`\n${OUT}: ${count(OUT)} files${existsSync(join(OUT, 'pg-img')) ? '' : ' (no cover photos)'}`)
