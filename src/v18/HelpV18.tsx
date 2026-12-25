import { ArrowLeft, Phone } from 'lucide-react'
import { useLocation, useNavigate } from 'react-router-dom'
import { PageMeta } from '../components/PageMeta'
import { deviceZone, helpFor } from './help'
import './v18.css'

/**
 * Design v18 (J498): help, from any "Need someone now?" and whenever something typed reads as risk (`heard` in the
 * route state). People first: numbers to tap, no session, no question to pass before them. What was typed is neither
 * shown again nor stored.
 */
export default function HelpV18() {
  const navigate = useNavigate()
  const heard = !!(useLocation().state as { heard?: boolean } | null)?.heard
  const h = helpFor(deviceZone())
  const row = 'v18-card u-press flex min-h-[72px] items-center gap-14 rounded-24 px-16 py-12 text-left'
  const icon = <span className="v18-gold flex size-44 shrink-0 items-center justify-center rounded-full text-[#331B04]" aria-hidden="true"><Phone size={19} /></span>
  return (
    <div data-v18-help={heard ? 'heard' : 'asked'} className="v18-sky -mt-[30px] min-h-[calc(100dvh-var(--staging-bar,0px)-72px-env(safe-area-inset-bottom))] px-20 pb-32 pt-[42px] lg:mx-auto lg:my-24 lg:min-h-0 lg:max-w-[520px] lg:rounded-32 lg:px-40 lg:py-32">
      <PageMeta title="Get help now" />
      <button type="button" aria-label="Back" onClick={() => navigate(-1)} className="v18-card u-press flex size-44 items-center justify-center rounded-full text-[#331B04]"><ArrowLeft size={19} /></button>
      <h1 className="mt-24 text-[32px] font-light leading-[39px] tracking-[-0.02em] text-[#331B04]">{heard ? 'That sounds really heavy.' : 'You do not have to do this alone'}</h1>
      <p className="mt-12 text-[17px] leading-[26px] text-[#6B5A49]">{heard ? 'Before anything else, talk to someone. A real person, now if you can.' : 'A real person can listen, now.'}</p>
      <ul className="mt-24 flex flex-col gap-10">
        {h.emergency && (
          <li><a href={`tel:${h.emergency.split(' ')[0]}`} className={row}>{icon}<span className="min-w-0"><span className="block text-[17px] font-medium leading-[24px] text-[#331B04]">In danger now: {h.emergency}</span><span className="block text-[14px] leading-[20px] text-[#6B5A49]">Emergency number in {h.country}</span></span></a></li>
        )}
        {h.lines.map((l) => {
          const [name, how] = l.split(/: (.*)/)
          const tel = /\d[\d -]{2,}/.exec(how ?? '')?.[0].replace(/[ -]/g, '')
          return <li key={l}><a href={`tel:${tel}`} className={row}>{icon}<span className="min-w-0"><span className="block text-[17px] font-medium leading-[24px] text-[#331B04]">{name}</span><span className="block text-[14px] leading-[20px] text-[#6B5A49]">{(how ?? '').charAt(0).toUpperCase() + (how ?? '').slice(1)}</span></span></a></li>
        })}
        <li><a href="https://findahelpline.com" target="_blank" rel="noreferrer" className={row}>{icon}<span className="min-w-0"><span className="block text-[17px] font-medium leading-[24px] text-[#331B04]">findahelpline.com</span><span className="block text-[14px] leading-[20px] text-[#6B5A49]">Lines in {h.country ? 'other countries' : 'your country'}, free</span></span></a></li>
      </ul>
      {!h.emergency && <p className="mt-16 text-[16px] leading-[24px] text-[#331B04]">In danger now? Call your local emergency number.</p>}
      <p className="mt-24 text-[16px] leading-[24px] text-[#6B5A49]">Or wake or ring someone who can be with you. “I am having a hard night, can you stay on the phone?” is enough to say.</p>
      <button type="button" onClick={() => navigate('/home')} className="u-press mt-24 min-h-[48px] w-full rounded-full text-[16px] font-medium text-[#6B5A49]">Back to Today</button>
    </div>
  )
}
