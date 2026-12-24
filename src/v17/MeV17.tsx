import { Bell, ChevronRight, CircleHelp, LifeBuoy, ListMusic, Settings, SlidersHorizontal, Sparkles, UserPlus, Watch, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { BuildBadge } from '../components/ui/BuildBadge'
import { flipName } from '../v15/kickstart'
import { useJourneyV15 } from '../v15/useJourneyV15'

/**
 * Design v17 (J486): Me. The audit found a cover photo of a building, "0 chapters" beside a person on chapter 3 and a
 * credit balance with no meaning (A7). Here: who you are, what you are working on, and three short groups. Help comes
 * first, because the person this is for may need it. No counts. docs/design/v17-ux-audit.md §7.
 */
const INK = 'text-[#2B1A0B]'
const SOFT = 'text-[#6B5A49]'
interface Row { to: string; state?: unknown; icon: LucideIcon; label: string; hint?: string }

function Group({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <section aria-label={title} className="mt-24">
      <h2 className={`px-4 text-[14px] leading-[20px] ${SOFT}`}>{title}</h2>
      <ul className="mt-8 overflow-hidden rounded-24 border border-[#EFE4D3] bg-white/80">
        {rows.map((r, i) => (
          <li key={r.label} className={i ? 'border-t border-[#F3EADB]' : ''}>
            <Link to={r.to} state={r.state} className="u-press flex min-h-[64px] items-center gap-14 px-16">
              <span className="flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FFF3D6] text-[#8A4B08]" aria-hidden="true"><r.icon size={20} strokeWidth={1.6} /></span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[17px] leading-[24px] ${INK}`}>{r.label}</span>
                {r.hint && <span className={`block truncate text-[14px] leading-[20px] ${SOFT}`}>{r.hint}</span>}
              </span>
              <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-[#B8A68F]" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default function MeV17({ name, photo, sources, show }: { name: string; photo: string; sources: string; show: { notifications: boolean; invite: boolean; help: boolean } }) {
  const j = useJourneyV15()
  return (
    <div data-v17-me="" className="mx-auto max-w-[560px] px-24 pb-24 pt-20 lg:py-32">
      <PageMeta title="Me" />
      <header className="flex items-center gap-16">
        <img src={photo} alt="" className="size-64 shrink-0 rounded-full object-cover ring-2 ring-[#F2B705]/50 ring-offset-2 ring-offset-[#F8F2E8]" />
        <div className="min-w-0">
          <h1 className={`truncate text-[34px] font-light leading-[41px] tracking-[-0.02em] ${INK}`}>{name}</h1>
          <p data-v17-working-on="" className={`text-[14px] leading-[20px] ${SOFT}`}>{j.flip ? `Working on: ${flipName(j.flip).toLowerCase()}` : 'No plan yet. Tonight has the first question.'}</p>
        </div>
      </header>

      <Group title="If it gets heavy" rows={[
        { to: '/help-now', icon: LifeBuoy, label: 'Get help now', hint: 'People to talk to, day and night' },
      ]} />
      <Group title="Yours" rows={[
        { to: '/sessions', icon: ListMusic, label: 'Made by me', hint: 'Sessions you made and played' },
        { to: '/settings', icon: SlidersHorizontal, label: 'Pace, reminder and health notes', hint: 'What Aurelia works around' },
        { to: '/wellness', state: { tab: 'Connect', from: 'me' }, icon: Watch, label: 'Data sources', hint: sources },
        ...(show.notifications ? [{ to: '/notifications', icon: Bell, label: 'Notifications' }] : []),
      ]} />
      <Group title="Account" rows={[
        { to: '/credits', icon: Sparkles, label: 'Plan' },
        ...(show.invite ? [{ to: '/invite', icon: UserPlus, label: 'Invite a friend' }] : []),
        ...(show.help ? [{ to: '/help', icon: CircleHelp, label: 'Help' }] : []),
        { to: '/settings', icon: Settings, label: 'Settings' },
      ]} />
      <div className="mt-24 flex justify-center lg:hidden"><BuildBadge /></div>
    </div>
  )
}
