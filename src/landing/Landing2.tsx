import { useEffect, useRef, useState } from 'react'
import { BLEND, GUIDE, HOW, INCLUDED, RETREAT, STATEFLIP, STORY_LABEL, WEEKS, WHY_30 } from './content'
import { useNow, useReducedMotion, useReveal, useScrollFrame, useTitle } from './hooks'
import { clamp, clockIn, hourLine } from './motion'
import { ApplyForm, FaqList, GuidePhoto, Photo, WireframeBar, type PhotoName } from './parts'
import './landing.css'

const SECTIONS = [
  { id: 'retreat', label: 'the retreat' },
  { id: 'weeks', label: 'eight weeks' },
  { id: 'guide', label: 'the guide' },
  { id: 'included', label: 'included' },
  { id: 'path', label: 'a path' },
  { id: 'thirty', label: 'only thirty' },
  { id: 'stories', label: 'stories' },
  { id: 'apply', label: 'apply' },
] as const

const num = (i: number) => String(i + 1).padStart(2, '0')

/** Display text that rises out of a mask, line by line. */
function Rise({ lines, as: Tag = 'h2', className = '' }: { lines: string[]; as?: 'h1' | 'h2'; className?: string }) {
  return (
    <Tag className={`l2-display ${className}`} data-reveal>
      {lines.map((l, i) => (
        <span key={i} className="l2-mask">
          <span style={{ transitionDelay: `${i * 140}ms` }}>{l}</span>
        </span>
      ))}
    </Tag>
  )
}

/** A magazine plate: one black-and-white image, a lot of paper around it, a small-caps caption. */
function Plate({ n, name, title, alt, wide = false, side = 'right' }: { n: number; name: PhotoName; title: string; alt: string; wide?: boolean; side?: 'left' | 'right' }) {
  return (
    <figure className={`l2-plate ${wide ? 'is-wide' : ''} is-${side}`} data-reveal>
      <div className="l2-plate-img lp-zoom">
        <Photo name={name} alt={alt} />
      </div>
      <figcaption>
        Plate {String(n).padStart(2, '0')} — {title}
      </figcaption>
    </figure>
  )
}

function Head({ i, children }: { i: number; children: string }) {
  return (
    <div className="l2-head">
      <span className="l2-rule" data-reveal aria-hidden="true" />
      <p className="l2-num" data-reveal>
        {num(i)} — {children}
      </p>
    </div>
  )
}

/**
 * Wireframe v2 — "Quiet Editorial" (U167). Restraint: very large serif display,
 * numbered sections, a live Ibiza clock, text links, slow fades, drawn rules.
 */
export function Landing2() {
  useTitle('Retreat · Wireframe v2 · Quiet Editorial')
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLHeadingElement>(null)
  const now = useNow()
  const [active, setActive] = useState(-1)
  useReveal(root, reduce)

  const time = clockIn(now, 'Europe/Madrid')
  const hour = Number(time.slice(0, 2))

  // The hero title settles back and fades as you leave it.
  useScrollFrame(() => {
    const h = hero.current
    if (!h) return
    const p = clamp(window.scrollY / (window.innerHeight * 0.9))
    h.style.transform = `translate3d(0, ${p * 60}px, 0)`
    h.style.opacity = String(1 - p * 0.75)
  }, reduce)

  // The running index in the margin: which numbered section is on screen.
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(SECTIONS.findIndex((s) => s.id === e.target.id))
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  return (
    <div ref={root} className={`lp l2 ${reduce ? 'is-still' : ''}`}>
      <WireframeBar current={2} />

      <nav className="l2-nav" aria-label="Sections">
        <span className="l2-brand">aurelia · digital retreat</span>
        <span className="l2-nav-links">
          {SECTIONS.slice(0, 4).map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.label}
            </a>
          ))}
          <a href="#apply">apply</a>
        </span>
      </nav>

      <p className="l2-index" aria-hidden="true" data-on={active >= 0 ? 'true' : 'false'}>
        {active >= 0 ? `${num(active)} / 08 — ${SECTIONS[active].label}` : ''}
      </p>

      <header className="l2-hero">
        <p className="l2-clock" data-reveal>
          Now in Ibiza {time} — {hourLine(hour)}.
        </p>
        <h1 ref={hero} className="l2-display l2-hero-title">
          <span className="l2-mask is-hero">
            <span>Moving from</span>
          </span>
          <span className="l2-mask is-hero">
            <span style={{ transitionDelay: '160ms' }}>
              bad <i>to</i> good.
            </span>
          </span>
        </h1>
        <p className="l2-lede" data-reveal>
          A private digital retreat. Eight weeks, thirty people, free.
        </p>
      </header>

      <section id="retreat" className="l2-sec">
        <Head i={0}>the retreat</Head>
        <div className="l2-cols">
          <p className="l2-big" data-reveal>{RETREAT.promise}</p>
          <ul className="l2-facts" data-reveal>
            {RETREAT.facts.map((f) => (
              <li key={f.k}>
                {f.k} <span>· {f.v}</span>
              </li>
            ))}
          </ul>
        </div>
        <Plate n={1} name="bw-lake" title="Stillness" alt="A still lake in morning mist, in black and white" />
      </section>

      <section id="weeks" className="l2-sec">
        <Head i={1}>eight weeks</Head>
        <Rise lines={['One theme', 'a week.']} />
        <ol className="l2-weeks">
          {WEEKS.map((w) => (
            <li key={w.n} data-reveal>
              <span className="l2-rule" aria-hidden="true" />
              <span className="l2-w-n">week {w.n}</span>
              <span className="l2-w-t">{w.title}</span>
              <span className="l2-w-l">{w.line}</span>
            </li>
          ))}
        </ol>
      </section>

      <Plate n={2} name="bw-sea" title="Weather passing" alt="Low clouds moving over a calm sea, in black and white" wide />

      <section id="guide" className="l2-sec">
        <Head i={2}>the guide</Head>
        <div className="l2-cols">
          <GuidePhoto name="bw-guide" alt="A woman meditating on a stool facing an empty wall, seen from behind, in black and white (illustrative)" className="l2-portrait" />
          <div data-reveal>
            <Rise lines={[GUIDE.name + '.']} />
            <p className="l2-small">{GUIDE.role}</p>
            <p>{GUIDE.line}</p>
            <a className="l2-link" href={GUIDE.instagram} target="_blank" rel="noreferrer">
              {GUIDE.handle} →
            </a>
          </div>
        </div>
      </section>

      <section id="included" className="l2-sec">
        <Head i={3}>included</Head>
        <dl className="l2-included">
          {INCLUDED.map((x) => (
            <div key={x.title} data-reveal>
              <span className="l2-rule" aria-hidden="true" />
              <dt>{x.title}</dt>
              <dd>{x.line}</dd>
            </div>
          ))}
        </dl>
        <Plate n={3} name="bw-hand" title="An open hand" alt="An open hand resting on linen, in black and white" side="left" />
      </section>

      <section id="path" className="l2-sec">
        <Head i={4}>a path</Head>
        <Rise lines={['A path, not a library.', 'An outcome, not content.']} />
        <div className="l2-cols">
          <div data-reveal>
            <p>{BLEND.human}</p>
            <p>{BLEND.ai}</p>
          </div>
          <ol className="l2-flip" data-reveal>
            {STATEFLIP.map((s) => (
              <li key={s.k}>
                <i>{s.k}</i> {s.title}
              </li>
            ))}
            <li className="l2-small">Bad sleep to good sleep, a score from 25 to 85 over the chapters. Illustrative.</li>
          </ol>
        </div>
        <Plate n={4} name="bw-profile" title="Sitting with it" alt="A figure in profile meditating beside a thread of incense smoke, in black and white" />
      </section>

      <section id="thirty" className="l2-sec">
        <Head i={5}>only thirty</Head>
        <Rise lines={['Thirty,', 'on purpose.']} />
        <ul className="l2-why" data-reveal>
          {WHY_30.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
        <Plate n={5} name="bw-group" title="A few, together" alt="A small group meditating in a bare hall, in black and white" wide />
      </section>

      <section id="stories" className="l2-sec">
        <Head i={6}>stories</Head>
        <div className="l2-cols">
          {[1, 2].map((n) => (
            <blockquote key={n} className="l2-quote" data-reveal>
              “{STORY_LABEL}.”
            </blockquote>
          ))}
        </div>
        <p className="l2-how" data-reveal>
          {HOW.join(', then ').toLowerCase()}.
        </p>
        <Plate n={6} name="bw-chair" title="A chair, kept for you" alt="A single empty chair in a bare room, in black and white" />
        <Plate n={7} name="bw-curtain" title="Morning, through a curtain" alt="Light and shadow on a curtain, in black and white" side="left" />
      </section>

      <section id="apply" className="l2-sec">
        <Head i={7}>apply</Head>
        <div className="l2-cols">
          <div>
            <Rise lines={['Write to us.']} />
            <FaqList className="l2-faq" />
          </div>
          <ApplyForm cta="send application →" className="l2-form" />
        </div>
      </section>

      <footer className="l2-foot">
        <span>aurelia · digital retreat · founding cohort</span>
        <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) }}>
          back to the top
        </a>
      </footer>
    </div>
  )
}
