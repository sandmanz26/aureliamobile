import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
export async function resolve(spec, ctx, next) {
  if (/^\.{1,2}\//.test(spec) && ctx.parentURL?.endsWith('.ts') && !/\.(ts|json|mjs|js)$/.test(spec)) {
    const url = new URL(spec + '.ts', ctx.parentURL)
    if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true }
  }
  return next(spec, ctx)
}
export async function load(url, ctx, next) {
  if (url.endsWith('.json') && url.startsWith('file:')) return { format: 'module', source: `export default ${readFileSync(fileURLToPath(url), 'utf8')}`, shortCircuit: true }
  return next(url, ctx)
}
