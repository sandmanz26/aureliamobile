// 9th (J477): 9d's minimal MCP server (JSON-RPC over stdio), with the brain module as an argument so the 9th and the 10th
// share it: `node mcp.mjs <brain module path>`. One process per coach turn; state in the JSON file BRAIN_STATE names.
import { readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'
const { tools } = await import(pathToFileURL(process.argv[2]).href)
const file = process.env.BRAIN_STATE
const load = () => JSON.parse(readFileSync(file, 'utf8'))
const send = (m) => process.stdout.write(JSON.stringify(m) + '\n')
createInterface({ input: process.stdin }).on('line', (line) => {
  let m
  try { m = JSON.parse(line) } catch { return }
  if (m.method === 'initialize') return send({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: 'brain', version: 'v4+patch' } } })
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
