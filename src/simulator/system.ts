/**
 * The system diagram behind /simulator: every component of Aurelia, the layer
 * it belongs to and how the components connect. Pure data with a computed
 * layout, so the page, the overview and the tests read one source.
 *
 * Concept colours follow Admin → Big picture: StateFlip s5, AKP s1,
 * Chapter s3, Score s6, Tournament s2, Definition s4.
 */

export type LayerId = 'experience' | 'intelligence' | 'production' | 'learning'
export type Concept = 'stateflip' | 'akp' | 'chapter' | 'score' | 'tournament' | 'definition' | 'person'

export const LAYERS: { id: LayerId; name: string; plain: string }[] = [
  { id: 'experience', name: 'Experience', plain: 'What the person and their partner touch: questions, chapters, check-ins.' },
  { id: 'intelligence', name: 'Intelligence', plain: 'Who this person is, which change they need, and the chapter that moves them next.' },
  { id: 'production', name: 'Production', plain: 'AI suppliers make the script, voice, music and cover; Aurelia assembles one chapter.' },
  { id: 'learning', name: 'Learning', plain: 'Every check-in updates the score, re-plans the path and teaches the system what works.' },
]

export type NodeId =
  | 'partner' | 'onboarding' | 'delivery' | 'checkin'
  | 'context' | 'stateflip' | 'path' | 'prompt' | 'brief'
  | 'llm' | 'tts' | 'music' | 'image' | 'assembly'
  | 'planner' | 'tournament' | 'analytics' | 'score'

export interface SimNode {
  id: NodeId
  label: string
  /** One line under the label. */
  sub: string
  layer: LayerId
  concept: Concept
  /** Centre, in diagram units (viewBox VIEW_W × VIEW_H). */
  x: number
  y: number
  future?: boolean
}

export const VIEW_W = 1040
export const VIEW_H = 520
export const NODE_W = 116
export const NODE_H = 44

const ROW: Record<LayerId, number> = { experience: 60, intelligence: 190, production: 320, learning: 450 }

const n = (id: NodeId, label: string, sub: string, layer: LayerId, concept: Concept, x: number, future = false): SimNode => ({ id, label, sub, layer, concept, x, y: ROW[layer], ...(future ? { future } : {}) })

export const NODES: SimNode[] = [
  n('partner', 'Partner invite', 'employer or clinic', 'experience', 'person', 80),
  n('onboarding', 'Onboarding', 'four questions', 'experience', 'person', 230),
  n('delivery', 'Player', 'the chapter plays', 'experience', 'chapter', 800),
  n('checkin', 'Check-in', 'the next morning', 'experience', 'score', 975),
  n('context', 'Person context', 'Wellness Identity', 'intelligence', 'definition', 80),
  n('stateflip', 'StateFlip', 'bad → good state', 'intelligence', 'stateflip', 230),
  n('path', 'Path', 'PathAtlas · DOJO', 'intelligence', 'akp', 380),
  n('prompt', 'Script prompt', 'AKPs in slots', 'intelligence', 'akp', 530),
  n('brief', 'Production brief', 'for all media', 'intelligence', 'chapter', 680),
  n('llm', 'Script', 'LLM', 'production', 'chapter', 410),
  n('tts', 'Voice', 'text to speech', 'production', 'chapter', 534),
  n('music', 'Music', 'score', 'production', 'chapter', 658),
  n('image', 'Cover', 'image', 'production', 'chapter', 782),
  n('assembly', 'Assembly', 'mix and master', 'production', 'chapter', 906),
  n('planner', 'Coach Planner', 're-plans the path', 'learning', 'score', 230),
  n('tournament', 'Tournament', 'best variant wins', 'learning', 'tournament', 480, true),
  n('analytics', 'Analytics', 'what worked', 'learning', 'score', 730),
  n('score', 'Score update', '0–100, target 85', 'learning', 'score', 975),
]

export const nodeById = (id: NodeId) => NODES.find((x) => x.id === id)!

export type EdgeId = `${NodeId}>${NodeId}`

export interface SimEdge {
  id: EdgeId
  from: NodeId
  to: NodeId
  /** Orthogonal polyline, diagram units. */
  points: [number, number][]
  future?: boolean
}

const top = (id: NodeId): [number, number] => [nodeById(id).x, nodeById(id).y - NODE_H / 2]
const bottom = (id: NodeId): [number, number] => [nodeById(id).x, nodeById(id).y + NODE_H / 2]
const left = (id: NodeId): [number, number] => [nodeById(id).x - NODE_W / 2, nodeById(id).y]
const right = (id: NodeId): [number, number] => [nodeById(id).x + NODE_W / 2, nodeById(id).y]

/** A horizontal neighbour edge, left → right or right → left. */
function side(from: NodeId, to: NodeId): [number, number][] {
  return nodeById(from).x < nodeById(to).x ? [right(from), left(to)] : [left(from), right(to)]
}

/** Down (or up) through a bus at height `bus`. */
function bus(from: NodeId, to: NodeId, busY: number): [number, number][] {
  const down = nodeById(from).y < nodeById(to).y
  const a = down ? bottom(from) : top(from)
  const b = down ? top(to) : bottom(to)
  return [a, [a[0], busY], [b[0], busY], b]
}

const e = (from: NodeId, to: NodeId, points: [number, number][], future = false): SimEdge => ({ id: `${from}>${to}`, from, to, points, ...(future ? { future } : {}) })

const SUPPLIERS: NodeId[] = ['llm', 'tts', 'music', 'image']

export const EDGES: SimEdge[] = [
  e('partner', 'onboarding', side('partner', 'onboarding')),
  // Enters Person context right of centre so the edge clears the layer label.
  e('onboarding', 'context', [bottom('onboarding'), [nodeById('onboarding').x, 125], [nodeById('context').x + 48, 125], [nodeById('context').x + 48, nodeById('context').y - NODE_H / 2]]),
  e('context', 'stateflip', side('context', 'stateflip')),
  e('stateflip', 'path', side('stateflip', 'path')),
  e('path', 'prompt', side('path', 'prompt')),
  e('prompt', 'brief', side('prompt', 'brief')),
  ...SUPPLIERS.map((s) => e('brief', s, bus('brief', s, 262))),
  ...SUPPLIERS.map((s) => e(s, 'assembly', [bottom(s), [nodeById(s).x, 370], [nodeById('assembly').x, 370], bottom('assembly')])),
  e('assembly', 'delivery', [top('assembly'), [nodeById('assembly').x, 125], [nodeById('delivery').x, 125], bottom('delivery')]),
  e('delivery', 'checkin', side('delivery', 'checkin')),
  e('checkin', 'score', [bottom('checkin'), top('score')]),
  e('score', 'analytics', side('score', 'analytics')),
  e('analytics', 'tournament', side('analytics', 'tournament'), true),
  e('score', 'planner', [bottom('score'), [nodeById('score').x, 500], [nodeById('planner').x, 500], bottom('planner')]),
  e('planner', 'path', [top('planner'), [nodeById('planner').x, 250], [nodeById('path').x, 250], bottom('path')]),
]

export const edgeById = (id: EdgeId) => EDGES.find((x) => x.id === id)

/** Concept → Tailwind classes (Big picture's colours). */
export const CONCEPT_NAME: Record<Concept, string> = {
  stateflip: 'StateFlip',
  akp: 'AKP',
  chapter: 'Chapter',
  score: 'Score',
  tournament: 'Tournament',
  definition: 'Definition',
  person: 'Person',
}

/** Concept colours, as Admin → Big picture uses them. */
export const CONCEPT_VAR: Record<Concept, string> = {
  stateflip: 'var(--color-adm-s5)',
  akp: 'var(--color-adm-s1)',
  chapter: 'var(--color-adm-s3)',
  score: 'var(--color-adm-s6)',
  tournament: 'var(--color-adm-s2)',
  definition: 'var(--color-adm-s4)',
  person: 'var(--color-espresso-500)',
}

