import { readV15Journey } from '../v15/store'
import { readPlays } from '../v18/store'
import { ReminderRowV20 } from './CareV20'

/** Design v20: the reminder row in Me, with the plan it belongs to. Lazy, so Me does not carry the brain's file. */
export default function ReminderRowMeV20() {
  const j = readV15Journey()
  return <ReminderRowV20 flip={j?.flip ?? null} done={(j?.checkIns.length ?? 0) + readPlays().length} />
}
