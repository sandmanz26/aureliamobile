import { Phone } from 'lucide-react'
import { helpRoute } from '../brain'
import { countryFromLocale } from './store'

/**
 * The calm route to care (design v10, U261): one sentence and the helplines
 * for the person's country (`helpRoute`), each a tap to call or open. No
 * session is offered on this screen. Used by the first chapter when the brief
 * screens as a crisis, by "Get help now" in Me and chat, and by a check-in
 * that steers to care.
 */
export default function HelpRouteV10({ country = countryFromLocale(), title = 'You don’t have to do this alone' }: { country?: string; title?: string }) {
  const route = helpRoute(country)
  return (
    <section aria-label="Get help now" className="flex flex-col gap-16">
      <h2 className="text-[26px] font-normal leading-[34px] text-text-primary">{title}</h2>
      <p className="text-[16px] font-light leading-[24px] text-text-secondary">{route.sentence}</p>
      <ul className="flex flex-col gap-10">
        {route.lines.map((l) => {
          const tel = /(\d[\d ]{2,})/.exec(l.contact)?.[1]?.replace(/\s/g, '')
          const href = l.contact.includes('.') && !tel ? `https://${l.contact.replace(/^https?:\/\//, '')}` : tel && /call|text/i.test(l.contact) ? `${/text/i.test(l.contact) && !/call/i.test(l.contact) ? 'sms' : 'tel'}:${tel}` : undefined
          const body = (
            <>
              <span className="flex size-40 shrink-0 items-center justify-center rounded-full bg-[#FFF1DB] text-[#331B04]">
                <Phone size={18} aria-hidden="true" />
              </span>
              <span className="flex min-w-0 flex-col">
                <span className="text-[16px] font-medium leading-[22px] text-text-primary">{l.name}</span>
                <span className="text-[14px] leading-[20px] text-text-secondary">
                  {l.contact} · {l.hours}
                </span>
              </span>
            </>
          )
          return (
            <li key={l.name}>
              {href ? (
                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="u-press flex items-center gap-12 rounded-16 border border-border-subtle bg-surface-default p-14">
                  {body}
                </a>
              ) : (
                <div className="flex items-center gap-12 rounded-16 border border-border-subtle bg-surface-default p-14">{body}</div>
              )}
            </li>
          )
        })}
      </ul>
      <p className="text-[13px] leading-[19px] text-text-secondary">In danger right now? Call your local emergency number. Other countries: {route.fallback}.</p>
    </section>
  )
}
