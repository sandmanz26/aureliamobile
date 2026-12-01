import { useRef } from 'react'
import { BLEND, DAY, GUIDE, HOW, INCLUDED, RETREAT, STORY_LABEL, WEEKS, WHY_30 } from './content'
import { useReducedMotion, useReveal, useScrollFrame, useTitle } from './hooks'
import { progressBetween } from './motion'
import { ApplyForm, FaqList, GuidePhoto, Photo, WireframeBar, type PhotoName } from './parts'
import './landing.css'

/** Illustrative: the real count comes from applications once they open. */
const PLACES_LEFT = 8

const WHO = ['You sleep, but you do not rest.', 'Stress has become the background noise.', 'You want balance back, and people to find it with.']

/** The day's journal rows, each with a small photograph. */
const DAY_PHOTOS: PhotoName[] = ['first-light', 'forest-walk', 'courtyard-journal', 'stretch', 'notebook-tea', 'sleep-listen']

/** A full-bleed photograph with parallax. `video` keeps the note that a real clip replaces it later. */
function Band({ name, alt, video, tall = false, hero = false }: { name: PhotoName; alt: string; video?: string; tall?: boolean; hero?: boolean }) {
  return (
    <div className={`l3-band ${tall ? 'is-tall' : ''}`} data-parallax>
      <div className="l3-par">
        <Photo name={name} alt={alt} hero={hero} className="l3-band-img" />
      </div>
      {video && (
        <p className="l3-band-note">
          <b>VIDEO:</b> {video} (to come)
        </p>
      )}
    </div>
  )
}

/**
 * Wireframe v3 — "Immersive Invitation" (U167). Full-bleed media bands with
 * parallax, cards that stack as you scroll, a marquee of the week themes and
 * a sales arc that ends in a short waitlist.
 */
export function Landing3() {
  useTitle('Retreat · Wireframe v3 · Immersive Invitation')
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  useReveal(root, reduce)

  useScrollFrame(() => {
    const el = root.current
    if (!el) return
    const vh = window.innerHeight
    el.querySelectorAll<HTMLElement>('[data-parallax]').forEach((band) => {
      const r = band.getBoundingClientRect()
      if (r.bottom < -200 || r.top > vh + 200) return
      const off = (r.top + r.height / 2 - vh / 2) * -0.18
      const inner = band.firstElementChild as HTMLElement | null
      if (inner) inner.style.transform = `translate3d(0, ${off.toFixed(1)}px, 0)`
    })
    const cards = Array.from(el.querySelectorAll<HTMLElement>('.l3-card'))
    cards.forEach((card, i) => {
      const next = cards[i + 1]
      if (!next) return
      const top = card.getBoundingClientRect().top
      const p = progressBetween(top + card.offsetHeight - next.getBoundingClientRect().top, 0, card.offsetHeight)
      card.style.setProperty('--sink', p.toFixed(3))
    })
  }, reduce)

  return (
    <div ref={root} className={`lp l3 ${reduce ? 'is-still' : ''}`}>
      <WireframeBar current={3} />

      <header className="l3-hero">
        <Band name="terrace-dawn" alt="Someone meditating on a terrace above the sea at dawn" video="8s loop, a terrace above the sea as dawn comes up" tall hero />
        <div className="l3-hero-copy">
          <p className="l3-eyebrow" data-reveal>
            {RETREAT.name} · free · 8 weeks · 30 people · from anywhere
          </p>
          <h1 className="l3-h1" data-reveal>
            {RETREAT.title}.
          </h1>
          <p className="l3-lede" data-reveal>{RETREAT.promise}</p>
          <p className="l3-ctas" data-reveal>
            <a href="#apply" className="l3-pill is-solid">
              Join the original 30
            </a>
            <a href="#faq" className="l3-pill">
              Enquire
            </a>
          </p>
        </div>
      </header>

      <div className="l3-marquee" aria-label="The eight week themes">
        <div className="l3-marquee-track">
          {[0, 1].map((copy) => (
            <span key={copy} aria-hidden={copy === 1 ? 'true' : undefined}>
              {WEEKS.map((w) => (
                <span key={w.n} className="l3-mq-item">
                  <b>W{w.n}</b> {w.title}
                </span>
              ))}
            </span>
          ))}
        </div>
      </div>

      <section className="l3-stack" aria-label="The retreat">
        <article className="l3-card has-img" style={{ ['--i' as string]: 0 }}>
          <figure className="l3-card-img lp-zoom">
            <Photo name="balcony-listen" alt="Someone on a balcony at dusk, eyes closed, listening with headphones" />
          </figure>
          <div>
          <p className="l3-card-k">01 · Who this is for</p>
          <h2 className="l3-h2">If nights feel long and days feel heavy.</h2>
          <ul className="l3-who">
            {WHO.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
          <p className="l3-small">Sleep, stress, balance, connection. Not therapy; guided wellness, with licensed therapists when needed.</p>
          </div>
        </article>

        <article className="l3-card has-img" style={{ ['--i' as string]: 1 }}>
          <figure className="l3-card-img lp-zoom">
            <Photo name="mudra" alt="Hands resting in a meditation mudra" />
          </figure>
          <div>
          <p className="l3-card-k">02 · What you will do</p>
          <h2 className="l3-h2">Daily practice, held by people and by Aurelia.</h2>
          <ul className="l3-inc">
            {INCLUDED.map((x) => (
              <li key={x.title}>
                <strong>{x.title}.</strong> {x.line}
              </li>
            ))}
          </ul>
          </div>
        </article>

        <article className="l3-card is-dark is-photo" style={{ ['--i' as string]: 2 }}>
          <Photo name="beach-group" alt="" className="l3-card-bg" />
          <p className="l3-card-k">03 · Manifesto</p>
          <p className="l3-manifesto">
            Bad to good is not a leap. It is a night that winds down a little earlier, then a night you fall asleep a little faster, then a
            morning you wake up rested. A path, not a library. An outcome, not more content.
          </p>
          <p className="l3-small">
            {BLEND.human} {BLEND.ai}
          </p>
        </article>

        <article className="l3-card l3-guide" style={{ ['--i' as string]: 3 }}>
          <GuidePhoto name="guide-cliff" alt="A woman meditating on a cliff above a cove in late sun, seen from behind (illustrative)" className="l3-guide-ph" />
          <div>
            <p className="l3-card-k">04 · Your guide</p>
            <h2 className="l3-h2">{GUIDE.name}</h2>
            <p className="l3-small">{GUIDE.role}</p>
            <p>{GUIDE.line}</p>
            <a className="l3-link" href={GUIDE.instagram} target="_blank" rel="noreferrer">
              {GUIDE.handle}
            </a>
          </div>
        </article>
      </section>

      <Band name="terrace-dusk" alt="A quiet Mediterranean terrace at dusk, linen and long shadows" />

      <section className="l3-sec">
        <p className="l3-card-k" data-reveal>05 · A day in the retreat</p>
        <h2 className="l3-h2" data-reveal>From the journal, any weekday in week 2.</h2>
        <ol className="l3-day">
          {DAY.map((d, i) => (
            <li key={d.t} data-reveal style={{ transitionDelay: `${i * 70}ms` }}>
              <Photo name={DAY_PHOTOS[i]} alt="" className="l3-day-img" />
              <time>{d.t}</time>
              <strong>{d.title}</strong>
              <span>{d.line}</span>
            </li>
          ))}
        </ol>
        <p className="l3-small" data-reveal>An example day, not a schedule. Time per week is to be confirmed before applications open.</p>
      </section>

      <section className="l3-sec l3-weeks">
        <p className="l3-card-k" data-reveal>06 · The eight weeks</p>
        <ol>
          {WEEKS.map((w) => (
            <li key={w.n} data-reveal>
              <b>{w.n}</b> {w.title} <span>{w.line}</span>
            </li>
          ))}
        </ol>
      </section>

      <Band name="sunrise-room" alt="A dark bedroom as the first orange sunrise reaches the window" video="6s, a dark bedroom slowly turning to sunrise" />

      <section className="l3-sec l3-scarce">
        <p className="l3-card-k" data-reveal>07 · The original 30</p>
        <figure className="l3-scarce-img lp-zoom" data-reveal>
          <Photo name="circle" alt="A small group seated in a circle under a tree, seen from behind" />
        </figure>
        <h2 className="l3-h2" data-reveal>
          {PLACES_LEFT} of 30 places left <em>illustrative</em>
        </h2>
        <div className="l3-meter" data-reveal aria-hidden="true">
          <span style={{ ['--fill' as string]: `${((30 - PLACES_LEFT) / 30) * 100}%` }} />
        </div>
        <ul className="l3-why" data-reveal>
          {WHY_30.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <div className="l3-stories">
          {[1, 2, 3].map((n) => (
            <blockquote key={n} data-reveal>
              {STORY_LABEL}
            </blockquote>
          ))}
        </div>
      </section>

      <section id="faq" className="l3-sec">
        <p className="l3-card-k" data-reveal>08 · Questions</p>
        <FaqList />
      </section>

      <div className="l3-apply-wrap">
        <Photo name="coast" alt="" className="l3-apply-bg" />
      <section id="apply" className="l3-sec l3-apply">
        <div data-reveal>
          <p className="l3-card-k">{HOW.join(' → ')}</p>
          <h2 className="l3-h2">Join the original 30.</h2>
          <p>Free. Eight weeks. Founding member status for life.</p>
        </div>
        <ApplyForm cta="Join the waitlist" />
      </section>
      </div>
    </div>
  )
}
