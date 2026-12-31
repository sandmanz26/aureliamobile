import { LOOK_CONTROLS, setLook, useLook, type Look } from './look'

/**
 * One control of the review panel, shown on the page it changes (J542): the looks of a page are chosen where the
 * page is, not only behind the Look button in the top bar. The same choice as the panel's.
 */
export function LookSwitchV24({ control }: { control: string }) {
  const all: Record<string, string> = useLook()
  const c = LOOK_CONTROLS.find((x) => x.key === control)
  // A control that the panel no longer offers shows nothing (a page may still name one that was removed).
  if (!c) return null
  const now = all
  return (
    <div data-v24-look-switch={control} className="mb-24 rounded-16 border border-dashed border-border-default p-12">
      <p className="text-style-caption text-text-secondary">Review · {c.label} looks</p>
      <div role="group" aria-label={`${c.label} look`} className="-mx-12 mt-8 flex gap-8 overflow-x-auto px-12">
        {c.options.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={now[control] === o.id}
            data-v24-look-option={`${control}:${o.id}`}
            onClick={() => setLook({ [control]: o.id } as Partial<Look>)}
            className={`text-style-label min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-16 ${
              now[control] === o.id ? 'border-interactive-primary bg-interactive-primary text-text-inverse' : 'border-border-default text-text-primary'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      <p className="text-style-body-small mt-8 text-text-secondary">{c.options.find((o) => o.id === now[control])?.about}</p>
    </div>
  )
}
