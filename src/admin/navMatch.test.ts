import { describe, expect, it } from 'vitest'
import { navActive } from './navMatch'

const akps = { to: '/admin/akps' }
const brand = { to: '/admin/akps?family=brand#akp-all' }
const all = [{ to: '/admin', end: true }, akps, brand, { to: '/admin/state-flips' }]

describe('navActive', () => {
  it('lights only Brand AKPs on /admin/akps?family=brand', () => {
    expect(navActive(brand, '/admin/akps', '?family=brand', all)).toBe(true)
    expect(navActive(akps, '/admin/akps', '?family=brand', all)).toBe(false)
  })
  it('lights only AKPs on /admin/akps without family=brand', () => {
    expect(navActive(akps, '/admin/akps', '', all)).toBe(true)
    expect(navActive(brand, '/admin/akps', '', all)).toBe(false)
    expect(navActive(akps, '/admin/akps', '?family=wellness', all)).toBe(true)
    expect(navActive(brand, '/admin/akps', '?family=wellness', all)).toBe(false)
  })
  it('keeps path matching as before', () => {
    expect(navActive(all[0], '/admin', '', all)).toBe(true)
    expect(navActive(all[0], '/admin/akps', '', all)).toBe(false)
    expect(navActive(all[3], '/admin/state-flips/SF-EMO-01', '', all)).toBe(true)
  })
})
