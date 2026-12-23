// The second gate on staff routes: a role is never enough on its own.
//
// Options (security/THREAT-MODEL.md "admin"; config `ADMIN_GATE`):
// - `mfa` (default): the staff session must carry a second factor in `amr`: `totp` (src/auth/totp.ts),
//   `webauthn`, or `mfa` from the company's identity provider (staff SSO). Recommended for the pilot.
// - `allowlist`: the request must come from an allowlisted network (the office or a VPN egress), checked
//   here AND, ideally, by a Vercel WAF rule in front. Weaker on its own: an allowlisted laptop with a
//   stolen token passes. Acceptable for phase 2 only (one reviewer).
// - `mfa_and_allowlist`: both. The strongest; needs a fixed egress address.
// Phase 2's interim `ADMIN_API_TOKEN` (SECURITY.md §3) is a shared secret, not a person: it maps to a
// principal with amr ['token'], which this gate refuses in `mfa` mode, so it only works with `allowlist`.

import type { Principal } from './rbac.js'

export type AdminGateMode = 'mfa' | 'allowlist' | 'mfa_and_allowlist'

export const SECOND_FACTORS = new Set(['totp', 'webauthn', 'mfa', 'hwk'])

function ipv4ToInt(ip: string): number | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip)
  if (!m) return null
  const parts = m.slice(1).map(Number)
  if (parts.some((p) => p > 255)) return null
  return ((parts[0] << 24) >>> 0) + (parts[1] << 16) + (parts[2] << 8) + parts[3]
}

/** Exact IPs (v4 or v6, compared as text) or IPv4 CIDR blocks ("203.0.113.0/24"). */
export function ipAllowed(ip: string | undefined, allowlist: readonly string[]): boolean {
  const first = (ip ?? '').split(',')[0].trim()
  if (!first) return false
  for (const entry of allowlist) {
    if (!entry.includes('/')) {
      if (entry.toLowerCase() === first.toLowerCase()) return true
      continue
    }
    const [base, bitsStr] = entry.split('/')
    const bits = Number(bitsStr)
    const a = ipv4ToInt(first)
    const b = ipv4ToInt(base)
    if (a === null || b === null || !Number.isInteger(bits) || bits < 8 || bits > 32) continue
    const mask = bits === 32 ? 0xffffffff : (~((1 << (32 - bits)) - 1)) >>> 0
    if ((a & mask) >>> 0 === (b & mask) >>> 0) return true
  }
  return false
}

export function secondFactorOk(p: Principal, ctx: { mode: AdminGateMode; ip: string | undefined; allowlist: readonly string[] }): boolean {
  if (p.kind !== 'staff') return false
  const mfa = p.amr.some((m) => SECOND_FACTORS.has(m))
  const net = ipAllowed(ctx.ip, ctx.allowlist)
  if (ctx.mode === 'mfa') return mfa
  if (ctx.mode === 'allowlist') return net
  return mfa && net
}
