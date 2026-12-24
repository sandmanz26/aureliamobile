import { useEffect, useRef, useState, type ReactNode } from 'react'
import './v18.css'

/**
 * Design v18: the light. Aurelia is one warm sun on every screen: it breathes (four seconds in, six out), it answers
 * a tap with a ring of light, it rests when tonight is done, and it can lead a minute of breathing. With `onPress`
 * it is the screen's one action; without, it is company.
 */
export function SunV18({
  size = 176,
  mood = 'full',
  breath,
  feel,
  still = false,
  orbit = 0,
  label,
  onPress,
  children,
  ...rest
}: {
  size?: number
  mood?: 'full' | 'rest' | 'soft'
  /** Guided breathing: the sun grows on `in` and settles on `out`. */
  breath?: 'in' | 'out' | null
  /** The feeling chosen after a chapter (1–5), or 0 before one is. */
  feel?: number
  still?: boolean
  /** Small lights that keep it company: nights in a row, at most five. */
  orbit?: number
  label?: string
  onPress?: () => void
  children?: ReactNode
  [data: `data-${string}`]: string | undefined
}) {
  const [ripple, setRipple] = useState(0)
  const body = (
    <>
      <span className="v18-sun-halo v18-sun-halo-2" aria-hidden="true" />
      <span className="v18-sun-halo" aria-hidden="true" />
      <span className="v18-sun-corona" aria-hidden="true" />
      {orbit > 0 && (
        <span className="v18-orbit" aria-hidden="true">
          {Array.from({ length: Math.min(orbit, 5) }, (_, i) => (
            <span key={i} style={{ transform: `rotate(${(360 / Math.min(orbit, 5)) * i}deg) translateY(calc(var(--sun) * -0.46))` }} />
          ))}
        </span>
      )}
      {ripple > 0 && <span key={ripple} className="v18-ripple" aria-hidden="true" />}
      <span className="v18-sun-core" aria-hidden="true">{children}</span>
    </>
  )
  const shared = {
    ...rest,
    className: `v18-sun ${onPress ? '' : 'pointer-events-none'}`.trim(),
    style: { '--sun': `${size}px` } as React.CSSProperties,
    'data-mood': mood,
    'data-breath': breath ?? undefined,
    'data-feel': feel === undefined ? undefined : String(feel),
    'data-still': still ? '' : undefined,
  }
  if (!onPress) return <span {...shared} aria-hidden="true">{body}</span>
  return (
    <button
      type="button"
      {...shared}
      aria-label={label}
      onClick={() => {
        setRipple((r) => r + 1)
        onPress()
      }}
    >
      {body}
    </button>
  )
}

const reduced = () => typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * A little dust in the light: a few gold motes rising slowly behind the sun. Canvas, about thirty points, paused when
 * the tab is hidden, and not drawn at all when the phone asks for less motion. Decoration only (aria-hidden).
 */
export function MotesV18({ count = 18, className = '' }: { count?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext?.('2d')
    if (!canvas || !ctx || reduced()) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    let w = 0
    let h = 0
    const fit = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width
      h = r.height
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
    }
    fit()
    // A fixed seed: the same quiet sky every time, nothing that flickers between visits.
    let seed = 18
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
    const motes = Array.from({ length: count }, () => ({ x: rnd(), y: rnd(), r: 3 + rnd() * 7, v: 0.004 + rnd() * 0.01, sway: rnd() * Math.PI * 2, a: 0.1 + rnd() * 0.22 }))
    let raf = 0
    let last = performance.now()
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        m.y -= m.v * dt * 4
        m.sway += dt * 0.5
        if (m.y < -0.05) m.y = 1.05
        const x = (m.x + Math.sin(m.sway) * 0.02) * w
        const y = m.y * h
        // Brightest near the middle of the sky, gone at its edges.
        const edge = Math.sin(Math.min(1, Math.max(0, m.y)) * Math.PI)
        // Soft and out of focus: light in the air, never a speck on the glass.
        const glow = ctx.createRadialGradient(x, y, 0, x, y, m.r)
        glow.addColorStop(0, `rgba(255, 196, 70, ${m.a * edge})`)
        glow.addColorStop(1, 'rgba(255, 196, 70, 0)')
        ctx.beginPath()
        ctx.fillStyle = glow
        ctx.arc(x, y, m.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(draw)
    }
    const onVis = () => {
      cancelAnimationFrame(raf)
      if (!document.hidden) {
        last = performance.now()
        raf = requestAnimationFrame(draw)
      }
    }
    onVis()
    window.addEventListener('resize', fit)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', fit)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [count])
  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none absolute inset-0 size-full ${className}`} />
}

/** A sentence whose words arrive one after another, once. Read as one string by a screen reader. */
export function Words({ text, className = '', as: Tag = 'span', id }: { text: string; className?: string; as?: 'h1' | 'h2' | 'p' | 'span'; id?: string }) {
  return (
    <Tag id={id} className={`v18-words ${className}`} aria-label={text}>
      {text.split(' ').flatMap((w, i) => [
        <span key={`${w}-${i}`} aria-hidden="true" style={{ '--i': i } as React.CSSProperties}>
          {w}
        </span>,
        ' ',
      ])}
    </Tag>
  )
}
