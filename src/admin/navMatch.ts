/**
 * Which admin menu item is the current page (U190). Paths match as before
 * (exact for `end`, else the path or anything under it). An item whose `to`
 * carries a query (Brand AKPs: /admin/akps?family=brand) also needs every
 * one of those parameters in the address; an item without one is not current
 * while a sibling on the same path with a matching query is. So
 * /admin/akps?family=brand lights only Brand AKPs, /admin/akps only AKPs.
 */
export interface NavTarget {
  to: string
  end?: boolean
}

const split = (to: string) => {
  const noHash = to.split('#')[0]
  const i = noHash.indexOf('?')
  return i < 0 ? { path: noHash, query: '' } : { path: noHash.slice(0, i), query: noHash.slice(i + 1) }
}

function pathMatches(path: string, end: boolean | undefined, pathname: string) {
  return end ? pathname === path : pathname === path || pathname.startsWith(`${path}/`)
}

function queryMatches(query: string, search: string) {
  if (!query) return true
  const have = new URLSearchParams(search)
  return [...new URLSearchParams(query)].every(([k, v]) => have.get(k) === v)
}

export function navActive(item: NavTarget, pathname: string, search: string, all: readonly NavTarget[]): boolean {
  const { path, query } = split(item.to)
  if (!pathMatches(path, item.end, pathname)) return false
  if (query) return queryMatches(query, search)
  return !all.some((o) => {
    const s = split(o.to)
    return s.query !== '' && s.path === path && pathMatches(s.path, o.end, pathname) && queryMatches(s.query, search)
  })
}
