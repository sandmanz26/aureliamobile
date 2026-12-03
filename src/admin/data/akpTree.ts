/**
 * The knowledge tree (U183, J242, staging only): the catalogue as the 4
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
  layers: TreeLayer[]
}
export interface TreeFunction {
  name: UniversalFunction
  n: number
  dims: TreeDimension[]
}

export function akpTree(list: readonly Pick<Akp, 'id' | 'uFunction' | 'uDimension' | 'uLayer'>[]): TreeFunction[] {
  return UNIVERSAL_FUNCTIONS.map((fn) => {
    const own = list.filter((a) => a.uFunction === fn)
    const dims = new Map<string, Map<UniversalLayer, string[]>>()
    for (const a of own) {
      const d = a.uDimension || '–'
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
        layers: UNIVERSAL_LAYERS.filter((l) => layers.has(l)).map((layer) => ({ layer, ids: layers.get(layer)! })),
      })),
    }
  })
}
