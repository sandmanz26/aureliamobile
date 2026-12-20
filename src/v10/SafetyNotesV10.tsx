import { ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import { sessionCautions } from '../brain'
import { readConditions } from './store'

/**
 * Session details, design v10 (U261): contraindication notes when the
 * person's health notes apply. The rules are the AI-labelled ones the
 * planner uses (unreviewed), read against this session's own words. Nothing
 * shows for someone who shared no health notes.
 */
export default function SafetyNotesV10({ text }: { text: string }) {
  const notes = sessionCautions(text, readConditions())
  if (!notes.length) return null
  return (
    <section aria-label="For your safety" className="mt-24 flex flex-col gap-10 rounded-[20px] border border-border-subtle bg-surface-default p-16">
      <h2 className="flex items-center gap-8 text-[16px] font-medium leading-[22px] text-text-primary">
        <ShieldCheck size={18} className="text-[#8A5A1E]" aria-hidden="true" /> For your safety
      </h2>
      <ul className="flex flex-col gap-8">
        {notes.map((n) => (
          <li key={n.condition} className="text-[14px] leading-[20px] text-text-primary">
            <span className="font-medium">{n.label}:</span>{' '}
            {n.found ? `this one mentions “${n.found}”. Skip that part, or pick another session.` : `nothing here flagged; still avoid ${n.avoid}.`}
          </li>
        ))}
      </ul>
      <Link to="/help-now" className="u-tap self-start text-[13px] leading-[18px] text-text-secondary underline underline-offset-2">
        Get help now
      </Link>
    </section>
  )
}
