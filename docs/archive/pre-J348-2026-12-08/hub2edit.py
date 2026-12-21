p='src/admin/data/elementVersions.ts'
s=open(p).read()
s=s.replace("""      { version: 'v4', date: '2026-12-08', uid: 'U224',""","""      { version: 'v5', date: '2026-12-08', uid: 'U225', change: 'Make it breathe: title, one line and seven task tiles (icon, colour, supplier count, planned default). Suppliers, the full supplier card, the function matrix and the tournament simulation open in one drawer; status and label notes behind the "i".' },
      { version: 'v4', date: '2026-12-08', uid: 'U224',""",1)
open(p,'w').write(s)
p='src/admin/data/pageHelp.ts'
s=open(p).read()
old=s[s.index("  '/admin/api-hub': {"):s.index("  '/admin/dictionary': {")]
new="""  '/admin/api-hub': {
    what: 'Every AI model supplier we price, per task (script, voice, music, image, video, analysis, embeddings), and the AI-model tournament (A47) that would pick between them, as a simulation.',
    how: ['Each tile is one task: its colour, how many suppliers, and the planned default. Tap a tile for its suppliers, then a supplier for its price, source, pipeline step and integration checklist.', '"Who uses what" shows which function uses each task as coloured dots; Matrix opens the table and each use in words.', 'Open simulation for the tournament: move the quality vs cost slider and the champions and costs change. The "i" explains the statuses and figure labels.'],
    note: 'No supplier is connected yet. Quality scores are assumptions; prices are list prices; costs are computed with the Cost report’s model.',
  },
"""
s=s.replace(old,new)
open(p,'w').write(s)
