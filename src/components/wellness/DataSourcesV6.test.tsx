// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { readSources, writeSources } from '../../lib/sourceSync'
import { DataSourcesV6 } from './DataSourcesV6'

const connected = () => readSources(undefined)['conversation-history'] != null
const page = (few: boolean) => render(<DataSourcesV6 simple few={few} onRequest={() => {}} />)
const check = () => screen.getByRole('button', { name: 'Conversation History connected. Disconnect' })

beforeEach(() => {
  localStorage.clear()
  // The three apps listed before it are connected, so on design 24 (three open apps on the page) its row stays on the page.
  writeSources({ ...readSources(undefined), 'apple-watch': 1, 'oura-ring': 1, 'google-calendar': 1, 'conversation-history': Date.now() })
})
afterEach(cleanup)

describe('design v24 (J544): disconnecting an app is asked first', () => {
  it('opens a question and does not disconnect until it is confirmed', () => {
    page(true)
    fireEvent.click(check())
    const ask = screen.getByRole('alertdialog', { name: 'Disconnect Conversation History?' })
    expect(ask.textContent).toContain('Aurelia will stop using what you asked for and what helped')
    expect(connected()).toBe(true)
    expect(document.activeElement?.textContent).toBe('Keep connected')
    fireEvent.click(within(ask).getByRole('button', { name: 'Disconnect' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(connected()).toBe(false)
    expect(screen.getByRole('button', { name: 'Connect Conversation History' })).toBeTruthy()
  })
  it('keeps the app connected on Keep connected, on Escape and on a tap outside', () => {
    page(true)
    fireEvent.click(check())
    fireEvent.click(screen.getByRole('button', { name: 'Keep connected' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    fireEvent.click(check())
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('alertdialog')).toBeNull()
    fireEvent.click(check())
    fireEvent.click(document.querySelector('[data-v24-disconnect]')!)
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(connected()).toBe(true)
    expect(check()).toBeTruthy()
  })
  it('says nothing it does not do: no deleting, no promise about data', () => {
    page(true)
    fireEvent.click(check())
    expect(screen.getByRole('alertdialog').textContent).not.toMatch(/delet|remov|eras/i)
  })
  it('leaves the designs before 24 as they were: one tap disconnects', () => {
    page(false)
    fireEvent.click(check())
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(connected()).toBe(false)
  })
})

describe('design v24 (J544): the connected sheet says nothing twice', () => {
  const connectOne = (few: boolean) => {
    writeSources({ ...readSources(undefined), 'conversation-history': null })
    page(few)
    fireEvent.click(screen.getByRole('button', { name: 'Connect Conversation History' }))
    if (!few) {
      fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    }
    return screen.getByRole('dialog')
  }
  it('shows the app’s icon once: the permission card wears a mark for the question', () => {
    const sheet = connectOne(true)
    const card = within(sheet).getByRole('group', { name: 'Allow Aurelia to use Conversation History?' })
    expect(card.querySelector('[data-permission-mark]')).not.toBeNull()
    const own = within(sheet).getByRole('region', { name: 'Conversation History' })
    const tile = own.querySelector('span[aria-hidden="true"]')!
    expect(tile.querySelector('svg')).not.toBeNull()
    expect(card.querySelector('svg')!.outerHTML).not.toBe(tile.querySelector('svg')!.outerHTML)
  })
  it('does not repeat the app’s name in the title, does not claim data was pulled in, and ends on Done', () => {
    const sheet = connectOne(true)
    expect(within(sheet).getByRole('heading', { level: 2 }).textContent).toBe('Connected')
    expect(sheet.textContent).not.toContain('We’ve pulled in your data')
    expect(sheet.textContent).toContain('This is what Aurelia will use from it.')
    fireEvent.click(within(sheet).getByRole('button', { name: 'Done' }))
    expect(connected()).toBe(true)
  })
  it('leaves the designs before 24 as they were', () => {
    const sheet = connectOne(false)
    expect(within(sheet).getByRole('heading', { level: 2 }).textContent).toBe('Conversation History synced')
    expect(within(sheet).getByRole('group', { name: 'Allow Aurelia to use Conversation History?' }).querySelector('[data-permission-mark]')).toBeNull()
  })
})
