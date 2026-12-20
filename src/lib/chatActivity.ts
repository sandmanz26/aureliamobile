import { readString, writeString } from './storage'
import { dayKey } from './dailyCheckIn'

/**
 * Whether the person has sent a message in the chat today (U245). The daily
 * check-in waits for it: a sheet asking how yesterday's session went, before
 * the person had said a word, was the first thing every sign-in met.
 *
 * Kept as the day of the last message sent (`aurelia.chat.sentOn`) and the
 * day the check-in last opened by itself (`aurelia.daily.promptedOn`), so it
 * opens at most once a day. Both through lib/storage, so nothing throws.
 */
export const SENT_KEY = 'aurelia.chat.sentOn'
export const PROMPTED_KEY = 'aurelia.daily.promptedOn'
const EVENT = 'aurelia:chat-sent'

export function markMessageSent(now = new Date()) {
  writeString(SENT_KEY, dayKey(now))
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(EVENT))
}

export function sentMessageOn(day: string) {
  return readString(SENT_KEY) === day
}

export function markPrompted(day: string) {
  writeString(PROMPTED_KEY, day)
}

export function promptedOn(day: string) {
  return readString(PROMPTED_KEY) === day
}

/** The daily check-in may open: a message was sent that day and it has not opened that day. */
export function checkInDue(day: string) {
  return sentMessageOn(day) && !promptedOn(day)
}

/** For useSyncExternalStore: fires when a message is sent in this tab. */
export function subscribeSent(callback: () => void) {
  if (typeof window === 'undefined') return () => {}
  window.addEventListener(EVENT, callback)
  return () => window.removeEventListener(EVENT, callback)
}
