import { Link } from 'react-router-dom'

/**
 * The one section heading on v13 (U279). Sections that sit side by side on a
 * page used to set their own type: Recent and Your numbers at 24 semibold,
 * the suggestions between them at 19 medium. Title, caption, "See all" and the
 * Example chip now come from here, at Discover's size, below the page's h1.
 */
export function SectionHeaderV13({
  id,
  title,
  caption,
  example = false,
  seeAll,
  pg,
}: {
  id?: string
  title: string
  caption?: string
  example?: boolean
  seeAll?: { to: string; label: string }
  /** Playground copy key prefix (U288): `<pg>.title` and `<pg>.caption`. Inert elsewhere. */
  pg?: string
}) {
  return (
    <div data-v13-section-header="">
      <div className="flex items-center justify-between gap-12">
        <div className="flex min-w-0 items-center gap-8">
          <h2 id={id} data-pg={pg ? `${pg}.title` : undefined} className="text-style-title text-text-primary">
            {title}
          </h2>
          {example && <ExampleChip />}
        </div>
        {seeAll && (
          <Link to={seeAll.to} aria-label={seeAll.label} className="u-press u-tap text-style-label shrink-0 text-[#8A4B08]">
            See all
          </Link>
        )}
      </div>
      {caption && <p data-pg={pg ? `${pg}.caption` : undefined} className="text-style-label-regular mt-4 text-text-secondary">{caption}</p>}
    </div>
  )
}

export function ExampleChip() {
  return (
    <span data-v13-example-chip="" className="shrink-0 rounded-full bg-[#F6EFE4] px-8 py-2 text-[11px] font-medium leading-[15px] text-[#7A6B5C]">
      Example
    </span>
  )
}
