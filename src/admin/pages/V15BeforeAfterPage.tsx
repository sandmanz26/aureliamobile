import { DesignCompare } from '../components/DesignCompare'
import { Panel } from '../components/ui'
import { JOURNEY_MILESTONE_GOALS, goal } from '../data/productGoals'
import { V15_OFFERS } from '../data/buyerSim'

const SHOTS = [
  { src: '/versions/v15/create-start.webp', tag: 'Create · nothing started', caption: 'The hero first; New here? Start with two questions under the composer (J426)' },
  { src: '/versions/v15/kick-goal.webp', tag: 'Start · 1', caption: 'What would you most like to change?' },
  { src: '/versions/v15/kick-time.webp', tag: 'Start · 2', caption: 'Minutes most evenings' },
  { src: '/versions/v15/kick-plan.webp', tag: 'Start · 3', caption: 'One plan, why, what it takes, Begin' },
  { src: '/versions/v15/progress-path.webp', tag: 'Progress', caption: 'The plan as a calm path of five milestones' },
  { src: '/versions/v15/progress-others.webp', tag: 'Progress · Others', caption: 'You and Others: how your shared sessions helped other people (J426)' },
  { src: '/versions/v15/ask-fab.webp', tag: 'Ask button', caption: 'One floating sparkle button that opens into the field (J426)' },
  { src: '/versions/v15/moment.webp', tag: 'Milestone moment', caption: 'What changed, one sentence from the check-ins, what is next' },
  { src: '/versions/v15/coach-missed.webp', tag: 'Coach · missed night', caption: 'No catching up needed' },
  { src: '/versions/v15/coach-tonight.webp', tag: 'Coach · before tonight', caption: 'Why tonight matters' },
  { src: '/versions/v15/coach-streak.webp', tag: 'Coach · a few nights in a row', caption: 'A quiet celebration' },
  { src: '/versions/v15/coach-stall.webp', tag: 'Coach · it stalls', caption: 'One change from the plan' },
  { src: '/versions/v15/player.webp', tag: 'Player · paused', caption: 'Cover colour fade, the spoken line, time left, Finish' },
  { src: '/versions/v15/player-ask.webp', tag: 'Player · ask', caption: 'The sparkle: a small chat with the chapter as context' },
  { src: '/versions/v15/chat-opener.webp', tag: 'Chat', caption: 'The same moment as Aurelia’s first message' },
]

const pct = (n: number) => `${Math.round(n * 100)}%`

/** Admin → Changelog → v15: guided journeys, what each step is evidence for, and the simulated scores. */
export function V15BeforeAfterPage() {
  return (
    <div data-v15-changelog="" className="flex flex-col gap-24">
      <Panel title="Guided journeys, screen by screen">
        <p className="mb-16 max-w-[760px] text-13 leading-[1.6] text-adm-ink-2">
          The business owner found it hard to kickstart a journey toward a StateFlip, with no real guidance, milestone insights or coaching. Version 15 is Version 14 with a two-question start, five milestones from the plan, and Aurelia reaching out at the right moments, on Create, Progress and in chat. Since J426 the ask is one floating button, Progress reads in two parts (You and Others), and consumer words say plan, not StateFlip (an internal name). Example data is labelled on screen.
        </p>
        <ul className="grid grid-cols-2 gap-16 lg:grid-cols-4">
          {SHOTS.map((s) => (
            <li key={s.src} className="flex flex-col gap-8">
              <p className="text-13 font-semibold text-adm-ink">{s.tag}</p>
              <img src={s.src} alt={s.caption} loading="lazy" className="w-full rounded-12 border border-adm-line" />
              <p className="text-13 text-adm-ink-2">{s.caption}</p>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="What each step is evidence for">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-13">
            <thead>
              <tr className="border-b border-adm-line text-adm-muted">
                <th className="py-8 pr-12 font-medium">Step</th>
                <th className="py-8 pr-12 font-medium">Goal</th>
                <th className="py-8 pr-12 text-right font-medium">Target</th>
                <th className="py-8 font-medium">Done when</th>
              </tr>
            </thead>
            <tbody>
              {JOURNEY_MILESTONE_GOALS.map((m) => {
                const g = goal(m.metric)
                return (
                  <tr key={m.step} data-step={m.step} className="border-b border-adm-line/60 align-top text-adm-ink">
                    <td className="py-10 pr-12">{m.label}<span className="block text-adm-ink-2">{m.events}</span></td>
                    <td className="py-10 pr-12">{g.label}</td>
                    <td className="py-10 pr-12 text-right tabular-nums">{g.unit === 'share' ? pct(g.target) : g.target}</td>
                    <td className="py-10 text-adm-ink-2">{m.doneWhen}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>

      <DesignCompare title="Scores by design, simulated" />

      <Panel title="What v15 is credited with">
        <p className="mb-12 max-w-[760px] text-13 leading-[1.6] text-adm-ink-2">
          Simulated. v15 descends from Version 8, so the buyer agents walk the live design’s screens plus these offers; the approved features of Versions 10 and 11 are not on this line and are not credited. The effect sizes are ours and assumed.
        </p>
        <ul className="flex flex-col gap-8 text-13">
          {V15_OFFERS.map((o) => (
            <li key={o.id} className="border-b border-adm-line/60 pb-8 text-adm-ink">
              <span className="font-semibold">{o.screen}</span> · {o.effect}
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  )
}
