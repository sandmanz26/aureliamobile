// The mini backend on your own machine (ROLLOUT.md phase 0, J504):  npm run mb:dev
// Listens on 127.0.0.1 only. In-memory: nothing is stored on disk and a restart forgets everything. The AI is the
// mock that follows the brain, so no key and no network are needed. Not for real people, and never deployed: Vercel
// only serves files under `api/`, and this is not one.
import { createServer } from 'node:http'
import { resolve } from 'node:path'
import { loadCatalogue } from '../src/brain/catalogue.js'
import { LOCAL_ORIGIN, localWorld } from '../src/http/local.js'

const port = Number(process.argv[2] ?? 8787)
const real = process.argv.includes('--ai=real')
// `--ai=real`: the provider adapter, with the key and model ids from the environment (scripts/provider.ts).
const ai = real ? await (await import('./provider.js')).realClient() : undefined
const world = localWorld({ ai, catalogue: loadCatalogue((process.env.BRAIN_VERSION as 'v2' | 'v6' | undefined) ?? 'v6', resolve(import.meta.dirname, '../..')), aiEnabled: !process.argv.includes('--no-ai') })
const MAX_BODY = 64 * 1024

const server = createServer((req, res) => {
  const chunks: Buffer[] = []
  let size = 0
  req.on('data', (c: Buffer) => { size += c.length; if (size <= MAX_BODY) chunks.push(c) })
  req.on('end', () => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1')
    if (size > MAX_BODY) { res.writeHead(413).end(); return }
    if (req.method === 'OPTIONS') { res.writeHead(204, { 'Access-Control-Allow-Origin': LOCAL_ORIGIN, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE' }).end(); return }
    const headers = Object.fromEntries(Object.entries(req.headers).map(([k, v]) => [k, Array.isArray(v) ? v.join(', ') : v]))
    // The socket's address, never a header the caller wrote.
    headers['x-forwarded-for'] = req.socket.remoteAddress ?? undefined
    world.app.handle({ method: req.method ?? 'GET', path: url.pathname, query: Object.fromEntries(url.searchParams), headers, body: chunks.length ? Buffer.concat(chunks) : undefined }).then(
      (r) => { res.writeHead(r.status, r.headers).end(r.body === undefined ? undefined : JSON.stringify(r.body)) },
      () => { res.writeHead(500, { 'Content-Type': 'application/problem+json' }).end(JSON.stringify({ code: 'internal', title: 'Something went wrong', status: 500 })) },
    )
  })
})
server.listen(port, '127.0.0.1', async () => {
  const code = await world.invite()
  console.log(`Aurelia mini backend, local, in memory. http://127.0.0.1:${port}/v1`)
  console.log(`AI: ${world.deps.flags.aiEnabled ? real ? 'REAL provider (key from the environment; every reply is billed)' : 'mock that follows the brain' : 'off (the virtual brain answers)'} · media: off`)
  console.log(`One invite code for this run (single use, gone on restart): ${code}`)
  console.log('Try:  npm run mb:smoke   (walks a first evening against this server)')
})
