import {
  ArrowRightLeft,
  Blocks,
  BrainCircuit,
  CalendarCheck,
  CircleDollarSign,
  Compass,
  Dumbbell,
  FlaskConical,
  Gauge,
  Headphones,
  Layers,
  ListChecks,
  Percent,
  Route,
  Ruler,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trophy,
  UserRound,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RELEASES } from '../../versions/releases'
import { PageHeader } from '../components/ui'
import { GLOSSARY } from '../data/glossary'

/**
 * Dictionary (U163, J217): the words the AI brain and the reports cannot
 * avoid, before the Overview, each with an icon, one plain sentence, an
 * everyday example and where it shows up. The meaning is read from the
 * shared glossary (`glossary.ts`), so a word means the same here, in the
 * tooltips and in the reports; this page only adds the icon, the example and
 * the link.
 */

type Key = keyof typeof GLOSSARY

interface Word {
  key: Key
  icon: LucideIcon
  example: string
  where?: { to: string; label: string }
}

const GROUPS: { title: string; intro: string; icon: LucideIcon; words: Word[] }[] = [
  {
    title: 'The big idea',
    intro: 'What Aurelia is trying to do for a person.',
    icon: Compass,
    words: [
      { key: 'stateflip', icon: ArrowRightLeft, example: 'Bad sleep (25 of 100) → good sleep (85 of 100).', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'dimensions', icon: Layers, example: 'Mental, emotional, relational, spiritual, physical.', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'universal-need', icon: Target, example: '"I want calm evenings with my family."', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'main-need', icon: Compass, example: 'Someone sleeping badly has "physical" as their main need.', where: { to: '/admin/personas', label: 'Personas' } },
    ],
  },
  {
    title: 'The building blocks',
    intro: 'What a session is made from, and how the AI picks the best pieces.',
    icon: Blocks,
    words: [
      { key: 'akp', icon: Blocks, example: 'One breathing pattern, one calm voice, one piece of music, one picture.', where: { to: '/admin/akps', label: 'AKPs' } },
      { key: 'akp-function', icon: Blocks, example: 'Wellness makes media for the product; Brand makes it for marketing.', where: { to: '/admin/akps', label: 'AKPs' } },
      { key: 'akp-dimension', icon: Layers, example: 'Script, Voice, Music, Image and Video are dimensions of Wellness.', where: { to: '/admin/akps', label: 'AKPs' } },
      { key: 'akp-layer', icon: Layers, example: '“Longer out-breath” is a Method; “Fall asleep easily” is an Outcome.', where: { to: '/admin/akps', label: 'AKPs' } },
      { key: 'universal-id', icon: Search, example: 'WL-MET-012: Wellness, Method, number 12 (was WS-C1-12).', where: { to: '/admin/akps', label: 'AKPs' } },
      { key: 'chapter', icon: Headphones, example: 'A 10-minute wind-down before bed.', where: RELEASES.chapters ? { to: '/admin/chapters', label: 'Chapters' } : { to: '/admin/session-builder', label: 'How a session is built' } },
      { key: 'session', icon: Headphones, example: 'What the app calls a chapter.' },
      { key: 'dojo', icon: Dumbbell, example: 'Grounding first, then balance, like belt levels.', where: { to: '/admin/session-builder', label: 'How a session is built' } },
      { key: 'causal-layer', icon: Layers, example: 'Mood changes in hours, a habit in weeks, a skill in months.', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'tournament', icon: Swords, example: 'Two voices compete for the same chapter; the one that helps more wins.', where: { to: '/admin/akps', label: 'AKPs' } },
    ],
  },
  {
    title: 'Measuring progress',
    intro: 'How we know whether a person is getting better.',
    icon: Ruler,
    words: [
      { key: 'check-in', icon: CalendarCheck, example: '"How long did it take you to fall asleep?" after each chapter.', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'sleep-score', icon: Gauge, example: '25 is a bad night, 85 a good one.', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'wellness-score', icon: Gauge, example: 'A person starting at 40 has a moderate problem.', where: { to: '/admin/personas', label: 'Personas' } },
      { key: 'chance-it-works', icon: Percent, example: '49% of people with bad sleep reach good sleep.', where: { to: '/admin/stateflips', label: 'StateFlips' } },
      { key: 'dropout', icon: Route, example: 'Someone who stops after chapter 8.', where: { to: '/admin/therapeutic-funnel', label: 'Therapeutic funnel' } },
    ],
  },
  {
    title: 'People we test with',
    intro: 'Who the simulations run on, and who must be protected.',
    icon: Users,
    words: [
      { key: 'persona', icon: UserRound, example: 'Siti, 34, Jakarta, new parent, sleeps badly.', where: { to: '/admin/personas', label: 'Personas' } },
      { key: 'simulated', icon: Users, example: 'An AI answering "would you pay $10?" as Siti.', where: { to: '/admin/reports/buyer-agent', label: 'Buyer agent' } },
      { key: 'risk-flag', icon: ShieldAlert, example: 'Someone with very low mood is offered help, never a sale.', where: { to: '/admin/personas', label: 'Personas' } },
      { key: 'test', icon: FlaskConical, example: 'Test 9 showed each person their own first chapter.', where: { to: '/admin/reports/buyer-agent', label: 'Buyer agent' } },
    ],
  },
  {
    title: 'Money and goals',
    intro: 'What it costs, and what we are aiming for.',
    icon: Trophy,
    words: [
      { key: 'cost-per-flip', icon: CircleDollarSign, example: '$26.46 to help one person sleep well today.', where: { to: '/admin/reports/cost', label: 'Cost' } },
      { key: 'paid-plan', icon: CircleDollarSign, example: '$10 a month after the free week.' },
      { key: 'mvp', icon: Trophy, example: 'The smallest Aurelia that proves people pay and get better.', where: { to: '/admin/ai-brain', label: 'AI brain overview' } },
      { key: 'target-share', icon: Target, example: '6 of the 15 people we hoped for: 40% of the target.', where: { to: '/admin/ai-brain', label: 'AI brain overview' } },
      { key: 'learning-stage', icon: BrainCircuit, example: 'Stage 1 today; stage 3 after 100,000 sessions.', where: { to: '/admin/reports/cost', label: 'Cost' } },
    ],
  },
  {
    title: 'How sure a number is',
    intro: 'Every number carries one of these labels.',
    icon: ListChecks,
    words: [
      { key: 'measured', icon: Ruler, example: 'Last year’s real supplier bills.' },
      { key: 'assumption', icon: Sparkles, example: '"A chapter adds 1.43 points" — chosen, not measured.' },
      { key: 'plan', icon: Sparkles, example: '42 chapters and 54%, from the business owner’s plan.' },
      { key: 'sample', icon: Sparkles, example: 'The figures in the Operations pages.' },
    ],
  },
]

export function DictionaryPage() {
  const [q, setQ] = useState('')
  const query = q.trim().toLowerCase()
  const groups = useMemo(
    () =>
      GROUPS.map((g) => ({
        ...g,
        words: g.words.filter((w) => {
          if (!query) return true
          const e = GLOSSARY[w.key]
          return `${e.term} ${e.plain} ${w.example}`.toLowerCase().includes(query)
        }),
      })).filter((g) => g.words.length > 0),
    [query],
  )
  return (
    <div className="flex flex-col gap-20">
      <PageHeader
        title="Dictionary"
        description="The words used across the AI brain and the reports, in plain language. Start here if a word is new: each has an icon, one sentence, an everyday example and where you will meet it."
      />
      <label className="flex h-40 max-w-[420px] items-center gap-8 rounded-8 border border-adm-line bg-adm-surface px-12 text-adm-ink-2 focus-within:ring-2 focus-within:ring-adm-accent">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Find a word, like AKP or StateFlip"
          aria-label="Find a word"
          className="min-w-0 flex-1 bg-transparent text-14 text-adm-ink outline-none placeholder:text-adm-muted"
        />
      </label>
      {groups.length === 0 && <p className="text-14 text-adm-ink-2">No word matches “{q.trim()}”.</p>}
      {groups.map(({ title, intro, icon: GroupIcon, words }) => (
        <section key={title} className="flex min-w-0 flex-col gap-12" aria-label={title}>
          <div className="flex items-center gap-10">
            <span className="flex size-32 shrink-0 items-center justify-center rounded-full bg-adm-hover text-adm-ink" aria-hidden="true">
              <GroupIcon size={18} />
            </span>
            <div>
              <h2 className="text-16 font-semibold text-adm-ink">{title}</h2>
              <p className="text-13 text-adm-ink-2">{intro}</p>
            </div>
          </div>
          <ul className="grid min-w-0 grid-cols-1 gap-12 md:grid-cols-2 xl:grid-cols-3">
            {words.map(({ key, icon: Icon, example, where }) => {
              const e = GLOSSARY[key]
              return (
                <li key={key} id={`word-${key}`} className="flex min-w-0 flex-col gap-8 rounded-12 border border-adm-line bg-adm-surface p-16">
                  <div className="flex items-center gap-10">
                    <span className="flex size-36 shrink-0 items-center justify-center rounded-8 border border-adm-line bg-adm-bg text-adm-ink" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <h3 className="text-15 font-semibold text-adm-ink">{e.term}</h3>
                  </div>
                  <p className="text-14 leading-snug text-adm-ink">{e.plain}</p>
                  <p className="text-13 text-adm-ink-2">
                    <span className="font-semibold">Example: </span>
                    {example}
                  </p>
                  {where && (
                    <Link to={where.to} className="mt-auto w-fit text-13 font-semibold text-adm-ink underline decoration-adm-line underline-offset-4 hover:decoration-adm-ink">
                      See it in {where.label} →
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}
