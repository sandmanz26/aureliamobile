R='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/src/admin/'
def ed(f, pairs):
    p=R+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a[:80],s.count(a))
        s=s.replace(a,b)
    open(p,'w').write(s)

ed('data/simulation/iterationCompare.ts',[
("""  extraBuilds?: number
}""","""  extraBuilds?: number
  /** J432 (Iteration 6th): life events the person told; chapters kept in view while one was still on (and played);
   *  end-of-event questions asked and answered. */
  toldEvents?: number
  keptChapters?: number
  keptPlayed?: number
  endAsked?: number
  endAnswered?: number
}"""),
("""export interface WayBackRow {""","""/** J432: one told life event of the run shown, what happened while it was on and the question once it ended. */
export interface LifeViewRow { id: string; name: string; type: string; label: string; from: number; to: number; told: number; said: string; on: { ch: number; kept: boolean; minutes: number; played: boolean; line: string | null }[]; ask: { ch: number; q: string; a: string | null } | null }
export interface WayBackRow {"""),
("""  wayBack?: { minutes: number; fromAttempt: number; rule: string; rows: WayBackRow[]; power: { adopted: number; target: number; mechanism: { attempts: number; mean: number; withLift: number; note: string }; thirdDays: { perSeed: number; playedShare: number } } }
}""","""  wayBack?: { minutes: number; fromAttempt: number; rule: string; rows: WayBackRow[]; power: { adopted: number; target: number; mechanism: { attempts: number; mean: number; withLift: number; note: string }; thirdDays: { perSeed: number; playedShare: number } } }
  /** J432 (Iteration 6th): every told life event of the run shown (both arms), the rule and the mechanism's power. */
  lifeView?: { minMinutes: number; rule: string; rows: LifeViewRow[]; control: LifeViewRow[]; power: { adopted: number; target: number; mechanism: { attempts: number; mean: number; withLift: number; note: string }; onTold: { perSeed: number } } }
}"""),
])

ed('data/simulation/simulation.ts',[
("""  wayBack: { label: 'Way back after missed days', tab: 'results', since: 'U324' },
}""","""  wayBack: { label: 'Way back after missed days', tab: 'results', since: 'U324' },
  lifeView: { label: 'A known life event in view', tab: 'results', since: 'U325' },
}"""),
("""const NEW_IN_5: ModuleId[] = ['wayBack']""","""const NEW_IN_5: ModuleId[] = ['wayBack']
/** J432 (U325): the section Iteration 6th added (told life events kept in view); earlier iterations read "not measured". */
const NEW_IN_6: ModuleId[] = ['lifeView']"""),
("    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m)).concat('safety'),","    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m) && !NEW_IN_6.includes(m)).concat('safety'),"),
("    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && !NEW_IN_5.includes(m)),\n","    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),\n"),
("    modules: MODULE_IDS.filter((m) => !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m)),\n","    modules: MODULE_IDS.filter((m) => !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),\n"),
("    modules: MODULE_IDS.filter((m) => !NEW_IN_3.includes(m) && !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m)),\n","    modules: MODULE_IDS.filter((m) => !NEW_IN_3.includes(m) && !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),\n"),
("    modules: MODULE_IDS.filter((m) => !AGAINST_BASELINE.includes(m) && !NEW_IN_3.includes(m) && !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m)),\n","    modules: MODULE_IDS.filter((m) => !AGAINST_BASELINE.includes(m) && !NEW_IN_3.includes(m) && !NEW_IN_4.includes(m) && !FROM_4_ON.includes(m) && !NEW_IN_5.includes(m) && !NEW_IN_6.includes(m)),\n"),
("""export const ITERATIONS: IterationEntry[] = [
""","""export const ITERATIONS: IterationEntry[] = [
  {
    id: 'series-b-iteration-6',
    label: 'Iteration 6th',
    ran: '20 Dec 2026 · 20 fresh seeds',
    model: 'One change on 5th: a known life event stays in view. Not better: almost nothing moved.',
    detail: 'Iteration 5th with one change: when a person has told the coach about something going on (a deadline week, travel, a sick child, a cold, a rota change, bad news, a good day), every later chapter offered while it lasts is shorter (unless it is a good day), its reminder after a miss moves to the morning, and the coach says one line that it knows, with no question; once it is due to end the coach asks how it went, once; it is never brought up again. Control: Iteration 5th as committed. Pre-registered before any run; the mechanism’s own power check found it underpowered at every seed count (those chapters are mostly played anyway), so 20 fresh seeds, as the rule says. Judged as our rules are: Not better. Mood per person better in 1 seed, worse in 2; end outcome 1 / 0; chapters played 2 / 1 (p 1 each). Over 20 seeds: 176 told events, 105 chapters kept in view (all played), 146 end-of-event questions, 78 answered. Under A-resp: Same (no seed moved). The feature need “keep a known life event in view” falls from 17.7 to 0.6.',
    modules: MODULE_IDS.filter((m) => !ONLY_3.includes(m) && m !== 'poolDiagnosis' && !LEARNING_TAB.includes(m)).concat('safety'),
    metrics: ALL_METRICS,
    values: VALUES_3,
    load: () => import('./seriesB-iteration6.json?raw').then((m) => JSON.parse(m.default) as SimData),
    changes: {
      against: 'series-b-iteration-5',
      changed: [
        { icon: 'change', text: 'A known life event stays in view', tip: 'The one change (the product owner’s, built on 5th). Told events only (one only in a calendar keeps today’s behaviour). While it lasts, every later chapter is half as long (at least 3 minutes) unless it is a good day, the reminder after a miss comes in the morning unless it is a deadline, and one line says the coach knows (“With the quarter-end close still going, I’ve kept this one short.”), with no question. When it is due to end, the next chapter asks how it went, once (“How did the conference go?” “Good talks, bad sleep”). The natural layer no longer brings a told event up by itself (it once said “Hope the rota change went alright” while the rota change was still on).' },
        { icon: 'engine', text: 'Our rules read it in two places', tip: 'No new assumption. While an event is on: the play rule (no −0.12 when the half-length chapter fits the person’s limit; no −0.10 kids’ bedtime clash with a morning reminder). When it ends: a typed question before the chapter, under the existing rules (answered at the person’s talk rate; unanswered, −0.10 on that chapter and nothing more asked). Measured before the run: +0.02 on those chapters’ chance on average, 18% of them lifted.' },
        { icon: 'engine', text: 'Same frozen engine and hook points as 5th', tip: 'The engine’s files and hash (37ddcf2) are unchanged. 6th adds its own hooks (iteration6/lifeview.mjs) beside 5th’s way back through the same hook points; the control reproduces 5th’s committed row at seed it5-001 field for field.' },
        { icon: 'engine', text: 'Three words fixed in the check (dated)', tip: 'J432 check, 20 Dec 2026, words only, every number unchanged: a while-on line named the event in a chapter that already named the person’s cue (two memories in one chapter, N5), so it drops the event’s name there; end-of-event answers are picked by the event’s type for people with two busy events (a conference no longer gets an on-call answer); after an answer that is not good news the echo is “X, then.”, never “X. Good.”.' },
      ],
      added: [
        { icon: 'module', text: 'A known life event in view', tip: 'Results: told events, chapters kept in view and played, end-of-event questions asked and answered over every seed, and every told event of seed iter1 with what the coach said while it lasted and after.' },
        { icon: 'module', text: 'Power check for this mechanism (J432)', tip: 'Loop & math: plants of +0.1 to +0.3 on chapters offered while a told event is on, 400 fresh seeds. Chapters played sees them in 1% to 17% of resamples up to 100 seeds: underpowered, so 20 seeds as pre-registered.' },
        { icon: 'value', text: 'Rows: told events, kept chapters, end questions', tip: 'In the seed rows: life events told, chapters kept in view and played, end-of-event questions asked and answered. The control has none of the last three.' },
      ],
      same: ['Everything in Iteration 5th, the way back included', 'Life events (A-life) and how people answer (A-voice)', 'Calendar-only events (the told day only, as before)', 'Persona rules (no new assumption)', 'Learner L-v2 in both arms, the plan’s own leads', 'Verdict rule version 2', 'Scoring and cost model (cost: chapter builds only, chat not priced)', 'Seeds: it6-001 … 020 (fresh)'],
    },
  },
"""),
])

ed('data/simulation/mechanismPower.ts',[
("import power5 from './seriesB-power5.json'","import power5 from './seriesB-power5.json'\nimport power6 from './seriesB-power6.json'"),
("""    file: power5 as MechanismPowerFile,
  },
]""","""    file: power5 as MechanismPowerFile,
  },
  {
    it: 6,
    label: 'Iteration 6th · a known life event in view',
    moment: 'every chapter offered on a later day of a life event the person told',
    size: 'keeping the event in view lifts such a chapter’s chance by',
    file: power6 as MechanismPowerFile,
  },
]"""),
])

ed('pages/SimulationBoardPage.tsx',[
("import { WayBackCard } from './SimulationChain'","import { LifeViewCard, WayBackCard } from './SimulationChain'"),
("""          {hasModule(it, 'wayBack') && <WayBackCard d={d} />}""","""          {hasModule(it, 'wayBack') && <WayBackCard d={d} />}
          {hasModule(it, 'lifeView') && <LifeViewCard d={d} />}"""),
])
print('ok')
