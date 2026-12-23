// Redaction before anything is logged or sent to an error reporter, and PII scrubbing before text
// reaches the AI.
//
// Logging rule (D8, OWASP Logging cheat sheet "data to exclude"): logs carry ids, levels, outcomes,
// counts, tokens, cost and latency. Never message text, notes, health notes, tokens, cookies, keys,
// connection strings or IP addresses. `redactForLog` enforces it on any object: sensitive KEYS are
// replaced whole, and secret-looking VALUES inside any other string are masked.
//
// Prompt rule (OWASP LLM02, data minimisation): the AI gets the person's words and the brain state,
// with a pseudonymous id at most. `scrubPii` masks emails, phone numbers, card-like and id-like digit
// runs, URLs with credentials, and bearer tokens a person might paste. Applied to the text sent to the
// AI and to the text stored, AFTER the safety screen has read the original (so masking can never hide a
// crisis phrase from the screen).

/** Keys whose values are never logged, matched case-insensitively on the whole key or a word in it. */
const SENSITIVE_KEY = /(^|[_\-.])(text|note|notes|message|messages|content|body|prompt|reply|bubbles|healthnotes|health_notes|conditions|password|passcode|secret|token|accesstoken|refreshtoken|authorization|cookie|set-cookie|apikey|api_key|key|pepper|dsn|database_url|connection|ip|x-forwarded-for|x-real-ip|invitecode|invite_code|devicekey|device_key|email|phone)($|[_\-.])/i

const SECRET_VALUES: { name: string; re: RegExp }[] = [
  { name: 'bearer', re: /\bBearer\s+[A-Za-z0-9._~+/=-]{8,}/gi },
  { name: 'access-token', re: /\bat1\.[a-z0-9-]{1,16}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g },
  { name: 'refresh-token', re: /\brt1\.[A-Za-z0-9_-]{8,64}\.[A-Za-z0-9_-]{20,}/g },
  { name: 'jwt', re: /\beyJ[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/g },
  { name: 'api-key', re: /\b(sk|pk|rk|xox[abpr]|ghp|gho|ghs|github_pat|AKIA|AIza)[-_A-Za-z0-9]{12,}/g },
  { name: 'pg-url', re: /\bpostgres(ql)?:\/\/[^\s'"]+/gi },
  { name: 'url-credentials', re: /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]+@[^\s'"]+/gi },
  { name: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----[\s\S]*?-----END [A-Z ]*PRIVATE KEY-----/g },
]

const PII_VALUES: { name: string; re: RegExp; mask: string }[] = [
  { name: 'email', re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, mask: '[email]' },
  { name: 'card-or-id', re: /\b(?:\d[ -]?){13,19}\b/g, mask: '[number]' },
  { name: 'phone', re: /(?:\+\d{1,3}[\s.-]?)?(?:\(?\d{2,4}\)?[\s.-]?){2,4}\d{3,4}\b/g, mask: '[phone]' },
  { name: 'ipv4', re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g, mask: '[ip]' },
]

/** Mask secret-looking substrings in one string. */
export function maskSecrets(s: string): string {
  let out = s
  for (const { name, re } of SECRET_VALUES) out = out.replace(re, `[redacted ${name}]`)
  return out
}

/**
 * Mask personal identifiers a person might type. Short numbers ("3 minutes", "21:30", "0 to 10")
 * survive: the phone pattern needs at least 7 digits in groups.
 */
export function scrubPii(s: string): string {
  let out = maskSecrets(s)
  for (const { re, mask } of PII_VALUES) {
    out = out.replace(re, (m) => (m.replace(/\D/g, '').length >= 7 || !/\d/.test(m) || mask === '[email]' ? mask : m))
  }
  return out
}

/** A log-safe copy of any value. Depth- and size-limited; never throws. */
export function redactForLog(value: unknown, depth = 0): unknown {
  try {
    if (depth > 6) return '[depth]'
    if (typeof value === 'string') return maskSecrets(value).slice(0, 500)
    if (typeof value !== 'object' || value === null) return value
    if (value instanceof Error) return { name: value.name, message: maskSecrets(value.message).slice(0, 200) }
    if (Array.isArray(value)) return value.slice(0, 50).map((v) => redactForLog(v, depth + 1))
    const out: Record<string, unknown> = {}
    for (const [k, v] of Object.entries(value as Record<string, unknown>).slice(0, 100)) {
      out[k] = SENSITIVE_KEY.test(k) ? '[redacted]' : redactForLog(v, depth + 1)
    }
    return out
  } catch {
    return '[unloggable]'
  }
}

export type LogLevel = 'debug' | 'info' | 'warn' | 'error'
export type LogSink = (line: string) => void

/**
 * A structured logger that redacts every field. One JSON line per event, always with the request id.
 * Stack traces are kept out of the line (they can carry values); errors log name and masked message.
 */
export function makeLogger(sink: LogSink = (l) => console.log(l), base: Record<string, unknown> = {}) {
  const emit = (level: LogLevel, event: string, fields: Record<string, unknown> = {}) =>
    sink(JSON.stringify({ level, event, at: new Date().toISOString(), ...(redactForLog({ ...base, ...fields }) as Record<string, unknown>) }))
  return {
    debug: (e: string, f?: Record<string, unknown>) => emit('debug', e, f),
    info: (e: string, f?: Record<string, unknown>) => emit('info', e, f),
    warn: (e: string, f?: Record<string, unknown>) => emit('warn', e, f),
    error: (e: string, f?: Record<string, unknown>) => emit('error', e, f),
    child: (more: Record<string, unknown>) => makeLogger(sink, { ...base, ...more }),
  }
}
export type Logger = ReturnType<typeof makeLogger>
