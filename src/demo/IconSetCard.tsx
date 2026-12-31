import { Bell, Brain, ChevronRight, HeartPulse, LayoutGrid, MessageCircle, Moon, Play, Search, Settings, Sun, Target, Waves } from 'lucide-react'
import { ICON_SETS, ICON_SETS_ON, setIconSet, useIconState } from '../icons/set'

const SAMPLE = [Moon, Waves, Brain, Target, HeartPulse, Sun, MessageCircle, Play, Search, Bell, Settings, ChevronRight]

/**
 * The icon set of the whole app, to compare (J550). The choice is this browser's only: it is not a flag and Publish
 * does not carry it. Every screen, the admin included, follows it; Aurelia's own marks do not change.
 */
export function IconSetCard() {
  const { set, phosphor } = useIconState()
  if (!ICON_SETS_ON) return null
  const waiting = set.startsWith('phosphor') && !phosphor

  return (
    <section data-icon-set-card="" className="mt-16 rounded-16 border border-border-subtle bg-surface-default p-16">
      <div className="flex min-w-0 gap-12">
        <span className="flex size-36 shrink-0 items-center justify-center rounded-full bg-background-elevated text-icon-default">
          <LayoutGrid size={17} />
        </span>
        <div className="min-w-0">
          <h2 className="text-style-body font-semibold text-text-primary">Icon set</h2>
          <p className="text-style-body-small mt-2 text-text-secondary">
            Draws every icon in the app from the set you pick, so two families can be compared on the real screens. Open any page after choosing.
          </p>
        </div>
      </div>

      <div role="radiogroup" aria-label="Icon set" className="mt-12 grid gap-8 sm:grid-cols-2">
        {ICON_SETS.map((s) => {
          const on = s.id === set
          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => setIconSet(s.id)}
              className={`u-press flex min-h-[56px] flex-col justify-center rounded-12 border px-12 py-8 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-emphasis ${
                on ? 'border-brand-emphasis bg-gold-50' : 'border-border-subtle bg-surface-default'
              }`}
            >
              <span className="text-style-body-small font-semibold text-text-primary">{s.name}</span>
              <span className="text-style-caption text-text-secondary">{s.about}</span>
            </button>
          )
        })}
      </div>

      <div aria-hidden className="mt-12 flex flex-wrap gap-12 rounded-12 bg-background-elevated p-12 text-icon-default">
        {SAMPLE.map((Icon, i) => (
          <Icon key={i} size={22} />
        ))}
      </div>

      <p className="text-style-caption mt-12 text-text-secondary" aria-live="polite">
        {waiting
          ? 'Loading the drawings…'
          : 'Only this browser sees the choice; Publish does not send it. Staging only. Aurelia’s own marks and the logo stay as they are.'}
      </p>
    </section>
  )
}
