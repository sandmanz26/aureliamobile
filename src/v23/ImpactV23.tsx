import { ChevronRight, Send, Users } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { CoverImage } from '../components/ui/CoverImage'
import type { CoverKey } from '../lib/photos'
import { fmtCount, impactSentence, type Impact, type ImpactLine } from '../v15/impact'

/**
 * Design v23: Others, the second half of Progress (the business owner: Social Impact belongs in Progress, "social
 * progress … vs current progress", J426). The figures and the rules are v15's (`v15/impact.ts`: the catalogue's
 * mock, labelled Example; what one person did, never a rank). The drawing is design 8's: its tokens and text styles.
 */
const Example = () => <span className="text-style-caption shrink-0 rounded-full bg-espresso-100 px-8 py-2 text-text-secondary">Example</span>

export function ImpactCardV23({ impact, onOpen, onPublish }: { impact: Impact; onOpen: () => void; onPublish: () => void }) {
  if (impact.state === 'empty') return <SocialEmptyV23 compact onPublish={onPublish} />
  return (
    <section data-v23-impact="example" aria-label="Your impact on others" className="rounded-24 border border-border-subtle bg-surface-default p-16">
      <div className="flex items-start justify-between gap-12">
        <p className="text-style-title text-text-primary">{impactSentence(impact)}</p>
        <Example />
      </div>
      <Stats impact={impact} className="mt-12" />
      <ul className="mt-12 flex flex-col gap-8">
        {impact.lines.slice(0, 2).map((l) => (
          <Line key={l.id} line={l} />
        ))}
      </ul>
      <button type="button" data-v23-impact-open="" onClick={onOpen} className="u-press mt-12 flex min-h-[44px] w-full items-center gap-8 border-t border-border-subtle pt-12 text-left">
        <span className="text-style-body min-w-0 flex-1 text-text-primary">See your impact</span>
        <span className="text-style-body-small text-text-secondary">
          {impact.sessions.length} {impact.sessions.length === 1 ? 'session' : 'sessions'}
        </span>
        <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
      </button>
    </section>
  )
}

/** The Others view: the sentence, the three figures, every community line, and each shared session. */
export function ImpactDetailV23({ impact, onPublish }: { impact: Impact; onPublish: () => void }) {
  if (impact.state === 'empty') {
    return (
      <div data-v23-impact-detail="empty" className="mt-16">
        <SocialEmptyV23 onPublish={onPublish} />
      </div>
    )
  }
  return (
    <div data-v23-impact-detail="example" className="mx-auto mt-16 flex w-full max-w-[560px] flex-col gap-32">
      <section aria-label="In short">
        <div className="flex items-center gap-8">
          <p className="text-style-body-small text-text-secondary">How your sessions helped other people</p>
          <Example />
        </div>
        <h2 className="text-style-headline mt-8 text-balance text-text-primary">{impactSentence(impact)}</h2>
        <Stats impact={impact} className="mt-16" />
      </section>
      <section aria-labelledby="v23-impact-community">
        <h3 id="v23-impact-community" className="text-style-body font-medium! text-text-primary">From the community</h3>
        <ul className="mt-12 flex flex-col gap-12">
          {impact.lines.map((l) => (
            <Line key={l.id} line={l} />
          ))}
        </ul>
      </section>
      <section aria-labelledby="v23-impact-sessions">
        <h3 id="v23-impact-sessions" className="text-style-body font-medium! text-text-primary">Your shared sessions</h3>
        <ul className="mt-8">
          {impact.sessions.map((s, i) => (
            <li key={s.slug} className={i ? 'border-t border-border-subtle' : ''}>
              <Link to={`/progress/${s.slug}?tab=social`} data-v23-impact-session={s.slug} className="u-press flex min-h-[64px] items-center gap-12 py-8">
                <span className="relative size-48 shrink-0 overflow-hidden rounded-12">
                  <CoverImage photo={s.photo as CoverKey} gradient={s.gradient} width={96} height={96} scrim={false} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-style-body block truncate text-text-primary">{s.title}</span>
                  <span className="text-style-body-small block text-text-secondary">
                    {fmtCount(s.plays)} plays · {fmtCount(s.recreated)} recreated
                  </span>
                </span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-gold-600" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-style-label-regular mt-12 text-text-secondary">Example figures from the catalogue until sessions are shared for real.</p>
      </section>
    </div>
  )
}

function Stats({ impact, className = '' }: { impact: Impact; className?: string }) {
  const items = [
    { k: 'plays', value: fmtCount(impact.plays), label: 'Times played' },
    { k: 'recreated', value: fmtCount(impact.recreated), label: 'Recreated' },
    { k: 'coins', value: fmtCount(impact.coins), label: 'Coins earned' },
  ]
  return (
    <dl className={`grid grid-cols-3 gap-8 ${className}`}>
      {items.map((s) => (
        <div key={s.k} data-v23-impact-stat={s.k} className="flex flex-col-reverse rounded-16 bg-gold-50 px-12 py-8">
          <dt className="text-style-label-regular text-text-secondary">{s.label}</dt>
          <dd className="text-style-title flex items-center gap-4 text-text-primary">
            {s.k === 'coins' && <span aria-hidden="true" className="size-12 shrink-0 rounded-full bg-gold-500" />}
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Line({ line }: { line: ImpactLine }) {
  return (
    <li className="flex items-start gap-8">
      <span aria-hidden="true" className="mt-8 size-4 shrink-0 rounded-full bg-amber-500" />
      <span className="text-style-body-small min-w-0 flex-1 text-text-primary">
        {line.person} {line.did} <span className="font-medium">{line.session}</span>
        {line.after ? ` ${line.after}` : ''}
        <span className="text-style-label-regular block text-text-secondary">{line.when}</span>
      </span>
    </li>
  )
}

/** Nothing shared yet: nothing to show, and the one thing that changes that (the Figma frame "Social Impact/Empty"). */
export function SocialEmptyV23({ onPublish, compact = false }: { onPublish: () => void; compact?: boolean }) {
  const id = useId()
  return (
    <section
      data-v23-impact="empty"
      aria-label="See your social impact"
      className={`flex flex-col items-center text-center ${compact ? 'gap-16 rounded-24 border border-border-subtle bg-surface-default px-16 py-24' : 'gap-32 py-32'}`}
    >
      <div className={`flex flex-col items-center ${compact ? 'gap-12' : 'gap-24'}`}>
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <defs>
            <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" style={{ stopColor: 'var(--color-amber-500)' }} />
              <stop offset="100%" style={{ stopColor: 'var(--color-gold-200)' }} />
            </linearGradient>
          </defs>
        </svg>
        <Users size={compact ? 40 : 64} strokeWidth={1.5} stroke={`url(#${id})`} aria-hidden="true" />
        <div className="flex flex-col items-center gap-8">
          <h3 className={`${compact ? 'text-style-body-large' : 'text-style-title'} font-semibold! text-text-primary`}>See Your Social Impact</h3>
          <p className="text-style-body-small-light max-w-[320px] text-text-secondary">See how your Session reaches, inspires and grows through the community.</p>
        </div>
      </div>
      <button type="button" data-v23-impact-publish="" onClick={onPublish} className="text-style-body u-press flex h-48 items-center gap-8 rounded-full bg-interactive-primary px-20 text-text-inverse">
        <Send size={20} aria-hidden="true" />
        Share a session
      </button>
    </section>
  )
}
