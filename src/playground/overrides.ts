/**
 * The playground's override layer (U288, J384). Pure DOM helpers, used only by
 * `PlaygroundBridge` in the playground build; nothing here runs on staging or
 * production.
 *
 * An override object changes the real app without touching its source:
 * - `tokens`: CSS custom properties set on `:root` (`--color-brand-default`, `--spacing`, ...);
 * - `swaps`: one colour for another everywhere it appears in the app's CSS and SVG
 *   (the gold gradient stops are literal hex values in the components, so a token
 *   alone cannot reach them);
 * - `copy`: text by stable key, on elements marked `data-pg="screen.block.field"`;
 * - `sections`: per screen, which `data-pg-section` blocks are hidden and in what order.
 */

export interface SectionRule {
  hidden?: string[]
  order?: string[]
}

export interface Overrides {
  tokens?: Record<string, string>
  swaps?: Record<string, string>
  copy?: Record<string, string>
  sections?: Record<string, SectionRule>
}

export interface Known {
  tokens: string[]
  copy: string[]
  sections: string[]
}

const TOKEN_NAME = /^--[a-z0-9-]+$/i
const HEX = /^#[0-9a-f]{6}$/i
const MAX_TEXT = 400

/** A CSS value that cannot break out of its declaration or load anything. */
export function safeCssValue(v: unknown): v is string {
  return typeof v === 'string' && v.length > 0 && v.length <= 200 && !/[;{}<>\\]|url\s*\(|expression|@import/i.test(v)
}

/**
 * Keep only what the app reported and what is safe to apply. Used on
 * everything that arrives: from the shell, from storage, and from Claude.
 */
export function sanitizeOverrides(raw: unknown, known?: Partial<Known>): Overrides {
  const out: Overrides = {}
  if (!raw || typeof raw !== 'object') return out
  const r = raw as Record<string, unknown>
  const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {})
  const tokens: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj(r.tokens))) {
    if (!TOKEN_NAME.test(k) || !safeCssValue(v)) continue
    if (known?.tokens && known.tokens.length && !known.tokens.includes(k)) continue
    tokens[k] = v
  }
  if (Object.keys(tokens).length) out.tokens = tokens
  const swaps: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj(r.swaps))) {
    if (HEX.test(k) && typeof v === 'string' && HEX.test(v)) swaps[k.toUpperCase()] = v.toUpperCase()
  }
  if (Object.keys(swaps).length) out.swaps = swaps
  const copy: Record<string, string> = {}
  for (const [k, v] of Object.entries(obj(r.copy))) {
    if (typeof v !== 'string' || v.length > MAX_TEXT) continue
    if (known?.copy && known.copy.length && !known.copy.includes(k)) continue
    copy[k] = v
  }
  if (Object.keys(copy).length) out.copy = copy
  const sections: Record<string, SectionRule> = {}
  for (const [screen, rule] of Object.entries(obj(r.sections))) {
    const rr = obj(rule)
    const keep = (list: unknown) =>
      Array.isArray(list)
        ? [...new Set(list.filter((x): x is string => typeof x === 'string' && (!known?.sections?.length || known.sections.includes(x))))]
        : undefined
    const hidden = keep(rr.hidden)
    const order = keep(rr.order)
    const s: SectionRule = {}
    if (hidden?.length) s.hidden = hidden
    if (order?.length) s.order = order
    if (s.hidden || s.order) sections[screen] = s
  }
  if (Object.keys(sections).length) out.sections = sections
  return out
}

function rgbOf(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const
}

/** Replace each swapped colour in a CSS value, as hex or as the rgb()/rgba() a browser serialises it to. */
export function swapColors(value: string, swaps: Record<string, string>): string {
  let out = value
  for (const [from, to] of Object.entries(swaps)) {
    const [r, g, b] = rgbOf(from)
    const [r2, g2, b2] = rgbOf(to)
    out = out.replace(new RegExp(from, 'gi'), to)
    out = out.replace(new RegExp(`rgba?\\(\\s*${r}\\s*,\\s*${g}\\s*,\\s*${b}\\s*(,\\s*[0-9.]+%?\\s*)?\\)`, 'g'), (_m, a: string | undefined) =>
      a ? `rgba(${r2}, ${g2}, ${b2}${a})` : `rgb(${r2}, ${g2}, ${b2})`,
    )
    out = out.replace(new RegExp(`rgb\\(\\s*${r}\\s+${g}\\s+${b}\\s*(/\\s*[0-9.]+%?\\s*)?\\)`, 'g'), (_m, a: string | undefined) =>
      `rgb(${r2} ${g2} ${b2}${a ? ' ' + a : ''})`,
    )
  }
  return out
}

/** Every token the app's own stylesheets declare on :root, with its declared value, for the shell's controls. */
export function collectTokens(doc: Document): Record<string, string> {
  const names = new Map<string, string>()
  for (const sheet of Array.from(doc.styleSheets)) {
    let rules: CSSRuleList
    try {
      rules = sheet.cssRules
    } catch {
      continue
    }
    const walk = (list: CSSRuleList) => {
      for (const rule of Array.from(list)) {
        if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules && !(rule instanceof CSSStyleRule)) walk((rule as CSSGroupingRule).cssRules)
        if (rule instanceof CSSStyleRule && /(^|,)\s*:root\s*(,|$)/.test(rule.selectorText)) {
          for (let i = 0; i < rule.style.length; i++) {
            const p = rule.style.item(i)
            if (p.startsWith('--') && !names.has(p)) names.set(p, rule.style.getPropertyValue(p).trim())
          }
        }
      }
    }
    walk(rules)
  }
  return Object.fromEntries([...names].sort((a, b) => a[0].localeCompare(b[0])))
}

export interface Reported {
  copy: { key: string; text: string }[]
  sections: { key: string; label: string }[]
}

/** What the current screen offers: copy keys with their original text, and section keys in DOM order. */
export function collectKeys(root: ParentNode): Reported {
  const copy: Reported['copy'] = []
  const seen = new Set<string>()
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-pg]'))) {
    const key = el.dataset.pg!
    if (seen.has(key)) continue
    seen.add(key)
    copy.push({ key, text: el.dataset.pgOrig ?? (el.textContent ?? '').trim() })
  }
  const sections: Reported['sections'] = []
  const seenS = new Set<string>()
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[data-pg-section]'))) {
    const key = el.dataset.pgSection!
    if (seenS.has(key)) continue
    seenS.add(key)
    sections.push({ key, label: el.dataset.pgLabel ?? key })
  }
  return { copy, sections }
}

const STYLE_ID = 'pg-override-style'

/**
 * Apply tokens, copy and sections to the document. Idempotent: calling it
 * again with a smaller object undoes what is no longer asked for.
 * Colour swaps need the CSSOM and live in `applySwaps`.
 */
export function applyOverrides(doc: Document, o: Overrides) {
  const root = doc.documentElement
  if (!doc.getElementById(STYLE_ID)) {
    const st = doc.createElement('style')
    st.id = STYLE_ID
    st.textContent = '[data-pg-hidden]{display:none!important}[data-pg-ordered]{display:flex!important;flex-direction:column!important}'
    doc.head.appendChild(st)
  }
  // Tokens.
  const before = (root.dataset.pgTokens ?? '').split(' ').filter(Boolean)
  const now = Object.keys(o.tokens ?? {})
  for (const name of before) if (!now.includes(name)) root.style.removeProperty(name)
  for (const [name, value] of Object.entries(o.tokens ?? {})) root.style.setProperty(name, value)
  if (now.length) root.dataset.pgTokens = now.join(' ')
  else delete root.dataset.pgTokens
  // Copy.
  for (const el of Array.from(doc.querySelectorAll<HTMLElement>('[data-pg]'))) {
    const key = el.dataset.pg!
    const want = o.copy?.[key]
    if (want !== undefined) {
      if (el.dataset.pgOrig === undefined) el.dataset.pgOrig = (el.textContent ?? '').trim()
      if (el.textContent !== want) el.textContent = want
    } else if (el.dataset.pgOrig !== undefined) {
      el.textContent = el.dataset.pgOrig
      delete el.dataset.pgOrig
    }
  }
  // Sections: hidden.
  const hidden = new Set(Object.values(o.sections ?? {}).flatMap((s) => s.hidden ?? []))
  for (const el of Array.from(doc.querySelectorAll<HTMLElement>('[data-pg-section]'))) {
    if (hidden.has(el.dataset.pgSection!)) el.setAttribute('data-pg-hidden', '')
    else el.removeAttribute('data-pg-hidden')
  }
  // Sections: order. Each parent that holds ordered sections becomes a flex
  // column; the sections trade places among the slots they already hold, so
  // everything else between them stays where it was.
  for (const p of Array.from(doc.querySelectorAll<HTMLElement>('[data-pg-ordered]'))) {
    p.removeAttribute('data-pg-ordered')
    for (const c of Array.from(p.children) as HTMLElement[]) c.style.removeProperty('order')
  }
  for (const rule of Object.values(o.sections ?? {})) {
    if (!rule.order?.length) continue
    const els = rule.order
      .map((k) => doc.querySelector<HTMLElement>(`[data-pg-section="${CSS.escape(k)}"]`))
      .filter((e): e is HTMLElement => !!e)
    const byParent = new Map<HTMLElement, HTMLElement[]>()
    for (const e of els) {
      const p = e.parentElement
      if (!p) continue
      byParent.set(p, [...(byParent.get(p) ?? []), e])
    }
    for (const [p, wanted] of byParent) {
      const kids = Array.from(p.children) as HTMLElement[]
      const slots = kids.map((k, i) => (wanted.includes(k) ? i : -1)).filter((i) => i >= 0)
      const current = slots.map((i) => kids[i])
      if (current.every((k, i) => k === wanted[i])) continue
      p.setAttribute('data-pg-ordered', '')
      kids.forEach((k, i) => k.style.setProperty('order', String(i)))
      wanted.forEach((k, i) => k.style.setProperty('order', String(slots[i])))
    }
  }
}

const originals = new WeakMap<CSSStyleDeclaration, Map<string, string>>()
const touched = new Set<CSSStyleDeclaration>()

/** Swap colours across the app's stylesheets (CSSOM) and SVG paint attributes. */
export function applySwaps(doc: Document, swaps: Record<string, string>) {
  // Undo the last pass.
  for (const st of touched) {
    const orig = originals.get(st)
    if (!orig) continue
    for (const [p, v] of orig) st.setProperty(p, v, st.getPropertyPriority(p))
  }
  touched.clear()
  for (const el of Array.from(doc.querySelectorAll<Element>('[data-pg-orig-paint]'))) {
    const saved = JSON.parse(el.getAttribute('data-pg-orig-paint') ?? '{}') as Record<string, string>
    for (const [a, v] of Object.entries(saved)) el.setAttribute(a, v)
    el.removeAttribute('data-pg-orig-paint')
  }
  if (!Object.keys(swaps).length) return
  const visit = (st: CSSStyleDeclaration) => {
    for (let i = 0; i < st.length; i++) {
      const p = st.item(i)
      const v = st.getPropertyValue(p)
      const next = swapColors(v, swaps)
      if (next === v) continue
      let orig = originals.get(st)
      if (!orig) originals.set(st, (orig = new Map()))
      if (!orig.has(p)) orig.set(p, v)
      st.setProperty(p, next, st.getPropertyPriority(p))
      touched.add(st)
    }
  }
  const walk = (list: CSSRuleList) => {
    for (const rule of Array.from(list)) {
      if (rule instanceof CSSStyleRule) visit(rule.style)
      if ('cssRules' in rule && (rule as CSSGroupingRule).cssRules) walk((rule as CSSGroupingRule).cssRules)
    }
  }
  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      walk(sheet.cssRules)
    } catch {
      // A cross-origin sheet (fonts): nothing of ours in it.
    }
  }
  for (const el of Array.from(doc.querySelectorAll<HTMLElement | SVGElement>('[style]'))) visit(el.style)
  for (const el of Array.from(doc.querySelectorAll<Element>('[fill],[stroke],[stop-color]'))) {
    const saved: Record<string, string> = {}
    for (const a of ['fill', 'stroke', 'stop-color']) {
      const v = el.getAttribute(a)
      if (!v) continue
      const next = swapColors(v, swaps)
      if (next !== v) {
        saved[a] = v
        el.setAttribute(a, next)
      }
    }
    if (Object.keys(saved).length) el.setAttribute('data-pg-orig-paint', JSON.stringify(saved))
  }
}
