import { describe, expect, it } from 'vitest'
import { searchAkps, startsWord } from './akpSearch'

const list = [
  { id: 'AKP-1', name: 'Drain the day', description: 'A wind-down script' },
  { id: 'AKP-2', name: 'Soft rain bed', description: 'Ambient water' },
  { id: 'AKP-3', name: 'Rain', description: 'Plain rain loop' },
  { id: 'AKP-4', name: 'Training wheels', description: 'Brain warm-up' },
]

describe('AKP search', () => {
  it('matches word starts only', () => {
    expect(startsWord('Drain the day', 'rain')).toBe(false)
    expect(startsWord('Soft rain bed', 'rain')).toBe(true)
    expect(startsWord('wind-down', 'down')).toBe(true)
  })
  it('does not match "rain" inside Drain, Training or Brain, and ranks the exact name first', () => {
    expect(searchAkps(list, 'rain').map((a) => a.id)).toEqual(['AKP-3', 'AKP-2'])
  })
  it('needs every word, and a blank query keeps the list', () => {
    expect(searchAkps(list, 'soft bed').map((a) => a.id)).toEqual(['AKP-2'])
    expect(searchAkps(list, '  ')).toBe(list)
  })
})
