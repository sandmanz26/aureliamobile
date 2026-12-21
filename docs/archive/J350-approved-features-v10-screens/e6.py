import os
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)
edit('src/v10/SteerCheckInV10.tsx',[
("""import { markPrompted } from '../lib/chatActivity'
import { dayKey, entryFor, readDaily, saveEntry } from '../lib/dailyCheckIn'
""",""),
("import { DEFAULT_FLIP, PLANNED_MINUTES, addV10CheckIn, readCheckIns, readFlip, readPacing, toDailyMood } from './store'","import { DEFAULT_FLIP, PLANNED_MINUTES, fillDailyFrom, readCheckIns, readFlip, readPacing, recordCheckIn } from './store'"),
("const all = addV10CheckIn({ chapter, before: before ?? n, after: n, lead: now?.lead ?? 'unknown', at: Date.now() })","const all = recordCheckIn({ chapter, before: before ?? n, after: n, lead: now?.lead ?? 'unknown' })"),
("""    // One answer serves the daily check-in too.
    const today = dayKey(new Date())
    const prev = entryFor(readDaily(), today)
    saveEntry({ date: today, mood: toDailyMood(n), helped: before === null ? null : n > before, note: prev?.note ?? '' })
    markPrompted(today)""","""    // One answer serves the daily check-in too.
    fillDailyFrom(n, before)"""),
])
edit('src/v10/ProgressRecapV10.tsx',[
("import { exampleRecap, monthlyRecap, type PlayedChapter } from '../brain'","import { exampleRecap, monthlyRecap } from '../brain'"),
("import { DEFAULT_FLIP, readCheckIns, readFlip } from './store'","import { DEFAULT_FLIP, currentMonth, playedFromCheckIns, readFlip } from './store'"),
("""    const month = new Date().toISOString().slice(0, 7)
    const own: PlayedChapter[] = readCheckIns().map((c) => ({ date: new Date(c.at).toISOString().slice(0, 10), flip: flip.id, chapter: c.chapter, minutes: 3, lead: c.lead, before: c.before * 10, after: c.after * 10 }))
    const mine = monthlyRecap(own, month)""","""    const mine = monthlyRecap(playedFromCheckIns(flip.id), currentMonth())"""),
])
s=open('src/v10/store.ts').read()
s+='''
/** The person's v10 check-ins as played chapters, the shape `monthlyRecap` reads (0–10 → 0–100). */
export function playedFromCheckIns(flip: string, list = readCheckIns()) {
  return list.map((c) => ({ date: dayKey(new Date(c.at)), flip, chapter: c.chapter, minutes: c.chapter === 1 ? 3 : PLANNED_MINUTES, lead: c.lead, before: c.before * 10, after: c.after * 10 }))
}
'''
open('src/v10/store.ts','w').write(s)
