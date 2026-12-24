// Brain v5 evidence verification, step 1 (J501): fetch the record behind every NEW source, for the practices and for
// persona set v3. Same rules as brain v4 (brain-v4-evidence-fetch.mjs, frozen): PubMed by id, or the official page; the
// build reads the committed cache, never the network. Search words only are sent; nothing about the project.
//   node docs/simulation/board/series-b/lib/world/brain-v5-evidence-fetch.mjs [key ...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
export const CACHE = resolve(dirname(fileURLToPath(import.meta.url)), '../../graph/brain-v5/evidence-fetched.json')

/** key: PubMed id, or { url, keep: phrases that must be found on the page }. */
export const QUERIES = {
  // practices
  'kjaervik-2024': 38518585, 'joubert-2023': 37595354, 'furukawa-2024': 38231522, 'zuelke-2021': 34889769, 'web-grief-2025': 40057748,
  'loneliness-digital-2025': 40698012, 'manco-2021': 33626890, 'diniz-2023': 37585888, 'walking-2024': 39045858, 'farias-2020': 32820538,
  'karyotaki-harm-2018': 29540243, 'zainal-2023': 37578065, 'induction-ef-2025': 42993403, 'ssi-umbrella-2025': 39874601, 'ourrelationship-2023': 37674656,
  'iba-2023': 37227760, 'apps-176-2024': 38214614, 'mindfulness-apps-2024': 38056219, 'savoring-2026': 41797412, 'menos-work-2018': 29315132,
  'wakelin-2022': 33749936, 'han-kim-2023': 37362192, 'selfcomp-mothers-2021': 33063321, 'brief-mindfulness-2018': 29939051,
  'psychosis-meditation-2019': 31668156, 'relaxation-panic-1988': 3148637, 'bipolar-sleep-2013': 23820830, 'writing-2023': 37434395,
  'nice-ng222-monitoring': { url: 'https://www.nice.org.uk/guidance/ng222/chapter/Recommendations', keep: ['arrange a further assessment, normally within 2 to 4 weeks', 'make contact (with repeated attempts if necessary)'] },
  // people
  'jabir-2024': 38412023, 'williams-2021': 33656451, 'rintala-2019': 30394762, 'ema-missing-2022': 36372127, 'attrition-mindfulness-2023': 37862854,
  'de-bloom-2009': 19096200, 'de-bloom-short-2012': 22213478, 'retreats-2018': 29316909, 'seidler-2016': 27664823, 'caregivers-2022': 35633789, 'older-digital-2024': 39491881,
  'returning-users-2018': { url: 'https://arxiv.org/abs/1802.08972', keep: ['over 75% of users return and re-engage'] },
  'never-walk-away-2026': { url: 'https://arxiv.org/abs/2606.20708', keep: ['disengagement deficit', 'halving expressed resistance'] },
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(+d)).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim()
const tag = (xml, t) => [...xml.matchAll(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'g'))].map((m) => strip(m[1]))

async function pubmed(pmid) {
  const xml = await (await fetch(`https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id=${pmid}`)).text()
  const title = tag(xml, 'ArticleTitle')[0]
  if (!title) return { found: false, pmid: String(pmid) }
  return { found: true, pmid: String(pmid), title, journal: tag(xml, 'Title')[0] ?? '', year: (xml.match(/<JournalIssue[\s\S]*?<Year>(\d{4})<\/Year>/) ?? [])[1] ?? '', pubTypes: tag(xml, 'PublicationType'), abstract: tag(xml, 'AbstractText').join(' ').slice(0, 5000) }
}
async function page({ url, keep }) {
  const text = strip((await (await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (evidence check)' } })).text()).replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' '))
  const snippets = keep.map((k) => { const i = text.toLowerCase().indexOf(k.toLowerCase()); return { phrase: k, found: i >= 0, around: i >= 0 ? text.slice(Math.max(0, i - 220), i + 280) : '' } })
  return { found: snippets.some((s) => s.found), url, title: '', snippets }
}
if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  const only = process.argv.slice(2)
  const out = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')).records : {}
  for (const [k, q] of Object.entries(QUERIES)) {
    if (only.length ? !only.includes(k) : out[k]?.found) continue
    for (let a = 0; a < 3; a++) { try { out[k] = typeof q === 'number' ? await pubmed(q) : await page(q); if (out[k].found) break } catch (e) { out[k] = { found: false, error: String(e.message ?? e) } } await sleep(900) }
    console.log(k, out[k].found ? `${out[k].year ?? ''} ${out[k].title || out[k].url}` : 'NOT FOUND')
    await sleep(400)
  }
  mkdirSync(dirname(CACHE), { recursive: true })
  writeFileSync(CACHE, `${JSON.stringify({ note: 'Fetched by brain-v5-evidence-fetch.mjs (J501) from PubMed and official pages; builds read this cache and never the network.', fetched: new Date().toISOString().slice(0, 10), records: Object.fromEntries(Object.keys(QUERIES).filter((k) => out[k]).map((k) => [k, out[k]])) }, null, 1)}\n`)
}
