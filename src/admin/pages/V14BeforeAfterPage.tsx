import { useMemo } from 'react'
import { ablation, robustness, testConcepts } from '../data/progressConcepts'
import { Panel } from '../components/ui'

const SHOTS = [
  { src: '/versions/v13/overview-full.webp', tag: 'Before · v13', caption: 'Everything on one page, about two screens long' },
  { src: '/versions/v14/progress.webp', tag: 'After · Progress', caption: 'One sentence, one line, one thing to do, ask, three quiet rows' },
  { src: '/versions/v14/progress-rough.webp', tag: 'After · Rough week', caption: 'Said kindly; tonight is shorter and says why' },
  { src: '/versions/v14/progress-new.webp', tag: 'After · First time', caption: 'Nothing to read yet, one way to begin' },
  { src: '/versions/v14/progress-works.webp', tag: 'After · What works for you', caption: 'The insights and numbers of v13, one tap away' },
  { src: '/versions/v14/progress-journeys.webp', tag: 'After · Your journeys', caption: 'Every day says what it is; the road is three steps' },
]

const ASK_SHOTS = [
  { src: '/versions/v14/ask-create.webp', tag: 'Create, scrolled', caption: 'Past the composer, the bar waits above the tabs' },
  { src: '/versions/v14/ask-discover.webp', tag: 'Discover', caption: 'Find something for tonight' },
  { src: '/versions/v14/progress.webp', tag: 'Progress', caption: 'Ask about your progress, no longer a field in the page' },
  { src: '/versions/v14/ask-me.webp', tag: 'Me', caption: 'Ask Aurelia anything; the last row stays clear' },
  { src: '/versions/v14/ask-chat.webp', tag: 'Chat', caption: 'Opens with the same words, ready to type' },
]

const pct = (n: number) => `${Math.round(n * 100)}%`

/** Admin → Changelog → v14: Progress before and after, and how the direction was chosen (U285). */
export function V14BeforeAfterPage() {
  const results = useMemo(() => testConcepts(), [])
  const stable = useMemo(() => robustness(), [])
  const parts = useMemo(() => ablation(), [])
  return (
    <div data-v14-changelog="" className="flex flex-col gap-24">
      <Panel title="Progress, before and after">
        <ul className="grid grid-cols-2 gap-16 lg:grid-cols-3">
          {SHOTS.map((s) => (
            <li key={s.src} className="flex flex-col gap-8">
              <p className="text-13 font-semibold text-adm-ink">{s.tag}</p>
              <div className="h-[460px] overflow-y-auto rounded-12 border border-adm-line">
                <img src={s.src} alt={s.caption} loading="lazy" className="w-full" />
              </div>
              <p className="text-13 text-adm-ink-2">{s.caption}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="One ask bar on every menu">
        <p className="mb-16 max-w-[760px] text-13 leading-[1.6] text-adm-ink-2">
          The business owner asked for the ask on Create, docked at the bottom once you scroll, to be the same concept on every menu. One bar, one look, words that fit the menu; tapping it opens the chat with the same words. It steps aside while you type or a sheet is open, and the page always leaves room for it.
        </p>
        <ul data-v14-ask-shots="" className="grid grid-cols-2 gap-16 lg:grid-cols-5">
          {ASK_SHOTS.map((s) => (
            <li key={s.src} className="flex flex-col gap-8">
              <p className="text-13 font-semibold text-adm-ink">{s.tag}</p>
              <img src={s.src} alt={s.caption} loading="lazy" className="w-full rounded-12 border border-adm-line" />
              <p className="text-13 text-adm-ink-2">{s.caption}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Five concepts, read by 1,000 simulated personas">
        <p className="mb-16 max-w-[760px] text-13 leading-[1.6] text-adm-ink-2">
          Simulated. The weights are ours, so this compares sketches; it does not show that people like one. The order is used only because it holds when every weight is moved at random by up to 75%.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-13">
            <thead>
              <tr className="border-b border-adm-line text-adm-muted">
                <th className="py-8 pr-12 font-medium">Concept</th>
                <th className="py-8 pr-12 font-medium">Like</th>
                <th className="py-8 pr-12 text-right font-medium">Best for</th>
                <th className="py-8 pr-12 text-right font-medium">Too much for</th>
                <th className="py-8 text-right font-medium">Still first, weights moved</th>
              </tr>
            </thead>
            <tbody>
              {results.map((r) => (
                <tr key={r.concept.id} data-concept={r.concept.id} className="border-b border-adm-line/60 text-adm-ink">
                  <td className="py-10 pr-12">
                    {r.concept.name}
                    <span className="block text-adm-ink-2">{r.concept.what}</span>
                  </td>
                  <td className="py-10 pr-12 text-adm-ink-2">{r.concept.like}</td>
                  <td className="py-10 pr-12 text-right tabular-nums">{pct(r.bestFor)}</td>
                  <td className="py-10 pr-12 text-right tabular-nums">{pct(r.overloaded)}</td>
                  <td className="py-10 text-right tabular-nums">{pct(stable[r.concept.id])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="What v14 took from them">
        <p className="mb-12 max-w-[760px] text-13 leading-[1.6] text-adm-ink-2">
          v14 is a hybrid drawn after the comparison: the rows and the ask bar of the first, with one sentence and one thing to do. It was not entered in the contest it was made from. Instead, each part was taken out to see what it is worth.
        </p>
        <ul className="max-w-[560px]">
          {parts.map((a) => (
            <li key={a.without} className="flex items-center justify-between gap-12 border-b border-adm-line/60 py-10 text-13 text-adm-ink">
              <span>{a.without}</span>
              <span className="tabular-nums text-adm-ink-2">{Math.round(a.change * 100)}%</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}
