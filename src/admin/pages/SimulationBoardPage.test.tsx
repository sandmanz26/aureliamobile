import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { SimulationBoardPage } from './SimulationBoardPage'
import { ITERATIONS } from '../data/simulation/simulation'
import { PAGE_ITERATIONS } from '../data/simulation/pageIterations'
import { VALUES } from '../data/simulation/iterationValues'
import { TREND } from '../data/simulation/trend'

describe('SimulationBoardPage', () => {
  it('opens on the newest iteration with the data-source summary and sources per persona; older ones stay selectable', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Data-source summary' }, { timeout: 5000 })
    expect((screen.getByLabelText('Iteration') as HTMLSelectElement).value).toBe(ITERATIONS[0].id)
    // Series A is deleted (U301); newest first, Iteration 1st (the baseline) last.
    const options = [...document.querySelectorAll('#sim-iteration option')].map((o) => o.textContent)
    // J480: the AI-coach iterations (their own pages) lead the same list.
    expect(PAGE_ITERATIONS.map((x) => x.short)).toEqual(['11th', '10th', '9th'])
    expect(options).toEqual([...PAGE_ITERATIONS, ...ITERATIONS].map((x) => `${x.label} · ${x.ran}`))
    expect(options.at(-1)).toBe('Iteration 1st · 18 Dec 2026 · seed “iter1”')
    expect(options).toContain('Iteration 2nd · 18 Dec 2026 · 20 seeds')
    expect(screen.getByText('Data-source effect')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Simulation/ }))
    await screen.findByRole('list', { name: 'Personas' })
    expect(document.querySelector('[data-sim-sources]')).toBeTruthy()
    expect(screen.getAllByText(/Brain · data sources/).length).toBeGreaterThan(0)
  })

  it('switches persona and chapter, and draws the phone scaled down', async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=simulation']}><SimulationBoardPage /></MemoryRouter>)
    const list = await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    expect(screen.getByText('Simulated · not real users')).toBeTruthy()
    expect(within(list).getAllByRole('button')).toHaveLength(10)

    fireEvent.click(within(list).getByText('Tomás'))
    expect(screen.getByRole('heading', { level: 3, name: /^Tomás/ })).toBeTruthy()
    expect(screen.getByText('Ch 1 of 18')).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: 'Next chapter' }))
    expect(screen.getByText('Ch 2 of 18')).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Chapter 18: StateFlip' }))
    expect(screen.getByText('Ch 18 of 18')).toBeTruthy()
    // The phone is the real chat in its own 402px frame, drawn at 0.7 so the device fits a laptop screen.
    const frame = document.querySelector<HTMLIFrameElement>('iframe[data-sim-frame]')!
    expect(frame.getAttribute('src')).toBe('/__sim/chat.html')
    expect(frame.style.width).toBe('402px')
    expect(frame.style.transform).toBe('scale(0.7)')
    expect(screen.getByLabelText(/^Clock: Day \d+ · /)).toBeTruthy()

    fireEvent.click(screen.getByRole('radio', { name: /All chapters/ }))
    const nav = screen.getByRole('navigation', { name: 'Chapters' })
    expect(within(nav).getAllByRole('button').length).toBe(18)
    fireEvent.click(within(nav).getByRole('button', { name: 'Chapter 12' }))
    expect(screen.getByText('Ch 12 of 18')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
  })

  it('autoplays a chapter, pauses on Show all', async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=simulation']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('list', { name: 'Personas' }, { timeout: 5000 })
    expect(screen.getAllByRole('button', { name: 'Pause' }).length).toBeGreaterThan(0)
    expect(screen.getByRole('switch', { name: 'Autoplay' })).toHaveProperty('checked', true)
    fireEvent.click(screen.getByRole('button', { name: /Show all/ }))
    expect(screen.getByRole('button', { name: 'Play' })).toBeTruthy()
    expect(screen.getByText(/Behind the scenes/i)).toBeTruthy()
    expect(screen.getAllByText(/Creates chapter|Prepares chapter/).length).toBeGreaterThan(0)
  })

  it('keeps each summary card short, with the full sentence behind the ⓘ', { timeout: 15000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Data-source summary' }, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-2' } })
    await screen.findByText('outcomes changed by the cards', {}, { timeout: 5000 })
    expect(document.querySelector('[data-sim-next]')?.textContent).toBe('Next: test one reviewed AI idea against a control.')
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-1' } })
    await screen.findByText('outcomes changed by data', {}, { timeout: 5000 })
    const cards = [...document.querySelectorAll('[data-sim-finding]')]
    expect(cards).toHaveLength(3)
    expect(screen.getByText('outcomes changed by data')).toBeTruthy()
    expect(screen.queryByText(/most insights fire and are never seen/)).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'What “insights the person saw” means' }))
    expect(screen.getByRole('tooltip').textContent).toMatch(/most insights fire and are never seen/)
    expect(document.querySelector('[data-sim-next]')?.textContent).toBe('Next: show every new insight on a card.')
  })

  it('opens on Results with goals and predictions, and keeps the tab in the URL', async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'What the brain predicted' }, { timeout: 5000 })
    expect(screen.getByRole('tab', { name: /Results/ }).getAttribute('aria-selected')).toBe('true')
    expect(document.querySelectorAll('[data-sim-goal]').length).toBe(6)
    expect(screen.getByText('Right calls')).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Data used/ }))
    expect(screen.getByRole('tab', { name: /Data used/ }).getAttribute('aria-selected')).toBe('true')
    expect(document.querySelectorAll('[data-sim-persona-row]').length).toBe(10)
    const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-sim-source-link]')]
    expect(links.length).toBeGreaterThan(0)
    expect(links[0].getAttribute('href')).toMatch(/^\/admin\/source-impact\//)
  })

  it('streams the real-time log with a guess, the outcome and ✓/✗, and draws the agent graph', async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=simulation']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Real-time log' }, { timeout: 5000 })
    fireEvent.click(screen.getByRole('button', { name: 'All moments' }))
    const rows = document.querySelectorAll('[data-sim-log-row]')
    expect(rows.length).toBeGreaterThan(20)
    expect(document.querySelector('[data-sim-log-row="user"]')!.textContent).toMatch(/\d+% → /)
    expect(document.querySelectorAll('[data-sim-log-row="ai"]').length).toBeGreaterThan(5)
    for (const r of document.querySelectorAll('[data-sim-log-row="ai"] [data-sim-points]')) expect(r.textContent).toBe('0')
    expect(document.querySelectorAll('[data-sim-desk] li').length).toBe(7)
    expect(document.querySelectorAll('[data-sim-mark]').length).toBeGreaterThan(0)
    expect(screen.getByRole('region', { name: /The AI’s own ideas · Maya/ })).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Agent graph' }).textContent).toMatch(/Harness · later/)
  })

  it('scores each moment and counts AI cost per chapter in the log, and lights the wellness map (U307)', async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=simulation']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Real-time log' }, { timeout: 5000 })
    fireEvent.click(screen.getByRole('button', { name: 'All moments' }))
    const pts = [...document.querySelectorAll('[data-sim-points]')].map((x) => x.textContent ?? '')
    expect(pts.length).toBe(document.querySelectorAll('[data-sim-log-row]').length)
    expect(pts.some((t) => t.startsWith('+')) && pts.some((t) => t.startsWith('−'))).toBe(true)
    expect(document.querySelectorAll('[data-sim-log-chapter]').length).toBeGreaterThan(5)
    expect(document.querySelector('[data-sim-chapter-cost]')?.textContent).toMatch(/^\$\d+\.\d\d$/)
    expect(document.querySelector('[data-sim-cost-now]')?.textContent).toMatch(/^\$\d+\.\d\d$/)
    expect(document.querySelector('[data-sim-goalchart]')).toBeTruthy()
    expect(screen.getByRole('region', { name: 'Wellness map for this session' }).textContent).toMatch(/Association, not cause/)
  })

  it('has a Next iteration tab with expectations and the plan, and Data used shows voices and the metric registry', async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=next']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('tab', { name: /Next iteration/ }, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-3' } })
    await screen.findByRole('region', { name: 'What we expect' }, { timeout: 5000 })
    expect(screen.getByRole('tab', { name: /Next iteration/ }).getAttribute('aria-selected')).toBe('true')
    expect(document.querySelectorAll('[data-sim-expect]').length).toBe(4)
    expect(document.querySelectorAll('[data-sim-idea]').length).toBeGreaterThanOrEqual(2)
    expect(document.querySelectorAll('[data-sim-review]').length).toBeGreaterThan(0)
    expect(document.querySelectorAll('[data-sim-plan]').length).toBeGreaterThanOrEqual(5)
    fireEvent.click(screen.getByRole('tab', { name: /Data used/ }))
    expect(document.querySelectorAll('[data-sim-voice-card]').length).toBe(10)
    expect(screen.getByRole('region', { name: 'Metrics in the AI brain' })).toBeTruthy()
    fireEvent.click(screen.getByRole('tab', { name: /Results/ }))
    expect(document.querySelectorAll('[data-sim-person-score]').length).toBe(10)
  })

  it('shows velocity and density on Results, and the Learning and Loop & math tabs (U308)', { timeout: 20000 }, async () => {
    // J431: Iteration 5th on run no learned-weights variant; 4th is the newest with a Learning tab.
    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Velocity and density' }, { timeout: 5000 })
    expect(document.querySelectorAll('[data-sim-velocity-person]').length).toBe(10)
    expect(screen.getAllByText('Uplift per $').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('tab', { name: /Learning/ }))
    await screen.findByRole('region', { name: 'Variant against control' }, { timeout: 8000 })
    expect(screen.getByText(/Null check/).textContent).toBeTruthy()
    expect(document.querySelectorAll('[data-sim-compare-row]').length).toBe(12)
    expect(document.querySelectorAll('[data-sim-rank-row]').length).toBeGreaterThan(5)
    expect(document.querySelector('[data-sim-verdict]')?.textContent).toMatch(/Honest read/)
    expect(screen.getByRole('region', { name: 'Causal network of AKPs' }).textContent).toMatch(/not proven cause/)
    expect(document.querySelectorAll('[data-sim-net-node="1"]').length).toBeGreaterThan(3)
    fireEvent.change(screen.getByLabelText('Person'), { target: { value: 'tomas' } })
    expect(document.querySelectorAll('[data-sim-net-node="0"]').length).toBe(1)
    fireEvent.click(screen.getByRole('tab', { name: /Loop & math/ }))
    expect(screen.getByRole('region', { name: 'The evaluation loop' })).toBeTruthy()
    expect(screen.getByText('Not used, and why')).toBeTruthy()
    expect(screen.getAllByText(/Minus heavy, plus light/).length).toBeGreaterThan(0)
  })

  it('shows many seeds with bands and the credit change before → after (U309)', { timeout: 20000 }, async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4&tab=learning']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Many seeds' }, { timeout: 8000 })
    expect(document.querySelectorAll('[data-sim-seed-row]').length).toBe(7)
    expect(document.querySelector('[data-sim-seeds-verdict]')?.textContent).toMatch(/20 seeds/)
    expect(screen.getByRole('region', { name: 'Credit rule before and after' }).textContent).toMatch(/lead only/i)
    expect(document.querySelectorAll('[data-sim-credit-row]').length).toBe(5)
  })

  it('renders from the iteration registry: a later iteration plugs in, an older one says what it did not measure (U309)', { timeout: 20000 }, async () => {
    const base = ITERATIONS[0]
    ITERATIONS.push({ ...base, id: 'probe', label: 'Iteration probe', modules: ['outcomes', 'values', 'replay'], metrics: ['felt'], values: ['stateflips'], variant: undefined })
    try {
      render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
      await screen.findAllByRole('region', { name: 'Iteration values' }, { timeout: 5000 })
      expect(document.querySelectorAll('[data-sim-value]').length).toBe(VALUES.length)
      fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'probe' } })
      await screen.findByText(/Goals vs simulated/, {}, { timeout: 5000 })
      expect(document.querySelectorAll('[data-sim-not-measured]').length).toBeGreaterThan(3)
      expect(screen.getAllByText(/not measured in this iteration/).length).toBe(VALUES.length - 1)
      fireEvent.click(screen.getByRole('tab', { name: /Loop & math/ }))
      expect(screen.getByText(/not measured in Iteration probe/)).toBeTruthy()
    } finally {
      ITERATIONS.pop()
    }
  })

  it('Results: Iteration 2nd vs 1st with attribution, 20 seeds and expected vs actual; Next proposes Iteration 3rd (U310)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Against the previous iteration' }, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-2' } })
    await screen.findByText(/Iteration 2nd vs 1st · one change/, {}, { timeout: 5000 })
    const sec = screen.getByRole('region', { name: 'Against the previous iteration' })
    expect(document.querySelector('[data-sim-changes]')?.textContent).toMatch(/Changed vs Iteration 1st/)
    expect(document.querySelectorAll('[data-sim-change-line]').length).toBe(12) // J423 adds the natural-turns line; J429 the natural-conversation line; J430 the rule version 2 line
    expect(sec.textContent).toMatch(/5 → 42/)
    expect(document.querySelectorAll('[data-sim-vs-row]').length).toBe(12)
    expect(screen.getByText(/Nobody: every journey ends where it did/)).toBeTruthy()
    fireEvent.click(screen.getByRole('radio', { name: /With assumption A-card/ }))
    expect(document.querySelector('[data-sim-assumption-banner]')?.textContent).toMatch(/not a result/)
    expect(document.querySelector('[data-sim-moved]')?.textContent).toMatch(/Hana/)
    expect(document.querySelectorAll('[data-sim-check]').length).toBe(4)
    expect(document.querySelector('[data-sim-check="partly"]')?.textContent).toMatch(/42 of 44/)
    fireEvent.click(screen.getByRole('tab', { name: /Next iteration/ }))
    expect(document.querySelector('[data-sim-next="Iteration 3rd"]')).toBeTruthy()
    expect(document.querySelector('[data-sim-next-status]')?.textContent).toMatch(/Ran on 18 Dec 2026 as Iteration 3rd/)
    expect(screen.getByText(/Our guesses for Iteration 3rd/)).toBeTruthy()
    expect(screen.getByText('Replies the way real people chat')).toBeTruthy()
    await screen.findByText(/Insights never reach the person/, {}, { timeout: 8000 })
    expect(document.querySelector('[data-sim-idea-gone="insights-unseen"]')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-1' } })
    await screen.findByText(/Our guesses for Iteration 2nd/, {}, { timeout: 5000 })
    fireEvent.click(screen.getByRole('tab', { name: /Results/ }))
    // vsBaseline and expectedActual, plus the Results sections Iteration 3rd and 4th added (U311 / U312) and feature needs (U314).
    expect(screen.getAllByText(/not measured in Iteration 1st/).length).toBe(9)
    expect(document.querySelector('[data-sim-changes="baseline"]')?.textContent).toMatch(/Baseline/)
  })

  it('Iteration 3rd: Changes lists a–e, each change alone, how the exchanges read, the Insight agent, safety and life events (U311)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Against the previous iteration' }, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-3' } })
    await screen.findByText(/Iteration 3rd vs 2nd · five changes/, {}, { timeout: 5000 })
    const changes = document.querySelector('[data-sim-changes]')!.textContent!
    expect(changes).toMatch(/Changed vs Iteration 2nd/)
    for (const x of ['a · Real exchanges', 'b · AI replies as varied', 'c · Life events', 'd · An insight once', 'e · Insight agent']) expect(changes).toContain(x)
    expect(document.querySelectorAll('[data-sim-ablation]').length).toBe(4)
    expect(document.querySelector('[data-sim-variety]')?.textContent).toMatch(/Face scale/)
    expect(document.querySelectorAll('[data-sim-agent-action]').length).toBeGreaterThanOrEqual(3)
    expect(document.querySelector('[data-sim-safety]')?.textContent).toMatch(/referral intact/)
    expect(document.querySelector('[data-sim-vs-row="feltUplift"]')).toBeTruthy()
    expect(document.querySelectorAll('[data-sim-check]').length).toBe(4)
    expect(screen.getAllByText(/not measured in Iteration 3rd/).length).toBe(3)
    expect(screen.getByText('Feature needs', { selector: 'b' })).toBeTruthy()
    expect(document.querySelector('[data-sim-top-need]')).toBeNull()
    fireEvent.click(screen.getByRole('tab', { name: /Data used/ }))
    expect(document.querySelector('[data-sim-life]')?.textContent).toMatch(/Life events/)
  })

  it('Iteration 4th is one iteration: two attempts and the J430 re-run in Changes, the re-run in Results, the old rerun id still opens it (U312, U313, J430)', { timeout: 20000 }, async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4-rerun']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Improvement test' }, { timeout: 5000 })
    expect((screen.getByLabelText('Iteration') as HTMLSelectElement).value).toBe('series-b-iteration-4')
    expect([...document.querySelectorAll('#sim-iteration option')].filter((o) => /4th/.test(o.textContent ?? ''))).toHaveLength(1)
    expect(document.querySelector('[data-sim-improvement]')?.getAttribute('data-sim-improvement')).toBe('no')
    // J430: rule version 2 has three checks (mood per person, end outcome, chapters played).
    expect(document.querySelectorAll('[data-sim-improvement-check]').length).toBe(3)
    expect(screen.getByText(/Iteration 4th vs 3rd · one change/)).toBeTruthy()
    const attempts = document.querySelector('[data-sim-attempts]')!
    expect(attempts.getAttribute('data-sim-attempts')).toBe('3')
    expect(attempts.textContent).toMatch(/Attempt 1.*rule v1 Worse.*rule v2 Not better.*shortlist of 7 per stage.*Attempt 2.*slightly larger pool.*rule v1 Worse.*rule v2 Worse.*Re-run \(final\).*L-v2.*rule v2 Not better/)
    expect(attempts.textContent).toMatch(/model artefact pending the clinical lead/)
    expect(document.querySelector('[data-sim-attempt1]')?.textContent).toMatch(/152 AKPs to choose from/)
    expect(document.querySelector('[data-sim-pool-distinct]')?.textContent).toBe('152')
    expect(screen.getByRole('radio', { name: /\+ assumption A-resp/ }).getAttribute('aria-checked')).toBe('true')
    expect(document.querySelector('[data-sim-vs-row="chosen"]')).toBeTruthy()
    expect(document.querySelectorAll('[data-sim-diag]').length).toBe(7)
    fireEvent.click(screen.getByRole('tab', { name: /Next iteration/ }))
    expect(document.querySelector('[data-sim-next="After Iteration 4th"]')).toBeTruthy()
  })

  it('Results shows the business owner’s four beside the Cost report, and the log’s ticker rises as it steps (J441)', { timeout: 20000 }, async () => {
    const { unmount } = render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Verdict' }, { timeout: 5000 })
    const ids = [...document.querySelectorAll('[data-sim-owner]')].map((x) => x.getAttribute('data-sim-owner'))
    expect(ids).toEqual(['chapter', 'flip', 'profit', 'when'])
    for (const id of ['chapter', 'flip', 'profit']) expect(document.querySelector(`[data-sim-owner-value="${id}"]`)!.textContent).toMatch(/^−?\$\d+\.\d\d$/)
    expect(document.querySelector('[data-sim-owner-report="flip"]')!.textContent).toMatch(/Cost report: \$26\.46 today → \$2\.51 learned/)
    expect([...document.querySelectorAll('[data-sim-owner-badge]')].map((x) => x.textContent)).toEqual(['Estimate', 'Simulated', 'Assumption', 'Assumption'])
    expect(document.querySelectorAll('[data-sim-owner-step]').length).toBe(3)
    unmount()
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=simulation']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Real-time log' }, { timeout: 5000 })
    fireEvent.click(screen.getByRole('button', { name: 'Pause log' }))
    const at = () => Number(document.querySelector('[data-sim-ticker]')!.getAttribute('data-sim-ticker'))
    const before = at()
    fireEvent.click(screen.getByRole('button', { name: 'Log: next chapter' }))
    fireEvent.click(screen.getByRole('button', { name: 'Log: next chapter' }))
    expect(at()).toBe(before + 2)
    expect(document.querySelector('[data-sim-ticker-chapter]')!.textContent).toMatch(/^\+\$\d+\.\d\d$/)
    expect(document.querySelector('[data-sim-ticker-chart]')).toBeTruthy()
  })

  it('Results: the verdict first, then People, AI, Cost and Caveats, each with more detail behind a disclosure (U313)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Verdict' }, { timeout: 5000 })
    const groups = [...document.querySelectorAll('[data-sim-group]')].map((x) => x.getAttribute('data-sim-group'))
    // J441: the business owner's metrics sit right after the verdict. J444: Why, coverage and headroom right after the
    // verdict, before the owner's metrics.
    expect(groups).toEqual(['verdict', 'library', 'owner', 'people', 'ai', 'needs', 'cost', 'caveats'])
    // J444: the panels read the one export: the 8th's Why sentence and its coverage tiles.
    expect(document.querySelector('[data-sim-why-sentence]')?.textContent).toMatch(/^Better: mood up in 27 of 30 seeds/)
    expect(document.querySelector('[data-sim-coverage="personas"]')?.textContent).toContain('10/10')
    expect(document.querySelectorAll('[data-sim-coach]').length).toBe(18)
    expect([...document.querySelectorAll('[data-sim-headroom]')].map((x) => x.getAttribute('data-sim-headroom'))).toEqual(['mood', 'fit', 'retention', 'costFlip'])
    const v = document.querySelector('[data-sim-iteration-verdict]')!
    // J423: Not better → Worse; J430 (re-run with the fixed learner, rule version 2 on 20 fresh seeds): Not better.
    // J431 / J432: the default was Iteration 6th, Not better than 5th (5th: Not better than 3rd).
    // J438: the default is now the 5th's attempt 2, judged by rule v3.1 against 3rd: Better (retention), with the
    // safety pauses counted beside the rate the guard reads.
    // J439: the default is now the 7th's attempt 1, judged by rule v3.1 under A-resp against 5th attempt 2 on 100 seeds:
    // Better, and Better again on 100 fresh confirmation seeds (good).
    // J440: the default is now the 8th's attempt 1 (a population prior), judged by rule v3.1 under A-resp (O84) against
    // the 7th's attempt 1 on 30 seeds: Better, Better again on 30 fresh confirmation seeds (good); A-cohort at zero, the
    // sensitivity reading, Not better (reported, not judged).
    expect(v.getAttribute('data-sim-iteration-verdict')).toBe('better')
    expect(v.textContent).toMatch(/Better than Iteration 7th, attempt 1/)
    expect(document.querySelector('[data-sim-care-count]')?.textContent).toMatch(/counted.*per 100 chapters played/)
    expect(v.textContent).toMatch(/30 seeds/)
    expect(document.querySelector('[data-sim-confirmation]')?.getAttribute('data-sim-confirmation')).toBe('better')
    expect(document.querySelector('[data-sim-good]')?.getAttribute('data-sim-good')).toBe('yes')
    expect(document.querySelector('[data-sim-sensitivity]')?.getAttribute('data-sim-sensitivity')).toBe('not-better')
    expect([...document.querySelectorAll('[data-sim-iteration-verdict-group]')].map((x) => x.getAttribute('data-sim-iteration-verdict-group'))).toEqual(['people', 'ai', 'cost'])
    for (const c of document.querySelectorAll('[data-sim-chip-count]')) expect(c.textContent).toMatch(/\d+\/30 seeds/)
    expect(document.querySelectorAll('[data-sim-more]').length).toBe(4)
    expect(document.querySelector('[data-sim-caveats]')?.textContent).toMatch(/How we know the verdict works: on planted changes/)
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-1' } })
    await screen.findByText(/Baseline: nothing to compare/, {}, { timeout: 5000 })
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-2' } })
    await screen.findByText(/Same as Iteration 1st/, {}, { timeout: 5000 })
    // J423: under A-card, Iteration 2nd vs 1st went Not better → Worse on goal score; J430 (rule version 2, goal score a
    // diagnostic): Not better.
    expect(document.querySelector('[data-sim-iteration-verdict-other]')?.getAttribute('data-sim-iteration-verdict-other')).toBe('not-better')
    fireEvent.click(screen.getByRole('tab', { name: /Loop & math/ }))
    expect(screen.getByRole('region', { name: 'How we know this works' }).textContent).toMatch(/Seeds kept at 20/)
    expect(document.querySelectorAll('[data-sim-power-row]').length).toBe(8)
    expect(document.querySelector('[data-sim-learner-test]')).toBeTruthy()
  })

  it('Feature needs on Results from Iteration 4th: summary, top 5 cards, see all, the top need beside the verdict, proposals on Next (U314)', { timeout: 20000 }, async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?it=series-b-iteration-4']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Verdict' }, { timeout: 5000 })
    const sum = document.querySelector('[data-sim-needs-summary]')!
    expect(sum.textContent).toMatch(/missing, .* partial.* — top need: /)
    expect(document.querySelectorAll('[data-sim-needs] ol[aria-label="Top feature needs"] [data-sim-need]').length).toBe(5)
    expect(document.querySelector('[data-sim-needs-all]')).toBeTruthy()
    expect(screen.getByText('From simulation — confirm with real users')).toBeTruthy()
    const top = document.querySelector('[data-sim-top-need]')!
    expect(top.getAttribute('data-sim-top-need')).toBe(document.querySelector('[data-sim-need]')!.getAttribute('data-sim-need'))
    fireEvent.click(screen.getByRole('tab', { name: /Next iteration/ }))
    // J429: answer-back rose (people now ask their own questions in the chat), so six needs qualify (was five).
    expect(document.querySelectorAll('ol[aria-label="Features to build"] [data-sim-next-feature]').length).toBe(6)
  })

  it('Next iteration in 30 seconds: one line, features to build, UI to work on, before the next run, how we’ll know (J428)', { timeout: 20000 }, async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?tab=next']}><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Features to build' }, { timeout: 5000 })
    const groups = [...document.querySelectorAll('[data-sim-group]')].map((x) => x.getAttribute('data-sim-group'))
    expect(groups).toEqual(['next-features', 'next-ui', 'next-before', 'next-know'])
    const top = [...document.querySelectorAll('ol[aria-label="Features to build"] [data-sim-next-feature]')]
    const ui = [...document.querySelectorAll('ol[aria-label="UI to work on"] [data-sim-ui-need]')]
    expect(document.querySelector('[data-sim-next-summary]')?.textContent).toBe(`Next: ${document.querySelector('[data-sim-pilot-next]') ? 'collect real check-ins' : 'stop changing the size of the practice list'}. Then build ${top.length} features and fix ${ui.length} UI issue${ui.length === 1 ? '' : 's'}.`)
    for (const c of top) expect(c.querySelector('[data-sim-level]')?.getAttribute('data-sim-level')).toMatch(/High|Medium/)
    for (const c of document.querySelectorAll('[data-sim-next-feature]')) if (c.querySelector('[data-sim-need-metric="Safety"]')) expect(c.querySelector('[data-sim-clinical]')?.textContent?.trim()).toBe('Needs clinical review')
    expect(document.querySelector('[data-sim-ui-checked]')?.textContent).toMatch(/Not measurable/)
    expect(document.querySelectorAll('[data-sim-group="next-before"] [data-sim-plan]').length).toBeLessThanOrEqual(3)
    expect(document.querySelector('[data-sim-next-details] [data-sim-expect-none]')).toBeTruthy()
    fireEvent.change(screen.getByLabelText('Iteration'), { target: { value: 'series-b-iteration-1' } })
    await screen.findByText(/Our guesses for Iteration 2nd/, {}, { timeout: 5000 })
    expect(document.querySelector('[data-sim-next-summary]')?.textContent).toBe('Next: show every new insight on a card.')
    expect([...document.querySelectorAll('[data-sim-not-measured]')].map((x) => x.textContent?.trim())).toEqual(['Feature needs · not measured in Iteration 1st', 'UI to work on · not measured in Iteration 1st'])
  })

  it('header trend: the kept path, one grid column per iteration, the verdict glyph from the rule, a column opens its iteration (J433, J447)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    const trend = await screen.findByRole('region', { name: 'Trend across iterations' })
    const steps = [...trend.querySelectorAll('[data-sim-trend-step]')]
    expect(steps.map((b) => b.getAttribute('data-sim-trend-step'))).toEqual(['1', '2', '3', '4', '5', '6', '5b', '7a1', '8a1'])
    expect(steps.map((b) => b.getAttribute('data-verdict'))).toEqual(['baseline', ...TREND.steps.map((s) => s.verdict)])
    expect(steps.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.getAttribute('data-sim-trend-step'))).toEqual(['8a1'])
    expect(steps[6].textContent).toMatch(/5·2/)
    expect(steps[7].textContent).toBe('7')
    expect(steps[8].textContent).toBe('8')
    // J447: the kept product path, and dropped steps marked (4th, 5th, 6th were not built on)
    expect(trend.querySelector('[data-sim-trend-path]')?.getAttribute('data-sim-trend-path')).toBe('1,3,5b,7a1,8a1')
    expect(steps.filter((b) => b.getAttribute('data-kept') === 'no').map((b) => b.getAttribute('data-sim-trend-step'))).toEqual(['2', '4', '5', '6'])
    expect(within(trend).getAllByText(/Simulated/).length).toBeGreaterThan(0)
    // every dot carries the chip's mark; each chart has a title and a description for screen readers
    for (const s of TREND.steps) for (const [id, p] of Object.entries(s.points)) expect(trend.querySelector(`[data-sim-trend-dot="${id}:${s.id.replace(/^.*-/, '')}"]`)?.getAttribute('data-mark')).toBe(p.mark)
    expect(trend.querySelectorAll('svg title').length).toBe(1)
    expect(trend.querySelectorAll('[data-sim-trend-metric]').length).toBe(6)
    fireEvent.click(steps[4])
    expect((screen.getByLabelText('Iteration') as HTMLSelectElement).value).toBe('series-b-iteration-5')
    // 5th: chapters played clearly up, yet the rule says Not better: the header says why
    expect(trend.querySelector('[data-sim-trend-why]')?.textContent).toMatch(/more played.*mood decides → Not better/)
  })

  it('progress summary: one header button opens a sheet with every iteration, findings, needs, open decisions and next; Escape closes it and focus returns (J437)', { timeout: 20000 }, async () => {
    render(<MemoryRouter><SimulationBoardPage /></MemoryRouter>)
    await screen.findByRole('region', { name: 'Data-source summary' }, { timeout: 5000 })
    const btn = screen.getByRole('button', { name: 'Progress summary' })
    expect(btn.getAttribute('aria-haspopup')).toBe('dialog')
    expect(screen.queryByRole('dialog')).toBeNull()
    btn.focus()
    fireEvent.click(btn)
    const dlg = await screen.findByRole('dialog', { name: 'Progress summary' })
    expect(dlg.getAttribute('aria-modal')).toBe('true')
    const rows = [...dlg.querySelectorAll('[data-sim-summary-row]')]
    expect(rows.map((r) => r.getAttribute('data-sim-summary-row'))).toEqual(['1', '2', '3', '4', '5', '6', '5b', '7a1', '8a1'])
    // J440 (O84): steps judged under A-resp say so, with an ⓘ.
    expect([...dlg.querySelectorAll('[data-sim-summary-aresp]')].map((x) => x.closest('[data-sim-summary-row]')?.getAttribute('data-sim-summary-row'))).toEqual(TREND.steps.filter((x) => x.reality === 'assumed').map((x) => x.id.replace(/^.*-/, '')))
    expect(rows.map((r) => r.getAttribute('data-verdict'))).toEqual(['baseline', ...TREND.steps.map((s) => s.verdict)])
    expect(dlg.querySelector('[data-sim-summary-row="5"] [data-sim-summary-posthoc]')?.getAttribute('data-sim-summary-posthoc')).toBe('better')
    expect(dlg.querySelector('[data-sim-summary-row="5"] [data-sim-summary-verdict]')?.textContent).toBe('Not better')
    // J438: rule v3.1 read post hoc on 5th, labelled; the attempt 2 row is judged by rule v3.1 itself.
    expect(dlg.querySelector('[data-sim-summary-row="5"] [data-sim-summary-posthoc31]')?.getAttribute('data-sim-summary-posthoc31')).toBe('better')
    expect(dlg.querySelector('[data-sim-summary-row="5b"] [data-sim-summary-rule]')?.getAttribute('data-sim-summary-rule')).toBe('3.1')
    expect(dlg.querySelector('[data-sim-summary-row="5b"] [data-sim-summary-verdict]')?.textContent).toBe('Better')
    expect(dlg.querySelectorAll('[data-sim-summary-finding]').length).toBeGreaterThanOrEqual(3)
    expect([...dlg.querySelectorAll('[data-sim-summary-decision]')].map((x) => x.getAttribute('data-sim-summary-decision'))).toEqual(['O79', 'O82', 'O78'])
    expect(dlg.querySelector('[data-sim-summary-next]')?.getAttribute('data-sim-summary-next')).toBe('not-planned')
    await within(dlg).findByRole('list', { name: 'Features to build' }, { timeout: 5000 })
    expect(dlg.querySelectorAll('[data-sim-summary-need]').length).toBeGreaterThan(0)
    expect(dlg.querySelector('[data-sim-summary-held]')?.textContent).toBe('Held as notes')
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(document.activeElement).toBe(btn)
  })

  it('picking the 10th in the list opens its own page; its row is in the progress summary too (J480)', async () => {
    const At = () => <p data-testid="at">{useLocation().pathname}</p>
    render(<MemoryRouter initialEntries={['/admin/simulation?summary=1']}><SimulationBoardPage /><At /></MemoryRouter>)
    const dlg = await screen.findByRole('dialog', { name: 'Progress summary' })
    expect([...dlg.querySelectorAll('[data-sim-summary-page]')].map((x) => x.getAttribute('data-sim-summary-page'))).toEqual(['9th', '10th', '11th'])
    expect(dlg.querySelector('[data-sim-summary-glance="next"]')?.textContent).toContain('12th')
    fireEvent.change(document.querySelector('#sim-iteration')!, { target: { value: '/admin/simulation/10' } })
    expect(screen.getByTestId('at').textContent).toBe('/admin/simulation/10')
  })

  it('progress summary opens from the URL (?summary=1)', async () => {
    render(<MemoryRouter initialEntries={['/admin/simulation?summary=1']}><SimulationBoardPage /></MemoryRouter>)
    expect(await screen.findByRole('dialog', { name: 'Progress summary' })).toBeTruthy()
  })
})
