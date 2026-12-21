/**
 * The runs' formula manifests (J447), docs/simulation/board/series-b/manifests/<key>.json (written by
 * lib/manifest.mjs), loaded lazily: the board's Formula & variables drawer fetches one only when it opens.
 */
const FILES = import.meta.glob('../../../../docs/simulation/board/series-b/manifests/*.json', { import: 'default' })
const keyOf = (id: string) => id.match(/iteration-(\w+)$/)?.[1] ?? ''
const loaderOf = (id: string) => Object.entries(FILES).find(([p]) => p.endsWith(`/${keyOf(id)}.json`))?.[1]
export const hasManifest = (id: string) => Boolean(loaderOf(id))
export const loadManifest = (id: string): Promise<unknown> | null => loaderOf(id)?.() ?? null
