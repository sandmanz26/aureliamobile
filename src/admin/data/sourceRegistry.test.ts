import { describe, expect, it } from 'vitest'
import { decideFromSignals as brainDecide, signalsForPerson } from '../../brain'
import { canUse, transition, usableReadings, type ConsentMap } from './dataConsent'
import { simulatedSignals, withSimulatedSignals } from './simulation/personaSignals'
import { assertNoDiagnosis, decideFromSignals, labelsMedicalCondition, RULES, ruleTriggerIds, type SignalInput } from './signalRules'
import {
  fromAppleHealth, fromCalendar, fromFitbit, fromGarmin, fromHealthConnect, fromSamsung, fromStrava, fromTodoist, fromWeather, fromWhoop,
  HC_STAGE, resolveReadings, SIGNALS, type Reading,
} from './signals'
import { appSources, approvedSources, DATA_SOURCES, isNativeOnly, registrySchema, removedSources, SIGNAL_IDS, sourceById, sourceDecisions } from './sourceRegistry'

const DAY = '2026-12-10'
const SYNC = '2026-12-10T08:00:00Z'
const val = (rs: Reading[], id: string) => rs.find((r) => r.signal === id)?.value

describe('source registry', () => {
  it('validates and holds the brief exactly', () => {
    expect(() => registrySchema.parse(DATA_SOURCES)).not.toThrow()
    expect(approvedSources().map((s) => s.id)).toEqual(['apple-health', 'health-connect', 'garmin', 'fitbit', 'samsung-health', 'strava', 'todoist'])
    expect(approvedSources().slice(0, 2).every((s) => s.priority === 1)).toBe(true)
    expect(removedSources().map((s) => s.id)).toEqual(['sleep-cycle', 'headspace-calm', 'myfitnesspal', 'screen-time', 'apple-reminders'])
  })
  it('never shows a removed source and keeps the existing ones flagged', () => {
    const shown = appSources().map((s) => s.id)
    for (const s of removedSources()) expect(shown).not.toContain(s.id)
    expect(shown).toEqual(expect.arrayContaining(['whoop', 'google-calendar', 'weather', 'conversation-history']))
    expect(sourceById('whoop')?.status).toBe('existing')
    expect(sourceDecisions().map((d) => d.id)).toContain('whoop')
  })
  it('marks HealthKit and Health Connect native-only', () => {
    expect(isNativeOnly(sourceById('apple-health')!)).toBe(true)
    expect(isNativeOnly(sourceById('health-connect')!)).toBe(true)
    expect(isNativeOnly(sourceById('fitbit')!)).toBe(false)
  })
  it('rejects a bad entry', () => {
    const bad = { ...DATA_SOURCES[0], id: 'x', status: 'removed-no-api' as const, priority: null, inApp: true }
    expect(registrySchema.safeParse([...DATA_SOURCES, bad]).success).toBe(false)
    expect(registrySchema.safeParse([...DATA_SOURCES, DATA_SOURCES[0]]).success).toBe(false)
  })
  it('maps every signal it lists and every signal has a source', () => {
    for (const s of DATA_SOURCES) for (const sig of s.signals) expect(Object.keys(SIGNALS.find((d) => d.id === sig)!.mapping)).toContain(s.id)
    for (const id of SIGNAL_IDS) expect(DATA_SOURCES.some((s) => s.signals.includes(id))).toBe(true)
  })
})

describe('normalisers', () => {
  it('Apple Health: sleep categories to sleep.*', () => {
    const rs = fromAppleHealth({
      sleep: [
        { value: 'asleepCore', start: '2026-12-09T23:10:00+01:00', end: '2026-12-10T01:10:00+01:00' },
        { value: 'asleepDeep', start: '2026-12-10T01:10:00+01:00', end: '2026-12-10T02:10:00+01:00' },
        { value: 'awake', start: '2026-12-10T02:10:00+01:00', end: '2026-12-10T02:20:00+01:00' },
        { value: 'asleepREM', start: '2026-12-10T02:20:00+01:00', end: '2026-12-10T03:50:00+01:00' },
      ],
      restingHeartRate: 58,
      workouts: [{ start: '2026-12-09T19:30:00+01:00', end: '2026-12-09T20:40:00+01:00' }],
    }, DAY, SYNC)
    expect(val(rs, 'sleep.duration')).toBe(270)
    expect(rs.find((r) => r.signal === 'sleep.duration')?.clock).toBe(23 * 60 + 10)
    expect(val(rs, 'sleep.deep')).toBe(60)
    expect(val(rs, 'sleep.rem')).toBe(90)
    expect(val(rs, 'sleep.wakings')).toBe(1)
    expect(val(rs, 'training.late_workout')).toBe(1)
    expect(val(rs, 'hrv.rmssd')).toBeUndefined()
  })
  it('Health Connect: stage types to sleep.*', () => {
    const rs = fromHealthConnect({
      sleepSession: { startTime: '2026-12-09T23:00:00Z', endTime: '2026-12-10T06:00:00Z', stages: [
        { stage: HC_STAGE.LIGHT, startTime: '2026-12-09T23:00:00Z', endTime: '2026-12-10T02:00:00Z' },
        { stage: HC_STAGE.DEEP, startTime: '2026-12-10T02:00:00Z', endTime: '2026-12-10T03:00:00Z' },
        { stage: HC_STAGE.AWAKE, startTime: '2026-12-10T03:00:00Z', endTime: '2026-12-10T03:30:00Z' },
        { stage: HC_STAGE.REM, startTime: '2026-12-10T03:30:00Z', endTime: '2026-12-10T05:00:00Z' },
      ] },
      hrvRmssd: 42,
    }, DAY, SYNC)
    expect(val(rs, 'sleep.duration')).toBe(330)
    expect(val(rs, 'sleep.deep')).toBe(60)
    expect(val(rs, 'sleep.rem')).toBe(90)
    expect(val(rs, 'sleep.wakings')).toBe(1)
    expect(val(rs, 'hrv.rmssd')).toBe(42)
  })
  it('Garmin: Body Battery 0–100 to energy, −1 stress dropped', () => {
    const rs = fromGarmin({ daily: { bodyBatteryMorning: 23, averageStressLevel: -1 }, sleep: { startTimeLocal: '2026-12-09T23:30:00', durationInSeconds: 25200, deepSleepDurationInSeconds: 3600, remSleepInSeconds: 5400, overallSleepScore: { value: 71 } } }, DAY, SYNC)
    expect(val(rs, 'energy.bodyBattery')).toBe(23)
    expect(val(rs, 'stress.level')).toBeUndefined()
    expect(val(rs, 'sleep.duration')).toBe(420)
    expect(val(rs, 'sleep.score')).toBe(71)
  })
  it('Fitbit: main sleep stages and latency', () => {
    const rs = fromFitbit({ sleep: [
      { isMainSleep: false, startTime: '2026-12-09T15:00:00.000', minutesAsleep: 30, minutesToFallAsleep: 0, levels: { summary: {} } },
      { isMainSleep: true, startTime: '2026-12-09T23:40:00.000', minutesAsleep: 402, minutesToFallAsleep: 24, levels: { summary: { deep: { minutes: 70 }, rem: { minutes: 88 }, wake: { minutes: 40, count: 6 } } } },
    ], dailyRmssd: 37.4 }, DAY, SYNC)
    expect(val(rs, 'sleep.duration')).toBe(402)
    expect(val(rs, 'sleep.latency')).toBe(24)
    expect(val(rs, 'sleep.deep')).toBe(70)
    expect(val(rs, 'sleep.wakings')).toBe(6)
    expect(val(rs, 'hrv.rmssd')).toBe(37.4)
  })
  it('Samsung, Strava, Todoist, Calendar, Weather, Whoop', () => {
    expect(val(fromSamsung({ energyScore: 64, sleepScore: 80 }, DAY, SYNC), 'energy.bodyBattery')).toBe(64)
    const st = fromStrava([{ start_date_local: '2026-12-10T19:45:00Z', elapsed_time: 3600, moving_time: 3000, suffer_score: 80 }], DAY, SYNC)
    expect(val(st, 'training.late_workout')).toBe(1)
    expect(val(st, 'activity.active_min')).toBe(50)
    expect(val(st, 'training.load')).toBe(80)
    const tasks = [
      { content: 'never read', is_completed: false, due: { date: '2026-12-08' } },
      { is_completed: false, due: { date: DAY } },
      { is_completed: true, due: { date: DAY } },
    ]
    const td = fromTodoist(tasks, `${DAY}T23:05:00`, SYNC)
    expect(val(td, 'tasks.overdue')).toBe(1)
    expect(val(td, 'tasks.late_open')).toBe(1)
    expect(JSON.stringify(td)).not.toContain('never read')
    expect(val(fromTodoist(tasks, `${DAY}T18:00:00`, SYNC), 'tasks.late_open')).toBeUndefined()
    const cal = fromCalendar([{ start: `${DAY}T19:00:00`, end: `${DAY}T21:45:00` }, { start: `${DAY}T09:00:00`, end: `${DAY}T10:00:00` }], DAY, SYNC)
    expect(val(cal, 'calendar.late_events')).toBe(1)
    expect(cal[0].clock).toBe(21 * 60 + 45)
    expect(val(fromWeather({ daylightHours: 8.2 }, DAY, SYNC), 'env.weather')).toBe(8.2)
    const wh = fromWhoop({ recovery: { score: { resting_heart_rate: 55, hrv_rmssd_milli: 61.2, recovery_score: 70 } } }, DAY, SYNC)
    expect(val(wh, 'hrv.rmssd')).toBe(61.2)
  })
})

describe('precedence', () => {
  const r = (source: string, value: number, syncedAt = SYNC): Reading => ({ signal: 'sleep.duration', value, day: DAY, source, syncedAt })
  it('the more specific device beats the hub', () => {
    expect(resolveReadings([r('apple-health', 400), r('garmin', 420)])[0].source).toBe('garmin')
    expect(resolveReadings([r('garmin', 420), r('apple-health', 400)])[0].source).toBe('garmin')
  })
  it('then the most recent sync', () => {
    expect(resolveReadings([r('fitbit', 400, '2026-12-10T07:00:00Z'), r('garmin', 420, '2026-12-10T09:00:00Z')])[0].value).toBe(420)
  })
  it('drops out-of-range readings', () => {
    expect(resolveReadings([r('garmin', 5000)])).toHaveLength(0)
  })
})

describe('consent', () => {
  it('moves between states and refuses impossible moves', () => {
    expect(transition('not-connected', 'connect')).toBe('connected')
    expect(transition('connected', 'pause')).toBe('paused')
    expect(transition('paused', 'resume')).toBe('connected')
    expect(transition('paused', 'delete')).toBe('deleted')
    expect(transition('not-connected', 'pause')).toBe('not-connected')
  })
  it('a paused source gives no readings and no insight', () => {
    const readings = lateTaskReadings()
    expect(usableReadings(readings, { todoist: 'paused' })).toHaveLength(0)
    expect(canUse({ todoist: 'paused' }, 'todoist')).toBe(false)
    const d = decideFromSignals({ now: `${DAY}T12:00:00`, readings, consent: { todoist: 'paused' }, badState: { flipId: 'SF-PHY-01' } })
    expect(d.insights).toHaveLength(0)
    expect(d.ignoredSources).toEqual(['todoist'])
  })
})

function days(n: number, end = DAY) {
  return Array.from({ length: n }, (_, i) => new Date(Date.parse(`${end}T00:00:00Z`) - (n - 1 - i) * 86400000).toISOString().slice(0, 10))
}
function lateTaskReadings(): Reading[] {
  return days(4).map((day) => ({ signal: 'tasks.late_open' as const, value: 2, day, source: 'todoist', syncedAt: SYNC, clock: 23 * 60 }))
}
const base = (extra: Partial<SignalInput>): SignalInput => ({ now: `${DAY}T12:00:00`, readings: [], consent: {}, ...extra })

describe('signal rules', () => {
  it('every rule is listed with a source, and every threshold rule needs review', () => {
    for (const r of RULES) expect(r.source).toBeTruthy()
    expect(RULES.filter((r) => r.id !== 'no-diagnosis').every((r) => r.needsReview)).toBe(true)
  })
  it('points only at trigger ids that exist in badStates', () => {
    for (const t of ruleTriggerIds()) expect(t.known, `${t.flip} ${t.trigger}`).toBe(true)
  })
  it('late tasks → racing mind (sleep) and its lead', () => {
    const d = decideFromSignals(base({ readings: lateTaskReadings(), consent: { todoist: 'connected' }, badState: { flipId: 'SF-PHY-01' } }))
    expect(d.insights[0].rule).toBe('late-tasks')
    expect(d.insights[0].trigger).toBe('racing-mind')
    expect(d.adjustment.leadTrigger).toBe('racing-mind')
    expect(d.adjustment.leadPractice).toBe('WS-TQ030')
  })
  it('late workouts on 3 nights → slower sleep latency', () => {
    const ds = days(7)
    const readings: Reading[] = [
      ...ds.map((day, i) => ({ signal: 'training.late_workout' as const, value: i % 2 === 0 ? 1 : 0, day, source: 'strava', syncedAt: SYNC })),
      ...ds.map((day, i) => ({ signal: 'sleep.latency' as const, value: i % 2 === 0 ? 35 : 12, day, source: 'fitbit', syncedAt: SYNC })),
    ]
    const d = decideFromSignals(base({ readings, consent: { strava: 'connected', fitbit: 'connected' }, badState: { flipId: 'SF-PHY-01' } }))
    const i = d.insights.find((x) => x.rule === 'late-workout')
    expect(i?.trigger).toBe('body-clock')
    expect(i?.text).toMatch(/4 nights/)
  })
  it('late events, stress and low energy', () => {
    const ds = days(3)
    const readings: Reading[] = [
      ...ds.map((day) => ({ signal: 'calendar.late_events' as const, value: 1, day, source: 'google-calendar', syncedAt: SYNC, clock: 22 * 60 })),
      ...ds.map((day) => ({ signal: 'stress.level' as const, value: 62, day, source: 'garmin', syncedAt: SYNC })),
      { signal: 'energy.bodyBattery', value: 18, day: DAY, source: 'garmin', syncedAt: SYNC },
    ]
    const d = decideFromSignals(base({ readings, consent: { 'google-calendar': 'connected', garmin: 'connected' }, badState: { flipId: 'SF-EMO-11' }, nextChapterMinutes: 10 }))
    expect(d.insights.map((x) => x.rule)).toEqual(['late-events', 'high-stress', 'low-energy'])
    expect(d.insights[0].trigger).toBe('workload')
    expect(d.adjustment).toMatchObject({ doseDown: true, minutes: 6 })
    expect(d.reminder.at).toBe(22 * 60 + 15)
  })
  it('poor recovery doses down; never under 3 minutes', () => {
    const ds = days(5)
    const readings: Reading[] = ds.map((day, i) => ({ signal: 'hrv.rmssd' as const, value: i === 4 ? 30 : 50, day, source: 'whoop', syncedAt: SYNC }))
    const d = decideFromSignals(base({ readings, consent: { whoop: 'connected' }, nextChapterMinutes: 4 }))
    expect(d.adjustment.doseDown).toBe(true)
    expect(d.adjustment.minutes).toBe(3)
  })
  it('“I’m already ok”: good signals → offer maintenance; mixed → continue gently; none → ask', () => {
    const good = days(5).map((day) => ({ signal: 'sleep.duration' as const, value: 450, day, source: 'garmin', syncedAt: SYNC, clock: 23 * 60 }))
    expect(decideFromSignals(base({ readings: good, consent: { garmin: 'connected' }, selfReport: { feeling: 'ok' } })).alreadyOk?.action).toBe('offer-maintenance')
    const poor = good.map((r) => ({ ...r, value: 330 }))
    expect(decideFromSignals(base({ readings: poor, consent: { garmin: 'connected' }, selfReport: { feeling: 'ok' } })).alreadyOk?.action).toBe('continue-gently')
    expect(decideFromSignals(base({ selfReport: { feeling: 'ok' } })).alreadyOk?.action).toBe('ask')
  })
  it('reminder an hour before the usual sleep onset', () => {
    const readings = days(5).map((day) => ({ signal: 'sleep.duration' as const, value: 420, day, source: 'garmin', syncedAt: SYNC, clock: 23 * 60 + 30 }))
    expect(decideFromSignals(base({ readings, consent: { garmin: 'connected' } })).reminder.at).toBe(22 * 60 + 30)
  })
  it('missing or stale: no readings for 3 days → ask, assume nothing', () => {
    const old = [{ signal: 'sleep.duration' as const, value: 420, day: '2026-12-01', source: 'garmin', syncedAt: SYNC }]
    const d = decideFromSignals(base({ readings: old, consent: { garmin: 'connected' }, nextChapterMinutes: 10 }))
    expect(d.missing.action).toBe('ask')
    expect(d.missing.staleSources).toEqual(['garmin'])
    expect(d.insights).toHaveLength(0)
    expect(d.adjustment.doseDown).toBe(false)
  })
  it('safety: never labels a medical condition from device data', () => {
    expect(labelsMedicalCondition('Signs of insomnia')).toBe(true)
    expect(() => assertNoDiagnosis('Possible sleep apnea')).toThrow()
    const ds = days(7)
    const extreme: Reading[] = ds.map((day) => ({ signal: 'hr.resting' as const, value: 110, day, source: 'garmin', syncedAt: SYNC }))
    const d = decideFromSignals(base({ readings: [...extreme, ...lateTaskReadings()], consent: { garmin: 'connected', todoist: 'connected' }, selfReport: { feeling: 'ok' } }))
    expect(d.safety).toMatchObject({ route: 'existing-only', deviceDiagnosis: false })
    const texts = [...d.insights.map((i) => i.text), d.alreadyOk?.text ?? '', d.missing.text ?? '']
    for (const t of texts) expect(labelsMedicalCondition(t)).toBe(false)
  })
})

describe('brain API', () => {
  it('signalsForPerson normalises, respects consent and feeds decideFromSignals', () => {
    const consent: ConsentMap = { garmin: 'connected', fitbit: 'paused' }
    const rs = signalsForPerson({
      garmin: { daily: { bodyBatteryMorning: 20 } },
      fitbit: { sleep: [{ isMainSleep: true, startTime: '2026-12-09T23:00:00.000', minutesAsleep: 400, minutesToFallAsleep: 40, levels: { summary: {} } }] },
    }, consent, DAY, SYNC)
    expect(rs.map((r) => r.source)).toEqual(['garmin'])
    const d = brainDecide({ now: `${DAY}T09:00:00`, readings: rs, consent, nextChapterMinutes: 10 })
    expect(d.adjustment.doseDown).toBe(true)
  })
})

describe('simulated persona signals', () => {
  const p = { id: 'maya', badState: { flipId: 'SF-PHY-01', severity: 'severe' as const, trigger: 'racing-mind' } }
  it('is seeded, labelled simulated, and in range', () => {
    const a = simulatedSignals(p, DAY)
    expect(a).toEqual(simulatedSignals(p, DAY))
    expect(a.every((r) => r.simulated)).toBe(true)
    expect(resolveReadings(a).length).toBeGreaterThan(0)
    const w = withSimulatedSignals(p, DAY)
    expect(w.sources).toContain('todoist')
    const all: ConsentMap = Object.fromEntries(w.sources.map((s) => [s, 'connected' as const]))
    const d = decideFromSignals({ now: `${DAY}T20:00:00`, readings: w.signals, consent: all, badState: p.badState })
    expect(d.insights.some((i) => i.trigger === 'racing-mind')).toBe(true)
  })
})
