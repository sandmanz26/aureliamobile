p='src/admin/AdminLayout.tsx'
s=open(p).read()
def rep(a,b):
    global s
    assert s.count(a)==1,a[:60]
    s=s.replace(a,b)
rep("import { Gauge, GitCompareArrows, Plug, Share2, Swords } from 'lucide-react'","import { Gauge, GitCompareArrows, Milestone, Network, Plug, Share2, Swords, Target } from 'lucide-react'")
rep("""  '/admin/api-hub': Plug,""","""  '/admin/api-hub': Plug,
  '/admin/roadmap': Milestone,
  '/admin/command-center': Target,
  '/admin/big-picture': Network,
  '/admin/back-office': LayoutGrid,""")
a=s.index("  {\n    section: 'AI brain',")
b=s.index("  {\n    section: 'Reports',")
block=s[a:b]
def grab(start_marker, end_marker=None):
    i=block.index(start_marker)
    j=block.index(end_marker,i) if end_marker else len(block)
    return block[i:j]
lines=block.split('\n')
# pick item lines by content
def L(key):
    out=[l for l in lines if key in l]
    assert len(out)==1,(key,out)
    return out[0]
dash=L("'/admin/brain-dashboard'"); road=L("'/admin/roadmap'"); cc=L("'/admin/command-center'"); api=L("'/admin/api-hub'"); big=L("'/admin/big-picture'")
dic=L("'/admin/dictionary'"); ov=L("'/admin/ai-brain'"); akps=L("to: '/admin/akps', label"); ins=L("'/admin/akp-insights'"); exp=L("'/admin/akp-explorer'"); a3=L("'/admin/akp-3'")
p1=L("'/admin/akp-proposal'"); p2=L("'/admin/akp-proposal-2'"); p21=L("'/admin/akp-proposal-2-1'")
sf=L("'/admin/stateflips'"); ch=L("'/admin/chapters'"); pers=L("'/admin/personas'"); uj=L("'/admin/user-journey'"); bf=L("'/admin/business-funnel'"); brand=L("akps?family=brand")
sbi=block.index("      ...(RELEASES.stateFlips\n        ? [\n            { to: '/admin/session-builder'")
sbj=block.index("        : []),",sbi)+len("        : []),")
sb=block[sbi:sbj]
tmi=block.index("      ...(RELEASES.therapeuticMaps")
tmj=block.index("        : []),",tmi)+len("        : []),")
tm=block[tmi:tmj]
ov=ov.replace("label: 'Overview'","label: 'AI brain model'")
new=f"""  // U234 (J323): two levels only. The long "AI brain" group is split into
  // Overview, Knowledge, Wellness model, People and market and Integrations;
  // every page has its own icon; the Operations divider (a third level) is
  // gone and each operations group carries a "sample data" chip instead.
  {{
    section: 'Overview',
    icon: LayoutDashboard,
    description: 'How ready the AI brain is, the path to market and the MVP feature set',
    defaultOpen: true,
    items: [
{dash}
{road}
{cc}
{ov}
{big}
    ],
  }},
  {{
    section: 'Knowledge',
    icon: BrainCircuit,
    description: 'What the AI knows: the AKP base and the words used here',
    items: [
{a3}
{exp}
{ins}
{akps}
{brand}
{p1}
{p2}
{p21}
{dic}
    ],
  }},
  {{
    section: 'Wellness model',
    icon: HeartPulse,
    description: 'StateFlips, chapters and how a session is built',
    items: [
{sf}
{ch}
{sb}
{tm}
    ],
  }},
  {{
    section: 'People and market',
    icon: Users,
    description: 'Personas, the user journey and the business funnel',
    items: [
{pers}
{uj}
{bf}
    ],
  }},
  {{
    section: 'Integrations',
    icon: Plug,
    description: 'AI model suppliers and the tournament between them',
    items: [
{api}
    ],
  }},
"""
s=s[:a]+new+s[b:]
rep("""    section: 'People and safety',
    divider: 'Operations · sample data',
    icon: ShieldCheck,""","""    section: 'People and safety',
    chip: 'sample data',
    icon: ShieldCheck,""")
for sec in ["section: 'Content',\n    icon: ListChecks,","section: 'Money',\n    icon: BadgeDollarSign,","section: 'AI and platform',\n    icon: Bot,"]:
    rep(sec, sec+"\n    chip: 'sample data',")
open(p,'w').write(s)
