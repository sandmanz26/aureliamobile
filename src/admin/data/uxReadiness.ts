import { FIRST_QUESTIONS } from './firstChapter'

/**
 * UX readiness of the current design, v11 (v10's screens plus src/v11; first built for v10 in U263, J352). Admin → Dashboard.
 *
 * Every number is read from the code or from a recorded measurement, never
 * typed in as a score:
 *
 * - Words per screen: measured in Chromium at 402px with document.body.innerText
 *   (docs/research/v10-approved-features.md, "Words on screen"), against the
 *   same screen on v9, the simplicity target. A new screen's target is ours.
 * - Everything else: a static scan of the v10 screen sources (src/v10/*.tsx,
 *   read raw at build time): one primary action, icon-only buttons without a
 *   label, clickable non-buttons, sheets without dialog semantics, Escape or
 *   focus handling, radios whose aria-checked never changes, tap targets under
 *   44px without .u-tap, fixed widths wider than a 402px phone, empty / loading
 *   / error states where the screen reads stored data, and jargon in the copy.
 * - Steps and taps to the first session: FIRST_QUESTIONS plus the screens
 *   around them.
 *
 * What a static scan cannot see is listed as not measured, never guessed:
 * the rendered layout at 402px (jsdom has no layout; the screenshots are the
 * check), colour contrast, screen-reader order and real task time.
 */

// The current design is v11: its own screens (src/v11) are scanned beside the v10 screens it keeps.
export const SOURCES = import.meta.glob(['../../v10/*.tsx', '!../../v10/*.test.tsx', '../../v11/*.tsx', '!../../v11/*.test.tsx'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>
export const sourceOf = (file: string) => SOURCES[`../../v10/${file}`] ?? SOURCES[`../../v11/${file}`] ?? ''

/* ---------------------------------------------------------- The scan */

export type IssueKind = 'icon-button' | 'click-div' | 'sheet-dialog' | 'sheet-escape' | 'sheet-focus' | 'radio-state' | 'small-target' | 'overflow' | 'states' | 'jargon' | 'primary'
export const ISSUE_LABEL: Record<IssueKind, string> = {
  'icon-button': 'Icon-only button without a label',
  'click-div': 'Clickable element that is not a button or link',
  'sheet-dialog': 'Sheet without dialog semantics (role="dialog", aria-modal)',
  'sheet-escape': 'Sheet that Escape does not close',
  'sheet-focus': 'Sheet that does not move focus into itself',
  'radio-state': 'Radio whose aria-checked never changes',
  'small-target': 'Tap target under 44px without .u-tap',
  overflow: 'Fixed width wider than a 402px phone',
  states: 'Reads stored data without an empty, loading or error state',
  jargon: 'Jargon in the copy',
  primary: 'More than one primary action',
}
export const SEVERITY: Record<IssueKind, 1 | 2 | 3> = { 'icon-button': 3, 'click-div': 3, 'sheet-dialog': 3, 'sheet-focus': 2, 'sheet-escape': 2, 'radio-state': 2, 'small-target': 2, overflow: 3, states: 1, jargon: 1, primary: 1 }

export interface Issue { kind: IssueKind; file: string; line: number; detail: string }

/** Words a person would not use about their own wellbeing (ours). */
export const JARGON = ['StateFlip', 'AKP', 'dose', 'contraindication', 'preset', 'P50', 'P95', 'cohort', 'ISI', 'protocol', 'modality', 'biomarker', 'HRV', 'titrat', 'metric']

export interface Scan {
  file: string
  copyWords: number
  primaries: number
  buttons: number
  labelled: number
  sheets: number
  readsData: boolean
  /** The states this screen needs (empty and error for a synchronous read, loading too for an async one). */
  required: ('empty' | 'loading' | 'error')[]
  states: { empty: boolean; loading: boolean; error: boolean }
  jargon: string[]
  issues: Issue[]
}

const lineAt = (src: string, i: number) => src.slice(0, i).split('\n').length

/** Copy: JSX text nodes and capitalised string literals with a space (a heuristic, stated). */
export function copyOf(src: string): string[] {
  const out: string[] = []
  const body = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  for (const m of body.matchAll(/>([^<>{}]*[A-Za-z][^<>{}]*)</g)) {
    const t = m[1].trim()
    if (t && !/^[\w.]+\s*=>/.test(t) && !/[;=]/.test(t)) out.push(t)
  }
  for (const m of body.matchAll(/(['`])([A-Z][^'`\n]*?\s[^'`\n]*?)\1/g)) {
    const t = m[2]
    if (!/className|\$\{|^[A-Z][a-z]+\.[a-z]/.test(t) && !/\b(flex|px-|text-|bg-|rounded|items-|gap-)/.test(t)) out.push(t)
  }
  return out
}
const words = (xs: string[]) => xs.reduce((t, x) => t + x.split(/\s+/).filter((w) => /[A-Za-z0-9]/.test(w)).length, 0)

export function scanSource(file: string, src: string): Scan {
  const issues: Issue[] = []
  const add = (kind: IssueKind, i: number, detail: string) => issues.push({ kind, file, line: lineAt(src, i), detail })

  // Buttons: label from text, aria-label or aria-labelledby.
  let buttons = 0
  let labelled = 0
  for (const m of src.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)) {
    buttons++
    const attrs = m[1]
    const text = m[2].replace(/<[^>]+>/g, ' ').replace(/\{[^}]*\}/g, ' x ').trim()
    const hasLabel = /aria-label(ledby)?=/.test(attrs) || /[A-Za-z0-9]/.test(text)
    if (hasLabel) labelled++
    else add('icon-button', m.index!, 'No text and no aria-label')
    const size = /\b(?:size|h)-(\d+)\b/.exec(attrs)
    if (size && Number(size[1]) < 44 && !/u-tap/.test(attrs)) add('small-target', m.index!, `${size[0]} (${size[1]}px)`)
    if (/aria-checked=\{false\}|aria-checked="false"/.test(attrs)) add('radio-state', m.index!, 'aria-checked is always false')
  }
  for (const m of src.matchAll(/<(div|span|li|section|p|img)\b[^>]*\bonClick=/g)) {
    if (!/role=/.test(m[0])) add('click-div', m.index!, `<${m[1]} onClick> without a role`)
  }

  // Sheets: anything portalled that is fixed to the viewport.
  const portals = [...src.matchAll(/createPortal\(\s*<(\w+)\b([^>]*)>/g)]
  const sheets = portals.filter((m) => /\bfixed\b/.test(m[2]) && !/<button/.test(`<${m[1]}`) && m[1] !== 'button')
  for (const m of sheets) {
    if (!/role="dialog"/.test(m[2]) || !/aria-modal/.test(m[2])) add('sheet-dialog', m.index!, `<${m[1]}> is fixed and portalled`)
    if (!/'Escape'|"Escape"/.test(src)) add('sheet-escape', m.index!, 'No Escape handler in the file')
    if (!/\.focus\(|autoFocus|useFocusTrap|inert/.test(src)) add('sheet-focus', m.index!, 'Focus is not moved into the sheet')
  }

  // Wider than the phone: a fixed width over 362px (402 less the 20px gutters) with no breakpoint prefix.
  for (const m of src.matchAll(/(^|[\s"'`])((?:min-)?w-\[(\d+)px\])/g)) {
    if (Number(m[3]) > 362) add('overflow', m.index!, m[2])
  }

  // Primary actions: the shared Button (primary by default) or the primary token.
  const primaries = [...src.matchAll(/<Button\b(?![^>]*variant="(secondary|ghost)")/g)].length + [...src.matchAll(/bg-button-primary-background\b(?!-)/g)].length + [...src.matchAll(/bg-\[#331B04\]/g)].length
  if (primaries > 1) add('primary', 0, `${primaries} primary actions`)

  // States: required only where the screen reads stored or async data.
  const readsData = /\bread[A-Z]\w*\(|useQuery|fetch\(|localStorage|storage\./.test(src)
  const states = {
    empty: /\.length\s*(===|<|<=)\s*[0-3]\b|!\w+\.length|\?\? null|=== null|\bExample\b|empty/i.test(src),
    loading: /loading|isPending|Skeleton|Spinner|aria-busy|Suspense|waiting|Making/i.test(src),
    error: /\berror\b|isError|catch|went wrong|fallback/i.test(src),
  }
  // A synchronous store read (localStorage) has no loading moment; only async reads need one.
  const async = /useQuery|fetch\(|await |\.then\(/.test(src)
  const required = (async ? ['empty', 'loading', 'error'] : ['empty', 'error']) as ('empty' | 'loading' | 'error')[]
  if (readsData) for (const k of required) if (!states[k]) add('states', 0, `No ${k} state`)

  const copy = copyOf(src)
  const jargon = JARGON.filter((j) => copy.some((c) => c.includes(j)))
  for (const j of jargon) add('jargon', 0, j)

  return { file, copyWords: words(copy), primaries, buttons, labelled, sheets: sheets.length, readsData, required: readsData ? required : [], states, jargon, issues }
}

/* ---------------------------------------------------------- Screens and flows */

export interface ScreenDef { id: string; name: string; files: string[]; /** Steps one file renders one at a time (primary actions are counted per step). */ steps?: number; words: { v9: number | null; v10: number; /** The current design, v11, measured the same way (docs/research/v11-words-on-screen.md). */ v11?: number }; wordTarget: number; targetNote: string }

/** A new screen with no v9 twin: ours, one sentence and one action is about 40 words. */
export const NEW_SCREEN_WORDS = 40

/** The words a screen carries on the current design (v11 where it changed, else v10). */
export const wordsNow = (d: ScreenDef) => d.words.v11 ?? d.words.v10

/** Words: the 402px browser measurement (docs/research/v10-approved-features.md; v11 in docs/research/v11-words-on-screen.md). */
export const SCREENS: ScreenDef[] = [
  { id: 'onboarding', name: 'Onboarding (question 1)', files: ['FirstChapterV10.tsx'], steps: FIRST_QUESTIONS.length + 2, words: { v9: 8, v10: 8 }, wordTarget: 8, targetNote: 'v9' },
  { id: 'making', name: 'Making your chapter', files: ['FirstChapterV10.tsx', 'StateNoticeV11.tsx'], steps: FIRST_QUESTIONS.length + 2, words: { v9: null, v10: 37 }, wordTarget: NEW_SCREEN_WORDS, targetNote: 'new screen (ours)' },
  { id: 'create', name: 'Create', files: ['FlipPlanCardV10.tsx', 'NextForYouV10.tsx', 'RhythmCardV11.tsx', 'WelcomeBackV11.tsx'], words: { v9: 1007, v10: 1053, v11: 1079 }, wordTarget: 1007, targetNote: 'v9' },
  { id: 'player', name: 'Player with the check-in', files: ['SteerCheckInV10.tsx', 'ValueMomentV11.tsx'], words: { v9: 8, v10: 33, v11: 48 }, wordTarget: 8, targetNote: 'v9' },
  { id: 'chat', name: 'Chat (opener)', files: ['FlipPlanCardV10.tsx'], words: { v9: 93, v10: 80 }, wordTarget: 93, targetNote: 'v9' },
  { id: 'progress', name: 'Progress', files: ['ProgressRecapV10.tsx', 'RecapStoryV10.tsx', 'RhythmCardV11.tsx'], words: { v9: 118, v10: 117, v11: 143 }, wordTarget: 118, targetNote: 'v9' },
  { id: 'settings', name: 'Settings', files: ['PacingSettingsV10.tsx'], words: { v9: 18, v10: 104, v11: 128 }, wordTarget: 18, targetNote: 'v9' },
  { id: 'route', name: 'Route to care', files: ['HelpRouteV10.tsx', 'HelpNowPageV10.tsx'], words: { v9: null, v10: 50 }, wordTarget: NEW_SCREEN_WORDS, targetNote: 'new screen (ours)' },
  { id: 'details', name: 'Session details (safety notes)', files: ['SafetyNotesV10.tsx'], words: { v9: 137, v10: 155 }, wordTarget: 137, targetNote: 'v9' },
  { id: 'plus', name: 'Plus (trial)', files: ['UpgradeV11.tsx', 'TrialTimelineV11.tsx'], words: { v9: null, v10: 89, v11: 135 }, wordTarget: 89, targetNote: 'v10' },
]

export type FlowId = 'first' | 'daily' | 'checkin' | 'progress' | 'chat' | 'settings' | 'safety' | 'plus'
export const FLOWS: { id: FlowId; name: string; screens: string[] }[] = [
  { id: 'first', name: 'Onboarding → first chapter', screens: ['onboarding', 'making', 'player'] },
  { id: 'daily', name: 'Daily session', screens: ['create', 'player'] },
  { id: 'checkin', name: 'Check-in', screens: ['player'] },
  { id: 'progress', name: 'Progress', screens: ['progress'] },
  { id: 'chat', name: 'Chat', screens: ['chat'] },
  { id: 'settings', name: 'Settings', screens: ['settings'] },
  { id: 'safety', name: 'Safety', screens: ['route', 'details'] },
  { id: 'plus', name: 'Plus', screens: ['plus'] },
]

/** Taps to the first own session: send the sentence, the account, one per question, Start. Target ours. */
export const TAPS_TARGET = 5
export function stepsToFirstSession() {
  const questions = FIRST_QUESTIONS.length
  const steps = [{ step: 'Type the sentence and send it', taps: 1 }, { step: 'Sign in or create an account (a personal session needs one)', taps: 1 }, ...FIRST_QUESTIONS.slice(1).map((q) => ({ step: q.question, taps: 1 })), { step: 'Start chapter 1', taps: 1 }]
  return { questions, steps, taps: steps.reduce((t, s) => t + s.taps, 0), quickPlayTaps: 1, target: TAPS_TARGET }
}

export type HeuristicId = 'words' | 'primary' | 'a11y' | 'overflow' | 'states' | 'jargon'
export const HEURISTICS: { id: HeuristicId; label: string; rule: string }[] = [
  { id: 'words', label: 'Words against v9', rule: '100 at or under the target; target ÷ words × 100 above it.' },
  { id: 'primary', label: 'One primary action', rule: '100 for one or none (a sheet’s choices are its action); 100 ÷ count above one.' },
  { id: 'a11y', label: 'Accessibility', rule: '100 less 15 per label, role, sheet, radio or tap-target issue.' },
  { id: 'overflow', label: '402px, no overflow', rule: '100 with no fixed width over 362px; 0 with one (static).' },
  { id: 'states', label: 'Empty, loading, error', rule: 'Share present of the states the screen needs: empty and error for a stored read, loading too for an async one; not applicable when it reads nothing.' },
  { id: 'jargon', label: 'No jargon', rule: '100 less 20 per jargon word in the copy.' },
]

export const NOT_MEASURED: string[] = [
  'The rendered layout at 402px: jsdom has no layout, so overflow is a static proxy; the 402px screenshots are the real check.',
  'Colour contrast of the v10 screens (the tokens pass AA; the screens themselves are not audited).',
  'Screen-reader reading order and announcements.',
  'Real task time and errors with people (needs a usability test).',
  'Words on Me and Get help now as separate screens (Me is measured at 19 words with no v9 target change).',
]

const A11Y: IssueKind[] = ['icon-button', 'click-div', 'sheet-dialog', 'sheet-escape', 'sheet-focus', 'radio-state', 'small-target']

export interface ScreenResult { def: ScreenDef; scans: Scan[]; scores: Record<HeuristicId, number | null>; score: number; issues: Issue[] }
export interface FlowResult { id: FlowId; name: string; score: number; screens: ScreenResult[]; taps?: number }
export interface UxReadiness { score: number; flows: FlowResult[]; screens: ScreenResult[]; worst: (Issue & { severity: number; screens: string[] })[]; steps: ReturnType<typeof stepsToFirstSession>; notMeasured: string[]; files: number }

const round = (n: number) => Math.round(n)
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0)

export function scoreScreen(def: ScreenDef, scanOf: (f: string) => Scan): ScreenResult {
  const scans = def.files.map(scanOf)
  const issues = scans.flatMap((s) => s.issues)
  const count = (k: IssueKind[]) => issues.filter((i) => k.includes(i.kind)).length
  const primaries = Math.ceil(Math.max(...scans.map((s) => s.primaries)) / (def.steps ?? 1))
  const data = scans.filter((s) => s.readsData)
  const scores: Record<HeuristicId, number | null> = {
    words: round(wordsNow(def) <= def.wordTarget ? 100 : (def.wordTarget / wordsNow(def)) * 100),
    primary: primaries <= 1 ? 100 : round(100 / primaries),
    a11y: Math.max(0, 100 - 15 * count(A11Y)),
    overflow: count(['overflow']) ? 0 : 100,
    states: data.length ? round(mean(data.map((s) => s.required.filter((k) => s.states[k]).length / s.required.length)) * 100) : null,
    jargon: Math.max(0, 100 - 20 * new Set(issues.filter((i) => i.kind === 'jargon').map((i) => i.detail)).size),
  }
  const vals = Object.values(scores).filter((v): v is number => v !== null)
  return { def, scans, scores, score: round(mean(vals)), issues }
}

let CACHE: UxReadiness | null = null

/** The overall score is the mean of the flows (eight since v11); a flow is the mean of its screens (and, for the first flow, the taps). */
export function uxReadiness(sources: Record<string, string> = SOURCES): UxReadiness {
  if (CACHE && sources === SOURCES) return CACHE
  const scanned = new Map<string, Scan>()
  const scanOf = (f: string) => {
    if (!scanned.has(f)) scanned.set(f, scanSource(f, sources[`../../v10/${f}`] ?? sources[`../../v11/${f}`] ?? ''))
    return scanned.get(f)!
  }
  const screens = SCREENS.map((d) => scoreScreen(d, scanOf))
  const steps = stepsToFirstSession()
  const flows = FLOWS.map((f) => {
    const ss = f.screens.map((id) => screens.find((s) => s.def.id === id)!)
    const parts = ss.map((s) => s.score)
    if (f.id === 'first') parts.push(steps.taps <= steps.target ? 100 : round((steps.target / steps.taps) * 100))
    return { id: f.id, name: f.name, score: round(mean(parts)), screens: ss, taps: f.id === 'first' ? steps.taps : undefined }
  })
  const seen = new Set<string>()
  const multi = new Set(SCREENS.filter((d) => (d.steps ?? 1) > 1).flatMap((d) => d.files))
  const worst = [...scanned.values()].flatMap((s) => s.issues).filter((i) => !(i.kind === 'primary' && multi.has(i.file) && Math.ceil(scanned.get(i.file)!.primaries / (SCREENS.find((d) => d.files.includes(i.file))!.steps ?? 1)) <= 1)).filter((i) => {
    const k = `${i.kind}|${i.file}|${i.line}|${i.detail}`
    if (seen.has(k)) return false
    seen.add(k)
    return true
  }).map((i) => ({ ...i, severity: SEVERITY[i.kind], screens: screens.filter((s) => s.def.files.includes(i.file)).map((s) => s.def.name) }))
    .sort((a, b) => b.severity - a.severity || a.file.localeCompare(b.file) || a.line - b.line)
  const out: UxReadiness = { score: round(mean(flows.map((f) => f.score))), flows, screens, worst, steps, notMeasured: NOT_MEASURED, files: scanned.size }
  if (sources === SOURCES) CACHE = out
  return out
}

/** Screens over their word target, most over first (part of the worst issues, shown apart). */
export const overWords = (u: UxReadiness = uxReadiness()) => u.screens.filter((s) => wordsNow(s.def) > s.def.wordTarget).map((s) => ({ name: s.def.name, words: wordsNow(s.def), target: s.def.wordTarget, note: s.def.targetNote })).sort((a, b) => b.words / b.target - a.words / a.target)
