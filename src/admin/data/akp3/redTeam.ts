/**
 * The red-team roast of AKP proposal 2.1 (U223, J312), as data, so the AKP 3.0
 * page and docs/research/akp-red-team.md say the same thing. Every count is
 * checked against the live data by redTeam.test.ts.
 */

export type Severity = 'critical' | 'high' | 'medium' | 'low'
export const SEVERITY_LABEL: Record<Severity, string> = { critical: 'Critical', high: 'High', medium: 'Medium', low: 'Low' }

export type Angle = 'AI engineer' | 'Wellness and clinical' | 'Product' | 'Data and analyst' | 'Business and marketing' | 'Skeptical investor'

export interface Finding {
  id: string
  angle: Angle
  severity: Severity
  title: string
  evidence: string
  fix: string
}

/** Ordered by severity, then by how much of the catalogue it touches. The first ten are the top ten. */
export const FINDINGS: Finding[] = [
  {
    id: 'RT01', angle: 'Wellness and clinical', severity: 'critical',
    title: 'No AKP cites a study, yet 2,279 look “evidenced”',
    evidence: '0 of 4,058 AKPs name a published source (author and year, DOI or PubMed id). The “signal” field is filled on 2,279 AKPs but holds only 253 different texts, one repeated 400 times: it is a measurement plan, not evidence. The Explorer’s “1,779 without evidence” check implies the other 2,279 have some.',
    fix: 'An evidence field with three levels, by what the AKP carries: evidence-backed 0, practice-based 1,589 (his workbooks), draft 2,469 (ours). “Signal” is called a measure plan.',
  },
  {
    id: 'RT02', angle: 'Data and analyst', severity: 'critical',
    title: 'Nothing is reviewed and 61% is drafted by us',
    evidence: '0 of 4,024 live AKPs reviewed or approved (34 more are superseded). 2,469 of 4,058 were drafted by us from briefs.',
    fix: 'A review field and workflow: unreviewed → reviewed (with a claim check) → approved → retired. Review starts with the 1,549 core AKPs, not all 4,058.',
  },
  {
    id: 'RT03', angle: 'Product', severity: 'critical',
    title: 'Only 20 AKPs are used by a planned chapter',
    evidence: 'The sleep chapter plan uses 20 AKPs; no other StateFlip has AKPs per chapter. 1,568 AKPs “serve a StateFlip”, but those links are matched on words in the name, not chosen.',
    fix: 'A core set re-derived from use: the 20 in chapters, the 625 StateFlip route AKPs (goal, steps, check-in marker), the 599 workbook AKPs that are wired in, 285 that complete every StateFlip’s chapter kit and a floor of 20 for Business. 1,549 core, and all 125 StateFlips can fill a script, voice, music and image slot from it.',
  },
  {
    id: 'RT04', angle: 'AI engineer', severity: 'high',
    title: 'Too many candidates per chapter slot for a model to choose from',
    evidence: 'One chapter slot chooses among 1,147 Wellness script AKPs, 173 music, 138 image, 114 voice. A prompt cannot hold them and a model picks by name, so redundant names compete.',
    fix: 'The selector reads the core first: script 302, image 120, music 107, voice 105. Extended is the fallback; dormant is never offered.',
  },
  {
    id: 'RT05', angle: 'AI engineer', severity: 'high',
    title: 'Ids are not stable',
    evidence: 'Universal ids are numbered in catalogue order, so one inserted AKP renumbers everything after it. Under naming v2, 2,642 of 4,058 ids change from 2.1.',
    fix: 'The 3.0 ids are frozen: a test pins a fingerprint of the whole id and name map. A new AKP takes the next free number in its prefix. The 2.1 id and the sheet id stay as fields.',
  },
  {
    id: 'RT06', angle: 'Data and analyst', severity: 'high',
    title: 'A quarter of the catalogue is connected to nothing',
    evidence: '383 orphans (no link in or out) and 1,042 media AKPs that no StateFlip or chapter uses; with the 34 superseded drafts, 1,094 different AKPs.',
    fix: 'Marked dormant, not deleted: 34 superseded, 677 unused media and 264 orphans with no close match (retired). The other 119 orphans are mapped by meaning to a StateFlip or sub-branch, each with its score, and kept as extended. Dormant AKPs stay searchable and come back when something links to them.',
  },
  {
    id: 'RT07', angle: 'Data and analyst', severity: 'high',
    title: 'Names break the owner’s own rules',
    evidence: '2,601 names break at least one rule: 1,022 over four words, 1,644 Title Case, 628 with symbols (→, ×, ·), 47 abbreviations, 23 duplicates in a dimension.',
    fix: 'Naming v2 adopted: all 4,058 names pass every rule; the old name is kept on each of the 2,601 changed.',
  },
  {
    id: 'RT08', angle: 'Business and marketing', severity: 'high',
    title: 'Two of the 18 Business dimensions are empty, and Business is all ours',
    evidence: 'Buyer states and Business story & voice hold 0 Business AKPs; their material is in his Brand workbook (30 and 10 rows). All 304 Business AKPs are drafted by us and none feeds a chapter.',
    fix: '16 Business dimensions; the two empty ones fold into Brand (Goals and Script), where the rows already are. Business keeps 20 core AKPs by the function floor, stated as such.',
  },
  {
    id: 'RT09', angle: 'Business and marketing', severity: 'medium',
    title: 'Brand vs Marketing is still open',
    evidence: 'His 1 Dec answer asks for a separate Marketing function; his 2 Dec message says four functions plus Analysis. 30 Marketing mechanics sit inside Brand as MK- ids.',
    fix: 'The default applied: four functions plus Analysis, Marketing a named group inside Brand (30 MK- AKPs). It is a grouping, so his other answer changes no data.',
  },
  {
    id: 'RT10', angle: 'Data and analyst', severity: 'medium',
    title: 'False precision in AKP Insights',
    evidence: 'Points per AKP are a modelled split (an assumed 36–46% to the lead script AKP) but were shown to two decimals, which reads as measured.',
    fix: 'With 3.0, points show to one decimal and stay labelled as modelled until real check-ins exist.',
  },
  {
    id: 'RT11', angle: 'Product', severity: 'medium',
    title: '“Layer” means two things',
    evidence: 'An AKP’s depth (Outcome → Skill) and a chapter’s stage (Mood, Habit, Skill) are both called layer; “Stage” is taken by the compute stages.',
    fix: 'A chapter’s stage is a Phase (VOC-1 default). Layer is only the AKP depth.',
  },
  {
    id: 'RT12', angle: 'Skeptical investor', severity: 'medium',
    title: '4,058 is a count, not an asset',
    evidence: 'Of 4,058, 20 are used by a chapter, 0 are reviewed and 0 cite a study. The Foundation 1,000 was a fixed rule; 968 of it lands in the 3.0 core, 16 in extended, 16 in dormant.',
    fix: 'Lead with the core (1,549) and what it can do (every StateFlip can build a chapter). The total stays as a catalogue size, never as a quality claim.',
  },
  {
    id: 'RT13', angle: 'AI engineer', severity: 'low',
    title: 'Five levels deep',
    evidence: 'Function → dimension → layer → sub-branch → AKP. Wellness Script alone holds 1,147 AKPs.',
    fix: 'Kept as the browse tree; the selector filters on function, media and tier, not the tree path. The id carries the first four levels.',
  },
  {
    id: 'RT14', angle: 'Wellness and clinical', severity: 'low',
    title: 'Clinical words without a safety field',
    evidence: '39 AKPs use words like therapy, treat or heal (mostly method names such as Compassion-Focused Therapy); none is in the core. No AKP has a contraindication field.',
    fix: 'The claim check is part of “reviewed”: no cure or treatment promise to a user, a safety note where a technique needs one.',
  },
]

/** 2.1 → 3.0, like for like. */
export const CHANGES: { what: string; before: string; after: string }[] = [
  { what: 'Names that break a naming rule', before: '2,601', after: '0' },
  { what: 'Ids pinned against renumbering', before: 'No', after: 'Yes (2,642 changed once)' },
  { what: 'AKPs offered to the selector', before: '4,024', after: '3,083 (1,549 core first)' },
  { what: 'Script AKPs per chapter slot', before: '1,147', after: '302 core' },
  { what: 'AKPs marked dormant', before: '0', after: '975' },
  { what: 'Business dimensions (empty)', before: '18 (2)', after: '16 (0)' },
  { what: 'AKPs citing a study', before: 'Not stated', after: '0, stated' },
  { what: 'AKPs reviewed', before: '0', after: '0, with a workflow' },
]
