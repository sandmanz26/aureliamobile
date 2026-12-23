// Test fixtures shared by the mini backend's unit tests. Not imported by any
// runtime module.

import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { IdKind } from '../contracts/common.js'
import { ID_PREFIXES } from '../contracts/common.js'
import { loadCatalogue, type Catalogue } from '../brain/catalogue.js'

/** The repository root, from this file's own path (jsdom's URL global cannot resolve file URLs). */
export const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')

let cached: Catalogue | null = null
export const catalogue = (): Catalogue => (cached ??= loadCatalogue('v2', REPO_ROOT))

/** Deterministic ids: usr_test0001, msg_test0002, … */
export function idMaker() {
  let n = 0
  return (kind: IdKind) => `${ID_PREFIXES[kind]}_test${String(++n).padStart(4, '0')}`
}

/** A clock that only moves when told to. */
export function fixedClock(iso = '2026-12-23T20:00:00Z') {
  let t = Date.parse(iso)
  const now = () => new Date(t)
  now.advance = (ms: number) => {
    t += ms
  }
  now.set = (next: string) => {
    t = Date.parse(next)
  }
  return now
}

export const USER = 'usr_test0000'
