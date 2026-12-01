import { useRef } from 'react'
import { BLEND, GUIDE, HOW, INCLUDED, RETREAT, STATEFLIP, STORY_LABEL, WEEKS, WHY_30 } from './content'
import { useReducedMotion, useReveal, useScrollFrame, useTitle } from './hooks'
import { clamp, colourAt, filledCount, illustrativeScore, luminance, progressBetween, sectionProgress } from './motion'
import { ApplyForm, FaqList, Placeholder, WireframeBar } from './parts'
import './landing.css'

/** Night → dawn → morning, sampled by how far down the page you are. */
const SKY = ['#0d1120', '#141a30', '#2a2740', '#5b4352', '#b27a5c', '#e6c39c', '#f4ece0', '#faf6ef'] as const

const MANIFESTO =
  'You are not broken. You are tired in a way that one good night has not fixed. For eight weeks, thirty people will practise together, a little every day, with a guide, a Wellness Manager and an AI that listens to how you feel. Not a library of content. A path, from bad to good.'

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
        <Placeholder kind="IMAGE" caption="Justine, portrait at first light, warm and close" className="l1-guide-ph" />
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
          <div ref={dots} className="l1-dots" aria-hidden="true">
            {Array.from({ length: 30 }, (_, i) => (
              <span key={i} className="l1-dot" />
            ))}
          </div>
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
        </div>
        <ApplyForm cta="Apply for a place" />
      </section>
    </div>
  )
}
