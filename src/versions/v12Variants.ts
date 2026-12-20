/**
 * Design v12.1–12.4: four quiet-luxury editorial explorations on top of v11
 * (docs/research/v12-warmth-explorations.md). They share one disciplined design
 * language across every screen — bespoke architectural photography (no people
 * on personal surfaces), singular burnished gold, hairline surfaces, frosted
 * glass chrome, and calm honesty. Siblings, not cumulative with each other.
 * Staging id 121–124 (`data-ui-version`), shown as 12.1–12.4.
 */
export type V12Variant = 1 | 2 | 3 | 4

export interface V12VariantDef {
  id: 121 | 122 | 123 | 124
  variant: V12Variant
  label: string
  name: string
  idea: string
  precedent: string
  /** The AKPs the style is drawn from (legacy ids, names as in the catalogue). */
  akps: { id: string; name: string }[]
  captions: Record<'create' | 'player' | 'progress', string>
  changes: Record<'create' | 'player' | 'progress', string[]>
}

const CLOSE = ['Quiet luxury across every screen', 'Your change in plain words', 'No score box, no offer']
const PROGRESS = ['Totals, never a streak', 'What helped you, in your words']

export const V12_VARIANTS: V12VariantDef[] = [
  {
    id: 121,
    variant: 1,
    label: '12.1',
    name: 'Paper',
    idea: 'Paper: honed travertine alabaster, floating glass composer, editorial calm.',
    precedent: 'Aman daylight galleries, Apple Editorial',
    akps: [{ id: 'WI-VT1', name: 'Soft gradients' }, { id: 'WI-VT3', name: 'Warm grading' }, { id: 'WN-PR06', name: 'Relaxed conversational prosody' }],
    captions: { create: 'Travertine light and floating glass.', player: 'A quiet close.', progress: 'Your month, in words.' },
    changes: { create: ['Honed travertine luxury system', 'Composer docks as you scroll', 'Every screen redesigned cleanly'], player: CLOSE, progress: PROGRESS },
  },
  {
    id: 122,
    variant: 2,
    label: '12.2',
    name: 'Night',
    idea: 'Night: full app-wide obsidian sanctuary with split nocturnal ritual card.',
    precedent: 'Apple Health dark, Calm Sleep nocturnes',
    akps: [{ id: 'WI-VO2', name: 'Sense of safety' }, { id: 'WN-WA04', name: 'Very warm nurturing' }, { id: 'WM-MES2', name: 'Warmth' }],
    captions: { create: 'Obsidian dark across every screen.', player: 'Close the night gently.', progress: 'Dark sanctuary reflections.' },
    changes: { create: ['Full app-wide obsidian dark', 'Split nocturnal ritual card', 'Frosted obsidian tab bar'], player: CLOSE, progress: PROGRESS },
  },
  {
    id: 123,
    variant: 3,
    label: '12.3',
    name: 'Cover',
    idea: 'Cover: cinema poster of tonight’s session leads an editorial lookbook.',
    precedent: 'Kinfolk editorial, Apple Fitness+ covers',
    akps: [{ id: 'WI-LFT1', name: 'Low-key lighting' }, { id: 'WN-PZ01', name: 'Sleep narrator preset' }, { id: 'WM-SE3', name: 'Night rain' }],
    captions: { create: 'Tonight’s photograph leads the frame.', player: 'Close the day gently.', progress: 'Your month, framed quietly.' },
    changes: { create: ['Cinema poster of tonight leads', 'Editorial lookbook across pages', 'Bespoke sanctuary photography'], player: CLOSE, progress: PROGRESS },
  },
  {
    id: 124,
    variant: 4,
    label: '12.4',
    name: 'Constellation',
    idea: 'Constellation: interactive golden stardust network on full obsidian dark.',
    precedent: 'StockMotion particle hero, obsidian glass',
    akps: [{ id: 'WI-VF1', name: 'Color fields' }, { id: 'WI-VM4', name: 'Chromotherapy' }, { id: 'WN-PZ07', name: 'Self-compassion preset' }],
    captions: { create: 'Living golden stardust on obsidian.', player: 'Settle into quiet dark.', progress: 'Obsidian reflections and numbers.' },
    changes: { create: ['Interactive golden network particles', 'Full app-wide obsidian dark', 'Refractive frosted glass chrome'], player: CLOSE, progress: PROGRESS },
  },
]

export const V12_IDS: readonly number[] = V12_VARIANTS.map((v) => v.id)
export const v12VariantOf = (ui: number): V12VariantDef | null => V12_VARIANTS.find((v) => v.id === ui) ?? null
