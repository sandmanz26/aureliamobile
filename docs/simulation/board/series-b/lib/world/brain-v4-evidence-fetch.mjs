// Brain v4 evidence verification, step 1 (J472): fetch the record behind every source brain v2, v3 and v4 cite.
//
// PubMed (NCBI E-utilities: esearch by author and title words, then efetch for title, journal, year, publication types
// and the abstract) for journal sources; the official page for guidelines that are not in PubMed (NICE, NHS, the Lullaby
// Trust). Writes graph/brain-v4/evidence-fetched.json, which is committed: the build (brain-v4.mjs) never touches the
// network and reads that cache, and brain-v4-evidence.mjs records what a reader concluded from each record (verified,
// study type, population, delivery, dose, match to the app practice). Re-run by hand only:
//   node docs/simulation/board/series-b/lib/world/brain-v4-evidence-fetch.mjs
// It sends only the search words below (no personal data) and waits between calls (NCBI asks for at most 3 a second).
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
export const CACHE = resolve(HERE, '../../graph/brain-v4/evidence-fetched.json')

/** key → PubMed query (author and title words) or { url, keep: [phrases] } for an official page. */
export const QUERIES = {
  // brain v2 (J468)
  'aasm-2021': 'Edinger[au] AND behavioral psychological treatments chronic insomnia[ti] AND 2021[dp]',
  'aasm-2006': 'Morgenthaler T[au] AND insomnia[ti] AND practice parameters[ti] AND 2006[dp]',
  'kyle-2014': 'Kyle[au] AND sleep restriction therapy vigilance[ti] AND 2014[dp]',
  'wood-2009-sleep': 'Wood AM[au] AND gratitude sleep pre-sleep cognitions[ti]',
  'rusch-2019': 'Rusch HL[au] AND mindfulness meditation[ti] AND sleep quality[ti] AND 2019[dp]',
  'auger-2015': 'Auger RR[au] AND intrinsic circadian rhythm sleep-wake disorders[ti] AND 2015[dp]',
  'fincham-2023': 'Fincham[au] AND breathwork stress mental health meta-analysis[ti]',
  'balban-2023': 'Balban[au] AND brief structured respiration practices[ti]',
  'fincham-2024': 'Fincham[au] AND breathwork[ti] AND 2024[dp]',
  'zaccaro-2018': 'Zaccaro[au] AND breath-control slow breathing[ti]',
  'manzoni-2008': 'Manzoni GM[au] AND relaxation training[ti] AND anxiety[ti] AND 2008[dp]',
  'stetter-2002': 'Stetter[au] AND autogenic training meta-analysis[ti]',
  'goyal-2014': 'Goyal M[au] AND meditation programs[ti]',
  'hilton-2017': 'Hilton L[au] AND mindfulness meditation chronic pain[ti] AND 2017[dp]',
  'levin-2012': 'Levin ME[au] AND psychological flexibility model laboratory-based component studies[ti]',
  'mcgowan-2013': 'McGowan SK[au] AND stimulus control training worry[ti]',
  'borkovec-1983': 'Borkovec[au] AND stimulus control applications treatment worry[ti]',
  'hofmann-2012': { openalex: 'The efficacy of cognitive behavioral therapy: A review of meta-analyses', year: 2012 },
  'carpenter-2018': 'Carpenter JK[au] AND cognitive behavioral therapy anxiety related disorders placebo-controlled[ti]',
  'ekers-2014': 'Ekers D[au] AND sub group analysis[ti]',
  'nice-ng222': { url: 'https://www.nice.org.uk/guidance/ng222/chapter/Recommendations', keep: ['guided self-help', 'behavioural activation', 'group exercise', 'less severe depression'] },
  'cuijpers-pst-2018': 'Cuijpers P[au] AND problem-solving therapy adult depression updated meta-analysis[ti]',
  'bolier-2013': 'Bolier L[au] AND positive psychology[ti]',
  'cregg-2021': { openalex: 'Gratitude Interventions Effective Self-help', year: 2020 },
  'ferrari-2019': { openalex: 'Self-Compassion Interventions and Psychosocial Outcomes: a Meta-Analysis of RCTs', year: 2019 },
  'kirby-2017': 'Kirby JN[au] AND compassion[ti] AND meta-analysis[ti] AND 2017[dp]',
  'wood-2009-affirm': 'Wood JV[au] AND positive self-statements power peril[ti]',
  'noetel-2024': 'Noetel M[au] AND exercise depression network meta-analysis[ti]',
  'puetz-2006': 'Puetz TW[au] AND quantitative synthesis[ti]',
  'albulescu-2022': 'Albulescu P[au] AND micro-breaks[ti]',
  'knowles-2016': 'Knowles MM[au] AND attention training technique[ti] AND systematic review[ti]',
  'lim-2010': 'Lim J[au] AND Dinges[au] AND short-term sleep deprivation cognitive variables[ti]',
  'gollwitzer-2006': { openalex: 'Implementation Intentions and Goal Achievement: A Meta-analysis of Effects and Processes', year: 2006 },
  'sturm-2022': 'Sturm VE[au] AND awe walks[ti]',
  'masi-2011': 'Masi CM[au] AND interventions reduce loneliness[ti]',
  'wade-2014': 'Wade NG[au] AND forgiveness[ti] AND meta-analysis[ti]',
  'frattaroli-2006': 'Frattaroli J[au] AND experimental disclosure moderators[ti]',
  'valentine-2019': 'Valentine KE[au] AND hypnosis[ti] AND anxiety[ti]',
  'joyce-2015': 'Joyce J[au] AND Reiki[ti]',
  'nice-ng23': { url: 'https://www.nice.org.uk/guidance/ng23/chapter/Recommendations', keep: ['cognitive behavioural therapy', 'CBT', 'vasomotor', 'hot flushes', 'sleep problems', 'low mood'] },
  'currier-2008': 'Currier JM[au] AND psychotherapeutic interventions bereaved persons[ti]',
  'lieberman-2007': 'Lieberman MD[au] AND affect labeling disrupts amygdala[ti]',
  'hawkins-2008': 'Hawkins AJ[au] AND marriage relationship education[ti] AND 2008[dp]',
  'saini-2009': 'Saini M[au] AND psychological treatment of anger[ti]',
  'kuhfuss-2021': 'Kuhfuss[au] AND somatic experiencing[ti]',
  'ashar-2022': 'Ashar YK[au] AND pain reprocessing therapy[ti] AND 2022[dp]',
  'oppezzo-2014': 'Oppezzo M[au] AND walking creative thinking[ti]',
  'carrillo-2019': 'Carrillo A[au] AND best possible self[ti]',
  'hansen-2017': 'Hansen MM[au] AND shinrin-yoku[ti] AND 2017[dp]',
  'clond-2016': 'Clond M[au] AND emotional freedom techniques anxiety[ti]',
  'garcia-2019': 'Garcia-Argibay[au] AND binaural auditory beats[ti]',
  // brain v3 (J471)
  'nams-2023': '2023 nonhormone therapy position statement North American Menopause Society[ti]',
  'elkins-2013': 'Elkins GR[au] AND clinical hypnosis postmenopausal hot flashes randomized[ti] AND 2013[dp]',
  'santino-2020': 'Santino TA[au] AND breathing exercises[ti]',
  'dazzi-2014': 'Dazzi T[au] AND asking about suicide induce suicidal ideation[ti]',
  'kolasinski-2020': 'Kolasinski SL[au] AND osteoarthritis[ti] AND 2020[dp]',
  'williams-2020': 'Williams AC[au] AND psychological therapies management chronic pain excluding headache[ti] AND 2020[dp]',
  'zwart-1979': 'Zwart CA[au] AND stimulus control treatment sleep-onset insomnia[ti]',
  'martinginis-2018': 'Martin Ginis KA[au] AND spinal cord injury[ti] AND update[ti] AND new guideline[ti]',
  'stutz-2019': 'Stutz J[au] AND evening exercise[ti]',
  'poyatos-2017': 'Poyatos-Leon R[au] AND exercise-based interventions postpartum depression[ti]',
  'acog-804': 'Physical Activity and Exercise During Pregnancy and the Postpartum Period[ti] AND 2020[dp]',
  'nhs-safer-sleep': { url: 'https://www.lullabytrust.org.uk/safer-sleep-advice/', keep: ['sofa', 'armchair', 'clear, flat, separate', 'separate sleep space', 'fall asleep'] },
  'morgenthaler-2007': 'Morgenthaler TI[au] AND practice parameters circadian rhythm sleep disorders[ti] AND 2007[dp]',
  'nice-cg192': { url: 'https://www.nice.org.uk/guidance/cg192/chapter/Recommendations', keep: ['facilitated self-help', 'self-help', 'physical activity', 'postnatal', 'mild to moderate depression'] },
  'mccurry-2016': 'McCurry SM[au] AND telephone-based cognitive behavioral therapy insomnia vasomotor[ti]',
  'stroebe-1999': 'Stroebe M[au] AND dual process model[ti] AND 1999[dp]',
  // brain v4 (J472): sources for the proposed practices
  'davies-1986': 'Davies R[au] AND countercontrol treatment sleep-maintenance insomnia age[ti]',
  'ruggiero-2014': 'Ruggiero JS[au] AND napping sleepiness night-shift workers[ti]',
  'boivin-2002': 'Boivin DB[au] AND night[ti] AND light[ti] AND 2002[dp]',
  'dennis-2009': 'Dennis CL[au] AND peer support[ti] AND postnatal depression[ti] AND 2009[dp]',
  'lee-2018-anger': 'Lee AH[au] AND anger[ti] AND aggression[ti] AND 2018[dp]',
  'lichtenthal-2010': 'Lichtenthal WG[au] AND directed written disclosure grief[ti]',
  'guy-2019': 'Guy L[au] AND pacing learned strategy chronic pain systematic review[ti]',
  'kahlon-2021': 'Kahlon MK[au] AND loneliness[ti]',
  'elkins-2025': 'hypnosis[ti] AND (hot flashes[ti] OR hot flushes[ti] OR vasomotor[ti]) AND (self-administered[tiab] OR audio[tiab] OR self-hypnosis[tiab] OR digital[tiab]) AND randomized[tiab]',
  'ayers-2012': 'Ayers B[au] AND cognitive behaviour therapy menopausal hot flushes night sweats MENOS 2[ti]',
  'mccullough-2006': 'McCullough ME[au] AND writing benefits transgression forgiveness[ti]',
  'sio-2009': 'Sio UN[au] AND Ormerod TC[au] AND incubation[ti]',
  'randolph-2017': 'Randolph DD[au] AND stair[ti]',
  'sexton-2019': 'Sexton BP[au] AND seated exercise older adults[ti]',
  'karyotaki-2021': 'Karyotaki E[au] AND internet-based cognitive behavioral therapy for depression[ti] AND 2021[dp]',
  'pauley-2023': 'Pauley D[au] AND digital interventions anxiety disorders[ti]',
  'gal-2021': 'Gal E[au] AND mindfulness meditation apps[ti]',
  'zachariae-2016': 'Zachariae R[au] AND insomnia[ti] AND 2016[dp]',
  'nice-ng193': { url: 'https://www.nice.org.uk/guidance/ng193/chapter/Recommendations', keep: ['exercise programme', 'acceptance and commitment therapy', 'cognitive behavioural therapy', 'chronic primary pain'] },
}

const EUTILS = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const strip = (s) => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ').trim()
const tag = (xml, t) => [...xml.matchAll(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'g'))].map((m) => strip(m[1]))

async function pubmed(term) {
  const s = await (await fetch(`${EUTILS}/esearch.fcgi?db=pubmed&retmode=json&retmax=3&term=${encodeURIComponent(term)}`)).json()
  const ids = s.esearchresult?.idlist ?? []
  if (!ids.length) return { found: false, term }
  await sleep(400)
  const xml = await (await fetch(`${EUTILS}/efetch.fcgi?db=pubmed&retmode=xml&id=${ids[0]}`)).text()
  return {
    found: true, term, pmid: ids[0], others: ids.slice(1), title: tag(xml, 'ArticleTitle')[0] ?? '', journal: tag(xml, 'Title')[0] ?? '',
    year: (xml.match(/<PubDate>[\s\S]*?<Year>(\d{4})<\/Year>/) ?? [])[1] ?? (xml.match(/<MedlineDate>(\d{4})/) ?? [])[1] ?? '',
    pubTypes: tag(xml, 'PublicationType'), abstract: tag(xml, 'AbstractText').join(' ').slice(0, 2400),
  }
}

async function openalex({ openalex: q, year }) {
  const j = await (await fetch(`https://api.openalex.org/works?per-page=1&filter=title.search:${encodeURIComponent(q.replace(/[,:?]/g, ' '))}${year ? `,publication_year:${year}` : ''}&select=id,doi,title,publication_year,type,primary_location,abstract_inverted_index`)).json()
  const w = j.results?.[0]
  if (!w) return { found: false, term: q }
  const inv = w.abstract_inverted_index ?? {}
  const words = []
  for (const [word, pos] of Object.entries(inv)) for (const i of pos) words[i] = word
  return { found: true, term: q, openalex: w.id, doi: w.doi, title: w.title, journal: w.primary_location?.source?.display_name ?? '', year: String(w.publication_year ?? ''), pubTypes: [w.type], abstract: words.filter(Boolean).join(' ').slice(0, 2400) }
}

async function page({ url, keep }) {
  const html = await (await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0 (evidence check)' } })).text()
  const text = strip(html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' '))
  const title = strip((html.match(/<title>([\s\S]*?)<\/title>/) ?? [])[1])
  const snippets = keep.map((k) => { const i = text.toLowerCase().indexOf(k.toLowerCase()); return { phrase: k, found: i >= 0, around: i >= 0 ? text.slice(Math.max(0, i - 220), i + 280) : '' } })
  return { found: snippets.some((s) => s.found), url, title, snippets }
}

const isMain = process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href
if (isMain) {
  const only = process.argv.slice(2)
  const { existsSync, readFileSync } = await import('node:fs')
  const out = only.length && existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, 'utf8')).records : {}
  for (const [key, q] of Object.entries(QUERIES)) {
    if (only.length && !only.includes(key)) continue
    try { out[key] = typeof q === 'string' ? await pubmed(q) : q.openalex ? await openalex(q) : await page(q) } catch (e) { out[key] = { found: false, error: String(e.message ?? e) } }
    console.log(key, out[key].found ? (out[key].pmid ?? out[key].title) : 'NOT FOUND')
    await sleep(450)
  }
  mkdirSync(dirname(CACHE), { recursive: true })
  writeFileSync(CACHE, `${JSON.stringify({ note: 'Fetched by brain-v4-evidence-fetch.mjs (J472) from PubMed E-utilities and official guideline pages; the build reads this cache and never the network.', fetched: new Date().toISOString().slice(0, 10), records: Object.fromEntries(Object.keys(QUERIES).filter((k) => out[k]).map((k) => [k, out[k]])) }, null, 1)}\n`)
}
