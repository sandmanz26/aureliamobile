import { readJourney } from '../lib/journey'
import { storyData } from '../lib/journeyStory'
import { progressModel } from '../lib/progressModel'
import { buildProgressV13Model } from './progressSessions'

export interface TonightChapter {
  slug: string
  number: number
  title: string
  minutes: number
  journey: string
}

/** The chapter Progress offers tonight, from the same journeys, so the two never disagree. */
export function tonightChapter(): TonightChapter | null {
  const checkIns = readJourney()?.checkIns ?? []
  const model = progressModel(checkIns)
  const { journeys } = buildProgressV13Model(model, storyData(checkIns, model), checkIns)
  const lead = journeys.find((j) => j.isPrimary) ?? journeys[0]
  return lead ? { slug: lead.slug, number: lead.nextChapter.number, title: lead.nextChapter.title, minutes: lead.nextChapter.minutes, journey: lead.title } : null
}
