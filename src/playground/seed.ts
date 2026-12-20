import { readString, writeString } from '../lib/storage'

/**
 * The playground's demo user (U288): onboarding already done, the same state
 * the version screenshots are captured with, so the phone opens on the
 * signed-in screens instead of /welcome. Written only when absent.
 */
export const PLAYGROUND_ONBOARDING = { goal: 'sleep', feelings: [], length: 10, voice: 'female', sounds: ['nature'] }

export function seedPlayground(now = Date.now()) {
  if (readString('aurelia.onboarding') === null) {
    writeString('aurelia.onboarding', JSON.stringify({ ...PLAYGROUND_ONBOARDING, doneAt: now }))
  }
}
