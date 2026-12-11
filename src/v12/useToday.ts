import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { CURRENT_USER } from '../lib/people'
import { readJourney, startJourney } from '../lib/journey'
import { chapterLength, planLead } from '../brain'
import { findSession } from '../lib/sessions'
import { DEFAULT_FLIP, PLANNED_MINUTES, fillDailyFrom, readCheckIns, readFlip, readPacing, standInSlug } from '../v10/store'
import { WELCOME_BACK_MINUTES, isAway } from '../v11/store'
import { ARRIVING, numberRows, dayPart, firstName, greeting, monthTotals, noticeLine, planName, readArriving, todayLabel, writeArriving, type Arriving } from './store'

/**
 * Today's model, design v12 (round three). One source for all four styles, so
 * the experiments differ in how they look and move, never in what they do:
 * the greeting, one noticing line, how you are arriving (it tunes tonight's
 * chapter and fills the daily check-in), tonight's one chapter, the month's
 * totals, and help one tap away.
 */
export function useToday() {
  const navigate = useNavigate()
  const list = readCheckIns()
  const flip = readFlip() ?? DEFAULT_FLIP
  const chapter = list.length + 1
  const lead = planLead(flip.id, chapter)
  const pacing = readPacing()
  const [arriving, setArriving] = useState<Arriving | null>(() => readArriving())
  const answer = ARRIVING.find((a) => a.id === arriving) ?? null
  const planned = chapter === 1 ? 3 : chapterLength(PLANNED_MINUTES, pacing.mode, pacing.minutes)
  const minutes = isAway(list) ? WELCOME_BACK_MINUTES : answer?.minutes ? Math.min(answer.minutes, planned) : planned
  const part = dayPart()

  function pick(a: Arriving) {
    setArriving(a)
    writeArriving(a)
    // One answer serves the daily check-in too, so nothing asks twice today.
    fillDailyFrom(ARRIVING.find((x) => x.id === a)!.mood, null)
  }

  function begin() {
    const slug = standInSlug(flip.id)
    const plan = planName(flip)
    const j = readJourney()
    if (!j || j.slug !== slug) startJourney({ goal: null, name: plan, slug, href: `/play/${slug}` })
    navigate(`/play/${slug}`, { state: { as: { title: `Chapter ${chapter} · ${plan}`, author: 'Aurelia' } } })
  }

  return {
    list,
    flip,
    chapter,
    practice: lead?.name ?? 'Your practice',
    minutes,
    plan: planName(flip),
    hello: greeting(firstName(CURRENT_USER)),
    notice: noticeLine(list),
    date: todayLabel(),
    part,
    when: part === 'morning' ? 'This morning' : part === 'afternoon' ? 'This afternoon' : 'Tonight',
    totals: monthTotals(list),
    numbers: numberRows(list),
    session: findSession(standInSlug(flip.id)) ?? null,
    arriving,
    answer,
    pick,
    begin,
  }
}

export type TodayModel = ReturnType<typeof useToday>
