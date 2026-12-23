import { useNavigate } from 'react-router-dom'
import { ITERATIONS } from '../data/simulation/simulation'
import { PAGE_ITERATIONS } from '../data/simulation/pageIterations'

/** J480 / U368: the one list of iterations, on the board and on the 9th and 10th's own pages. `value`: a board id or a page. */
export function IterationSelect({ value, onBoard }: { value: string; onBoard?: (id: string) => void }) {
  const navigate = useNavigate()
  const pick = (v: string) => {
    if (PAGE_ITERATIONS.some((x) => x.to === v)) navigate(v)
    else if (onBoard) onBoard(v)
    else navigate(`/admin/simulation?it=${v}`)
  }
  return (
    <>
      <label className="sr-only" htmlFor="sim-iteration">Iteration</label>
      <select id="sim-iteration" value={value} onChange={(e) => pick(e.target.value)} className="h-30 w-full min-w-0 max-w-full sm:w-auto rounded-8 border border-adm-line bg-adm-surface px-8 text-12 font-medium text-adm-ink">
        {PAGE_ITERATIONS.map((x) => <option key={x.to} value={x.to}>{x.label} · {x.ran}</option>)}
        {ITERATIONS.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.ran}</option>)}
      </select>
    </>
  )
}
