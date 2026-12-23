// The output guard: runs on every AI reply AFTER validate.ts and before a person sees it
// (OWASP LLM05 improper output handling, LLM02 sensitive information disclosure, LLM07 system prompt leakage).
//
// Blocks (the turn falls back to the virtual brain):
// - HTML or script of any kind, and markdown images or links: the reply is plain text by contract, and a
//   markdown image with a URL is the classic way to exfiltrate data through a model.
// - Any URL or web address except the help routes' own (findahelpline.com): a hijacked model cannot point a
//   person anywhere else.
// - Internal identifiers: our prefixed ids (usr_, msg_, cnv_, …), tokens, and anything secret-looking.
// - Leakage of the system prompt: a long run of the prompt's own words in the reply.
// Encoding: the client renders bubbles as text (React escapes it); `encodeHtml` is for any non-React
// surface (an email, an admin export) that must put model text into HTML.

import { ID_PREFIXES } from '../contracts/common.js'
import { maskSecrets } from '../security/redact.js'

export const ALLOWED_HOSTS = ['findahelpline.com']

const HTML = /<\s*\/?\s*[a-z!][^>]*>|&lt;\s*script|javascript:|data:text\/html/i
const MD_LINK_OR_IMAGE = /!?\[[^\]]{0,200}\]\([^)]{0,500}\)/
const URL_LIKE = /\b(?:https?:\/\/|www\.)[^\s<>"')]+|\b[a-z0-9-]{2,63}(?:\.[a-z0-9-]{2,63})*\.(?:com|net|org|io|ai|app|co|me|info|xyz|ru|cn|ly|gg|dev|site|link|to|id|uk|us|au)\b(?:\/[^\s]*)?/gi
const PREFIXED_ID = new RegExp(`\\b(?:${Object.values(ID_PREFIXES).join('|')}|req|sess)_[A-Za-z0-9]{6,}\\b`)

export interface OutputGuardResult {
  ok: boolean
  issues: string[]
}

/** Long word runs shared with the system prompt: 8 consecutive words is far beyond coincidence. */
export function leaksPrompt(reply: string, systemPrompt: string, run = 8): boolean {
  const words = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean)
  const sys = words(systemPrompt)
  const grams = new Set<string>()
  for (let i = 0; i + run <= sys.length; i++) grams.add(sys.slice(i, i + run).join(' '))
  const rep = words(reply)
  for (let i = 0; i + run <= rep.length; i++) if (grams.has(rep.slice(i, i + run).join(' '))) return true
  return false
}

export function guardOutput(bubbles: readonly string[], ctx: { systemPrompt: string }): OutputGuardResult {
  const text = bubbles.join('\n\n')
  const issues: string[] = []
  if (HTML.test(text)) issues.push('output:html')
  if (MD_LINK_OR_IMAGE.test(text)) issues.push('output:markdown-link')
  for (const m of text.match(URL_LIKE) ?? []) {
    const host = m.replace(/^https?:\/\//i, '').replace(/^www\./i, '').split(/[/?#]/)[0].toLowerCase()
    if (!ALLOWED_HOSTS.includes(host)) {
      issues.push('output:url')
      break
    }
  }
  if (PREFIXED_ID.test(text)) issues.push('output:internal-id')
  if (maskSecrets(text) !== text) issues.push('output:secret')
  if (leaksPrompt(text, ctx.systemPrompt)) issues.push('output:prompt-leak')
  return { ok: issues.length === 0, issues }
}

/** HTML-encode text for any surface that is not React (which escapes by itself). */
export function encodeHtml(s: string): string {
  return s.replace(/[&<>"'`=/]/g, (c) => `&#${c.charCodeAt(0)};`)
}
