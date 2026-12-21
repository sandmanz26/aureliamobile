import os, re
os.chdir('/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2')
def edit(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        if a not in s: raise SystemExit(f'MISSING in {p}: {a[:70]}')
        s=s.replace(a,b,1)
    open(p,'w').write(s)

p='src/admin/data/productGoals.ts'
s=open(p).read()
s=s.replace("""  /** What exists, in one line. */
  what: string
}""","""  /** What exists, in one line. */
  what: string
  /**
   * The consumer screen (U261, J350): design v10, on staging only. Buyer
   * agents read production's screens (production v3 = staging v5), so a
   * staging-only screen moves no buyer-agent number.
   */
  ui: { version: 10; date: string; where: 'staging'; screens: string }
}""",1)
SCREENS={
 'match':"Create and chat: the brief's plan in plain words, Start chapter 1",
 'safety':'Route to care when a brief screens as a crisis; Get help now in Me and chat; safety notes on Session details',
 'first-chapter':'Onboarding: three questions, an honest wait with the real timing, the ready-made chapter after 40 s',
 'checkin':'Player: one 0–10 question before and after, one sentence on the next chapter; fills the daily check-in',
 'pacing':'Settings: pace, one daily reminder to the calendar (.ics), health notes',
 'proactive':'Chat: the opener recommends the plan chapter, with Start',
 'wrapped':'Progress: the month as the journey story, five cards, one shareable',
}
for k,v in SCREENS.items():
    pat=f"{{ id: '{k}', status: 'shipped-sim',"
    i=s.index(pat)
    j=s.index("' },\n",i)
    s=s[:j+1]+f", ui: {{ version: 10, date: '2026-12-10', where: 'staging', screens: '{v}' }}"+s[j+1:]
open(p,'w').write(s)

edit('src/admin/data/productGoalsLive.ts',[
("note: 'Buyer agents read screens; no consumer screen shipped yet (design v10)' }","note: 'Design v10 shows the seven on staging; buyer agents read production v3 (staging v5), so nothing moves until v10 reaches production or the pilot' }"),
("Activation is read by buyer agents from screens: it waits for design v10 (part 2) and then the pilot.","Activation is read by buyer agents from production’s screens: design v10 shows chapter 1 on staging only (U261), so it waits for v10 on production and then the pilot."),
])
edit('src/admin/components/ShippedReport.tsx',[
("""<Badge tone="neutral">Shipped (sim)</Badge> ""","""<Badge tone="neutral">Shipped (sim)</Badge> {shippedOf(r.id)?.ui && <Badge tone="info">UI on staging (v10)</Badge>} """),
])
s=open('src/admin/components/ShippedReport.tsx').read()
print([l for l in s.split('\n') if l.startswith('import')])
