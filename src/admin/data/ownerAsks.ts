import contextMd from '../../../docs/briefs/EUGENE-CONTEXT.md?raw'
import { RELEASES } from '../../versions/releases'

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
  // U204 (J283): pages that existed but were not linked from the tracker.
  A13: { to: '/admin/reports/competitors', label: 'Competitors report' },
  A47: { to: '/admin/api-hub', label: 'API Hub' },
  A48: { to: '/admin/api-hub', label: 'API Hub' },
  A49: { to: '/admin/command-center', label: 'Command Center' },
  A60: { to: '/admin/stateflips', label: 'StateFlips' },
  A66: { to: '/admin/akp-proposal-2-1', label: 'AKP proposal 2.1' },
  A67: { to: '/admin/akps', label: 'AKPs' },
  A68: { to: '/admin/akps?view=pipeline', label: 'Media pipeline' },
  A69: { to: '/admin/akp-proposal-2', label: 'AKP proposal 2.0' },
  A73: { to: '/admin/akps?view=tree', label: 'AKP tree' },
  A74: { to: '/admin/chapters', label: 'Chapters' },
  A75: { to: '/admin/chapters', label: 'Chapters' },
  A79: { to: '/admin/session-builder', label: 'How a session is built' },
  A80: { to: '/admin/personas', label: 'Personas' },
  A81: { to: '/admin/akp-proposal-2-1', label: 'AKP proposal 2.1' },
  A82: { to: '/admin/akp-proposal-2-1', label: 'AKP proposal 2.1' },
  A83: { to: '/admin/akp-proposal-2-1', label: 'AKP proposal 2.1' },
  // U213 (J298): staging only, so linked only where the page exists.
  ...(RELEASES.akpInsights
    ? { A84: { to: '/admin/akp-insights', label: 'AKP Insights' }, A85: { to: '/admin/akp-insights#ai-judge', label: 'AKP Insights' }, A86: { to: '/admin/akp-insights#ai-network', label: 'AKP Insights' } }
    : {}),
  // U217 (J304): staging only, so these point at the new views only where they exist.
  ...(RELEASES.stateFlipDepth
    ? {
        A3: { to: '/admin/stateflips?tab=detail&view=any', label: 'Any StateFlip' },
        A52: { to: '/admin/stateflips?tab=detail&view=any#sf-any-chapters', label: 'Cost per chapter' },
      }
    : {}),
  // U218 (J305): staging only, so linked only where the page exists.
  ...(RELEASES.akpExplorer ? { A37: { to: '/admin/akp-explorer', label: 'AKP Explorer' } } : {}),
  // U251: staging only, so linked only where the page exists.
  ...(RELEASES.brainPredict
    ? {
        A1: { to: '/admin/predictions', label: 'Predictions' },
        A51: { to: '/admin/predictions', label: 'Predictions' },
        A5: { to: '/admin/predictions#features', label: 'Predictions · Features' },
        A59: { to: '/admin/predictions#per-1000', label: 'Predictions · Per 1,000' },
      }
    : {}),
}

export function statusOf(text: string): AskStatus {
  const t = text.toLowerCase()
  if (/^done/.test(t)) return 'done'
  // U204: "partly done" and "drafted" are partial, not "not started yet".
  if (/^(partial|partly|drafted)/.test(t)) return 'partial'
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

/**
 * U204: the status lines in the brief carry our internal update ids (U###,
 * J###, O##) and repository paths. The business owner cannot open either, so
 * they are dropped on screen; the brief keeps them for us.
 */
export const withoutIds = (s: string) =>
  s
    .replace(/`[^`]*\/[^`]*`/g, 'a note in the team documents')
    .replace(/`/g, '')
    .replace(/\bdocs\/[\w./-]+\.md\b/g, 'a note in the team documents')
    .replace(/\s+since [UJ]\d{2,3}\b/g, '')
    .replace(/\b[UJO]\d{2,3}\b/g, '')
    .replace(/\(\s*(?:[,;]\s*)*\)/g, '')
    .replace(/\(\s*(?:[,;]\s*)+/g, '(')
    .replace(/(?:\s*[,;])+\s*\)/g, ')')
    .replace(/\(\s*(?:and\s*)?\)/g, '')
    .replace(/,\s*(?:,\s*)+/g, ', ')
    .replace(/\s+([,;:)])/g, '$1')
    .replace(/\s{2,}/g, ' ')
    .trim()

export function parseAsks(md: string): Ask[] {
  const start = md.indexOf('## 0.')
  if (start < 0) return []
  const end = md.indexOf('\n## ', start + 5)
  const section = md.slice(start, end < 0 ? undefined : end)
  const out: Ask[] = []
  for (const line of section.split('\n')) {
    const m = /^\|\s*(A\d+)\s*\|(.*)\|(.*)\|(.*)\|\s*$/.exec(line)
    if (!m) continue
    const statusText = withoutIds(plain(m[4].trim()))
    out.push({ id: m[1], ask: withoutIds(plain(m[2].trim())), from: plain(m[3].trim()), statusText, status: statusOf(statusText), link: ASK_LINKS[m[1]] })
  }
  return out.sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))
}

export const OWNER_ASKS: Ask[] = parseAsks(contextMd)
