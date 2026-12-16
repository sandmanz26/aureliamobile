import { useEffect, useRef } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { readString, writeString } from '../lib/storage'
import { playgroundUi } from './mode'
import { applyOverrides, applySwaps, collectKeys, collectTokens, sanitizeOverrides } from './overrides'
import type { Overrides } from './overrides'

/**
 * The app's side of the playground (U288). Rendered only in the playground
 * build. Takes an override object from the parent page (postMessage) or from
 * this browser's storage, applies it, and reports back the route and every
 * key the shell can build controls from.
 */
const BASE_KEY = 'aurelia.playground.overrides'
/** One stored object per frame: the shell names its frames (main, left, right), which share storage. */
const key = () => (window.name ? `${BASE_KEY}:${window.name}` : BASE_KEY)

function readStored(): Overrides {
  try {
    return sanitizeOverrides(JSON.parse(readString(key()) ?? '{}'))
  } catch {
    return {}
  }
}

/** A root-relative public path ("/media/...") from the app, made relative to the bundle. */
function relativise(v: string) {
  return v.startsWith('/') && !v.startsWith('//') ? '.' + v : v
}

function fixPublicPaths(root: ParentNode) {
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('img[src^="/"],video[src^="/"],video[poster^="/"],source[src^="/"],audio[src^="/"]'))) {
    for (const a of ['src', 'poster']) {
      const v = el.getAttribute(a)
      if (v && v.startsWith('/') && !v.startsWith('//')) el.setAttribute(a, relativise(v))
    }
  }
  for (const el of Array.from(root.querySelectorAll<HTMLElement>('[style*="url("]'))) {
    const s = el.getAttribute('style') ?? ''
    const next = s.replace(/url\((["']?)\/(?!\/)/g, 'url($1./')
    if (next !== s) el.setAttribute('style', next)
  }
}

export function PlaygroundBridge() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const overrides = useRef<Overrides>(readStored())
  const swapsKey = useRef('')
  const lastReport = useRef('')
  const route = `${pathname}${search}`

  useEffect(() => {
    const parent = window.parent !== window ? window.parent : null
    let timer = 0
    const observer = new MutationObserver(() => schedule())

    function run() {
      observer.disconnect()
      try {
        fixPublicPaths(document)
        applyOverrides(document, overrides.current)
        const swaps = overrides.current.swaps ?? {}
        const sk = JSON.stringify(swaps)
        // Swaps rewrite the CSSOM: redo them when they change, and on new nodes.
        if (sk !== swapsKey.current || Object.keys(swaps).length) applySwaps(document, swaps)
        swapsKey.current = sk
        const keys = collectKeys(document)
        const report = { type: 'pg:state', route: `${location.hash.slice(1) || '/'}`, ui: playgroundUi(), ...keys, tokens: collectTokens(document) }
        const json = JSON.stringify(report)
        if (parent && json !== lastReport.current) {
          lastReport.current = json
          parent.postMessage(report, '*')
        }
      } finally {
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['src', 'poster', 'style', 'data-pg', 'data-pg-section'] })
      }
    }
    function schedule() {
      window.clearTimeout(timer)
      timer = window.setTimeout(run, 60)
    }
    function onMessage(e: MessageEvent) {
      if (!parent || e.source !== parent) return
      const d = e.data as { type?: string; overrides?: unknown; path?: unknown } | null
      if (!d || typeof d !== 'object') return
      if (d.type === 'pg:overrides') {
        overrides.current = sanitizeOverrides(d.overrides)
        writeString(key(), JSON.stringify(overrides.current))
        run()
      } else if (d.type === 'pg:navigate' && typeof d.path === 'string' && d.path.startsWith('/')) {
        navigate(d.path)
      } else if (d.type === 'pg:hello') {
        lastReport.current = ''
        run()
      }
    }
    window.addEventListener('message', onMessage)
    run()
    return () => {
      window.removeEventListener('message', onMessage)
      observer.disconnect()
      window.clearTimeout(timer)
    }
  }, [navigate, route])

  return null
}
