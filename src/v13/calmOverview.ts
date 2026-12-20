/**
 * The v13 Progress → Overview, told as one calm story (U269, J363).
 *
 * The business owner read the earlier Overview as a widget dashboard: a
 * 7d/30d/All toggle, "Synthesised from…", a points pill, a 0–100 axis and a
 * stack of stat cards. This module holds the plain-words copy for each
 * Progress state and the four-week curve the screen draws without numbers:
 * a greeting, one gentle visual, one next step. What sits under the graph is
 * in `askProgress.ts` (U280).
 *
 * Pure data: no React, so it can be tested and Fast Refresh keeps working.
 */
import { V6_SOURCES, joinNames } from '../lib/sourceSync'
import type { ProgressDemoState, WellnessOverviewModel } from './progressSessions'
import type { AdaptationNotice } from './sourceGuard'

export interface CalmOverview {
  demoState: ProgressDemoState
  /** Shown as a small "Example" label: the figures here are demo data. */
  example: boolean
  greeting: string
  line: string
  /** Four weeks ago → now, on the model's own scale; drawn without numbers. */
  curve: number[]
  /** The soft "where you're heading" marker, on the same scale. */
  goal: number | null
  next: {
    eyebrow: string
    title: string
    cta: string
    slug: string | null
  }
}

export function buildCalmOverview(model: WellnessOverviewModel): CalmOverview {
  const { demoState } = model

  if (demoState === 'first_time') {
    return {
      demoState,
      example: false,
      greeting: 'This is where your progress will gather.',
      line: 'After a few quiet sessions, you’ll see how your nights and days are changing, in plain words.',
      curve: [],
      goal: null,
      next: { eyebrow: 'Your first step', title: 'A short chat about how you feel', cta: 'Start your first chat', slug: null },
    }
  }

  const month = model.horizons['30d'].points
  const now = month.filter((p) => !p.future)
  const ahead = month.find((p) => p.future)

  if (demoState === 'rough') {
    const gentle = model.journeys.find((j) => j.mood === 'dip' && j.nextChapter.minutes <= 10) ?? model.journeys[0]
    return {
      demoState,
      example: true,
      greeting: 'This week has asked a lot of you.',
      line: 'Your nights were shorter and the workdays felt tense. That’s okay. The calm you built this month is still there.',
      curve: now.map((p) => p.value),
      goal: ahead?.value ?? null,
      next: {
        eyebrow: 'Tonight, something gentle',
        title: gentle ? `${gentle.nextChapter.title} · ${gentle.nextChapter.minutes} min` : 'A short wind-down',
        cta: 'Begin gently',
        slug: gentle?.slug ?? null,
      },
    }
  }

  const primary = model.journeys.find((j) => j.isPrimary) ?? model.journeys[0]
  return {
    demoState,
    example: true,
    greeting: 'You’ve been sleeping a little more steadily this month.',
    line: 'One workweek felt tense, and you found your way back.',
    curve: now.map((p) => p.value),
    goal: ahead?.value ?? null,
    next: {
      eyebrow: 'Tonight’s chapter',
      title: primary ? `${primary.nextChapter.title} · ${primary.nextChapter.minutes} min` : 'Your next chapter',
      cta: 'Continue',
      slug: primary?.slug ?? null,
    },
  }
}

/** The tiny data-source note under the Overview, in plain words (no "·" fragments). */
export function sourceNoteText(notice: AdaptationNotice): string {
  const nameOf = (id: string) => V6_SOURCES.find((s) => s.id === id)?.name ?? id
  const names = (ids: string[]) => joinNames(ids.map(nameOf))
  switch (notice.tone) {
    case 'permission_needed':
      return `${names(notice.permissionIds)} needs permission again. Until then, this is based on your check-ins.`
    case 'paused':
      return `${names(notice.pausedIds)} is paused, so this is based on your check-ins for now.`
    case 'stale':
      return `${names(notice.staleIds)} has been quiet lately, so this leans on your check-ins.`
    case 'checkin-only':
      return 'This is based on your daily check-ins.'
  }
}
