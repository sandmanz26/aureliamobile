import power5 from './seriesB-power5.json'
import power6 from './seriesB-power6.json'

/**
 * Simulation Board (J431): the power checks for an iteration's own mechanism, run before it on fresh seeds and
 * pre-registered with it (docs/simulation/board/series-b/prereg/J431.json for Iteration 5th). Rule version 2 was
 * power-checked in J430 on changes that move mood; a change that moves whether people play gets its own check: plants of
 * a known size at the moment the change acts, and how often each of the rule's three checks sees them.
 */
export interface MechRates { improved: number; flaggedWorse: number; up: Record<'mood' | 'end' | 'played', number> }
export interface MechanismPowerFile {
  generated: string
  preregistered: string
  base: string
  arms: Record<string, string>
  seeds: string
  seedsTotal: number
  resamples: number
  ns: number[]
  target: number
  paired: number
  rule: string
  ruleVersion: number
  adoption: string
  mechanism: { attempts: number; mean: number; withLift: number; note: string }
  corrected: Record<string, Record<string, MechRates>>
  adopted: number
  underpowered: boolean
  effect: Record<string, Record<string, number>>
}
export interface MechanismPower { it: number; label: string; moment: string; size: string; file: MechanismPowerFile }

export const MECHANISM_POWER: MechanismPower[] = [
  {
    it: 5,
    label: 'Iteration 5th · a way back after missed days',
    moment: 'the third day after two missed days',
    size: 'the way back itself lifts a third-day chance by',
    file: power5 as MechanismPowerFile,
  },
  {
    it: 6,
    label: 'Iteration 6th · a known life event in view',
    moment: 'every chapter offered on a later day of a life event the person told',
    size: 'keeping the event in view lifts such a chapter’s chance by',
    file: power6 as MechanismPowerFile,
  },
]
/** The planted arms in the order the board lists them (the null first). */
export const plantArms = (f: MechanismPowerFile) => Object.keys(f.arms)
