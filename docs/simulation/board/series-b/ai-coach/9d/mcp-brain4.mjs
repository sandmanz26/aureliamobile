// 9d (J474): the brain v4 tools (with the 9d patch layer) as a minimal MCP server (JSON-RPC over stdio), so the C-AI+brain coach calls them the
// way the artifact's AI does (`sample` with tools). One process per coach turn; the state lives in the JSON file named by
// BRAIN_STATE ({ S, ctx, flags, calls }) and is written back after every call. No SDK, no network.
import { readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { tools } from './brain4.mjs'

const file = process.env.BRAIN_STATE
const load = () => JSON.parse(readFileSync(file, 'utf8'))
const send = (m) => process.stdout.write(JSON.stringify(m) + '\n')
const rl = createInterface({ input: process.stdin })
rl.on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.method === 'initialize') return send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'brain', version: 'v4+9d-patch' } } })
  if (m.method === 'tools/list') { const st = load(); return send({ jsonrpc: '2.0', id: m.id, result: { tools: tools(st.S, st.ctx, st.flags).map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) } }) }
  if (m.method === 'tools/call') {
    const st = load()
    const t = tools(st.S, st.ctx, st.flags).find((x) => x.name === m.params?.name)
    let out, isError = false
    try { if (!t) throw new Error('Unknown tool'); out = t.execute(m.params?.arguments ?? {}) } catch (e) { out = { error: e.message }; isError = true }
    st.calls.push({ name: m.params?.name, input: m.params?.arguments ?? {}, output: out, error: isError })
    writeFileSync(file, JSON.stringify(st))
    return send({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: JSON.stringify(out) }], isError } })
  }
  if (m.id !== undefined) send({ jsonrpc: '2.0', id: m.id, result: {} })
})
