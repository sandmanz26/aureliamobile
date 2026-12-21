import sys
p = sys.argv[1] + '/docs/HANDOFF-AI-2026-12-09.md'
s = open(p).read()
R = [
 ("is AKP backend readiness, 84), StateFlip", "is AKP backend readiness, 95 since U240, was 84), StateFlip"),
 ("the score is their plain mean: **84**, which is the", "the score is their plain mean: **95** since U240 (was 84), which is the"),
 ("| No orphans (383 orphans) | 91 |", "| No orphans (0 left: 119 mapped, 264 retired) | 100 (was 91) |"),
 ("| Exportable JSON contract | 0 |", "| Exportable JSON contract | 100 (was 0) |"),
 ("""**Levers** are engineering steps: add the **JSON export and its schema (+10)**,
add **chapter plans (+5)**, **map the 383 orphans to a StateFlip or sub-branch,
or retire them (+1)**. When the export and schema exist, flip `AKP_CONTRACT`
(`jsonExport`, `jsonSchema`) and append a `READINESS_HISTORY` entry.""",
 """**Levers** are engineering steps. Since U240 the JSON export and its schema
exist (`npm run build:akp-export`, `public/data/akp3.json` + `akp3.schema.json`,
`AKP_CONTRACT` on) and the 383 orphans are mapped by meaning (119, score kept,
`mappedBy: 'similarity'`) or retired (264). The one lever left is **chapter plans
(+5)**."""),
 ("**extended 1,415**, **dormant 1,094** (superseded 34,\n  orphan 383, unused media 677).", "**extended 1,534** (1,415 + 119 former orphans mapped by\n  meaning, U240), **dormant 975** (superseded 34, retired orphans 264, unused\n  media 677; before U240: extended 1,415, dormant 1,094 with 383 orphans)."),
 ("levers): (a) the JSON export contract and its schema (+10 readiness); (b)\norphan mapping via embeddings (383 orphans, +1); (c)", "levers): (a) the JSON export contract and its schema (done, U240); (b)\norphan mapping (done, U240, by TF-IDF meaning, not embeddings: 119 mapped, 264 retired); (c)"),
 ("AKP changelog. Items (a) and (e) move the readiness number;", "AKP changelog. Item (e) is the one left that moves the readiness number;"),
]
for a, b in R:
    assert a in s, a[:40]
    s = s.replace(a, b)
open(p, 'w').write(s)
