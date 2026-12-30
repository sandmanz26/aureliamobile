import { DISCOVER_LAYOUTS, type DiscoverLayout } from './discoverLab'

/**
 * The review switcher over Discover on design 24 (J539): the page as it is and four looks of it (same content, same order). A tool for
 * choosing, on staging; it goes away when one layout is chosen.
 */
export function DiscoverSwitchV24({ value, onChange }: { value: DiscoverLayout; onChange: (id: DiscoverLayout) => void }) {
  const about = DISCOVER_LAYOUTS.find((l) => l.id === value)?.about
  return (
    <div data-v24-discover-switch="" className="mb-24 rounded-16 border border-dashed border-border-default p-12">
      <p className="text-style-caption text-text-secondary">Review · Discover looks</p>
      <div role="group" aria-label="Discover layout" className="-mx-12 mt-8 flex gap-8 overflow-x-auto px-12">
        {DISCOVER_LAYOUTS.map((l) => (
          <button
            key={l.id}
            type="button"
            aria-pressed={l.id === value}
            data-v24-layout={l.id}
            onClick={() => onChange(l.id)}
            className={`text-style-label min-h-[44px] shrink-0 whitespace-nowrap rounded-full border px-16 ${
              l.id === value ? 'border-interactive-primary bg-interactive-primary text-text-inverse' : 'border-border-default text-text-primary'
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <p className="text-style-body-small mt-8 text-text-secondary">{about}</p>
    </div>
  )
}
