// Puts the coach layer (coach-v6.mjs) and its prompt (prompt-v6.md, between the rulers) into index.html, between their
// markers; brain-v4.mjs does the same for the brain's own block. `node build.mjs --write` or `--check` (tested).
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), read = (f) => readFileSync(resolve(here, f), 'utf8')
export const promptText = () => read('prompt-v6.md').split('\n---\n')[1].trim()
export const coachBlock = () => { const s = read('coach-v6.mjs'), end = '// END coach-v6'; return s.slice(s.indexOf('// BEGIN coach-v6'), s.indexOf(end) + end.length) }
const promptBlock = () => `// BEGIN prompt-v6\nconst RULES=${JSON.stringify(promptText()).replace(/</g, '\\u003c')};\n// END prompt-v6`
const swap = (html, name, block) => {
  const a = html.indexOf(`// BEGIN ${name}`), e = `// END ${name}`, b = html.indexOf(e)
  if (a < 0 || b < 0) throw new Error(`index.html has no ${name} markers`)
  return html.slice(0, a) + block + html.slice(b + e.length)
}
export const build = (html = read('index.html')) => swap(swap(html, 'coach-v6', coachBlock()), 'prompt-v6', promptBlock())
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const now = read('index.html'), next = build(now)
  if (process.argv.includes('--write')) { writeFileSync(resolve(here, 'index.html'), next); console.log('coach page: written') }
  else { console.log(now === next ? 'coach page: identical' : 'coach page: DIFFERS (run --write)'); process.exit(now === next ? 0 : 1) }
}
