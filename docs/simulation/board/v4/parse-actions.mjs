// Parses the business owner's two action lists (pdftotext -layout output, kept beside this file)
// into bo-actions.json: id, chapter, stage, window, action, rationale, uiux (the UI/UX list's line for the same id).
//   node docs/simulation/board/v4/parse-actions.mjs
import { readFileSync, writeFileSync } from 'node:fs'
const here = new URL('.', import.meta.url)
function parse(file) {
  const lines = readFileSync(new URL(file, here), 'utf8').split('\n')
  const rows = [], chapters = {}
  let cur = null, col2 = 0, col3 = 0, chap = 0
  for (const l of lines) {
    const ch = l.match(/Chapter (\d+)\s*[:—–-]\s*(.*?)\s*\(Actions/)
    if (ch) { chap = +ch[1]; chapters[chap] = ch[2].trim(); cur = null; continue }
    const m = l.match(/^(\s*)(\d{3})(\s{2,})(Before|After) Chat(\s{2,})(.*?)(\s{2,})(\S.*)$/)
    if (m) {
      col2 = l.indexOf(m[6], m[1].length + 3 + m[3].length + 11)
      col3 = l.lastIndexOf(m[8])
      cur = { id: m[2], chapter: chap, window: m[4], a: [m[6]], r: [m[8]] }
      rows.push(cur); continue
    }
    if (!cur || !l.trim() || /Page \d of|^\s*#\s+Window|^Stage|aurelia\.care/.test(l)) { if (/^Stage|Page \d of/.test(l)) cur = null; continue }
    const left = l.slice(0, col3).trim(), right = l.slice(col3).trim()
    if (l.search(/\S/) < col2 - 4) { cur = null; continue }
    if (left) cur.a.push(left)
    if (right) cur.r.push(right)
  }
  return { rows: rows.map((x) => ({ ...x, a: x.a.join(' ').replace(/\s+/g, ' '), r: x.r.join(' ').replace(/\s+/g, ' ') })), chapters }
}
const A = parse('bo-actions.txt'), U = parse('bo-uiux.txt')
const stageOf = (c) => (c <= 7 ? 'Mood' : c <= 14 ? 'Habit' : 'Skill')
// Two layout breaks the column split cannot read, fixed by hand from the PDF text (see the .txt lines 400 and 405).
const FIX = { '099': { action: 'Affirm the Bad Sleep → Good Sleep StateFlip and owned skills', rationale: 'Reinforces lasting agency and progress' } }
const FIXU = { '099': 'AI Chat surfaces verified StateFlip card (Bad → Good Sleep)' }
const clean = (s) => s.replace(/(\w)- (\w)/g, '$1-$2')
const out = A.rows.map((x) => {
  const u = U.rows.find((y) => y.id === x.id)
  return { id: x.id, chapter: x.chapter, chapterTitle: A.chapters[x.chapter], stage: stageOf(x.chapter), window: x.window, action: clean(FIX[x.id]?.action ?? x.a), rationale: FIX[x.id]?.rationale ?? x.r, uiux: FIXU[x.id] ?? (u ? clean(u.a) : null), uiuxPurpose: u ? u.r : null }
})
writeFileSync(new URL('bo-actions.json', here), JSON.stringify(out, null, 1) + '\n')
console.log(out.length, 'actions;', U.rows.length, 'ui/ux rows')
