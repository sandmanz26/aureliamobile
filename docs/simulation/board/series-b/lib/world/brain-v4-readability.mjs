// Brain v4 readability (J472): a deterministic Flesch-Kincaid grade level, so "grade 6–8" is measured, not guessed.
// FK grade = 0.39 × (words ÷ sentences) + 11.8 × (syllables ÷ words) − 15.59. Syllables by a fixed vowel-group rule
// (silent final e, -es and -ed dropped, at least one a word); numbers count as one syllable. Sentences end at . ! ? … : ;
// and at the numbered steps of a literal line ("1. … 2. …"). The same function scores the lines before and after.

export function syllables(word) {
  let w = String(word).toLowerCase().replace(/[^a-z]/g, '')
  if (!w) return 0
  if (w.length <= 3) return 1
  w = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '')
  const m = w.match(/[aeiouy]{1,2}/g)
  return Math.max(1, m ? m.length : 1)
}
const words = (t) => String(t).replace(/\b\d+\.\s/g, ' ').split(/\s+/).filter((w) => /[a-z0-9]/i.test(w))
const sentences = (t) => String(t).replace(/\b\d+\.\s/g, '. ').split(/(?<=[.!?…:;])\s+/).filter((s) => /[a-z]/i.test(s))
export function fk(text) {
  const W = words(text)
  if (!W.length) return 0
  const S = Math.max(1, sentences(text).length)
  const syl = W.reduce((s, w) => s + (/^\d+$/.test(w) ? 1 : syllables(w)), 0)
  return Math.round((0.39 * (W.length / S) + 11.8 * (syl / W.length) - 15.59) * 10) / 10
}
export const maxSentenceWords = (text) => Math.max(0, ...sentences(text).map((s) => words(s).length))
export function summary(lines) {
  const g = lines.map(fk).sort((a, b) => a - b)
  if (!g.length) return { n: 0 }
  const mean = Math.round((g.reduce((a, b) => a + b, 0) / g.length) * 10) / 10
  return { n: g.length, mean, median: g[g.length >> 1], max: g[g.length - 1], over8: g.filter((x) => x > 8).length, within: g.filter((x) => x <= 8).length }
}
