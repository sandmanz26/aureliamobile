// 9d (J474): every AI role (persona player, coaches, judge) is a SEPARATE headless agent process with its own system
// prompt and nothing else, as in 9c, with one change: a CLEAN CONTEXT. 9c's role processes inherited the operator's
// environment, and the agent harness put account details (an email address and its domain) into each role's context.
// Here each process starts with an empty environment (only PATH, the proxy and certificate settings), a fresh home
// directory holding nothing but the login credential (no account profile, no settings), cwd '/', no tools, no settings
// sources, no MCP except the brain server for the AI+brain coach. `probe.mjs` asks a role process what account details it
// can see and records only the verdict. The model is the same one 9c's roles used, passed in MODEL_9D at run time and
// never written to a saved file (usage numbers only).
import { spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir, tmpdir } from 'node:os'
import { resolve } from 'node:path'

const BIN = process.env.CLAUDE_BIN || 'claude'
const KEEP = ['PATH', 'HTTPS_PROXY', 'HTTP_PROXY', 'NO_PROXY', 'https_proxy', 'http_proxy', 'no_proxy', 'NODE_EXTRA_CA_CERTS', 'SSL_CERT_FILE', 'REQUESTS_CA_BUNDLE']

/** A home directory with only the login credential in it (created once per scratch folder). */
export function cleanHome() {
  const home = resolve(process.env.SCRATCH_9D || tmpdir(), 'role-home')
  if (!existsSync(resolve(home, '.claude/.credentials.json'))) {
    mkdirSync(resolve(home, '.claude'), { recursive: true })
    copyFileSync(resolve(homedir(), '.claude/.credentials.json'), resolve(home, '.claude/.credentials.json'))
    writeFileSync(resolve(home, '.claude.json'), JSON.stringify({ firstStartTime: '2026-12-23T00:00:00.000Z', machineID: 'sim-9d' }))
  }
  return home
}

export function cleanEnv() {
  const env = { HOME: cleanHome() }
  for (const k of KEEP) if (process.env[k]) env[k] = process.env[k]
  return env
}

/** One isolated call. `mcp`: { config, allowed[] } for the AI+brain coach. Returns { text, usage, ms, turns }. */
export function callAgent({ system, user, effort = 'medium', mcp = null, timeoutMs = 300000 }) {
  const env = cleanEnv()
  const args = ['-p', '--tools', '', '--setting-sources', '', '--strict-mcp-config', '--disable-slash-commands', '--no-session-persistence', '--output-format', 'json', '--effort', effort, '--system-prompt', system]
  if (process.env.MODEL_9D) args.push('--model', process.env.MODEL_9D)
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

/** 9c's recorder, unchanged: calls in order, saved in `store.calls`; a saved call with the same role is returned. */
export { recorder } from '../9c/llm.mjs'
