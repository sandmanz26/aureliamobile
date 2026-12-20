import { ChevronRight, Send, Users } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router-dom'
import { CoverImage } from '../components/ui/CoverImage'
import type { CoverKey } from '../lib/photos'
import { ExampleChip } from '../v13/SectionHeaderV13'
import { fmtCount, impactSentence, type Impact, type ImpactLine } from './impact'

const GOLD = 'linear-gradient(135deg, #FFE682 0%, #F2B705 55%, #FF881B 100%)'

/**
 * Design v15: Progress in two parts, You and Others. This is Others: how much
 * the sessions you made and shared helped other people. A compact card under
 * You on the Progress home (ImpactCardV15) and its own view behind it
 * (ImpactDetailV15). The figures are the catalogue's mock, labelled Example;
 * the community lines name what one person did, never a rank.
 */
export function ImpactCardV15({ impact, onOpen, onPublish }: { impact: Impact; onOpen: () => void; onPublish: () => void }) {
  if (impact.state === 'empty') return <SocialEmptyV15 compact onPublish={onPublish} />
  return (
    <section data-v15-impact="example" aria-label="Your impact on others" className="rounded-24 border border-[#EFE6D8] bg-white p-16">
      <div className="flex items-start justify-between gap-12">
        <p data-pg="progress.v15.others.sentence" className="text-[20px] font-medium leading-[26px] tracking-[-0.01em] text-text-primary">{impactSentence(impact)}</p>
        <ExampleChip />
      </div>
      <Stats impact={impact} className="mt-14" />
      <ul className="mt-14 flex flex-col gap-8">
        {impact.lines.slice(0, 2).map((l) => (
          <Line key={l.id} line={l} />
        ))}
      </ul>
      <button type="button" data-v15-impact-open="" onClick={onOpen} className="u-press mt-12 flex min-h-[44px] w-full items-center gap-8 border-t border-[#EFE6D8] pt-12 text-left">
        <span className="text-style-body min-w-0 flex-1 text-text-primary">See your impact</span>
        <span className="text-style-body-small text-text-secondary">
          {impact.sessions.length} {impact.sessions.length === 1 ? 'session' : 'sessions'}
        </span>
        <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
      </button>
    </section>
  )
}

/** The Others view: the sentence, the three figures, every community line, and each of your sessions. */
export function ImpactDetailV15({ impact, onPublish }: { impact: Impact; onPublish: () => void }) {
  if (impact.state === 'empty') {
    return (
      <div data-v15-impact-detail="empty" className="mt-16">
        <SocialEmptyV15 onPublish={onPublish} />
      </div>
    )
  }
  return (
    <div data-v15-impact-detail="example" className="mx-auto mt-16 flex w-full max-w-[560px] flex-col gap-28">
      <section aria-label="In short">
        <div className="flex items-center gap-8">
          <p className="text-style-body-small text-text-secondary">How your sessions helped other people</p>
          <ExampleChip />
        </div>
        <h2 className="mt-8 text-balance text-[32px] font-medium leading-[38px] tracking-[-0.025em] text-text-primary">{impactSentence(impact)}</h2>
        <Stats impact={impact} className="mt-18" />
      </section>

      <section aria-labelledby="v15-impact-community">
        <h3 id="v15-impact-community" className="text-style-body font-medium text-text-primary">From the community</h3>
        <ul className="mt-12 flex flex-col gap-12">
          {impact.lines.map((l) => (
            <Line key={l.id} line={l} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="v15-impact-sessions">
        <h3 id="v15-impact-sessions" className="text-style-body font-medium text-text-primary">Your shared sessions</h3>
        <ul className="mt-8">
          {impact.sessions.map((s, i) => (
            <li key={s.slug} className={i ? 'border-t border-[#EFE6D8]' : ''}>
              <Link to={`/progress/${s.slug}?tab=social`} data-v15-impact-session={s.slug} className="u-press flex min-h-[64px] items-center gap-12 py-10">
                <span className="relative size-48 shrink-0 overflow-hidden rounded-12">
                  <CoverImage photo={s.photo as CoverKey} gradient={s.gradient} width={96} height={96} scrim={false} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-style-body block truncate text-text-primary">{s.title}</span>
                  <span className="text-style-body-small block text-text-secondary">
                    {fmtCount(s.plays)} plays · {fmtCount(s.recreated)} recreated
                  </span>
                </span>
                <ChevronRight size={17} aria-hidden="true" className="shrink-0 text-[#C98A00]" />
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
        <div key={s.k} data-v15-impact-stat={s.k} className="flex flex-col-reverse rounded-16 bg-[#FFF7EA] px-12 py-10">
          <dt className="text-[12px] leading-[16px] text-[#8A7C6D]">{s.label}</dt>
          <dd className="flex items-center gap-6 text-[20px] font-medium leading-[26px] text-text-primary">
            {s.k === 'coins' && <span aria-hidden="true" className="size-12 shrink-0 rounded-full" style={{ background: GOLD }} />}
            {s.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

function Line({ line }: { line: ImpactLine }) {
  return (
    <li className="flex items-start gap-10">
      <span aria-hidden="true" className="mt-7 size-6 shrink-0 rounded-full bg-[#E9A93A]" />
      <span className="min-w-0 flex-1 text-[14px] leading-[20px] text-text-primary">
        {line.person} {line.did} <span className="font-medium">{line.session}</span>{line.after ? ` ${line.after}` : ''}
        <span className="block text-[12px] leading-[16px] text-text-secondary">{line.when}</span>
      </span>
    </li>
  )
}

/** Figma "Social Impact/Empty" (16658:28332), in Progress: nothing shared yet, so nothing to show, and the one thing that changes that. */
export function SocialEmptyV15({ onPublish, compact = false }: { onPublish: () => void; compact?: boolean }) {
  const id = useId()
  return (
    <section
      data-v15-impact="empty"
      aria-label="See your social impact"
      className={`flex flex-col items-center text-center ${compact ? 'gap-16 rounded-24 border border-[#EFE6D8] bg-white px-16 py-24' : 'gap-32 py-32'}`}
    >
      <div className={`flex flex-col items-center ${compact ? 'gap-12' : 'gap-24'}`}>
        <svg width="0" height="0" aria-hidden="true" className="absolute">
          <defs>
            <linearGradient id={id} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#ff881b" />
              <stop offset="100%" stopColor="#ffe682" />
            </linearGradient>
          </defs>
        </svg>
        <Users size={compact ? 40 : 64} strokeWidth={1.5} stroke={`url(#${id})`} aria-hidden="true" />
        <div className="flex flex-col items-center gap-8">
          <h3 className={compact ? 'text-[18px] font-semibold leading-[24px] text-text-primary' : 'text-[20px] font-semibold leading-[25px] text-text-primary'}>See Your Social Impact</h3>
          <p className="max-w-[320px] text-[14px] font-light! leading-[21px] text-[#525252]">See how your Session reaches, inspires and grows through the community.</p>
        </div>
      </div>
      <button
        type="button"
        data-v15-impact-publish=""
        onClick={onPublish}
        className="u-press flex h-48 items-center gap-8 rounded-[40px] bg-interactive-primary px-20 text-[16px] leading-[19px] text-text-inverse"
      >
        <Send size={20} aria-hidden="true" />
        Share a session
      </button>
    </section>
  )
}
