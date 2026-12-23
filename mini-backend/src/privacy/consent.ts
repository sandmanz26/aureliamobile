// Consent, enforced in code before any processing (UU PDP Art. 20 and 22, GDPR Art. 9(2)(a) and 7(3);
// SAFETY-PRIVACY.md §1).
//
// The ledger is append-only: a grant and a withdrawal are both rows. The CURRENT state of a kind is its
// newest row. (Before J475 the turn handler treated "any granted row" as consent, so a withdrawal was
// ignored; `currentConsents` fixes that and is the only way code reads consent now.)
//
// Purposes and what they need:
// - `chat` (any coach turn, check-in, plan): terms + health_data, currently granted, and an answer on
//   ai_processing (granted or withdrawn). A person who never answered has not finished onboarding (422).
// - `ai` (sending text to the AI supplier): ai_processing currently granted. Withdrawn → the virtual brain
//   answers instead (SAFETY-PRIVACY.md §1.6: "withdrawing ai_processing moves the person to the virtual
//   brain at once").
// - `research_text` (keeping flagged text for the safety reviewer): research currently granted.
// - `analytics` (product events): analytics currently granted.
// A consent row whose text version is not the current one counts as not given once `currentVersions` is
// supplied (a new wording asks again, SAFETY-PRIVACY.md §1.7).

import type { ConsentKind, ConsentRecord } from '../contracts/account.js'

export type Purpose = 'chat' | 'ai' | 'research_text' | 'analytics'

export interface ConsentView {
  /** Kind → newest row, or undefined if never answered. */
  latest: Partial<Record<ConsentKind, ConsentRecord>>
  granted: (kind: ConsentKind) => boolean
  answered: (kind: ConsentKind) => boolean
}

export function currentConsents(rows: readonly ConsentRecord[], currentVersions?: Partial<Record<ConsentKind, string>>): ConsentView {
  const latest: Partial<Record<ConsentKind, ConsentRecord>> = {}
  rows.forEach((r, i) => {
    const prev = latest[r.kind]
    // Newest by time; on a tie the later row in the ledger wins.
    if (!prev || Date.parse(r.at) > Date.parse(prev.at) || (Date.parse(r.at) === Date.parse(prev.at) && i >= rows.indexOf(prev))) latest[r.kind] = r
  })
  const versionOk = (k: ConsentKind) => !currentVersions?.[k] || latest[k]?.textVersion === currentVersions[k]
  return {
    latest,
    granted: (k) => latest[k]?.granted === true && versionOk(k),
    answered: (k) => latest[k] !== undefined,
  }
}

export type ConsentDecision = { ok: true } | { ok: false; missing: ConsentKind[] }

export function requireConsent(view: ConsentView, purpose: Purpose): ConsentDecision {
  const need: ConsentKind[] =
    purpose === 'chat' ? ['terms', 'health_data'] : purpose === 'ai' ? ['ai_processing'] : purpose === 'research_text' ? ['research'] : ['analytics']
  const missing = need.filter((k) => !view.granted(k))
  if (purpose === 'chat' && !view.answered('ai_processing')) missing.push('ai_processing')
  return missing.length ? { ok: false, missing } : { ok: true }
}
