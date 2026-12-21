import sys
root = sys.argv[1]
p = root + '/src/components/wellness/ProgressInsightsV9.tsx'
s = open(p).read()
chart = open(sys.argv[2]).read().rstrip()
s = s.replace("@@CHART@@", chart)
a = s.index("function DeltaText")
b = s.index("/** Diagonal hatching")
s = s[:a] + s[b:]
s = s.replace("""import { ArrowDownRight, ArrowUpRight, ChevronRight, Sparkles } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
""", """import { ArrowDownRight, ArrowUpRight, ChevronRight, Sparkles, X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { createPortal } from 'react-dom'
""")
s = s.replace("type FlipProgressV9, type ProgressV9", "type ChapterV9, type FlipProgressV9, type ProgressV9")
s = s.replace("import { MOOD_FACES } from", "import { MOOD_FACES, MOOD_LABELS } from")
s = s.replace("function Delta({ value, suffix }: { value: number; suffix: string }) {",
              "function Delta({ value, suffix, small = false }: { value: number; suffix: string; small?: boolean }) {")
s = s.replace("className={`flex items-center gap-4 rounded-full px-10 py-4 text-[13px] font-semibold",
              "className={`flex shrink-0 items-center gap-4 rounded-full font-semibold ${small ? 'px-8 py-2 text-[12px]' : 'px-10 py-4 text-[13px]'}")
s = s.replace(""" * made simple): one headline with a weekly delta pill, the state shifts as
 * rows with a bar each, a chart of how you feel by chapter (solid past, dashed
 * forecast inside a likely range, chapter markers, a legend) and "What helped\"""",
""" * made simple): one headline with a weekly delta pill, the state shifts as a
 * grid of ring tiles (U250), one block per chapter (done solid, now ringed,
 * forecast hatched to the goal; each opens its detail) and "What helped\"""")
open(p, 'w').write(s)
