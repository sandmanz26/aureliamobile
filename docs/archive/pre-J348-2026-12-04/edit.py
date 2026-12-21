p='/home/user/aureliamobile/.claude/worktrees/agent-a030bfcace8e6e487/src/admin/pages/lab/AkpProposal21Page.tsx'
s=open(p).read()
a=s.index('function Answers()'); b=s.index('function WellnessTree()')
s=s[:a]+s[b:]
a=s.index('/* ------------------------------------------------ AFTER card: inline previews (U201) */'); b=s.index('export function AkpProposal21Page()')
new=open('/tmp/claude-0/-home-user-aureliamobile/92e8d9f8-4c35-5451-b5fe-5fd68304e711/scratchpad/compare.tsx').read()
s=s[:a]+new+s[b:]
def rep(x,y):
    global s
    assert x in s, x[:60]
    s=s.replace(x,y)
rep('''        description="Your four questions on 2.0, answered on one page. Nothing in the AKP data changes until you approve."''','''        description="Proposal 2.1: what changes on top of 2.0. Nothing in the AKP data changes until you approve."''')
rep('''      <Answers />
''','')
rep('''<H2>Defaults we will use unless you say otherwise</H2>''','''<H2>Defaults we follow unless you say otherwise</H2>''')
rep('''      <H2>How a session is built</H2>''','''      <H2>How a session is built (unchanged in 2.1, shown for reference)</H2>''')
rep(''' The prototype’s 18 are Product’s (Product now has 13 from your UI/UX sheet + 5 we drafted). Your prototype’s figure for Business: {n(PROTOTYPE_BUSINESS.akps)} AKPs and {PROTOTYPE_BUSINESS.champions} champions (your prototype figure, not ours).''',''' The prototype’s 18 are Product’s.''')
rep('''<H2>Business: 18 dimensions</H2>''','''<H2>Business: the 18 drafted dimensions</H2>''')
rep('''<H2>Wellness with depth</H2>''','''<H2>Wellness: the new level</H2>''')
rep("import { useState, type ReactNode } from 'react'","import { useState } from 'react'")
rep("import { structureHeadline } from '../../data/akpProposal2'","import { LEVELS, structureHeadline, trees, type Tree } from '../../data/akpProposal2'\nimport { baseAkps } from '../../data/akps'")
rep("import { business18, DEFAULTS, PROTOTYPE_BUSINESS, sessionBuild, wellnessDepth, whatsappMessage } from '../../data/akpProposal21'","import { business18, DEFAULTS, LEVELS_21, sessionBuild, structure21, wellnessDepth, whatsappMessage, type DiffMark, type Tree21 } from '../../data/akpProposal21'")
rep("import { ExampleScript, ExampleScriptPreview } from './ExampleScriptView'","import { ExampleScript } from './ExampleScriptView'")
rep(''' * U201 (J278): phone-first. The AFTER card shows each answer inline (Wellness
 * accordion, Business chips, the build flow with the example script, the
 * defaults); BEFORE folds to one line below lg; 13px body, stacked slots.
 */''',''' * U201 (J278): phone-first; BEFORE folds to one line below lg.
 * U205 (J284): the page is the proposal. No Q&A block; before → after is
 * like-for-like (same headline, level chain, four trees + Analysis, row against
 * row on desktop, from structure21()); Build and Defaults sit below it.
 */''')
open(p,'w').write(s)
