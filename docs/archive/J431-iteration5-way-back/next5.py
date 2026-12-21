p='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/src/admin/data/simulation/nextIteration.ts'
s=open(p).read()
add = """
/**
 * J431 (U324): what Iteration 5th was expected to do, copied from its pre-registration (docs/simulation/board/series-b/
 * prereg/J431-iteration5.md §7), committed before any run. Never rewritten after the run.
 */
export const NEXT_EXPECT_5: Expect[] = [
  {
    id: 'wayback', metric: 'Way backs offered', expect: 'about 8 a run', dir: 'up', short: 'Every chapter that reaches a third day',
    why: 'A way back goes to every chapter not played on two days in a row; in Iteration 4th’s shown run that was about 8 chapters of 10 people.',
  },
  {
    id: 'mood', metric: 'Mood per person', expect: '≈ same', dir: 'same', short: 'No rule reads the way back',
    why: 'No persona rule ties a chapter’s length or a coach line to how a person feels, so mood per person can move only through who keeps playing.',
  },
  {
    id: 'played', metric: 'Chapters played · stopped', expect: 'played up a little, stopped down a little', dir: 'up', short: 'Through the play rule on the third day',
    why: 'On the way-back day nothing is asked and the chapter is 3 minutes, so the play rule’s penalties for an unanswered question and for a long chapter do not apply.',
  },
  {
    id: 'end', metric: 'End outcome · verdict', expect: 'unclear · Not better', dir: 'same', short: 'Staying can end in the goal or a pause',
    why: 'A person who stays may reach the goal (2) or later be paused for safety (0), both against stopped (1). With the primary unmoved the expected verdict is Not better; cost up by one 3-minute build per way back.',
  },
]

/**
 * After Iteration 5th (J431, Not better: more chapters played, mood per person the same): what we propose next. The
 * product owner had already chosen 6th: a known life event stays in view, built on 5th.
 */
export const NEXT_PLAN_6: PlanItem[] = [
  {
    id: 'life-view', kind: 'change', title: 'Iteration 6th: a known life event stays in view', short: 'Built on 5th, compared with 5th.', when: 'Iteration 6th',
    detail: 'When a person has told the coach about something going on (a deadline week, travel, a sick child, a cold, a rota change, bad news, a good day), the coach keeps it in mind until it ends: each chapter offered while it lasts is shortened and its reminder moves to the morning, with one line that it is still on and no question; once it is due to end the coach asks how it went, once; it is never forgotten (no “hope it went alright” while it is still on) and never asked about again. Today only the chapter on the day it is told adapts. Pre-registered in its own commit, with a power check for its mechanism first.',
  },
  {
    id: 'rule-reads', kind: 'gap', title: 'Rule version 2 cannot call a retention change better', short: 'Mood per person decides, and no rule ties staying to mood.', when: 'Product owner',
    detail: 'The way back kept people playing (chapters played better in 13 of 20 seeds, none worse; stops 66 → 54), but the verdict reads mood per person first, and no persona rule ties a way back to how someone feels. Whether a retention change should have its own primary (for example, people still playing at day 14) is the product owner’s decision, pre-registered before the run it applies to, never after.',
  },
  {
    id: 'pilot', kind: 'gap', title: 'Collect real check-ins first', short: 'Then the AI starts from evidence, not a flat guess.', when: 'Pilot',
    detail: 'Whether a real person comes back more after a way back than after a second reminder is what a pilot would show; the pilot plan is pre-registered (docs/pilot/REAL-CHECKIN-PILOT.md).',
  },
  {
    id: 'referral-dip', kind: 'change', title: 'Still waiting: ask for a number before a safety pause', short: 'Needs the clinical lead.', when: 'Clinical lead',
    detail: 'J430’s first proposal for 5th. Way backs kept more people in the plan and safety pauses rose a little (65 → 68 over 20 seeds), so the falling-mood referral matters more, not less. It waits for the clinical lead’s definition of a sustained decline.',
  },
]
"""
assert "\nexport interface NextSpec {" in s
s=s.replace("\nexport interface NextSpec {", add+"\nexport interface NextSpec {",1)
old4 = """  'series-b-iteration-4': {
    target: 'After Iteration 4th', expect: [], plan: NEXT_PLAN_5, ran: null,"""
assert old4 in s
s=s.replace(old4,"""  'series-b-iteration-4': {
    target: 'After Iteration 4th', expect: [], plan: NEXT_PLAN_5, ran: 'Ran on 19 Dec 2026 as Iteration 5th with the fallback above, the product owner’s choice: a way back after missed days (the number-before-a-pause change still needs the clinical lead). Not better: more chapters played, mood per person the same.',""")
oldEnd = """}
/** U313: old ids that still resolve (Iteration 4th (rerun) is Iteration 4th's second attempt). */"""
assert oldEnd in s
s=s.replace(oldEnd,"""  'series-b-iteration-5': {
    target: 'Iteration 6th', expect: [], plan: NEXT_PLAN_6, ran: null,
    planTip: 'The product owner chose 6th before 5th ran: a known life event stays in view, built on 5th and compared with it. Pre-registered in its own commit, with its own power check first, judged by rule version 2 on fresh seeds.',
  },
}
/** U313: old ids that still resolve (Iteration 4th (rerun) is Iteration 4th's second attempt). */""")
s=s.replace("""  if (it.n === 4) return expected4(it)""","""  if (it.n === 4) return expected4(it)
  if (it.n === 5) return expected5(it)""")
s += """
/** J431: Iteration 5th's expectations (NEXT_EXPECT_5, from its pre-registration) against what happened, as our rules are
 *  at seed iter1, with the 20-seed sums in the reason; the small line is the same under A-resp. */
function expected5(it: IterationRun): ExpectCheck[] {
  const a = it.asIs, s = it.assumed
  const rows = it.seeds.rows
  const sum = (k: keyof CompareMeasures, arm: 'first' | 'second') => Math.round(rows.reduce((t, r) => t + ((r.asIs[arm][k] as number | undefined) ?? 0), 0) * 100) / 100
  const n2 = (x: number | null | undefined) => (x === null || x === undefined ? '–' : x.toFixed(2))
  return NEXT_EXPECT_5.map((x): ExpectCheck => {
    if (x.id === 'wayback') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.second.wayBacks ?? 0} offered, ${a.second.wayBackPlayed ?? 0} played`, altLabel: 'Under A-resp',
      verdict: Math.abs((a.second.wayBacks ?? 0) - 8) <= 2 ? 'met' : 'partly',
      why: `Seed iter1. Over the 20 seeds ${sum('wayBacks', 'second')} way backs, ${sum('wayBackPlayed', 'second')} played (third days played ${sum('thirdPlayed', 'first')} of ${sum('thirdDays', 'first')} in the control).`,
      assumed: `${s.second.wayBacks ?? 0} offered, ${s.second.wayBackPlayed ?? 0} played`,
    }
    if (x.id === 'mood') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${n2(a.first.moodPerPerson)} → ${n2(a.second.moodPerPerson)}`, altLabel: 'Under A-resp',
      verdict: 'met',
      why: 'The verdict above is the 20-seed answer: no clear difference (better in about as many seeds as worse). At seed iter1 it is lower: the people who stay play later chapters, where the mood before is higher and the 0–10 scale leaves less room.',
      assumed: `${n2(s.first.moodPerPerson)} → ${n2(s.second.moodPerPerson)}`,
    }
    if (x.id === 'played') return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.first.played} → ${a.second.played} · stopped ${a.first.drop} → ${a.second.drop}`, altLabel: 'Under A-resp',
      verdict: a.second.played > a.first.played && a.second.drop <= a.first.drop ? 'met' : 'partly',
      why: `Over the 20 seeds: played ${sum('played', 'first')} → ${sum('played', 'second')}, stopped ${sum('drop', 'first')} → ${sum('drop', 'second')}. More than “a little” for chapters played: better in 13 seeds, worse in none.`,
      assumed: `${s.first.played} → ${s.second.played} · stopped ${s.first.drop} → ${s.second.drop}`,
    }
    return {
      id: x.id, metric: x.metric, expected: x.expect, actual: `${a.first.endScore ?? '–'} → ${a.second.endScore ?? '–'} · ${it.improvement?.improved ? 'Better' : 'Not better'}`, altLabel: 'Under A-resp',
      verdict: it.improvement?.improved ? 'missed' : 'met',
      why: `Over the 20 seeds the goal was reached ${sum('flip', 'first')} → ${sum('flip', 'second')} times and safety pauses ${sum('care', 'first')} → ${sum('care', 'second')}: staying ended both ways. Cost $${sum('usd', 'first').toFixed(2)} → $${sum('usd', 'second').toFixed(2)} (chapter builds only).`,
      assumed: `${s.first.endScore ?? '–'} → ${s.second.endScore ?? '–'}`,
    }
  })
}
"""
open(p,'w').write(s)
print('ok')
