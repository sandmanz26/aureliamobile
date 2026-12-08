/**
 * How a page shows an AKP's id and name (U223): with RELEASES.akp3 on
 * (staging), the AKP 3.0 id and name; off (production), the 2.1 universal id
 * and the live name, exactly as before. An admin edit to a name wins over the
 * 3.0 name; an AKP added in the admin after 3.0 keeps its own id.
 */
import { RELEASES } from '../../../versions/releases'
import { akp3ByLegacy } from './akp3'

type Named = { id: string; name: string; uId?: string }

export const AKP3_ON: boolean = RELEASES.akp3

export function shownId(a: Pick<Named, 'id' | 'uId'>, on = AKP3_ON): string {
  if (!on) return a.uId ?? a.id
  return akp3ByLegacy(a.id)?.id ?? a.uId ?? a.id
}

export function shownName(a: Pick<Named, 'id' | 'name'>, on = AKP3_ON): string {
  if (!on) return a.name
  const r = akp3ByLegacy(a.id)
  return r?.nameFixed && a.name === r.legacyName ? r.name : a.name
}

/** By sheet id only (pages that hold an id and a name separately). */
export const shownIdOf = (id: string, uId?: string, on = AKP3_ON) => shownId({ id, uId }, on)
export const shownNameOf = (id: string, name: string, on = AKP3_ON) => shownName({ id, name }, on)
