import { RELEASES } from '../../../versions/releases'

/**
 * J480 / U368: the iterations that are in the board's list but open on their own page. The 9th to 11th are the AI-coach
 * track: AI-played people scored by an AI judge, not the paired seeds of the scripted series, so they have no board run
 * (`ITERATIONS`), no verdict by the rule and no step in the trend. Newest first, like `ITERATIONS`.
 */
export interface PageIteration { n: number; short: string; label: string; ran: string; to: string; changed: string; result: string; better: boolean }

const ALL: (PageIteration & { on: boolean })[] = [
  {
    n: 11, short: '11th', label: 'Iteration 11th', ran: '24 Dec 2026 · AI coach + brain · 20 AI-played people', to: '/admin/simulation/11', on: RELEASES.sim11,
    changed: 'The same twenty people in the whole app, not only the chat, and a coach with the 10th’s problems worked on.', result: 'Not better than the 10th', better: false,
  },
  {
    n: 10, short: '10th', label: 'Iteration 10th', ran: '23 Dec 2026 · AI coach + brain · 20 AI-played people', to: '/admin/simulation/10', on: RELEASES.sim10,
    changed: 'It asks before it offers: the 9th’s nine problems fixed, the same twenty people.', result: 'Best AI coach so far', better: true,
  },
  {
    n: 9, short: '9th', label: 'Iteration 9th', ran: '23 Dec 2026 · AI coach + brain · 20 AI-played people', to: '/admin/simulation/9', on: RELEASES.sim9,
    changed: 'An AI coach with the Aurelia brain, safety first, with twenty AI-played people.', result: 'Not better than 9d', better: false,
  },
]

export const PAGE_ITERATIONS: PageIteration[] = RELEASES.simulationBoard ? ALL.filter((x) => x.on).map(({ on: _on, ...x }) => x) : []
