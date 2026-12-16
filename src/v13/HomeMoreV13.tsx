import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'

/** The end of v13 Home: help first, then Discover. Help stays on the first page (U281). */
export default function HomeMoreV13() {
  return (
    <nav aria-label="More" data-pg-section="create.more" data-v13-home-more="" className="mt-32 rounded-[20px] border border-border-subtle bg-surface-default px-16">
      <Link to="/help-now" className="flex min-h-[54px] items-center justify-between text-text-primary">
        <span data-pg="create.more.help" className="text-style-body">Need someone now?</span>
        <ChevronRight size={17} className="text-[#C98A00]" aria-hidden="true" />
      </Link>
      <Link to="/explore" className="flex min-h-[54px] items-center justify-between border-t border-[#EFE8DD] text-text-primary">
        <span className="text-style-body">Explore other sessions</span>
        <ChevronRight size={17} className="text-[#C98A00]" aria-hidden="true" />
      </Link>
    </nav>
  )
}
