import contextMd from '../../../docs/briefs/EUGENE-CONTEXT.md?raw'

/*
 * Start here → "Your asks" (U147, J206): the business owner's list of asks
 * (§0 of the context brief) read at build time, so the tracker can never
 * disagree with the document. Personal names are replaced on screen.
 */

export type AskStatus = 'done' | 'live' | 'partial' | 'planned' | 'waiting' | 'received' | 'open' | 'parked'

export const ASK_STATUS_LABEL: Record<AskStatus, string> = {
  done: 'Done',
  live: 'On staging or production',
  partial: 'Partial',
  planned: 'Planned',
  waiting: 'Waiting',
  received: 'Received',
  open: 'Open',
  parked: 'Parked',
}

export interface Ask {
  id: string
  ask: string
  from: string
  statusText: string
  status: AskStatus
  link?: { to: string; label: string }
}

/** Pages that answer an ask, where they exist. */
export const ASK_LINKS: Record<string, { to: string; label: string }> = {
  A1: { to: '/admin/ai-brain', label: 'AI brain' },
  A40: { to: '/admin/ai-brain', label: 'AI brain' },
  A43: { to: '/admin/ai-brain', label: 'AI brain' },
  A5: { to: '/admin/ai-brain?tab=detail#features', label: 'Feature ranking' },
  A7: { to: '/admin/ai-brain?tab=detail#weekly', label: 'Weekly report' },
  A44: { to: '/admin/personas', label: 'Personas' },
  A22: { to: '/admin/stateflips?tab=detail#sf-cohort', label: 'Sleep cohort graph' },
  A23: { to: '/admin/stateflips?tab=detail#sf-worked-out', label: 'How it is calculated' },
  A29: { to: '/admin/stateflips', label: 'StateFlips' },
  A2: { to: '/admin/stateflips', label: 'StateFlips' },
  A3: { to: '/admin/reports/cost?tab=detail#goal-graph', label: 'Cost report graph' },
  A24: { to: '/admin/akps', label: 'AKPs' },
  A25: { to: '/admin/personas', label: 'Personas' },
  A26: { to: '/admin/stateflips', label: 'StateFlips' },
  A27: { to: '/admin/session-builder', label: 'How a session is built' },
  A28: { to: '/admin/session-builder', label: 'How a session is built' },
  A30: { to: '/admin/akps?family=brand#akp-all', label: 'Brand AKPs' },
  A37: { to: '/admin/akps', label: 'AKPs (graph)' },
  A42: { to: '/admin', label: 'Start here' },
  A45: { to: '/admin/akps?family=product#akp-all', label: 'Product AKPs' },
  A9: { to: '/admin/reports/cost', label: 'Cost report' },
  A10: { to: '/admin/reports', label: 'Reports' },
  A12: { to: '/admin/healing-map', label: 'Wellness map' },
  A4: { to: '/admin/therapeutic-funnel', label: 'Therapeutic funnel' },
  A31: { to: '/admin/reports/cost?tab=detail#metric-lines', label: 'Metric lines' },
  A6: { to: '/wiki/api', label: 'API v2 (wiki)' },
  A39: { to: '/wiki/b2b2c/owner-thesis', label: 'His thesis' },
  A17: { to: '/wiki/b2b2c/owner-thesis', label: 'His thesis' },
}

export function statusOf(text: string): AskStatus {
  const t = text.toLowerCase()
  if (/^done/.test(t)) return 'done'
  if (/^partial/.test(t)) return 'partial'
  if (/on staging|production/.test(t)) return 'live'
  if (/parked/.test(t)) return 'parked'
  if (/waiting|needs permission/.test(t)) return 'waiting'
  if (/planned|agreed/.test(t)) return 'planned'
  if (/received|saved/.test(t)) return 'received'
  return 'open'
}

/** No personal names on screen: "Eugene" → "the business owner", "Hussein" → "a designer". */
export const plain = (s: string) =>
  s
    .replace(/\*\*/g, '')
    .replace(/Eugene['’]s/g, 'the business owner’s')
    .replace(/Eugene/g, 'the business owner')
    .replace(/Hussein['’]s/g, 'a designer’s')

export function parseAsks(md: string): Ask[] {
  const start = md.indexOf('## 0.')
  if (start < 0) return []
  const end = md.indexOf('\n## ', start + 5)
  const section = md.slice(start, end < 0 ? undefined : end)
  const out: Ask[] = []
  for (const line of section.split('\n')) {
    const m = /^\|\s*(A\d+)\s*\|(.*)\|(.*)\|(.*)\|\s*$/.exec(line)
    if (!m) continue
    const statusText = plain(m[4].trim())
    out.push({ id: m[1], ask: plain(m[2].trim()), from: plain(m[3].trim()), statusText, status: statusOf(statusText), link: ASK_LINKS[m[1]] })
  }
  return out.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))
}

export const OWNER_ASKS: Ask[] = parseAsks(contextMd)
