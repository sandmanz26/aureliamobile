root='/home/user/aureliamobile/.claude/worktrees/agent-a06cd73ce0f8c80d4/src/admin/data/simulation/'
p=root+'nextIteration.ts'
s=open(p).read()
s=s.replace("import { changedPeople, outcomeText, type IterationRun } from './iterationCompare'","import { changedPeople, outcomeText, type CompareMeasures, type IterationRun } from './iterationCompare'")
open(p,'w').write(s)
p=root+'iterationCompare.ts'
s=open(p).read()
old="""  stayed?: number
  switchRate?: number
}"""
assert old in s
s=s.replace(old,"""  stayed?: number
  switchRate?: number
  /** J431 (Iteration 5th): chapters that reached a third day and were played then; way backs offered and played; chapters
   *  built twice (the way back's shorter version). The control has no way back. */
  thirdDays?: number
  thirdPlayed?: number
  wayBacks?: number
  wayBackPlayed?: number
  extraBuilds?: number
}""",1)
old="""  needsAcross?: { seeds: number; arm: string; feature: NeedAcross[]; ui: NeedAcross[] }
}"""
assert old in s
s=s.replace(old,"""  needsAcross?: { seeds: number; arm: string; feature: NeedAcross[]; ui: NeedAcross[] }
  /** J431: where the run was pre-registered. */
  preregistered?: string
  /** J431 (Iteration 5th): every way back of the run shown, the rule, and the mechanism's power check. */
  wayBack?: { minutes: number; fromAttempt: number; rule: string; rows: WayBackRow[]; power: { adopted: number; target: number; mechanism: { attempts: number; mean: number; withLift: number; note: string }; thirdDays: { perSeed: number; playedShare: number } } }
}
export interface WayBackRow { id: string; name: string; ch: number; day: number; minutes: number; from: number; played: boolean; lift: number; p: number; was: number; text: string }""",1)
open(p,'w').write(s)
print('ok')
