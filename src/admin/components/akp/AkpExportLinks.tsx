import { Braces, Download } from 'lucide-react'
import { AKP3_EXPORT_FILE, AKP3_SCHEMA_FILE } from '../../data/akp3/exportFiles'

const link = 'inline-flex min-h-32 items-center gap-6 rounded-8 border border-adm-line bg-adm-surface px-10 text-[13px] font-medium text-adm-ink hover:bg-adm-hover'

/** Download links for the AKP 3.0 JSON export and its schema (U240): static files, never bundled. */
export function AkpExportLinks({ note }: { note?: string }) {
  return (
    <div className="flex flex-wrap items-center gap-8" data-akp-export="">
      <a href={AKP3_EXPORT_FILE} download="akp3.json" className={link}>
        <Download size={14} aria-hidden="true" />
        Download JSON
      </a>
      <a href={AKP3_SCHEMA_FILE} download="akp3.schema.json" className={link}>
        <Braces size={14} aria-hidden="true" />
        Schema
      </a>
      {note ? <span className="text-[13px] text-adm-muted">{note}</span> : null}
    </div>
  )
}
