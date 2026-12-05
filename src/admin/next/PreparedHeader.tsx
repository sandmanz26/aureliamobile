import { ArrowLeft, FlaskConical } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader } from '../components/ui'
import { NEXT_BASE } from './registry'

/** The chip every prepared page carries: this is not what the live pages show. */
export function PreparedChip() {
  return (
    <span className="inline-flex items-center gap-4 whitespace-nowrap rounded-full border border-adm-warning bg-adm-warning/18 px-8 py-2 text-11 font-semibold text-adm-ink" data-prepared-chip>
      <FlaskConical size={12} aria-hidden />
      Prepared · not live
    </span>
  )
}

/** Header for /admin/next and its packages: back to the hub, the title, the chip. */
export function PreparedHeader({ title, description, back = true, actions }: { title: string; description: string; back?: boolean; actions?: ReactNode }) {
  return (
    <div className="flex flex-col gap-8">
      {back && (
        <Link to={NEXT_BASE} className="inline-flex w-fit items-center gap-4 text-12 text-adm-ink-2 hover:text-adm-ink">
          <ArrowLeft size={14} aria-hidden /> Prepared for approval
        </Link>
      )}
      <PageHeader
        title={title}
        description={description}
        version={false}
        actions={
          <div className="flex flex-wrap items-center gap-8">
            <PreparedChip />
            {actions}
          </div>
        }
      />
    </div>
  )
}
