R = '/home/user/aureliamobile/.claude/worktrees/agent-aaab6a572fd4a5b70/'
def sub(path, old, new):
    p = R + path
    s = open(p).read()
    assert old in s, (path, old[:60])
    s = s.replace(old, new, 1)
    open(p, 'w').write(s)
row = "| AKP Insights | `/admin/akp-insights` | Sleep: what each AKP adds (modelled), AKPs per chapter across 5 media, AKP journey, causal network by chapter, AI Judge and synergies | **staging** | v1 |\n"
sub('docs/HANDOFF.md', row, row + "| AKP Explorer | `/admin/akp-explorer` | Whole catalogue as a filterable graph with snapshots, AKP Health Monitor, AKP Version History | **staging** | v1 |\n")
sub('docs/AI-KNOWLEDGE.md', "staging only: `uiV6`, `uiV7`, `personasV5`, `akpInsights`.", "staging only: `uiV6`, `uiV7`, `personasV5`, `akpInsights`, `akpExplorer`.")
k = "| AKP Insights (sleep) |"
s = open(R + 'docs/AI-KNOWLEDGE.md').read()
i = s.index(k)
j = s.index("\n", i) + 1
s = s[:j] + "| AKP health (AKP Explorer) | 8 checks: 2 good, 1 warning, 5 critical; orphans 383, media AKPs in no StateFlip or chapter 1,042 of 1,985, names over four words 1,022, duplicates in a dimension 4, no evidence 1,779, reviewed 0 of 4,024; cross-modality links 116 of 3,938 | `akpExplorer.ts` |\n" + s[j:]
open(R + 'docs/AI-KNOWLEDGE.md', 'w').write(s)
