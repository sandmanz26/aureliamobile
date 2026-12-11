import { ArrowUp, Mic } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { ASK_EXAMPLES } from './store'
import './v12.css'

/**
 * The composer, design v12 round six. Aurelia's whole promise is one
 * sentence in, a session out, so the place to say it sits at the top of
 * Create and Explore. As the page scrolls past it, it does not disappear:
 * it slides into a small pill docked above the tab bar (the pattern the
 * product owner pointed to on america.gov), so the sentence is always one
 * tap away. The examples are things people actually say, not features.
 */
export default function ComposerV12({ tone = 'light', title }: { tone?: 'light' | 'dark'; title?: string }) {
  const navigate = useNavigate()
  const [text, setText] = useState('')
  const [docked, setDocked] = useState(false)
  const [ex, setEx] = useState(0)
  const hero = useRef<HTMLFormElement>(null)
  const input = useRef<HTMLTextAreaElement>(null)

  // Dock once the hero composer has scrolled out of view.
  useEffect(() => {
    const el = hero.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setDocked(!e.isIntersecting && e.boundingClientRect.top < 0), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Cycle the example line while the field is empty; still when motion is reduced.
  useEffect(() => {
    if (text || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => setEx((i) => (i + 1) % ASK_EXAMPLES.length), 3600)
    return () => window.clearInterval(id)
  }, [text])

  const send = (ask: string) => {
    const a = ask.trim()
    if (a) navigate('/chat', { state: { ask: a } })
  }
  const voice = () => navigate('/chat', { state: { startVoice: true } })
  const backToHero = () => {
    hero.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    window.setTimeout(() => input.current?.focus({ preventScroll: true }), 450)
  }

  return (
    <div className={`v12c ${tone === 'dark' ? 'v12c-dark' : ''}`}>
      <form
        ref={hero}
        aria-label="Tell Aurelia what you need"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
        className="composer"
      >
        {title && <label htmlFor="v12-ask" className="c-title">{title}</label>}
        <div className="c-field">
          <textarea
            id="v12-ask"
            ref={input}
            rows={2}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                send(text)
              }
            }}
            aria-label={title ? undefined : 'Tell Aurelia what you need'}
            aria-describedby="v12-ask-ex"
            placeholder=" "
          />
          {!text && (
            <p id="v12-ask-ex" className="c-example" aria-hidden="true">
              <span key={ex} className="c-ex-line">Try “{ASK_EXAMPLES[ex]}”</span>
            </p>
          )}
        </div>
        <div className="c-actions">
          <button type="button" onClick={voice} className="c-icon press" aria-label="Speak instead">
            <Mic size={18} aria-hidden="true" />
          </button>
          <button type="submit" disabled={!text.trim()} className="c-send press" aria-label="Make my session">
            <ArrowUp size={18} strokeWidth={2.4} aria-hidden="true" />
          </button>
        </div>
      </form>

      {/* Portalled: .u-page animates with a transform, which would pin a fixed dock to the page box (CLAUDE.md). */}
      {createPortal(
      <div className={`v12c ${tone === 'dark' ? 'v12c-dark' : ''}`}>
      <div className={`dock ${docked ? 'is-on' : ''}`} aria-hidden={!docked}>
        <button type="button" tabIndex={docked ? 0 : -1} onClick={backToHero} className="dock-pill press">
          <span className="dock-text">{text || 'Tell Aurelia what you need'}</span>
          <span className="dock-mic" onClick={(e) => { e.stopPropagation(); voice() }} role="presentation"><Mic size={16} aria-hidden="true" /></span>
        </button>
      </div>
      </div>,
      document.body,
      )}
    </div>
  )
}
