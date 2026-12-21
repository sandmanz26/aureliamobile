import re
p='/home/user/aureliamobile/.claude/worktrees/agent-a71e6ea8bca9ea4a2/src/admin/data/v10Features.ts'
s=open(p).read()
W={'onboarding':(8,8),'wait':(8,37),'help':(8,50),'create':(1007,1053),'chat':(93,80),'player':(8,33),'settings':(18,104),'session':(137,155),'progress':(118,117),'me':(23,19)}
for k,(b,a) in W.items():
    s,n=re.subn(r"(\{ id: '%s',.*?before: )\d+(, after: )\d+"%k, lambda m: f"{m.group(1)}{b}{m.group(2)}{a}", s)
    assert n==1,k
s=s.replace("// Visible words per screen at 402px, v9 → v10, measured in the browser on a\n// local staging build (10 Dec 2026).","// Visible words per screen at 402px (whole page; staging bar and tab bar not\n// counted), v9 → v10, measured in the browser on a local staging build (10 Dec\n// 2026). Wait and Route to care are new screens; their before is the v9\n// onboarding step they follow.")
open(p,'w').write(s)
