import { z } from 'zod'
import { readJson, writeJson } from '../lib/storage'

/** v16: the health card on Create is shown once, after the first chapter; this remembers that it was answered or passed. */
const KEY = 'aurelia.v16.health'
const schema = z.object({ at: z.number(), answer: z.enum(['shared', 'none', 'passed']) })
export type HealthAnswer = z.infer<typeof schema>['answer']
export const readHealthAsked = () => readJson(KEY, schema.nullable(), null)
export const markHealthAsked = (answer: HealthAnswer, at = Date.now()) => writeJson(KEY, { at, answer })

/** The four a person can tap; ids are the health notes Settings already keeps (v10 store). */
export const HEALTH_TAPS = [
  { id: 'heart', label: 'Heart or blood pressure' },
  { id: 'asthma', label: 'Asthma or breathing' },
  { id: 'pregnancy', label: 'Pregnancy' },
  { id: 'epilepsy', label: 'Seizures' },
] as const
