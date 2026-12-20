// Node module-customization hook (J431): loads the frozen engine file with ./points.mjs applied, at its own URL. Only a
// process that registered it (./register.mjs) sees the hook points; the file on disk never changes.
import { patch } from './points.mjs'

const ENGINE = new URL('../iteration1/simulate.mjs', import.meta.url).href
export async function load(url, context, next) {
  const r = await next(url, context)
  if (url !== ENGINE) return r
  return { ...r, format: 'module', source: patch(String(r.source)) }
}
