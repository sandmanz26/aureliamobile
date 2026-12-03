/**
 * The knowledge tree (U183, J242; drawn by the staging-only Tree view): the catalogue as the 4
 * functions + Analysis, each Function → Dimension → Layer → AKPs, with a
 * count at every node. The business owner's "knowledge tree per function"
 * (proposal 2.0, A70). Pure: /admin/akps' Tree view draws it.
 */

import type { Akp } from './akps'
import { UNIVERSAL_FUNCTIONS, UNIVERSAL_LAYERS, type UniversalFunction, type UniversalLayer } from './akpUniversal'

export interface TreeLayer {
  layer: UniversalLayer
  ids: string[]
}
export interface TreeDimension {
  name: string
  n: number
  /** Second level inside the dimension (uSub, U184): Business segment, PathAtlas category, Brand workbook dimension. */
  subs: { name: string; n: number }[]
  layers: TreeLayer[]
}
export interface TreeFunction {
  name: UniversalFunction
  n: number
  dims: TreeDimension[]
}

export function akpTree(list: readonly Pick<Akp, 'id' | 'uFunction' | 'uDimension' | 'uLayer' | 'uSub'>[]): TreeFunction[] {
  return UNIVERSAL_FUNCTIONS.map((fn) => {
    const own = list.filter((a) => a.uFunction === fn)
    const dims = new Map<string, Map<UniversalLayer, string[]>>()
    const subs = new Map<string, Map<string, number>>()
    for (const a of own) {
      const d = a.uDimension || '–'
      if (a.uSub) {
        const m = subs.get(d) ?? new Map<string, number>()
        m.set(a.uSub, (m.get(a.uSub) ?? 0) + 1)
        subs.set(d, m)
      }
      const layers = dims.get(d) ?? new Map<UniversalLayer, string[]>()
      dims.set(d, layers)
      const l = a.uLayer ?? 'Technique'
      layers.set(l, [...(layers.get(l) ?? []), a.id])
    }
    return {
      name: fn,
      n: own.length,
      dims: [...dims].map(([name, layers]) => ({
        name,
        n: [...layers.values()].reduce((s, ids) => s + ids.length, 0),
        subs: [...(subs.get(name) ?? new Map<string, number>())].map(([sub, k]) => ({ name: sub, n: k })),
        layers: UNIVERSAL_LAYERS.filter((l) => layers.has(l)).map((layer) => ({ layer, ids: layers.get(layer)! })),
      })),
    }
  })
}
