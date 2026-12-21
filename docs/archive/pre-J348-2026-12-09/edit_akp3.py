p='/home/user/aureliamobile/.claude/worktrees/agent-a6df32b7145b50ae1/src/admin/pages/brain/Akp3Page.tsx'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1, a
    s=s.replace(a,b)
rep("""import { CHANGES, FINDINGS, SEVERITY_LABEL, type Severity } from '../../data/akp3/redTeam'
""","""import { CHANGES, FINDINGS, SEVERITY_LABEL, type Severity } from '../../data/akp3/redTeam'
import { better, concerns, stillOpen } from '../../data/akp3/better'
""")
rep("""import { ArrowRight, ChevronDown,""","""import { ArrowRight, Check, ChevronDown, CircleDashed,""")
rep(""" * stays unchanged). Phone first: one column, the tree as folding rows.
 */""",""" * stays unchanged). Phone first: one column, the tree as folding rows.
 *
 * U238: "What is better than before" leads the page: 2.1 against 3.0 like for
 * like (data/akp3/better.ts), the backend score, each of the business owner's
 * earlier concerns with what 3.0 changes, and what is still open (information
 * only, never scored).
 */""")
rep("""  const toc: [string, string][] = [['split',""","""  const toc: [string, string][] = [['better', 'Better than before'], ['split',""")
rep("""      {/* Headline + split */}""","""      <BetterThanBefore />

      {/* Headline + split */}""")
s += """
/* --------------------------------------------- What is better than before */

function BetterThanBefore() {
  const b = useMemo(() => better(), [])
  const cs = useMemo(() => concerns(), [])
  const open = useMemo(() => stillOpen(), [])
  const passing = b.backend.checks.filter((c) => c.score === 100).length
  return (
    <section id="better" aria-labelledby="better-h" className="flex min-w-0 scroll-mt-[calc(var(--staging-bar,0px)+16px)] flex-col gap-16 rounded-12 border border-adm-line bg-adm-surface p-16 lg:p-20" data-akp3-section="better">
      <div className="flex min-w-0 flex-col gap-4">
        <h2 id="better-h" className="text-[18px] font-semibold leading-[26px] text-adm-ink">What is better than before</h2>
        <p className="max-w-[760px] text-[15px] leading-[1.55] text-adm-ink-2">AKP 2.1 against AKP 3.0, like for like: the same catalogue, counted the same way. Then each concern you raised about the AKPs, what 3.0 changes, and what is still open.</p>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 overflow-hidden rounded-8 border border-adm-line">
          <div className="hidden grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.2fr)] gap-12 border-b border-adm-line bg-adm-bg px-12 py-8 text-[13px] font-semibold text-adm-muted sm:grid">
            <span>What</span><span>AKP 2.1</span><span>AKP 3.0</span>
          </div>
          <ul className="flex min-w-0 flex-col divide-y divide-adm-line">
            {b.rows.map((r) => (
              <li key={r.id} data-better={r.id} className="grid min-w-0 grid-cols-1 gap-4 px-12 py-10 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-12">
                <span className="flex min-w-0 flex-col gap-2">
                  <span className="text-[14px] font-semibold text-adm-ink">{r.what}</span>
                  <span className="text-[13px] leading-[1.45] text-adm-muted">{r.why}</span>
                </span>
                <span className="text-[14px] tabular-nums text-adm-muted"><span className="sm:hidden">2.1: </span>{r.before}</span>
                <span className="text-[14px] font-semibold tabular-nums text-adm-ink"><span className="font-normal text-adm-muted sm:hidden">3.0: </span>{r.after}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex min-w-0 flex-col gap-10 rounded-8 border border-adm-line bg-adm-bg p-12" data-better-backend="">
          <span className="text-[13px] font-semibold text-adm-muted">Ready for the backend team</span>
          <span className="flex items-baseline gap-6">
            <span className="text-[32px] font-semibold leading-none tabular-nums text-adm-ink" data-better-score="">{b.backend.score}</span>
            <span className="text-[14px] text-adm-muted">/ 100 on 3.0</span>
          </span>
          <p className="text-[13px] leading-[1.45] text-adm-ink-2">{passing} of {b.backend.checks.length} checks pass in full. 2.1 had no tiers or pinned ids, so it cannot be scored on the same checks.</p>
          <ul className="flex flex-col gap-6">
            {b.backend.checks.map((c) => (
              <li key={c.label} className="flex flex-col gap-2">
                <span className="flex justify-between gap-8 text-[13px]"><span className="text-adm-ink-2">{c.label}</span><span className="tabular-nums font-semibold text-adm-ink">{c.score}</span></span>
                <span className="h-4 overflow-hidden rounded-full bg-adm-line" aria-hidden="true"><span className="block h-full rounded-full bg-adm-ink" style={{ width: `${c.score}%` }} /></span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <h3 className="text-[16px] font-semibold text-adm-ink">Your concerns, and what 3.0 changes</h3>
        <ol className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2">
          {cs.map((c) => (
            <li key={c.id} data-concern={c.id} className="flex min-w-0 flex-col gap-6 rounded-8 border border-adm-line p-12">
              <span className="text-[13px] text-adm-muted">{c.date}</span>
              <p className="text-[14px] font-semibold leading-[1.45] text-adm-ink">{c.concern}</p>
              <p className="flex items-start gap-6 text-[14px] leading-[1.5] text-adm-ink-2">
                <Check size={14} aria-hidden="true" className="mt-4 shrink-0 text-adm-ink" />
                <span>{c.change}</span>
              </p>
              {c.open && (
                <p className="flex items-start gap-6 text-[13px] leading-[1.5] text-adm-muted">
                  <CircleDashed size={14} aria-hidden="true" className="mt-2 shrink-0" />
                  <span>Still open: {c.open}</span>
                </p>
              )}
            </li>
          ))}
        </ol>
        <a href="#red-team" className="inline-flex w-fit items-center gap-4 text-[13px] font-medium text-adm-ink underline decoration-adm-axis underline-offset-2 hover:decoration-adm-ink">
          What the red team found and each fix <ArrowRight size={12} aria-hidden="true" />
        </a>
      </div>

      <div className="flex min-w-0 flex-col gap-8 rounded-8 border border-dashed border-adm-line p-12" data-better-open="">
        <h3 className="text-[14px] font-semibold text-adm-ink">Still open, for information</h3>
        <p className="text-[13px] leading-[1.45] text-adm-muted">None of these is scored or blocks the backend; they are listed so nothing reads as done when it is not.</p>
        <ul className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2">
          {open.map((o) => (
            <li key={o.title} className="flex min-w-0 flex-col gap-2 text-[13px]">
              <span className="font-semibold text-adm-ink">{o.title}</span>
              <span className="leading-[1.45] text-adm-ink-2">{o.status}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
"""
open(p,'w').write(s)
print('ok')
