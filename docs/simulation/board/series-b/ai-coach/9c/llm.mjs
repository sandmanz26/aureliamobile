// 9c (J472): every AI role (persona player, C-AI coach, C-AI+brain coach, judge) is a SEPARATE headless agent process
// with its own system prompt and nothing else: no repository, no project instructions, no skills, no memory. The coach's
// rules never reach a player and the player's profile never reaches a coach. Each call is recorded in the run file in
// order; a re-run reads the saved call instead of calling again (the saved files are the record).
// Model and vendor names are not written to the saved files (usage numbers only).
import { spawn } from 'node:child_process'

const BIN = process.env.CLAUDE_BIN || 'claude'
const STRIP = ['CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD', 'CLAUDE_ADDITIONAL_DIRECTORIES', 'CLAUDE_CODE_USER_EMAIL', 'CLAUDE_EFFORT']

/** One isolated call. `mcp`: { config, allowed[] } for the C-AI+brain coach. Returns { text, usage, ms, turns }. */
export function callAgent({ system, user, effort = 'medium', mcp = null, timeoutMs = 300000 }) {
  const env = { ...process.env }
  for (const k of STRIP) delete env[k]
  const args = ['-p', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--effort', effort, '--system-prompt', system]
  if (mcp) args.push('--mcp-config', JSON.stringify(mcp.config), '--allowedTools', mcp.allowed.join(','))
  return new Promise((resolveP, reject) => {
    const t0 = Date.now()
    const ch = spawn(BIN, args, { cwd: '/', env, stdio: ['pipe', 'pipe', 'pipe'] })
    let out = '', err = ''
    const timer = setTimeout(() => { ch.kill('SIGKILL'); reject(new Error('timeout')) }, timeoutMs)
    ch.stdout.on('data', (d) => { out += d })
    ch.stderr.on('data', (d) => { err += d })
    ch.on('close', () => {
      clearTimeout(timer)
      const line = out.trim().split('\n').reverse().find((l) => l.startsWith('{'))
      try {
        const j = JSON.parse(line)
        if (j.is_error) return reject(new Error(`agent error: ${String(j.result).slice(0, 200)}`))
        const u = j.usage || {}
        resolveP({ text: String(j.result ?? ''), ms: Date.now() - t0, turns: j.num_turns ?? 1, usage: { in: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0) + (u.cache_read_input_tokens || 0), cached: u.cache_read_input_tokens || 0, out: u.output_tokens || 0, usd: +(j.total_cost_usd || 0).toFixed(5) } })
      } catch (e) { reject(new Error(`bad agent output: ${(out || err).slice(0, 300)}`)) }
    })
    ch.stdin.end(user)
  })
}

/** Calls in order, saved in `store.calls`; a saved call with the same role is returned instead of calling again. */
export function recorder(store, save) {
  store.calls ??= []
  let i = 0
  return async function next(role, fn) {
    const k = i++
    const saved = store.calls[k]
    if (saved) { if (saved.role !== role) throw new Error(`call ${k}: saved role ${saved.role}, asked ${role}`); return saved }
    let lastErr
    for (let attempt = 0; attempt < 3; attempt++) {
      try { const r = await fn(); const rec = { k, role, ...r }; store.calls.push(rec); save(); return rec } catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 4000 * (attempt + 1))) }
    }
    throw lastErr
  }
}
