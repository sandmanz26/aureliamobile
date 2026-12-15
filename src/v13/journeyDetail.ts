import { buildChatStateUrl } from './chatParams'
import type { JourneyChatSession, WellnessOverviewModel } from './progressSessions'

/**
 * v13 Progress → Journey pop-ups (U272): the words and the chat hand-off.
 * Pure; the sheets in ProgressV13 render these.
 */

/** The mood change in plain words, no score to keep. */
export function moodInWords(session: JourneyChatSession): string {
  const delta = session.nowScore - session.startScore
  if (session.mood === 'dip') return 'A harder stretch lately. That is part of it, and the pace has eased to match.'
  if (delta >= 20) return 'Noticeably lighter than when you started.'
  if (delta >= 10) return 'A little lighter than when you started.'
  return 'Steadier than when you started.'
}

/** "3 of 5 chapters · last active Yesterday". */
export function journeyDates(session: JourneyChatSession): string {
  return `${session.chaptersDone} of ${session.totalChapters} chapters · last active ${session.lastActive.toLowerCase()}`
}

/** What the composer is pre-filled with when you take a journey to chat. */
export function journeyChatAsk(session: JourneyChatSession): string {
  const where = `I'm on chapter ${session.chaptersDone} of ${session.totalChapters} of ${session.title}`
  return session.mood === 'dip'
    ? `${where}, and it has felt harder lately. Can we talk about it and adjust what comes next?`
    : `${where}. ${session.topDriver} has helped most. Can we talk about what comes next?`
}

export function journeyChatUrl(session: JourneyChatSession): string {
  return buildChatStateUrl({ state: 'empty', from: 'journey', ask: journeyChatAsk(session) })
}

export function patternChatUrl(pattern: WellnessOverviewModel['triggerPattern']): string {
  return buildChatStateUrl({
    state: 'empty',
    from: 'journey',
    ask: `My check-ins tend to dip around ${pattern.window}. Can we talk about what might help then?`,
  })
}

export const TRAJECTORY_CHAT_URL = buildChatStateUrl({
  state: 'empty',
  from: 'journey',
  ask: 'Can we look back at how my check-ins have gone and what has helped?',
})
