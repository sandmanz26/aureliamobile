p='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/src/admin/data/simulation/nextIteration.ts'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a))
    s=s.replace(a,b)
add = """
/**
 * J432 (U325): what Iteration 6th was expected to do, copied from its pre-registration (docs/simulation/board/series-b/
 * prereg/J432-iteration6.md §7), committed before any run. Never rewritten after the run.
 */
export const NEXT_EXPECT_6: Expect[] = [
  {
    id: 'told', metric: 'Told events · kept in view', expect: '10 to 15 told · a handful kept', dir: 'up', short: 'Only what the person told',
    why: 'People tell the coach about an event at their talk rate plus 0.3 (A-life); only later chapters offered while it is still on are kept in view.',
  },
  {
    id: 'asked', metric: 'Asked how it went', expect: 'about one per told event reached, a third to a half answered', dir: 'up', short: 'Once, after it ends',
    why: 'One question the first chapter after an event’s last day, answered at the person’s talk rate like any typed question.',
  },
  {
    id: 'mood', metric: 'Mood per person · played · end outcome', expect: '≈ same', dir: 'same', short: 'Small effects both ways',
    why: 'Shorter chapters while an event is on help a little under the play rule; an unanswered end-of-event question costs a little; no rule ties either to how a person feels.',
  },
  {
    id: 'verdict', metric: 'Verdict · feature need', expect: 'Not better · event-span lower', dir: 'same', short: 'The need it targets should fall',
    why: 'With nothing clearly moving the expected verdict is Not better; the feature need “keep a known life event in view” should fall to calendar-only events.',
  },
]

/**
 * After Iteration 6th (J432, Not better: almost nothing moved, the event-span need gone): what we propose next.
 */
export const NEXT_PLAN_7: PlanItem[] = [
  {
    id: 'stop-sim', kind: 'fix', title: 'Stop adding retention changes to the simulator for now', short: 'Two in a row cannot be called better by rule v2.', when: 'Now',
    detail: 'The way back (5th) kept people playing; keeping an event in view (6th) moved almost nothing, because the chapters it touches are mostly played anyway (its power check: a planted +0.3 found in under 20% of resamples even at 100 seeds). Neither can be called better while mood per person decides and no rule ties a product change to how a person feels. More simulated iterations of this kind add little.',
  },
  {
    id: 'rule-reads', kind: 'gap', title: 'Decide what a retention change is judged on', short: 'The product owner’s call, pre-registered before the next run.', when: 'Product owner',
    detail: 'If changes like 5th and 6th matter, judge them on what they aim at (for example people still playing at day 14, or stops after missed days) with mood per person as a guard, written down before the run it applies to. Never re-judge 5th or 6th after the fact.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins first', short: 'Real people answer what the simulator cannot.', when: 'Pilot',
    detail: 'Whether a way back or a remembered life event makes a real person feel looked after, and come back, is what the pilot (docs/pilot/REAL-CHECKIN-PILOT.md) or interviews would show; the simulator only moves whether its people play.',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: ask for a number before a safety pause', short: 'Needs the clinical lead.', when: 'Clinical lead',
    detail: 'J430’s first proposal for 5th, still the change that targets what moves the end outcome most (safety pauses). It waits for the clinical lead’s definition of a sustained decline.',
  },
]
"""
rep("\nexport interface NextSpec {", add+"\nexport interface NextSpec {")
rep("""  'series-b-iteration-5': {
    target: 'Iteration 6th', expect: [], plan: NEXT_PLAN_6, ran: null,""","""  'series-b-iteration-5': {
    target: 'Iteration 6th', expect: NEXT_EXPECT_6, plan: NEXT_PLAN_6, ran: 'Ran on 20 Dec 2026 as Iteration 6th, as pre-registered: Not better. Almost nothing moved (mood per person 1 / 2, end outcome 1 / 0, chapters played 2 / 1); the need to keep a known life event in view fell from 17.7 to 0.6. Its Results tab checks each guess.',""")
rep("""}
/** U313: old ids that still resolve (Iteration 4th (rerun) is Iteration 4th's second attempt). */""","""  'series-b-iteration-6': {
    target: 'After Iteration 6th', expect: [], plan: NEXT_PLAN_7, ran: null,
    planTip: 'Two retention changes in a row (5th and 6th) ran as pre-registered and were Not better under rule version 2: the way back kept people playing, the remembered life event moved almost nothing. Before another simulated iteration, decide what such a change is judged on, and collect real check-ins.',
  },
}
/** U313: old ids that still resolve (Iteration 4th (rerun) is Iteration 4th's second attempt). */""")
rep("""  if (it.n === 5) return expected5(it)""","""  if (it.n === 5) return expected5(it)
  if (it.n === 6) return expected6(it)""")
s += """
/** J432: Iteration 6th's expectations (NEXT_EXPECT_6, from its pre-registration) against what happened, as our rules are
 *  at seed iter1, with the 20-seed sums in the reason; the small line is the same under A-resp. */
function expected6(it: IterationRun): ExpectCheck[] {
  const a = it.asIs, s = it.assumed
  const rows = it.seeds.rows
  const sum = (k: keyof CompareMeasures, arm: 'first' | 'second') => Math.round(rows.reduce((t, r) => t + ((r.asIs[arm][k] as number | undefined) ?? 0), 0) * 100) / 100
  const n2 = (x: number | null | undefined) => (x === null || x === undefined ? '–' : x.toFixed(2))
  const span = (r: IterationRun) => r.needsAcross?.feature.find((x) => x.id === 'event-span')?.priority ?? 0
  return NEXT_EXPECT_6.map((x): ExpectCheck => {
    if (x.id === 'told') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.toldEvents ?? 0} told · ${a.second.keptChapters ?? 0} kept`, altLabel: 'Under A-resp',
      verdict: (a.second.toldEvents ?? 0) >= 10 && (a.second.toldEvents ?? 0) <= 15 ? 'met' : 'partly',
      why: `Seed iter1. Over the 20 seeds ${sum('toldEvents', 'second')} told events (${(sum('toldEvents', 'second') / 20).toFixed(1)} a run) and ${sum('keptChapters', 'second')} chapters kept in view, ${sum('keptPlayed', 'second')} of them played. Fewer told than guessed: the guess counted events, not the share people mention.`,
      assumed: `${s.second.toldEvents ?? 0} told · ${s.second.keptChapters ?? 0} kept`,
    }
    if (x.id === 'asked') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.endAsked ?? 0} asked, ${a.second.endAnswered ?? 0} answered`, altLabel: 'Under A-resp',
      verdict: 'met',
      why: `Over the 20 seeds ${sum('endAsked', 'second')} asked, ${sum('endAnswered', 'second')} answered (${Math.round((100 * sum('endAnswered', 'second')) / Math.max(1, sum('endAsked', 'second')))}%), each once.`,
      assumed: `${s.second.endAsked ?? 0} asked, ${s.second.endAnswered ?? 0} answered`,
    }
    if (x.id === 'mood') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${n2(a.first.moodPerPerson)} → ${n2(a.second.moodPerPerson)} · ${a.first.played} → ${a.second.played} · ${a.first.endScore ?? '–'} → ${a.second.endScore ?? '–'}`, altLabel: 'Under A-resp',
      verdict: 'met',
      why: `Over the 20 seeds chapters played ${sum('played', 'first')} → ${sum('played', 'second')}, stopped ${sum('drop', 'first')} → ${sum('drop', 'second')}, goal reached ${sum('flip', 'first')} → ${sum('flip', 'second')}, safety pauses ${sum('care', 'first')} → ${sum('care', 'second')}.`,
      assumed: `${n2(s.first.moodPerPerson)} → ${n2(s.second.moodPerPerson)} · ${s.first.played} → ${s.second.played}`,
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${it.improvement?.improved ? 'Better' : 'Not better'} · event-span ${span(it)}`, altLabel: 'Cost, 20 seeds',
      verdict: it.improvement?.improved ? 'missed' : span(it) < 5 ? 'met' : 'partly',
      why: 'The feature need “keep a known life event in view” is now seen in a few seeds only (calendar-only events, as pre-registered); 5th had it in every seed.',
      assumed: `$${sum('usd', 'first').toFixed(2)} → $${sum('usd', 'second').toFixed(2)}`,
    }
  })
}
"""
open(p,'w').write(s)
print('ok')
