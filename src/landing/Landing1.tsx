import { useRef } from 'react'
import { BLEND, GUIDE, HOW, INCLUDED, RETREAT, STATEFLIP, STORY_LABEL, WEEKS, WHY_30 } from './content'
import { useReducedMotion, useReveal, useScrollFrame, useTitle } from './hooks'
import { clamp, colourAt, filledCount, illustrativeScore, luminance, progressBetween, sectionProgress } from './motion'
import { ApplyForm, FaqList, GuidePhoto, Photo, WireframeBar, type PhotoName } from './parts'
import './landing.css'

/** Night → dawn → morning, sampled by how far down the page you are. */
const SKY = ['#0d1120', '#141a30', '#2a2740', '#5b4352', '#b27a5c', '#e6c39c', '#f4ece0', '#faf6ef'] as const

const MANIFESTO =
  'You are not broken. You are tired in a way that one good night has not fixed. For eight weeks, thirty people will practise together, a little every day, with a guide, a Wellness Manager and an AI that listens to how you feel. Not a library of content. A path, from bad to good.'

/** The fixed backdrop: four photographs, crossfaded by the same scroll progress as the sky. */
const BACKDROP: { name: PhotoName; alt: string; at: number }[] = [
  { name: 'night-bedroom', alt: 'A dark bedroom at night, moonlight across an unmade bed', at: 0 },
  { name: 'blue-hour', alt: '', at: 0.14 },
  { name: 'sunrise-room', alt: '', at: 0.32 },
  { name: 'first-light', alt: '', at: 0.5 },
]

/** One photograph per week, from evening wind-down to morning (illustrative, AI-generated). */
const WEEK_PHOTOS: { name: PhotoName; alt: string }[] = [
  { name: 'rain-window', alt: 'Rain on a window at night, a lamp still on' },
  { name: 'evening-listen', alt: 'Someone on a sofa under a blanket, listening with headphones' },
  { name: 'journal', alt: 'An open journal on a bed' },
  { name: 'morning-tea', alt: 'A cup of tea on a sill at sunrise' },
  { name: 'hands-breath', alt: 'Hands resting on a chest, breathing slowly' },
  { name: 'beach-dusk', alt: 'Someone walking along a beach at sunset' },
  { name: 'hands-mat', alt: 'Hands resting palms up on a linen mat' },
  { name: 'meditate-window', alt: 'Someone meditating on a cushion as the sun rises in a bedroom' },
]

/** Opacity of backdrop layer i at page progress p: each fades in over the layer below. */
function layerOpacity(i: number, p: number): number {
  if (i === 0) return 1
  const at = BACKDROP[i].at
  return clamp((p - at) / 0.1)
}

const SCORES = WEEKS.map((w) => illustrativeScore(w.n))

/** Chart geometry for the illustrative sleep-score line (viewBox 0 0 700 140). */
const POINTS = SCORES.map((s, i) => [20 + (i * 660) / (SCORES.length - 1), 130 - ((s - 0) / 100) * 120] as const)

/**
 * Wireframe v1 — "Night to Dawn" (U167). The page itself makes the bad → good
 * journey: the background moves from 2:47 a.m. to morning as you scroll.
 */
export function Landing1() {
  useTitle('Retreat · Wireframe v1 · Night to Dawn')
  const reduce = useReducedMotion()
  const root = useRef<HTMLDivElement>(null)
  const manifesto = useRef<HTMLElement>(null)
  const pin = useRef<HTMLElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const line = useRef<SVGPolylineElement>(null)
  const readout = useRef<HTMLSpanElement>(null)
  const dots = useRef<HTMLDivElement>(null)
  const dotCount = useRef<HTMLSpanElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  useReveal(root, reduce)

  // The sky follows the scroll position, reduced motion or not: it is colour, not movement.
  useScrollFrame(() => {
    const el = root.current
    if (!el) return
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? clamp(window.scrollY / max) : 0
    const bg = colourAt(SKY, p)
    el.style.setProperty('--sky', bg)
    el.dataset.light = luminance(bg) > 0.3 ? 'true' : 'false'
    // The photographs follow the same progress: night, blue hour, sunrise, first light.
    // The veil (the sky colour over them) lifts at the top and settles once text takes over.
    const b = backdrop.current
    if (b) {
      b.querySelectorAll<HTMLElement>('.l1-bd-layer').forEach((layer, i) => {
        layer.style.opacity = layerOpacity(i, p).toFixed(3)
      })
      b.style.setProperty('--veil', (0.3 + 0.52 * clamp(p / 0.12)).toFixed(3))
    }
  }, false)

  useScrollFrame(() => {
    const vh = window.innerHeight
    const m = manifesto.current
    if (m) {
      const r = m.getBoundingClientRect()
      const p = sectionProgress(r.top, r.height, vh)
      const words = m.querySelectorAll<HTMLElement>('.l1-word')
      const lit = Math.round(p * 1.15 * words.length)
      words.forEach((w, i) => w.classList.toggle('is-lit', i < lit))
    }
    const s = pin.current
    const t = track.current
    if (s && t) {
      const r = s.getBoundingClientRect()
      const p = sectionProgress(r.top, r.height, vh)
      const travel = Math.max(0, t.scrollWidth - (t.parentElement?.clientWidth ?? 0))
      t.style.transform = `translate3d(${-travel * p}px,0,0)`
      // Each week's photograph opens as its card slides into view.
      const vw = window.innerWidth
      t.querySelectorAll<HTMLElement>('.l1-week').forEach((card) => {
        const left = card.getBoundingClientRect().left
        card.style.setProperty('--open', clamp((vw - left) / (vw * 0.45)).toFixed(3))
      })
      if (line.current) line.current.style.strokeDashoffset = String(1 - p)
      const week = 1 + p * (WEEKS.length - 1)
      if (readout.current) readout.current.textContent = String(illustrativeScore(week))
    }
    const d = dots.current
    if (d) {
      const r = d.getBoundingClientRect()
      const n = filledCount(progressBetween(vh - r.top, vh * 0.15, vh * 0.15 + r.height + vh * 0.35), 30)
      d.querySelectorAll('.l1-dot').forEach((dot, i) => dot.classList.toggle('is-on', i < n))
      if (dotCount.current) dotCount.current.textContent = String(n)
    }
  }, reduce)

  return (
    <div ref={root} className={`lp l1 ${reduce ? 'is-still' : ''}`} data-light="false">
      <WireframeBar current={1} />

      <div ref={backdrop} className="l1-backdrop">
        {BACKDROP.map((b, i) => (
          <div key={b.name} className={`l1-bd-layer ${i === 0 ? 'is-night' : ''}`} style={{ opacity: i === 0 ? 1 : 0 }}>
            <Photo name={b.name} alt={b.alt} hero={i === 0} />
          </div>
        ))}
      </div>

      <header className="l1-hero">
        <p className="l1-time" data-reveal>2:47 a.m.</p>
        <h1 className="l1-h1" data-reveal>Still awake.</h1>
        <p className="l1-sub" data-reveal>
          {RETREAT.name} · {RETREAT.title}
        </p>
        <p className="l1-lede" data-reveal>{RETREAT.promise}</p>
        <a href="#apply" className="l1-cta" data-reveal>
          Apply for one of 30 places
        </a>
        <p className="l1-scroll" aria-hidden="true">Keep scrolling. Morning is further down.</p>
      </header>

      <section ref={manifesto} className="l1-manifesto" aria-label="Manifesto">
        <div className="l1-stick">
          <p className="l1-words">
            {MANIFESTO.split(' ').map((w, i) => (
              <span key={i} className="l1-word">
                {w}{' '}
              </span>
            ))}
          </p>
        </div>
      </section>

      <section className="l1-section">
        <dl className="l1-facts">
          {RETREAT.facts.map((f) => (
            <div key={f.k} data-reveal>
              <dt>{f.k}</dt>
              <dd>{f.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section ref={pin} className="l1-pin" aria-label="The eight weeks">
        <div className="l1-stick l1-weeks">
          <div className="l1-weeks-head">
            <h2 className="l1-h2">Eight weeks, one night at a time.</h2>
            <p className="l1-chart-label">
              Sleep score <span ref={readout}>{reduce ? 85 : 25}</span> / 100 <em>illustrative, from the Aurelia model</em>
            </p>
          </div>
          <svg className="l1-chart" viewBox="0 0 700 140" preserveAspectRatio="none" aria-hidden="true">
            <line x1="20" y1="130" x2="680" y2="130" className="l1-axis" />
            <polyline
              ref={line}
              points={POINTS.map((p) => p.join(',')).join(' ')}
              pathLength={1}
              className="l1-line"
              style={{ strokeDashoffset: reduce ? 0 : 1 }}
            />
          </svg>
          <div className="l1-viewport">
            <div ref={track} className="l1-track">
              {WEEKS.map((w, i) => (
                <article key={w.n} className="l1-week">
                  <figure className="l1-week-img lp-zoom">
                    <Photo name={WEEK_PHOTOS[i].name} alt={WEEK_PHOTOS[i].alt} />
                  </figure>
                  <p className="l1-week-n">Week {w.n}</p>
                  <h3>{w.title}</h3>
                  <p>{w.line}</p>
                  <p className="l1-week-score">Score {SCORES[i]} <em>illustrative</em></p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="l1-section l1-split">
        <div data-reveal>
          <p className="l1-kicker">How sleep actually changes</p>
          <h2 className="l1-h2">A path, not a library. An outcome, not more content.</h2>
          <p>
            Aurelia turns how you feel into a personal guided audio session: voice, music, visuals and a script, assembled by AI from
            reviewed building blocks. Short check-ins after each chapter (minutes to fall asleep, wakings, hours, morning energy) show
            whether it is working. The early chapters move fastest.
          </p>
        </div>
        <ol className="l1-flip" data-reveal>
          {STATEFLIP.map((s) => (
            <li key={s.k}>
              <span>{s.k}</span> {s.title} <em>{s.layer}</em>
            </li>
          ))}
          <li className="l1-flip-note">Bad sleep → good sleep. Illustrative StateFlip.</li>
        </ol>
      </section>

      <section className="l1-section l1-guide">
        <GuidePhoto name="guide-dawn" alt="A woman meditating by a window at first light, seen from behind (illustrative)" className="l1-guide-ph" />
        <div data-reveal>
          <p className="l1-kicker">Your guide</p>
          <h2 className="l1-h2">{GUIDE.name}</h2>
          <p className="l1-role">{GUIDE.role}</p>
          <p>{GUIDE.line}</p>
          <a href={GUIDE.instagram} target="_blank" rel="noreferrer" className="l1-link">
            {GUIDE.handle} on Instagram
          </a>
        </div>
      </section>

      <section className="l1-section">
        <p className="l1-kicker" data-reveal>Included, free</p>
        <ul className="l1-included">
          {INCLUDED.map((x, i) => (
            <li key={x.title} data-reveal style={{ transitionDelay: `${i * 60}ms` }}>
              <span className="l1-inc-n">{String(i + 1).padStart(2, '0')}</span>
              <strong>{x.title}</strong>
              <span>{x.line}</span>
            </li>
          ))}
        </ul>
        <div className="l1-blend" data-reveal>
          <p>
            <b>Human</b> {BLEND.human}
          </p>
          <p>
            <b>AI</b> {BLEND.ai}
          </p>
        </div>
      </section>

      <section className="l1-section l1-thirty">
        <div data-reveal>
          <h2 className="l1-h2">Why only 30.</h2>
          <ul className="l1-why">
            {WHY_30.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
        <div>
          <figure className="l1-mats lp-zoom" data-reveal>
            <Photo name="thirty-mats" alt="Thirty yoga mats laid in a circle in a sunlit studio, seen from above" />
            <div ref={dots} className="l1-dots" aria-hidden="true">
              {Array.from({ length: 30 }, (_, i) => (
                <span key={i} className="l1-dot" />
              ))}
            </div>
          </figure>
          <p className="l1-dots-cap">
            <span ref={dotCount}>{reduce ? 30 : 0}</span> of 30 founding places, filling as you read
          </p>
        </div>
      </section>

      <section className="l1-section">
        <p className="l1-how" data-reveal>
          {HOW.map((h, i) => (
            <span key={h}>
              {h}
              {i < HOW.length - 1 && <span className="l1-arrow"> → </span>}
            </span>
          ))}
          .
        </p>
        <div className="l1-stories">
          {[1, 2].map((n) => (
            <blockquote key={n} data-reveal>
              <p>{STORY_LABEL}</p>
            </blockquote>
          ))}
        </div>
      </section>

      <section className="l1-section">
        <h2 className="l1-h2" data-reveal>Questions</h2>
        <FaqList />
      </section>

      <section id="apply" className="l1-section l1-apply">
        <div data-reveal>
          <p className="l1-time">7:02 a.m.</p>
          <h2 className="l1-h1">Good morning.</h2>
          <p>Apply for the founding cohort. Thirty places, eight weeks, free.</p>
          <figure className="l1-morning lp-zoom">
            <Photo name="cushion" alt="A linen meditation cushion, a blanket and a cup in morning sun" />
          </figure>
        </div>
        <ApplyForm cta="Apply for a place" />
      </section>
    </div>
  )
}
