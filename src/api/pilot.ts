import { z } from 'zod'
import { requestJson } from '../lib/http'
import { ADMIN_HEADER, type PilotEvent } from '../pilot/shape'

/**
 * /api/pilot (U317, J424): the real check-in pilot. See api/pilot.ts. Participants send events and can delete their
 * own; every read needs the admin token, which the admin page keeps in sessionStorage and sends as a header.
 */

const notConfigured = z.object({
  configured: z.literal(false),
  kv: z.boolean().optional(),
  token: z.boolean().optional(),
  production: z.boolean().optional(),
  scope: z.string().optional(),
})

export const sendResponse = z.union([
  notConfigured.extend({ stored: z.literal(false).optional() }),
  z.object({ configured: z.literal(true), stored: z.literal(true), safety: z.enum(['crisis', 'care']).optional() }),
])
export type SendResponse = z.infer<typeof sendResponse>

export const deleteResponse = z.union([notConfigured, z.object({ configured: z.literal(true), deleted: z.literal(true) })])

export const codeRecord = z.object({ code: z.string(), label: z.string().optional(), createdAt: z.string(), revokedAt: z.string().optional() })
export type CodeRecord = z.infer<typeof codeRecord>

/** Stored events are read loosely: one malformed row is dropped by the admin model, not the whole page. */
export const pilotData = z.object({
  configured: z.literal(true),
  scope: z.string().optional(),
  environment: z.string().optional(),
  codes: z.array(codeRecord),
  participants: z.array(z.object({ pid: z.string(), events: z.array(z.record(z.string(), z.unknown())) })),
  deleted: z.number(),
})
export type PilotData = z.infer<typeof pilotData>

export const adminRead = z.union([notConfigured, pilotData])
export type AdminRead = z.infer<typeof adminRead>

/** The admin read's key: a try counter, never the token. */
export const pilotKeys = { admin: (attempt: number) => ['pilot', 'admin', attempt] as const }

export function sendPilotEvent(code: string, pid: string, event: PilotEvent) {
  return requestJson('/api/pilot', { schema: sendResponse, method: 'POST', body: { code, pid, event } })
}

export function deletePilotData(pid: string) {
  return requestJson('/api/pilot', { schema: deleteResponse, method: 'DELETE', body: { pid } })
}

export function fetchPilotAdmin(token: string, signal?: AbortSignal) {
  return requestJson('/api/pilot', { schema: adminRead, signal, headers: token ? { [ADMIN_HEADER]: token } : {} })
}

export function pilotAdminCommand(token: string, body: { admin: 'create-code'; label?: string } | { admin: 'revoke-code'; code: string }) {
  return requestJson('/api/pilot', { schema: z.object({ configured: z.literal(true), code: codeRecord }), method: 'POST', body, headers: { [ADMIN_HEADER]: token } })
}
