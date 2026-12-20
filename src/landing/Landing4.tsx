import { useRef } from 'react'
import { AureliaLogo } from '../components/ui/AureliaLogo'
import mood1 from '../assets/moods/mood-1.svg'
import mood2 from '../assets/moods/mood-2.svg'
import mood3 from '../assets/moods/mood-3.svg'
import mood4 from '../assets/moods/mood-4.svg'
import mood5 from '../assets/moods/mood-5.svg'
import { BLEND, GUIDE, HOW, INCLUDED, RETREAT, STATEFLIP, STORY_LABEL, WEEKS, WHY_30 } from './content'
import { useReducedMotion, useReveal, useScrollFrame, useTitle } from './hooks'
import { clamp, colourAt, filledCount, illustrativeScore, luminance, progressBetween, sectionProgress } from './motion'
import { ApplyForm, FaqList, Photo, WireframeBar, type PhotoName } from './parts'
import './landing.css'
import './landing4.css'

/**
 * Night → dawn in the Aurelia palette: espresso (#241503, #3C2405) at 2:47 a.m.,
 * through the brand orange (#FF881B) at sunrise, to gold-50 (#FFFBEB) by morning.
 * The same journey as v1's sky, in the app's own colours instead of a generic peach.
 */
const SKY = ['#140b02', '#1d1104', '#241503', '#3c2405', '#5e360c', '#8f5015', '#f7d79a', '#fff3c4', '#fffbeb'] as const

const MANIFESTO =
  'You are not broken. You are tired in a way that one good night has not fixed. For eight weeks, thirty people will practise together, a little every day, with a guide, a Wellness Manager and an AI that listens to how you feel. Not a library of content. A path, from bad to good.'

const BACKDROP: { name: PhotoName; alt: string; at: number }[] = [
  { name: 'night-bedroom', alt: 'A dark bedroom at night, moonlight across an unmade bed', at: 0 },
  { name: 'blue-hour', alt: '', at: 0.14 },
  { name: 'sunrise-room', alt: '', at: 0.32 },
  { name: 'first-light', alt: '', at: 0.5 },
]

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

/** The app's five check-in faces (src/assets/moods), worst to best. */
const MOODS = [
  { src: mood1, label: 'Awful' },
  { src: mood2, label: 'Low' },
  { src: mood3, label: 'Okay' },
  { src: mood4, label: 'Good' },
  { src: mood5, label: 'Great' },
] as const

function layerOpacity(i: number, p: number): number {
  if (i === 0) return 1
  return clamp((p - BACKDROP[i].at) / 0.1)
}

const SCORES = WEEKS.map((w) => illustrativeScore(w.n))
const POINTS = SCORES.map((s, i) => [20 + (i * 660) / (SCORES.length - 1), 130 - (s / 100) * 120] as const)

/** Justine, real photo (U173). The frame is cropped onto her and the singing bowl. */
function JustinePhoto({ className = '', hero = false }: { className?: string; hero?: boolean }) {
  return (
    <figure className={`l4-jphoto ${className}`}>
      <Photo name="justine" alt="Justine, smiling, sitting cross-legged with a singing bowl" hero={hero} />
    </figure>
  )
}

/** A round crop on Justine's face, for the "your guide" chip. */
function JustineChip({ label }: { label: string }) {
  return (
    <a href="#justine" className="l4-chip">
      <span className="l4-avatar">
        <Photo name="justine" alt="" />
      </span>
      <span>
        {label} <b>{GUIDE.name}</b>
      </span>
    </a>
  )
}

/** The product inside the retreat: the app's chapter card and check-in, drawn in HTML. */
function AppGlimpse() {
  return (
    <div className="l4-phone" role="img" aria-label="The Aurelia app: tonight's chapter and a morning check-in (illustrative)">
      <div className="l4-phone-screen" aria-hidden="true">
        <div className="l4-phone-status">
          <span>7:02</span>
          <span className="l4-phone-notch" />
          <span>●●●</span>
        </div>
        <div className="l4-phone-top">
          <AureliaLogo iconSize={22} />
        </div>
        <p className="l4-phone-hi text-style-title-large-regular">Good morning</p>
        <div className="l4-card">
          <p className="l4-card-meta">Day 7 of 10 · Chapter 19 · 5 min</p>
          <p className="l4-card-title">{STATEFLIP[0].title}</p>
          <p className="l4-card-sub">Made from last night's check-in</p>
          <span className="l4-play">▶</span>
        </div>
        <div className="l4-checkin">
          <p className="l4-checkin-q">How did you sleep?</p>
          <div className="l4-moods">
            {MOODS.map((m, i) => (
              <span key={m.label} className={`l4-mood ${i === 3 ? 'is-picked' : ''}`}>
                <img src={m.src} alt="" width={36} height={36} />
                <small>{m.label}</small>
              </span>
            ))}
          </div>
        </div>
        <div className="l4-phone-flip">
          <span>Bad</span>
          <i />
          <span>Good</span>
        </div>
      </div>
    </div>
  )
}

/**
 * Retreat landing v4 — "Night to Dawn, Aurelia brand" (U173). v1's concept and
 * effects, kept: the scroll-driven night → dawn backdrop, the word-by-word
 * manifesto, the pinned eight weeks with the sleep score, the thirty dots, the
 * morning Apply. New: the Aurelia palette, mark and type, the app itself, and
 * Justine, in her real photograph.
 */
export function Landing4() {
  useTitle('Retreat · v4 · Night to Dawn, Aurelia')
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

  useScrollFrame(() => {
    const el = root.current
    if (!el) return
    const max = document.documentElement.scrollHeight - window.innerHeight
    const p = max > 0 ? clamp(window.scrollY / max) : 0
    const bg = colourAt(SKY, p)
    el.style.setProperty('--sky', bg)
    // 0.2, not v1's 0.3: where cream and espresso ink give the same contrast, so neither drops far below 4.5:1 mid-dawn.
    el.dataset.light = luminance(bg) > 0.2 ? 'true' : 'false'
    const b = backdrop.current
    if (b) {
      b.querySelectorAll<HTMLElement>('.l1-bd-layer').forEach((layer, i) => {
        layer.style.opacity = layerOpacity(i, p).toFixed(3)
      })
      b.style.setProperty('--veil', (0.34 + 0.52 * clamp(p / 0.12)).toFixed(3))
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
    <div ref={root} className={`lp l1 l4 ${reduce ? 'is-still' : ''}`} data-light="false">
      <WireframeBar current={4} note="v4 · Aurelia · Justine's photo is real; other images AI-generated, illustrative" />

      <div ref={backdrop} className="l1-backdrop">
        {BACKDROP.map((b, i) => (
          <div key={b.name} className={`l1-bd-layer ${i === 0 ? 'is-night' : ''}`} style={{ opacity: i === 0 ? 1 : 0 }}>
            <Photo name={b.name} alt={b.alt} hero={i === 0} />
          </div>
        ))}
      </div>

      <nav className="l4-top" aria-label="Aurelia">
        <AureliaLogo iconSize={32} />
        <a href="#apply" className="l4-top-cta">Apply</a>
      </nav>

      <header className="l1-hero l4-hero">
        <p className="l4-tag" data-reveal>Generative Wellness Care</p>
        <p className="l1-time" data-reveal>2:47 a.m.</p>
        <h1 className="l1-h1" data-reveal>Still awake.</h1>
        <p className="l1-sub" data-reveal>
          Aurelia {RETREAT.name} · {RETREAT.title}
        </p>
        <p className="l1-lede" data-reveal>{RETREAT.promise}</p>
        <div className="l4-hero-row" data-reveal>
          <a href="#apply" className="l4-cta">
            Apply for one of 30 places
          </a>
          <JustineChip label="Your guide," />
        </div>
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
        <dl className="l1-facts l4-facts">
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
            <h2 className="l1-h2">Eight weeks, one chapter at a time.</h2>
            <p className="l1-chart-label">
              Sleep score <span ref={readout}>{reduce ? 85 : 25}</span> / 100 <em>illustrative, from the Aurelia model</em>
            </p>
          </div>
          <svg className="l1-chart" viewBox="0 0 700 140" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="l4-score" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#FFE682" />
                <stop offset="1" stopColor="#FF881B" />
              </linearGradient>
            </defs>
            <line x1="20" y1="130" x2="680" y2="130" className="l1-axis" />
            <polyline
              ref={line}
              points={POINTS.map((p) => p.join(',')).join(' ')}
              pathLength={1}
              className="l1-line l4-line"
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

      <section className="l1-section l1-split l4-app">
        <div data-reveal>
          <p className="l1-kicker">Inside Aurelia</p>
          <h2 className="l1-h2">A path, not a library. An outcome, not more content.</h2>
          <p>
            Aurelia turns how you feel into a personal guided audio session: voice, music, visuals and a script, assembled by AI from
            reviewed building blocks. Short check-ins after each chapter (minutes to fall asleep, wakings, hours, morning energy) show
            whether it is working. The early chapters move fastest.
          </p>
          <ol className="l1-flip l4-flip">
            {STATEFLIP.map((s) => (
              <li key={s.k}>
                <span>{s.k}</span> {s.title} <em>{s.layer}</em>
              </li>
            ))}
            <li className="l1-flip-note">Bad sleep → good sleep. Illustrative StateFlip.</li>
          </ol>
        </div>
        <div data-reveal>
          <AppGlimpse />
        </div>
      </section>

      <section id="justine" className="l1-section l4-justine">
        <JustinePhoto className="l4-jphoto-lg" />
        <div data-reveal>
          <p className="l1-kicker">Meet your guide</p>
          <h2 className="l4-name">{GUIDE.name}</h2>
          <p className="l1-role">{GUIDE.role}</p>
          <p className="l4-jline">{GUIDE.line}</p>
          <a href={GUIDE.instagram} target="_blank" rel="noreferrer" className="l4-insta">
            {GUIDE.handle} on Instagram
          </a>
        </div>
      </section>

      <section className="l1-section">
        <p className="l1-kicker" data-reveal>Included, free</p>
        <ul className="l1-included l4-included">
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

      <section id="apply" className="l1-section l1-apply l4-apply">
        <div data-reveal>
          <p className="l1-time">7:02 a.m.</p>
          <h2 className="l1-h1">Good morning.</h2>
          <p>Apply for the founding cohort. Thirty places, eight weeks, free.</p>
          <JustineChip label="Practise with" />
          <figure className="l1-morning lp-zoom">
            <Photo name="cushion" alt="A linen meditation cushion, a blanket and a cup in morning sun" />
          </figure>
        </div>
        <ApplyForm cta="Apply for a place" className="l4-form" />
      </section>

      <footer className="l4-foot">
        <AureliaLogo iconSize={36} />
        <p className="l4-foot-line">
          Create the <em>mind</em> you imagine.
        </p>
        <p className="l4-foot-small">Generative Wellness Care · {RETREAT.name} · founding cohort of 30</p>
      </footer>
    </div>
  )
}
