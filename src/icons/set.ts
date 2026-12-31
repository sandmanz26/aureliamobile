import { useSyncExternalStore } from 'react'
import type { Icon } from '@phosphor-icons/react'
import { readString, removeKey, writeString } from '../lib/storage'
import { BUILD } from '../lib/build'

/**
 * The icon set the whole app is drawn with (J550), chosen on /__demo and kept in this browser only. Lucide is the
 * app as it is; with it nothing changes. The Phosphor drawings are a separate chunk, loaded only once one is chosen.
 * Aurelia's own marks (`components/ui/AureliaIcons.tsx`) and the brand vectors are not part of any set.
 *
 * A review tool: on production the choice is ignored and the card is not shown.
 */
export const ICON_SETS = [
  { id: 'lucide', name: 'Lucide', about: 'The app as it is: outline, line of 2.' },
  { id: 'lucide-light', name: 'Lucide, lighter', about: 'The same drawings with a line of 1.5.' },
  { id: 'phosphor', name: 'Phosphor', about: 'Another family: rounder, a little wider.' },
  { id: 'phosphor-light', name: 'Phosphor, light', about: 'The same family with a thin line.' },
  { id: 'phosphor-bold', name: 'Phosphor, bold', about: 'The same family with a heavy line.' },
  { id: 'phosphor-duotone', name: 'Phosphor, duotone', about: 'Outline with a soft tint inside the shape.' },
  { id: 'phosphor-fill', name: 'Phosphor, filled', about: 'Solid shapes.' },
] as const

export type IconSet = (typeof ICON_SETS)[number]['id']
export const ICON_SET_KEY = 'aurelia.icons'
export const ICON_SETS_ON = BUILD.environment !== 'production'

type PhosphorMap = Record<string, Icon>
export interface IconState { set: IconSet; phosphor: PhosphorMap | null }

const isSet = (v: string | null): v is IconSet => ICON_SETS.some((s) => s.id === v)
const read = (): IconSet => {
  if (!ICON_SETS_ON) return 'lucide'
  const v = readString(ICON_SET_KEY)
  return isSet(v) ? v : 'lucide'
}

let state: IconState = { set: read(), phosphor: null }
const listeners = new Set<() => void>()
const emit = (next: IconState) => {
  state = next
  for (const l of listeners) l()
}

let loading: Promise<void> | null = null
function load() {
  if (state.phosphor || loading) return
  loading = import('./phosphorMap')
    .then((m) => emit({ ...state, phosphor: m.PHOSPHOR }))
    // Offline or a failed chunk: the Lucide drawings stay, which is what the person sees until it loads anyway.
    .catch(() => { loading = null })
}
if (state.set.startsWith('phosphor')) load()

export function setIconSet(set: IconSet) {
  if (!ICON_SETS_ON) return
  if (set === 'lucide') removeKey(ICON_SET_KEY)
  else writeString(ICON_SET_KEY, set)
  emit({ ...state, set })
  if (set.startsWith('phosphor')) load()
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => { listeners.delete(l) }
}
const snapshot = () => state

/** The chosen set, and the Phosphor drawings once they have loaded. */
export function useIconState(): IconState {
  return useSyncExternalStore(subscribe, snapshot, snapshot)
}
