import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { APPLY_DONE, FAQ } from './content'
import { PHOTOS, type PhotoName } from './photos'
import { RELEASES } from '../versions/releases'

export type { PhotoName } from './photos'

const VERSIONS = [
  { to: '/landing1', label: 'Wireframe v1' },
  { to: '/landing2', label: 'Wireframe v2' },
  { to: '/landing3', label: 'Wireframe v3' },
  // U173: v1 + the Aurelia brand + Justine's real photo. Staging only until asked.
  ...(RELEASES.retreatLandingV4 ? [{ to: '/landing4', label: 'v4 · Aurelia' }] : []),
] as const

/** Fixed bar on every version so the owner can compare them. Sits under the staging bar. */
export function WireframeBar({ current, note }: { current: 1 | 2 | 3 | 4; note?: string }) {
  return (
    <div className="lp-bar" role="navigation" aria-label="Wireframe versions">
      <span className="lp-bar-note" data-short="AI, illustrative">
        {note ?? `Wireframe v${current} · images AI-generated, illustrative`}
      </span>
      <span className="lp-bar-links">
        {VERSIONS.map((v, i) => (
          <Link key={v.to} to={v.to} aria-current={current === i + 1 ? 'page' : undefined} className="lp-bar-link">
            {v.label}
          </Link>
        ))}
      </span>
    </div>
  )
}

/**
 * One landing image. Intrinsic width/height reserve the box (no layout shift);
 * lazy unless it is the page's hero. `alt=""` marks a decorative one.
 */
export function Photo({ name, alt, className = '', hero = false }: { name: PhotoName; alt: string; className?: string; hero?: boolean }) {
  const [w, h] = PHOTOS[name]
  return (
    <img
      src={`/landing/${name}.webp`}
      alt={alt}
      width={w}
      height={h}
      className={`lp-img ${className}`}
      loading={hero ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={hero ? 'high' : 'auto'}
      draggable={false}
    />
  )
}

/**
 * The guide's slot (U172): a stand-in photograph, never Justine, labelled on the image
 * until her real portrait arrives.
 */
export function GuidePhoto({ name, alt, className = '' }: { name: PhotoName; alt: string; className?: string }) {
  return (
    <figure className={`lp-guide ${className}`}>
      <Photo name={name} alt={alt} />
      <figcaption className="lp-guide-cap">Illustrative · not Justine · real portrait to come</figcaption>
    </figure>
  )
}

/** A labelled box with a diagonal cross: where a real photo or video goes. */
export function Placeholder({ kind, caption, className = '' }: { kind: 'IMAGE' | 'VIDEO' | 'PHOTO'; caption: string; className?: string }) {
  return (
    <figure className={`lp-ph ${className}`} aria-label={`${kind} placeholder: ${caption}`}>
      <svg className="lp-ph-x" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line x1="0" y1="0" x2="100" y2="100" vectorEffect="non-scaling-stroke" />
        <line x1="100" y1="0" x2="0" y2="100" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="lp-ph-cap">
        <b>{kind}:</b> {caption}
      </figcaption>
    </figure>
  )
}

/** The apply form. Nothing leaves the browser: submit only shows a confirmation. */
export function ApplyForm({ cta = 'Apply', className = '' }: { cta?: string; className?: string }) {
  const [sent, setSent] = useState(false)
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSent(true)
  }
  if (sent) {
    return (
      <p className={`lp-form-done ${className}`} role="status">
        {APPLY_DONE}
      </p>
    )
  }
  return (
    <form className={`lp-form ${className}`} onSubmit={submit}>
      <label>
        <span>Full name</span>
        <input name="name" autoComplete="name" required />
      </label>
      <label>
        <span>Email</span>
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        <span>Why are you interested?</span>
        <textarea name="why" rows={4} required />
      </label>
      <button type="submit" className="lp-submit">
        {cta}
      </button>
    </form>
  )
}

/** The six questions, as native disclosure rows. */
export function FaqList({ className = '' }: { className?: string }) {
  return (
    <div className={`lp-faq ${className}`}>
      {FAQ.map((f) => (
        <details key={f.q} data-reveal>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  )
}
