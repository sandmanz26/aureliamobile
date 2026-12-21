import map from '../../../docs/simulation/app-explore/app-map.json'

/** Pure data for AppExplorationPage (U344): the app map counts and the readiness list (READINESS.md). */
const counts = (map as { counts: { screens: number; routes: number; elements: number; edges: number } }).counts
const vp = (map as { viewport: { width: number; height: number } }).viewport

export const APP_MAP_SUMMARY = {
  uiVersion: (map as { uiVersion: number }).uiVersion,
  viewport: `${vp.width}×${vp.height}`,
  stats: [
    { label: 'Routes', value: counts.routes },
    { label: 'Screens', value: counts.screens },
    { label: 'Elements', value: counts.elements },
    { label: 'Edges', value: counts.edges },
  ],
}

/** The ten items of docs/simulation/app-explore/READINESS.md, in its order (status J457 / U350). */
export const READINESS: { item: string; size: string; done: boolean }[] = [
  { item: 'Model runner on the app map', size: '1 d', done: true },
  { item: 'Persona policies per trait', size: '1 d', done: true },
  { item: 'Multi-day timeline', size: '1 d', done: true },
  { item: 'Join with the chat simulation', size: '1–2 d', done: true },
  { item: 'Metrics modules', size: '1 d', done: true },
  { item: 'Calibration targets', size: '½ d', done: true },
  { item: 'Real-app panel runner', size: '½ d', done: true },
  { item: 'Map coverage', size: '½ d', done: false },
  { item: 'Held-notes channel', size: '¼ d', done: false },
  { item: 'Map check in the pipeline', size: '¼ d', done: true },
]

const BLOB = 'https://github.com/sandmanz26/aureliamobile/blob/web_app/'
const base = 'docs/simulation/app-explore/'
/** The board view of the dry iteration: the phone switches between the real app and the chat (J457). */
export const BOARD_APP_RUN = '/admin/simulation?tab=simulation&app=app-dry'

export const prepDocs = [
  { file: 'DESIGN.md', label: 'Design', tip: 'The hybrid: a model for the population, the real app for a panel' },
  { file: 'READINESS.md', label: 'Readiness', tip: 'What is needed before the first run' },
  { file: 'REPLAY.md', label: 'Replay', tip: 'How the replay works and how real logs plug in' },
].map((d) => ({ ...d, href: `${BLOB}${base}${d.file}` }))
