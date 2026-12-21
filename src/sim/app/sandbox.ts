/**
 * The App replay's sandbox (U343). Installed before the app's first module reads anything:
 *
 *  - localStorage and sessionStorage are replaced, for this frame only, by in-memory stores, so
 *    the replay never reads or writes the viewer's real `aurelia.*` keys (the board shares the
 *    origin). A reload starts empty: every replay begins as a first visit.
 *  - /api/* answers "offline", so no flag set, click, annotation or config leaves the frame.
 *  - media plays muted.
 *
 * If the storage cannot be replaced the replay does not start (see `sandboxed`).
 */
class MemoryStorage implements Storage {
  private m = new Map<string, string>()
  get length() { return this.m.size }
  clear() { this.m.clear() }
  getItem(k: string) { return this.m.has(k) ? this.m.get(k)! : null }
  key(i: number) { return [...this.m.keys()][i] ?? null }
  removeItem(k: string) { this.m.delete(k) }
  setItem(k: string, v: string) { this.m.set(k, String(v)) }
}

/** Flags the replay starts with: no lock, no review tools, nothing recorded. */
const FLAG_SEED = { siteLock: false, annotations: false, clickInsights: false }

export function installSandbox(): boolean {
  try {
    const local = new MemoryStorage()
    const session = new MemoryStorage()
    Object.defineProperty(window, 'localStorage', { configurable: true, get: () => local })
    Object.defineProperty(window, 'sessionStorage', { configurable: true, get: () => session })
    if (window.localStorage !== local || window.sessionStorage !== session) return false
    local.setItem('aurelia.demo.flags', JSON.stringify(FLAG_SEED))
  } catch {
    return false
  }
  const realFetch = window.fetch.bind(window)
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url
    if (new URL(url, location.href).pathname.startsWith('/api/')) return Promise.reject(new TypeError('Simulation replay: offline by design'))
    return realFetch(input, init)
  }
  if (typeof navigator.sendBeacon === 'function') navigator.sendBeacon = () => true
  const play = HTMLMediaElement.prototype.play
  HTMLMediaElement.prototype.play = function (this: HTMLMediaElement) {
    this.muted = true
    return play.call(this).catch(() => undefined)
  }
  return true
}
