import { ArrowLeft, Phone } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { deviceZone, helpFor } from '../v18/help'

/**
 * Design v24: help, from any "Need someone now?" and whenever something typed reads as risk (`heard` in the route
 * state). People first: numbers to tap, no session, no question to pass before them. What was typed is neither shown
 * again nor stored. The numbers, the rule and the words are design 18's (J498; they await the clinical safety lead);
 * the page is drawn with design 8's tokens and text styles.
 */
export default function HelpV24() {
  const navigate = useNavigate()
  const heard = !!(useLocation().state as { heard?: boolean } | null)?.heard
  const h = helpFor(deviceZone())
  const row = 'u-press flex min-h-[72px] items-center gap-12 rounded-24 border border-border-subtle bg-surface-default px-16 py-12 text-left'
  const icon = <span className="v8-cta flex size-44 shrink-0 items-center justify-center rounded-full" aria-hidden="true"><Phone size={18} /></span>
  const line = (name: string, how: string) => (
    <span className="min-w-0">
      <span className="text-style-body block font-medium text-text-primary">{name}</span>
      <span className="text-style-body-small block text-text-secondary">{how}</span>
    </span>
  )
  return (
    <div data-v24-help-page={heard ? 'heard' : 'asked'} className="mx-auto w-full max-w-[520px] px-20 pb-32 pt-16">
      <PageMeta title="Get help now" />
      <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="u-press flex size-44 items-center justify-center rounded-full border border-border-subtle text-text-primary"><ArrowLeft size={18} /></button>
      <h1 className="text-style-headline mt-24 text-text-primary">{heard ? 'That sounds really heavy.' : 'You do not have to do this alone'}</h1>
      <p className="text-style-body mt-12 text-text-secondary">{heard ? 'Before anything else, talk to someone. A real person, now if you can.' : 'A real person can listen, now.'}</p>
      <ul className="mt-24 flex flex-col gap-12">
        {h.emergency && <li><a href={`tel:${h.emergency.split(' ')[0]}`} className={row}>{icon}{line(`In danger now: ${h.emergency}`, `Emergency number in ${h.country}`)}</a></li>}
        {h.lines.map((l) => {
          const [name, how] = l.split(/: (.*)/)
          const tel = /\d[\d -]{2,}/.exec(how ?? '')?.[0].replace(/[ -]/g, '')
          return <li key={l}><a href={`tel:${tel}`} className={row}>{icon}{line(name, (how ?? '').charAt(0).toUpperCase() + (how ?? '').slice(1))}</a></li>
        })}
        <li><a href="https://findahelpline.com" target="_blank" rel="noreferrer" className={row}>{icon}{line('findahelpline.com', `Lines in ${h.country ? 'other countries' : 'your country'}, free`)}</a></li>
      </ul>
      {!h.emergency && <p className="text-style-body mt-16 text-text-primary">In danger now? Call your local emergency number.</p>}
      <p className="text-style-body mt-24 text-text-secondary">Or wake or ring someone who can be with you. “I am having a hard night, can you stay on the phone?” is enough to say.</p>
      <button type="button" onClick={() => navigate('/home')} className="text-style-body u-press mt-24 flex min-h-[48px] w-full items-center justify-center rounded-full border border-border-subtle text-text-primary">Back to Create</button>
    </div>
  )
}
